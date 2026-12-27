import { Screen } from '../view/ui.js';
import { stage, W, H, worldTransform, finger } from '../view/stage.js';
import { images, sprite, spriteFit, has } from '../view/sprites.js';
import { fitsTwo } from './duo.js';
import { drawStanding, gait, resetGait, walkPicture, paceOf, canWalk, nameOf, strideOf } from '../view/people.js';
import { write, pop, plate, box, C, ease, clamp } from '../view/draw.js';
import { Fx, glow } from '../view/fx.js';
import { t } from '../data/text.js';

export class Title extends Screen {
  constructor(app) {
    super(app);
    this.name = 'title';
    this.fx = new Fx(app.calm);
    this.steam = 0;
    const started = app.save.stars[0] > 0;
    const y = 398;
    this.add('play', W / 2, y, 270, 78, 'green', t(started ? 'continue' : 'play'), () => (started ? app.toMap() : app.play(1, null, true)), { icon: 'play', size: 36 });
    const s = Math.max(64, Math.min(88, finger()));
    this.add('lang', W / 2 - 205, y, 104, s * 0.9, 'cream', app.save.lang === 'vi' ? 'VI' : 'EN', () => app.setLang(app.save.lang === 'vi' ? 'en' : 'vi'), { size: 27, hit: [104, 88] });
    const two = fitsTwo();
    this.add('duo', W / 2, y + Math.max(84, Math.min(92, finger() + 3)), 236, 62, 'cream', '', () => app.open('duo'), { off: !two, hit: [270, 66], draw: (g, b) => this.duo(g, b, two), why: () => { this.small = this.now; app.sound.play('no'); } });
    this.add('settings', W / 2 + 198, y, 90, s * 0.9, 'orange', '', () => app.open('settings'), { icon: 'gear', hit: [90, 88] });
  }
  update(dt) {
    super.update(dt);
    this.fx.update(dt);
    this.steam -= dt;
    if (this.steam <= 0) { this.steam = 0.17; this.fx.steam(610 + Math.random() * 124, 567, 15, 34); if (Math.random() < 0.3) this.fx.steam(162 + Math.random() * 42, 538, 6, 14); }
    this.app.sound.market(0.6);
    this.life(dt);
  }
  // Two chefs. On a phone it is gray and says why
  duo(g, b, two) {
    plate(g, -b.w / 2, -b.h / 2, b.w, b.h - 4, two ? 'cream' : 'gray', 16);
    spriteFit(g, 'chef', -b.w / 2 + 34, -2, 44, 44, two ? 1 : 0.6); if (has('helmet')) spriteFit(g, 'helmet', b.w / 2 - 32, -2, 36, 36, two ? 1 : 0.6);      // comes with the ride pictures, a moment later
    const why = !two && this.now - (this.small ?? -9) < 2.2;
    write(g, t(why ? 'duo.small' : 'duo.play'), 2, -2, why ? 19 : 25, two ? C.ink : '#fff', 'center', b.w - 116, 800, two ? null : '#6f5c42', 4);
  }
  // People cross the street and scooters come and go, behind the guests who sit
  life(dt) {
    if (!this.walks) { this.walks = [0, 1].map(i => ({ who: '', x: 0, dir: 1, way: 0, wait: i * 5 + 0.4, y: 0 })); this.rides = [0, 1, 2].map(i => ({ z: 0, art: '', way: 1, wait: i * 2.6, side: 1 })); this.turn = Math.floor(Math.random() * GUESTS.length); }
    for (const w of this.walks) {
      if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) { w.who = GUESTS[this.turn++ % GUESTS.length]; if (!canWalk(w.who)) { w.wait = 1; continue; } w.dir = this.turn % 2 ? 1 : -1; w.way = 0; w.x = w.dir > 0 ? 330 : 1016; w.y = this.turn % 2 ? 622 : 598; w.k = w.y > 610 ? 0.86 : 0.76; } continue; }
      const v = Math.min(118, paceOf(w.who)) * dt; w.way += v; w.x += w.dir * v * w.k;
      if (w.x < 300 || w.x > 1046) { w.who = ''; w.wait = 2 + Math.random() * 5; }
    }
    for (const r of this.rides) {
      if (r.wait > 0) { r.wait -= dt; if (r.wait <= 0) { r.way = Math.random() < 0.55 ? 1 : -1; r.z = r.way > 0 ? 0 : 1; r.art = r.way > 0 ? ONCOMING[Math.floor(Math.random() * 2)] : 'ob_driver_back'; } continue; }
      r.z += r.way * dt * 0.24; if (r.z > 1 || r.z < 0) { r.art = ''; r.wait = 1 + Math.random() * 5; }
    }
  }
  drawLife(g) {
    if (!this.walks) return;
    g.save(); g.beginPath(); g.moveTo(...STREET[0]); for (let i = 1; i < STREET.length; i++) g.lineTo(...STREET[i]); g.closePath(); g.clip();
    const calm = this.app.calm;
    for (const r of this.rides) if (r.art && has(r.art)) {
      // From the far end of the street: slow and small first, then big
      const q = r.z * r.z * r.z, s = 0.13 + q * 1.35, x = 672 - r.way * (30 + q * 235), y = 478 + q * 210;
      sprite(g, r.art, x + (calm ? 0 : Math.sin(this.now * 2.1 + r.wait) * 3 * s), y, s, calm ? 0 : Math.sin(this.now * 2.1) * 0.03, 1, 1, clamp(r.z * 9));
    }
    for (const w of this.walks) if (w.who) {
      resetGait(); const o = gait, art = nameOf(w.who).walk[walkPicture(w.who, w.way)], rest = w.way % strideOf(w.who);
      o.nod = -Math.abs(Math.sin(this.now * 6)) * 1.5; o.look = Math.sin(this.now * 0.8 + w.y) > 0.55 ? -1 : 1;
      drawStanding(g, w.who, art, w.x - w.dir * rest * w.k, w.y, w.dir, w.k, 'happy', this.now, o);
    }
    g.restore();
  }
  // Fresh from the kitchen, on the counter and on the two small tables
  drawFood(g) {
    for (const [name, x, y, s] of FOOD) sprite(g, name, x, y, s);
  }
  // The guests blink, each in their own time. The student has his eyes closed already, it's that good.
  blinks(g) {
    if (this.app.calm) return;
    for (const [every, off, skin, ...eyes] of EYES) {
      if ((this.now + off) % every > 0.13) continue;
      for (let i = 0; i < eyes.length; i += 4) { const [x, y, w, h] = eyes.slice(i, i + 4); g.fillStyle = skin; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.strokeStyle = '#4a2416'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * 0.8, y + h * 0.2); g.quadraticCurveTo(x, y + h * 0.75, x + w * 0.8, y + h * 0.2); g.stroke(); }
    }
  }
  draw(g) {
    this.app.margins(g);
    worldTransform(g);
    const art = images.title;
    if (art) g.drawImage(art, 0, 0, W, H); else { g.fillStyle = '#c9632e'; g.fillRect(0, 0, W, H); }
    // Lanterns glow a little, each in its own time
    if (images.title) for (let i = 0; i < LAMPS.length; i += 2) glow(g, LAMPS[i], LAMPS[i + 1], 60, 60, 0.2 + 0.12 * Math.sin(this.now * 1.7 + i));
    if (images.title) { this.drawLife(g); if (has('hero_pho')) this.drawFood(g); this.blinks(g); }
    this.fx.drawParts(g, true);
    this.logo(g);
    this.drawButtons(g);
    if (!this.app.canSave) { box(g, W / 2 - 300, 46, 600, 38, 19, '#fff6df', C.line, 3); write(g, t('note.nosave'), W / 2, 65, 19, C.ink, 'center', 570, 800); }
    this.fx.drawParts(g, false);
  }
  logo(g) {
    const q = ease.back(clamp(this.now / 0.5)), sway = this.app.calm ? 0 : Math.sin(this.now * 1.4) * 0.008;
    g.save();
    g.translate(W / 2, 196); g.scale(q, q); g.rotate(sway);
    const vi = this.app.save.lang === 'vi';
    const lines = vi ? ['HƯƠNG VỊ', 'VIỆT'] : ['SAIGON', 'STREET CHEF'];
    bigLetters(g, lines[0], 0, -48, vi ? 92 : 104);
    bigLetters(g, lines[1], 0, 46, vi ? 104 : 86);
    pop(g, t('game.sub'), 0, 118, 36, 'white');
    g.restore();
  }
}

const GUESTS = ['student', 'na', 'office', 'hoa', 'tourist', 'minh', 'ben', 'kid', 'tu', 'mom'], ONCOMING = ['ob_scooter_red', 'ob_scooter_white'];
// The street between the guests who sit: down the student's back, along the counter, up mom's back
const STREET = [[374, 380], [372, 444], [360, 470], [352, 492], [380, 504], [404, 520], [416, 556], [410, 592], [388, 602], [386, 618], [394, 641], [938, 641], [946, 606], [950, 578], [962, 545], [975, 526], [1000, 512], [984, 500], [970, 478], [974, 440], [984, 400], [990, 380]];
const FOOD = [['dish_pho', 183, 562, 0.66], ['dish_banhmi', 1119, 572, 0.68], ['hero_buncha', 318, 717, 0.66], ['hero_goicuon', 470, 716, 0.62], ['hero_banhmi', 886, 722, 0.7], ['hero_trada', 1008, 717, 0.6], ['hero_caphe', 1084, 714, 0.6], ['hero_pho', 673, 699, 1.13]];
// How often, when, skin, and then x, y, half width, half height of each eye
const EYES = [[3.7, 0, '#eaa678', 127, 452, 10, 13, 156, 451, 9, 13], [4.3, 1.9, '#f0ae84', 1033, 458, 10, 13, 1065, 453, 9, 12], [3.1, 0.8, '#eeac82', 1217, 511, 11, 13, 1244, 511, 11, 13]];
const LAMPS = [84, 122, 196, 130, 252, 116, 1092, 118, 1148, 130, 1259, 122];
let fill = null;
function bigLetters(g, str, x, y, size) {
  if (!fill) { fill = g.createLinearGradient(0, -40, 0, 40); fill.addColorStop(0, '#fff2a0'); fill.addColorStop(0.45, '#ffcf3f'); fill.addColorStop(0.55, '#ffb02e'); fill.addColorStop(1, '#ee7d1c'); }
  const s = size / 100;
  g.save();
  g.translate(x, y); g.scale(s, s);
  g.font = '400 100px Bungee, "Baloo 2", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(40,14,4,.45)'; g.lineWidth = 26; g.strokeText(str, 2, 46);
  g.strokeStyle = '#4a1d0c'; g.lineWidth = 26; g.strokeText(str, 0, 36);
  g.strokeStyle = '#fff6df'; g.lineWidth = 11; g.strokeText(str, 0, 36);
  g.strokeStyle = '#9c3a12'; g.lineWidth = 5; g.strokeText(str, 0, 36);
  g.fillStyle = fill; g.fillText(str, 0, 36);
  g.restore();
}
