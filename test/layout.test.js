import test from 'node:test';
import assert from 'node:assert/strict';
import { zonesFor, hitZone, spotsFor } from '../src/data/layout.js';
import { Kitchen } from '../src/logic/kitchen.js';
import { the } from './help.js';

const PHONE = 390 / 756;     // an 844 x 390 phone
// Level 1 and 6 are the old counter, 16 has cơm tấm, 32 nước mía, 24 both.
const every = [{}, { pot: 2, grill: 2, banhmi: 2, coffee: 2 }].flatMap(upgrades => [1, 6, 16, 32, 24].map(n => zonesFor(new Kitchen({ level: the(n), upgrades }))));

test('food spots on a phone: 28 px on the short side, 44 on the long one', () => {
  for (const z of every) for (const name in z) {
    const a = z[name][2] * PHONE, b = z[name][3] * PHONE;
    assert.ok(Math.min(a, b) >= 28 && Math.max(a, b) >= 44, `${name} ${a.toFixed(1)} x ${b.toFixed(1)}`);
  }
});
test('none overlap', () => {
  for (const z of every) {
    const n = Object.keys(z);
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) {
      const a = z[n[i]], b = z[n[j]];
      const ox = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
      const oy = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
      assert.ok(ox < 0.01 || oy < 0.01, `${n[i]} and ${n[j]}`);
    }
  }
});
test('12 px off the middle still hits the right one', () => {
  const off = 12 / PHONE;
  for (const z of every) for (const name in z) {
    const [x, y, w, h] = z[name], cx = x + w / 2, cy = y + h / 2;
    for (const [dx, dy] of [[off, 0], [-off, 0], [0, off], [0, -off]]) assert.equal(hitZone(z, cx + dx, cy + dy), name);
  }
});
test('each corner has its own spots, and things lie on their own spot', () => {
  const names = n => Object.keys(zonesFor(new Kitchen({ level: the(n) })));
  const has = (n, list) => list.filter(x => names(n).includes(x));
  assert.deepEqual(has(6, ['pork', 'bun', 'chop', 'rice', 'egg', 'jug', 'cane']), ['pork', 'bun', 'jug']);
  assert.deepEqual(has(16, ['pork', 'bun', 'chop', 'rice', 'egg', 'jug', 'cane']), ['chop', 'rice', 'egg', 'jug']);
  assert.deepEqual(has(32, ['pork', 'bun', 'chop', 'rice', 'egg', 'jug', 'cane']), ['pork', 'bun', 'cane']);
  for (const n of [6, 24]) {
    const k = new Kitchen({ level: the(n) }), z = zonesFor(k), spots = spotsFor(k);
    for (const name of ['plate0', 'chop', 'rice', 'egg', 'cane', 'pork', 'bun', 'jug']) if (z[name]) assert.equal(hitZone(z, ...spots[name]), name, `level ${n} ${name}`);
  }
  for (const name of ['chop', 'rice', 'egg']) { const [, , w, h] = zonesFor(new Kitchen({ level: the(16) }))[name]; assert.ok(w >= 62 && h >= 88, name); }
});
