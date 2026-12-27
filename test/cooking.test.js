import test from 'node:test';
import assert from 'node:assert/strict';
import { startCook, stepCook, cookState, cookQuality, burnWarning } from '../src/logic/cooking.js';
import { sec } from '../src/data/balance.js';
import { kitchen, guest, order } from './help.js';

const at = (perfect, steps) => { const c = startCook(perfect); for (let i = 0; i < steps; i++) stepCook(c); return c; };

test('every state starts exactly on time', () => {
  for (const [name, perfect] of [['noodles', 3.2], ['pork', 3], ['bread', 2.6]]) {
    const p = sec(perfect), edges = [
      [Math.ceil(p * 0.4), 'raw', 'cooking'],
      [p, 'cooking', 'perfect'],
      [p + sec(1.5), 'perfect', 'burning'],
      [p + sec(3), 'burning', 'burnt'],
    ];
    for (const [step, before, after] of edges) {
      assert.equal(cookState(at(perfect, step - 1)), before, `${name} one step before ${after}`);
      assert.equal(cookState(at(perfect, step)), after, `${name} at ${after}`);
      assert.equal(cookState(at(perfect, step + 1)), after, `${name} one step after ${after}`);
    }
  }
});

test('quality: early, good, still good while it warns, burnt. Never idle', () => {
  const p = sec(3);
  assert.equal(cookQuality(at(3, p - 1)), 'early');
  assert.equal(cookQuality(at(3, p)), 'good');
  assert.equal(cookQuality(at(3, p + sec(2))), 'good');
  assert.equal(cookQuality(at(3, p + sec(3))), 'burnt');
  for (let i = 0; i < 500; i++) assert.match(cookQuality(at(3, i)), /^(early|good|burnt)$/);
});

test('the warning only runs in the last 1.5 s and keeps growing', () => {
  const p = sec(3);
  assert.equal(burnWarning(at(3, p + sec(1.5) - 1)), 0);
  let last = -1;
  for (let i = 0; i <= sec(1.5); i++) { const w = burnWarning(at(3, p + sec(1.5) + i)); assert.ok(w > last); last = w; }
  assert.equal(last, 1);
});

test('the quality is read before the spot is cleared', () => {
  const k = kitchen([guest('student', [order('banhmi')])]);
  k.tap('oven'); k.wait(3); k.tap('oven');
  assert.equal(k.last('plated').quality, 'good');
  assert.equal(k.oven, null);
});

test('burnt bread and pork go in the trash for 5,000', () => {
  const k = kitchen([guest('tourist', [order('banhmi')])], { purse: 20000 });
  k.tap('oven'); k.tap('pork'); k.wait(6.2);
  k.tap('oven');
  assert.equal(k.money, 15000);
  assert.equal(k.breads[0], null);
  k.tap('grill0');
  assert.equal(k.money, 10000);
  assert.equal(k.plates[0], null);
  assert.equal(k.stats.trashed, 2);
});

test('soggy noodles can still be served, as bad timing', () => {
  const k = kitchen([guest('student', [order('pho')])]);
  k.tap('noodles'); k.wait(7); k.tap('basket');
  assert.equal(k.bowls[0].bad, 1);
  assert.equal(k.last('plated').quality, 'soggy');
});
