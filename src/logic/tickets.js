// What a ticket card says and where it hangs.
import { SERVICE } from '../data/balance.js';

export const CARD = { w: 172, h: 140, y: 24 };
export const RAIL = { from: 320, to: 1046 };

// Three seats sit where the mockup has them, four fill the whole rail.
export function cardX(seat, seats) {
  if (seats <= 3) return 403 + seat * 183;
  const gap = (RAIL.to - RAIL.from - 4 * CARD.w) / 3;
  return RAIL.from + seat * (CARD.w + gap);
}

export const barColor = share => (share > SERVICE.barGreen ? 'green' : share >= SERVICE.barYellow ? 'yellow' : 'red');

export function ticketOf(c) {
  return {
    n: c.id, who: c.who, share: c.left / c.total, color: barColor(c.left / c.total),
    dishes: c.orders.map(o => ({
      kind: o.kind, served: o.served, note: o.note,
      fillings: o.kind === 'banhmi' ? o.want.filter(p => p !== 'chili') : [],
    })),
  };
}
