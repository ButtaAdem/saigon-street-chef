// Drivers for the tests: a good one, one that never steers, one that never brakes.
import { RIDE as R, sec } from '../data/balance.js';
import { Ride, gapsOf } from './ride.js';

export function drive(ride, { steers = true, brakes = true, boosts = true, look = 26 } = {}) {
  const next = ride.next();
  ride.braking = brakes && next.type === 'stop' && next.far <= brakeRoom(ride.v) - 4;
  let goal = null;
  if (steers && !ride.turning) {
    // The next row in sight, and whether the road is clear after it. Plain loops, this runs 60 times a second.
    const rows = ride.seg.rows, far = look * Math.max(1, ride.v / R.cruise);
    let row = null, clear = true;
    for (let i = 0; i < rows.length; i++) {
      const away = rows[i].d - ride.d;
      if (rows[i].done || away <= 0) continue;
      if (away < 40) clear = false;
      if (!row && away < far) row = rows[i];
    }
    if (row) {
      // Aim for the closest gap that is wide enough, not its middle.
      let best = 99;
      for (const [a, b] of (row.free || (row.free = gapsOf(row)))) {
        const pad = Math.min(0.3, (b - a) / 2);
        const x = Math.min(b - pad, Math.max(a + pad, ride.x));
        if (Math.abs(x - ride.x) < best) { best = Math.abs(x - ride.x); goal = x; }
      }
    } else if (next.type === 'turn' && next.dir && next.far < 34) goal = next.dir * 1.4;
    const off = goal === null ? 0 : goal - ride.x;
    ride.steer = Math.abs(off) < 0.12 ? 0 : Math.sign(off);
    if (boosts && clear && next.far > 45) ride.boost();
  }
}

const brakeRoom = v => (v * v) / (2 * R.brake) + 6;

export function playRide(options, driver) {
  const ride = new Ride(options);
  while (!ride.over && ride.time < sec(1800)) {
    if (driver) drive(ride, driver);
    ride.step();
  }
  return { ...ride.result(), ride };
}
