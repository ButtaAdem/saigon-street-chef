// Shapes and letters in the style of the mockup: cream cards, dark-brown outline, golden pop text.
import { stage } from './stage.js';
export const C = {
  ink: '#4a2a16', inkSoft: '#7a5231', cream: '#fff6df', cream2: '#fbe6bd', line: '#5b3519',
  orange: '#d9803a', orangeDark: '#a9561f', gold: '#ffd257', goldDark: '#f3a72c',
  green: '#6fb63c', greenDark: '#3f7d22', yellow: '#f2b431', red: '#e2512f', redDark: '#a82f18',
  dark: '#3a2215', white: '#ffffff', wood: '#e9b872', woodDark: '#c98d48', gray: '#b9a68c',
};

const TITLE = 'Bungee, "Baloo 2", sans-serif';
const BODY = '"Baloo 2", "Trebuchet MS", sans-serif';
const fonts = new Map();
function font(size, weight, title) {
  const k = size * 10000 + weight + (title ? 1 : 0);
  let f = fonts.get(k);
  if (!f) fonts.set(k, f = `${title ? 400 : weight} ${size}px ${title ? TITLE : BODY}`);
  return f;
}

const widths = new Map();
export function textWidth(g, str, size, weight = 700, title = false) {
  const f = font(size, weight, title);
  let m = widths.get(f);
  if (!m) widths.set(f, m = new Map());
  let w = m.get(str);
  if (w === undefined) {
    if (m.size > 600) m.clear();
    g.font = f;
    m.set(str, w = g.measureText(str).width);
  }
  return w;
}

// The page tests read every line that was drawn from here.
export const drawn = { on: false, list: [] };

// On a phone small letters grow to 10 px, as long as they fit their box. Here and nowhere else.
const LEAST = 10;
export const readable = size => (stage.small ? Math.max(size, Math.min(LEAST / stage.scale, size * 1.6)) : size);

// y is the middle of the letters. Lines that are too long get smaller, never cut.
export function write(g, str, x, y, size, color = C.ink, align = 'left', max = 0, weight = 700, outline = null, outlineW = 0, title = false) {
  const asked = size; if (stage.small) size = Math.round(readable(size) * 10) / 10;
  let w = textWidth(g, str, size, weight, title), s = size;
  if (max && w > max) { s = Math.max(8, Math.floor((size * max / w) * 10) / 10); w = textWidth(g, str, s, weight, title); }
  g.font = font(s, weight, title);
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  const by = y + s * (title ? 0.36 : 0.32);
  if (outline) {
    g.lineJoin = 'round';
    g.strokeStyle = outline;
    g.lineWidth = outlineW;
    g.strokeText(str, x, by);
  }
  g.fillStyle = color;
  g.fillText(str, x, by);
  if (drawn.on) drawn.list.push({ str, w, max, size: s, asked, px: s * stage.scale });
  return w;
}

// Splits a long line into lines that fit. Cached, so it costs nothing while playing.
const wraps = new Map();
export function wrap(g, str, size, max, weight = 600) {
  const k = str + '|' + size + '|' + max + '|' + weight;
  let lines = wraps.get(k);
  if (lines) return lines;
  lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && textWidth(g, next, size, weight) > max) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  if (wraps.size > 300) wraps.clear();
  wraps.set(k, lines);
  return lines;
}
export function writeLines(g, str, x, y, size, color, align, max, gap = 1.15, weight = 600) {
  // Bigger on a phone, but never so big that it needs one more line
  if (stage.small) { const n = wrap(g, str, size, max, weight).length; let s = readable(size); while (s > size && wrap(g, str, s, max, weight).length > n) s -= 0.4; size = Math.max(size, s); }
  const lines = wrap(g, str, size, max, weight);
  for (let i = 0; i < lines.length; i++) write(g, lines[i], x, y + i * size * gap, size, color, align, max, weight);
  return lines.length * size * gap;
}

// Big golden letters with a thick dark edge. One gradient, scaled, so nothing new is made per frame.
let goldFill = null, greenFill = null, redFill = null, whiteFill = null;
function fills(g) {
  const make = (a, b, c) => { const f = g.createLinearGradient(0, -15, 0, 14); f.addColorStop(0, a); f.addColorStop(0.5, b); f.addColorStop(1, c); return f; };
  goldFill = make('#fff3a8', '#ffd24a', '#f39a1f');
  greenFill = make('#e8ffb0', '#9be04f', '#4fae2c');
  redFill = make('#ffd0b0', '#ff7a4a', '#d93a1e');
  whiteFill = make('#ffffff', '#fff6df', '#f3dcae');
}
export function pop(g, str, x, y, size, kind = 'gold', align = 'center', max = 0, rot = 0) {
  if (!goldFill) fills(g);
  let w = textWidth(g, str, 40, 800);
  let s = size / 40;
  if (max && w * s > max) s = max / w;
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.scale(s, s);
  g.font = font(40, 800, false);
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  g.strokeStyle = '#4a2110';
  g.lineWidth = 11;
  g.strokeText(str, 0, 13 + 1.5);
  g.fillStyle = kind === 'gold' ? goldFill : kind === 'green' ? greenFill : kind === 'red' ? redFill : whiteFill;
  g.fillText(str, 0, 13);
  g.restore();
  if (drawn.on) drawn.list.push({ str, w: w * s, max, size: s * 40, asked: size, px: s * 40 * stage.scale });
}

export function box(g, x, y, w, h, r, fill, line = C.line, lw = 3) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line && lw) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); }
}

// A cream card with a soft drop shadow drawn as a plain shape.
export function card(g, x, y, w, h, r = 14, fill = C.cream) {
  box(g, x + 1, y + 6, w, h, r, 'rgba(40,16,4,.3)', null);
  box(g, x, y, w, h, r, fill, C.line, 3);
  g.globalAlpha *= 0.7;
  box(g, x + 4, y + 4, w - 8, h - 8, Math.max(2, r - 4), null, '#ffffff', 1.5);
  g.globalAlpha /= 0.7;
}

export function ring(g, x, y, r, fill, line = C.line, lw = 3) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line && lw) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); }
}

// Colors that run from top to bottom. Made once per height and kept: a box is always drawn from its own corner.
const runs = new Map();
// stops has to be one fixed list, it is the key. Nothing new is made once a color run is there.
export function run(g, stops, h) {
  let own = runs.get(stops);
  if (!own) runs.set(stops, own = new Map());
  const k = Math.round(h * 2);
  let f = own.get(k);
  if (!f) { f = g.createLinearGradient(0, 0, 0, h); for (let i = 0; i < stops.length; i += 2) f.addColorStop(stops[i], stops[i + 1]); if (own.size > 60) own.clear(); own.set(k, f); }
  return f;
}
const RUN_GLOSS = [0, 'rgba(255,255,255,.5)', 1, 'rgba(255,255,255,.06)'],
  RUN_WOOD = [0, '#eebf7c', 0.5, '#dca25a', 1, '#bf8040'],
  RUN_WOODEDGE = [0, 'rgba(255,240,205,.85)', 0.4, 'rgba(255,240,205,.08)', 1, 'rgba(90,44,14,.3)'],
  RUN_FRAME = [0, '#e8b26c', 1, '#b87538'],
  RUN_PAPER = [0, '#fffaea', 1, '#fdeac4'];
function shape(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }

const BAR = {
  green: [0, '#c4f07c', 0.42, '#7fcb42', 1, '#4f9a28'], yellow: [0, '#ffe58a', 0.42, '#ffc93f', 1, '#e59a1a'], red: [0, '#ffb48c', 0.42, '#f4623c', 1, '#c93a1e'],
  orange: [0, '#ffe08a', 0.42, '#ffac38', 1, '#e37f17'], blue: [0, '#bfe8ff', 0.42, '#62b8ee', 1, '#2f86c6'],
};
// All of it in sixteenths of a unit, whole numbers: there are up to ten bars in every picture, and decimals leave something to throw away.
export function bar(g, x, y, w, h, share, color = 'green', back = '#5a3b26') {
  const X = Math.round(x * 16) | 0, Y = Math.round(y * 16) | 0, Wd = Math.round(w * 16) | 0, H = Math.round(h * 16) | 0;
  g.scale(0.0625, 0.0625);
  g.beginPath(); g.roundRect(X, Y, Wd, H, H >> 1); g.fillStyle = back; g.fill(); g.strokeStyle = C.dark; g.lineWidth = 32; g.stroke();
  // Darker along its upper edge, so it looks like a groove
  const groove = Math.max(32, (H * 36 / 100) | 0) | 0; g.beginPath(); g.roundRect(X + 24, Y + 24, Wd - 48, groove, Math.min(H >> 2, groove >> 1)); g.fillStyle = 'rgba(20,8,2,.28)'; g.fill();
  const inner = Wd - 64, ih = H - 64, part = (share <= 0 ? 0 : share >= 1 ? inner : Math.round(share * inner)) | 0;
  if (part >= 16) {
    const fw = Math.max(part, Math.min(ih, inner)) | 0;
    g.translate(X + 32, Y + 32);
    g.beginPath(); g.roundRect(0, 0, fw, ih, Math.min(fw, ih) >> 1); g.fillStyle = run(g, BAR[color], ih); g.fill();
    if (part > ih + 32) { const gh = Math.max(26, ih / 5 | 0) | 0; g.beginPath(); g.roundRect((ih * 2 / 5) | 0, Math.max(16, ih / 7 | 0) | 0, part - ((ih * 4 / 5) | 0), gh, gh >> 1); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); }
    g.translate(-X - 32, -Y - 32);
  }
  g.scale(16, 16);
}

// Round-corner button: a glossy candy top on a dark foot.
const PLATE = {
  orange: ['#ffbd6b', '#f3913a', '#dd7421', '#8f4213', '#ffe0b0'], green: ['#b3ea68', '#76c63f', '#529f28', '#2f6a17', '#e2ffb4'],
  gray: ['#ded2bd', '#c3b59d', '#a89a81', '#75674f', '#f4ecdf'], cream: ['#fffdf4', '#fff0cf', '#f6dba8', '#b67e42', '#ffffff'], red: ['#ff9c78', '#ee5a38', '#cc3d22', '#822010', '#ffd0bb'],
};
for (const k in PLATE) { const c = PLATE[k]; PLATE[k] = { top: [0, c[0], 0.5, c[1], 1, c[2]], edge: [0, c[4], 0.45, 'rgba(255,255,255,.12)', 1, 'rgba(255,255,255,.2)'], foot: c[3] }; }
export function plate(g, x, y, w, h, look = 'orange', r = 12) {
  const c = PLATE[look] || PLATE.orange;
  r = Math.min(r, h / 2);
  shape(g, x + 1, y + 8, w, h, r); g.fillStyle = 'rgba(40,16,4,.26)'; g.fill();
  box(g, x, y + 5, w, h, r, c.foot, C.line, 3);
  g.translate(x, y);
  shape(g, 0, 0, w, h, r); g.fillStyle = run(g, c.top, h); g.fill(); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke();
  // Light along the inner edge, brightest on top
  shape(g, 3, 3, w - 6, h - 6, r - 3); g.strokeStyle = run(g, c.edge, h); g.lineWidth = 2; g.stroke();
  const gh = Math.min(h * 0.38, 24);
  shape(g, 6, 5, w - 12, gh, Math.min(r - 4, gh / 2)); g.fillStyle = run(g, RUN_GLOSS, gh); g.fill();
  g.translate(-x, -y);
}

// A wooden plate with grain and two nails: signs, names, frames.
export function woodPlate(g, x, y, w, h, r = 10, nails = true, line = 2.6) {
  shape(g, x + 1.5, y + 4, w, h, r); g.fillStyle = 'rgba(40,16,4,.38)'; g.fill();
  g.translate(x, y);
  shape(g, 0, 0, w, h, r); g.fillStyle = run(g, RUN_WOOD, h); g.fill(); g.strokeStyle = C.line; g.lineWidth = line; g.stroke();
  g.strokeStyle = 'rgba(122,70,28,.36)'; g.lineWidth = Math.max(1, h * 0.028); g.lineCap = 'round';
  g.beginPath();
  for (let i = 1; i < 4; i++) { const yy = h * i / 4, a = w * (0.06 + 0.05 * i), b = w * (0.95 - 0.07 * ((i * 2) % 3)); g.moveTo(a, yy); g.quadraticCurveTo(w * 0.5, yy + h * 0.05 * (i % 2 ? 1 : -1), b, yy); }
  g.stroke();
  shape(g, line, line, w - line * 2, h - line * 2, r - line); g.strokeStyle = run(g, RUN_WOODEDGE, h); g.lineWidth = Math.max(1.4, line * 0.6); g.stroke();
  if (nails) for (const nx of [Math.min(12, h * 0.36), w - Math.min(12, h * 0.36)]) { const q = Math.min(4, h * 0.1); g.fillStyle = '#6b3d18'; g.beginPath(); g.arc(nx, h / 2, q, 0, 7); g.fill(); g.fillStyle = 'rgba(255,236,196,.75)'; g.beginPath(); g.arc(nx - q * 0.3, h / 2 - q * 0.35, q * 0.4, 0, 7); g.fill(); }
  g.translate(-x, -y);
}

// Card for clocks and money while you play: cream paper in a thin wooden frame.
export function hudCard(g, x, y, w, h, r = 16) {
  shape(g, x + 1, y + 5, w, h, r); g.fillStyle = 'rgba(40,16,4,.34)'; g.fill();
  g.translate(x, y);
  shape(g, 0, 0, w, h, r); g.fillStyle = run(g, RUN_FRAME, h); g.fill(); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke();
  shape(g, 5, 5, w - 10, h - 10, r - 4); g.fillStyle = run(g, RUN_PAPER, h); g.fill(); g.strokeStyle = 'rgba(122,70,28,.55)'; g.lineWidth = 1.6; g.stroke();
  g.translate(-x, -y);
}

// Little signs, drawn so they stay sharp at any size.
export function icon(g, name, x, y, s, color = C.cream) {
  g.save();
  g.translate(x, y);
  g.scale(s / 24, s / 24);
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineWidth = 3.4;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  switch (name) {
    case 'pause': g.roundRect(-7.5, -8.5, 5.4, 17, 2); g.roundRect(2.1, -8.5, 5.4, 17, 2); g.fill(); break;
    case 'play': g.moveTo(-5.5, -8.5); g.lineTo(8.5, 0); g.lineTo(-5.5, 8.5); g.closePath(); g.fill(); g.stroke(); break;
    case 'book': g.lineWidth = 2.4; g.moveTo(0, -6); g.quadraticCurveTo(-5, -9, -10.5, -7.5); g.lineTo(-10.5, 7); g.quadraticCurveTo(-5, 5.5, 0, 8.5); g.quadraticCurveTo(5, 5.5, 10.5, 7); g.lineTo(10.5, -7.5); g.quadraticCurveTo(5, -9, 0, -6); g.lineTo(0, 8); g.stroke(); g.beginPath(); g.lineWidth = 1.6; for (const d of [-1, 1]) for (const yy of [-3, 0.5, 4]) { g.moveTo(d * 3, yy + 0.7); g.lineTo(d * 7.6, yy); } g.stroke(); break;
    case 'left': g.moveTo(5, -8.5); g.lineTo(-5, 0); g.lineTo(5, 8.5); g.lineWidth = 4.6; g.stroke(); break;
    case 'right': g.moveTo(-5, -8.5); g.lineTo(5, 0); g.lineTo(-5, 8.5); g.lineWidth = 4.6; g.stroke(); break;
    case 'x': g.moveTo(-6, -6); g.lineTo(6, 6); g.moveTo(6, -6); g.lineTo(-6, 6); g.lineWidth = 4.4; g.stroke(); break;
    case 'gear': for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a) * 9.4, Math.sin(a) * 9.4); } g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc(0, 0, 5.4, 0, 7); g.lineWidth = 4.2; g.stroke(); break;
    case 'full': for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.moveTo(a * 8, b * 3); g.lineTo(a * 8, b * 8); g.lineTo(a * 3, b * 8); } g.lineWidth = 3; g.stroke(); break;
    case 'again': g.arc(0, 0, 7, -0.6, 4.4); g.lineWidth = 3.6; g.stroke(); g.beginPath(); g.moveTo(3, -9); g.lineTo(10, -4.5); g.lineTo(2.4, -1); g.closePath(); g.fill(); break;
    case 'check': g.moveTo(-7, 0.5); g.lineTo(-2, 6); g.lineTo(8, -6); g.lineWidth = 4.6; g.stroke(); break;
    case 'up': g.moveTo(0, -8); g.lineTo(8, 1); g.lineTo(3.4, 1); g.lineTo(3.4, 8); g.lineTo(-3.4, 8); g.lineTo(-3.4, 1); g.lineTo(-8, 1); g.closePath(); g.fill(); break;
    case 'map': g.lineWidth = 2.4; g.moveTo(-9, -6); g.lineTo(-3, -8.5); g.lineTo(3, -6); g.lineTo(9, -8.5); g.lineTo(9, 6); g.lineTo(3, 8.5); g.lineTo(-3, 6); g.lineTo(-9, 8.5); g.closePath(); g.moveTo(-3, -8.5); g.lineTo(-3, 6); g.moveTo(3, -6); g.lineTo(3, 8.5); g.stroke(); break;
    case 'shop': g.moveTo(-8.5, -7); g.lineTo(8.5, -7); g.lineTo(10, -1.5); g.lineTo(-10, -1.5); g.closePath(); g.fill(); g.beginPath(); g.roundRect(-8, 0, 16, 9, 1.5); g.fill(); break;
    case 'wind': g.lineWidth = 2.6; g.moveTo(-10, -3); g.lineTo(3, -3); g.quadraticCurveTo(8, -3, 7, -7); g.quadraticCurveTo(5.5, -9.5, 3, -7.6); g.moveTo(-8, 1.2); g.lineTo(9, 1.2); g.moveTo(-10, 5.2); g.lineTo(2.5, 5.2); g.quadraticCurveTo(7, 5.4, 5.6, 8.6); g.quadraticCurveTo(4, 10.4, 2, 8.6); g.stroke(); break;
    case 'clock': g.arc(0, 0, 8.5, 0, 7); g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.moveTo(0, -4.6); g.lineTo(0, 0); g.lineTo(3.6, 2); g.stroke(); break;
  }
  g.restore();
}

// A small drawing that is kept and only drawn again when its key changes. Used for signs, clocks and buttons.
export class Kept {
  // Whole numbers only: they make no garbage on their way to the canvas
  constructor(x, y, w, h) { x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h); Object.assign(this, { x, y, w, h, key: null, scale: 0, canvas: document.createElement('canvas') }); }
  show(g, scale, key, paint) {
    if (this.scale !== scale) { this.scale = scale; this.canvas.width = Math.ceil(this.w * scale); this.canvas.height = Math.ceil(this.h * scale); this.key = null; }
    if (this.key !== key) {
      this.key = key;
      const c = this.canvas.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, this.canvas.width, this.canvas.height);
      c.setTransform(scale, 0, 0, scale, -this.x * scale, -this.y * scale);
      paint(c);
    }
    g.drawImage(this.canvas, this.x, this.y, this.w, this.h);
  }
  // Only the left part, for things that fill up
  part(g, q) { const c = this.canvas, w = Math.round(c.width * q); if (w > 0) g.drawImage(c, 0, 0, w, c.height, this.x, this.y, this.w * w / c.width, this.h); }
}

export const ease = {
  out: t => 1 - (1 - t) ** 3,
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  inOut: t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
};
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
