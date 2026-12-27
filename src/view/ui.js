// Buttons and panels shared by all the menu screens.
import { finger, stage, worldTransform, W, H } from './stage.js';
import { t } from '../data/text.js';
import { C, write, plate, icon, card, box, ease, clamp, woodPlate, run } from './draw.js';
const RUN_PANEL = [0, '#e9b56f', 0.5, '#cf9350', 1, '#a9682f'],
  RUN_SHEET = [0, '#fffbee', 0.7, '#fff4d8', 1, '#fdeac3'];

// '3 stars', but '1 star'
export const many = (key, n) => t(n === 1 ? key + '.one' : key, { n });

export class Screen {
  constructor(app) { this.app = app; this.now = 0; this.buttons = []; this.held = new Map(); this.pressed = {}; }

  // x, y = middle. The tap area is never smaller than a finger.
  add(id, x, y, w, h, look, label, onTap, more = {}) {
    const b = { id, x, y, w, h, look, label, onTap, hit: more.hit || null, icon: more.icon, size: more.size || Math.min(30, h * 0.44), off: more.off, draw: more.draw, quiet: more.quiet, why: more.why };
    this.buttons.push(b);
    return b;
  }
  area(b) { const f = finger(); return [Math.max(b.w, b.hit ? b.hit[0] : 0, f), Math.max(b.h, b.hit ? b.hit[1] : 0, f)]; }
  at(x, y) {
    let best = null, close = 1e9;
    for (const b of this.buttons) {
      const [w, h] = this.area(b);
      if (Math.abs(x - b.x) > w / 2 || Math.abs(y - b.y) > h / 2) continue;
      const d = Math.hypot((x - b.x) / w, (y - b.y) / h);
      if (d < close) { close = d; best = b; }
    }
    return best;
  }
  down(x, y, id) { const b = this.at(x, y); if (!b) return; this.held.set(id, b); this.pressed[b.id] = this.now; if (!b.quiet) this.app.sound.play('tap'); }
  move() {}
  up(x, y, id) {
    const b = this.held.get(id);
    this.held.delete(id);
    if (!b) return;
    this.pressed[b.id] = this.now;
    if (this.at(x, y) !== b || !this.buttons.includes(b)) return;
    if (b.off) { if (b.why) b.why(b); return; }
    b.onTap(b);
  }
  cancel() { this.held.clear(); }
  update(dt) { this.now += dt; }
  // Enter presses the green button
  key(k, on) {
    if (!on || k !== 'Enter') return;
    const b = this.buttons.find(x => x.look === 'green' && !x.off);
    if (b) { this.pressed[b.id] = this.now; this.app.sound.play('tap'); b.onTap(b); }
  }

  // Down to 92% while you hold it, over to 105% when you let go, and still again
  squish(b) {
    for (const h of this.held.values()) if (h.id === b.id) return 0.92;
    const q = (this.now - (this.pressed[b.id] ?? -9)) / 0.18;
    return q >= 1 ? 1 : q < 0.5 ? 0.92 + 0.13 * ease.out(q * 2) : 1.05 - 0.05 * ease.inOut(q * 2 - 1);
  }

  drawButtons(g) {
    for (const b of this.buttons) {
      const s = this.squish(b);
      g.save();
      g.translate(b.x, b.y); g.scale(s, s);
      if (b.draw) b.draw(g, b);
      else {
        plate(g, -b.w / 2, -b.h / 2, b.w, b.h - 4, b.off ? 'gray' : b.look, Math.min(18, b.h * 0.3));
        const white = b.look !== 'cream';
        if (b.icon && !b.label) icon(g, b.icon, 0, -2, Math.min(b.w, b.h) * 0.6, white ? '#fff3dc' : C.ink);
        else {
          const ic = b.icon ? b.size * 1.1 : 0;
          if (ic) icon(g, b.icon, -b.w / 2 + ic * 0.95, -2, ic, white ? '#fff' : C.ink);
          write(g, b.label, ic * 0.42, -2, b.size, white ? '#fff' : C.ink, 'center', b.w - 26 - ic * 1.2, 800, white ? 'rgba(70,32,10,.85)' : null, b.size * 0.2);
        }
      }
      g.restore();
    }
  }
}

// A card on top of something else: the rest goes dark and the card pops up.
export class Panel extends Screen {
  shade(g, a = 0.5) {
    g.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0);
    g.fillStyle = `rgba(38,18,8,${a * clamp(this.now / 0.12)})`;
    g.fillRect(0, 0, stage.cssW, stage.cssH);
    worldTransform(g);
    const s = this.app.calm ? 1 : 0.9 + 0.1 * ease.back(clamp(this.now / 0.2));
    g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2, -H / 2);
  }
}

// Cream paper in a wooden frame, with a wooden title sign on its top edge.
export function panel(g, x, y, w, h, title, size = 34) {
  box(g, x - 12, y - 2, w + 24, h + 26, 32, 'rgba(40,16,4,.4)', null);
  g.translate(x - 13, y - 13);
  const W_ = w + 26, H_ = h + 26;
  g.beginPath(); g.roundRect(0, 0, W_, H_, 30); g.fillStyle = run(g, RUN_PANEL, H_); g.fill(); g.strokeStyle = C.line; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.roundRect(4, 4, W_ - 8, H_ - 8, 26); g.strokeStyle = 'rgba(255,238,200,.55)'; g.lineWidth = 2; g.stroke();
  g.translate(13 - x, 13 - y);
  g.translate(x, y);
  g.beginPath(); g.roundRect(0, 0, w, h, 20); g.fillStyle = run(g, RUN_SHEET, h); g.fill(); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 14); g.strokeStyle = 'rgba(214,160,92,.45)'; g.lineWidth = 2; g.stroke();
  g.translate(-x, -y);
  // A nail in every corner of the frame
  for (const nx of [x - 1, x + w + 1]) for (const ny of [y - 1, y + h + 1]) { const cx = nx + (nx < x ? -1 : 1) * 1, cy = ny + (ny < y ? -1 : 1) * 1; g.fillStyle = '#6b3d18'; g.beginPath(); g.arc(cx, cy, 3.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,236,196,.8)'; g.beginPath(); g.arc(cx - 1, cy - 1.2, 1.4, 0, 7); g.fill(); }
  if (title) sign(g, x + w / 2, y - 8, title, size, w - 40);
}
export function sign(g, x, y, title, size = 34, most = 900) {
  const w = Math.min(most, Math.max(240, title.length * size * 0.6 + 70)), h = size * 1.75;
  woodPlate(g, x - w / 2, y - h / 2, w, h, 16, true, 4);
  write(g, title, x, y, size, '#fff8e6', 'center', w - 50, 800, '#5b3014', size * 0.22);
}
export { card };
