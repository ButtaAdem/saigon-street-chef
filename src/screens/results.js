// After a level. Won: ribbon, rays, one star, two stars... three, the money counts up, and a present pops open.
// Lost: quiet, friendly, and it says how close it was.
import { Panel, panel, sign } from '../view/ui.js';
import { W } from '../view/stage.js';
import { sprite, spriteFit, has } from '../view/sprites.js';
import { C, write, writeLines, pop, box, ring, icon, plate, ease, clamp } from '../view/draw.js';
import { teacup } from '../view/hud.js';
import { Fx, glow, small } from '../view/fx.js';
import { rays, ribbon, bigStar, present, goalBar, stars } from '../view/show.js';
import { short } from '../view/short.js';
import { levelAt, placeOf, PLACES, newDishOf } from '../levels/index.js';
import { SHOP, DECOR_FROM } from '../data/balance.js';
import { t, money, num, getLang } from '../data/text.js';

// Seconds after the card: when each star lands, when the money counts, when the present opens, when all is done
export const TIMES = { ribbon: 0.05, stars: [0.5, 0.95, 1.75], money: 2.05, gift: 2.75, all: 3.5 };

export class Results extends Panel {
  constructor(app, r, news) {
    super(app);
    this.name = 'results';
    this.r = r; this.news = news; this.fx = new Fx(app.calm);
    this.won = r.stars > 0; this.lost = !r.endless && !this.won;
    this.told = 0; this.counted = false; this.opened = false; this.coins = 0;
    this.gifts = this.won || r.endless || news.badges.length ? giftsOf(news, r) : [];
    this.friends = (r.regulars || []).slice(0, 3);
    const y = 660, best = this.won || r.endless;
    this.add('retry', W / 2 - 250, y, 220, 78, best ? 'orange' : 'green', t('retry'), () => app.restart(), { icon: 'again', size: 27, hit: [220, 90] });
    if (news.first) { this.buttons.length = 0; this.add('next', W / 2, y, 280, 80, 'green', t('next'), () => app.next(news, r), { icon: 'play', size: 30, hit: [280, 90] }); }
    else {
      // Lost twice in a row: the friendly way out, right next to Retry
      if (r.offerCosy) this.add('cosy', W / 2, y, 246, 78, 'cream', '', () => app.play(r.n, { cosy: true }), { hit: [246, 90], draw: (g, b) => { plate(g, -b.w / 2, -b.h / 2, b.w, b.h - 4, 'cream', 18); teacup(g, -b.w / 2 + 38, 1, 1.35); write(g, t('lost.cosy'), 22, -2, 26, C.ink, 'center', b.w - 90, 800); } });
      else this.add('shop', W / 2, y, 230, 78, 'orange', t('shop'), () => app.toShop(null, r.duo ? () => app.next(news, r) : () => app.toMap(news.opened)), { icon: 'shop', size: 27, hit: [230, 90] });
      this.add('next', W / 2 + 250, y, 220, 78, best && !r.endless ? 'green' : 'orange', t(this.won ? 'next' : 'map'), () => app.next(news, r), { icon: this.won ? 'play' : 'map', size: 27, hit: [220, 90] });
    }
    app.sound.quiet(); app.music.stop?.();
  }
  get done() { return this.now >= this.last(); }
  last() { return this.won ? TIMES.all : 1.4; }
  // A tap anywhere jumps to the end. The buttons work right away too.
  down(x, y, id) {
    if (this.now < this.last() && !this.at(x, y)) { this.skip(); return; }
    super.down(x, y, id);
  }
  skip() {
    const { r } = this;
    this.now = this.last(); this.told = Math.max(this.told, 1 + r.stars); this.counted = true;
    if (this.gifts.length && !this.opened) { this.opened = true; this.app.sound.play('gift'); }
    this.app.sound.play('click');
  }
  key(k, on) { if (on && k === 'Enter' && this.now < this.last()) return this.skip(); super.key(k, on); }

  update(dt) {
    super.update(dt);
    this.fx.update(dt);
    const { r, app, fx, now } = this, snd = app.sound;
    if (this.told === 0 && now > 0.1) { this.told = 1; snd.play(this.won || (r.endless && this.news.record) ? 'win' : r.endless ? 'bell' : 'lose'); if (this.won) fx.confetti(W / 2, 300, 34, 520, 520); }
    if (this.won) for (let i = 0; i < r.stars; i++) if (this.told === i + 1 && now >= TIMES.stars[i]) {
      this.told++;
      snd.play('star', i);
      const x = starX(i), y = starY(i);
      // One, two... three. The third is the big one.
      fx.sparkle(x, y, 8 + i * 5, 120); fx.puff(x, y, 8, '#ffe27a'); if (i === 2) { fx.shake(5, 0.24); fx.confetti(W / 2, 260, 46, 640, 560); }
    }
    const t0 = this.moneyAt();
    if (!this.counted && now > t0) { const k = Math.floor((now - t0) * 14); if (k > this.coins && k < 11) { this.coins = k; snd.play('coin', k % 6); } if (now > t0 + 0.8) this.counted = true; }
    if (this.gifts.length && !this.opened && now > this.giftAt() + 0.42) { this.opened = true; snd.play('gift'); fx.sparkle(GIFT.x, GIFT.y - 50, 12, 130); fx.confetti(GIFT.x, GIFT.y - 40, 14, 160, 360); }
  }
  moneyAt() { return this.won ? (this.r.stars === 3 ? TIMES.money : TIMES.stars[this.r.stars - 1] + 0.35) : 0.35; }
  giftAt() { return this.won ? TIMES.gift : 1; }

  draw(g) {
    this.shade(g, 0.62);
    const { r, news, fx, now, won, lost } = this, calm = this.app.calm;
    g.translate(fx.shakeX, fx.shakeY);
    if (won && !calm) rays(g, W / 2, 230, 1050, now, 'rgba(255,226,140,.34)', 16);
    const x = 272, y = 142, w = 800, h = 490;
    panel(g, x, y, w, h, null);
    if (won) ribbon(g, W / 2, 142, r.daily ? t('win.daily') : r.duo ? t('win.duo') : t('win.title', { n: r.n }), 36, now / 0.35, 1.7);
    else if (r.endless) ribbon(g, W / 2, 142, t('result.over'), 34, now / 0.35, 1.6);
    else sign(g, W / 2, 141, t(r.more ? 'lost.title' : 'lost.title2'), 35, 460);

    if (won) { for (let i = 0; i < 3; i++) bigStar(g, starX(i), starY(i), i === 1 ? 118 : 102, i < r.stars, (now - TIMES.stars[i] + 0.2) / 0.2); }
    else if (r.endless) { if (news.record) pop(g, t('pop.newBest'), W / 2, 226, 44 + (calm ? 0 : Math.sin(now * 6) * 1.5), 'green'); else write(g, t('map.best', { n: money(this.app.save.best[r.ride ? 'ride' : 'kitchen']) }), W / 2, 226, 27, C.inkSoft, 'center', 500, 700); }
    else this.lostTop(g);

    // Money counts up, the bar with it
    const q = ease.out(clamp((now - this.moneyAt()) / 0.75)), shown = r.money * q, my = won || r.endless ? 322 : 346;
    if (r.endless) pop(g, money(shown), W / 2, my, 58, 'gold', 'center', 600);
    else {
      goalBar(g, W / 2 - 192, my, 384, shown, r.goals, 24);
      const line = t('lost.of', { a: money(shown), b: money(r.goals[0]) });
      if (won) pop(g, '+' + money(shown), W / 2, my + 48, 40, 'gold', 'center', 420); else write(g, line, W / 2, my + 40, 27, C.ink, 'center', 520, 800);
    }
    this.lines(g, won ? 424 : r.endless ? 400 : 424);
    this.facts(g, 520);
    if (this.friends.length && !lost) this.people(g);
    if (this.gifts.length) this.present(g);
    this.drawButtons(g);
    fx.drawParts(g, false);
  }
  lostTop(g) {
    const bob = this.app.calm ? 0 : Math.sin(this.now * 2.2) * 3;
    spriteFit(g, 'auntie', W / 2, 254 + bob, 150, 132);
  }
  // The one line that helps
  lines(g, y) {
    const { r, lost } = this;
    // Not a word before the last star has landed, or the wait for the third one has no secret
    if (r.endless || this.won && this.now < TIMES.stars[r.stars - 1] + 0.2) return;
    const next = r.stars < 3 ? r.goals[r.stars] - r.money : 0;
    const line = lost ? (r.ride && !r.won && r.heat <= 0 ? t('result.cold') : r.more ? t(r.more === 1 ? 'lost.more1' : 'lost.more', { n: r.more }) : r.money > 0 ? t('lost.keep') : '') : next > 0 ? t('result.next', { n: short(next) }) : t('result.all');
    if (line) write(g, line, W / 2, y, 23, lost && r.more ? C.orangeDark : C.ink, 'center', 700, 800);
    // Not one box went out: that helps more than any word about bumps
    if (r.duo && !r.boxes) return void write(g, t('duo.noBox'), W / 2, y + 28, 19, C.inkSoft, 'center', 700, 700);
    if (r.duo && r.wallet > 0) { write(g, t('duo.wallet', { n: money(r.wallet) }), W / 2, y + 28, 19, C.inkSoft, 'center', 700, 700); return; }
    if (r.tip && (!r.more || !lost)) write(g, t(r.tip), W / 2, y + 28, 18.5, C.inkSoft, 'center', 700, 700);
    else if (lost && r.more && r.money > 0) write(g, t('lost.keep'), W / 2, y + 28, 18.5, C.inkSoft, 'center', 700, 700);
  }
  facts(g, y) {
    const { r } = this;
    const list = r.ride
      ? [[t('result.stops'), String(r.stops)], [t('result.heat'), Math.round(r.score) + '%'], [t('result.crashes'), String(r.crashes + r.potholes)], [t('result.time'), clock(r.seconds)]]
      : r.duo ? [[t('duo.boxes'), `${r.boxes}/${r.guests}`], [t('result.score'), String(r.score)], [t('result.heat'), Math.round(r.heat) + '%'], [t('result.time'), clock(r.seconds)]]
      : [[t('result.served'), r.endless ? String(r.dishes) : `${r.dishes}/${r.ordered}`], [t('result.score'), String(r.score)], [t('result.combo'), 'x' + Math.max(1, r.bestCombo)], [t('result.walkouts'), String(r.walkouts)]];
    list.forEach(([a, b], i) => { const x = 306 + i * 186, on = clamp((this.now - 0.25 - i * 0.08) / 0.2); g.globalAlpha = on; box(g, x, y - 34, 174, 68, 14, '#ffeec2', '#e6c48a', 2); write(g, b, x + 87, y - 10, 27, C.ink, 'center', 160, 800); write(g, a, x + 87, y + 18, 18, C.inkSoft, 'center', 162, 700); g.globalAlpha = 1; });
  }
  // Friends who came by, and what the visit did
  people(g) {
    const n = this.friends.length;
    this.friends.forEach((f, i) => {
      const x = 322, y = 244 + i * 72 - (n - 1) * 24, q = clamp((this.now - 1.1 - i * 0.12) / 0.25), s = ease.back(q); if (q <= 0) return;
      g.save(); g.translate(x, y); g.scale(s, s); spriteFit(g, 'photo_' + f.id, 0, 0, 58, 58);
      if (f.change) { ring(g, 25, 16, 13, f.change > 0 ? '#6fc03a' : '#e2512f', C.line, 2.4); write(g, f.change > 0 ? '+1' : '-1', 25, 16.5, 14, '#fff', 'center', 0, 800); }
      if (f.story) small(g, 'fx_note', -24, -20, 0.8);
      g.restore();
    });
  }
  present(g) {
    const t1 = this.now - this.giftAt(), { x, y } = GIFT; if (t1 < -0.2) return;
    const pop_ = ease.back(clamp((t1 + 0.2) / 0.2));
    const open = t1 > 0.42, q = clamp((t1 - 0.42) / 0.3), list = this.gifts, i = Math.min(list.length - 1, Math.floor(Math.max(0, t1 - 0.42) / 1.7) % list.length), it = list[i], since = t1 - 0.42 - (Math.floor(Math.max(0, t1 - 0.42) / 1.7)) * 1.7;
    if (open) { const a = clamp(q); rays(g, x, y - 60, 90 * a, this.now, '#ffdf7a', 12, 0.9); }
    present(g, x, y, 0.86 * pop_, t1);
    if (!open) return;
    const k = ease.back(clamp(since / 0.28));
    spriteFit(g, it.art, x, y - 78 - 12 * k, (it.wide || 104) * k, 92 * k);
    box(g, x - 94, y + 12, 188, 34, 17, '#fff6df', C.line, 2.6); write(g, it.text, x, y + 29, 17, C.ink, 'center', 172, 800);
  }
}
const GIFT = { x: 970, y: 328 };
const starX = i => W / 2 + (i - 1) * 124, starY = i => 226 + (i === 1 ? -8 : 6);
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

// Everything that is new now, the best first
function giftsOf(news, r) {
  const out = [], lang = getLang(), l = news.opened ? levelAt(news.opened) : null;
  if (news.gift) out.push({ art: 'coin', text: '+' + money(news.gift) });
  if (news.place) { const p = PLACES.find(q => q.id === news.place); out.push({ art: 'place_' + news.place, text: t('win.place', { name: p.name[lang] }), wide: 130 }); }
  if (news.dish) out.push({ art: 'hero_' + news.dish, text: t('dish.' + news.dish), wide: 120 });
  else if (l && /^reg:/.test(l.teaches || '')) out.push({ art: 'photo_' + l.teaches.slice(4), text: t('win.new', { name: t('reg.' + l.teaches.slice(4)) }) });
  for (const id of news.photos) out.push({ art: 'photo_' + id, text: t('win.photo', { name: t('reg.' + id) }) });
  for (const id of news.badges) out.push({ art: 'badge_' + badgePic(id), text: t('badge.' + id) });
  if (news.endless) out.push({ art: 'trophy', text: t('win.endless') });
  if (news.opened && (news.opened === DECOR_FROM || Object.values(SHOP).some(s => s.opensOn === news.opened && news.opened > 2))) out.push({ art: news.opened === DECOR_FROM ? 'deco_lanterns' : 'up_' + shopArt(news.opened), text: t('win.shop') });
  return out;
}
import { BADGES } from '../logic/badges.js';
const badgePic = id => (BADGES.find(b => b.id === id) || { pic: 12 }).pic;
const shopArt = n => { const id = Object.keys(SHOP).find(k => SHOP[k].opensOn === n); return { pot: 'pot_1', grill: 'grill_1', coffee: 'coffee_1', fire: 'grill_2', rice: 'pot_2', cane: 'pot_2' }[id] || 'fan'; };
