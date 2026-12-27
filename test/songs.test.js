// The songs: right notes, right lengths, and only ever one at a time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SONGS, credits, readBars, readChords } from '../src/audio/songs.js';
import { MIXES, JINGLES, LAYERS, planBar, planJingle, mixFor, mixName, barSeconds, loopSeconds, book } from '../src/audio/arrange.js';
import { Music } from '../src/audio/music.js';
import { note, fitTo, RECIPES } from '../src/audio/recipes.js';
import { stock, work, shelf } from '../src/audio/instruments.js';

const sheet = JSON.parse(readFileSync(new URL('./songs.json', import.meta.url)));
const ids = Object.keys(sheet).filter(k => k !== 'how to read');
const none = Object.fromEntries(LAYERS.map(l => [l, 0])), all = Object.fromEntries(LAYERS.map(l => [l, 1]));

test('the four songs are note for note what the sheets say', () => {
  assert.deepEqual(Object.keys(SONGS).sort(), [...ids].sort());
  for (const id of ids) { assert.equal(SONGS[id].tune, sheet[id].bars, id); assert.equal(SONGS[id].bar, sheet[id].bar); assert.equal(SONGS[id].name, sheet[id].name); }
});

test('every bar adds up: the song, the second voice, the fills and our own parts', () => {
  for (const id of ids) {
    const s = SONGS[id], n = readBars(s.tune).length;
    const check = (what, text) => readBars(text).forEach((b, i) => assert.equal(b.total, s.bar, `${id}, ${what}, bar ${i + 1}`));
    check('tune', s.tune); check('second', s.second);
    for (const k in s.fills) { check('fill ' + k, s.fills[k]); assert.ok(+k <= n); }
    assert.equal(readBars(s.second).length, n, id); assert.equal(readChords(s.chords, s).length, n, id);
    for (const p of ['intro', 'turn', 'inter']) { check(p, s[p].tune); assert.equal(readChords(s[p].chords, s).length, readBars(s[p].tune).length, id + p); }
  }
});

test('every song has a name and says where it is from, in both languages', () => {
  for (const id of ids) { assert.ok(SONGS[id].name); assert.match(SONGS[id].region.en, /Vietnam/); assert.match(SONGS[id].region.vi, /(Nam|Bắc) Bộ/); }
  for (const lang of ['en', 'vi']) assert.equal(credits(lang).length, 4);
});

test('the right song in the right place, and none that belong to somebody', () => {
  const want = { title: 'ly-cay-bong', night: 'ly-cay-bong', day: 'trong-com', rush: 'trong-com', easy: 'bac-kim-thang', cosy: 'bac-kim-thang', ride: 'ly-ngua-o' };
  assert.deepEqual(Object.fromEntries(Object.entries(MIXES).map(([k, m]) => [k, m.song])), want);
  for (const id of ids) assert.equal(MIXES[mixName(id)].song, id);          // a song's own name works too
  assert.equal(mixName('nothing'), 'day');
  const folder = new URL('../src/audio/', import.meta.url), files = readdirSync(folder), text = files.map(f => readFileSync(new URL(f, folder), 'utf8')).join('\n');
  assert.ok(files.every(f => f.endsWith('.js')), 'no sound files');
  for (const never of ['Lý qua cầu', 'Lý Mỹ Hưng', 'Lý Tư Phùng', 'Lý trăng soi', 'Lý đêm trăng', 'Lý bông trang', 'Lý chim xanh', 'Dạ cổ hoài lang']) assert.ok(!text.includes(never), never);
});

test('every place has its own voice in the first round', () => {
  const lead = (name, place) => mixFor(name, place).form.find(p => p.part === 'tune').lead;
  for (const name of ['easy', 'day', 'night', 'rush', 'ride']) assert.deepEqual(['alley', 'market', 'river'].map(p => lead(name, p)), ['tranh', 'sao', 'bau'], name);
  for (const name in MIXES) for (const place of ['alley', 'market', 'river']) {
    const m = mixFor(name, place); assert.equal(m, mixFor(name, place)); assert.equal(m.song, MIXES[name].song); assert.ok(loopSeconds(m) >= 120);
    m.form.forEach((p, i) => { for (const e of planBar(m, i, 0, all)) assert.ok(!e.midi || e.midi >= 36 && e.midi <= 100, `${name} ${place} ${e.inst} ${e.midi}`); });
  }
});

test('the plan plays every note of the song at the right time', () => {
  for (const name in MIXES) {
    const mix = MIXES[name], b = book(mix.song), s16 = 15 / mix.bpm;
    mix.form.forEach((part, at) => {
      if (part.part !== 'tune') return;
      for (let bar = 0; bar < b.tune.length; bar++) for (const on of [none, all]) {
        const got = planBar(mix, at, bar, on).filter(e => e.main && e.track === 'lead');
        assert.equal(got.length, b.tune[bar].length, `${name} ${at} bar ${bar + 1}`);
        got.forEach((e, i) => { const x = b.tune[bar][i]; assert.equal(e.midi, x.midi + 12 * part.up); assert.ok(Math.abs(e.t - x.at * s16) < 0.018, `${name} bar ${bar + 1}: ${e.t - x.at * s16}`); });
      }
    });
  }
});

test('calm is song and bass, busy adds more, and nothing repeats before two minutes', () => {
  for (const name in MIXES) {
    const mix = MIXES[name];
    assert.ok(loopSeconds(mix) >= 120, `${name}: ${loopSeconds(mix)}`);
    assert.deepEqual(mix.form[0].part, 'intro'); assert.ok(mix.loop > 0);
    const calm = new Set(planBar(mix, 1, 1, none).map(e => e.track)), busy = new Set(planBar(mix, 1, 1, all).map(e => e.track));
    assert.ok(calm.has('lead') && calm.has('bass') && !calm.has('drum') && !calm.has('flute') && !calm.has('bell'), name);
    for (const l of LAYERS) assert.ok(busy.has(l), name + ' ' + l);
  }
});

test('short tunes: all there, under 3 seconds, the win 4', () => {
  for (const n of JINGLES) for (const id of ids) for (const k of [0, 1, 2]) {
    const list = planJingle(n, k, id), end = Math.max(...list.map(e => e.t + e.dur));
    assert.ok(list.length > 3 && end <= (n === 'win' ? 4.05 : 3), `${n} ${end}`); assert.ok(n in RECIPES);
    for (const e of list) assert.ok(e.t >= 0 && e.vel > 0 && !Number.isNaN(e.midi));
  }
});

test('combo notes climb and stay in the key of the song', () => {
  for (const id of ids) {
    fitTo(id);
    const s = SONGS[id];
    let last = 0;
    for (let n = 0; n < 12; n++) { const hz = note(n), midi = 69 + 12 * Math.log2(hz / 440); assert.ok(hz > last); last = hz; assert.ok(Math.abs(midi - Math.round(midi)) < 1e-6); assert.ok(s.scale.includes(((Math.round(midi) - s.root) % 12 + 12) % 12)); }
  }
  fitTo('trong-com');
});

// A pretend browser: remembers what was started and when. Enough to run the real player without sound.
function pretend() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const c = { currentTime: 0, sampleRate: 8000, state: 'running', started: 0 };
  const node = () => ({ gain: param(), pan: param(), frequency: param(), Q: param(), playbackRate: param(), detune: param(), connect() {}, disconnect() {}, start(t) { c.started++; assert.ok(t >= c.currentTime - 0.001, 'never in the past'); }, stop() {} });
  for (const k of ['Gain', 'StereoPanner', 'BiquadFilter', 'BufferSource', 'Oscillator']) c['create' + k] = node;
  c.createBuffer = (ch, n, r) => { const d = Array.from({ length: ch }, () => new Float32Array(n)); return { length: n, duration: n / r, getChannelData: i => d[i] }; };
  return c;
}
function player() {
  const ctx = pretend();
  stock(ctx); while (!work(1000)) { /* the whole band at once */ }
  const m = new Music({ ctx, ready: true, musicBus: ctx.createGain(), musicRoom: ctx.createGain() });
  m.log = [];
  m.run = seconds => { for (const end = ctx.currentTime + seconds; ctx.currentTime < end; ctx.currentTime += 1 / 60) m.update(); };
  return m;
}

test('never two songs at once, and a change starts on the first beat of a verse', () => {
  const m = player();
  for (const name of ['title', 'easy', 'day', 'title', 'ride', 'day', 'night', 'rush', 'cosy', 'easy']) { m.play(name); m.run(7.3); }
  let end = 0, was = null;
  for (const b of m.log) {
    if (b.song === was) assert.ok(Math.abs(b.t - end) < 1e-6, 'bars follow each other'); else assert.equal(b.bar, 0, `${b.song} starts at bar ${b.bar}`);
    was = b.song; end = b.t + b.len;
  }
  // Each bar was planned for one song only: what was started belongs to the song that was on
  const starts = m.log.filter((b, i) => !i || m.log[i - 1].song !== b.song).length;
  assert.equal(starts, 10); assert.ok(m.old.length <= 1);
});

test('stop is silence, the old start still works, and the last 15 seconds are 6% faster', () => {
  const m = player();
  m.start(true); m.run(3); assert.equal(m.log[0].song, 'night');
  m.stop(); m.run(1); const n = m.log.length, k = m.sound.ctx.started; m.run(5); assert.equal(m.log.length, n); assert.equal(m.sound.ctx.started, k);
  m.start(false); m.run(4); assert.equal(m.log.at(-1).song, 'day');
  m.hurry(); m.run(6); assert.ok(Math.abs(m.log.at(-1).len * 1.06 - barSeconds(MIXES.day)) < 1e-9);
  m.play('day', 'river'); m.run(3); assert.ok(m.log.at(-1).notes.some(e => e.main && e.inst === 'bau') || m.log.at(-1).part === 0);
  m.hurry(false); m.run(5); assert.ok(Math.abs(m.log.at(-1).len - barSeconds(MIXES.day)) < 1e-9);
});

test('layers only change on bar lines and there are never too many voices', () => {
  const m = player();
  m.play('rush'); m.run(4);
  for (let i = 0; i < 600; i++) { m.heat(1, 5); m.update(); }
  m.run(30);
  assert.ok(m.log.at(-1).notes.some(e => e.track === 'flute') && m.log.at(-1).notes.some(e => e.track === 'bell'));
  assert.ok(m.ends.length <= 52); assert.ok((m.missed || 0) < 40, `left out ${m.missed}`);
  m.combo = 0; m.run(4); assert.ok(!m.log.at(-1).notes.some(e => e.track === 'flute'));
});

test('a long sleep does not play old notes in a heap', () => {
  const m = player();
  m.play('day'); m.run(3); const k = m.sound.ctx.started;
  m.sound.ctx.currentTime += 60; m.update(); assert.ok(m.sound.ctx.started - k < 25); m.run(1); assert.equal(m.log.at(-1).song, 'day');
});

test('the band is small', () => { assert.ok(shelf.bytes * 48000 / 8000 < 30e6, `${(shelf.bytes * 6 / 1e6).toFixed(1)} MB at 48 kHz`); });
