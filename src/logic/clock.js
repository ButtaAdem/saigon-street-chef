// Turns uneven picture times into even rule steps. 60 steps are one second on every screen.
import { STEPS_PER_SECOND } from '../data/balance.js';

export class StepClock {
  constructor() { this.left = 0; }
  // seconds since the last picture -> how many steps to run now
  advance(seconds) {
    this.left += Math.min(seconds, 0.25) * STEPS_PER_SECOND;
    const n = Math.floor(this.left + 1e-6);
    this.left -= n;
    if (this.left < 0) this.left = 0;
    return n;
  }
}
