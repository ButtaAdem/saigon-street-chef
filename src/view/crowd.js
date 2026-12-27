// Everybody on the sidewalk: how they come, wait for a table, hop on the stool, get up and go.
// The rules only say who sits where and when. This file makes the way there look good, and never makes anyone wait for it.
import { W } from './stage.js';
import { sprite, has, piece } from './sprites.js';
import { ease, clamp, mix } from './draw.js';
import { canWalk, drawStanding, gait, resetGait, nameOf, paceOf, strideOf, thick, walkPicture } from './people.js';
import { STOOL, KID_STOOL } from '../data/layout.js';

export const LANE = { in: 397, out: 387, back: 381, curb: 374, floor: 427 };
const MANY = 14, MOST = 10;
// Everyone in a line behind the tables is a bit further away than the ones who sit.
export const sizeAt = y => 0.9 + (y - LANE.in) * 0.0033;
const SIDE = [-62, -62, -64, 66];                // where you stand next to each stool, just before you hop on
const spotOf = seat => STOOL[seat] + SIDE[seat];
const ORDER = [0, 1, 2, 3], FAMILY = [0, 1, 3, 2];
const HOP = 0.3;
// Units a second. Somebody who is late runs, but like a person: about two and a half times a walk. Whose food is on the table already runs faster.
const RUN = 340, RUSH = 460, KID_RUN = 430, RIDE = 640, STEP_OFF = 46;

// How everybody is on their feet. speed = times their natural pace, bounce = extra units up on every step.
const WAY = {
  student: { speed: 1.5, bounce: 6, idle: 'bounce' }, office: { speed: 1.75, idle: 'watch' }, driver: { speed: 1.5, idle: 'look' },
  tourist: { speed: 1.3, idle: 'photo' }, mom: { speed: 1.4, idle: 'look' }, kid: { speed: 1.4, bounce: 3, idle: 'bounce' }, auntie_c: { speed: 1.4, idle: 'look' },
  na: { speed: 1.4, bounce: 3, idle: 'bounce' }, tuan: { speed: 1.5, idle: 'look' }, hoa: { speed: 1.7, idle: 'look' }, minh: { speed: 1.7, idle: 'watch' }, ben: { speed: 1.35, idle: 'photo' }, tu: { speed: 1.35, idle: 'look' },
};
const PLAIN = { speed: 1.4, bounce: 0, idle: 'look' };
export const RIDERS = { driver: ['ride_driver', 'bike_green'], tuan: ['ride_tuan', 'bike_blue'] };
export const onWheels = who => { const r = RIDERS[who]; return !!r && has(r[0]) && has(r[1]); };

export class Crowd {
  constructor(view) {
    this.view = view; this.k = view.k; this.now = 0;
    this.people = Array.from({ length: MANY }, () => ({
      on: false, id: 0, who: '', reg: null, mode: '', x: 0.5, y: 0.5, k: 0.5, dir: 1, face: 0.5, v: 0.5, way: 0.5, t: 0.5, seat: -1, at: 0, side: -1, score: 100,
      bag: false, mood: 'happy', x0: 0.5, y0: 0.5, k0: 0.5, tx: 0.5, step: 0, alpha: 0.5, kid: null, lead: null, wheels: false, photo: 0.5, seed: 0.5, wait: 0.5, hat: null, angry: false, due: false, long: false,
    }));
    this.sat = [-9, -9, -9, -9];                 // when each seat was landed on
    this.busy = [null, null, null, null];        // who is hopping onto each stool right now
    this.kidBusy = [null, null, null, null];
    this.bikes = [null, null, null, null];       // a scooter parked for each seat
    this.guessAt = 0;
    this.count = 0; this.hurry = null;
    this.stats = { most: 0 };
  }

  // ---- who
  free() {
    for (let i = 0; i < MANY; i++) if (!this.people[i].on) return this.people[i];
    // Full: the one who has been leaving the longest goes
    let old = null;
    for (const p of this.people) if ((p.mode === 'out' || p.mode === 'stomp' || p.mode === 'ride') && (!old || p.t > old.t)) old = p;
    return old || this.people[0];
  }
  find(id) { for (let i = 0; i < MANY; i++) { const p = this.people[i]; if (p.on && p.id === id && p.who !== 'kid') return p; } return null; }
  make(id, who, reg) {
    const p = this.free();
    p.on = true; p.id = id; p.who = who; p.reg = reg || null; p.mode = 'in'; p.v = 0; p.way = (id * 37) % 100; p.t = 0; p.seat = -1; p.score = 100; p.bag = false; p.mood = 'happy';
    p.alpha = 1; p.kid = null; p.lead = null; p.wheels = onWheels(who); p.photo = -9; p.angry = false; p.seed = (id * 0.618) % 1; p.wait = 0; p.step = 0; p.due = p.long = false; p.y = LANE.in; p.hat = this.view.hatFor ? this.view.hatFor(id, who) : null;
    return p;
  }

  // The next ones to come, as the rules have them: id, who, reg, came, at, seat. The first three may be on the sidewalk.
  // Far tables need a longer stroll, so we let people start a little sooner than the rules say. Only the picture knows.
  ahead(i) { return this.k.queue[i] || null; }

  // Which stool will number i get? The rules give out the first free one in a fixed order, so we look ahead:
  // who eats and for how long, who is paying, and which table is the first one free when it's their turn.
  guess(i, who) {
    const a = this.ahead(i), k = this.k, seats = k.seats, order = who === 'mom' ? FAMILY : ORDER, look = a ? a.who : who;
    let soon = 1e9;
    for (let s = 0; s < seats.length; s++) if (!this.taken(s, i)) soon = Math.min(soon, this.freeIn(seats[s]));
    if (soon > 1e8) return a ? a.seat : -1;
    const turn = Math.max(a ? (a.wish ?? a.at) - k.time : 0, soon) + 8;
    let best = -1, least = 9;
    for (let j = 0; j < order.length; j++) {
      const s = order[j]; if (s >= seats.length || this.taken(s, i) || this.freeIn(seats[s]) > turn) continue;
      // Not next to somebody who looks the same, like the rules want it. Only those who still sit there by then count.
      const cost = (this.twin(s - 1, look, turn) ? (s === 3 ? 3 : 1) : 0) + (this.twin(s + 1, look, turn) ? (s === 2 ? 3 : 1) : 0);
      if (cost < least) { best = s; least = cost; }
    }
    return best;
  }
  // Steps until a seat is free, as far as anybody can tell
  freeIn(c) { return !c ? 0 : c.state === 'leaving' ? c.timer : c.state === 'money' ? Math.min(c.timer, 24) : c.state === 'eating' ? c.timer + 30 : 600 + c.left; }
  twin(s, look, turn) { const c = s >= 0 && s < this.k.seats.length ? this.k.seats[s] : null; return !!c && c.who === look && (c.state === 'waiting' || c.state === 'eating') && this.freeIn(c) > turn - 8; }
  taken(seat, i) { for (let j = 0; j < i; j++) { const a = this.ahead(j), p = a && this.find(a.id); if ((a && a.seat === seat) || (p && p.mode === 'in' && p.seat === seat)) return true; } return false; }

  // How long before their time they start, so they get there at a pace that suits them.
  lead(who, dist) { const w = WAY[who] || PLAIN; return Math.min(6, dist / (paceOf(who) * w.speed * 0.9) + 0.35); }

  begin(i, id, a) {
    const who = a.reg || a.who, seat = this.guess(i, who);
    if (seat < 0) return;
    const p = this.make(id, who, a.reg);
    p.at = a.at; p.seat = seat;
    p.side = STOOL[seat] < W / 2 ? -1 : 1;
    p.dir = -p.side; p.face = p.dir;
    p.x = p.side < 0 ? this.left - 70 : this.right + 70;
    if (p.wheels) { p.mode = 'roll'; p.y = LANE.curb; }
    if (who === 'mom' && canWalk('kid')) { const c = this.make(id, 'kid', null); c.lead = p; c.seat = seat; c.dir = p.dir; c.face = p.dir; c.x = p.x; p.kid = c; }
  }

  // ---- what the rules tell us
  arrive(e, id) {
    const who = e.reg || e.who;
    this.sat[e.seat] = -9;
    if (!canWalk(who)) { this.sat[e.seat] = this.now; const old = this.find(id); if (old) old.on = false; return; }
    let p = this.find(id);
    if (!p) { p = this.make(id, who, e.reg); p.side = STOOL[e.seat] < W / 2 ? -1 : 1; p.x = spotOf(e.seat) + p.side * 120; p.dir = p.face = -p.side; p.wheels = false; }
    p.seat = e.seat; p.t = 0; p.due = true;
    this.busy[e.seat] = p;
    if (p.kid) this.kidBusy[e.seat] = p.kid;
    if (p.wheels) { if (Math.abs(p.x - spotOf(p.seat)) <= STEP_OFF) this.park(p); return; }        // else he rides over there first
    p.tx = spotOf(e.seat) + (e.seat === 3 ? -6 : 6);
    if (Math.abs(p.x - spotOf(e.seat)) > 40) { p.mode = 'dash'; p.dir = p.tx > p.x ? 1 : -1; p.long = Math.abs(p.tx - p.x) > 150; } else this.hopOn(p);
  }
  // From the feet onto the stool, never further than one table. The kid lets go of mom's hand and runs to its own stool.
  hopOn(p) {
    p.mode = 'hop'; p.t = 0; p.x0 = p.x; p.y0 = p.y; p.k0 = sizeAt(p.y); p.dir = p.seat === 3 ? -1 : 1;
    if (p.kid) { const c = p.kid; c.mode = 'kidrun'; c.t = 0; c.seat = p.seat; c.tx = this.kidStool(p.seat); c.lead = null; c.v = KID_RUN; p.kid = null; }
  }
  park(p) { const rode = p.dir < 0 ? -1 : 1; this.bikes[p.seat] = { x: p.x, who: p.who, at: this.now, dir: rode, id: p.id }; p.wheels = false; this.hopOn(p); p.y0 = LANE.curb - 34; }
  // How far somebody on the way still is from the stool. The bubble with the order goes along over the head.
  away(seat) { const p = this.busy[seat]; return p && p.mode !== 'hop' ? p.x - STOOL[seat] : 0; }
  kidStool(seat) { return seat === 2 ? (this.k.seats.length > 3 ? KID_STOOL[2] : STOOL[3]) : KID_STOOL[seat]; }

  // Up from the stool. angry = walked out.
  rise(seat, id, who, score, angry) {
    if (!canWalk(who)) return false;
    const old = this.busy[seat], way = old && old.mode !== 'hop' ? old.x : null; if (old) { old.on = false; if (old.kid) old.kid.on = false; this.busy[seat] = null; this.kidBusy[seat] = null; }
    const p = this.make(id, who, null);
    p.mode = 'up'; p.seat = seat; p.score = score; p.x = p.x0 = STOOL[seat]; p.y = p.y0 = LANE.floor; p.k0 = 1; p.v = 0;
    p.angry = !!angry; p.mood = angry ? 'angry' : score >= 80 ? 'joy' : score >= 60 ? 'happy' : 'worried';
    p.bag = !angry && score >= 60;
    p.side = seat === 1 ? (id % 3 ? -1 : 1) : STOOL[seat] < W / 2 ? -1 : 1;
    p.dir = p.face = seat === 3 ? -1 : 1;
    if (way !== null) { p.x = p.x0 = way; p.y = LANE.out; p.mode = angry ? 'stomp' : 'out'; p.dir = p.side; }
    p.wheels = !!this.bikes[seat] && this.bikes[seat].id === id && onWheels(who); if (this.bikes[seat] && !p.wheels) this.bikes[seat] = null;
    if (who === 'mom' && canWalk('kid')) { const c = this.make(id, 'kid', null); c.mode = 'kidback'; c.x = this.kidStool(seat); c.y = LANE.floor; c.mood = p.mood; c.angry = p.angry; c.lead = p; p.kid = c; c.dir = c.face = -1; }
    return true;
  }

  // ---- every picture
  update(dt, left, right) {
    this.now += dt; this.left = Math.min(0, left); this.right = Math.max(W, right);
    const k = this.k;
    // Anyone else to start?
    if (!k.over) for (let i = 0; i < 3; i++) {
      const a = this.ahead(i); if (!a) break;
      const who = a.reg || a.who; if (!canWalk(who)) continue;
      const id = a.id, old = this.find(id);
      if (old) { if (!old.due && (old.mode === 'in' || old.mode === 'roll')) old.at = a.at; continue; }
      { const far = (a.at - k.time) / 60; if (far < 6 && far <= this.lead(who, this.farOf(i, who)) && this.count + (who === 'mom' ? 2 : 1) <= MOST) this.begin(i, id, a); }
    }
    this.guessAt -= dt;
    if (this.guessAt <= 0) {
      this.guessAt = 0.25;
      for (let i = 0; i < 3; i++) { const a = this.ahead(i), p = a && this.find(a.id); if (p && !p.due && (p.mode === 'in' || p.mode === 'roll')) { const was = p.seat; p.seat = -1; const s = this.guess(i, a.reg || a.who); p.seat = s >= 0 ? s : was; } }
    }
    // Full? Then the one who left first hurries, and when it's really full, all of them. Nobody fades away in the middle of the street.
    this.hurry = null;
    if (this.count >= MOST - 1) for (let i = 0; i < MANY; i++) { const p = this.people[i]; if (p.on && !p.lead && (p.mode === 'out' || p.mode === 'stomp') && (!this.hurry || p.id < this.hurry.id)) this.hurry = p; }
    let n = 0;
    for (let i = 0; i < MANY; i++) { const p = this.people[i]; if (p.on) { this.step(p, dt); if (p.on) n++; } }
    for (let i = 0; i < k.seats.length; i++) { const c = k.seats[i]; if (c && c.state !== 'money' && !this.busy[i]) n++; }
    this.count = n; if (n > this.stats.most) this.stats.most = n;
  }
  expected(id) { const q = this.k.queue; for (let i = 0; i < q.length && i < 3; i++) if (q[i].id === id) return true; return false; }
  farOf(i, who) { const s = this.guess(i, who); return s < 0 ? 400 : Math.abs(spotOf(s) - (STOOL[s] < W / 2 ? this.left - 70 : this.right + 70)); }

  // Feet move by the way walked. Everything that walks goes through here.
  walk(p, dx) {
    p.x += dx;
    const before = p.way; p.way += Math.abs(dx) / sizeAt(p.y);
    const s = strideOf(p.who) * 4;
    return Math.floor(before / s) !== Math.floor(p.way / s);      // a foot came down
  }
  turnTo(p, dt) { const d = p.dir - p.face; if (d) p.face = Math.abs(d) < 0.02 ? p.dir : p.face + d * Math.min(1, dt * 22); }

  step(p, dt) {
    p.t += dt;
    const w = WAY[p.who] || PLAIN, pace = paceOf(p.who);
    switch (p.mode) {
      case 'in': {
        if (p.lead) { this.holdHands(p, dt); break; }
        if (this.k.queue.length < 3 && !this.expected(p.id)) { p.mode = 'out'; p.score = 50; p.mood = 'worried'; p.t = 0; if (p.kid) p.kid.mood = 'worried'; break; }   // closed before their turn
        const goal = p.seat >= 0 ? spotOf(p.seat) : p.x, d = goal - p.x, far = Math.abs(d), left = (p.at - this.k.time) / 60 - 0.12;
        let want = far < 1.5 ? 0 : clamp(left > 0.06 ? far / left : pace * 2.2, pace * w.speed * 0.72, pace * 2.3);
        want = Math.min(want, far * 7 + 14);
        p.v += (want - p.v) * Math.min(1, dt * 11);
        if (p.v > 4 && far >= 1.5) { p.dir = d > 0 ? 1 : -1; this.walk(p, p.dir * Math.min(far, p.v * dt)); p.wait = 0; }
        else { p.v = 0; p.wait += dt; if (p.wait > 0.1) p.dir = p.seat === 3 ? -1 : 1; }
        this.turnTo(p, dt);
        break;
      }
      case 'roll': {
        // The driver comes on his scooter, along the curb
        const d = spotOf(p.seat) - p.x, far = Math.abs(d), left = Math.max(0.12, (p.at - this.k.time) / 60 - 0.05);
        const want = Math.min(RIDE, Math.max(p.due ? RIDE : far / left, 200), far * 5 + 6);
        p.v += (want - p.v) * Math.min(1, dt * 9);
        if (far > 9) { p.dir = d > 0 ? 1 : -1; const go = Math.min(far, p.v * dt); p.x += p.dir * go; p.way += go; } else p.v *= 0.8;
        p.face = p.dir;
        if (p.due && far <= STEP_OFF) this.park(p);
        break;
      }
      case 'dash': {
        // Late: runs over, behind everybody who sits or stands in line
        const c = this.k.seats[p.seat], d = p.tx - p.x, far = Math.abs(d), top = c && c.state === 'eating' ? RUSH : RUN;
        p.v += (Math.min(top, p.long ? top : far / 0.3 + 60) - p.v) * Math.min(1, dt * 16);
        const go = Math.min(far, p.v * dt), lane = p.long && far > 90 ? LANE.back : LANE.in;
        p.y += clamp(lane - p.y, -90 * dt, 90 * dt);
        if (this.walk(p, Math.sign(d) * go)) this.view.dust(p.x - p.dir * 14, p.y, 1);
        this.turnTo(p, dt * 2);
        if (far - go < 2) this.hopOn(p);
        break;
      }
      case 'hop': {
        const q = clamp(p.t / HOP);
        this.turnTo(p, dt * 2);
        const go = clamp((p.t - 0.07) / (HOP - 0.07));
        p.x = mix(p.x0, STOOL[p.seat] - 2 * p.dir, go); p.y = mix(p.y0, LANE.floor, go) - Math.sin(go * Math.PI) * 30; p.k = mix(p.k0, 1, go);
        if (q >= 1) { p.on = false; this.busy[p.seat] = null; this.land(p.seat); }
        break;
      }
      case 'kidrun': {
        // Runs around the table and jumps on his own stool
        const d = p.tx - p.x, far = Math.abs(d);
        if (far > 46) { p.dir = d > 0 ? 1 : -1; this.walk(p, p.dir * Math.min(far - 40, KID_RUN * dt)); this.turnTo(p, dt * 2); }
        else { p.mode = 'kidhop'; p.t = 0; p.x0 = p.x; p.y0 = p.y; p.k0 = sizeAt(p.y); }
        break;
      }
      case 'kidhop': {
        const q = clamp(p.t / 0.3);
        p.x = mix(p.x0, p.tx, q); p.y = mix(p.y0, LANE.floor - 6, q) - Math.sin(q * Math.PI) * 44; p.k = mix(p.k0, 1, q);
        if (q >= 1) { p.on = false; this.kidBusy[p.seat] = null; this.view.sitDown(this.kidStool(p.seat), true); }
        break;
      }
      case 'up': {
        const T = p.angry ? 0.2 : 0.3, q = clamp(p.t / T), y = p.angry ? LANE.in - 2 : LANE.out;
        p.x = mix(p.x0, p.x0 + SIDE[p.seat] * (p.angry ? 0.5 : 1.2), q);        // next to the stool, or it looks like they stand on it
        p.y = mix(LANE.floor, y, q) - Math.sin(q * Math.PI) * (p.angry ? 16 : 26); p.k = mix(1, sizeAt(y), q);
        if (q >= 1) {
          p.y = y; p.t = 0; p.k = sizeAt(y);
          p.mode = p.angry ? 'stomp' : p.score >= 80 ? 'cheer' : 'out';
          this.view.dust(p.x, p.y, 1);
          if (p.mode === 'cheer') this.view.cheered(p);
          if (p.mode === 'stomp') { p.dir = p.side; p.v = 0; }
          if (p.wheels && p.mode !== 'cheer') p.mode = 'mount';
        }
        break;
      }
      case 'cheer': if (p.t > 0.62) { p.mode = p.wheels ? 'mount' : 'out'; p.t = 0; if ((p.who === 'tourist' || p.who === 'ben') && has(nameOf(p.who).snap)) { p.mode = 'snap'; } } break;
      case 'mount': {
        // Back to the scooter, up on the seat, and off
        const b = this.bikes[p.seat]; if (!b) { p.wheels = false; p.mode = p.angry ? 'stomp' : 'out'; break; }
        const d = b.x - p.x, far = Math.abs(d), v = pace * (p.angry ? 2.3 : 1.65);
        if (far > 5) { p.v = v; p.dir = d > 0 ? 1 : -1; if (this.walk(p, p.dir * Math.min(far, v * dt)) && p.angry) { this.view.dust(p.x, p.y, 2); this.view.stomped(p); } this.turnTo(p, dt * 2); }
        else { p.mode = 'ride'; p.t = 0; p.y = LANE.curb; p.v = 0; p.side = b.dir; p.dir = p.face = b.dir; this.bikes[p.seat] = null; this.view.sitDown(p.x, true); }
        break;
      }
      case 'ride': {
        p.v += (430 - p.v) * Math.min(1, dt * (p.angry ? 4 : 2.2)); p.x += p.dir * p.v * dt; p.way += p.v * dt;
        if (p.t > 0.05 && p.step < 3 && p.t > p.step * 0.12) { p.step++; this.view.dust(p.x - p.dir * 60, p.y, 2); }
        if (p.x < this.left - 120 || p.x > this.right + 120) p.on = false;
        break;
      }
      case 'snap': if (p.photo < 0 && p.t > 0.26) { p.photo = p.t; this.view.flashAt(p); } if (p.t > 0.62) { p.mode = 'out'; p.t = 0; } break;
      case 'kidback': {
        // Back to mom's hand
        const m = p.lead; if (!m || !m.on) { p.lead = null; p.mode = 'out'; p.side = -1; p.dir = -1; break; }
        const q = clamp(p.t / 0.3); if (p.t < 0.3) { p.x0 = p.x0 || p.x; p.y = mix(LANE.floor - 6, LANE.out, q) - Math.sin(q * Math.PI) * 24; p.k = mix(1, sizeAt(LANE.out), q); break; }
        p.y = m.y; p.k = sizeAt(p.y);
        const goal = m.x + m.dir * KID_GAP * m.k, d = goal - p.x, far = Math.abs(d), v = Math.max(260, m.v * 1.6);
        if (far > 6) { p.dir = d > 0 ? 1 : -1; this.walk(p, p.dir * Math.min(far, v * dt)); this.turnTo(p, dt * 2); } else { p.mode = 'in'; p.dir = m.dir; }
        break;
      }
      case 'out': case 'stomp': {
        const mad = p.mode === 'stomp';
        if (p.lead) { this.holdHands(p, dt); break; }
        p.dir = p.side;
        const run = p === this.hurry || this.count > MOST, want = run ? RUN : pace * (mad ? 1.65 * 1.4 : 1.65);
        p.v += (want - p.v) * Math.min(1, dt * (mad ? 14 : 5));
        const down = this.walk(p, p.dir * p.v * dt);
        p.k = sizeAt(p.y);
        if (down && mad) { this.view.dust(p.x - p.dir * 12, p.y, 2); this.view.stomped(p); }
        this.turnTo(p, dt);
        if (p.x < this.left - 90 || p.x > this.right + 90) { p.on = false; if (p.kid) p.kid.on = false; }
        break;
      }
    }
  }
  // The kid hangs on mom's hand and skips along, half a step off
  holdHands(p, dt = 1 / 60) {
    const m = p.lead;
    if (!m.on) { p.on = false; return; }
    // When mom turns around, the kid runs around her to the other hand
    const goal = m.x + (m.dir < 0 ? -1 : 1) * KID_GAP * sizeAt(m.y), d = goal - p.x, go = clamp(d, -(m.v + 230) * dt, (m.v + 230) * dt), ran = Math.abs(d) > 9;
    p.x += go; p.y = m.y; p.k = sizeAt(m.y); p.dir = m.dir; p.wait = m.wait;
    if (ran) { p.dir = d > 0 ? 1 : -1; p.v = Math.max(m.v, 230); p.way += Math.abs(go) / p.k; p.wait = 0; this.turnTo(p, dt * 2); } else { p.face = m.face; p.v = m.v; p.way = m.way; }
  }
  land(seat) { this.sat[seat] = this.now; this.view.sitDown(STOOL[seat], false); }

  // ---- drawing
  // Those who stand or walk behind the tables, far lane first.
  drawBack(g) {
    for (let i = 0; i < 4; i++) { const b = this.bikes[i]; if (b) this.bike(g, b); }
    for (let lane = 0; lane < 2; lane++) for (let i = 0; i < MANY; i++) {
      const p = this.people[i];
      if (!p.on || p.mode === 'hop' || p.mode === 'kidhop' || (p.mode === 'up' && p.t < 0.1)) continue;
      if (p.mode === 'roll' || p.mode === 'ride') { if (lane === 0) this.draw(g, p); continue; }
      const near = p.mode === 'in' || (p.mode === 'dash' && !p.long) || p.mode === 'kidrun' || p.mode === 'stomp';
      if ((lane === 1) !== near) continue;
      this.draw(g, p);
    }
  }
  bike(g, b) { sprite(g, RIDERS[b.who][1], b.x, LANE.curb, 1, 0, b.dir, 1, clamp((this.now - b.at) * 9)); }
  // Those in the air on their way to or from stool i, drawn with that seat
  drawFront(g, seat) {
    const p = this.busy[seat]; if (p && p.on && p.mode === 'hop') this.draw(g, p);
    for (let i = 0; i < MANY; i++) { const q = this.people[i]; if (q.on && q.seat === seat && q.mode === 'up' && q.t < 0.1) this.draw(g, q); }
  }
  drawKid(g, seat) { const p = this.kidBusy[seat]; if (p && p.on && p.mode === 'kidhop') this.draw(g, p); }

  draw(g, p) {
    const n = nameOf(p.who), w = WAY[p.who] || PLAIN, o = gait, now = this.now + p.seed * 7, calm = this.view.app.calm ? 0.35 : 1;
    resetGait();
    o.id = p.id; o.alpha = clamp(p.alpha); o.hat = p.hat;
    let art = n.stand, y = p.y, k = p.k || sizeAt(p.y), mood = p.mood, dir = thick(p.face);
    if (p.mode === 'roll' || p.mode === 'ride') { sprite(g, RIDERS[p.who][0], p.x, p.y + Math.sin(p.way * 0.09) * 1.1, 1, clamp(-p.v / 9000), p.dir, 1, o.alpha); return; }
    switch (p.mode) {
      case 'in': case 'dash': case 'kidrun': case 'kidback': case 'out': case 'stomp': case 'mount': k = sizeAt(p.y); break;
    }
    let x = p.x;
    const moving = p.v > 4 && p.mode !== 'cheer' && p.mode !== 'snap' && p.mode !== 'up' && p.mode !== 'hop' && p.mode !== 'kidhop' && !(p.mode === 'in' && p.wait > 0);
    if (p.mode === 'hop') {
      if (p.t < 0.07) { art = n.crouch; o.squash = 1 - 0.06 * Math.sin((p.t / 0.07) * Math.PI); } else { art = n.hop; const q = (p.t - 0.07) / 0.23; o.squash = 1 + 0.08 * Math.sin(q * Math.PI); o.tip = -0.05 + 0.1 * q; }
    } else if (p.mode === 'kidhop') { art = n.hop; o.squash = 1.06; }
    else if (p.mode === 'up') { art = p.angry ? n.stand : n.hop; o.squash = 1.05; mood = p.mood; }
    else if (p.mode === 'cheer') {
      // Down a little, then up with both arms, twice
      const q = p.t / 0.31, u = q % 1;
      art = u < 0.16 && q < 1 ? n.crouch : n.cheer; y -= Math.abs(Math.sin(clamp((u - 0.16) / 0.84) * Math.PI)) * (q < 1 ? 22 : 12); o.squash = u > 0.9 || u < 0.1 ? 0.94 : 1.03; mood = 'joy';
    } else if (p.mode === 'snap') { art = n.snap; mood = 'happy'; o.squash = p.photo > 0 && p.t - p.photo < 0.1 ? 0.97 : 1; }
    else if (moving) {
      const i = walkPicture(p.who, p.way); art = n.walk[i];
      const s = strideOf(p.who) * 4, u = (p.way / s) % 1;
      x = this.planted(p);
      y -= Math.abs(Math.sin(u * Math.PI)) * (w.bounce || 0) * calm;
      if (p.mode === 'stomp' || (p.mode === 'mount' && p.angry)) { o.tip = 0.1; o.nod = 3; o.squash = u < 0.2 ? 0.95 : 1; mood = 'angry'; }
      else if (p.mode === 'dash') o.tip = 0.1;
      else if (p.mode === 'out' && p.score < 60) { o.tilt = 0.12; o.nod = 5; }
      o.swing = Math.sin(u * Math.PI * 2 - 0.9) * 0.22;
    } else {
      // Standing in line
      const idle = w.idle, a = Math.sin(now * 1.7);
      o.nod = Math.sin(now * 2.3) * 1.1 * calm; o.tilt = a * 0.03 * calm;
      if (idle === 'bounce') { const b = Math.abs(Math.sin(now * 5)); y -= b * 5 * calm; o.squash = 1 - (1 - b) * 0.03; }
      else if (idle === 'photo' && has(n.snap) && (now % 5) < 0.7) { art = n.snap; if ((now % 5) < 0.3 && p.photo < this.now - 2) { p.photo = this.now; this.view.flashAt(p); } }
      if (idle !== 'watch' && (now % 4.4) > 3.4) o.look = -1;
      if (p.wait > 6 && mood === 'happy') mood = 'wait';
    }
    if (p.bag && (p.mode === 'out' || p.mode === 'snap' || p.mode === 'mount')) o.bag = 1;
    drawStanding(g, p.who, art, x, y, dir, k, mood, now, o);
  }
  // Where the picture stands: only moves when the next picture comes, so the foot on the ground stays there.
  planted(p) { const s = strideOf(p.who), rest = p.way % s; return p.x - (p.face < 0 ? -1 : 1) * rest * sizeAt(p.y); }
  shadows(g, draw) { for (let i = 0; i < MANY; i++) { const p = this.people[i]; if (p.on && p.mode !== 'roll' && p.mode !== 'ride') { const floor = p.mode === 'hop' || p.mode === 'up' ? mix(p.y0, LANE.floor, 0.5) : p.y; draw(g, p.v > 4 ? this.planted(p) : p.x, floor + 1, p.who === 'kid' ? 24 : 34); } } }
}
const KID_GAP = 62.8;
export { spotOf };
