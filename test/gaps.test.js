// Tests for rules that no other test looks at. Found by the tester, who broke 71 rules and looked who noticed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, regular, order, ladle, the, at } from './help.js';
import { FILES, LAST, dailyLevel } from '../src/levels/index.js';
import { Ride } from '../src/logic/ride.js';
import { playRide } from '../src/logic/driver.js';
import { Duo } from '../src/logic/duo.js';
import { freshSave, readSave, finishDay } from '../src/logic/save.js';
import { badgeNow } from '../src/logic/badges.js';
import { check } from '../tools/check.mjs';
import { sec } from '../src/data/balance.js';

const plain = () => order('banhmi', ['dochua', 'pate', 'mayo']);
function bread(k, parts) { k.tap('oven'); k.wait(2.7); k.tap('oven'); for (const p of parts) k.tap(p); }

test('a sloppy dish keeps the combo clock going, it just does not count', () => {
  const k = kitchen([0, 0.7, 1.4].map(at => guest('tourist', [order('trada')], at)));
  k.wait(1.5); for (let i = 0; i < 3; i++) k.tap('jug');
  k.tap('tray0'); assert.equal(k.combo, 1);
  k.wait(4); k.tray[1].bad = 2; k.tap('tray1');                    // two bad timings: sloppy
  assert.deepEqual([k.combo, k.comboLeft], [1, sec(5)]);
  k.wait(4); k.tap('tray2');                                        // 8 s after the first, 4 after the sloppy one
  assert.equal(k.combo, 2);
});
test('best combo is the best one, not the last one', () => {
  const k = kitchen([0, 0.7, 1.4].map(at => guest('tourist', [order('trada')], at)));
  k.wait(1.5); for (let i = 0; i < 3; i++) k.tap('jug');
  k.tap('tray0'); k.tap('tray1'); k.wait(6); k.tap('tray2');
  assert.deepEqual([k.combo, k.stats.bestCombo], [1, 2]);
});
test('a wrong dish is put down again', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  k.tap('oven'); k.wait(2.7); k.tap('oven'); k.tap('bread0');
  assert.equal(k.selected, 'bread0');
  k.tap('seat0');
  assert.equal(k.stats.wrong, 1); assert.equal(k.selected, null); assert.ok(k.breads[0], 'and the bread is still there');
});
test('Hot Stuff counts the chili you put on, not the one you forgot', () => {
  const want = ['dochua', 'pate', 'mayo', 'chili'];
  for (const [parts, n] of [[want, 1], [want.slice(0, 3), 0]]) {
    const k = kitchen([guest('tourist', [{ kind: 'banhmi', want, note: 'chili' }])]);
    bread(k, parts); k.tap('bread0'); k.tap('seat0');
    assert.equal(k.stats.dishes, 1); assert.equal(k.counts.chili, n);
  }
});
test('somebody walks out after one paid dish: that money can light the star too', () => {
  const k = kitchen([guest('student', [order('trada'), order('pho')])]);
  k.goals = [5000, 9e6, 9e6];
  k.tap('jug'); k.tap('tray0'); assert.equal(k.stars, 0, 'not paid yet');
  k.wait(60);
  assert.equal(k.stats.walkouts, 1); assert.equal(k.stars, 1);
});
test('two of the same dish on one ticket: the dish goes to the line it fits', () => {
  const a = order('banhmi', ['dochua', 'pate', 'mayo']), b = order('banhmi', ['dochua', 'chalua', 'cucumber']);
  const k = kitchen([guest('tourist', [a, b])]);
  bread(k, ['dochua', 'chalua', 'cucumber']); k.tap('bread0');
  assert.deepEqual(k.seats[0].orders.map(o => o.served), [false, true]); assert.equal(k.last('served').acc, 1);
});
test('a second tap on a running helper does not use up another one', () => {
  const k = kitchen([guest('tourist', [plain()])], { boosters: { tea: 2 } });
  assert.equal(k.useBooster('tea'), true); assert.equal(k.useBooster('tea'), false);
  assert.equal(k.boosters.tea, 1);
});
test('a level that ends under 0 costs the wallet, but never more than is in it', () => {
  const s = freshSave();
  finishDay(s, { n: 1, stars: 0, money: -25000 }); assert.equal(s.money, 275000);
  finishDay(s, { n: 1, stars: 0, money: -900000 }); assert.equal(s.money, 0);
});
test('Not a Scratch: a pothole is a bump too. Right on Time: two players do not count', () => {
  const s = freshSave();
  finishDay(s, { n: 4, ride: true, won: true, stars: 3, money: 0, crashes: 0, potholes: 1 }); assert.equal(badgeNow(s, 'helmet'), 0);
  finishDay(s, { n: 4, ride: true, won: true, stars: 3, money: 0, crashes: 0, potholes: 0 }); assert.equal(badgeNow(s, 'helmet'), 1);
  finishDay(s, { n: 1, duo: true, stars: 1, money: 0, walkouts: 0 }); assert.equal(badgeNow(s, 'clock'), 0);
  finishDay(s, { n: 1, stars: 1, money: 0, walkouts: 0 }); assert.equal(badgeNow(s, 'clock'), 1);
});
test('Rain or Shine needs rain, a sunset is not enough', () => {
  const s = freshSave(); s.stars[at(32) - 1] = 3; assert.equal(the(32).sky, 'sunset'); assert.equal(badgeNow(s, 'umbrella'), 0);
  s.stars[at(31) - 1] = 3; assert.equal(badgeNow(s, 'umbrella'), 3);
});
test('a real endless ride always ends cold, and is a record all the same', () => {
  const s = freshSave(), r = { ...playRide({ endless: true, seed: 4242 }, {}), ride: true };
  assert.equal(r.won, false);
  assert.equal(finishDay(s, r).record, true); assert.equal(s.best.ride, r.money);
});
test('a save without a number is from version 1, so its records are points', () => {
  assert.deepEqual(readSave(JSON.stringify({ stars: [3], best: { kitchen: 100, ride: 10 } })).best, { kitchen: 15000, ride: 1000 });
});
test('the daily: another year is another special, two friends when you know two, no night before level 10', () => {
  const same = ['01-05', '03-09', '07-21', '10-30', '12-24'].filter(d => JSON.stringify(dailyLevel('2026-' + d, LAST + 1)) === JSON.stringify(dailyLevel('2027-' + d, LAST + 1)));
  assert.deepEqual(same, []);
  for (let d = 1; d <= 28; d++) {
    const date = `2027-01-${String(d).padStart(2, '0')}`;
    assert.equal(dailyLevel(date, LAST + 1).guestsNamed.length, 2);
    for (const open of [1, 5, 9]) assert.equal(dailyLevel(date, open).sky, 'day');
  }
});
test('two players: every wait is timed on its own', () => {
  const d = new Duo({ n: 1 }); d.waiting = true; d.waitNow = 600; d.r.held = true;
  d.waiting = false; d.arrived({ kind: 'stall' });
  assert.equal(d.waitNow, 0);
});
test('a bump ends the boost, and for a moment nothing else can hit you', () => {
  const r = new Ride({ day: 4 }); r.boost(); assert.ok(r.boosting > 0);
  r.bump({ type: 'cone', x: 0 }); assert.equal(r.boosting, 0); assert.ok(r.safe > 0);
  const row = { d: r.d + 0.01, things: [{ type: 'cone', x: r.x }], done: false }; r.seg.rows.unshift(row); r.v = 12;
  const crashes = r.stats.crashes; r.step(); assert.equal(r.stats.crashes, crashes);
});
test('a ride where the food got cold has no stars', () => {
  const r = new Ride({ day: 4 }); r.money = 9e6; assert.equal(r.stars, 3); r.heat = 0.001; r.step();
  assert.deepEqual([r.over, r.won, r.stars, r.result().stars], [true, false, 0, 0]);
});
test('the level tool finds these too, with the level number', () => {
  const broken = change => { const copy = structuredClone(FILES); change(n => copy.flatMap(f => f.levels).find(l => l.n === at(n)), copy); return check(copy); };
  for (const [change, want] of [
    [old => { old(19).stops = 9; }, /^Level N19 needs 2, 3 or 4 stops\.$/],
    [old => { old(18).song = 'trong-com'; }, /^Level N18 has song 'trong-com'\. Pick one of: /],
    [old => { old(18).sky = 'sunny'; }, /^Level N18 has sky 'sunny'\. Pick one of: /],
    [old => { old(1).waves[0].n = 9; }, /^Level N1 has waves that don't add up to its guests\.$/],
    [old => { old(18).menu.trada = 0; }, /^Level N18 'trada' needs a number over 0\.$/],
    [old => { delete old(16).menu.comtam; }, /^Level N16 teaches cơm tấm, but it isn't on the menu\.$/],
    [old => { old(18).teaches = 'magic'; }, /^Level N18 teaches 'magic', and that is nothing I know\.$/],
    [old => { old(18).guests = 23; }, /^Level N18 has 23 guests\./],
    [old => { old(18).guests = 7; }, /^Level N18 has 7 guests\./],
    [(old, files) => { delete files[1].name.vi; }, /^Place 'market' has no Vietnamese name\.$/],
    [old => { old(7).custom = true; }, /^Level N7 has 2 new things at once: bún chả and custom orders\./],
    [old => { old(7).guestsNamed = [{ id: 'hoa', at: 3 }]; }, /^Level N7 has 2 new things at once: bún chả and a new regular \(hoa\)\./],
  ]) {
    const found = broken(change), now = new RegExp(want.source.replace(/N(\d+)/, (_, n) => at(+n)));
    assert.ok(found.some(t => now.test(t)), `${now}: ${JSON.stringify(found)}`);
  }
});
// s4: only people who sit there count as a lookalike. At a money pile or while somebody storms off, the seat next to it is fine.
test('who is walking off is no twin any more', () => {
  const seats = state => {
    const k = kitchen([guest('tourist', [order('trada')]), guest('tourist', [order('pho')], 3)]);
    if (state !== 'waiting') { k.tap('jug'); k.tap('tray0'); }
    k.seats[0].state = state; k.seats[0].timer = 9999;
    k.wait(3.2);
    return k.seats.findIndex(c => c && c.id === 2);
  };
  assert.deepEqual(['waiting', 'eating', 'money', 'leaving'].map(seats), [2, 2, 1, 1]);
});
