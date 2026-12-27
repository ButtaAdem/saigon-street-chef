// Every dish gets a score out of 100.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dishScore, stampOf } from '../src/logic/money.js';
import { kitchen, guest, order } from './help.js';

test('worked examples', () => {
  // toppings asked for, wrong ones, bad timings, patience left, score
  for (const [asked, bad, late, left, want] of [
    [4, 0, 0, 1, 100], [4, 1, 0, 1, 90], [4, 2, 0, 1, 80], [4, 4, 0, 1, 60], [4, 7, 0, 1, 60],
    [3, 0, 1, 1, 85], [3, 0, 2, 1, 70], [3, 0, 3, 1, 70], [3, 1, 1, 0.5, 57], [3, 0, 0, 0, 70],
    [0, 0, 0, 1, 100], [0, 0, 0, 0.5, 85], [0, 0, 1, 1, 85], [6, 1, 0, 0.8, 87], [2, 2, 2, 0, 0], [3, 0, 0, 0.83, 95],
  ]) assert.equal(dishScore(asked, bad, late, left), want, `${asked} ${bad} ${late} ${left}`);
});
test('the stamp changes at 95, 80 and 60', () => {
  assert.deepEqual([100, 95, 94, 80, 79, 60, 59, 0].map(stampOf), ['perfect', 'perfect', 'ngon', 'ngon', 'ok', 'ok', 'hmm', 'hmm']);
});
test('the score is read before one dish of two gives patience back', () => {
  const k = kitchen([guest('student', [order('trada'), order('banhmi')])]);
  k.wait(14.25);                                     // half of 28 s is gone, they sat down 0.3 s before the clock
  k.tap('jug'); k.tap('tray0');
  const e = k.last('served');
  assert.equal(e.score, 85);
  assert.equal(e.stamp, 'ngon');
  assert.equal(k.seats[0].orders[0].score, 85);
  assert.equal(k.seats[0].orders[1].score, null);
  assert.equal(k.seats[0].score, 85);
});
test('the customer keeps the average of both dishes', () => {
  const k = kitchen([guest('tourist', [order('trada'), order('banhmi')])]);
  k.tap('jug'); k.tap('tray0');
  k.tap('oven'); k.wait(2.7); k.tap('oven'); k.drop('bread0', 'seat0');      // no fillings at all
  const [a, b] = k.log.filter(e => e.type === 'served').map(e => e.score);
  assert.equal(a, 100);
  assert.equal(b, 58, 'right time, 2.7 s of patience gone, nothing on the bread');
  assert.equal(k.seats[0].score, 79);
  assert.equal(k.last('served').stamp, 'hmm');
});
