import test from 'node:test';
import assert from 'node:assert/strict';
import { Kitchen } from '../src/logic/kitchen.js';
import { playDay } from '../src/logic/bot.js';
import { cookState } from '../src/logic/cooking.js';
import { career } from '../tools/career.mjs';
import { LEVELS } from '../src/levels/index.js';
import { COOKS } from '../src/data/balance.js';
import { kitchen, guest, order, the, at } from './help.js';

test('three minutes of doing nothing: nobody leaves, nothing burns, the door stays open', () => {
  const log = [], k = new Kitchen({ level: the(24), cosy: true, onEvent: e => log.push(e.type) });
  for (let i = 0; i < 300; i++) k.step();
  k.tap('oven'); k.tap('noodles'); k.tap('chop');
  for (let i = 0; i < 180 * 60; i++) k.step();
  assert.ok(k.seats.every(c => c && c.state === 'waiting' && c.left === c.total));
  assert.deepEqual([k.oven, k.basket, k.grill[0].cook].map(cookState), ['perfect', 'perfect', 'perfect']);
  assert.equal(k.stats.walkouts, 0);
  assert.ok(!k.closed && !k.over);
  assert.ok(!log.includes('mood') && !log.includes('walkout') && !log.includes('closing'));
});
test('the score is as if they just sat down', () => {
  const k = kitchen([guest('student', [order('trada')])], { cosy: true });
  k.wait(60); k.tap('jug'); k.tap('tray0');
  assert.equal(k.last('served').score, 100);
});
test('early is still early, and no topping is still no topping', () => {
  const k = kitchen([guest('student', [order('banhmi')])], { cosy: true });
  k.tap('oven'); k.wait(1.5); k.tap('oven'); k.drop('bread0', 'seat0');
  assert.equal(k.last('served').score, 45);
});
test('no combo and no boosters', () => {
  const k = kitchen([0, 0.7, 1.4].map(at => guest('tourist', [order('trada')], at)), { cosy: true, boosters: { chili: 3, tea: 3, cash: 3 } });
  k.wait(2);
  for (let i = 0; i < 3; i++) { k.tap('jug'); k.tap('tray0'); }
  assert.deepEqual(k.all('served').map(e => [e.combo, e.bonus]), [[0, 0], [0, 0], [0, 0]]);
  for (const b of ['chili', 'tea', 'cash']) assert.equal(k.useBooster(b), false);
});
test('goals are 60%, rounded to 5,000', () => {
  for (const n of [1, 9, 24, 45]) {
    const k = new Kitchen({ level: the(n), cosy: true });
    assert.deepEqual(k.goals, the(n).goals.map(g => Math.round((g * 0.6) / 5000) * 5000));
    assert.equal(k.result().cosy, true);
  }
});
test('the slow cook gets three stars on 1, 6, 15, 24 and 45', () => {
  career(LEVELS, { cook: 'slow', seed: 3, each: (l, r, save) => {
    if (![1, 6, 15, 24, 45].map(at).includes(l.n)) return;
    const c = playDay({ level: l, cosy: true, upgrades: save.up, decor: save.decor, regulars: save.regulars }, COOKS.slow);
    console.log(`level ${l.n} cosy: ${c.money} of ${c.goals[2]}, ${c.stars} stars`);
    assert.equal(c.stars, 3, `level ${l.n}`);
    assert.equal(c.walkouts, 0);
  } });
});
