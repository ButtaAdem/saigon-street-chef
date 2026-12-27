// Puts the places in a row. Everybody asks here, nobody reads the files.
import { makeGuests } from '../logic/orders.js';
import { GOALS, SPEED, DUO_GOALS } from './goals.js';
import { buildLevels, isDish } from './build.js';
import { makeDaily } from './daily.js';
import { FILES } from './files.js';
import duo from './duo.js';

export { FILES };
const built = buildLevels(FILES, GOALS, SPEED);
export const { LEVELS, PLACES } = built;
export const LAST = LEVELS.length;

export const levelAt = n => LEVELS[n - 1] || null;
export const placeOf = n => PLACES.find(p => n >= p.from && n <= p.to) || PLACES[0];
export const isRide = n => !!(LEVELS[n - 1] && LEVELS[n - 1].ride);
export const isNight = n => !!(LEVELS[n - 1] && LEVELS[n - 1].sky === 'night');
// Which level teaches a dish, 'custom', 'rain' or 'reg:na'.
export const opensOn = what => built.TAUGHT[what];
export function newDishOf(n) {
  const l = LEVELS[n - 1];
  return l && isDish(l.teaches) ? l.teaches : null;
}

// Which mix of music fits, a name from src/audio/arrange.js. A level can pick its own with song: 'night'.
export function mixOf(level, cosy = false) {
  if (cosy) return 'cosy';
  if (level.song) return level.song;
  if (level.ride) return 'ride';
  if (level.pace === 'rush' || level.pace === 'boss') return 'rush';
  return level.sky === 'night' ? 'night' : level.pace === 'normal' ? 'day' : 'easy';
}
// The song behind that mix.
const SONGS = { easy: 'bac-kim-thang', cosy: 'bac-kim-thang', day: 'trong-com', rush: 'trong-com', night: 'ly-cay-bong', ride: 'ly-ngua-o' };
export const songOf = (level, cosy = false) => SONGS[mixOf(level, cosy)];

// Who comes, when, and what they want. Always the same list for the same level.
export const guestList = level => makeGuests(level);

// The daily special for '2026-12-26'. open = save.day. Its goals come from goalsFor() in src/logic/goals.js when it opens.
export const dailyLevel = (date, open) => makeDaily(date, open, built);

// Two players: three streets, all open.
export const DUO = duo.map(d => ({ ...d, goals: DUO_GOALS[d.n] || [d.boxes * 60000, d.boxes * 80000, d.boxes * 100000] }));
