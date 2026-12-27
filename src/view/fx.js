// Everything that flies, floats, steams, stamps or shakes. All of it comes from fixed pools, so playing makes no garbage.
import { sprite, has, piece } from './sprites.js';
import { pop, ease, clamp, C, readable } from './draw.js';

const PARTS = 220, FLIES = 40, POPS = 18, STAMPS = 4;

// One soft cloud for steam and one for smoke, made once.
const soft_ = {};
function cloud(color) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  for (const [x, y, r, a] of [[64, 64, 60, 0.5], [46, 54, 36, 0.45], [82, 58, 32, 0.4], [62, 82, 34, 0.4]]) {
    const f = g.createRadialGradient(x, y, 1, x, y, r);
    f.addColorStop(0, `rgba(${color},${a})`); f.addColorStop(0.55, `rgba(${color},${a * 0.5})`); f.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  }
  return c;
}
function make(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c; }

// A soft golden light under things that are ready.
// 65 steps of see-through, made once. Setting one of these makes no garbage, and nobody sees the steps.
const SHADES = ['']; for (let i = 0; i <= 64; i++) SHADES.push(i / 64);
export const shade = a => SHADES[1 + (a <= 0 ? 0 : a >= 1 ? 64 : Math.round(a * 64) | 0)];
export function glow(g, x, y, rx, ry, a) {
  if (!soft_.glow) soft_.glow = make(128, 128, q => {
    const f = q.createRadialGradient(64, 64, 4, 64, 64, 63);
    f.addColorStop(0, 'rgba(255,246,170,1)'); f.addColorStop(0.45, 'rgba(255,224,110,.7)'); f.addColorStop(1, 'rgba(255,205,80,0)');
    q.fillStyle = f; q.fillRect(0, 0, 128, 128);
  });
  g.globalAlpha = shade(a);
  g.drawImage(soft_.glow, Math.round(x - rx) | 0, Math.round(y - ry) | 0, (rx * 2) | 0, (ry * 2) | 0);
  g.globalAlpha = 1;
}
// Soft shadow on the floor or the counter
export function shadow(g, x, y, r, a = 1) {
  if (!soft_.shade) soft_.shade = make(128, 32, q => { q.scale(1, 0.25); const f = q.createRadialGradient(64, 64, 8, 64, 64, 63); f.addColorStop(0, 'rgba(62,36,24,.42)'); f.addColorStop(0.6, 'rgba(62,36,24,.26)'); f.addColorStop(1, 'rgba(62,36,24,0)'); q.fillStyle = f; q.fillRect(0, 0, 128, 128); });
  if (a < 1) g.globalAlpha = a;
  g.drawImage(soft_.shade, Math.round(x - r) | 0, Math.round(y - r * 0.2) | 0, Math.round(r * 2) | 0, Math.round(r * 0.44) | 0);
  if (a < 1) g.globalAlpha = 1;
}
// Warm light at the left and right edge of the screen while a combo runs
export function edges(g, l, t, r, b, a, hot) {
  const key = hot ? 'hot' : 'warm';
  if (!soft_[key]) soft_[key] = make(64, 8, q => { const f = q.createLinearGradient(0, 0, 64, 0), c = hot ? '255,96,44' : '255,196,66'; f.addColorStop(0, `rgba(${c},.85)`); f.addColorStop(0.35, `rgba(${c},.34)`); f.addColorStop(1, `rgba(${c},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 8); });
  g.globalAlpha = a;
  g.drawImage(soft_[key], l, t, 86, b - t);
  g.translate(r, 0); g.scale(-1, 1); g.drawImage(soft_[key], 0, t, 86, b - t); g.scale(-1, 1); g.translate(-r, 0);
  g.globalAlpha = 1;
}

// Little pictures for hearts and so on. The painted ones from fx.webp win when they are there.
const OWN = {
  fx_heart: g => { g.translate(32, 34); g.scale(1.7, 1.7); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-22, -4, -12, -19, 0, -8); g.bezierCurveTo(12, -19, 22, -4, 0, 12); g.closePath(); g.fillStyle = '#f0506a'; g.strokeStyle = '#5b2320'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-6, -6, 3.4, 2, -0.6, 0, 7); g.fill(); },
  fx_anger: g => { g.translate(32, 32); g.strokeStyle = '#5b1c10'; g.lineCap = 'round'; for (const [c, w] of [['#5b1c10', 11], ['#f0452c', 6.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.moveTo(a * 6, b * 20); g.quadraticCurveTo(a * 7, b * 7, a * 20, b * 6); } g.stroke(); } },
  fx_sweat: g => { g.translate(32, 32); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(14, 2, 10, 12); g.arc(0, 10, 11, 0.2, 2.94); g.quadraticCurveTo(-14, 2, 0, -20); g.closePath(); g.fillStyle = '#8fd3f4'; g.strokeStyle = '#2f5b78'; g.lineWidth = 3; g.fill(); g.stroke(); },
  fx_note: g => { g.translate(32, 32); g.fillStyle = '#5b3519'; g.beginPath(); g.ellipse(-6, 14, 9, 7, -0.3, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#5b3519'; g.beginPath(); g.moveTo(2, 13); g.lineTo(2, -18); g.quadraticCurveTo(14, -14, 14, -2); g.stroke(); },
  fx_smokeface: g => { g.translate(32, 32); g.fillStyle = '#4a4340'; for (const [x, y, r] of [[0, 4, 19], [-14, 6, 12], [14, 5, 12], [-7, -9, 13], [8, -10, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (const x of [-8, 8]) { g.moveTo(x - 4, -4); g.lineTo(x + 4, 4); g.moveTo(x + 4, -4); g.lineTo(x - 4, 4); } g.stroke(); g.beginPath(); g.ellipse(0, 12, 5, 3.4, 0, 0, 7); g.stroke(); },
  cross: g => { g.translate(32, 32); g.lineCap = 'round'; for (const [c, w] of [['#5b1c10', 17], ['#ee4a30', 10]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-13, -13); g.lineTo(13, 13); g.moveTo(13, -13); g.lineTo(-13, 13); g.stroke(); } },
};
function own(name) { const k = 'own_' + name; if (!soft_[k] && OWN[name]) soft_[k] = make(64, 64, OWN[name]); return soft_[k]; }

export class Fx {
  constructor(calm = false) {
    if (!soft_.steam) {
      soft_.steam = cloud('255,255,255'); soft_.smoke = cloud('226,216,204'); soft_.black = cloud('70,60,58'); soft_.dust = cloud('232,210,176');
      const nul = { drawImage() {}, translate() {}, scale() {} }; glow(nul, 0, 0, 1, 1, 1); shadow(nul, 0, 0, 1); edges(nul, 0, 0, 1, 1, 1, false); edges(nul, 0, 0, 1, 1, 1, true);
      for (const k in OWN) own(k);
      soft_.star = make(64, 64, g => { g.fillStyle = 'rgba(160,84,20,.55)'; star4(g, 32, 33, 31, 0); g.fillStyle = '#ffe27a'; star4(g, 32, 32, 27, 0); g.fillStyle = '#fffbe0'; star4(g, 32, 32, 13, 0); });
      soft_.glint = make(128, 128, g => { g.fillStyle = 'rgba(255,240,170,.5)'; star4(g, 64, 64, 62, 0); g.fillStyle = '#ffffff'; star4(g, 64, 64, 50, 0); });
      soft_.flash = make(128, 128, g => { const f = g.createRadialGradient(64, 64, 2, 64, 64, 62); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.25, 'rgba(255,255,240,.8)'); f.addColorStop(1, 'rgba(255,255,220,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.9)'; star4(g, 64, 64, 60, 0.4); });
    }
    this.calm = calm;       // less motion
    this.fold = null;       // two players: moves spots of the counter to where they are on the screen
    this.parts = Array.from({ length: PARTS }, () => ({ on: false, kind: '', name: '', x: 0.5, y: 0.5, vx: 0.5, vy: 0.5, t: 0.5, life: 1.5, size: 1.5, spin: 0.5, color: '' }));
    this.flies = Array.from({ length: FLIES }, () => ({ on: false, name: '', x0: 0.5, y0: 0.5, x1: 0.5, y1: 0.5, t: 0.5, wait: 0.5, time: 0.25, arc: 60.5, s0: 1.5, s1: 1.5, spin: 0.5, way: '', done: null }));
    this.pops = Array.from({ length: POPS }, () => ({ on: false, str: '', x: 0.5, y: 0.5, t: 0.5, wait: 0.5, life: 1.5, size: 24.5, kind: 'gold', rise: 40.5, rot: 0.5 }));
    this.stamps = Array.from({ length: STAMPS }, () => ({ on: false, str: '', stamp: '', x: 0.5, y: 0.5, t: 0.5, wait: 0.5, rot: 0.5, size: 1.5, hit: false, done: null }));
    this.pi = 0; this.fi = 0; this.oi = 0; this.si = 0;
    this.shakeLeft = 0; this.shakeSize = 0; this.shakeX = 0; this.shakeY = 0;
  }

  part(kind, x, y, vx, vy, life, size, color = '', name = '') {
    if (this.fold) { const at = this.fold(x, y); x = at[0]; y = at[1]; }
    const p = this.parts[this.pi]; this.pi = (this.pi + 1) % PARTS;
    p.on = true; p.kind = kind; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = 0; p.life = life; p.size = size; p.color = color; p.name = name;
    p.spin = (Math.random() - 0.5) * 5;
    return p;
  }

  // A picture that flies along a curve. done(x, y) runs when it lands.
  // way: '' = thrown, 'light' = flutters down, 'coin' = turns while it flies, 'heavy' = low and straight
  fly(name, x0, y0, x1, y1, time = 0.25, arc = 60, s0 = 1, s1 = 1, wait = 0, done = null, spin = 0, way = '') {
    const f = this.flies[this.fi]; this.fi = (this.fi + 1) % FLIES;
    if (f.on && f.done) f.done(f.x1, f.y1);
    if (this.fold) { let at = this.fold(x0, y0); x0 = at[0]; y0 = at[1]; at = this.fold(x1, y1); x1 = at[0]; y1 = at[1]; }
    f.on = true; f.name = name; f.x0 = x0; f.y0 = y0; f.x1 = x1; f.y1 = y1; f.t = 0; f.wait = wait; f.time = time; f.arc = arc; f.s0 = s0; f.s1 = s1; f.done = done; f.spin = spin; f.way = way;
    return f;
  }

  pop(str, x, y, size = 24, kind = 'gold', life = 1, wait = 0, rise = 42) {
    if (this.fold) { const at = this.fold(x, y); x = at[0]; y = at[1]; }
    const p = this.pops[this.oi]; this.oi = (this.oi + 1) % POPS;
    p.on = true; p.str = str; p.x = x; p.y = y; p.size = readable(size); p.kind = kind; p.t = 0; p.life = life; p.wait = wait; p.rise = rise; p.rot = (Math.random() - 0.5) * 0.1;
  }

  // The verdict on a dish. Comes down hard, stays a moment, floats off.
  stamp(str, stamp, x, y, size = 1, wait = 0, done = null) {
    if (this.fold) { const at = this.fold(x, 330); x = at[0]; y = at[1]; }       // on the cardboard, so what's still to cook stays readable
    const s = this.stamps[this.si]; this.si = (this.si + 1) % STAMPS;
    s.on = true; s.str = str; s.stamp = stamp; s.x = x; s.y = y; s.t = 0; s.wait = wait; s.rot = -0.12 + Math.random() * 0.06; s.size = size; s.hit = false; s.done = done;
  }

  puff(x, y, n = 6, color = '#fff7e2') {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random();
      this.part('dot', x, y, Math.cos(a) * 70, Math.sin(a) * 45 - 20, 0.32, 4 + Math.random() * 3, color);
    }
  }
  sparkle(x, y, n = 6, wide = 50) {
    if (this.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) this.part('star', x + (Math.random() - 0.5) * wide, y + (Math.random() - 0.5) * wide * 0.7, (Math.random() - 0.5) * 40, -30 - Math.random() * 40, 0.55 + Math.random() * 0.3, 5 + Math.random() * 5, '#ffe27a');
  }
  glint(x, y, size = 26) { this.part('glint', x, y, 0, 0, 0.42, size); }
  heart(x, y, size = 1) { this.part('art', x, y, 0, -52, 1.1, size, '', 'fx_heart'); }
  steam(x, y, size = 16, up = 34) { this.part('steam', x, y, (Math.random() - 0.5) * 10, -up - Math.random() * 14, 1.5 + Math.random() * 0.7, size); }
  smoke(x, y, size = 13, dark = false) { this.part(dark ? 'black' : 'smoke', x, y, (Math.random() - 0.5) * 12, -44 - Math.random() * 20, 1.2, size); }
  dust(x, y, n = 2) { for (let i = 0; i < n; i++) this.part('dust', x + (Math.random() - 0.5) * 14, y - 3, (Math.random() - 0.5) * 60, -14 - Math.random() * 16, 0.42 + Math.random() * 0.16, 7 + Math.random() * 4); }
  ember(x, y) { this.part('ember', x, y, (Math.random() - 0.5) * 30, -50 - Math.random() * 50, 0.7, 2 + Math.random() * 1.6, '#ffb03a'); }
  confetti(x, y, n, wide = 300, up = 420) {
    if (this.calm) n = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = up * (0.5 + Math.random() * 0.6); this.part('confetti', x + (Math.random() - 0.5) * wide * 0.2, y, Math.cos(a) * v * wide / 300, Math.sin(a) * v, 1.7 + Math.random() * 0.9, 1, PAPER[i % PAPER.length], CONFETTI[i % 6]); }
  }

  shake(size, time = 0.3) {
    if (this.calm) return;
    this.shakeSize = Math.max(this.shakeSize, size); this.shakeLeft = Math.max(this.shakeLeft, time);
  }

  update(dt) {
    for (let i = 0; i < PARTS; i++) {
      const p = this.parts[i];
      if (!p.on) continue;
      p.t += dt;
      if (p.t >= p.life) { p.on = false; continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      switch (p.kind) {
        case 'steam': case 'smoke': case 'black': p.vx += Math.sin(p.t * 5 + i) * 26 * dt; break;
        case 'ember': case 'glint': case 'flash': case 'mark': break;
        case 'art': p.x += Math.sin(p.t * 6 + i) * 16 * dt; p.vy *= 1 - 1.2 * dt; break;
        case 'dust': p.vx *= 1 - 4 * dt; p.vy *= 1 - 3 * dt; break;
        case 'confetti': p.vx *= 1 - 1.6 * dt; p.vy += (p.vy > 90 ? 0 : 620) * dt; if (p.vy > 90) { p.vy = 90; p.x += Math.sin(p.t * 5 + i) * 60 * dt; } break;
        default: p.vy += 190 * dt;
      }
    }
    for (let i = 0; i < FLIES; i++) {
      const f = this.flies[i];
      if (!f.on) continue;
      if (f.wait > 0) { f.wait -= dt; if (f.wait > 0) continue; f.t = -f.wait; } else f.t += dt;
      if (f.t >= f.time) { f.on = false; const d = f.done; f.done = null; if (d) d(f.x1, f.y1); }
    }
    for (let i = 0; i < POPS; i++) {
      const p = this.pops[i];
      if (!p.on) continue;
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.t += dt;
      if (p.t >= p.life) p.on = false;
    }
    for (let i = 0; i < STAMPS; i++) {
      const s = this.stamps[i];
      if (!s.on) continue;
      if (s.wait > 0) { s.wait -= dt; continue; }
      s.t += dt;
      if (!s.hit && s.t >= 0.12) { s.hit = true; if (s.done) s.done(s); }
      if (s.t > (this.fold ? 0.8 : 1.15)) s.on = false;
    }
    if (this.shakeLeft > 0) {
      this.shakeLeft -= dt;
      const k = this.shakeSize * clamp(this.shakeLeft / 0.25);
      this.shakeX = Math.sin(this.shakeLeft * 91) * k;
      this.shakeY = Math.cos(this.shakeLeft * 77) * k * 0.7;
      if (this.shakeLeft <= 0) { this.shakeX = this.shakeY = this.shakeSize = 0; }
    }
  }

  // back = the soft things that hang behind the food (steam, smoke). dust lies on the sidewalk and is drawn with the people.
  drawParts(g, back) {
    for (let i = 0; i < PARTS; i++) {
      const p = this.parts[i];
      if (!p.on || p.kind === 'dust') continue;
      const soft = p.kind === 'steam' || p.kind === 'smoke' || p.kind === 'black';
      if (soft !== back) continue;
      const k = p.t / p.life;
      if (soft) { this.soft(g, p, k, p.kind === 'steam' ? 0.62 : p.kind === 'smoke' ? 0.5 : 0.75); continue; }
      switch (p.kind) {
        case 'star': { g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; const r = Math.round(p.size * (k < 0.2 ? k * 5 : 1) * 1.15); g.drawImage(soft_.star, Math.round(p.x) - r, Math.round(p.y) - r, r * 2, r * 2); break; }
        case 'glint': { const q = Math.sin(k * Math.PI), r = Math.round(p.size * (0.3 + q * 0.9)); g.globalAlpha = q; g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.rotate(k * 0.9); g.drawImage(soft_.glint, -r, -r, r * 2, r * 2); g.restore(); break; }
        case 'flash': { g.globalAlpha = 1 - k; const r = Math.round(p.size * (0.6 + k * 0.7)); g.drawImage(soft_.flash, Math.round(p.x) - r, Math.round(p.y) - r, r * 2, r * 2); break; }
        case 'art': { g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; const s = p.size * (k < 0.16 ? 0.3 + ease.back(k / 0.16) * 0.7 : 1); small(g, p.name, p.x, p.y, s, Math.sin(p.t * 6 + i) * 0.14); break; }
        case 'mark': { g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; const s = p.size * (k < 0.2 ? 0.4 + ease.back(k / 0.2) * 0.6 : 1); small(g, p.name, p.x, p.y, s, 0); break; }
        case 'confetti': {
          g.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
          const turn = Math.cos(p.t * (5 + p.spin) + i);
          if (has(p.name)) sprite(g, p.name, p.x, p.y, 1, p.t * p.spin, Math.abs(turn) < 0.15 ? 0.15 : turn, 1);
          else { g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.rotate(p.t * p.spin); g.fillStyle = p.color; const w = Math.max(1, Math.abs(turn) * 6); g.fillRect(-w, -4, w * 2, 8); g.restore(); }
          break;
        }
        default: g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; g.fillStyle = p.color; g.beginPath(); g.arc(Math.round(p.x), Math.round(p.y), Math.ceil(p.size * (p.kind === 'dot' ? 1 - k * 0.7 : 1)), 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  soft(g, p, k, strong) {
    const r = p.size * (0.7 + k * 1.5), a = strong * Math.sin(Math.min(1, k * 1.25) * Math.PI);
    if (a <= 0.01) return;
    g.globalAlpha = a;
    g.drawImage(soft_[p.kind], Math.round(p.x - r * 1.7), Math.round(p.y - r * 1.7), Math.round(r * 3.4), Math.round(r * 3.4));
  }
  drawDust(g) { for (let i = 0; i < PARTS; i++) { const p = this.parts[i]; if (p.on && p.kind === 'dust') this.soft(g, p, p.t / p.life, 0.9); } g.globalAlpha = 1; }

  drawFlies(g) {
    for (let i = 0; i < FLIES; i++) {
      const f = this.flies[i];
      if (!f.on || f.wait > 0) continue;
      const k = clamp(f.t / f.time), e = ease.inOut(k) * 0.35 + k * 0.65, up = Math.sin(k * Math.PI);
      const x = f.x0 + (f.x1 - f.x0) * e, s = f.s0 + (f.s1 - f.s0) * e;
      let y = f.y0 + (f.y1 - f.y0) * e - up * f.arc, turn = f.spin * k, sx = 0.94, sy = 1.08;
      if (f.way === 'coin') { const c = Math.cos(k * 9 + i); sx = Math.abs(c) < 0.24 ? 0.24 : Math.abs(c); sy = 1; }
      else if (f.way === 'light') { turn += this.calm ? 0 : Math.sin(k * 11) * 0.34; y += Math.sin(k * 9) * 3; }
      else if (f.way === 'heavy') { sx = 1; sy = 1; turn = 0; }
      else { turn += this.calm ? 0 : up * 0.22 * Math.sign(f.x1 - f.x0 || 1); if (k > 0.86) { sx = 1; sy = 1; } }
      sprite(g, f.name, x, y, s, turn, sx, sy);
    }
  }

  drawPops(g) {
    for (let i = 0; i < POPS; i++) {
      const p = this.pops[i];
      if (!p.on || p.wait > 0) continue;
      const k = p.t / p.life;
      const grow = p.t < 0.16 ? 0.4 + ease.back(p.t / 0.16) * 0.6 : 1;
      const y = p.y - (k < 0.2 ? 0 : ease.out((k - 0.2) / 0.8) * p.rise);
      g.globalAlpha = k > 0.72 ? clamp((1 - k) / 0.28) : 1;
      // What something cost you: white on a red pill, so you can read it on anything
      if (p.kind === 'cost') { const w = 30 + p.str.length * p.size * 0.58; g.save(); g.translate(Math.round(p.x), Math.round(y)); g.scale(grow, grow); g.beginPath(); g.roundRect(-w / 2, -17, w, 34, 17); g.fillStyle = '#d8391c'; g.fill(); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke(); g.restore(); pop(g, p.str, p.x, y, p.size * grow, 'white', 'center', 330, 0); continue; }
      pop(g, p.str, p.x, y, p.size * grow, p.kind, 'center', 330, p.rot);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < STAMPS; i++) { const s = this.stamps[i]; if (s.on && s.wait <= 0) this.drawStamp(g, s); }
    g.globalAlpha = 1;
  }

  drawStamp(g, s) {
    const t = s.t, q = clamp(t / 0.12), out = clamp((t - (this.fold ? 0.5 : 0.85)) / 0.3);
    // Falls from big to small, squashes when it hits, settles
    const after = clamp((t - 0.12) / 0.2), k = q < 1 ? 2.1 - 1.1 * q * q : 1 + 0.1 * Math.sin(after * Math.PI * 2) * (1 - after);
    const y = s.y - ease.inOut(out) * 26;
    g.save();
    g.globalAlpha = Math.min(clamp(q * 1.6), 1 - out);
    g.translate(Math.round(s.x), Math.round(y)); g.rotate(s.rot); g.scale(k * s.size, k * s.size);
    const look = STAMP[s.stamp];
    if (has(look.art)) sprite(g, look.art, 0, 0, look.k);
    else { g.beginPath(); g.roundRect(-look.w, -look.h, look.w * 2, look.h * 2, look.h); g.fillStyle = look.fill; g.strokeStyle = C.line; g.lineWidth = 3; g.fill(); g.stroke(); }
    pop(g, s.str, 0, 1, look.text, look.color, 'center', look.w * 2.1);
    g.restore();
  }
}
// Perfect and Ngon get a real badge, the others a plain label: good news is loud, bad news is quiet.
const STAMP = {
  perfect: { art: 'stamp_perfect', k: 0.68, w: 62, h: 30, fill: '#ff7a3c', text: 31, color: 'gold' },
  ngon: { art: 'stamp_ngon', k: 0.52, w: 48, h: 23, fill: '#6fb63c', text: 27, color: 'white' },
  ok: { art: '', k: 1, w: 32, h: 16, fill: '#f3c25a', text: 20, color: 'white' },
  hmm: { art: '', k: 1, w: 42, h: 15, fill: '#b9a68c', text: 17, color: 'white' },
};
const PAPER = ['#f0506a', '#ffc53a', '#6fc03a', '#4aa8e0', '#b77fd0', '#ff8a3c'], CONFETTI = [1, 2, 3, 4, 5, 6].map(i => 'fx_confetti_' + i);

// The painted ones come in different sizes
const SMALL = { fx_heart: 0.9, fx_anger: 0.66, fx_smokeface: 0.72, fx_sweat: 0.9, fx_note: 0.9 };
export function small(g, name, x, y, s = 1, turn = 0) {
  if (has(name)) return sprite(g, name, x, y, s * (SMALL[name] || 1), turn);
  const c = own(name); if (!c) return;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (turn) g.rotate(turn); const r = 15 * s; g.drawImage(c, -r, -r, r * 2, r * 2); g.restore();
}

export function star4(g, x, y, r, rot = 0) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * Math.PI) / 4, q = i % 2 ? r * 0.34 : r;
    if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fill();
}
