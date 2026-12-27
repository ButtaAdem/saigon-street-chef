// The card of a level: what's new, what is on the menu, who comes by, the three goals, and the cosy switch.
import { Panel, panel } from '../view/ui.js';
import { W } from '../view/stage.js';
import { sprite, spriteFit, has } from '../view/sprites.js';
import { C, write, writeLines, wrap, pop, box, ring, icon, clamp, ease } from '../view/draw.js';
import { rays, stars, chip } from '../view/show.js';
import { teacup } from '../view/hud.js';
import { short } from '../view/short.js';
import { opensOn, newDishOf } from '../levels/index.js';
import { cosyGoals } from '../logic/money.js';
import { t, getLang } from '../data/text.js';

const WATCH = ['ob_pothole', 'ob_cone', 'ob_dog_1', 'ob_scooter_red', 'sd_cat'];
const isReg = what => /^reg:/.test(what || '');

export class LevelCard extends Panel {
  constructor(app, level) {
    super(app);
    this.name = 'card'; this.level = level;
    this.cosy = false;
    const go = () => app.play(level.n, { daily: level.daily, cosy: this.cosy });
    this.add('start', 866, 592, 330, 84, 'green', t(level.ride ? 'intro.ride' : 'intro.cook'), go, { icon: 'play', size: 34, hit: [330, 92] });
    if (!level.ride) this.add('cosy', 449, 586, 364, 100, '', '', () => { this.cosy = !this.cosy; app.sound.play(this.cosy ? 'mmm' : 'click'); }, { draw: (g, b) => this.cosySwitch(g, b), hit: [364, 100] });
    this.add('back', 300, 150, 84, 74, 'orange', '', () => app.close(), { icon: 'left', hit: [90, 90] });
    // What this level is about
    const teach = level.teaches, dish = level.n ? newDishOf(level.n) : null;
    this.fresh = dish || (teach === 'rain' || teach === 'custom' || isReg(teach) ? teach : level.ride && opensOn('ride') === undefined && level.n === 4 ? 'ride' : null);
    const boss = level.boss;
    this.hero = dish ? 'hero_' + dish : isReg(teach) ? 'photo_' + teach.slice(4) : boss ? 'photo_' + boss : level.ride ? 'xeom_speed' : teach === 'custom' ? 'chili_bottle' : teach === 'rain' ? 'badge_15' : 'hero_' + mainDish(level);
    this.menu = level.ride ? [] : Object.keys(level.menu);
    this.friends = level.guestsNamed.map(r => r.id);
  }
  cosySwitch(g, b) {
    const on = this.cosy, x = -b.w / 2, y = -b.h / 2;
    box(g, x, y, b.w, b.h, 20, on ? '#dff0d8' : '#fff1cf', on ? '#5b9a5e' : '#d9b27a', 3);
    teacup(g, x + 34, 4, 1.15);
    const say = t('level.cosyText'), long = wrap(g, say, 18, b.w - 140, 700).length > 2;
    write(g, t('level.cosy'), x + 60, long ? -32 : -22, 23, C.ink, 'left', b.w - 146, 800);
    writeLines(g, say, x + 60, long ? -8 : 4, 18, C.inkSoft, 'left', b.w - 140, 1.06, 700);
    // The switch itself
    const q = on ? 1 : 0, sx = b.w / 2 - 74;
    box(g, sx, -17, 60, 34, 17, on ? '#6fb63c' : '#cdbb9c', C.line, 3); ring(g, sx + 17 + 26 * q, 0, 12, '#fff', C.line, 2.6);
  }
  draw(g) {
    this.shade(g);
    const { level, now } = this, lang = getLang(), save = this.app.save, x = 252, y = 128, w = 840, h = 520, calm = this.app.calm;
    panel(g, x, y, w, h, (level.n ? level.n + '. ' : '') + level.title[lang], 34);
    // Left: the star of this level
    const cx = 440, cy = 312, bob = calm ? 0 : Math.sin(now * 2.6) * 4, q = ease.back(clamp((now - 0.05) / 0.32));
    rays(g, cx, cy, 142, now, '#ffe9b0', 14);
    ring(g, cx, cy, 96, '#fff3cf', '#e9b872', 4);
    const photo = this.hero.startsWith('photo') || this.hero.startsWith('badge');
    spriteFit(g, this.hero, cx, cy + bob, (photo ? 170 : 190) * q, (photo ? 170 : 160) * q);
    if (this.fresh) { g.save(); g.translate(cx + 84, cy - 84); g.rotate(0.2); const b = 1 + (calm ? 0 : Math.sin(now * 5) * 0.04); g.scale(b, b); pop(g, t('intro.new'), 0, 0, 32, 'red'); g.restore(); }
    const what = this.freshName();
    if (what) write(g, what, cx, 436, 26, C.ink, 'center', 320, 800);
    writeLines(g, level.news ? level.news[lang] : '', cx, what ? 465 : 444, 19.5, C.inkSoft, 'center', 330, 1.18, 700);

    // Right: menu, friends, goals
    const rx = 650, rw = 412;
    if (level.ride) {
      chip(g, rx + 106, 206, 200, 'pin', t('intro.stops', { n: level.stops }));
      if (level.sky === 'night') this.moon(g, rx + 236, 206);
      write(g, t('level.watch'), rx, 262, 18, C.inkSoft, 'left', rw, 800);
      WATCH.forEach((d, i) => { box(g, rx + i * 82, 280, 74, 74, 14, '#fff1cf', '#e2c491', 1.8); spriteFit(g, d, rx + 37 + i * 82, 317, 60, 60); });
    } else {
      chip(g, rx + 90, 206, 176, null, t('intro.customers', { n: level.guests }));
      if (level.sky === 'night') this.moon(g, rx + 214, 206); else if (level.sky === 'rain') spriteFit(g, 'fx_drop', rx + 214, 206, 34, 40); else if (level.sky === 'sunset') this.sun(g, rx + 214, 206);
      if (level.custom) { sprite(g, 'chili_bottle', rx + 262, 228, 0.42); sprite(g, 'lime', rx + 290, 214, 0.8); }
      write(g, t('level.menu'), rx, 254, 18, C.inkSoft, 'left', rw, 800);
      const n = this.menu.length, cell = Math.min(76, rw / n);
      this.menu.forEach((d, i) => { const mx = rx + cell * (i + 0.5); box(g, mx - cell / 2 + 3, 268, cell - 6, 62, 12, d === this.fresh ? '#ffe39a' : '#fff1cf', '#e2c491', 1.8); spriteFit(g, 'dish_' + d, mx, 299, cell - 14, 50); });
      if (this.friends.length) {
        write(g, t('level.friends'), rx, 362, 18, C.inkSoft, 'left', 150, 800);
        this.friends.forEach((id, i) => { const fx = rx + 190 + i * 66, known = save.regulars[id]; spriteFit(g, 'photo_' + id, fx, 364, 58, 58); if (known && known.stars) { spriteFit(g, 'star', fx + 22, 384, 22, 22); write(g, String(known.stars), fx + 22, 385, 13, C.ink, 'center', 0, 800); } });
      }
    }
    // Goals
    const goals = this.cosy ? cosyGoals(level.goals) : level.goals, gy = level.ride ? 420 : 436, best = level.n ? save.stars[level.n - 1] : 0;
    box(g, rx - 8, gy - 34, rw + 16, 98, 16, '#ffeec2', '#e0b878', 2);
    for (let i = 0; i < 3; i++) {
      const gx = rx + rw * (i + 0.5) / 3, done = best > i;
      if (done) box(g, gx - 62, gy - 28, 124, 86, 12, '#ffe08a', null);
      stars(g, gx, gy, i + 1, 27, 24, i + 1);
      write(g, short(goals[i]), gx, gy + 36, 25, done ? C.orangeDark : C.ink, 'center', 118, 800);
    }
    this.drawButtons(g);
  }
  freshName() {
    const f = this.fresh, l = this.level;
    if (l.daily) return t('map.daily');
    if (!f) return l.boss ? t('reg.' + l.boss) : '';
    if (isReg(f)) return t('reg.' + f.slice(4));
    return f === 'custom' ? t('level.custom') : f === 'rain' ? t('level.rain') : f === 'ride' ? t('level.new.ride') : t('dish.' + f);
  }
  moon(g, x, y) { g.fillStyle = '#ffd95e'; g.strokeStyle = C.line; g.lineWidth = 2.6; g.beginPath(); g.arc(x, y, 16, 0.5, 4.7); g.quadraticCurveTo(x - 4, y - 2, x + 14, y + 8); g.closePath(); g.fill(); g.stroke(); }
  sun(g, x, y) { rays(g, x, y, 24, this.now, '#ff9a4a', 8); ring(g, x, y, 12, '#ffc53a', C.line, 2.6); }
}
const mainDish = l => { let best = null; for (const d in l.menu) if (d !== 'trada' && (!best || l.menu[d] > l.menu[best])) best = d; return best || 'banhmi'; };
