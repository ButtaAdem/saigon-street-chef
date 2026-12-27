// The lists of who comes and what they want, on every kitchen level.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, LAST, guestList, dailyLevel, opensOn, newDishOf, isRide, isNight } from '../src/levels/index.js';
import { twinIn } from '../src/logic/orders.js';
import { the, at, MADE } from './help.js';

const kitchens = LEVELS.filter(l => !l.ride);

test('the alley: rides on 4, 8, 12, nights on 9, 11, 12, 14, 15', () => {
  const alley = MADE.slice(0, 15);
  assert.deepEqual(alley.filter(isRide), [4, 8, 12]);
  assert.deepEqual(alley.filter(isNight), [9, 11, 12, 14, 15]);
});
test('dishes open in the order of the brief', () => {
  assert.deepEqual([1, 2, 3, 5, 7, 9, 16, 22].map(n => newDishOf(at(n))), ['banhmi', 'trada', 'pho', 'caphe', 'buncha', 'goicuon', 'comtam', 'nuocmia']);
  assert.equal(newDishOf(10), null);
});
test('8 to 22 customers, always the same list', () => {
  for (const l of kitchens) {
    const list = guestList(l);
    assert.equal(list.length, l.guests, `level ${l.n}`);
    assert.ok(list.length >= 8 && list.length <= 22, `level ${l.n} has ${list.length}`);
    assert.deepEqual(list, guestList(l));
  }
});
test('they come in waves, one after the other', () => {
  for (const l of kitchens) {
    assert.ok(l.waves.length >= 3, `level ${l.n}`);
    const list = guestList(l);
    for (let i = 1; i < list.length; i++) assert.ok(list[i].at > list[i - 1].at);
    assert.ok(l.close > list[list.length - 1].at + 20 * 60, `level ${l.n}: the last one still has time`);
  }
});
test('nobody orders a dish that is not on the menu or not open yet', () => {
  for (const l of kitchens) for (const c of guestList(l)) for (const o of c.orders) {
    assert.ok(l.menu[o.kind], `level ${l.n} ${o.kind}`);
    assert.ok(opensOn(o.kind) <= l.n, `level ${l.n} ${o.kind}`);
  }
});
test('the new dish comes first, alone, and plain', () => {
  for (const n of [1, 2, 3, 5, 7, 9, 16, 22]) {
    const first = guestList(the(n))[0];
    assert.deepEqual(first.orders.map(o => o.kind), [newDishOf(at(n))]);
    assert.equal(first.orders[0].note, null, `level ${n}`);
  }
});
test('mom and kid always order two', () => {
  for (const l of kitchens) for (const c of guestList(l)) if (c.who === 'mom') assert.equal(c.orders.length, 2);
  // With any seed. The first one on a level with a new dish wants only that, so it's never mom.
  for (const n of [5, 7, 16, 22]) for (let seed = 1; seed <= 60; seed++) {
    const list = guestList({ ...the(n), seed });
    for (const c of list) if (c.who === 'mom') assert.equal(c.orders.length, 2, `level ${n}, seed ${seed}`);
    assert.deepEqual(list[0].orders.map(o => o.kind), [the(n).teaches]);
  }
});
test('nobody looks like one of the last three who walked in. Regulars do not count', () => {
  for (const l of kitchens) {
    const looks = guestList(l).filter(c => !c.reg).map(c => c.who);
    looks.forEach((who, i) => assert.ok(!looks.slice(Math.max(0, i - 3), i).includes(who), `level ${l.n}: ${who} again at ${i + 1}`));
    assert.ok(new Set(looks).size >= 4, `level ${l.n} has all kinds of people`);
  }
  for (const [y, m] of [['2026', '12'], ['2027', '02']]) for (let d = 1; d <= 28; d++) for (const open of [2, 12, LAST + 1]) {
    const l = dailyLevel(`${y}-${m}-${String(d).padStart(2, '0')}`, open);
    assert.equal(twinIn(l, guestList(l)), -1, `daily ${m}-${d}`);
  }
});
test('the check for lookalikes: three back counts, four does not, and a regular in between is no help', () => {
  const list = (...who) => who.map(w => ({ who: w, reg: w === 'na' ? 'na' : null })), l = the(13);
  assert.equal(twinIn(l, list('student', 'office', 'driver', 'tourist', 'student')), -1);
  assert.equal(twinIn(l, list('student', 'office', 'driver', 'student')), 3);
  assert.equal(twinIn(l, list('student', 'na', 'office', 'na', 'student')), 4);
  assert.equal(twinIn(l, list('na', 'student', 'na')), -1);
  assert.equal(twinIn(l, list('office', 'office')), 1);
});
test('custom orders from level 10, and all three kinds show up', () => {
  const notes = n => guestList(the(n)).flatMap(c => c.orders.map(o => o.note)).filter(Boolean);
  for (const l of kitchens) if (l.n < 10) assert.equal(notes(l.n).length, 0);
  assert.ok(notes(10).length >= 3);
  const all = new Set([10, 11, 13, 14, 15].flatMap(notes));
  assert.deepEqual([...all].sort(), ['chili', 'lime', 'noherbs']);
  for (const l of kitchens) for (const c of guestList(l)) for (const o of c.orders) if (o.kind === 'comtam') assert.ok([null, 'chili'].includes(o.note));
});
