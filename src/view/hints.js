// The teaching hand, its few words, and the dark lesson for the very first dish. Methods of the kitchen view.
// It only shows, it never stops a tap: every other spot works all the time.
import { W, H, stage } from './stage.js';
import { C, write, box, ease, clamp, mix, readable } from './draw.js';
import { drawHand } from './hand.js';
import { SPOT, PHIN1, TABLE, STOOL } from '../data/layout.js';
import { HAND, sec } from '../data/balance.js';
import { cookState } from '../logic/cooking.js';
import { handMove, handHelps } from '../logic/cook.js';
import { t } from '../data/text.js';

const DARK = 0.55;
let hole = null;
// Dark square with a soft round window in it
function holePicture() {
  if (hole) return hole;
  hole = document.createElement('canvas'); hole.width = hole.height = 256;
  const g = hole.getContext('2d'), f = g.createRadialGradient(128, 128, 78, 128, 128, 126);
  f.addColorStop(0, 'rgba(26,12,20,0)'); f.addColorStop(1, 'rgba(26,12,20,1)');
  g.fillStyle = f; g.fillRect(0, 0, 256, 256);
  return hole;
}

const PLACES = [0, 78, 0, -96, 0, 112, -1, 0, 1, 0, -1, 70, 1, 70, -1, -70, 1, -70, 0, -140];

export const Hints = {
  // Looks for the next right tap, but only when something changed.
  updateHint(dt) {
    const k = this.k, still = k.day === 1 && k.time - k.useful >= sec(HAND.idle);
    if (this.hintAt !== k.version || k.ladle || still !== this.still) { this.still = still; this.waitAt = -1; this.hintAt = k.version; this.hint = k.over ? null : handMove(k, this.app.learned); }
    const m = this.hint, key = m ? m.type + m.target + (m.to || '') : '';
    if (key !== this.hintFor) { this.hintFor = key; this.hintSince = this.now; }
    this.updateDark(dt);
  },

  // ---- the first bánh mì ever: everything dark, one bright spot
  lesson() { const k = this.k; return !this.folded && k.day === 1 && !k.endless && !k.cosy && !k.over && !this.app.learned.banhmi && k.stats.dishes === 0 && k.arrived > 0; },
  lightSpot() {
    const m = this.hint, k = this.k;
    if (m) { if (m.target.startsWith('seat')) return TABLE[+m.target[4]]; return this.zones[m.target] ? this.zoneMiddle(m.target) : this.spotOf(m.target); }
    return k.oven ? this.zoneMiddle('oven') : null;
  },
  zoneMiddle(name) { const z = this.zones[name], a = this.lit || (this.lit = [0.5, 0.5]); a[0] = z[0] + z[2] / 2; a[1] = z[1] + z[3] / 2; this.litSize = Math.max(z[2], z[3]) / 2 + 22; return a; },
  updateDark(dt) {
    if (this.dark === 0 && !this.lesson()) return;
    this.litSize = 74;
    const on = this.lesson(), at = on ? this.lightSpot() : null, want = at ? 1 : 0;
    this.dark += (want - this.dark) * Math.min(1, dt * (want ? 7 : 9)); if (Math.abs(want - this.dark) < 0.01) this.dark = want;
    if (!at) return;
    if (this.darkX === undefined || this.dark < 0.05) { this.darkX = at[0]; this.darkY = at[1]; this.darkR = this.litSize * 2.2; }
    const q = Math.min(1, dt * 13);
    this.darkX += (at[0] - this.darkX) * q; this.darkY += (at[1] - this.darkY) * q; this.darkR += (this.litSize * 1.5 - this.darkR) * q;
  },
  drawDark(g) {
    if (this.dark <= 0) return;
    const r = Math.round(this.darkR), x = Math.round(this.darkX) - r, y = Math.round(this.darkY) - r, l = stage.left, top = stage.top, w = stage.right - l, b = stage.bottom;
    g.globalAlpha = DARK * this.dark; g.fillStyle = '#1a0c14';
    g.fillRect(l, top, w, y - top); g.fillRect(l, y + r * 2, w, b - y - r * 2); g.fillRect(l, y, x - l, r * 2); g.fillRect(x + r * 2, y, l + w - x - r * 2, r * 2);
    g.drawImage(holePicture(), x, y, r * 2, r * 2);
    g.globalAlpha = 1;
  },

  // ---- the hand from the mockup
  drawHint(g) {
    const k = this.k, m = this.hint;
    if (!m && !k.ladle) return this.waitNote(g);
    if (!m || this.now - this.hintSince < 0.12) return;
    const now = this.now, tapT = (now * 1.6) % 1, press = tapT < 0.24 ? Math.sin((tapT / 0.24) * Math.PI) : 0;
    let x, y;
    if (m.target.startsWith('seat')) { const T = TABLE[+m.target[4]]; x = T[0]; y = T[1] - 8; } else { const s = this.spotOf(m.target); x = s[0]; y = s[1]; }
    const words = this.hintWords(m);
    if (this.folded) { const at = this.panel.fold(x, y); x = at[0] - 10000; y = at[1]; }
    if (m.type === 'swipe') x += Math.sin(now * 5) * 34;
    if (m.type === 'drag') { const q = (now * 0.8) % 1, to = SPOT[m.to], f = this.folded ? this.panel.fold(to[0], to[1]) : to; x = mix(x, this.folded ? f[0] - 10000 : f[0], ease.inOut(q)); y = mix(y, f[1], ease.inOut(q)); }
    drawHand(g, x + 10, y + 8, 1, m.type === 'hold' ? 1 : press);
    if (words) this.note(g, words, x, y);
  },
  waitNote(g) {
    const k = this.k;
    if (this.waitAt !== k.version) { this.waitAt = k.version; this.waits = !k.over && k.seats.some(s => s && s.state === 'waiting' && s.orders.some(o => !o.served && handHelps(k, this.app.learned, o.kind))); }
    if (!this.waits) return;
    if (k.oven) this.note(g, t('hand.wait'), SPOT.oven[0], SPOT.oven[1], false);
    else if (k.basket) this.note(g, t('hand.wait'), 216, 540, false);
    else if (k.grill.some(Boolean)) this.note(g, t('hand.wait'), 576, 556, false);
    else if (k.phins.some(c => c && c.drip >= 0 && c.drip < c.dripFull)) this.note(g, t('dripping'), PHIN1[0][0], 508, false);
  },
  note(g, words, x, y, moved = true) {
    if (!moved && this.folded) { const at = this.panel.fold(x, y); x = at[0] - 10000; y = at[1]; }
    const w = this.noteWidth(g, words);
    const at = this.notePlace(w, x, y), nx = at[0], ny = at[1];
    box(g, nx - w / 2 + 1, ny - 14, w, 34, 17, 'rgba(50,25,8,.35)', null);
    box(g, nx - w / 2, ny - 18, w, 34, 17, C.cream, C.line, 3);
    write(g, words, nx, ny - 1, 18, C.ink, 'center', w - 20, 800);
  },
  // Of ten places around the spot, the one that covers the least of what you can tap. Looked up once per hint.
  notePlace(w, x, y) {
    const key = Math.round(x / 40) * 64 + Math.round(y / 40) + w * 4096, at = this.noteAt || (this.noteAt = [0.5, 0.5, 0]);
    if (at[2] === key && this.noteOf === this.k.version) return at;
    const P = this.panel, zones = P ? P.zones : this.zones, wide = P ? P.w : W, top_ = P ? 30 : 190, low = P ? P.h - 22 : 734;
    let best = 1e9; at[2] = key; this.noteOf = this.k.version;
    for (let i = 0; i < PLACES.length; i += 2) {
      const nx = clamp(x + PLACES[i] * (w / 2 + 62), w / 2 + 8, wide - w / 2 - 8), ny = clamp(y + PLACES[i + 1], top_, low), l = nx - w / 2 - 4, top = ny - 22;
      let bad = i * 14 + (Math.abs(nx - x) < w / 2 + 40 && Math.abs(ny - y) < 46 ? 9000 : 0);
      for (const n in zones) { const z = zones[n], a = Math.min(l + w + 8, z[0] + z[2]) - Math.max(l, z[0]), b = Math.min(top + 42, z[1] + z[3]) - Math.max(top, z[1]); if (a > 0 && b > 0) bad += a * b * (n.startsWith('seat') ? 0.5 : 1); }
      if (bad < best) { best = bad; at[0] = nx; at[1] = ny; }
    }
    return at;
  },
  noteWidth(g, words) { const big = readable(18) / 18; return Math.max(90, words.length * 9.2 * big + 30) + (big > 1 ? 8 : 0); },
  hintWords(m) {
    const k = this.k, name = m.target.replace(/\d/, '');
    if (m.type === 'release') return t('hand.release');
    if (m.type === 'swipe') return t('hand.roll');
    if (m.type === 'drag') return t('hand.serve');
    if (name === 'seat') { const c = k.seats[+m.target[4]]; return t(c && c.state === 'money' ? 'hand.money' : 'hand.serve'); }
    if (name === 'oven') return t(k.oven ? (cookState(k.oven) === 'burnt' ? 'hand.trash' : 'hand.ovenOut') : 'hand.oven');
    if (name === 'grill') { const i = k.grill[+m.target[5]]; return t(i && cookState(i.cook) === 'burnt' ? 'hand.trash' : !i || i.side === 1 ? 'hand.flip' : 'hand.takeOff'); }
    if (['bowl', 'bread', 'plate', 'mat', 'tray'].includes(name)) return t('hand.serve');
    return t('hand.' + name);
  },
};
export const warmDark = () => holePicture();
