// Draws two players on one screen: the cook's counter with three boxes, the ride with big buttons, and one pot in the middle.
import { stage, worldTransform } from './stage.js';
import { spriteFit, has, holdFit } from './sprites.js';
import { C, write, box, ring, bar, plate, icon, ease, clamp, mix, Kept } from './draw.js';
import { Fx, glow } from './fx.js';
import { KitchenView } from './kitchen-view.js';
import { RideView } from './ride-view.js';
import { hudButton } from './hud.js';
import { Purse } from './purse.js';
import { goalBar } from './show.js';
import { layoutOf, look, back, foldOf, unfold, spotIn, FAR } from './split.js';
import { t, money, getLang } from '../data/text.js';

const CLOSING = 0.35, HOP = 0.56, FIVE = 0.95;      // seconds: a box closes, hops to the scooter, and two hands meet
const PACK = { w: 176, h: 128 };                    // the closed box, in world units

export class DuoView {
  constructor(app, d) {
    this.app = app; this.d = d; this.now = 0; this.closing = 0;
    this.fx = new Fx(app.calm);
    this.landed = 0; this.purse = new Purse(app, { sparkle: () => { const b = this.barAt(); this.fx.sparkle(b[0], b[1], 14, 120); } }, d.goals);
    this.lidAt = [-9, -9, -9]; this.newAt = [0, 0.15, 0.3]; this.press = {}; this.owner = new Map(); this.waitAt = -9; this.loadAt = -9; 
    this.hops = Array.from({ length: 3 }, () => ({ on: false, t: 0.5, x: 0.5, y: 0.5 })); this.gone = [false, false, false]; this.fiveAt = -9; this.fiveDue = false;
    this.teach = app.save.duo.every(n => !n); this.taught = -9; this.given = 0;          // the first round shows both what to do
    this.palmA = palm('#ffffff', '#d9dfe6', '#f2c094'); this.palmB = palm('#3f8f45', '#2c6a33', '#2f7a38');      // the cook's hand and the rider's glove
    this.stepCook = () => this.cook.update(this.dt); this.stepRide = () => this.ride.update(this.dt, this.part);
    this.pauseB = { id: 'pause', icon: 'pause', x: 0, y: 0, s: 48 };
    this.lay();
  }

  // ---- where everything goes
  lay() {
    const l = this.l = layoutOf(stage.cssW, stage.cssH); this.size = stage.resized;
    const px = Math.max(l.cook.s, l.ride.s) * stage.dpr; holdFit(px);
    const c = l.cook, r = l.ride;
    this.inCook(0, () => { if (!this.cook) this.cook = new KitchenView(this.app, this.d.k); });
    this.inRide(() => { if (!this.ride) this.ride = new RideView(this.app, this.d.r); });
    const v = this.cook, fold = foldOf(c); v.folded = true; v.fx.fold = fold;
    // Tap spots in panel units, for the teaching words
    const zones = {}; for (const n in v.zones) if (!n.startsWith('seat') && n !== 'trash') zones[n] = spotIn(c, v.zones[n]);
    zones.trash = [c.bin.x, c.bin.y, c.bin.w, c.bin.h]; v.panel = { w: c.pw, h: c.ph, zones, fold };
    this.ride.bare = true; this.ride.packed = () => this.d.packed.length; this.ride.payOut = (pay, x, y) => this.coins(pay, x, y);
    const k = Math.max(44, 48 * l.u); this.pauseB.s = k; this.pauseB.x = stage.cssW - k / 2 - 8 * l.u; this.pauseB.y = l.strip / 2; this.pauseB.kept = null;
    this.keptSeats = c.seats.map(b => new Kept(0, 0, Math.ceil(b.w), Math.ceil(b.h)));
    this.keptBin = new Kept(0, 0, c.bin.w, c.bin.h); this.keptCan = new Kept(-40, -84, 80, 88); this.keptPack = new Kept(-PACK.w / 2 - 4, -PACK.h / 2 - 4, PACK.w + 8, PACK.h + 8);
    const f0 = c.frame, r0 = c.rows, hole = (q, x, y, w, h) => q.roundRect(x, y, w, h, 13);
    this.wood = new Path2D(); this.wood.roundRect(f0.x, f0.y, f0.w, f0.h, 20); for (const r of r0) hole(this.wood, r.px, r.py, r.w, r.h); hole(this.wood, c.bin.x, c.bin.y, c.bin.w, c.bin.h);
    this.shine = new Path2D(); this.shine.moveTo(f0.x + 18, f0.y + 3.5); this.shine.lineTo(f0.x + f0.w - 18, f0.y + 3.5); this.shine.moveTo(f0.x + 18, r0[1].py - 7); this.shine.lineTo(f0.x + f0.w - 18, r0[1].py - 7);
    this.keptStrip = new Kept(0, 0, stage.cssW, l.strip + 2); this.keptPot = new Kept(-110 * l.u, -20 * l.u, 220 * l.u, 40 * l.u);
    const f = r.info; this.keptInfo = new Kept(f.x - 3, f.y - 3, f.w + 6, f.h + 6);
    for (const b of r.buttons) { const k = () => new Kept(-b.w / 2 - 3, -b.h / 2 - 3, b.w + 6, b.h + 6); b.face = k(); b.full = b.id === 'boost' ? k() : null; b.paint = c => this.face(c, b, b.id === 'boost' ? 'gray' : b.id === 'brake' ? 'red' : 'orange'); b.paintFull = c => this.face(c, b, 'green'); }
  }
  inCook(i, fn) { const c = this.l.cook, r = c.rows[i]; look(r.ox, r.oy, c.s, c.x, c.y, c.w, c.h, 1); try { fn(); } finally { back(); } }
  inRide(fn) { const r = this.l.ride, p = r.pic; look(r.ox, r.oy, r.s, p.x, p.y, p.w, p.h, 2); try { fn(); } finally { back(); } }
  // The middle of the goal bar, in css pixels
  barAt() { const a = this.barMid || (this.barMid = [0, 0]); a[0] = stage.cssW / 2; a[1] = this.l.strip / 2; return a; }
  seatMid(i) { const c = this.l.cook, b = c.seats[i]; return [c.x + (b.x + b.w / 2) * c.s, c.y + (b.y + b.h * 0.52) * c.s]; }
  // Where the boxes land: on the seat of the scooter
  scooter() { const p = this.l.ride.pic; return [p.x + p.w / 2, p.y + p.h * 0.84]; }

  // ---- what the rules tell us
  onCook(e) {
    if (e.type === 'arrive') { this.newAt[e.seat] = this.now + 0.1; this.lidAt[e.seat] = -9; this.gone[e.seat] = false; }
    if (e.type !== 'over' && e.type !== 'goal') this.inCook(0, () => this.cook.on(e));
  }
  onRide(e) { if (e.type !== 'over') this.inRide(() => this.ride.on(e)); }
  on(e) {
    const snd = this.app.sound, l = this.l;
    if (e.type === 'packed') { this.lidAt[e.seat] = this.now + 0.3; snd.play('stamp'); const [x, y] = this.seatMid(e.seat); this.fx.sparkle(x, y, 8, 90 * l.u); }
    else if (e.type === 'waiting') { if (e.on) { this.waitAt = this.now; snd.play('hmm'); } else this.loadAt = this.now; }
    else if (e.type === 'picked') { this.hopAll(); this.fiveDue = true; this.loadAt = this.now; }
    else if (e.type === 'handed') { this.given++; if (this.given === 1) this.taught = this.now; }
  }
  // Every packed box jumps over the line to the scooter. It starts while the rider loads up, so nobody waits for it.
  hopAll() {
    const d = this.d; let n = 0;
    for (let i = 0; i < 3; i++) { const c = d.k.seats[i]; if (this.gone[i] || !c || c.state !== 'packed' || (d.loading <= 0 && !d.load.some(b => b.id === c.id))) continue; const at = this.seatMid(i), h = this.hops[i]; this.gone[i] = true; h.on = true; h.t = -0.13 * n++; h.x = at[0]; h.y = at[1]; }
    if (n) this.app.sound.play('whoosh');
  }
  moveHops(dt) {
    let busy = false;
    for (let i = 0; i < 3; i++) {
      const h = this.hops[i]; if (!h.on) continue; h.t += dt; busy = true;
      if (h.t >= HOP) { h.on = false; const at = this.scooter(); this.app.sound.play('land'); this.fx.puff(at[0], at[1], 8); if (!this.app.calm) this.ride.bump = 0.5; }
    }
    if (this.fiveDue && !busy) { this.fiveDue = false; this.fiveAt = this.now; this.clapped = false; }
    if (!this.clapped && this.now - this.fiveAt > 0.17 && this.now - this.fiveAt < 1) {
      this.clapped = true; const at = this.fiveSpot(), u = this.l.u; this.app.sound.play('perfect'); this.fx.sparkle(at[0], at[1] - 20 * u, 12, 120 * u);
      this.fx.part('art', at[0] - 46 * u, at[1] - 40 * u, -26, -64, 1.2, 1.5 * u, '', 'fx_heart'); this.fx.part('art', at[0] + 46 * u, at[1] - 40 * u, 26, -64, 1.2, 1.5 * u, '', 'fx_heart');
      this.fx.pop(t('duo.go'), at[0], at[1] + 74 * u, 30 * u, 'gold', 0.95, 0, 14);
    }
  }
  // On the line between the two halves
  fiveSpot() { const l = this.l, a = this.fiveMid || (this.fiveMid = [0.5, 0.5]); a[0] = l.tall ? stage.cssW / 2 : l.ride.x - l.gap / 2; a[1] = l.tall ? l.ride.y - l.gap / 2 : l.strip + (stage.cssH - l.strip) * 0.4; return a; }
  // Coins fly from the door to the pot in the middle
  coins(pay, x, y) {
    const r = this.l.ride, n = 6, each = Math.round(pay / n), at = this.barAt(), X = r.ox + x * r.s, Y = r.oy + y * r.s;
    for (let i = 0; i < n; i++) { const part = i === n - 1 ? pay - each * (n - 1) : each; this.fx.fly('coin', X, Y, at[0], at[1], 0.5, (50 + i * 12) * this.l.u, 1.1 * this.l.u, 0.8 * this.l.u, 0.7 + i * 0.07, () => { this.app.sound.play('coin', i); this.purse.coin(part); this.landed += part; }, 0, 'coin'); }
  }

  before() { this.ride.before(); }
  update(dt, part) {
    this.now += dt;
    if (this.size !== stage.resized) { this.lay(); }
    const { d } = this;
    this.seatOf = this.seatOf || {}; for (let i = 0; i < d.k.seats.length; i++) if (d.k.seats[i]) this.seatOf[d.k.seats[i].id] = i;
    this.dt = dt; this.part = part; this.inRide(this.stepRide); this.inCook(0, this.stepCook);
    if (d.loading > 0) this.hopAll();
    this.moveHops(dt); this.fx.update(dt);
    // Food in the bin comes out of the pot too. Once every coin has landed, the pot says exactly what the rules say.
    const has = d.money; if (this.purse.target > has || (this.landed >= d.earned && this.purse.target !== has)) this.purse.target = has;
    this.purse.update(dt);
  }

  // ---- fingers
  down(cx, cy, id) {
    const l = this.l, b = this.pauseB;
    if (cy < l.strip) { if (Math.abs(cx - b.x) < b.s / 2 + 6) { this.press.pause = this.now; this.app.sound.play('tap'); this.app.hudButton('pause'); } return; }
    const c = l.cook, inside = cx >= c.x && cx < c.x + c.w && cy >= c.y && cy < c.y + c.h;
    if (inside) { this.owner.set(id, 'cook'); const at = unfold(c, cx, cy), x = at[0], y = at[1]; this.hold(cx, cy); this.inCook(0, () => this.cook.down(x, y, id)); return; }
    this.owner.set(id, 'ride');
    const what = this.rideSpot(cx, cy); if (!what) return;
    this.press[what] = this.now;
    if (what === 'boost') { this.app.sound.play('tap'); this.d.r.boost(); } else if (what === 'brake') this.app.sound.play('tap');
    this.ride.pointers.set(id, what); this.ride.steer();
  }
  // A big button, or the left or right side of the picture
  rideSpot(cx, cy) {
    const r = this.l.ride; for (const b of r.buttons) if (Math.abs(cx - b.x) <= b.w / 2 + 4 && Math.abs(cy - b.y) <= b.h / 2 + 4) return b.id;
    if (cy < r.pic.y + r.pic.h) return cx < r.pic.x + r.pic.w / 2 ? 'left' : 'right';
    return null;
  }
  hold(cx, cy) { const c = this.l.cook, a = this.cook.grabAt || (this.cook.grabAt = [0, 0]); a[0] = (cx - c.x) / c.s; a[1] = (cy - c.y) / c.s; }
  move(cx, cy, id) {
    const who = this.owner.get(id);
    if (who === 'cook') { this.hold(cx, cy); const at = unfold(this.l.cook, cx, cy), x = at[0], y = at[1]; this.inCook(0, () => this.cook.move(x, y, id)); }
    else if (who === 'ride') { const was = this.ride.pointers.get(id), now = this.rideSpot(cx, cy); if ((was === 'left' || was === 'right') && (now === 'left' || now === 'right') && now !== was) { this.ride.pointers.set(id, now); this.ride.steer(); } }
  }
  up(cx, cy, id) {
    const who = this.owner.get(id); this.owner.delete(id);
    if (who === 'cook') { const at = unfold(this.l.cook, cx, cy), x = at[0], y = at[1]; this.inCook(0, () => this.cook.up(x, y, id)); } else if (who === 'ride') { this.ride.pointers.delete(id); this.ride.steer(); }
  }
  cancel() { this.owner.clear(); this.cook.cancel(); this.ride.cancel(); }
  key(k, on, e, again) { this.ride.key(k, on, e, again); if (on) this.press[{ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'boost', ArrowDown: 'brake', ' ': 'brake' }[k] || k] = this.now; }
  relabel() { this.inCook(0, () => this.cook.relabel()); this.keptStrip.key = this.keptPot.key = this.keptInfo.key = null; for (const b of this.l.ride.buttons) { b.face.key = null; if (b.full) b.full.key = null; } for (const s of this.keptSeats) s.key = null; }

  // ---- every picture
  draw(g) {
    if (this.size !== stage.resized) this.lay();
    const l = this.l, dpr = stage.dpr;
    // No color under it all: the two halves, the strip and the beam cover every pixel, test/page/duo.py looks
    this.drawCook(g); this.drawRide(g); this.drawStrip(g);
    // Over both halves
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawHops(g); this.drawFive(g); this.fx.drawFlies(g); this.fx.drawParts(g, false); this.fx.drawPops(g);
    this.drawEnd(g);
  }
  clip(g, x, y, w, h) { const k = stage.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(h * k)); g.clip(); }

  drawCook(g) {
    const c = this.l.cook, v = this.cook, s = c.s * stage.dpr;
    // The wall behind the boxes
    g.setTransform(s, 0, 0, s, c.x * stage.dpr, c.y * stage.dpr);
    g.fillStyle = '#7b4526'; g.fillRect(0, 0, c.pw, c.ph); g.fillStyle = 'rgba(255,214,160,.10)'; for (let y = 0; y < c.ph; y += 46) g.fillRect(0, y, c.pw, 2);
    for (let i = 0; i < c.rows.length; i++) {
      const r = c.rows[i]; g.save(); this.clip(g, c.x + r.px * c.s, c.y + r.py * c.s, r.w * c.s, r.h * c.s);
      look(r.ox, r.oy, c.s, c.x, c.y, c.w, c.h, 1); worldTransform(g); v.drawCounter(g); back(); g.restore();
    }
    g.save(); this.clip(g, c.x, c.y, c.w, c.h);
    g.setTransform(s, 0, 0, s, c.x * stage.dpr, c.y * stage.dpr);
    this.drawBin(g, c.bin);
    g.lineWidth = 3; g.strokeStyle = C.line; g.fillStyle = '#c98d48'; g.fill(this.wood, 'evenodd'); g.stroke(this.wood); g.lineWidth = 2; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,232,190,.7)'; g.stroke(this.shine);
    for (let i = 0; i < c.seats.length; i++) this.drawBox(g, i);
    look(c.rows[0].ox, c.rows[0].oy, c.s, c.x, c.y, c.w, c.h, 1);
    g.translate(-FAR, 0); v.fx.drawParts(g, true); v.fx.drawFlies(g); v.fx.drawParts(g, false); v.fx.drawPops(g); g.translate(FAR, 0);
    v.drawGrab(g); v.drawHint(g);
    back(); if (this.teach) this.teachCook(g); g.restore();
  }

  // The cubby in the corner of the frame: flat boxes on a shelf, and the bin under it
  drawBin(g, b) {
    const v = this.cook, on = !!(this.d.k.selected || v.grab), kick = clamp((v.now - (v.pressed.trash ?? -9)) / 0.3), s = kick < 1 ? 1 + 0.12 * Math.sin(kick * Math.PI) : on && !this.app.calm ? 1 + 0.03 * Math.sin(this.now * 8) : 1;
    g.translate(b.x, b.y); this.keptBin.show(g, this.l.cook.s * stage.dpr, 1, this.paintCubby || (this.paintCubby = c => this.cubby(c, this.l.cook.bin)));
    if (on) glow(g, b.w / 2, b.h - 60, 50, 60, 0.55 + 0.2 * Math.sin(this.now * 6));
    g.translate(b.w / 2, b.h - 9); if (s !== 1) g.scale(s, 2 - s); this.keptCan.show(g, this.l.cook.s * stage.dpr, getLang() === 'vi' ? 1 : 0, this.paintCan || (this.paintCan = c => can(c))); if (s !== 1) g.scale(1 / s, 1 / (2 - s)); g.translate(-b.w / 2, -b.h + 9);
    if (on) v.arrow(g, b.w / 2, b.h - 104 + (this.app.calm ? 0 : Math.sin(this.now * 8) * 3), '#ff9a5c', 0.8);
    g.translate(-b.x, -b.y);
  }
  cubby(g, b) {
    g.fillStyle = '#5a3420'; g.fillRect(0, 0, b.w, b.h); g.fillStyle = '#6b4027'; g.fillRect(0, 0, b.w, 10); g.fillStyle = 'rgba(30,12,4,.28)'; g.fillRect(0, 0, 9, b.h); g.fillRect(0, b.h - 12, b.w, 12);
    // Flat boxes that wait to be folded, with a string around them
    const y = 116; g.fillStyle = 'rgba(30,12,4,.35)'; g.fillRect(0, y + 8, b.w, 9);
    for (let i = 0; i < 6; i++) box(g, 13 + (i % 2) * 3, y - 11 - i * 11, b.w - 29, 11, 3, i % 2 ? '#d9a35d' : '#e3b271', C.line, 2.2);
    g.strokeStyle = '#d8452f'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.w / 2, y); g.lineTo(b.w / 2, y - 66); g.stroke(); g.beginPath(); g.ellipse(b.w / 2 - 8, y - 71, 8, 5, 0.4, 0, 7); g.ellipse(b.w / 2 + 8, y - 71, 8, 5, -0.4, 0, 7); g.stroke();
    box(g, -6, y, b.w + 12, 9, 2, '#c98d48', C.line, 2.4);
  }

  // One takeaway box: the slip says what's still to cook, the cardboard shows what is in
  drawBox(g, i) {
    const b = this.l.cook.seats[i], c = this.gone[i] ? null : this.d.k.seats[i], age = this.now - this.newAt[i], q = ease.back(clamp(age / 0.3)), shut = clamp((this.now - this.lidAt[i]) / CLOSING), packed = !!c && c.state === 'packed';
    const kind = this.wantOf(), glow_ = c && !packed && kind && c.orders.some(o => o.kind === kind && !o.served);
    g.save(); g.translate(b.x + b.w / 2, b.y + b.h / 2); if (c && q < 1) g.scale(0.8 + 0.2 * q, 0.8 + 0.2 * q); g.translate(-b.w / 2, -b.h / 2);
    if (glow_) { g.globalAlpha = this.app.calm ? 0.9 : 0.6 + 0.35 * Math.sin(this.now * 8); box(g, -5, -5, b.w + 10, b.h + 10, 20, '#ffe27a', null); g.globalAlpha = 1; }
    const boxed = packed && shut > 0;
    let key = c ? c.id * 64 + (boxed ? 32 : 0) + (getLang() === 'vi' ? 1000000 : 0) : -1; if (c && !boxed) for (let j = 0; j < c.orders.length; j++) if (c.orders[j].served) key += 1 << j;
    this.boxOf = c; this.boxAt = b; this.boxShut = boxed;
    this.keptSeats[i].show(g, this.l.cook.s * stage.dpr, key, this.paintBox || (this.paintBox = q => this.boxCard(q, this.boxOf, this.boxAt, this.boxShut)));
    if (boxed) {
      // Closed: the box comes up to the middle of the slip and can't wait
      const e = ease.back(shut), k = Math.min(1.25, (b.w - 26) / PACK.w, (b.h - 50) / PACK.h) * (0.55 + 0.45 * e), hop = this.app.calm || shut < 1 ? 0 : Math.abs(Math.sin(this.now * 4.4 + i)) * 6, flat = hop && hop < 1 ? 1.03 : 1;
      this.pack(g, b.w / 2, mix(b.h - 34, 24 + (b.h - 24) / 2, e) - hop, k * flat, k * (2 - flat), this.l.cook.s * stage.dpr);
    }
    if (glow_) this.cook.arrow(g, b.w / 2, 4 + (this.app.calm ? 0 : Math.sin(this.now * 8) * 4), '#ffd257', 0.8);
    g.restore();
  }
  pack(g, x, y, sx, sy, px, turn = 0) { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(sx, sy); this.keptPack.show(g, px, getLang() === 'vi' ? 1 : 0, this.paintPack || (this.paintPack = c => closedBox(c))); g.restore(); }
  wantOf() { const v = this.cook, k = this.d.k, at = v.grab ? v.grab.spot : k.selected, d = at && k.dishAt(at); return d ? d.kind : null; }
  boxCard(g, c, b, shut) {
    const w = b.w, h = b.h;
    if (!c) { g.globalAlpha = 0.5; box(g, 2, 2, w - 4, h - 4, 14, '#5e3520', '#3a2015', 2.4); g.globalAlpha = 1; return; }
    const tray = 46, open = c.orders.filter(o => !o.served), done = c.orders.filter(o => o.served), n = c.orders.length, low = shut ? h - 4 : h - tray + 8, list = h - tray - 31;
    // The slip of paper
    box(g, 3, 5, w - 6, low - 2, 12, 'rgba(40,18,6,.35)', null); box(g, 2, 2, w - 4, low - 2, 12, '#fffdf6', C.line, 2.6);
    box(g, 4, 4, w - 8, 22, 9, '#f7dfb2', null); write(g, t('duo.box', { n: c.id }), w / 2, 15.5, 18, C.ink, 'center', w - 20, 800);
    if (shut) return;
    // Only what's still to cook. A bánh mì has a row of its own, because you have to read the fillings. The rest are pictures, two or three in a row
    const breads = open.filter(o => o.kind === 'banhmi'), rest = open.filter(o => o.kind !== 'banhmi'), per = w > 190 && rest.length === 3 && list / (breads.length + 2) < 70 ? 3 : 2, lines = breads.map(o => [o]);
    for (let i = 0; i < rest.length; i += per) lines.push(rest.slice(i, i + per));
    const rh = Math.min(92, list / Math.max(1, lines.length)), top = 28 + (list - rh * lines.length) / 2;
    lines.forEach((line, r) => {
      const mid = top + rh * (r + 0.5);
      line.forEach((o, i) => {
        const bread = o.kind === 'banhmi', cw = bread ? w - 12 : (w - 12) / line.length, x = 6 + cw * i, pic = bread ? Math.min(66, rh * 1.15, cw * 0.27) : Math.min(cw * 0.9, rh * 1.4, 112);
        spriteFit(g, 'dish_' + o.kind, bread ? x + pic * 0.56 : x + cw / 2, mid, pic, rh * 0.94);
        if (bread) { const fills = o.want.filter(q => q !== 'chili'), from = x + pic * 1.14, room = cw - pic * 1.14 - 3, z = Math.min(rh * 1.02, room / fills.length, 50); fills.forEach((q, j) => this.cook.hud.partIcon(g, q, from + (room / fills.length) * (j + 0.5), mid, z * 0.97)); }
      });
    });
    // The box itself, open. What's done lies in it, small, with a check
    const y = h - tray; g.lineJoin = 'round'; g.strokeStyle = C.line; g.lineWidth = 3;
    g.fillStyle = '#b98446'; g.beginPath(); g.moveTo(10, y + 12); g.lineTo(w - 10, y + 12); g.lineTo(w - 3, y + 1); g.lineTo(3, y + 1); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e3b271'; g.beginPath(); g.moveTo(5, y + 10); g.lineTo(w - 5, y + 10); g.lineTo(w - 14, h - 3); g.lineTo(14, h - 3); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,240,205,.5)'; g.fillRect(12, y + 13, w - 24, 3);
    const cell = Math.min(44, (w - 40) / n), left = w / 2 - (cell * (n - 1)) / 2, my = y + 27;
    for (let i = 0; i < n; i++) {
      const x = left + cell * i, o = done[i]; g.beginPath(); g.arc(x, my, 13.5, 0, 7); g.fillStyle = o ? '#fff3d6' : 'rgba(110,64,26,.28)'; g.fill(); if (!o) continue;
      spriteFit(g, 'dish_' + o.kind, x, my, 30, 25); ring(g, x + 11, my - 9, 8.5, '#6fc03a', C.line, 2); icon(g, 'check', x + 11, my - 9, 13, '#fff');
    }
  }

  // ---- the hand over: boxes hop over the line, then two hands meet
  drawHops(g) {
    const at = this.scooter(), px = this.l.cook.s * stage.dpr, a = this.l.cook.s * Math.min(1.1, (this.l.cook.seats[0].w - 26) / PACK.w), z = 0.62 * this.l.u;
    for (let i = 0; i < 3; i++) {
      const h = this.hops[i]; if (!h.on) continue;
      const k = clamp(h.t / HOP), up = Math.sin(k * Math.PI), pre = h.t < 0 ? 0.96 : 1, s = mix(a, z, k) * (1 + up * 0.22) * pre, land = k > 0.88 ? (k - 0.88) / 0.12 : 0;
      this.pack(g, mix(h.x, at[0], k), mix(h.y, at[1], k * k * 0.5 + k * 0.5) - up * 150 * this.l.u, s * (1 + land * 0.14), s * (1 - land * 0.2), px, this.app.calm ? 0 : up * 0.34 * (this.l.tall ? 0.4 : 1));
    }
  }
  drawFive(g) {
    const age = this.now - this.fiveAt; if (age < 0 || age > FIVE) return;
    const at = this.fiveSpot(), u = this.l.u, meet = this.app.calm ? 1 : age < 0.17 ? ease.inOut(age / 0.17) : 1, off = clamp((age - 0.62) / 0.33), away = (1 - meet) * 120 + (age > 0.17 && !this.app.calm ? Math.sin(Math.min(1, (age - 0.17) / 0.2) * Math.PI) * 9 : 0) + ease.inOut(off) * 60, s = u * 1.25;
    g.globalAlpha = Math.min(clamp(age / 0.08), 1 - off);
    for (let d = -1; d <= 1; d += 2) {
      const pic = d < 0 ? this.palmA : this.palmB;
      g.save(); g.translate(at[0] + d * (14 + away) * u, at[1] + away * 0.35 * u); g.rotate(d * (0.2 + (1 - meet) * 0.5)); g.scale(-d * s, s); g.drawImage(pic, -45, -70, 90, 140); g.restore();
    }
    g.globalAlpha = 1;
  }

  // ---- the first round: one short line for each of the two. Gone after the first delivery.
  teachFade() { return this.given ? 1 - clamp((this.now - this.taught) / 0.4) : clamp((this.now - 0.4) / 0.3); }
  teachCook(g) {
    const a = this.teachFade(); if (a <= 0) return;
    let i = -1, low = 1e9; for (let j = 0; j < 3; j++) { const c = this.d.k.seats[j]; if (c && c.state !== 'packed' && !this.gone[j] && c.id < low) { low = c.id; i = j; } }
    if (i < 0 || this.d.k.stats.dishes > 5) return;
    const b = this.l.cook.seats[i], beat = this.app.calm ? 0 : Math.sin(this.now * 5) * 0.03; if (this.fillOf !== low || this.fillIn !== getLang()) { this.fillOf = low; this.fillIn = getLang(); this.fillStr = t('duo.fill', { n: low }); }
    g.setTransform(this.l.cook.s * stage.dpr, 0, 0, this.l.cook.s * stage.dpr, this.l.cook.x * stage.dpr, this.l.cook.y * stage.dpr);
    g.globalAlpha = a; g.lineWidth = 5; g.strokeStyle = '#6fc03a'; g.beginPath(); g.roundRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2, 15); g.stroke();
    const w = Math.min(b.w + 8, 190); g.translate(b.x + b.w / 2, b.y + 17); g.scale(1 + beat, 1 + beat); box(g, -w / 2, -19, w, 38, 19, '#6fc03a', C.line, 3); write(g, this.fillStr, 0, 0, 23, '#fff', 'center', w - 20, 800, '#2d5a18', 4);
    g.globalAlpha = 1;
  }
  teachRide(g, p, u) {
    const a = this.teachFade(), d = this.d; if (a <= 0 || d.waiting || d.loading > 0 || this.fiveDue || this.now - this.fiveAt < FIVE) return;
    const word = t(d.r.empty ? 'duo.take' : 'duo.follow'), w = Math.min(p.w - 24 * u, d.r.empty ? 420 * u : 300 * u), x = p.x + p.w / 2, y = p.y + 44 * u, beat = this.app.calm ? 0 : Math.sin(this.now * 5) * 3 * u;
    g.globalAlpha = a; box(g, x - w / 2 + 2, y - 23 * u + 5, w, 50 * u, 25 * u, 'rgba(40,18,6,.4)', null); box(g, x - w / 2, y - 25 * u, w, 50 * u, 25 * u, '#6fc03a', C.line, 3 * u);
    spriteFit(g, 'pin', x - w / 2 + 28 * u, y + beat, 26 * u, 36 * u); write(g, word, x + 18 * u, y, 24 * u, '#fff', 'center', w - 74 * u, 800, '#2d5a18', 4 * u);
    g.globalAlpha = 1;
  }

  drawRide(g) {
    const r = this.l.ride, p = r.pic, u = this.l.u, d = this.d;
    g.save(); this.clip(g, p.x, p.y, p.w, p.h); look(r.ox, r.oy, r.s, p.x, p.y, p.w, p.h, 2); worldTransform(g); this.ride.draw(g); back(); g.restore();
    g.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0);
    if (d.waiting || d.loading > 0) this.drawStop(g, p, u);
    if (this.teach) this.teachRide(g, p, u);
    // Under the picture
    const T = r.tools; g.fillStyle = '#5a3420'; g.fillRect(T.x, T.y, T.w, T.h); g.fillStyle = '#c98d48'; g.fillRect(T.x, T.y - 2, T.w, 4 * u);
    this.drawInfo(g, r.info, u);
    for (const b of r.buttons) this.wheel(g, b, u);
  }
  // At the stall: wait for a box, or watch them go on
  drawStop(g, p, u) {
    const d = this.d, w = 330 * u, x = p.x + p.w / 2, y = p.y + p.h * 0.3, on = d.loading > 0, bob = this.app.calm ? 0 : Math.sin(this.now * 4) * 4 * u;
    box(g, x - w / 2 + 2, y - 34 * u, w, 74 * u, 22 * u, 'rgba(40,18,6,.4)', null); box(g, x - w / 2, y - 38 * u, w, 74 * u, 22 * u, '#fffdf6', C.line, 3 * u);
    spriteFit(g, has('thermal_box') ? 'thermal_box' : 'coin', x - w / 2 + 46 * u, y - 2 * u + bob, 60 * u, 54 * u);
    write(g, t(on ? 'duo.loading' : 'duo.wait'), x + 34 * u, y - (on ? 12 : 0) * u, 22 * u, C.ink, 'center', w - 110 * u, 800);
    if (on) bar(g, x - 50 * u, y + 6 * u, 170 * u, 15 * u, 1 - d.loading / 48, 'green');
  }
  // Who gets the next box, how far, and how hot it still is. The words are kept, only the arrow, the pin and the heat move.
  drawInfo(g, b, u) {
    const d = this.d, r = d.r, next = r.next(), goal = r.goal(), stall = d.waiting || d.loading > 0, warm = !r.empty, heat = Math.max(0, Math.min(100, r.heat)), y2 = Math.round(b.y + b.h * 0.76);
    const far = goal && !stall ? Math.round(next.far / 5) * 5 : 0, near = !goal || next.type === 'stop', brake = r.brakeNow();
    const key = (stall ? (d.loading > 0 ? 1 : 2) : 0) + (near ? 4 : 0) + (brake ? 8 : 0) + (goal ? (goal.kind === 'stall' ? 16 : 0) : 32) + (warm ? 64 : 0) + (far + r.stats.stops * 4096) * 128;
    this.goalOf = goal; this.nextOf = next; this.farOf = far; this.stallOf = stall; this.brakeOf = brake;
    this.keptInfo.show(g, stage.dpr, key, this.paintInfo || (this.paintInfo = c => this.infoCard(c, this.l.ride.info, this.l.u)));
    if (goal && !stall && !near) this.ride.arrow(g, b.x + b.w - 42 * u, b.y + b.h * 0.33, next.dir, Math.min(1, b.h / 84) * (next.far < 45 && !this.app.calm ? 1 + Math.sin(this.now * 10) * 0.1 : 1));
    const hx = b.x + 14 * u, hw = b.w - 112 * u;
    if (!warm) return;
    g.save(); g.translate(hx + 10 * u, y2); g.scale(0.55 * u, 0.55 * u); this.ride.flame(g, 0, 0, 1, heat); g.restore();
    bar(g, hx + 26 * u, y2 - 8 * u, hw - 26 * u, 16 * u, heat / 100, heat < 35 ? 'red' : 'orange');
  }
  infoCard(g, b, u) {
    const d = this.d, r = d.r, goal = this.goalOf, y1 = b.y + b.h * 0.34, y2 = b.y + b.h * 0.76, size = Math.min(24 * u, b.h * 0.27), side = 84 * u;
    box(g, b.x, b.y, b.w, b.h, 14 * u, '#fff3d6', C.line, 3 * u);
    const cook = (word, room) => { spriteFit(g, 'chef', b.x + 34 * u, y1, 46 * u, b.h * 0.48); write(g, t(word), b.x + 64 * u, y1, size, C.ink, 'left', room, 800); };
    if (this.stallOf) cook(d.loading > 0 ? 'duo.loading' : 'duo.wait', b.w - 80 * u);
    else if (goal) {
      if (goal.kind === 'stall') cook('duo.stall', b.w - side - 70 * u);
      else {
        // Who, and what is in the box. When it's narrow the pictures say enough
        const slim = b.w < 420 * u, from = slim ? 12 * u : b.w * 0.34, n = goal.box.length, room = b.w - side - from - 4 * u, s = Math.min(b.h * 0.54, room / n);
        if (!slim) write(g, t('person.' + goal.who), b.x + 14 * u, y1, size, C.ink, 'left', b.w * 0.3, 800);
        for (let i = 0; i < n; i++) spriteFit(g, 'dish_' + goal.box[i], b.x + from + s * (i + 0.5), y1, s * 0.96, s * 0.96);
      }
      const ax = b.x + b.w - side / 2;
      if (this.nextOf.type === 'stop') spriteFit(g, 'pin', ax, b.y + b.h * 0.34, 34 * u, b.h * 0.5);
      write(g, t('ride.meters', { n: this.farOf }), ax, y2, size * 0.92, this.brakeOf ? C.red : '#2f8f3a', 'center', side - 8 * u, 800);
    }
    // No food on the scooter, nothing to keep hot
    if (r.empty) { const hx = b.x + 14 * u; g.globalAlpha = 0.4; g.save(); g.translate(hx + 10 * u, y2); g.scale(0.55 * u, 0.55 * u); this.ride.flame(g, 0, 0, 1, 0); g.restore(); bar(g, hx + 26 * u, y2 - 8 * u, b.w - 138 * u, 16 * u, 0, 'orange'); g.globalAlpha = 1; }
  }
  wheel(g, b, u) {
    const r = this.d.r, on = this.isDown(b.id), hurry = b.id === 'brake' && r.brakeNow() && !r.handing && !r.held;
    const s = on ? 0.94 : hurry && !this.app.calm ? 1 + Math.sin(this.now * 12) * 0.04 : 1;
    g.save(); g.translate(b.x, b.y); if (s !== 1) g.scale(s, s);
    if (hurry) { g.globalAlpha = 0.6; box(g, -b.w / 2 - 5, -b.h / 2 - 5, b.w + 10, b.h + 10, 22 * u, '#ffe27a', null); g.globalAlpha = 1; }
    if (b.id !== 'boost') b.face.show(g, stage.dpr, 1, b.paint);
    else if (r.charge >= 1 || r.boosting > 0) b.full.show(g, stage.dpr, 1, b.paintFull);
    else { if (b.full.key === null) b.full.show(g, stage.dpr, 1, b.paintFull); b.face.show(g, stage.dpr, 1, b.paint); b.full.part(g, r.charge); }   // it fills up green
    g.restore();
  }
  face(g, b, color) {
    const u = this.l.u, z = Math.min(b.w, b.h);
    plate(g, -b.w / 2, -b.h / 2, b.w, b.h - 4, color, 18 * u);
    if (b.id === 'left' || b.id === 'right') icon(g, b.id, 0, -2, z * 0.72, '#fff3dc');
    else if (b.id === 'boost') { icon(g, 'wind', 0, -z * 0.15, z * 0.46, '#fff'); write(g, t('ride.boost'), 0, z * 0.24, Math.min(24 * u, z * 0.24), '#fff', 'center', b.w - 12, 800, color === 'gray' ? '#6b5f50' : '#1f5a28', 4); }
    else write(g, t('ride.brake'), 0, -2, Math.min(30 * u, z * 0.3), '#fff', 'center', b.w - 12, 800, '#7a1a0c', 5);
  }
  isDown(id) { const p = this.ride.pointers; if (p.size) for (const w of p.values()) if (w === id) return true; return !!this.ride.keys[id] || this.now - (this.press[id] ?? -9) < 0.12; }

  // One pot, one goal, in the middle of both
  drawStrip(g) {
    const l = this.l, u = l.u, d = this.d, w = stage.cssW, h = l.strip, mid = w / 2, m = Math.round(this.purse.shown), vi = getLang() === 'vi' ? 1 : 0;
    this.leftOf = Math.max(0, Math.ceil((d.closeAt - d.time) / 60));
    g.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0);
    this.keptStrip.show(g, stage.dpr, (this.leftOf * 512 + d.stats.boxes * 16 + vi * 4 + this.purse.lit) * 8192 + (m >> 10), this.paintStrip || (this.paintStrip = c => this.stripOf(c)));
    // The pot, a coin jumps when money lands
    const pop = 1 + 0.16 * (1 - clamp((this.purse.now - this.purse.coinAt) / 0.18));
    g.translate(mid, h * 0.74); this.potOf = m; this.keptPot.show(g, stage.dpr, m * 2 + vi, this.paintPot || (this.paintPot = c => { const q = this.l.u; spriteFit(c, 'coin', -66 * q, -1, 24 * q, 24 * q); write(c, money(this.potOf), 10 * q, 0, 22 * q, '#fff', 'center', 160 * q, 800, '#2a1408', 4 * q); }));
    if (pop > 1) spriteFit(g, 'coin', -66 * u, -1, 24 * u * pop, 24 * u * pop);
    g.translate(-mid, -h * 0.74);
    const s = clamp((this.now - (this.press.pause ?? -9)) / 0.2); hudButton(g, this.pauseB, s < 1 ? 0.92 + 0.08 * s : 1);
    // A wooden beam between the two halves
    if (!l.tall) { g.fillStyle = '#c98d48'; g.fillRect(l.cook.x + l.cook.w, h, l.gap, stage.cssH - h); g.fillStyle = 'rgba(60,30,12,.5)'; g.fillRect(l.cook.x + l.cook.w, h, 1.5, stage.cssH - h); g.fillRect(l.cook.x + l.cook.w + l.gap - 1.5, h, 1.5, stage.cssH - h); }
    else { g.fillStyle = '#c98d48'; g.fillRect(0, l.ride.y - l.gap, w, l.gap); }
  }
  stripOf(c) {
    const l = this.l, u = l.u, d = this.d, w = stage.cssW, h = l.strip, mid = w / 2, wide = Math.min(420 * u, w * 0.36), left = this.leftOf, side = mid - wide / 2 - 20 * u;
    c.fillStyle = '#5a3420'; c.fillRect(0, 0, w, h); c.fillStyle = '#c98d48'; c.fillRect(0, h - 4 * u, w, 4 * u);
    write(c, d.info.title[getLang()], 14 * u, h * 0.32, 19 * u, '#fff3dc', 'left', side - 14 * u, 800, '#2a1408', 4 * u);
    spriteFit(c, has('thermal_box') ? 'thermal_box' : 'coin', 26 * u, h * 0.7, 26 * u, 22 * u); write(c, d.stats.boxes + '/' + d.info.boxes, 44 * u, h * 0.71, 19 * u, '#fff', 'left', 60 * u, 800);
    write(c, Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), 108 * u, h * 0.71, 19 * u, left < 30 ? '#ffb49a' : '#ffe2a6', 'left', 70 * u, 800);
    goalBar(c, mid - wide / 2, h * 0.32, wide, this.purse.shown, d.goals, 17 * u);
  }
  drawEnd(g) { if (this.closing > 0) { g.fillStyle = `rgba(30,14,30,${Math.round(40 * ease.out(clamp(this.closing / 0.6))) / 100})`; g.fillRect(0, 0, stage.cssW, stage.cssH); } }
}

// ---- small drawings that only two players need
// The bin, standing on 0, 0
function can(g) {
  g.lineJoin = 'round'; g.strokeStyle = C.line; g.lineWidth = 3;
  g.fillStyle = '#5f9a72'; g.beginPath(); g.moveTo(-29, -44); g.lineTo(30, -44); g.lineTo(25, 0); g.lineTo(-24, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(20,50,30,.22)'; g.beginPath(); g.moveTo(12, -42); g.lineTo(28, -42); g.lineTo(23.5, -2); g.lineTo(9, -2); g.closePath(); g.fill();
  g.fillStyle = '#7fb48e'; g.beginPath(); g.roundRect(-36, -76, 72, 36, 8); g.fill(); g.stroke();
  g.fillStyle = '#2f4a3c'; g.beginPath(); g.roundRect(-29, -70, 58, 23, 4); g.fill(); g.lineWidth = 2.2; g.stroke();
  for (const [x, c] of [[-24, '#f5f2ea'], [2, '#e8dfd2']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, -48); g.lineTo(x + 4, -60); g.lineTo(x + 14, -64); g.lineTo(x + 23, -48); g.closePath(); g.fill(); g.stroke(); }
  write(g, t('station.trash'), 0, -23, 17, '#fff4dc', 'center', 50, 800, '#2b3f33', 4);
}
// The closed box, middle at 0, 0: cardboard, a red and white string, and the green word
function closedBox(g) {
  const w = PACK.w, h = PACK.h; g.lineJoin = 'round'; g.strokeStyle = C.line; g.lineWidth = 3.4;
  g.fillStyle = '#e3b271'; g.beginPath(); g.moveTo(-w / 2 + 5, -h / 2 + 44); g.lineTo(w / 2 - 5, -h / 2 + 44); g.lineTo(w / 2 - 14, h / 2 - 3); g.lineTo(-w / 2 + 14, h / 2 - 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f0c98d'; g.beginPath(); g.moveTo(-w / 2 + 22, -h / 2 + 6); g.lineTo(w / 2 - 22, -h / 2 + 6); g.lineTo(w / 2 - 1, -h / 2 + 46); g.lineTo(-w / 2 + 1, -h / 2 + 46); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#b98446'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w / 2 + 14, -h / 2 + 28); g.lineTo(w / 2 - 14, -h / 2 + 28); g.stroke();
  g.strokeStyle = '#d8452f'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -h / 2 + 7); g.lineTo(0, h / 2 - 5); g.stroke();
  g.lineWidth = 5; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 15, -h / 2 + 15, 15, 9, d * -0.35, 0, 7); g.stroke(); }
  box(g, -58, 4, 116, 42, 14, '#6fc03a', C.line, 3.4); write(g, t('duo.ready'), 0, 25, 27, '#fff', 'center', 104, 800, '#2d5a18', 5);
}
// An open hand with a bit of sleeve, thumb to the right. 45, 70 is the middle.
function palm(sleeve, dark, skin) {
  const c = document.createElement('canvas'), k = 2; c.width = 90 * k; c.height = 140 * k;
  const g = c.getContext('2d'); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = C.line; g.lineWidth = 3.4;
  g.fillStyle = sleeve; g.beginPath(); g.moveTo(22, 96); g.lineTo(62, 96); g.lineTo(68, 137); g.lineTo(16, 137); g.closePath(); g.fill(); g.stroke(); g.fillStyle = dark; g.beginPath(); g.roundRect(18, 91, 48, 13, 5); g.fill(); g.stroke();
  const shape = () => { g.beginPath(); g.moveTo(24, 92); g.lineTo(18, 52); g.lineTo(15, 28); g.quadraticCurveTo(15, 20, 21, 20); g.quadraticCurveTo(26, 20, 27, 28); g.lineTo(29, 44); g.lineTo(29, 13); g.quadraticCurveTo(30, 6, 36, 6); g.quadraticCurveTo(41, 6, 41, 13); g.lineTo(42, 42); g.lineTo(44, 10); g.quadraticCurveTo(45, 4, 50, 4); g.quadraticCurveTo(56, 5, 56, 12); g.lineTo(54, 45); g.lineTo(59, 22); g.quadraticCurveTo(61, 16, 66, 18); g.quadraticCurveTo(70, 20, 69, 27); g.lineTo(64, 62); g.lineTo(72, 54); g.quadraticCurveTo(79, 49, 83, 54); g.quadraticCurveTo(86, 59, 80, 65); g.lineTo(66, 82); g.quadraticCurveTo(62, 88, 61, 92); g.closePath(); };
  shape(); g.fillStyle = skin; g.fill(); g.stroke(); g.lineWidth = 2.4; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(29, 66); g.quadraticCurveTo(42, 58, 57, 66); g.moveTo(32, 78); g.quadraticCurveTo(44, 72, 56, 78); g.stroke();
  return c;
}
