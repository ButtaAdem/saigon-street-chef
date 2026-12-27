// Every sound in the game is made here from tones, noise and our own instruments. No sound files.
// A recipe gets (ctx, out, t, n): where to play it, when, and a number that changes it a little.
import { SONGS } from './songs.js';
import { planJingle } from './arrange.js';
import { playNote } from './instruments.js';

// Effects sing in the key of the song that plays, so a combo never sounds wrong.
const key = { root: 60, scale: [0, 2, 4, 7, 9], id: 'trong-com' };
export function fitTo(id) { key.root = SONGS[id].root; key.scale = SONGS[id].scale; key.id = id; }
// Step n of the scale, counted from the home note closest to `base`.
export function note(n, base = 523.25) {
  const at = 69 + 12 * Math.log2(base / 440), home = key.root + 12 * Math.round((at - key.root) / 12), k = Math.max(0, Math.min(14, n | 0));
  return 440 * 2 ** ((home + key.scale[k % 5] + 12 * Math.floor(k / 5) - 69) / 12);
}

// The same sound twice in a row is never exactly the same: a little higher or lower, in turns.
const turns = {};
const vary = (name, by = 0.03) => { const k = turns[name] = ((turns[name] || 0) + 1) % 5; return 1 + [0, 1, -0.7, 0.45, -1][k] * by; };

const noises = new WeakMap();
function noiseOf(ctx) {
  let b = noises.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    let s = 7;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5) - 1; }
    noises.set(ctx, b);
  }
  return b;
}

function envelope(ctx, out, t, vol, attack, dur) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  return g;
}

function tone(ctx, out, t, type, f0, f1, dur, vol, attack = 0.004) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  o.connect(envelope(ctx, out, t, vol, attack, dur));
  o.start(t); o.stop(t + dur + 0.02);
}

function hiss(ctx, out, t, type, f0, f1, q, dur, vol, attack = 0.003) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = noiseOf(ctx); s.loop = true;
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.9);
  s.connect(f); f.connect(envelope(ctx, out, t, vol, attack, dur));
  s.start(t, (t * 7.3) % 0.8); s.stop(t + dur + 0.02);
}

// A small wooden bar, like a marimba. Warm, not beepy.
function wood(ctx, out, t, f, vol, dur = 0.32) {
  tone(ctx, out, t, 'sine', f, f, dur, vol, 0.003);
  tone(ctx, out, t, 'sine', f * 3.93, f * 3.9, dur * 0.32, vol * 0.32, 0.002);
  hiss(ctx, out, t, 'bandpass', f * 3, f * 3, 2, 0.02, vol * 0.4, 0.001);
}
function glint(ctx, out, t, f, vol, dur = 0.5) {
  tone(ctx, out, t, 'sine', f, f, dur, vol, 0.003);
  tone(ctx, out, t, 'sine', f * 2.01, f * 2.01, dur * 0.6, vol * 0.36, 0.003);
  tone(ctx, out, t, 'triangle', f * 3.02, f * 3.02, dur * 0.25, vol * 0.14, 0.002);
}
// A little brass bell, struck once.
function ding(ctx, out, t, f, vol, dur = 0.9) {
  for (const [m, v, d] of [[1, 1, 1], [1.003, 0.4, 1.1], [2.0, 0.3, 0.6], [2.76, 0.28, 0.4], [5.4, 0.1, 0.15]]) tone(ctx, out, t, 'sine', f * m, f * m, dur * d, vol * v, 0.002);
}

// A cartoon voice: a buzz through a mouth. line: [seconds, pitch] points. mouth: [pitch, sharpness, loudness] for each formant.
function mouth(ctx, out, t, line, forms, dur, vol, attack = 0.03, shake = 0) {
  const o = ctx.createOscillator(), soft = ctx.createBiquadFilter(), g = envelope(ctx, out, t, vol, attack, dur);
  o.type = 'sawtooth'; soft.type = 'lowpass'; soft.frequency.value = 2600;
  o.frequency.setValueAtTime(line[0][1], t);
  for (let i = 1; i < line.length; i++) o.frequency.linearRampToValueAtTime(line[i][1], t + line[i][0]);
  if (shake) { const w = ctx.createOscillator(), d = ctx.createGain(); w.frequency.value = shake[0]; d.gain.value = shake[1]; w.connect(d); d.connect(o.frequency); w.start(t); w.stop(t + dur + 0.02); }
  o.connect(soft);
  for (const [f, q, v] of forms) { const b = ctx.createBiquadFilter(), a = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.value = v; soft.connect(b); b.connect(a); a.connect(g); }
  o.start(t); o.stop(t + dur + 0.02);
}
const MM = [[280, 2.2, 1], [1050, 7, 0.14], [2250, 8, 0.05]], UH = [[640, 4, 1], [1190, 7, 0.5], [2400, 8, 0.16]], GRR = [[330, 2.5, 1], [780, 5, 0.4], [2100, 7, 0.08]];

// A short tune from one of our songs, played by our own instruments.
function jingle(ctx, out, t, name, n, vol = 1) {
  const left = side(ctx, out, -0.3), right = side(ctx, out, 0.3);
  for (const e of planJingle(name, n, key.id)) {
    const to = e.inst === 'bell' || e.inst === 'sao' ? right : e.inst === 'trung' || e.inst === 'coin' ? left : out;
    e.vel *= vol;
    // Not ready yet, only in the first second after the very first tap: a wooden bar plays it
    if (!playNote(ctx, to, t + e.t, e) && e.midi > 54) wood(ctx, to, t + e.t, 440 * 2 ** ((e.midi - 69) / 12), 0.2 * e.vel, 0.4);
  }
}
function side(ctx, out, x) { if (!ctx.createStereoPanner) return out; const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(out); return p; }

let topping = 0;
export const RECIPES = {
  // ---- hands
  tap: (c, o, t) => { const k = vary('tap', 0.05); tone(c, o, t, 'sine', 300 * k, 560 * k, 0.05, 0.3, 0.002); hiss(c, o, t, 'bandpass', 1500 * k, 1000, 1.2, 0.022, 0.2); },
  pick: (c, o, t) => { const k = vary('pick'); wood(c, o, t, 520 * k, 0.22, 0.12); hiss(c, o, t, 'bandpass', 900, 1900 * k, 0.9, 0.09, 0.12, 0.03); },
  // Off it flies: a whoosh and a light tick. `land` is the tap when it gets there, a little higher with every topping.
  add: (c, o, t, n = 0) => { topping = n; hiss(c, o, t, 'bandpass', 700, 2300 * vary('add', 0.06), 0.9, 0.17, 0.26, 0.07); wood(c, o, t, note(Math.min(9, n), 392), 0.12, 0.09); },
  fly: (c, o, t) => { hiss(c, o, t, 'bandpass', 700, 2300 * vary('fly', 0.08), 0.9, 0.17, 0.28, 0.07); },
  land: (c, o, t, n = topping) => { const k = vary('land'); topping = 0; hiss(c, o, t, 'bandpass', (1500 + n * 130) * k, 900, 1.2, 0.045, 0.56); wood(c, o, t + 0.004, note(Math.min(9, n), 392) * k, 0.24, 0.16); },
  chop: (c, o, t) => { const k = vary('chop', 0.05); hiss(c, o, t, 'bandpass', 1600 * k, 800, 1, 0.05, 0.7); tone(c, o, t, 'sine', 240 * k, 130, 0.07, 0.4, 0.002); },
  splash: (c, o, t) => { const k = vary('splash', 0.06); hiss(c, o, t, 'bandpass', 900, 2400 * k, 0.8, 0.22, 0.4, 0.01); for (let i = 0; i < 3; i++) tone(c, o, t + 0.03 + i * 0.045, 'sine', (420 + i * 160) * k, (820 + i * 210) * k, 0.07, 0.16); },
  // Meat touches the grill: small first, then it grows
  sizzle: (c, o, t) => { const k = vary('sizzle', 0.06); hiss(c, o, t, 'bandpass', 1300, 2200, 0.9, 0.1, 0.2, 0.003); hiss(c, o, t + 0.03, 'highpass', 2600 * k, 4800, 0.5, 0.95, 0.16, 0.42); hiss(c, o, t + 0.03, 'bandpass', 1900 * k, 3000, 1, 0.8, 0.12, 0.35); },
  click: (c, o, t) => { const k = vary('click'); hiss(c, o, t, 'bandpass', 2600 * k, 2000, 3, 0.03, 0.5); tone(c, o, t + 0.012, 'triangle', 640 * k, 500, 0.05, 0.18); },
  crunch: (c, o, t) => { const k = vary('crunch', 0.07); for (let i = 0; i < 5; i++) hiss(c, o, t + i * 0.022 * k, 'bandpass', (2300 - i * 180) * k, 1500, 1.6, 0.03, 0.62 - i * 0.07, 0.001); },
  plop: (c, o, t) => { const k = vary('plop', 0.05); tone(c, o, t, 'sine', 300 * k, 130, 0.12, 0.5, 0.003); hiss(c, o, t, 'lowpass', 1400, 500, 0.7, 0.06, 0.3); },
  pour: (c, o, t) => { const k = vary('pour'); hiss(c, o, t, 'bandpass', 700, 1500 * k, 1.5, 0.42, 0.34, 0.05); for (let i = 0; i < 5; i++) tone(c, o, t + 0.04 + i * 0.07, 'sine', (360 + i * 70) * k, (520 + i * 90) * k, 0.07, 0.12); },
  ice: (c, o, t) => { const k = vary('ice', 0.04); for (let i = 0; i < 4; i++) glint(c, o, t + i * 0.04 + (i % 2) * 0.012, (2100 + ((i * 731) % 900)) * k, 0.11, 0.12); hiss(c, o, t, 'highpass', 4200, 5200, 0.7, 0.1, 0.14); },
  flip: (c, o, t) => { const k = vary('flip', 0.05); hiss(c, o, t, 'bandpass', 700, 2100 * k, 1, 0.12, 0.4, 0.02); hiss(c, o, t + 0.13, 'highpass', 2600, 4200 * k, 0.5, 0.4, 0.21, 0.03); },
  swish: (c, o, t) => { hiss(c, o, t, 'bandpass', 900, 2600 * vary('swish', 0.08), 1.1, 0.16, 0.5, 0.03); },
  pop: (c, o, t) => { const k = vary('pop', 0.05); tone(c, o, t, 'sine', 330 * k, 880 * k, 0.09, 0.42, 0.003); hiss(c, o, t, 'bandpass', 1800, 1200, 1, 0.03, 0.3); },
  // Sugar cane through the press
  press: (c, o, t) => { const k = vary('press', 0.06); creak(c, o, t, 150 * k); hiss(c, o, t, 'bandpass', 600, 1700 * k, 1.4, 0.36, 0.34, 0.08); },
  // ---- cooking
  ready: (c, o, t) => { ding(c, o, t, note(5), 0.19, 1); },
  perfect: (c, o, t) => { for (let i = 0; i < 3; i++) glint(c, o, t + i * 0.05, note(i + 3, 784), 0.15, 0.34); },
  warn: (c, o, t, n = 0) => { wood(c, o, t, 880 + n * 440, 0.32, 0.07); hiss(c, o, t, 'highpass', 3400, 5200, 0.6, 0.08, 0.1 + n * 0.08, 0.01); },
  // Smoke. The game plays the trombone together with it.
  burnt: (c, o, t) => { hiss(c, o, t, 'bandpass', 2400, 600, 0.7, 0.45, 0.34, 0.01); tone(c, o, t, 'sine', 170, 80, 0.12, 0.26, 0.003); },
  // A short sad trombone: wah, wah, waaah
  trombone: (c, o, t) => {
    [[0, 0.17, 233.1, 226], [0.17, 0.17, 220, 213], [0.34, 0.5, 207.7, 174]].forEach(([at, dur, f0, f1], i) => {
      const s = c.createOscillator(), f = c.createBiquadFilter(), g = envelope(c, o, t + at, 0.3, 0.025, dur);
      s.type = 'sawtooth'; s.frequency.setValueAtTime(f0 * 0.985, t + at); s.frequency.linearRampToValueAtTime(f0, t + at + 0.04); s.frequency.linearRampToValueAtTime(f1, t + at + dur);
      f.type = 'lowpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(330, t + at); f.frequency.linearRampToValueAtTime(1150, t + at + 0.07); f.frequency.linearRampToValueAtTime(380, t + at + dur);
      if (i === 2) { const w = c.createOscillator(), d = c.createGain(); w.frequency.value = 5.5; d.gain.value = 5; w.connect(d); d.connect(s.frequency); w.start(t + at); w.stop(t + at + dur); }
      s.connect(f); f.connect(g); s.start(t + at); s.stop(t + at + dur + 0.02);
    });
  },
  no: (c, o, t) => { tone(c, o, t, 'triangle', 247, 233, 0.09, 0.32); tone(c, o, t + 0.1, 'triangle', 196, 185, 0.12, 0.32); },
  tick: (c, o, t) => { wood(c, o, t, 330 * vary('tick'), 0.24, 0.08); },
  // ---- people. n picks the voice: 0 child, 1 woman, 2 man, 3 grandpa
  hello: (c, o, t) => { const k = vary('hello', 0.02); wood(c, o, t, note(3, 392) * k, 0.2, 0.2); wood(c, o, t + 0.08, note(5, 392) * k, 0.2, 0.26); },
  mmm: (c, o, t, n = 1) => { const f = [350, 270, 165, 128][n] || 270, k = vary('mmm', 0.05); mouth(c, o, t, [[0, f * k], [0.12, f * 1.1 * k], [0.24, f * 1.32 * k], [0.46, f * 0.92 * k]], MM, 0.5, 0.85, 0.06, [6, f * 0.012]); tone(c, o, t + 0.02, 'sine', f * 1.12 * k, f * k, 0.42, 0.12, 0.08); },
  hmm: (c, o, t, n = 1) => { const f = [320, 250, 150, 120][n] || 250, k = vary('hmm', 0.04); mouth(c, o, t, [[0, f * k], [0.1, f * 0.92 * k], [0.26, f * 1.14 * k]], MM, 0.28, 0.7, 0.04); },
  grumble: (c, o, t, n = 2) => { const f = [210, 160, 104, 88][n] || 104, k = vary('grumble', 0.05); mouth(c, o, t, [[0, f * k], [0.14, f * 1.12 * k], [0.45, f * 0.8 * k]], GRR, 0.5, 0.95, 0.05, [23, f * 0.13]); hiss(c, o, t, 'lowpass', 420, 260, 1, 0.4, 0.16, 0.06); },
  // A friendly "uh-uh", never a buzzer
  uhuh: (c, o, t, n = 1) => { const f = [300, 235, 150, 125][n] || 235, k = vary('uhuh', 0.03); mouth(c, o, t, [[0, f * 1.08 * k], [0.11, f * k]], UH, 0.13, 0.95, 0.012); mouth(c, o, t + 0.19, [[0, f * 0.9 * k], [0.18, f * 0.74 * k]], UH, 0.2, 0.95, 0.012); },
  wrong: (c, o, t, n) => RECIPES.uhuh(c, o, t, n),
  walkout: (c, o, t) => { [330, 277, 220].forEach((f, i) => tone(c, o, t + i * 0.13, 'triangle', f, f * 0.94, 0.2, 0.32, 0.01)); },
  // One tiny footstep, left and right in turns. n: 0 to 1, how heavy
  step: (c, o, t, n = 0.3) => { const k = vary('step', 0.12); hiss(c, o, t, 'lowpass', 900 * k, 400, 0.7, 0.035, 0.12 + n * 0.16, 0.002); tone(c, o, t, 'sine', 170 * k, 90, 0.05, 0.08 + n * 0.22, 0.002); },
  stomp: (c, o, t) => { const k = vary('stomp', 0.08); tone(c, o, t, 'sine', 150 * k, 58, 0.12, 0.5, 0.002); hiss(c, o, t, 'lowpass', 1100 * k, 300, 0.8, 0.05, 0.34, 0.001); },
  // Up on the stool: a jump, a soft landing, and the stool complains
  hop: (c, o, t) => { const k = vary('hop', 0.05); tone(c, o, t, 'sine', 300 * k, 540 * k, 0.09, 0.2, 0.012); hiss(c, o, t + 0.1, 'lowpass', 800, 300, 0.7, 0.05, 0.3, 0.002); RECIPES.stool(c, o, t + 0.11); },
  stool: (c, o, t) => { const k = vary('stool', 0.08); for (const [at, f, d] of [[0, 980, 0.07], [0.075, 1240, 0.1]]) { const s = c.createOscillator(), b = c.createBiquadFilter(), w = c.createOscillator(), a = c.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f * k, t + at); s.frequency.linearRampToValueAtTime(f * 1.2 * k, t + at + d); w.frequency.value = 62; a.gain.value = 90; w.connect(a); a.connect(s.frequency); b.type = 'bandpass'; b.frequency.value = f * 2; b.Q.value = 3; s.connect(b); b.connect(envelope(c, o, t + at, 0.12, 0.015, d)); s.start(t + at); s.stop(t + at + d + 0.01); w.start(t + at); w.stop(t + at + d + 0.01); } tone(c, o, t, 'sine', 190, 120, 0.07, 0.2, 0.003); },
  bubble: (c, o, t) => { const k = vary('bubble', 0.05); for (let i = 0; i < 4; i++) tone(c, o, t + i * 0.055, 'sine', (i % 2 ? 520 : 610) * k, (i % 2 ? 610 : 520) * k, 0.055, 0.2 - i * 0.03, 0.006); },
  shutter: (c, o, t) => { hiss(c, o, t, 'bandpass', 3400, 2400, 2, 0.018, 0.6, 0.001); tone(c, o, t, 'square', 1800, 900, 0.012, 0.05, 0.001); hiss(c, o, t + 0.03, 'bandpass', 5200, 3800, 1.5, 0.06, 0.12, 0.01); hiss(c, o, t + 0.105, 'bandpass', 2300, 1700, 2, 0.024, 0.55, 0.001); tone(c, o, t + 0.105, 'triangle', 420, 260, 0.03, 0.2, 0.001); },
  camera: (c, o, t) => RECIPES.shutter(c, o, t),
  // The lucky cat says hi
  cat: (c, o, t) => { const k = vary('cat', 0.06); mouth(c, o, t, [[0, 560 * k], [0.12, 820 * k], [0.3, 760 * k], [0.5, 470 * k]], [[900, 2.4, 1], [1900, 5, 0.45], [3100, 7, 0.16]], 0.52, 0.42, 0.06, [7, 14]); },
  // ---- paid
  // One note higher with every step of the combo, and a chord that builds under it.
  served: (c, o, t, n = 1) => {
    const k = Math.max(1, Math.min(5, n | 0));
    for (let i = 0; i < k; i++) wood(c, o, t + 0.2 + i * 0.045, note(i, 392), 0.15 + k * 0.012, 0.4);
    const at = t + 0.2 + k * 0.045; wood(c, o, at, note(k - 1), 0.27 + k * 0.015, 0.42); glint(c, o, at, note(k - 1) * 2, 0.05 + k * 0.012, 0.35);
    if (k >= 5) for (let i = 0; i < 5; i++) glint(c, o, at + 0.09 + i * 0.045, note(5 + i), 0.1, 0.5);
  },
  coin: (c, o, t, n = 0) => { const f = note(Math.min(9, n + 2), 1046.5) * vary('coin', 0.004); glint(c, o, t, f, 0.17, 0.12); glint(c, o, t + 0.035, f * 1.4983, 0.17, 0.3); hiss(c, o, t, 'bandpass', 6800, 5600, 2, 0.02, 0.12, 0.001); },
  cashout: (c, o, t) => { const k = vary('cashout'); for (let i = 0; i < 3; i++) glint(c, o, t + i * 0.035, (1500 + i * 260) * k, 0.12, 0.12); hiss(c, o, t, 'bandpass', 3200, 2500, 1, 0.06, 0.24); },
  trash: (c, o, t) => { const k = vary('trash', 0.05); hiss(c, o, t, 'lowpass', 900 * k, 300, 0.8, 0.16, 0.6); tone(c, o, t, 'sine', 160 * k, 80, 0.14, 0.46, 0.003); },
  comboEnd: (c, o, t) => { wood(c, o, t, note(2, 330), 0.18, 0.14); wood(c, o, t + 0.09, note(0, 294), 0.18, 0.2); },
  glint: (c, o, t) => { const k = vary('glint', 0.02); glint(c, o, t, note(7) * k, 0.09, 0.3); glint(c, o, t + 0.05, note(9) * k, 0.07, 0.4); },
  badge: (c, o, t) => { RECIPES.stamp(c, o, t); for (let i = 0; i < 4; i++) glint(c, o, t + 0.12 + i * 0.06, note([2, 4, 5, 7][i]), 0.13, 0.45); ding(c, o, t + 0.34, note(9), 0.1, 0.8); },
  boost: (c, o, t) => { for (let i = 0; i < 7; i++) glint(c, o, t + i * 0.035, note(i), 0.14, 0.3); hiss(c, o, t, 'bandpass', 500, 4200, 0.8, 0.36, 0.26, 0.05); },
  bell: (c, o, t) => { ding(c, o, t, 830, 0.2, 1.1); ding(c, o, t + 0.22, 830, 0.2, 1.2); },
  buy: (c, o, t) => { hiss(c, o, t, 'bandpass', 3000, 2200, 1.4, 0.05, 0.4); for (let i = 0; i < 3; i++) glint(c, o, t + 0.05 + i * 0.06, note(i * 2 + 2, 523.25), 0.18, 0.4); },
  gift: (c, o, t) => { const k = vary('gift', 0.04); hiss(c, o, t, 'bandpass', 2600, 4200, 1, 0.07, 0.22, 0.02); tone(c, o, t + 0.06, 'sine', 210 * k, 760 * k, 0.09, 0.62, 0.002); hiss(c, o, t + 0.06, 'bandpass', 1500, 900, 0.8, 0.04, 0.5, 0.001); for (let i = 0; i < 5; i++) glint(c, o, t + 0.13 + i * 0.045, note(i + 5), 0.11, 0.4); },
  stamp: (c, o, t) => { const k = vary('stamp'); tone(c, o, t, 'sine', 165 * k, 62, 0.15, 0.85, 0.002); hiss(c, o, t, 'lowpass', 1500, 300, 0.8, 0.07, 0.7, 0.001); wood(c, o, t + 0.002, 300 * k, 0.24, 0.07); hiss(c, o, t + 0.09, 'bandpass', 2400, 1700, 1, 0.09, 0.07, 0.03); },
  whoosh: (c, o, t) => { hiss(c, o, t, 'bandpass', 400, 1900 * vary('whoosh', 0.06), 0.7, 0.32, 0.5, 0.08); },
  lose: (c, o, t) => { [392, 349.2, 293.7, 261.6].forEach((f, i) => wood(c, o, t + i * 0.17, f, 0.28, 0.4)); },
  // ---- short tunes from the songs. Music steps back while they play.
  win: (c, o, t) => jingle(c, o, t, 'win', 0, 0.52),
  star: (c, o, t, n = 0) => jingle(c, o, t, 'star', n, 0.6),
  regular: (c, o, t) => jingle(c, o, t, 'regular', 0, 0.62),
  unlock: (c, o, t) => jingle(c, o, t, 'unlock', 0, 0.5),
  open: (c, o, t) => jingle(c, o, t, 'open', 0, 0.5),
  close: (c, o, t) => jingle(c, o, t, 'close', 0, 0.46),
  // ---- on the road
  horn: (c, o, t) => { const u = vary('horn', 0.05); for (const k of [0, 0.17]) { tone(c, o, t + k, 'square', 466 * u, 466 * u, 0.11, 0.06, 0.008); tone(c, o, t + k, 'triangle', 587 * u, 587 * u, 0.11, 0.14, 0.008); } },
  crash: (c, o, t) => { hiss(c, o, t, 'lowpass', 2600, 300, 0.6, 0.34, 0.8, 0.002); tone(c, o, t, 'sine', 190, 55, 0.26, 0.7, 0.002); for (let i = 0; i < 3; i++) glint(c, o, t + 0.05 + i * 0.06, 1200 + i * 370, 0.1, 0.12); },
  pothole: (c, o, t) => { tone(c, o, t, 'sine', 150, 50, 0.2, 0.8, 0.002); tone(c, o, t + 0.1, 'sine', 120, 50, 0.16, 0.5, 0.002); hiss(c, o, t, 'lowpass', 700, 200, 0.8, 0.12, 0.5); },
  bark: (c, o, t) => { const u = vary('bark', 0.06); for (const k of [0, 0.14]) { tone(c, o, t + k, 'sawtooth', 620 * u, 330 * u, 0.09, 0.14, 0.006); hiss(c, o, t + k, 'bandpass', 1200, 700, 1.4, 0.08, 0.4); } },
  delivered: (c, o, t) => { [0, 2, 4, 5, 7].forEach((n, i) => wood(c, o, t + i * 0.07, note(n), 0.26, 0.42)); ding(c, o, t + 0.4, note(5), 0.14, 0.8); },
  dodge: (c, o, t) => { hiss(c, o, t, 'bandpass', 700, 1500, 0.8, 0.16, 0.2, 0.05); },
};
function creak(c, o, t, f) { for (let i = 0; i < 4; i++) tone(c, o, t + i * 0.08, 'triangle', f * (1 + (i % 2) * 0.12), f * 0.9, 0.07, 0.16, 0.012); }

// Sounds that keep going. Each returns set(level, time, extra).
function loopNoise(ctx, out, type, f, q, buffer) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buffer || noiseOf(ctx); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0;
  s.connect(fl); fl.connect(g); g.connect(out); s.start();
  return { s, fl, g };
}
function wobble(ctx, param, hz, depth) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = hz; g.gain.value = depth; o.connect(g); g.connect(param); o.start();
  return o;
}
// Tiny drops of fat, 26 a second, each a click that dies at once.
const drops = new WeakMap();
function dropsOf(ctx) {
  let b = drops.get(ctx);
  if (!b) {
    const rate = ctx.sampleRate, n = Math.floor(rate * 1.7), d = (b = ctx.createBuffer(1, n, rate)).getChannelData(0);
    let s = 99;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < 44; k++) { const at = Math.floor(rnd() * (n - 800)), v = 0.25 + rnd() * rnd() * 0.75, fall = 0.96 + rnd() * 0.025; let e = v; for (let i = 0; i < 600; i++) { d[at + i] += (rnd() * 2 - 1) * e; e *= fall; } }
    drops.set(ctx, b);
  }
  return b;
}
export const LOOPS = {
  // Meat on the grill. More meat, more sizzle, and it grows. hot 0 to 1: nearly burnt, so faster and sharper.
  grill: (ctx, out) => {
    const a = loopNoise(ctx, out, 'highpass', 3600, 0.4), b = loopNoise(ctx, out, 'bandpass', 1900, 1.1), c = loopNoise(ctx, out, 'highpass', 1800, 0.5, dropsOf(ctx));
    wobble(ctx, a.fl.frequency, 7.3, 700); wobble(ctx, b.fl.frequency, 11.7, 600);
    let was = 0;
    return (level, t, hot = 0) => {
      const slow = level > was ? 0.45 : 0.12; was = level;
      a.g.gain.setTargetAtTime(level * (0.055 + hot * 0.03), t, slow); b.g.gain.setTargetAtTime(level * 0.05, t, slow); c.g.gain.setTargetAtTime(level * (0.2 + hot * 0.2), t, slow);
      c.s.playbackRate.setTargetAtTime(1 + hot * 1.3, t, 0.1);
    };
  },
  // The pot
  pot: (ctx, out) => {
    const a = loopNoise(ctx, out, 'bandpass', 260, 2.4);
    wobble(ctx, a.fl.frequency, 5.1, 110); wobble(ctx, a.fl.frequency, 8.3, 70);
    return (level, t) => a.g.gain.setTargetAtTime(level * 0.2, t, 0.2);
  },
  // People and street far away
  market: (ctx, out) => {
    const a = loopNoise(ctx, out, 'bandpass', 520, 0.9), b = loopNoise(ctx, out, 'lowpass', 220, 0.6);
    wobble(ctx, a.fl.frequency, 0.37, 190); wobble(ctx, a.fl.frequency, 3.1, 60);
    return (level, t) => { a.g.gain.setTargetAtTime(level * 0.05, t, 0.6); b.g.gain.setTargetAtTime(level * 0.09, t, 0.6); };
  },
  // Rain on the awning
  rain: (ctx, out) => {
    const a = loopNoise(ctx, out, 'highpass', 2400, 0.4), b = loopNoise(ctx, out, 'bandpass', 640, 0.7), c = loopNoise(ctx, out, 'bandpass', 1100, 1.2, dropsOf(ctx));
    wobble(ctx, b.fl.frequency, 0.23, 160); c.s.playbackRate.value = 0.7;
    return (level, t) => { a.g.gain.setTargetAtTime(level * 0.03, t, 0.8); b.g.gain.setTargetAtTime(level * 0.055, t, 0.8); c.g.gain.setTargetAtTime(level * 0.32, t, 0.8); };
  },
  // Little scooter engine: speed 0 to 1.5
  engine: (ctx, out) => {
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'triangle'; f.type = 'lowpass'; f.Q.value = 1.2; g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(out); o1.start(); o2.start();
    const wind = loopNoise(ctx, out, 'bandpass', 900, 0.6);
    return (speed, t, on = true) => {
      const hz = 46 + speed * 62;
      o1.frequency.setTargetAtTime(hz, t, 0.09); o2.frequency.setTargetAtTime(hz * 2.01, t, 0.09);
      f.frequency.setTargetAtTime(260 + speed * 640, t, 0.1);
      g.gain.setTargetAtTime(on ? 0.075 + speed * 0.045 : 0, t, 0.12);
      wind.g.gain.setTargetAtTime(on ? speed * speed * 0.07 : 0, t, 0.15);
    };
  },
};
