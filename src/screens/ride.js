// One delivery run: runs the rules, draws the view.
import { Ride } from '../logic/ride.js';
import { StepClock } from '../logic/clock.js';
import { RideView } from '../view/ride-view.js';
import { drive } from '../logic/driver.js';

export class RideScene {
  constructor(app, level, { endless = false } = {}) {
    this.app = app; this.name = 'ride'; this.level = level; this.endless = endless;
    this.clock = new StepClock();
    this.r = new Ride({ level, endless, seed: endless ? 4242 + (app.runs = (app.runs || 0) + 1) : null, onEvent: e => this.view.on(e) });
    this.view = new RideView(app, this.r);
    this.bot = null;
    this.ending = 0;
  }
  begin() { this.view.started = true; }
  update(dt) {
    for (let n = this.clock.advance(dt); n > 0; n--) { this.view.before(); if (this.bot) drive(this.r, this.bot); this.r.step(); }
    this.view.update(dt, this.clock.left);
    if (this.r.over) { if (!this.result) { if (this.r.won) this.app.learned.ride = true; this.app.settle(this.result = this.r.result()); } this.ending += dt; if (this.ending > 1.4) this.app.finish(this.result); }
  }
  draw(g) { this.view.draw(g); }
  down(x, y, id) { this.view.down(x, y, id); }
  move(x, y, id) { this.view.move(x, y, id); }
  up(x, y, id) { this.view.up(x, y, id); }
  cancel() { this.view.cancel(); }
  key(k, on, e) { this.view.key(k, on, e); }
  stillHeld(keys) { for (const k of keys) this.view.key(k, true, null, true); }
}
