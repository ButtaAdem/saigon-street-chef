// Plays the songs. Plans one bar at a time, a little ahead, and lets layers in and out on the bar lines.
import { MIXES, LAYERS, planBar, barsIn, barSeconds, mixFor, mixName } from './arrange.js';
import { SONGS } from './songs.js';
import { stock, stocked, work, canStart, playNote } from './instruments.js';
import { fitTo } from './recipes.js';

// Where everybody sits (left -1 to right 1), how much room you hear around them, and how loud they are.
const SEATS = {
  lead: { pan: -0.08, room: 0.2, vol: 0.62 }, flute: { pan: 0.22, room: 0.34, vol: 0.44 }, second: { pan: -0.34, room: 0.3, vol: 0.38 }, comp: { pan: 0.3, room: 0.26, vol: 0.3 },
  bass: { pan: 0, room: 0.05, vol: 0.37 }, drum: { pan: 0.1, room: 0.12, vol: 0.38 }, wood: { pan: 0.36, room: 0.16, vol: 0.72 }, hoof: { pan: -0.2, room: 0.16, vol: 0.56 },
  full: { pan: -0.3, room: 0.14, vol: 0.38 }, bell: { pan: 0.4, room: 0.4, vol: 0.46 },
};
const PLAN = 0.5, SOON = 0.25;         // seconds ahead: when a bar is planned, when a note is handed to the browser
const VOICES = 52, SPARE = 8;          // the last 8 are kept for the song itself and the bass
const FADE = 0.6;

export class Music {
  constructor(sound) {
    this.sound = sound; this.on = true; this.playing = false; this.name = 'day'; this.where = 'alley';
    this.busy = 0; this.combo = 0; this.late = false;
    this.deck = null; this.old = []; this.place = {};
    this.ends = new Float64Array(VOICES); this.log = null; this.solo = null;
    this.level = {}; for (const l of LAYERS) this.level[l] = false;
  }

  // ---- what the game calls
  // 'title', 'easy', 'day', 'night', 'rush', 'ride' or 'cosy', and the place: 'alley', 'market' or 'river'. The same again changes nothing.
  play(name, place = 'alley') { name = mixName(name); if (name !== this.name || place !== this.where || !this.playing) this.late = false; this.name = name; this.where = place; this.playing = true; }
  start(night = false) { this.play(night ? 'night' : 'day'); }
  stop() { this.playing = false; this.late = false; }
  heat(busy, combo) { if (this.sound.hush) return; this.busy += (busy - this.busy) * 0.02; this.combo = combo; }
  jingle(name, n) { this.sound.play(name, n); }              // 'win', 'star' (n: 0, 1, 2), 'regular', 'unlock', 'open', 'close'
  duck(seconds = 1) { if (this.sound.ctx) this.sound.dip(0.5, seconds); }
  hurry(on = true) { this.late = on; }                       // the last 15 seconds
  setOn(on) {
    this.on = on;
    const s = this.sound;
    if (s.ctx) for (const b of [s.musicBus, s.musicRoom]) if (b) b.gain.setTargetAtTime(on ? 1 : 0, s.ctx.currentTime, 0.04);
  }
  // The song that plays, for a small "now playing" line: { name, region: { en, vi } }
  get song() { return SONGS[MIXES[this.name].song]; }

  // Makes the instruments bit by bit, never more than 8 ms at a time, so nothing stutters. The zither, bass and drum come first.
  warm() {
    if (!this.sound.ctx || this.warming || stocked()) return;
    this.warming = true;
    stock(this.sound.ctx);
    const go = () => { const early = !canStart(), done = work(early ? 7 : 4); this.sound.furnish?.(); if (done) this.warming = false; else setTimeout(go, early ? 0 : 4); };
    setTimeout(go, 0);
  }

  // ---- every picture
  update(at) {
    const s = this.sound;
    if (!s.ctx || (at === undefined && !s.ready)) return;
    const now = at === undefined ? s.ctx.currentTime : at, want = this.playing && this.on ? mixFor(this.name, this.where) : null;
    while (this.old.length && this.old[0].gone < now) { const d = this.old.shift(); d.dry.disconnect(); d.wet.disconnect(); }
    if (this.deck && this.deck.mix !== want) this.leave(now);
    if (!want) return;
    if (!this.deck) { if (!canStart()) return; this.enter(want, now); }
    const d = this.deck;
    if (d.next < now) {                                    // the page was asleep: go on with the next line of the song
      const left = barsIn(d.mix, d.part) - d.bar, wait = (4 - d.bar % 4) % 4;
      if (wait >= left) this.nextPart(d); else d.bar += wait;
      d.next = now + 0.1; d.queue = []; d.i = 0;
    }
    while (d.next < now + PLAN) this.plan(d);
    // A few notes per picture, more only when they are really due
    for (let n = 0; d.i < d.queue.length && d.queue[d.i].t < now + SOON && (n < 4 || d.queue[d.i].t < now + 0.12);) { const e = d.queue[d.i++]; if (e.t > now - 0.03) { this.sing(d, e, now); n++; } }
  }

  // A new song: starts softly while the old one goes. One you heard before goes on at the start of a verse.
  enter(mix, now) {
    const { ctx, musicBus, musicRoom } = this.sound, name = this.name, was = this.place[name];
    const d = { name, mix, part: 0, bar: 0, next: now + 0.12, fast: 1, queue: [], i: 0, dry: ctx.createGain(), wet: ctx.createGain(), seats: {}, vol: {} };
    if (was) { d.part = was.part; if (was.bar > barsIn(mix, was.part) / 2) this.nextPart(d); }
    for (const g of [d.dry, d.wet]) { g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(mix.vol, now + FADE * (was ? 1 : 0.5)); }
    d.dry.connect(musicBus); if (musicRoom) d.wet.connect(musicRoom);
    for (const k in SEATS) {
      const c = SEATS[k], g = ctx.createGain(), send = ctx.createGain(), layer = LAYERS.includes(k);
      g.gain.value = layer ? 0 : c.vol; d.vol[k] = layer ? 0 : 1; send.gain.value = c.room;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = c.pan; g.connect(p); p.connect(d.dry); } else g.connect(d.dry);
      g.connect(send); send.connect(d.wet);
      d.seats[k] = g;
    }
    this.deck = d;
    fitTo(mix.song);
  }
  leave(now) {
    const d = this.deck;
    this.place[d.name] = { part: d.part, bar: d.bar };
    for (const g of [d.dry, d.wet]) { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now); g.gain.linearRampToValueAtTime(0, now + FADE); }
    d.gone = now + FADE + 0.1;
    this.old.push(d);
    this.deck = null;
  }
  nextPart(d) { d.part++; d.bar = 0; if (d.part >= d.mix.form.length) d.part = d.mix.loop; }

  // How loud each layer has to be in the next bar, 0 to 1. It takes a bit more to come in than to stay.
  layers(d) {
    const { busy, combo, level } = this;
    level.wood = busy >= (level.wood ? 0.24 : 0.35); level.drum = busy >= (level.drum ? 0.28 : 0.35); level.second = combo >= 2 || busy >= (level.second ? 0.45 : 0.6);
    level.flute = combo >= 3; level.full = combo >= 5; level.bell = combo >= 5;
    const sec = d.mix.form[d.part], out = {};
    for (const l of LAYERS) out[l] = Math.max(level[l] ? 1 : 0, d.mix.floor[l] || 0, sec.with.includes(l) ? 0.8 : 0);
    return out;
  }

  plan(d) {
    const vol = this.layers(d), pickup = this.late && d.fast === 1, len = barSeconds(d.mix, d.fast), from = d.next;
    if (pickup) vol.drum = Math.max(vol.drum, 0.8);
    for (const l of LAYERS) if (vol[l] !== d.vol[l]) { d.seats[l].gain.setTargetAtTime(vol[l] * SEATS[l].vol, Math.max(from - 0.02, 0), 0.14); d.vol[l] = vol[l]; }
    const bar = planBar(d.mix, d.part, d.bar, vol, d.fast, pickup);
    for (const e of bar) e.t += from;
    d.queue = d.queue.slice(d.i).concat(bar).sort((a, b) => a.t - b.t); d.i = 0;
    d.next = from + len; d.bar++;
    if (this.log) this.log.push({ song: d.name, part: d.part, bar: d.bar - 1, t: from, len, notes: bar });
    if (pickup) d.fast = 1.06; else if (!this.late) d.fast = 1;
    if (d.bar >= barsIn(d.mix, d.part)) this.nextPart(d);
  }

  sing(d, e, now) {
    if (this.solo && !this.solo.includes(e.track)) return;
    const song = e.track === 'lead' || e.track === 'bass', ends = this.ends;
    let free = -1;
    for (let i = song ? 0 : SPARE; i < VOICES; i++) if (ends[i] <= now) { free = i; break; }
    if (free < 0) { this.missed = (this.missed || 0) + 1; return; }
    ends[free] = playNote(this.sound.ctx, d.seats[e.track], Math.max(e.t, now), e);
  }
}
export { MIXES };
