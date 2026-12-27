// Cô Ba's shop: what can be bought and what it costs. Upgrades, boosters and pretty things.
import { SHOP, BOOST, DECOR, DECOR_FROM } from '../data/balance.js';
import { opensOn } from '../levels/index.js';

// A thing for one dish opens with the level that teaches it.
for (const thing of Object.values(SHOP)) if (thing.with) thing.opensOn = opensOn(thing.with);

export { DECOR };
export const UPGRADES = Object.keys(SHOP);
export const BOOSTERS = ['chili', 'tea', 'cash'];
export const TIERED = ['pot', 'grill', 'banhmi', 'coffee'];      // shown as level 1 to 3
const PRETTY = Object.fromEntries(DECOR.map(d => [d.id, d.price]));

export const isDecor = id => id in PRETTY;
export const levelOf = (save, id) => (isDecor(id) ? (save.decor[id] ? 1 : 0) : save.up[id] || 0);
export const maxLevel = id => (isDecor(id) ? 1 : SHOP[id].price.length);
export const priceOf = (save, id) => (isDecor(id) ? (save.decor[id] ? null : PRETTY[id]) : SHOP[id].price[levelOf(save, id)] ?? null);
export const shopOpensOn = id => (isDecor(id) ? DECOR_FROM : SHOP[id].opensOn);

// 'ok', 'poor', 'full' or 'locked'
export function canBuy(save, id) {
  if (BOOSTERS.includes(id)) {
    if ((save.boost[id] || 0) >= BOOST.max) return 'full';
    return save.money >= BOOST.price ? 'ok' : 'poor';
  }
  if (!SHOP[id] && !isDecor(id)) return 'locked';
  if (priceOf(save, id) === null) return 'full';
  if (save.day < shopOpensOn(id)) return 'locked';
  return save.money >= priceOf(save, id) ? 'ok' : 'poor';
}

export function buy(save, id) {
  if (canBuy(save, id) !== 'ok') return false;
  if (BOOSTERS.includes(id)) {
    save.money -= BOOST.price;
    save.boost[id] = (save.boost[id] || 0) + 1;
  } else {
    save.money -= priceOf(save, id);
    if (isDecor(id)) save.decor[id] = true; else save.up[id] = levelOf(save, id) + 1;
  }
  return true;
}

// The cheapest thing that is open and not yet yours: what you are saving for. null when you own it all.
export function nextWish(save) {
  let best = null;
  for (const id of [...UPGRADES, ...DECOR.map(d => d.id)]) {
    const price = priceOf(save, id);
    if (price === null || save.day < shopOpensOn(id)) continue;
    if (!best || price < best.price) best = { id, price };
  }
  return best;
}
