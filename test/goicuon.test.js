import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, order } from './help.js';

function fill(parts = ['bun', 'cilantro', 'shrimp']) {
  const k = kitchen([guest('tourist', [order('goicuon')])]);
  k.tap('paper');
  parts.forEach(p => k.tap(p));
  return k;
}

test('two swipes or two Roll taps make the same roll', () => {
  const a = fill(), b = fill(), c = fill();
  a.swipe('mat0'); a.swipe('mat0');
  b.tap('mat0'); b.tap('mat0');
  c.swipe('mat0'); c.tap('mat0');
  for (const k of [a, b, c]) {
    assert.equal(k.mats[0].rolled, true);
    k.tap('mat0');
    assert.equal(k.last('served').acc, 1);
  }
  assert.deepEqual(a.result(), b.result());
});
test('it does not roll before all three are in', () => {
  for (const parts of [[], ['bun'], ['shrimp', 'cilantro']]) {
    const k = fill(parts);
    k.swipe('mat0'); k.tap('mat0'); k.swipe('mat0');
    assert.equal(k.mats[0].swipes, 0);
    assert.equal(k.mats[0].rolled, false);
  }
});
test('the fillings work in any order', () => {
  for (const p of [['shrimp', 'bun', 'cilantro'], ['cilantro', 'shrimp', 'bun']]) {
    const k = fill(p); k.swipe(); k.swipe(); k.tap('mat0');
    assert.equal(k.last('served').acc, 1);
  }
});
test('one swipe is only half', () => {
  const k = fill(); k.swipe();
  assert.equal(k.mats[0].rolled, false);
  assert.equal(k.drop('mat0', 'seat0'), false);
  assert.ok(k.mats[0]);
});
