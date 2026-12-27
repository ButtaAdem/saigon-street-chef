// Pretty things you bought, the season, lanterns, photos of your friends and the cat on the ledge. Methods of the kitchen view.
import { W } from './stage.js';
import { sprite, still, pic, has, piece, near } from './sprites.js';
import { clamp, mix } from './draw.js';
import { glow, shade } from './fx.js';
import { STOOL } from '../data/layout.js';

const spot = (name, g, i = 0) => { const p = piece(name); if (!p || !p.at) return; const a = Array.isArray(p.at[0]) ? p.at[i] : p.at; if (a) pic(g, name, Math.round(a[0] * 16), Math.round(a[1] * 16)); };
// Lanterns on the string across the street: x, y, picture, size. The market has none.
const HANGING = [[1068, 134, 'lantern_yellow', 0.44], [1096, 140.5, 'lantern_red', 0.44], [1126, 143.5, 'lantern_blue', 0.46], [1162, 141, 'lantern_red', 0.5], [1224, 124, 'lantern_yellow', 0.62], [1311, 104, 'lantern_red', 0.7]];
export const CAT = { x: 462, y: 452, s: 0.5, r: 30 };
const PHOTOS = ['na', 'tuan', 'hoa', 'minh', 'ben', 'tu'];

export const Decor = {
  own(id) { const d = this.app.save.decor; return !!(d && d[id]); },

  // Far away: behind everybody
  drawFar(g) {
    if (this.scenery.place === 'market' || !this.scenery.layers) return;
    const now = this.now, k = this.app.calm ? 0.02 : 0.07;
    for (let i = 0; i < HANGING.length; i++) { const l = HANGING[i]; sprite(g, l[2], l[0], l[1], l[3], Math.sin(now * (1.5 + i * 0.13) + i * 1.9) * k + Math.sin(now * 0.7) * k * 0.5); }
  },
  // On a table: the bamboo top, the cloth, the little box with chopsticks. i = which seat's table
  dressTable(g, i) {
    const t = i === 3 ? 2 : i;
    if (this.own('bamboo')) spot(TOPS[t], g);
    if (this.own('cloth') && has('deco_cloth')) { const p = piece('deco_cloth'), a = p.at[t]; sprite(g, 'deco_cloth', a[0], a[1], 1, 0, p.full.wide ? p.full.wide[t] : 1, 1); }
    if ((this.own('bamboo') || this.own('cloth')) && has('deco_caddy')) spot('deco_caddy', g, t);
  },
  // On the sidewalk between the tables. The guests sit in front of it, nothing pretty may hide them.
  drawNear(g) {
    if (this.own('board')) spot('deco_board', g);
    const tree = this.season === 'xmas' ? 'sea_tree' : this.season === 'tet' ? 'sea_mai' : null;
    if (this.own('plants')) { const p = piece('deco_plants'); if (p) { if (!tree) spot('deco_plants', g); const b = p.full.also; if (b) sprite(g, 'deco_plants', b[0], b[1], 0.86, 0, -1, 1); } }
    if (tree) {
      const p = piece(tree); if (!p) return;
      pic(g, tree, Math.round((p.at[0] + 24) * 16), Math.round(p.at[1] * 16));          // half behind the pole
      if (tree === 'sea_tree') for (let i = 0; i < 5; i++) { const a = 0.35 + 0.35 * Math.sin(this.now * 1.6 + i * 1.7); glow(g, p.at[0] - 2 + (i * 37) % 56, p.at[1] - 40 - (i * 29) % 84, 14, 14, a * 0.6); }
    }
  },
  // Hangs from the awning and the posts, in front of the street
  drawHanging(g) {
    const now = this.now, calm = this.app.calm, sway = calm ? 0 : 1;
    if (this.own('bulbs') && has('deco_bulbs')) {
      const p = piece('deco_bulbs'), n = p.full.count, step = p.full.step, on = this.night || this.scenery.sky === 'sunset' || this.rain;
      for (let i = 0; i < n; i++) {
        const x = Math.round((p.at[0] + step * i) * 16), y = Math.round(p.at[1] * 16);
        pic(g, 'deco_bulbs', x, y);
        // They glow one stretch after the other, slowly
        g.globalAlpha = shade((on ? 0.72 : 0.42) + 0.26 * Math.sin(now * 1.5 - i * 0.9)); pic(g, 'deco_bulbs_on', x, y); g.globalAlpha = 1;
      }
    }
    if (this.own('wood')) { const p = piece('deco_wood'); if (p) sprite(g, 'deco_wood', p.at[0] - 12, p.at[1] + 2, 0.94, Math.sin(now * 1.1) * 0.012 * sway); }
    if (this.own('neon')) {
      const p = piece('deco_neon'); if (p) { g.translate(0, 9);
        pic(g, 'deco_neon', Math.round(p.at[0] * 16), Math.round(p.at[1] * 16));
        // Hums, and dips for a blink every six seconds. Never a flash.
        const t = now % 6, dip = t < 0.12 ? 0.55 : 1; g.globalAlpha = (0.86 + 0.1 * Math.sin(now * 2.2)) * (calm ? 0.95 : dip); pic(g, 'deco_neon_on', Math.round(p.at[0] * 16), Math.round(p.at[1] * 16)); g.globalAlpha = 1; g.translate(0, -9);
      }
    }
    if (this.own('lanterns')) {
      const p = piece('deco_lanterns'); if (p) {
        pic(g, 'deco_lanterns', Math.round(p.at[0] * 16), Math.round(p.at[1] * 16));
        const l = p.full.glow; for (let i = 0; i < l.length; i++) glow(g, p.at[0] + l[i][0], p.at[1] + l[i][1], 34, 34, (this.night ? 0.42 : 0.2) + 0.1 * Math.sin(now * 1.7 + i * 2));
      }
    }
  },

  // On the ledge: photos of friends with five stars, and the cat that waves
  drawLedge(g) {
    const r = this.app.save.regulars || {}; let n = 0;
    for (let i = 0; i < PHOTOS.length; i++) if (r[PHOTOS[i]] && (r[PHOTOS[i]].top || r[PHOTOS[i]].stars) >= 5) { sprite(g, 'photo_' + PHOTOS[i], 722 + n * 42, 434, 0.4, (n % 2 ? 0.05 : -0.05)); n++; }
    this.drawCat(g);
  },
  drawCat(g) {
    const p = piece('lucky_cat'); if (!p) return;
    const now = this.now, s = CAT.s, q = clamp((now - this.catAt) / 0.5);
    // The arm turns around its own shoulder
    let c = this.catArm; if (!c) { const v = p.full.pivot || CAT_PIVOT; c = this.catArm = { X: Math.round((CAT.x + (v[0] - p.ax) * p.lw * s) * 16) | 0, Y: Math.round((CAT.y + (v[1] - p.ay) * p.lh * s) * 16) | 0 }; }
    if (q >= 1) {      // nobody tapped it: it stands still and only the arm waves
      still(g, 'lucky_cat', CAT.x, CAT.y, s);
      g.save(); g.scale(0.0625, 0.0625); g.translate(c.X, c.Y); g.rotate(near(Math.sin(now * 3.2) * 0.28)); g.translate(-c.X, -c.Y); g.scale(16, 16); still(g, 'lucky_cat_arm', CAT.x, CAT.y, s); g.restore();
      return;
    }
    const hop = Math.sin(q * Math.PI) * 9, sq = q < 0.15 ? 0.9 : 1, y = CAT.y - hop, Y = c.Y - (Math.round(hop * 16) | 0);
    sprite(g, 'lucky_cat', CAT.x, y, s, 0, 2 - sq, sq);
    g.save(); g.scale(0.0625, 0.0625); g.translate(c.X, Y); g.rotate(near(Math.sin(now * 16) * 0.28)); g.translate(-c.X, -Y); g.scale(16, 16); sprite(g, 'lucky_cat_arm', CAT.x, y, s); g.restore();
  },
  tapCat(x, y) {
    if (Math.abs(x - CAT.x) > 26 || y < CAT.y - 54 || y > CAT.y + 6) return false;
    this.catAt = this.now;
    this.app.sound.play('cat');
    this.fx.heart(CAT.x + 12, CAT.y - 50, 0.7);
    this.app.catTapped();
    return true;
  },

  // In December most guests wear a Santa hat, also over the helmet, like in the real city. Not over a straw hat.
  hatFor(id, who) { return this.season === 'xmas' && who !== 'hoa' && who !== 'ben' && (id * 7) % 5 < 4 && has('sea_santa') ? 'sea_santa' : null; },
};
const TOPS = ['deco_bamboo_table_1', 'deco_bamboo_table_2', 'deco_bamboo_table_3'], CAT_PIVOT = [0.72, 0.6];
