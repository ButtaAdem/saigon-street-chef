// Finds mistakes in the place files and says them in plain words, with the level number and what to do.
import { PACE, PRICE, REGULARS } from '../src/data/balance.js';
import { buildLevels, isDish, regularIn, DRINKS } from '../src/levels/build.js';
import { makeGuests, twinIn } from '../src/logic/orders.js';

const HARD = ['rush', 'boss'], CALM = ['breather', 'easy', 'ride'];
const SKIES = ['day', 'sunset', 'night', 'rain'], MIXES = ['easy', 'day', 'night', 'rush', 'ride', 'cosy'];
const NAME = { banhmi: 'bánh mì', trada: 'trà đá', pho: 'phở', caphe: 'cà phê', buncha: 'bún chả', goicuon: 'gỏi cuốn', comtam: 'cơm tấm', nuocmia: 'nước mía' };
const SHARE = [
  ['comtam', 'buncha', 'share the grill corner'], ['comtam', 'goicuon', "don't go together, the bún for gỏi cuốn stands where the rice is"], ['nuocmia', 'trada', 'share the drink spot'],
];
// Every word a level can have.
const BOTH = ['n', 'title', 'news', 'sky', 'song', 'seed', 'teaches', 'ride'], RIDE = [...BOTH, 'stops'];
const KITCHEN = [...BOTH, 'menu', 'guests', 'pace', 'two', 'custom', 'families', 'boss', 'guestsNamed', 'patience', 'close', 'waves'];
export const ROOM = { title: 32, news: 90 };        // letters that fit on the card
export const paceOf = raw => (raw.ride ? 'ride' : raw.pace);

export const letters = s => [...s].length;          // an emoji is one letter
const isNumber = x => typeof x === 'number' && Number.isFinite(x);
const isPlain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const show = x => (typeof x === 'string' ? `'${x}'` : JSON.stringify(x));
const quoted = x => (typeof x === 'string' && x.trim() && isNumber(+x) ? ` Write ${+x} without quotes.` : '');

// The closest word of a list, when it's only a letter or two off: guest, tittle, Pho, phở
function meant(word, list) {
  const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase(), w = plain(word);
  let best = null, least = w.length < 5 ? 2 : 3;
  for (const x of list) {
    const o = plain(x), row = Array.from({ length: o.length + 1 }, (_, i) => i);
    for (let i = 1; i <= w.length; i++) { let was = row[0]; row[0] = i; for (let j = 1; j <= o.length; j++) { const keep = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, was + (w[i - 1] === o[j - 1] ? 0 : 1)); was = keep; } }
    if (row[o.length] < Math.min(least, x.length)) { best = x; least = row[o.length]; }
  }
  return best ? ` Did you mean ${best}?` : '';
}

// One menu on its own. knows = everything taught by then. Used for the daily special too.
export function checkMenu(raw, knows, say) {
  if (raw.menu === undefined) return say('has no menu. Like this: menu: { pho: 3, banhmi: 2 }');
  if (!isPlain(raw.menu)) return say('has a menu I can\'t read. Like this: menu: { pho: 3, banhmi: 2 }');
  const dishes = Object.keys(raw.menu);
  if (!dishes.length) say('has no menu. Like this: menu: { pho: 3, banhmi: 2 }');
  if (dishes.length && dishes.every(d => DRINKS.includes(d))) say('only has drinks. Add something to eat.');
  for (const d of dishes) {
    if (!isDish(d)) say(`'${d}' is not a dish. Dishes are: ${Object.keys(PRICE).join(', ')}.${meant(d, Object.keys(PRICE))}`);
    else if (!knows[d]) say(`has ${NAME[d]}, but nobody has learned it yet.`);
    if (!isNumber(raw.menu[d]) || raw.menu[d] <= 0) say(`'${d}' needs a number over 0.${quoted(raw.menu[d])}`);
  }
  for (const [a, b, why] of SHARE) if (dishes.includes(a) && dishes.includes(b)) say(`${NAME[a]} and ${NAME[b]} ${why}. Take one out.`);
}

function checkText(x, what, say) {
  if (typeof x === 'string') return say(`has one ${what} for both languages. It needs two: ${what}: { en: '...', vi: '...' }`);
  for (const l of ['en', 'vi']) {
    if (!x || typeof x[l] !== 'string' || !x[l].trim()) say(`has no ${l === 'en' ? 'English' : 'Vietnamese'} ${what}.`);
    else if (ROOM[what] && letters(x[l]) > ROOM[what]) say(`has ${l === 'en' ? 'an English' : 'a Vietnamese'} ${what} with ${letters(x[l])} letters. The card has room for ${ROOM[what]}.`);
  }
}

// Numbers, yes or no, and the people who come.
function checkKitchen(l, say) {
  if (!PACE[l.pace]) say(`has ${l.pace === undefined ? 'no pace' : `pace ${show(l.pace)}`}. Pick one of: ${Object.keys(PACE).filter(p => p !== 'ride').join(', ')}.${l.pace === undefined ? '' : meant(l.pace, Object.keys(PACE))}`);
  if (!Number.isInteger(l.guests)) say(l.guests === undefined ? 'has no guests. Between 8 and 22 works.' : `has guests: ${show(l.guests)}. It needs a whole number between 8 and 22.${quoted(l.guests)}`);
  else if (!(l.guests >= 8 && l.guests <= 22)) say(`has ${l.guests} guests. Between 8 and 22 works.`);
  if (l.two !== undefined && !(isNumber(l.two) && l.two >= 0 && l.two <= 1)) say(`has two: ${show(l.two)}. It's the part of the guests who order two things: 0 is nobody, 0.4 is 40 of 100, 1 is everybody.`);
  if (l.patience !== undefined && !(isNumber(l.patience) && l.patience >= 0.3 && l.patience <= 3)) say(`has patience: ${show(l.patience)}. 1 is normal, 0.8 is less, 1.5 is more.`);
  if (l.close !== undefined && !(isNumber(l.close) && l.close >= 60)) say(`has close: ${show(l.close)}. It's the second the door closes, 60 or more.`);
  if (l.waves !== undefined) {
    if (!Array.isArray(l.waves) || !l.waves.length || !l.waves.every(w => isPlain(w) && Number.isInteger(w.n) && w.n > 0 && isNumber(w.gap) && w.gap > 0)) say('has waves I can\'t read. Like this: waves: [{ n: 3, gap: 6 }, { n: 5, gap: 4.8 }], or leave them out.');
    else if (l.waves.reduce((n, w) => n + w.n, 0) !== l.guests) say('has waves that don\'t add up to its guests.');
  }
  const who = Object.keys(REGULARS), last = Number.isInteger(l.guests) ? l.guests - 1 : 21;
  if (l.boss !== undefined && !REGULARS[l.boss]) say(`has boss ${show(l.boss)}, and that is nobody I know. Regulars are: ${who.join(', ')}.${meant(l.boss, who)}`);
  if (l.guestsNamed === undefined) return;
  if (!Array.isArray(l.guestsNamed) || !l.guestsNamed.every(isPlain)) return say("has guestsNamed I can't read. Like this: guestsNamed: [{ id: 'na', at: 4 }]");
  const places = new Set(), people = new Set();
  for (const r of l.guestsNamed) {
    if (!REGULARS[r.id]) say(`has a guest ${show(r.id)}, and that is nobody I know. Regulars are: ${who.join(', ')}.${meant(r.id, who)}`);
    else if (people.has(r.id)) say(`has ${r.id} twice in guestsNamed.`);
    people.add(r.id);
    if (!Number.isInteger(r.at) || r.at < 0 || r.at > last) say(`has ${r.id} at place ${show(r.at)}, so nobody would see ${r.id}. The first guest is 0, the last one here is ${last}.${quoted(r.at)}`);
    else if (places.has(r.at) || (l.boss && l.boss !== r.id && r.at === last)) say(`has two named guests at place ${r.at}. Give ${r.id} another number.`);
    else if (r.at === 0 && isDish(l.teaches)) say(`has ${r.id} at place 0, but the first guest shows the new dish. Take another number.`);
    places.add(r.at);
  }
}

// goals = also look for missing goals. guestsOf = who makes the guest list, only the tests pass their own.
export function check(files, goals = null, guestsOf = makeGuests) {
  const out = [], knows = {}, bare = [], titles = { en: new Map(), vi: new Map() };
  for (const f of files) checkText(f.name, 'name', t => out.push(`Place '${f.id}' ${t}`));
  const all = files.flatMap(f => f.levels.map(l => ({ ...l, file: f })));
  const off = all.filter((l, i) => l.n !== i + 1);
  let hard = 0;
  all.forEach((l, i) => {
    const say = t => out.push(`Level ${l.n ?? `after ${all[i - 1] ? all[i - 1].n : 0}`} ${t}`), pace = paceOf(l), before = all[i - 1];
    const words = l.ride ? RIDE : KITCHEN;
    for (const w of Object.keys(l)) {
      if (w === 'file' || words.includes(w)) continue;
      say(l.ride && KITCHEN.includes(w) ? `is a ride, so ${w} does nothing. Take it out.` : w === 'stops' ? 'has stops, but it is no ride. Add ride: true, or take the stops out.' : `has the word '${w}', and I don't know it. Take it out.${meant(w, words)}`);
    }
    if (l === off[0]) say(off.length === 1 ? `should have number ${i + 1}. Numbers go up by one.` : `should have number ${i + 1}, and ${off.length - 1} more after it are off too. Numbers go up by one. The tool does that for you: take the new line out, then node tools/levels.mjs new ${(before || l).file.id} "Title"`);
    checkText(l.title, 'title', say);
    if (l.title) for (const lang of ['en', 'vi']) {
      const title = typeof l.title[lang] === 'string' ? l.title[lang].trim().toLowerCase() : '', other = titles[lang].get(title);
      if (title && other !== undefined) { say(`has the same ${lang === 'en' ? 'English' : 'Vietnamese'} title as level ${other}.`); }
      else if (title) titles[lang].set(title, l.n);
    }
    if (l.news !== undefined) checkText(l.news, 'news', say);
    for (const [key, list] of [['song', MIXES], ['sky', SKIES]]) if (l[key] !== undefined && !list.includes(l[key])) say(`has ${key} ${show(l[key])}. Pick one of: ${list.join(', ')}.${meant(l[key], list)}`);
    if (l.seed !== undefined && !(Number.isInteger(l.seed) && l.seed > 0)) say(`has seed: ${show(l.seed)}. Any whole number works, like 7.${quoted(l.seed)}`);
    for (const key of ['ride', 'custom', 'families']) if (l[key] !== undefined && typeof l[key] !== 'boolean') say(`has ${key}: ${show(l[key])}. It's true or it isn't there.`);

    const news = Array.isArray(l.teaches) ? l.teaches.slice() : l.teaches ? [l.teaches] : [];
    if (REGULARS[l.boss] && !knows['reg:' + l.boss] && !news.includes('reg:' + l.boss)) news.push('reg:' + l.boss);
    if (l.sky === 'rain' && !knows.rain && !news.includes('rain')) news.push('rain');
    if (l.custom && !knows.custom && !news.includes('custom')) news.push('custom');
    for (const r of Array.isArray(l.guestsNamed) ? l.guestsNamed : []) if (r && REGULARS[r.id] && !knows['reg:' + r.id] && !news.includes('reg:' + r.id)) news.push('reg:' + r.id);
    if (news.length > 1) say(`has ${news.length} new things at once: ${news.map(what).join(' and ')}. One per level.`);
    for (const n of news) {
      const r = regularIn(n);
      if (r ? !REGULARS[r] : !isDish(n) && !['custom', 'rain'].includes(n)) say(`teaches '${n}', and that is nothing I know.`);
      if (isDish(n) && !(isPlain(l.menu) && l.menu[n])) say(`teaches ${NAME[n]}, but it isn't on the menu.`);
      knows[n] = true;
    }

    if (l.ride) { if (![2, 3, 4].includes(l.stops)) say(`needs 2, 3 or 4 stops.${quoted(l.stops)}`); }
    else { checkKitchen(l, say); checkMenu(l, knows, say); }

    if (HARD.includes(pace)) {
      hard++;
      if (hard === 3) say('is the third hard one in a row. Put something easy in between.');
      if (pace === 'boss' && (!before || paceOf(before) !== 'breather')) say('is a boss, and there is no breather right before it.');
      else if (pace === 'rush' && hard === 1 && before && !CALM.includes(paceOf(before))) say('is a rush, and the level before it is not a calm one (breather, easy or ride).');
    } else hard = 0;
    if (goals && !goals[l.n]) bare.push(l.n);
  });
  // When the lines are fine, look at who really comes.
  if (!out.length) for (const l of buildLevels(files, goals || {}).LEVELS) {
    if (l.ride) continue;
    const list = guestsOf(l), i = twinIn(l, list);
    if (i >= 0) out.push(`Level ${l.n} has two people with the same look close together: guest ${i + 1} is another '${list[i].who}'.`);
  }
  if (bare.length && !out.length) out.push(`No goals yet for level ${bare.join(', ')}. Run: node tools/levels.mjs tune`);
  return out;
}

const what = n => (isDish(n) ? NAME[n] : regularIn(n) ? `a new regular (${regularIn(n)})` : n === 'custom' ? 'custom orders' : n);
