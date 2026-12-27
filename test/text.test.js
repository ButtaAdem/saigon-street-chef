import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TEXT, OWN, setLang, t, num, money } from '../src/data/text.js';
import { EN, VI } from '../src/view/words.js';
import { LEVELS, PLACES, DUO, LAST } from '../src/levels/index.js';
import { letters, ROOM } from '../tools/check.mjs';

const TYPOS = /Sữa Dá|Trà Dá|Trà Da|vermiceili|Bánh Mi\b|Bánh Mỉ|Thập Cảm|Gói Cuốn|Gỏi Cuổn|Bún Chà|Phớ|G8 Ba|Đã Gìoo|Pho Bo|Banh Mi|Ca Phe|Goi Cuon/;

test('every line exists in both languages', () => {
  assert.deepEqual(Object.keys(TEXT.en).sort(), Object.keys(TEXT.vi).sort());
  for (const l of ['en', 'vi']) for (const k in TEXT[l]) assert.ok(TEXT[l][k].trim(), `${l} ${k}`);
});
test('no line is there twice', () => {
  for (const [a, b] of [[OWN.en, EN], [OWN.vi, VI]]) for (const k in b) assert.ok(!(k in a), k);
});
test('both languages fill in the same things', () => {
  const holes = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const k in TEXT.en) assert.equal(holes(TEXT.en[k]), holes(TEXT.vi[k]), k);
  for (const k in TEXT.en) if (k.startsWith('book.')) assert.equal(TEXT.en[k].split('|').length, TEXT.vi[k].split('|').length, k);
});
test('dish names are spelled as in the brief', () => {
  const want = { pho: 'Phở Bò', banhmi: 'Bánh Mì Thập Cẩm', buncha: 'Bún Chả Hà Nội', goicuon: 'Gỏi Cuốn', caphe: 'Cà Phê Sữa Đá', trada: 'Trà Đá', comtam: 'Cơm Tấm Sài Gòn', nuocmia: 'Nước Mía' };
  for (const l of ['en', 'vi']) for (const k in want) assert.equal(TEXT[l]['dish.' + k], want[k]);
  assert.equal(TEXT.vi['pop.delivered'], 'Đã giao!');
  assert.equal(TEXT.en['pop.ngon'], 'Ngon!');
});
test('no points in any line, only đồng', () => {
  for (const l of ['en', 'vi']) for (const k in TEXT[l]) assert.doesNotMatch(TEXT[l][k], /\bpts\b|\bpoints?\b|điểm/i, `${l} ${k}`);
  for (const x of LEVELS) assert.doesNotMatch(JSON.stringify([x.news, x.title]), /\bpoints?\b|điểm/i, `level ${x.n}`);
});
test('names of the regulars and places are spelled right', () => {
  const want = { na: 'Bé Na', tuan: 'Anh Tuấn', hoa: 'Cô Hoa', minh: 'Chú Minh', ben: 'Ben', tu: 'Ông Tư' };
  for (const l of ['en', 'vi']) for (const id in want) assert.equal(TEXT[l]['reg.' + id], want[id]);
  assert.deepEqual(PLACES.map(p => p.name.vi), ['Con Hẻm', 'Khu Chợ', 'Bến Sông']);
});
test('level titles and card lines: whole letters, no typos, short enough for the card', () => {
  for (const x of LEVELS) for (const l of ['en', 'vi']) {
    for (const line of [x.title[l], x.news ? x.news[l] : '']) { assert.equal(line, line.normalize('NFC')); assert.doesNotMatch(line, TYPOS, `level ${x.n}`); }
    assert.ok(letters(x.title[l]) <= ROOM.title, `level ${x.n}: ${letters(x.title[l])}`);
    if (x.news) assert.ok(letters(x.news[l]) <= ROOM.news, `level ${x.n}: ${letters(x.news[l])}`);
  }
});
test('Vietnamese is not English: every line that is the same in both is a name', () => {
  const same = Object.keys(TEXT.en).filter(k => TEXT.en[k] === TEXT.vi[k]);
  const fine = /^(dish|person|reg|lang|pop\.ngon|pop\.delivered|stamp\.(ngon|ok|hmm)|ride\.(meters|speed)|shop\.count|boost\.\w+$|music\.)/;
  const words = s => /\p{L}{2}/u.test(s.replace(/\{\w+\}/g, ''));
  assert.deepEqual(same.filter(k => !fine.test(k) && words(TEXT.en[k])), []);
});
test('the game talks like Saigon: nha and vô, never nhé and vào', () => {
  const north = /(^|[^\p{L}])(nhé|vào|chả trễ)(?![\p{L}])/iu;
  for (const k in TEXT.vi) assert.doesNotMatch(TEXT.vi[k], north, k);
  for (const x of [...LEVELS, ...DUO]) assert.doesNotMatch(x.title.vi + ' ' + (x.news ? x.news.vi : ''), north, x.title.vi);
});
test('numbers in the words come from the levels', () => {
  for (const l of ['en', 'vi']) assert.ok(TEXT[l]['badge.crown.how'].includes(String(LAST)), l);
});
test('none of the typos from the pictures', () => {
  for (const l of ['en', 'vi']) for (const k in TEXT[l]) assert.doesNotMatch(TEXT[l][k], TYPOS, k);
});
test('letters are whole, not a base with loose marks', () => {
  for (const l of ['en', 'vi']) for (const k in TEXT[l]) assert.equal(TEXT[l][k], TEXT[l][k].normalize('NFC'), k);
});
test('money in both styles', () => {
  setLang('en');
  assert.deepEqual([money(45000), money(1240000), num(-5000), money(0)], ['45,000đ', '1,240,000đ', '-5,000', '0đ']);
  setLang('vi');
  assert.deepEqual([money(45000), money(1240000)], ['45.000đ', '1.240.000đ']);
  assert.equal(t('no.away'), 'Hôm nay không bán món này');
  assert.equal(t('shop.count', { n: 2 }), '2/3');
  setLang('en');
});
test('every line the game asks for is there', () => {
  const src = new URL('../src/', import.meta.url);
  for (const f of readdirSync(src, { recursive: true }).filter(n => n.endsWith('.js'))) {
    const code = readFileSync(new URL(f, src), 'utf8');
    for (const m of code.matchAll(/\bt\('([\w.]+)'/g)) {
      // 'day.' + n is the start of a name, so something has to begin with it.
      const there = m[1].endsWith('.') ? Object.keys(TEXT.en).some(k => k.startsWith(m[1])) : m[1] in TEXT.en;
      assert.ok(there, `${f} asks for ${m[1]}`);
    }
  }
});
