// Somebody plays the whole game in order, from a new save. Used by the level tool and by the tests.
import { COOKS } from '../src/data/balance.js';
import { playDay, buyWhatItCan } from '../src/logic/bot.js';
import { playRide } from '../src/logic/driver.js';
import { freshSave, finishDay } from '../src/logic/save.js';

// levels = full levels in order. cook = 'good' or 'slow'. Calls each(level, result, save, bought) after every level.
// stars: 3 = give this many while the goals are not known yet.
export function career(levels, { cook = 'good', seed = 5, buys = true, stars = null, each = () => {} } = {}) {
  const save = freshSave();
  for (const level of levels) {
    const own = { level, upgrades: save.up, decor: save.decor, regulars: save.regulars };
    const r = level.ride ? playRide({ level }, { boosts: cook === 'good' }) : playDay(own, { seed, ...COOKS[cook] });
    const { k, ride, ...result } = r;
    if (stars !== null) result.stars = stars;
    finishDay(save, result);
    const bought = buys ? buyWhatItCan(save) : [];
    each(level, r, save, bought);
  }
  return save;
}
