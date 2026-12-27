// Cooks that play through the same taps as a person. Used by the tests and to set the pace.
import { sec } from '../data/balance.js';
import { Kitchen } from './kitchen.js';
import { nextMove, handMove } from './cook.js';
import { buy, levelOf, maxLevel, shopOpensOn } from './shop.js';
import { makeRng, pick } from './rng.js';

const SPOTS = ['pate', 'mayo', 'chalua', 'cucumber', 'cilantro', 'oven', 'noodles', 'beef', 'herbs', 'pork', 'bun', 'shrimp', 'paper', 'jug', 'milk', 'ice', 'chop', 'rice', 'egg', 'cane'];

export class Bot {
  constructor(kitchen, { tap = 0.45, wrongEvery = 0, seed = 5, handOnly = null } = {}) {
    Object.assign(this, { k: kitchen, tapSteps: sec(tap), wrongEvery, handOnly });
    this.rng = makeRng(seed);
    this.hands = 0;
    this.taps = 0;
    this.busy = 0;
    this.dull = 0;
    this.longestDull = 0;
  }

  // Call once per rule step, before kitchen.step().
  step() {
    const k = this.k;
    // Nothing changed since it last found nothing to do? Then there still is nothing to do.
    const same = this.idleAt === k.version && !k.ladle && !this.handOnly;
    const move = this.hands > 0 || same ? null : this.handOnly ? handMove(k, this.handOnly) : nextMove(k);
    if (this.hands === 0 && !move) this.idleAt = k.version;
    if (this.hands > 0) this.hands--;
    if (move) {
      this.act(move);
      this.hands = move.type === 'release' ? 0 : this.tapSteps;
    }
    if (move || this.hands > 0 || k.ladle) { this.busy++; this.dull = 0; }
    else { this.dull++; this.longestDull = Math.max(this.longestDull, this.dull); }
    if (k.ladle && this.hands === 0 && !move) this.hands = 0;
  }

  act(m) {
    const k = this.k;
    this.taps++;
    if (this.wrongEvery && this.taps % this.wrongEvery === 0 && m.type !== 'release') {
      return k.tap(pick(this.rng, SPOTS.filter(s => k.targetOpen(s))));
    }
    if (m.type === 'hold') return k.press(m.target);
    if (m.type === 'release') return k.release();
    if (m.type === 'swipe') return k.swipe(m.target);
    if (m.type === 'drag') return k.drop(m.target, m.to);
    return k.tap(m.target);
  }
}

// Play one day to the end. The number is a safety stop, no day gets near it.
export function playDay(options, botOptions) {
  const k = new Kitchen(options);
  const bot = botOptions ? new Bot(k, botOptions) : null;
  while (!k.over && k.time < sec(600)) {
    if (bot) bot.step();
    k.step();
  }
  const total = k.time;
  return { ...k.result(), k, busy: bot ? bot.busy / total : 0, longestDull: bot ? bot.longestDull / 60 : total / 60, taps: bot ? bot.taps : 0 };
}

// What the good cook buys, in this order. It waits for the next thing on the list, like somebody who is saving up.
export const WISH = ['banhmi', 'pot', 'coffee', 'fire', 'grill', 'fan', 'dochua', 'cloth', 'banhmi', 'fire', 'trada', 'pot', 'wood', 'coffee', 'grill', 'plants',
  'rice', 'fire', 'board', 'cane', 'bulbs', 'fire', 'lanterns', 'bamboo', 'fire', 'neon'];

export function buyWhatItCan(save) {
  const bought = [], seen = {};
  for (const id of WISH) {
    const step = (seen[id] = (seen[id] || 0) + 1);
    if (levelOf(save, id) >= step || save.day < shopOpensOn(id)) continue;
    if (!buy(save, id)) break;
    bought.push(id + (maxLevel(id) > 1 ? step : ''));
  }
  return bought;
}
