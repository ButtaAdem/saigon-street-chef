// The 20 badges. need = the number that opens it, badgeNow = where you are.
import { LEVELS } from '../levels/index.js';
import { DISHES } from '../levels/build.js';
import { REGULAR_IDS } from './regulars.js';
import { GAUGE } from '../data/balance.js';

// What the save counts over all levels. combo and money keep the best one, the rest add up.
export const COUNTERS = [...DISHES, 'bread', 'pothole', 'trash', 'chili', 'best95', 'combo', 'money', 'cleanRide', 'nobodyLeft', 'cat'];

const counter = id => save => save.counts[id] || 0;
const best = test => save => LEVELS.reduce((n, l) => (test(l) ? Math.max(n, save.stars[l.n - 1] || 0) : n), 0);
const gauge = (save, id) => (save.regulars[id] ? save.regulars[id].top || save.regulars[id].stars : 0);

// pic = the number of the picture, badge_1 to badge_20
const TABLE = [
  ['charcoal', 10, counter('bread')],
  ['moon', 10, counter('pothole')],
  ['raccoon', 15, counter('trash')],
  ['trophy', 3, best(l => l.boss)],
  ['heart', GAUGE.max, save => Math.max(...REGULAR_IDS.map(id => gauge(save, id)))],
  ['flame', 5, counter('combo')],
  ['coins', 1000000, counter('money')],
  ['coffee', 50, counter('caphe')],
  ['cane', 30, counter('nuocmia')],
  ['helmet', 1, counter('cleanRide')],
  ['clock', 10, counter('nobodyLeft')],
  ['star', 50, counter('best95')],
  ['camera', REGULAR_IDS.length, save => REGULAR_IDS.filter(id => gauge(save, id) >= GAUGE.max).length],
  ['cat', 20, counter('cat')],
  ['umbrella', 3, best(l => l.sky === 'rain')],
  ['chili', 20, counter('chili')],
  ['bowl', 100, counter('pho')],
  ['chopsticks', DISHES.length, save => DISHES.filter(d => save.counts[d] > 0).length],
  ['lantern', 5, save => LEVELS.filter(l => l.sky === 'night' && save.stars[l.n - 1] > 0).length],
  ['crown', LEVELS.length, save => save.stars.filter(s => s === 3).length],
];

export const BADGES = TABLE.map(([id, need], i) => ({ id, pic: i + 1, need }));
const NOW = Object.fromEntries(TABLE.map(([id, , now]) => [id, now]));
export const badgeNow = (save, id) => NOW[id](save);
