import test from 'node:test';
import assert from 'node:assert/strict';
import { Kitchen } from '../src/logic/kitchen.js';
import { Bot } from '../src/logic/bot.js';
import { kitchen, guest, order, the } from './help.js';

const place = (options = {}) => kitchen([guest('tourist', [order('comtam')])], { day: 16, ...options });
function make(one = 3.2, two = 3.2, parts = ['rice', 'egg', 'dochua'], options) {
  const k = place(options);
  k.tap('chop'); k.wait(one); k.tap('grill0'); k.wait(two); k.tap('grill0');
  parts.forEach(p => k.tap(p));
  k.drop('plate0', 'seat0');
  return k;
}
const fresh = k => { const c = k.last('served'); return Math.round(c.score); };

test('chop, flip, plate, then rice, egg and đồ chua in any order', () => {
  for (const parts of [['rice', 'egg', 'dochua'], ['dochua', 'rice', 'egg'], ['egg', 'dochua', 'rice']]) {
    const k = make(3.2, 3.2, parts);
    assert.equal(k.last('served').acc, 1);
    assert.equal(k.last('served').kind, 'comtam');
    assert.equal(k.last('served').base, 55000);
  }
});
test('at full patience it scores 100', () => {
  const k = place(); k.boosters.tea = 1;
  k.seats[0].left = k.seats[0].total;
  k.tap('chop'); k.wait(3.2); k.tap('grill0'); k.wait(3.2); k.tap('grill0');
  ['rice', 'egg', 'dochua'].forEach(p => k.tap(p));
  k.seats[0].left = k.seats[0].total;
  k.tap('plate0');
  assert.equal(fresh(k), 100);
});
test('each mistake costs what it should', () => {
  const full = fresh(make());
  assert.ok(Math.abs(full - fresh(make(2, 3.2)) - 15) <= 2, 'an early flip is one bad timing');
  assert.ok(Math.abs(full - fresh(make(2, 2)) - 30) <= 3, 'both sides early are two');
  assert.ok(Math.abs(full - fresh(make(3.2, 3.2, ['rice', 'egg'])) - 13) <= 1, 'no đồ chua is a third of the 40');
  assert.ok(Math.abs(full - fresh(make(3.2, 3.2, [])) - 40) <= 1, 'just the chop');
});
test('it cooks like pork: same times, burnt is trash only', () => {
  const k = place({ purse: 20000 });
  assert.equal(k.times.pork, 3);
  k.tap('chop'); k.wait(1); assert.equal(k.tap('grill0'), false, 'raw');
  k.wait(5.2); k.tap('grill0');
  assert.equal(k.last('trash').what, 'chop');
  assert.equal(k.plates[0], null);
  assert.equal(k.money, 15000);
});
test('chili on a cơm tấm when they ask for it', () => {
  const want = order('comtam', ['rice', 'egg', 'dochua', 'chili']); want.note = 'chili';
  const k = kitchen([guest('tourist', [want])], { day: 16 });
  k.tap('chop'); k.wait(3.2); k.tap('grill0'); k.wait(3.2); k.tap('grill0');
  ['rice', 'egg', 'dochua', 'chili'].forEach(p => k.tap(p));
  k.tap('plate0');
  assert.equal(k.last('served').acc, 1);
  assert.equal(k.counts.chili, 1);
});
test('rice and đồ chua go on by themselves with the cooker and the box', () => {
  const k = place({ upgrades: { rice: 1, dochua: 1 } });
  k.tap('chop'); k.wait(3.2); k.tap('grill0'); k.wait(3.2); k.tap('grill0');
  assert.deepEqual(k.plates[0].parts, ['rice', 'dochua']);
  assert.ok(k.all('add').slice(-2).every(e => e.auto));
  k.tap('egg'); k.tap('plate0');
  assert.equal(k.last('served').acc, 1);
});
test('a level has one corner or the other', () => {
  const k = place();
  assert.deepEqual(k.corner, { grill: 'comtam', drink: 'trada' });
  for (const t of ['pork', 'bun', 'paper', 'shrimp', 'cane']) { assert.equal(k.tap(t), false, t); assert.equal(k.last('no').why, 'away', t); }
  const old = kitchen([guest('tourist', [order('buncha')])]);
  assert.deepEqual(old.corner, { grill: 'buncha', drink: 'trada' });
  for (const t of ['chop', 'rice', 'egg', 'cane']) { assert.equal(old.tap(t), false, t); assert.equal(old.last('no').why, 'away', t); }
});
test('following only the hand makes a clean cơm tấm and a clean nước mía', () => {
  for (const [kind, n] of [['comtam', 16], ['nuocmia', 22]]) {
    const served = [], k = new Kitchen({ level: the(n), list: [guest('tourist', [order(kind)])], onEvent: e => e.type === 'served' && served.push(e) });
    const bot = new Bot(k, { handOnly: {} });
    while (!k.over) { bot.step(); k.step(); }
    assert.deepEqual(served.map(e => [e.kind, e.acc]), [[kind, 1]]);
  }
});
