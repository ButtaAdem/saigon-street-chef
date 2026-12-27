// Turns a song into a plan: who plays what, when and how loud, one bar at a time.
// Only numbers in here, no sound. The same bar always gives the same plan.
import { SONGS, readBars, readChords } from './songs.js';

// ---- grooves: [step in sixteenths, what, how loud]. Bass: r root, 5 fifth, 8 octave. Comp: which chord note.
// drum and wood come in when the kitchen gets busy, full when the combo is 5.
const GROOVES = {
  drift: { bar: 8, swing: 0, bass: [[0, 'r', 0.8, 7]], comp: [[2, 1, 0.4], [4, 2, 0.5], [6, 3, 0.42]],
    drum: [[0, 'tung', 0.3]], wood: [[4, 'song', 0.2]], full: [[6, 'cac', 0.2]] },
  chill: { bar: 8, swing: 0.012, bass: [[0, 'r', 0.9, 3], [3, '5', 0.55, 2], [6, 'r', 0.65, 2]], comp: [[1, 2, 0.3], [2, 1, 0.42], [5, 3, 0.36], [7, 2, 0.3]],
    drum: [[0, 'tung', 0.75], [3, 'tung', 0.32], [4, 'cac', 0.45], [6, 'tung', 0.5]], wood: [[2, 'song', 0.4], [6, 'song', 0.34], [7, 'phach', 0.2]],
    full: [[1, 'coin', 0.3], [3, 'coin', 0.45], [5, 'coin', 0.3], [7, 'coin', 0.5], [5, 'cac', 0.24], [7, 'cac', 0.4]] },
  play: { bar: 8, swing: 0.012, bass: [[0, 'r', 0.85, 2], [4, '5', 0.65, 2]], comp: [[2, 1, 0.45], [2, 2, 0.4], [6, 1, 0.38], [6, 3, 0.36]],
    drum: [[0, 'tung', 0.55], [4, 'tung', 0.35], [6, 'cac', 0.3]], wood: [[2, 'song', 0.42], [3, 'phach', 0.18], [6, 'song', 0.42], [7, 'phach', 0.24]],
    full: [[2, 'coin', 0.4], [6, 'coin', 0.45], [4, 'cac', 0.35], [7, 'cac', 0.3]] },
  lull: { bar: 8, swing: 0, bass: [[0, 'r', 0.75, 7]], comp: [[2, 1, 0.4], [4, 2, 0.44], [5, 3, 0.3], [6, 1, 0.36]],
    drum: [[0, 'tung', 0.25]], wood: [[4, 'song', 0.18]], full: [[6, 'cac', 0.2]] },
  fest: { bar: 16, swing: 0.008, bass: [[0, 'r', 0.9, 4], [6, '5', 0.55, 2], [8, 'r', 0.8, 4], [14, '5', 0.55, 2]], comp: [[4, 1, 0.42], [4, 2, 0.38], [10, 3, 0.34], [12, 1, 0.4], [12, 2, 0.36]],
    drum: [[0, 'tung', 0.8], [6, 'tung', 0.45], [8, 'tung', 0.7], [4, 'cac', 0.5], [12, 'cac', 0.55], [14, 'cac', 0.26]], wood: [[2, 'song', 0.34], [6, 'song', 0.4], [10, 'song', 0.34], [14, 'song', 0.42], [15, 'phach', 0.2]],
    full: [[2, 'coin', 0.36], [4, 'coin', 0.5], [6, 'coin', 0.36], [10, 'coin', 0.36], [12, 'coin', 0.52], [14, 'coin', 0.36], [3, 'cac', 0.26], [7, 'cac', 0.32], [11, 'tung', 0.42]] },
  rush: { bar: 16, swing: 0, bass: [[0, 'r', 0.95, 3], [4, 'r', 0.6, 2], [6, '5', 0.65, 2], [8, 'r', 0.9, 3], [12, '8', 0.62, 2], [14, '5', 0.65, 2]], comp: [[2, 2, 0.34], [4, 1, 0.4], [4, 3, 0.36], [7, 2, 0.28], [10, 2, 0.34], [12, 1, 0.4], [12, 3, 0.36], [15, 2, 0.28]],
    drum: [[0, 'tung', 0.9], [3, 'tung', 0.42], [6, 'tung', 0.55], [8, 'tung', 0.8], [11, 'tung', 0.45], [4, 'cac', 0.6], [12, 'cac', 0.65], [14, 'cac', 0.36], [15, 'cac', 0.42]], wood: [[2, 'song', 0.42], [6, 'song', 0.4], [7, 'phach', 0.24], [10, 'song', 0.42], [14, 'song', 0.4], [15, 'phach', 0.26]],
    full: [[0, 'coin', 0.4], [2, 'coin', 0.36], [4, 'coin', 0.55], [6, 'coin', 0.36], [8, 'coin', 0.4], [10, 'coin', 0.36], [12, 'coin', 0.58], [14, 'coin', 0.4], [2, 'cac', 0.3], [7, 'cac', 0.36], [10, 'cac', 0.32], [13, 'tung', 0.45]] },
  // The horse: clip, clop-clop
  gallop: { bar: 16, swing: 0, bass: [[0, 'r', 0.9, 3], [6, '5', 0.5, 2], [8, 'r', 0.82, 3], [12, '5', 0.62, 3]], comp: [[4, 1, 0.38], [4, 2, 0.36], [6, 3, 0.28], [12, 1, 0.38], [12, 2, 0.36], [14, 3, 0.28]],
    hoof: [[0, 'clip', 0.55], [2, 'clop', 0.32], [3, 'clop', 0.4], [4, 'clip', 0.46], [6, 'clop', 0.3], [7, 'clop', 0.38], [8, 'clip', 0.52], [10, 'clop', 0.32], [11, 'clop', 0.4], [12, 'clip', 0.46], [14, 'clop', 0.3], [15, 'clop', 0.38]],
    drum: [[0, 'tung', 0.8], [8, 'tung', 0.7], [14, 'tung', 0.42], [4, 'cac', 0.5], [12, 'cac', 0.55]], wood: [[4, 'song', 0.36], [12, 'song', 0.38]],
    full: [[4, 'coin', 0.5], [12, 'coin', 0.52], [2, 'coin', 0.3], [6, 'coin', 0.34], [10, 'coin', 0.3], [14, 'coin', 0.34], [6, 'cac', 0.34], [7, 'cac', 0.4], [10, 'tung', 0.4]] },
};

// ---- which song where. form: the parts in order, then back to number `loop`, so the intro is only heard once.
// vol: softer where the kitchen is loud, so the effects stay on top.
// lead: who sings. up: octaves up. deco 1 plain, 2 with little extras, 3 full (octaves, tremolo). with: layers that are on even when it's calm.
const song = (lead, up, deco, more) => ({ part: 'tune', lead, up, deco, with: [], ...more });
const part = (name, lead, up, more) => ({ part: name, lead, up, deco: 1, with: [], ...more });
export const MIXES = {
  title: { song: 'ly-cay-bong', bpm: 72, vol: 0.82, groove: 'drift', form: [
    part('intro', 'tranh', 0), song('sao', 1, 1), part('turn', 'tranh', 0),
    song('bau', 0, 2, { with: ['second'] }), part('inter', 'tranh', 1), song('sao', 1, 2, { with: ['second', 'bell'] }), part('turn', 'tranh', 0)] },
  day: { song: 'trong-com', bpm: 132, vol: 0.5, groove: 'fest', form: [
    part('intro', 'tranh', 1, { with: ['drum'] }), song('tranh', 1, 1), part('turn', 'tranh', 1),
    song('sao', 1, 2, { with: ['wood'] }), part('inter', 'trung', 1, { with: ['wood', 'drum'] }), song('tranh', 1, 3, { with: ['wood', 'second'] }), part('turn', 'tranh', 1)] },
  easy: { song: 'bac-kim-thang', bpm: 104, vol: 0.6, groove: 'play', form: [
    part('intro', 'trung', 1), song('tranh', 1, 1), song('trung', 1, 1, { with: ['wood'] }), part('turn', 'tranh', 0),
    song('sao', 1, 2, { with: ['wood'] }), song('talk', 1, 2, { with: ['wood', 'second'] }), part('inter', 'tranh', 0),
    song('bau', 0, 1), song('tranh', 0, 2, { with: ['second'] }), part('turn', 'trung', 1),
    song('trung', 1, 2, { with: ['wood', 'second'] }), song('sao', 1, 1, { with: ['wood', 'bell'] }), part('inter', 'trung', 1, { with: ['wood'] }), song('tranh', 1, 3, { with: ['wood', 'drum', 'second'] }), part('turn', 'tranh', 0)] },
  night: { song: 'ly-cay-bong', bpm: 92, vol: 0.52, groove: 'chill', floor: { wood: 0.7, drum: 0.45 }, form: [
    part('intro', 'bau', 0), song('tranh', 0, 1), part('turn', 'tranh', 0),
    song('sao', 1, 2), part('inter', 'tranh', 1), song('bau', 0, 1, { with: ['second'] }), part('turn', 'tranh', 0),
    song('tranh', 0, 3, { with: ['second'] }), part('inter', 'sao', 0)] },
  ride: { song: 'ly-ngua-o', bpm: 118, vol: 0.52, groove: 'gallop', form: [
    part('intro', 'tranh', 0), song('tranh', 0, 1), part('turn', 'tranh', 0),
    song('sao', 1, 2, { with: ['drum'] }), part('inter', 'tranh', 0, { with: ['drum'] }), song('tranh', 0, 3, { with: ['drum', 'second'] }), part('turn', 'tranh', 0)] },
  rush: { song: 'trong-com', bpm: 148, vol: 0.48, groove: 'rush', floor: { drum: 0.8, wood: 0.7 }, form: [
    part('intro', 'tranh', 1), song('tranh', 1, 3), part('turn', 'tranh', 1),
    song('sao', 1, 2, { with: ['second'] }), part('inter', 'trung', 1), song('talk', 1, 2, { with: ['second'] }), part('turn', 'tranh', 1)] },
  cosy: { song: 'bac-kim-thang', bpm: 76, vol: 0.76, groove: 'lull', form: [
    part('intro', 'tranh', 0), song('bau', 0, 1), song('sao', 0, 1), part('turn', 'tranh', 0),
    song('bau', 0, 2, { with: ['second'] }), song('tranh', 0, 2), part('inter', 'trung', 0), song('sao', 0, 2, { with: ['second'] }), song('bau', 0, 2, { with: ['second', 'bell'] }), part('turn', 'tranh', 0)] },
};
for (const m of Object.values(MIXES)) { m.loop = 1; m.floor ||= {}; }

// Every place has its own voice: the zither in the alley, the flute at the market, the one-string by the river.
// That instrument sings the first round, and the one it pushed away takes its later rounds.
const VOICE = { alley: 'tranh', market: 'sao', river: 'bau' };
const BY_SONG = { 'ly-cay-bong': 'night', 'trong-com': 'day', 'bac-kim-thang': 'easy', 'ly-ngua-o': 'ride' };
const local = {};
export const mixName = name => MIXES[name] ? name : BY_SONG[name] || 'day';
export function mixFor(name, place = 'alley') {
  const mix = MIXES[name = mixName(name)], voice = VOICE[place];
  if (name === 'title' || !voice || place === 'alley') return mix;
  const id = name + ' ' + place, first = mix.form.find(p => p.part === 'tune').lead;
  if (first === voice) return mix;
  const ups = { sao: 1, bau: mix.song === 'trong-com' ? 1 : 0, tranh: mix.song === 'trong-com' ? 1 : 0 };
  const swap = p => { const lead = p.lead === first ? voice : p.lead === voice ? first : p.lead; return p.part !== 'tune' || lead === p.lead ? p : { ...p, lead, up: ups[lead] }; };
  return local[id] ||= { ...mix, form: mix.form.map(swap) };
}

// ---- the songs, read once
const books = {};
export function book(id) {
  if (books[id]) return books[id];
  const s = SONGS[id], b = { song: s, bar: s.bar, tune: readBars(s.tune), chords: readChords(s.chords, s), second: readBars(s.second), fills: {} };
  for (const k in s.fills) b.fills[k] = readBars(s.fills[k])[0];
  for (const p of ['intro', 'turn', 'inter']) b[p] = { tune: readBars(s[p].tune), chords: readChords(s[p].chords, s) };
  b.pitches = [...new Set(b.tune.flat().map(n => n.midi))].sort((x, y) => x - y);
  return books[id] = b;
}
const partOf = (b, name) => name === 'tune' ? b : b[name];
export const barsIn = (mix, i) => partOf(book(mix.song), mix.form[i].part).tune.length;
export const barSeconds = (mix, faster = 1) => book(mix.song).bar * 15 / (mix.bpm * faster);
export function loopSeconds(mix) { let n = 0; for (let i = mix.loop; i < mix.form.length; i++) n += barsIn(mix, i); return n * barSeconds(mix); }

// A small wobble that is always the same for the same note, -1 to 1.
export function wob(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16;
  return (h & 0xffff) / 32767.5 - 1;
}

// The next note of the song's own scale, up or down.
export function scaleStep(song, midi, by) {
  const has = m => song.scale.includes((((m - song.root) % 12) + 12) % 12);
  let m = midi;
  for (let n = Math.abs(by), d = Math.sign(by); n > 0;) { m += d; if (has(m)) n--; }
  return m;
}

const high = m => m > 91 ? m - 12 : m;
const PARTNER = { tranh: 'bau', sao: 'tranh', bau: 'sao', trung: 'tranh', talk: 'bau' };
export const LAYERS = ['drum', 'wood', 'second', 'flute', 'full', 'bell'];

// One bar. on: { drum, wood, second, flute, full, bell } true when that layer is on. Times are seconds from the bar line.
// Each note: { t, track, inst, midi, vel, dur, ... } with from (cents it slides in from) and glide (seconds), shake (vibrato), main (a real note of the song).
export function planBar(mix, at, bar, on, faster = 1, pickup = false) {
  const b = book(mix.song), sec = mix.form[at], p = partOf(b, sec.part), g = GROOVES[mix.groove], S = b.song;
  const s16 = 15 / (mix.bpm * faster), out = [], real = sec.part === 'tune', last = bar === p.tune.length - 1;
  const phraseEnd = last || (bar + 1) % S.phrase === 0, seed = at * 97 + bar;
  const swing = step => (step % 2 ? g.swing : 0);
  let n = 0;
  const add = (track, inst, step, midi, vel, dur, more) => {
    n++;
    const lead = track === 'lead' || track === 'flute';
    const e = { t: step * s16 + swing(step) + wob(seed, n, 1) * (lead ? 0.004 : 0.007), track, inst, midi, vel: Math.max(0.08, vel * (1 + wob(seed, n, 2) * 0.1)), dur };
    if (more) Object.assign(e, more);
    if (e.exact !== undefined) e.t = e.exact;
    out.push(e);
    return e;
  };

  // The song
  const talk = sec.lead === 'talk', who = talk ? (Math.floor(bar / S.phrase) % 2 ? 'sao' : 'tranh') : sec.lead;
  const up = sec.up * 12, slow = who === 'sao' || who === 'bau', shape = 0.92 + 0.12 * Math.sin(Math.PI * ((bar % S.phrase) + 0.5) / S.phrase);
  const tune = p.tune[bar], prev = bar ? p.tune[bar - 1] : null, soon = p.tune[bar + 1];
  tune.forEach((x, i) => {
    const before = i ? tune[i - 1] : prev && prev[prev.length - 1], long = x.len * s16, gap = tune[i + 1] ? tune[i + 1].at - x.at : x.len;
    const accent = x.at === 0 ? 0.12 : x.at % 4 === 0 ? 0.05 : x.at % 2 ? -0.09 : 0;
    const midi = x.midi + up, deep = 1 + 0.32 * Math.max(0, Math.min(1, (67 - midi) / 9));   // low notes get a push, or the bass covers them
    const vel = ((real ? 0.66 : 0.52) + accent) * shape * deep;
    const near = before ? Math.max(-500, Math.min(500, (before.midi - x.midi) * 100)) : 0;
    const more = { main: real, shake: long > 0.4 ? 1 : 0 };
    if (who === 'bau') { more.from = near || -150; more.glide = Math.min(0.085, long * 0.3); }
    else if (who === 'sao') { more.from = !before || x.len >= 4 ? -70 : Math.sign(near) * 30; more.glide = 0.07; }
    else if (who === 'tranh' && (x.at === 0 && x.len >= 3 || x.len >= 6)) { more.from = -60; more.glide = 0.08; }
    // The same note twice needs a short breath between, or it sounds like one long note
    const next = tune[i + 1] || (soon && soon[0] && soon[0].at === 0 ? soon[0] : null), breath = next && next.midi === x.midi ? 0.76 : x.len >= 4 ? 0.95 : 1;
    const hold = slow ? Math.max(0.09, Math.min(long, gap * s16) * breath) : long;
    // Tremolo: a long zither note played again and again, soft to loud to soft
    if (who === 'tranh' && sec.deco >= 3 && x.len >= 8) {
      add('lead', who, x.at, midi, vel, 0.12, { ...more, damp: true });
      const k = Math.floor((x.len - 2) * 2 * Math.min(1, s16 / 0.09));
      for (let j = 1; j < k; j++) add('lead', who, x.at + j * (x.len - 1) / k, midi, vel * (0.32 + 0.3 * Math.sin(Math.PI * j / k)), 0.1, j < k - 1 ? { damp: true } : undefined);
    } else add('lead', who, x.at, midi, vel, hold, more);
    if (x.grace) add('lead', who, x.at, x.grace + up, vel * 0.55, 0.08, { exact: x.at * s16 - 0.075 });
    // Our own little extras: a flick from the note above, and the octave below on strong notes
    else if (sec.deco >= 2 && !slow && x.at % 8 === 0 && x.len >= 2 && (bar + i) % 2 === 1) add('lead', who, x.at, scaleStep(S, midi, 1), vel * 0.42, 0.06, { exact: x.at * s16 - 0.065 });
    if (sec.deco >= 2 && who === 'sao' && x.len >= 6 && !x.grace) add('lead', who, x.at, scaleStep(S, midi, 1), vel * 0.4, 0.07, { exact: x.at * s16 - 0.07 });
    if (sec.deco >= 3 && who === 'tranh' && x.at % 4 === 0) add('lead', who, x.at, midi - 12, vel * 0.5, long, { exact: x.at * s16 + 0.012 });
    if (sec.deco >= 2 && who === 'trung' && x.at % 4 === 0) add('lead', who, x.at, midi - 12, vel * 0.5, long);
    // Combo: a flute sings along, an octave up. When a flute already leads, the two play a duet.
    if (on.flute) add('flute', 'sao', x.at, high(who === 'sao' ? scaleStep(S, midi, 2) : midi + 12), vel * 0.8, Math.max(0.09, Math.min(long, gap * s16) * breath), { from: x.len >= 4 ? -60 : 0, glide: 0.06, shake: long > 0.4 ? 1 : 0 });
  });

  // Bass and the soft strings behind the song
  const chords = p.chords[bar], chordAt = step => chords[Math.min(chords.length - 1, Math.floor(step * chords.length / S.bar))];
  const low = pc => 40 + ((pc - 40 % 12) + 12) % 12;                                   // E2 to D#3
  const bassLine = g.bass.filter(([step]) => !(last && !real && step > 0));
  if (chords.length > 1) for (let i = 1; i < chords.length; i++) { const step = i * S.bar / chords.length; if (chords[i].root !== chords[i - 1].root && !bassLine.some(x => x[0] === step)) bassLine.push([step, 'r', 0.7, 3]); }
  for (const [step, what, vel, len] of bassLine) {
    const root = low(chordAt(step).root), midi = what === '5' ? (root + 7 > 52 ? root - 5 : root + 7) : what === '8' ? (root + 12 > 53 ? root : root + 12) : root;
    add('bass', 'bass', step, midi, vel, len * s16);
  }
  // They stay out of the way: below the song when there's space, above it when the song goes low.
  const sung = tune.length ? tune.map(x => x.midi + up) : [69], bottom = Math.min(...sung), from = bottom >= 63 ? Math.max(52, bottom - 11) : Math.max(...sung) + 3;
  for (const [step, i, vel] of g.comp) {
    if (sec.part === 'intro' && step > S.bar / 2) continue;
    const c = chordAt(step), tones = [];
    for (let m = from; tones.length < 4; m++) if (c.notes.includes(m % 12)) tones.push(m);
    add('comp', 'tranh', step, tones[Math.min(from < bottom ? 2 : 3, i)], vel * (who === 'tranh' ? 0.85 : 1), 2 * s16);
  }

  // Second voice, and short answers where the song holds a note
  if (on.second && real) {
    const inst = PARTNER[sec.lead], shift = up - (sec.lead === 'sao' && up ? 12 : 0);
    b.second[bar].forEach((x, i) => {
      const was = i ? b.second[bar][i - 1].midi : x.midi - 2, long = x.len * s16;
      add('second', inst, x.at, x.midi + shift, 0.5 + (x.at === 0 ? 0.05 : 0), long * 0.96, inst === 'tranh' ? undefined : { from: inst === 'bau' ? Math.max(-400, Math.min(400, (was - x.midi) * 100)) : -40, glide: 0.09, shake: long > 0.4 ? 1 : 0 });
    });
  }
  if (real && (sec.deco >= 2 || on.second) && b.fills[bar + 1]) for (const x of b.fills[bar + 1]) add('comp', 'tranh', x.at, x.midi + (up && who !== 'trung' ? 12 : 0), 0.42 + 0.02 * x.at / S.bar, x.len * s16);
  // A run over all the strings to lead back into the song
  if ((last && (!real || sec.deco >= 2)) || pickup) {
    let m = scaleStep(S, S.root - 1, 1) + (S.root > 66 ? 0 : 12);
    for (let i = 0; i < 7; i++) { add('comp', 'tranh', S.bar, m, 0.26 + i * 0.045, 0.2, { exact: S.bar * s16 - (7 - i) * 0.052, damp: i < 6 }); m = scaleStep(S, m, 1); }
  }

  // Drums, wood, coins
  const hit = (track, list) => { for (const [step, inst, vel] of list) add(track, inst, step, 0, vel, 0.2); };
  if (g.hoof) hit('hoof', g.hoof);
  if (on.wood) hit('wood', g.wood);
  if (on.drum) {
    const end = S.bar - 4;
    hit('drum', (phraseEnd || pickup) ? g.drum.filter(x => x[0] < end) : g.drum);
    if (phraseEnd || pickup) hit('drum', [[end, 'tung', 0.5], [end + 1, 'cac', 0.3], [end + 2, 'tung', 0.55], [end + 3, 'cac', 0.45]]);
  } else if (pickup) hit('lead', []);
  if (pickup) for (let i = 0; i < 8; i++) add('drum', i % 2 ? 'cac' : 'tung', S.bar - 4 + i / 2, 0, 0.3 + i * 0.07, 0.2);
  if (on.full) hit('full', g.full);
  if (on.bell) {
    const c = chordAt(0).notes, base = 84;
    for (let i = 0; i < S.bar / 4; i++) { const pc = c[(i + bar) % c.length]; add('bell', 'bell', i * 4 + 2, base + ((pc - base % 12) + 12) % 12, 0.34 + (i % 2) * 0.08, 0.5); }
    if (bar % S.phrase === 0) add('bell', 'bell', 0, base + ((c[0] - base % 12) + 12) % 12, 0.5, 1);
  }
  return out.sort((x, y) => x.t - y.t);
}

// ---- short tunes for big moments, all cut from the four songs
const cut = (id, from, to) => { const b = book(id), out = []; for (let i = from; i <= to; i++) for (const x of b.tune[i - 1]) out.push({ ...x, at: x.at + (i - from) * b.bar }); return out; };
export const JINGLES = ['win', 'star', 'regular', 'unlock', 'open', 'close'];
export function planJingle(name, n = 0, songId = 'trong-com') {
  const out = [], add = (t, inst, midi, vel, dur, more) => out.push({ t, inst, midi, vel, dur, ...more });
  const line = (notes, s16, up, insts) => { for (const x of notes) for (const [inst, oct, vel] of insts) {
    add(x.at * s16, inst, x.midi + up + oct, vel, x.len * s16, { main: oct === 0, shake: x.len * s16 > 0.4 ? 1 : 0 });
    if (x.grace && oct === 0) add(Math.max(0, x.at * s16 - 0.07), inst, x.grace + up + oct, vel * 0.5, 0.07);
  } };
  if (name === 'win') {                                   // "Tình bằng có cái trống cơm", with everybody
    const s = 15 / 152;
    line(cut('trong-com', 1, 2), s, 12, [['tranh', 0, 0.8], ['tranh', 12, 0.5], ['sao', 12, 0.55]]);
    for (const [k, m] of [[0, 48], [4, 43], [8, 41], [12, 43], [16, 48], [20, 43], [24, 41], [28, 43], [32, 48]]) add(k * s, 'bass', m, 0.8, 0.4);
    for (const k of [0, 6, 8, 14, 16, 22, 24]) add(k * s, 'tung', 0, 0.75, 0.3);
    for (const k of [4, 12, 20, 28, 29, 30, 31]) add(k * s, 'cac', 0, k > 28 ? 0.4 + (k - 28) * 0.1 : 0.55, 0.2);
    for (let i = 0; i < 8; i++) add(32 * s - (8 - i) * 0.045, 'tranh', [60, 62, 64, 67, 69, 72, 74, 76][i], 0.3 + i * 0.05, 0.3);
    for (const [m, v] of [[60, 0.6], [67, 0.6], [72, 0.7], [76, 0.7], [84, 0.6]]) add(32 * s + (m - 60) * 0.0015, 'tranh', m, v, 0.8);
    add(32 * s, 'sao', 84, 0.6, 0.75, { shake: 1 }); add(32 * s, 'bell', 84, 0.7, 0.8); add(32 * s + 0.09, 'bell', 91, 0.5, 0.7); add(32 * s, 'tung', 0, 1, 0.4); add(32 * s, 'coin', 0, 0.8, 0.2);
  } else if (name === 'star') {                          // one, two, three: each one higher and fuller. In C, so they fit on top of the win.
    const k = Math.max(0, Math.min(2, n | 0)), notes = [[67, 72], [72, 74, 76], [76, 79, 81, 84]][k], step = 0.075;
    notes.forEach((m, i) => { add(i * step, 'trung', m, 0.6 + k * 0.08, 0.3); add(i * step, 'bell', m + 12, 0.35 + k * 0.08, 0.6); });
    const end = (notes.length - 1) * step, top = notes[notes.length - 1];
    add(end, 'tranh', top, 0.6 + k * 0.1, 0.8); add(end, 'tung', 0, 0.55 + k * 0.2, 0.3);
    if (k) add(end, 'tranh', top - 8 + (k === 2 ? 1 : 0), 0.5, 0.8);
    if (k === 2) { for (const m of [60, 64, 67, 72]) add(end, 'tranh', m, 0.55, 1); add(end + 0.06, 'bell', 91, 0.5, 1); add(end + 0.14, 'bell', 96, 0.4, 1); add(end, 'coin', 0, 0.7, 0.2); add(end, 'cac', 0, 0.5, 0.2); }
  } else if (name === 'regular') {                       // "Bắc kim thang", two bars, small and cute
    line(cut('bac-kim-thang', 1, 2).map(x => ({ ...x, at: x.at - 4 })), 15 / 116, 12, [['trung', 0, 0.62], ['bell', 0, 0.3]]);
    for (const [k, m] of [[4, 43], [8, 38], [10, 43]]) add(k * 15 / 116, 'bass', m, 0.6, 0.3);
    add(12 * 15 / 116, 'trung', 79, 0.6, 0.3); add(12 * 15 / 116, 'bell', 91, 0.45, 1); add(12 * 15 / 116 + 0.09, 'bell', 98, 0.35, 1); add(12 * 15 / 116, 'sao', 79, 0.45, 0.45, { shake: 1 });
  } else if (name === 'unlock') {                        // "Khớp con ngựa ngựa ô", quick, with a sparkle run
    line(cut('ly-ngua-o', 1, 2).map(x => ({ ...x, at: x.at - 4, len: Math.min(x.len, 6) })), 15 / 168, 0, [['tranh', 0, 0.7], ['trung', 0, 0.42]]);
    const end = 12 * 15 / 168;
    for (let i = 0; i < 9; i++) add(end + i * 0.05, 'bell', [74, 76, 79, 81, 84, 86, 88, 91, 93][i], 0.3 + i * 0.02, 0.6);
    for (const m of [55, 62, 67, 74]) add(end, 'tranh', m, 0.55, 0.9);
    add(end, 'tung', 0, 0.7, 0.3); add(end, 'coin', 0, 0.6, 0.2);
  } else if (name === 'open') {                          // two bars of the song the day will play
    const [id, from, to, bpm, up, skip] = { 'trong-com': ['trong-com', 6, 7, 190, 12, 0], 'ly-cay-bong': ['ly-cay-bong', 1, 3, 118, 0, 4], 'bac-kim-thang': ['bac-kim-thang', 1, 3, 120, 12, 4], 'ly-ngua-o': ['ly-ngua-o', 1, 2, 160, 0, 4] }[songId] || ['trong-com', 6, 7, 190, 12, 0];
    const s = 15 / bpm, root = SONGS[id].root;
    line(cut(id, from, to).map(x => ({ ...x, at: x.at - skip, len: Math.min(x.len, 6) })), s, up, [['tranh', 0, 0.72], ['sao', id === 'ly-cay-bong' || id === 'ly-ngua-o' ? 0 : 0, 0.4]]);
    add(0, 'bell', 84, 0.5, 1); add(0.16, 'bell', 84, 0.35, 1);
    for (const k of [0, 4, 8, 12]) add(k * s, k % 8 ? 'cac' : 'tung', 0, 0.55, 0.2);
    add(0, 'bass', 40 + ((root - 40) % 12 + 12) % 12, 0.7, 0.5); add(8 * s, 'bass', 40 + ((root + 7 - 40) % 12 + 12) % 12, 0.6, 0.4);
  } else if (name === 'close') {                         // the last line of "Lý cây bông", soft
    line(cut('ly-cay-bong', 23, 24).map(x => ({ ...x, len: Math.min(x.len, 6) })), 15 / 84, 0, [['bau', 0, 0.6], ['tranh', 0, 0.35]]);
    const s = 15 / 84; for (const [k, m] of [[0, 57], [2, 64], [4, 60], [6, 67], [8, 55], [9, 62], [10, 67]]) add(k * s, 'tranh', m, 0.32, 0.6);
    add(0, 'bass', 45, 0.55, 0.8); add(8 * s, 'bass', 43, 0.6, 1); add(8 * s, 'bell', 86, 0.3, 1);
  }
  return out.sort((a, b) => a.t - b.t);
}
