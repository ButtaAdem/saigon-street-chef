import test from 'node:test';
import assert from 'node:assert/strict';
import { Kitchen } from '../src/logic/kitchen.js';
import { Bot } from '../src/logic/bot.js';
import { handMove } from '../src/logic/cook.js';
import { guest, order, kitchen, the } from './help.js';
import { sec } from '../src/data/balance.js';


test('following only the hand serves all six dishes at accuracy 1', () => {
  const kinds = ['banhmi', 'trada', 'pho', 'caphe', 'buncha', 'goicuon'];
  for (const kind of kinds) {
    const served = [];
    const k = new Kitchen({ level: the(13), list: [guest('tourist', [order(kind)])], onEvent: e => e.type === 'served' && served.push(e) });
    const bot = new Bot(k, { handOnly: {} });
    while (!k.over) { bot.step(); k.step(); }
    assert.equal(served.length, 1, kind);
    assert.equal(served[0].acc, 1, kind);
  }
});
// The real game remembers a dish after the first good one, so this does too.
function day1(learned = {}) {
  const k = new Kitchen({ level: the(1), onEvent: e => { if (e.type === 'served' && e.acc >= 0.8) learned[e.kind] = true; } });
  return { k, learned };
}
test('following only the hand passes day 1, also when you play it again', () => {
  for (const known of [{}, { banhmi: true }]) {
    const { k, learned } = day1(known);
    const bot = new Bot(k, { handOnly: learned });
    while (!k.over) { bot.step(); k.step(); }
    const r = k.result();
    assert.ok(r.stars >= 1, `${r.stars} stars, ${r.dishes} of ${r.ordered}`);
    assert.equal(r.accuracy, 1);
  }
});
test('day 1: the hand leads for two dishes, then waits until you stand still for 2.5 s', () => {
  const { k, learned } = day1();
  const bot = new Bot(k);
  const wait = s => { for (let i = 0; i < sec(s); i++) k.step(); };
  while (k.stats.dishes < 1) { bot.step(); k.step(); }
  while (!k.waitingFor('banhmi').length) k.step();
  assert.ok(handMove(k, learned), 'still there after one dish');
  while (k.stats.dishes < 2) { bot.step(); k.step(); }
  while (!k.waitingFor('banhmi').length || k.oven || k.breads[0]) { bot.step(); k.step(); }
  wait(0.1); k.tap('oven');
  assert.equal(handMove(k, learned), null, 'you just did something');
  wait(2.3); assert.equal(handMove(k, learned), null);
  wait(0.4); assert.ok(handMove(k, learned), 'now it helps');
  k.tap('trash'); assert.ok(handMove(k, learned), 'a tap that does nothing does not send it away');
  k.tap('oven'); assert.equal(handMove(k, learned), null);
});
test('no hand for a dish you already know', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  assert.equal(handMove(k, { pho: true }), null);
  assert.equal(handMove(k, {}).target, 'noodles');
});
test('ignoring the hand is fine, every other tap still works', () => {
  const k = kitchen([guest('tourist', [order('pho'), order('banhmi')])]);
  assert.ok(handMove(k, {}));
  for (const t of ['oven', 'pork', 'milk', 'jug', 'paper', 'noodles']) assert.equal(k.tap(t), true, t);
});
