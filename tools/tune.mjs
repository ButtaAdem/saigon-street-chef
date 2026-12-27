// Lets the bots play every level: first the speed of the guests, then the money goals.
import { PACE, COOKS, GOAL, DUO as D } from '../src/data/balance.js';
import { buildLevels, fill } from '../src/levels/build.js';
import { playDay, buyWhatItCan } from '../src/logic/bot.js';
import { playRide } from '../src/logic/driver.js';
import { rideMoneyGoals, Ride } from '../src/logic/ride.js';
import { goalsFrom, spread, often, roundDown, roundNear } from '../src/logic/money.js';
import { playDuo } from '../src/logic/duo.js';
import { freshSave, finishDay } from '../src/logic/save.js';
import { makeRng } from '../src/logic/rng.js';
import { career } from './career.mjs';
import { relaxedCook, relaxedRide, relaxedPair, NO_MISTAKES } from './person.mjs';

export const LIMITS = { dull: 5, seconds: [60, 110] };
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];                 // of the slow cook
const PEOPLE = Array.from({ length: 120 }, (_, i) => 5000 + i * 37);     // of the relaxed people
const LUCK = 0.03;                                     // a little more than we promise, 120 people are not everybody

const ownOf = (level, save) => ({ level, upgrades: save.up, decor: save.decor, regulars: save.regulars });

// How far a run is from the pace we want. The hard limits weigh a lot more than the exact share.
function miss(r, pace) {
  const { busy, band } = PACE[pace], [low, high] = LIMITS.seconds, over = (x, max) => Math.max(0, x - max);
  return Math.abs(r.busy - busy) + 4 * (over(r.busy, band[1] - 0.015) + over(band[0] + 0.015, r.busy))
    + over(r.longestDull, LIMITS.dull - 0.4) + r.walkouts + 0.1 * (over(low + 2, r.seconds) + over(r.seconds, high - 2));
}

// The speed of the guests that fits the pace of this level, for the good cook with this save.
export function fit(raw, draft, save) {
  let best = Infinity, out = null;
  for (let n = 60; n <= 190; n += 2) {
    const level = { ...fill(raw, { ...draft, speed: n / 100 }), guestsNamed: draft.guestsNamed };
    const r = playDay(ownOf(level, save), COOKS.good), m = miss(r, level.pace);
    if (m < best - 1e-9) { best = m; out = { level, r, speed: n / 100 }; }
  }
  return out;
}

// What is wrong with the pace of a level, in plain words. null = nothing.
export function offPace(level, r) {
  const { band } = PACE[level.pace], [low, high] = LIMITS.seconds, edge = band.find(x => Math.round(x * 100) === Math.round(r.busy * 100));
  const busy = `${edge ? (r.busy > edge ? 'a bit more than ' : 'a bit less than ') : ''}${Math.round(r.busy * 100)}`;
  const try_ = `Try seed: ${level.seed === 7 ? 8 : 7}, or another number of guests.`;
  if (r.busy < band[0] || r.busy > band[1]) return `Level ${level.n} keeps your hands busy ${busy}% of the time, but '${level.pace}' means ${Math.round(band[0] * 100)} to ${Math.round(band[1] * 100)}%. ${try_}`;
  if (r.walkouts) return `Level ${level.n} is too fast, even the good cook loses somebody. ${try_}`;
  if (r.longestDull > LIMITS.dull) return `Level ${level.n} has ${r.longestDull.toFixed(1)} s with nothing to do. ${LIMITS.dull} is the most. ${try_}`;
  if (r.seconds < low || r.seconds > high) return `Level ${level.n} takes ${r.seconds} s. It should be ${low} to ${high}. Take ${r.seconds < low ? 'more' : 'fewer'} guests.`;
  return null;
}

// The good cook plays in order and buys. Each level without waves of its own gets the speed that fits its pace.
// upTo = stop before this level, and give the save the good cook has by then.
export function goodCook(files, upTo = Infinity) {
  const save = freshSave(), speed = {}, rows = [], notes = [], raws = files.flatMap(f => f.levels);
  buildLevels(files).LEVELS.slice(0, upTo - 1).forEach((draft, i) => {
    let level = draft, r;
    if (level.ride) r = playRide({ level }, {});
    else if (raws[i].waves) r = playDay(ownOf(level, save), COOKS.good);
    else { const f = fit(raws[i], draft, save); ({ level, r } = f); speed[level.n] = f.speed; }
    if (!level.ride) { const note = offPace(level, r); if (note) notes.push(note); }
    const { k, ride, ...result } = r;
    finishDay(save, { ...result, stars: 3 });
    rows.push({ n: level.n, pace: level.pace, busy: r.busy || 0, dull: r.longestDull || 0, walkouts: r.walkouts || 0, seconds: r.seconds, money: r.money, bought: buyWhatItCan(save), wallet: save.money });
  });
  return { save, speed, rows, notes };
}

export function tune(files) {
  const { speed, rows, notes } = goodCook(files), goals = {}, slow = {}, tries = {};
  const { LEVELS, PLACES } = buildLevels(files, {}, speed);

  // The slow cook plays everything eight times, the first place also without buying anything.
  const low = (n, money) => { slow[n] = Math.min(slow[n] ?? Infinity, money); };
  for (const seed of SEEDS) {
    career(LEVELS, { cook: 'slow', seed, stars: 1, each: (l, r) => low(l.n, r.money) });
    career(LEVELS.slice(0, PLACES[0].to), { cook: 'slow', seed, buys: false, stars: 1, each: (l, r) => low(l.n, r.money) });
  }
  // 120 relaxed people play it once, always the same ones. A ride is the same for everybody, so one of them rides.
  // Every second one only just makes a star on the rides, so they have less money for the shop.
  const rides = {};
  for (const l of LEVELS) if (l.ride) rides[l.n] = relaxedRide(l, makeRng(l.seed));
  PEOPLE.forEach((seed, i) => {
    const save = freshSave(), rng = makeRng(seed);
    for (const level of LEVELS) {
      const r = !level.ride ? relaxedCook(ownOf(level, save), rng) : i % 2 ? { ...rides[level.n], money: rideMoneyGoals(new Ride({ level }))[0] } : rides[level.n];
      (tries[level.n] = tries[level.n] || []).push((rides[level.n] || r).money);
      finishDay(save, { ...r, stars: 1 });
      buyWhatItCan(save);
    }
  });
  for (const row of rows) {
    const level = LEVELS[row.n - 1];
    row.slow = slow[row.n];
    row.relaxed = level.ride ? often(tries[row.n], 0.9) : often(tries[row.n], GOAL.relaxed[level.pace] + LUCK);
    row.goals = goals[row.n] = level.ride ? rideMoneyGoals(new Ride({ level })) : goalsFrom(row.money, row.slow, row.n, row.relaxed);
    row.wins = tries[row.n].filter(m => m >= row.goals[0]).length / tries[row.n].length;
  }
  return { goals, speed, rows, notes };
}

// Two players: two good bots set three stars, two relaxed people one star.
export function tuneDuo(levels) {
  const goals = {}, rows = [];
  for (const { n } of levels) {
    const good = playDuo({ n }, { cook: COOKS.good, rider: {} });
    const people = PEOPLE.slice(0, 60), tries = people.map(seed => relaxedPair({ n }, makeRng(seed)).money);
    const clean = people.map(seed => relaxedPair({ n }, makeRng(seed), NO_MISTAKES)).reduce((low, r) => Math.min(low, r.money - r.bonus), Infinity);
    const relaxed = Math.min(often(tries, D.relaxed[n] ?? D.relaxed[3]), clean * D.noCombo);
    goals[n] = spread(roundNear(good.money * D.first), roundNear(good.money * GOAL.three), roundDown(relaxed));
    rows.push({ n, seconds: good.seconds, busy: good.busy, waited: good.waited, heat: good.heat, money: good.money, relaxed, wins: tries.filter(m => m >= goals[n][0]).length / tries.length, goals: goals[n] });
  }
  return { goals, rows };
}

const lines = o => Object.keys(o).map(n => `  ${n}: ${JSON.stringify(o[n]).replace(/,/g, ', ')},`).join('\n');
export const goalsFile = ({ goals, speed, duo }) => `// Written by \`node tools/levels.mjs tune\`. Never by hand.
// Money for 1, 2 and 3 stars.
export const GOALS = {
${lines(goals)}
};
// How much faster the guests come than the first guess, so every pace feels right.
export const SPEED = {
${lines(speed)}
};
export const DUO_GOALS = {
${lines(duo || {})}
};
`;

const money = n => Math.round(n / 1000) + 'k', percent = x => Math.round(x * 100) + '%';
export function table(rows) {
  const out = [' n  pace      busy  wait  left  time   money    slow  relaxed     1 star  2 stars  3 stars  relaxed wins  wallet   buys'];
  for (const r of rows) {
    out.push([String(r.n).padStart(2), r.pace.padEnd(8), r.pace === 'ride' ? '   -     -     -' : `${percent(r.busy).padStart(4)}  ${r.dull.toFixed(1).padStart(4)}  ${String(r.walkouts).padStart(4)}`,
      String(r.seconds).padStart(3) + 's', money(r.money).padStart(6), money(r.slow).padStart(6), money(r.relaxed).padStart(7), '  ' + r.goals.map(g => money(g).padStart(7)).join('  '), percent(r.wins).padStart(12), money(r.wallet).padStart(6), r.bought.join(' ')].join('  '));
  }
  return out.join('\n');
}
export const duoTable = rows => ['Two players', ' n  busy  wait  time   heat   money  relaxed   1 star  2 stars  3 stars  relaxed wins',
  ...rows.map(r => [String(r.n).padStart(2), percent(r.busy).padStart(4), r.waited.toFixed(1).padStart(4), String(r.seconds).padStart(3) + 's', percent(r.heat / 100).padStart(4), money(r.money).padStart(6), money(r.relaxed).padStart(7), ...r.goals.map(g => money(g).padStart(7)), percent(r.wins).padStart(12)].join('  '))].join('\n');
