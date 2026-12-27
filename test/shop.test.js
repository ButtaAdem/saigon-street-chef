import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSave } from '../src/logic/save.js';
import { buy, canBuy, priceOf, levelOf, nextWish, DECOR, UPGRADES } from '../src/logic/shop.js';
import { CUSTOMERS, sec } from '../src/data/balance.js';
import { kitchen, guest, order, at } from './help.js';

const rich = (money = 99e6) => ({ ...freshSave(), money, day: at(30) });
const k = up => kitchen([guest('student', [order('pho')])], { upgrades: up });

test('prices from the brief, level 3 costs double', () => {
  const want = { pot: [800000, 1600000], grill: [1200000, 2400000], banhmi: [500000, 1000000], coffee: [350000, 700000], dochua: [400000], fan: [600000], trada: [750000],
    fire: [300000, 600000, 1200000, 2400000, 4800000], rice: [1800000], cane: [1500000] };
  assert.deepEqual(Object.keys(want).sort(), [...UPGRADES].sort());
  for (const id in want) {
    const s = rich();
    for (const price of want[id]) { assert.equal(priceOf(s, id), price); const m = s.money; assert.ok(buy(s, id)); assert.equal(m - s.money, price); }
    assert.equal(canBuy(s, id), 'full');
    assert.equal(buy(s, id), false);
  }
});
test('no money, no upgrade', () => {
  const s = rich(799999);
  assert.equal(buy(s, 'pot'), false);
  assert.equal(s.money, 799999);
  assert.deepEqual(s.up, {});
  s.money = 800000;
  assert.equal(buy(s, 'pot'), true);
  assert.equal(s.money, 0);
});
test('pot: 35% faster, then a second bowl', () => {
  assert.equal(k({}).times.noodles, 3.2);
  assert.ok(Math.abs(k({ pot: 1 }).times.noodles - 2.08) < 1e-9);
  assert.deepEqual([{}, { pot: 1 }, { pot: 2 }].map(u => k(u).bowls.length), [1, 1, 2]);
});
test('bigger fire: everything on the heat is 4% faster per step, coffee is not on the heat', () => {
  for (let step = 0; step <= 5; step++) {
    const t = k({ fire: step }).times, f = 1 - 0.04 * step;
    for (const [what, s] of [['noodles', 3.2], ['bread', 2.6], ['pork', 3]]) assert.ok(Math.abs(t[what] - s * f) < 1e-9, `${what} ${step}`);
    assert.equal(t.coffee, 5);
  }
  assert.ok(Math.abs(k({ fire: 5, pot: 1 }).times.noodles - 3.2 * 0.8 * 0.65) < 1e-9, 'on top of the pot');
});
test('new things open on 6, 16 and 22', () => {
  for (const [id, day] of [['fire', at(6)], ['rice', at(16)], ['cane', at(22)]]) {
    const s = rich();
    s.day = day - 1; assert.equal(canBuy(s, id), 'locked', id);
    s.day = day; assert.equal(canBuy(s, id), 'ok', id);
  }
});
test('eight pretty things from level 3 on, each 2% more patience', () => {
  const want = { cloth: 300000, wood: 500000, plants: 800000, board: 1200000, bulbs: 1800000, lanterns: 2500000, bamboo: 3500000, neon: 5000000 };
  assert.deepEqual(Object.fromEntries(DECOR.map(d => [d.id, d.price])), want);
  const s = rich();
  s.day = 2; assert.equal(canBuy(s, 'cloth'), 'locked');
  s.day = 3;
  const patience = decor => kitchen([guest('tourist', [order('pho')])], { decor }).seats[0].total;
  let n = 0;
  for (const id in want) {
    const m = s.money;
    assert.ok(buy(s, id), id); n++;
    assert.equal(m - s.money, want[id]);
    assert.equal(levelOf(s, id), 1);
    assert.equal(canBuy(s, id), 'full');
    assert.equal(patience(s.decor), sec(CUSTOMERS.tourist.patience * (1 + 0.02 * n)), `${n} things`);
  }
  assert.equal(patience(s.decor), sec(34 * 1.16));
});
test('what you are saving for is the cheapest open thing you do not have', () => {
  const s = rich(0);
  s.day = 1; assert.deepEqual(nextWish(s), { id: 'dochua', price: 400000 });
  s.day = 6; assert.deepEqual(nextWish(s), { id: 'fire', price: 300000 });
  for (const id of UPGRADES) s.up[id] = 9;
  for (const d of DECOR) s.decor[d.id] = true;
  assert.equal(nextWish({ ...s, up: Object.fromEntries(UPGRADES.map(id => [id, { pot: 2, grill: 2, banhmi: 2, coffee: 2, fire: 5 }[id] || 1])) }), null);
});
test('grill: 2 spots, 4 spots, then 25% faster', () => {
  assert.deepEqual([{}, { grill: 1 }, { grill: 2 }].map(u => k(u).grill.length), [2, 4, 4]);
  assert.deepEqual([{}, { grill: 1 }, { grill: 2 }].map(u => k(u).times.pork), [3, 3, 2.25]);
});
test('bánh mì: 40% faster, then a second bread', () => {
  assert.ok(Math.abs(k({ banhmi: 1 }).times.bread - 1.56) < 1e-9);
  assert.deepEqual([{}, { banhmi: 1 }, { banhmi: 2 }].map(u => k(u).breads.length), [1, 1, 2]);
});
test('coffee: 1 phin, 3 phins, then 25% faster', () => {
  assert.deepEqual([{}, { coffee: 1 }, { coffee: 2 }].map(u => k(u).phins.length), [1, 3, 3]);
  assert.deepEqual([{}, { coffee: 1 }, { coffee: 2 }].map(u => k(u).times.coffee), [5, 5, 3.75]);
});
test('đồ chua goes on by itself', () => {
  const a = k({ dochua: 1 });
  a.tap('oven'); a.wait(2.7); a.tap('oven');
  assert.deepEqual(a.breads[0].parts, ['dochua']);
});
test('boosters cost 60,000 and you can carry three', () => {
  const s = rich(200000);
  assert.ok(buy(s, 'chili') && buy(s, 'chili') && buy(s, 'chili'));
  assert.equal(s.boost.chili, 3);
  assert.equal(s.money, 20000);
  assert.equal(buy(s, 'chili'), false);
  assert.equal(canBuy(s, 'tea'), 'poor');
});
test('speed chili: instant for 8 s, nothing burns', () => {
  const a = kitchen([guest('student', [order('banhmi')])], { boosters: { chili: 1 } });
  a.tap('oven'); a.tap('pork'); assert.ok(a.useBooster('chili')); a.wait(0.05);
  assert.equal(a.oven.t, a.oven.perfect);
  a.wait(7.8);
  assert.equal(a.oven.t, a.oven.perfect, 'it waits for you');
  a.wait(0.3);
  assert.equal(a.boostLeft.chili, 0);
  a.wait(3);
  assert.ok(a.last('boostEnd'));
  assert.equal(a.useBooster('chili'), false, 'only had one');
});
test('tea freeze: patience stops for 8 s', () => {
  const a = kitchen([guest('student', [order('pho')])], { boosters: { tea: 1 } });
  a.wait(2); a.useBooster('tea');
  const left = a.seats[0].left;
  a.wait(7.9); assert.equal(a.seats[0].left, left);
  a.wait(1.1); assert.ok(a.seats[0].left < left);
});
test('cash ticket: double money for 10 s', () => {
  const a = kitchen([guest('tourist', [order('trada')]), guest('tourist', [order('trada')], 0.7), guest('tourist', [order('trada')], 1.4)], { boosters: { cash: 1 } });
  a.wait(1.5); for (let i = 0; i < 3; i++) a.tap('jug');
  a.tap('tray0'); const plain = a.last('served').money;
  a.useBooster('cash');
  a.tap('tray1'); assert.ok(Math.abs(a.last('served').money - 2 * (plain + 5000)) < 3000, 'the combo money too');
  a.wait(10.1);
  a.tap('tray2'); assert.ok(a.last('served').money < plain);
});
