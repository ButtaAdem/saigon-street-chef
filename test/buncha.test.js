import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, order } from './help.js';

function make(one, two) {
  const k = kitchen([guest('tourist', [order('buncha')])]);
  k.tap('pork'); k.wait(one); k.tap('grill0'); k.wait(two); k.tap('grill0');
  k.tap('bun'); k.tap('herbs'); k.tap('plate0');
  return k;
}
const acc = (a, b) => make(a, b).last('served').acc;

test('both sides in the green is worth 1', () => assert.equal(acc(3.5, 3.5), 1));
test('an early flip costs 0.2', () => assert.equal(acc(2, 3.5), 0.8));
test('taking it off early costs 0.2', () => assert.equal(acc(3.5, 2), 0.8));
test('both early costs 0.4', () => assert.equal(acc(2, 2), 0.6));
test('a late flip, while it warns, is still good', () => assert.equal(acc(5.5, 5.5), 1));
test('burnt on side one is trash only', () => {
  const k = kitchen([guest('tourist', [order('buncha')])], { purse: 20000 });
  k.tap('pork'); k.wait(6.1); k.tap('grill0');
  assert.equal(k.last('trash').what, 'pork');
  assert.equal(k.grill[0], null);
  assert.equal(k.money, 15000);
});
test('burnt on side two is trash only', () => {
  const k = kitchen([guest('tourist', [order('buncha')])], { purse: 20000 });
  k.tap('pork'); k.wait(3.2); k.tap('grill0'); k.wait(6.1); k.tap('grill0');
  assert.equal(k.plates[0], null);
  assert.equal(k.money, 15000);
});
test('a flip never makes it cook longer', () => {
  for (const flipAt of [1.3, 2, 2.9, 3, 4, 5.9]) {
    const k = kitchen([guest('tourist', [order('buncha')])]);
    k.tap('pork'); k.wait(flipAt);
    const left = 3 * 60;
    k.tap('grill0');
    assert.equal(k.grill[0].side, 2);
    assert.equal(k.grill[0].cook.perfect - k.grill[0].cook.t, left, 'side two is 3 s, whenever you flip');
  }
});
test('bún and herbs work in either order, after the pork', () => {
  const k = kitchen([guest('tourist', [order('buncha')])]);
  assert.equal(k.tap('herbs'), false);
  k.tap('pork'); k.wait(3.2); k.tap('grill0'); k.wait(3.2); k.tap('grill0');
  k.tap('herbs'); k.tap('bun'); k.tap('plate0');
  assert.equal(k.last('served').acc, 1);
});
