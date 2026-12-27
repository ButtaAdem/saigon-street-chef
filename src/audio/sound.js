// Plays the recipes. Nothing starts before the first tap, and everything goes through one soft limiter.
import { RECIPES, LOOPS } from './recipes.js';
import { shelf } from './instruments.js';

// The way every sound takes: effects and music each have their own switch, music can dip for a moment,
// both share one room, then a limiter and a soft ceiling so it never cracks.
export function mixer(ctx) {
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const m = { fxBus: gain(1), musicBus: gain(1), musicRoom: gain(1), dipper: gain(1), dipperRoom: gain(1), fxRoom: gain(0.07), room: ctx.createConvolver(), roomOut: gain(1), master: gain(0.9) };
  const lim = ctx.createDynamicsCompressor(), top = ctx.createWaveShaper(), curve = new Float32Array(2049);
  lim.threshold.value = -10; lim.knee.value = 12; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16;
  for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.28 * Math.tanh((a - 0.6) / 0.28)); }
  top.curve = curve;
  m.room.normalize = false;
  m.fxBus.connect(lim); m.fxBus.connect(m.fxRoom); m.fxRoom.connect(m.room);
  m.musicBus.connect(m.dipper); m.dipper.connect(lim); m.musicRoom.connect(m.dipperRoom); m.dipperRoom.connect(m.room);
  m.room.connect(m.roomOut); m.roomOut.connect(lim);
  lim.connect(m.master); m.master.connect(top); top.connect(ctx.destination);
  return m;
}
// Big moments: the music goes to half (6 dB down) for so many seconds.
const DIP = { win: 3.4, star: 0.45, regular: 1.6, unlock: 1.5, open: 1.9, close: 2.2, badge: 0.7 };

export class Sound {
  constructor() {
    this.ctx = null; this.on = true; this.loops = {}; this.last = {};
    this.hush = false;            // true during the hidden practice run
    this.log = null;              // the page tests can read what played and when
  }

  // Call this from a tap.
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
      Object.assign(this, mixer(this.ctx));
      this.fxBus.gain.value = this.on ? 1 : 0;
      this.furnish();
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  furnish() { if (this.ctx && shelf.room && !this.room.buffer) this.room.buffer = shelf.room; }
  get ready() { return !!this.ctx && this.ctx.state === 'running'; }

  // n changes the sound a little (combo, star number, who it is). x puts it left (-1) or right (1), if you like.
  play(name, n, x) {
    if (this.hush) return;
    if (this.log) this.log.push({ name, n, at: performance.now(), heard: this.ready && this.on });
    if (!this.ready || !this.on || !RECIPES[name]) return;
    const t = this.ctx.currentTime;
    if (this.last[name] !== undefined && t - this.last[name] < 0.02) return;   // the same sound twice at once only gets loud
    this.last[name] = t;
    let out = this.fxBus;
    if (x && this.ctx.createStereoPanner) { out = this.ctx.createStereoPanner(); out.pan.value = Math.max(-0.6, Math.min(0.6, x * 0.6)); out.connect(this.fxBus); }
    RECIPES[name](this.ctx, out, t + 0.001, n);
    if (DIP[name]) this.dip(0.5, DIP[name]);
  }
  // Music steps back, and is back 0.4 s after the moment.
  dip(to, hold) {
    const t = this.ctx.currentTime;
    for (const g of [this.dipper.gain, this.dipperRoom.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.04); g.setTargetAtTime(1, t + hold, 0.13); }
  }

  setOn(on) { this.on = on; if (this.ctx) this.fxBus.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.02); }

  loop(name, level, extra) {
    if (!this.ready || this.hush) return;
    if (!this.loops[name]) { if (!level) return; this.loops[name] = { set: LOOPS[name](this.ctx, this.fxBus), was: null, extra: null }; }
    const l = this.loops[name];
    if (name !== 'engine' && l.was === level && l.extra === extra) return;
    l.was = level; l.extra = extra;
    l.set(level, this.ctx.currentTime, extra);
  }
  // hot: 0 to 1, how close something is to burning. The sizzle gets faster.
  sizzle(grill, pot, hot = 0) { this.loop('grill', grill, Math.round(hot * 10) / 10); this.loop('pot', pot); }
  engine(speed, on = true) { if (this.loops.engine || on) this.loop('engine', speed || 0.001, on); }
  market(level) { this.loop('market', level); }
  rain(level) { this.loop('rain', level); }
  quiet() { this.loop('grill', 0, 0); this.loop('pot', 0); this.engine(0, false); this.market(0); this.rain(0); }

  // The tab is hidden: stop everything, not just the game.
  sleep() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); }
}
