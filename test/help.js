// Small helpers shared by the rule tests.
import { Kitchen } from '../src/logic/kitchen.js';
import { sec } from '../src/data/balance.js';
import { PLACES, levelAt } from '../src/levels/index.js';
import { PLAIN } from '../src/logic/orders.js';

export const order = (kind, want) => ({ kind, want: want || (kind === 'banhmi' ? ['dochua', 'pate', 'mayo'] : PLAIN[kind].slice()), note: null });
export const guest = (who, orders, at = 0) => ({ who, orders, at: sec(at) });
export const regular = (id, orders, at = 0, boss = false) => ({ who: id, reg: id, boss, orders, at: sec(at) });

// The first 45 levels by the number they were made with, 15 per place. Somebody can add a level to any place: the
// later ones move up, and this still finds them. at(16) = the number of the first Market level now, the(16) = the level.
export const at = n => PLACES[Math.floor((n - 1) / 15)].from + ((n - 1) % 15);
export const the = n => levelAt(at(n));
export const MADE = Array.from({ length: 45 }, (_, i) => i + 1);
export const FIRST_PLACE = PLACES[0].to;

// A kitchen with your own customers. Level 13 has the six old dishes and all four seats, 24 has cơm tấm and nước mía.
// purse = money already made here, to see what a mistake costs.
export function kitchen(list, { day = 13, purse = 0, ...options } = {}) {
  const events = [];
  const k = new Kitchen({ level: the(day), ...options, list, onEvent: e => events.push(e) });
  k.money = purse;
  k.log = events;
  k.wait = seconds => { for (let i = 0; i < sec(seconds); i++) k.step(); return k; };
  k.last = type => events.filter(e => e.type === type).pop();
  k.all = type => events.filter(e => e.type === type);
  k.wait(0.05);
  return k;
}

// Hold the pot (or the cane press) for this long.
export function ladle(k, seconds, what = 'pot') { k.press(what); k.wait(seconds); k.release(); }

export const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
export const total = list => list.reduce((a, b) => a + b, 0);
