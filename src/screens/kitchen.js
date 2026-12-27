// One kitchen level: runs the rules, draws the view, and closes the stall at the end.
import { Kitchen } from '../logic/kitchen.js';
import { StepClock } from '../logic/clock.js';
import { KitchenView } from '../view/kitchen-view.js';
import { ENDLESS } from '../data/balance.js';

export const CLOSE = 1.1;       // lights go down, the sign turns around, then the card

export class KitchenScene {
  constructor(app, level, { endless = false, cosy = false } = {}) {
    this.app = app; this.name = 'kitchen'; this.level = level; this.endless = endless;
    this.clock = new StepClock();
    const s = app.save;
    this.k = new Kitchen({
      level, endless, cosy, upgrades: s.up, boosters: s.boost, decor: s.decor, regulars: s.regulars,
      seed: ENDLESS.seed + (app.runs = (app.runs || 0) + 1),
      onEvent: e => this.on(e),
    });
    this.view = new KitchenView(app, this.k);
    this.bot = null;            // the page tests can plug in the good cook
    this.ending = 0;
  }
  begin() { if (this.app.save.learned.banhmi || this.level.n !== 1) this.view.begin(); }     // the very first time there is only the bread
  on(e) {
    if (e.type === 'served' && !this.app.save.learned[e.kind] && e.score >= 80) this.app.learned[e.kind] = true;
    // Used is used, also when the page is closed before the day ends
    if (e.type === 'boost') { this.app.save.boost = { ...this.k.boosters }; this.app.store(); }
    if (e.type === 'over') this.app.music.duck?.(1.6);
    this.view.on(e);
  }
  update(dt) {
    for (let n = this.clock.advance(dt); n > 0; n--) { if (this.bot) this.bot.step(); this.k.step(); }
    this.view.update(dt);
    if (this.k.over) { if (!this.result) this.app.settle(this.result = this.k.result()); this.ending += dt; this.view.closing = this.ending / CLOSE; if (this.ending > CLOSE) this.app.finish(this.result); }
  }
  draw(g) { this.view.draw(g); }
  down(x, y, id) { this.view.down(x, y, id); }
  move(x, y, id) { this.view.move(x, y, id); }
  up(x, y, id) { this.view.up(x, y, id); }
  cancel() { this.view.cancel(); }
}
