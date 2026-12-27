import test from 'node:test';
import assert from 'node:assert/strict';
import { accuracy, dishPay, moreGuests } from '../src/logic/money.js';
import { kitchenTip, rideTip } from '../src/logic/tips.js';
import { PRICE, CUSTOMERS, REGULARS, COMBO_PAY } from '../src/data/balance.js';
import { kitchen, guest, order, ladle } from './help.js';

test('sixteen worked examples: price + tip x score, tip in whole thousands', () => {
  // dish, who, score, money
  const list = [
    ['pho', 'student', 100, 53000], ['pho', 'student', 50, 49000], ['banhmi', 'driver', 100, 36000], ['banhmi', 'driver', 73, 34000],
    ['buncha', 'office', 85, 60000], ['buncha', 'office', 40, 55000], ['goicuon', 'tourist', 100, 60000], ['goicuon', 'tourist', 97, 59000],
    ['caphe', 'mom', 60, 32000], ['trada', 'tourist', 90, 28000], ['banhmi', 'tourist', 58, 45000], ['pho', 'mom', 0, 45000],
    ['comtam', 'office', 100, 67000], ['comtam', 'driver', 55, 58000], ['nuocmia', 'student', 85, 22000], ['nuocmia', 'tourist', 70, 33000],
  ];
  for (const [dish, who, score, want] of list) assert.equal(PRICE[dish] + dishPay(CUSTOMERS[who].tip, score), want, `${dish} ${who} ${score}`);
});
test('accuracy, for the combo', () => {
  assert.deepEqual([[0, 0], [1, 0], [0, 1], [2, 2], [5, 5]].map(a => accuracy(...a)), [1, 0.8, 0.85, 0.3, 0.1]);
});

// Tea for everyone, served with a wait in between.
function teas(waits, options) {
  const k = kitchen(Array.from({ length: 4 }, (_, i) => guest('tourist', [order('trada')], i * 0.7)), options);
  k.wait(2.5);
  for (let i = 0; i < 4; i++) k.tap('jug');
  k.tap('tray0');
  waits.forEach((w, i) => { k.wait(w); k.tap('tray' + (i + 1)); });
  return k;
}
test('4.9 s keeps the combo, 5.1 s ends it', () => {
  assert.equal(teas([4.9]).combo, 2);
  assert.equal(teas([5.1]).combo, 1);
});
test('a combo grows by one, stops at x5, and pays 0, 5, 10, 20 and 35 thousand', () => {
  const k = kitchen(Array.from({ length: 7 }, (_, i) => guest('tourist', [order('trada')], i * 0.7)));
  k.wait(3);
  for (let i = 0; i < 7; i++) { k.tap('jug'); k.tap('tray0'); k.wait(1.6); k.seats.forEach((s, n) => s && s.state === 'money' && k.tap('seat' + n)); k.wait(0.8); }
  const served = k.all('served');
  assert.deepEqual(served.map(e => e.combo), [1, 2, 3, 4, 5, 5, 5]);
  assert.deepEqual(served.map(e => e.bonus), [0, 5000, 10000, 20000, 35000, 35000, 35000]);
  for (const e of served) assert.equal(e.money, e.base + e.tip + e.bonus);
  assert.ok(COMBO_PAY[5] > PRICE.banhmi, 'at x5 the extra is worth more than a bánh mì');
});
test('a sloppy dish does not add to the combo and gets no extra', () => {
  const k = kitchen([guest('tourist', [order('trada')]), guest('student', [order('trada')], 0.7), guest('office', [order('banhmi', ['dochua', 'pate', 'mayo'])], 1.4)]);
  k.wait(2); k.tap('oven'); k.wait(2.7); k.tap('oven');
  k.tap('jug'); k.tap('jug'); k.tap('tray0'); k.tap('tray1');
  assert.equal(k.combo, 2);
  k.drop('bread0', 'seat2');                      // nothing on it
  assert.equal(k.combo, 2);
  assert.equal(k.last('served').bonus, 0);
  assert.equal(k.last('served').stamp, 'hmm');
});
test('the cash ticket doubles price, tip and combo money', () => {
  const plain = teas([0.01, 0.01], {}), twice = teas([0.01, 0.01], { boosters: { cash: 1 } });
  assert.ok(twice.boosters.cash === 1);
  const k = kitchen(Array.from({ length: 4 }, (_, i) => guest('tourist', [order('trada')], i * 0.7)), { boosters: { cash: 1 } });
  k.wait(2.5); k.useBooster('cash');
  for (let i = 0; i < 4; i++) k.tap('jug');
  k.tap('tray0'); k.wait(0.01); k.tap('tray1'); k.wait(0.01); k.tap('tray2');
  const a = plain.all('served').map(e => e.money), b = k.all('served').map(e => e.money);
  assert.deepEqual(b, a.map(m => m * 2));
  assert.equal(k.last('served').bonus, 10000);
});
test('a walkout ends the combo', () => {
  const k = kitchen([guest('driver', [order('pho')]), guest('tourist', [order('trada')], 20)]);
  k.wait(21); k.tap('jug'); k.tap('tray0');
  assert.equal(k.combo, 1);
  k.wait(1.6);
  assert.equal(k.stats.walkouts, 1);
  assert.equal(k.combo, 0);
});
test('collected money passes the goals one by one, and a star stays lit', () => {
  const k = kitchen([guest('tourist', [order('pho')]), guest('tourist', [order('trada')], 60)]);
  k.goals = [40000, 60000, 90000];
  k.tap('noodles'); k.wait(3.3); k.tap('basket'); k.tap('beef'); k.tap('herbs'); ladle(k, 0.9); k.tap('bowl0');
  assert.equal(k.stars, 0, 'served is not collected yet');
  k.wait(1.6); k.tap('seat0');
  assert.equal(k.stars, 2);
  assert.deepEqual(k.all('goal').map(e => [e.star, e.money]), [[1, k.money], [2, k.money]]);
  k.goals = [40000, k.money, 90000];
  k.tap('jug'); k.selected = 'tray0'; k.tap('trash');
  assert.equal(k.money, k.goals[1], 'throwing something away never takes a star back');
});
test('one more customer would do it: missing money by money per customer, rounded up', () => {
  // missing, money, customers -> how many, null when more than three
  for (const [missing, money, customers, want] of [
    [50000, 200000, 4, 1], [51000, 200000, 4, 2], [150000, 200000, 4, 3], [151000, 200000, 4, null], [5000, 0, 0, null], [0, 200000, 4, null],
  ]) assert.equal(moreGuests(missing, money, customers), want, `${missing} of ${money} with ${customers}`);
});
test('the results card has one tip, for the biggest reason', () => {
  const day = { ordered: 28, dishes: 28, stars: 1, walkouts: 0, late: 0, toppings: 0 };
  for (const [more, tip] of [
    [{ dishes: 20, walkouts: 6 }, 'walkouts'], [{ dishes: 20, walkouts: 1 }, 'slow'],
    [{ late: 9, toppings: 2 }, 'late'], [{ late: 2, toppings: 8 }, 'toppings'], [{ late: 1 }, 'combo'], [{ late: 1, cosy: true }, 'toppings'],
  ]) assert.equal(kitchenTip({ ...day, ...more }), 'tip.' + tip);
  const ride = { crashes: 0, potholes: 0, longWays: 0 };
  assert.equal(rideTip({ ...ride, crashes: 2, potholes: 1 }), 'tip.bumps');
  assert.equal(rideTip({ ...ride, crashes: 3, longWays: 1 }), 'tip.longWay');
  assert.equal(rideTip(ride), 'tip.boost');
});
test('late timing and wrong toppings are counted', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  k.tap('noodles'); k.wait(7); k.tap('basket'); k.tap('beef');   // soggy, and no herbs
  ladle(k, 0.9); k.drop('bowl0', 'seat0');
  assert.deepEqual([k.stats.dishes, k.stats.late, k.stats.toppings], [1, 1, 1]);
});
test('regulars are never worse tippers than a driver', () => {
  for (const id in REGULARS) assert.ok(REGULARS[id].tip >= CUSTOMERS.driver.tip, id);
});
