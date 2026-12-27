// The six regulars: who they are, what they love, how much they like you, and what they told you.
import { Panel, panel, many } from '../view/ui.js';
import { spriteFit } from '../view/sprites.js';
import { C, write, writeLines, wrap, box, ring, clamp, ease } from '../view/draw.js';
import { rays, stars } from '../view/show.js';
import { REGULARS, GAUGE } from '../data/balance.js';
import { REGULAR_IDS, storiesOf } from '../logic/regulars.js';
import { opensOn } from '../levels/index.js';
import { t } from '../data/text.js';

export class Friends extends Panel {
  constructor(app) {
    super(app);
    this.name = 'friends'; this.since = 0;
    const met = REGULAR_IDS.findIndex(id => app.save.regulars[id]);
    this.page = Math.max(0, met);
    REGULAR_IDS.forEach((id, i) => this.add('tab' + i, 238 + (i % 2) * 130, 224 + Math.floor(i / 2) * 146, 120, 134, '', '', () => { this.page = i; this.since = this.now; }, { draw: g => this.tab(g, i, id) }));
    this.add('close', 1152, 158, 84, 76, 'red', '', () => app.close(), { icon: 'x', hit: [90, 90] });
  }
  met(id) { return !!this.app.save.regulars[id]; }
  tab(g, i, id) {
    const on = i === this.page, r = this.app.save.regulars[id];
    box(g, -58, -65, 116, 130, 18, on ? '#ffd98a' : r ? '#fff1cf' : '#ddd2bc', on ? C.orangeDark : '#d9b27a', on ? 4 : 2.4);
    spriteFit(g, 'photo_' + id, 0, -14, 84, 84, r ? 1 : 0.35);
    if (r) stars(g, 0, 48, r.stars, 19, 18, 5); else write(g, t('level.n', { n: opensOn('reg:' + id) }), 0, 46, 18, '#8d8069', 'center', 100, 800);
  }
  draw(g) {
    this.shade(g);
    panel(g, 150, 122, 1044, 562, t('friends.title'), 38);
    this.drawButtons(g);
    const id = REGULAR_IDS[this.page], r = this.app.save.regulars[id], x = 460, q = ease.back(clamp((this.now - this.since) / 0.28));
    if (r && r.stars >= 5) rays(g, x + 92, 250, 128, this.now, '#ffeec2', 14);
    spriteFit(g, 'photo_' + id, x + 92, 250, 168 * (0.86 + 0.14 * q), 168 * (0.86 + 0.14 * q), r ? 1 : 0.35);
    write(g, t('reg.' + id), x + 204, 196, 38, C.ink, 'left', 380, 800);
    write(g, r ? t('reg.' + id + '.who') : t('friends.unknown'), x + 204, 232, 21, C.inkSoft, 'left', 460, 700);
    stars(g, x + 278, 276, r ? r.stars : 0, 34, 33, 5);
    // Favourite dish
    const fav = REGULARS[id].fav[0];
    box(g, x + 440, 252, 240, 58, 14, '#ffeec2', '#e6c48a', 2); write(g, t('friends.fav'), x + 456, 281, 19, C.inkSoft, 'left', 70, 700);
    REGULARS[id].fav.forEach((d, i) => spriteFit(g, 'dish_' + d, x + 560 + i * 72, 281, 64, 46, r ? 1 : 0.4));
    if (r) write(g, many('friends.visits', r.visits), x + 204, 318, 19, C.inkSoft, 'left', 200, 700);
    // Three things they tell you, one after the other
    const open = storiesOf(this.app.save, id);
    GAUGE.stories.forEach((n, i) => {
      const y = 388 + i * 98, has = open.includes(n);
      box(g, x, y - 42, 708, 88, 18, has ? '#fffdf6' : '#e9e0cd', has ? C.line : '#c9b99a', has ? 3 : 2);
      ring(g, x + 40, y + 2, 25, has ? '#ffe39a' : '#d6ccba', has ? C.orangeDark : '#b3a68e', 2.6); spriteFit(g, has ? 'star' : 'star_empty', x + 40, y - 2, 34, 34); write(g, String(n), x + 40, y, 16, has ? C.ink : '#8d8069', 'center', 0, 800);
      if (has) { const s = t(`story.${id}.${n}`), size = 20, lines = wrap(g, s, size, 610, 700); writeLines(g, s, x + 82, y + 2 - (lines.length - 1) * size * 0.6, size, C.ink, 'left', 610, 1.2, 700); }
      else write(g, many('friends.locked', n), x + 82, y + 2, 20, '#9a8c74', 'left', 600, 700);
    });
  }
}
