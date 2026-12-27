import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { playDay } from '../src/logic/bot.js';
import { career } from '../tools/career.mjs';
import { FIRST_PLACE } from './help.js';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

test('a slow cook who buys along gets a star in every kitchen', () => {
  for (const seed of SEEDS) career(LEVELS, { cook: 'slow', seed, each: (l, r) => {
    if (l.ride) return;
    if (seed === 1) console.log(`level ${String(l.n).padStart(2)} slow cook: ${r.stars} stars, ${r.money} of ${l.goals[0]}, ${r.dishes}/${r.ordered} dishes, ${r.walkouts} walkouts`);
    assert.ok(r.stars >= 1, `level ${l.n} seed ${seed}: ${r.money} of ${l.goals[0]}`);
  } });
});
test('in the first place also without a single upgrade', () => {
  for (const seed of SEEDS) career(LEVELS.slice(0, FIRST_PLACE), { cook: 'slow', seed, buys: false, each: (l, r) => {
    if (!l.ride) assert.ok(r.stars >= 1, `level ${l.n} seed ${seed}: ${r.money} of ${l.goals[0]}`);
  } });
});
test('a good cook gets three stars everywhere', () => {
  career(LEVELS, { each: (l, r) => assert.equal(r.stars, 3, `level ${l.n}: ${r.money} of ${l.goals[2]}`) });
});
test('doing nothing gets nothing, and the level still ends', () => {
  for (const level of LEVELS.filter(l => !l.ride)) {
    const r = playDay({ level });
    assert.equal(r.stars, 0);
    assert.equal(r.money, 0);
    assert.ok(r.k.over);
  }
});
