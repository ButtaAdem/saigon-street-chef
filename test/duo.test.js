// One cooks, one rides. Two bots play both parts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Duo, playDuo } from '../src/logic/duo.js';
import { drive } from '../src/logic/driver.js';
import { Bot } from '../src/logic/bot.js';
import { DUO } from '../src/levels/index.js';
import { DUO_GOALS } from '../src/levels/goals.js';
import { PRICE, sec } from '../src/data/balance.js';
import { dishScore, dishPay } from '../src/logic/money.js';
import { freshSave, finishDay } from '../src/logic/save.js';
import { tuneDuo } from '../tools/tune.mjs';
import { relaxedPair, NO_MISTAKES } from '../tools/person.mjs';
import { makeRng } from '../src/logic/rng.js';

const GOOD = { cook: { tap: 0.45 }, rider: {} };

test('two good bots, three levels, five seeds: 120 to 180 s, short waits, a busy cook, eight boxes', () => {
  for (const { n } of DUO) for (const seed of [null, 1, 2, 3, 4, 5]) {
    const r = playDuo({ n, seed }, GOOD);
    if (seed === null) console.log(`duo ${n}: ${r.seconds} s, cook busy ${Math.round(r.busy * 100)}%, longest wait ${r.waited.toFixed(1)} s, heat ${Math.round(r.heat)}%, ${r.money}đ, ${r.stars} stars`);
    const name = `level ${n} seed ${seed}`;
    assert.equal(r.boxes, 8, name);
    assert.ok(r.seconds >= 120 && r.seconds <= 180, `${name}: ${r.seconds} s`);
    assert.ok(r.waited <= 8, `${name}: waited ${r.waited} s`);
    assert.ok(r.busy >= 0.45 && r.busy <= 0.85, `${name}: busy ${r.busy}`);
    if (seed === null) assert.equal(r.stars, 3, name);
    assert.deepEqual([r.duo, r.ride, r.n, r.won, r.customers, r.guests], [true, false, n, true, 8, 8]);
  }
});
test('boxes: 3 or 4 dishes from the menu, three on the counter at once', () => {
  for (const { n, menu } of DUO) for (let seed = 1; seed <= 20; seed++) {
    const d = new Duo({ n, seed }), list = [...d.k.queue];
    assert.equal(list.length, 8);
    for (const b of list) {
      assert.equal(b.who, 'box');
      assert.ok(b.orders.length === 3 || b.orders.length === 4);
      assert.ok(b.orders.every(o => menu[o.kind]));
      assert.ok(b.orders.some(o => !['trada', 'caphe', 'nuocmia'].includes(o.kind)), 'never only drinks');
    }
    for (let i = 0; i < sec(4); i++) d.step();
    assert.equal(d.k.seats.length, 3);
    assert.ok(d.k.seats.every(c => c && c.who === 'box' && c.state === 'waiting'));
  }
});
test('pay to the đồng: price, 40,000 x score, combo money. The heat at the door is the last 30 points', () => {
  for (const { n } of DUO) {
    let pot = 0;
    const r = playDuo({ n }, GOOD), handed = r.log.filter(e => e.type === 'handed');
    assert.equal(handed.length, 8);
    for (const e of handed) {
      assert.equal(e.money, e.base + e.tip + e.bonus);
      assert.equal(e.tip, dishPay(40000, e.score));
      pot += e.money;
    }
    assert.equal(r.money, pot - r.trashed * 5000);
  }
  // One box by hand: phở with no herbs, bánh mì toasted too early, tea. 50% heat at the door.
  const d = new Duo({ n: 1 });
  const dishes = [{ kind: 'pho', want: ['beef', 'herbs', 'broth'], bad: 1, late: 0, bonus: 0 }, { kind: 'banhmi', want: ['dochua', 'pate', 'mayo'], bad: 0, late: 1, bonus: 5000 }, { kind: 'trada', want: [], bad: 0, late: 0, bonus: 10000 }];
  d.load = [{ id: 1, who: 'vy', dishes }];
  d.r.heat = 50;
  const seen = [];
  d.emit = e => seen.push(e);
  d.arrived({ kind: 'door', id: 1 });
  const score = Math.round((dishScore(3, 1, 0, 0.5) + dishScore(3, 0, 1, 0.5) + dishScore(0, 0, 0, 0.5)) / 3);
  assert.equal(score, 76);
  assert.deepEqual([seen[0].score, seen[0].stamp, seen[0].money], [76, 'ok', PRICE.pho + PRICE.banhmi + PRICE.trada + 30000 + 15000]);
});
test('the rider takes every packed box, one street each, then back to the stall', () => {
  const log = [], d = new Duo({ n: 1, onEvent: e => log.push(e) }), bot = new Bot(d.k);
  assert.equal(d.r.goal().kind, 'stall');
  while (!d.over) {
    bot.step(); drive(d.r); d.step();
    const last = log[log.length - 1];
    if (last && last.type === 'picked' && !last.seen) {
      last.seen = true;
      assert.deepEqual(d.load.map(b => b.id), last.ids);
      assert.equal(d.packed.length, 0);
      assert.ok(!d.k.seats.some(c => c && c.state === 'packed'), 'their places are free');
      const ahead = d.r.segments.slice(d.r.at).filter(s => s.stop && !s.stop.done).map(s => s.stop.kind);
      const done = log.filter(e => e.type === 'handed').length + last.ids.length === 8;
      assert.deepEqual(ahead, [...last.ids.map(() => 'door'), ...(done ? [] : ['stall'])]);
      assert.equal(d.r.heat, 100, 'fresh from the pan');
      for (const s of d.r.segments) assert.ok(s.len >= 110 && s.len <= 170);
    }
  }
  const ids = type => log.filter(e => e.type === type).map(e => e.id);
  assert.deepEqual(ids('handed').sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(log.filter(e => e.type === 'picked').flatMap(e => e.ids).sort(), ids('packed').sort());
  assert.equal(log[log.length - 1].type, 'over');
  assert.ok(d.k.over && d.r.over);
});
test('nothing packed: the rider waits at the stall, and goes as soon as there is a box', () => {
  const log = [], d = new Duo({ n: 1, onEvent: e => log.push(e.type + (e.on === undefined ? '' : e.on)) });
  while (!d.waiting) { drive(d.r); d.step(); }
  for (let i = 0; i < sec(5); i++) d.step();
  assert.equal(d.r.v, 0);
  assert.deepEqual(log, ['waitingtrue']);
  const bot = new Bot(d.k);
  while (!d.load.length) { bot.step(); d.step(); }
  assert.deepEqual(log, ['waitingtrue', 'packed', 'waitingfalse', 'picked']);
  for (let i = 0; i < 60; i++) { drive(d.r); d.step(); }
  assert.ok(d.r.v > 3);
});
test('the box waits in its place until the rider is there, and nobody in the kitchen gets angry', () => {
  const d = new Duo({ n: 3 }), bot = new Bot(d.k);
  for (let i = 0; i < sec(80); i++) { bot.step(); d.step(); }         // the rider rides around without a hand on the bars
  assert.equal(d.k.seats.filter(c => c && c.state === 'packed').length, 3);
  assert.equal(d.packed.length, 3);
  assert.equal(d.k.stats.walkouts, 0);
  assert.equal(d.k.money, 0, 'boxes pay at the door, not in the kitchen');
  assert.equal(d.k.spent, 5000 * d.k.stats.trashed);
  assert.equal(d.money, 0, 'and an empty pot stays at 0');
});
test('bumps cool the food, but only when there is some', () => {
  const d = new Duo({ n: 1 });
  d.r.bump({ type: 'cone', x: 0 });
  assert.equal(d.r.heat, 100);
  d.r.empty = false;
  d.r.bump({ type: 'cone', x: 0 });
  assert.equal(d.r.heat, 92);
  d.r.heat = 0.001; d.r.step();
  assert.equal(d.r.over, false, 'cold food is a bad score, not the end');
});
test('a bad cook, a bad rider: it still ends well, with less money', () => {
  for (const { n } of DUO) {
    const best = playDuo({ n }, GOOD), good = best.money;
    const cook = playDuo({ n }, { cook: { tap: 0.75, wrongEvery: 15 }, rider: {} });
    const rider = playDuo({ n }, { cook: { tap: 0.45 }, rider: { steers: false } });
    for (const r of [cook, rider]) { assert.equal(r.boxes, 8); assert.ok(r.stars >= 1, `level ${n}: ${r.money} of ${r.goals[0]}`); assert.ok(r.money < good); }
    assert.ok(rider.heat < best.heat - 8 && rider.score < best.score, `level ${n}: ${rider.heat}% heat, score ${rider.score}`);
  }
});
test('somebody does nothing: no stars, and it ends when the stall closes', () => {
  for (const who of [{ cook: null, rider: {} }, { cook: { tap: 0.45 }, rider: null }]) {
    const r = playDuo({ n: 1 }, who);
    assert.equal(r.seconds, 300);
    assert.deepEqual([r.stars, r.boxes, r.won, r.log[r.log.length - 1].type], [0, 0, false, 'over']);
    assert.match(r.tip, /^tip\./);
  }
});
test('goals come from the bots, and the result fits the save', () => {
  assert.deepEqual(tuneDuo(DUO).goals, DUO_GOALS, 'run: node tools/levels.mjs tune');
  const s = freshSave(), r = playDuo({ n: 2 }, GOOD);
  finishDay(s, r);
  assert.deepEqual([s.duo, s.money, s.day], [[0, 3, 0], 300000 + r.wallet, 1]);
  assert.equal(s.counts.comtam + s.counts.banhmi + s.counts.caphe + s.counts.nuocmia, 28);
  assert.equal(s.counts.money, undefined, 'the one-level record is for one cook');
});
test('two players is friendly: a couch pair gets the first star, also without one combo', () => {
  const people = Array.from({ length: 80 }, (_, i) => 70001 + i * 17), wins = {};
  for (const { n, goals } of DUO) {
    wins[n] = people.filter(seed => relaxedPair({ n }, makeRng(seed)).money >= goals[0]).length / people.length;
    // No mistakes, but slow and without a combo: one star is never over 80% of that.
    const clean = people.slice(0, 20).map(seed => relaxedPair({ n }, makeRng(seed), NO_MISTAKES));
    for (const r of clean) { assert.equal(r.boxes, 8); assert.ok(goals[0] <= (r.money - r.bonus) * 0.8 + 10000, `level ${n}: ${goals[0]}, without a combo ${r.money - r.bonus}`); }
    assert.ok(goals[1] - goals[0] <= 2 * (goals[2] - goals[1]) + 5000, `level ${n}: ${goals}`);
  }
  console.log(`relaxed pairs with a star: ${JSON.stringify(wins)}`);
  assert.ok(wins[1] >= 0.9 && wins[2] >= 0.72 && wins[3] >= 0.55, JSON.stringify(wins));
});
test('the same seed is the same round, and your own pans count', () => {
  const run = upgrades => { const { d, log, ...r } = playDuo({ n: 3, upgrades, seed: 7 }, GOOD); return r; };
  assert.deepEqual(run({}), run({}));
  const plain = new Duo({ n: 3 }), rich = new Duo({ n: 3, upgrades: { grill: 2, pot: 2 } });
  assert.deepEqual([plain.k.grill.length, rich.k.grill.length, rich.k.bowls.length], [2, 4, 2]);
});
test('stars look at the whole pot, a quarter of it goes into the wallet, in whole thousands', () => {
  for (const { n } of DUO) {
    const r = playDuo({ n }, GOOD);
    assert.ok(r.money >= r.goals[2]);
    assert.equal(r.wallet, Math.round(r.money / 4 / 1000) * 1000);
  }
  assert.equal(playDuo({ n: 1 }, { cook: { tap: 0.45 }, rider: null }).wallet, 0, 'never under zero, also when only bread got burnt');
  const d = new Duo({ n: 1 });
  d.earned = 100000; d.k.pay('oven', 'bread');
  assert.equal(d.money, 95000, 'food thrown away comes out of the pot');
  d.stars = 1; d.goals = [98000, 2e6, 3e6];
  assert.equal(d.money, 98000, 'but a star stays paid for');
});
