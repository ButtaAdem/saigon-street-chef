import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, order, near, regular } from './help.js';
import { moodOf } from '../src/logic/kitchen.js';
import { CUSTOMERS, REGULARS } from '../src/data/balance.js';

const tea = (k, n = 1) => { for (let i = 0; i < n; i++) k.tap('jug'); };

test('patience per person', () => {
  const want = { student: 28, office: 26, driver: 22, tourist: 34, mom: 30, ...Object.fromEntries(Object.keys(REGULARS).map(id => [id, REGULARS[id].patience])) };
  for (const who in want) {
    const k = kitchen([REGULARS[who] ? regular(who, [order('pho')]) : guest(who, [order('pho')])]);
    assert.equal(k.seats[0].total, want[who] * 60, who);
    k.wait(want[who] + 0.2);
    assert.equal(k.seats[0].state, 'waiting', who + ' is still there');
    k.wait(0.3);
    assert.equal(k.last('walkout').who, who);
  }
  assert.ok(Object.values(CUSTOMERS).every(c => c.tip <= CUSTOMERS.tourist.tip), 'the tourist tips best');
  assert.equal(CUSTOMERS.mom.dishes, 2);
});
test('three seats until day 5, four from day 6', () => {
  const list = [0, 0.7, 1.4, 2.1].map(at => guest('tourist', [order('banhmi')], at));
  for (const [day, seats] of [[1, 3], [5, 3], [6, 4], [15, 4]]) {
    const k = kitchen(list, { day }); k.wait(5);
    assert.equal(k.seats.length, seats, 'day ' + day);
    assert.equal(k.seats.filter(Boolean).length, seats);
  }
});
test('on day 2 they stay, on day 3 they walk out', () => {
  const list = () => [guest('driver', [order('banhmi')])];
  const two = kitchen(list(), { day: 2 }), three = kitchen(list(), { day: 3 });
  two.wait(40); three.wait(40);
  assert.equal(two.seats[0].state, 'waiting');
  assert.equal(moodOf(two.seats[0]), 'angry');
  assert.equal(two.stats.walkouts, 0);
  assert.equal(three.stats.walkouts, 1);
});
test('one dish of two gives back 25%', () => {
  const k = kitchen([guest('student', [order('trada'), order('banhmi')])]);
  k.wait(15); tea(k);
  const before = k.seats[0].left;
  k.tap('tray0');
  assert.equal(k.seats[0].left - before, 28 * 60 * 0.25);
  assert.equal(k.seats[0].state, 'waiting');
});
test('it never gives more than full', () => {
  const k = kitchen([guest('student', [order('trada'), order('banhmi')])]);
  k.wait(1); tea(k); k.tap('tray0');
  assert.equal(k.seats[0].left, k.seats[0].total);
});
test('a wrong dish: 3 s lost, combo gone, the dish goes back', () => {
  const k = kitchen([guest('tourist', [order('trada')]), guest('mom', [order('pho')], 0.7)]);
  k.wait(1); tea(k, 2); k.tap('tray0');
  assert.equal(k.combo, 1);
  const before = k.seats[1].left;
  k.drop('tray1', 'seat1');
  assert.equal(before - k.seats[1].left, 180);
  assert.equal(k.combo, 0);
  assert.equal(k.tray[1].kind, 'trada');
  assert.equal(k.stats.wrong, 1);
});
test('they eat 1.5 s, leave money, and it collects itself after 4 s', () => {
  const k = kitchen([guest('tourist', [order('trada')]), guest('tourist', [order('pho')], 60)]);
  tea(k); k.tap('tray0');
  assert.equal(moodOf(k.seats[0]), 'eat');
  k.wait(1.4); assert.equal(k.seats[0].state, 'eating');
  k.wait(0.2); assert.equal(k.seats[0].state, 'money');
  assert.equal(k.money, 0);
  k.wait(3.8); assert.equal(k.seats[0].state, 'money');
  k.wait(0.2);
  assert.equal(k.seats[0], null);
  assert.equal(k.money, k.last('served').money);
  assert.equal(k.last('collect').self, true);
});
test('taps over three piles take all three', () => {
  const k = kitchen([0, 0.7, 1.4].map(at => guest('tourist', [order('trada')], at)));
  k.wait(2); tea(k, 3);
  for (let i = 0; i < 3; i++) k.tap('tray' + i);
  k.wait(1.6);
  for (let i = 0; i < 3; i++) assert.equal(k.tap('seat' + i), true);
  assert.equal(k.money, k.log.filter(e => e.type === 'served').reduce((n, e) => n + e.money, 0));
  assert.ok(k.seats.every(s => !s));
});
test('the next customer needs an empty seat', () => {
  const list = Array.from({ length: 5 }, (_, i) => guest('tourist', [order('trada')], i * 0.7));
  const k = kitchen(list);
  k.wait(6);
  assert.equal(k.arrived, 4);
  tea(k); k.tap('tray0'); k.wait(1.6);
  const seat = k.last('served').seat;
  k.tap('seat' + seat); k.wait(0.1);
  assert.equal(k.arrived, 5);
  assert.equal(k.seats[seat].id, 5);
});
test('faces: happy, waiting, worried, angry', () => {
  const face = p => moodOf({ state: 'waiting', left: p, total: 100 });
  assert.deepEqual([76, 75, 50, 49, 25, 24, 0].map(face), ['happy', 'wait', 'wait', 'worried', 'worried', 'angry', 'angry']);
});
test('fan and trà đá make them wait longer', () => {
  const total = up => kitchen([guest('student', [order('pho')])], { upgrades: up }).seats[0].total / 60;
  assert.ok(near(total({ fan: 1 }), 33.6, 0.02));
  assert.ok(near(total({ trada: 1 }), 35, 0.02));
});
test('who leaves after one dish of two still pays for that one', () => {
  const k = kitchen([guest('student', [order('trada'), order('pho')])]);
  tea(k); k.tap('tray0');
  const paid = k.last('served').money;
  assert.ok(paid >= 12000);
  assert.equal(k.money, 0, 'not yet, they are still waiting');
  k.wait(40);
  assert.equal(k.stats.walkouts, 1);
  assert.equal(k.money, paid);
});
