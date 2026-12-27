// Short money for amounts that float up or stand on a card: 45,000 is 45k, 1,240,000 is 1.24M, and 1,24tr in Vietnamese.
import { getLang } from '../data/text.js';

export function short(n) {
  const a = Math.abs(Math.round(n)), sign = n < 0 ? '-' : '', vi = getLang() === 'vi', dot = v => (vi ? String(v).replace('.', ',') : String(v));
  if (a >= 1000000) return sign + dot(Math.round(a / 10000) / 100) + (vi ? 'tr' : 'M');
  return sign + dot(Math.round(a / 100) / 10) + 'k';
}
