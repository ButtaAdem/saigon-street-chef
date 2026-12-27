import { stage } from './stage.js';

// All pictures. sprite(g, name, x, y) finds the piece in the atlases.
// A name that isn't there yet draws a plain rounded box, so art can be swapped without touching code.
const atlas = {};       // name -> { img, x, y, w, h, lw, lh, ax, ay }
export const images = {};
export const info = {};  // the json files, as they are

const sheets = {};       // atlas name -> { img, small }

const COLORS = ['#e86a4a', '#f2b33d', '#7cb65b', '#5a9bd4', '#b77fc4', '#d98f56'];

async function loadImage(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  // Decoded now, so nothing hitches when it is first drawn.
  try { return await createImageBitmap(img); } catch { return img; }
}

// Two callers share one load. A load that failed can be tried again before the next day.
const coming = {};
const once = (key, work) => coming[key] ||= work().then(ok => { if (!ok) delete coming[key]; });

export async function loadPicture(name, url) {
  await once('picture ' + name, async () => {
    try { images[name] = await loadImage(url); return true; } catch { images[name] = null; return false; }
  });
  return images[name];
}

// A street picture we don't need any more gives its memory back.
export function dropPicture(name) { const img = images[name]; delete images[name]; delete coming['picture ' + name]; if (img && img.close) img.close(); }

// When two sheets have the same name in them, the newer sheet wins, whatever arrives first.
const RANK = { riders: 2, regulars: 2, props: 3 };
export function loadAtlas(name, base) {
  return once('atlas ' + name, async () => {
    try {
      const [img, json] = await Promise.all([loadPicture(name, `${base}.webp`), fetch(`${base}.json`).then(r => r.json())]);
      info[name] = json;
      if (!img) return false;
      sheets[name] = { img, small: null, f: 1 };
      const list = json.sprites || json;
      for (const k in list) {
        const s = list[k];
        if (s && typeof s === 'object' && 'w' in s && 'x' in s && !(atlas[k] && (RANK[atlas[k].sheet] || 1) > (RANK[name] || 1))) atlas[k] = { name: k, sheet: name, full: s, img, x: s.x, y: s.y, w: s.w, h: s.h, lw: s.lw || s.w / 2, lh: s.lh || s.h / 2, ax: s.ax ?? 0.5, ay: s.ay ?? 0.5, at: s.at, head: s.head, front: s.front, stool: s.stool, pivot: s.pivot };
      }
      return true;
    } catch { info[name] = info[name] || {}; return false; }
  });
}

// The art is stored at 2 pixels per world unit. On a smaller canvas we shrink it once, up front:
// sharper, less memory, and Chrome can keep a whole picture in one go.
// Chrome paints at once, in the middle of our work, when one picture reads from more than 40 MB of sheets.
// So every guest of this level gets a small sheet of their own, and big pots, dishes and pretty things stand alone.
// Whoever doesn't come today still works, from the big sheet.
let cast = null, castKey = '';
export function castArt(who) { cast = who; castKey = who ? [...who].sort().join() : ''; }
const PERSON = /^(?:walk|stand|crouch|hop|cheer|snap|arm|cust|sarm)_(auntie_c|[a-z]+)/, CROWDED = { people: 1, regulars: 1 }, SINGLE = { gear: 1, decor: 1, food2: 1, props: 1 };
const whoOf = p => { const m = PERSON.exec(p.name); return m ? m[1] : ''; };

// Two players: both halves share the art, so it stays at the size of the bigger one. 0 = as usual again
let held = 0;
export const holdFit = px => { held = px; };

export function fitArt(pixelsPerUnit, night = false) {
  if (held) pixelsPerUnit = held;
  let f = Math.min(1, Math.ceil((pixelsPerUnit / 2) * 16) / 16);
  if (f > 0.85) f = 1;
  for (const name in sheets) {
    const s = sheets[name], street = !!STREET[name], who = CROWDED[name] ? castKey : '';
    const dark = night && street;               // street things in evening colors
    if (s.f === f && s.dark === dark && s.who === who) continue;
    s.f = f; s.dark = dark; s.who = who;
    if (s.small) s.small.width = 0;
    s.small = null;
    const list = Object.values(atlas).filter(p => p.sheet === name);
    // The big sheet first. Whoever isn't copied below keeps it.
    for (const p of list) { const o = p.full; p.img = s.img; p.x = o.x; p.y = o.y; p.w = o.w; p.h = o.h; }
    if (street) {
      // Things on the street: each big one is a picture of its own, and two smaller copies on one sheet, so far ones stay smooth.
      for (const p of list) { p.half = p.half || {}; p.quarter = p.quarter || {}; if (p.name !== 'cockpit') alone(p, s.img, f, dark && !SIGNS.test(p.name)); }
      pack(s.img, list, f * 0.5, p => p.half, dark); pack(s.img, list, f * 0.25, p => p.quarter, dark);
    } else if (CROWDED[name]) {
      const groups = {};
      for (const p of list) { const w = whoOf(p); if (w && cast && !cast.has(w)) continue; (groups[w] = groups[w] || []).push(p); }
      if (f < 1 || who) for (const w in groups) pack(s.img, groups[w], f, p => p, false);
    } else if (f < 1) {
      const big = SINGLE[name] ? list.filter(p => p.full.w * p.full.h > 24000) : [];
      for (const p of big) alone(p, s.img, f, false);
      s.small = pack(s.img, list.filter(p => !big.includes(p)), f, p => p, false);
    }
    // Finished dishes and coins also go along on the ride, so they get their own little sheet.
    if (name === 'kitchen') pack(s.img, list.filter(p => CARRIED.test(p.name)), f, p => p, false);
  }
}
function alone(p, img, f, dark) {
  const c = p.own || (p.own = document.createElement('canvas')), o = p.full; c.width = Math.ceil(o.w * f); c.height = Math.ceil(o.h * f);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, o.x, o.y, o.w, o.h, 0, 0, c.width, c.height);
  if (dark) { g.globalCompositeOperation = 'source-atop'; const keep = tint(c, NIGHT); g.globalCompositeOperation = 'copy'; g.drawImage(keep, 0, 0); keep.width = 0; }
  p.img = c; p.x = p.y = 0; p.w = c.width; p.h = c.height;
}
// Puts smaller copies of all pieces on a new sheet, tallest first, on whole pixels.
function pack(img, list, f, into, dark) {
  let area = 0, most = 0; for (const p of list) { area += p.full.w * p.full.h * f * f; most = Math.max(most, Math.ceil(p.full.w * f) + 4); }
  const wide = Math.max(most, area > 900000 ? 2048 : area > 200000 ? 1024 : 512), c = document.createElement('canvas');
  let x = 2, y = 2, row = 0;
  list.sort((a, b) => b.full.h - a.full.h);
  for (const p of list) {
    const q = into(p);
    q.w = Math.ceil(p.full.w * f); q.h = Math.ceil(p.full.h * f);
    if (x + q.w + 2 > wide) { x = 2; y += row + 2; row = 0; }
    q.x = x; q.y = y; x += q.w + 2; row = Math.max(row, q.h);
  }
  c.width = wide; c.height = y + row + 2;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  for (const p of list) { const o = p.full, q = into(p); g.drawImage(img, o.x, o.y, o.w, o.h, q.x, q.y, q.w, q.h); }
  const done = dark ? bright(tint(c, NIGHT), c, list, into) : c;
  for (const p of list) into(p).img = done;
  return done;
}

const STREET = { delivery: 1, riders: 1 };       // sheets with things that stand on the road
const CARRIED = /^(dish_|coin$)/;
const NIGHT = 'rgb(189,173,214)', SIGNS = /^(pin|arrow_turn|helmet|thermal_box|xeom_)/;
// Signs that tell you where to go shine at night too
function bright(c, from, list, at) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; for (const p of list) if (SIGNS.test(p.name)) { const q = at(p); g.clearRect(q.x, q.y, q.w, q.h); g.drawImage(from, q.x, q.y, q.w, q.h, q.x, q.y, q.w, q.h); } return c; }
// The same picture in another light: colors multiplied, edges kept.
export function tint(img, color) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}
export function shrink(img, f) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(img.width * f); c.height = Math.ceil(img.height * f);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, img.width * f, img.height * f);
  return c;
}

// A piece made while the game runs, like a person painted for the road
export function addPiece(name, p) { atlas[name] = Object.assign(p, { name, sheet: 'made', full: p }); }
export const has = name => name in atlas;
export const piece = name => atlas[name];
export const putPiece = (g, p, x, y) => put(g, p, x, y, p.lw, p.lh);

// Whole numbers on a grid 16 times finer: no garbage from thousands of draws a second.
function put(g, p, x, y, w, h) { putFine(g, p, Math.round(x * 16) | 0, Math.round(y * 16) | 0, Math.round(w * 16) | 0, Math.round(h * 16) | 0); }
// A smaller copy when it is drawn small
const smaller16 = (p, h) => { if (!p.half) return p; const want = (Math.abs(h) / 16) * stage.scale * stage.dpr; return want < p.h * 0.6 ? (want < p.h * 0.3 ? p.quarter : p.half) : p; };
// The same number in steps of 1/256, taken from a list that was made once. Setting it makes no garbage, and no eye sees the step.
const STEPS = ['']; for (let i = -1024; i <= 1024; i++) STEPS.push(i / 256);
export const near = v => (v >= -4 && v <= 4 ? STEPS[(Math.round(v * 256) | 0) + 1025] : v);
export function putFine(g, p, x, y, w, h) {
  const q = smaller16(p, h);
  g.scale(0.0625, 0.0625);
  g.drawImage(q.img, q.x, q.y, q.w, q.h, x, y, w, h);
  g.scale(16, 16);
}

// The cheap way for things that are drawn as they are: the anchor in sixteenths of a unit, whole numbers.
export function pic(g, name, x16, y16) {
  const p = atlas[name];
  if (!p) return placeholder(g, name, x16 / 16, y16 / 16, 1, 1, 1);
  if (p.w16 === undefined) { p.w16 = Math.round(p.lw * 16) | 0; p.h16 = Math.round(p.lh * 16) | 0; p.ax16 = Math.round(p.lw * p.ax * 16) | 0; p.ay16 = Math.round(p.lh * p.ay * 16) | 0; }
  g.scale(0.0625, 0.0625);
  g.drawImage(p.img, p.x, p.y, p.w, p.h, x16 - p.ax16, y16 - p.ay16, p.w16, p.h16);
  g.scale(16, 16);
}

// Something that always stands in the same place at the same size: numbers worked out once
export function still(g, name, x, y, z) {
  const p = atlas[name]; if (!p) return placeholder(g, name, x, y, z, z, 1);
  if (p.z !== z) { p.z = z; p.zw = Math.round(p.lw * z * 16) | 0; p.zh = Math.round(p.lh * z * 16) | 0; p.zx = Math.round(p.lw * z * p.ax * 16) | 0; p.zy = Math.round(p.lh * z * p.ay * 16) | 0; }
  g.scale(0.0625, 0.0625); g.drawImage(p.img, p.x, p.y, p.w, p.h, (Math.round(x * 16) | 0) - p.zx, (Math.round(y * 16) | 0) - p.zy, p.zw, p.zh); g.scale(16, 16);
}

// Something small that only turns, at full size. x and y in sixteenths, whole numbers.
export function turned(g, name, x16, y16, rot) {
  const p = atlas[name]; if (!p) return;
  if (p.w16 === undefined) { p.w16 = Math.round(p.lw * 16) | 0; p.h16 = Math.round(p.lh * 16) | 0; p.ax16 = Math.round(p.lw * p.ax * 16) | 0; p.ay16 = Math.round(p.lh * p.ay * 16) | 0; }
  g.save(); g.scale(0.0625, 0.0625); g.translate(x16, y16); g.rotate(near(rot)); g.drawImage(p.img, p.x, p.y, p.w, p.h, -p.ax16, -p.ay16, p.w16, p.h16); g.restore();
}

// s = size, rot in radians, sx and sy stretch it (squash), alpha 0 to 1
export function sprite(g, name, x, y, s = 1, rot = 0, sx = 1, sy = 1, alpha = 1) {
  const p = atlas[name];
  if (!p) return placeholder(g, name, x, y, s * sx, s * sy, alpha);
  if (alpha <= 0) return;
  const old = alpha < 1 ? g.globalAlpha : 1;
  if (alpha < 1) g.globalAlpha = old * alpha;
  const w = p.lw * s * sx, h = p.lh * s * sy;
  if (rot) {
    g.save();
    g.scale(0.0625, 0.0625);
    g.translate(Math.round(x * 16) | 0, Math.round(y * 16) | 0);
    g.rotate(near(rot));
    const q = smaller16(p, Math.round(h * 16) | 0);
    g.drawImage(q.img, q.x, q.y, q.w, q.h, Math.round(-w * p.ax * 16) | 0, Math.round(-h * p.ay * 16) | 0, Math.round(w * 16) | 0, Math.round(h * 16) | 0);
    g.restore();
  } else {
    // Whole numbers right here: every decimal that goes to another function is something to throw away. Turned around when sx is under 0
    const H = Math.round(h * 16) | 0, q = smaller16(p, H), Y = Math.round((y - h * p.ay) * 16) | 0;
    if (sx < 0) { g.scale(-0.0625, 0.0625); g.drawImage(q.img, q.x, q.y, q.w, q.h, Math.round((w * p.ax - x) * 16) | 0, Y, Math.round(-w * 16) | 0, H); g.scale(-16, 16); }
    else { g.scale(0.0625, 0.0625); g.drawImage(q.img, q.x, q.y, q.w, q.h, Math.round((x - w * p.ax) * 16) | 0, Y, Math.round(w * 16) | 0, H); g.scale(16, 16); }
  }
  if (alpha < 1) g.globalAlpha = old;
}

// Fit a picture into a box, keeping its shape.
export function spriteFit(g, name, x, y, w, h, alpha = 1) {
  const p = atlas[name];
  const s = p ? Math.min(w / p.lw, h / p.lh) : Math.min(w, h) / 60;
  const ax = p ? p.ax : 0.5, ay = p ? p.ay : 0.5, lw = p ? p.lw : 60, lh = p ? p.lh : 60;
  sprite(g, name, x + (ax - 0.5) * lw * s, y + (ay - 0.5) * lh * s, s, 0, 1, 1, alpha);
}

function placeholder(g, name, x, y, sx, sy, alpha) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const w = 46 * Math.abs(sx), hh = 36 * Math.abs(sy);
  g.save();
  g.globalAlpha *= alpha * 0.85;
  g.fillStyle = COLORS[h % COLORS.length];
  g.strokeStyle = '#4a2a16';
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(x - w / 2, y - hh / 2, w, hh, 9);
  g.fill(); g.stroke();
  g.restore();
}
