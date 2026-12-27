// The delivery run as rules. The street is a chain of straight pieces with a turn after each.
// Everything on the road sits in rows, and every row leaves a gap you can fit through.
import { RIDE as R, ENDLESS, PRICE, sec, STEPS_PER_SECOND } from '../data/balance.js';
import { levelAt } from '../levels/index.js';
import { makeRng, between, pick, shuffle } from './rng.js';
import { pay as round, stampOf } from './money.js';
import { rideTip } from './tips.js';

const DT = 1 / STEPS_PER_SECOND;
// Who opens the door. From the Market on, people you know from the stall do too.
const PEOPLE = ['vy', 'man', 'grandma'], MORE_PEOPLE = ['na', 'vy', 'hoa', 'man', 'tu', 'grandma'];
const BOXES = [
  ['pho', 'banhmi', 'caphe'], ['banhmi', 'trada'], ['pho', 'trada'], ['banhmi', 'banhmi', 'caphe'],
  ['buncha', 'trada'], ['goicuon', 'pho'], ['buncha', 'goicuon', 'caphe'],
  ['comtam', 'trada'], ['comtam', 'comtam', 'caphe'], ['comtam', 'nuocmia', 'nuocmia'], ['banhmi', 'goicuon', 'nuocmia'],
];
// The numbers of days 4, 8 and 12. Later rides use those of 12.
const upTo = (table, n) => table[n <= 4 ? 4 : n <= 8 ? 8 : 12];

// Free places in a row for a scooter that is one point wide (their width is in the hit size).
export function gapsOf(row) {
  const blocked = row.things.map(t => [t.x - R.hit, t.x + R.hit]).sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let from = -R.edge;
  for (const [a, b] of blocked) {
    if (a > from) gaps.push([from, Math.min(a, R.edge)]);
    from = Math.max(from, b);
  }
  if (from < R.edge) gaps.push([from, R.edge]);
  return gaps.filter(g => g[1] - g[0] > 0.35);
}

export class Ride {
  // partner: two players. Then the streets come one by one from the partner, who also decides what happens at a stop.
  constructor({ level = null, day = 4, endless = false, seed = null, partner = null, onEvent = null } = {}) {
    this.info = level = level || levelAt(endless ? ENDLESS.ride : day);
    this.day = endless ? 0 : level.n;
    this.endless = endless;
    this.partner = partner;
    this.held = false;                    // you stand at the stall and wait for a box
    this.empty = !!partner;               // nothing on the scooter, nothing gets cold
    this.emit = onEvent || (() => {});
    this.rng = makeRng(seed ?? (endless ? 4242 : level.seed));
    this.doorTip = R.tip[level.place] || R.tip.alley;       // people further out tip more
    this.stopsTotal = endless || partner ? Infinity : level.stops;
    this.level = 0;                       // endless goes up with every delivery
    this.segments = [];
    this.lastLane = 3;
    this.stopsMade = 0;
    if (endless) { this.addPiece(150, false); this.addPiece(230, true); } else if (!partner) this.buildDay();
    this.goals = endless || partner ? [0, 0, 0] : rideMoneyGoals(this);

    this.at = 0;            // which piece of street
    this.d = 0;             // metres into it
    this.x = R.startX;
    this.vx = 0;
    this.v = 0;
    this.steer = 0;
    this.braking = false;
    this.turning = null;
    this.handing = 0;
    this.charge = 1;
    this.boosting = 0;
    this.creeping = false;      // you stopped too early, so it rolls on slowly to the zone
    this.safe = 0;
    this.heat = 100;
    this.time = 0;
    this.travelled = 0;
    this.money = 0;
    this.stats = { stops: 0, crashes: 0, potholes: 0, longWays: 0, dodged: 0, heats: [] };
    this.over = false;
    this.won = false;
    this.ahead = { type: '', dir: 0, far: 0.5 };
  }

  // ---- the street

  buildDay() {
    const plan = { 2: [[170, 0], [170, 0], [250, 1], [180, 0], [170, 1]], 3: [[160, 0], [240, 1], [170, 0], [240, 1], [160, 1]], 4: [[150, 0], [230, 1], [230, 1], [230, 1], [160, 1]] }[this.stopsTotal];
    for (const [len, stop] of plan) this.addPiece(len, !!stop);
    this.segments[this.segments.length - 1].turn = 0;
  }

  addPiece(len, withStop) {
    const n = this.segments.length;
    const seg = {
      len, turn: n % 3 === 1 ? -1 : n % 3 === 2 ? 1 : (this.rng() < 0.5 ? -1 : 1),
      forced: false, rows: [], stop: null, crossings: [], look: Math.floor(this.rng() * 1000),
    };
    if (withStop) {
      const kinds = BOXES.filter(b => b.every(k => this.canCarry(k)));
      seg.stop = { d: Math.min(len - 20, 125 + this.rng() * 15), side: 1, kind: 'door', box: pick(this.rng, kinds), who: !this.endless && this.info.place !== 'alley' ? MORE_PEOPLE[(this.day + this.stopsMade) % 6] : PEOPLE[this.stopsMade % 3], done: false, missed: 0 };
      this.stopsMade++;
    }
    this.fillRows(seg, n === 0 ? 48 : 24, len - 34);
    this.segments.push(seg);
    return seg;
  }

  // Two players: one more street with a door or the stall near the end.
  addStreet(len, stop) {
    const seg = this.addPiece(len, false);
    seg.stop = { d: len - 22, side: 1, done: false, missed: 0, ...stop };
    seg.rows = seg.rows.filter(row => row.d < seg.stop.d - 34 || row.d > seg.stop.d + 24);
    return seg;
  }

  canCarry(kind) {
    return !!this.info.knows[kind];
  }

  rowGap() {
    const e = R.endless;
    return this.endless ? Math.max(e.rowGapLow, e.rowGap - e.rowGapDrop * this.level) : upTo(R.rowGap, this.day);
  }
  crowd() {
    const e = R.endless;
    return this.endless ? Math.min(0.75, e.crowd + e.crowdUp * this.level) : upTo(R.crowd, this.day);
  }

  fillRows(seg, from, to) {
    for (let d = from; d < to; d += this.rowGap() * between(this.rng, 0.9, 1.2)) {
      if (seg.stop && !seg.stop.done && d > seg.stop.d - 34 && d < seg.stop.d + 24) continue;
      seg.rows.push(this.makeRow(d));
    }
    seg.rows.sort((a, b) => a.d - b.d);
  }

  makeRow(d) {
    const rng = this.rng;
    // The gap moves around, never more than two lanes at once, so you can always reach it.
    let lane = this.lastLane + pick(rng, [-2, -1, -1, 0, 1, 1, 2]);
    lane = Math.max(0, Math.min(4, lane));
    this.lastLane = lane;
    const row = { d, gap: lane, done: false, things: [] };
    const others = shuffle(rng, [0, 1, 2, 3, 4].filter(l => l !== lane));
    let dog = false;
    for (const l of others) {
      if (Math.abs(l - lane) === 1 && rng() < 0.35) continue;
      if (row.things.length && rng() > this.crowd()) continue;
      const away = Math.sign(l - lane);
      const x = R.lanes[l] + away * 0.12;
      if (row.things.some(t => Math.abs(t.x - x) < 1.1)) continue;
      const r = rng();
      let type;
      if (!dog && r < 0.12) { type = 'dog'; dog = true; }
      else if (r < 0.34) type = 'pothole';
      else if (r < 0.52) type = 'cone';
      else if (l < 2) type = rng() < 0.55 ? 'scooter_red' : 'scooter_white';
      else type = 'driver_back';
      row.things.push({ type, x, dir: away || 1, hit: false, look: rng() });
    }
    return row;
  }

  // The street gets this much longer from here on. New rows fill the extra part.
  stretch(seg, from) {
    for (const row of seg.rows) if (row.d > from) row.d += R.longWay;
    seg.len += R.longWay;
    this.stats.longWays++;
    const fill = { stop: seg.stop, rows: [] };
    this.fillRows(fill, from + 26, from + R.longWay - 8);
    seg.rows.push(...fill.rows);
    seg.rows.sort((a, b) => a.d - b.d);
  }

  get seg() { return this.segments[this.at]; }

  // ---- hands

  boost() {
    if (this.over || this.charge < 1 || this.handing) return false;
    this.charge = 0;
    this.creeping = false;
    this.boosting = sec(R.boostTime);
    this.emit({ type: 'boost' });
    return true;
  }

  // ---- time

  step() {
    if (this.over) return;
    this.time++;
    if (this.held) { this.v = 0; return; }
    const e = R.endless, cruise = R.cruise + (this.endless ? e.cruiseUp * this.level : 0);
    if (!this.empty) this.heat -= (R.coolPerSecond + (this.endless ? e.coolUp * this.level : 0)) * DT;
    if (this.safe > 0) this.safe--;
    if (this.boosting > 0) this.boosting--;
    else if (this.charge < 1) this.charge = Math.min(1, this.charge + DT / R.boostRecharge);
    if (this.heat <= 0) { this.heat = 0; if (!this.partner) return this.finish(false); }

    if (this.handing > 0) {
      this.v = 0;
      if (--this.handing === 0 && this.stats.stops >= this.stopsTotal) this.finish(true);
      return;
    }

    let target = this.boosting > 0 ? cruise + (R.boostSpeed - R.cruise) : cruise;
    if (this.turning) target = Math.min(target, R.turnSpeed);
    if (this.creeping) target = Math.min(target, R.creepSpeed);
    if (this.braking) target = 0;
    const rate = (target < this.v ? R.brake : R.accel) * DT;
    this.v = Math.abs(target - this.v) <= rate ? target : this.v + Math.sign(target - this.v) * rate;
    const move = this.v * DT;
    this.travelled += move;

    if (this.turning) return this.stepTurn(move);

    const wantX = this.steer * R.steerSpeed * Math.min(1, this.v / 5);
    const dv = R.steerAccel * DT;
    this.vx = Math.abs(wantX - this.vx) <= dv ? wantX : this.vx + Math.sign(wantX - this.vx) * dv;
    this.x += this.vx * DT;
    if (Math.abs(this.x) > R.edge) { this.x = Math.sign(this.x) * R.edge; this.vx = 0; }

    const before = this.d;
    this.d += move;
    this.checkRows(before);
    this.checkStop();
    this.checkTurn();
  }

  checkRows(before) {
    const rows = this.seg.rows;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row.done || row.d > this.d) continue;
      row.done = true;
      if (row.d < before - 1) continue;
      let clean = true;
      for (const t of row.things) {
        if (Math.abs(t.x - this.x) >= R.hit || this.safe > 0) continue;
        clean = false;
        t.hit = true;
        this.bump(t);
      }
      if (clean) { this.stats.dodged++; this.emit({ type: 'dodge', row }); }
    }
  }

  bump(t) {
    const soft = t.type === 'pothole';
    if (!this.empty) this.heat = Math.max(0, this.heat - (soft ? R.potholeHeat : R.crashHeat));
    this.v *= soft ? R.potholeSpeed : R.crashSpeed;
    this.boosting = 0;
    this.safe = sec(R.safeAfterHit);
    this.stats[soft ? 'potholes' : 'crashes']++;
    this.emit({ type: soft ? 'pothole' : 'crash', what: t.type, x: t.x });
  }

  checkStop() {
    const s = this.seg.stop;
    if (!s || s.done) return;
    const off = this.d - s.d;
    if (this.v < 0.3 && off <= -R.stopBefore && off > -R.creepFrom) this.creeping = true;
    if (off > -R.stopBefore && off < R.stopAfter && this.v <= R.stopSpeed) {
      s.done = true;
      this.creeping = false;
      if (this.partner) { this.v = 0; this.vx = 0; return this.partner.arrived(s); }
      const warm = Math.max(0, this.heat) / 100;
      const pay = round(s.box.reduce((n, k) => n + PRICE[k], 0) + this.doorTip * warm);
      this.money += pay;
      this.stats.stops++;
      this.stats.heats.push(this.heat);
      this.handing = sec(R.handOver);
      this.v = 0; this.vx = 0;
      if (this.endless) {
        this.level++;
        this.heat = Math.min(100, this.heat + R.endless.refill);
      }
      const score = Math.round(warm * 100);
      this.emit({ type: 'delivered', stop: s, pay, heat: warm * 100, score, stamp: stampOf(score) });
    } else if (off >= R.stopAfter) {
      s.missed++;
      this.creeping = false;
      const from = this.d;
      s.d += R.longWay;
      this.stretch(this.seg, from);
      this.emit({ type: 'longWay', why: 'stop' });
    }
  }

  checkTurn() {
    const seg = this.seg;
    if (!seg.turn || this.d < seg.len - R.turnRadius) return;
    const right = seg.forced || this.x * seg.turn >= R.turnSide;
    if (right) {
      if (this.endless && this.at >= this.segments.length - 2) this.addPiece(190 + this.rng() * 50, this.segments.length % 2 === 1);
      this.turning = { dir: seg.turn, u: 0, fromX: this.x };
      this.emit({ type: 'turn', dir: seg.turn });
    } else {
      seg.crossings.push(seg.len);
      seg.forced = true;
      const corner = seg.len;
      this.stretch(seg, corner + 1);
      this.emit({ type: 'longWay', why: 'turn' });
    }
  }

  stepTurn(move) {
    const t = this.turning;
    t.u += move / (R.turnRadius * Math.PI / 2);
    if (t.u < 1) { this.x = t.fromX + (R.startX - t.fromX) * t.u; return; }
    this.turning = null;
    this.at++;
    this.d = R.turnRadius;
    this.x = R.startX;
    this.vx = 0;
  }

  // What comes next: a turn, a stop, and how far.
  next() {
    const seg = this.seg, s = seg.stop, n = this.ahead;       // one object, filled in again every time
    if (this.turning) { n.type = 'turn'; n.dir = this.turning.dir; n.far = 0; }
    else if (s && !s.done) { n.type = 'stop'; n.dir = 0; n.far = Math.max(0, s.d - this.d); }
    else { n.type = 'turn'; n.dir = seg.turn; n.far = Math.max(0, seg.len - R.turnRadius - this.d); }
    return n;
  }

  // Is it time to brake? From here a stop lands inside the zone, whether you react at once or a second later.
  brakeNow() {
    const s = this.seg.stop;
    if (!s || s.done || this.turning) return false;
    const left = s.d - this.d;
    if (this.creeping) return left <= R.stopBefore;
    const end = left - (this.v * this.v) / (2 * R.brake);      // where you would stand still, seen from the pin
    return end <= R.stopBefore - (this.braking ? 0 : 0.2);
  }

  // The stop you are riding to, even when it is on a later street.
  goal() {
    for (let i = this.at; i < this.segments.length; i++) {
      const s = this.segments[i].stop;
      if (s && !s.done) return s;
    }
    return null;
  }

  finish(won) {
    if (this.heat < 0) this.heat = 0;
    this.over = true;
    this.won = won;
    this.emit({ type: 'over', won });
  }

  // Goals passed so far. A ride where the food got cold has none.
  get stars() {
    if (this.endless || (this.over && !this.won)) return 0;
    let n = 0;
    while (n < 3 && this.money >= this.goals[n]) n++;
    return n;
  }

  result() {
    const { heats, ...s } = this.stats, stars = this.won ? this.stars : 0;
    const r = {
      n: this.day, day: this.day, ride: true, endless: this.endless, cosy: false, daily: false, duo: false, won: this.won,
      money: this.money, goals: this.goals, stars, more: null,
      ...s, heats, heat: Math.max(0, this.heat), seconds: Math.round(this.time / 60),
      score: heats.length ? Math.round(heats.reduce((a, h) => a + h, 0) / heats.length) : 0,
      regulars: [], counts: { pothole: s.potholes },
    };
    r.tip = this.endless || stars >= 3 ? null : rideTip(r);
    return r;
  }
}

// Goals in đồng: the price of every box, plus this share of the tips. 5, 55 and 76% heat on average.
export function rideMoneyGoals(ride) {
  let food = 0, stops = 0;
  for (const s of ride.segments) if (s.stop) { stops++; for (const k of s.stop.box) food += PRICE[k]; }
  return R.stars.map(share => round(food + ride.doorTip * stops * share));
}
