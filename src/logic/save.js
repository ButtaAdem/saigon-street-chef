// The saved game. Anything broken falls back to a fresh value, the good parts stay.
import { SHOP, BOOST, DECOR, START_MONEY, DAILY, GAUGE, COSY_AFTER } from '../data/balance.js';
import { LAST, PLACES, placeOf, newDishOf, DUO } from '../levels/index.js';
import { DISHES } from '../levels/build.js';
import { REGULAR_IDS } from './regulars.js';
import { BADGES, badgeNow, COUNTERS } from './badges.js';

export const SAVE_KEY = 'saigon-street-chef';
export const VERSION = 2;
const TOO_MUCH = 999999999;
export const ENDLESS_AFTER = PLACES[0].to;       // endless opens after the first place
// Version 1 kept points. This turns an old record into đồng, a bit low, so it can be beaten.
const OLD_POINT = { kitchen: 150, ride: 100 };

export function freshSave() {
  return {
    v: VERSION, day: 1, stars: Array(LAST).fill(0), cosy: Array(LAST).fill(0), money: START_MONEY,
    up: {}, boost: { chili: 0, tea: 0, cash: 0 }, decor: {}, regulars: {}, badges: {}, counts: {},
    daily: { date: '', won: false }, lost: { n: 0, times: 0 }, duo: Array(DUO.length).fill(0), learned: {},
    best: { kitchen: 0, ride: 0 }, lang: 'en', sound: true, music: true, calm: null,
  };
}

const whole = (x, low, high, other) => (typeof x === 'number' && Number.isFinite(x) && x >= low ? Math.min(high, Math.floor(x)) : other);
const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const list = (x, size, high) => Array.from({ length: size }, (_, i) => whole(Array.isArray(x) ? x[i] : 0, 0, high, 0));
const ticks = (x, ids) => { const out = {}; for (const id of ids) if (obj(x)[id] === true) out[id] = true; return out; };

export function readSave(text) {
  const s = freshSave();
  let raw;
  try { raw = JSON.parse(text); } catch { return s; }
  raw = obj(raw);
  // Version 1, or even older without a number. A later version (or a number in quotes) counts in đồng like this one.
  // Only a number or a word counts as a version. Number() of a strange object throws, and then the game never opens again.
  const v = typeof raw.v === 'number' || typeof raw.v === 'string' ? Number(raw.v) : 0;
  const old = Object.keys(raw).length > 0 && !(v >= VERSION);
  s.stars = list(raw.stars, LAST, 3);
  s.cosy = list(raw.cosy, LAST, 1).map((c, i) => (s.stars[i] ? c : 0));
  s.duo = list(raw.duo, DUO.length, 3);
  s.money = whole(raw.money, 0, TOO_MUCH, START_MONEY);
  const up = obj(raw.up), boost = obj(raw.boost), best = obj(raw.best), regulars = obj(raw.regulars), counts = obj(raw.counts), daily = obj(raw.daily);
  for (const id in SHOP) { const n = whole(up[id], 0, SHOP[id].price.length, 0); if (n) s.up[id] = n; }
  for (const id in s.boost) s.boost[id] = whole(boost[id], 0, BOOST.max, 0);
  s.decor = ticks(raw.decor, DECOR.map(d => d.id));
  s.badges = ticks(raw.badges, BADGES.map(b => b.id));
  s.learned = ticks(raw.learned, [...DISHES, 'ride']);
  for (const id of REGULAR_IDS) {
    const r = obj(regulars[id]), stars = whole(r.stars, 0, GAUGE.max, 0), visits = whole(r.visits, 0, TOO_MUCH, 0);
    if (stars || visits) s.regulars[id] = { stars, visits, top: Math.max(stars, whole(r.top, 0, GAUGE.max, 0)) };
  }
  for (const id of COUNTERS) { const n = whole(counts[id], 0, TOO_MUCH, 0); if (n) s.counts[id] = n; }
  if (typeof daily.date === 'string' && /^\d{4}-\d\d-\d\d$/.test(daily.date)) s.daily = { date: daily.date, won: daily.won === true };
  const lost = obj(raw.lost), n = whole(lost.n, 1, LAST, 0), times = whole(lost.times, 1, TOO_MUCH, 0);
  if (n && times) s.lost = { n, times };
  for (const id in s.best) s.best[id] = Math.min(TOO_MUCH, whole(best[id], 0, TOO_MUCH, 0) * (old ? OLD_POINT[id] : 1));
  if (raw.lang === 'vi') s.lang = 'vi';
  if (raw.sound === false) s.sound = false;
  if (raw.music === false) s.music = false;
  if (typeof raw.calm === 'boolean') s.calm = raw.calm;
  // The next level has to fit the stars: you can only get there by passing every level before it.
  s.day = firstWithout(s.stars);
  // Somebody looked at version 1 and never won a day: they start like everybody else, or the first oven is out of reach.
  if (old && starsOf(s) === 0) s.money = Math.max(s.money, START_MONEY);
  return s;
}

function firstWithout(stars) {
  let n = 1;
  while (n <= LAST && stars[n - 1] > 0) n++;
  return n;
}

export const writeSave = save => JSON.stringify(save);

// ---- what is open

export const starsOf = save => save.stars.reduce((a, b) => a + b, 0);
export const placeOpen = (save, place) => starsOf(save) >= place.stars && save.day >= place.from;

// 'open', 'level' (win the one before first) or 'stars' (the place needs more stars)
export function levelOpen(save, n) {
  if (save.stars[n - 1] > 0) return 'open';
  if (n > save.day) return 'level';
  return starsOf(save) >= placeOf(n).stars ? 'open' : 'stars';
}
// The level you would play next, or 0 when it's not open yet.
export const nextLevel = save => (save.day <= LAST && levelOpen(save, save.day) === 'open' ? save.day : 0);
export const endlessOpen = save => save.day > ENDLESS_AFTER;

// ---- after a level

// Puts a result into the save. Returns what is new. A daily special counts for the day it was made for,
// also when you finish after midnight. today = '2026-12-26' is only for a result without a date.
export function finishDay(save, result, today = '') {
  if (result.date) today = result.date;
  const news = { record: false, opened: 0, place: null, dish: null, endless: false, badges: [], photos: [], gift: 0 };
  const free = endlessOpen(save), before = nextLevel(save), places = PLACES.filter(p => placeOpen(save, p)).length;
  // With two players only a part of the pot is yours, see DUO.wallet.
  save.money = Math.min(TOO_MUCH, Math.max(0, save.money + (result.wallet ?? result.money)));
  result.offerCosy = countLoss(save, result);

  for (const r of result.regulars || []) {
    const was = save.regulars[r.id] || { stars: 0, visits: 0, top: 0 };
    save.regulars[r.id] = { stars: r.stars, visits: was.visits + 1, top: Math.max(was.top || 0, was.stars, r.stars) };
    if (r.photo) news.photos.push(r.id);
  }
  if (result.duo) save.duo[result.n - 1] = Math.max(save.duo[result.n - 1] || 0, result.stars);
  else if (result.endless) {
    const key = result.ride ? 'ride' : 'kitchen';
    if (result.money > save.best[key]) { save.best[key] = result.money; news.record = true; }
  } else if (result.daily) {
    const again = save.daily.date === today && save.daily.won;
    if (result.stars > 0 && !again) { news.gift = DAILY.gift; save.money = Math.min(TOO_MUCH, save.money + news.gift); }
    save.daily = { date: today, won: again || result.stars > 0 };
  } else {
    const i = (result.n || result.day) - 1;
    // The teacup stays on the map until you win the level in the rush.
    if (result.stars > 0) save.cosy[i] = result.cosy ? (save.stars[i] && !save.cosy[i] ? 0 : 1) : 0;
    save.stars[i] = Math.max(save.stars[i], result.stars);
    save.day = firstWithout(save.stars);
  }
  const next = nextLevel(save);
  if (next && next !== before) { news.opened = next; news.dish = newDishOf(next); }
  news.endless = !free && endlessOpen(save);
  const open = PLACES.filter(p => placeOpen(save, p));
  if (open.length > places) news.place = open[open.length - 1].id;

  count(save, result);
  news.badges = newBadges(save);
  return news;
}

// How often you just lost the same kitchen level in a row. After two the lost card offers cosy.
// A win or cosy starts it over. Rides have no cosy, and endless, daily and two players don't count.
function countLoss(save, r) {
  if (r.ride || r.endless || r.daily || r.duo) return false;
  const n = r.n || r.day;
  if (r.stars > 0 || r.cosy) save.lost = { n: 0, times: 0 };
  else save.lost = { n, times: save.lost.n === n ? save.lost.times + 1 : 1 };
  return save.lost.times >= COSY_AFTER;
}

// ---- badges

// What the badges count, over all levels.
function count(save, r) {
  const add = (id, n) => { if (n > 0) save.counts[id] = Math.min(TOO_MUCH, (save.counts[id] || 0) + n); };
  const most = (id, n) => { if (n > (save.counts[id] || 0)) save.counts[id] = Math.min(TOO_MUCH, Math.floor(n)); };
  for (const id in r.counts || {}) if (COUNTERS.includes(id)) add(id, r.counts[id]);
  most('combo', r.bestCombo || 0);
  if (!r.duo) most('money', r.money || 0);
  if (r.ride && r.won && !r.crashes && !r.potholes) add('cleanRide', 1);
  if (!r.ride && !r.endless && !r.cosy && !r.duo && r.stars > 0 && !r.walkouts) add('nobodyLeft', 1);
}

function newBadges(save) {
  const out = [];
  for (const b of BADGES) if (!save.badges[b.id] && badgeNow(save, b.id) >= b.need) { save.badges[b.id] = true; out.push(b.id); }
  return out;
}

// Something small outside the rules happened, like tapping the cat.
export function countBadge(save, id, n = 1) {
  save.counts[id] = Math.min(TOO_MUCH, (save.counts[id] || 0) + n);
  return newBadges(save);
}

