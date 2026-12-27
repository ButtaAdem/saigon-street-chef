"""T135. Never more than 3 flashes in a second. Goes through the brightest moments at 60 pictures a second and counts how often
a quarter of the screen or more gets 10% brighter and darker again. Then the less motion switch: no shake, no drift, no pulse."""
from common import *

ok = []
# The screen in 48 x 27 fields. A flash = a pair of opposite changes of 10% or more in a quarter of the fields.
WATCH = '''async ([frames, act]) => {
  const a = __game.app, S = __game.stage, c = document.createElement('canvas'); c.width = 48; c.height = 27; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  const n = 48 * 27, up = [], down = [], ref = new Float32Array(n), low = new Float32Array(n), high = new Float32Array(n); let first = true;
  const run = act ? new (Object.getPrototypeOf(async function () {}).constructor)('app', 'scene', act) : null; if (run) await run(a, a.scene);
  const at = [];
  for (let f = 0; f < frames; f++) {
    __game.render(1 / 60); g.drawImage(S.canvas, 0, 0, 48, 27); const d = g.getImageData(0, 0, 48, 27).data; let rose = 0, fell = 0;
    for (let i = 0; i < n; i++) { const l = (d[i * 4] * 0.2126 + d[i * 4 + 1] * 0.7152 + d[i * 4 + 2] * 0.0722) / 255;
      if (first) { low[i] = high[i] = l; continue; }
      low[i] = Math.min(low[i], l); high[i] = Math.max(high[i], l);
      if (l - low[i] >= 0.1) { rose++; high[i] = l; low[i] = l; } else if (high[i] - l >= 0.1) { fell++; low[i] = l; high[i] = l; } }
    first = false; at.push(rose >= n / 4 ? 1 : fell >= n / 4 ? -1 : 0);
  }
  // Most pairs of up and down inside any second
  let most = 0; for (let s = 0; s < at.length; s++) { let last = 0, turns = 0; for (let f = s; f < Math.min(at.length, s + 60); f++) if (at[f] && at[f] !== last) { turns++; last = at[f]; } most = Math.max(most, turns / 2); }
  return most; }'''
KNOW = {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}
FREEZE = '() => { window.requestAnimationFrame = () => 0; }'
def level(page, n, save={}):
    page.evaluate('() => { window.requestAnimationFrame = window.__raf || (window.__raf = window.requestAnimationFrame); if (window.__f) { const f = window.__f; window.__f = null; window.__raf(f); } }')
    play(page, n, save={'learned': KNOW, **save})
    page.evaluate('() => { window.requestAnimationFrame = f => { window.__f = f; return 0; }; }'); page.wait_for_timeout(60)

with game() as (page, log):
    page.evaluate("() => { __game.app.today = '2026-12-20'; }")
    level(page, 43, {'decor': {'neon': True, 'bulbs': True, 'lanterns': True}})
    worst = {}
    worst['combo x5, neon and lights'] = page.evaluate(WATCH, [420, "const { Bot } = await import('./src/logic/bot.js'); scene.bot = new Bot(scene.k); let n = 0; while (scene.k.combo < 5 && n++ < 9000) scene.update(1 / 60);"])
    worst['tourist photos'] = page.evaluate(WATCH, [240, "const v = scene.view; let i = 0; const u = scene.update.bind(scene); scene.update = dt => { if (i++ % 20 === 0) v.flashAt({ x: 300 + i, y: 397, face: 1 }); u(dt); };"])
    worst['opening and closing sign'] = page.evaluate(WATCH, [200, "scene.view.begin(); let i = 0; const u = scene.update.bind(scene); scene.update = dt => { if (i++ === 90) scene.k.over = true; u(dt); };"])
    worst['three stars'] = page.evaluate(WATCH, [270, "let n = 0; while (!app.over.length && n++ < 200) scene.update(1 / 60);"])
    level(page, 12)
    worst['crashes on a night ride'] = page.evaluate(WATCH, [420, "scene.bot = {}; for (let i = 0; i < 400; i++) scene.update(1 / 60); let i = 0; const u = scene.update.bind(scene); scene.update = dt => { if (i++ % 45 === 0) scene.view.on({ type: 'crash', what: 'cone', x: 0 }); u(dt); };"])
    CRASH = "scene.bot = {}; for (let i = 0; i < 400; i++) scene.update(1 / 60); let i = 0; const u = scene.update.bind(scene); scene.update = dt => { if (i++ % 45 === 0) scene.view.on({ type: 'crash', what: 'cone', x: 0 }); u(dt); };"
    level(page, 34); worst['crashes along the river'] = page.evaluate(WATCH, [420, CRASH])
    level(page, 42); worst['crashes along the river at night'] = page.evaluate(WATCH, [420, CRASH])
    # Two players: crashes on one side, dishes and full boxes on the other, boxes that hop, hands that meet
    page.evaluate('() => { window.requestAnimationFrame = window.__raf; if (window.__f) { const f = window.__f; window.__f = null; window.__raf(f); } const a = __game.app; a.over.length = 0; a.playDuo(2); }'); where(page, 'duo', 60000); page.wait_for_function('__game.app.scene.name === "duo" && !__game.app.wipe')
    page.evaluate('() => { window.requestAnimationFrame = f => { window.__f = f; return 0; }; }'); page.wait_for_timeout(60)
    worst['two players, with crashes'] = page.evaluate(WATCH, [1500, "const { Bot } = await import('./src/logic/bot.js'); scene.bot = { cook: new Bot(scene.d.k), rider: {} }; let i = 0; window.__fives = 0; let was = scene.view.fiveAt; const u = scene.update.bind(scene); scene.update = dt => { if (i++ % 45 === 0) scene.view.onRide({ type: 'crash', what: 'cone', x: 0 }); u(dt); if (scene.view.fiveAt !== was) { was = scene.view.fiveAt; window.__fives++; } };"])
    ok.append(say(page.evaluate('window.__fives') > 0, f'(in those 25 seconds the hands met {page.evaluate("window.__fives")} times)'))
    for name, n in worst.items(): ok.append(say(n <= 3, f'{name}: {n:g} flashes in the worst second (3 allowed)'))

    # Less motion
    level(page, 43)
    r = page.evaluate('''async () => { const a = __game.app, v = a.scene.view, fx = v.fx; a.setCalm(true); fx.calm = true; let shake = 0, wave = 0; const G = CanvasRenderingContext2D.prototype;
      const { Fx } = await import('./src/view/fx.js'); const loud = new Fx(false), still = new Fx(true); loud.confetti(600, 300, 40); still.confetti(600, 300, 40); const count = f => f.parts.filter(p => p.on).length;
      const drawn = []; const keep = G.setTransform; G.setTransform = function (...q) { if (this.canvas === __game.stage.canvas && q[1]) drawn.push(q[1]); return keep.apply(this, q); };
      for (let i = 0; i < 120; i++) { if (i % 10 === 0) fx.shake(12, 0.4); __game.render(1 / 60); shake = Math.max(shake, Math.abs(fx.shakeX || 0), Math.abs(fx.shakeY || 0)); } G.setTransform = keep;
      return { shake, lean: drawn.length, loud: count(loud), still: count(still), saved: JSON.parse(localStorage.getItem('saigon-street-chef')).calm }; }''')
    ok.append(say(r['shake'] == 0, 'less motion: the picture never shakes'))
    ok.append(say(r['lean'] == 0, 'less motion: the awning hangs still'))
    ok.append(say(r['still'] <= r['loud'] / 3, f'less motion: {r["still"]} pieces of confetti, not {r["loud"]}'))
    ok.append(say(r['saved'] is True, 'and it stays switched on'))
    # The red of a crash: how strong it is painted, loud and calm
    level(page, 12)
    red = page.evaluate('''() => { const a = __game.app, v = a.scene.view, g = __game.stage.g, fr = g.fillRect, out = []; for (const calm of [false, true]) { a.setCalm(calm); v.flash = 1; let most = 0; g.fillRect = function (...q) { if (this.fillStyle === '#ff5a30') most = Math.max(most, this.globalAlpha); return fr.apply(this, q); }; __game.render(0); out.push(most); } delete g.fillRect; return out; }''')
    ok.append(say(red[0] > 0.3 and abs(red[1] / red[0] - 0.25) < 0.02, f'less motion: the red of a crash is {red[1]:.2f} strong, not {red[0]:.2f}'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# The device asks for less motion: the game starts that way
with game(init="const mm = window.matchMedia.bind(window); window.matchMedia = q => /reduced-motion/.test(q) ? { matches: true, addEventListener() {}, addListener() {} } : mm(q);") as (page, log):
    ok.append(say(page.evaluate('__game.app.calm') is True, 'a device that asks for less motion gets it from the start'))
finish(ok)
