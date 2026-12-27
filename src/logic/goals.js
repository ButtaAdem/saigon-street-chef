// Goals for a level that isn't in src/levels/goals.js: the daily special. The bots play it once, right when it opens.
import { DAILY, COOKS } from '../data/balance.js';
import { playDay } from './bot.js';
import { goalsFrom, firstShare, cosyGoals } from './money.js';
import { rideMoneyGoals, Ride } from './ride.js';

export { goalsFrom, firstShare, cosyGoals };

// save = your save, so your own pots and pans count.
export function goalsFor(level, save) {
  if (level.ride) return rideMoneyGoals(new Ride({ level }));
  const own = { level, upgrades: save.up, decor: save.decor, regulars: save.regulars };
  const good = playDay(own, COOKS.good).money;
  let slow = Infinity;
  for (let seed = 1; seed <= DAILY.slowTries; seed++) slow = Math.min(slow, playDay(own, { ...COOKS.slow, seed }).money);
  return goalsFrom(good, slow, level.known, slow * DAILY.relaxed[level.pace]);
}
