import test from 'node:test';
import assert from 'node:assert/strict';
import { FILLINGS } from '../src/data/balance.js';
import { LEVELS, guestList } from '../src/levels/index.js';
import { shuffle, makeRng } from '../src/logic/rng.js';
import { kitchen, guest, order } from './help.js';

const WANT = ['dochua', 'pate', 'mayo', 'cucumber'];
function make(fillings, want = WANT) {
  const k = kitchen([guest('tourist', [order('banhmi', want)])]);
  k.tap('oven'); k.wait(3); k.tap('oven');
  for (const f of fillings) k.tap(f);
  k.drop('bread0', 'seat0');
  return k;
}
const acc = (fillings, want) => make(fillings, want).last('served').acc;

test('any order works', () => {
  const rng = makeRng(3);
  for (let i = 0; i < 20; i++) assert.equal(acc(shuffle(rng, WANT)), 1);
});
test('all six fillings work', () => assert.equal(acc(FILLINGS, FILLINGS), 1));
test('a missing filling costs 0.15', () => assert.equal(acc(['dochua', 'pate', 'mayo']), 0.85));
test('an extra filling costs 0.15', () => assert.equal(acc([...WANT, 'chalua']), 0.85));
test('a wrong one instead of a right one costs both', () => assert.equal(acc(['dochua', 'pate', 'mayo', 'chalua']), 0.7));
test('it never goes under 0.1', () => assert.equal(acc([], FILLINGS), 0.1));
test('early bread is bad timing', () => {
  const k = kitchen([guest('tourist', [order('banhmi', WANT)])]);
  k.tap('oven'); k.wait(2); k.tap('oven');
  WANT.forEach(f => k.tap(f)); k.tap('bread0');
  assert.equal(k.last('served').acc, 0.8);
});
test('the same filling never goes on twice', () => {
  const k = make([]);
  const j = kitchen([guest('tourist', [order('banhmi', WANT)])]);
  j.tap('oven'); j.wait(3); j.tap('oven'); j.tap('pate');
  assert.equal(j.tap('pate'), false);
  assert.deepEqual(j.breads[0].parts, ['pate']);
  assert.ok(k);
});
test('every ticket has 3 to 6 fillings, đồ chua always, no doubles', () => {
  for (const d of LEVELS.filter(l => !l.ride)) for (const c of guestList(d)) for (const o of c.orders.filter(o => o.kind === 'banhmi')) {
    const f = o.want.filter(p => p !== 'chili');
    assert.ok(f.length >= 3 && f.length <= 6, `level ${d.n}`);
    assert.ok(f.includes('dochua'));
    assert.equal(new Set(o.want).size, o.want.length);
    f.forEach(p => assert.ok(FILLINGS.includes(p)));
  }
});
