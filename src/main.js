// Starts the game: loads the art, keeps the save, and passes pictures, taps and time to the screen that is open.
import './view/old-browsers.js';
import { stage, setupStage, W, H, toWorldX, toWorldY, watchSpeed, pixelScale, worldTransform } from './view/stage.js';
import { images, fitArt, holdFit, has, sprite } from './view/sprites.js';
import { levelArt, rideArt, menuArt, shopArt } from './view/art.js';
import { C, write, bar, drawn, pop } from './view/draw.js';
import { warmHand } from './view/hand.js';
import { warmDark } from './view/hints.js';
import { Sound } from './audio/sound.js';
import { Music } from './audio/music.js';
import { readSave, writeSave, finishDay, SAVE_KEY, freshSave, countBadge, ENDLESS_AFTER } from './logic/save.js';
import { levelAt, mixOf, dailyLevel, LAST, LEVELS, DUO, placeOf } from './levels/index.js';
import { goalsFor } from './logic/goals.js';
import { season } from './logic/season.js';
import { setLang, t } from './data/text.js';
import { Title } from './screens/title.js';
import { PlaceMap } from './screens/map.js';
import { LevelCard } from './screens/card.js';
import { Results } from './screens/results.js';
import { Friends } from './screens/friends.js';
import { Badges } from './screens/badges.js';
import { Book } from './screens/book.js';
import { Pause, Settings, Credits, Finale } from './screens/panels.js';
import { Shop } from './screens/shop.js';
import { KitchenScene } from './screens/kitchen.js';
import { RideScene } from './screens/ride.js';
import { DuoCard, DuoScene } from './screens/duo.js';
import { TurnNote } from './screens/turn.js';
import { Bot } from './logic/bot.js';

const ASKED = new URLSearchParams(location.search), TESTING = ASKED.get('test') === '1';
// ?level=46 starts that level right away, to try one you made. Nothing is saved then.
const TRY = levelAt(Number(ASKED.get('level'))) ? Number(ASKED.get('level')) : 0;
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
// Endless plays in the first place, on the stage of its last kitchen level
const STAGE = LEVELS.slice(0, ENDLESS_AFTER).filter(l => !l.ride).pop() || LEVELS[0];
const OVER = { pause: Pause, settings: Settings, book: Book, friends: Friends, badges: Badges, credits: Credits, duo: DuoCard };

const app = {
  save: freshSave(), canSave: true, learned: {}, night: false, scene: null, over: [], wipe: null, turn: null,
  sound: new Sound(), music: null, today: null,

  // Less motion: what you chose in the settings, else what the device says
  get calm() { return this.save.calm ?? STILL.matches; },
  setCalm(on) { this.save.calm = on; this.store(); },
  // The date of today, or the one a test gives
  date() { const d = this.today ? new Date(this.today + 'T12:00') : new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; },
  get season() { const d = this.date(); return season(d.m, d.d); },

  // ---- the save
  load() {
    let text = null;
    try { text = localStorage.getItem(SAVE_KEY); localStorage.setItem(SAVE_KEY + '-try', '1'); localStorage.removeItem(SAVE_KEY + '-try'); } catch { this.canSave = false; }
    try { this.save = readSave(text); } catch { this.save = freshSave(); }        // whatever is in there, the game opens
    setLang(this.save.lang);
    document.documentElement.lang = this.save.lang;
    this.sound.setOn(this.save.sound); this.music.setOn(this.save.music);
  },
  store() { if (TRY) return; try { localStorage.setItem(SAVE_KEY, writeSave(this.save)); } catch { this.canSave = false; } },
  setLang(l) {
    this.save.lang = l; setLang(l); document.documentElement.lang = l; this.store();
    // Whatever is open gets its words again, without losing your place
    const again = { title: Title, map: PlaceMap, shop: Shop }[this.scene && this.scene.name];
    if (again) this.scene = new again(this); else if (this.playing()) this.scene.view.relabel?.();
    for (let i = 0; i < this.over.length - 1; i++) { const o = this.over[i]; if (OVER[o.name]) this.over[i] = new OVER[o.name](this); }
  },
  setSound(which, on) { this.save[which] = on; (which === 'music' ? this.music : this.sound).setOn(on); this.store(); },

  // ---- going places
  go(scene) { if (scene.name !== 'duo') holdFit(0); fitArt(pixelScale(), scene.name === 'ride' && this.night); this.scene = scene; this.over.length = 0; keep(); },
  slide(make) {                      // a quick round wipe, the next screen is built while it is closed
    if (this.wipe) { this.wipe.make = make; return; }
    this.wipe = { t: 0, make, half: false };
    this.sound.play('whoosh');
  },
  toTitle() { this.slide(() => { this.song('title'); this.go(new Title(this)); }); },
  // show = level that just opened: the map colors it in. card = opens this level's card at once
  toMap(show = 0, card = 0) { this.slide(() => { this.calmDown(); this.song('easy', (card || show) ? placeOf(card || show).id : undefined); this.go(new PlaceMap(this, show, card)); }); },
  // lit = the thing Cô Ba points at. then = where the green button goes
  toShop(lit = null, then = null) { this.slide(() => { this.calmDown(); this.song('easy'); this.go(new Shop(this, lit, then)); }); },
  // A song by name, in the voice of a place
  song(name, place = 'alley') { this.music.play(name, place); },
  calmDown() { this.sound.quiet(); this.music.heat(0, 0); this.music.busy = 0; },
  finale() { this.over.length = 0; this.over.push(new Finale(this)); },

  // ---- levels
  todayKey() { const d = this.date(), two = n => String(n).padStart(2, '0'); return `${d.y}-${two(d.m)}-${two(d.d)}`; },
  // The special of the day, made once. Its goals are worked out by the bots the first time you look at it.
  special() {
    const key = this.todayKey() + '/' + this.save.day;
    if (!this.dailyIs || this.dailyIs.key !== key) this.dailyIs = { key, level: dailyLevel(this.todayKey(), this.save.day), ready: false };
    return this.dailyIs.level;
  },
  specialGoals() { const l = this.special(); if (!this.dailyIs.ready) { l.goals = goalsFor(l, this.save); this.dailyIs.ready = true; } return l; },

  // n = level number, or 0 with { daily } or { endless: 'kitchen' | 'ride' }. straight = no card before it, you cook at once
  play(n, more = {}) {
    if (typeof more === 'string') more = { endless: more };
    more = more || {};
    this.last = [n, { ...more, straight: true }];
    const { endless = null, daily = false, cosy = false } = more;
    this.slide(async () => {
      this.calmDown();
      const level = daily ? this.specialGoals() : endless ? STAGE : levelAt(n), ride = endless ? endless === 'ride' : level.ride, sky = endless ? 'night' : level.sky;
      this.night = sky === 'night';
      this.learned = { ...this.save.learned };
      await (ride ? rideArt(level.place, sky === 'night') : levelArt(level.place, sky, !!this.save.decor.bamboo));   // everything, so nothing is fetched once the level has begun
      const Scene = ride ? RideScene : KitchenScene, make = () => new Scene(this, level, { endless: !!endless, cosy });
      await practice(make());
      this.go(make());
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));   // first picture still behind the wipe
      this.song(endless ? (ride ? 'ride' : 'rush') : mixOf(level, cosy), level.place);
      this.scene.begin?.(); this.sound.play('open');
    });
  },
  // Two players on one screen. n = 1 to 3
  playDuo(n) {
    this.last = ['duo', n];
    this.slide(async () => {
      this.calmDown();
      const level = DUO[n - 1]; this.night = false; this.learned = { ...this.save.learned };
      await Promise.all([levelArt(level.place, level.sky || 'day', !!this.save.decor.bamboo), rideArt(level.place)]);
      await practice(new DuoScene(this, n));
      this.go(new DuoScene(this, n));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      this.song('rush', level.place); this.scene.begin(); this.sound.play('open');
    });
  },
  restart() { if (this.last[0] === 'duo') return this.playDuo(this.last[1]); this.play(...this.last); },
  // The card of a level: what's new, who comes, the goals. From here it is one tap.
  card(n, daily = false) { this.scene.cancel?.(); this.over.push(new LevelCard(this, daily ? this.specialGoals() : levelAt(n))); },

  // The last guest is done: money, stars and friends are saved right now. The card comes a moment later, and if the page closes in between nothing is lost.
  settle(result) {
    if (this.practicing) return null;
    Object.assign(this.save.learned, this.learned);
    const first = !this.save.stars[0] && result.n === 1 && !result.duo && !result.daily && result.stars > 0;
    const news = finishDay(this.save, result, this.todayKey());
    news.first = first;
    this.store();
    return (this.settled = { result, news });
  },
  finish(result) {
    if (this.over.some(o => o.name === 'results')) return;
    const { news } = this.settled && this.settled.result === result ? this.settled : this.settle(result);
    this.over.length = 0;
    this.over.push(new Results(this, result, news));
  },
  // Where you go after a won level
  next(news, r) {
    if (r.duo) return this.slide(() => { this.calmDown(); this.song('title'); this.go(new Title(this)); this.open('duo'); });
    if (news.first) return this.toShop('banhmi', () => this.toMap(news.opened));
    if (r.n === LAST && r.stars && !r.daily && !r.duo && news.opened === 0 && this.save.day > LAST) return this.finale();
    const n = news.opened || 0;
    this.toMap(n, 0);
  },
  catTapped() { const got = countBadge(this.save, 'cat'); this.store(); for (const id of got) this.scene.view?.gotBadge?.(id); },

  open(name) { this.over.push(new OVER[name](this)); this.scene.cancel?.(); if (this.playing()) this.sound.quiet(); },
  close() { this.over.pop(); this.sound.play('click'); },
  playing() { return this.scene && (this.scene.name === 'kitchen' || this.scene.name === 'ride' || this.scene.name === 'duo'); },
  hudButton(id) { this.open(id); },
  pauseNow() { if (this.playing() && !this.over.length && !this.wipe) this.open('pause'); },

  // ---- full screen, only where the browser allows it
  canFull: () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  isFull: () => !!(document.fullscreenElement || document.webkitFullscreenElement),
  full(done) {
    const el = document.documentElement;
    try {
      const p = app.isFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      Promise.resolve(p).catch(() => {}).then(() => setTimeout(done, 60));
    } catch { done(); }
  },

  // Wood around the game when the screen is wider or taller than the world.
  margins(g) {
    if (stage.ox < 1 && stage.oy < 1) return;
    g.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0);
    g.fillStyle = this.night ? '#33201a' : '#5a3622';
    const { cssW: w, cssH: h, ox, oy } = stage;
    if (ox >= 1) { g.fillRect(0, 0, ox, h); g.fillRect(w - ox, 0, ox + 1, h); } else { g.fillRect(0, 0, w, oy); g.fillRect(0, h - oy, w, oy + 1); }
    g.fillStyle = 'rgba(255,220,170,.08)';
    if (ox >= 1) for (let y = 0; y < h; y += 46) { g.fillRect(0, y, ox, 2); g.fillRect(w - ox, y + 22, ox + 1, 2); }
    else for (let x = 0; x < w; x += 60) { g.fillRect(x, 0, 2, oy); g.fillRect(x + 30, h - oy, 2, oy + 1); }
  },
};
app.music = new Music(app.sound);

async function boot(kept) {
  setupStage(document.getElementById('game'));
  app.load();
  requestAnimationFrame(frame);
  const letters = 'aăâđêôơưĂÂĐÊÔƠƯ ạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ 0123';
  await Promise.all([document.fonts.load('700 20px "Baloo 2"', letters), document.fonts.load('800 20px "Baloo 2"', letters), document.fonts.load('400 20px Bungee', letters), menuArt()].map(p => p.catch?.(() => {}) ?? p));
  warmHand(); warmDark();
  app.turn = new TurnNote(app);
  if (kept && kept.at === 'map') app.go(new PlaceMap(app));
  else if (kept && kept.at === 'shop') app.go(new Shop(app));
  else app.go(new Title(app));
  app.song('title');
  if (TRY) { for (let i = 0; i < TRY - 1; i++) app.save.stars[i] = Math.max(1, app.save.stars[i]); app.save.day = TRY; app.play(TRY); }
  // The rest comes quietly while you look at the title, so nothing has to be fetched when you get there
  rideArt(); shopArt();
}

// A short practice run behind the closed wipe. The computer plays it, nobody sees or hears it.
// The browser gets its fast version of the code ready here, so the first minute of play doesn't stutter.
const PRACTICE = { pictures: 700, ms: 1000 };
let small = null;
async function practice(scene) {
  small = small || document.createElement('canvas'); small.width = 32; small.height = 18;
  const g = small.getContext('2d', { alpha: false }), learned = { ...app.learned }, until = performance.now() + PRACTICE.ms;
  app.sound.hush = true; app.practicing = true;
  try {
    scene.bot = scene.d ? { cook: new Bot(scene.d.k), rider: {} } : scene.k ? new Bot(scene.k) : {};
    scene.begin?.();
    for (let i = 0; i < PRACTICE.pictures && performance.now() < until && !(scene.d || scene.k || scene.r).over; i++) {
      scene.update(1 / 30); scene.draw(g);
      if (i % 12 === 11) await new Promise(r => setTimeout(r, 0));
    }
  } finally { app.sound.hush = app.practicing = false; app.learned = learned; app.calmDown(); }
}

// If the page gets a new version while it is open, come back to the same menu.
function keep() { try { window.claude?.hot?.snapshot?.(() => ({ at: app.scene ? app.scene.name : 'title' })); } catch { /* fine without it */ } }

// ---- every picture
let last = 0, bootBar = 0, moving = false;
function frame(time) {
  requestAnimationFrame(frame);
  const ms = last ? time - last : 16;
  last = time;
  render(Math.min(ms, 100) / 1000);
  watchSpeed(ms);
}

function render(dt) {
  const g = stage.g;
  if (drawn.on) drawn.list.length = 0;
  const top = app.over[app.over.length - 1];
  if (!app.scene) return loading(g, dt);
  const playing = app.playing(), upright = playing && app.turn.shown, was = moving;
  moving = playing && !top && !app.wipe && !upright;
  if (upright && was) { app.scene.cancel(); app.sound.quiet(); }
  if (moving && !was) app.scene.stillHeld?.(keysDown.values());      // keys you held through the pause
  if (moving || !playing) app.scene.update(dt);
  if (top) top.update(dt);
  app.scene.draw(g);
  if (top) top.draw(g);
  if (app.wipe) wipe(g, dt);
  app.turn.draw(g, dt);
  app.music.update();
}

function loading(g, dt) {
  bootBar = Math.min(0.95, bootBar + dt * 0.7);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#5a2c16'; g.fillRect(0, 0, stage.canvas.width, stage.canvas.height);
  const k = stage.scale * stage.dpr;
  g.setTransform(k, 0, 0, k, stage.ox * stage.dpr, stage.oy * stage.dpr);
  write(g, t('loading'), W / 2, H / 2 - 30, 30, '#fff0cf', 'center', 700, 800);
  bar(g, W / 2 - 160, H / 2 + 6, 320, 22, bootBar, 'orange');
}

function wipe(g, dt) {
  const w = app.wipe;
  if (!w.busy) w.t += dt / 0.2;
  if (!w.half && w.t >= 1) {
    w.half = true; w.busy = true; w.t = 1; w.since = performance.now();
    Promise.resolve(w.make()).catch(e => console.error(e)).then(() => { w.busy = false; });
  }
  const q = w.half ? Math.max(0, 2 - w.t) : w.t;       // 0 open, 1 closed
  g.setTransform(1, 0, 0, 1, 0, 0);
  const cw = stage.canvas.width, ch = stage.canvas.height, r = Math.hypot(cw, ch) / 2 * (1 - q);
  g.fillStyle = '#5a2c16';
  g.beginPath(); g.rect(0, 0, cw, ch); if (r > 1) g.arc(cw / 2, ch / 2, r, 0, Math.PI * 2, true); g.fill('evenodd');
  if (r > 1) { g.strokeStyle = '#f3a24a'; g.lineWidth = 10 * stage.dpr; g.beginPath(); g.arc(cw / 2, ch / 2, r, 0, 7); g.stroke(); }
  // Slow line: somebody has to say something
  if (w.busy && performance.now() - w.since > 600) {
    worldTransform(g); const hop = app.calm ? 0 : Math.abs(Math.sin(performance.now() / 260)) * 10;
    if (has('lucky_cat')) { sprite(g, 'lucky_cat', W / 2, H / 2 + 4 - hop, 1.5); sprite(g, 'lucky_cat_arm', W / 2, H / 2 + 4 - hop, 1.5); }
    write(g, t('loading.level'), W / 2, H / 2 + 44, 30, '#fff0cf', 'center', 700, 800);
  }
  if (w.half && w.t >= 2) app.wipe = null;
}

// ---- fingers, mouse and keys
const canvas = document.getElementById('game');
function target() { return app.over[app.over.length - 1] || app.scene; }
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  wake();
  try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ }
  if (app.turn && app.turn.down(e.clientX, e.clientY)) return;
  if (!app.scene || (app.wipe && !app.wipe.half)) return;
  target().down(toWorldX(e.clientX), toWorldY(e.clientY), e.pointerId);
});
canvas.addEventListener('pointermove', e => { if (app.scene) target().move?.(toWorldX(e.clientX), toWorldY(e.clientY), e.pointerId); });
canvas.addEventListener('pointerup', e => { wake(); if (app.scene) target().up?.(toWorldX(e.clientX), toWorldY(e.clientY), e.pointerId); });
canvas.addEventListener('pointercancel', () => app.scene && target().cancel?.());
canvas.addEventListener('touchend', () => wake());      // an iPhone only lets sound start here
canvas.addEventListener('contextmenu', e => e.preventDefault());
const keysDown = new Map();      // which key -> what it types
addEventListener('keydown', e => {
  wake();
  keysDown.set(e.code, e.key);
  if (!app.scene || e.repeat) return;
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (app.over.length && ['pause', 'book', 'settings', 'friends', 'badges', 'credits', 'card', 'duo'].includes(target().name)) app.close(); else app.pauseNow(); return; }
  target().key?.(e.key, true, e);
});
addEventListener('keyup', e => { keysDown.delete(e.code); if (app.scene) target().key?.(e.key, false, e); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { app.pauseNow(); app.sound.sleep(); } else { last = 0; if (app.sound.ctx) app.sound.wake(); } });
addEventListener('blur', () => { keysDown.clear(); app.pauseNow(); });

function wake() {
  const first = !app.sound.ctx;
  app.sound.wake();
  if (first && app.sound.ctx) { app.sound.setOn(app.save.sound); app.music.setOn(app.save.music); app.music.warm(); }
}

if (TESTING) window.__game = { app, stage, images, drawn, render, W, H, PRACTICE };

const hot = window.claude?.hot;
if (hot?.ready) hot.ready(d => boot(d)); else boot(hot?.data);
