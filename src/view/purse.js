// The money of a level on the road: goal bar with three stars and the pill below. It goes up with every coin that lands.
import { pixelScale } from './stage.js';
import { spriteFit } from './sprites.js';
import { C, write, bar, clamp, ease, textWidth, Kept, hudCard } from './draw.js';
import { MARKS, share } from './show.js';
import { money } from '../data/text.js';

export class Purse {
  // right = right edge of the numbers. goals = three amounts, or null
  constructor(app, fx, goals) {
    this.app = app; this.fx = fx; this.goals = goals && goals[2] > 0 ? goals : null;
    this.shown = 0; this.target = 0; this.lit = 0; this.litAt = [-9, -9, -9]; this.coinAt = -9; this.now = 0; this.str = ''; this.of = -1; this.wide = 96;
    this.kept = new Kept(0, 0, 232, 92); this.paint = c => { c.translate(this.right - 206, 0); this.pill(c); };
    this.pics = {};
    for (const n of ['coin', 'star', 'star_empty']) { const c = this.pics[n] = document.createElement('canvas'); c.width = c.height = 72; spriteFit(c.getContext('2d'), n, 36, 36, 70, 70); }
    this.right = 1206; this.wideBar = 128;
  }
  place(right, wide = 128) { this.right = right; this.wideBar = wide; this.kept.key = null; this.lang = ''; }
  get coinX() { return this.right - this.wideBar - 4; }
  get coinY() { return this.goals ? 60 : 39; }
  mark(i) { return this.right - 7 - this.wideBar + this.wideBar * MARKS[i]; }
  coin(amount) { this.target += amount; this.coinAt = this.now; }
  update(dt) {
    this.now += dt;
    if (this.shown !== this.target) { const step = (this.target - this.shown) * Math.min(1, dt * 16); this.shown = Math.abs(this.target - this.shown) < 400 ? this.target : this.shown + step; }
    if (this.goals) while (this.lit < 3 && this.shown >= this.goals[this.lit]) {
      const i = this.lit++; this.litAt[i] = this.now; this.app.sound.play('star', i);
      this.fx.sparkle(this.mark(i), 31, 7 + i * 3, 60);
    }
  }
  pill(c) {
    hudCard(c, 206 - this.wideBar - 24, 9, this.wideBar + 34, this.goals ? 72 : 60, 18);
    write(c, this.str, 202, this.goals ? 60 : 39, 21, C.ink, 'right', this.wideBar - 16, 800);
  }
  draw(g) {
    const m = Math.round(this.shown), lang = this.app.save.lang, right = this.right;
    if (m !== this.of || lang !== this.lang) { this.of = m; this.lang = lang; this.str = money(m); this.wide = Math.max(96, textWidth(g, this.str, 21, 800) + 40); }
    this.kept.x = Math.floor(right - 206); this.kept.show(g, pixelScale(), m * 2 + (lang === 'vi' ? 1 : 0), this.paint);
    if (this.goals) bar(g, right - 13 - this.wideBar, 24, this.wideBar + 12, 15, share(this.shown, this.goals), this.lit >= 3 ? 'green' : 'orange', '#6b472e');
    const cs = Math.round(24 * (1 + 0.3 * (1 - clamp((this.now - this.coinAt) / 0.18))));
    g.drawImage(this.pics.coin, Math.round(this.coinX - cs / 2), this.coinY - (cs >> 1), cs, cs);
    if (this.goals) for (let i = 0; i < 3; i++) {
      const on = i < this.lit, q = clamp((this.now - this.litAt[i]) / 0.4), s = Math.round(27 * (on ? (q < 1 ? 1 + 0.9 * (1 - ease.out(q)) : 1) : 0.9));
      g.drawImage(on ? this.pics.star : this.pics.star_empty, Math.round(this.mark(i) - s / 2), 31 - (s >> 1), s, s);
    }
  }
}
