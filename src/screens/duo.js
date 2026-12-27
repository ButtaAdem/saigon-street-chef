// Two players: the card where you pick a street, and the scene that runs both halves.
import { Panel, panel } from '../view/ui.js';
import { W } from '../view/stage.js';
import { spriteFit } from '../view/sprites.js';
import { C, write, writeLines, box, icon, clamp, ease } from '../view/draw.js';
import { stars } from '../view/show.js';
import { short } from '../view/short.js';
import { DuoView } from '../view/duo-view.js';
import { Duo } from '../logic/duo.js';
import { DUO } from '../levels/index.js';
import { StepClock } from '../logic/clock.js';
import { drive } from '../logic/driver.js';
import { stage } from '../view/stage.js';
import { t, getLang } from '../data/text.js';

export const SMALL = 560;        // css pixels on the short side, less is too small for two
export const fitsTwo = () => Math.min(innerWidth, innerHeight) >= SMALL;

export class DuoCard extends Panel {
  constructor(app) {
    super(app);
    this.name = 'duo';
    DUO.forEach((d, i) => this.add('duo' + d.n, 400 + i * 272, 326, 256, 286, '', '', () => app.playDuo(d.n), { draw: (g, b) => this.level(g, b, d) }));
    this.add('close', 1078, 156, 84, 76, 'red', '', () => app.close(), { icon: 'x', hit: [90, 90] });
  }
  level(g, b, d) {
    const w = b.w, h = b.h;
    box(g, -w / 2 + 2, -h / 2 + 6, w, h, 18, 'rgba(48,22,8,.35)', null); box(g, -w / 2, -h / 2, w, h, 18, '#fff1cf', C.line, 3);
    spriteFit(g, 'place_' + d.place, 0, -68, 186, 122);
    write(g, d.title[getLang()], 0, 16, 23, C.ink, 'center', w - 12, 800);
    stars(g, 0, 50, this.app.save.duo[d.n - 1] || 0, 34, 34);
    write(g, d.goals.map(short).join('  '), 0, 82, 19, C.inkSoft, 'center', w - 20, 700);
    box(g, -62, 99, 124, 34, 12, '#6fb63c', C.line, 2.6); icon(g, 'play', 0, 116, 25, '#fff');
  }
  draw(g) {
    this.shade(g);
    panel(g, 246, 122, 852, 562, t('duo.play'), 38);
    this.drawButtons(g);
    // Who does what
    const bob = this.app.calm ? 0 : Math.sin(this.now * 3) * 3;
    for (const [x, art, a, b] of [[274, 'chef', 'duo.cook', 'duo.cookHow'], [682, 'xeom_side', 'duo.ride', 'duo.rideHow']]) {
      box(g, x, 492, 390, 164, 18, '#ffeec2', '#e0b878', 2); spriteFit(g, art, x + 68, 574 + (x < 500 ? bob : -bob), 112, 118);
      write(g, t(a), x + 136, 528, 28, C.ink, 'left', 244, 800); writeLines(g, t(b), x + 136, 564, 21, C.inkSoft, 'left', 244, 1.12, 700);
    }
  }
}

export const CLOSE = 1.1;
export class DuoScene {
  constructor(app, n) {
    this.app = app; this.name = 'duo'; this.level = DUO[n - 1]; this.n = n;
    this.clock = new StepClock(); this.view = null; this.early = [];
    // The boxes are on the counter before there is a picture of it, so the first news waits a moment
    const tell = f => e => (this.view ? f(e) : this.early.push([f, e]));
    this.d = new Duo({ n, upgrades: app.save.up, decor: app.save.decor, onCook: tell(e => this.cook(e)), onRide: tell(e => this.view.onRide(e)), onEvent: tell(e => this.view.on(e)) });
    this.view = new DuoView(app, this.d);
    for (const [f, e] of this.early) f(e);
    this.bot = null; this.ending = 0;
  }
  cook(e) { if (e.type === 'served' && e.score >= 80) this.app.learned[e.kind] = true; this.view.onCook(e); }
  begin() { this.view.ride.started = true; }
  get over() { return this.d.over; }
  update(dt) {
    const { d, bot } = this;
    for (let i = this.clock.advance(dt); i > 0; i--) { this.view.before(); if (bot) { if (bot.cook) bot.cook.step(); if (bot.rider) drive(d.r, bot.rider); } d.step(); }
    this.view.update(dt, this.clock.left);
    if (d.over) { if (!this.result) { this.app.learned.ride = true; this.app.settle(this.result = d.result()); } this.ending += dt; this.view.closing = this.ending / CLOSE; if (this.ending > CLOSE) this.app.finish(this.result); }
  }
  draw(g) { this.view.draw(g); }
  // The page talks in world units of the whole screen, both halves want css pixels
  cx(x) { return stage.ox + x * stage.scale; }
  cy(y) { return stage.oy + y * stage.scale; }
  down(x, y, id) { this.view.down(this.cx(x), this.cy(y), id); }
  move(x, y, id) { this.view.move(this.cx(x), this.cy(y), id); }
  up(x, y, id) { this.view.up(this.cx(x), this.cy(y), id); }
  cancel() { this.view.cancel(); }
  key(k, on, e) { this.view.key(k, on, e); }
  stillHeld(keys) { for (const k of keys) this.view.key(k, true, null, true); }
}
