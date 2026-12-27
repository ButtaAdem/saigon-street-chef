// Clock, tickets, money with its three stars, combo, boosters and buttons. Cards are drawn once and kept until something on them changes.
import { stage, W, finger, pixelScale } from './stage.js';
import { sprite, spriteFit, images } from './sprites.js';
import { small } from './fx.js';
import { C, write, pop, box, card, ring, bar, plate, icon, ease, clamp, textWidth, Kept, hudCard, readable } from './draw.js';
import { SPOT } from '../data/layout.js';
import { CARD, cardX, barColor } from '../logic/tickets.js';
import { SERVICE, BOOST, sec } from '../data/balance.js';
import { BOOSTERS } from '../logic/shop.js';
import { t, num, money } from '../data/text.js';
import { short } from './short.js';
import { MARKS, share } from './show.js';

const PART_ICON = { rice: 'tam_rice', egg: 'tam_egg', herbs: 'herb_pinch', bun: 'buncha_bun', broth: 'bowl_broth', beef: 'beef_slices', shrimp: 'roll_shrimp', ice: 'glass_coffee' };
const PAD = 10;
// A filling on the ticket looks exactly like its tub: it is cut from the same picture.
const TUBS = { pate: [723, 494, 44, 34], mayo: [787, 492, 44, 34], chalua: [852, 492, 48, 36], dochua: [917, 492, 48, 36], cucumber: [936, 544, 58, 44], cilantro: [958, 607, 62, 46] };

export class Hud {
  constructor(app, view) {
    this.app = app; this.view = view; this.k = view.k;
    this.cards = this.k.seats.map(() => ({ canvas: document.createElement('canvas'), key: '', at: -9, left: 0, x: 0, person: null }));
    this.now = 0;
    this.shown = 0;               // money on screen, counts up as coins land
    this.owed = [];
    this.coinAt = -9;
    this.comboAt = -9; this.comboLost = -9; this.lastCombo = 0;
    // The three goals of this level. The bar fills up to the last one.
    this.goals = !this.k.endless && this.k.goals && this.k.goals[2] > 0 ? this.k.goals : null;
    this.lit = 0; this.litAt = [-9, -9, -9]; this.target = 0; this.coming = 0; this.quietFor = 0;
    this.press = {};
    this.strMoney = ''; this.strMoneyOf = NaN; this.strTime = ''; this.strTimeOf = NaN;
    this.lang = '';
    this.keptClock = new Kept(0, 0, 326, 92); this.keptWallet = new Kept(980, 4, 240, 84);
    this.keptBubbles = this.k.seats.map(() => new Kept(-114, -90, 228, 96));
    this.paintClock = c => this.drawClock(c); this.paintWallet = c => this.drawWallet(c); this.paintBubble = c => this.drawBubble(c);
    this.lay();
  }

  // Buttons are never smaller than 44 px. On a wide phone they move into the margins.
  lay() {
    const f = finger(), size = Math.max(44, f), room = stage.right - W;
    const inside = room < size + 8;
    const right = inside ? W - 18 : stage.right - 8;
    this.buttons = [
      { id: 'pause', icon: 'pause', x: size > 60 ? right - size / 2 : 1247, y: size > 60 ? 8 + size / 2 : 41, s: size },
      { id: 'book', icon: 'book', x: size > 60 ? right - size / 2 : 1304, y: size > 60 ? 16 + size * 1.5 : 41, s: size },
    ];
    const bs = Math.max(54, f), leftRoom = -stage.left;
    const bx = leftRoom >= bs + 8 ? stage.left + 8 + bs / 2 : 10 + bs / 2;
    this.boost = BOOSTERS.map((id, i) => ({ id, x: bx, y: 118 + bs / 2 + i * (bs + 8), s: bs }));
    this.textRight = size > 60 && inside ? W - size - 34 : 1206;
    this.coinX = this.textRight - 132; this.coinY = 60;
    this.barW = 128; this.barX = this.textRight - this.barW - 7; this.barY = 31;
    this.keptWallet.x = Math.floor(this.textRight - 226); this.keptWallet.key = null;
    this.size = stage.resized;
  }

  build(px) {
    this.px = px;
    for (const c of this.cards) { c.canvas.width = Math.ceil((CARD.w + PAD * 2) * px); c.canvas.height = Math.ceil((CARD.h + 34) * px); c.key = ''; }
    this.lay();
  }

  arrive(seat) { const c = this.cards[seat]; c.at = this.now; c.left = 0; c.key = ''; c.person = this.k.seats[seat]; }
  leave(seat, wait = 0) { this.cards[seat].left = this.now + wait + 0.0001; }
  served(e) { this.comboAt = this.now; this.lastCombo = e.combo; }
  comboEnd(n) { this.comboLost = this.now; this.lastCombo = n; }
  owe(amount, wait) { this.owed.push({ amount, at: this.now + wait }); this.coming += amount; }
  // Coins on their way, and each one that lands
  expect(amount) { this.coming += amount; }
  coin(amount) { this.coinAt = this.now; this.target += amount; this.coming -= amount; this.quietFor = 0; }

  update(dt) {
    this.now += dt;
    if (this.size !== stage.resized) this.lay();
    for (let i = this.owed.length - 1; i >= 0; i--) if (this.now >= this.owed[i].at) { this.target += this.owed[i].amount; this.coming -= this.owed[i].amount; this.owed.splice(i, 1); }
    // Money without coins, like from someone who left halfway: just count it
    this.quietFor += dt;
    if (this.quietFor > 1 && this.target !== this.k.money && Math.abs(this.k.money - this.target - this.coming) > 0 && !this.owed.length && this.coming <= 0) { this.target = this.k.money; this.coming = 0; }
    const goal = this.target;
    if (this.shown !== goal) { const step = (goal - this.shown) * Math.min(1, dt * 16); this.shown = Math.abs(goal - this.shown) < 400 ? goal : this.shown + step; }
    if (this.goals) while (this.lit < 3 && this.shown >= this.goals[this.lit]) this.light(this.lit++);
  }
  // The bar passed a star
  light(i) {
    this.litAt[i] = this.now;
    this.app.sound.play('star', i);
    const x = this.barX + this.barW * this.markAt(i);
    this.view.fx.sparkle(x, this.barY, 7 + i * 3, 60); this.view.fx.puff(x, this.barY, 6, '#ffe27a');
  }
  markAt(i) { return MARKS[i]; }

  // ---- fingers
  down(x, y) {
    for (const b of this.buttons) if (inside(b, x, y)) { this.press[b.id] = this.now; this.app.sound.play('tap'); this.app.hudButton(b.id); return true; }
    for (const b of this.boost) if (inside(b, x, y) && (this.k.boosters[b.id] > 0 || this.k.boostLeft[b.id] > 0)) { this.press[b.id] = this.now; this.k.useBooster(b.id); return true; }
    return false;
  }
  up() {}
  squish(id) { const q = (this.now - (this.press[id] ?? -9)) / 0.22; return q >= 1 ? 1 : q < 0.25 ? 0.92 : 0.92 + 0.08 * ease.back((q - 0.25) / 0.75); }

  // ---- drawing
  draw(g) {
    this.clock(g);
    this.wallet(g);
    for (let i = 0; i < this.cards.length; i++) this.ticket(g, i);
    for (let i = 0; i < this.buttons.length; i++) hudButton(g, this.buttons[i], this.squish(this.buttons[i].id));
    this.boosters(g);
  }

  clock(g) {
    const k = this.k, open = k.endless || k.cosy, left = open ? k.time / 60 : Math.max(0, (k.closeAt - k.time) / 60);
    const key = Math.ceil(left) * 8192 + (k.stats.customers + k.stats.walkouts) * 32 + (k.endless ? k.stats.walkouts : 9) + (this.app.save.lang === 'vi' ? 16 : 0);
    this.keptClock.show(g, this.px, key, this.paintClock);
  }
  drawClock(g) {
    const k = this.k, open = k.endless || k.cosy, left = open ? k.time / 60 : Math.max(0, (k.closeAt - k.time) / 60), lang = this.app.save.lang;
    const s = Math.ceil(left);
    if (s !== this.strTimeOf) { this.strTimeOf = s; this.strTime = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    if (this.lang !== lang) { this.lang = lang; this.title = levelName(k, lang); this.strMoneyOf = NaN; }
    const all = k.stats.guests, done = k.stats.customers + k.stats.walkouts, late = !open && left < 20;
    // As wide as the name needs, up to the first ticket. A phone shows the number when the name would get too small.
    const name = fitName(g, this.title, k.endless ? '' : t('level.n', { n: k.day }), 17, 220), wide = stage.small ? 298 : clamp(textWidth(g, name, 17, 800) + 84, 270, 298);
    hudCard(g, 14, 9, wide, 72, 18);
    write(g, name, 84, 30, 17, C.ink, 'left', wide - 78, 800);
    write(g, this.strTime, 86, 57, 22, late ? '#d8391c' : C.ink, 'left', 62, 800);
    if (k.endless) for (let i = 0; i < 3; i++) this.heart(g, 178 + i * 30, 58, i < 3 - k.stats.walkouts);
    else {
      // How many of today's customers are done
      bar(g, 150, 49, 62, 16, done / all, 'orange', '#6b472e');
      person(g, 225, 57);
      write(g, done + '/' + all, 236, 57, 17, C.ink, 'left', stage.small ? 66 : 40, 800);
    }
    ring(g, 47, 49, 31, '#8f4213', C.line, 3); ring(g, 47, 46, 31, '#f3913a', C.line, 3); ring(g, 47, 46, 27, null, 'rgba(255,224,176,.8)', 2); ring(g, 47, 47, 22, '#fff8e6', C.line, 2.4);
    if (k.cosy) return teacup(g, 46, 49, 1);
    // Clock face
    const a = k.endless ? (k.time / 60) * 0.105 : (k.time / k.closeAt) * Math.PI * 2;
    if (!k.endless) { g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(47, 47); g.arc(47, 47, 19, -Math.PI / 2, -Math.PI / 2 + a); g.closePath(); g.fill(); }
    g.strokeStyle = C.line; g.lineCap = 'round'; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i < 12; i++) { const b = i * Math.PI / 6; g.moveTo(47 + Math.sin(b) * 17, 47 - Math.cos(b) * 17); g.lineTo(47 + Math.sin(b) * (i % 3 ? 18.4 : 14.5), 47 - Math.cos(b) * (i % 3 ? 18.4 : 14.5)); } g.stroke();
    g.lineWidth = 3.4; g.beginPath(); g.moveTo(47, 47); g.lineTo(47 + Math.sin(a) * 14, 47 - Math.cos(a) * 14); g.moveTo(47, 47); g.lineTo(47 + Math.sin(a / 12) * 9, 47 - Math.cos(a / 12) * 9); g.stroke();
    ring(g, 47, 47, 2.6, C.line, null);
  }
  heart(g, x, y, full) {
    g.save(); g.translate(x, y); g.fillStyle = full ? '#f0563c' : '#7a5a48'; g.strokeStyle = C.line; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-14, -2, -8, -12, 0, -5); g.bezierCurveTo(8, -12, 14, -2, 0, 8); g.closePath(); g.fill(); g.stroke(); g.restore();
  }

  // Money of this level: a bar with three stars on it, and the number below. The coins fly here.
  wallet(g) {
    const k = this.k, r = this.textRight, m = Math.round(this.shown);
    if (m !== this.strMoneyOf || this.wordsIn !== this.app.save.lang) {
      this.strMoneyOf = m; this.wordsIn = this.app.save.lang; this.walletKey = (this.walletKey || 0) + 1;
      this.strMoney = money(m);
      this.walletWide = Math.max(96, textWidth(g, this.strMoney, 21, 800) + 40);
    }
    const w = this.walletWide, hit = clamp((this.now - this.coinAt) / 0.18);
    this.coinX = r - 132; this.coinY = this.goals ? 60 : 45;
    // Coin and stars are part of the kept picture as long as they stand still
    const jumps = hit < 1, flares = this.goals !== null && this.now - this.litAt[Math.max(0, this.lit - 1)] < 0.4;
    this.walletStill = !flares; this.coinStill = !jumps;
    this.keptWallet.show(g, this.px, this.walletKey * 16 + this.lit * 4 + (flares ? 2 : 0) + (jumps ? 1 : 0), this.paintWallet);
    if (flares) this.stars(g);
    if (jumps) sprite(g, 'coin', this.coinX, this.coinY, 0.78 * (1 + 0.32 * (1 - hit)));
    const x = r - 71, y = 110;
    if (k.combo > 1) {
      // The word grows with the combo: 100% at x2, 160% at x5
      const q = clamp((this.now - this.comboAt) / 0.25), grow = 1 + (1 - ease.out(q)) * 0.45, big = comboSize(k.combo);
      const calm = this.app.calm ? 0 : Math.sin(this.now * 9) * 0.02 * k.combo;
      if (this.comboOf !== k.combo || this.comboIn !== this.app.save.lang) { this.comboOf = k.combo; this.comboIn = this.app.save.lang; this.comboStr = t('hud.combo', { n: k.combo }); }
      // A dark pill behind it, so it reads on every street
      box(g, x - 78, y - 17, 156, 47, 18, 'rgba(66,24,8,.8)', '#ffcf5e', 2.4);
      pop(g, this.comboStr, x, y + 3, Math.min(33, big) * grow, k.combo >= 5 ? 'red' : 'gold', 'center', 138, calm);
      bar(g, x - 58, y + 18, 116, 8, k.comboLeft / 300, k.combo >= 5 ? 'red' : 'orange');
    } else if (this.now - this.comboLost < 0.5 && this.lastCombo > 1) {
      const q = (this.now - this.comboLost) / 0.5;
      g.globalAlpha = 1 - q; pop(g, this.comboStr || '', x, y + q * 26, 24, 'white', 'center', 170, q * 0.4); g.globalAlpha = 1;
    }
  }

  drawWallet(g) {
    const r = this.textRight, goals = this.goals;
    hudCard(g, r - 152, 9, 162, goals ? 72 : 60, 18);
    if (goals) bar(g, this.barX - 6, this.barY - 7, this.barW + 12, 15, share(this.shown, goals), this.lit >= 3 ? 'green' : 'orange', '#6b472e');
    write(g, this.strMoney, r - 4, goals ? 60 : 39, 21, C.ink, 'right', 112, 800);
    if (goals && this.walletStill) this.stars(g);
    if (this.coinStill) sprite(g, 'coin', this.coinX, goals ? 60 : 45, 0.78);
  }
  stars(g) {
    for (let i = 0; i < 3; i++) {
      const x = this.barX + this.barW * this.markAt(i), on = i < this.lit, q = clamp((this.now - this.litAt[i]) / 0.4);
      const s = on ? (q < 1 ? 1 + 0.9 * (1 - ease.out(q)) : 1) : 0.86;
      sprite(g, on ? 'star' : 'star_empty', x, this.barY, 0.62 * s, on && q < 1 ? (1 - q) * 0.7 : 0);
    }
  }

  boosters(g) {
    const k = this.k;
    for (let i = 0; i < 3; i++) {
      const b = this.boost[i];
      const n = k.boosters[b.id], left = k.boostLeft[b.id];
      if (!n && !left) continue;
      const s = this.squish(b.id) * (left ? 1 + Math.sin(this.now * 10) * 0.03 : 1), r = Math.min(b.s, 66) / 2;
      ring(g, b.x, b.y + 4, r * s, '#a55a24', C.line, 3);
      ring(g, b.x, b.y, r * s, left ? '#ffe9a0' : C.cream, C.line, 3);
      spriteFit(g, 'boost_' + b.id, b.x, b.y - 1, r * 1.45 * s, r * 1.45 * s);
      if (left) { g.strokeStyle = '#f39c2b'; g.lineWidth = 5; g.beginPath(); g.arc(b.x, b.y, r + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left / sec(BOOST[b.id])); g.stroke(); }
      if (n) { ring(g, b.x + r * 0.78, b.y + r * 0.7, 11, '#e2512f', C.line, 2.4); write(g, String(n), b.x + r * 0.78, b.y + r * 0.7, 16, '#fff', 'center', 0, 800); }
    }
  }

  // ---- tickets
  ticket(g, i) {
    const c = this.k.seats[i], me = this.cards[i];
    const person = c && c.state === 'waiting' ? c : me.person;
    if (!person || (!me.left && !(c && c.state === 'waiting'))) return;
    const x = cardX(i, this.k.seats.length);
    let y = CARD.y, turn = 0;
    const inT = (this.now - me.at) / 0.34;
    if (inT < 1) { y -= 170 * (1 - ease.back(clamp(inT))); turn = (1 - inT) * 0.08; }
    if (me.left && this.now > me.left) { const q = (this.now - me.left) / 0.3; if (q >= 1) { me.left = 0; me.person = null; return; } y -= 190 * q * q; turn = -q * 0.2; }
    if (!this.app.calm) turn += Math.sin(this.now * 1.7 + i * 2) * 0.006;
    const red = person.left / person.total < SERVICE.barYellow && person.state === 'waiting';
    if (red && !this.app.calm) turn += Math.sin(this.now * 22) * 0.012;
    if (this.view.combo5 && this.now - this.view.combo5 < 0.5 && !this.app.calm) turn += Math.sin(this.now * 30 + i) * 0.02;

    let key = person.id * 16 + (this.app.save.lang === 'vi' ? 8 : 0);
    for (let j = 0; j < person.orders.length; j++) if (person.orders[j].served) key += 1 << j;
    if (me.key !== key) { me.key = key; this.paint(me.canvas, person); }
    g.save();
    g.translate(x + CARD.w / 2, 15); g.rotate(turn);
    g.drawImage(me.canvas, -CARD.w / 2 - PAD, y - 15 - 22, CARD.w + PAD * 2, CARD.h + 34);
    const share = person.left / person.total, by = y - 15 + CARD.h - 24;
    if (this.k.cosy) { teacup(g, 0, by + 8, 0.8); g.restore(); return; }
    bar(g, -CARD.w / 2 + 28, by, CARD.w - 38, 15, share, barColor(share));
    if (!stage.small) write(g, percent(share), 14, by + 7.5, 13, '#fff', 'center', 0, 800, '#3a2215', 3);      // on a phone the bar says it
    ring(g, -CARD.w / 2 + 18, by + 7, 10, red ? '#ffb08e' : '#eaf7d6', C.line, 2.4);
    g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.moveTo(-CARD.w / 2 + 18, by + 7); g.lineTo(-CARD.w / 2 + 18, by + 1.4); g.moveTo(-CARD.w / 2 + 18, by + 7); g.lineTo(-CARD.w / 2 + 22, by + 9); g.stroke();
    if (this.k.boostLeft.tea > 0) { g.globalAlpha = 0.35; box(g, -CARD.w / 2 + 28, by, CARD.w - 38, 15, 7, '#9fe0ff', null); g.globalAlpha = 1; }
    g.restore();
  }

  paint(canvas, c) {
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(this.px, 0, 0, this.px, PAD * this.px, 22 * this.px);
    const w = CARD.w, h = CARD.h;
    card(g, 0, 0, w, h, 8);
    // Two rings on the rail
    for (const x of [30, w - 30]) { g.strokeStyle = '#4b4a4a'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, -4, 5, 11, 0, Math.PI * 0.55, Math.PI * 2.2); g.stroke(); g.strokeStyle = '#c9c9c7'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, -4, 5, 11, 0, Math.PI * 0.55, Math.PI * 2.2); g.stroke(); ring(g, x, 7, 3, '#5b4a3c', null); }
    if (c.reg) {
      // A friend: name, face and how much they like you
      ring(g, 21, 17, 13, '#fff', '#c98d48', 2); g.save(); g.beginPath(); g.arc(21, 17, 12, 0, 7); g.clip(); spriteFit(g, 'photo_' + c.reg, 21, 17, 30, 30); g.restore();
      const name = t('reg.' + c.reg); write(g, name, 40, 18, 16, c.boss ? C.redDark : C.ink, 'left', stage.small ? w - 48 : 62, 800);
      if (!stage.small) for (let i = 0; i < 5; i++) spriteFit(g, i < c.stars ? 'star' : 'star_empty', w - 61 + i * 13, 17, 14, 14);
    } else if (stage.small) write(g, t('who.' + c.who), w / 2, 17.5, 19, C.ink, 'center', w - 14, 800);      // phone: just who it is, but big
    else write(g, t('ticket.title', { n: c.id }) + ' • ' + t('who.' + c.who), w / 2, 18, 14.5, C.ink, 'center', w - 14, 800);
    g.strokeStyle = '#d9b98a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(10, 29); g.lineTo(w - 10, 29); g.stroke();
    const two = c.orders.length > 1;
    const wide = o => (o.kind === 'banhmi' ? 1.9 : 1);
    const total = c.orders.reduce((n, o) => n + wide(o), 0);
    let x = 5;
    c.orders.forEach((o, i) => {
      const ww = ((w - 10) * wide(o)) / total;
      this.order(g, o, x, 31, ww, 82, two);
      if (c.fav === o.kind && !o.served) small(g, 'fx_heart', x + ww - 13, 41, 0.62);
      x += ww;
      if (i < c.orders.length - 1) write(g, '+', x, 45, 24, C.inkSoft, 'center', 0, 800);
    });
  }

  order(g, o, x, y, w, h, two) {
    const mid = x + w / 2;
    if (o.kind === 'banhmi') {
      // The bread small, the fillings big: that is what you have to read.
      const list = o.want.filter(p => p !== 'chili');
      spriteFit(g, 'dish_banhmi', two ? mid : mid - 34, y + 13, two ? 58 : 54, 24);
      if (!two) write(g, 'Bánh Mì', mid + (stage.small ? 35 : 32), y + 13, 14, C.ink, 'center', stage.small ? 76 : 62, 800);
      const cols = 3, cell = two ? Math.min(31, (w - 14) / 3) : 50, ch = 28;
      list.forEach((p, i) => {
        const row = Math.floor(i / cols), inRow = Math.min(cols, list.length - row * cols), rows = Math.ceil(list.length / cols);
        const cx = mid + ((i % cols) - (inRow - 1) / 2) * cell, cy = y + 39 + (rows === 1 ? 14 : row * ch);
        this.partIcon(g, p, cx, cy, two ? cell - 2 : rows > 1 ? 33 : 40);
      });
      if (o.note === 'chili') this.partIcon(g, 'chili', x + w - 15, y + 13, 22);
    } else {
      const drink = o.kind === 'caphe' || o.kind === 'trada' || o.kind === 'nuocmia', name = t('dish.' + o.kind);
      // The name goes on two lines when the card is shared, so it stays big enough to read.
      // On a phone a shared card has no names at all, the dishes are bigger instead.
      if (two && stage.small) { spriteFit(g, 'dish_' + o.kind, mid, y + 40, Math.min(w - 8, drink ? 56 : 84), drink ? 70 : 62); if (o.note) this.partIcon(g, o.note, mid + Math.min(w / 2 - 14, 40), y + 14, 28); this.doneMark(g, o, x, y, w, h); return; }
      const cut = two && textWidth(g, name, 13, 700) > w - 6 ? halves(name) : null;
      spriteFit(g, 'dish_' + o.kind, mid, y + (cut ? 27 : 31), Math.min(w - 12, drink ? 44 : 78), cut ? 46 : drink ? 54 : 48);
      if (cut) { write(g, cut[0], mid, y + 58, 13, C.ink, 'center', w - 2, 700); write(g, cut[1], mid, y + 71, 13, C.ink, 'center', w - 2, 700); }
      else write(g, name, mid, y + 70, two ? 13.5 : 18, C.ink, 'center', w - 6, 700);
      if (o.note) this.partIcon(g, o.note, mid + Math.min(w / 2 - 14, 40), y + 14, 26);
    }
    this.doneMark(g, o, x, y, w, h);
  }
  doneMark(g, o, x, y, w, h) {
    const mid = x + w / 2;
    if (o.served) {
      g.globalAlpha = 0.62; box(g, x + 1, y, w - 2, h, 6, C.cream, null); g.globalAlpha = 1;
      ring(g, mid, y + 38, 17, '#6fc03a', C.line, 3); icon(g, 'check', mid, y + 38, 26, '#fff');
    }
  }

  partIcon(g, p, x, y, s) {
    if (p === 'noherbs') {
      spriteFit(g, 'herb_pinch', x, y, s, s * 0.8);
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.34); g.lineTo(x + s * 0.4, y + s * 0.34); g.stroke();
      g.strokeStyle = '#d93a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.34); g.lineTo(x + s * 0.4, y + s * 0.34); g.moveTo(x + s * 0.5, y); g.arc(x, y, s * 0.5, 0, 7); g.stroke();
      return;
    }
    const tub = TUBS[p], art0 = images['stall-day'];
    if (tub && art0) {
      const h = s * 0.8, k = art0.width / W;
      g.save();
      g.beginPath(); g.roundRect(x - s / 2, y - h / 2, s, h, 6); g.fillStyle = '#fff'; g.fill(); g.clip();
      g.drawImage(art0, tub[0] * k, tub[1] * k, tub[2] * k, tub[3] * k, x - s / 2, y - h / 2, s, h);
      g.restore();
      box(g, x - s / 2, y - h / 2, s, h, 6, null, C.line, 2);
      return;
    }
    const art = p === 'chili' ? 'chili_bottle' : p === 'lime' ? 'lime' : PART_ICON[p] || 'icon_' + p;
    spriteFit(g, art, x, y, s, s * 0.84);
  }

  // What a customer still waits for. The bubble is kept as a picture until something is served.
  bubble(g, seat, c, grow, mood, now) {
    let n = 0, key = c.id * 32 + (mood === 'angry' ? 16 : 0);
    for (let i = 0; i < c.orders.length; i++) if (!c.orders[i].served) { n++; key += 1 << i; }
    if (!n) return;
    const B = BUBBLE[this.k.seats.length > 3 ? 1 : 0][seat], me = this.keptBubbles[seat];
    const s = ease.back(clamp(grow)), calm = this.app.calm ? 0 : 1;
    const sway = calm * (mood === 'angry' ? Math.sin(now * 30) * 2 : Math.sin(now * 2 + seat) * 1.2);
    g.translate(B[0] + sway, B[1]);
    if (s !== 1) { g.save(); g.scale(s, s); }
    this.asking = c; this.askSide = B[2]; this.askMood = mood;
    me.show(g, this.px, key, this.paintBubble);
    if (s !== 1) g.restore();
    g.translate(-B[0] - sway, -B[1]);
  }
  drawBubble(q) {
    const h = 58, side = this.askSide, c = this.asking, w = 20 + c.orders.filter(o => !o.served).length * 48, x = side > 0 ? -16 : 16 - w;
    q.beginPath(); q.roundRect(x, -h - 14, w, h, 14);
    q.fillStyle = this.askMood === 'angry' ? '#ffe2d2' : '#fffdf6'; q.strokeStyle = C.line; q.lineWidth = 3; q.lineJoin = 'round'; q.fill(); q.stroke();
    q.beginPath(); q.moveTo(8 * side, -16); q.lineTo(-2 * side, 0); q.lineTo(26 * side, -16); q.fill(); q.stroke();
    q.fillRect(side > 0 ? 9.5 : -24.5, -20, 15, 6);
    c.orders.filter(o => !o.served).forEach((o, i) => {
      const cx = x + 34 + i * 48;
      spriteFit(q, 'dish_' + o.kind, cx, -h / 2 - 14, 44, 44);
      if (o.note) this.partIcon(q, o.note, cx + 17, -h - 2, 20);
    });
  }
}

// The name of a level where it fits, else just its number
export function fitName(g, name, number, size, max) { return stage.small && number && textWidth(g, name, Math.round(readable(size) * 10) / 10, 800) > max ? number : name; }
// What the level is called: '13. Weekend Rush'
export function levelName(k, lang) { return k.endless ? t('hud.endless') : (k.day ? k.day + '. ' : '') + k.level.title[lang]; }
// A small cup of tea: take your time
export function teacup(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = C.line; g.lineWidth = 2.6;
  g.beginPath(); g.arc(11, 0, 5, -1.4, 1.5); g.stroke();
  g.beginPath(); g.moveTo(-11, -6); g.lineTo(11, -6); g.quadraticCurveTo(10, 8, 3, 9); g.lineTo(-3, 9); g.quadraticCurveTo(-10, 8, -11, -6); g.closePath(); g.fillStyle = '#9ed0a0'; g.fill(); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -11); g.quadraticCurveTo(-7, -14, -4, -17); g.moveTo(4, -11); g.quadraticCurveTo(1, -14, 4, -17); g.stroke(); g.restore();
}

// 'Cà Phê Sữa Đá' -> 'Cà Phê', 'Sữa Đá'
function halves(name) { const w = name.split(' '), n = Math.ceil(w.length / 2); return [w.slice(0, n).join(' '), w.slice(n).join(' ')]; }

// Tail point of each bubble and the side it opens to.
export const bubbleAt = (seats, seat) => BUBBLE[seats > 3 ? 1 : 0][seat];
const BUBBLE = [
  [[352, 278, 1], [680, 278, 1], [994, 278, 1]],
  [[352, 278, 1], [680, 278, 1], [900, 273, -1], [1132, 282, 1]],
];
export const comboSize = n => 24 * (1 + 0.2 * (Math.min(5, n) - 2));
const percents = Array.from({ length: 101 }, (_, i) => i + '%');
const percent = s => percents[Math.round(clamp(s) * 100)];
const inside = (b, x, y) => Math.abs(x - b.x) <= b.s / 2 && Math.abs(y - b.y) <= b.s / 2;

// A customer, very small
function person(g, x, y) {
  g.fillStyle = '#ffd98a'; g.strokeStyle = C.line; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(x - 7.5, y + 9.5); g.quadraticCurveTo(x - 7.5, y + 0.5, x, y + 0.5); g.quadraticCurveTo(x + 7.5, y + 0.5, x + 7.5, y + 9.5); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(x, y - 4, 4.8, 0, 7); g.fill(); g.stroke();
}

// Pause and book. Kept as small pictures, drawn smaller while pressed.
export function hudButton(g, b, s = 1) {
  if (!b.kept) {
    const v = Math.min(b.s, 74) * 0.95;
    b.kept = new Kept(-v / 2 - 3, -v / 2 - 3, v + 6, v + 8);
    b.paint = c => { plate(c, -v / 2, -v / 2, v, v - 4, 'orange', v * 0.24); icon(c, b.icon, 0, -2, v * 0.62, '#fff3dc'); };
  }
  g.translate(b.x, b.y);
  if (s !== 1) { g.save(); g.scale(s, s); }
  b.kept.show(g, pixelScale(), 1, b.paint);
  if (s !== 1) g.restore();
  g.translate(-b.x, -b.y);
}
