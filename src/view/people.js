// People, drawn from parts: body, head, and a face on its own layer, so moods swap at once.
// Sitting: the upper body leans around the hip, the front foot taps around the heel. Walking: 8 pictures, picked by the way walked.
import { sprite, piece, putPiece, near } from './sprites.js';
import { STOOL, KID_STOOL } from '../data/layout.js';

// Where a sitting body bends comes with the art (`bend`), in units from the body's own corner.
// hip = line the upper body leans around. foot = x from, x to, top of the front shoe. dangle = where short legs start to swing.
const PLAIN = { hip: 70, foot: null };

const NAMES = {};
function name(who) {
  if (NAMES[who]) return NAMES[who];
  const n = { walk: [] };
  for (const k of ['body', 'head', 'front', 'happy', 'wait', 'worried', 'angry', 'eat', 'blink', 'joy']) n[k] = `cust_${who}_${k}`;
  for (let i = 0; i < 8; i++) n.walk.push(`walk_${who}_${i}`);
  for (const k of ['stand', 'crouch', 'hop', 'cheer', 'snap']) n[k] = `${k}_${who}`;
  // The same person in parts: body without the near arm, and the arm in every way it moves
  for (const k of ['sit', 'sit_eat', 'sit_front', 'sit_eat_front']) n[k] = `cust_${who}_${k}`;
  for (const k of ['rest', 'wave_up', 'wave_fore', 'eat0', 'eat1', 'eat0_near', 'tap', 'thumb']) n['a_' + k] = `sarm_${who}_${k}`;
  return (NAMES[who] = n);
}
export const nameOf = name;
export const canWalk = who => !!piece(name(who).walk[7]);
// Units walked per picture. Feet stay on their spot because the picture comes from here, never from the clock.
export const strideOf = who => { const p = piece(name(who).walk[0]); return p ? (p.full.step || 48) / 4 : 12; };
export const paceOf = who => { const p = piece(name(who).walk[0]); return p ? ((p.full.step || 48) / 4) * (p.full.fps || 10) : 130; };
export const walkPicture = (who, way) => ((Math.floor(way / strideOf(who)) % 8) + 8) % 8;

// ---- sitting

// One set of numbers for everybody, filled in again for each person. Nothing is made while playing.
export const pose = {
  x: 0.5, y: 0.5, alpha: 1, mood: 'happy', now: 0.5, id: 0, calm: false, seats: 3,
  squash: 1,        // 0.88 = just landed on the stool
  lean: 0.5,        // to the front (+) or back (-), in units at shoulder height
  look: 1,          // 1 = to the table, -1 = over the shoulder, in between = turning
  nod: 0.5,         // head up and down, units
  tilt: 0.5,        // head, radians
  shakeHead: 0.5, foot: 0.5, wave: 0.5, hat: null, stool: null, kidOff: false, dress: null, food: null,
  arm: 'rest', bite: 0.5,        // what the near arm does: rest, eat, tap, thumb. A wave goes over all of them
};
export function resetPose() { const p = pose; p.x = p.y = p.lean = p.nod = p.tilt = p.shakeHead = p.foot = p.wave = 0; p.alpha = p.squash = p.look = 1; p.hat = null; p.kidOff = false; p.arm = 'rest'; p.bite = -1; p.food = null; }

export function drawPerson(g, who, seat, o) {
  const seats = o.seats || 4, left = seat === 3 ? -1 : 1;
  sitting(g, who, STOOL[seat], left, TABLES[seat], o, 0, seat);
  if (who === 'mom' && !o.kidOff) {
    // The kid sits across the table, or next to mom when that stool is taken.
    const beside = seat === 2 && seats > 3;
    if (beside && o.stool) o.stool(g, KID_STOOL[2]);
    sitting(g, 'kid', seat === 2 && !beside ? STOOL[3] : KID_STOOL[seat], beside ? -1 : 1, null, o, 1.9);
  }
}
const TABLES = ['table_1', 'table_2', 'table_3', 'table_3'];
export function drawTable(g, i) { const p = piece(TABLES[i]); if (p) putPiece(g, p, p.at[0], p.at[1]); }

const FLOOR = 427;
const fit = v => Math.round(v * 16) | 0;

// Everything of one person hangs on one point on the floor, so squash and hops need no extra math.
function stand16(g, alpha, x, y, dir, wide, tall) {
  g.save();
  if (alpha < 1) g.globalAlpha = alpha;
  g.scale(0.0625, 0.0625);
  g.translate(x, y);
  if (dir !== 1 || wide !== 1) g.scale(dir * wide, tall);
}

function sitting(g, who, stool, dir, table, o, beat, seat = 0) {
  const n = name(who), parts = piece(n.sit) && piece(n.a_rest), chop = parts && o.arm === 'eat' && piece(n.sit_eat);
  const body = chop || (parts ? piece(n.sit) : piece(n.body));
  if (!body) { sprite(g, n.body, stool, 350); sprite(g, n.head, stool, 290); if (table) { const p = piece(table); if (p) putPiece(g, p, p.at[0], p.at[1]); if (o.food) o.food(g, seat); } return; }
  const B = body.full.bend || PLAIN, kid = who === 'kid', calm = o.calm ? 0.3 : 1;
  const now = o.now + beat + (o.id || 0) * 0.83;
  const breathe = Math.sin(now * 2.3) * calm;
  let lean = o.lean, look = o.look, nod = o.nod, tilt = o.tilt;
  if (kid) {
    // Never sits still: legs swing, he looks around, bounces up when he's happy
    lean += Math.sin(now * 3.1) * 2.2 * calm; tilt += Math.sin(now * 2.2) * 0.07 * calm;
    if (o.mood !== 'eat' && Math.sin(now * 0.9) > 0.72) look = -look;
    if (o.mood === 'happy') nod -= Math.abs(Math.sin(now * 4.4)) * 2 * calm;
  }
  const sq = o.squash, alpha = o.alpha;
  const h = body.lh, hip = B.hip, grow = 1 + breathe * 0.011;
  const x = fit(body.at[0] - body.stool), y = fit(body.at[1] - FLOOR), w16 = fit(body.lw);
  const wide = near((2 - sq)), tall = near(sq), px = fit(stool + o.x), py = fit(FLOOR + o.y);
  stand16(g, alpha, px, py, dir, wide, tall);

  const kx = body.w / body.lw, ky = body.h / body.lh, hipPx = Math.round(hip * ky), hip16 = Math.round(hipPx / ky * 16);
  // Upper body: leans and breathes around the hip line, so there is never a gap.
  const shear = -lean / hip;
  g.save();
  g.translate(0, y + hip16);
  if (lean || breathe) g.transform(1, 0, near(shear), near(grow), 0, 0);
  g.drawImage(body.img, body.x, body.y, body.w, hipPx, x, -hip16, w16, hip16);
  g.restore();
  // Legs. The kid's swing, the others keep them still, only the foot taps.
  const low = body.h - hipPx, low16 = fit(h) - hip16;
  if (B.dangle) {
    // Short legs that don't reach the floor swing
    const d = Math.round(B.dangle * ky), d16 = Math.round(d / ky * 16), h16 = fit(h);
    if (d > hipPx) g.drawImage(body.img, body.x, body.y + hipPx, body.w, d - hipPx, x, y + hip16, w16, d16 - hip16);
    g.save(); g.translate(0, y + d16); g.transform(1, 0, near(Math.sin(now * (o.foot > 0.02 ? 11 : 4.3)) * 0.2 * calm), 1, 0, 0);
    g.drawImage(body.img, body.x, body.y + d, body.w, body.h - d, x, 0, w16, h16 - d16);
    g.restore();
  } else if (o.foot > 0.02 && B.foot) {
    const f = B.foot, top = Math.round(f[2] * ky), a = Math.round(f[0] * kx), b = Math.round((f[1] - f[0]) * kx), t16 = Math.round(top / ky * 16), a16 = Math.round(a / kx * 16), b16 = Math.round(b / kx * 16), rest = body.h - top, r16 = fit(h) - t16;
    g.drawImage(body.img, body.x, body.y + hipPx, body.w, top - hipPx, x, y + hip16, w16, t16 - hip16);
    if (a > 0) g.drawImage(body.img, body.x, body.y + top, a, rest, x, y + t16, a16, r16);
    if (a + b < body.w) g.drawImage(body.img, body.x + a + b, body.y + top, body.w - a - b, rest, x + a16 + b16, y + t16, w16 - a16 - b16, r16);
    // Heel stays down, toes go up
    g.save(); g.translate(x + a16, y + t16); g.transform(1, near(-o.foot * 0.3), 0, 1, 0, 0);
    g.drawImage(body.img, body.x + a, body.y + top, b, rest, 0, 0, b16, r16);
    g.restore();
  } else g.drawImage(body.img, body.x, body.y + hipPx, body.w, low, x, y + hip16, w16, low16);
  if (table) {
    // The table stays put, in front of the knees.
    g.restore();
    const p = piece(table); if (p) putPiece(g, p, p.at[0], p.at[1]);
    if (o.dress) o.dress(g, seat);
    stand16(g, alpha, px, py, dir, wide, tall);
  }
  // The far hand lies on the table, behind the dish
  const hands = parts ? piece(chop ? n.sit_eat_front : n.sit_front) : body.front && piece(n.front), before = hands && parts && !hands.full.over;
  if (before) hand(g, hands, body, x, y, lean, hip, breathe);
  if (table && o.food) { g.restore(); o.food(g, seat); stand16(g, alpha, px, py, dir, wide, tall); }
  // The near arm, some go in front of the face
  let limb = null, over = false;
  if (parts) { limb = armOf(n, o, now, kid, seat); over = !!limb.full.over; if (!over) arm(g, n, limb, body, x, y, lean, grow, o, now); }
  const hx = body.head[0], hy = body.head[1], up = hip - hy;
  g.save();
  g.translate(x + fit(hx + (lean / hip) * up + o.shakeHead), y + fit(hip - up * grow + nod));
  headOn(g, n, faceOf(n, o.mood, now), tilt + lean * 0.004, look, o.hat, who);
  g.restore();
  if (hands && !before) hand(g, hands, body, x, y, lean, hip, breathe);
  if (over) arm(g, n, limb, body, x, y, lean, grow, o, now);
  g.restore();
}
function hand(g, p, body, x, y, lean, hip, breathe) {
  const off = hip - body.front[1];
  put16(g, p, x + fit(body.front[0] + (lean / hip) * off * 0.6), y + fit(body.front[1] + breathe * 0.3));
}

// Which picture of the near arm. The kid eats and waves in his own time.
function armOf(n, o, now, kid, seat) {
  if (o.wave > 0.02) return piece(n.a_wave_up);
  if (o.arm === 'eat') { const up = kid ? Math.sin(now * 8) > 0 : o.bite > 0; return up ? piece(n.a_eat1) : (seat === 3 && piece(n.a_eat0_near)) || piece(n.a_eat0); }
  return piece(o.arm === 'tap' ? n.a_tap : o.arm === 'thumb' ? n.a_thumb : n.a_rest) || piece(n.a_rest);
}
function arm(g, n, p, body, x, y, lean, grow, o, now) {
  const s = body.full.shoulder, hip = (body.full.bend || PLAIN).hip, up = hip - s[1];
  g.save();
  g.translate(x + fit(s[0] + (lean / hip) * up), y + fit(hip - up * grow));
  const wave = o.wave;
  if (wave > 0.02) {
    // Comes up from the side, then only the forearm swings around the elbow
    if (wave < 1) g.rotate(near((1 - wave) * -1.1));
    put16(g, p, fit(-p.lw * p.ax), fit(-p.lh * p.ay));
    const f = piece(n.a_wave_fore), e = p.full.elbow;
    if (f) { g.translate(fit(e[0]), fit(e[1])); g.rotate(near(Math.sin(now * 14) * 0.28 * wave)); put16(g, f, fit(-f.lw * f.ax), fit(-f.lh * f.ay)); }
  } else {
    if (o.arm === 'tap') g.rotate(near(-0.06 * o.foot));
    put16(g, p, fit(-p.lw * p.ax), fit(-p.lh * p.ay));
  }
  g.restore();
}

const NO_BLINK = { eat: 1, angry: 1, joy: 1 };
function faceOf(n, mood, now) {
  if (!NO_BLINK[mood]) { const q = (now * 0.29) % 1; if (q < 0.034 || (q > 0.5 && q < 0.53)) { const b = piece(n.blink); if (b) return b; } }
  return piece(n[mood]) || (mood === 'joy' ? piece(n.eat) : null) || piece(n.happy);
}

// Half turned is still half as wide, so nobody ever looks like cut paper.
export const thick = v => (v < 0 ? -0.5 + v * 0.5 : 0.5 + v * 0.5);

// Head and face turn as one. look goes from 1 to -1.
function headOn(g, n, face, turn, look, hat, who) {
  const head = piece(n.head);
  if (!head) return;
  if (turn) g.rotate(near(turn));
  if (look !== 1) g.scale(near(thick(look)), 1);
  const x = fit(-head.lw * head.ax), y = fit(-head.lh * head.ay);
  put16(g, head, x, y);
  if (face) put16(g, face, x, y);
  if (hat) { const p = piece(hat); if (p) { const at = HAT[who] || HAT.plain; const s = at[2]; g.drawImage(p.img, p.x, p.y, p.w, p.h, fit(at[0] - p.lw * p.ax * s), fit(-head.lh * head.ay + at[1] - p.lh * p.ay * s), fit(p.lw * s), fit(p.lh * s)); } }
}
// Where a Santa hat sits: x from the neck, y from the top of the head picture, size
const HAT = { plain: [-1, 21, 0.84], driver: [-3, 12, 0.72], kid: [0, 18, 0.72] };

const put16 = (g, p, x, y) => { if (p.wide16 === undefined) { p.wide16 = Math.round(p.lw * 16) | 0; p.tall16 = Math.round(p.lh * 16) | 0; } g.drawImage(p.img, p.x, p.y, p.w, p.h, x, y, p.wide16, p.tall16); };

const INK = '#3a2018';

// ---- standing, walking, hopping

// art = name of the body picture. x, y = ground under the hips. face = a mood. k = size.
export function drawStanding(g, who, art, x, y, dir, k, mood, now, o) {
  const n = name(who), body = piece(art);
  if (!body) return false;
  const at = body.full.head || STILL, sq = o.squash;
  g.save();
  if (o.alpha < 1) g.globalAlpha = o.alpha;
  g.scale(0.0625, 0.0625);
  g.translate(fit(x), fit(y));
  if (o.tip) g.rotate(near(o.tip * dir));
  g.scale(near(dir * k * (2 - sq)), near(k * sq));
  if (o.bag === 1) bag(g, body, now, o);
  put16(g, body, fit(-body.lw * body.ax), fit(-body.lh * body.ay));
  g.translate(fit(at[0] + o.headX), fit(at[1] + o.nod));
  headOn(g, n, faceOf(n, mood, now + (o.id || 0) * 0.83), at[2] + o.tilt, body.full.flip ? -o.look : o.look, o.hat, who);
  g.restore();
  return true;
}
const STILL = [4, -154, 0];
export const gait = { squash: 1, alpha: 1, tip: 0.5, bag: 0, headX: 0.5, nod: 0.5, tilt: 0.5, look: 1, hat: null, id: 0, swing: 0.5 };
export function resetGait() { const o = gait; o.squash = o.alpha = o.look = 1; o.tip = o.headX = o.nod = o.tilt = o.swing = 0; o.bag = 0; o.hat = null; }

// The takeaway bag hangs from the near hand and swings after every step.
function bag(g, body, now, o) {
  const h = body.full.hand2 || body.full.hand; if (!h) return;
  const p = piece('fx_bag');
  g.save(); g.translate(fit(h[0]), fit(h[1])); g.rotate(near(o.swing));
  if (p) g.drawImage(p.img, p.x, p.y, p.w, p.h, fit(-p.lw * 0.31), fit(-p.lh * 0.05), fit(p.lw * 0.62), fit(p.lh * 0.62));
  else {
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 30;
    g.beginPath(); g.arc(0, 90, 90, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(-190, 100); g.lineTo(190, 100); g.lineTo(220, 500); g.lineTo(-220, 500); g.closePath(); g.fillStyle = '#f6e3b8'; g.fill(); g.stroke();
    g.fillStyle = '#e2512f'; g.beginPath(); g.arc(0, 300, 84, 0, 7); g.fill();
  }
  g.restore();
}
