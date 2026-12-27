import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, order } from './help.js';

test('coffee drips 5 s by itself while you make a bánh mì', () => {
  const k = kitchen([guest('tourist', [order('caphe'), order('banhmi')])]);
  k.tap('milk'); k.tap('phin0');
  assert.equal(k.tap('ice'), false, 'no ice before it is done');
  k.tap('oven'); k.wait(2.7); k.tap('oven');
  ['dochua', 'pate', 'mayo'].forEach(p => k.tap(p));
  k.tap('bread0');
  assert.equal(k.last('served').kind, 'banhmi');
  k.wait(2.2);
  assert.equal(k.last('dripped'), undefined, 'not before 5 s');
  k.wait(0.15);
  assert.equal(k.last('dripped').at, 'phin0');
  k.tap('ice'); k.tap('tray0');
  assert.equal(k.last('served').kind, 'caphe');
  assert.equal(k.last('served').acc, 1);
});
test('coffee never goes bad', () => {
  const k = kitchen([guest('tourist', [order('caphe')], 58)]);
  k.tap('milk'); k.tap('phin0'); k.wait(60);
  k.tap('ice'); k.tap('tray0');
  assert.equal(k.last('served').acc, 1);
});
test('the phin does nothing without milk', () => {
  const k = kitchen([guest('tourist', [order('caphe')])]);
  assert.equal(k.tap('phin0'), false);
});
test('trà đá is one tap, then it is ready', () => {
  const k = kitchen([guest('student', [order('trada')])]);
  k.tap('jug');
  assert.equal(k.tray[0].kind, 'trada');
  assert.ok(k.finished(k.tray[0]));
  k.tap('tray0');
  assert.equal(k.last('served').acc, 1);
});
test('the tray holds four', () => {
  const k = kitchen([guest('student', [order('trada')], 50)]);
  for (let i = 0; i < 4; i++) assert.equal(k.tap('jug'), true);
  assert.equal(k.tap('jug'), false);
});
