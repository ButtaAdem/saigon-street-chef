import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILES, DUO, LAST, PLACES } from '../src/levels/index.js';
import { GOALS } from '../src/levels/goals.js';
import { PACE } from '../src/data/balance.js';
import { check, ROOM } from '../tools/check.mjs';
import { makeGuests } from '../src/logic/orders.js';
import { tune, tuneDuo, goodCook, offPace, goalsFile } from '../tools/tune.mjs';
import { addLevel, moveUp, inQuotes } from '../tools/new.mjs';
import { at } from './help.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OURS = ' ~7';          // at the end of every title in here, so it's never the title of a real level
// N3 = the level we made as number 3, wherever it stands now
const now = want => new RegExp(want.source.replace(/N(\d+)/g, (_, n) => at(+n)), 'u');
const broken = change => { const copy = structuredClone(FILES); change(n => copy.flatMap(f => f.levels).find(l => l.n === at(n))); return check(copy, GOALS); };
const finds = list => {
  for (const [name, change, want] of list) {
    const found = broken(change);
    assert.ok(found.some(t => now(want).test(t)), `${name}: ${now(want)} ${JSON.stringify(found)}`);
  }
};

test('the real levels have no mistakes', () => assert.deepEqual(check(FILES, GOALS), []));
test('broken copies: each mistake is found, with the level number and in plain words', () => finds([
  ['a dish that does not exist', l => { l(3).menu.pizza = 2; }, /^Level N3 'pizza' is not a dish\. Dishes are: /],
  ['a dish before it is taught', l => { l(5).menu.buncha = 1; }, /^Level N5 has bún chả, but nobody has learned it yet\.$/],
  ['two new things at once', l => { l(16).teaches = 'comtam'; l(16).sky = 'rain'; }, /^Level N16 has 2 new things at once: cơm tấm and rain\. One per level\.$/],
  ['three hard ones in a row', l => { l(25).pace = 'rush'; l(26).pace = 'rush'; }, /^Level N26 is the third hard one in a row\./],
  ['no breather before a boss', l => { l(29).pace = 'normal'; }, /^Level N30 is a boss, and there is no breather right before it\.$/],
  ['no Vietnamese title', l => { delete l(18).title.vi; }, /^Level N18 has no Vietnamese title\.$/],
  ['two dishes for one corner', l => { l(20).menu.buncha = 2; }, /^Level N20 cơm tấm and bún chả share the grill corner\. Take one out\.$/],
  ['two drinks for one spot', l => { l(24).menu.trada = 2; }, /^Level N24 nước mía and trà đá share the drink spot\./],
  ['gỏi cuốn without its bún', l => { l(20).menu.goicuon = 1; }, /^Level N20 cơm tấm and gỏi cuốn don't go together/],
  ['no English news', l => { l(7).news.en = ' '; }, /^Level N7 has no English news\.$/],
  ['a pace that does not exist', l => { l(18).pace = 'fast'; }, /^Level N18 has pace 'fast'\. Pick one of: breather, easy, normal, rush, boss\.$/],
  ['too many guests', l => { l(18).guests = 60; }, /^Level N18 has 60 guests\. Between 8 and 22 works\.$/],
  ['a gap in the numbers', l => { l(18).n = 99; }, /^Level 99 should have number N18\./],
  ['a rush out of nowhere', l => { const ride = l(12); ride.ride = false; Object.assign(ride, { menu: { pho: 2 }, guests: 14, pace: 'normal' }); }, /^Level N13 is a rush, and the level before it is not a calm one/],
  ['only drinks', l => { l(18).menu = { trada: 1, caphe: 2 }; }, /^Level N18 only has drinks\./],
]));
test('the nine lines the tester got through, and words nobody knows', () => finds([
  ['two in quotes', l => { l(18).two = '40%'; }, /^Level N18 has two: '40%'\. It's the part of the guests who order two things: 0 is nobody, 0\.4 is 40 of 100, 1 is everybody\.$/],
  ['a dish number in quotes', l => { l(18).menu.pho = '3'; }, /^Level N18 'pho' needs a number over 0\. Write 3 without quotes\.$/],
  ['two over one', l => { l(18).two = 5; }, /^Level N18 has two: 5\./],
  ['a regular nobody sees', l => { l(18).guestsNamed = [{ id: 'na', at: 40 }]; }, /^Level N18 has na at place 40, so nobody would see na\. The first guest is 0, the last one here is \d+\.$/],
  ['two on one place', l => { l(18).guestsNamed = [{ id: 'na', at: 4 }, { id: 'tuan', at: 4 }]; }, /^Level N18 has two named guests at place 4\. Give tuan another number\.$/],
  ['half a guest', l => { l(18).guests = 15.5; }, /^Level N18 has guests: 15\.5\. It needs a whole number between 8 and 22\.$/],
  ['the same title twice', l => { l(18).title = { ...l(16).title }; }, /^Level N18 has the same English title as level N16\.$/],
  ['a title for a whole wall', l => { l(18).title.en = 'x'.repeat(60); }, /^Level N18 has an English title with 60 letters\. The card has room for 32\.$/],
  ['an unknown word', l => { l(18).speed = 3; }, /^Level N18 has the word 'speed', and I don't know it\. Take it out\./],
  ['a word with one letter wrong', l => { l(18).guest = 14; }, /^Level N18 has the word 'guest', and I don't know it\. Take it out\. Did you mean guests\?$/],
  ['a dish with marks', l => { l(18).menu['phở'] = 2; }, /^Level N18 'phở' is not a dish\. Dishes are: .* Did you mean pho\?$/],
  ['guests on a ride', l => { l(19).guests = 12; }, /^Level N19 is a ride, so guests does nothing\. Take it out\.$/],
  ['stops without a ride', l => { l(18).stops = 3; }, /^Level N18 has stops, but it is no ride\./],
  ['a boss nobody knows', l => { l(30).boss = 'hoa2'; }, /^Level N30 has boss 'hoa2', and that is nobody I know\. Regulars are: .* Did you mean hoa\?$/],
  ['a guest nobody knows', l => { l(18).guestsNamed = [{ id: 'bob', at: 4 }]; }, /^Level N18 has a guest 'bob', and that is nobody I know\. Regulars are: na, tuan, hoa, minh, ben, tu\.$/],
  ['a capital letter', l => { l(18).pace = 'Rush'; }, /^Level N18 has pace 'Rush'\. Pick one of: breather, easy, normal, rush, boss\. Did you mean rush\?$/],
  ['one title for both', l => { l(18).title = 'Lucky'; }, /^Level N18 has one title for both languages\. It needs two: title: \{ en: '\.\.\.', vi: '\.\.\.' \}$/],
  ['no menu', l => { delete l(18).menu; }, /^Level N18 has no menu\. Like this: /],
  ['patience in quotes', l => { l(18).patience = 'long'; }, /^Level N18 has patience: 'long'\. 1 is normal/],
  ['half a seed', l => { l(18).seed = '7'; }, /^Level N18 has seed: '7'\. Any whole number works, like 7\. Write 7 without quotes\.$/],
]));
test('a level put in by hand in the Alley: one line about the numbers, not thirty', () => {
  const copy = structuredClone(FILES);
  copy[0].levels.push({ n: PLACES[0].to + 1, title: { en: 'By Hand' + OURS, vi: 'Tự thêm' + OURS }, menu: { pho: 3, banhmi: 2 }, guests: 12, pace: 'easy' });
  const found = check(copy, GOALS);
  assert.equal(found.length, 1);
  assert.match(found[0], new RegExp(`^Level ${PLACES[0].to + 1} should have number ${PLACES[0].to + 2}, and ${LAST - PLACES[0].to - 1} more after it are off too\\..* node tools/levels\\.mjs new alley "Title"$`));
});
test('check looks at who really comes: two of the same look close together', () => {
  const swap = l => { const list = makeGuests(l); if (l.n === at(13)) list[5] = { ...list[5], who: list[4].who, reg: null }; return list; };
  assert.match(check(FILES, GOALS, swap)[0], now(/^Level N13 has two people with the same look close together: guest \d+ is another '\w+'\.$/));
  assert.equal(check(FILES, GOALS, swap).length, 1);
});
test('tune: under 60 s, and the file in the game is up to date', () => {
  const start = performance.now(), a = tune(FILES), took = (performance.now() - start) / 1000;
  console.log(`tune took ${took.toFixed(1)} s`);
  assert.ok(took < 60);
  const old = readFileSync(join(ROOT, 'src/levels/goals.js'), 'utf8');
  // Written by another run on another day, so this also says: twice the same.
  assert.equal(goalsFile({ ...a, duo: tuneDuo(DUO).goals }), old, 'run: node tools/levels.mjs tune');
});
test('new: a line that passes check and lands inside its pace, in every place', () => {
  for (const place of PLACES) {
    const text = readFileSync(join(ROOT, `src/levels/${place.id}.js`), 'utf8'), added = addLevel(FILES, place.id, 'Lucky Friday' + OURS, text);
    assert.equal(added.wrong, undefined);
    assert.equal(added.n, place.to + 1);
    assert.deepEqual(check(added.files), []);
    assert.equal(added.text.split('\n')[added.at - 1], added.line, 'the line number it tells you');
    const { rows, notes } = goodCook(added.files, added.n + 1), row = rows[added.n - 1], [low, high] = PACE[row.pace].band;
    assert.ok(row.busy >= low && row.busy <= high && row.walkouts === 0, `${place.id}: ${row.pace}, busy ${row.busy}`);
    assert.deepEqual(notes, []);
  }
  assert.equal(moveUp("    { n: 31, title: { en: 'a' },\n      waves: [{ n: 3, gap: 5 }] },"), "    { n: 32, title: { en: 'a' },\n      waves: [{ n: 3, gap: 5 }] },");
});
test('any title works: \' and ", accents, an emoji, a backslash', async () => {
  const text = readFileSync(join(ROOT, 'src/levels/river.js'), 'utf8');
  for (const title of ["Butta's Lucky Friday", 'Say "phở"', "Butta's \"Lucky\" Phở 🍜", 'Quán của Bé Na', 'a \\ b', "'", '`${1}`', '// not a note', '*/ },', '$& $1'].map(t => t + OURS)) {
    const added = addLevel(FILES, 'river', title, text);
    assert.equal(added.wrong, undefined, title);
    // Read it back like the game does
    const file = (await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(added.text))).default, last = file.levels[file.levels.length - 1];
    assert.deepEqual([last.n, last.title], [LAST + 1, { en: title, vi: title }]);
    assert.deepEqual(check(FILES.map(f => (f.id === 'river' ? file : f))), []);
  }
  assert.deepEqual([inQuotes('Phở 🍜'), inQuotes("Butta's"), inQuotes('Say "hi"')], ["'Phở 🍜'", '"Butta\'s"', "'Say \"hi\"'"], 'as plain as it can be');
  const long = n => addLevel(FILES, 'river', '🍜'.repeat(n), text).wrong;
  assert.equal(long(ROOM.title), undefined);
  assert.equal(long(ROOM.title + 1), 'The title has 33 letters. The card has room for 32.');
});
test('a level outside of its pace is not hidden: tune says which one and what to try', () => {
  const copy = structuredClone(FILES), l = copy.flatMap(f => f.levels).find(x => x.n === at(6));
  l.waves = [{ n: l.guests, gap: 9 }];
  const { notes } = goodCook(copy, at(6) + 1);
  assert.equal(notes.length, 1);
  assert.match(notes[0], now(/^Level N6 keeps your hands busy \d+% of the time, but 'rush' means 75 to 92%\. Try seed: 7, or another number of guests\.$/));
  const say = (busy, seed) => offPace({ n: 9, pace: 'normal', seed }, { busy, walkouts: 0, longestDull: 0, seconds: 80 });
  assert.equal(say(0.7, 5), null);
  assert.match(say(0.751, 7), /busy a bit more than 75% of the time, but 'normal' means 60 to 75%\. Try seed: 8, /, 'not "75%, but it means 60 to 75%"');
  assert.match(say(0.598, 5), /busy a bit less than 60% /);
});
test('from the command line, in a copy: new, tune, check, and mistakes in one plain line', () => {
  const dir = mkdtempSync(join(tmpdir(), 'levels-'));
  try {
    for (const part of ['src', 'tools', 'package.json']) cpSync(join(ROOT, part), join(dir, part), { recursive: true });
    const run = (...args) => { const r = spawnSync(process.execPath, ['tools/levels.mjs', ...args], { cwd: dir, encoding: 'utf8' }); assert.equal(r.stderr, '', args.join(' ')); return { out: r.stdout, code: r.status }; };
    const good = (...args) => { const r = run(...args); assert.equal(r.code, 0, r.out); return r.out; }, bad = (...args) => { const r = run(...args); assert.equal(r.code, 1, r.out); return r.out; };
    assert.match(good('new', 'river', "Butta's Lucky Friday" + OURS), new RegExp(`^Level ${LAST + 1} is in src/levels/river\\.js, line \\d+:\n.*"Butta's Lucky Friday${OURS}"`));
    assert.match(bad('check'), new RegExp(`^- No goals yet for level ${LAST + 1}\\. Run: node tools/levels\\.mjs tune\n1 to fix\\.\n$`));
    const said = good('tune');
    assert.match(said, new RegExp(`\n${LAST + 1} {2}`));
    assert.doesNotMatch(said, /Have a look at these/);
    assert.match(good('check'), new RegExp(`^All ${LAST + 1} levels are fine\\.\n$`));
    assert.match(good('new', 'market', 'One', 'More', 'Day', OURS.trim()), new RegExp(`Careful: every level after ${PLACES[1].to + 1}[^]*'One More Day${OURS}'`), 'a title without quotes');
    for (const args of [['new', 'moon', 'x'], ['new', 'river'], ['new']]) assert.match(bad(...args), /^Like this: node tools\/levels\.mjs new river "Lucky Friday"\. Places: alley, market, river\.\n$/);
    assert.match(bad('new', 'river', 'Lucky "Friday" for everybody in the whole city'), /^- The title has 46 letters\. The card has room for 32\.\n$/);

    // Break the file like people do. One line back, with the file, the line and what to do.
    const file = join(dir, 'src/levels/river.js'), fine = readFileSync(file, 'utf8'), lines = fine.split('\n'), n = lines.findIndex(l => l.includes('Lucky Friday' + OURS));
    const line = lines[n];
    for (const [name, now_, want] of [
      ['a missing comma', line.replace(/(guests: \d+),/, '$1'), /near pace: a comma is missing before pace\./],
      ['two words', line.replace(/menu: \{/, 'menu: { ca phe: 1,'), /'ca phe' has a space in it\. Names are one word: caphe\./],
      ['no quotes', line.replace(/pace: '(\w+)'/, 'pace: $1'), /(\w+) needs quotes around it: '\1'\./],
      ['curly quotes', line.replace(/pace: '(\w+)'/, 'pace: ‘$1’'), /these quotes are curly/],
      ['a quote inside', line.replace(/vi: "[^"]*"/, "vi: 'Butta's Day'"), /A title with ' in it goes in double quotes: "Butta's Day"/],
    ]) {
      assert.notEqual(now_, line, name);
      writeFileSync(file, lines.with(n, now_).join('\n'));
      for (const command of [['check'], ['tune'], ['new', 'river', 'Another']]) {
        const out = bad(...command);
        assert.match(out, new RegExp(`^- river\\.js, line ${n + 1}[,:].*\nFix this first, then try again\\.\n$`), `${name}: ${out}`);
        assert.match(out, want, name);
      }
    }
    writeFileSync(file, lines.with(n, line.replace(/ \},$/, ',')).join('\n'));
    assert.match(bad('check'), new RegExp(`^- river\\.js, the level on line ${n + 1}: a \\} or \\] is missing`), 'a missing bracket');
    writeFileSync(file, lines.toSpliced(n + 1, 0, "      menu: { pho: 3 }, guests: 12, pace: 'easy' },").join('\n'));
    assert.match(bad('check'), new RegExp(`^- river\\.js, line ${n + 2} starts with menu, but a level starts with \\{ n: Did you copy only a part of one\\?`), 'half a level');
    writeFileSync(file, lines.with(n - 1, lines[n - 1].replace(/,$/, '')).join('\n'));
    assert.match(bad('check'), new RegExp(`^- river\\.js, line ${n}: a comma is missing at the end of this line\\.`), 'the comma of the line above');
    writeFileSync(file, fine);

    // goals.js broken by hand: tune writes a new one
    writeFileSync(join(dir, 'src/levels/goals.js'), 'export const GOALS = {');
    assert.match(bad('check'), /^- goals\.js can't be read\. The tool writes it new: node tools\/levels\.mjs tune\n$/);
    assert.match(good('tune'), /Goals are in src\/levels\/goals\.js\.\n$/);
    assert.match(good('check'), new RegExp(`^All ${LAST + 2} levels are fine\\.\n$`));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('the how-to fits on half a page', () => {
  const text = readFileSync(join(ROOT, 'HOW TO ADD A LEVEL.md'), 'utf8').trim().split('\n');
  assert.ok(text.length <= 30, `${text.length} lines`);
  assert.doesNotMatch(text.join('\n'), /—/);
});
