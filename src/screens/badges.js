// Twenty badges, four of them silly. The ones you don't have yet are gray and say what to do.
import { Panel, panel } from '../view/ui.js';
import { W } from '../view/stage.js';
import { spriteFit } from '../view/sprites.js';
import { C, write, box, bar, clamp, ease } from '../view/draw.js';
import { rays } from '../view/show.js';
import { ghostPic } from '../view/gear.js';
import { BADGES, badgeNow } from '../logic/badges.js';
import { LAST } from '../levels/index.js';
import { t, num } from '../data/text.js';

export class Badges extends Panel {
  constructor(app) {
    super(app);
    this.name = 'badges'; this.since = 0;
    this.at_ = Math.max(0, BADGES.findIndex(b => app.save.badges[b.id]));
    BADGES.forEach((b, i) => this.add('b' + b.id, 224 + (i % 7) * 134, 222 + Math.floor(i / 7) * 118, 118, 108, '', '', () => { this.at_ = i; this.since = this.now; }, { hit: [132, 114], draw: g => this.one(g, i, b) }));
    this.add('close', 1166, 156, 84, 76, 'red', '', () => app.close(), { icon: 'x', hit: [90, 90] });
  }
  one(g, i, b) {
    const got = this.app.save.badges[b.id], on = i === this.at_;
    if (on) box(g, -58, -54, 116, 108, 18, '#ffe39a', C.orangeDark, 3);
    if (got) spriteFit(g, 'badge_' + b.pic, 0, 0, 92, 94); else ghostPic(g, 'badge_' + b.pic, 0, 0, 92);
  }
  draw(g) {
    this.shade(g);
    const { save } = this.app, got = BADGES.filter(b => save.badges[b.id]).length;
    panel(g, 140, 118, 1064, 580, t('badges.title') + '  ' + t('badges.count', { a: got, b: BADGES.length }), 36);
    this.drawButtons(g);
    const b = BADGES[this.at_], mine = !!save.badges[b.id], now = Math.min(b.need, badgeNow(save, b.id)), q = ease.back(clamp((this.now - this.since) / 0.28));
    box(g, 172, 540, 1000, 128, 20, '#ffeec2', '#e0b878', 2);
    if (mine) rays(g, 246, 604, 60, this.now, '#ffdf7a', 12);
    if (mine) spriteFit(g, 'badge_' + b.pic, 246, 604, 104 * q, 106 * q); else ghostPic(g, 'badge_' + b.pic, 246, 604, 104);
    write(g, t('badge.' + b.id), 324, 572, 31, C.ink, 'left', 480, 800);
    write(g, t('badge.' + b.id + '.how', { n: LAST }), 324, 610, 23, C.inkSoft, 'left', 820, 700);
    if (mine) write(g, t('badges.got'), 324, 644, 22, '#3f7d22', 'left', 300, 800);
    else { bar(g, 324, 632, 420, 26, now / b.need, 'orange'); write(g, num(now) + ' / ' + num(b.need), 534, 645.5, 19, '#fff', 'center', 360, 800, '#3a2215', 3); }
  }
}
