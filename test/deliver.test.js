import test from 'node:test';
import assert from 'node:assert/strict';
import { Ride } from '../src/logic/ride.js';
import { playRide, drive } from '../src/logic/driver.js';
import { PRICE, RIDE, sec } from '../src/data/balance.js';
import { LEVELS } from '../src/levels/index.js';
import { the } from './help.js';

const RIDES = LEVELS.filter(l => l.ride);

test('stops: 2, 3 and 4', () => {
  for (const [n, stops] of [[4, 2], [8, 3], [12, 4], [19, 3], [23, 3], [27, 4], [34, 3], [38, 4], [42, 4]]) assert.equal(the(n).stops, stops);
  for (const l of RIDES) assert.equal(new Ride({ level: l }).segments.filter(s => s.stop).length, l.stops, `level ${l.n}`);
});
test('a good driver: hot food, 3 stars, 60 to 100 s', () => {
  for (const level of RIDES) {
    const day = level.n, r = playRide({ level }, {});
    console.log(`day ${day}: ${r.seconds} s, heat ${Math.round(r.heat)}%, ${r.stars} stars, ${r.money}đ`);
    assert.ok(r.won && r.heat > 70 && r.stars === 3);
    assert.ok(r.seconds >= 60 && r.seconds <= 100);
  }
});
test('never steering gets fewer stars', () => {
  for (const level of RIDES) {
    const day = level.n, r = playRide({ level }, { steers: false });
    assert.ok(r.stars < 3, `day ${day}: ${r.stars}`);
    assert.ok(r.ride.over);
  }
});
test('never braking delivers nothing, and it still ends', () => {
  const r = playRide({ level: the(4) }, { brakes: false });
  assert.equal(r.stops, 0);
  assert.equal(r.stars, 0);
  assert.equal(r.won, false);
  assert.equal(r.heat, 0);
  assert.equal(r.tip, 'tip.longWay');
});

function hit(type) {
  const r = new Ride({ day: 4 });
  r.segments.forEach(s => { s.rows = []; });
  r.segments[0].rows = [{ d: 30, things: [{ type, x: r.x, look: 0 }] }];
  while (r.d < 31) r.step();
  return { r, lost: 100 - r.heat - RIDE.coolPerSecond * (r.time / 60) };
}
test('a crash costs 8% heat, a pothole 4%', () => {
  for (const type of ['scooter_red', 'scooter_white', 'driver_back', 'cone', 'dog']) assert.ok(Math.abs(hit(type).lost - 8) < 0.01, type);
  assert.ok(Math.abs(hit('pothole').lost - 4) < 0.01);
});
test('heat drops with time', () => {
  const r = new Ride({ day: 4 });
  for (let i = 0; i < sec(2); i++) r.step();
  assert.ok(Math.abs(100 - r.heat - 2 * RIDE.coolPerSecond) < 1e-6);
});
test('brake at the pin: paid base + tip x heat', () => {
  const log = [];
  const r = new Ride({ day: 4, onEvent: e => log.push(e) });
  while (!log.some(e => e.type === 'delivered')) { drive(r); r.step(); }
  const e = log.find(x => x.type === 'delivered');
  const base = e.stop.box.reduce((n, k) => n + PRICE[k], 0);
  assert.equal(e.pay, Math.round((base + 40000 * e.heat / 100) / 1000) * 1000);
  assert.equal(r.v, 0);
});
test('ride past the pin and it is the long way back', () => {
  const r = new Ride({ day: 4 });
  while (r.stats.longWays === 0) { drive(r, { brakes: false }); r.step(); }
  assert.ok(r.goal().missed === 1 && !r.goal().done);
  assert.ok(r.goal().d - r.d > RIDE.longWay - RIDE.stopAfter - 1);
  while (!r.over) { drive(r); r.step(); }
  assert.equal(r.won, true);
});
test('worked example: phở and trà đá at 80% heat pay 82,000đ', () => {
  // 45,000 + 5,000 + 40,000 x 0.8
  const r = new Ride({ day: 4 });
  r.at = r.segments.findIndex(s => s.stop);
  r.seg.stop.box = ['pho', 'trada'];
  r.d = r.seg.stop.d - 1; r.v = 0; r.braking = true;
  r.heat = 80;
  r.step();
  assert.equal(r.stats.stops, 1);
  assert.equal(r.money, 82000);
  assert.equal(r.stats.heats[0], 80 - RIDE.coolPerSecond / 60);
});
test('stars come from the money: right at a goal you have it, 1,000đ less you do not', () => {
  const r = new Ride({ level: the(8) }), [a, b, c] = r.goals;
  r.over = true; r.won = true;
  for (const [money, stars] of [[a - 1000, 0], [a, 1], [b - 1000, 1], [b, 2], [c - 1000, 2], [c, 3]]) { r.money = money; assert.equal(r.result().stars, stars, `${money}`); }
  r.won = false;
  assert.equal(r.result().stars, 0, 'cold food is no star');
});
test('every delivery has a score and a stamp', () => {
  const log = [];
  playRide({ level: the(12), onEvent: e => e.type === 'delivered' && log.push(e) }, {});
  assert.equal(log.length, 4);
  for (const e of log) { assert.equal(e.score, Math.round(e.heat)); assert.ok(['perfect', 'ngon', 'ok', 'hmm'].includes(e.stamp)); }
});
test('the tip grows with the place: 40,000, 60,000 and 80,000 for a hot box', () => {
  for (const [n, tip] of [[4, 40000], [12, 40000], [19, 60000], [27, 60000], [34, 80000], [42, 80000]]) {
    const log = [], r = playRide({ level: the(n), onEvent: e => e.type === 'delivered' && log.push(e) }, {});
    for (const e of log) assert.equal(e.pay, Math.round((e.stop.box.reduce((m, k) => m + PRICE[k], 0) + tip * e.heat / 100) / 1000) * 1000, `level ${n}`);
    assert.equal(r.stars, 3, `level ${n}`);
    assert.ok(r.money < 1000000);
  }
  assert.equal(new Ride({ endless: true }).doorTip, 40000, 'endless stays as it was, or old records mean nothing');
});
test('later rides use the road of level 12, only what you know is in the box, and friends open the door', () => {
  const who = new Set();
  for (const l of RIDES) {
    const r = new Ride({ level: l });
    if (l.n > 12) assert.deepEqual([r.rowGap(), r.crowd()], [RIDE.rowGap[12], RIDE.crowd[12]]);
    for (const s of r.segments) if (s.stop) { s.stop.box.forEach(k => assert.ok(l.knows[k], `level ${l.n} ${k}`)); if (l.place !== 'alley') who.add(s.stop.who); else assert.ok(['vy', 'man', 'grandma'].includes(s.stop.who)); }
  }
  assert.deepEqual([...who].sort(), ['grandma', 'hoa', 'man', 'na', 'tu', 'vy']);
});
