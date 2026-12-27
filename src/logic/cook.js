// Works out the next right tap. The teaching hand and the test bots both use this.
import { LADLE, HAND, sec } from '../data/balance.js';
import { cookState } from './cooking.js';
import { PLAIN, missing } from './orders.js';

const GREEN = sec(LADLE.to - LADLE.from);      // let go in the middle of a normal green, also when it's wider
const DONE = s => s === 'perfect' || s === 'burning' || s === 'burnt';

// Give every waiting order its own dish, least patient first.
function plan(k, only) {
  const orders = [];
  k.seats.forEach((c, seat) => {
    if (!c || c.state !== 'waiting' || (only && !only(c, seat))) return;
    for (const order of c.orders) if (!order.served) orders.push({ seat, order, left: k.calm ? c.id : c.left, dish: null });
  });
  orders.sort((a, b) => a.left - b.left);
  const used = new Set();
  const all = [...k.tray, ...k.plates, ...k.mats, ...k.bowls, ...k.breads, ...k.phins].filter(Boolean);
  // First clean fits, then dishes with something extra on them.
  for (const allowExtra of [false, true]) {
    for (const o of orders) {
      if (o.dish) continue;
      let best = null, cost = 99;
      for (const d of all) {
        if (used.has(d) || d.kind !== o.order.kind) continue;
        const extra = d.parts.filter(p => !o.order.want.includes(p)).length;
        if (extra && !allowExtra) continue;
        const c = extra * 3 + missing(d, o.order).length;
        if (c < cost) { cost = c; best = d; }
      }
      if (best) { o.dish = best; used.add(best); }
    }
  }
  return orders;
}

const tap = target => ({ type: 'tap', target });

// The next step for one order, or null when it only has to wait.
function stepFor(k, o) {
  const d = o.dish, want = o.order.want;
  if (d) {
    const slot = k.slotOf(d);
    if (d.kind === 'goicuon' && !d.rolled && d.parts.length === PLAIN.goicuon.length) return { type: 'swipe', target: slot };
    if (d.kind === 'caphe' && slot.startsWith('phin')) {
      if (d.drip < 0) return tap(slot);
      return d.drip >= d.dripFull && k.tray.includes(null) ? tap('ice') : null;
    }
    const need = missing(d, o.order).find(p => p !== 'broth' || !k.ladle);
    if (need === 'broth') return { type: 'hold', target: 'pot' };
    if (need) return tap(need);
    if (k.servable(d) && !missing(d, o.order).length) {
      // A plain tap when it finds the right person, else pick it up and hand it over.
      if (k.finished(d) && k.bestSeat(d) === o.seat) return tap(slot);
      return k.selected === slot ? tap('seat' + o.seat) : k.finished(d) ? { type: 'drag', target: slot, to: 'seat' + o.seat } : tap(slot);
    }
  }
  return null;
}

// How many of each slow thing is already on its way.
function starts(k, orders) {
  const need = kind => orders.filter(o => o.order.kind === kind && !o.dish).length;
  const moves = [];
  if (need('banhmi') > 0 && !k.oven) moves.push(tap('oven'));
  if (need('pho') > 0 && !k.basket) moves.push(tap('noodles'));
  const meat = k.corner.grill === 'comtam' ? 'chop' : 'pork';
  if (need(k.corner.grill) > k.grill.filter(Boolean).length && k.grill.includes(null)) moves.push(tap(meat));
  if (need('caphe') > 0 && k.phins.includes(null)) moves.push(tap('milk'));
  if (need('goicuon') > 0 && k.mats.includes(null)) moves.push(tap('paper'));
  if (need('trada') > 0 && k.tray.includes(null)) moves.push(tap('jug'));
  if (need('nuocmia') > 0 && k.tray.includes(null)) moves.push({ type: 'hold', target: 'cane' });
  return moves;
}

// The tray is full and somebody's drink has no place. Which glass has to go? One nobody ordered, else any.
function inTheWay(k, orders) {
  if (k.tray.includes(null)) return -1;
  const blocked = o => (o.dish ? o.dish.kind === 'caphe' && o.dish.drip >= o.dish.dripFull && !o.dish.parts.includes('ice') : o.order.kind === 'trada' || o.order.kind === 'nuocmia');
  return orders.some(blocked) ? Math.max(0, k.tray.findIndex(d => k.bestSeat(d) < 0)) : -1;
}

// Things on the heat that are ready to come off.
function rescue(k, state) {
  if (k.oven && state(cookState(k.oven)) && (k.breads.includes(null) || cookState(k.oven) === 'burnt')) return tap('oven');
  if (k.basket && state(cookState(k.basket)) && k.bowls.includes(null)) return tap('basket');
  for (let i = 0; i < k.grill.length; i++) {
    const g = k.grill[i];
    if (!g || !state(cookState(g.cook))) continue;
    if (g.side === 1 || k.plates.includes(null) || cookState(g.cook) === 'burnt') return tap('grill' + i);
  }
  return null;
}

export function nextMove(k, only = null) {
  if (k.over) return null;
  if (k.ladle) return k.ladle.t >= (k.ladle.from + Math.min(k.ladle.to, k.ladle.from + GREEN)) / 2 ? { type: 'release', target: k.ladle.at } : null;

  const hot = rescue(k, s => s === 'burning' || s === 'burnt');
  if (hot) return hot;

  const orders = plan(k, only);
  let serveMove = null, work = null;
  for (const o of orders) {
    const m = stepFor(k, o);
    if (!m) continue;
    const serving = o.dish && !missing(o.dish, o.order).length && k.servable(o.dish);
    if (serving && !serveMove) serveMove = m;
    else if (!serving && !work) work = m;
  }
  const money = k.seats.findIndex(c => c && c.state === 'money');
  const start = starts(k, orders)[0];
  const ready = rescue(k, DONE), glass = serveMove ? -1 : inTheWay(k, orders);
  const clear = glass < 0 ? null : k.selected === 'tray' + glass ? tap('trash') : tap('tray' + glass);
  return serveMove
    || (money >= 0 && k.queue.length ? tap('seat' + money) : null)
    || ready || clear || start || work
    || (money >= 0 ? tap('seat' + money) : null);
}

// Does the hand help with this dish now? Every new dish gets it. On day 1 it stays all day:
// for the first dishes it leads, after that it waits until you don't know what to do.
export function handHelps(k, learned, kind) {
  if (k.level.n !== 1 || k.endless) return !learned[kind];
  return k.stats.dishes < HAND.dishes || k.time - k.useful >= sec(HAND.idle);
}

// What the hand shows: only the first customer it helps with.
export function handMove(k, learned) {
  let seat = -1;
  k.seats.forEach((c, i) => {
    if (!c || c.state !== 'waiting' || !c.orders.some(o => !o.served && handHelps(k, learned, o.kind))) return;
    if (seat < 0 || c.id < k.seats[seat].id) seat = i;
  });
  if (seat < 0) return null;
  return nextMove(k, (c, i) => i === seat);
}
