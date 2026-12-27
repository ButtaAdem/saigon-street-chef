// Everything on the counter: pot, grill, bread, drinks, rolls, and the bars that say how far the food is.
// These are methods of the kitchen view, kept in their own file. They only look at the rules, they never change them.
import { W } from './stage.js';
import { sprite, still, has, piece } from './sprites.js';
import { C, write, pop, box, ring, bar, plate, icon, ease, clamp, mix, readable } from './draw.js';
import { glow, shade } from './fx.js';
import { SPOT, PHIN1, PHIN3 } from '../data/layout.js';
import { COOK, LADLE, CANE, sec } from '../data/balance.js';
import { cookState, cookProgress, burnWarning } from '../logic/cooking.js';
import { t } from '../data/text.js';

const NO_BROTH = b => !b.parts.includes('broth');
const LAYERS = ['pate', 'mayo', 'chalua', 'dochua', 'cucumber', 'cilantro'], FILL_ART = LAYERS.map(f => 'fill_' + f);
const CHILI = [-16, -2, 0.4, 6, 5, -0.6, 18, -6, 1.1];
// Small up and back down, once
const bump = q => (q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI));

export const Stations = {
  // Food that just got ready grows to 115% for a moment
  readyPop(slot) { const at = this.readyAt[slot]; return at === undefined ? 1 : 1 + 0.15 * bump((this.now - at) / 0.34); },

  // Glow of the coals, fire under the pot, bubbles in the broth.
  drawHeat(g) {
    const now = this.now, k = this.k, up = 1 + 0.12 * (this.level('fire') || 0);
    if (this.grillOpen) {
      g.globalAlpha = shade(0.14 + 0.07 * Math.sin(now * 2.3) + 0.05 * Math.sin(now * 5.1));
      g.fillStyle = '#ff8a2a';
      if (this.level('grill') || !has('gear_grill_1')) { g.beginPath(); g.moveTo(490, 512); g.lineTo(686, 512); g.lineTo(695, 602); g.lineTo(462, 602); g.closePath(); g.fill(); } else { g.beginPath(); g.moveTo(494, 530); g.lineTo(664, 530); g.lineTo(686, 602); g.lineTo(472, 602); g.closePath(); g.fill(); }
      g.globalAlpha = 1;
      if (this.fireUnderGrill()) this.flames(g, 508, 646, 754, 6, 20 * up, 3.1, 0);
    }
    if (this.phoOpen) {
      const f = this.fireUnderPot(); if (f) this.flames(g, f[0], f[1], f[2], f[3], 14 * up * (k.basket ? 1.15 : 1), 0, f[4]);
      g.save(); g.scale(0.0625, 0.0625);
      g.strokeStyle = '#fff4d0'; g.lineWidth = 29;
      for (let i = 0; i < this.bubbles.length; i++) {
        const b = this.bubbles[i], r = Math.round(32 + b.t * 80) | 0;
        g.globalAlpha = shade(Math.sin(b.t * Math.PI) * 0.75);
        g.beginPath(); g.ellipse(Math.round(b.x * 16) | 0, Math.round(b.y * 16) | 0, r, Math.round(r * 0.62) | 0, 0, 0, 7); g.stroke();
      }
      g.restore();
    }
  },
  // A row of little flames, each licking in its own time. Two paths for all of them.
  flames(g, x0, x1, y, n, size, seed, bend) {
    const now = this.now;
    g.save(); g.scale(0.0625, 0.0625);
    for (let pass = 0; pass < 2; pass++) {
      g.fillStyle = pass ? '#ffe08a' : '#ff8a2e'; g.globalAlpha = pass ? 0.9 : 0.85;
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const q = n > 1 ? i / (n - 1) : 0.5, h = size * (0.72 + 0.28 * Math.sin(now * (7 + (i * 3) % 5) + i * 2.1 + seed)) * (pass ? 0.55 : 1), w = size * 0.42 * (pass ? 0.6 : 1), sway = Math.sin(now * 5 + i * 1.7 + seed) * size * 0.16;
        const x = Math.round(mix(x0, x1, q) * 16) | 0, Y = Math.round((y - bend * (2 * q - 1) * (2 * q - 1)) * 16) | 0, W16 = Math.round(w * 16) | 0, H = Math.round(h * 16) | 0, s = Math.round(sway * 16) | 0;
        g.moveTo(x - W16, Y); g.quadraticCurveTo(x - W16, Y - (H >> 1), x + s, Y - H); g.quadraticCurveTo(x + W16, Y - (H >> 1), x + W16, Y); g.closePath();
      }
      g.fill();
    }
    g.restore(); g.globalAlpha = 1;
  },

  part(g, d, part, art, x, y, sx, sy, s = 1) {
    if (!d.parts.includes(part)) return;
    const q = this.landed(d, part);
    if (q <= 0) return;
    // Lands flat, jumps back up once, rests
    const b = q < 1 ? Math.cos(q * Math.PI * 1.5) * (1 - q) * 0.24 : 0, up = q < 1 ? Math.sin(q * Math.PI) * 5 : 0;
    sprite(g, art, x, y - up, s, 0, sx * (1 + b), sy * (1 - b));
  },
  extras(g, d, x, y) {
    if (d.parts.includes('chili') && this.landed(d, 'chili')) for (let i = 0; i < 9; i += 3) { g.save(); g.translate(x + CHILI[i], y + CHILI[i + 1]); g.rotate(CHILI[i + 2]); box(g, -5, -2.4, 10, 4.8, 2.4, '#e23a22', '#8c1d10', 1.4); g.restore(); }
    if (d.parts.includes('lime') && this.landed(d, 'lime')) sprite(g, 'lime', x + 30, y - 12, 0.5);
  },

  // Shared: a dish in its place. It hops when it is done, lifts when you picked it.
  place(g, slot, d, draw) {
    if (this.hidden(slot)) return;
    const at_x = this.spotOf(slot), x = at_x[0], y = at_x[1], k = this.k, now = this.now;
    const s = this.squish(slot), q = this.landed(d, 'self');
    if (q <= 0) return;
    const done = this.isDone(d), picked = k.selected === slot;
    if (done) {
      const cup = slot.startsWith('tray');
      glow(g, x, cup ? y - 30 : y + 4, cup ? 52 : 96, cup ? 60 : 62, 0.8 + 0.2 * Math.sin(now * 6));
    }
    const b = q < 1 ? Math.cos(q * Math.PI * 1.5) * (1 - q) * 0.2 : 0, land = q < 1 ? Math.sin(q * Math.PI) * 6 : 0;
    const up = (picked ? -9 - Math.sin(now * 7) * 2 : done ? -Math.abs(Math.sin(now * 4.2)) * 4 : 0) - land;
    draw(x + this.nudge(slot), y + up, (2 - s) * (1 + b), s * (1 - b));
  },

  drawPho(g) {
    const k = this.k, now = this.now;
    if (k.basket && this.shownYet('basket')) {
      const at_x = SPOT.basket, x = at_x[0], y = at_x[1], s = this.squish('basket') * this.readyPop('basket'), st = cookState(k.basket), soggy = burnWarning(k.basket);
      const bobY = Math.sin(now * 7) * 1.6, nx = x + this.nudge('basket') + (soggy > 0 && soggy < 1 ? Math.sin(now * 48) * (1 + soggy * 1.4) : 0);
      sprite(g, 'noodle_clump', nx, y + bobY, 0.74, 0, s, s, 1);
      if (soggy > 0) sprite(g, 'noodle_soggy', nx, y + bobY, 0.74, 0, s, s, st === 'burnt' ? 1 : soggy * 0.7);
    }
    for (let i = 0; i < k.bowls.length; i++) {
      const slot = this.names.bowl[i], d = k.bowls[i], at_x = this.spotOf(slot), x = at_x[0], y = at_x[1], z = i ? 0.86 : 1;
      if (!d) { const s = this.squish(slot); if (s === 1 && this.phoOpen && this.wiggle[slot] === undefined) { still(g, 'bowl_empty', x, y, z); continue; } if (this.phoOpen || !has('cover_pot')) sprite(g, 'bowl_empty', x + this.nudge(slot), y, z, 0, 2 - s, s, this.phoOpen ? 1 : 0.5); continue; }
      this.place(g, slot, d, (px, py, sx, sy) => {
        sprite(g, 'bowl_empty', px, py, z, 0, sx, sy);
        const pouring = k.ladle && k.ladle.at !== 'cane' && k.oldest(k.bowls, NO_BROTH) === d;
        const wet = d.parts.includes('broth') ? 1 : clamp((pouring ? k.ladle.t : d.poured || 0) / sec(LADLE.to));
        sprite(g, 'bowl_noodles', px, py, z, 0, sx, sy);
        if (wet > 0) sprite(g, 'bowl_broth', px, py, z, 0, sx, sy, wet * 0.85);
        this.part(g, d, 'beef', 'beef_slices', px, py, sx, sy, z);
        this.part(g, d, 'herbs', 'herb_pinch', px, py, sx, sy, z);
        this.extras(g, d, px, py - 14);
      });
    }
    this.drawLadle(g);
  },

  drawLadle(g) {
    const k = this.k, now = this.now;
    if (k.ladle && k.ladle.at === 'cane') return;
    const d = k.oldest(k.bowls, NO_BROTH);
    if (!d || !k.ladle && !d.poured) return;
    const at_bx = this.spotOf(k.slotOf(d)), bx = at_bx[0], by = at_bx[1], t0 = k.ladle ? k.ladle.t : d.poured;
    if (k.ladle) this.pourInto(g, 290, 476, bx, by - 12, BROTH, now);
    this.gauge(g, bx + 10, by - 74, t0, sec(LADLE.from), sec(LADLE.to), sec(LADLE.spill));
  },
  // A stream from a to b, with a bit of splashing
  pourInto(g, x0, y0, x1, y1, colors, now) {
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = colors[i]; g.lineWidth = STREAM[i] + Math.sin(now * 22) * 0.8;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1 - 6 + Math.sin(now * 15) * 2, Math.min(y0, y1) - 52, x1, y1); g.stroke();
    }
    g.fillStyle = colors[1];
    for (let i = 0; i < 4; i++) { const q = (now * 2.6 + i / 4) % 1; g.beginPath(); g.arc(x1 + Math.sin(i * 2.4 + q * 5) * 20 * q, y1 - Math.sin(q * Math.PI) * 13, 2.6, 0, 7); g.fill(); }
  },
  // Gauge with the green part, right above what you fill
  gauge(g, cx, y, t0, from, to, full) {
    const w = 124, x = cx - w / 2, q = t0 / full, a = from / full, b = to / full;
    box(g, x - 6, y - 6, w + 12, 28, 14, C.cream, C.line, 3);
    box(g, x, y, w, 16, 8, '#ffe2a6', C.dark, 2);
    box(g, x + w * a, y, w * (b - a), 16, 3, '#6fc03a', '#3f7d22', 2);
    box(g, x + w * b, y + 1, w * (1 - b) - 1, 14, 5, '#e8623c', null);
    const green = q >= a && q <= b;
    // A slim marker, so it never hides the green
    const mx = x + w * clamp(q), s = green ? 1 + 0.12 * Math.abs(Math.sin(this.now * 14)) : 1;
    box(g, mx - 3.5, y - 5, 7, 26, 3.5, green ? '#fff7a0' : C.white, C.line, 2.4);
    g.fillStyle = green ? '#6fc03a' : '#ffd257'; g.strokeStyle = C.line; g.lineWidth = 2.6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(mx - 9 * s, y - 5 - 12 * s); g.lineTo(mx + 9 * s, y - 5 - 12 * s); g.lineTo(mx, y - 5); g.closePath(); g.fill(); g.stroke();
  },

  drawGrill(g) {
    const k = this.k, now = this.now;
    if (!this.grillOpen) return;
    const tam = this.corner === 'comtam';
    for (let i = 0; i < k.grill.length; i++) {
      const m = k.grill[i], slot = this.names.grill[i];
      if (!m || !this.shownYet(slot)) continue;
      const at_x = this.spotOf(slot), x = at_x[0], y = at_x[1], s = this.squish(slot) * this.readyPop(slot);
      const st = cookState(m.cook), done = cookProgress(m.cook), hot = burnWarning(m.cook);
      // The flip: up, over, down flat, one small bounce
      const f = clamp((now - this.flips[i]) / 0.3), turn = f < 1 ? Math.abs(Math.cos(f * Math.PI)) : 1, lift = f < 1 ? Math.sin(f * Math.PI) * 34 : 0;
      const after = clamp((now - this.flips[i] - 0.3) / 0.16), flat = after > 0 && after < 1 ? 0.1 * Math.sin(after * Math.PI) : 0;
      const art = tam ? CHOP : i % 2 ? PATTY : SKEWER;
      const nx = x + this.nudge(slot) + (hot > 0 && hot < 1 ? Math.sin(now * 50 + i) * (0.9 + hot * 1.6) : 0);
      const cooked = m.side === 2 ? 1 : done * 0.35, sx = s * (1 + flat), sy = s * turn * (1 - flat);
      sprite(g, art[0], nx, y - lift, 1, 0, sx, sy, 1);
      if (cooked > 0) sprite(g, art[1], nx, y - lift, 1, 0, sx, sy, cooked);
      if (hot > 0) sprite(g, art[2], nx, y - lift, 1, 0, sx, sy, st === 'burnt' ? 1 : hot * 0.6);
      if (st === 'perfect' || st === 'burning') {
        const b = 1 + Math.sin(now * 10) * 0.06;
        if (m.side === 1) pop(g, t('pop.flip'), x, y - 46, readable(17) * b, st === 'burning' ? 'red' : 'green');
        else if (st === 'perfect') this.check(g, x, y - 48, 12 * b);
      }
    }
    // Plate on the steel shelf
    const slot = 'plate0', d = k.plates[0], at_x = this.sp.plate0, x = at_x[0], y = at_x[1], empty = tam && has('tam_plate') ? 'tam_plate' : 'buncha_plate';
    if (!d) { const s = this.squish(slot); sprite(g, empty, x + this.nudge(slot), y, 0.8, 0, 2 - s, s, 0.75); return; }
    this.place(g, slot, d, (px, py, sx, sy) => {
      sprite(g, empty, px, py, 0.8, 0, sx, sy);
      if (d.kind === 'comtam') {
        this.part(g, d, 'rice', 'tam_rice', px, py, sx, sy, 0.8);
        sprite(g, 'tam_chop', px, py, 0.8, 0, sx, sy);
        this.part(g, d, 'egg', 'tam_egg', px, py, sx, sy, 0.8);
        this.part(g, d, 'dochua', 'tam_pickle', px, py, sx, sy, 0.8);
      } else {
        this.part(g, d, 'bun', 'buncha_bun', px, py, sx, sy, 0.8);
        this.part(g, d, 'herbs', 'buncha_herbs', px, py, sx, sy, 0.8);
        sprite(g, 'buncha_pork', px, py, 0.8, 0, sx, sy);
      }
      this.extras(g, d, px, py - 4);
    });
  },

  check(g, x, y, r) { ring(g, x, y, r, '#6fc03a', C.line, 2.6); icon(g, 'check', x, y, r * 1.5, '#fff'); },

  drawBanhmi(g) {
    const k = this.k, now = this.now, at_ox = SPOT.oven, ox = at_ox[0], oy = at_ox[1];
    if (k.oven && this.shownYet('oven')) {
      const s = this.squish('oven') * this.readyPop('oven'), st = cookState(k.oven), hot = burnWarning(k.oven);
      g.globalAlpha = 0.4 + 0.2 * Math.sin(now * 8); g.fillStyle = '#ffb24a';
      g.beginPath(); g.roundRect(ox - 30, oy - 12, 60, 30, 8); g.fill(); g.globalAlpha = 1;
      const x = ox + this.nudge('oven') + (hot > 0 && hot < 1 ? Math.sin(now * 50) * (0.9 + hot * 1.6) : 0);
      sprite(g, 'bread_whole', x, oy + 2, 0.46, 0, s, s);
      sprite(g, 'bread_toasted', x, oy + 2, 0.46, 0, s, s, cookProgress(k.oven));
      if (hot > 0) sprite(g, 'bread_burnt', x, oy + 2, 0.46, 0, s, s, st === 'burnt' ? 1 : hot * 0.6);
      if (st === 'perfect') this.check(g, ox + 26, oy - 40, 12 + Math.sin(now * 10));
    }
    const z = k.breads.length > 1 ? 0.78 : 1;
    for (let i = 0; i < k.breads.length; i++) {
      const d = k.breads[i], slot = this.names.bread[i];
      if (!d) continue;
      this.place(g, slot, d, (x, y, sx, sy) => {
        sprite(g, 'bread_open', x, y, z, 0, sx, sy);
        for (let j = 0; j < LAYERS.length; j++) this.part(g, d, LAYERS[j], FILL_ART[j], x, y, sx, sy, z);
        this.extras(g, d, x, y);
      });
    }
  },

  drawDrinks(g) {
    const k = this.k, now = this.now;
    if (this.coffeeOpen) {
      const many = k.phins.length > 1, spots = many ? PHIN3 : PHIN1, z = many ? 0.7 : 1, s = this.squish('phin0'), phin = this.level('coffee') < 2 || !has('gear_coffee_3');
      for (let i = 0; i < k.phins.length; i++) {
        const x = spots[i][0], y = spots[i][1], c = k.phins[i], top = y - 60 * z;
        if (!c || !this.shownYet(this.names.phin[i])) {
          if (s === 1) { still(g, 'glass_empty', x, y, z); if (phin) still(g, 'phin', x, top, z); } else { sprite(g, 'glass_empty', x, y, z, 0, s, s); if (phin) sprite(g, 'phin', x, top, z, 0, s, s); }
          continue;
        }
        const q = c.drip < 0 ? 0 : clamp(c.drip / c.dripFull), up = this.readyPop(this.names.phin[i]);
        sprite(g, 'glass_milk', x, y, z * up, 0, s, s);
        if (q > 0) sprite(g, 'glass_coffee', x, y, z * up, 0, s, s, q);
        if (phin) sprite(g, 'phin', x, top, z, 0, s, s);
        if (q > 0 && q < 1) {
          const f = (now * 2.4 + i * 0.3) % 1;
          g.fillStyle = '#4a2412'; g.beginPath(); g.ellipse(x, top + (4 + f * f * 34) * z, 2.2, 2.6 + f * 1.4, 0, 0, 7); g.fill();
        }
        if (q >= 1) this.check(g, x + 22 * z, top + 4, 11 + Math.sin(now * 9));
      }
    }
    for (let i = 0; i < k.tray.length; i++) {
      const d = k.tray[i], slot = this.names.tray[i];
      if (d) this.place(g, slot, d, (x, y, sx, sy) => sprite(g, this.dishes[d.kind], x, y, d.kind === 'caphe' ? 0.72 : d.kind === 'nuocmia' ? 0.78 : 0.84, 0, sx, sy));
    }
  },

  // The sugarcane press: the wheel turns, a stick goes in, juice runs into the glass
  drawCane(g) {
    if (this.drink !== 'nuocmia' || !has('gear_cane')) return;
    const k = this.k, p = piece('gear_cane'), now = this.now, x = p.at[0], y = p.at[1], on = k.ladle && k.ladle.at === 'cane', s = this.squish('cane'), open = k.targetOpen('cane');
    if (!open) return;
    const motor = this.level('cane') > 0;
    this.wheel = (this.wheel || 0) + (on ? (motor ? 0.34 : 0.16) : 0);
    const shake = on ? Math.sin(now * 46) * 0.9 : 0, q = on ? clamp(k.ladle.t / k.ladle.to) : 0;
    if (on) sprite(g, 'cane_stick', x + p.full.feed[0] - 20 + q * 40, y + p.full.feed[1], 0.8, 0);
    sprite(g, 'gear_cane', x + shake, y, 1, 0, 2 - s, s);
    sprite(g, 'gear_cane_wheel', x + p.full.wheel[0] + shake, y + p.full.wheel[1], 1, this.wheel);
    if (motor) this.motor(g, x + shake, y, x + p.full.wheel[0] + shake, y + p.full.wheel[1], on);
    const gx = x + p.full.spout[0] + 1, gy = y + 14;
    if (on || k.pressed) {
      sprite(g, 'mia_glass', gx, gy, 0.62);
      if (on) { g.strokeStyle = '#c8dc5a'; g.lineWidth = 4 + Math.sin(now * 20); g.lineCap = 'round'; g.beginPath(); g.moveTo(gx, y + p.full.spout[1]); g.lineTo(gx, gy - 10); g.stroke(); }
      const part = clamp((on ? k.ladle.t : k.pressed) / k.caneGreen[1]); sprite(g, 'mia_half', gx, gy, 0.62, 0, 1, 1, part);
      if (on) this.gauge(g, x - 8, y - (motor ? 212 : 172), k.ladle.t, k.ladle.from, k.ladle.to, sec(CANE.spill));
    }
  },

  // The motor you bought: stands on the press, its belt turns the wheel. The lamp is green while it runs.
  motor(g, x, y, wx, wy, on) {
    const hum = on && !this.app.calm ? Math.sin(this.now * 60) * 0.7 : 0, mx = x - 22, my = y - 166 + hum;
    g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 2; i++) { g.strokeStyle = i ? '#4a4f58' : C.line; g.lineWidth = i ? 3.4 : 7; g.beginPath(); g.moveTo(mx + 40, my - 8); g.lineTo(wx + 26, wy - 12); g.moveTo(mx + 34, my + 16); g.lineTo(wx - 24, wy + 12); g.stroke(); }
    box(g, mx - 34, my + 16, 74, 12, 4, '#5f6670', C.line, 2.6);
    box(g, mx - 32, my - 22, 62, 42, 12, '#e2583a', C.line, 3);
    g.strokeStyle = 'rgba(90,24,12,.55)'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(mx - 20 + i * 8, my - 13); g.lineTo(mx - 20 + i * 8, my + 11); } g.stroke();
    g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.roundRect(mx - 26, my - 18, 44, 6, 3); g.fill();
    ring(g, mx + 37, my + 3, 13, '#9aa2ad', C.line, 3); ring(g, mx + 37, my + 3, 4, '#4a4f58', null);
    ring(g, mx - 24, my + 11, 5, on ? '#8dff5a' : '#4f9a45', C.line, 2);
  },

  drawRolls(g) {
    const k = this.k, d = k.mats[0];
    if (!d || !this.shownYet('mat0')) return;
    this.place(g, 'mat0', d, (x, y, sx, sy) => {
      if (d.rolled) return sprite(g, 'roll_done', x, y, 1, 0, sx, sy);
      if (d.swipes === 1) { const q = clamp((this.now - (this.rollAt || 0)) / 0.2); return sprite(g, 'roll_half', x + (1 - ease.out(q)) * 18, y, 1, 0, sx * (1 + 0.1 * bump(q)), sy); }
      sprite(g, 'ricepaper', x, y, 1, 0, sx, sy);
      this.part(g, d, 'cilantro', 'roll_lettuce', x, y, sx, sy);
      this.part(g, d, 'bun', 'roll_bun', x, y, sx, sy);
      this.part(g, d, 'shrimp', 'roll_shrimp', x, y, sx, sy);
    });
    const b = this.rollButton();
    if (b) {
      const s = 1 + Math.sin(this.now * 7) * 0.03;
      g.save(); g.translate(b.x, b.y); g.scale(s, s);
      const w = Math.min(b.w, 104), h = Math.min(b.h, 42);
      plate(g, -w / 2, -h / 2, w, h - 4, 'green', 14);
      write(g, t('roll'), 0, -1, 20, C.white, 'center', w - 16, 800, '#2f5d18', 4);
      g.restore();
    }
  },

  drawBars(g) {
    const k = this.k;
    if (k.basket && this.shownYet('basket')) this.heatBar(g, 216, 566, 104, k.basket, true);
    if (k.oven && this.shownYet('oven')) this.heatBar(g, SPOT.oven[0], 658, 74, k.oven);
    for (let i = 0; i < k.grill.length; i++) if (k.grill[i] && this.shownYet(this.names.grill[i])) { const x = this.spotOf(this.names.grill[i])[0]; this.heatBar(g, x, 606, 48, k.grill[i].cook); }
    if (this.coffeeOpen) for (let i = 0; i < k.phins.length; i++) {
      const c = k.phins[i];
      if (c && c.drip >= 0 && c.drip < c.dripFull) { const at_x = this.spotOf(this.names.phin[i]), x = at_x[0], y = at_x[1]; bar(g, x - 23, y + 1, 46, 10, c.drip / c.dripFull, 'orange'); }
    }
  },

  // Orange while it cooks. Then green, and it runs out: that is how long you still have.
  heatBar(g, x, y, w, c, words) {
    const st = cookState(c), hot = burnWarning(c), h = words ? 13 : 11, now = this.now;
    if (st === 'burnt') {
      // Ruined: a tap throws it out (noodles can still be served, soggy)
      const s = 1 + Math.sin(now * 9) * 0.07;
      ring(g, x, y - 3, 12 * s, '#e2512f', C.line, 2.6);
      return icon(g, 'x', x, y - 3, 17 * s, '#fff');
    }
    if (st === 'raw' || st === 'cooking') {
      if (words) write(g, t('cook.cooking'), x, y - 17, 15, '#fff', 'center', w + 30, 800, '#3a2215', 4);
      return bar(g, x - w / 2, y - h / 2, w, h, cookProgress(c), 'orange');
    }
    const left = 1 - (c.t - c.perfect) / sec(COOK.ruinAfter);
    const blink = hot > 0 && Math.sin(now * mix(14, 18, hot)) > 0.1;
    if (words) write(g, t(hot > 0 ? 'cook.hurry' : 'cook.ready'), x, y - 17, 16, hot > 0 ? '#ffd0b0' : '#eaffb8', 'center', w + 30, 800, hot > 0 ? '#8c1d10' : '#2f5d18', 4);
    bar(g, x - w / 2, y - h / 2, w, h, left, hot > 0 ? 'red' : 'green', blink ? '#fff0c0' : undefined);
    if (hot > 0) {
      const s = 1 + (blink ? 0.16 : 0);
      ring(g, x + w / 2 + 2, y - 1, 11 * s, blink ? '#ffdf4a' : '#e2512f', C.line, 2.6);
      write(g, '!', x + w / 2 + 2, y - 1, 17, blink ? '#8c1d10' : '#fff', 'center', 0, 800);
    }
  },
};
const PATTY = ['patty_raw', 'patty_cooked', 'patty_burnt'], SKEWER = ['skewer_raw', 'skewer_cooked', 'skewer_burnt'], CHOP = ['chop_raw', 'chop_cooked', 'chop_burnt'];
const BROTH = ['#9c6a2c', '#e2ad5c', '#fdebbd'], STREAM = [10, 6.5, 2.2];
