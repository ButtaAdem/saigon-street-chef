// Pieces that several cards share: rays, ribbon, stars, the present, the goal bar.
import { sprite, spriteFit, has, piece } from './sprites.js';
import { C, write, pop, box, ring, bar, ease, clamp } from './draw.js';

// Rays that turn slowly behind something good
export function rays(g, x, y, r, now, color = '#ffe9b0', n = 12, a = 1) {
  g.save(); g.translate(x, y); g.rotate(now * 0.14); g.globalAlpha = a; g.fillStyle = color; g.beginPath();
  for (let i = 0; i < n; i++) { const b = i * Math.PI * 2 / n, w = Math.PI / n * 0.56; g.moveTo(0, 0); g.lineTo(Math.cos(b - w) * r, Math.sin(b - w) * r); g.lineTo(Math.cos(b + w) * r, Math.sin(b + w) * r); g.closePath(); }
  g.fill(); g.globalAlpha = 1; g.restore();
}

// A red ribbon with words. q = 0 to 1, how far it is unrolled
export function ribbon(g, x, y, text, size = 34, q = 1, wide = 1.45) {
  const s = ease.back(clamp(q)); if (s <= 0) return;
  g.save(); g.translate(x, y); g.scale(Math.max(0.05, s), 0.6 + 0.4 * clamp(s));
  if (has('fx_ribbon')) { const p = piece('fx_ribbon'); sprite(g, 'fx_ribbon', 0, 0, 1, 0, wide, 1.16); write(g, text, 0, -4, size, '#fff8e6', 'center', p.lw * wide * 0.68, 800, '#7a1a16', size * 0.2); }
  else { box(g, -240, -28, 480, 56, 10, '#e2473a', C.line, 4); write(g, text, 0, 0, size, '#fff8e6', 'center', 440, 800, '#7a1a16', size * 0.2); }
  g.restore();
}

// Three stars that land one by one. at = when each lands (or 99), now = time on this card
export function bigStar(g, x, y, size, landed, q) {
  spriteFit(g, 'star_empty', x, y, size, size);
  if (!landed || q <= 0) return;
  // Falls in from big, squashes on the way down, bounces back once
  const s = q < 1 ? 2.6 - 1.6 * ease.out(clamp(q)) : 1 + 0.18 * Math.sin(clamp((q - 1) / 1.1) * Math.PI) * (1 - clamp((q - 1) / 1.1));
  g.globalAlpha = clamp(q * 2.2); g.save(); g.translate(x, y); g.rotate(q < 1 ? (1 - q) * 0.9 : 0); spriteFit(g, 'star', 0, 0, size * s, size * s); g.restore(); g.globalAlpha = 1;
}

export function stars(g, x, y, n, size = 25, gap = 23, of = 3) { for (let i = 0; i < of; i++) spriteFit(g, i < n ? 'star' : 'star_empty', x + (i - (of - 1) / 2) * gap, y, size, size); }

// Closed, lid up, open. t = seconds since it starts to wobble
export function present(g, x, y, s, t) {
  const step = t < 0.3 ? 1 : t < 0.42 ? 2 : 3, wob = t > 0 && t < 0.3 ? Math.sin(t * 60) * 0.07 : 0, b = clamp((t - 0.3) / 0.25), sq = step > 1 && b < 1 ? 1 + 0.14 * Math.sin(b * Math.PI) : 1;
  const name = 'fx_gift_' + step;
  if (has(name)) sprite(g, name, x, y, s, wob, 2 - sq, sq); else { box(g, x - 40 * s, y - 70 * s, 80 * s, 70 * s, 8, '#e2473a', C.line, 3); }
}

// Money of a level against its three goals. shown = money right now
// The stars sit at the same three places in every level, so the way to each one is easy to read.
export const MARKS = [0.4, 0.72, 1];
export function share(money, goals) {
  for (let i = 0; i < 3; i++) if (money < goals[i]) { const a = i ? goals[i - 1] : 0, from = i ? MARKS[i - 1] : 0; return from + (MARKS[i] - from) * Math.max(0, money - a) / (goals[i] - a || 1); }
  return 1;
}
export function goalBar(g, x, y, w, shown, goals, h = 22) {
  const top = goals[2] || 1;
  bar(g, x, y - h / 2, w, h, share(shown, goals), shown >= top ? 'green' : 'orange', '#5a3b26');
  for (let i = 0; i < 3; i++) { const sx = x + w * MARKS[i] - (i === 2 ? 6 : 0), on = shown >= goals[i]; spriteFit(g, on ? 'star' : 'star_empty', sx, y - 1, h * 1.75, h * 1.75); }
}

// A pill with an icon and a number
export function chip(g, x, y, w, art, text, size = 21) {
  box(g, x - w / 2, y - 20, w, 40, 20, '#ffeec2', '#e6c48a', 2);
  if (art) spriteFit(g, art, x - w / 2 + 24, y, 32, 32);
  write(g, text, x + (art ? 16 : 0), y, size, C.ink, 'center', w - (art ? 56 : 20), 800);
}
// One friendly flame, standing on x, y. Three colors, each licking in its own time.
export function flame(g, x, y, s, now, a = 1) {
  g.save(); g.translate(x, y); g.globalAlpha = a; g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const k = [1, 0.68, 0.38][i] * s, w = Math.sin(now * (7 + i * 2) + i) * 5 * s, h = (74 + Math.sin(now * (9 + i) + i * 2) * 5) * k;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(-34 * k, 0, -34 * k, -30 * k, -17 * k, -44 * k);
    g.quadraticCurveTo(-15 * k, -32 * k, -7 * k, -32 * k);
    g.quadraticCurveTo(-13 * k + w, -58 * k, w, -h);
    g.quadraticCurveTo(4 * k + w, -54 * k, 17 * k, -44 * k);
    g.bezierCurveTo(36 * k, -28 * k, 30 * k, 0, 0, 0); g.closePath();
    g.fillStyle = ['#f0641e', '#ffa62b', '#fff0a0'][i]; g.fill();
    if (!i) { g.strokeStyle = '#5b3519'; g.lineWidth = 3; g.stroke(); }
  }
  g.restore();
}
