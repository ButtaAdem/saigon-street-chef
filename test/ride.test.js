import test from 'node:test';
import assert from 'node:assert/strict';
import { Ride, gapsOf } from '../src/logic/ride.js';
import { drive } from '../src/logic/driver.js';
import { RIDE, sec } from '../src/data/balance.js';
import { LEVELS } from '../src/levels/index.js';

const RIDES = LEVELS.filter(l => l.ride);

function checkRows(ride, name) {
  for (const seg of ride.segments) {
    let last = null;
    for (const row of seg.rows) {
      const gaps = gapsOf(row);
      assert.ok(gaps.length > 0, `${name}: no gap at ${row.d}`);
      assert.ok(row.things.length > 0, `${name}: empty row`);
      if (last) assert.ok(row.d - last > 12, `${name}: rows too close`);
      last = row.d;
      if (seg.stop) assert.ok(row.d < seg.stop.d - 30 || row.d > seg.stop.d + 20, `${name}: something in the way of the stop`);
    }
  }
}

test('every row on all nine rides has a free gap', () => {
  for (const level of RIDES) checkRows(new Ride({ level }), 'level ' + level.n);
});
test('every row on 50 endless streets has a free gap', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const r = new Ride({ endless: true, seed });
    for (let i = 0; i < 20; i++) { r.level = i; r.addPiece(220, i % 2 === 0); }
    checkRows(r, 'seed ' + seed);
  }
});
test('a good driver never has to hit anything', () => {
  for (const level of RIDES) {
    const r = new Ride({ level });
    while (!r.over) { drive(r); r.step(); }
    assert.equal(r.stats.crashes + r.stats.potholes, 0, 'level ' + level.n);
  }
});

// Ride up to the first corner on one side of the road, with an empty street.
function corner(side) {
  const r = new Ride({ day: 4 });
  r.segments.forEach(s => { s.rows = []; });
  const dir = r.seg.turn;
  r.steer = dir * side;
  while (r.at === 0 && r.time < sec(60)) { r.step(); r.seg.rows.length = 0; }
  return r;
}
test('the right side turns, the wrong side is about 8 s longer', () => {
  const good = corner(1), bad = corner(-1);
  assert.equal(good.stats.longWays, 0);
  assert.equal(bad.stats.longWays, 1);
  const extra = (bad.time - good.time) / 60;
  assert.ok(extra > 6.5 && extra < 9.5, `it costs ${extra} s`);
});
test('steering is quick and stays on the road', () => {
  const r = new Ride({ day: 4 });
  r.segments[0].rows = [];
  for (let i = 0; i < 90; i++) r.step();
  const x = r.x;
  r.steer = -1;
  for (let i = 0; i < 30; i++) r.step();
  assert.ok(x - r.x > 1.4, 'half a second moves you more than a lane');
  for (let i = 0; i < 120; i++) r.step();
  assert.equal(r.x, -RIDE.edge);
});
test('at a turn the middle of the road is not enough', () => {
  for (const [x, turns] of [[0, false], [RIDE.turnSide - 0.05, false], [RIDE.turnSide, true]]) {
    const r = new Ride({ day: 4 });
    r.segments.forEach(s => { s.rows = []; });
    r.d = r.seg.len - RIDE.turnRadius - 1;
    r.x = x * r.seg.turn;
    while (!r.turning && !r.stats.longWays) r.step();
    assert.equal(!!r.turning, turns, `${x} m to the side`);
  }
});

// Full speed to the first stop, brake this long after the sign says so.
function brakeAtSign(react, boost) {
  const r = new Ride({ day: 4 });
  while (r.next().type !== 'stop' || r.next().far > 60) { drive(r, { brakes: false, boosts: false }); r.step(); }
  r.steer = 0; r.seg.rows = [];
  while (boost && r.next().far > 40) r.step();
  if (boost) { r.charge = 1; r.boost(); }
  while (!r.brakeNow()) r.step();
  const v = r.v;
  for (let i = 0; i < sec(react); i++) r.step();
  r.braking = true;
  while (r.v > 0 && !r.stats.stops) r.step();
  return { r, v };
}
test('braking when the sign says so ends in the green zone', () => {
  for (const react of [0, 0.15, 0.25, 0.3, 0.5, 0.8]) for (const boost of [false, true]) {
    const { r, v } = brakeAtSign(react, boost);
    if (boost) assert.ok(v > 17, 'it was boosting');
    assert.equal(r.stats.stops, 1, `${react} s later${boost ? ', boosting' : ''}: ${(r.goal().d - r.d).toFixed(1)} m from the pin`);
  }
});
test('stopped too early: let go, it rolls on slowly, and the sign comes back in the zone', () => {
  const r = new Ride({ day: 4 });
  while (r.next().type !== 'stop' || r.next().far > 30) { drive(r, { brakes: false, boosts: false }); r.step(); }
  r.steer = 0; r.braking = true;
  while (r.v > 0) r.step();
  assert.equal(r.stats.stops, 0);
  assert.equal(r.brakeNow(), false, 'it must not tell you to brake now');
  assert.ok(r.creeping);
  r.braking = false;
  let top = 0;
  while (!r.brakeNow()) { r.step(); top = Math.max(top, r.v); }
  assert.ok(top <= RIDE.creepSpeed, `slow: ${top}`);
  for (let i = 0; i < sec(1.5); i++) r.step();
  r.braking = true;
  while (r.v > 0 && !r.stats.stops) r.step();
  assert.equal(r.stats.stops, 1);
  assert.equal(r.creeping, false);
});
