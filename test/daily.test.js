import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dailyLevel, guestList, LEVELS, LAST } from '../src/levels/index.js';
import { isDish } from '../src/levels/build.js';
import { goalsFor } from '../src/logic/goals.js';
import { playDay } from '../src/logic/bot.js';
import { freshSave, readSave, writeSave, finishDay } from '../src/logic/save.js';
import { TEXT } from '../src/data/text.js';
import { checkMenu } from '../tools/check.mjs';
import { relaxedCook } from '../tools/person.mjs';
import { makeRng } from '../src/logic/rng.js';
import { at } from './help.js';

const dates = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10));

test('60 days: same date, same level, and only dishes you know', () => {
  for (const open of [1, 2, 6, 13, at(17), at(30), LAST + 1]) {
    const known = LEVELS.slice(0, Math.max(1, open - 1)), can = new Set(known.map(l => l.teaches).filter(isDish));
    dates.forEach((date, i) => {
      const l = dailyLevel(date, open);
      assert.deepEqual(l, dailyLevel(date, open));
      assert.deepEqual([l.n, l.daily, l.boss, l.teaches], [0, true, null, null]);
      for (const d in l.menu) assert.ok(can.has(d), `${date} at ${open}: ${d}`);
      const wrong = [];
      checkMenu(l, l.knows, t => wrong.push(t));
      assert.deepEqual(wrong, [], date);
      assert.ok(known.some(k => k.place === l.place), 'a place you have been to');
      if (l.sky === 'rain') assert.ok(l.knows.rain);
      if (open > LAST && i) assert.notDeepEqual(Object.keys(l.menu)[0], Object.keys(dailyLevel(dates[i - 1], open).menu)[0], 'another dish than yesterday');
      const list = guestList(l);
      assert.equal(list.length, l.guests);
      for (const c of list) if (c.reg) assert.ok(l.knows['reg:' + c.reg]);
    });
  }
});
test('it looks different from day to day', () => {
  const all = dates.map(d => dailyLevel(d, LAST + 1)), kinds = f => new Set(all.map(f)).size;
  assert.equal(kinds(l => l.title.en), 8);
  assert.equal(kinds(l => l.pace), 3);
  assert.equal(kinds(l => l.place), 3);
  assert.equal(kinds(l => l.sky), 4);
});
test('its goals can be reached, with the pans you own', () => {
  const save = { ...freshSave(), up: { pot: 1, banhmi: 1 } };
  for (const date of dates.slice(0, 12)) for (const open of [2, 10, LAST + 1]) {
    const level = dailyLevel(date, open);
    level.goals = goalsFor(level, save);
    const r = playDay({ level, upgrades: save.up }, { tap: 0.45 });
    assert.equal(r.stars, 3, `${date} at ${open}`);
    assert.deepEqual([r.n, r.daily], [0, true]);
  }
});
test('nobody waits a day for nothing: a relaxed person wins it in three tries, nearly always', () => {
  const save = { ...freshSave(), up: { pot: 1, banhmi: 1 } };
  let won = 0, all = 0;
  for (const date of dates) for (const open of [6, at(24)]) {
    const level = dailyLevel(date, open), rng = makeRng(all + 1);
    level.goals = goalsFor(level, save);
    all++;
    for (let i = 0; i < 3; i++) if (relaxedCook({ level, upgrades: save.up }, rng).stars) { won++; break; }
  }
  console.log(`the special: ${won} of ${all} won in three tries`);
  assert.ok(won >= all * 0.93, `${won} of ${all}`);
});
test('the first win of the day pays 100,000, once', () => {
  const s = freshSave(), play = (stars, today) => finishDay(s, { n: 0, daily: true, stars, money: 10000 }, today).gift;
  assert.equal(play(0, '2026-12-24'), 0, 'no star, no gift');
  assert.equal(play(1, '2026-12-24'), 100000);
  assert.equal(play(3, '2026-12-24'), 0);
  assert.equal(play(0, '2026-12-24'), 0);
  assert.equal(play(3, '2026-12-24'), 0, 'also not after losing it once more');
  assert.equal(play(2, '2026-12-26'), 100000, 'a missed day costs nothing');
  assert.equal(s.money, 300000 + 60000 + 200000);
  assert.deepEqual(s.daily, { date: '2026-12-26', won: true });
  assert.deepEqual([s.day, s.stars.every(x => x === 0)], [1, true], 'it opens nothing and gives no level stars');
});
test('it counts for the day it was made for, also after midnight', () => {
  const s = freshSave(), level = dailyLevel('2026-12-26', 2);
  assert.equal(level.date, '2026-12-26');
  level.goals = [5000, 6000, 7000];
  const r = playDay({ level }, { tap: 0.45 });
  assert.equal(r.date, '2026-12-26');
  assert.equal(finishDay(s, r, '2026-12-27').gift, 100000);
  assert.deepEqual(s.daily, { date: '2026-12-26', won: true });
  assert.equal(finishDay(s, { ...r, date: '2026-12-27' }, '2026-12-27').gift, 100000, 'the new special still has its gift');
});
test('every dish you know gets its day, and never two days in a row', () => {
  const many = Array.from({ length: 420 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
  for (let open = 2; open <= LAST + 1; open++) {
    const stars = many.map(d => Object.keys(dailyLevel(d, open).menu)[0]), all = new Set(stars), knows = dailyLevel(many[0], open).knows;
    const known = Object.keys(knows).filter(isDish), want = known.length > 4 ? known : known.filter(d => d !== 'trada' && d !== 'caphe');
    assert.deepEqual([...all].sort(), want.sort(), `at level ${open}`);
    for (const d of all) assert.ok(stars.filter(x => x === d).length >= Math.floor(420 / all.size), `${d} at level ${open}`);
    if (all.size > 1) stars.forEach((d, i) => assert.ok(!i || d !== stars[i - 1], `${many[i]} at level ${open}`));
  }
});
test('no streak, no spinning wheel, no mystery box, no hurry', () => {
  assert.deepEqual(Object.keys(readSave(writeSave(freshSave())).daily), ['date', 'won']);
  const src = new URL('../src/', import.meta.url), banned = /streak|jackpot|loot|mystery|gacha|lucky wheel|spin the|gems|diamonds|offer ends|limited time|last chance|vòng quay|hộp bí ẩn|kim cương|sắp hết hạn|chuỗi ngày/i;
  for (const l of ['en', 'vi']) for (const k in TEXT[l]) assert.doesNotMatch(TEXT[l][k], banned, k);
  for (const folder of ['logic', 'levels', 'data']) for (const f of readdirSync(new URL(folder + '/', src))) assert.doesNotMatch(readFileSync(new URL(`${folder}/${f}`, src), 'utf8'), /streak|gacha|loot/i, f);
});
