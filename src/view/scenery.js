// The kitchen picture in layers, far to near: street, people, stall, awning. Each is its own picture, made once per screen size.
// Here also lives everything that moves by itself: cloth, bulbs, lanterns, leaves, birds, scooters, rain.
import { stage, W, H } from './stage.js';
import { sprite, turned, pic, images, has, near } from './sprites.js';
import { streetName } from './art.js';
import { clamp, mix } from './draw.js';

const STREET_H = 464, PIC_H = 440, STALL_TOP = 398, BAR = 73, VALANCE = [66, 112], CLOTH = [205, 1137], FURN = [296, 140];
const SLICES = 11;
// The bulbs that are painted on the night awning
const BULBS = []; for (let i = 0; i < 5; i++) for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) { const step = (1130 - 212) / 5; BULBS.push([212 + step * (i + t), 72 + 60 * t * (1 - t) + 9.5]); }

export class Scenery {
  constructor(app, { place = 'alley', sky = 'day', season = null, bamboo = false } = {}) {
    this.app = app; this.place = place; this.sky = sky; this.season = season; this.bamboo = bamboo;
    this.night = sky === 'night'; this.rain = sky === 'rain';
    this.part = this.night ? 'night' : 'day';
    this.now = Math.random() * 20;
    this.street = document.createElement('canvas'); this.stall = document.createElement('canvas'); this.awning = document.createElement('canvas'); this.lights = document.createElement('canvas');
    this.furniture = document.createElement('canvas');
    this.traffic = Array.from({ length: 4 }, () => ({ on: false, kind: '', dir: 1, x: 0.5, y: 0.5, v: 0.5 }));
    this.leaves = Array.from({ length: 6 }, () => ({ on: false, x: 0.5, y: 0.5, v: 0.5, a: 0.5, kind: 0, t: 0.5 }));
    this.birds = Array.from({ length: 3 }, () => ({ on: false, x: 0.5, y: 0.5, v: 0.5, dir: 1, t: 0.5 }));
    this.drops = this.rain ? Array.from({ length: 110 }, (_, i) => ({ x: (i * 197.3) % (W + 120), y: (i * 91.7) % STREET_H, v: 640 + (i * 53) % 260, l: 12 + (i * 7) % 12 })) : [];
    this.splash = Array.from({ length: 26 }, () => ({ x: 0.5, y: 0.5, t: 9 }));
    this.nextBike = 0.6; this.nextLeaf = 1.2; this.nextBird = 4; this.gust = 0;
    this.layers = false;
  }

  // Everything that is painted once. fixed(g) puts the things that stand on the counter onto the stall.
  build(px, fixed) {
    this.px = px;
    const street = images[streetName(this.place, this.sky)] || null, stall = images['stall-' + this.part], awning = images['awning-' + this.part];
    this.layers = !!(street && stall && awning);
    const size = (c, w, h) => { c.width = Math.ceil(w * px); c.height = Math.ceil(h * px); };
    size(this.street, W, STREET_H); size(this.stall, W, H);
    let g = this.street.getContext('2d', { alpha: false });
    g.setTransform(px, 0, 0, px, 0, 0); g.imageSmoothingQuality = 'high';
    if (street) { g.drawImage(street, 0, 0, W, PIC_H); g.drawImage(street, 0, street.height - 8, street.width, 8, 0, PIC_H - 1, W, STREET_H - PIC_H + 1); }
    else this.plain(g);
    if (this.rain) this.wet(g);
    g = this.stall.getContext('2d');
    g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
    this.stallArt = stall; this.base(g);
    fixed(g);
    if (awning) { size(this.awning, W, 116); g = this.awning.getContext('2d'); g.setTransform(px, 0, 0, px, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(awning, 0, 0, W, W * awning.height / awning.width); }
    const furn = images[(this.bamboo ? 'furniture-bamboo-' : 'furniture-') + this.part] || images['furniture-' + this.part];
    this.hasFurniture = !!furn;
    if (furn) { size(this.furniture, W, FURN[1]); g = this.furniture.getContext('2d'); g.setTransform(px, 0, 0, px, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(furn, 0, 0, W, FURN[1]); }
    if (this.night && awning) this.paintLights(px);
  }
  // The empty stall. Wood behind it: the picture has a few thin gaps between the tubs, and the street ends higher up.
  base(g) { g.fillStyle = '#b98f5c'; g.fillRect(0, STREET_H, W, H - STREET_H); if (this.stallArt) g.drawImage(this.stallArt, 0, 0, W, H); else { g.fillStyle = '#c98d48'; g.fillRect(0, 430, W, 326); } }
  plain(g) {
    g.fillStyle = this.night ? '#3c3a5a' : '#f3e3bd'; g.fillRect(0, 0, W, 300);
    g.fillStyle = '#8b8b8b'; g.fillRect(0, 300, W, 66); g.fillStyle = '#d9c4a5'; g.fillRect(0, 366, W, 74);
  }
  // Rain: the light goes, the road shines
  wet(g) {
    g.fillStyle = 'rgba(70,92,128,.26)'; g.fillRect(0, 0, W, STREET_H);
    const f = g.createLinearGradient(0, 290, 0, STREET_H); f.addColorStop(0, 'rgba(220,235,255,0)'); f.addColorStop(0.4, 'rgba(220,235,255,.2)'); f.addColorStop(1, 'rgba(220,235,255,.05)');
    g.fillStyle = f; g.fillRect(0, 290, W, STREET_H - 290);
  }
  paintLights(px) {
    const c = this.lights; c.width = Math.ceil(W * px * 0.5); c.height = Math.ceil(80 * px * 0.5);
    const g = c.getContext('2d'); g.setTransform(px * 0.5, 0, 0, px * 0.5, 0, -62 * px * 0.5);
    for (const [x, y] of BULBS) { const f = g.createRadialGradient(x, y, 1, x, y, 30); f.addColorStop(0, 'rgba(255,226,130,.75)'); f.addColorStop(0.4, 'rgba(255,205,100,.28)'); f.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = f; g.fillRect(x - 30, y - 30, 60, 60); }
  }

  // ---- time
  update(dt) {
    this.now += dt;
    const calm = this.app.calm;
    this.moveTraffic(dt);
    if (!calm) {
      this.nextLeaf -= dt;
      if (this.nextLeaf <= 0) {
        this.nextLeaf = 2.2 + Math.random() * 2.6;
        for (const l of this.leaves) if (!l.on) { const left = Math.random() < 0.5; l.on = true; l.x = left ? 20 + Math.random() * 170 : W - 190 + Math.random() * 170; l.y = 90 + Math.random() * 40; l.v = 34 + Math.random() * 16; l.a = Math.random() * 6; l.kind = 1 + Math.floor(Math.random() * 3); l.t = 0; break; }
      }
      this.nextBird -= dt;
      if (this.nextBird <= 0 && !this.rain) {
        this.nextBird = 9 + Math.random() * 9;
        const dir = Math.random() < 0.5 ? 1 : -1, n = this.night ? 0 : 1 + Math.floor(Math.random() * 3), y = 122 + Math.random() * 30;
        for (let i = 0; i < n; i++) { const b = this.birds[i]; b.on = true; b.dir = dir; b.x = dir > 0 ? -30 - i * 34 : W + 30 + i * 34; b.y = y + (i % 2) * 14 + i * 3; b.v = 150; b.t = i * 0.3; }
      }
    }
    for (let i = 0; i < this.leaves.length; i++) { const l = this.leaves[i]; if (!l.on) continue; l.t += dt; l.y += l.v * dt * (0.7 + 0.5 * Math.sin(l.t * 2.4 + l.a)); l.x += Math.cos(l.t * 2.4 + l.a) * 38 * dt + 6 * dt; if (l.y > 418) l.on = false; }
    for (let i = 0; i < this.birds.length; i++) { const b = this.birds[i]; if (!b.on) continue; b.t += dt; b.x += b.dir * b.v * dt; b.y += Math.sin(b.t * 2) * 6 * dt; if (b.x < -160 || b.x > W + 160) b.on = false; }
    if (this.rain) {
      for (let i = 0; i < this.drops.length; i++) {
        const d = this.drops[i]; d.y += d.v * dt; d.x -= d.v * 0.14 * dt;
        if (d.y > 300 + (i * 37) % 130) { const s = this.splash[i % this.splash.length]; if (s.t > 0.3) { s.x = d.x; s.y = d.y; s.t = 0; } d.y = -20 - (i * 13) % 60; d.x = Math.random() * (W + 80); }
      }
      for (let i = 0; i < this.splash.length; i++) this.splash[i].t += dt;
    }
  }
  moveTraffic(dt) {
    this.nextBike -= dt;
    if (this.nextBike <= 0) {
      this.nextBike = 2.6 + Math.random() * 3.6;
      this.bikeNo = ((this.bikeNo || 0) + 1 + Math.floor(Math.random() * 2)) % 3;
      const kind = KINDS[this.bikeNo], dir = kind === 'bike_couple' ? 1 : -1;
      let slot = null; for (const b of this.traffic) if (!b.on) { slot = b; break; }
      if (slot) { slot.on = true; slot.kind = kind; slot.dir = dir; slot.x = dir > 0 ? stage.left - 90 : stage.right + 90; slot.y = dir > 0 ? 334 : 324; slot.v = 110 + Math.random() * 90; }
      if (Math.random() < 0.2) this.app.sound.play('horn');
    }
    for (let i = 0; i < 4; i++) { const b = this.traffic[i]; if (!b.on) continue; b.x += b.dir * b.v * dt; if (b.x < stage.left - 120 || b.x > stage.right + 120) b.on = false; }
  }

  // ---- drawing, far to near
  drawStreet(g, ox, oy) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.street, ox, oy);
  }
  drawLife(g) {
    this.drawLeaves(g);
    for (let i = 0; i < this.birds.length; i++) if (this.birds[i].on) this.bird(g, this.birds[i]);
    for (let i = 0; i < 4; i++) { const b = this.traffic[i]; if (b.on) pic(g, b.kind, Math.round(b.x * 16) | 0, Math.round((b.y + Math.sin(this.now * 13 + b.v) * 0.7) * 16) | 0); }
  }
  bird(g, b) {
    const flap = Math.sin(b.t * 16);
    if (has('fx_bird_1')) return sprite(g, flap > 0 ? 'fx_bird_1' : 'fx_bird_2', b.x, b.y, 1, 0, b.dir, 1);
    g.strokeStyle = 'rgba(74,50,40,.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x - 9, b.y - 5 * flap); g.quadraticCurveTo(b.x - 4, b.y - 3, b.x, b.y); g.quadraticCurveTo(b.x + 4, b.y - 3, b.x + 9, b.y - 5 * flap); g.stroke();
  }
  drawFurniture(g) { if (this.hasFurniture) g.drawImage(this.furniture, 0, FURN[0], W, FURN[1]); }

  // Leaves fall behind the guests, so none ever lands on a face
  drawLeaves(g) {
    for (let i = 0; i < this.leaves.length; i++) {
      const l = this.leaves[i]; if (!l.on) continue;
      const turn = Math.sin(l.t * 2.4 + l.a) * 0.9;
      if (has(LEAF[l.kind])) turned(g, LEAF[l.kind], Math.round(l.x * 16) | 0, Math.round(l.y * 16) | 0, turn);
      else { g.save(); g.translate(l.x, l.y); g.rotate(turn); g.fillStyle = '#8fbf4a'; g.strokeStyle = '#4c7030'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 7, 3.4, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    }
  }
  // Rain falls between the street and the stall
  drawAir(g) {
    if (!this.rain) return;
    g.save(); g.scale(0.0625, 0.0625);
    g.strokeStyle = 'rgba(214,232,255,.62)'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < this.drops.length; i++) { const d = this.drops[i], x = Math.round(d.x * 16) | 0, y = Math.round(d.y * 16) | 0, l = d.l * 16; if (y < 1500 && i % 2) continue; g.moveTo(x, y); g.lineTo(x - (l * 14 / 100 | 0), y + l); }
    g.stroke();
    g.strokeStyle = 'rgba(232,242,255,.7)'; g.lineWidth = 20; g.beginPath();
    for (let i = 0; i < this.splash.length; i++) { const s = this.splash[i]; if (s.t >= 0.26) continue; const q = s.t / 0.26, x = Math.round(s.x * 16) | 0, y = Math.round(s.y * 16) | 0, r = Math.round((3 + q * 9) * 16) | 0; g.moveTo(x + r, y); g.ellipse(x, y, r, r * 5 >> 4, 0, 0, 7); }
    g.stroke(); g.restore();
  }

  // Posts and counter. The part above the counter is mostly air, so only the two posts are drawn there.
  drawStall(g, ox, oy) {
    const px = this.px, s = this.stall;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const y = Math.floor(STALL_TOP * px);
    if (this.layers) for (let i = 0; i < 4; i += 2) { const a = Math.floor(POSTS[i] * px), b = Math.ceil(POSTS[i + 1] * px); g.drawImage(s, a, 0, b, y, ox + a, oy, b, y); }
    g.drawImage(s, 0, y, s.width, s.height - y, ox, oy + y, s.width, s.height - y);
  }

  // The cloth stays, its lower edge waves. Slices lean a little, each starts where the last one ends.
  drawAwning(g, ox, oy) {
    if (!this.layers) return;
    const px = this.px, a = this.awning, calm = this.app.calm, k = Math.floor((CLOTH[1] - CLOTH[0]) * px / SLICES), x0 = Math.floor(CLOTH[0] * px), y0 = Math.floor(VALANCE[0] * px), h = Math.floor((VALANCE[1] - VALANCE[0]) * px), bar = Math.floor(BAR * px);
    if (calm) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(a, ox, oy); return; }
    let last = this.wave(0);
    for (let i = 0; i < SLICES; i++) {
      const next = this.wave(i + 1), w = i === SLICES - 1 ? Math.ceil(CLOTH[1] * px) - x0 - k * i : k, lift = last * px, lean = (next - last) * px / w;
      g.setTransform(1, near(lean), 0, 1, ox + x0 + k * i, oy + y0 + lift);
      g.drawImage(a, x0 + k * i, y0, w, h, 0, 0, w, h);
      last = next;
    }
    g.setTransform(1, 0, 0, 1, ox, oy);
    g.drawImage(a, 0, 0, a.width, bar, 0, 0, a.width, bar);
    if (this.night) { g.globalAlpha = 0.62 + 0.28 * Math.sin(this.now * 1.9) + 0.1 * Math.sin(this.now * 5.3); g.drawImage(this.lights, 0, Math.floor(62 * px), a.width, Math.ceil(80 * px)); g.globalAlpha = 1; }
  }
  // How far slice edge i hangs lower or higher than usual, at most 3 units
  wave(i) { const t = this.now; return Math.sin(i * 0.89 - t * 2.1) * 1.7 + Math.sin(i * 0.39 + t * 1.3) * 1.3; }
}
const KINDS = ['bike_couple', 'bike_man', 'bike_woman'];
const LEAF = ['', 'fx_leaf_1', 'fx_leaf_2', 'fx_leaf_3'];
const POSTS = [64, 42, 1238, 42];
