// Turns the short lines in the place files into full levels: what is known by then, which regulars come, the waves.
import { PACE, WORK, CLOSING, REGULARS, PRICE, SERVICE, CUSTOMERS, GOAL, sec } from '../data/balance.js';

export const DISHES = Object.keys(PRICE);
export const isDish = what => DISHES.includes(what);
export const regularIn = what => (/^reg:/.test(what || '') ? what.slice(4) : null);

// A level without a seed gets one from its place and its spot there, so a new level somewhere else changes nobody's guests.
const seedOf = (place, i) => (place * 15 + i + 1) * 11;

// files = the places in order. goals and speed = what the tool wrote. Gives everything the game asks for.
export function buildLevels(files, goals = {}, speed = {}) {
  const LEVELS = [], PLACES = [], TAUGHT = {}, visits = {}, known = {};
  files.forEach((file, f) => {
    const from = LEVELS.length + 1;
    for (const raw of file.levels) {
      if (raw.teaches) { if (!TAUGHT[raw.teaches]) TAUGHT[raw.teaches] = raw.n; known[raw.teaches] = true; }
      const level = fill(raw, { place: file.id, i: LEVELS.length + 1 - from, seed: seedOf(f, LEVELS.length + 1 - from), known: raw.n, knows: { ...known }, speed: speed[raw.n] });
      if (!level.ride) {
        level.guestsNamed = raw.guestsNamed || regularsFor(level, visits);
        if (level.boss) level.guestsNamed = [...level.guestsNamed.filter(r => r.id !== level.boss), { id: level.boss, at: level.guests - 1, boss: true }];
        for (const r of level.guestsNamed) visits[r.id] = (visits[r.id] || 0) + 1;
      }
      level.goals = goals[raw.n] || guess(level);
      LEVELS.push(level);
    }
    PLACES.push({ id: file.id, name: file.name, back: file.back, stars: file.stars, from, to: LEVELS.length });
  });
  return { LEVELS, PLACES, TAUGHT, visits };
}

// One full level. known = the level number up to which everything is open, knows = what that is.
// speed = how much faster than the first guess people come, so the pace feels the same with the pans you own by then.
export function fill(raw, { place, i, seed, known, knows, speed = 1 }) {
  const ride = !!raw.ride, pace = ride ? 'ride' : raw.pace, p = PACE[pace] || PACE.normal;
  const level = {
    n: raw.n, place, i, title: raw.title, news: raw.news || null,
    ride, stops: raw.stops || 0, menu: raw.menu || {}, guests: raw.guests || 0, pace,
    two: raw.two ?? p.two, sky: raw.sky || 'day', custom: raw.custom ?? !!knows.custom, families: !!raw.families, boss: raw.boss || null,
    guestsNamed: [], patience: raw.patience || 1, song: raw.song || null, seats: known >= SERVICE.fourthSeatDay ? 4 : 3,
    seed: raw.seed || seed, close: 0, waves: raw.waves || [],
    teaches: raw.teaches || null, goals: [0, 0, 0], daily: false, date: null, known, knows,
  };
  if (!ride) {
    if (!raw.waves) level.waves = makeWaves(level, speed);
    const all = level.waves.reduce((n, w) => n + w.n * w.gap, 0);
    level.close = sec(raw.close || Math.round(all * CLOSING.slack + CLOSING.after));
  }
  return level;
}

// ---- waves: how much work is one customer, and how busy should your hands be?

export const DRINKS = ['caphe', 'trada', 'nuocmia'];

// Rain: everybody wants something hot, and tea with it.
export function weightsOf(level) {
  if (level.sky !== 'rain') return level.menu;
  const w = { ...level.menu };
  for (const d of ['pho', 'trada']) if (w[d]) w[d] *= 2;
  return w;
}

export function workOf(level) {
  const w = weightsOf(level), mean = keys => {
    let sum = 0, all = 0;
    for (const k of keys) { sum += w[k] * WORK[k]; all += w[k]; }
    return all ? sum / all : 0;
  };
  const dishes = Object.keys(w), sides = dishes.filter(d => DRINKS.includes(d));
  const two = level.families ? 0.4 + 0.6 * level.two : 0.15 + 0.85 * level.two;       // mom and kid always take two
  return mean(dishes) + WORK.money + two * mean(sides.length ? sides : dishes);
}

function makeWaves(level, speed) {
  const p = PACE[level.pace] || PACE.normal, gap = workOf(level) / p.busy / speed;
  const waves = p.waves.map(([share, swing]) => ({ n: Math.max(1, Math.round(share * level.guests)), gap: Math.round(gap * swing * 100) / 100 }));
  // Rounding must not lose or add anybody. The longest wave takes the rest.
  const big = waves.reduce((a, b) => (b.n > a.n ? b : a));
  big.n += level.guests - waves.reduce((n, w) => n + w.n, 0);
  return waves;
}

// ---- regulars: who hasn't been here for a while comes, best on a day with their favourite

export const favOf = (id, menu) => REGULARS[id].fav.find(d => menu[d]) || null;

function regularsFor(level, visits) {
  const fresh = regularIn(level.teaches), out = [];
  if (fresh && fresh !== level.boss) out.push({ id: fresh, at: 2 });
  const known = Object.keys(REGULARS).filter(id => level.knows['reg:' + id] && id !== fresh && id !== level.boss);
  const many = level.guests >= 20 ? 3 : level.guests >= 15 ? 2 : 1;
  const free = Math.min(known.length, many - out.length - (level.boss ? 1 : 0));
  const score = id => (visits[id] || 0) - (favOf(id, level.menu) ? 1.6 : 0);
  known.sort((a, b) => score(a) - score(b));
  for (let i = 0; i < free; i++) out.push({ id: known[i], at: Math.round(((i + 1) * (level.guests - 1)) / (free + 1)) + (fresh ? 1 : 0) });
  return out;
}

// Before `tune` has run: a careful guess, so a new level can be played at once.
function guess(level) {
  if (level.ride) return [level.stops * 60000, level.stops * 80000, level.stops * 90000];
  const w = weightsOf(level);
  let sum = 0, all = 0;
  for (const k in w) { sum += w[k] * (PRICE[k] || 0); all += w[k]; }
  const max = level.guests * ((sum / Math.max(1, all)) * (1 + level.two * 0.5) + CUSTOMERS.office.tip);
  return [0.5, 0.75, 1].map(s => Math.round((max * s) / GOAL.roundTo) * GOAL.roundTo);
}
