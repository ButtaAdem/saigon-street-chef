// A relaxed person, made by the tester: a tap every 0.6 to 1.2 s, looks away for 5 s now and then, taps wrong,
// forgets a topping, and hands a dish to the wrong guest. Plays like you do on a couch.
import { Kitchen } from '../src/logic/kitchen.js';
import { Ride } from '../src/logic/ride.js';
import { Duo } from '../src/logic/duo.js';
import { nextMove } from '../src/logic/cook.js';
import { drive } from '../src/logic/driver.js';
import { pick } from '../src/logic/rng.js';

const SPOTS = ['pate', 'mayo', 'chalua', 'cucumber', 'cilantro', 'dochua', 'oven', 'noodles', 'beef', 'herbs', 'pork', 'bun', 'shrimp', 'paper', 'jug', 'milk', 'ice', 'chop', 'rice', 'egg', 'chili', 'lime'];
const FORGETS = /^(cilantro|cucumber|herbs|dochua|chili|lime|egg)$/, HOT = /^(oven|basket|grill\d)$/;
export const NO_MISTAKES = { wrong: 0, forget: 0, person: 0, away: 1e6 };

export class Person {
  constructor(k, rng, { from = 0.6, to = 1.2, wrong = 0.04, forget = 0.06, person = 0.03, away = 35 } = {}) {
    Object.assign(this, { k, rng, from, to, wrong, forget, person, away, hands: 0, hold: 0 });
    this.look = this.nextLook();
  }
  nextLook() { return Math.round((0.5 + this.rng()) * this.away * 60); }

  step() {
    const { k, rng } = this;
    if (--this.look <= 0 && !k.ladle) { this.hands = Math.max(this.hands, 300); this.look = this.nextLook(); }
    if (k.ladle) {                                          // lets go near the middle of the green, not exactly
      if (!this.hold) { const { from, to } = k.ladle, mid = (from + Math.min(to, from + 24)) / 2; this.hold = Math.max(5, Math.round(mid + (rng() + rng() + rng() - 1.5) * 16)); }
      if (k.ladle.t >= this.hold) { k.release(); this.hold = 0; }
      return;
    }
    this.hold = 0;
    if (this.hands > 0) { this.hands--; return; }
    const m = nextMove(k);
    if (!m) return;
    this.hands = Math.round((this.from + (this.to - this.from) * rng()) * 60);
    if (HOT.test(m.target) && rng() < this.forget) { this.hands += 90; return; }       // forgets the thing on the heat for a while
    if (rng() < this.wrong) return k.tap(pick(rng, SPOTS.filter(s => k.targetOpen(s))));
    if (m.type === 'hold') return k.press(m.target);
    if (m.type === 'swipe') return k.swipe(m.target);
    const dish = k.dishAt(m.target), serving = dish && (m.type === 'drag' || k.finished(dish));
    if (serving && rng() < this.person) return k.drop(m.target, 'seat' + pick(rng, [0, 1, 2, 3]));
    if (m.type === 'drag') return k.drop(m.target, m.to);
    if (FORGETS.test(m.target) && rng() < this.forget) {      // hands it over without that topping
      for (const slot of ['bread0', 'bread1', 'bowl0', 'bowl1', 'plate0']) {
        const d = k.dishAt(slot), seat = d && d.parts.length >= 2 ? k.bestSeat(d) : -1;
        if (seat >= 0) return k.drop(slot, 'seat' + seat);
      }
    }
    return k.tap(m.target);
  }
}

// On the scooter: sees things late, steers late, and now and then doesn't look for a second.
export function relaxedRider(ride, rng) {
  let blind = 0, held = 0;
  return () => {
    if (blind > 0) { blind--; return; }
    if (rng() < 0.0025) blind = 60;
    if (--held > 0) return;
    const was = ride.steer;
    drive(ride, { look: 16, boosts: rng() < 0.3 });
    if (ride.steer !== was) held = 9;
  };
}

export function relaxedCook(options, rng, how) {
  const k = new Kitchen(options), p = new Person(k, rng, how);
  while (!k.over && k.time < 60 * 1200) { p.step(); k.step(); }
  return k.result();
}
export function relaxedRide(level, rng) {
  const r = new Ride({ level }), rider = relaxedRider(r, rng);
  while (!r.over && r.time < 60 * 1800) { rider(); r.step(); }
  return r.result();
}
// bonus = the combo money in the pot, so you can see what is left without it.
export function relaxedPair(options, rng, how) {
  let bonus = 0;
  const d = new Duo({ ...options, onEvent: e => { if (e.type === 'handed') bonus += e.bonus; } }), p = new Person(d.k, rng, how), rider = relaxedRider(d.r, rng);
  while (!d.over) { p.step(); rider(); d.step(); }
  return { ...d.result(), bonus };
}
