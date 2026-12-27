// Pots, grills, ovens and the rest of the equipment. What you bought is what you see. Methods of the kitchen view.
// Things that stand still are painted onto the stall before the level starts. Only what turns or burns is drawn every picture.
import { stage } from './stage.js';
import { sprite, pic, has, piece } from './sprites.js';
import { clamp } from './draw.js';
import { SPOT, PHIN1, PHIN3, BREAD2 } from '../data/layout.js';

// The same thing in gray: here is something for later.
const temp = {};
function ghost(g, name, x, y, s = 1, a = 0.5, color = 'rgba(176,166,152,.86)') {
  const p = piece(name); if (!p) return;
  const c = temp.c || (temp.c = document.createElement('canvas')), k = 2;
  c.width = Math.ceil(p.lw * k) + 4; c.height = Math.ceil(p.lh * k) + 4;
  const q = c.getContext('2d');
  q.drawImage(p.img, p.x, p.y, p.w, p.h, 0, 0, p.lw * k, p.lh * k);
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = a;
  g.drawImage(c, 0, 0, p.lw * k, p.lh * k, x - p.lw * p.ax * s, y - p.lh * p.ay * s, p.lw * s, p.lh * s);
  g.globalAlpha = 1;
}
export { ghost };
// The gray version of a picture, kept, for things you don't have yet
const grays = new Map();
export function ghostPic(g, name, x, y, size) {
  const p = piece(name); if (!p) return;
  const w = Math.min(320, Math.ceil(size * stage.scale * stage.dpr)), key = name + w;
  let c = grays.get(key);
  if (!c) {
    if (grays.size > 90) grays.clear();
    c = document.createElement('canvas'); c.width = w; c.height = Math.ceil(w * p.lh / p.lw);
    const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(p.img, p.x, p.y, p.w, p.h, 0, 0, c.width, c.height);
    q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(206,196,178,.62)'; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(p.img, p.x, p.y, p.w, p.h, 0, 0, c.width, c.height);
    grays.set(key, c);
  }
  g.drawImage(c, x - size / 2, y - size * p.lh / p.lw / 2, size, size * p.lh / p.lw);
}
// A gray copy of food that is painted on the stall, exactly on top of it
export function ghostFood(g, name, night) { const p = piece('food_' + name); if (p && p.at) ghost(g, 'food_' + name, p.at[0] + p.lw * p.ax, p.at[1] + p.lh * p.ay, 1, 0.86, night ? 'rgba(168,140,118,.8)' : 'rgba(214,196,168,.8)'); }

const at = (name, g, view) => { const p = piece(name); if (p && p.at) pic(g, name, Math.round(p.at[0] * 16), Math.round(p.at[1] * 16)); };

export const Gear = {
  gearName(kind) { const n = { pot: this.level('pot'), grill: this.level('grill'), oven: this.level('banhmi'), coffee: this.level('coffee') }[kind]; return `gear_${kind}_${clamp(n, 0, 2) + 1}`; },

  paintGear(g) {
    if (!has('gear_pot_1')) return;
    const open = n => this.k.targetOpen(n), put = (key, name, on) => { const p = piece(name); if (!p || !p.at) return; if (on) this.set(g, key, name, p.at[0], p.at[1]); else ghost(g, name, p.at[0], p.at[1], 1, 0.62); };
    // What opens later waits under a clean cloth
    const later = has('cover_pot'), cover = (key, name, x, y, s = 1) => this.set(g, key, name, x, y, s);
    if (this.phoOpen || !later) put('pot', this.gearName('pot'), this.phoOpen); else cover('pot', 'cover_pot', 206, 632, 1.06);
    if (this.grillOpen || !later) put('grill', this.gearName('grill'), this.grillOpen); else cover('grill', 'cover_flat', 575.5, 650, 0.98);
    put('oven', this.gearName('oven'), true);
    if (this.coffeeOpen || !later) put('coffee', this.gearName('coffee'), this.coffeeOpen); else cover('phin0', 'cover_glass', 1062, 572);
    if (later && !open('paper') && !this.k.gone.has('paper')) cover('paper', 'cover_flat', 1112, 688, 0.6);
    if (this.level('dochua') && has('gear_dochua')) put('dochua', 'gear_dochua', true);
    if (this.drink === 'trada') { if (!open('jug')) { if (later) cover('jug', 'cover_jug', 1224, 556); else put('jug', 'gear_jug', false); } else put('jug', this.level('trada') ? 'gear_cooler' : 'gear_jug', true); }
    else if (!open('cane')) { if (later) cover('cane', 'cover_jug', 1224, 560, 1.12); else put('cane', 'gear_cane', false); }
  },
  // The rice: a tub, or the cooker you bought, on the same spot
  riceTub(g) {
    const [x, y] = this.sp.rice;
    if (this.level('rice') && has('gear_rice')) this.set(g, 'rice', 'gear_rice', x, y + 28, 0.57); else this.set(g, 'rice', 'tub_rice', x, y, 0.86);
  },
  // Gray shapes where the next bowl, bread or phin will stand
  paintLater(g) {
    const k = this.k;
    if (!has('cover_pot') && this.coffeeOpen && k.phins.length < 2) for (let i = 1; i < 3; i++) { ghost(g, 'glass_empty', PHIN3[i][0] + (i === 1 ? -34 : -52), PHIN3[i][1] + 8, 0.62, 0.42); }
  },

  drawGear(g) {
    if (this.level('fan') && has('gear_fan')) {
      const p = piece('gear_fan'), x = p.at[0], y = p.at[1], turn = this.app.calm ? this.now * 2 : this.now * 11;
      at('gear_fan', g); sprite(g, 'gear_fan_blades', x, y, 1, turn); at('gear_fan_front', g);
    }
  },
  // Where the fire is under this pot: from x, to x, floor, flames, how much the row bends
  fireUnderPot() { return POT_FIRE[clamp(this.level('pot'), 0, 2)]; },
  fireUnderGrill() { return this.level('grill') < 2; },
};
const POT_FIRE = [[138, 304, 574, 2, 0], [128, 318, 598, 9, 26], null];
