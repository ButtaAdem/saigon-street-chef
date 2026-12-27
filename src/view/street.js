// The street in depth, with plain Canvas 2D.
// Things in the world are at (x, z) in metres. Bigger distance = smaller: scale = focal / depth.
// Walls: the shopfront picture is cut into thin upright slices, and each slice is drawn at the size of its distance.
import { sprite, images, piece, putFine } from './sprites.js';
import { stage } from './stage.js';
import { clamp } from './draw.js';
import { loadWall, wallReady, drawWallsGl, timeWalls } from './walls-gl.js';

export const ROAD = 3.6, WALL = 6.2;        // half widths: road, and wall to wall
const EYE = 1.62, NEAR = 0.55, FAR = 150;
// The shopfront row is 36 metres long. How high it is depends on the picture: houses with roofs are taller.
const LONG = 36;
let TALL = 9;
const PAD = 0.12;                            // the shopfront row repeats, with a bit extra at its end

export const cam = { x: 0, z: 0, yaw: 0, sin: 0, cos: 1, f: 690, cx: 672, hy: 372, left: 0, right: 1344 };

export function aim(x, z, yaw, f, cx, hy) {
  cam.x = x; cam.z = z; cam.yaw = yaw; cam.sin = Math.sin(yaw); cam.cos = Math.cos(yaw);
  cam.f = f; cam.cx = cx; cam.hy = hy;
  cam.left = stage.left - 46; cam.right = stage.right + 46;
}

// ---- shopfront pictures
// A wall you look along gets squeezed a lot sideways and only a little in height.
// So there is a smaller copy for every pair: 1/2, 1/4 ... as wide, and 1/2, 1/4 ... as tall.
// Each slice takes the pair that fits it, and far shops stay sharp and calm.
const rows = {};
const WIDE = 7, HIGH = 4;
export function prepareWalls(name) {
  const f = Math.max(0.125, Math.min(1, Math.round(stage.scale * stage.dpr * 10) / 16));        // never nothing, however tiny the window
  if (loadWall(name, images[name])) timeWalls(name, stage.canvas.width, stage.canvas.height);
  if (rows[name] && rows[name].f === f) { TALL = rows[name].tall; return rows[name]; }
  const src = images[name] || plainRow(name);
  TALL = LONG * src.height / src.width;
  const w0 = Math.max(128, Math.round((src.width * f) / 128) * 128), h0 = Math.max(32, Math.round((src.height * f) / 32) * 32);
  const list = { f, w: w0, h: h0, at: [], tall: TALL, low: solidTo(src) };
  for (let v = 0; v < HIGH; v++) for (let u = 0; u < WIDE; u++) {
    if (u < v || u > v + 4) { list.at.push(null); continue; }
    const w = w0 / 2 ** u, h = h0 / 2 ** v, pad = Math.ceil(u < 2 ? 40 : w * PAD), c = document.createElement('canvas');
    c.width = w + pad; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    // Always halve from the next bigger one, that keeps it clean
    const from = u > v || v === 0 ? (u ? list.at[v * WIDE + u - 1] : null) : list.at[(v - 1) * WIDE + u];
    const pic = from ? from.c : src, pw = from ? from.w : src.width, ph = from ? from.h : src.height;
    g.drawImage(pic, 0, 0, pw, ph, 0, 0, w, h); g.drawImage(pic, 0, 0, pw, ph, w, 0, w, h);
    list.at.push({ c, w, h, pad });
  }
  list.small = list.at[WIDE * 2 + 2];          // for the mirrors
  return (rows[name] = list);
}
// Up to which height every house is solid, in metres over the ground. Above that there are gaps between the roofs.
function solidTo(src) {
  const c = document.createElement('canvas'), w = 512, h = Math.round(w * src.height / src.width); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let row = 0;
  for (let x = 0; x < w; x++) for (let y = h - 1; y >= row; y--) if (d[(y * w + x) * 4 + 3] < 250) { row = y + 1; break; }
  return TALL * (1 - row / h) - 0.1;
}
// How high the lowest roof stands over your eyes, for whoever wants to know what the houses hide
export const roofLow = name => (rows[name] ? rows[name].low - EYE : 0);
function plainRow(name) {
  const c = document.createElement('canvas'); c.width = 3600; c.height = 900;
  const g = c.getContext('2d'), night = name.includes('night');
  const tones = night ? ['#6b5a6e', '#75607a', '#5e6a80', '#7a6a62'] : ['#f0d79c', '#e8c37e', '#cfe0c8', '#f2c9a8', '#bcd7de'];
  for (let i = 0; i < 9; i++) {
    const x = i * 400, top = 60 + ((i * 97) % 160);
    g.fillStyle = tones[i % tones.length]; g.fillRect(x, top, 398, 900 - top);
    g.fillStyle = night ? '#ffd27a' : '#6f9a94'; for (let k = 0; k < 3; k++) g.fillRect(x + 50 + k * 110, top + 80, 60, 110);
    g.fillStyle = ['#d9583c', '#4a86c8', '#3f9d78', '#e0a63c'][i % 4]; g.fillRect(x + 10, 520, 380, 70);
    g.fillStyle = night ? '#ffbf62' : '#7a5b45'; g.fillRect(x + 40, 600, 320, 300);
  }
  return c;
}

// ---- walls
// Everything is drawn on a grid 16 times finer than the world, in whole numbers.
// Whole numbers make no garbage when they go to the canvas, and there are thousands of them a second.
export const FINE = 16;
const COLS = 460, MAX = 1200;
const depth = new Float32Array(COLS);          // how far the wall is, every 4 units across
const sX = new Int32Array(MAX), sW = new Int32Array(MAX), sU = new Int32Array(MAX), sN = new Int32Array(MAX), sM = new Uint8Array(MAX), sS = new Float32Array(MAX);
// at, from, to, picture shift, and the screen edges it has to stay between
const ARG = new Float64Array(6);
function args(at, p0, p1, off, lo, hi) { ARG[0] = at; ARG[1] = p0; ARG[2] = p1; ARG[3] = off; ARG[4] = lo; ARG[5] = hi; }
let pics = null, perMetre = 1, count = 0, T0 = null;
const TM = new Float64Array(6);

// crossings: where other streets cut through. look: how far each wall's picture is shifted.
// look.a to look.b: no houses on the left there, that's the river. look.nextA: the same for the street behind the corner.
export function drawWalls(g, name, crossings, n, look) {
  pics = prepareWalls(name);
  perMetre = pics.w / LONG;
  T0 = g.getTransform();
  TM[0] = T0.a; TM[1] = T0.b; TM[2] = T0.c; TM[3] = T0.d; TM[4] = T0.e; TM[5] = T0.f;       // every look at the browser's own matrix makes a new number, so only once
  depth.fill(FAR);
  smooth = wallReady(name); found = 0;
  // Side streets first, the walls next to you cover what you can't see of them.
  for (let i = 0; i < n; i++) {
    const c = crossings[i], real = i === look.turnAt;
    for (let side = -1; side <= 1; side += 2) {
      const mine = real && side === look.turn;            // the street you turn into keeps its picture
      if (side < 0 && c > look.a && c < look.b) continue;
      const long = side * (mine ? Math.min(62, look.nextA) : 62);
      const lo = side < 0 ? edge(-WALL, c - WALL, cam.left) : -1e9, hi = side > 0 ? edge(WALL, c - WALL, cam.right) : 1e9;
      if (cam.z < c + WALL) { args(c + WALL, side * WALL, side > 0 ? long : side * 62, mine ? (side > 0 ? look.nextLeft : look.nextRight) : 31 + i * 17, lo, hi); wall(g, 1, 1); }
      if (cam.z > c - WALL) { args(c - WALL, side * WALL, side < 0 ? long : side * 62, mine ? (side > 0 ? look.nextRight : look.nextLeft) : 11 + i * 23, -1e9, 1e9); wall(g, 1, -1); }
    }
  }
  // Where the river ends, the first house shows you its side
  if (look.b > look.a && look.b < 1e5 && cam.z < look.b) { args(look.b, -WALL, -200, 47, -1e9, 1e9); wall(g, 1, 1); }
  for (let side = -1; side <= 1; side += 2) {
    let from = cam.z - 8;
    const end = cam.z + FAR;
    while (from < end) {
      for (let i = 0; i < n; i++) if (from > crossings[i] - WALL - 0.01 && from < crossings[i] + WALL) from = crossings[i] + WALL;
      if (side < 0 && from > look.a - 0.01 && from < look.b) { from = look.b; if (from >= end) break; }
      let to = side < 0 && look.b > look.a && look.a > from ? Math.min(end, look.a) : end;
      for (let i = 0; i < n; i++) if (crossings[i] - WALL > from && crossings[i] - WALL < to) to = crossings[i] - WALL;
      args(side * WALL, from, to, side > 0 ? look.right : look.left, -1e9, 1e9); wall(g, 0, side > 0 ? -1 : 1);
      from = to + 0.001;
      if (to < end) from = to + WALL * 2;
    }
  }
  if (smooth) drawWallsGl(g, name, walls, found, cam, TALL - EYE, -EYE, TM, name.includes('night') ? FOG_NIGHT : FOG_DAY);
  g.setTransform(T0);
}
// Walls for the graphics card, far ones first. The same objects every picture, so nothing has to be thrown away.
let smooth = false, found = 0;
const walls = Array.from({ length: 90 }, () => ({ xa: 0.5, xb: 0.5, za: 0.5, zb: 0.5, p0: 0.5, p1: 0.5, u0: 0.5, u1: 0.5, shade: 0.5, key: 0.5 }));
const FOG_DAY = [0.98, 0.91, 0.76, 0.5], FOG_NIGHT = [0.5, 0.32, 0.4, 0.42];
function keep(axis, dir, at, off, a, b, xa, xb, za, zb) {
  if (found >= walls.length) return;
  const zA = za + a * zb, zB = za + b * zb, key = (zA + zB) / 2;
  let i = found++;
  const o = walls[i];
  o.xa = xa; o.xb = xb; o.za = za; o.zb = zb; o.p0 = a; o.p1 = b; o.key = key; o.shade = axis ? 0.9 : at < 0 ? 1 : 0.95;
  const turn = Math.floor((a * dir + off) / LONG);
  o.u0 = (a * dir + off) / LONG - turn; o.u1 = (b * dir + off) / LONG - turn;
  while (i > 0 && walls[i - 1].key < key) { walls[i] = walls[i - 1]; i--; }
  walls[i] = o;
  // How far away the nearest wall is, for every bit of the screen. 1 / distance is a straight line across it.
  const xA = cam.cx + ((xa + a * xb) / zA) * cam.f, xB = cam.cx + ((xa + b * xb) / zB) * cam.f, l = Math.min(xA, xB), r = Math.max(xA, xB), m = Math.abs(xB - xA) < 1e-6 ? 0 : (1 / zB - 1 / zA) / (xB - xA);
  for (let c = Math.max(0, Math.floor((l - cam.left) / 4)), e = Math.min(COLS - 1, Math.floor((r - cam.left) / 4)); c <= e; c++) { const z = 1 / (1 / zA + m * (clamp(cam.left + c * 4 + 2, l, r) - xA)); if (z < depth[c]) depth[c] = z; }
}

// Where a corner is on the screen, or the edge of the screen when it is behind you.
function edge(x, z, other) {
  const dx = x - cam.x, dz = z - cam.z, zc = dx * cam.sin + dz * cam.cos;
  return zc < NEAR ? (other < cam.cx ? -1e9 : 1e9) : cam.cx + ((dx * cam.cos - dz * cam.sin) / zc) * cam.f;
}

// One flat wall, cut into slices that follow the picture. axis 0: x is fixed, it runs along z. axis 1: the other way.
function wall(g, axis, dir) {
  const at = ARG[0], p0 = ARG[1], p1 = ARG[2], off = ARG[3], lo = ARG[4], hi = ARG[5];
  // Position p along the wall, seen from the camera: depth = za + p*zb, sideways = xa + p*xb
  const fixed = axis === 0 ? at - cam.x : at - cam.z, start = axis === 0 ? cam.z : cam.x;
  const za = axis === 0 ? fixed * cam.sin - start * cam.cos : fixed * cam.cos - start * cam.sin, zb = axis === 0 ? cam.cos : cam.sin;
  const xa = axis === 0 ? fixed * cam.cos + start * cam.sin : -fixed * cam.sin - start * cam.cos, xb = axis === 0 ? -cam.sin : cam.cos;
  let a = Math.min(p0, p1), b = Math.max(p0, p1);
  // Only the part in front of you and on the screen
  const L = (Math.max(lo, cam.left) - cam.cx) / cam.f, R = (Math.min(hi, cam.right) - cam.cx) / cam.f;
  for (let i = 0; i < 4; i++) {
    const k = i === 0 ? za - NEAR : i === 1 ? xa - L * za : i === 2 ? R * za - xa : FAR - za;
    const m = i === 0 ? zb : i === 1 ? xb - L * zb : i === 2 ? R * zb - xb : -zb;
    if (Math.abs(m) < 1e-9) { if (k < 0) b = a; } else if (m > 0) a = Math.max(a, -k / m); else b = Math.min(b, -k / m);
  }
  if (b - a < 0.02) return;
  if (smooth) return keep(axis, dir, at, off, a, b, xa, xb, za, zb);
  // Walk away from you, in whole pixels of the picture
  const nearA = za + a * zb <= za + b * zb, way = nearA ? 1 : -1, last = nearA ? b : a;
  let p = nearA ? a : b, m = 0, per = perMetre;
  const step = (way * dir) | 0, wide = pics.w | 0, px = stage.scale * stage.dpr;
  // U counts pixels and stays a whole number all the way, else every slice leaves something to throw away
  let U = (Math.floor((p * dir + off) * per) | 0) + (step < 0 ? 1 : 0) | 0;
  p = (U / per - off) * dir;
  count = 0;
  let close = 0;
  while ((last - p) * way > 0 && count < MAX) {
    const z = Math.max(NEAR * 0.8, za + p * zb), x = xa + p * xb;
    const grow = (Math.abs(xb * z - x * zb) / (z * z)) * cam.f;              // screen units per metre here
    const want = z < CLOSE ? 5 : Math.abs(cam.cx + (x / z) * cam.f - cam.cx) > 310 ? 10 : 6;
    // A smaller picture when it is far. Only where both pictures share a pixel edge.
    while (m < WIDE - 1 && (per / grow / px) > 1.35) {
      if (U & 1) break;
      m++; per /= 2; U >>= 1;
    }
    let len = Math.round((want / grow) * per) | 0; if (len < 1) len = 1;
    if (m < WIDE - 1 && (U + step * len) & 1) len++;                  // stay on even pixels, so it can change next time
    const W0 = wide >> m, most = m < 2 ? 40 : Math.floor(W0 * PAD) | 0;
    if (len > most) len = most;
    const q = ((((step > 0 ? U : U - len) % W0) + W0) % W0) | 0;
    const U1 = (U + step * len) | 0, p1_ = (U1 / per - off) * dir, z1 = Math.max(NEAR * 0.8, za + p1_ * zb);
    const x0 = cam.cx + (x / z) * cam.f, x1 = cam.cx + ((xa + p1_ * xb) / z1) * cam.f;
    const l = Math.min(x0, x1), r = Math.max(x0, x1);
    sX[count] = (Math.round(l * FINE) | 0); sW[count] = (Math.round(r * FINE) | 0) - sX[count] + 8;
    sU[count] = q; sN[count] = len; sM[count] = m;
    sS[count] = (cam.f / z + cam.f / z1) / 2;
    for (let i = Math.max(0, Math.floor((l - cam.left) / 4)), e = Math.min(COLS - 1, Math.floor((r - cam.left) / 4)); i <= e; i++) depth[i] = (z + z1) / 2;
    count++;
    if (z < CLOSE) close = count;
    U = U1; p = p1_;
  }
  if (!count) return;
  // Slices lean with the wall, so roofs and awnings run in clean lines. A flat wall leans the same everywhere.
  const zA = za + a * zb, zB = za + b * zb, xA = (xa + a * xb) / zA, xB = (xa + b * xb) / zB;
  const lean = Math.abs(xB - xA) < 1e-6 ? 0 : (1 / zB - 1 / zA) / (xB - xA);
  // Each strip is only right at its middle, so the shop next to you gets more and thinner strips. Else you see steps.
  LEAN[0] = lean;       // handed over in lists: a decimal number given to a function is a new thing to throw away each time
  for (let i = 0; close && i < CLOSE_BANDS.length; i += 3) band(g, CLOSE_BANDS, i, 0, close);
  for (let i = 0; close < count && i < BANDS.length; i += 3) band(g, BANDS, i, close, count);
}
// Top, bottom and middle of each strip, in metres above your eyes
const CLOSE = 8, LEAN = new Float64Array(1);
// 20 = up to the roofs, however high the picture is
const BANDS = [20, 5.5, 6.6, 5.54, 3.2, 4.4, 3.28, 0, 1.5, 0.1, -EYE, -0.9];
const CLOSE_BANDS = [20, 6.4, 7.2, 6.44, 4.4, 5.2, 4.44, 3.2, 3.8, 3.24, 2.3, 2.75, 2.34, 1.5, 1.9, 1.54, 0.7, 1.1, 0.74, 0, 0.35, 0.04, -0.7, -0.35, -0.66, -EYE, -1.1];
// Slices i0 to i1, from height h1 down to h0 above the eye. The lean is right at height hm.
function band(g, list, at, i0, i1) {
  const h1 = Math.min(list[at], TALL - EYE), h0 = list[at + 1]; if (h1 <= h0) return;
  const b = -list[at + 2] * LEAN[0], k = 1 / FINE, top = (stage.top - 60) * FINE;
  g.setTransform((TM[0] + TM[2] * b) * k, (TM[1] + TM[3] * b) * k, TM[2] * k, TM[3] * k, TM[4], TM[5]);
  const px = stage.scale * stage.dpr;
  let M = null, was = -1, v0 = 0, v1 = 0, per = 1;
  for (let i = i0; i < i1; i++) {
    const s = sS[i], u = sM[i];
    let v = 0;
    while (v < HIGH - 1 && v < u && pics.h / TALL / 2 ** v / (s * px) > 1.5) v++;
    if (u > v + 4) v = u - 4;
    const key = v * WIDE + u;
    if (key !== was) { was = key; M = pics.at[key]; per = M.h / TALL; v0 = (Math.round((TALL - EYE - h1) * per) | 0); v1 = (Math.round((TALL - EYE - h0) * per) | 0); }
    const y0 = (Math.round((cam.hy - (TALL - EYE - v0 / per) * s) * FINE) | 0), y1 = (Math.round((cam.hy - (TALL - EYE - v1 / per) * s) * FINE) | 0);
    if (y1 < top) continue;
    g.drawImage(M.c, sU[i], v0, sN[i], v1 - v0, sX[i], y0 - (Math.round(b * (sX[i] + sW[i] / 2)) | 0), sW[i], y1 - y0 + 8);
  }
}

// Hidden behind a corner?
export function hidden(sx, z) {
  const i = Math.floor((sx - cam.left) / 4);
  return i >= 0 && i < COLS && z > depth[i] + 0.8;
}

// ---- the ground: flat shapes with four corners, cut at the lens
// Drawn on the fine grid too, so scale the canvas by 1 / FINE first.
const inX = new Float64Array(8), inZ = new Float64Array(8), outX = new Int32Array(12), outY = new Int32Array(12);
function shape(g, n) {
  let m = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, za = inZ[i], zb = inZ[j];
    if (za >= NEAR) { const s = cam.f / za; outX[m] = (Math.round((cam.cx + inX[i] * s) * FINE) | 0); outY[m++] = (Math.round((cam.hy + EYE * s) * FINE) | 0); }
    if ((za >= NEAR) !== (zb >= NEAR)) {
      const q = (NEAR - za) / (zb - za), s = cam.f / NEAR;
      outX[m] = (Math.round((cam.cx + (inX[i] + (inX[j] - inX[i]) * q) * s) * FINE) | 0); outY[m++] = (Math.round((cam.hy + EYE * s) * FINE) | 0);
    }
  }
  if (m < 3) return;
  g.moveTo(outX[0], outY[0]);
  for (let i = 1; i < m; i++) g.lineTo(outX[i], outY[i]);
  g.closePath();
}
function corner(i, x, z) { const dx = x / 100 - cam.x, dz = z / 100 - cam.z; inX[i] = dx * cam.cos - dz * cam.sin; inZ[i] = dx * cam.sin + dz * cam.cos; }

// Adds one flat rectangle to the open path. Centimetres, so the numbers stay whole.
export function flat(g, x0, z0, x1, z1) {
  corner(0, x0, z0); corner(1, x0, z1); corner(2, x1, z1); corner(3, x1, z0);
  shape(g, 4);
}
export const cm = v => (Math.round(v * 100) | 0);

// ---- standing things
export const spot = { x: 0, y: 0, s: 0, z: 0 };
// Whole centimetres in, `spot` out.
export function project(x, z, up = 0) {
  const dx = x / 100 - cam.x, dz = z / 100 - cam.z, zc = dx * cam.sin + dz * cam.cos;
  spot.z = zc;
  if (zc < NEAR) return false;
  spot.s = cam.f / zc;
  spot.x = cam.cx + (dx * cam.cos - dz * cam.sin) * spot.s;
  spot.y = cam.hy + (EYE - up / 100) * spot.s;
  return true;
}

// Draws a picture standing on the ground at `spot`. The delivery art is stored at 100 units per metre.
export function stand(g, o, alpha) {
  const p = piece(o.name), s = (o.size * spot.s) / (p ? 100 : 40), half = (p ? p.lw : 60) * s;
  if (spot.x + half < cam.left || spot.x - half > cam.right) return;
  const a = alpha * clamp((112 - spot.z) / 22);
  if (!p) return sprite(g, o.name, spot.x, spot.y, s);
  if (a <= 0) return;
  const w = (Math.round(p.lw * s * 16) | 0), h = (Math.round(p.lh * s * 16) | 0), y = (Math.round((spot.y - o.up * spot.s) * 16 - h * p.ay) | 0);
  if (a < 1) g.globalAlpha = a;
  if (o.flip < 0) { g.scale(-1, 1); putFine(g, p, (Math.round(-spot.x * 16 - w * (1 - p.ax)) | 0), y, w, h); g.scale(-1, 1); }
  else putFine(g, p, (Math.round(spot.x * 16 - w * p.ax) | 0), y, w, h);
  if (a < 1) g.globalAlpha = 1;
}
export { FAR, EYE };
