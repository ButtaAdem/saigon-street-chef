// What people order, and how well a dish fits an order.
import { FILLINGS, CUSTOM, CUSTOMERS, ENDLESS, NO_TWINS, sec } from '../data/balance.js';
import { DRINKS, isDish, weightsOf, favOf } from '../levels/build.js';
import { makeRng, between, pick, pickWeighted, shuffle } from './rng.js';

export const PLAIN = {
  pho: ['beef', 'herbs', 'broth'],
  buncha: ['bun', 'herbs'],
  goicuon: ['bun', 'cilantro', 'shrimp'],
  comtam: ['rice', 'egg', 'dochua'],
  caphe: ['ice'],
  trada: [],
  nuocmia: [],
};
// Special wishes from level 10 on. A dish that isn't here has none.
export const NOTES = { banhmi: ['chili'], pho: ['chili', 'lime', 'noherbs'], buncha: ['chili', 'lime', 'noherbs'], comtam: ['chili'] };

function makeOrder(rng, kind, level, always = false) {
  let want, note = null;
  if (kind === 'banhmi') {
    const count = 3 + Math.floor(rng() * (level.known === 1 ? 2 : 4));
    const rest = shuffle(rng, FILLINGS.filter(f => f !== 'dochua')).slice(0, count - 1);
    want = shuffle(rng, ['dochua', ...rest]);
  } else {
    want = PLAIN[kind].slice();
  }
  if (level.custom && NOTES[kind] && (rng() < CUSTOM.chance || always)) {
    note = pick(rng, NOTES[kind]);
    if (note === 'noherbs') want = want.filter(p => p !== 'herbs');
    else want.push(note);
  }
  return { kind, want, note };
}

// Who can walk in on this level, and how often.
const peopleOf = level => (level.families
  ? { student: 1, office: 2, driver: 1, tourist: 2, mom: 4 }
  : { student: 3, office: 3, driver: 3, tourist: 2, ...(level.known >= 5 ? { mom: 2 } : {}) });

// How many looks back nobody may repeat. With few different people it's one less than there are.
const lookBack = level => Math.min(NO_TWINS, Object.keys(peopleOf(level)).length - 1);

// The first guest who looks like somebody just before, or -1. Regulars don't count, there's only one of each.
export function twinIn(level, list) {
  const seen = [], back = lookBack(level);
  for (let i = 0; i < list.length; i++) {
    if (list[i].reg) continue;
    if (seen.slice(-back).includes(list[i].who)) return i;
    seen.push(list[i].who);
  }
  return -1;
}

// last = the guest before, for the dish. looks = who walked in so far, for the face.
function makeCustomer(rng, level, last, looks, index) {
  const people = peopleOf(level);
  for (const who of looks.slice(-lookBack(level))) delete people[who];
  let who = pickWeighted(rng, people);
  const menu = weightsOf(level);
  // Never the same dish twice in a row when there is a choice.
  const dishes = { ...menu };
  const mains = Object.keys(dishes).filter(k => !DRINKS.includes(k));
  if (last && mains.length > 1 && dishes[last.orders[0].kind]) delete dishes[last.orders[0].kind];
  // The new dish of the level comes first, alone.
  const fresh = index === 0 && isDish(level.teaches) ? level.teaches : null;
  if (fresh && CUSTOMERS[who].dishes === 2) who = 'student';          // mom always buys two
  const kind = fresh || pickWeighted(rng, dishes);          // and plain, so you learn it without chili
  const orders = [makeOrder(rng, kind, fresh ? { ...level, custom: false } : level)];
  const two = CUSTOMERS[who].dishes === 2 || rng() < level.two;
  if (two && !fresh) {
    const side = {};
    for (const k in menu) if (k !== kind && (DRINKS.includes(k) || CUSTOMERS[who].dishes === 2)) side[k] = DRINKS.includes(k) ? 2 : 1;
    const second = Object.keys(side).length ? pickWeighted(rng, side) : null;
    if (second) orders.push(makeOrder(rng, second, level));
    else if (CUSTOMERS[who].dishes === 2) orders.push(makeOrder(rng, kind, level));
  }
  return { who, reg: null, orders };
}

// What a regular takes: the favourite when it's there. Bé Na always buys two drinks, see her story.
function regularOrders(rng, { id, boss }, level) {
  const fav = favOf(id, level.menu);
  if (boss) return [makeOrder(rng, fav || pickWeighted(rng, level.menu), level, true)];
  if (id === 'na' && fav) return [makeOrder(rng, fav, level), makeOrder(rng, fav, level)];
  const mains = {}, menu = weightsOf(level);
  for (const k in menu) if (!DRINKS.includes(k)) mains[k] = menu[k];
  const first = fav || pickWeighted(rng, mains);
  const orders = [makeOrder(rng, first, level)];
  const side = Object.keys(menu).filter(k => k !== first && DRINKS.includes(k));
  if (side.length && !DRINKS.includes(first) && rng() < level.two) orders.push(makeOrder(rng, pick(rng, side), level));
  return orders;
}

// The fixed list for one kitchen level: who comes, when, and what they want.
export function makeGuests(level) {
  const rng = makeRng(level.seed);
  const list = [], looks = [];
  let at = 0.4, last = null;
  for (const wave of level.waves) {
    for (let i = 0; i < wave.n; i++) {
      // Regulars come in between, with luck of their own.
      const r = level.guestsNamed.find(x => x.at === list.length);
      const c = r ? { who: r.id, reg: r.id, boss: !!r.boss, orders: regularOrders(makeRng(level.seed * 31 + r.at), r, level) } : makeCustomer(rng, level, last, looks, list.length);
      if (!r) looks.push(c.who);
      list.push({ ...c, at: sec(at) });
      at += wave.gap * between(rng, 0.85, 1.15);
      last = c;
    }
  }
  return list;
}

// Endless: the next customer, a little sooner every time. looks = who walked in before, the newest last.
export function endlessCustomer(rng, level, index, last, looks) {
  const c = makeCustomer(rng, { ...level, two: ENDLESS.two }, last, looks, 1);
  const gap = Math.max(ENDLESS.lastGap, ENDLESS.firstGap * ENDLESS.gapDrop ** index);
  const patience = Math.max(ENDLESS.patienceLow, ENDLESS.patienceDrop ** index);
  return { ...c, gap: sec(gap * between(rng, 0.85, 1.15)), patience };
}

export function missing(dish, order) {
  return order.want.filter(p => !dish.parts.includes(p));
}

export function badToppings(dish, order) {
  let bad = 0;
  for (const p of order.want) if (!dish.parts.includes(p)) bad++;
  for (const p of dish.parts) if (!order.want.includes(p)) bad++;
  return bad;
}
