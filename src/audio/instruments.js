// The band. Every instrument is worked out in numbers here, kept as short buffers, and only played back later.
// Making them is cut in tiny steps (generators), so a picture is never late because of it.

const TAU = Math.PI * 2;
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
function dice(seed) { let s = (seed * 48271 + 11) % 2147483647; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

const BIT = 6000;                       // samples in one go, before the browser gets a chance to draw

// One ringing tone that dies away: the building block of strings, wood, bells and drums.
function* ring(d, rate, f, amp, t60, ph = 0, from = 0) {
  if (f > rate * 0.45 || amp === 0) return;
  const w = TAU * f / rate, r = 10 ** (-3 / (t60 * rate)), c = 2 * r * Math.cos(w), rr = r * r, end = Math.min(d.length, from + Math.ceil(t60 * rate * 1.2));
  let y1 = amp * Math.sin(ph - w) / r, y2 = amp * Math.sin(ph - 2 * w) / rr;
  for (let i = from; i < end;) { const stop = Math.min(end, i + BIT); for (; i < stop; i++) { const y = c * y1 - rr * y2; d[i] += y; y2 = y1; y1 = y; } yield; }
}
// A short puff of noise through a filter: fingers, picks, skin.
function puff(d, rate, rnd, f, q, amp, decay, from = 0) {
  const w = Math.min(TAU * f / rate, 2.6), g = Math.tan(w / 2), k = 1 / q, a = 1 / (1 + g * (g + k)), end = Math.min(d.length, from + Math.ceil(decay * 7 * rate)), fall = Math.exp(-1 / (decay * rate));
  let s1 = 0, s2 = 0, e = amp;
  for (let i = from; i < end; i++) { const x = (rnd() * 2 - 1) * e, v3 = x - s2, v1 = a * s1 + a * g * v3, v2 = s2 + g * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; d[i] += v1 * k; e *= fall; }
}
// Same loudness for every note, a soft start and a soft end.
function* finish(d, rate, start, level, fade = 0.15) {
  const a = Math.floor(rate * 0.01), b = Math.min(d.length, Math.floor(rate * 0.26)), n = Math.floor(rate * start), z = Math.floor(rate * fade), N = d.length;
  let sum = 0, peak = 0;
  for (let i = 0; i < n; i++) d[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / n);
  for (let i = a; i < b; i++) sum += d[i] * d[i];
  yield;
  for (let i = 0; i < N;) { const stop = Math.min(N, i + BIT); for (; i < stop; i++) { const v = d[i] < 0 ? -d[i] : d[i]; if (v > peak) peak = v; } yield; }
  const k = Math.min(level / Math.sqrt(sum / (b - a)), 0.98 / peak);
  for (let i = 0; i < N;) { const stop = Math.min(N, i + BIT); for (; i < stop; i++) d[i] *= i > N - z ? k * (N - i) / z : k; yield; }
}

// ---- how each one sounds. Every maker fills d and rests now and then (yield).
const MAKE = {
  // Đàn tranh: thin steel strings over a wooden box. Every tone rings twice, a hair apart, which makes it shimmer.
  *tranh(d, rate, midi) {
    const f0 = hz(midi), rnd = dice(midi * 7 + 1), spot = 0.13 + rnd() * 0.02, T = 2.5 * (f0 / 262) ** -0.42;
    for (let n = 1; n <= 34 && n * f0 < 9000; n++) {
      const f = n * f0 * Math.sqrt(1 + 5e-5 * n * n), a = Math.abs(Math.sin(n * Math.PI * spot)) * n ** -0.95 * Math.exp(-n * f0 / 5200), t = T / (1 + 0.13 * (n - 1) + 0.3 * (n * f0 / 2600) ** 2), ph = (rnd() - 0.5) * 0.6;
      yield* ring(d, rate, f, a * 0.74, t * 0.55, ph);
      if (n < 12) yield* ring(d, rate, f * (1 + 0.0007 * (0.6 + rnd())), a * 0.36, t * 1.25, ph + 0.3);
      yield;
    }
    for (const [f, a, t] of [[196, 0.05, 0.12], [318, 0.05, 0.1], [492, 0.035, 0.08], [735, 0.02, 0.06]]) yield* ring(d, rate, f, a, t, rnd() * 6);
    puff(d, rate, rnd, 3200, 0.9, 0.16, 0.0022); yield;
    yield* finish(d, rate, 0.0012, 0.16, 0.3);
  },
  // Đàn bầu: one string, a pure singing tone that goes on for long.
  *bau(d, rate, midi) {
    const f0 = hz(midi), rnd = dice(midi * 5 + 3), T = 4.2 * (f0 / 330) ** -0.3;
    for (let n = 1; n <= 9 && n * f0 < 7000; n++) {
      const f = n * f0, a = [0, 1, 0.52, 0.34, 0.17, 0.1, 0.055, 0.03, 0.018, 0.01][n] * (1 + 0.7 * Math.exp(-(((f - 820) / 380) ** 2)));
      yield* ring(d, rate, f, a, T / (1 + 0.42 * (n - 1)), (rnd() - 0.5) * 0.4); yield;
    }
    puff(d, rate, rnd, 1500, 1, 0.05, 0.004); yield;
    yield* finish(d, rate, 0.006, 0.2, 0.4);
  },
  *bass(d, rate, midi) {
    const f0 = hz(midi), rnd = dice(midi + 90);
    for (let n = 1; n <= 8; n++) { yield* ring(d, rate, n * f0 * (1 + 0.0002 * n * n), [0, 1, 0.62, 0.36, 0.2, 0.1, 0.06, 0.03, 0.015][n], 1.7 / (1 + 0.45 * (n - 1)), (rnd() - 0.5) * 0.3); yield; }
    puff(d, rate, rnd, 420, 0.8, 0.12, 0.006);
    yield* finish(d, rate, 0.005, 0.24, 0.2);
  },
  // T'rưng: bamboo tubes. A dry knock and a short hollow note.
  *trung(d, rate, midi) {
    const f0 = hz(midi), rnd = dice(midi * 3 + 9);
    yield* ring(d, rate, f0, 1, 0.62 * (f0 / 523) ** -0.35); yield* ring(d, rate, f0 * 1.004, 0.3, 0.8); yield;
    yield* ring(d, rate, f0 * 2.76, 0.16, 0.12); yield* ring(d, rate, f0 * 4.1, 0.1, 0.06); yield* ring(d, rate, f0 * 5.6, 0.05, 0.035); yield;
    puff(d, rate, rnd, f0 * 1.6, 1.2, 0.5, 0.005); puff(d, rate, rnd, f0, 14, 0.5, 0.05); yield;
    yield* finish(d, rate, 0.0008, 0.17, 0.12);
  },
  *bell(d, rate, midi) {
    const f0 = hz(midi), rnd = dice(midi + 31);
    for (const [m, a, t] of [[1, 1, 1.5], [1.0016, 0.5, 1.7], [2.0, 0.22, 0.9], [2.76, 0.3, 0.6], [5.4, 0.1, 0.22]]) { yield* ring(d, rate, f0 * m, a, t, rnd()); yield; }
    yield* finish(d, rate, 0.0015, 0.14, 0.3);
  },
  // Trống cơm. The skin has rice on it, so its overtones are nearly in tune and it says "tùng", not "boom".
  *tung(d, rate, k) {
    const rnd = dice(k + 400), f0 = [112, 119][k % 2];
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / rate, f = f0 * (1 + 0.42 * Math.exp(-t / 0.022)); ph += TAU * f / rate;
      d[i] += Math.sin(ph) * Math.exp(-t / 0.13) + 0.5 * Math.sin(ph * 2.02) * Math.exp(-t / 0.07) + 0.3 * Math.sin(ph * 3.05) * Math.exp(-t / 0.045) + 0.12 * Math.sin(ph * 4.6) * Math.exp(-t / 0.02);
      if (i % 2000 === 1999) yield;
    }
    puff(d, rate, rnd, 700, 0.8, 0.7, 0.007); puff(d, rate, rnd, 2300, 0.9, 0.16, 0.004); yield;
    yield* finish(d, rate, 0.0012, 0.25, 0.08);
  },
  *cac(d, rate, k) {
    const rnd = dice(k + 500), f0 = [392, 416][k % 2];
    for (const [m, a, t] of [[1, 0.8, 0.13], [2.02, 0.55, 0.09], [3.1, 0.36, 0.06], [4.42, 0.2, 0.04]]) yield* ring(d, rate, f0 * m, a, t, rnd());
    puff(d, rate, rnd, 1900, 0.8, 0.9, 0.008); puff(d, rate, rnd, 4200, 1, 0.3, 0.004); yield;
    yield* finish(d, rate, 0.0006, 0.1, 0.03);
  },
  // Song loan (a small wooden clapper) and phách (bamboo sticks)
  *song(d, rate, k) { const f = [905, 930][k % 2]; yield* ring(d, rate, f, 1, 0.09); yield* ring(d, rate, f * 2.43, 0.45, 0.045); yield* ring(d, rate, f * 3.9, 0.2, 0.025); puff(d, rate, dice(k + 600), 1700, 1, 0.5, 0.003); yield; yield* finish(d, rate, 0.0005, 0.07, 0.03); },
  *phach(d, rate, k) { const f = [1540, 1610][k % 2]; yield* ring(d, rate, f, 1, 0.05); yield* ring(d, rate, f * 2.2, 0.5, 0.03); puff(d, rate, dice(k + 700), 3000, 1, 0.5, 0.0025); yield; yield* finish(d, rate, 0.0005, 0.05, 0.02); },
  // Hooves: two halves of a coconut
  *clip(d, rate, k) { const f = [742, 770][k % 2]; yield* ring(d, rate, f, 1, 0.1); yield* ring(d, rate, f * 1.52, 0.5, 0.07); yield* ring(d, rate, f * 2.7, 0.22, 0.03); puff(d, rate, dice(k + 800), 1100, 1.2, 0.8, 0.006); yield; yield* finish(d, rate, 0.0008, 0.08, 0.03); },
  *clop(d, rate, k) { const f = [521, 540][k % 2]; yield* ring(d, rate, f, 1, 0.12); yield* ring(d, rate, f * 1.55, 0.45, 0.08); yield* ring(d, rate, f * 2.7, 0.18, 0.03); puff(d, rate, dice(k + 900), 800, 1.2, 0.8, 0.007); yield; yield* finish(d, rate, 0.0008, 0.08, 0.03); },
  // Sênh tiền: old coins on a stick
  *coin(d, rate, k) {
    const rnd = dice(k + 1000);
    for (const at of [0, 0.011, 0.026, 0.047]) { for (let i = 0; i < 5; i++) yield* ring(d, rate, 4300 + rnd() * 4400, 0.22 * (1 - at * 12), 0.05 + rnd() * 0.05, rnd() * 6, Math.floor(at * rate)); puff(d, rate, rnd, 6500, 0.9, 0.3 * (1 - at * 12), 0.006, Math.floor(at * rate)); }
    yield; yield* finish(d, rate, 0.001, 0.05, 0.05);
  },
};
// Sáo trúc, a bamboo flute: a few clean overtones, breath around them, and a puff at the start.
// After the first 0.28 s it goes round and round without a seam, so a note can be as long as you like.
const FLUTE = { start: 0.28, round: 1.05, mix: 0.12 };
function* sao(d, rate, midi, loop) {
  const f0 = hz(midi), rnd = dice(midi * 11 + 5), A = Math.floor(FLUTE.start * rate), turns = Math.round(FLUTE.round * f0), L = Math.round(turns * rate / f0), f = turns * rate / L, X = Math.floor(FLUTE.mix * rate), high = Math.min(1, Math.max(0, (midi - 60) / 30));
  loop.from = A / rate; loop.to = (A + L) / rate; loop.cents = 1200 * Math.log2(f0 / f);
  const total = Math.min(d.length, A + L), wob = [rnd() * 6, rnd() * 6, rnd() * 6], amps = [0, 1, 0.42 - 0.22 * high, 0.24 - 0.14 * high, 0.09 - 0.06 * high, 0.05 - 0.03 * high, 0.02, 0.01];
  for (let h = 1; h < amps.length && h * f < rate * 0.42; h++) {
    const w = TAU * f * h / rate, c = 2 * Math.cos(w), rise = 0.012 + 0.003 * h;
    let y1 = Math.sin(h - w), y2 = Math.sin(h - 2 * w), env = 0;
    for (let i = 0; i < total; i++) {
      if (i % 32 === 0) {
        const t = i / rate, turn = TAU * (i - A) / L, soft = Math.exp(-t / 0.045);
        env = amps[h] * (1 - Math.exp(-t / rise)) * (1 + (h === 1 ? -0.25 : h === 2 ? 0.9 : 0.5) * soft) * (1 + 0.035 * h * Math.sin(3 * turn + wob[0] + h) + 0.03 * Math.sin(5 * turn + wob[1]));
      }
      const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * env;
      if (i % BIT === BIT - 1) yield;
    }
    yield;
  }
  // Breath: air near the note and a little wind on top, strongest at the very start
  for (const [mul, q, amp] of [[1, 5, 0.05], [2, 6, 0.03], [0, 0.7, 0.012]]) {
    const w = TAU * Math.min(mul ? f * mul : 4200, rate * 0.4) / rate, g = Math.tan(w / 2), k = 1 / q, a = 1 / (1 + g * (g + k));
    let s1 = 0, s2 = 0;
    for (let i = 0; i < total; i++) { const x = (rnd() * 2 - 1) * amp * (1 + 7 * Math.exp(-i / rate / 0.03)) * Math.min(1, i / (rate * 0.006)), v3 = x - s2, v1 = a * s1 + a * g * v3, v2 = s2 + g * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; d[i] += v1; if (i % 3000 === 2999) yield; }
    yield;
  }
  for (let i = 0; i < X; i++) { const k = i / X, e = A + L - X + i; d[e] = d[e] * (1 - k) + d[A - X + i] * k; }
  yield;
  let sum = 0;
  for (let i = A; i < total; i++) sum += d[i] * d[i];
  yield;
  const k = 0.2 / Math.sqrt(sum / (total - A));
  for (let i = 0; i < total; i++) d[i] *= k;
}

// What we keep ready. A note in between is played a little faster or slower, at most a semitone and a half.
const SHELF = {
  tranh: { from: 46, to: 91, every: 3, secs: m => Math.min(1.9, 1.95 - (m - 52) * 0.02) },
  bass: { from: 38, to: 53, every: 3, secs: () => 1.25 },
  tung: { kinds: 2, secs: () => 0.55 }, cac: { kinds: 2, secs: () => 0.16 }, song: { kinds: 2, secs: () => 0.12 }, phach: { kinds: 2, secs: () => 0.09 },
  sao: { from: 56, to: 91, every: 3, secs: () => FLUTE.start + FLUTE.round + 0.01 },
  bau: { from: 56, to: 80, every: 3, secs: () => 2.2 },
  trung: { from: 62, to: 88, every: 3, secs: () => 0.6 },
  clip: { kinds: 2, secs: () => 0.16 }, clop: { kinds: 2, secs: () => 0.18 }, coin: { kinds: 2, secs: () => 0.16 },
  bell: { from: 74, to: 98, every: 4, secs: () => 1.2 },
};
export const shelf = { kept: {}, bytes: 0, jobs: null, rate: 0, room: null, slowest: 0 };

// The room: one short echo that everybody shares. Early knocks from the walls, then a soft tail that gets darker.
const ROOM = 0.95;
function* makeRoom(ctx) {
  const rate = ctx.sampleRate, n = Math.floor(rate * ROOM), buf = ctx.createBuffer(2, n, rate);
  let power = 0;
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch), rnd = dice(77 + ch * 13);
    let low = 0, lower = 0;
    for (let i = Math.floor(rate * 0.009); i < n; i++) {
      const t = i / rate, open = 0.1 + 0.42 * Math.exp(-t / 0.16);
      low += ((rnd() * 2 - 1) - low) * open; lower += (low - lower) * 0.02;
      d[i] = (low - lower) * Math.exp(-t / 0.13) * Math.min(1, (t - 0.009) / 0.02) * (t > ROOM - 0.1 ? (ROOM - t) / 0.1 : 1) / Math.sqrt(open);
      if (i % 2000 === 0) yield;
    }
    for (let i = 0; i < 7; i++) { const at = Math.floor(rate * (0.008 + i * 0.0052 + rnd() * 0.004)); d[at] += (rnd() > 0.5 ? 1 : -1) * 1.6 * 0.8 ** i; }
    yield;
    for (let i = 0; i < n; i++) power += d[i] * d[i];
    yield;
  }
  const k = 1 / Math.sqrt(power / 2);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < n; i++) d[i] *= k; }
  shelf.bytes += n * 8;
  shelf.room = buf;
}

// Everything there is to make, the most needed first: with these three the music can start.
const FIRST = [['tranh', 9], ['bass', 9], ['tung', 9]];
function* makeAll(ctx) {
  const rate = ctx.sampleRate;
  for (const inst in SHELF) { const s = SHELF[inst], list = shelf.kept[inst] = []; list.need = s.kinds || Math.floor((s.to - s.from) / s.every) + 1; }
  for (const [inst, most] of [...FIRST, ['room'], ...Object.keys(SHELF).map(k => [k, 99])]) {
    if (inst === 'room') { yield* makeRoom(ctx); continue; }
    const s = SHELF[inst], list = shelf.kept[inst], made = new Set(list.map(x => x.i));
    // From the middle out, so the first notes are the ones you hear most
    const order = [...Array(list.need).keys()].sort((a, b) => Math.abs(a - list.need / 2) - Math.abs(b - list.need / 2)).slice(0, most);
    for (const i of order) {
      if (made.has(i)) continue;
      const midi = s.kinds ? i : s.from + i * s.every, buf = ctx.createBuffer(1, Math.ceil(s.secs(midi) * rate), rate), d = buf.getChannelData(0), one = { i, midi, buf, from: 0, to: 0, cents: 0 };
      if (inst === 'sao') yield* sao(d, rate, midi, one); else yield* MAKE[inst](d, rate, midi);
      list.push(one); list.sort((a, b) => a.midi - b.midi);
      shelf.bytes += d.length * 4;
      yield;
    }
  }
}
export function stock(ctx) { if (shelf.jobs === null) { shelf.jobs = makeAll(ctx); shelf.rate = ctx.sampleRate; } }
export const stocked = () => shelf.jobs === false;
// Works for at most `ms`. Gives true when all is ready.
export function work(ms = 4) {
  if (!shelf.jobs) return shelf.jobs === false;
  const t0 = performance.now();
  let t = t0;
  while (t - t0 < ms) {
    if (shelf.jobs.next().done) { shelf.jobs = false; return true; }
    const now = performance.now(); shelf.slowest = Math.max(shelf.slowest, now - t); t = now;
  }
  return false;
}
export const has = inst => { const l = shelf.kept[inst]; return !!l && l.length === l.need; };
export const canStart = () => FIRST.every(([inst, n]) => { const l = shelf.kept[inst]; return !!l && l.length >= Math.min(n, l.need); });

// ---- playing one note
// cut: how dark it is when played softly and what loud adds. gain: so that all of them are about as loud. off: how fast it goes quiet after its length.
// early: a flute needs a moment to speak, so it breathes in a little before the beat.
// A note with `damp` stops at once, like a finger back on the string.
const PLAY = {
  tranh: { cut: 1500, open: 6500, gain: 1, ring: 0.22, off: 0.13 }, bau: { cut: 1500, open: 3200, gain: 0.86, ring: 0.05, off: 0.08, early: 0.014 }, sao: { cut: 2200, open: 5200, gain: 0.9, ring: 0, off: 0.03, early: 0.022 },
  bass: { cut: 420, open: 900, gain: 1.05, ring: 0.04, off: 0.07 }, trung: { cut: 2000, open: 6000, gain: 0.95, ring: 0.5, off: 0.2 }, bell: { cut: 5000, open: 9000, gain: 0.6, ring: 0.9, off: 0.3 },
  tung: { cut: 500, open: 3200, gain: 1.05, ring: 0.6, off: 0.1 }, cac: { cut: 2200, open: 7000, gain: 1, ring: 0.3, off: 0.1 },
};
const PLAIN = { cut: 2600, open: 8000, gain: 1, ring: 0.3, off: 0.1 };
const DRUMS = new Set(['tung', 'cac', 'song', 'phach', 'clip', 'clop', 'coin']);
let turn = 0;

// Gives back when the note is over, 0 when it can't be played.
export function playNote(ctx, out, t, e) {
  if (!DRUMS.has(e.inst) && e.inst !== 'bass' && !has(e.inst)) e = { ...e, inst: 'tranh' };        // still being made: the zither stands in
  const list = shelf.kept[e.inst], P = PLAY[e.inst] || PLAIN;
  if (!list || !list.length) return 0;
  t = Math.max(ctx.currentTime, t - (P.early || 0));
  let one, rate;
  turn++;
  if (DRUMS.has(e.inst)) { one = list[turn % list.length]; rate = 1 + ((turn * 7) % 5 - 2) * 0.008; }
  else {
    // The closest one. Every second time the next closest, so the same note twice is never exactly the same.
    let a = null, b = null;
    for (const x of list) { const k = Math.abs(x.midi - e.midi); if (!a || k < Math.abs(a.midi - e.midi)) { b = a; a = x; } else if (!b || k < Math.abs(b.midi - e.midi)) b = x; }
    one = b && turn % 2 && Math.abs(b.midi - e.midi) <= 2 ? b : a;
    rate = 2 ** ((e.midi - one.midi + one.cents / 100) / 12);
  }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), flute = e.inst === 'sao', dur = Math.max(0.04, e.dur), off = t + dur + (e.damp ? 0 : P.ring), fall = e.damp ? 0.05 : P.off;
  s.buffer = one.buf;
  if (flute) { s.loop = true; s.loopStart = one.from; s.loopEnd = one.to; }
  // Sliding in: from a little lower or higher, fast at first and then slower
  if (e.from) { const k = e.glide / 3.2; s.playbackRate.setValueAtTime(rate * 2 ** (e.from / 1200), t); s.playbackRate.setTargetAtTime(rate, t + (flute ? 0.012 : 0.004), k); } else s.playbackRate.setValueAtTime(rate, t);
  // The shake: starts late and grows
  const deep = !e.shake ? 0 : e.inst === 'bau' ? 34 : e.inst === 'sao' ? 17 : e.inst === 'tranh' ? 13 : 0;
  if (deep) {
    const o = ctx.createOscillator(), m = ctx.createGain(), late = t + (e.inst === 'bau' ? 0.16 : e.inst === 'sao' ? 0.26 : 0.2);
    o.frequency.value = (e.inst === 'sao' ? 4.8 : 5.6) + (turn % 5) * 0.09;
    m.gain.value = 0; m.gain.setValueAtTime(0, t); m.gain.setValueAtTime(0, late); m.gain.linearRampToValueAtTime(rate * deep * 0.000578, late + 0.3);
    o.connect(m); m.connect(s.playbackRate);
    if (flute) { const am = ctx.createGain(); am.gain.value = 0; am.gain.setValueAtTime(0, t); am.gain.setValueAtTime(0, late); am.gain.linearRampToValueAtTime(e.vel * P.gain * 0.08, late + 0.3); am.gain.setTargetAtTime(0, Math.max(off, late + 0.3), fall); o.connect(am); am.connect(g.gain); }
    o.start(t); o.stop(off + fall * 5);
  }
  f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.value = Math.min(ctx.sampleRate * 0.45, P.cut + P.open * e.vel * e.vel);
  const vol = e.vel * P.gain;
  if (flute) {                    // a breath: in, a small swell, out
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * 0.92, t + 0.02);
    if (dur > 0.35) { g.gain.linearRampToValueAtTime(vol * 1.06, t + dur * 0.55); g.gain.linearRampToValueAtTime(vol * 0.9, off); }
  } else g.gain.setValueAtTime(vol, t);
  g.gain.setTargetAtTime(0, off, fall);
  s.connect(f); f.connect(g); g.connect(out);
  const end = flute ? off + fall * 7 : Math.min(off + fall * 5, t + one.buf.duration / rate);
  s.start(t); s.stop(end);
  return end;
}
