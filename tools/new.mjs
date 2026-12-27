// Writes the next level into a place file: a line you can play at once and change later.
import { DRINKS, buildLevels } from '../src/levels/build.js';
import { check, paceOf, letters, ROOM } from './check.mjs';
import { goodCook, fit, offPace } from './tune.mjs';

const NEXT = { boss: 'easy', rush: 'easy', breather: 'normal', easy: 'normal', normal: 'easy', ride: 'normal' };
const GUESTS = { easy: [12, 13, 14], normal: [15, 16, 14] };
const MENUS = [
  { comtam: 3, pho: 2, banhmi: 2, nuocmia: 2 }, { buncha: 3, goicuon: 2, banhmi: 2, trada: 1 },
  { pho: 3, banhmi: 3, caphe: 2, trada: 1 }, { comtam: 3, banhmi: 2, caphe: 2, trada: 1 }, { goicuon: 3, pho: 2, buncha: 2, nuocmia: 2 },
];

// Any title as a safe string: 'Lucky Friday', "Butta's Day", "Say \"phở\""
export const inQuotes = text => (/['\\]/.test(text) ? JSON.stringify(text) : `'${text}'`);

// text = the place file as it is now. Gives { n, line, at, text, files, later } or { wrong }.
export function addLevel(files, place, name, text) {
  const title = name.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (letters(title) > ROOM.title) return { wrong: `The title has ${letters(title)} letters. The card has room for ${ROOM.title}.` };
  const at = files.findIndex(f => f.id === place), file = files[at], last = file.levels[file.levels.length - 1];
  const n = last.n + 1, pace = NEXT[paceOf(last)], end = text.lastIndexOf('\n  ],\n};');
  if (end < 0) return { wrong: `I can't find the end of the list in ${place}.js. It should end with ], and }; on lines of their own.` };

  // A menu from what people know by then, not the same one as the level before.
  const taught = new Set(files.slice(0, at + 1).flatMap(f => f.levels.flatMap(l => l.teaches || [])));
  const before = JSON.stringify(Object.keys(last.menu || {})), menus = MENUS.map(m => Object.fromEntries(Object.entries(m).filter(([d]) => taught.has(d))))
    .filter(m => Object.keys(m).some(d => !DRINKS.includes(d)) && JSON.stringify(Object.keys(m)) !== before);
  // Places after this one move up by one.
  const withLevel = level => files.map((f, i) => (i < at ? f : i === at ? { ...f, levels: [...f.levels, level] } : { ...f, levels: f.levels.map(l => ({ ...l, n: l.n + 1 })) }));

  // Try a few until the pace is right for the good cook with everything they own by then.
  const { save, speed } = goodCook(files, n);
  let found = null, spare = null;
  search: for (let seed = 0; seed < 6; seed++) for (const guests of GUESTS[pace]) for (let m = 0; m < menus.length; m++) {
    const level = { n, title: { en: title, vi: title }, menu: menus[(n + m) % menus.length], guests, pace, ...(seed ? { seed: n * 11 + seed } : {}) };
    const copy = withLevel(level);
    if (!spare) { const wrong = check(copy); if (wrong.length) return { wrong: wrong.join('\n- ') }; }
    spare = spare || { level, copy };
    const f = fit(level, buildLevels(copy, {}, speed).LEVELS[n - 1], save);
    if (!offPace(f.level, f.r)) { found = { level, copy }; break search; }
  }
  const { level, copy } = found || spare, menu = Object.entries(level.menu).map(([d, w]) => `${d}: ${w}`).join(', ');
  const line = `    { n: ${n}, title: { en: ${inQuotes(title)}, vi: ${inQuotes(title)} }, menu: { ${menu} }, guests: ${level.guests}, pace: '${pace}'${level.seed ? `, seed: ${level.seed}` : ''} },`;
  return { n, line, at: text.slice(0, end).split('\n').length + 1, files: copy, text: text.slice(0, end) + '\n' + line + text.slice(end), later: files.slice(at + 1).map(f => f.id) };
}

// Levels in the places behind it: { n: 31, title ... becomes { n: 32, title ...
export const moveUp = text => text.replace(/^(\s*\{ n: )(\d+)(, title:)/gm, (_, a, n, b) => a + (+n + 1) + b);
