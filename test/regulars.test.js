import test from 'node:test';
import assert from 'node:assert/strict';
import { visit, storiesOf, REGULAR_IDS } from '../src/logic/regulars.js';
import { LEVELS, guestList, opensOn } from '../src/levels/index.js';
import { REGULARS } from '../src/data/balance.js';
import { freshSave, finishDay } from '../src/logic/save.js';
import { TEXT } from '../src/data/text.js';
import { kitchen, regular, order, the, at } from './help.js';

test('80 gives a star, under 60 takes one, never the last one, and five stay five', () => {
  for (const [stars, score, change] of [
    [0, 80, 1], [0, 79, 0], [0, 59, 0], [1, 59, 0], [1, 0, 0], [2, 60, 0], [2, 59, -1], [3, 79, 0], [3, 80, 1], [4, 100, 1], [5, 100, 0], [5, 0, 0],
  ]) assert.deepEqual([visit({ stars, top: stars }, score).change, visit({ stars, top: stars }, score).stars], [change, stars + change], `${stars} stars, score ${score}`);
});
test('stories open at 1, 3 and 5, each only once, the photo with the last', () => {
  const told = [];
  let r = { stars: 0, top: 0 };
  for (const score of [90, 90, 90, 40, 90, 90, 90, 90]) {
    const v = visit(r, score);
    if (v.story) told.push([v.story, v.photo]);
    r = { stars: v.stars, top: Math.max(r.top, v.stars) };
  }
  assert.deepEqual(told, [[1, false], [3, false], [5, true]]);
  const save = { regulars: { na: { stars: 2, top: 3 } } };
  assert.deepEqual(storiesOf(save, 'na'), [1, 3], 'a story stays told when a star goes');
  assert.deepEqual(storiesOf(save, 'tu'), []);
});
test('favourite dish: twice the tip. Five stars: half as much again', () => {
  const tip = (stars, kind, options = {}) => {
    const k = kitchen([regular('hoa', [order(kind)])], { regulars: { hoa: { stars, top: stars } }, ...options });
    k.seats[0].left = k.seats[0].total;
    if (kind === 'trada') { k.tap('jug'); k.tap('tray0'); } else { k.bowls[0] = { id: 9, kind: 'pho', parts: ['beef', 'herbs', 'broth'], bad: 0 }; k.tap('bowl0'); }
    return [k.last('served').tip, k.last('served').fav];
  };
  assert.deepEqual(tip(0, 'trada'), [12000, false]);
  assert.deepEqual(tip(0, 'pho'), [24000, true]);
  assert.deepEqual(tip(5, 'trada'), [18000, false]);
  assert.deepEqual(tip(5, 'pho'), [36000, true]);
});
test('they sit down with their gauge and their favourite, and the gauge moves with the last dish', () => {
  const k = kitchen([regular('na', [order('trada'), order('trada')])], { regulars: { na: { stars: 2, top: 2 } } });
  const c = k.seats[0];
  assert.deepEqual([c.who, c.reg, c.stars, c.fav, c.total], ['na', 'na', 2, 'trada', REGULARS.na.patience * 60]);
  k.tap('jug'); k.tap('jug'); k.tap('tray0');
  assert.equal(k.last('regular'), undefined, 'one more to go');
  k.tap('tray1');
  const { type, seat, ...news } = k.last('regular');
  assert.deepEqual(news, { id: 'na', change: 1, stars: 3, story: 3, photo: false });
  assert.deepEqual(k.result().regulars, [news]);
});
test('who walks out is not happy either', () => {
  const k = kitchen([regular('tuan', [order('pho')])], { regulars: { tuan: { stars: 3, top: 3 } } });
  k.wait(30);
  assert.equal(k.last('walkout').reg, 'tuan');
  assert.equal(k.last('regular').change, -1);
});
test('the save keeps gauge, visits and the best they ever had', () => {
  const s = freshSave();
  const result = r => ({ n: 6, stars: 1, money: 0, regulars: [r] });
  finishDay(s, result({ id: 'na', change: 1, stars: 3, story: 3, photo: false }));
  assert.deepEqual(finishDay(s, result({ id: 'na', change: -1, stars: 2, story: null, photo: false })).photos, []);
  assert.deepEqual(s.regulars.na, { stars: 2, visits: 2, top: 3 });
  assert.deepEqual(finishDay(s, result({ id: 'na', change: 1, stars: 5, story: 5, photo: true })).photos, ['na']);
});
test('they come from their first level on, one to three at a time, eight times or more each', () => {
  const visits = {};
  assert.deepEqual(REGULAR_IDS.map(id => opensOn('reg:' + id)), [6, 11, 13, 14, 17, 15].map(at));
  for (const l of LEVELS.filter(x => !x.ride)) {
    const here = guestList(l).filter(c => c.reg);
    if (l.n < 6) assert.equal(here.length, 0);
    else assert.ok(here.length >= 1 && here.length <= 3, `level ${l.n} has ${here.length}`);
    assert.equal(new Set(here.map(c => c.reg)).size, here.length, 'nobody twice');
    assert.equal(guestList(l)[0].reg, null, 'the first guest is never one of them');
    for (const c of here) visits[c.reg] = (visits[c.reg] || 0) + 1;
  }
  console.log('visits', JSON.stringify(visits));
  for (const id of REGULAR_IDS) assert.ok(visits[id] >= 8, `${id} comes ${visits[id]} times`);
});
test('they take their favourite when it is on the menu', () => {
  for (const l of LEVELS.filter(x => !x.ride)) for (const c of guestList(l)) {
    if (!c.reg) continue;
    const fav = REGULARS[c.reg].fav.find(d => l.menu[d]);
    if (fav) assert.equal(c.orders[0].kind, fav, `level ${l.n} ${c.reg}`);
    if (c.reg === 'na' && fav) assert.deepEqual(c.orders.map(o => o.kind), [fav, fav], 'always two drinks');
  }
});
test('Ông Tư is last on 15, 30 and 45', () => {
  for (const [n, dish] of [[15, 'buncha'], [30, 'comtam'], [45, 'comtam']]) {
    const list = guestList(the(n)), last = list[list.length - 1];
    assert.deepEqual([last.reg, last.boss, last.orders.length, last.orders[0].kind], ['tu', true, 1, dish]);
    assert.ok(last.orders[0].note, 'and he always has a special wish');
  }
});
test('Ông Tư pays 100,000 for 80 or more, and nothing for less', () => {
  const eat = share => {
    const k = kitchen([regular('tu', [order('trada')], 0, true)], {});
    k.seats[0].left = Math.round(k.seats[0].total * share);
    k.tray[0] = { id: 5, kind: 'trada', parts: [], bad: share < 0.5 ? 1 : 0 };
    k.tap('tray0');
    return [k.last('served').score >= 80, k.last('served').tip];
  };
  assert.deepEqual(eat(1), [true, 100000]);
  assert.deepEqual(eat(0.34), [false, 0]);
});
test('every regular has a name and three stories in both languages, all different', () => {
  for (const l of ['en', 'vi']) {
    const all = [];
    for (const id of REGULAR_IDS) { assert.ok(TEXT[l]['reg.' + id]); assert.ok(TEXT[l]['reg.' + id + '.who']); for (const n of [1, 3, 5]) { const s = TEXT[l][`story.${id}.${n}`]; assert.ok(s && s.length <= 110, `${l} ${id} ${n}: ${s && s.length}`); all.push(s); } }
    assert.equal(new Set(all).size, 18);
  }
});
