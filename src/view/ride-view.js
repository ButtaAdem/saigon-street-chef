// Draws the scooter ride and turns fingers and keys into steering.
import { stage, W, H, worldTransform, finger, pixelScale } from './stage.js';
import { sprite, spriteFit, images, info, has, piece, fitArt, shrink, tint } from './sprites.js';
import { C, write, pop, box, card, ring, bar, plate, icon, ease, clamp, mix, textWidth, Kept, hudCard, wrap, writeLines } from './draw.js';
import { Fx } from './fx.js';
import { hudButton, fitName } from './hud.js';
import { cam, aim, drawWalls, flat, stand, project, spot, prepareWalls, roofLow, hidden, cm, ROAD, WALL, FINE, EYE } from './street.js';
import { RIDE as R } from '../data/balance.js';
import { makeRng } from '../logic/rng.js';
import { Purse } from './purse.js';
import { Traffic } from './traffic.js';
import { short } from './short.js';
import { River, opening, bakeUmbrellas, UMBRELLAS } from './river.js';
import { t, getLang } from '../data/text.js';

const SIDE = [['sd_tree', 2.4], ['sd_parked', 4.4], ['sd_parked_red', 3.6], ['sd_plant', 5.4], ['sd_cart', 2.6], ['sd_table', 3.4], ['sd_cat', 1], ['sd_pole', 2]];
// The market: umbrellas with fruit and flowers, more carts, hardly a tree. The river: more trees and flowers, no poles in the way of the view.
const SIDE_AT = { market: [[UMBRELLAS[0], 3.4], [UMBRELLAS[1], 3.2], [UMBRELLAS[2], 3.2], ['sd_cart', 5], ['sd_parked', 2.4], ['sd_parked_red', 2.2], ['sd_plant', 2], ['sd_table', 2.2], ['sd_cat', 0.8], ['sd_tree', 0.4]], river: [['sd_tree', 5.4], ['sd_parked', 3], ['sd_parked_red', 2.6], ['sd_plant', 5.6], ['sd_cart', 3], ['sd_table', 4], ['sd_cat', 1.2]] };
const SHUT = { a: 0, b: 0 };
const SKY = 384;                // how much of the 420 units of sky you see above the ground
const SIDE_X = { sd_tree: 4.35, sd_pole: 4.0, sd_parked: 4.5, sd_parked_red: 4.5, sd_plant: 5.45, sd_cart: 4.9, sd_table: 4.9, sd_cat: 5.2, made_umb0: 4.85, made_umb1: 4.85, made_umb2: 4.85 };
// The customer stands a little past the stop zone, so you see them when you stop.
const WAIT = 7, DROP_FROM = 30;
// They are drawn bigger than life, most of all from far away, or you could hardly see who is waiting.
const big = z => 1.55 + 0.75 * clamp((z - 9) / 16);
const things = Array.from({ length: 160 }, () => ({ z: 0, name: '', x: 0, d: 0, size: 1, up: 0, flip: 1, kind: 0, ref: null }));
const order = things.slice();
let count = 0;
const MIRRORS = 24;
const WAITING = Object.fromEntries(['vy', 'man', 'grandma', 'na', 'hoa', 'tu'].map(id => [id, ['customer_' + id, 'customer_' + id + '_happy']]));
const ON_ROAD = { scooter_red: 'ob_scooter_red', scooter_white: 'ob_scooter_white', driver_back: 'ob_driver_back', dog: 'ob_dog_1', cone: 'ob_cone', pothole: 'ob_pothole' };

export class RideView {
  constructor(app, ride) {
    this.app = app; this.r = ride; this.night = app.night;
    this.fx = new Fx(app.calm);
    this.now = 0;
    this.pointers = new Map(); this.keys = {};
    this.lean = 0; this.sway = 0; this.fov = 690; this.bump = 0; this.flash = 0;
    this.side = new WeakMap();
    this.press = {};
    this.prevX = ride.x; this.prevD = ride.d; this.prevU = 0; this.prevAt = 0;
    this.purse = new Purse(app, this.fx, ride.endless || ride.partner ? null : ride.goals);
    this.started = false;
    this.orderNo = 103 + (ride.info.n || 0) * 7;
    this.note = null;
    this.look = { left: 0, right: 0, nextLeft: 0, nextRight: 0, turn: 0, turnAt: -1, a: 0, b: 0, nextA: 1e9 };
    this.place = ride.info.place; this.open = new WeakMap();
    this.cross = new Float64Array(12);
    this.map = this.drawMap();
    this.glow = this.drawGlow(); this.shade = this.drawShade();
    this.haze = null;
    this.keptPhone = new Kept(516, 490, 67, 141); this.keptCorner = new Kept(22, 560, 168, 170); this.keptBoost = new Kept(-90, -90, 180, 184); this.keptBrake = new Kept(-90, -90, 180, 184);
    this.keptLeft = new Kept(6, 2, 350, 152); this.keptMid = new Kept(490, 10, 366, 144); this.keptDial = new Kept(1088, 560, 240, 180);
    this.startTraffic();
    this.lay();
  }

  // ---- made once
  drawMap() {
    const c = document.createElement('canvas'); c.width = 400; c.height = 400;
    const g = c.getContext('2d');
    g.scale(400 / 640, 400 / 640);
    g.fillStyle = this.night ? '#4b5470' : '#e9e6dc'; g.fillRect(0, 0, 640, 640);
    const rng = makeRng((this.r.info.n || 0) * 13 + 5);
    g.fillStyle = this.night ? '#3f6152' : '#bfe0a6'; for (let i = 0; i < 6; i++) g.fillRect(rng() * 560, rng() * 560, 70 + rng() * 60, 60 + rng() * 60);
    g.fillStyle = this.night ? '#3a5f86' : '#a9d5ec'; g.fillRect(0, 410, 640, 34);
    g.strokeStyle = this.night ? '#7683a3' : '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i < 11; i++) { g.lineWidth = 6 + rng() * 7; g.beginPath(); const a = i * 64 + rng() * 20; g.moveTo(a, 0); g.lineTo(a + (rng() - 0.5) * 60, 640); g.stroke(); g.beginPath(); g.moveTo(0, a); g.lineTo(640, a + (rng() - 0.5) * 60); g.stroke(); }
    return c;
  }
  drawGlow() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), f = g.createRadialGradient(128, 128, 4, 128, 128, 126);
    f.addColorStop(0, 'rgba(255,224,150,1)'); f.addColorStop(0.3, 'rgba(255,205,120,.42)'); f.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = f; g.fillRect(0, 0, 256, 256);
    return c;
  }
  // Art cut to the size of this canvas, before the ride starts.
  fit() {
    const px = pixelScale();
    fitArt(px, this.night);
    this.bakeFolks(); if (this.place === 'market') bakeUmbrellas(this.night, px); if (this.place === 'river') this.river = new River(this.night, px);
    prepareWalls(this.night ? 'facade-night' : 'facade-day');
    const sky = images[this.night ? 'sky-night' : 'sky-day'], bars = images.cockpit, f = Math.min(1, px / 2);
    if (sky) { const c = document.createElement('canvas'), k = Math.min(1, px * 0.5); c.width = Math.round(sky.width * k); c.height = Math.round(840 * k); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(sky, 0, 0, sky.width, 840, 0, 0, c.width, c.height); this.skyArt = c; }
    this.bars = bars ? (f < 0.85 ? shrink(bars, f) : bars) : null;
    if (this.night && this.bars) this.bars = tint(this.bars, 'rgb(214,204,235)');
    // What the mirrors show: a row of small pictures, made once
    const m = info.delivery && info.delivery.cockpit && info.delivery.cockpit.mirrors[0];
    if (m) {
      const c = this.mirrorPics = document.createElement('canvas'), side = m.r * 2 + 2, w = Math.round(side * px);
      c.width = w * MIRRORS; c.height = w;
      const q = c.getContext('2d');
      for (let i = 0; i < MIRRORS; i++) { q.setTransform(w / side, 0, 0, w / side, i * w, 0); this.mirror(q, side / 2, side / 2, m.r, i); }
    }
  }
  drawShade() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 32;
    const g = c.getContext('2d'); g.scale(1, 0.25);
    const f = g.createRadialGradient(64, 64, 8, 64, 64, 63), k = this.night ? '12,8,28' : '60,34,18';
    f.addColorStop(0, `rgba(${k},.42)`); f.addColorStop(0.6, `rgba(${k},.3)`); f.addColorStop(1, `rgba(${k},0)`);
    g.fillStyle = f; g.fillRect(0, 0, 128, 128);
    return c;
  }
  lay() {
    this.fit();
    const f = finger(), big = Math.max(44, f), room = stage.right - W, inside = room < big + 8, right = inside ? W - 18 : stage.right - 8;
    this.buttons = [
      { id: 'pause', icon: 'pause', x: big > 60 ? right - big / 2 : 1247, y: big > 60 ? 8 + big / 2 : 41, s: big },
      { id: 'book', icon: 'book', x: big > 60 ? right - big / 2 : 1304, y: big > 60 ? 16 + big * 1.5 : 41, s: big },
    ];
    this.textRight = big > 60 && inside ? W - big - 34 : 1206;
    this.boostB = { x: Math.min(1281, W - 60), y: 693, r: Math.max(46, f / 2) };
    this.brakeB = { x: 262, y: 690, r: Math.max(46, f / 2) };
    this.purse.place(this.textRight);
    this.size = stage.resized;
  }

  // ---- fingers and keys
  down(x, y, id) {
    for (const b of this.buttons) if (Math.abs(x - b.x) <= b.s / 2 && Math.abs(y - b.y) <= b.s / 2) { this.press[b.id] = this.now; this.app.sound.play('tap'); this.app.hudButton(b.id); return; }
    const near = b => Math.hypot(x - b.x, y - b.y) < b.r + 14;
    let what = x < W / 2 ? 'left' : 'right';
    if (near(this.boostB)) { this.press.boost = this.now; this.app.sound.play('tap'); this.r.boost(); what = 'boost'; }
    else if (near(this.brakeB)) { this.press.brake = this.now; this.app.sound.play('tap'); what = 'brake'; }
    this.pointers.set(id, what);
    this.steer();
  }
  move(x, y, id) { const w = this.pointers.get(id); if (w === 'left' || w === 'right') { this.pointers.set(id, x < W / 2 ? 'left' : 'right'); this.steer(); } }
  up(x, y, id) { this.pointers.delete(id); this.steer(); }
  cancel() { this.pointers.clear(); this.keys = {}; this.steer(); }
  // again: the key was down all the time, during a pause too
  key(k, on, e, again = false) {
    const m = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowDown: 'brake', s: 'brake', S: 'brake', ' ': 'brake', ArrowUp: 'boost', w: 'boost', W: 'boost', Shift: 'boost' }[k];
    if (!m) return;
    e?.preventDefault?.();
    if (m === 'boost') { if (on && !again) { this.press.boost = this.now; this.r.boost(); } return; }
    if (on && m === 'brake') this.press.brake = this.now;
    this.keys[m] = on; this.steer();
  }
  steer() {
    const has_ = w => this.keys[w] || [...this.pointers.values()].includes(w);
    this.r.steer = (has_('right') ? 1 : 0) - (has_('left') ? 1 : 0);
    this.r.braking = !!has_('brake');
  }
  squish(id) { const q = (this.now - (this.press[id] ?? -9)) / 0.22; return q >= 1 ? 1 : q < 0.25 ? 0.92 : 0.92 + 0.08 * ease.back((q - 0.25) / 0.75); }

  // ---- what the rules tell us
  on(e) {
    const { fx, now } = this, snd = this.app.sound;
    switch (e.type) {
      case 'boost': snd.play('whoosh'); this.boostAt = now; break;
      case 'crash':
        snd.play(e.what === 'dog' ? 'bark' : 'crash'); this.flash = 1; this.bump = 1; fx.shake(13, 0.42);
        fx.pop(t('ride.crash'), W / 2 + e.x * 60, 300, 46, 'red', 1.1);
        for (let i = 0; i < 12; i++) fx.part('star', W / 2 + e.x * 90, 470, (Math.random() - 0.5) * 460, -120 - Math.random() * 260, 0.7, 11, '#ffd34a');
        break;
      case 'pothole': snd.play('pothole'); this.bump = 1; fx.shake(9, 0.3); fx.pop(t('ride.pothole'), W / 2 + e.x * 60, 330, 36, 'red', 1); break;
      case 'dodge': if (this.r.v > 9 && this.r.boosting) snd.play('dodge'); break;
      case 'turn': snd.play('whoosh'); break;
      case 'longWay': snd.play('wrong'); fx.pop(t(e.why === 'turn' ? 'ride.missTurn' : 'ride.missStop'), W / 2, 250, 38, 'red', 1.7); break;
      case 'delivered': {
        snd.play('delivered');
        this.got = { stop: e.stop, at: now, heat: e.heat };
        this.camera();
        project(this.bare ? 372 : 430, cm(e.stop.d + WAIT), Math.round(110 * big(0)));
        const x = clamp(spot.x, 760, 1130), y = clamp(spot.y, 330, 520);
        e.stop.box.forEach((d, i) => fx.fly('dish_' + d, W / 2 + (i - 1) * 60, 640, x + (i - 1) * 40, y, 0.45, 190, 1.7, 0.9, i * 0.09, (a, b) => { fx.sparkle(a, b, 8, 70); snd.play('plop'); }));
        fx.pop(t('pop.delivered'), W / 2, 270, 66, 'green', 1.6, 0.28);
        fx.pop('+' + short(e.pay), W / 2, 336, 40, 'gold', 1.6, 0.5);
        if (e.heat > 80) fx.pop(t('ride.perfect'), W / 2, 388, 30, 'gold', 1.4, 0.7);
        this.coins(e.pay, x, y);
        this.joy = { stop: e.stop, at: now + 0.35 }; fx.heart(x, y - 60, 1.5);
        break;
      }
      case 'over': snd.engine(0, false); if (!e.won) { fx.pop(t('ride.cold'), W / 2, 280, 46, 'red', 2); } break;
    }
  }

  // Six coins fly up, each one is a share of the pay
  coins(pay, x, y) {
    if (this.payOut) return this.payOut(pay, x, y);
    const n = 6, each = Math.round(pay / n), p = this.purse;
    for (let i = 0; i < n; i++) { const part = i === n - 1 ? pay - each * (n - 1) : each; this.fx.fly('coin', x, y, p.coinX, p.coinY, 0.36, 90 + i * 18, 1.3, 0.7, 0.7 + i * 0.07, () => { this.app.sound.play('coin', i); p.coin(part); }); }
  }

  before() { const r = this.r; this.prevX = r.x; this.prevD = r.d; this.prevAt = r.at; this.prevU = r.turning ? r.turning.u : -1; }

  update(dt, part) {
    this.now += dt; this.part = part; if (this.river && !this.app.calm) this.river.now = this.now;
    const r = this.r;
    if (this.size !== stage.resized) this.lay();
    this.fx.update(dt);
    const want = r.over ? 0 : r.vx / R.steerSpeed + (r.turning ? r.turning.dir * Math.sin(r.turning.u * Math.PI) * 1.1 : 0);
    this.lean += (want - this.lean) * Math.min(1, dt * 9);
    this.fov += ((r.boosting ? 585 : 690) - this.fov) * Math.min(1, dt * 5);
    this.bump = Math.max(0, this.bump - dt * 3.4);
    this.flash = Math.max(0, this.flash - dt * 4);
    this.purse.update(dt);
    if (this.started) this.moveTraffic(dt);
    this.app.sound.engine(r.v / R.cruise, this.started && !r.over);
    this.app.sound.market(this.night ? 0.5 : 0.8);
    this.app.music.heat(0.35 + (r.boosting ? 0.5 : 0) + (r.heat < 40 ? 0.2 : 0), 0);
    if (r.boosting && !this.app.calm) this.boostLines = (this.boostLines || 0) + dt;
    if (Math.random() < dt * 0.12 && r.v > 6) this.app.sound.play('horn');
  }

  // Where the camera is, seen from the street you are on.
  camera() {
    const r = this.r, q = this.part || 0;
    const same = this.prevAt === r.at;
    let x = same ? mix(this.prevX, r.x, q) : r.x, d = same ? mix(this.prevD, r.d, q) : r.d, yaw = 0;
    if (r.turning) {
      const u = clamp(this.prevU >= 0 ? mix(this.prevU, r.turning.u, q) : r.turning.u), a = ease.inOut(u) * 0.35 + u * 0.65, th = (a * Math.PI) / 2, dir = r.turning.dir, len = r.seg.len;
      const off = x * dir;
      x = dir * (R.turnRadius - (R.turnRadius - off) * Math.cos(th));
      d = len - R.turnRadius + (R.turnRadius - off) * Math.sin(th);
      yaw = th * dir;
    }
    const v = r.v / R.cruise, shake = this.app.calm ? 0 : 1;
    const bobY = Math.sin(this.now * 11) * 1.1 * v * shake + Math.sin(this.now * 31) * this.bump * 12 * shake;
    aim(x, d, yaw + this.lean * 0.035 * shake, this.fov, 672, 372 + bobY);
  }

  sideThings(seg) {
    let list = this.side.get(seg);
    if (list) return list;
    list = [];
    const rng = makeRng(seg.look + 3);
    for (const s of [-1, 1]) for (let d = -6 + rng() * 4; d < seg.len + 230; d += 4.4 + rng() * 5.4) {
      const all = SIDE_AT[this.place] || SIDE; let pick = rng() * all.reduce((a, q) => a + q[1], 0), name = 'sd_tree';
      for (const [n, w] of all) { pick -= w; if (pick < 0) { name = n; break; } }
      list.push({ d, x: s * (SIDE_X[name] + (rng() - 0.5) * 0.3), name, flip: rng() < 0.5 && name !== 'sd_pole' ? -1 : 1, size: (name === 'sd_tree' ? 0.86 : 1) * (0.94 + rng() * 0.16) });
    }
    for (const q of list) { q.xc = cm(q.x); q.dc = cm(q.d); q.sizeP = Math.round(q.size * 100); }
    this.side.set(seg, list);
    return list;
  }

  // One thing for this picture. Whole centimetres (and size in percent), so nothing has to be thrown away after.
  put(name, x, z, size, up, flip, kind, ref) {
    if (count >= things.length) return;
    if (this.turnTo) { const a = x; x = this.turnTo * z; z = this.cornerAt - this.turnTo * a; }
    const dx = x / 100 - cam.x, dz = z / 100 - cam.z, zc = dx * cam.sin + dz * cam.cos;
    if (zc < 0.7 || zc > 112) return;
    const o = things[count];
    o.z = (Math.round(zc * 256) | 0); o.name = name; o.x = x / 100; o.d = z / 100; o.size = size / 100; o.up = up / 100; o.flip = flip; o.kind = kind; o.ref = ref;
    // Far things first
    let i = count++;
    while (i > 0 && order[i - 1].z < o.z) { order[i] = order[i - 1]; i--; }
    order[i] = o;
  }

  // All things of one street. For the next street, turn = the way you turn to get there.
  gather(seg, main, corner, turn, crossN) {
    const r = this.r, from = main ? cam.z - 2 : WALL + 1, to = main ? cam.z + 112 : 70, st = seg.stop;
    this.turnTo = main ? 0 : turn; this.cornerAt = cm(corner);
    const list = this.sideThings(seg);
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (s.d < from) continue;
      if (s.d > to && s.x > 0) break;
      if (s.d > to || (main && this.inCross(s.d, crossN, WALL + 0.8))) continue;
      if (st && s.x > 0 && s.d > st.d + WAIT - (s.name === 'sd_plant' ? 3 : 17) && s.d < st.d + WAIT + 4) continue;
      this.put(s.name, s.xc, s.dc, s.sizeP, 0, s.flip, 0, null);
    }
    this.putFolks(seg, from, to);
    if (main) this.putTraffic();
    for (let i = 0; i < seg.rows.length; i++) {
      const row = seg.rows[i], away = main ? row.d - r.d : row.d;
      if (away < -9 || away > 82) continue;
      for (let j = 0; j < row.things.length; j++) this.road(row.things[j], row, main);
    }
    if (st && (main || st.d < 80)) {
      const X = this.bare ? 372 : 430;             // half a screen shows less of the sidewalk
      if (st.kind === 'stall') this.put('sd_cart', X + 34, cm(st.d + WAIT), 145, 0, 1, 2, st);
      else this.put(WAITING[st.who][st.done ? 1 : 0], X, cm(st.d + WAIT), Math.round(big(main ? st.d + WAIT - cam.z : 99) * 100), this.hop(st), 1, 2, st);
      if (!st.done) this.put('pin', X, cm(st.d + WAIT - 0.1), 100, 0, 1, 3, st);
    }
    if (seg.turn && main && !r.turning) this.put('arrow_turn', seg.turn * 190, cm(seg.len - 7.5), 170, Math.round(230 + Math.sin(this.now * 5) * 10), seg.turn, 4, null);
  }

  // The one at the door: on tiptoes while waiting, two real jumps when the food is there
  hop(st) {
    if (this.app.calm) return 0;
    if (!st.done) return Math.round(Math.max(0, Math.sin(this.now * 5)) * 3);
    const a = this.joy && this.joy.stop === st ? (this.now - this.joy.at) / 0.42 : 9;
    return a > 0 && a < 2 ? Math.round(Math.sin((a % 1) * Math.PI) * (a < 1 ? 26 : 13)) : 0;
  }

  road(o, row, main) {
    const r = this.r, base = main ? r.d : 0, away = row.d - base, type = o.type;
    let d = row.d, x = o.x, name = ON_ROAD[type], up = 0, flip = 1;
    if (type === 'scooter_red' || type === 'scooter_white') d = base + away * 1.7;
    else if (type === 'driver_back') d = base + away * 0.62;
    else if (type === 'dog') {
      x += o.dir * Math.max(0, clamp(away / 26, -1, 1)) * 3.4;
      if (Math.sin(this.now * 17 + o.look * 9) < 0) name = 'ob_dog_2';
      flip = o.dir > 0 ? -1 : 1;
      up = Math.abs(Math.sin(this.now * 17)) * 0.08;
    }
    if (o.hit) { const k = clamp(-away / 6); up += Math.sin(k * Math.PI) * 0.7; x += Math.sign(x - r.x || 1) * k * 1.4; }
    if (type !== 'pothole' && type !== 'cone') up += Math.abs(Math.sin(this.now * 14 + o.look * 20)) * 0.02;
    this.put(name, cm(x), cm(d), type === 'pothole' ? 125 : 100, cm(up), flip, type === 'pothole' ? 5 : 1, o);
  }

  draw(g) {
    const r = this.r, seg = r.seg, next = r.segments[r.at + 1], night = this.night;
    this.camera();
    // Streets that cut through this one
    let n = 0;
    for (let i = 0; i < seg.crossings.length; i++) if (seg.crossings[i] > cam.z - 20 && n < 8) this.cross[n++] = seg.crossings[i];
    if (seg.turn && n < 9) this.cross[n++] = seg.len;
    const turnAt = seg.turn ? n - 1 : -1;
    if (r.at > 0 && cam.z < 40) this.cross[n++] = 0;
    const lk = this.look;
    lk.left = (seg.look % 37) * 1.7; lk.right = (seg.look % 23) * 2.9; lk.turn = seg.turn; lk.turnAt = turnAt;
    lk.nextLeft = next ? (next.look % 37) * 1.7 : 0; lk.nextRight = next ? (next.look % 23) * 2.9 : 0;

    // Along the river there are no houses on the left
    const here = this.openOf(seg, r.at === 0), then = next && seg.turn ? this.openOf(next, false) : SHUT; lk.a = here.a; lk.b = here.b; lk.nextA = then.b > then.a ? then.a : 1e9;
    const wet = here.b > here.a && cam.z < here.b + 2, wet2 = !!(then.b > then.a && seg.len - cam.z < 60);
    // Near a corner you see past the houses
    this.corner = !!r.turning || Math.abs(cam.yaw) > 0.12 || stage.right > W + 40;
    for (let i = 0; i < n; i++) if (this.cross[i] - cam.z > -14 && this.cross[i] - cam.z < 48) this.corner = true;
    this.wet = wet;
    const roll = this.app.calm ? 0 : -this.lean * 0.026;
    worldTransform(g);
    g.save();
    g.translate(this.fx.shakeX + 672, this.fx.shakeY + 700); g.rotate(roll); g.translate(-672, -700);
    this.sky(g);
    if (wet || wet2) this.river.drawFar(g, cam.left, wet2 || Math.abs(cam.yaw) > 0.05 ? cam.right : cam.cx + 90);
    this.ground(g, n);
    if (wet) { this.river.frame(0, 0); this.river.drawWater(g, here.a, here.b); }
    if (wet2) { this.river.frame(seg.turn, seg.len); this.river.drawWater(g, then.a, then.b); this.river.drawRail(g, then.a, then.b); }        // the houses here cover what you can't see of it
    drawWalls(g, night ? 'facade-night' : 'facade-day', this.cross, n, lk);
    if (wet) { this.river.frame(0, 0); this.river.drawRail(g, here.a, here.b); }
    this.haze_(g);

    count = 0;
    this.gather(seg, true, 0, 0, n);
    if (next && seg.turn && seg.len - cam.z < 60) this.gather(next, false, seg.len, seg.turn, n);
    this.wires(g);
    for (let i = 0; i < count; i++) if (order[i].kind !== 3 && order[i].kind !== 4) this.thing(g, order[i]);
    // Signs you have to see go on top
    for (let i = 0; i < count; i++) if (order[i].kind === 3 || order[i].kind === 4) this.thing(g, order[i]);
    if (night) this.headlight(g);
    g.restore();

    this.speedLines(g);
    if (this.flash > 0) { g.globalAlpha = this.flash * (this.app.calm ? 0.0875 : 0.35); g.fillStyle = '#ff5a30'; g.fillRect(stage.left, stage.top, stage.right - stage.left, stage.bottom - stage.top); g.globalAlpha = 1; }
    this.cockpit(g);
    if (!this.bare) this.hud(g);
    this.fx.drawFlies(g);
    this.fx.drawParts(g, false);
    this.fx.drawPops(g);
    if (this.bare) return;              // two players: signs and buttons stand around the picture
    this.help(g);
    if (stage.oy > 1) this.app.margins(g), worldTransform(g);
  }

  // Worked out once for each street, so nothing moves when you miss a turn and the street gets longer
  openOf(seg, first) { if (!this.river) return SHUT; let o = this.open.get(seg); if (!o) this.open.set(seg, o = opening(seg, first)); return o; }

  sky(g) {
    const art = this.skyArt, x = -cam.yaw * 640 - this.lean * 6, top = cam.hy - 372;
    if (art) {
      // The far end of the city slides sideways when you turn. It repeats, so there is never a hole.
      // On a straight street the houses hide the sides: every one of them is solid up to a certain height, and near you that's higher than the screen.
      const roof = roofLow(this.night ? 'facade-night' : 'facade-day'), up = roof > 0 ? (cam.hy - stage.top + 60) / roof : 1e6, mid = cam.cx - cam.yaw * cam.f, k = art.width / W;
      const from = this.corner || this.wet ? cam.left : Math.max(cam.left, mid - (WALL + cam.x) * up - 40), to = this.corner ? cam.right : Math.min(cam.right, mid + (WALL - cam.x) * up + 40);
      let sx = (x % W + W) % W - W; while (sx > from) sx -= W;
      for (; sx < to; sx += W) {
        const a = Math.max(sx, from), b = Math.min(sx + W, to);
        if (b > a) g.drawImage(art, (a - sx) * k, 0, (b - a) * k, art.height * SKY / 420, a, top - 4, b - a + 1, SKY);
      }
      // Above the picture: tall screens, and the edge that comes up when you lean or bump
      const high = Math.min(0, stage.top) - 50; g.fillStyle = this.night ? '#1f2350' : '#8ccbe8'; g.fillRect(cam.left, high, cam.right - cam.left, top - 2 - high);
    } else {
      g.fillStyle = this.night ? '#2b2c58' : '#a9dcee'; g.fillRect(cam.left, -60, cam.right - cam.left, cam.hy + 60);
    }
  }
  ground(g, n) {
    const night = this.night, wide = cam.right - cam.left, z = cam.z, far = z + 150, near = z - 4;
    g.fillStyle = night ? '#6d6477' : '#d9c7ac';
    if (this.corner) g.fillRect(cam.left, cam.hy, wide, H - cam.hy + 60);
    else g.fillRect(cam.cx - 60, cam.hy, 120, 14);
    g.save(); g.scale(1 / FINE, 1 / FINE);
    if (!this.corner) { g.beginPath(); flat(g, cm(-WALL - 0.3), cm(near), cm(-ROAD + 0.1), cm(far)); flat(g, cm(ROAD - 0.1), cm(near), cm(WALL + 0.3), cm(far)); g.fill(); }
    // Shade along the shopfronts
    g.fillStyle = night ? 'rgba(30,20,50,.35)' : 'rgba(110,72,40,.22)';
    g.beginPath(); if (!(this.look.b > this.look.a && near < this.look.b)) flat(g, cm(-WALL), cm(near), cm(-WALL + 0.9), cm(far)); flat(g, cm(WALL - 0.9), cm(near), cm(WALL), cm(far)); g.fill();
    // Sidewalk tiles
    g.strokeStyle = night ? 'rgba(40,30,60,.5)' : 'rgba(150,112,76,.55)'; g.lineWidth = 1.5 * FINE;
    g.beginPath();
    for (let s = -1; s <= 1; s += 2) {
      for (let x = ROAD + 0.86; x < WALL; x += 0.86) this.line(g, s * x, Math.max(near, z + 0.6), s * x, z + 34);
      this.rungs(g, s, z);
    }
    g.stroke();
    // Road
    g.fillStyle = night ? '#4c4a5c' : '#9b978f';
    g.beginPath(); flat(g, cm(-ROAD), cm(near), cm(ROAD), cm(far));
    for (let i = 0; i < n; i++) flat(g, this.cross[i] > this.look.a && this.cross[i] < this.look.b ? cm(-ROAD) : cm(-80), cm(this.cross[i] - ROAD), cm(80), cm(this.cross[i] + ROAD));
    g.fill();
    this.roadBits(g, z);
    // Where to be for the turn
    const r = this.r, seg = r.seg, left = seg.len - R.turnRadius - z;
    if (seg.turn && !seg.forced && !r.turning && left < 58 && left > -2) {
      const x0 = seg.turn > 0 ? 0.25 : -ROAD + 0.35, x1 = seg.turn > 0 ? ROAD - 0.35 : -0.25;
      g.globalAlpha = 0.3 + 0.12 * Math.sin(this.now * 8);
      g.fillStyle = '#6fdc4a'; g.beginPath(); flat(g, cm(x0), cm(Math.max(near, seg.len - 58)), cm(x1), cm(seg.len - ROAD)); g.fill();
      g.globalAlpha = 0.9; g.fillStyle = '#eaffcf'; g.beginPath();
      for (let k = 0; k < 6; k++) this.chevron(g, (x0 + x1) / 2, seg.len - 10 - k * 8 + ((this.now * 7) % 8), seg.turn);
      g.fill(); g.globalAlpha = 1;
    }
    // The stop zone
    const st = seg.stop;
    if (st && !st.done && st.d - z < 90) {
      g.globalAlpha = 0.34 + 0.14 * Math.sin(this.now * 7);
      g.fillStyle = '#5fe07a'; g.beginPath(); flat(g, cm(-ROAD + 0.3), cm(st.d - R.stopBefore), cm(ROAD - 0.3), cm(st.d + R.stopAfter)); g.fill();
      g.globalAlpha = 0.85; g.fillStyle = '#f0ffe6'; g.beginPath(); flat(g, cm(-ROAD + 0.3), cm(st.d - R.stopBefore), cm(ROAD - 0.3), cm(st.d - R.stopBefore + 0.35)); flat(g, cm(-ROAD + 0.3), cm(st.d + R.stopAfter - 0.35), cm(ROAD - 0.3), cm(st.d + R.stopAfter)); g.fill();
      g.globalAlpha = 1;
    }
    // Middle line and edges
    g.fillStyle = night ? '#d8cda0' : '#fbf6e6';
    g.beginPath();
    for (let k = Math.floor(z / 6); k * 6 < z + 110; k++) { const d = k * 6; if (!this.inCross(d + 1.4, n, ROAD + 1)) flat(g, cm(-0.085), cm(d), cm(0.085), cm(d + 2.8)); }
    g.fill();
    // Curbs, open where streets cross
    g.fillStyle = night ? '#8f869b' : '#f0e4cd'; g.beginPath(); this.curb(g, n, cm(near), cm(far), CURB, CURB - 20); g.fill();
    g.fillStyle = night ? '#3d3850' : '#a5907a'; g.beginPath(); this.curb(g, n, cm(near), cm(far), CURB - 20, CURB - 30); g.fill();
    g.restore();
  }
  inCross(d, n, w) { for (let i = 0; i < n; i++) if (Math.abs(d - this.cross[i]) < w) return true; return false; }
  // Both curbs, with a gap at every side street
  curb(g, n, near, far, x0, x1) {
    const half = cm(ROAD);
    let from = near;
    for (;;) {
      for (let i = 0; i < n; i++) if (Math.abs(from - this.cross[i] * 100) < half) from = Math.round(this.cross[i] * 100) + half;
      let to = far, after = 0;
      for (let i = 0; i < n; i++) { const c = Math.round(this.cross[i] * 100) - half; if (c > from && c < to) { to = c; after = c + half * 2; } }
      if (to > from) { flat(g, x0, from, x1, to); flat(g, -x0, from, -x1, to); }
      if (to < far && this.look.b > this.look.a && to > this.look.a * 100 && to < this.look.b * 100) flat(g, -x0, to, -x1, after);      // no side street into the river
      if (to >= far) return;
      from = after;
    }
  }
  // Things lying on the road: old repairs, tire marks, leaves, drains and manhole covers.
  // Always the same ones on the same street, and they rush by, so you feel the speed.
  roadBits(g, z) {
    const night = this.night, seed = this.r.seg.look, side = ROAD - 0.05;
    // Lighter wheel tracks, all the way down
    g.fillStyle = night ? 'rgba(255,240,225,.035)' : 'rgba(255,252,240,.1)';
    g.beginPath(); for (let x = -2.1; x < 3; x += 1.4) flat(g, cm(x - 0.17), cm(z + 1.4), cm(x + 0.17), cm(z + 70)); g.fill();
    // Repairs with a darker rim
    for (let pass = 0; pass < 2; pass++) {
      g.fillStyle = pass ? (night ? 'rgba(64,60,82,.9)' : 'rgba(139,134,126,.85)') : (night ? 'rgba(28,24,44,.55)' : 'rgba(92,86,80,.5)');
      g.beginPath();
      for (let k = Math.floor(z / 6.5); k * 6.5 < z + 44; k++) {
        const h = hash(k + seed), x = (h - 0.5) * 5.4, d = k * 6.5 + hash(k * 7) * 3, w = 0.8 + h * 1.3, l = 0.6 + hash(k * 3) * 2.2, e = pass * 0.07;
        if (h > 0.2) flat(g, cm(x + e), cm(d + e), cm(x + w - e), cm(d + l - e));
      }
      g.fill();
    }
    // Tire marks and cracks
    g.fillStyle = night ? 'rgba(18,14,30,.34)' : 'rgba(58,52,50,.24)';
    g.beginPath();
    for (let k = Math.floor(z / 11); k * 11 < z + 40; k++) {
      const h = hash(k * 5 + seed), x = (h - 0.5) * 4.6, d = k * 11 + h * 5;
      if (h < 0.55) { flat(g, cm(x), cm(d), cm(x + 0.13), cm(d + 4.4)); flat(g, cm(x + 0.62), cm(d + 0.5), cm(x + 0.75), cm(d + 4.1)); }
      else { flat(g, cm(x), cm(d), cm(x + 1.2), cm(d + 0.07)); flat(g, cm(x + 1.15), cm(d), cm(x + 1.21), cm(d + 1.1)); flat(g, cm(x + 1.2), cm(d + 1), cm(x + 2.1), cm(d + 1.07)); }
    }
    // Drains along the curb
    for (let k = Math.floor(z / 19); k * 19 < z + 48; k++) for (let s = -1; s <= 1; s += 2) { const d = k * 19 + 6 + s * 3; flat(g, cm(s * side), cm(d), cm(s * (side - 0.62)), cm(d + 1.05)); }
    g.fill();
    g.strokeStyle = night ? '#1c1830' : '#575250'; g.lineWidth = (Math.round(FINE * 1.6) | 0);
    g.beginPath();
    for (let k = Math.floor(z / 19); k * 19 < z + 26; k++) for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 6; i++) { const d = k * 19 + 6.12 + s * 3 + i * 0.16; if (d > z + 1) this.line(g, s * side, d, s * (side - 0.62), d); }
    g.stroke();
    // Manhole covers
    for (let k = Math.floor(z / 31); k * 31 < z + 42; k++) {
      const x = (hash(k * 11 + seed) - 0.5) * 3.4;
      if (!project(cm(x), (k * 31 + 14) * 100)) continue;
      const r = (Math.round(spot.s * 0.42 * FINE) | 0), y = (Math.round(r * clamp(EYE / spot.z, 0.02, 0.8)) | 0), X = (Math.round(spot.x * FINE) | 0), Y = (Math.round(spot.y * FINE) | 0);
      g.fillStyle = night ? '#39364a' : '#7d7871'; g.strokeStyle = night ? '#221e34' : '#5e5954'; g.lineWidth = Math.max(8, r >> 4);
      g.beginPath(); g.ellipse(X, Y, r, y, 0, 0, 7); g.fill(); g.stroke();
      if (r > 160) { g.beginPath(); g.ellipse(X, Y, (Math.round(r * 0.66) | 0), (Math.round(y * 0.66) | 0), 0, 0, 7); g.stroke(); }
    }
    // Leaves near the trees and the curb
    for (let c = 0; c < 2; c++) {
      g.fillStyle = c ? (night ? '#6d5a3c' : '#c99a3a') : (night ? '#46604a' : '#7da044');
      g.beginPath();
      for (let k = Math.floor(z / 1.9); k * 1.9 < z + 20; k++) {
        const h = hash(k * 13 + c * 7 + seed), h2 = hash(k * 17 + c);
        if (h2 > 0.5) continue;
        if (!project(cm((h < 0.5 ? -1 : 1) * (ROAD + 0.7 - h2 * 3.4)), cm(k * 1.9 + h))) continue;
        const r = (Math.round(spot.s * 0.075 * FINE) | 0), X = (Math.round(spot.x * FINE) | 0), Y = (Math.round(spot.y * FINE) | 0);
        g.moveTo(X + r, Y); g.ellipse(X, Y, r, Math.max(6, (Math.round(r * 0.42) | 0)), h * 3, 0, 7);
      }
      g.fill();
    }
  }

  // Cross lines of the sidewalk, from the curb to the wall
  rungs(g, s, z) {
    for (let k = Math.ceil((z + 1.2) / 0.86), e = (z + 22) / 0.86; k < e; k++) {
      const dz = k * 0.86 - z, d0 = s * ROAD - cam.x, d1 = s * WALL - cam.x;
      const z0 = d0 * cam.sin + dz * cam.cos, z1 = d1 * cam.sin + dz * cam.cos;
      if (z0 < 0.8 || z1 < 0.8) continue;
      const f0 = (cam.f * FINE) / z0, f1 = (cam.f * FINE) / z1, hy = cam.hy * FINE, cx = cam.cx * FINE;
      g.moveTo((Math.round(cx + (d0 * cam.cos - dz * cam.sin) * f0) | 0), (Math.round(hy + EYE * f0) | 0));
      g.lineTo((Math.round(cx + (d1 * cam.cos - dz * cam.sin) * f1) | 0), (Math.round(hy + EYE * f1) | 0));
    }
  }
  line(g, x0, z0, x1, z1) {
    if (!project(cm(x0), cm(Math.max(z0, cam.z + 0.8)))) return;
    const a = (Math.round(spot.x * FINE) | 0), b = (Math.round(spot.y * FINE) | 0);
    if (!project(cm(x1), cm(Math.max(z1, cam.z + 0.8)))) return;
    g.moveTo(a, b); g.lineTo((Math.round(spot.x * FINE) | 0), (Math.round(spot.y * FINE) | 0));
  }
  chevron(g, x, d, dir) {
    if (d - cam.z < 1.2) return;
    for (let i = 0; i < 6; i++) {
      project(cm(x + CHEVRON[i * 2] * dir), cm(d + CHEVRON[i * 2 + 1]));
      const a = Math.round(spot.x * FINE), b = Math.round(spot.y * FINE);
      if (i) g.lineTo(a, b); else g.moveTo(a, b);
    }
    g.closePath();
  }

  // Warm air far down the street
  haze_(g) {
    if (!this.haze) { const f = g.createRadialGradient(0, 0, 10, 0, 0, 230); const c = this.night ? '150,92,96' : '250,232,190'; f.addColorStop(0, `rgba(${c},.8)`); f.addColorStop(0.35, `rgba(${c},.42)`); f.addColorStop(1, `rgba(${c},0)`); this.haze = f; }
    const x = cam.cx - Math.tan(clamp(cam.yaw, -1.3, 1.3)) * cam.f;
    if (Math.abs(x - 672) > 1100) return;
    g.save(); g.translate(x, cam.hy - 8); g.scale(1, 0.72); g.fillStyle = this.haze; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill(); g.restore();
  }

  wires(g) {
    g.save(); g.scale(1 / FINE, 1 / FINE);
    g.strokeStyle = this.night ? 'rgba(18,14,32,.75)' : 'rgba(52,44,46,.7)';
    // Along both sides, from pole to pole. x and height in centimetres.
    for (let w = 0; w < WIRES.length; w += 2) {
      for (let k = Math.floor(cam.z / 17), e = k + 4; k < e; k++) {
        if (WIRES[w] < 0 && this.look.b > k * 17 + 2 && this.look.a < k * 17 + 15) continue;       // no wires over the river
        const from = k * 1700, near = Math.max(from, cm(cam.z + 1.4));
        this.wire(g, WIRES[w], near, WIRES[w + 1] - (near === from ? 0 : 35), WIRES[w], from + 1700, WIRES[w + 1], 65);
      }
    }
    // One across the street now and then
    for (let k = Math.floor(cam.z / 23) + 1, e = k + 3; k < e; k++) { if (k * 23 > this.look.a && k * 23 < this.look.b) continue; const h = 580 + Math.round(hash(k) * 120); this.wire(g, -560, k * 2300, h, 560, k * 2300 + 500, h + 50, 115); }
    g.restore();
  }
  wire(g, x0, z0, h0, x1, z1, h1, sag) {
    if (!project(x0, z0, h0)) return;
    const ax = fine(spot.x), ay = fine(spot.y);
    g.lineWidth = Math.round(clamp(spot.s * 0.02, 0.8, 4) * FINE);
    if (!project(x1, z1, h1)) return;
    const bx = fine(spot.x), by = fine(spot.y);
    if (!project((x0 + x1) >> 1, (z0 + z1) >> 1, ((h0 + h1) >> 1) - sag)) return;
    g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(fine(spot.x), fine(spot.y), bx, by); g.stroke();
  }

  thing(g, o) {
    if (!project(cm(o.x), cm(o.d))) return;
    const x = spot.x, y = spot.y, s = spot.s;
    if (hidden(x, spot.z)) return;
    if (o.kind !== 5 && o.kind !== 3 && o.kind !== 4) {
      const w = (Math.round((o.name === 'sd_tree' ? 1.5 : o.name === 'sd_pole' ? 0.45 : o.name === 'sd_cart' ? 1.2 : 0.75) * s) | 0);
      if (RIDERS[o.name] && spot.z < 3.8 || PARKED[o.name] && spot.z < 3.3) return;
      g.drawImage(this.shade, (Math.round(x) | 0) - w, (Math.round(y - w * 0.24) | 0), w * 2, Math.max(2, (Math.round(w * 0.48) | 0)));
    }
    if (o.kind === 3) return this.pin(g, o, x, y, s);
    // The riders are made from small pictures, so they fade as they pass instead of filling the screen.
    const near = o.kind === 4 ? clamp((spot.z - 5) / 6) : o.kind === 1 && RIDERS[o.name] ? clamp((spot.z - 3.3) / 1.5) : o.kind === 0 && PARKED[o.name] ? clamp((spot.z - 3.1) / 0.5) : 1;
    stand(g, o, near);
    if (o.kind === 2 && !o.ref.done && s < 260) this.askBubble(g, o, s);
    if (this.night && (o.name === 'sd_cart' || o.name === 'sd_pole' || o.kind === 1 && RIDERS[o.name] && o.name !== 'ob_driver_back')) {
      const h = o.name === 'sd_pole' ? 6 : o.name === 'sd_cart' ? 1.7 : 0.95, r = (o.name === 'sd_pole' ? 1.9 : 1.1) * s;
      g.globalAlpha = 0.55; g.globalCompositeOperation = 'lighter';
      g.drawImage(this.glow, (Math.round(x - r) | 0), (Math.round(y - h * s - r) | 0), (Math.round(r * 2) | 0), (Math.round(r * 2) | 0));
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
  }
  pin(g, o, x, y, s) {
    const size = clamp(s * 1.3, 46, 110), py = y - 1.85 * big(spot.z) * s - Math.sin(this.now * 4) * 5;
    const glow = 0.4 + 0.2 * Math.sin(this.now * 6);
    g.globalAlpha = glow; ring(g, x, py - size * 0.5, size * 0.62, '#8dfb9a', null); g.globalAlpha = 1;
    if (has('pin')) sprite(g, 'pin', x, py, size / piece('pin').lh);
    else { ring(g, x, py - size * 0.6, size * 0.34, '#35b34a', C.line, 3); }
    if (o.ref.d - this.r.d < DROP_FROM) { const word = clamp(size * 0.42, 24, 32); pop(g, t(o.ref.kind === 'stall' ? 'duo.pickUp' : 'ride.drop'), x + size * 0.5 + word * 2.7, py - size * 0.55, word, 'green', 'center'); }
  }
  askBubble(g, o, s) {
    if (s < 26) return;
    const k = clamp(s / 70, 0.5, 1.5), stall = o.ref.kind === 'stall', box_ = stall ? (this.packed && this.packed() ? BOXED : NOTHING) : o.ref.box, w = (box_.length * 46 + 18) * k, h = 52 * k;
    if (!project(cm(o.x), cm(o.d), Math.round(150 * o.size))) return;
    const x = spot.x + 14 * k, y = spot.y - 6;
    box(g, x, y - h, w, h, 13 * k, '#fffdf6', C.line, 2.6);
    g.fillStyle = '#fffdf6'; g.strokeStyle = C.line; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(x + 12 * k, y - 1); g.lineTo(x - 2 * k, y + 13 * k); g.lineTo(x + 28 * k, y - 1); g.stroke(); g.fill();
    box_.forEach((d, i) => spriteFit(g, stall ? d : 'dish_' + d, x + (32 + i * 46) * k, y - h / 2, 42 * k, 40 * k));
  }

  headlight(g) {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3;
    g.drawImage(this.glow, 672 - 340, 410, 680, 260);
    g.globalAlpha = 0.18; g.drawImage(this.glow, 672 - 210, 340, 420, 150);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  speedLines(g) {
    const r = this.r;
    if (this.app.calm) return;
    const k = r.boosting ? 1 : clamp((r.v / R.cruise - 1.02) * 2);
    if (k <= 0) return;
    g.strokeStyle = this.night ? '#ffe9c0' : '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const a = (i * 2.39996) % (Math.PI * 2), q = (this.now * 2.6 + i * 0.137) % 1;
      if (Math.sin(a) > 0.5) continue;
      const r0 = 300 + q * 520, r1 = r0 + 50 + q * 150;
      g.globalAlpha = k * 0.5 * Math.sin(q * Math.PI); g.lineWidth = 1.5 + q * 4;
      g.beginPath(); g.moveTo(672 + Math.cos(a) * r0, 372 + Math.sin(a) * r0 * 0.75); g.lineTo(672 + Math.cos(a) * r1, 372 + Math.sin(a) * r1 * 0.75); g.stroke();
    }
    g.globalAlpha = 1;
  }

  // ---- the scooter you sit on
  cockpit(g) {
    const art = this.bars, b = info.delivery && info.delivery.cockpit, shake = this.app.calm ? 0 : 1;
    const v = this.r.v / R.cruise;
    const jig = (Math.sin(this.now * 47) * 0.7 * v + Math.sin(this.now * 33) * this.bump * 9) * shake;
    g.save();
    g.translate(672, 800 + jig); g.rotate(this.lean * 0.055 * shake); g.translate(-672 + this.lean * 10 * shake, -800);
    if (art && b) {
      g.drawImage(art, b.at[0], b.at[1], b.lw, b.lh);
      // The last row of pixels again, so nothing opens up below when it tilts
      g.drawImage(art, 0, art.height - 2, art.width, 2, b.at[0], b.at[1] + b.lh - 1, b.lw, 46);
      for (let i = 0; i < b.mirrors.length; i++) {
        const m = b.mirrors[i], n = (Math.floor(this.r.travelled * 0.75) + i * 11) % MIRRORS, c = this.mirrorPics, w = c.height;
        g.drawImage(c, n * w, 0, w, w, m.x - m.r - 1, m.y - m.r - 1, m.r * 2 + 2, m.r * 2 + 2);
      }
      this.mapInto(g, b.phone[0], b.phone[1], b.phone[2], b.phone[3], 8, true);
      const n = b.needle, a = ((n.from_deg + (n.to_deg - n.from_deg) * clamp(this.r.v / 22)) * Math.PI) / 180 + (this.app.calm ? 0 : Math.sin(this.now * 40) * 0.012);
      this.pointer(g, n.pivot[0], n.pivot[1], Math.cos(a), Math.sin(a), n.length);
      write(g, KMH[Math.round(this.r.v * 3.6)] || '', b.lcd[0] + b.lcd[2] / 2, b.lcd[1] + b.lcd[3] / 2, 13, '#2c4a2c', 'center', 0, 800);
    } else this.plainCockpit(g);
    g.restore();
  }
  pointer(g, x, y, dx, dy, len) {
    g.lineCap = 'round';
    g.strokeStyle = '#5b1c10'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(x - dx * 5, y - dy * 5); g.lineTo(x + dx * len, y + dy * len); g.stroke();
    g.strokeStyle = '#ff5a36'; g.lineWidth = 3; g.stroke(); ring(g, x, y, 5, '#3a3a3a', '#1d1d1d', 1.6);
  }
  plainCockpit(g) {
    box(g, 520, 560, 310, 230, 70, '#4fa83d', C.line, 5);
    box(g, 330, 640, 240, 40, 20, '#4a4a4a', C.line, 4); box(g, 780, 640, 240, 40, 20, '#4a4a4a', C.line, 4);
    ring(g, 400, 690, 74, '#4fa83d', C.line, 5); ring(g, 946, 690, 74, '#4fa83d', C.line, 5);
    this.mapInto(g, 517, 491, 65, 138, 8, true);
  }
  // Street behind you: two rows of shops and a road, sliding away.
  mirror(g, cx, cy, r, step) {
    const x = cx - r, y = cy - r, w = r * 2;
    g.save(); g.beginPath(); g.arc(cx, cy, r - 1, 0, 7); g.clip();
    g.fillStyle = this.night ? '#33335f' : '#bfe4ee'; g.fillRect(x, y, w, w);
    const M = prepareWalls(this.night ? 'facade-night' : 'facade-day').small, q = (step / MIRRORS) * (M.w - 200);
    for (let i = 0; i < 5; i++) { const k = i / 5, hh = w * (1.7 - k * 1.45), ww = w * 0.09; g.drawImage(M.c, (q + i * 30) % (M.w - 40), 0, 28, M.h, x + i * ww, cy - hh * 0.62, ww + 0.6, hh); g.drawImage(M.c, (q + 110 + i * 30) % (M.w - 40), 0, 28, M.h, x + w - (i + 1) * ww, cy - hh * 0.62, ww + 0.6, hh); }
    g.fillStyle = this.night ? '#4c4a5c' : '#9b978f'; g.beginPath(); g.moveTo(cx - 4, cy + 6); g.lineTo(cx + 4, cy + 6); g.lineTo(cx + r, y + w); g.lineTo(cx - r, y + w); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + w * 0.24, y); g.lineTo(x + w * 0.44, y); g.lineTo(x + w * 0.14, y + w); g.lineTo(x - w * 0.06, y + w); g.closePath(); g.fill();
    g.restore();
  }

  // The live map: where you are, the way to go, the green pin.
  // Drawn 9 times a second into its own picture. That's plenty for a map.
  mapInto(g, x, y, w, h, r, heading) {
    const me = heading ? this.keptPhone : this.keptCorner;
    me.show(g, pixelScale(), Math.floor(this.now * 9 + (heading ? 0.5 : 0)), c => this.drawRoute(c, x, y, w, h, r, heading));
  }
  drawRoute(g, x, y, w, h, r, heading) {
    const ride = this.r, seg = ride.seg, k = heading ? 0.42 : 0.5;
    g.save();
    g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
    // Your place on the map, walking back from the first street
    let mx = 0, mz = 0, dir = 0;
    for (let i = 0; i < ride.at; i++) { const s = ride.segments[i]; mx += Math.sin(dir) * s.len; mz += Math.cos(dir) * s.len; dir += (s.turn * Math.PI) / 2; }
    const bx = mx, bz = mz, bd = dir;
    mx += Math.sin(dir) * ride.d; mz += Math.cos(dir) * ride.d;
    const cx = x + w / 2, cy = y + h * (heading ? 0.74 : 0.62);
    g.translate(cx, cy);
    if (heading) g.rotate(-dir - (ride.turning ? ride.turning.u * ride.turning.dir * Math.PI / 2 : 0));
    // Only the bit of the city that fits in the frame
    const q0 = Math.ceil(heading ? h * 0.8 : Math.max(w, h) * 0.66), sq = 400 / 640;
    const tx = 170 + ((mx * k * 0.6) % 300 + 300) % 300, ty = 170 + ((-mz * k * 0.6) % 300 + 300) % 300;
    g.drawImage(this.map, (tx - q0) * sq, (ty - q0) * sq, q0 * 2 * sq, q0 * 2 * sq, -q0, -q0, q0 * 2, q0 * 2);
    // The way. The line stops at the edge of the map and the pin sits right on its end.
    g.lineJoin = g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0);
    const lim = Math.min(w, h) * (heading ? 0.46 : 0.41);
    let px = bx, pz = bz, d = bd, fx = 0, fy = 0;
    for (let i = ride.at; i < ride.segments.length; i++) {
      const q = ride.segments[i], stop = q.stop && !q.stop.done, len = stop ? q.stop.d : q.len;
      const gx = (px + Math.sin(d) * len - mx) * k, gy = -(pz + Math.cos(d) * len - mz) * k, out = Math.hypot(gx, gy) > lim;
      if (out) {
        // Where this piece crosses the circle
        const vx = gx - fx, vy = gy - fy, A = vx * vx + vy * vy, B = fx * vx + fy * vy, D = Math.max(0, B * B - A * (fx * fx + fy * fy - lim * lim)), u = A > 0 ? clamp((-B + Math.sqrt(D)) / A) : 0;
        fx += vx * u; fy += vy * u;
      } else { fx = gx; fy = gy; }
      g.lineTo(fx, fy);
      if (stop || out) break;
      px += Math.sin(d) * q.len; pz += Math.cos(d) * q.len; d += (q.turn * Math.PI) / 2;
    }
    g.strokeStyle = '#1f7a35'; g.lineWidth = heading ? 7 : 9; g.stroke(); g.strokeStyle = '#4fd06a'; g.lineWidth = heading ? 4 : 5.5; g.stroke();
    this.dropPin(g, fx, fy, heading ? 9 : 13, heading ? dir + (ride.turning ? ride.turning.u * ride.turning.dir * Math.PI / 2 : 0) : 0);
    if (!heading) g.rotate(dir);
    g.fillStyle = '#17953a'; g.strokeStyle = '#fff'; g.lineWidth = 2.4; const z = heading ? 8 : 10;
    if (heading) g.rotate(dir);
    g.beginPath(); g.moveTo(0, -z); g.lineTo(z * 0.75, z * 0.8); g.lineTo(0, z * 0.35); g.lineTo(-z * 0.75, z * 0.8); g.closePath(); g.stroke(); g.fill();
    g.restore();
  }

  dropPin(g, x, y, s, turn) {
    g.save(); g.translate(x, y); if (turn) g.rotate(turn);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * 0.3, -s * 0.7, -s * 0.85, -s * 0.9, -s * 0.85, -s * 1.5); g.arc(0, -s * 1.5, s * 0.85, Math.PI, 0); g.bezierCurveTo(s * 0.85, -s * 0.9, s * 0.3, -s * 0.7, 0, 0); g.closePath();
    g.fillStyle = '#26a344'; g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.stroke(); g.fill();
    ring(g, 0, -s * 1.5, s * 0.36, '#fff', null);
    g.restore();
  }

  // ---- signs and gauges
  hud(g) {
    const r = this.r, next = r.next(), goal = r.goal(), px = pixelScale(), vi = this.app.save.lang === 'vi' ? 1 : 0;
    // Left card
    const heat = Math.round(Math.max(0, r.heat)), sec_ = Math.floor(r.time / 60), low = heat < 35;
    this.keptLeft.show(g, px, sec_ * 512 + heat * 2 + vi, c => this.leftCard(c, sec_, heat));
    this.flame(g, 50, 104, 1.05 * (low && !this.app.calm ? 1 + Math.sin(this.now * 12) * 0.08 : 1), heat);

    // Middle card: who, what, which way
    if (goal) {
      const near = next.type === 'stop', far = Math.round(next.far / 5) * 5, brake = r.brakeNow(), closer = r.creeping && !brake;
      this.keptMid.show(g, px, r.stats.stops * 8192 + far * 16 + (closer ? 8 : 0) + (near ? 4 : 0) + (brake ? 2 : 0) + vi, c => this.midCard(c, goal, near, far, brake ? 'ride.here' : closer ? 'ride.closer' : 'ride.ahead'));
      if (!near) this.arrow(g, W / 2 + 127, 76, next.dir, next.far < 45 && !this.app.calm ? 1 + Math.sin(this.now * 10) * 0.1 : 1);
    }

    this.purse.draw(g);
    for (let i = 0; i < this.buttons.length; i++) hudButton(g, this.buttons[i], this.squish(this.buttons[i].id));

    // Corner map
    if (this.now < 3 || (this.got && this.now - this.got.at > 1.5 && this.now - this.got.at < 3.4)) pop(g, t('ride.go'), 106, 542, 25, 'gold', 'center', 180);
    hudCard(g, 15, 553, 182, 184, 18);
    this.mapInto(g, 23, 561, 166, 168, 10, false);

    this.speedo(g);
    this.pedals(g);
  }
  leftCard(g, s, heat) {
    const r = this.r, low = heat < 35;
    hudCard(g, 14, 9, 334, 130, 18);
    const title = r.endless ? t('hud.endlessRide') : (r.info.n ? r.info.n + '. ' : '') + r.info.title[getLang()];
    write(g, fitName(g, title, r.endless || !r.info.n ? '' : t('level.n', { n: r.info.n }), 18, 248), 86, 30, 18, C.ink, 'left', 248, 800);
    write(g, String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'), 86, 57, 22, C.ink, 'left', 80, 800);
    ring(g, 47, 49, 31, '#8f4213', C.line, 3); ring(g, 47, 46, 31, '#f3913a', C.line, 3); ring(g, 47, 46, 27, null, 'rgba(255,224,176,.8)', 2); ring(g, 47, 47, 22, '#fff8e6', C.line, 2.4);
    g.strokeStyle = C.line; g.lineCap = 'round'; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i < 12; i++) { const b = i * Math.PI / 6; g.moveTo(47 + Math.sin(b) * 15, 47 - Math.cos(b) * 15); g.lineTo(47 + Math.sin(b) * 18, 47 - Math.cos(b) * 18); } g.stroke();
    const a = s * 0.105;
    g.lineWidth = 3.4; g.beginPath(); g.moveTo(47, 47); g.lineTo(47 + Math.sin(a) * 14, 47 - Math.cos(a) * 14); g.moveTo(47, 47); g.lineTo(47 + Math.sin(a / 12) * 9, 47 - Math.cos(a / 12) * 9); g.stroke();
    write(g, t('ride.heat', { n: heat }), 86, 88, 18, low ? C.red : C.ink, 'left', 248, 800);
    this.heatBar(g, 84, 102, 248, 19, heat / 100);
  }
  midCard(g, goal, near, far, word) {
    const w = 344, x = W / 2 - w / 2, many = goal.box.length, room = 238 / many;
    hudCard(g, x, 9, w, 134, 18); g.save(); g.beginPath(); g.roundRect(x + 5.8, 14.8, w - 11.6, 122, 13); g.clip(); g.fillStyle = '#f9dca4'; g.fillRect(x, 14, w, 34); g.fillStyle = 'rgba(122,70,28,.35)'; g.fillRect(x, 47, w, 1.6); g.restore();
    write(g, t('ride.customer', { name: t('person.' + goal.who) }), W / 2, 32, 19, C.ink, 'center', 300, 800);
    goal.box.forEach((d, i) => spriteFit(g, 'dish_' + d, x + 14 + room * (i + 0.5), 96, Math.min(82, room - 8), 72));
    g.strokeStyle = '#e0b878'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 258, 58); g.lineTo(x + 258, 132); g.stroke();
    if (near) spriteFit(g, 'pin', x + 299, 76, 40, 44);
    const now_ = word !== 'ride.ahead', color = word === 'ride.here' ? C.red : '#2f8f3a';
    // A phone has room for one word: how far, or what to do right now
    if (stage.small) { const say = now_ ? t(word) : t('ride.meters', { n: far }), rows = wrap(g, say, 20, 74, 800).length; return void writeLines(g, say, x + 299, rows > 1 ? 103 : 118, 20, color, 'center', 74, 1.06, 800); }
    write(g, t('ride.meters', { n: far }), x + 299, 108, 20, '#2f8f3a', 'center', 72, 800);
    write(g, t(word), x + 299, 127, 14, color, 'center', 70, 800);
  }

  heatBar(g, x, y, w, h, q) {
    if (!this.heatFill) { const f = g.createLinearGradient(x, 0, x + w, 0); f.addColorStop(0, '#6cc04a'); f.addColorStop(0.45, '#f6cf46'); f.addColorStop(0.75, '#f59a30'); f.addColorStop(1, '#e8502c'); this.heatFill = f; }
    box(g, x, y, w, h, h / 2, '#5a3b26', C.dark, 2);
    const fw = (w - 4) * clamp(q);
    if (fw > 3) { g.beginPath(); g.roundRect(x + 2, y + 2, Math.max(fw, h - 4), h - 4, (h - 4) / 2); g.fillStyle = this.heatFill; g.fill(); g.globalAlpha = 0.4; g.beginPath(); g.roundRect(x + 5, y + 4, Math.max(2, fw - 8), 4, 2); g.fillStyle = '#fffbe0'; g.fill(); g.globalAlpha = 1; }
  }
  flame(g, x, y, s, heat) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    const w = this.app.calm ? 0 : Math.sin(this.now * 9) * 1.6;
    const f = (k, c) => { g.beginPath(); g.moveTo(0, 20 * k); g.bezierCurveTo(-19 * k, 20 * k, -20 * k, 0, -9 * k, -8 * k); g.quadraticCurveTo(-7 * k, -2 * k, -3 * k, -3 * k); g.quadraticCurveTo(-6 * k + w, -16 * k, 5 * k + w, -24 * k); g.quadraticCurveTo(5 * k, -13 * k, 11 * k, -8 * k); g.bezierCurveTo(20 * k, 2 * k, 17 * k, 20 * k, 0, 20 * k); g.closePath(); g.fillStyle = c; g.fill(); };
    f(1, heat > 25 ? '#f0562b' : '#8a8f9c'); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke();
    g.translate(0, 7); f(0.6, heat > 25 ? '#ffb52e' : '#b6bcc9'); g.translate(0, 4); f(0.3, heat > 25 ? '#fff0a0' : '#dfe4ee');
    g.restore();
  }
  arrow(g, x, y, dir, s) {
    g.save(); g.translate(x, y); g.scale(dir * s, s); g.lineJoin = 'round';
    const p = () => { g.beginPath(); g.moveTo(-17, 20); g.lineTo(-17, 2); g.quadraticCurveTo(-17, -11, -4, -11); g.lineTo(3, -11); g.lineTo(3, -20); g.lineTo(20, -5.5); g.lineTo(3, 9); g.lineTo(3, 0); g.lineTo(-3, 0); g.quadraticCurveTo(-6, 0, -6, 4); g.lineTo(-6, 20); g.closePath(); };
    p(); g.fillStyle = '#4fb84a'; g.fill(); g.strokeStyle = '#1f6b2c'; g.lineWidth = 3; g.stroke();
    g.restore();
  }
  speedo(g) {
    const x = 1174, y = 652, r = 78, kmh = Math.round(this.r.v * 3.6);
    this.keptDial.show(g, pixelScale(), this.app.save.lang, c => this.dial(c, x, y, r));
    const a = mix(-2.3, 2.3, clamp(this.r.v * 3.6 / 80));
    g.strokeStyle = '#ff5a36'; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * (r - 22), y - Math.cos(a) * (r - 22)); g.stroke(); ring(g, x, y, 8, '#9aa0aa', '#23272f', 2.4);
    write(g, KMH[kmh] || '99', x, y + 34, 27, '#fff', 'center', 0, 800);
  }
  dial(g, x, y, r) {
    ring(g, x + 2, y + 5, r, 'rgba(40,20,10,.35)', null); ring(g, x, y, r, '#8d929c', C.dark, 3); ring(g, x, y, r - 8, '#3a4150', '#23272f', 2.4);
    g.lineCap = 'butt';
    for (let i = 0; i <= 16; i++) { const a = mix(-2.3, 2.3, i / 16), big = i % 4 === 0; g.strokeStyle = i > 12 ? '#ff7a5c' : '#eef1f6'; g.lineWidth = big ? 3.4 : 1.8; g.beginPath(); g.moveTo(x + Math.sin(a) * (r - 14), y - Math.cos(a) * (r - 14)); g.lineTo(x + Math.sin(a) * (r - (big ? 25 : 20)), y - Math.cos(a) * (r - (big ? 25 : 20))); g.stroke(); }
    for (let i = 0; i <= 4; i++) { const a = mix(-2.3, 2.3, i / 4); write(g, SPEEDS[i], x + Math.sin(a) * (r - 34), y - Math.cos(a) * (r - 34), 13, i > 3 ? '#ff9a80' : '#eef1f6', 'center', 0, 700); }
    write(g, t('ride.speed'), x, y + 54, 13, '#dfe4ee', 'center', 0, 700);
    // Fuel, just for the look: arc, ticks, needle and a little pump
    const fx = 1286, fy = 600, fr = 33;
    ring(g, fx + 1, fy + 4, fr, 'rgba(40,20,10,.35)', null); ring(g, fx, fy, fr, '#8d929c', C.dark, 3); ring(g, fx, fy, fr - 5, '#3a4150', '#23272f', 2);
    const arc = (a0, a1, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); g.arc(fx, fy + 5, 21, a0, a1); g.stroke(); };
    arc(-Math.PI * 0.9, -Math.PI * 0.1, '#eef1f6', 2); arc(-Math.PI * 0.9, -Math.PI * 0.72, '#ff5a36', 3.4);
    g.strokeStyle = '#eef1f6'; g.beginPath();
    for (let i = 0; i <= 4; i++) { const a = -Math.PI * (0.9 - i * 0.2), q = i % 2 ? 17 : 14.5; g.moveTo(fx + Math.cos(a) * 21, fy + 5 + Math.sin(a) * 21); g.lineTo(fx + Math.cos(a) * q, fy + 5 + Math.sin(a) * q); }
    g.lineWidth = 2; g.stroke();
    write(g, 'E', fx - 17, fy + 9, 11, '#ff8a70', 'center', 0, 800); write(g, 'F', fx + 17, fy + 9, 11, '#eef1f6', 'center', 0, 800);
    g.strokeStyle = '#ff5a36'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, fy + 5); g.lineTo(fx + 9, fy - 9); g.stroke(); ring(g, fx, fy + 5, 3.6, '#9aa0aa', '#23272f', 1.6);
    g.fillStyle = '#eef1f6'; g.beginPath(); g.roundRect(fx - 5, fy + 13, 7, 10, 1.5); g.fill(); g.fillStyle = '#3a4150'; g.fillRect(fx - 3.6, fy + 14.6, 4.2, 3);
    g.strokeStyle = '#eef1f6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx + 2, fy + 17); g.quadraticCurveTo(fx + 5.4, fy + 17, fx + 5, fy + 21); g.stroke();
  }
  // Boost and brake. The faces are kept, only the size and the charge ring move.
  pedals(g) {
    const r = this.r, px = pixelScale(), vi = this.app.save.lang === 'vi' ? 4 : 0, calm = this.app.calm;
    const b = this.boostB, on = r.charge >= 1 || r.boosting > 0;
    this.pedal(g, b, this.squish('boost') * (on && !calm ? 1 + Math.sin(this.now * 5) * 0.02 : 1), () => this.keptBoost.show(g, px, vi + (on ? 1 : 0), c => {
      ring(c, 0, 5, b.r, '#23602c', C.dark, 3); ring(c, 0, 0, b.r, on ? '#4fc25a' : '#7e9a80', C.dark, 3.4); shine(c, b.r, '#d6ffd2');
      icon(c, 'wind', 0, -11, 40, '#fff'); write(c, t('ride.boost'), 0, 17, 18, '#fff', 'center', b.r * 1.76, 800, '#1f5a28', 4);
    }));
    if (!on) { g.strokeStyle = '#eaffb8'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(b.x, b.y, b.r + 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r.charge); g.stroke(); }
    const k = this.brakeB, hurry = r.brakeNow() && !r.handing;
    if (hurry) { g.globalAlpha = 0.45 + 0.25 * Math.sin(this.now * 12); ring(g, k.x, k.y, k.r + 13, '#ffe27a', null); g.globalAlpha = 1; }
    this.pedal(g, k, (r.braking ? 0.92 : this.squish('brake')) * (hurry && !calm ? 1 + Math.sin(this.now * 12) * 0.05 : 1), () => this.keptBrake.show(g, px, vi + (r.braking ? 1 : 0), c => {
      ring(c, 0, 5, k.r, '#8c1d10', C.dark, 3); ring(c, 0, 0, k.r, r.braking ? '#c93a22' : '#ee5a3a', C.dark, 3.4); shine(c, k.r, '#ffd9c8');
      write(c, t('ride.brake'), 0, 1, 22, '#fff', 'center', k.r * 1.7, 800, '#7a1a0c', 5);
    }));
  }
  pedal(g, b, s, draw) { g.save(); g.translate(b.x, b.y); if (s !== 1) g.scale(s, s); draw(); g.restore(); }

  // First ride: show how
  help(g) {
    const r = this.r;
    if (r.over) return;
    const next = r.next();
    let line = null;
    if (r.creeping && !r.handing) line = r.brakeNow() ? 'ride.howBrake' : 'ride.howCloser';
    else if (this.app.save.learned.ride) return;
    else if (this.now < 7.5 && r.at === 0) { line = 'ride.howSteer'; const a = 0.55 + 0.3 * Math.sin(this.now * 6); g.globalAlpha = a; for (const [x, i] of [[250, 'left'], [1094, 'right']]) { ring(g, x, 360, 48, C.cream, C.line, 4); icon(g, i, x, 360, 52, C.ink); } g.globalAlpha = 1; }
    else if (next.type === 'stop' && next.far < 70 && !r.handing) line = r.brakeNow() ? 'ride.howBrake' : 'ride.ready';
    else if (next.type === 'turn' && next.dir && next.far < 60 && !r.turning) line = next.dir > 0 ? 'ride.keepRight' : 'ride.keepLeft';
    if (!line) return;
    const w = Math.max(200, t(line).length * 10.6 + 44);
    box(g, W / 2 - w / 2 + 2, 170, w, 46, 23, 'rgba(48,22,8,.35)', null); box(g, W / 2 - w / 2, 165, w, 46, 23, C.cream, C.line, 3);
    write(g, t(line), W / 2, 187, 24, C.ink, 'center', w - 30, 800);
  }
}

function shine(g, r, color) { g.globalAlpha = 0.5; g.beginPath(); g.ellipse(0, -r * 0.5, r * 0.6, r * 0.25, 0, 0, 7); g.fillStyle = color; g.fill(); g.globalAlpha = 1; }
const RIDERS = { ob_scooter_red: 1, ob_scooter_white: 1, ob_driver_back: 1 }, PARKED = { sd_parked: 1, sd_parked_red: 1, sd_cart: 1, sd_table: 1 };
const BOXED = ['thermal_box'], NOTHING = ['chef'];
const WIRES = [-490, 640, -510, 600, 490, 660, 510, 610];
const fine = v => (Math.round(v * FINE) | 0);
const CHEVRON = [-0.55, -0.9, 0.25, 0, -0.55, 0.9, 0.05, 0.9, 0.85, 0, 0.05, -0.9];
const CURB = cm(ROAD + 0.12);
const SPEEDS = ['0', '20', '40', '60', '80'];
const KMH = Array.from({ length: 140 }, (_, i) => String(i));
// Steady random numbers for things that lie around: same place, same number
const HASH = new Float32Array(4096);
for (let i = 0; i < 4096; i++) { let x = Math.imul(i ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; HASH[i] = (x >>> 0) / 4294967296; }
const hash = n => HASH[n & 4095];
Object.assign(RideView.prototype, Traffic);
