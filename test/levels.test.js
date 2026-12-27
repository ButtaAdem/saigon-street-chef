// The 45 levels we made, against the table in the plan, and what happens when somebody adds one. Added levels don't
// have to match anything here: at(16) and the(16) find ours by their first number, wherever they stand now.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FILES, LEVELS, PLACES, LAST, levelAt, placeOf, opensOn, songOf, mixOf, DUO } from '../src/levels/index.js';
import { buildLevels } from '../src/levels/build.js';
import { tune } from '../tools/tune.mjs';
import { check } from '../tools/check.mjs';
import { at, the, MADE } from './help.js';

// The old 15 days, written down by hand. They keep number, title and dishes.
const OLD = [
  ['Grand Opening', 'Khai trương', 'banhmi'], ['Iced Tea Day', 'Thêm trà đá', 'banhmi trada'], ['First Pot of Phở', 'Nồi phở đầu tiên', 'pho banhmi trada'],
  ['First Delivery', 'Chuyến giao đầu tiên', 2], ['Coffee Morning', 'Sáng cà phê', 'caphe pho banhmi trada'], ['Lunch Rush', 'Trưa đông khách', 'pho banhmi caphe trada'],
  ['Fire Up the Grill', 'Nhóm bếp than', 'buncha pho banhmi caphe trada'], ['Alley Delivery', 'Giao hàng trong hẻm', 3], ['Night Market', 'Chợ đêm', 'goicuon buncha pho banhmi trada'],
  ['Picky Eaters', 'Khách khó tính', 'pho buncha banhmi goicuon caphe'], ['Family Night', 'Tối gia đình', 'goicuon buncha pho banhmi caphe trada'], ['Night Ride', 'Giao hàng đêm', 4],
  ['Weekend Rush', 'Cuối tuần tấp nập', 'pho buncha banhmi goicuon caphe trada'], ['Night Market Rush', 'Chợ đêm đông nghịt', 'pho buncha banhmi goicuon caphe trada'], ['Grand Finale', 'Đêm cuối rực rỡ', 'pho buncha banhmi goicuon caphe trada'],
];
// Number: pace, what's new, sky
const PLAN = {
  1: 'easy banhmi day', 2: 'easy trada day', 3: 'easy pho day', 4: 'ride 2 day', 5: 'easy caphe day', 6: 'rush reg:na day', 7: 'easy buncha day', 8: 'ride 3 day',
  9: 'normal goicuon night', 10: 'normal custom day', 11: 'normal reg:tuan night', 12: 'ride 4 night', 13: 'rush reg:hoa day', 14: 'breather reg:minh night', 15: 'boss reg:tu night',
  16: 'easy comtam day', 17: 'normal reg:ben day', 18: 'easy - day', 19: 'ride 3 day', 20: 'rush - day', 21: 'normal - day', 22: 'easy nuocmia day', 23: 'ride 3 day',
  24: 'rush - night', 25: 'normal - day', 26: 'normal - day', 27: 'ride 4 night', 28: 'rush - night', 29: 'breather - night', 30: 'boss - night',
  31: 'easy rain rain', 32: 'normal - sunset', 33: 'normal - day', 34: 'ride 3 day', 35: 'rush - day', 36: 'normal - sunset', 37: 'breather - day', 38: 'ride 4 day',
  39: 'rush - night', 40: 'normal - rain', 41: 'easy - sunset', 42: 'ride 4 night', 43: 'rush - rain', 44: 'breather - sunset', 45: 'boss - night',
};

test('three places with 15 levels or more, 20 and 45 stars at the door', () => {
  assert.equal(LAST, LEVELS.length);
  assert.deepEqual(PLACES.map(p => [p.id, p.name.en, p.name.vi, p.stars]), [['alley', 'The Alley', 'Con Hẻm', 0], ['market', 'The Market', 'Khu Chợ', 20], ['river', 'The Riverside', 'Bến Sông', 45]]);
  assert.equal(PLACES[0].from, 1); assert.equal(PLACES[2].to, LAST);
  for (let i = 1; i < 3; i++) assert.equal(PLACES[i].from, PLACES[i - 1].to + 1);
  for (const p of PLACES) {
    const mine = LEVELS.filter(l => l.place === p.id);
    assert.equal(mine.length, p.to - p.from + 1);
    assert.deepEqual([mine.slice(0, 15).filter(l => !l.ride).length, mine.slice(0, 15).filter(l => l.ride).length], [12, 3]);
    assert.deepEqual(mine.map(l => l.i), Array.from(mine, (_, i) => i));
    for (const l of mine) assert.equal(placeOf(l.n), p);
  }
});
test('pace, news and sky as in the table', () => {
  for (const n of MADE) { const l = the(n); assert.equal(`${l.pace} ${l.ride ? l.stops : l.teaches || '-'} ${l.sky}`, PLAN[n], `level ${n}`); }
});
test('the old 15 keep number, title, dishes and order', () => {
  OLD.forEach(([en, vi, what], i) => {
    const l = levelAt(i + 1);
    assert.deepEqual([l.n, l.title.en, l.title.vi], [i + 1, en, vi]);
    if (typeof what === 'number') assert.equal(l.stops, what);
    else assert.deepEqual(Object.keys(l.menu).sort(), what.split(' ').sort(), `level ${l.n}`);
  });
});
test('a level is always full', () => {
  for (const l of LEVELS) {
    for (const key of ['n', 'place', 'i', 'title', 'news', 'ride', 'stops', 'menu', 'guests', 'pace', 'two', 'sky', 'custom', 'families', 'boss', 'guestsNamed', 'patience', 'song', 'seats', 'seed', 'close', 'waves', 'teaches', 'goals']) assert.ok(key in l, `${key} on level ${l.n}`);
    for (const lang of ['en', 'vi']) assert.ok(l.title[lang] && (l.news === null || l.news[lang]), `level ${l.n} ${lang}`);
    assert.equal(l.goals.length, 3);
  }
  assert.ok(MADE.every(n => the(n).news), 'ours all have a line on the card');
  assert.equal(new Set(LEVELS.map(l => l.title.en)).size, LAST, 'no title twice');
  assert.equal(new Set(LEVELS.map(l => l.title.vi)).size, LAST);
});
test('never three hard ones in a row, a breather before every boss, something calm before every rush', () => {
  const hard = l => l.pace === 'rush' || l.pace === 'boss';
  LEVELS.forEach((l, i) => {
    if (l.pace === 'boss') assert.equal(LEVELS[i - 1].pace, 'breather', `before ${l.n}`);
    else if (hard(l) && !hard(LEVELS[i - 1])) assert.ok(['breather', 'easy', 'ride'].includes(LEVELS[i - 1].pace), `before ${l.n}`);
    if (i > 1) assert.ok(!(hard(l) && hard(LEVELS[i - 1]) && hard(LEVELS[i - 2])), `level ${l.n}`);
  });
  assert.deepEqual(check(FILES), []);
});
test('one new thing at most, and everything on a menu was taught before', () => {
  const seen = new Set();
  for (const l of LEVELS) {
    if (l.teaches) { assert.ok(!seen.has(l.teaches), l.teaches); seen.add(l.teaches); }
    for (const d in l.menu) assert.ok(seen.has(d), `level ${l.n} ${d}`);
    for (const r of l.guestsNamed) assert.ok(seen.has('reg:' + r.id), `level ${l.n} ${r.id}`);
  }
  assert.equal(opensOn('comtam'), at(16));
  assert.equal(opensOn('rain'), at(31));
});
test('music: every pace has its own mix, quiet nights and rides too', () => {
  assert.deepEqual([1, 9, 10, 6, 14, 15, 4, 37, 45, 43, 32].map(n => mixOf(the(n))), ['easy', 'night', 'day', 'rush', 'night', 'rush', 'ride', 'easy', 'rush', 'rush', 'day']);
  assert.deepEqual([1, 9, 10, 6, 4].map(n => songOf(levelAt(n))), ['bac-kim-thang', 'ly-cay-bong', 'trong-com', 'trong-com', 'ly-ngua-o']);
  assert.equal(mixOf(levelAt(6), true), 'cosy');
  assert.equal(mixOf({ ...levelAt(6), song: 'night' }), 'night', 'a level can choose');
});
test('add a level to a copy: order, count, regulars and goals follow, nothing else is touched', () => {
  const copy = structuredClone(FILES);
  copy[2].levels.push({ n: LAST + 1, title: { en: 'One More ~7', vi: 'Thêm một ~7' }, menu: { buncha: 3, pho: 2, trada: 1 }, guests: 12, pace: 'easy' });
  assert.deepEqual(check(copy), []);
  const { goals, speed, rows } = tune(copy);
  const { LEVELS: more, PLACES: places } = buildLevels(copy, goals, speed), last = more[LAST];
  assert.equal(more.length, LAST + 1);
  assert.equal(places[2].to, LAST + 1);
  assert.deepEqual([last.n, last.place, last.i, last.sky, last.seats, last.custom], [LAST + 1, 'river', LAST + 1 - places[2].from, 'day', 4, true]);
  assert.equal(last.waves.reduce((n, w) => n + w.n, 0), 12);
  assert.ok(last.guestsNamed.length >= 1);
  assert.deepEqual(last.goals, goals[LAST + 1]);
  assert.ok(last.goals[0] > 100000 && last.goals[0] < last.goals[2]);
  assert.ok(rows[LAST].busy >= 0.45 && rows[LAST].busy <= 0.6, `busy ${rows[LAST].busy}`);
  for (let i = 0; i < LAST; i++) assert.deepEqual(goals[i + 1], levelAt(i + 1).goals, `level ${i + 1} stays`);
});
test('a new level in the Alley moves the numbers behind it, not the guests', () => {
  const copy = structuredClone(FILES), n = PLACES[0].to + 1;
  for (const f of copy.slice(1)) for (const l of f.levels) l.n++;
  copy[0].levels.push({ n, title: { en: 'One More ~7', vi: 'Thêm một ~7' }, menu: { buncha: 3, pho: 2, trada: 1 }, guests: 12, pace: 'easy' });
  const { LEVELS: more, PLACES: places, TAUGHT } = buildLevels(copy);
  assert.deepEqual([places[0].to, places[1].from, places[2].to], [n, n + 1, LAST + 1]);
  for (const l of LEVELS) { const now = more[l.n - 1 + (l.n >= n ? 1 : 0)]; assert.deepEqual([now.title, now.seed, now.i, now.place], [l.title, l.seed, l.i, l.place]); }
  assert.equal(TAUGHT.comtam, at(16) + 1);
});
test('two players: three levels, each in its own place', () => {
  assert.deepEqual(DUO.map(d => [d.n, d.place, d.boxes]), [[1, 'alley', 8], [2, 'market', 8], [3, 'river', 8]]);
  for (const d of DUO) assert.ok(d.title.en && d.title.vi && d.goals.length === 3 && Object.keys(d.menu).length >= 3);
});
