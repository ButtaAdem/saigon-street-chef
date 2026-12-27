// Draws what the kitchen rules say, and turns fingers into taps. It never decides anything about the game.
// Layers, far to near: street, people, stall, awning, tickets. scenery.js has the layers, crowd.js and seats.js the people, stations.js the food.
import { stage, W, H, worldTransform, pixelScale, finger } from './stage.js';
import { sprite, spriteFit, has, fitArt, castArt, piece } from './sprites.js';
import { C, write, pop, box, card, ring, bar, plate, icon, ease, clamp, mix, woodPlate } from './draw.js';
import { Fx, glow, shadow, edges, small } from './fx.js';
import { Hud, bubbleAt } from './hud.js';
import { Scenery } from './scenery.js';
import { Crowd } from './crowd.js';
import { Seats } from './seats.js';
import { Stations } from './stations.js';
import { Hints } from './hints.js';
import { Gear, ghost, ghostFood } from './gear.js';
import { Decor } from './decor.js';
import { Moments } from './moments.js';
import { SPOT, GRILL2, GRILL4, BREAD2, PHIN1, PHIN3, TABLE, STOOL, zonesFor, spotsFor, hitZone } from '../data/layout.js';
import { missing } from '../logic/orders.js';
import { cookState, burnWarning } from '../logic/cooking.js';
import { moodOf, targetOpensOn } from '../logic/kitchen.js';
import { t, money, num, getLang } from '../data/text.js';
import { short } from './short.js';

// Everything on the counter that gives way when you press it.
const PRESS = ['grill', 'phin0', 'pot', 'oven', 'jug', 'cane', 'noodles', 'beef', 'herbs', 'ice', 'milk', 'pork', 'bun', 'chop', 'rice', 'egg', 'shrimp', 'paper', 'chili', 'lime', 'pate', 'mayo', 'chalua', 'dochua', 'cucumber', 'cilantro', 'trash'];
// These are part of the stall picture itself. Their outline: a piece of the same shape, or corner points.
const IN_STALL = { pate: 'food_pate', mayo: 'food_mayo', chalua: 'food_chalua', dochua: 'food_dochua', cucumber: 'food_cucumber', cilantro: 'food_cilantro', trash: [962, 697, 1031, 696, 1037, 702, 1049, 731, 1046, 737, 1042, 737, 1039, 757, 979, 757, 975, 734, 965, 713] };
// A cloth lies over a whole station: whatever you tap there, the cloth moves.
const UNDER = { noodles: 'pot', beef: 'pot', herbs: 'pot', basket: 'pot', bowl0: 'pot', pork: 'grill', bun: 'grill', chop: 'grill', rice: 'grill', egg: 'grill', plate0: 'grill', grill0: 'grill', grill1: 'grill', milk: 'phin0', ice: 'phin0', shrimp: 'paper', mat0: 'paper' };
const PRESSED = [...PRESS, ...Object.keys(UNDER).filter(n => !PRESS.includes(n))];
const PART_ART = {
  beef: 'beef_slices', herbs: 'herb_pinch', bun: 'buncha_bun', shrimp: 'roll_shrimp', cilantro: 'fill_cilantro', chili: 'chili_bottle', lime: 'lime',
  pate: 'fill_pate', mayo: 'fill_mayo', chalua: 'fill_chalua', dochua: 'fill_dochua', cucumber: 'fill_cucumber', rice: 'tam_rice', egg: 'tam_egg',
};
const LOOSE = ['noodles', 'beef', 'herbs', 'ice'];
const FLY = 0.25, FLY_SIZE = { chili: 0.6, lime: 0.7 }, LIGHT = { herbs: 1, cilantro: 1, paper: 1 };
// Heavy things hardly move when you tap them. 1 = all the way down to 92%.
const WEIGHT = { pot: 0.35, basket: 0.7, oven: 0.75, trash: 0.7, jug: 0.8, ice: 0.8 };
const TAGS = [['station.pho', 199, 704, 3], ['station.grill', 575, 704, 7], ['station.banhmi', 834, 704, 1], ['station.drinks', 1238, 706, 2]];

// From the press: 92% at once, over to 105%, still again after 0.15 s.
export const SQUISH = 0.15;
export function springAt(age) {
  if (age >= SQUISH) return 1;
  const q = age / SQUISH;
  if (q < 0.2) return 0.92;
  if (q < 0.62) return 0.92 + 0.13 * ease.out((q - 0.2) / 0.42);
  return 1.05 - 0.05 * ease.inOut((q - 0.62) / 0.38);
}

export class KitchenView {
  constructor(app, k) {
    this.app = app;
    this.k = k;
    const level = k.level || {};
    this.fx = new Fx(app.calm);
    this.scenery = new Scenery(app, { place: level.place || 'alley', sky: k.endless ? 'night' : level.sky || (app.night ? 'night' : 'day'), season: app.season, bamboo: !!(app.save.decor && app.save.decor.bamboo) });
    this.night = this.scenery.night; this.rain = this.scenery.rain; this.season = app.season; this.catAt = -9;
    this.crowd = new Crowd(this);
    this.hud = new Hud(app, this);
    this.zones = zonesFor(k); this.sp = spotsFor(k);
    this.now = 0;
    this.pressed = {};            // spot -> when it was pressed
    this.landing = new WeakMap(); // dish -> { part: when it lands }
    this.dishes = {}; for (const d of ['pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia']) this.dishes[d] = 'dish_' + d;
    this.moods = k.seats.map(() => ({ mood: 'happy', since: -9, shake: -9, hop: -9, no: -9, joyAt: -9, lookAt: -9, lookTo: 0, slowAt: -9, money: -9, food: '', foodAt: -9 }));
    this.pointers = new Map();
    this.grab = null;             // a dish in your hand
    this.flips = k.grill.map(() => -9);
    this.readyAt = {}; this.showAt = {};
    this.wiggle = {};             // spot -> when it said no
    this.steamAt = 0;
    this.bubbles = Array.from({ length: 7 }, (_, i) => ({ x: 150.5 + ((i * 53) % 150), y: 482.5 + ((i * 29) % 26), t: 0.01 + i * 0.13 }));
    this.scale = 0;
    this.tick = 0;
    this.combo5 = -9; this.glowing = 0;
    this.hintFor = null; this.hintSince = 0;
    this.dark = 0;
    this.cuts = {};
    this.spots = {};
    this.names = {};
    for (const p of ['grill', 'bowl', 'bread', 'plate', 'tray', 'phin', 'mat', 'seat']) this.names[p] = [0, 1, 2, 3].map(i => p + i);
    this.finishedAt = -1; this.finished = new Set();
    this.corner = k.corner.grill; this.drink = k.corner.drink;
    this.phoOpen = k.targetOpen('noodles'); this.grillOpen = k.targetOpen('grill'); this.coffeeOpen = k.targetOpen('milk'); this.extrasOpen = k.targetOpen('chili');
    this.stool = (g, x) => this.spareStool(g, x); this.dress = (g, i) => this.dressTable(g, i); this.food = (g, i) => this.plates(g, i);
    this.startMoments();
    // Only today's guests get their pictures cut to size. Endless has everybody.
    castArt(k.endless ? null : new Set(k.queue.flatMap(c => { const who = c.reg || c.who; return who === 'mom' ? ['mom', 'kid'] : [who]; })));
    this.build();
  }
  level(id) { return (this.app.save.up && this.app.save.up[id]) || 0; }

  // ---- things made once, before the day starts

  build() {
    const px = pixelScale();
    this.scale = px;
    fitArt(px);
    this.placed = {}; this.leave = ''; this.after = false;
    this.scenery.build(px, g => this.fixedThings(g));
    this.makeCuts(px);
    this.hud.build(px);
  }

  // Everything that stands still on the counter, painted onto the stall once.
  fixedThings(g) {
    const k = this.k, open = name => k.targetOpen(name);
    if (!stage.small) write(g, t('station.trash'), 1007, 738, 13, '#fff4dc', 'center', 50, 800, '#2b3f33', 3);
    this.signs = [];
    if (has('food_noodles')) this.wash(g);
    this.paintGear(g);
    if (!has('gear_oven_1')) sprite(g, 'oven', ...SPOT.oven, 1);
    const covered = has('cover_pot'), put = (key, name, x, y, z, on) => (on ? this.set(g, key, name, x, y, z) : covered ? null : ghost(g, name, x, y, z, 0.6));
    if (this.corner === 'comtam') { this.set(g, 'chop', 'tub_chop', ...this.sp.chop, 0.86); this.set(g, 'egg', 'tub_egg', ...this.sp.egg, 0.86); this.riceTub(g); }
    else { put('pork', 'tub_pork', ...SPOT.pork, 0.92, this.grillOpen); put('bun', 'tub_bun', ...SPOT.bun, 0.92, open('bun')); }
    put('milk', 'milk_can', ...SPOT.milk, 1, this.coffeeOpen);
    put('shrimp', 'tub_shrimp', ...SPOT.shrimp, 1, open('paper')); put('paper', 'ricepaper_stack', ...SPOT.paper, 1, open('paper'));
    put('mat', 'mat', ...SPOT.mat0, 1, open('paper'));
    this.woodTray(g);
    if (!this.grillOpen && !covered) ghost(g, 'buncha_plate', ...SPOT.plate0, 0.8, 0.5);
    if (open('chili')) { this.set(g, 'chili', 'chili_bottle', ...SPOT.chili, 0.8); this.set(g, 'lime', 'lime', ...SPOT.lime, 1.1); }
    if (!this.coffeeOpen && !covered) ghost(g, 'glass_empty', ...PHIN1[0], 1, 0.5);
    this.paintLater(g);

    // Stations that come later: gray, with a small sign that says when
    if (!open('noodles')) this.signs.push(['noodles', 206, 618]);
    if (!this.grillOpen) this.signs.push(['pork', 576, 574]);
    if (this.drink === 'trada' && !open('jug')) this.signs.push(['jug', 1224, 534]);
    if (this.drink === 'nuocmia' && !open('cane')) this.signs.push(['cane', 1224, 534]);
    if (!this.coffeeOpen) this.signs.push(['milk', 1062, 556]);
    if (!open('paper') && !k.gone.has('paper')) this.signs.push(['paper', 1112, 640]);
    if (!k.boxes) for (const [name, x, y] of this.signs) { const n = targetOpensOn(name); if (n) this.sign(g, x, y, n); }
    // No signs in two players, the rows are cut right there. And none on a phone, nobody could read them.
    if (!k.boxes && !stage.small) for (const [key, x, y, day] of TAGS) {
      const label = t(key), w = Math.max(96, label.length * 9.4 + 26);
      if (k.endless || k.day >= day || !k.day) this.tag(g, label, x, y, w);
    }
  }

  // The bowls and the ice stand on the counter once they are open. The tubs are painted on, so a closed one is gray.
  wash(g) {
    for (const name of LOOSE) if (this.k.targetOpen(name)) {
      const p = piece('food_' + name); if (!p || !p.at) continue;
      shadow(g, p.at[0] + p.lw / 2 + 3, p.at[1] + p.lh - 7, p.lw * 0.44, 1);
      this.set(g, name, 'food_' + name, p.at[0] + p.lw * p.ax, p.at[1] + p.lh * p.ay);
    }
    for (const name of ['pate', 'mayo', 'chalua', 'dochua', 'cucumber', 'cilantro']) if (!this.k.targetOpen(name)) ghostFood(g, name, this.night);
  }

  // The wood tray for the drinks that are ready, lying on the steel counter.
  woodTray(g) { const p = piece('tray_wood'); if (p) sprite(g, 'tray_wood', p.at[0], p.at[1]); else box(g, 1216, 594, 115, 88, 12, '#e9bd7e'); }

  // Name of a station: a small wooden plate with two nails
  tag(g, label, x, y, w) {
    woodPlate(g, x - w / 2 - 6, y - 14, w + 12, 27, 9);
    write(g, label, x, y - 0.5, 15, '#fff6df', 'center', w - 14, 800, '#6b3a17', 3.6);
  }

  sign(g, x, y, day) {
    g.save();
    g.translate(x, y); g.rotate(-0.03);
    const w = stage.small ? 66 : 54;
    woodPlate(g, -w, -20, w * 2, 38, 11, false);
    if (has('lock')) spriteFit(g, 'lock', 21 - w, -2, 23, 25); else ring(g, 23 - w, -1, 8, C.gold, C.line, 2);
    write(g, t('level.n', { n: day }), 13, -0.5, 17, '#fff6df', 'center', w * 2 - 46, 800, '#6b3a17', 3.8);
    g.restore();
  }


  spareStool(g, x) { if (has('stool_red')) sprite(g, 'stool_red', x, 427); else if (this.cuts.stool) g.drawImage(this.cuts.stool, x - 32, 362, 64, 66); }
  makeCuts(px) {
    // A spare stool for the kid, cut from the street.
    if (!has('stool_red')) {
      const st = this.cuts.stool || (this.cuts.stool = document.createElement('canvas'));
      st.width = Math.ceil(64 * px); st.height = Math.ceil(66 * px);
      const sg = st.getContext('2d');
      sg.setTransform(px, 0, 0, px, -884 * px, -362 * px);
      sg.beginPath(); sg.moveTo(895, 366); sg.lineTo(934, 366); sg.lineTo(938, 374); sg.lineTo(943, 425); sg.lineTo(889, 425); sg.lineTo(892, 374); sg.closePath(); sg.clip();
      sg.drawImage(this.scenery.street, 0, 0, W, 440);
    }
    for (const name of PRESS) this.makeCut(name, px);
    for (const name in UNDER) { const cloth = this.placed[UNDER[name]]; if (cloth && cloth.art.startsWith('cover_')) this.cuts[name] = this.cuts[UNDER[name]]; else if (this.cuts[name] && this.cuts[name].name !== name) this.cuts[name] = null; }
  }
  // For one thing: the counter without it, and what stands in front of it. All of it on whole pixels, so nothing around it moves when you press.
  makeCut(name, px) {
    const at = this.placed[name], shape = at ? null : IN_STALL[name], c = this.cuts[name] && this.cuts[name].name === name ? this.cuts[name] : (this.cuts[name] = { name, bare: document.createElement('canvas'), own: null, front: null });
    c.on = false; if (name === 'grill' && at && !at.art.startsWith('cover_') || !at && !shape || !this.scenery.layers) return;
    const p = at ? piece(at.art) : typeof shape === 'string' ? piece(shape) : null; if (!p && !Array.isArray(shape)) return;
    let x0, y0, x1, y1;
    if (at) { x0 = at.x - p.lw * p.ax * at.z; y0 = at.y - p.lh * p.ay * at.z; x1 = x0 + p.lw * at.z; y1 = y0 + p.lh * at.z; }
    else if (p) { x0 = p.at[0]; y0 = p.at[1]; x1 = x0 + p.lw; y1 = y0 + p.lh; }
    else { x0 = 960; y0 = 694; x1 = 1052; y1 = H; }
    const X = Math.max(0, Math.floor((x0 - 9) * px)), Y = Math.max(0, Math.floor((y0 - 9) * px)), w = Math.ceil((x1 + 9) * px) - X, h = Math.min(Math.ceil((y1 + 9) * px), Math.ceil(H * px)) - Y;
    const fresh = o => { o.width = w; o.height = h; const g = o.getContext('2d'); g.setTransform(px, 0, 0, px, -X, -Y); g.imageSmoothingQuality = 'high'; return g; }, plain = (g, img, dy = 0) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, -X, -Y + dy); g.restore(); };
    Object.assign(c, { on: true, at, X, Y, w, h, mid: (x0 + x1) / 2, foot: Math.min(y1, H) });
    let g = fresh(c.bare);
    if (at) {
      this.scenery.base(g); this.leave = name; this.fixedThings(g);
      // Something painted later that reaches into this box goes back on top
      const later = Object.values(this.placed), mine = later.indexOf(at); let hit = TAGS.some(t => t[1] + 70 > x0 && t[1] - 70 < x1 && t[2] + 16 > y0 && t[2] - 34 < y1);
      for (let i = mine + 1; i < later.length && !hit; i++) { const o = later[i], q = piece(o.art); if (q && o.x - q.lw * q.ax * o.z < x1 && o.x + q.lw * (1 - q.ax) * o.z > x0 && o.y - q.lh * q.ay * o.z < y1 && o.y + q.lh * (1 - q.ay) * o.z > y0) hit = true; }
      if (hit) { c.front = c.front || document.createElement('canvas'); g = fresh(c.front); this.after = true; g.save(); g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); this.fixedThings(g); if (this.after) g.restore(); this.after = false; } else c.front = null;
      this.leave = '';
    } else {
      // No picture of the counter behind it: the few pixels that show for a moment come from right above it
      const outline = q => { q.globalCompositeOperation = 'destination-in'; if (p) q.drawImage(p.img, p.x, p.y, p.w, p.h, p.at[0], p.at[1], p.lw, p.lh); else { q.beginPath(); for (let i = 0; i < shape.length; i += 2) q.lineTo(shape[i], shape[i + 1]); q.closePath(); q.fill(); } q.globalCompositeOperation = 'source-over'; };
      const stall = this.scenery.stall, own = c.own = c.own || document.createElement('canvas'), q = fresh(own);
      plain(q, stall, Math.round(8 * px)); outline(q); plain(g, stall); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(own, 0, 0);
      plain(fresh(own), stall); outline(own.getContext('2d'));
    }
  }
  // Puts one thing on the stall and remembers where. While makeCut() asks, this one is left out, or only what comes after it gets painted.
  set(g, name, art, x, y, z = 1) {
    const o = this.placed[name] || (this.placed[name] = {}); o.art = art; o.x = x; o.y = y; o.z = z;
    if (this.leave === name) { if (this.after) { this.after = false; g.restore(); } return; }
    sprite(g, art, x, y, z);
  }

  relabel() { this.build(); this.sayAgain(); }

  // ---- what the rules tell us

  spotOf(slot) { return this.spots[slot] || (this.spots[slot] = this.findSpot(slot)); }
  findSpot(slot) {
    const k = this.k, m = /^([a-z]+)(\d)$/.exec(slot);
    if (m) {
      const i = +m[2];
      if (m[1] === 'grill') return (k.grill.length > 2 ? GRILL4 : GRILL2)[i];
      if (m[1] === 'bread' && k.breads.length > 1) return BREAD2[i];
      if (m[1] === 'phin') return (k.phins.length > 1 ? PHIN3 : PHIN1)[i];
    }
    return this.sp[slot] || [W / 2, H / 2];
  }

  // The part shows up when it lands, not when you tap.
  land(slot, part, wait) {
    const d = this.k.dishAt(slot);
    if (!d) return;
    let m = this.landing.get(d);
    if (!m) this.landing.set(d, m = { born: this.now });
    m[part] = this.now + wait;
  }
  // 0 = still in the air, 0 to 1 = bouncing, 1 = rests
  landed(d, part) {
    const m = this.landing.get(d), at = m ? m[part] : undefined;
    if (at === undefined || this.now - at > 0.18) return 1;
    return this.now < at ? 0 : Math.max(0.001, (this.now - at) / 0.18);
  }

  // Every event has a size. Small ones stay small, so the big ones feel big.
  on(e) {
    const { fx, now } = this, snd = this.app.sound;
    switch (e.type) {
      case 'coming': break;
      case 'arrive': {
        const m = this.moods[e.seat];
        m.mood = 'happy'; m.since = now; m.shake = m.hop = m.no = m.joyAt = m.lookAt = m.slowAt = m.foodAt = -9; m.food = '';
        this.crowd.arrive(e, e.id ?? this.k.seats[e.seat].id);
        snd.play('hello');
        this.hud.arrive(e.seat); this.chat(e);
        if (this.k.seats[e.seat].boss) fx.pop(t('reg.' + e.reg) + '!', W / 2, 250, 36, 'red', 1.5);
        break;
      }
      case 'mood': {
        const m = this.moods[e.seat];
        m.mood = e.mood; m.since = now; m.hop = now;
        if (e.mood === 'worried') { m.slowAt = now - 0.4; snd.play('hmm'); }
        if (e.mood === 'angry') { m.shake = now; snd.play('grumble'); this.mark('fx_anger', e.seat); }
        break;
      }
      case 'start': return this.started(e);
      case 'plated': return this.plated(e);
      case 'add': return this.added(e);
      case 'flip': {
        const [x, y] = this.spotOf(e.at);
        this.flips[+e.at.slice(5)] = now;
        snd.play('flip');
        fx.puff(x, y, 5, '#ffd9a0'); for (let i = 0; i < 4; i++) fx.ember(x + (i - 1.5) * 8, y);
        this.say(e.quality, x, y - 40);
        break;
      }
      case 'cook': {
        const [x, y] = this.spotOf(e.at);
        // Ready: one jump, one glint, one ding
        if (e.state === 'perfect') { this.readyAt[e.at] = now; snd.play('ready'); fx.glint(x + 14, y - 18, 24); }
        if (e.state === 'burnt') { snd.play('trombone'); snd.play('burnt'); for (let i = 0; i < 7; i++) fx.smoke(x + (Math.random() - 0.5) * 34, y - 8, 16, true); fx.part('art', x, y - 22, 0, -46, 1.2, 1.5, '', 'fx_smokeface'); }
        break;
      }
      case 'drip': snd.play('click'); break;
      case 'dripped': { const [x, y] = this.spotOf(e.at); this.readyAt[e.at] = now; snd.play('ready'); fx.glint(x + 12, y - 40, 22); break; }
      case 'roll': {
        const [x, y] = SPOT.mat0;
        snd.play(e.done ? 'pop' : 'swish');
        this.rollAt = now;
        if (e.done) { this.land('mat0', 'self', 0); fx.puff(x, y, 8); fx.sparkle(x, y - 10, 5); fx.pop(t('pop.perfect'), x, y - 46, 21); }
        break;
      }
      case 'ladle': snd.play(e.at === 'cane' ? 'press' : 'pour'); break;
      case 'select': if (e.slot) snd.play('pick'); break;
      case 'served': return this.served(e);
      case 'wrong': {
        const [x, y] = this.spotOf(e.slot), m = this.moods[e.seat], d = this.k.dishAt(e.slot), T = TABLE[e.seat], X = SPOT['seat' + e.seat][0];
        m.shake = now; m.no = now + 0.2;
        snd.play('uhuh');
        // Goes there, slides back home
        if (d) { fx.fly('dish_' + d.kind, x, y, T[0], T[1] - 20, 0.22, 60, 0.9, 0.7, 0, (a, b) => fx.fly('dish_' + d.kind, T[0], T[1] - 20, x, y, 0.28, 34, 0.7, 0.9)); this.hideUntil = { slot: e.slot, t: now + 0.5 }; }
        fx.part('mark', X + (e.seat === 3 ? -10 : 10), 222, 0, 0, 0.8, 0.95, '', 'cross');
        break;
      }
      case 'moneyOut': {
        const c = this.k.seats[e.seat], score = e.score ?? (c && c.score) ?? 100;
        snd.play('cashout'); this.moods[e.seat].money = now;
        this.crowd.rise(e.seat, e.id ?? c.id, e.reg || (c && c.reg) || e.who || c.who, score, false);
        break;
      }
      case 'collect': this.collected(e); break;
      case 'walkout': {
        const m = this.moods[e.seat], c = this.k.seats[e.seat], B = bubbleAt(this.k.seats.length, e.seat);
        m.shake = now;
        snd.play('walkout');
        fx.pop(t('no.walkout'), B[0] + B[2] * 52, 226, 23, 'red', 1.1);
        this.hud.leave(e.seat);
        this.crowd.rise(e.seat, e.id ?? c.id, e.reg || e.who, 0, true);
        for (let i = 0; i < this.moods.length; i++) if (i !== e.seat) { this.moods[i].lookAt = now + 0.1; this.moods[i].lookTo = e.seat; }
        break;
      }
      case 'trash': {
        const [x, y] = e.from === 'bread' ? SPOT.oven : this.spotOf(e.from);
        const art = e.what === 'bread' ? 'bread_burnt' : e.what === 'pork' ? 'patty_burnt' : e.what === 'chop' ? 'chop_burnt' : 'dish_' + e.what;
        fx.fly(art, x, y, SPOT.trash[0], SPOT.trash[1] - 14, 0.34, 110, 0.9, 0.4, 0, (a, b) => { snd.play('trash'); fx.puff(SPOT.trash[0], SPOT.trash[1] - 14, 6, '#d8cbb6'); this.pressed.trash = this.now; }, 3);
        if (e.cost > 0) fx.pop('-' + short(e.cost), SPOT.trash[0], SPOT.trash[1] - 18, 21, 'cost', 1.15, 0, 26);
        this.hud.owe(-e.cost, 0);
        break;
      }
      case 'no': return this.said(e);
      case 'comboEnd': snd.play('comboEnd'); this.hud.comboEnd(e.combo); break;
      case 'boost': snd.play('boost'); fx.pop(t('boost.' + e.name) + '!', W / 2, 250, 38, 'gold', 1.3); this.boostAt = now; break;
      case 'boostEnd': snd.play('click'); break;
      case 'goal': break;              // the star lights up when the bar gets there
      case 'regular': this.regular(e); break;
      case 'closing': fx.pop(t('pop.closing'), W / 2, 260, 38, 'red', 1.6); snd.play('bell'); break;
      case 'over': break;              // the sign turns around, see moments.js
    }
  }

  // ---- little answers from the street
  mark(name, seat) { const x = STOOL[seat] + (seat === 3 ? 34 : -34); this.fx.part('mark', x, 232, 0, -8, 0.9, 1.1, '', name); }
  dust(x, y, n) { this.fx.dust(x, y, n); }
  sitDown(x, kid) { this.fx.dust(x - 12, 425, 1); this.fx.dust(x + 12, 425, 1); if (!kid) this.app.sound.play('hop'); }
  cheered(p) { this.love(p.x + p.dir * 20, 196, 1.15); this.app.sound.play('mmm'); if (p.score >= 95) this.love(p.x - p.dir * 26, 210, 0.9); }
  // A heart goes up over the head. While a friend talks up there it stays lower, next to the face, so it covers no word.
  love(x, y, size) { const f = this.friend, a = f && f.at > 0 ? this.now - f.at : 99, talks = a > -1.2 && a < f.life; this.fx.part('art', talks ? x + (x < W / 2 ? 44 : -44) * (size > 1 ? 1 : -1) : x, talks ? 250 : y, 0, talks ? -18 : -52, 1.1, talks ? size * 0.8 : size, '', 'fx_heart'); }
  stomped(p) { p.step++; this.app.sound.play('stomp'); if (p.step % 2) this.fx.part('mark', p.x - p.dir * 22, 206, p.dir * 150, -10, 0.5, 1.1, '', 'fx_anger'); }
  flashAt(p) { this.fx.part('flash', p.x + p.face * 42 * 0.9, p.y - 152 * 0.9, 0, 0, 0.26, 46); this.app.sound.play('camera'); }

  started(e) {
    const { fx } = this, snd = this.app.sound, from = e.from === 'bread' ? [SPOT.oven[0] - 6, SPOT.oven[1] - 60] : this.sp[e.from], to = this.spotOf(e.to);
    const art = { noodles: 'noodle_clump', bread: 'bread_whole', pork: +e.to.slice(-1) % 2 ? 'patty_raw' : 'skewer_raw', chop: 'chop_raw', paper: 'ricepaper', milk: 'glass_milk' }[e.from];
    snd.play({ noodles: 'splash', bread: 'click', pork: 'sizzle', chop: 'sizzle', paper: 'splash', milk: 'pour' }[e.from]);
    this.showAt[e.to] = this.now + FLY; this.readyAt[e.to] = -9;
    fx.fly(art, from[0], from[1], to[0], to[1], FLY, 64, 0.8, 1, 0, () => {
      const [x, y] = to; snd.play('land'); this.wobble(e.to);
      if (e.from === 'noodles') { for (let i = 0; i < 6; i++) fx.part('dot', x, y, (Math.random() - 0.5) * 120, -70 - Math.random() * 60, 0.35, 3.4, '#fff3cf'); }
      else if (e.from === 'pork' || e.from === 'chop') { for (let i = 0; i < 3; i++) fx.smoke(x, y, 11); fx.ember(x, y); fx.ember(x + 8, y); fx.ember(x - 6, y); }
      else fx.puff(x, y, 5);
    }, 0, LIGHT[e.from] ? 'light' : '');
  }
  // A thing that just landed gives a little, without a tap
  wobble(slot) { this.pressed[slot] = this.now; }

  plated(e) {
    const { fx } = this, from = this.spotOf(e.from), to = this.spotOf(e.to), snd = this.app.sound;
    const kind = e.to.replace(/\d/, ''), drink = e.from === 'jug' ? 'dish_trada' : e.from === 'cane' ? 'dish_nuocmia' : 'glass_coffee';
    const art = { bowl: 'noodle_clump', bread: 'bread_toasted', plate: this.corner === 'comtam' ? 'chop_cooked' : 'buncha_pork', tray: drink }[kind];
    this.land(e.to, 'self', FLY);
    snd.play({ bowl: 'splash', bread: 'crunch', plate: 'plop', tray: e.from === 'phin' || drink === 'glass_coffee' ? 'ice' : 'pour' }[kind]);
    fx.fly(art, from[0], from[1], to[0], to[1], FLY, 60, 1, 1, 0, () => { fx.puff(to[0], to[1], 6); snd.play('land'); });
    if (e.quality !== 'good' || kind !== 'tray' || e.from === 'cane') this.say(e.quality, to[0], to[1] - 48);
  }

  added(e) {
    const from = this.sp[e.from] || SPOT.pot, to = this.spotOf(e.to), { fx } = this;
    if (e.part === 'broth') {
      this.land(e.to, 'broth', 0);
      this.say(e.how, to[0], to[1] - 48);
      this.app.sound.play(e.how === 'good' ? 'plop' : 'splash');
      return;
    }
    this.land(e.to, e.part, FLY);
    const n = this.k.dishAt(e.to);
    this.app.sound.play('add', n ? n.parts.length : 0);
    let art = PART_ART[e.part];
    if (e.to.startsWith('mat')) art = { bun: 'roll_bun', cilantro: 'roll_lettuce', shrimp: 'roll_shrimp' }[e.part];
    if (e.to.startsWith('plate') && e.part === 'herbs') art = 'buncha_herbs';
    if (e.to.startsWith('plate') && e.part === 'dochua') art = 'tam_pickle';
    const s = FLY_SIZE[e.part] || 1;
    fx.fly(art, from[0], from[1], to[0], to[1], FLY, 62, 0.8 * s, s, 0, () => { this.app.sound.play('land'); if (LIGHT[e.part]) fx.puff(to[0], to[1], 3, '#a9d870'); }, 0, LIGHT[e.part] ? 'light' : '');
  }

  // The moment it is all about: the dish flies, the stamp comes down, everybody looks.
  served(e) {
    const { fx, now } = this, snd = this.app.sound, from = this.spotOf(e.slot), T = TABLE[e.seat], m = this.moods[e.seat];
    const score = e.score ?? Math.round(e.acc * 100), stamp = e.stamp || (score >= 95 ? 'perfect' : score >= 80 ? 'ngon' : score >= 60 ? 'ok' : 'hmm');
    const art = this.servedArt(e.kind);
    fx.fly(art.name, from[0], from[1] + 20, T[0], T[1] + 23, FLY, 84, art.s * 1.5, art.s, 0, () => { snd.play('plop'); fx.puff(T[0], T[1] - 6, 5); if (score >= 80) for (let i = 0; i < 3; i++) fx.steam(T[0] - 8 + i * 8, T[1] - 20, 9, 26); });
    m.shake = -9; m.food = e.kind; m.foodAt = now + FLY; m.slowAt = now;
    if (score >= 80) m.joyAt = now + FLY * 0.8; else m.hop = now + FLY;
    snd.play('served', e.combo);
    const B = bubbleAt(this.k.seats.length, e.seat), x = B[0] + B[2] * 66, big = stamp === 'perfect';
    fx.stamp(t('stamp.' + stamp), stamp, x, 222, this.folded ? 0.72 : 0.92, 0.16, s => {
      snd.play('stamp');
      if (big) { fx.sparkle(s.x, s.y, 9, 120); fx.shake(2.4, 0.16); } else if (stamp === 'ngon') fx.sparkle(s.x, s.y, 4, 90);
    });
    if (e.fav) this.love(x + 40, 200, 1.1);
    for (let i = 0; i < this.moods.length; i++) if (i !== e.seat) { this.moods[i].lookAt = now + 0.06 + i * 0.05; this.moods[i].lookTo = e.seat; }
    this.hud.served(e);
    if (e.combo >= 5) { this.combo5 = now; fx.shake(3.5, 0.3); }
    if (e.done) this.hud.leave(e.seat, 0.25);
  }

  // Coins jump off the table, one by one to the bar. The bar goes up with each.
  collected(e) {
    const { fx } = this, T = TABLE[e.seat], n = Math.max(3, Math.min(6, 3 + Math.floor(e.amount / 45000))), snd = this.app.sound, hud = this.hud;
    const each = Math.round(e.amount / n);
    for (let i = 0; i < n; i++) {
      const share = i === n - 1 ? e.amount - each * (n - 1) : each;
      fx.fly('coin', T[0] + (i % 3) * 9 - 9, T[1] - 8 - (i % 2) * 7, hud.coinX, hud.coinY, 0.42, 70 + (i % 3) * 26, 0.95, 0.72, i * 0.07, () => { hud.coin(share); snd.play('coin', i); }, 0, 'coin');
    }
    hud.expect(e.amount);
    if (e.amount > 0) fx.pop('+' + short(e.amount), T[0], T[1] + 36, 25, 'gold', 1.1, 0, 14);
  }

  say(how, x, y) {
    const fx = this.fx;
    if (how === 'good') { fx.pop(t('pop.perfect'), x, y, 21, 'gold', 0.9); fx.sparkle(x, y + 20, 4); this.app.sound.play('perfect'); }
    else fx.pop(t('pop.' + how), x, y, 20, 'red', 1);
  }

  said(e) {
    const name = e.target.replace(/\d/, '');
    this.wiggle[e.target] = this.now;
    if (e.why === 'poke' || (e.why === 'nothing' && QUIET[name])) { this.app.sound.play('tick'); return; }
    this.app.sound.play('no');
    const [x, y] = this.spotOf(e.target);
    this.fx.pop(e.why === 'locked' ? t('level.n', { n: targetOpensOn(e.target) }) : t('no.' + e.why), clamp(x, 90, W - 90), y - 40, 19, 'white', 0.9);
  }


  // ---- fingers

  down(x, y, id) {
    if (this.hud.down(x, y, id)) return;
    const k = this.k;
    if (k.over) return;
    const roll = this.rollButton();
    if (roll && Math.abs(x - roll.x) < roll.w / 2 && Math.abs(y - roll.y) < roll.h / 2) { this.press('mat0'); k.tap('mat0'); return; }
    const spot = this.onFullRoll(x, y) ? 'mat0' : hitZone(this.zones, x, y);
    if (!this.folded && this.tapCat(x, y)) return;
    if (!spot) return;
    this.press(spot);
    const p = { id, spot, x, y, x0: x, y0: y, moved: false, mode: '' };
    this.pointers.set(id, p);
    const m = /^(bowl|bread|plate|tray|mat|phin)(\d)$/.exec(spot);
    const d = m && k.dishAt(spot);
    if (spot === 'pot' || spot === 'basket' || spot === 'cane') { p.mode = 'pot'; k.press(spot); }
    else if (spot === 'mat0' && d && !d.rolled) p.mode = 'swipe';
    else if (d && m[1] !== 'phin') { p.mode = 'dish'; this.app.sound.play('pick'); }
    else if (spot.startsWith('seat')) { p.mode = 'seat'; k.tap(spot); }
    else k.tap(spot);
  }

  // A roll that is ready to be rolled owns the whole mat, right up to its edges.
  onFullRoll(x, y) {
    const d = this.k.mats[0];
    return !!d && !d.rolled && d.parts.length >= 3 && x > 1016 && x < 1144 && y > 562 && y < 694;
  }

  move(x, y, id) {
    const p = this.pointers.get(id), k = this.k;
    if (!p) return;
    const far = Math.hypot(x - p.x0, y - p.y0);
    p.x = x; p.y = y;
    if (p.mode === 'dish' && !p.moved && far > 14) {
      p.moved = true;
      if (k.dishAt(p.spot)) this.grab = p; else p.mode = '';
    }
    if (p.mode === 'swipe' && Math.abs(x - p.x0) + Math.abs(y - p.y0) > 34) { k.swipe(p.spot); p.x0 = x; p.y0 = y; p.moved = true; }
    // Slide over money to take all of it.
    if (p.mode === 'seat' || p.mode === '') {
      const over = hitZone(this.zones, x, y, 0);
      if (over && over.startsWith('seat')) { const c = k.seats[+over[4]]; if (c && c.state === 'money') { this.press(over); k.tap(over); } }
    }
  }

  up(x, y, id) {
    this.hud.up(id);
    const p = this.pointers.get(id), k = this.k;
    if (!p) return;
    this.pointers.delete(id);
    if (this.now - this.pressed[p.spot] > SQUISH * 0.2) this.pressed[p.spot] = this.now - SQUISH * 0.2;      // held down: springs back when you let go
    if (p.mode === 'pot') k.release();
    else if (p.mode === 'dish') {
      if (!p.moved) k.tap(p.spot);
      else {
        const over = hitZone(this.zones, x, y);
        if (over && (over === 'trash' || over.startsWith('seat'))) k.drop(p.spot, over);
      }
    } else if (p.mode === 'swipe' && !p.moved) k.tap(p.spot);
    if (this.grab === p) this.grab = null;
  }

  // Pause, or the phone took the finger away: let go of everything, without spoiling a pour.
  cancel() { this.k.keepPour(); this.pointers.clear(); this.grab = null; }

  press(spot) { this.pressed[spot] = this.now; this.app.sound.play('tap'); }


  // Squish: 92% in the next picture, over to 105%, still again after 0.15 s. Heavy things only give a little.
  squish(spot) {
    const at = this.pressed[spot];
    if (at === undefined) return 1;
    const age = this.now - at, heavy = WEIGHT[spot] || 1;
    if (this.pointers.size && age < 3) for (const p of this.pointers.values()) if (p.spot === spot && !p.moved) return 1 - 0.08 * heavy;
    return age >= SQUISH ? 1 : 1 + (springAt(age) - 1) * heavy;
  }

  nudge(spot) { const at = this.wiggle[spot], k = at === undefined ? 1 : (this.now - at) / 0.3; return k >= 1 ? 0 : Math.sin(k * 26) * 4 * (1 - k); }

  rollButton() {
    const d = this.k.mats[0];
    if (!d || d.rolled || d.parts.length < 3) return null;
    const h = Math.max(42, Math.min(finger(), 90)), w = Math.max(92, h * 1.3);
    return { x: 1098, y: Math.min(702, H - h / 2 - 8), w, h };
  }


  // ---- every picture

  update(dt) {
    this.now += dt;
    const { k, fx, now } = this;
    if (this.scale !== pixelScale()) this.build();
    fx.update(dt);
    if (!this.folded) { this.hud.update(dt); this.scenery.update(dt); this.crowd.update(dt, stage.left, stage.right); }
    for (let i = 0; i < this.bubbles.length; i++) { const b = this.bubbles[i]; b.t += dt * (1.1 + (k.basket ? 0.7 : 0)); if (b.t > 1) { b.t = 0; b.x = 148 + Math.random() * 152; b.y = 478 + Math.random() * 30; } }
    this.steamAt -= dt;
    if (this.steamAt <= 0) this.steaming();
    this.warn(dt);
    let meat = 0, waiting = 0;
    for (let i = 0; i < k.grill.length; i++) if (k.grill[i]) meat++;
    for (let i = 0; i < k.seats.length; i++) if (k.seats[i] && k.seats[i].state === 'waiting') waiting++;
    if (this.rain) this.app.sound.rain(0.5);
    this.app.sound.sizzle(meat / 4, this.phoOpen ? 0.4 + (k.basket ? 0.5 : 0) : 0);
    this.app.music.heat(waiting / k.seats.length, k.combo);
    this.glowing += ((k.combo >= 3 ? (k.combo - 1) / 4 : 0) - this.glowing) * Math.min(1, dt * 6);
    this.updateHint(dt);
  }
  steaming() {
    const { k, fx } = this;
    this.steamAt = 0.2;
    if (this.phoOpen) fx.steam(170 + Math.random() * 110, 462, 15, 40);
    for (let i = 0; i < k.grill.length; i++) if (k.grill[i]) {
      const at = this.spotOf(this.names.grill[i]), x = at[0], y = at[1], hot = burnWarning(k.grill[i].cook);
      if (Math.random() < 0.6) fx.smoke(x, y - 26, 10 + hot * 4, hot > 0.25); if (Math.random() < 0.3) fx.ember(x, y);
    }
    if (k.oven) { const hot = burnWarning(k.oven); if (hot > 0.2) fx.smoke(SPOT.oven[0], SPOT.oven[1] - 40, 11, true); else if (Math.random() < 0.4) fx.steam(SPOT.oven[0], SPOT.oven[1] - 40, 8, 26); }
    for (let i = 0; i < k.bowls.length; i++) { const b = k.bowls[i]; if (b && b.parts.includes('broth') && Math.random() < 0.7) { const at = this.spotOf(this.names.bowl[i]), x = at[0], y = at[1]; fx.steam(x, y - 14, 10, 26); } }
    for (let i = 0; i < k.seats.length; i++) { const c = k.seats[i]; if (c && c.state === 'eating' && Math.random() < 0.8) fx.steam(TABLE[i][0] - 4, TABLE[i][1] - 22, 8, 26); }
  }

  // The burn warning ticks faster and faster.
  warn(dt) {
    const k = this.k;
    let worst = 0;
    if (k.basket) worst = Math.max(worst, burnWarning(k.basket));
    if (k.oven) worst = Math.max(worst, burnWarning(k.oven));
    for (let i = 0; i < k.grill.length; i++) if (k.grill[i]) worst = Math.max(worst, burnWarning(k.grill[i].cook));
    if (worst > 0 && worst < 1) {
      this.tick -= dt;
      if (this.tick <= 0) { this.tick = mix(0.3, 0.09, worst); this.app.sound.play('warn', worst); }
    } else this.tick = 0;
  }

  draw(g) {
    const { k, fx, now, scenery: sc, crowd } = this, px = pixelScale();
    if (this.scale !== px) this.build();
    this.app.margins(g);
    // Shake moves every layer by the same whole pixels
    const sx = Math.round(fx.shakeX * px), sy = Math.round(fx.shakeY * px), ox = Math.round(stage.ox * stage.dpr) + sx, oy = Math.round(stage.oy * stage.dpr) + sy;
    sc.drawStreet(g, ox, oy);
    worldTransform(g, fx.shakeX, fx.shakeY);
    g.save();
    g.beginPath(); g.rect(0, 0, W, H); g.clip();
    // People on the street
    sc.drawLife(g);
    this.drawFar(g);
    this.shadows(g);
    crowd.drawBack(g);
    fx.drawDust(g);
    sc.drawFurniture(g);
    this.drawNear(g);
    this.drawSeats(g);
    sc.drawAir(g);
    // The stall in front of them
    sc.drawAwning(g, ox, oy);
    sc.drawStall(g, ox, oy);
    this.drawPainted(g, ox, oy);
    worldTransform(g, fx.shakeX, fx.shakeY);
    this.drawHanging(g);
    this.drawLedge(g);
    // Bubbles go over everyone, so nobody's helmet hides what the neighbor wants
    for (let i = 0; i < k.seats.length; i++) { const c = k.seats[i], age = c ? c.age / 60 : 0; if (c && c.state === 'waiting' && age > 0.22) { const dx = Math.round(this.crowd.away(i)) | 0; if (dx > 130 || dx < -130) continue; if (dx) g.translate(dx, 0); this.hud.bubble(g, i, c, clamp((age - 0.22) / 0.2), moodOf(c), now); if (dx) g.translate(-dx, 0); } }
    this.drawFriend(g);
    this.drawGear(g);
    this.drawHeat(g);
    fx.drawParts(g, true);
    this.drawPho(g);
    this.drawGrill(g);
    this.drawBanhmi(g);
    this.drawDrinks(g);
    this.drawCane(g);
    this.drawRolls(g);
    this.drawTrash(g);
    this.drawPicked(g);
    this.drawBars(g);
    if (this.glowing > 0.02) edges(g, 0, 0, W, H, this.glowing * (this.app.calm ? 0.4 : 0.42 + 0.14 * Math.sin(now * 5)), k.combo >= 5);
    g.restore();
    this.hud.draw(g);
    this.drawDark(g);
    fx.drawFlies(g);
    fx.drawParts(g, false);
    fx.drawPops(g);
    this.drawGrab(g);
    this.drawHint(g);
    this.drawSign(g);
    this.drawBadge(g);
  }

  // Two players: only the counter, inside a window that is cut out already
  drawCounter(g) {
    const sc = this.scenery, ox = Math.round(stage.ox * stage.dpr), oy = Math.round(stage.oy * stage.dpr);
    if (this.scale !== pixelScale()) this.build();
    sc.drawStreet(g, ox, oy); worldTransform(g); sc.drawFurniture(g); sc.drawStall(g, ox, oy); this.drawPainted(g, ox, oy); worldTransform(g);
    this.drawGear(g); this.drawHeat(g); this.drawPho(g); this.drawGrill(g); this.drawBanhmi(g); this.drawDrinks(g); this.drawCane(g); this.drawRolls(g);
    this.drawTrash(g); this.drawPicked(g); this.drawBars(g);
  }

  // Soft shadows under everybody who stands
  shadows(g) { this.crowd.shadows(g, SHADOW); }

  shownYet(slot) { const at = this.showAt[slot]; return at === undefined || this.now >= at; }
  // Which dishes are done, worked out again only when something changed.
  isDone(d) {
    const k = this.k;
    if (this.finishedAt !== k.version) {
      this.finishedAt = k.version;
      this.finished.clear();
      for (const list of [k.bowls, k.breads, k.plates, k.mats, k.tray]) for (const x of list) if (x && k.finished(x)) this.finished.add(x);
    }
    return this.finished.has(d);
  }
  hidden(slot) { return (this.hideUntil && this.hideUntil.slot === slot && this.now < this.hideUntil.t) || (this.grab && this.grab.spot === slot); }

  // What you press right now gives way. First the counter without it, then only the thing itself, squashed towards its foot, then what stands in front.
  drawPainted(g, ox, oy) {
    for (let i = 0; i < PRESSED.length; i++) {
      const name = PRESSED[i];
      if (this.pressed[name] === undefined && this.wiggle[name] === undefined) continue;
      const s = this.squish(name), n = this.nudge(name), c = this.cuts[name];
      if (s === 1 && !n || !c || !c.on) continue;
      const px = this.scale;
      g.save(); g.setTransform(1, 0, 0, 1, ox, oy); g.beginPath(); g.rect(0, 0, Math.round(W * px), Math.round(H * px)); g.clip(); g.drawImage(c.bare, c.X, c.Y);
      g.scale(px, px); g.translate(c.mid + n, c.foot); g.scale(1 + (1 - s) * 0.6, s); g.translate(-c.mid, -c.foot);
      if (c.at) sprite(g, c.at.art, c.at.x, c.at.y, c.at.z); else g.drawImage(c.own, c.X / px, c.Y / px, c.w / px, c.h / px);
      if (c.front) { g.setTransform(1, 0, 0, 1, ox, oy); g.drawImage(c.front, c.X, c.Y); }
      g.restore();
    }
  }

  drawTrash(g) {
    // The bin is painted into the stall. With a dish in your hand it lights up.
    if (!this.k.selected && !this.grab) return;
    const y = 684 + Math.sin(this.now * 8) * 3;
    glow(g, 1008, 716, 62, 34, 0.5 + 0.2 * Math.sin(this.now * 6));
    this.arrow(g, 1008, y, '#ff9a5c', 0.8);
  }


  // A dish you picked: show what is still missing, and who could take it.
  drawPicked(g) {
    const k = this.k, d = k.selected && k.dishAt(k.selected);
    if (!d) return;
    const at = this.spotOf(k.selected), x = at[0], y = at[1];
    const orders = k.waitingFor(d.kind).sort((a, b) => missing(d, a.order).length - missing(d, b.order).length || a.left - b.left);
    const need = orders[0] ? missing(d, orders[0].order) : [];
    if (need.length) {
      const w = need.length * 34 + 14;
      const cx = clamp(x, w / 2 + 6, W - w / 2 - 6), cy = y - 78;
      card(g, cx - w / 2, cy - 20, w, 40, 12);
      need.forEach((p, i) => this.hud.partIcon(g, p, cx - w / 2 + 24 + i * 34, cy, 28));
    }
    this.arrows(g, d);
  }
  arrows(g, d) {
    if (this.folded) return;            // there the box itself lights up
    for (const o of this.k.waitingFor(d.kind)) {
      const [x] = SPOT['seat' + o.seat], y = 196 + Math.sin(this.now * 8) * 5;
      this.arrow(g, x, y, '#ffd257', 1);
    }
  }
  arrow(g, x, y, color, s) {
    g.fillStyle = color; g.strokeStyle = C.line; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - 15 * s, y); g.lineTo(x + 15 * s, y); g.lineTo(x, y + 18 * s); g.closePath(); g.fill(); g.stroke();
  }

  drawGrab(g) {
    const p = this.grab, k = this.k;
    if (!p) return;
    const d = k.dishAt(p.spot);
    if (!d) { this.grab = null; return; }
    this.arrows(g, d);
    const s = 1.06, at = this.folded && this.grabAt, x = at ? at[0] : p.x, y = (at ? at[1] : p.y) - 22;
    g.globalAlpha = 0.25; g.fillStyle = '#2a1408'; g.beginPath(); g.ellipse(x, y + 44, 44, 12, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    if (d.kind === 'pho' && !(d.parts.length >= 3)) { sprite(g, 'bowl_empty', x, y, s); sprite(g, 'bowl_noodles', x, y, s); if (d.parts.includes('broth')) sprite(g, 'bowl_broth', x, y, s, 0, 1, 1, 0.85); if (d.parts.includes('beef')) sprite(g, 'beef_slices', x, y, s); if (d.parts.includes('herbs')) sprite(g, 'herb_pinch', x, y, s); }
    else if (d.kind === 'banhmi') { sprite(g, 'bread_open', x, y, s); for (const f of d.parts) if (f !== 'chili') sprite(g, 'fill_' + f, x, y, s); }
    else sprite(g, 'dish_' + d.kind, x, y, s);
  }
}
Object.assign(KitchenView.prototype, Stations, Seats, Hints, Gear, Decor, Moments);
function SHADOW(g, x, y, r) { shadow(g, x, y, r, 0.8); }
const QUIET = { seat: 1, trash: 1, pot: 1, bowl: 1, bread: 1, plate: 1, mat: 1, tray: 1, grill: 1, phin: 1, basket: 1 };
