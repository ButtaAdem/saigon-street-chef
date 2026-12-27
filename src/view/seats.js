// What people do on their stools: wait, look around, wave, tap a foot, eat, cheer. Methods of the kitchen view.
import { sprite, piece } from './sprites.js';
import { ease, clamp, mix } from './draw.js';
import { drawPerson, drawTable, pose, resetPose, canWalk } from './people.js';
import { glow } from './fx.js';
import { STOOL, TABLE } from '../data/layout.js';
import { moodOf } from '../logic/kitchen.js';

export const WAVE = { every: 4, lasts: 0.95 }, TAP = 3, JOY = 1.2, LOOK = 0.75;
const CUPS = { caphe: true, trada: true, nuocmia: true };
const LIFT = { student: 1.15, kid: 1.4, na: 1.3, office: 0.9, minh: 0.9, tu: 0.45, hoa: 0.9 };

export const Seats = {
  // People, their food and the money, one seat after the other
  drawSeats(g) {
    const n = this.k.seats.length;
    for (let i = 0; i < n; i++) this.drawSeat(g, i);
  },

  drawSeat(g, i) {
    const k = this.k, c = k.seats[i], now = this.now, m = this.moods[i];
    this.crowd.drawFront(g, i);
    const here = c && (c.state === 'waiting' || c.state === 'eating') && !this.crowd.busy[i];
    const bare = i === 3 && k.seats[2] && !this.crowd.busy[2];        // seats 3 and 4 share a table
    if (here) this.sitting(g, i, c, m);
    else if (this.crowd.busy[i] || !this.scenery.hasFurniture) drawTable(g, i);
    if (!here && !bare) this.dressTable(g, i);
    this.crowd.drawKid(g, i);
    if (!c) return;
    const T = TABLE[i];
    if (c.state === 'money') {
      const q = clamp((now - (m.money || 0)) / 0.45);
      if (!canWalk(c.reg || c.who) && q < 1) { resetPose(); const o = pose; o.x = (i === 3 ? 50 : -50) * q * q; o.alpha = 1 - q; o.mood = 'happy'; o.now = now; o.id = c.id; o.seats = k.seats.length; drawPerson(g, c.reg || c.who, i, o); }
      const hop = Math.abs(Math.sin(now * 5 + i)) * 4 * (c.timer < 60 ? 2 : 1), s = q < 0.5 ? ease.back(q * 2) : 1;
      glow(g, T[0], T[1] - 14, 66, 44, 0.75 + 0.25 * Math.sin(now * 6));
      sprite(g, 'money_pile', T[0], T[1] - hop, s, 0, 1 + 0.04 * Math.sin(now * 10), 1);
      return;
    }
    if (!here && c.state === 'eating') this.plates(g, i);
  },
  // Food on the table. It goes between the two hands of the one who eats it.
  // One dish stands in the middle, two stand side by side, and all of them on the same line of the table.
  plates(g, i) {
    const k = this.k, c = k.seats[i], m = this.moods[i], now = this.now, shared = i > 1 && k.seats.length > 3 && k.seats[2] && k.seats[3];
    let n = 0; for (let j = 0; j < c.orders.length; j++) if (c.orders[j].served) n++;
    const T = TABLE[i], mid = T[0] - 4 + (shared ? (i === 3 ? 13 : -15) : 0), two = c.orders.length > 1, way = i === 3 ? -1 : 1;
    if (k.freeTea) sprite(g, 'dish_trada', T[0] + (i === 3 ? 26 : 44), T[1] - 8, 0.38);
    let at = 0;
    for (let j = 0; j < c.orders.length; j++) if (c.orders[j].served) {
      const o = c.orders[j], fresh = o.kind === m.food && now < m.foodAt, cup = CUPS[o.kind];
      if (!fresh) {
        const q = clamp((now - (m.foodAt || 0)) / 0.2), b = o.kind === m.food && q < 1 ? Math.cos(q * Math.PI * 1.5) * (1 - q) * 0.22 : 0;
        const z = (two ? (cup ? 0.86 : 0.72) : 1) * (shared && !cup ? 0.84 : 1), x = two ? mid + way * (at ? (cup ? 34 : 32) : (cup ? -30 : -22)) : mid;
        this.onTable(g, o.kind, x, T[1] + (cup ? 20 : 25), z, b);
      }
      at++;
    }
  },
  // y = where its foot stands
  onTable(g, kind, x, y, z, b) { const big = this.servedArt(kind), s = big.s * z; sprite(g, big.name, x + big.dx * z, y - big.foot * s, s, 0, 1 + b, 1 - b); },
  // What comes to the table is a bit more than what left the counter
  servedArt(kind) {
    const keep = this.bigDish || (this.bigDish = {});
    if (keep[kind]) return keep[kind];
    const hero = piece('hero_' + kind), cup = CUPS[kind], p = hero || piece(this.dishes[kind]) || { lw: 80, lh: 60, ay: 0.5 };
    return (keep[kind] = { name: hero ? 'hero_' + kind : this.dishes[kind], s: hero ? (cup ? 62 / p.lh : 88 / p.lw) : cup ? 0.5 : 0.56, dx: cup && hero && kind !== 'trada' ? 6 : 0, foot: p.lh * (0.96 - p.ay) });
  },

  // Works out how this person holds themselves right now, then draws them.
  sitting(g, i, c, m) {
    const now = this.now, o = pose, who = c.reg || c.who, calm = this.app.calm ? 0.35 : 1, me = now + c.id * 1.37;
    const mood = moodOf(c), share = c.left / c.total, walks = canWalk(who), sat = now - this.crowd.sat[i];
    resetPose();
    o.mood = mood; o.now = now; o.id = c.id; o.calm = this.app.calm; o.seats = this.k.seats.length; o.stool = this.stool; o.hat = this.hatFor(c.id, who);
    o.kidOff = !!this.crowd.kidBusy[i]; o.dress = this.dress; o.food = this.food;
    // Just landed: 88%, up a little too far, rest
    if (sat < 0.34 && walks) { const q = sat / 0.34; o.squash = q < 0.2 ? 0.88 : 0.88 + 0.12 * ease.back((q - 0.2) / 0.8); }
    else if (!walks) { const q = clamp(c.age / 18); o.x = (i === 3 ? 90 : -90) * (1 - ease.back(q)); o.alpha = clamp(c.age / 10); }

    if (c.state === 'eating') {
      const left = c.timer / 60, bite = Math.sin(me * 8);
      if (now - m.joyAt < 0.55) this.joy(o, m, who, calm);
      else if (left < 0.42) { o.mood = 'joy'; o.arm = c.score >= 80 ? 'thumb' : 'rest'; o.lean = Math.sin(now * 24) * 3.4 * calm; o.nod = -3; o.tilt = Math.sin(now * 24) * 0.05 * calm; }      // that was good
      else { o.lean = 9 + bite * 2.6 * calm; o.nod = 4 + Math.abs(bite) * 4.5 * calm; o.tilt = 0.1; o.bite = bite; if (this.chopsticks(c)) o.arm = 'eat'; }
      drawPerson(g, who, i, o);
      return;
    }

    // Waiting. Calm at first, then it shows.
    const slow = Math.sin(me * 0.9);
    o.lean = slow * 1.8 * calm; o.tilt = Math.sin(me * 1.3) * 0.022 * calm;
    if (mood === 'happy') { o.nod = -Math.abs(Math.sin(me * 2.6)) * 1.5 * calm; o.tilt += 0.02; }
    // Looks over the shoulder now and then, everybody at another time
    const turn = me % 7.3;
    if (mood !== 'angry' && turn > 5.6 && turn < 6.7) o.look = turnTo(1, -1, (turn - 5.6) / 0.16, (6.7 - turn) / 0.16);
    if (share < 0.5) {
      // A wave every 4 seconds
      const w = (now - m.slowAt) % WAVE.every;
      if (w < WAVE.lasts) { o.wave = clamp(w / 0.14) * clamp((WAVE.lasts - w) / 0.14); o.look = 1; o.lean += 4 * o.wave; o.nod -= 4 * o.wave; }
    }
    if (share < 0.25) {
      o.lean = -5 + Math.sin(now * 5.2) * 1.4 * calm; o.tilt = -0.05; o.look = 1;
      const f = (now * TAP + i * 0.37) % 1;
      o.foot = f < 0.55 ? Math.sin(f / 0.55 * Math.PI) : 0; o.arm = 'tap';
      if (o.wave > 0) o.lean += 5;
    }
    // Eyes go to the one who just got something. The ones who still wait look a bit jealous.
    const seen = now - m.lookAt;
    if (seen < LOOK && m.lookTo !== i) {
      const front = (m.lookTo > i) !== (i === 3);
      const q = clamp(seen / 0.12) * clamp((LOOK - seen) / 0.14);
      if (front) { o.look = 1; o.lean += 6 * q; o.nod -= 5 * q; } else { o.look = 1 - 2 * q; o.lean -= 3 * q; }
      if (mood === 'happy' && seen > 0.14) o.mood = 'wait';
    }
    if (now - m.joyAt < JOY) this.joy(o, m, who, calm);
    if (now - m.no < 0.6) { const q = now - m.no; o.shakeHead = Math.sin(q * 34) * 5 * (1 - q / 0.6); o.tilt = Math.sin(q * 34) * 0.05; }
    // A new mood shows in the whole body for a moment
    const h = (now - m.hop) / 0.3;
    if (h > 0 && h < 1) { const s = Math.sin(h * Math.PI); o.nod -= 5 * s; o.squash = Math.min(o.squash, 1 + 0.02 * s); o.lean -= 3 * s; }
    drawPerson(g, who, i, o);
    if (share < 0.25 && o.foot > 0.7) this.tapLines(g, i);
  },
  // Bread and drinks go by hand
  chopsticks(c) { for (let i = 0; i < c.orders.length; i++) { const k = c.orders[i].kind; if (c.orders[i].served && k !== 'banhmi' && k !== 'caphe' && k !== 'trada' && k !== 'nuocmia') return true; } return false; },
  // Got what they wanted: up from the stool, arms of joy, sparkling eyes
  joy(o, m, who, calm) {
    const q = this.now - m.joyAt, up = LIFT[who] || 1;
    o.mood = 'joy'; o.look = 1; o.lean = 5; o.wave = q < 0.62 ? clamp(q / 0.1) * clamp((0.62 - q) / 0.12) : 0; o.foot = 0; o.arm = 'rest';
    if (q < 0.5) { const b = q / 0.25 % 1, size = q < 0.25 ? 1 : 0.5; o.y = -Math.sin(b * Math.PI) * 12 * up * size * calm; o.squash = b < 0.12 || b > 0.9 ? 0.95 : 1.03; o.nod = -2; }
  },

  tapLines(g, i) {
    const x = STOOL[i] + (i === 3 ? -62 : 62), y = 416;
    g.strokeStyle = '#ffe27a'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath();
    for (let a = 0; a < 3; a++) { const q = -2.5 + a * 0.62; g.moveTo(x + Math.cos(q) * 9, y + Math.sin(q) * 9); g.lineTo(x + Math.cos(q) * 16, y + Math.sin(q) * 16); }
    g.stroke();
  },
};
const turnTo = (a, b, inn, out) => mix(a, b, ease.out(clamp(Math.min(inn, out))));
