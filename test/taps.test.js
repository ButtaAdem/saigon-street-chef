import test from 'node:test';
import assert from 'node:assert/strict';
import { handMove } from '../src/logic/cook.js';
import { Bot } from '../src/logic/bot.js';
import { kitchen, guest, order, ladle } from './help.js';

const boiled = k => { k.tap('noodles'); k.wait(3.3); k.tap('basket'); };
const toasted = k => { k.tap('oven'); k.wait(2.7); k.tap('oven'); };

test('an ingredient goes to the oldest open dish that needs it', () => {
  const k = kitchen([guest('tourist', [order('pho')]), guest('tourist', [order('pho')], 0.7)], { upgrades: { pot: 2 } });
  boiled(k); boiled(k);
  k.tap('beef');
  assert.deepEqual(k.bowls.map(b => b.parts), [['beef'], []]);
  k.tap('beef');
  assert.deepEqual(k.bowls.map(b => b.parts), [['beef'], ['beef']]);
  assert.equal(k.tap('beef'), false);
});
test('herbs are shared by phở and bún chả, oldest first', () => {
  const k = kitchen([guest('tourist', [order('buncha'), order('pho')])]);
  k.tap('pork'); k.wait(3.1); k.tap('grill0'); k.wait(3.1); k.tap('grill0');
  boiled(k);
  k.tap('herbs');
  assert.deepEqual(k.plates[0].parts, ['herbs']);
  assert.deepEqual(k.bowls[0].parts, []);
  k.tap('herbs');
  assert.deepEqual(k.bowls[0].parts, ['herbs']);
});
test('cilantro skips a bánh mì that did not ask for it', () => {
  const k = kitchen([guest('tourist', [order('banhmi', ['dochua', 'pate', 'mayo']), order('goicuon')])]);
  toasted(k); k.tap('paper'); k.tap('cilantro');
  assert.deepEqual(k.breads[0].parts, []);
  assert.deepEqual(k.mats[0].parts, ['cilantro']);
});
test('a finished dish goes to the best fit, then to the least patience', () => {
  const plain = ['dochua', 'pate', 'mayo'], green = ['dochua', 'cucumber', 'cilantro'];
  const k = kitchen([guest('driver', [order('banhmi', plain)]), guest('tourist', [order('banhmi', green)], 0.7)]);
  toasted(k); green.forEach(f => k.tap(f)); k.tap('bread0');
  assert.equal(k.last('served').seat, 1, 'best fit, even if the driver is in a hurry');

  const j = kitchen([guest('tourist', [order('trada')]), guest('driver', [order('trada')], 0.7)]);
  j.wait(1); j.tap('jug'); j.tap('tray0');
  assert.equal(j.last('served').seat, 1, 'same fit, less patience first');
});
test('an unfinished dish: tap it, then a customer', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  boiled(k); k.tap('beef');
  k.tap('bowl0');
  assert.equal(k.selected, 'bowl0');
  k.tap('seat0');
  assert.equal(k.last('served').acc, 0.7);
  assert.equal(k.selected, null);
});
test('an unfinished dish: tap it, then the trash', () => {
  const k = kitchen([guest('tourist', [order('banhmi')])], { purse: 20000 });
  toasted(k); k.tap('bread0'); k.tap('trash');
  assert.equal(k.breads[0], null);
  assert.equal(k.money, 15000);
});
test('throwing food away costs what you made here, never the savings', () => {
  const throwOne = k => { toasted(k); k.tap('bread0'); k.tap('trash'); return k.last('trash').cost; };
  const k = kitchen([guest('tourist', [order('banhmi')])], { purse: 7000 });
  assert.deepEqual([throwOne(k), throwOne(k), throwOne(k)], [5000, 2000, 0]);
  assert.deepEqual([k.money, k.spent, k.stats.trashed, k.result().money], [0, 7000, 3, 0]);
  // A star that is lit stays paid for
  const j = kitchen([guest('tourist', [order('banhmi')])]);
  j.stars = 1; j.money = j.goals[0] + 3000;
  assert.deepEqual([throwOne(j), throwOne(j), j.money, j.spent], [3000, 0, j.goals[0], 3000]);
});
test('tap it twice to put it back down', () => {
  const k = kitchen([guest('tourist', [order('banhmi')])]);
  toasted(k); k.tap('bread0'); k.tap('bread0');
  assert.equal(k.selected, null);
});
test('dragging does the same', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  boiled(k); k.tap('beef'); k.tap('herbs'); ladle(k, 0.9);
  assert.equal(k.drop('bowl0', 'seat0'), true);
  assert.equal(k.last('served').acc, 1);
  const j = kitchen([guest('tourist', [order('pho')])], { purse: 20000 });
  boiled(j); j.drop('bowl0', 'trash');
  assert.equal(j.money, 15000);
});
test('a dish nobody ordered costs nothing, and the tap picks it up so the bin works', () => {
  const k = kitchen([guest('tourist', [order('pho')])], { purse: 20000 });
  k.tap('jug');
  k.tap('tray0');
  assert.equal(k.last('no').why, 'nobody');
  assert.equal(k.selected, 'tray0');
  assert.ok(k.tray[0]);
  assert.deepEqual([k.stats.wrong, k.money], [0, 20000]);
  k.tap('tray0');
  assert.equal(k.selected, null, 'a second tap puts it down again');
  assert.equal(k.all('no').length, 1, 'and says nothing');
  k.tap('tray0'); k.tap('trash');
  assert.equal(k.tray[0], null);
  assert.equal(k.last('trash').what, 'trada');
});
test('a tray full of glasses nobody ordered: the hand shows the way out', () => {
  const k = kitchen([guest('tourist', [order('caphe')])], { cosy: true });
  k.tap('milk'); k.tap('phin0');
  for (let i = 0; i < 4; i++) k.tap('jug');
  k.wait(6);
  assert.equal(k.tap('ice'), false, 'no room for the coffee');
  assert.deepEqual(handMove(k, {}), { type: 'tap', target: 'tray0' });
  k.tap('tray0');
  assert.deepEqual(handMove(k, {}), { type: 'tap', target: 'trash' });
  k.tap('trash');
  assert.equal(handMove(k, {}).target, 'ice');
  // The bots get out of it too, also with cane juice and an empty head
  for (const [day, kind] of [[10, 'caphe'], [22, 'nuocmia']]) {
    const j = kitchen([guest('tourist', [order(kind)])], { day, cosy: true }), bot = new Bot(j);
    for (let i = 0; i < 4; i++) j.tray[i] = { id: 90 + i, kind: kind === 'caphe' ? 'trada' : 'caphe', parts: ['ice'], bad: 0, drip: 1, dripFull: 1 };
    while (!j.over && j.time < 60 * 60) { bot.step(); j.step(); }
    assert.ok(j.over, kind);
    assert.equal(j.stats.dishes, 1);
  }
});
test('a closed station does nothing', () => {
  const k = kitchen([guest('student', [order('banhmi')])], { day: 1 });
  for (const t of ['noodles', 'pork', 'jug', 'milk', 'ice', 'paper', 'shrimp', 'herbs', 'bun', 'chili', 'lime']) {
    assert.equal(k.tap(t), false, t);
    assert.equal(k.last('no').why, 'locked', t);
  }
  assert.equal(k.press('pot'), false);
});
