import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, order, ladle } from './help.js';

function make({ boil = 3.5, hold = 0.9, first = ['beef', 'herbs'] } = {}) {
  const k = kitchen([guest('tourist', [order('pho')])]);
  k.tap('noodles'); k.wait(boil); k.tap('basket');
  for (const p of first) k.tap(p);
  ladle(k, hold);
  k.tap('bowl0');
  return k.last('served');
}

test('done right it is worth 1', () => assert.equal(make().acc, 1));
test('beef, herbs and broth work in any order', () => {
  for (const order_ of [['beef', 'pot', 'herbs'], ['herbs', 'beef', 'pot'], ['pot', 'herbs', 'beef']]) {
    const k = kitchen([guest('tourist', [order('pho')])]);
    k.tap('noodles'); k.wait(3.5); k.tap('basket');
    for (const p of order_) p === 'pot' ? ladle(k, 0.9) : k.tap(p);
    k.tap('bowl0');
    assert.equal(k.last('served').acc, 1, order_.join());
  }
});
test('early noodles cost 0.2', () => assert.equal(make({ boil: 2.5 }).acc, 0.8));
test('soggy noodles cost 0.2', () => assert.equal(make({ boil: 7 }).acc, 0.8));
test('a short ladle costs 0.2', () => assert.equal(make({ hold: 0.4 }).acc, 0.8));
test('a long ladle costs 0.2', () => assert.equal(make({ hold: 1.4 }).acc, 0.8));
test('two bad timings cost 0.4', () => assert.equal(make({ boil: 7, hold: 0.4 }).acc, 0.6));
test('the green is 0.7 to 1.1 s', () => {
  for (const [hold, acc] of [[0.68, 0.8], [0.7, 1], [1.1, 1], [1.12, 0.8]]) assert.equal(make({ hold }).acc, acc, hold + ' s');
});
test('hold too long and it pours by itself', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  k.tap('noodles'); k.wait(3.5); k.tap('basket');
  k.press('pot'); k.wait(2);
  assert.equal(k.ladle, null);
  assert.ok(k.bowls[0].parts.includes('broth'));
  assert.equal(k.last('add').how, 'long');
});
test('a quick tap on the pot pours nothing', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  k.tap('noodles'); k.wait(3.5); k.tap('basket');
  ladle(k, 0.1);
  assert.ok(!k.bowls[0].parts.includes('broth'));
});
test('raw noodles stay in the basket', () => {
  const k = kitchen([guest('student', [order('pho')])]);
  k.tap('noodles'); k.wait(0.5);
  assert.equal(k.tap('basket'), false);
  assert.ok(k.basket);
});
test('a pause in the middle gives the pour back', () => {
  const k = kitchen([guest('tourist', [order('pho')])]);
  k.tap('noodles'); k.wait(3.5); k.tap('basket'); k.tap('beef'); k.tap('herbs');
  k.press('pot'); k.wait(0.5); k.keepPour();
  assert.equal(k.ladle, null);
  assert.ok(!k.bowls[0].parts.includes('broth'), 'the bowl is not done');
  k.wait(2);
  assert.ok(!k.bowls[0].parts.includes('broth'), 'nothing pours while nobody holds the pot');
  ladle(k, 0.4);                       // 0.5 + 0.4 is in the green
  k.tap('bowl0');
  assert.equal(k.last('served').acc, 1);
});
