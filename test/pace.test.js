// The good cook (0.45 s a tap) plays all levels in order and buys what it can. This is the pace of the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PACE } from '../src/data/balance.js';
import { LEVELS, LAST } from '../src/levels/index.js';
import { career } from '../tools/career.mjs';

test('pace of every level', () => {
  const save = career(LEVELS, { each: (l, r, s, bought) => {
    const name = `level ${String(l.n).padStart(2)} ${l.pace.padEnd(8)}`;
    if (l.ride) return console.log(`${name} ${r.seconds} s, heat ${Math.round(r.heat)}%, ${r.money}đ, ${r.stars} stars`);
    console.log(`${name} busy ${Math.round(r.busy * 100)}%, longest wait ${r.longestDull.toFixed(1)} s, walkouts ${r.walkouts}, ${r.seconds} s, ${r.money}đ, ${r.stars} stars ${bought.join(' ')}`);
    const [low, high] = PACE[l.pace].band;
    assert.ok(r.busy >= low && r.busy <= high, `level ${l.n} busy ${r.busy}`);
    assert.ok(r.longestDull <= 5, `level ${l.n} has ${r.longestDull} s with nothing to do`);
    assert.equal(r.walkouts, 0, `level ${l.n}`);
    assert.ok(r.seconds >= 60 && r.seconds <= 110, `level ${l.n} takes ${r.seconds} s`);
    assert.equal(r.stars, 3, `level ${l.n}`);
  } });
  assert.equal(save.day, LAST + 1, 'every level passed');
});
test('the bands are the ones from the plan', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(PACE).map(([p, x]) => [p, x.band])), { breather: [0.38, 0.55], easy: [0.45, 0.6], normal: [0.6, 0.75], rush: [0.75, 0.92], boss: [0.75, 0.92] });
});
