// The recipe book: eight dishes, big and tasty, and four steps each.
import { Panel, panel } from '../view/ui.js';
import { spriteFit } from '../view/sprites.js';
import { C, write, writeLines, wrap, box, ring, clamp, ease } from '../view/draw.js';
import { rays } from '../view/show.js';
import { PRICE } from '../data/balance.js';
import { opensOn } from '../levels/index.js';
import { t, money } from '../data/text.js';

const DISHES = ['banhmi', 'trada', 'pho', 'caphe', 'buncha', 'goicuon', 'comtam', 'nuocmia'];
export class Book extends Panel {
  constructor(app) {
    super(app);
    this.name = 'book'; this.page = 0; this.since = 0;
    DISHES.forEach((d, i) => this.add('tab' + i, 226 + (i % 2) * 108, 214 + Math.floor(i / 2) * 116, 100, 104, '', '', () => { this.page = i; this.since = this.now; }, { draw: g => this.tab(g, i, d) }));
    this.add('close', 1152, 158, 84, 76, 'red', '', () => app.close(), { icon: 'x', hit: [90, 90] });
  }
  open(d) { return this.app.save.day >= opensOn(d); }
  tab(g, i, d) {
    const on = i === this.page, open = this.open(d);
    box(g, -48, -50, 96, 100, 16, on ? '#ffd98a' : open ? '#fff1cf' : '#ddd2bc', on ? C.orangeDark : '#d9b27a', on ? 4 : 2.4);
    spriteFit(g, 'dish_' + d, 0, open ? 0 : -8, 80, 74, open ? 1 : 0.32);
    if (!open) write(g, t('level.n', { n: opensOn(d) }), 0, 36, 18, '#8d8069', 'center', 88, 800);
  }
  draw(g) {
    this.shade(g);
    panel(g, 150, 122, 1044, 562, t('book.title'), 38);
    this.drawButtons(g);
    const d = DISHES[this.page], open = this.open(d), x = 412, q = ease.back(clamp((this.now - this.since) / 0.28));
    if (open) rays(g, x + 128, 290, 128, this.now, '#ffeec2', 14);
    spriteFit(g, 'hero_' + d, x + 128, 286, 236 * (0.86 + 0.14 * q), 196 * (0.86 + 0.14 * q), open ? 1 : 0.35);
    write(g, t('dish.' + d), x + 282, 214, 36, C.ink, 'left', 400, 800);
    write(g, open ? money(PRICE[d]) : t('level.n', { n: opensOn(d) }), x + 282, 254, 25, C.orangeDark, 'left', 400, 800);
    t('book.' + d).split('|').forEach((line, i) => {
      const y = 312 + i * 58, lx = x + 296;
      ring(g, lx, y, 20, '#f39c3a', C.line, 3); write(g, String(i + 1), lx, y, 25, '#fff', 'center', 0, 800, C.line, 5);
      write(g, line, lx + 36, y, 23, C.ink, 'left', 440, 700);
    });
    const n = (this.app.save.counts || {})[d] || 0;
    if (n) { spriteFit(g, 'dish_' + d, x + 88, 444, 44, 40); write(g, 'x ' + n, x + 122, 446, 23, C.inkSoft, 'left', 120, 800); }
    box(g, x, 586, 752, 66, 14, '#ffeec2', '#e0b878', 2);
    write(g, t('book.tip'), x + 18, 619, 24, C.orangeDark, 'left', 70, 800);
    const tip = t('book.tipText'), rows = wrap(g, tip, 19, 640, 700).length;
    writeLines(g, tip, x + 90, 620 - (rows - 1) * 10.6, 18.5, C.inkSoft, 'left', 640, 1.15, 700);
  }
}
