// Two players on one screen: where everything goes. All numbers in css pixels, the counter in its own world units.
// The counter is cut at x = 716 and stands in two rows inside one wooden frame, from the ledge down to just above the signs.
// The second row is shorter, and the room that's left is a cubby for the bin.
import { stage } from './stage.js';
import { TABLE } from '../data/layout.js';

export const CUT = 716;
const TOP = 428, ROW = 264, EDGE = 9, RAIL = 10, WIDE_B = 622, CUBBY = CUT - WIDE_B - RAIL;
export const FW = CUT + EDGE * 2, FH = ROW * 2 + RAIL + EDGE * 2;
const BOXES = 234, BOXWIDE = 200;   // the least room the boxes need, above the counter or next to it, in world units
export const FAR = 10000;     // spots that are already in panel units carry this, so nothing gets moved twice

export function layoutOf(w, h) {
  const u = Math.max(0.72, Math.min(1.5, Math.min(w, h) / 800)), strip = Math.round(58 * u), tall = h > w * 1.05, gap = Math.round(8 * u);
  const lay = { u, strip, tall, gap };
  // Left cooks and right rides. On a tall screen the cook is on top.
  const cookH = tall ? Math.round((h - strip) * 0.54) : h - strip, half = tall ? w : Math.floor(w / 2);
  lay.cook = counter({ x: 0, y: strip, w: tall ? w : half - gap / 2, h: tall ? cookH - gap / 2 : h - strip });
  lay.ride = road(tall ? { x: 0, y: strip + cookH + gap / 2, w, h: h - strip - cookH - gap / 2 } : { x: half + gap / 2, y: strip, w: w - half - gap / 2, h: h - strip }, u);
  return lay;
}

// The cook's half
function counter(r) {
  const top = Math.min(r.w / (FW + 10), r.h / (FH + 8 + BOXES)), side = Math.min(r.h / (FH + 12), r.w / (FW + 10 + BOXWIDE));
  const s = Math.max(top, side), pw = r.w / s, ph = r.h / s, p = { ...r, s, pw, ph, rows: [], seats: [], way: s === top ? 'top' : 'side' };
  // Three boxes side by side above the counter, or one below the other next to it
  const x = p.way === 'top' ? (pw - FW) / 2 : pw - FW - 5, boxH = p.way === 'top' ? Math.min(330, ph - FH - 18) : 0, y = p.way === 'top' ? boxH + 12 + (ph - FH - 18 - boxH) / 2 : (ph - FH) / 2;
  for (let i = 0; i < 3; i++) p.seats.push(p.way === 'side' ? { x: 6, y: 6 + i * (ph - 6) / 3, w: pw - FW - 18, h: (ph - 6) / 3 - 6 } : { x: 6 + i * (pw - 6) / 3, y: 6, w: (pw - 6) / 3 - 6, h: boxH });
  p.frame = { x, y, w: FW, h: FH };
  p.rows = [{ x: 0, y: TOP, w: CUT, h: ROW, px: x + EDGE, py: y + EDGE }, { x: CUT, y: TOP, w: WIDE_B, h: ROW, px: x + EDGE, py: y + EDGE + ROW + RAIL }];
  p.bin = { x: x + EDGE + WIDE_B + RAIL, y: y + EDGE + ROW + RAIL, w: CUBBY, h: ROW };
  for (const row of p.rows) { row.ox = p.x + (row.px - row.x) * s; row.oy = p.y + (row.py - row.y) * s; }
  return p;
}
// The rider's half: the picture as wide as the half, and big buttons under it
function road(r, u) {
  const wide = r.w > 740 * u, tools = Math.round((wide ? 124 : 196) * u), s = Math.max(0.05, Math.min(r.w / 872, (r.h - tools) / 756)), h = Math.round(756 * s);
  const p = { ...r, s, pic: { x: r.x, y: r.y, w: r.w, h }, tools: { x: r.x, y: r.y + h, w: r.w, h: r.h - h }, wide, ox: r.x + r.w / 2 - 672 * s, oy: r.y, buttons: [] };
  // Left, right, brake, boost
  const t = p.tools, m = 8 * u, infoH = wide ? 0 : Math.min(84 * u, t.h * 0.42), bh = t.h - infoH - m * 2, bw = wide ? Math.min(150 * u, (t.w - 300 * u) / 4 - m) : (t.w - m * 5) / 4, y = t.y + infoH + m + bh / 2;
  const xs = wide ? [t.x + m + bw / 2, t.x + m * 2 + bw * 1.5, t.x + t.w - m * 2 - bw * 1.5, t.x + t.w - m - bw / 2] : [0, 1, 2, 3].map(i => t.x + m + bw / 2 + i * (bw + m));
  p.buttons = ['left', 'right', 'brake', 'boost'].map((id, i) => ({ id, x: xs[i], y, w: bw, h: bh }));
  p.info = wide ? { x: t.x + m * 3 + bw * 2, y: t.y + m, w: t.w - m * 6 - bw * 4, h: t.h - m * 2 } : { x: t.x + m, y: t.y + m * 0.7, w: t.w - m * 2, h: infoH - m * 0.4 };
  return p;
}

// ---- looking through one half: everything that asks the stage for its size gets this window
// A tap can set off news that looks through the window again, so windows can open inside each other.
// Written out by hand: a loop over the names makes a new number each time, 2 MB in ten seconds.
const win = () => ({ scale: 0.5, ox: 0.5, oy: 0.5, left: 0.5, right: 0.5, top: 0.5, bottom: 0.5, cssW: 0.5, cssH: 0.5, resized: 0 });
const KEEP = [win(), win(), win(), win(), win(), win()];
let deep = 0;
export function look(ox, oy, s, x, y, w, h, id) {
  const k = KEEP[deep++], n = deep > 1 ? KEEP[0].resized : stage.resized;
  k.scale = stage.scale; k.ox = stage.ox; k.oy = stage.oy; k.left = stage.left; k.right = stage.right; k.top = stage.top; k.bottom = stage.bottom; k.cssW = stage.cssW; k.cssH = stage.cssH; k.resized = stage.resized;
  stage.scale = s; stage.ox = ox; stage.oy = oy; stage.left = (x - ox) / s; stage.right = (x + w - ox) / s; stage.top = (y - oy) / s; stage.bottom = (y + h - oy) / s; stage.cssW = w; stage.cssH = h; stage.resized = n * 8 + id;
}
export function back() {
  const k = KEEP[--deep];
  stage.scale = k.scale; stage.ox = k.ox; stage.oy = k.oy; stage.left = k.left; stage.right = k.right; stage.top = k.top; stage.bottom = k.bottom; stage.cssW = k.cssW; stage.cssH = k.cssH; stage.resized = k.resized;
}

// A spot of the kitchen world, in panel units of the cook's half. Spots on the street belong to the box of that seat.
const out = [0.5, 0.5], BIN = [1005, 722];
const trayOf = b => b.y + b.h - 30;       // where food goes into a box
export function foldOf(p) {
  return (x, y) => {
    if (x > FAR / 2) { out[0] = x; out[1] = y; return out; }
    if (y < 404) { const i = seatNear(x), b = p.seats[i]; out[0] = FAR + b.x + b.w / 2 + (x - TABLE[i][0]) * 0.3; out[1] = trayOf(b) + (y - 344) * 0.3; return out; }
    if (y > 664 && x > 950 && x < 1060) { out[0] = FAR + p.bin.x + p.bin.w / 2 + (x - BIN[0]) * 0.8; out[1] = p.bin.y + p.bin.h - 62 + (y - BIN[1] + 14) * 0.8; return out; }
    const row = x >= CUT ? p.rows[1] : p.rows[0];
    out[0] = FAR + row.px + x - row.x; out[1] = row.py + y - row.y; return out;
  };
}
// A tap area of the kitchen in panel units. Only the part that is in the frame, and the wood right next to it counts too.
export function spotIn(p, z) {
  const r = z[0] + z[2] / 2 >= CUT ? p.rows[1] : p.rows[0], x = r.px - r.x, y = r.py - r.y, in_ = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const l = in_(z[0] + x, r.px - 5, r.px + r.w + 5), t = in_(z[1] + y, r.py - 5, r.py + r.h + 5), e = in_(z[0] + z[2] + x, r.px - 5, r.px + r.w + 5), f = in_(z[1] + z[3] + y, r.py - 5, r.py + r.h + EDGE);
  return [l, t, e - l, f - t];
}
const seatNear = x => (x < 532 ? 0 : x < 844 ? 1 : 2);
// The other way: a finger in css pixels to the kitchen world. A box counts as its seat, the whole cubby as the bin, the frame as the row next to it.
export function unfold(p, cx, cy) {
  const x = (cx - p.x) / p.s, y = (cy - p.y) / p.s, b = p.bin, f = p.frame;
  if (x > b.x - 6 && y > b.y - 5 && x < f.x + f.w + 6 && y < f.y + f.h + 8) { out[0] = BIN[0]; out[1] = BIN[1]; return out; }
  if (x > f.x - 6 && x < f.x + f.w + 6 && y > f.y - 2 && y < f.y + f.h + 8) {
    const r = y < p.rows[1].py - RAIL / 2 ? p.rows[0] : p.rows[1];
    out[0] = Math.max(r.x + 1, Math.min(r.x + r.w - 1, r.x + x - r.px)); out[1] = Math.max(r.y, Math.min(r.y + r.h - 5, r.y + y - r.py)); return out;
  }
  let best = 0, close = 1e9;
  for (let i = 0; i < 3; i++) { const q = p.seats[i], d = Math.hypot(x - q.x - q.w / 2, y - q.y - q.h / 2); if (d < close) { close = d; best = i; } }
  out[0] = TABLE[best][0] - 40; out[1] = 300; return out;
}
