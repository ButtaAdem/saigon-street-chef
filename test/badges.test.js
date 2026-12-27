import test from 'node:test';
import assert from 'node:assert/strict';
import { BADGES, badgeNow } from '../src/logic/badges.js';
import { freshSave, finishDay, countBadge, readSave, writeSave } from '../src/logic/save.js';
import { REGULAR_IDS } from '../src/logic/regulars.js';
import { playDay } from '../src/logic/bot.js';
import { playRide } from '../src/logic/driver.js';
import { LEVELS } from '../src/levels/index.js';
import { TEXT } from '../src/data/text.js';
import { DISHES } from '../src/levels/build.js';
import { the, at } from './help.js';

// How to get a save that is n steps on the way, for every badge. The last step is always a finished level.
const lost = { n: 1, stars: 0, money: 0 };
const counted = id => (s, n) => finishDay(s, { ...lost, counts: { [id]: n } });
const dishes = DISHES;
const WAY = {
  charcoal: counted('bread'), moon: counted('pothole'), raccoon: counted('trash'), coffee: counted('caphe'), cane: counted('nuocmia'), star: counted('best95'), chili: counted('chili'), bowl: counted('pho'),
  trophy: (s, n) => finishDay(s, { n: at(15), stars: n, money: 0 }),
  umbrella: (s, n) => finishDay(s, { n: at(31), stars: n, money: 0 }),
  heart: (s, n) => finishDay(s, { ...lost, regulars: [{ id: 'hoa', change: 1, stars: n, story: null, photo: n === 5 }] }),
  flame: (s, n) => finishDay(s, { ...lost, bestCombo: n }),
  coins: (s, n) => finishDay(s, { ...lost, money: n }),
  helmet: (s, n) => finishDay(s, { n: 4, ride: true, won: n === 1, stars: n, money: 0, crashes: 0, potholes: 0 }),
  clock: (s, n) => { let out; for (let i = 0; i < n; i++) out = finishDay(s, { n: 1, stars: 1, money: 0, walkouts: 0 }); return out; },
  camera: (s, n) => finishDay(s, { ...lost, regulars: REGULAR_IDS.slice(0, n).map(id => ({ id, change: 1, stars: 5, story: 5, photo: true })) }),
  cat: (s, n) => { let out; for (let i = 0; i < n; i++) out = { badges: countBadge(s, 'cat') }; return out; },
  chopsticks: (s, n) => finishDay(s, { ...lost, counts: Object.fromEntries(dishes.slice(0, n).map(d => [d, 1])) }),
  lantern: (s, n) => { let out; for (const l of LEVELS.filter(x => x.sky === 'night').slice(0, n)) out = finishDay(s, { n: l.n, stars: 1, money: 0, walkouts: 1 }); return out; },
  crown: (s, n) => { let out; for (let i = 1; i <= n; i++) out = finishDay(s, { n: i, stars: 3, money: 0, walkouts: 1 }); return out; },
};

test('20 badges in the order of the pictures', () => {
  assert.deepEqual(BADGES.map(b => b.id), ['charcoal', 'moon', 'raccoon', 'trophy', 'heart', 'flame', 'coins', 'coffee', 'cane', 'helmet', 'clock', 'star', 'camera', 'cat', 'umbrella', 'chili', 'bowl', 'chopsticks', 'lantern', 'crown']);
  assert.deepEqual(BADGES.map(b => b.pic), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.deepEqual(Object.fromEntries(BADGES.map(b => [b.id, b.need])), { charcoal: 10, moon: 10, raccoon: 15, trophy: 3, heart: 5, flame: 5, coins: 1000000, coffee: 50, cane: 30, helmet: 1, clock: 10, star: 50, camera: 6, cat: 20, umbrella: 3, chili: 20, bowl: 100, chopsticks: 8, lantern: 5, crown: LEVELS.length });
});
test('each opens exactly at its number, once', () => {
  for (const { id, need } of BADGES) {
    const almost = freshSave(), there = freshSave();
    if (need > 1) WAY[id](almost, need - 1); else finishDay(almost, { n: 4, ride: true, won: true, stars: 1, money: 0, crashes: 1, potholes: 0 });
    assert.equal(badgeNow(almost, id), need - 1, `${id} one short`);
    assert.ok(!almost.badges[id], `${id} one short`);
    const news = WAY[id](there, need);
    assert.ok(news.badges.includes(id), `${id} at ${need}`);
    assert.equal(badgeNow(there, id) >= need, true);
    assert.equal(there.badges[id], true);
    assert.ok(!(WAY[id](there, need).badges || []).includes(id), `${id} opens once`);
    assert.equal(readSave(writeSave(there)).badges[id], true, `${id} is saved`);
  }
});
test('real levels count: dishes, combo, money, nobody left', () => {
  const s = freshSave(), r = playDay({ level: the(13), regulars: {} }, { tap: 0.45 });
  finishDay(s, r);
  assert.equal(DISHES.reduce((n, d) => n + (s.counts[d] || 0), 0), r.dishes);
  assert.equal(s.counts.combo, r.bestCombo);
  assert.equal(s.counts.money, r.money);
  assert.equal(s.counts.nobodyLeft, 1);
  assert.ok(s.counts.best95 > 0 && s.counts.best95 <= r.dishes);
  finishDay(s, playRide({ level: the(4) }, {}));
  assert.equal(s.counts.cleanRide, 1);
});
test('cosy does not count for Right on Time, throwing burnt bread away is not a dish', () => {
  const s = freshSave();
  finishDay(s, { n: 1, cosy: true, stars: 3, money: 0, walkouts: 0 });
  assert.equal(badgeNow(s, 'clock'), 0);
  finishDay(s, { n: 1, stars: 0, money: 0, walkouts: 0 });
  assert.equal(badgeNow(s, 'clock'), 0, 'neither does a lost one');
});
test('every badge has a name and what to do, in both languages', () => {
  for (const l of ['en', 'vi']) for (const { id } of BADGES) assert.ok(TEXT[l]['badge.' + id] && TEXT[l][`badge.${id}.how`], `${l} ${id}`);
});
