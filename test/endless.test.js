import test from 'node:test';
import assert from 'node:assert/strict';
import { playDay, Bot } from '../src/logic/bot.js';
import { Kitchen } from '../src/logic/kitchen.js';
import { Ride } from '../src/logic/ride.js';
import { playRide } from '../src/logic/driver.js';
import { freshSave, finishDay, endlessOpen } from '../src/logic/save.js';
import { the, FIRST_PLACE } from './help.js';


test('it opens after the first place', () => {
  const s = freshSave();
  for (let day = 1; day <= FIRST_PLACE; day++) {
    assert.equal(endlessOpen(s), false);
    finishDay(s, { n: day, stars: 1, money: 1000 });
  }
  assert.equal(endlessOpen(s), true);
});
test('the kitchen gets faster and ends at three walkouts', () => {
  const k = new Kitchen({ endless: true });
  assert.deepEqual([k.level.n, k.closeAt, k.seats.length], [0, Infinity, 4]);
  assert.deepEqual(k.level.menu, the(13).menu);
  const gaps = [];
  for (let i = 0; i < 60; i++) { k.arrived = i; k.queue.length = 0; k.queueEndless({ who: 'student', orders: [{ kind: 'pho' }] }); gaps.push(k.queue[0].gap); }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(mean(gaps.slice(40)) < mean(gaps.slice(0, 10)) * 0.6);
  for (const seed of [1, 2, 3]) {
    const r = playDay({ endless: true, seed, upgrades: { pot: 2, grill: 2, banhmi: 2, coffee: 2, fan: 1, trada: 1, dochua: 1 } }, { tap: 0.45 });
    assert.equal(r.walkouts, 3);
    assert.ok(r.seconds < 599, 'it ends by itself: ' + r.seconds);
    assert.ok(r.money > 0);
    assert.deepEqual([r.n, r.day, r.stars, r.more, r.tip, r.endless], [0, 0, 0, null, null, true]);
  }
  assert.equal(playDay({ endless: true }).walkouts, 3);
});
test('no lookalikes in endless either', () => {
  for (const seed of [1, 2, 3]) {
    const looks = [], k = new Kitchen({ endless: true, seed, onEvent: e => e.type === 'arrive' && looks.push(e.who) }), bot = new Bot(k);
    while (!k.over && k.time < 60 * 200) { bot.step(); k.step(); }
    assert.ok(looks.length > 20);
    looks.forEach((who, i) => assert.ok(!looks.slice(Math.max(0, i - 3), i).includes(who), `seed ${seed}: ${who} again at ${i + 1}`));
  }
});
test('the ride gets faster and ends when the food is cold', () => {
  const r = new Ride({ endless: true, seed: 3 });
  const top = level => { r.level = level; r.v = 0; r.heat = 100; r.seg.rows = []; r.d = 10; for (let i = 0; i < 160; i++) r.step(); return r.v; };
  assert.ok(top(10) > top(0) + 2);
  for (const seed of [1, 2, 3]) {
    const e = playRide({ endless: true, seed }, {});
    assert.equal(e.heat, 0);
    assert.ok(e.ride.over && e.stops > 3);
  }
});
test('the best score is kept', () => {
  const s = freshSave();
  assert.equal(finishDay(s, { endless: true, money: 500000 }).record, true);
  assert.equal(finishDay(s, { endless: true, money: 400000 }).record, false);
  assert.equal(finishDay(s, { endless: true, ride: true, money: 300000 }).record, true);
  assert.deepEqual(s.best, { kitchen: 500000, ride: 300000 }, 'in đồng');
  assert.equal(s.day, 1, 'endless opens nothing');
});
test('a delivery warms the food up by 22, never over 100', () => {
  for (const [before, after] of [[50, 72], [95, 100]]) {
    const r = new Ride({ endless: true, seed: 3 });
    r.at = r.segments.findIndex(s => s.stop);
    r.d = r.seg.stop.d; r.v = 0; r.braking = true; r.heat = before;
    r.step();
    assert.equal(r.stats.stops, 1);
    assert.ok(Math.abs(r.heat - after) < 0.01, `${before} to ${r.heat}`);
  }
});
test('a driver who never crashes gets 5 to 6 minutes', () => {
  for (const seed of [1, 2, 3, 4243, 4244, 4245]) {
    const e = playRide({ endless: true, seed }, {});
    assert.equal(e.crashes, 0);
    assert.ok(e.seconds >= 300 && e.seconds <= 360, `seed ${seed}: ${e.seconds} s`);
  }
});
