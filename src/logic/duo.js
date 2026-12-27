// Two players: one packs boxes in the kitchen, one takes them to the doors. One pot of money, one goal.
// The kitchen and the ride are the same rules as always. This only carries the boxes from one to the other.
import { DUO as D, RIDE, PRICE, FILLINGS, sec } from '../data/balance.js';
import { DUO } from '../levels/index.js';
import { DRINKS, fill } from '../levels/build.js';
import { Kitchen } from './kitchen.js';
import { Ride } from './ride.js';
import { Bot } from './bot.js';
import { drive } from './driver.js';
import { PLAIN } from './orders.js';
import { pay, dishPay, dishScore, stampOf } from './money.js';
import { kitchenTip } from './tips.js';
import { makeRng, between, pickWeighted, shuffle } from './rng.js';

const PEOPLE = ['vy', 'man', 'grandma', 'na', 'hoa', 'tu'];

// What goes in the boxes: 3 or 4 dishes each, at most two drinks and at most two of the same.
function makeBoxes(info, rng) {
  const list = [];
  for (let b = 0; b < info.boxes; b++) {
    const size = D.dishes[b % 2], kinds = [];
    while (kinds.length < size) {
      const kind = pickWeighted(rng, info.menu);
      if (kinds.filter(k => k === kind).length >= 2) continue;
      if (DRINKS.includes(kind) && (!kinds.length || kinds.filter(k => DRINKS.includes(k)).length >= 2)) continue;
      kinds.push(kind);
    }
    list.push({ who: 'box', at: sec(0.4), orders: kinds.map(kind => ({ kind, note: null, want: kind === 'banhmi' ? ['dochua', ...shuffle(rng, FILLINGS.filter(f => f !== 'dochua')).slice(0, 2 + Math.floor(rng() * 2))] : PLAIN[kind].slice() })) });
  }
  return list;
}

export class Duo {
  constructor({ n = 1, upgrades = {}, decor = {}, seed = null, onCook = null, onRide = null, onEvent = null } = {}) {
    const info = DUO[n - 1], rng = makeRng(seed ?? 1000 + n * 17);
    this.n = n;
    this.info = info;
    this.rng = rng;
    this.emit = onEvent || (() => {});
    const knows = Object.fromEntries([...Object.keys(info.menu), 'banhmi', 'pho'].map(k => [k, true]));
    this.level = {
      ...fill({ n: 0, title: info.title, menu: info.menu, guests: info.boxes, pace: 'normal', sky: info.sky, waves: [{ n: info.boxes, gap: 1 }] }, { place: info.place, i: 0, known: 1, knows }),
      seats: D.boxes, close: Infinity, goals: info.goals,
    };
    this.k = new Kitchen({ level: this.level, upgrades, decor, regulars: {}, boxes: true, list: makeBoxes(info, rng), onEvent: e => { if (onCook) onCook(e); this.cooked(e); } });
    this.r = new Ride({ level: { ...this.level, n: info.road, ride: true, stops: info.boxes }, seed: Math.floor(rng() * 1e6), partner: this, onEvent: onRide });

    this.packed = [];            // at the stall, ready to go
    this.load = [];              // on the scooter
    this.loading = 0;
    this.waiting = false;
    this.waited = 0;             // the longest wait at the stall, in steps
    this.waitNow = 0;
    this.time = 0;
    this.closeAt = sec(D.close);
    this.over = false;
    this.goals = info.goals;
    this.stars = 0;
    this.earned = 0;
    this.stats = { boxes: 0, dishes: 0, score: 0, best95: 0, late: 0, toppings: 0, heats: [] };
    this.toStall(D.start);
  }

  // Food thrown away comes out of the same pot. Never under 0, never under a goal you passed.
  get money() { return Math.max(this.stars ? this.goals[this.stars - 1] : 0, this.earned - this.k.spent); }

  street(stop, len = between(this.rng, ...D.street)) { this.r.addStreet(len, stop); }
  toStall(len) { this.street({ kind: 'stall', who: null, box: [] }, len); }

  step() {
    if (this.over) return;
    this.time++;
    this.k.step();
    this.r.step();
    if (this.loading > 0) { if (--this.loading === 0) this.pickUp(); }
    else if (this.waiting) {
      this.waited = Math.max(this.waited, ++this.waitNow);
      if (this.packed.length) this.startLoading();
    }
    const allOut = this.stats.boxes === this.info.boxes && !this.r.handing;
    if (allOut || this.time >= this.closeAt) this.finish();
  }

  finish() {
    this.over = true;
    this.k.over = true;
    this.r.over = true;
    this.r.won = this.stars > 0;
    this.emit({ type: 'over', won: this.stars > 0 });
  }

  // ---- the cook

  cooked(e) {
    if (e.type !== 'served' || !e.done) return;
    const c = this.k.seats[e.seat];
    this.packed.push({ id: c.id, seat: e.seat, who: PEOPLE[(c.id - 1 + this.n) % PEOPLE.length], dishes: c.orders });
    this.emit({ type: 'packed', id: c.id, seat: e.seat });
  }

  // ---- the rider. The ride calls this at every stop.

  arrived(stop) {
    if (stop.kind === 'door') return this.handOver(stop);
    this.r.held = true;
    this.waitNow = 0;
    if (this.packed.length) this.startLoading();
    else { this.waiting = true; this.emit({ type: 'waiting', on: true }); }
  }

  startLoading() {
    if (this.waiting) { this.waiting = false; this.emit({ type: 'waiting', on: false }); }
    this.loading = sec(D.loading);
  }

  // Takes everything that is packed by now, one street per box, then back to the stall.
  pickUp() {
    this.load = this.packed.slice();
    this.packed.length = 0;
    for (const box of this.load) {
      this.k.seats[box.seat] = null;
      this.street({ kind: 'door', who: box.who, id: box.id, box: box.dishes.map(o => o.kind) });
    }
    this.k.version++;            // the cook has free boxes again
    this.r.heat = 100;
    this.r.empty = false;
    this.r.held = false;
    if (this.stats.boxes + this.load.length < this.info.boxes) this.toStall();
    else this.r.segments[this.r.segments.length - 1].turn = 0;
    this.emit({ type: 'picked', ids: this.load.map(b => b.id) });
  }

  handOver(stop) {
    const at = this.load.findIndex(b => b.id === stop.id), box = this.load[at], heat = this.r.heat, { stats } = this;
    this.load.splice(at, 1);
    // The cook's part of the score is in the box, the rider's part is the heat.
    let price = 0, bonus = 0, sum = 0;
    for (const o of box.dishes) {
      o.score = dishScore(o.want.length, o.bad, o.late, heat / 100);
      if (o.score >= 95) stats.best95++;
      if (o.bad) stats.toppings++;
      if (o.late) stats.late++;
      price += PRICE[o.kind]; bonus += o.bonus; sum += o.score;
    }
    const score = Math.round(sum / box.dishes.length), tip = dishPay(D.tip, score), money = price + tip + bonus;
    stats.boxes++; stats.dishes += box.dishes.length; stats.score += sum; stats.heats.push(heat);
    this.r.stats.stops++;
    this.r.handing = sec(RIDE.handOver);
    if (!this.load.length) this.r.empty = true;
    this.earned += money;
    const e = { id: box.id, who: box.who, score, stamp: stampOf(score), money, base: price, tip, bonus, heat };
    this.r.emit({ type: 'delivered', stop, pay: money, heat, score, stamp: e.stamp });
    this.emit({ type: 'handed', ...e });
    while (this.stars < 3 && this.money >= this.goals[this.stars]) {
      this.stars++;
      this.emit({ type: 'goal', star: this.stars, money: this.money });
    }
  }

  // ---- the end

  result() {
    const { stats, info } = this, s = this.k.stats, c = this.k.counts, rode = this.r.stats, mean = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
    const r = {
      n: this.n, day: this.n, ride: false, endless: false, cosy: false, daily: false, duo: true, won: this.stars > 0,
      money: this.money, wallet: pay(this.money * D.wallet), goals: this.goals, stars: this.stars, score: stats.dishes ? Math.round(stats.score / stats.dishes) : 0, more: null,
      guests: info.boxes, customers: stats.boxes, boxes: stats.boxes, walkouts: 0, ordered: s.ordered, dishes: stats.dishes,
      perfect: s.perfect, wrong: s.wrong, trashed: s.trashed, late: stats.late, toppings: stats.toppings, bestCombo: s.bestCombo,
      crashes: rode.crashes, potholes: rode.potholes, longWays: rode.longWays, heat: mean(stats.heats), waited: this.waited / 60, seconds: Math.round(this.time / 60),
      regulars: [], counts: { ...c, best95: stats.best95, pothole: rode.potholes },
    };
    r.tip = this.stars >= 3 ? null : rode.crashes + rode.potholes >= 4 ? 'tip.bumps' : rode.longWays ? 'tip.longWay' : kitchenTip(r);
    return r;
  }
}

// Two bots play a whole round. cook and rider: options for each, or null for somebody who does nothing.
export function playDuo(options, { cook = {}, rider = {} } = {}) {
  const log = [], d = new Duo({ ...options, onEvent: e => { log.push(e); if (options.onEvent) options.onEvent(e); } });
  const bot = cook && new Bot(d.k, cook);
  while (!d.over) {
    if (bot) bot.step();
    if (rider) drive(d.r, rider);
    d.step();
  }
  return { ...d.result(), d, log, busy: bot ? bot.busy / d.time : 0 };
}
