// The six regulars: how a visit moves their gauge, and which stories they have told.
import { REGULARS, GAUGE } from '../data/balance.js';

export const REGULAR_IDS = Object.keys(REGULARS);

// before = { stars, top } from the save. top = the most stars they ever had, so a story opens only once.
// 80 or more gives a star, under 60 takes one, never the last one, and five stay five.
export function visit(before, score) {
  const stars = before.stars || 0, top = Math.max(before.top || 0, stars);
  let change = score >= GAUGE.up ? 1 : score < GAUGE.down ? -1 : 0;
  if (stars >= GAUGE.max || (change < 0 && stars <= 1)) change = 0;
  const now = stars + change;
  const story = now > top && GAUGE.stories.includes(now) ? now : null;
  return { change, stars: now, story, photo: now === GAUGE.max && top < GAUGE.max };
}

// The story lines somebody has told you so far: [1, 3].
export const storiesOf = (save, id) => {
  const r = save.regulars[id];
  return r ? GAUGE.stories.filter(n => (r.top || r.stars) >= n) : [];
};
