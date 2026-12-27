// Cô Ba's shop: three shelves. The whole card is the button.
import { Screen, sign } from '../view/ui.js';
import { W, H, worldTransform } from '../view/stage.js';
import { sprite, spriteFit, images, has, piece } from '../view/sprites.js';
import { C, write, writeLines, wrap, box, icon, plate, ring, ease, clamp } from '../view/draw.js';
import { Fx } from '../view/fx.js';
import { drawHand } from '../view/hand.js';
import { flame } from '../view/show.js';
import { walletCard } from './map.js';
import { TIERED, BOOSTERS, levelOf, maxLevel, priceOf, shopOpensOn, canBuy, buy, isDecor, nextWish } from '../logic/shop.js';
import { BOOST, DECOR } from '../data/balance.js';
import { t, money } from '../data/text.js';
import { shopArt } from '../view/art.js';

const SINGLE = ['dochua', 'fan', 'trada', 'fire', 'rice', 'cane'];
const ART = { rice: 'gear_rice', cane: 'gear_cane' };
const TABS = ['kitchen', 'decor', 'boost'];

export class Shop extends Screen {
  // lit = the thing Cô Ba points at. then = where the green button goes
  constructor(app, lit = null, then = null) {
    super(app);
    this.name = 'shop';
    this.fx = new Fx(app.calm);
    this.lit = lit && canBuy(app.save, lit) === 'ok' ? lit : null;
    this.then = then;
    this.words = this.lit ? 'shop.look' : 'shop.hello';
    this.said = 0; this.bought = {}; this.tabAt = -1;
    this.tab = lit && isDecor(lit) ? 'decor' : 'kitchen';
    shopArt();
    this.make();
  }
  make() {
    const { app } = this;
    this.buttons = [];
    TABS.forEach((id, i) => this.add('tab-' + id, 458 + i * 236, 126, 224, 58, '', '', () => { if (this.tab === id) return; this.tab = id; this.tabAt = this.now; this.make(); }, { hit: [232, 88], draw: (g, b) => this.tabTop(g, b, id) }));
    if (this.tab === 'kitchen') {
      TIERED.forEach((id, i) => this.add(id, 435 + i * 257, 312, 246, 280, '', '', () => this.tryBuy(id), { draw: g => this.tier(g, id) }));
      SINGLE.forEach((id, i) => this.add(id, 393 + i * 171, 604, 162, 278, '', '', () => this.tryBuy(id), { draw: g => this.single(g, id) }));
    } else if (this.tab === 'decor') DECOR.forEach((d, i) => this.add(d.id, 435 + (i % 4) * 257, i < 4 ? 312 : 604, 246, 280, '', '', () => this.tryBuy(d.id), { draw: g => this.pretty(g, d.id) }));
    else BOOSTERS.forEach((id, i) => this.add('boost' + id, 484 + i * 336, 420, 316, 440, '', '', () => this.tryBuy(id), { draw: g => this.helper(g, id) }));
    this.add('back', 62, 58, 88, 76, 'orange', '', () => this.leave(), { icon: 'left', hit: [92, 90] });
    if (this.then) this.add('go', 150, 704, 244, 80, 'green', t('shop.go'), () => this.leave(), { size: 30, hit: [250, 92] });
  }
  leave() { const go = this.then; if (go) go(); else this.app.toMap(); }
  key(k, on) { if (on && k === 'Enter' && this.then) this.leave(); }

  tryBuy(id) {
    const { app } = this, state = canBuy(app.save, id);
    this.said = this.now;
    if (state === 'ok') {
      buy(app.save, id);
      app.store();
      this.bought[id] = this.now;
      this.words = 'shop.thanks';
      if (id === this.lit) this.lit = null;
      app.sound.play('buy');
      const b = this.buttons.find(x => x.id === id || x.id === 'boost' + id);
      this.fx.sparkle(b.x, b.y - 40, 16, 160); this.fx.puff(b.x, b.y - 30, 10, '#ffe27a');
      this.fx.fly('coin', 160, 640, b.x, b.y, 0.25, 90, 1, 0.6);
    } else {
      if (state === 'poor') this.words = 'shop.poor';
      app.sound.play('no');
    }
  }
  update(dt) { super.update(dt); this.fx.update(dt); }

  tabTop(g, b, id) {
    const on = this.tab === id;
    plate(g, -b.w / 2, -b.h / 2, b.w, b.h - 5, on ? 'orange' : 'cream', 16);
    write(g, t('shop.' + id), 0, -2, 23, on ? '#fff' : C.ink, 'center', b.w - 24, 800, on ? '#8f4213' : null, 4);
  }
  back(g, w, h, state, lit) {
    box(g, -w / 2 + 2, -h / 2 + 6, w, h, 18, 'rgba(48,22,8,.35)', null);
    if (lit) { const p = this.app.calm ? 0.8 : 0.6 + 0.4 * Math.sin(this.now * 5); g.globalAlpha = p; box(g, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, 24, '#ffe27a', '#fff6c8', 3); g.globalAlpha = 1; }
    box(g, -w / 2, -h / 2, w, h, 18, state === 'locked' ? '#e6d8bb' : C.cream, C.line, 3);
  }
  title(g, w, y, str, size = 21) {
    box(g, -w / 2 + 8, y - 17, w - 16, 34, 9, '#f6d7a1', '#c98d48', 2);
    write(g, str, 0, y, size, C.ink, 'center', w - 30, 800);
  }
  button(g, y, w, state, price, label) {
    const h = 58;
    if (state === 'full') { box(g, -w / 2, y - 21, w, 42, 13, '#d9ecb9', '#8fb560', 2); write(g, label, 0, y, 20, '#3f6b1f', 'center', w - 12, 800); return; }
    if (state === 'locked') { box(g, -w / 2, y - 21, w, 42, 13, '#cdbb9c', '#a08a66', 2); write(g, label, 0, y, 19, '#6f5c42', 'center', w - 12, 800); return; }
    const edge = state === 'ok' ? '#2f5d18' : '#6f5c42';
    plate(g, -w / 2, y - h / 2, w, h - 4, state === 'ok' ? 'green' : 'gray', 14);
    write(g, label, -8, y - 14, 17, '#fff', 'center', w - 44, 800, edge, 4);
    icon(g, 'up', w / 2 - 20, y - 13, 20, '#fff');
    write(g, money(price), 0, y + 9, 19, '#fff', 'center', w - 16, 800, edge, 4);
  }
  // What the button says
  label(id, state, buyWord = 'shop.upgrade') { return state === 'locked' ? t('shop.level.need', { n: shopOpensOn(id) }) : t(state === 'full' ? (maxLevel(id) > 1 ? 'shop.max' : 'shop.have') : buyWord); }
  jump(id) { return this.app.calm ? 0 : 1 - ease.out(clamp((this.now - (this.bought[id] ?? -9)) / 0.35)); }

  // Pot, grill, oven, coffee: the three levels side by side
  tier(g, id) {
    const { save } = this.app, lv = levelOf(save, id), state = canBuy(save, id), w = 246, q = this.jump(id);
    this.back(g, w, 280, state, this.lit === id);
    this.title(g, w, -117, t('up.' + id));
    for (let i = 0; i < 3; i++) {
      const x = -79 + i * 79, on = i === lv, y = -52;
      box(g, x - 37, y - 40, 74, 90, 12, on ? '#ffe39a' : '#fff1cf', on ? C.orangeDark : '#e2c491', on ? 3 : 1.6);
      const s = on ? 1 + q * 0.5 : 0.92;
      spriteFit(g, `up_${id}_${i + 1}`, x, y - 7, 64 * s, 62 * s, i <= lv ? 1 : state === 'locked' ? 0.3 : 0.55);
      write(g, t('shop.level', { n: i + 1 }), x, y + 38, 17, on ? C.orangeDark : C.inkSoft, 'center', 68, 800);
    }
    writeLines(g, lv >= 2 ? t('up.done') : t(`up.${id}.${lv + 1}`), 0, 31, 19, C.ink, 'center', 220, 1.1, 700);
    this.button(g, 100, 216, state, priceOf(save, id), this.label(id, state));
  }
  // One of a kind, and the fire with its five steps
  single(g, id) {
    const { save } = this.app, state = canBuy(save, id), have = levelOf(save, id), most = maxLevel(id), w = 162, q = this.jump(id);
    this.back(g, w, 278, state, this.lit === id);
    this.title(g, w, -116, t('up.' + id), 18);
    ring(g, 0, -48, 43, '#fff1cf', '#e2c491', 2);
    const s = 1 + q * 0.4;
    if (id === 'fire') flame(g, 0, -16, (0.62 + have * 0.06) * s, this.app.calm ? 0 : this.now, state === 'locked' ? 0.4 : 1);
    else spriteFit(g, ART[id] || 'up_' + id, 0, -48, 78 * s, 74 * s, state === 'locked' ? 0.4 : 1);
    let y = 28;
    if (most > 1) { for (let i = 0; i < most; i++) box(g, -62 + i * 25.5, 5, 22, 11, 5, i < have ? '#f08a24' : '#e9dcc0', i < have ? C.line : '#c9ad7c', 1.8); y = 38; }
    const say = t(`up.${id}.${Math.min(have + 1, most)}`), lines = wrap(g, say, 18, 148, 700);
    writeLines(g, say, 0, y - (lines.length > 1 ? (most > 1 ? 8 : 4) : 0), 18, C.ink, 'center', 146, 1.1, 700);
    this.button(g, 99, 144, state, priceOf(save, id), this.label(id, state, most > 1 || !have ? 'shop.buy' : 'shop.upgrade'));
  }
  pretty(g, id) {
    const { save } = this.app, state = canBuy(save, id), w = 246, q = this.jump(id), mine = state === 'full', art = 'deco_' + id;
    this.back(g, w, 280, state, this.lit === id);
    this.title(g, w, -117, t('deco.' + id));
    box(g, -106, -94, 212, 122, 14, id === 'neon' || id === 'bulbs' || id === 'lanterns' ? '#5a4668' : '#d8ecd2', '#c9a56c', 2);
    const s = 1 + q * 0.35, a = state === 'locked' ? 0.5 : 1;
    if (id === 'bamboo') { spriteFit(g, 'deco_bamboo_stool', -58, -10, 56 * s, 62 * s, a); spriteFit(g, 'deco_bamboo_table', 24, -24, 128 * s, 98 * s, a); }
    else { spriteFit(g, art, 0, -29, 194 * s, 108 * s, a); if (has(art + '_on') && state !== 'locked') { g.globalAlpha = this.app.calm ? 0.9 : 0.75 + 0.25 * Math.sin(this.now * 3 + w); spriteFit(g, art + '_on', 0, -29, 194 * s, 108 * s, g.globalAlpha); g.globalAlpha = 1; } }
    if (mine) { ring(g, 100, -86, 15, '#6fb63c', C.line, 3); icon(g, 'check', 100, -86, 24, '#fff'); }
    const say = t('deco.all'), two = wrap(g, say, 18, 226, 700).length > 1; writeLines(g, say, 0, two ? 41 : 50, 18, C.inkSoft, 'center', 226, 1, 700);
    this.button(g, 102, 216, state, priceOf(save, id), this.label(id, state, 'shop.buy'));
  }
  helper(g, id) {
    const { save } = this.app, state = canBuy(save, id), have = save.boost[id] || 0, w = 316, q = this.jump(id);
    this.back(g, w, 440, state, this.lit === id);
    this.title(g, w, -192, t('boost.' + id), 25);
    ring(g, 0, -70, 86, '#ffe39a', '#e2c491', 3);
    const s = 1 + q * 0.3;
    spriteFit(g, 'boost_' + id, 0, -70, 150 * s, 150 * s);
    for (let i = 0; i < BOOST.max; i++) ring(g, -34 + i * 34, 38, 12, i < have ? '#f08a24' : '#efe3c8', i < have ? C.line : '#c9ad7c', 2.4);
    writeLines(g, t('boost.' + id + '.1'), 0, 82, 22, C.ink, 'center', 280, 1.12, 700);
    this.button(g, 176, 260, state, BOOST.price, t(state === 'full' ? 'shop.max' : 'shop.buy'));
  }

  draw(g) {
    const { app } = this, { save } = app;
    app.margins(g);
    worldTransform(g);
    // Her room. Until it is there: just the wall and the cabinet
    const art = images['shop-room'];
    if (art) g.drawImage(art, 0, 0, W, H); else { g.fillStyle = '#4b8c84'; g.fillRect(0, 0, W, H); g.fillStyle = '#6a3b1a'; g.fillRect(330, 92, W - 330, H); }
    sign(g, 822, 50, t('shop.title'), 36);
    // Cô Ba and what she says
    const calm = app.calm, bob = calm ? 0 : Math.sin(this.now * 2.4) * 3, talk = this.now - this.said < 0.4 && !calm ? Math.abs(Math.sin(this.now * 24)) * 5 : 0;
    spriteFit(g, 'auntie', 152, 470 + bob - talk, 260, 300);
    // Her counter. On a wide phone it ends where the room ends
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    box(g, -20, 586, 306, 200, 14, '#c98d48', C.line, 4); box(g, -20, 578, 312, 26, 10, '#e9b872', C.line, 4);
    g.strokeStyle = 'rgba(120,72,30,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 628); g.lineTo(280, 624); g.moveTo(0, 730); g.lineTo(280, 733); g.stroke();
    if (has('lucky_cat')) { sprite(g, 'lucky_cat', 40, 586, 0.62); g.save(); const p = piece('lucky_cat'), v = p.pivot || [0.72, 0.6], px = 40 + (v[0] - p.ax) * p.lw * 0.62, py = 586 + (v[1] - p.ay) * p.lh * 0.62; g.translate(px, py); g.rotate(calm ? 0 : Math.sin(this.now * 5) * 0.3); g.translate(-px, -py); sprite(g, 'lucky_cat_arm', 40, 586, 0.62); g.restore(); }
    g.restore();
    walletCard(g, save.money, 150, this.then ? 630 : 640);
    // What you are saving for
    const wish = nextWish(save);
    if (wish && !this.then) {
      const q = clamp(save.money / wish.price), key = (isDecor(wish.id) ? 'deco.' : 'up.') + wish.id;
      box(g, 24, 676, 252, 60, 14, '#fff1cf', '#c98d48', 2.4);
      write(g, t(key), 150, 692, 19, C.ink, 'center', 230, 800);
      box(g, 40, 706, 220, 20, 10, '#8d7050', C.line, 2.4); if (q > 0.05) box(g, 42.5, 708.5, 215 * q, 15, 7.5, q >= 1 ? '#7cc441' : '#f2a13a', null);
      if (q >= 1) icon(g, 'check', 150, 716, 24, '#fff'); else write(g, money(wish.price - save.money), 150, 716.5, 17, '#fff', 'center', 200, 800, '#3a2215', 3);
    }
    const lines = wrap(g, t(this.words), 24, 200, 800), h = lines.length * 27 + 34;
    box(g, 32, 286 - h, 242, h, 20, C.cream, C.line, 3);
    g.fillStyle = C.cream; g.strokeStyle = C.line; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(120, 284); g.lineTo(140, 312); g.lineTo(162, 284); g.stroke(); g.fill();
    g.fillRect(120, 278, 42, 7);
    writeLines(g, t(this.words), 153, 286 - h + 31, 24, C.ink, 'center', 200, 1.12, 800);
    this.drawButtons(g);
    if (this.lit) { const b = this.buttons.find(x => x.id === this.lit); if (b) drawHand(g, b.x + 40, b.y + 106, this.now, calm); }
    this.fx.drawFlies(g); this.fx.drawParts(g, false);
  }
}
