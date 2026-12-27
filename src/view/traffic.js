// Life on the ride, only for the eye: riders who come towards you in the other lane, and people on the sidewalk.
// They keep out of your lane, the rules never see them. Methods of the ride view.
import { RIDE as R } from '../data/balance.js';
import { makeRng } from '../logic/rng.js';
import { pixelScale } from './stage.js';
import { addPiece, tint } from './sprites.js';
import { drawStanding, gait, resetGait, nameOf, canWalk, strideOf } from './people.js';
import { cm } from './street.js';
import { clamp } from './draw.js';

const RIDERS = 10, SPEED = 7.5;                       // metres a second, plus your own speed
const FOLKS = ['student', 'hoa', 'office', 'na', 'tourist', 'mom', 'minh', 'ben', 'tu', 'kid', 'driver'];
const CELL = { w: 150, h: 232, x: 62, y: 224 }, METRE = 1.68 / 215;      // one person in the picture sheet, world units; 215 units are 1.68 m
const POSES = 9;                                      // 8 steps and one standing still
const NAMES = Array.from({ length: 6 }, (_, w) => Array.from({ length: POSES }, (_, i) => `folk_${w}_${i}`));
const sheets = [];
let baked = '';

export const Traffic = {
  startTraffic() {
    this.group = 0.6; this.riders = Array.from({ length: RIDERS }, () => ({ on: false, d: 0.5, x: 0.5, v: 0.5, art: '', seed: 0.5, first: false }));
    this.trafficAt = 0; this.folks = new WeakMap();
  },

  // Six people for this street, painted once: every step they take, already in the light of the evening
  bakeFolks() {
    const px = Math.min(1, pixelScale() * 0.9), first = (this.r.info.n || 0) * 5, who = [];
    for (let i = 0; i < FOLKS.length && who.length < 6; i++) { const w = FOLKS[(first + i) % FOLKS.length]; if (canWalk(w)) who.push(w); }
    this.folkWho = who;
    if (!who.length) return;
    const key = who.join() + px + this.night;
    if (baked === key) return;
    baked = key;
    // A strip of its own for everybody, so a picture only reads from the ones you see
    const w = Math.ceil(CELL.w * px), h = Math.ceil(CELL.h * px);
    who.forEach((id, row) => {
      const c = sheets[row] || (sheets[row] = document.createElement('canvas')), g = c.getContext('2d'), n = nameOf(id); c.width = w * POSES; c.height = h; g.imageSmoothingQuality = 'high';
      for (let i = 0; i < POSES; i++) { g.setTransform(px, 0, 0, px, i * w, 0); resetGait(); gait.nod = i % 4 === 1 ? -2 : 0; drawStanding(g, id, i < 8 ? n.walk[i] : n.stand, CELL.x, CELL.y, 1, 1, 'happy', 0.4, gait); }
      const big = this.night ? tint(c, 'rgb(189,173,214)') : c, small = [0.5, 0.25].map(f => { const s = document.createElement('canvas'); s.width = Math.ceil(big.width * f); s.height = Math.ceil(big.height * f); const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(big, 0, 0, s.width, s.height); return s; });
      for (let i = 0; i < POSES; i++) addPiece(NAMES[row][i], { img: big, x: i * w, y: 0, w, h, lw: CELL.w * METRE * 100, lh: CELL.h * METRE * 100, ax: CELL.x / CELL.w, ay: CELL.y / CELL.h,
        half: { img: small[0], x: i * w / 2, y: 0, w: w / 2, h: h / 2 }, quarter: { img: small[1], x: i * w / 4, y: 0, w: w / 4, h: h / 4 } });
    });
  },

  // Loose groups of two to four, every few seconds
  moveTraffic(dt) {
    const r = this.r, list = this.riders;
    if (this.trafficAt !== r.at) { this.trafficAt = r.at; for (let i = 0; i < RIDERS; i++) list[i].on = false; this.group = 0.4; }
    if (r.over) return;
    this.group -= dt;
    if (this.group <= 0 && !r.turning) {
      this.group = 2.6 + Math.random() * 3.4;
      let d = r.d + 98, n = 2 + Math.floor(Math.random() * 3), first = true;
      const v = SPEED + Math.random() * 2;
      for (let i = 0; i < RIDERS && n > 0; i++) {
        const o = list[i]; if (o.on) continue;
        o.on = true; o.d = d; o.x = -3.3 - Math.random() * 0.3 + (n % 2) * 0.75 - 0.35; o.v = v; o.art = Math.random() < 0.5 ? 'ob_scooter_red' : 'ob_scooter_white'; o.seed = Math.random() * 7; o.first = first;
        d += 2.4 + Math.random() * 3.6; n--; first = false;
      }
    }
    for (let i = 0; i < RIDERS; i++) {
      const o = list[i]; if (!o.on) continue;
      o.d -= o.v * dt;
      if (o.first && o.d < r.d + 1) { o.first = false; if (r.v > 3) this.app.sound.play('whoosh', 0, -1); }
      if (o.d < r.d - 4) o.on = false;
    }
  },
  putTraffic() {
    const r = this.r, list = this.riders, calm = this.app.calm ? 0 : 1;
    for (let i = 0; i < RIDERS; i++) {
      const o = list[i]; if (!o.on) continue;
      // They sway a little, and give way: never closer than 1.8 m to you
      const x = Math.min(o.x + Math.sin(this.now * 1.3 + o.seed) * 0.16 * calm, o.d - r.d < 26 ? r.x - 1.8 : 9);
      this.put(o.art, cm(Math.max(-5.3, x)), cm(o.d), 100, cm(Math.abs(Math.sin(this.now * 13 + o.seed)) * 0.02 * calm), 1, 1, null);
    }
  },

  // Who walks where on this piece of street. The same every time you ride it.
  folksOf(seg) {
    let list = this.folks.get(seg);
    if (list) return list;
    list = [];
    const n = this.folkWho.length, rng = makeRng(seg.look + 91);
    for (let d = 10 + rng() * 12; n && d < seg.len + 60; d += 9 + rng() * 13) {
      const side = rng() < 0.5 ? -1 : 1, st = seg.stop, row = Math.floor(rng() * n), pair = rng() < 0.3;
      if (st && side > 0 && Math.abs(d - st.d - 7) < 12) continue;       // room for the one who waits at the door
      if (pair) {
        // Two who stand and talk
        const x = side * (4.7 + rng() * 0.7);
        list.push({ d, row, still: true, x, x1: x, dir: 1, t: rng() * 9, v: 1 }, { d: d + 0.3, row: (row + 1) % n, still: true, x: x + 0.62, x1: x, dir: -1, t: rng() * 9, v: 1 });
      } else {
        // From the shop to the curb, a look around, and back
        const step = strideOf(this.folkWho[row]) * METRE;
        list.push({ d, row, still: false, x: side * 4.0, x1: side * 5.9, dir: 1, t: rng() * 20, v: 0.75 + rng() * 0.35, step });
      }
    }
    this.folks.set(seg, list);
    return list;
  },
  putFolks(seg, from, to) {
    if (!this.folkWho.length) return;
    const list = this.folksOf(seg);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.d < from || p.d > Math.min(to, from + 74)) continue;
      if (p.still) { this.put(NAMES[p.row][8], cm(p.x), cm(p.d), 100, cm(Math.max(0, Math.sin(this.now * 1.7 + p.t)) * 0.012), p.dir, 0, null); continue; }
      const way = p.x1 - p.x, long = Math.abs(way), walk = long / p.v, rest = 1.6, t = (this.now + p.t) % (2 * (walk + rest)), out = t < walk + rest, q = out ? t : t - walk - rest, gone = Math.min(1, q / walk), x = out ? p.x + way * gone : p.x1 - way * gone, dir = Math.sign(way) * (out ? 1 : -1);
      const pic = q >= walk ? 8 : Math.floor(gone * long / p.step) % 8;
      this.put(NAMES[p.row][pic], cm(x), cm(p.d), 100, 0, dir, 0, null);
    }
  },
};
