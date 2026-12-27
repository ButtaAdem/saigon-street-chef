// The river side of a ride in the third place: the far bank, water, boats and a white railing, on the left where the houses make room.
// Also the market umbrellas of the second place. Everything here is painted once and then only placed.
import { images, addPiece, tint } from './sprites.js';
import { cam, flat, project, spot, WALL, FINE } from './street.js';
import { shade } from './fx.js';

const BANK = { w: 1276, h: 92 }, PANEL = 220, RAIL_X = -Math.round(WALL * 100) + 14, SEE = 6400;
const BOATS = [['sampan', 1], ['market', 1], ['sampan', -1], ['ferry', 1], ['market', -1]];
const INK = '#4b3226', fine = v => (Math.round(v * FINE) | 0);

// Where the houses open for one street: from metre a to metre b. A street that turns left gets its houses back before the corner.
export const opening = (seg, first) => { const a = first ? -60 : WALL + 9, b = seg.turn < 0 ? seg.len - WALL - 15 : 1e6; return b - a < 30 ? { a: 0, b: 0 } : { a, b }; };

export class River {
  constructor(night, px) {
    this.night = night; this.now = 0; this.px = Math.min(1.4, px);
    this.bank = this.paintBank(images[night ? 'street-river-night' : 'street-river-day']);
    const at = (w, h, f) => { const c = document.createElement('canvas'), k = this.px; c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3; f(g); return night ? tint(c, 'rgb(150,146,205)') : c; };
    this.boats = { sampan: { c: at(330, 190, sampan), w: 5.4 }, market: { c: at(430, 230, marketBoat), w: 8.4 }, ferry: { c: at(430, 170, ferry), w: 11 } };
    this.lamp = at(130, 420, lamp); if (night) { const g = this.lamp.getContext('2d'); for (const [x, y] of [[22, 74], [65, 30], [108, 74]]) { const f = g.createRadialGradient(x, y, 2, x, y, 40); f.addColorStop(0, 'rgba(255,244,200,1)'); f.addColorStop(0.35, 'rgba(255,220,130,.6)'); f.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = f; g.fillRect(x - 40, y - 40, 80, 80); } }
    const g = document.createElement('canvas').getContext('2d'), f = g.createLinearGradient(0, 372 * FINE, 0, 560 * FINE);
    for (const [k, c] of night ? [[0, '#4a4f86'], [0.12, '#2f3a72'], [1, '#1d2752']] : [[0, '#cfe9e4'], [0.1, '#9fd8dc'], [0.45, '#6fc3cf'], [1, '#4aa9bd']]) f.addColorStop(k, c);
    this.water = f; this.turn = 0; this.corner = 0; this.X = 0; this.Z = 0;
  }
  // The city on the other side, cut from the street picture of this place. Mirrored once, so it can go around for ever.
  paintBank(art) {
    const c = document.createElement('canvas'), k = this.px, half = BANK.w / 2; c.width = Math.round(BANK.w * k); c.height = Math.round(BANK.h * k);
    if (!art) return c;
    // Between the big tree and the bamboo pole, without the lamps and the oar that stand in front of it
    const x0 = 496, w = 1524, y0 = 168, h = 218, s = document.createElement('canvas'), q = s.getContext('2d'); s.width = w; s.height = h; q.drawImage(art, x0, y0, w, h, 0, 0, w, h);
    for (const [x, wide, from] of [[698, 108, 806], [1280, 76, 1356], [1862, 76, 1938]]) q.drawImage(art, from, y0 + 154, wide, h - 154, x - x0, 154, wide, h - 154);
    // The night sky has its own moon, so the one in this picture goes
    if (this.night) { q.save(); q.translate(172, 0); q.scale(-1, 1); q.drawImage(art, x0 + 172, y0, 172, h, 0, 0, 172, h); q.restore(); }
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(k, k); g.drawImage(s, 0, 0, half + 0.5, BANK.h); g.translate(BANK.w, 0); g.scale(-1, 1); g.drawImage(s, 0, 0, half + 0.5, BANK.h); g.setTransform(k, 0, 0, k, 0, 0);
    const f = g.createLinearGradient(0, 0, 0, BANK.h * 0.6); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, BANK.w, BANK.h);
    return c;
  }
  // turn 0: the street you are on. Else the street behind the corner, seen from this one.
  frame(turn, corner) { this.turn = turn; this.corner = Math.round(corner * 100); }
  put(x, z) { if (this.turn) { this.X = this.turn * z; this.Z = this.corner - this.turn * x; } else { this.X = x; this.Z = z; } }
  slab(g, x0, z0, x1, z1) { this.put(x0, z0); const a = this.X, b = this.Z; this.put(x1, z1); flat(g, a, b, this.X, this.Z); }
  start() { return this.turn ? 0 : Math.round(cam.z * 100); }

  // Behind the ground: far bank and water
  drawFar(g, from, to) {
    const c = this.bank, k = c.width / BANK.w, y = Math.round(cam.hy + 5 - BANK.h);
    let x = -cam.yaw * 640; x = (x % BANK.w + BANK.w) % BANK.w - BANK.w; while (x > from) x -= BANK.w;
    for (; x < to; x += BANK.w) { const a = Math.max(x, from), b = Math.min(x + BANK.w, to); if (b > a) g.drawImage(c, (a - x) * k, 0, (b - a) * k, c.height, a, y, b - a + 0.5, BANK.h); }
  }
  drawWater(g, a, b) {
    const z = this.start(), near = Math.max(Math.round(a * 100), z - 600), far = Math.min(b * 100, z + 160000), left = -Math.round(WALL * 100);
    if (far <= near) return;
    g.save(); g.scale(1 / FINE, 1 / FINE);
    g.fillStyle = this.water; g.beginPath(); this.slab(g, -90000, near, left, far); g.fill();
    // The stone edge, and light on the waves
    g.fillStyle = this.night ? '#55507c' : '#b9ab95'; g.beginPath(); this.slab(g, left - 16, near, left + 4, far); g.fill();
    g.fillStyle = this.night ? 'rgba(255,214,140,.34)' : 'rgba(255,255,255,.62)'; g.beginPath();
    const row = 340, first = Math.ceil((z + 300) / row);
    for (let i = 0; i < 26; i++) {
      const n = first + i, zz = n * row; if (zz < near || zz > far) continue;
      for (let j = 0; j < 2; j++) { const h = hash(n * 2 + j), drift = Math.round(Math.sin(this.now * 0.9 + n * 1.7 + j) * 40) | 0, x = (-900 - Math.round(h * 2600) - j * 700 + drift) | 0, w = (60 + Math.round(h * 90) + i * 5) | 0; this.slab(g, x - w, zz + drift, x, zz + drift + 9 + i); }
    }
    g.fill(); g.restore();
    this.drawBoats(g, near, far);
  }
  drawBoats(g, near, far) {
    const step = 2600, z = this.start(), first = Math.floor((z - 400) / step);
    for (let n = first + 4; n >= first; n--) {
      const kind = BOATS[((n % 5) + 5) % 5], dir = kind[1], B = this.boats[kind[0]], zz = Math.round(n * step + 900 + dir * ((this.now * 55) % step)), x = -1500 - Math.round(hash(n) * 1300) - (kind[0] === 'ferry' ? 1500 : 0);
      if (zz < near + 300 || zz > far - 500) continue;
      this.put(x, zz); if (!project(this.X, this.Z) || spot.z < 6) continue;
      const w = B.w * spot.s, h = (w * B.c.height) / B.c.width, bob = Math.sin(this.now * 1.6 + n) * 0.03 * spot.s;
      if (spot.x + w < cam.left || spot.x - w > cam.right) continue;
      g.globalAlpha = shade((130 - spot.z) / 30); g.save(); g.translate(Math.round(spot.x) | 0, Math.round(spot.y + bob) | 0); g.scale(dir, 1); g.drawImage(B.c, Math.round(-w / 2) | 0, Math.round(-h * 0.9) | 0, Math.round(w) | 0, Math.round(h) | 0); g.restore(); g.globalAlpha = 1;
    }
  }

  // The railing, after the houses and before everything that stands on the sidewalk
  drawRail(g, a, b) {
    const z = this.start(), from = Math.ceil(Math.max(a * 100 + 20, z - (this.turn ? 0 : 0)) / PANEL), to = Math.floor(Math.min(b * 100 - 10, z + SEE) / PANEL); if (to <= from) return;
    const day = !this.night;
    g.save(); g.scale(1 / FINE, 1 / FINE); g.lineJoin = 'round';
    this.bars(g, from, Math.min(to, from + 9), day); this.rails(g, from, to, day); this.posts(g, from, to);
    g.restore();
  }
  // Thin bars, only near you. Small functions on purpose: in a big one the browser stops working with plain numbers.
  bars(g, from, to, day) {
    g.strokeStyle = day ? 'rgba(236,230,216,.95)' : 'rgba(150,143,196,.9)'; g.lineWidth = 35; g.beginPath();
    for (let n = from; n < to; n++) for (let j = 1; j < 6; j++) {
      this.put(RAIL_X, n * PANEL + j * 37); if (!project(this.X, this.Z, 84) || spot.z < 1.5) continue;
      const x = Math.round(spot.x * FINE) | 0; g.moveTo(x, Math.round(spot.y * FINE) | 0); g.lineTo(x, Math.round((spot.y + 0.68 * spot.s) * FINE) | 0);
    }
    g.stroke();
  }
  // Two rails, one long shape each
  rails(g, from, to, day) {
    g.fillStyle = day ? '#f4efe4' : '#a59ed0'; g.strokeStyle = day ? '#8a7d6c' : '#3d3764'; g.lineWidth = 24;
    this.beam(g, from, to, 92, 80); this.beam(g, from, to, 22, 14);
  }
  // Posts, far to near, and every sixth one is a lamp
  posts(g, from, to) { for (let n = to; n >= from; n--) if (!(n & 1)) this.post(g, n); }
  post(g, n) {
    this.put(RAIL_X, n * PANEL); if (!project(this.X, this.Z) || spot.z < 1.6) return;
    const s = spot.s * FINE, x = Math.round(spot.x * FINE) | 0, y = Math.round(spot.y * FINE) | 0, w = Math.round(0.17 * s) | 0, cap = Math.round(0.23 * s) | 0, high = Math.round(1.08 * s) | 0;
    if (n % 12 === 0) { const h = Math.round(4.3 * s) | 0, half = Math.round(0.665 * s) | 0; g.drawImage(this.lamp, x - half, y - h, half * 2, h); }
    g.beginPath(); g.rect(x - w, y - high, w * 2, high); g.rect(x - cap, y - (Math.round(1.16 * s) | 0), cap * 2, Math.round(0.1 * s) | 0); g.fill(); if (spot.s > 16) g.stroke();
    if (spot.s > 26) { g.beginPath(); g.arc(x, y - (Math.round(1.28 * s) | 0), Math.round(0.143 * s) | 0, 0, 7); g.fill(); g.stroke(); }
  }
  beam(g, from, to, up, low) {
    let n = 0; g.beginPath();
    for (let i = from; i <= to; i++) { this.put(RAIL_X, i * PANEL); if (!project(this.X, this.Z, up) || spot.z < 1.2) continue; if (n++) g.lineTo(fine(spot.x), fine(spot.y)); else g.moveTo(fine(spot.x), fine(spot.y)); }
    if (n < 2) return;
    for (let i = to; i >= from; i--) { this.put(RAIL_X, i * PANEL); if (!project(this.X, this.Z, low) || spot.z < 1.2) continue; g.lineTo(fine(spot.x), fine(spot.y)); }
    g.closePath(); g.fill(); g.stroke();
  }
}
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };

// ---- boats and the lamp, side view, standing on the bottom of their picture
function hull(g, x0, x1, y, h, color, band) {
  g.fillStyle = color; g.beginPath(); g.moveTo(x0, y - h * 0.55); g.quadraticCurveTo((x0 + x1) / 2, y + h * 0.25, x1, y - h * 0.55); g.quadraticCurveTo(x1 - 26, y + h * 0.55, x1 - 70, y + h * 0.6); g.lineTo(x0 + 70, y + h * 0.6); g.quadraticCurveTo(x0 + 26, y + h * 0.55, x0, y - h * 0.55); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = band; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 + 14, y - h * 0.24); g.quadraticCurveTo((x0 + x1) / 2, y + h * 0.45, x1 - 14, y - h * 0.24); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
  for (const x of [x0 + 26, x1 - 26]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - h * 0.12, 7, 5, 0, 0, 7); g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 1, y - h * 0.12, 2.4, 0, 7); g.fill(); g.lineWidth = 3; }
}
function rower(g, x, y, shirt) {
  g.lineWidth = 5; g.strokeStyle = '#8a5a30'; g.beginPath(); g.moveTo(x + 6, y - 46); g.lineTo(x + 62, y + 42); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
  g.fillStyle = shirt; g.beginPath(); g.roundRect(x - 17, y - 58, 34, 56, 12); g.fill(); g.stroke(); g.fillStyle = '#e9b48a'; g.beginPath(); g.arc(x, y - 72, 15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ecd29a'; g.beginPath(); g.moveTo(x - 33, y - 74); g.quadraticCurveTo(x, y - 86, x + 33, y - 74); g.lineTo(x, y - 106); g.closePath(); g.fill(); g.stroke();
}
function sampan(g) { rower(g, 236, 130, '#6fb5d8'); g.fillStyle = '#6fae45'; for (const [x, y] of [[96, 124], [122, 118], [146, 124], [110, 108], [134, 106]]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.stroke(); } hull(g, 12, 318, 146, 58, '#a5532f', '#e3a34f'); }
function marketBoat(g) {
  g.fillStyle = '#7a4a28'; for (const x of [130, 292]) g.fillRect(x, 74, 7, 90);
  g.fillStyle = '#f2ddb0'; g.fillRect(138, 96, 154, 70);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff6e6' : '#dd4a35'; g.beginPath(); g.moveTo(112 + i * 26, 46); g.lineTo(138 + i * 26, 46); g.lineTo(140 + i * 26 + (i - 4) * 2, 92); g.quadraticCurveTo(126 + i * 26 + (i - 4) * 2, 104, 112 + i * 26 + (i - 4) * 2, 92); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); } g.lineWidth = 3;
  g.fillStyle = '#e9b48a'; g.beginPath(); g.arc(214, 126, 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ecd29a'; g.beginPath(); g.moveTo(184, 124); g.quadraticCurveTo(214, 114, 244, 124); g.lineTo(214, 98); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b77fd0'; g.beginPath(); g.roundRect(196, 140, 36, 34, 10); g.fill(); g.stroke();
  for (const [x, c] of [[60, '#f39a2e'], [82, '#f39a2e'], [104, '#f3c53a'], [72, '#f3c53a'], [94, '#f39a2e'], [322, '#6fae45'], [346, '#6fae45'], [334, '#d94f62'], [366, '#d94f62']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 160 - (x === 72 || x === 94 || x === 334 ? 16 : 0), 13, 0, 7); g.fill(); g.stroke(); }
  hull(g, 10, 420, 178, 74, '#2f8f8a', '#f0c95a');
}
function ferry(g) {
  g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(70, 60, 270, 60, 10); g.fill(); g.stroke(); g.fillStyle = '#8fd0e8'; for (let i = 0; i < 7; i++) { g.beginPath(); g.roundRect(84 + i * 35, 72, 24, 24, 4); g.fill(); g.stroke(); }
  g.fillStyle = '#dd4a35'; g.beginPath(); g.roundRect(56, 44, 300, 20, 8); g.fill(); g.stroke();
  g.fillStyle = '#f6f2e8'; g.beginPath(); g.moveTo(8, 104); g.lineTo(420, 104); g.quadraticCurveTo(408, 152, 366, 156); g.lineTo(52, 156); g.quadraticCurveTo(20, 150, 8, 104); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3f86b8'; g.fillRect(24, 122, 380, 9);
}
function lamp(g) {
  g.fillStyle = '#2f6b58'; g.beginPath(); g.roundRect(60, 60, 10, 340, 4); g.fill(); g.stroke(); g.beginPath(); g.roundRect(50, 380, 30, 36, 5); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(22, 88); g.quadraticCurveTo(65, 124, 108, 88); g.stroke(); g.strokeStyle = '#2f6b58'; g.lineWidth = 6; g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
  g.fillStyle = '#fff8df'; for (const [x, y] of [[22, 74], [65, 40], [108, 74]]) { g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#f0506a'; for (const [x, y] of [[44, 156], [56, 164], [70, 160], [84, 154]]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } g.fillStyle = '#5fa845'; g.beginPath(); g.ellipse(64, 172, 24, 8, 0, 0, 7); g.fill(); g.stroke();
}

// ---- market umbrellas with fruit, flowers and cloth under them. 100 units are one metre, like all things on the street.
const UMB = [['#2f7fc0', '#fffaf0', 'fruit'], ['#e8973a', '#fffaf0', 'flowers'], ['#4f9d4a', '#fff3cf', 'fruit2']];
export const UMBRELLAS = ['made_umb0', 'made_umb1', 'made_umb2'];
let madeFor = '';
export function bakeUmbrellas(night, px) {
  const key = night + ' ' + px; if (madeFor === key) return; madeFor = key;
  UMB.forEach(([a, b, goods], i) => {
    const k = Math.min(1.6, px * 1.3), sheet = f => { const c = document.createElement('canvas'); c.width = Math.ceil(270 * k * f); c.height = Math.ceil(270 * k * f); const g = c.getContext('2d'); g.scale(k * f, k * f); g.lineJoin = g.lineCap = 'round'; umbrella(g, a, b, goods); return night ? tint(c, 'rgb(189,173,214)') : c; };
    const p = c => ({ img: c, x: 0, y: 0, w: c.width, h: c.height });
    addPiece(UMBRELLAS[i], { ...p(sheet(1)), lw: 270, lh: 270, ax: 0.5, ay: 0.985, half: p(sheet(0.5)), quarter: p(sheet(0.25)) });
  });
}
function umbrella(g, a, b, goods) {
  g.strokeStyle = INK; g.lineWidth = 4;
  g.fillStyle = '#b9814a'; g.beginPath(); g.roundRect(130, 60, 10, 200, 3); g.fill(); g.stroke();
  // Two steps of crates
  const ball = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 2.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); g.fill(); };
  const colors = goods === 'flowers' ? ['#f0506a', '#f7c53a', '#fff', '#c77fe0'] : goods === 'fruit' ? ['#f39a2e', '#f39a2e', '#d94f62', '#d94f62'] : ['#6fae45', '#f3c53a', '#6fae45', '#e0603a'];
  for (const [y, n, w] of [[186, 3, 210], [228, 3, 236]]) {
    const x0 = 135 - w / 2, cw = w / n;
    for (let i = 0; i < n; i++) {
      const c = colors[(i + (y > 200 ? 1 : 0)) % 4];
      if (goods === 'flowers') { g.strokeStyle = '#4f9d4a'; g.lineWidth = 4; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x0 + cw * (i + 0.5), y); g.lineTo(x0 + cw * i + 12 + j * (cw - 24) / 3, y - 26 - (j % 2) * 8); g.stroke(); } g.strokeStyle = INK; for (let j = 0; j < 4; j++) ball(x0 + cw * i + 12 + j * (cw - 24) / 3, y - 28 - (j % 2) * 9, 10, c); }
      else { for (let j = 0; j < 4; j++) ball(x0 + cw * i + 14 + j * (cw - 28) / 3, y - 6, 11, c); for (let j = 0; j < 3; j++) ball(x0 + cw * i + 21 + j * (cw - 42) / 2, y - 20, 11, c); }
      g.fillStyle = i % 2 ? '#c98d48' : '#d9a35d'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(x0 + cw * i + 2, y, cw - 4, 34, 4); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + cw * i + 4, y + 17); g.lineTo(x0 + cw * (i + 1) - 4, y + 17); g.stroke();
    }
  }
  // The roof: eight strips
  g.lineWidth = 3.4; const top = 14, low = 104;
  for (let i = 0; i < 8; i++) {
    const x0 = 6 + i * 32.25, x1 = x0 + 32.25; g.fillStyle = i % 2 ? b : a;
    g.beginPath(); g.moveTo(135, top); g.quadraticCurveTo(135 + (x0 - 135) * 0.72, top + 16, x0, low - 12); g.quadraticCurveTo((x0 + x1) / 2, low + 14, x1, low - 12); g.quadraticCurveTo(135 + (x1 - 135) * 0.72, top + 16, 135, top); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = a; g.beginPath(); g.arc(135, 12, 7, 0, 7); g.fill(); g.stroke();
}
