import test from 'node:test';
import assert from 'node:assert/strict';
import { season } from '../src/logic/season.js';
import { guestList } from '../src/levels/index.js';
import { weightsOf } from '../src/levels/build.js';
import { the, at, MADE } from './help.js';

test('Christmas in December, Tết from 15 January to the end of February', () => {
  for (const [m, d, want] of [
    [11, 30, null], [12, 1, 'xmas'], [12, 24, 'xmas'], [12, 31, 'xmas'], [1, 1, null], [1, 14, null], [1, 15, 'tet'],
    [1, 31, 'tet'], [2, 1, 'tet'], [2, 28, 'tet'], [2, 29, 'tet'], [3, 1, null], [7, 15, null],
  ]) assert.equal(season(m, d), want, `${d}.${m}.`);
});
test('rain: phở and trà đá are ordered twice as often, the rest stays', () => {
  const l = the(40);
  assert.equal(l.sky, 'rain');
  assert.deepEqual(weightsOf(l), { ...l.menu, pho: l.menu.pho * 2, trada: l.menu.trada * 2 });
  assert.deepEqual(weightsOf({ ...l, sky: 'day' }), l.menu);
  // And you can see it in what people really order, over many different days
  const share = sky => {
    let hot = 0, all = 0;
    for (let seed = 1; seed <= 60; seed++) for (const c of guestList({ ...l, sky, seed, guestsNamed: [] })) for (const o of c.orders) { all++; if (o.kind === 'pho' || o.kind === 'trada') hot++; }
    return hot / all;
  };
  assert.ok(share('rain') > share('day') * 1.15, `${share('rain')} and ${share('day')}`);
});
test('rain and sunset only at the Riverside', () => {
  const ours = MADE.map(the);          // a level you add can rain where it likes
  for (const l of ours) if (l.sky === 'rain' || l.sky === 'sunset') assert.equal(l.place, 'river', `level ${l.n}`);
  assert.deepEqual(ours.filter(l => l.sky === 'rain').map(l => l.n), [31, 40, 43].map(at));
});
