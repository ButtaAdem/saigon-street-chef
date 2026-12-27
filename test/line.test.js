// People walk in now, but nobody is served later than before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Kitchen } from '../src/logic/kitchen.js';
import { WALK, sec } from '../src/data/balance.js';
import { LEVELS } from '../src/levels/index.js';
import { Bot } from '../src/logic/bot.js';
import { guest, order, kitchen, the } from './help.js';

// Taps and seat times written down from commit c11d307, before anybody walked.
const OLD = JSON.parse(readFileSync(new URL('./old-seats.json', import.meta.url)));

// Lookalikes get another seat now when one is free. So a tap on a seat goes to the same guest, wherever they sit.
const guestIn = (seats, seat, time) => { let id = 0; seats.forEach(([t, s], i) => { if (s === seat && t <= time) id = i + 1; }); return id; };

test('same guests and same taps: everybody sits down at the same step as before', () => {
  for (const run of OLD) {
    const seats = [];
    const k = new Kitchen({ level: the(run.day), list: run.list, upgrades: run.upgrades, onEvent: e => { if (e.type === 'arrive') seats.push([k.time, e.seat]); } });
    let next = 0;
    while (!k.over && k.time < sec(400)) {
      while (next < run.taps.length && run.taps[next][0] === k.time) {
        const [time, what, ...args] = run.taps[next++];
        k[what](...args.map(a => {
          if (!/^seat\d$/.test(a)) return a;
          const id = guestIn(run.seats, +a[4], time), now = k.seats.findIndex(c => c && c.id === id);
          return now < 0 ? a : 'seat' + now;
        }));
      }
      k.step();
    }
    assert.equal(next, run.taps.length, run.name);
    assert.deepEqual(seats.map(s => s[0]), run.seats.map(s => s[0]), run.name);
  }
});

const tourists = (n, gap) => Array.from({ length: n }, (_, i) => guest('tourist', [order('trada')], 10 + i * gap));

test('everybody starts to walk before their time, by person', () => {
  const people = Object.keys(WALK).filter(w => ['student', 'office', 'driver', 'tourist', 'mom'].includes(w));
  for (const who of people) {
    const k = new Kitchen({ level: the(13), list: [guest(who, [order('trada')], 10)] });
    while (!k.line.length) k.step();
    const p = k.line[0];
    assert.deepEqual([k.time, p.came, p.at], [sec(10 - WALK[who]), sec(10 - WALK[who]), sec(10)], who);
    assert.deepEqual([p.id, p.who, p.reg, p.seat], [1, who, null, 0]);
    while (!k.seats[0]) k.step();
    assert.equal(k.time, sec(10), who + ' sits on time');
    assert.equal(k.line.length, 0);
  }
  assert.ok(Object.values(WALK).every(s => s >= 1.4 && s <= WALK.tu), 'grandpa is the slowest');
});

test('three stand in line at most, the next one first', () => {
  const k = new Kitchen({ level: the(13), list: tourists(9, 0.7) });
  k.useBooster('tea');
  while (k.time < sec(20)) k.step();
  assert.equal(k.seats.filter(Boolean).length, 4);
  assert.deepEqual(k.line.map(p => p.id), [5, 6, 7]);
  assert.ok(k.line.every(p => p.seat === -1 && p.at > p.came), 'no seat for them yet');
  while (k.arrived < 5) k.step();
  assert.deepEqual(k.line.map(p => p.id), [6, 7, 8]);
  assert.ok(k.line[2].came >= k.time - 1, 'number 8 had to wait for a place in line, so the walk starts now');
});

test('the kept seat is the one they get, and never the same for two', () => {
  const list = [guest('student', [order('trada')], 5), guest('mom', [order('trada'), order('pho')], 5.3), guest('driver', [order('trada')], 5.6)];
  const k = new Kitchen({ level: the(13), list, onEvent: e => { if (e.type === 'arrive') assert.equal(e.seat, kept[e.id], 'guest ' + e.id); } });
  const kept = {};
  while (k.arrived < 3) {
    const mine = k.line.map(p => p.seat).filter(s => s >= 0);
    assert.equal(new Set(mine).size, mine.length);
    k.line.forEach(p => { kept[p.id] = p.seat; });
    k.step();
  }
  assert.deepEqual(kept, { 1: 0, 2: 1, 3: 2 });
});

// Four seats. 2 and 3 share the last table.
const seated = (...looks) => {
  const k = new Kitchen({ level: the(13), list: looks.map((who, i) => guest(who, [order('pho')], 5 + i)) });
  while (k.arrived < looks.length) k.step();
  return looks.map((_, i) => k.seats.findIndex(c => c && c.id === i + 1));
};
test('two with the same look never share a table or sit side by side while another seat is free', () => {
  assert.deepEqual(seated('student', 'office', 'driver'), [0, 1, 2], 'different people sit down in order, as before');
  assert.deepEqual(seated('tourist', 'tourist'), [0, 2]);
  assert.deepEqual(seated('tourist', 'tourist', 'tourist'), [0, 2, 1], 'between two of them is still better than at one table');
  assert.deepEqual(seated('student', 'office', 'tourist', 'tourist'), [0, 1, 2, 3], 'only one seat left, so they take it');
  assert.deepEqual(seated('office', 'student', 'office'), [0, 1, 2], 'not next to each other');
  assert.deepEqual(seated('mom', 'student', 'mom'), [0, 1, 3], 'moms like the big tables, and there are no two left');
  // On every level, with a good and a slower cook
  for (const level of LEVELS.filter(l => !l.ride)) for (const tap of [0.45, 1]) {
    const k = new Kitchen({ level, onEvent: e => {
      if (e.type !== 'arrive') return;
      const same = i => i >= 0 && i < k.seats.length && i !== e.seat && k.seats[i] && k.seats[i].who === e.who && ['waiting', 'eating'].includes(k.seats[i].state);
      const twins = i => (same(i - 1) ? 1 : 0) + (same(i + 1) ? 1 : 0), table = i => (i === 2 && same(3)) || (i === 3 && same(2));
      const free = k.seats.map((c, i) => i).filter(i => !k.seats[i]);
      if (twins(e.seat)) assert.ok(free.every(i => twins(i) || table(i)), `level ${level.n}: guest ${e.id} sits next to a twin`);
      if (table(e.seat)) assert.ok(free.every(i => table(i)), `level ${level.n}: guest ${e.id} shares a table with a twin`);
    } });
    const bot = new Bot(k, { tap });
    while (!k.over) { bot.step(); k.step(); }
  }
});

test('coming is told once per guest, before arrive, and closing sends the line home', () => {
  const k = kitchen(tourists(14, 1));
  k.closeAt = sec(26);
  while (!k.over) k.step();
  const ids = type => k.log.filter(e => e.type === type).map(e => e.id);
  assert.deepEqual(ids('arrive'), ids('coming').slice(0, ids('arrive').length));
  assert.equal(new Set(ids('coming')).size, ids('coming').length);
  for (const id of ids('arrive')) assert.ok(k.log.findIndex(e => e.type === 'coming' && e.id === id) < k.log.findIndex(e => e.type === 'arrive' && e.id === id));
  assert.equal(k.line.length, 0);
});

test('people who are there at the start are already on the way before the first step', () => {
  const k = new Kitchen({ level: the(1) });
  assert.ok(k.line.length >= 1);
  assert.ok(k.line[0].came < 0 && k.line[0].at > 0);
});

test('endless: they walk in too, nobody pops up in the street', () => {
  const k = new Kitchen({ endless: true, seed: 4 });
  for (let i = 0; i < sec(90) && !k.over; i++) {
    const before = k.line.length;
    k.step();
    if (k.arrived > 1 && k.line.length > before) assert.ok(k.time - k.line[k.line.length - 1].came <= 1);
  }
  assert.ok(k.arrived >= 4);
});

test('who, reg and id go with every event about a guest', () => {
  const k = kitchen([guest('tourist', [order('trada')]), guest('driver', [order('pho')], 0.7)]);
  k.wait(1); k.tap('jug'); k.tap('jug'); k.drop('tray0', 'seat1'); k.tap('tray0');
  k.wait(2); k.tap('seat0'); k.wait(30);
  for (const type of ['coming', 'arrive', 'wrong', 'moneyOut', 'collect', 'walkout']) {
    const e = k.last(type);
    assert.ok(e, type);
    assert.equal(typeof e.id, 'number', type);
    assert.equal(e.reg, null, type);
  }
  assert.equal(k.last('moneyOut').score, k.last('served').score);
});
