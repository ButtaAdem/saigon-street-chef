import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSave, readSave, writeSave, finishDay, levelOpen, starsOf, nextLevel, endlessOpen } from '../src/logic/save.js';
import { buy } from '../src/logic/shop.js';
import { makeRng, pick } from '../src/logic/rng.js';
import { REGULARS } from '../src/data/balance.js';
import { LAST } from '../src/levels/index.js';
import { at, FIRST_PLACE } from './help.js';

const pad = list => [...list, ...Array(LAST - list.length).fill(0)];
const good = () => ({
  ...freshSave(), stars: pad([3, 2, 1, 3]), cosy: pad([0, 1]), day: 5, money: 750000, up: { pot: 1, banhmi: 2, fire: 4 }, boost: { chili: 2, tea: 0, cash: 1 },
  decor: { cloth: true, neon: true }, regulars: { na: { stars: 2, visits: 4, top: 3 } }, badges: { flame: true }, counts: { pho: 12, combo: 5 }, daily: { date: '2026-12-24', won: true }, lost: { n: 5, times: 1 },
  duo: [2, 0, 1], learned: { banhmi: true, pho: true, ride: true }, best: { kitchen: 10000, ride: 20000 }, lang: 'vi', sound: false, calm: true,
});
// What version 1 looked like, written down from the old game
const old = more => ({ v: 1, day: 1, stars: Array(15).fill(0), money: 0, up: {}, boost: { chili: 0, tea: 0, cash: 0 }, learned: {}, best: { kitchen: 0, ride: 0 }, lang: 'en', sound: true, music: true, ...more });

function sane(s) {
  assert.equal(s.v, 2);
  assert.ok(Number.isInteger(s.day) && s.day >= 1 && s.day <= LAST + 1);
  assert.equal(s.stars.length, LAST); assert.equal(s.cosy.length, LAST); assert.equal(s.duo.length, 3);
  [...s.stars, ...s.duo].forEach(n => assert.ok([0, 1, 2, 3].includes(n)));
  s.cosy.forEach(n => assert.ok([0, 1].includes(n)));
  assert.ok(Number.isInteger(s.money) && s.money >= 0 && s.money <= 999999999);
  for (const id in s.up) assert.ok(s.up[id] >= 1 && s.up[id] <= 5, id);
  for (const id in s.boost) assert.ok(s.boost[id] >= 0 && s.boost[id] <= 3);
  for (const id in s.regulars) { assert.ok(id in REGULARS); assert.ok(s.regulars[id].stars <= 5 && s.regulars[id].top >= s.regulars[id].stars && s.regulars[id].top <= 5); }
  for (const part of ['decor', 'badges', 'learned']) for (const id in s[part]) assert.equal(s[part][id], true);
  for (const id in s.counts) assert.ok(Number.isInteger(s.counts[id]) && s.counts[id] > 0);
  for (const id in s.best) assert.ok(Number.isInteger(s.best[id]) && s.best[id] >= 0 && s.best[id] <= 999999999);
  assert.ok(['en', 'vi'].includes(s.lang));
  assert.ok([null, true, false].includes(s.calm));
  assert.equal(typeof s.sound, 'boolean');
  assert.equal(typeof s.daily.won, 'boolean');
  assert.ok(Number.isInteger(s.lost.n) && s.lost.n >= 0 && s.lost.n <= LAST && Number.isInteger(s.lost.times) && s.lost.times >= 0);
  assert.equal(s.lost.n > 0, s.lost.times > 0);
}

test('a good save comes back the same', () => assert.deepEqual(readSave(writeSave(good())), good()));
test('no save is a fresh start', () => { for (const x of [null, undefined, '', '{}', 'null', '[]', '7', '"hi"']) assert.deepEqual(readSave(x), freshSave()); });
test('good parts stay, broken parts reset', () => {
  const s = readSave(JSON.stringify({ ...good(), money: 'lots', boost: null, up: { pot: 1, rocket: 9 }, decor: { cloth: 'yes', wood: true, moon: true }, regulars: { na: 7, tu: { stars: 99 }, bob: { stars: 1 } }, daily: 'now', counts: { pho: -3, chili: 4, fun: 1 } }));
  assert.equal(s.money, 300000);
  assert.deepEqual(s.up, { pot: 1 });
  assert.equal(s.day, 5);
  assert.equal(s.lang, 'vi');
  assert.deepEqual(s.boost, { chili: 0, tea: 0, cash: 0 });
  assert.deepEqual(s.decor, { wood: true });
  assert.deepEqual(s.regulars, { tu: { stars: 5, visits: 0, top: 5 } });
  assert.deepEqual(s.counts, { chili: 4 });
  assert.deepEqual(s.daily, { date: '', won: false });
});

// Ten saves from the first version. Stars, money, upgrades, boosters, dishes, language and sound have to be the same after.
const TEN = [
  old({ day: 2, stars: [2, ...Array(14).fill(0)], money: 130000, learned: { banhmi: true } }),
  old({ day: 4, stars: [3, 3, 1, ...Array(12).fill(0)], money: 0, up: { banhmi: 1 }, learned: { banhmi: true, trada: true, pho: true } }),
  old({ day: 5, stars: [1, 1, 1, 1, ...Array(11).fill(0)], money: 1234000, up: { pot: 1, banhmi: 1 }, lang: 'vi' }),
  old({ day: 9, stars: [3, 3, 3, 3, 3, 3, 3, 3, ...Array(7).fill(0)], money: 88000, up: { pot: 2, grill: 1, coffee: 1, dochua: 1 }, boost: { chili: 3, tea: 2, cash: 1 } }),
  old({ day: 16, stars: Array(15).fill(3), money: 4100000, up: { pot: 2, grill: 2, banhmi: 2, coffee: 2, dochua: 1, fan: 1, trada: 1 }, best: { kitchen: 21400, ride: 9300 } }),
  old({ day: 16, stars: Array(15).fill(1), money: 500, best: { kitchen: 1, ride: 0 }, music: false }),
  old({ day: 12, stars: [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 0, 0, 0, 0], money: 999999999, sound: false }),
  old({ day: 8, stars: [2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0], money: 65000, boost: { chili: 0, tea: 0, cash: 2 }, learned: { ride: true, caphe: true } }),
  old({}),
  old({ day: 13, stars: [3, 1, 3, 1, 3, 1, 3, 1, 3, 1, 3, 1, 0, 0, 0], money: 777000, lang: 'vi', sound: false, music: false, best: { kitchen: 0, ride: 400 } }),
];
test('ten saves from version 1 open as version 2 with nothing lost', () => {
  for (const was of TEN) {
    const s = readSave(JSON.stringify(was));
    sane(s);
    assert.deepEqual(s.stars.slice(0, 15), was.stars);
    assert.ok(s.stars.slice(15).every(n => n === 0));
    assert.equal(s.money, was.stars.some(Boolean) ? was.money : Math.max(was.money, 300000));
    for (const key of ['day', 'up', 'boost', 'learned', 'lang', 'sound', 'music']) assert.deepEqual(s[key], was[key], key);
    assert.deepEqual(s.best, { kitchen: was.best.kitchen * 150, ride: was.best.ride * 100 });
    assert.deepEqual(readSave(writeSave(s)), s, 'and it stays the same the next time');
  }
});
test('version 1 opened but never won: the start money, so the first oven is in reach', () => {
  assert.equal(readSave(JSON.stringify(old({}))).money, 300000);
  assert.equal(readSave(JSON.stringify(old({ money: 45000 }))).money, 300000);
  assert.equal(readSave(JSON.stringify(old({ money: 640000 }))).money, 640000);
  assert.equal(readSave(JSON.stringify(old({ stars: [1, ...Array(14).fill(0)], money: 1000 }))).money, 1000, 'who won a day has had it');
  assert.equal(readSave(JSON.stringify({ ...freshSave(), money: 0 })).money, 0, 'and a new save keeps what it says');
});
test('a save from a later version, or with the number in quotes, keeps its records', () => {
  for (const v of [2, 3, 99, '2', '3']) assert.deepEqual(readSave(JSON.stringify({ ...good(), v })).best, { kitchen: 10000, ride: 20000 }, String(v));
  for (const v of [1, '1', undefined, null, 'x', 0]) assert.deepEqual(readSave(JSON.stringify({ ...good(), v })).best, { kitchen: 1500000, ride: 2000000 }, String(v));
});
test('a very old save without some fields still loads', () => {
  const s = readSave(JSON.stringify({ stars: [3, 3], money: 1000 }));
  assert.equal(s.day, 3);
  assert.equal(s.money, 1000);
  sane(s);
});
test('200 broken saves of both versions never crash it', () => {
  const rng = makeRng(9), junk = [null, -5, 1e308, -1e308, 'x', '', [], {}, true, 3.7, 1e12, [[]], { a: 1 }, 'NaN', '__proto__', '2026-99-99'];
  for (let i = 0; i < 200; i++) {
    const s = i % 2 ? good() : structuredClone(TEN[i % 10]);
    let text;
    if (i % 4 === 0) text = JSON.stringify(s).slice(0, Math.floor(rng() * 300));
    else {
      const keys = Object.keys(s);
      for (let n = 0; n < 1 + i % 5; n++) {
        const k = pick(rng, keys);
        if (rng() < 0.2) delete s[k];
        else if (s[k] && typeof s[k] === 'object' && rng() < 0.5 && Object.keys(s[k]).length) s[k][pick(rng, Object.keys(s[k]))] = pick(rng, junk);
        else s[k] = pick(rng, junk);
      }
      text = JSON.stringify(s);
    }
    sane(readSave(text));
  }
});
test('the whole save goes with it: day, stars, money, shop', () => {
  let s = freshSave();
  finishDay(s, { n: 1, stars: 3, money: 600000 });
  buy(s, 'banhmi');
  s = readSave(writeSave(s));
  assert.deepEqual([s.day, s.stars[0], s.money, s.up.banhmi], [2, 3, 400000, 1]);
});
test('a worse try keeps the better stars, a lost level keeps the money and opens nothing', () => {
  const s = freshSave();
  assert.equal(finishDay(s, { n: 1, stars: 0, money: 50000 }).opened, 0);
  assert.deepEqual([s.day, s.money], [1, 350000]);
  assert.deepEqual([finishDay(s, { n: 1, stars: 3, money: 0 })].map(n => [n.opened, n.dish, n.place]), [[2, 'trada', null]]);
  assert.equal(finishDay(s, { n: 1, stars: 1, money: 0 }).opened, 0, 'already open');
  assert.deepEqual([s.day, s.stars[0]], [2, 3]);
});
test('a level opens with one star on the one before, a place with 20 and 45 stars', () => {
  const s = freshSave();
  assert.deepEqual([1, 2, at(16), LAST].map(n => levelOpen(s, n)), ['open', 'level', 'level', 'level']);
  const poor = readSave(JSON.stringify({ v: 2, stars: Array(FIRST_PLACE).fill(1) }));
  assert.deepEqual([starsOf(poor), poor.day, levelOpen(poor, at(16)), nextLevel(poor)], [FIRST_PLACE, at(16), 'stars', 0]);
  assert.ok(endlessOpen(poor), 'endless is open after the first place, also without the Market');
  // Better tries bring more stars, one at a time here. 19 is not enough, number 20 opens the Market.
  let n = 1;
  while (starsOf(poor) < 19) assert.equal(finishDay(poor, { n: n++, stars: 2, money: 0 }).opened, 0);
  const news = finishDay(poor, { n, stars: 2, money: 0 });
  assert.deepEqual([news.opened, news.place, news.dish, levelOpen(poor, at(16)), levelOpen(poor, at(17))], [at(16), 'market', 'comtam', 'open', 'level']);
});
test('winning the last level of the first place with enough stars opens the Market at once', () => {
  const s = readSave(JSON.stringify({ v: 2, stars: Array(FIRST_PLACE - 1).fill(2) }));
  const news = finishDay(s, { n: FIRST_PLACE, stars: 1, money: 0 });
  assert.deepEqual([news.opened, news.place, news.endless], [at(16), 'market', true]);
  assert.equal(finishDay(s, { n: FIRST_PLACE, stars: 2, money: 0 }).endless, false, 'told once');
});
test('cosy: the stars count, and the teacup goes when you win it in the rush', () => {
  const s = freshSave();
  finishDay(s, { n: 1, cosy: true, stars: 2, money: 0 });
  assert.deepEqual([s.stars[0], s.cosy[0], s.day], [2, 1, 2]);
  finishDay(s, { n: 1, stars: 0, money: 0 });
  assert.equal(s.cosy[0], 1, 'a lost rush changes nothing');
  finishDay(s, { n: 1, stars: 1, money: 0 });
  assert.deepEqual([s.stars[0], s.cosy[0]], [2, 0]);
  finishDay(s, { n: 1, cosy: true, stars: 3, money: 0 });
  assert.equal(s.cosy[0], 0, 'you have shown it already');
});
test('two losses in a row on the same level: offer cosy. A win, cosy or another level starts over', () => {
  let s = freshSave();
  const play = (n, stars, more = {}) => { const r = { n, stars, money: 0, ...more }; finishDay(s, r); return r.offerCosy; };
  assert.deepEqual([play(6, 0), play(6, 0), play(6, 0)], [false, true, true]);
  assert.equal(play(6, 1), false, 'won');
  assert.deepEqual([play(6, 0), play(6, 0)], [false, true], 'and it counts again from the start');
  assert.equal(play(6, 0, { cosy: true }), false, 'cosy is on already');
  assert.deepEqual([play(6, 0), play(7, 0), play(6, 0), play(6, 0)], [false, false, false, true], 'another level in between');
  assert.equal(play(6, 2, { cosy: true }), false);
  // It survives closing the page
  play(9, 0);
  s = readSave(writeSave(s));
  assert.deepEqual(s.lost, { n: 9, times: 1 });
  assert.equal(play(9, 0), true);
});
test('rides, endless, the daily and two players never offer cosy, and do not touch the count', () => {
  const s = freshSave(), play = r => { finishDay(s, r, '2026-12-26'); return r.offerCosy; };
  play({ n: 6, stars: 0, money: 0 });
  for (const r of [{ n: 4, ride: true }, { n: 0, endless: true }, { n: 0, daily: true }, { n: 1, duo: true }]) for (let i = 0; i < 3; i++) assert.equal(play({ stars: 0, money: 0, ...r }), false);
  assert.equal(play({ n: 6, stars: 0, money: 0 }), true);
});
test('a save without the count of losses opens fine, a broken count is no count', () => {
  const { lost, ...before } = good();
  assert.deepEqual(lost, { n: 5, times: 1 });
  assert.deepEqual(readSave(JSON.stringify(before)), { ...good(), lost: { n: 0, times: 0 } });
  for (const x of [null, 7, 'x', [], {}, { n: 5 }, { times: 2 }, { n: -1, times: 2 }, { n: 5, times: 'two' }]) assert.deepEqual(readSave(JSON.stringify({ ...good(), lost: x })).lost, { n: 0, times: 0 }, JSON.stringify(x));
});
test('two players: best stars per level, the wallet part goes to the wallet', () => {
  const s = freshSave();
  finishDay(s, { duo: true, n: 2, stars: 2, money: 400000, wallet: 100000 });
  finishDay(s, { duo: true, n: 2, stars: 1, money: 400000, wallet: 100000 });
  assert.deepEqual([s.duo, s.money, s.day], [[0, 2, 0], 500000, 1]);
});
test('a save with a strange version never locks the game', () => {
  const deep = '['.repeat(9000) + ']'.repeat(9000);
  for (const v of ['{"valueOf":1,"toString":1}', '{"toString":null}', '[[[]]]', deep, 'null', 'true', '1e999', '"two"', '{}']) {
    const s = readSave(`{"v":${v},"money":500000,"stars":[3,2]}`);
    assert.equal(s.money, 500000, v.slice(0, 30)); assert.equal(s.stars[0], 3); assert.equal(s.day, 3);
  }
});
