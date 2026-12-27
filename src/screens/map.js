// The map: pages with levels on a road, as many as the places need. What isn't open yet is there already, in gray.
import { Screen, sign, many } from '../view/ui.js';
import { W, H, worldTransform, pixelScale } from '../view/stage.js';
import { sprite, spriteFit, has, images, piece } from '../view/sprites.js';
import { C, write, card, ring, box, icon, ease, clamp, plate, mix, hudCard } from '../view/draw.js';
import { Fx } from '../view/fx.js';
import { rays, stars } from '../view/show.js';
import { ghostPic } from '../view/gear.js';
import { teacup } from '../view/hud.js';
import { LAST, levelAt } from '../levels/index.js';
import { PAGES, pageOf, pageName } from '../view/road.js';
import { endlessOpen, levelOpen, starsOf, nextLevel, ENDLESS_AFTER } from '../logic/save.js';
import { DAILY } from '../data/balance.js';
import { short } from '../view/short.js';
import { t, money, getLang } from '../data/text.js';

const LOOK = {
  alley: { land: '#f3e3b6', light: '#fbf0cc', shade: '#e6d9a0', lane: '#fdf6de', edge: '#dcc48c' },
  market: { land: '#f8ddb4', light: '#fdebcb', shade: '#efcb9a', lane: '#fff4dc', edge: '#dfb583' },
  river: { land: '#d3e6ab', light: '#e3f0c0', shade: '#bfd993', lane: '#f3f3d2', edge: '#a9c47c' },
};
// Rivers: how wide, then the bends
const WATER = {
  alley: { wide: 62, at: [1072, -40, 1000, 60, 850, 34, 776, 104, 716, 196, 560, 158, 470, 200, 390, 236, 330, 134, 210, 142, 110, 146, 50, 200, -60, 188] },
  river: { wide: 104, at: [-80, 668, 120, 690, 250, 640, 400, 612, 560, 580, 700, 636, 880, 612, 1040, 590, 1180, 626, 1440, 596] },
};
// What stands on the map of each place: name, size, how many
const MAP_THINGS = {
  alley: { big: [['map_church', 0.78], ['map_pagoda', 0.72], ['map_pond', 0.8]], small: [['map_tube1', 0.62, 9], ['map_tube3', 0.62, 8], ['map_tube5', 0.62, 8], ['map_tube2', 0.62, 9], ['map_tube4', 0.62, 9], ['map_house1', 0.56, 6], ['map_house2', 0.56, 5], ['map_house3', 0.56, 5], ['sd_tree', 0.165, 18], ['map_palm', 0.56, 7], ['map_bush', 0.5, 26]] },
  market: { big: [['map_pagoda', 0.76]], small: [['map_stall1', 0.66, 13], ['map_stall2', 0.66, 13], ['map_stall3', 0.66, 13], ['map_tube1', 0.62, 7], ['map_tube3', 0.62, 6], ['map_tube4', 0.62, 7], ['map_tube5', 0.62, 5], ['map_house1', 0.56, 5], ['map_house3', 0.56, 5], ['sd_tree', 0.165, 12], ['map_palm', 0.56, 7], ['map_bush', 0.5, 22]] },
  river: { big: [['map_pagoda', 0.76], ['map_pond', 0.86], ['map_pond', 0.7]], small: [['map_palm', 0.62, 16], ['map_house2', 0.6, 8], ['map_house1', 0.6, 7], ['map_tube2', 0.62, 6], ['map_tube4', 0.62, 6], ['map_tube3', 0.62, 4], ['sd_tree', 0.17, 24], ['map_bush', 0.54, 34]] },
};
const lookOf = p => LOOK[p.place.id] || LOOK.alley;
const painted = new Map();       // pages painted so far, the last four are kept

export class PlaceMap extends Screen {
  // show = a level that just opened, so it gets its color now. open = the level whose card opens by itself
  constructor(app, show = 0, open = 0) {
    super(app);
    this.name = 'map';
    this.fx = new Fx(app.calm);
    this.show = show; this.openCard = open; this.told = false;
    this.page = pageOf(show || open || nextLevel(app.save) || Math.min(app.save.day, LAST));
    this.slide = 0; this.from = null;
    this.make();
  }
  get at_() { return PAGES.indexOf(this.page); }
  // Where level n stands on this page, or nothing
  spot(n) { return this.page.spots[n - this.page.from]; }

  make() {
    const { app } = this, { save } = app, i = this.at_, free = endlessOpen(save);
    this.buttons = [];
    this.page.spots.forEach(([x, y], k) => {
      const n = this.page.from + k, open = levelOpen(save, n) === 'open';
      this.add('day' + n, x, y, 72, 72, '', '', () => app.card(n), { off: !open, hit: [92, 92], draw: g => this.stop(g, n, open), why: () => { app.sound.play('no'); this.said = { n, at: this.now }; } });
    });
    if (i > 0) this.add('prev', 44, 372, 68, 92, 'orange', '', () => this.turn(-1), { icon: 'left', hit: [86, 100] });
    if (i < PAGES.length - 1) this.add('nextPlace', W - 44, 372, 68, 92, 'orange', '', () => this.turn(1), { icon: 'right', hit: [86, 100] });
    // Bottom row
    const y = 702, h = 78, hit = w => [w, 90];
    const done = save.daily.date === app.todayKey() && save.daily.won;
    this.add('daily', 149, y, 262, h, '', '', () => app.card(0, true), { hit: hit(262), draw: (g, b) => this.daily(g, b, done) });
    this.add('endless', 386, y, 196, h, '', '', () => app.play(0, { endless: 'kitchen' }), { off: !free, hit: hit(196), draw: (g, b) => this.endless(g, b, free, 'map.kitchen', save.best.kitchen, 'chef') });
    this.add('endlessRide', 590, y, 196, h, '', '', () => app.play(0, { endless: 'ride' }), { off: !free, hit: hit(196), draw: (g, b) => this.endless(g, b, free, 'map.ride', save.best.ride, 'helmet') });
    this.add('friends', 754, y, 116, h, '', '', () => app.open('friends'), { hit: hit(116), draw: (g, b) => this.small(g, b, 'photo_na', t('map.friends')) });
    this.add('badges', 878, y, 116, h, '', '', () => app.open('badges'), { hit: hit(116), draw: (g, b) => this.small(g, b, 'badge_12', t('map.badges')) });
    this.add('book', 990, y, 92, h, 'orange', '', () => app.open('book'), { icon: 'book', hit: [96, 90] });
    this.add('settings', 1090, y, 92, h, 'orange', '', () => app.open('settings'), { icon: 'gear', hit: [96, 90] });
    this.add('shop', 1239, y, 186, h + 2, 'green', t('shop'), () => app.toShop(), { icon: 'shop', size: 28, hit: [186, 90] });
    this.add('back', 62, 58, 88, 76, 'orange', '', () => app.toTitle(), { icon: 'left', hit: [92, 90] });
  }
  turn(d) {
    const to = PAGES[this.at_ + d]; if (!to) return;
    this.from = this.page; this.dir = d; this.slide = 1; this.page = to;
    this.app.sound.play('whoosh'); this.app.song('easy', to.place.id); this.make();
  }
  move(x, y, id) { const b = this.swipe; if (b && b.id === id && Math.abs(x - b.x) > 120) { this.turn(x < b.x ? 1 : -1); this.swipe = null; this.held.clear(); } }
  down(x, y, id) { this.swipe = { x, id }; super.down(x, y, id); }
  up(x, y, id) { this.swipe = null; super.up(x, y, id); }
  cancel() { this.swipe = null; super.cancel(); }
  key(k, on) { if (on && k === 'ArrowRight') return this.turn(1); if (on && k === 'ArrowLeft') return this.turn(-1); if (on && k === 'Enter') { const n = nextLevel(this.app.save); if (n) this.app.card(n); } }

  update(dt) {
    super.update(dt); this.fx.update(dt);
    if (this.slide > 0) this.slide = Math.max(0, this.slide - dt / 0.28);
    if (this.show && !this.told && this.now > 0.5) {
      this.told = true; const at = this.spot(this.show);
      if (at) { this.app.sound.play('unlock'); this.fx.sparkle(at[0], at[1], 14, 110); this.fx.puff(at[0], at[1], 10, '#ffe27a'); }
    }
    if (this.openCard && this.now > 0.35 && !this.app.wipe) { const n = this.openCard; this.openCard = 0; this.app.card(n); }
  }

  // ---- painted once per place: a little picture map. Land, lanes, water, then houses and trees, then the road on top.
  paint(p, px) {
    // Four pages stay in memory, the one you saw longest ago makes room
    let c = painted.get(p.key); painted.delete(p.key);
    if (!c && painted.size > 3) { const old = painted.keys().next().value; c = painted.get(old); painted.delete(old); }
    c = c || document.createElement('canvas'); painted.set(p.key, c);
    const look = lookOf(p), spots = p.spots, id = p.place.id;
    c.width = Math.ceil(W * px); c.height = Math.ceil(H * px); c.px = px; c.shops = has('map_tube1');
    const g = c.getContext('2d', { alpha: false });
    g.setTransform(px, 0, 0, px, 0, 0); g.imageSmoothingQuality = 'high'; g.lineJoin = g.lineCap = 'round';
    let s = id.length * 7 + 5 + p.part * 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = look.land; g.fillRect(0, 0, W, H);
    // Soft patches of light and shade
    for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, w = 90 + r() * 170; g.globalAlpha = 0.35; g.fillStyle = i % 2 ? look.light : look.shade; g.beginPath(); g.ellipse(x, y, w, w * (0.35 + r() * 0.2), 0, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // Small lanes between the houses
    const lanes = () => { g.beginPath(); for (const y of [118, 214, 322, 430, 540, 640]) { const a = r() * 24 - 12, b = r() * 24 - 12; g.moveTo(-20, y + a); g.bezierCurveTo(400, y + b, 900, y - b, W + 20, y - a); } for (let x = 96; x < W; x += 176) { const a = r() * 40 - 20; g.moveTo(x + a, -20); g.bezierCurveTo(x - a, 250, x + a, 500, x - a, H + 20); } };
    const keep = s; g.strokeStyle = look.edge; g.lineWidth = 17; lanes(); g.stroke(); s = keep; g.strokeStyle = look.lane; g.lineWidth = 13; lanes(); g.stroke();
    // Water: a bank of sand, then blue in three steps
    const flow = WATER[id === 'river' ? 'river' : id === 'market' ? '' : 'alley'], wet = [];
    if (flow) {
      const wide = flow.wide, river = () => { g.beginPath(); g.moveTo(flow.at[0], flow.at[1]); for (let i = 2; i < flow.at.length; i += 6) g.bezierCurveTo(...flow.at.slice(i, i + 6)); };
      for (const [col, w] of [['#b99a62', 26], ['#ecdcab', 20], ['#4f93bd', 4], ['#79c3e6', 0], ['#97d5f0', -26], ['#b3e3f6', -58]]) if (wide + w > 6) { g.strokeStyle = col; g.lineWidth = wide + w; river(); g.stroke(); }
      let [ax, ay] = flow.at;
      for (let i = 2; i < flow.at.length; i += 6) { const [b, d, e, f, x, y] = flow.at.slice(i, i + 6); for (let q = 0; q <= 1; q += 0.03) { const n = 1 - q; wet.push([n * n * n * ax + 3 * n * n * q * b + 3 * n * q * q * e + q * q * q * x, n * n * n * ay + 3 * n * n * q * d + 3 * n * q * q * f + q * q * q * y]); } ax = x; ay = y; }
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6;
      for (const [x, y] of wet) if (r() < 0.8) { const a = x + r() * 30 - 15, b = y + (r() - 0.5) * wide * 0.7; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 7, b - 4, a + 14, b); g.quadraticCurveTo(a + 21, b + 4, a + 28, b); g.stroke(); }
    }
    // Where the road runs, in small steps
    const road = () => { g.beginPath(); g.moveTo(...spots[0]); for (let i = 1; i < spots.length; i++) { const [a, b] = spots[i - 1], [x, y] = spots[i]; g.quadraticCurveTo((a + x) / 2 + (y - b) * 0.18, (b + y) / 2 - (x - a) * 0.1, x, y); } };
    const way = [];
    for (let i = 1; i < spots.length; i++) { const [a, b] = spots[i - 1], [x, y] = spots[i], u = (a + x) / 2 + (y - b) * 0.18, v = (b + y) / 2 - (x - a) * 0.1; for (let q = 0; q <= 1; q += 0.08) { const n = 1 - q; way.push([n * n * a + 2 * n * q * u + q * q * x, n * n * b + 2 * n * q * v + q * q * y]); } }
    // Is there room? Nothing may stand on the road, on a level, on the water, or behind a button.
    const [bx, by, bs] = p.which % 3 === 1 ? [196, 262, 1.25] : p.which % 3 === 2 ? [1150, 246, 1.2] : [1186, 246, 1.25];
    const taken = [[bx - 122, by - 170, bx + 122, by + 22], [0, 0, 122, 112], [506, 0, 838, 128], [1120, 0, W, 90], [0, 312, 92, 434], [W - 92, 312, W, 434]];
    const free = (x0, y0, x1, y1) => {
      for (const [x, y] of way) if (x > x0 - 27 && x < x1 + 27 && y > y0 - 26 && y < y1 + 30) return false;
      for (const [x, y] of spots) if (x > x0 - 46 && x < x1 + 46 && y > y0 - 64 && y < y1 + 46) return false;
      for (const [x, y] of wet) if (x > x0 - 10 && x < x1 + 10 && Math.abs((y1 + y0) / 2 - y) < flow.wide / 2 + (y1 - y0) / 2 + 12) return false;
      return y1 < 668 && taken.every(b => x1 < b[0] || x0 > b[2] || y1 < b[1] || y0 > b[3]);
    };
    const list = [], place = (name, x, y, k, over = 0.5) => {
      const a = piece(name); if (!a) return false;
      const w = a.lw * k, h = a.lh * k;
      if (x - w / 2 < -20 || x + w / 2 > W + 20 || !free(x - w / 2, y - h, x + w / 2, y)) return false;
      list.push([name, x, y, k]); taken.push([x - w / 2 - 3, y - h * over, x + w / 2 + 3, y + 5]);
      return true;
    };
    // The big ones first, then the small ones fill what is left
    const kinds = MAP_THINGS[id] || MAP_THINGS.alley;
    for (const [name, k] of kinds.big) for (let i = 0; i < 60; i++) if (place(name, 110 + r() * (W - 220), 190 + r() * 440, k, 1)) break;
    for (const [name, k, many] of kinds.small) for (let i = 0, n = 0; i < 90 && n < many; i++) if (place(name, 20 + r() * (W - 40), 96 + r() * 560, k * (0.94 + r() * 0.12), 0.72)) n++;
    list.sort((a, b) => a[2] - b[2]);
    for (const [name, x, y, k] of list) sprite(g, name, x, y, k);
    // Boats
    if (flow && has('map_boat')) for (let i = 0, last = -999; i < wet.length; i += 3) { const [x, y] = wet[i]; if (x < 60 || x > W - 60 || Math.abs(x - last) < 210 || way.some(q => Math.hypot(q[0] - x, q[1] - y) < 74) || taken.slice(0, 6).some(b => x > b[0] - 30 && x < b[2] + 30 && y > b[1] && y < b[3])) continue; sprite(g, i % 2 ? 'map_boat' : 'map_boat2', x, y + 14 + (r() - 0.5) * flow.wide * 0.3, flow.wide > 80 ? 0.74 : 0.5, 0, r() < 0.5 ? -1 : 1, 1); last = x; }
    // Everything so far steps back a little
    g.globalAlpha = 0.14; g.fillStyle = look.land; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    // The road
    g.save(); g.translate(0, 7); g.strokeStyle = 'rgba(70,36,12,.22)'; g.lineWidth = 42; road(); g.stroke(); g.restore();
    for (const [col, w] of [[C.line, 38], ['#e9d3a4', 32], ['#8d8377', 26], ['#a2988b', 21]]) { g.strokeStyle = col; g.lineWidth = w; road(); g.stroke(); }
    g.setLineDash([11, 14]); g.strokeStyle = '#fff6df'; g.lineWidth = 3.6; road(); g.stroke(); g.setLineDash([]);
    if (has('place_' + id)) sprite(g, 'place_' + id, bx, by, bs);
    // A wooden shelf below, for the buttons
    const f = g.createLinearGradient(0, 610, 0, 652); f.addColorStop(0, 'rgba(70,36,12,0)'); f.addColorStop(1, 'rgba(70,36,12,.34)'); g.fillStyle = f; g.fillRect(0, 610, W, 42);
    g.fillStyle = '#a9682f'; g.fillRect(0, 652, W, H - 652); g.fillStyle = '#cf9350'; g.fillRect(0, 652, W, 13); g.fillStyle = '#eec38a'; g.fillRect(0, 654, W, 3); g.fillStyle = C.line; g.fillRect(0, 649, W, 3.4); g.fillRect(0, 665, W, 2.4);
    g.strokeStyle = 'rgba(80,38,12,.3)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 5; i++) { const y = 682 + i * 17; for (let x = -40 + (i * 97) % 160; x < W; x += 330) { g.moveTo(x, y); g.quadraticCurveTo(x + 120, y + 4 - (i % 3) * 3, x + 260, y); } } g.stroke();
    return c;
  }
  picture(p) { const px = pixelScale(), c = painted.get(p.key); return c && c.px === px && c.shops === has('map_tube1') ? c : this.paint(p, px); }

  // One level on the road
  stop(g, n, open) {
    const { save } = this.app, l = levelAt(n), st = save.stars[n - 1], here = n === nextLevel(save), calm = this.app.calm;
    // A level that just opened: gray fills with color from the middle
    const wake = n === this.show ? clamp((this.now - 0.5) / 0.5) : 1, colored = open && wake > 0;
    const s = here && !calm ? 1 + Math.sin(this.now * 5) * 0.04 : 1;
    g.scale(s, s);
    if (here && wake >= 1) { g.globalAlpha = 0.4 + 0.25 * Math.sin(this.now * 5); ring(g, 0, 0, 46, '#ffe27a', null); g.globalAlpha = 1; }
    const night = l.sky === 'night', ride = l.ride, boss = l.boss;
    const [a, b] = boss ? ['#d9482f', '#f0705a'] : night ? ['#5a5aa6', '#7274c8'] : ride ? ['#6fb63c', '#8fd257'] : l.sky === 'rain' ? ['#4f8fb8', '#7ab6d8'] : l.sky === 'sunset' ? ['#ea7f4a', '#ffab6e'] : ['#f39c3a', '#ffc062'];
    ring(g, 0, 7, 34, 'rgba(50,22,6,.25)', null); ring(g, 0, 5, 33, colored ? '#8a4a1c' : '#8f8472', C.line, 3);
    ring(g, 0, 0, 33, '#c9bea9', C.line, 3.4); ring(g, 0, 0, 25, '#dcd3c2', null);
    if (colored) { g.save(); g.beginPath(); g.arc(0, 0, 32 * ease.out(wake), 0, 7); g.clip(); ring(g, 0, 0, 32, a, null); ring(g, 0, -2, 27, b, null); ring(g, 0, 0, 29.6, null, 'rgba(255,255,255,.55)', 2); g.restore(); }
    g.fillStyle = colored ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(0, -17, 18, 8, 0, 0, 7); g.fill();
    write(g, String(n), 0, 0, n > 99 ? 24 : 30, colored ? '#fff' : '#f4ecdc', 'center', 0, 800, colored ? C.line : '#8f8472', 6);
    const mark = (name, x, y, w, h) => (colored ? spriteFit(g, name, x, y, w, h) : ghostPic(g, name, x, y, w * 0.86));
    if (ride) mark('helmet', 26, -26, 30, 30);
    if (boss) mark('photo_' + boss, 28, -26, 38, 38);
    if (night && colored) { g.fillStyle = '#ffe27a'; g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.arc(-26, -26, 11, 0.4, 4.6); g.quadraticCurveTo(-20, -28, -16, -21.6); g.closePath(); g.fill(); g.stroke(); }
    if (l.sky === 'rain' && colored) spriteFit(g, 'fx_drop', -27, -24, 20, 26);
    if (st) { stars(g, 0, 40, st, 25, 23); if (save.cosy[n - 1]) { box(g, 20, 8, 32, 28, 10, '#fffaf0', C.line, 2); teacup(g, 34, 24, 0.62); } }
  }
  daily(g, b, done) {
    const l = this.app.special(), lang = getLang(), w = b.w, h = b.h;
    card(g, -w / 2, -h / 2, w, h, 16, done ? '#e9dfc8' : '#fff0c4');
    const main = Object.keys(l.menu).sort((a, c) => l.menu[c] - l.menu[a])[0];
    if (!done && !this.app.calm) rays(g, -w / 2 + 40, 0, 34, this.now, '#ffdf7a', 10);
    spriteFit(g, 'hero_' + main, -w / 2 + 40, 0, 62, 58, done ? 0.7 : 1);
    write(g, t('map.daily'), 34, -22, 18, C.orangeDark, 'center', w - 84, 800);
    write(g, l.title[lang], 34, 1, 20, C.ink, 'center', w - 92, 800);
    write(g, done ? t('map.dailyDone') : t('map.dailyGift', { n: '+' + short(DAILY.gift) }), 34, 23, 18, C.inkSoft, 'center', w - 84, 700);
  }
  endless(g, b, free, key, best, art) {
    card(g, -b.w / 2, -b.h / 2, b.w, b.h, 16, free ? '#ffe9bb' : '#ddd2bc');
    spriteFit(g, art, -b.w / 2 + 34, 0, 52, 54, free ? 1 : 0.4);
    const under = free ? (best ? t('map.best', { n: short(best) }) : '') : t('map.after', { n: ENDLESS_AFTER });
    write(g, t(key), 28, under ? -11 : 0, 19, free ? C.ink : '#8d8069', 'center', b.w - 68, 800);
    write(g, under, 28, 13, 18, free ? C.inkSoft : '#8d8069', 'center', b.w - 74, 700);
  }
  small(g, b, art, label) { card(g, -b.w / 2, -b.h / 2, b.w, b.h, 16, '#ffe9bb'); spriteFit(g, art, 0, -11, 48, 48); write(g, label, 0, 25, 18, C.ink, 'center', b.w - 12, 800); }

  draw(g) {
    const { app, now } = this, { save } = app, page = this.page, place = page.place, lang = getLang(), total = starsOf(save);
    app.margins(g);
    worldTransform(g);
    // Pages slide past each other
    const q = this.slide ? ease.inOut(this.slide) : 0, shift = q * W * (this.dir || 1);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (q && this.from) g.drawImage(this.picture(this.from), shift - W * (this.dir || 1), 0, W, H);
    g.drawImage(this.picture(this.page), shift, 0, W, H);
    g.restore();
    const closed = levelOpen(save, page.from) !== 'open';
    if (closed) { g.globalAlpha = 0.34; g.fillStyle = '#b9b0a2'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    sign(g, W / 2, 52, pageName(page, lang), 36);
    // Stars of this place
    let have = 0; for (let n = page.from; n <= page.to; n++) have += save.stars[n - 1];
    box(g, W / 2 - 74, 86, 148, 36, 18, '#6b3a17', C.line, 3); spriteFit(g, 'star', W / 2 - 46, 103, 28, 28); write(g, t('map.stars', { a: have, b: page.count * 3 }), W / 2 + 14, 104, 20, '#fff', 'center', 84, 800);
    walletCard(g, save.money, 1236, 52);
    this.drawButtons(g);
    // You, waiting at the open level
    const n = nextLevel(save);
    if (n >= page.from && n <= page.to && !this.slide) { const [x, y] = this.spot(n), hop = app.calm ? 0 : Math.abs(Math.sin(now * 3.2)) * 7; const wake = n === this.show ? clamp((now - 0.9) / 0.3) : 1; if (wake > 0) spriteFit(g, levelAt(n).ride ? 'xeom_side' : 'chef', x, y - 72 - hop - (1 - wake) * 40, 80 * ease.back(wake), 74 * ease.back(wake)); }
    if (closed) this.closed(g, page, total);
    if (this.said && now - this.said.at < 1.6) { const [x, y] = this.spot(this.said.n) || [W / 2, H / 2]; const w = 370, k = ease.back(clamp((now - this.said.at) / 0.2)); g.save(); g.translate(clamp(x, w / 2 + 10, W - w / 2 - 10), y - 62); g.scale(k, k); box(g, -w / 2, -21, w, 42, 21, C.cream, C.line, 3); write(g, closed ? this.need(page, total) : t('level.closed'), 0, 0, 19, C.ink, 'center', w - 24, 800); g.restore(); }
    this.fx.drawParts(g, false);
  }
  need(page, total) { const before = PAGES[PAGES.indexOf(page) - 1]; return total < page.place.stars || !before ? many('map.need', Math.max(1, page.place.stars - total)) : t('map.first', { name: pageName(before, getLang()) }); }
  // A place for later: gray, its building in front, and what it takes
  closed(g, page, total) {
    const place = page.place, most = page.part ? 0 : place.stars;
    const w = 380, x = W / 2, y = 372;
    box(g, x - w / 2 + 2, y - 120, w, 252, 24, 'rgba(48,22,8,.3)', null); box(g, x - w / 2, y - 126, w, 252, 24, '#f1e9d8', C.line, 4);
    spriteFit(g, 'place_' + place.id, x, y - 38, 190, 150);
    if (most) {
    const q = clamp(total / most);
    box(g, x - 150, y + 48, 300, 24, 12, '#8d8069', C.line, 2.6); if (q > 0.04) box(g, x - 147, y + 51, 294 * q, 18, 9, '#f2b431', null);
    spriteFit(g, 'star', x + 146, y + 60, 44, 44); write(g, `${Math.min(total, most)}/${most}`, x - 4, y + 60, 18, '#fff', 'center', 0, 800, '#3a2215', 4);
    }
    write(g, this.need(page, total), x, y + (most ? 98 : 78), 21, C.ink, 'center', w - 40, 800);
  }
}

export function walletCard(g, amount, x, y) {
  const str = money(amount), w = Math.max(158, str.length * 13.4 + 66);
  hudCard(g, x - w / 2, y - 26, w, 52, 20);
  sprite(g, 'coin', x - w / 2 + 30, y, 1.14);
  write(g, str, x + 19, y, 25, C.ink, 'center', w - 68, 800);
}
