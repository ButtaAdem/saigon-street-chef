// Every goal in goals.js against bots that play right now.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, LAST } from '../src/levels/index.js';
import { GOALS } from '../src/levels/goals.js';
import { goalsFrom, firstShare, cosyGoals, goalsFor } from '../src/logic/goals.js';
import { spread, often } from '../src/logic/money.js';
import { Kitchen } from '../src/logic/kitchen.js';
import { Ride } from '../src/logic/ride.js';
import { Bot } from '../src/logic/bot.js';
import { buyWhatItCan } from '../src/logic/bot.js';
import { freshSave, finishDay } from '../src/logic/save.js';
import { PRICE, RIDE, GOAL, sec } from '../src/data/balance.js';
import { career } from '../tools/career.mjs';
import { relaxedCook, relaxedRide } from '../tools/person.mjs';
import { makeRng } from '../src/logic/rng.js';
import { the, FIRST_PLACE } from './help.js';

const good = {}, slow = {};
career(LEVELS, { each: (l, r) => { good[l.n] = r.money; } });
for (let seed = 1; seed <= 8; seed++) for (const buys of [true, false]) {
  career(buys ? LEVELS : LEVELS.slice(0, FIRST_PLACE), { cook: 'slow', seed, buys, each: (l, r) => { slow[l.n] = Math.min(slow[l.n] ?? Infinity, r.money); } });
}
// 150 relaxed people who are not the ones the tool asked. Each plays every level once and buys what it can. Every second
// one only just makes a star on the rides, so they have less money for the shop.
const tries = {}, PEOPLE = Array.from({ length: 150 }, (_, i) => 90001 + i * 13);
const rides = Object.fromEntries(LEVELS.filter(l => l.ride).map(l => [l.n, relaxedRide(l, makeRng(l.n + 700))]));
PEOPLE.forEach((seed, i) => {
  const save = freshSave(), rng = makeRng(seed);
  for (const level of LEVELS) {
    if (level.ride) { finishDay(save, { ...rides[level.n], stars: 1, money: i % 2 ? level.goals[0] : rides[level.n].money }); buyWhatItCan(save); continue; }
    const r = relaxedCook({ level, upgrades: save.up, decor: save.decor, regulars: save.regulars }, rng);
    (tries[level.n] = tries[level.n] || []).push(r.money);
    finishDay(save, { ...r, stars: 1 });
    buyWhatItCan(save);
  }
});
const wins = (l, goal = l.goals[0]) => tries[l.n].filter(m => m >= goal).length / PEOPLE.length;

test('kitchens: 3 stars is 88% of the good cook, 1 star the line from 50 to 70% or less, 2 stars halfway', () => {
  for (const l of LEVELS.filter(x => !x.ride)) {
    const [a, b, c] = l.goals;
    assert.deepEqual(l.goals, GOALS[l.n], `level ${l.n} has goals from the tool`);
    for (const g of l.goals) assert.equal(g % 5000, 0, `level ${l.n}`);
    assert.ok(Math.abs(c - good[l.n] * 0.88) <= 2500, `level ${l.n}: 3 stars ${c}, good cook ${good[l.n]}`);
    const line = good[l.n] * (0.5 + 0.2 * Math.min(1, (l.n - 1) / 44)), cap = slow[l.n] * 0.95, one = Math.min(line, cap);
    assert.ok(a <= cap, `level ${l.n}: ${a} is over what a slow cook can do, ${cap}`);
    assert.ok(a <= line + 2500, `level ${l.n}: 1 star ${a} is over the line, ${line}`);
    // Under both only when the relaxed people need it: 5 of 100 more would not make the line.
    if (a < one - 5000) assert.ok(wins(l, one) < GOAL.relaxed[l.pace] + 0.05, `level ${l.n}: 1 star ${a}, and ${wins(l, one)} of the people make ${one}`);
    // Halfway from the line, or halfway from the lower star when that gap got silly.
    const from = b - a > 2 * (c - b) + 5000 ? null : [(one + c) / 2, (a + c) / 2];
    assert.ok(from && from.some(x => Math.abs(b - x) <= 5000), `level ${l.n}: ${l.goals}`);
    assert.ok(a < b && b < c, `level ${l.n}`);
  }
});
test('no walls: relaxed people get the first star as often as the pace promises', () => {
  assert.deepEqual(GOAL.relaxed, { breather: 0.9, easy: 0.9, normal: 0.8, rush: 0.6, boss: 0.5 });
  const kitchens = LEVELS.filter(l => !l.ride);
  console.log(kitchens.map(l => `${l.n} ${Math.round(wins(l) * 100)}%`).join(', '));
  // The tool asked 120 people, these are others. A few points of luck are fine.
  for (const l of kitchens) assert.ok(wins(l) >= GOAL.relaxed[l.pace] - 0.07, `level ${l.n}, ${l.pace}: ${wins(l)}`);
  assert.ok(wins(the(13)) >= wins(the(15)), '13 is not harder than the big night');
  assert.ok(wins(the(41)) >= 0.85, 'an easy level feels easy');
  // A ride is the same for everybody
  for (const n in rides) assert.ok(rides[n].stars >= 1, `ride ${n}`);
});
test('the first star comes down for relaxed people, two and three stay', () => {
  assert.deepEqual(spread(600000, 900000, 580000), [580000, 750000, 900000]);
  assert.deepEqual(spread(600000, 900000, 700000), [600000, 750000, 900000], 'never up');
  assert.deepEqual(spread(600000, 900000, 583999), [580000, 750000, 900000], 'rounded down');
  assert.deepEqual(spread(600000, 900000, 300000), [300000, 600000, 900000], 'the gap got silly, so two goes to the middle');
  assert.deepEqual(goalsFrom(1000000, 1000000, 1, 400000), [400000, 690000, 880000]);
  const ten = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  assert.deepEqual([0.9, 0.8, 0.5].map(part => often(ten, part)), [2, 3, 6], 'nine of ten make 2 or more');
  assert.equal(ten[0], 10, 'the list stays as it is');
});
test('the line and the rounding', () => {
  assert.equal(firstShare(1), 0.5);
  assert.ok(Math.abs(firstShare(45) - 0.7) < 1e-9);
  assert.ok(Math.abs(firstShare(23) - 0.6) < 1e-9);
  assert.equal(firstShare(60), firstShare(45), 'later levels stay at 70%');
  assert.deepEqual(goalsFrom(1000000, 1000000, 1), [500000, 690000, 880000]);
  assert.deepEqual(goalsFrom(1000000, 500000, 45), [475000, 680000, 880000], 'the slow cook is the limit');
  assert.deepEqual(goalsFrom(1000000, 503000, 45)[0], 475000, 'and it is rounded down there');
  assert.deepEqual(cosyGoals([200000, 275000, 350000]), [120000, 165000, 210000]);
});
test('rides: the price of all boxes plus 5, 55 and 76% of the tips', () => {
  const tip = { alley: 40000, market: 60000, river: 80000 };
  for (const l of LEVELS.filter(x => x.ride)) {
    const r = new Ride({ level: l }), stops = r.segments.filter(s => s.stop).map(s => s.stop);
    const food = stops.reduce((n, s) => n + s.box.reduce((m, k) => m + PRICE[k], 0), 0);
    assert.deepEqual(l.goals, RIDE.stars.map(h => Math.round((food + tip[l.place] * l.stops * h) / 1000) * 1000), `level ${l.n}`);
    assert.deepEqual(r.goals, l.goals);
  }
});

// Six levels. The cook goes home once this share of the first goal is on the table, so it is not enough.
test('a lost level keeps the money and says how many more customers', () => {
  let said = 0;
  for (const [n, share] of [[1, 0.6], [2, 0.3], [5, 0.7], [9, 0.8], [16, 0.75], [33, 0.35]]) {
    const k = new Kitchen({ level: the(n) }), bot = new Bot(k), unpaid = () => k.seats.reduce((m, c) => m + (c ? c.earned : 0), 0);
    let home = 0;
    while (!k.over) {
      if (!home && k.money + unpaid() >= k.goals[0] * share) home = k.time;
      if (!home) bot.step();
      else if (k.time > home + sec(8)) k.closeAt = Math.min(k.closeAt, k.time);
      k.step();
    }
    const r = k.result();
    assert.equal(r.stars, 0, `level ${n}: ${r.money} of ${r.goals[0]}`);
    assert.equal(r.won, false);
    assert.ok(r.money > 0);
    const want = Math.ceil((r.goals[0] - r.money) / (r.money / r.customers));
    assert.equal(r.more, want >= 1 && want <= 3 ? want : null, `level ${n}: ${r.money} of ${r.goals[0]}, ${r.customers} customers`);
    assert.match(r.tip, /^tip\./);
    if (r.more) said++;
  }
  assert.ok(said >= 3 && said < 6, `${said} of 6 were close`);
});
test('goals for a level without goals of its own', () => {
  const save = { ...freshSave(), day: 12 };
  const [a, b, c] = goalsFor(the(9), save);
  assert.ok(a > 100000 && a < b && b < c && c % 5000 === 0);
  assert.deepEqual(goalsFor(the(9), save), [a, b, c]);
  assert.deepEqual(goalsFor(the(19), save), the(19).goals);
});
