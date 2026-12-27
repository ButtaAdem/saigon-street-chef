"""T131. Script time, paint and memory: 60 s of the busiest kitchen, 60 s of a night ride, and 60 s of two players. Then fake slow pictures: 2x has to drop to 1x.
There is no graphics card here, so this measures our own work per picture, not frames a second."""
import json
from common import *

ok = []
FULL = {'up': {'pot': 2, 'grill': 2, 'banhmi': 2, 'coffee': 2, 'fan': 1, 'trada': 1, 'dochua': 1, 'fire': 5, 'rice': 1, 'cane': 1}, 'decor': {d: True for d in ('cloth', 'wood', 'plants', 'board', 'bulbs', 'lanterns', 'bamboo', 'neon')}, 'boost': {'chili': 3, 'tea': 3, 'cash': 3}, 'learned': {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}}

# Times every picture from the outside, and counts things that must not happen while playing.
WATCH = '''
  window.__t = null;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = f => raf(t => { const a = performance.now(); f(t); const b = performance.now(); if (window.__t) window.__t.push(b - a); if (window.__slow) { while (performance.now() - b < window.__slow) ; } });
  window.__made = { canvas: 0, shadow: 0, filter: 0 };
  const make = document.createElement.bind(document);
  document.createElement = (n, ...a) => { if (n === 'canvas') window.__made.canvas++; return make(n, ...a); };
  for (const k of ['shadowBlur', 'filter']) { const P = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { get: d.get, set(v) { if (v && v !== 'none') window.__made[k === 'filter' ? 'filter' : 'shadow']++; d.set.call(this, v); } }); }
'''
# Adds up how much of the screen one picture paints. Pictures and round shapes count as their box,
# shapes made of straight lines as their real area, both cut off at the edge of the screen or of a square clip.
PAINT = '''() => {
  const P = CanvasRenderingContext2D.prototype, keep = {}; let area = 0, x0, y0, x1, y1;
  const c = __game.stage.canvas, all = c.width * c.height; let lim = [0, 0, c.width, c.height], stack = [];
  const add = (g, x, y, w, h) => { if (g.canvas !== c) return; const m = g.getTransform(); let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const X = px * m.a + py * m.c + m.e, Y = px * m.b + py * m.d + m.f; a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y); }
    a = Math.max(lim[0], a); b = Math.max(lim[1], b); d = Math.min(lim[2], d); e = Math.min(lim[3], e); if (d > a && e > b) area += (d - a) * (e - b) / all; };
  const wrap = (n, f) => { keep[n] = P[n]; P[n] = function (...a) { f(this, a); return keep[n].apply(this, a); }; };
  const pt = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  wrap('drawImage', (g, a) => a.length === 9 ? add(g, a[5], a[6], a[7], a[8]) : a.length === 5 ? add(g, a[1], a[2], a[3], a[4]) : add(g, a[1], a[2], a[0].width, a[0].height));
  wrap('fillRect', (g, a) => add(g, ...a));
  let subs = [], round = false;
  wrap('beginPath', () => { x0 = y0 = 1e9; x1 = y1 = -1e9; subs = []; round = false; });
  wrap('moveTo', (g, a) => { pt(a[0], a[1]); subs.push([[a[0], a[1]]]); });
  wrap('lineTo', (g, a) => { pt(a[0], a[1]); if (subs.length) subs[subs.length - 1].push([a[0], a[1]]); });
  const cut = (P, k, at, keep) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], a = keep(p[k]), b = keep(q[k]), t = (at - p[k]) / (q[k] - p[k]), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return a && b ? [p] : a ? [p, m] : b ? [m] : []; });
  const polygon = g => { const m = g.getTransform(); for (let S of subs) { S = S.map(([x, y]) => [x * m.a + y * m.c + m.e, x * m.b + y * m.d + m.f]);
    S = cut(S, 0, lim[0], v => v >= lim[0]); S = cut(S, 0, lim[2], v => v <= lim[2]); S = cut(S, 1, lim[1], v => v >= lim[1]); S = cut(S, 1, lim[3], v => v <= lim[3]);
    let q = 0; S.forEach((p, i) => { const n = S[(i + 1) % S.length]; q += p[0] * n[1] - n[0] * p[1]; }); area += Math.abs(q) / 2 / all; } };
  wrap('quadraticCurveTo', (g, a) => { round = true; pt(a[0], a[1]); pt(a[2], a[3]); });
  wrap('bezierCurveTo', (g, a) => { round = true; pt(a[0], a[1]); pt(a[2], a[3]); pt(a[4], a[5]); });
  wrap('arc', (g, a) => { round = true; pt(a[0] - a[2], a[1] - a[2]); pt(a[0] + a[2], a[1] + a[2]); });
  wrap('ellipse', (g, a) => { round = true; pt(a[0] - a[2], a[1] - a[3]); pt(a[0] + a[2], a[1] + a[3]); });
  for (const n of ['rect', 'roundRect']) wrap(n, (g, a) => { round = true; pt(a[0], a[1]); pt(a[0] + a[2], a[1] + a[3]); });
  wrap('fill', g => { if (!round) polygon(g); else if (x1 > x0) add(g, x0, y0, x1 - x0, y1 - y0); });
  // Only a clip that is one upright square counts. Any other shape is left out, so we never count too little.
  wrap('save', g => { if (g.canvas === c) stack.push(lim); });
  wrap('restore', g => { if (g.canvas === c && stack.length) lim = stack.pop(); });
  wrap('clip', g => { if (g.canvas !== c || subs.length || !round || !(x1 > x0)) return; const m = g.getTransform(); if (m.b || m.c) return;
    lim = [Math.max(lim[0], x0 * m.a + m.e), Math.max(lim[1], y0 * m.d + m.f), Math.min(lim[2], x1 * m.a + m.e), Math.min(lim[3], y1 * m.d + m.f)]; });
  const list = []; for (let i = 0; i < 240; i++) { area = 0; __game.render(1 / 60); if (i % 4 === 0) list.push(area); }
  for (const n in keep) P[n] = keep[n];
  list.sort((a, b) => a - b); return { typical: list[list.length >> 1], most: list[list.length - 1] };
}'''

def measure(page, name, seconds=60, half=3, most=8, mb=3.5):
    """Time per picture = what the processor really worked for it, from Chrome's own trace. Other programs on this machine don't count."""
    page.evaluate('() => { window.__made = { canvas: 0, shadow: 0, filter: 0 }; window.__heap = []; window.__h = setInterval(() => window.__heap.push(performance.memory.usedJSHeapSize), 100); }')
    b = page.context.browser; b.start_tracing(page=page, categories=['devtools.timeline'])
    page.wait_for_timeout(seconds * 1000)
    ev = json.loads(b.stop_tracing())['traceEvents']
    t = sorted(e['tdur'] / 1000 for e in ev if e['name'] == 'FireAnimationFrame' and 'tdur' in e)
    r = page.evaluate('() => { clearInterval(window.__h); let up = 0; const h = window.__heap; for (let i = 1; i < h.length; i++) up += Math.max(0, h[i] - h[i - 1]); return { mb: up / 1e6 / (h.length / 100), made: window.__made }; }')
    n = len(t); h, m, over = t[n // 2], t[int(n * 0.95)], sum(x > 16 for x in t)
    ok.append(say(n > 300 and h < half and m < most and over <= 3, f'{name}: {n} pictures, half under {h:.2f} ms, 95% under {m:.2f} ms, {over} over 16 ms, slowest {t[-1]:.1f} ms'))
    ok.append(say(r['mb'] < mb, f'{name}: {r["mb"]:.2f} MB of new memory per 10 s'))
    ok.append(say(not any(r['made'].values()), f'{name}: new canvases, shadows, filters while playing: {r["made"]}'))

with game(args=['--enable-precise-memory-info'], init=WATCH) as (page, log):
    page.wait_for_timeout(2500)
    play(page, 43, save=FULL)
    page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); const a = __game.app, s = a.scene, b = new Bot(s.k), step = b.step.bind(b); let n = 0;
      b.step = () => { step(); if (++n % 700 === 0) s.k.useBooster(['chili', 'tea', 'cash'][(n / 700) % 3]); }; s.bot = b; }''')
    page.wait_for_timeout(2000)
    p = page.evaluate(PAINT)
    ok.append(say(p['most'] <= 4, f'rush: {p["typical"]:.1f} screens of paint in a usual picture, {p["most"]:.1f} at most'))
    measure(page, 'rush, level 43')
    page.evaluate('() => { const a = __game.app; a.over.length = 0; }')
    play(page, 42)
    page.evaluate('() => { __game.app.scene.bot = {}; }')
    page.wait_for_timeout(2000)
    p = page.evaluate(PAINT)
    ok.append(say(p['most'] <= 4, f'ride: {p["typical"]:.1f} screens of paint in a usual picture, {p["most"]:.1f} at most'))
    measure(page, 'night ride, level 42', mb=4)
    page.set_viewport_size({'width': 1366, 'height': 768}); page.evaluate('() => { __game.app.over.length = 0; __game.app.playDuo(2); }'); where(page, 'duo', 60000); page.wait_for_function('__game.app.scene.name === "duo"')
    page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); const s = __game.app.scene; s.bot = { cook: new Bot(s.d.k), rider: {} }; }''')
    page.wait_for_timeout(2000)
    p = page.evaluate(PAINT)
    ok.append(say(p['most'] <= 4, f'two players: {p["typical"]:.1f} screens of paint in a usual picture, {p["most"]:.1f} at most'))
    measure(page, 'two players, street 2', half=5, most=10, mb=7.5)
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

with game(width=900, height=506, dpr=2, init=WATCH) as (page, log):
    before = page.evaluate('[__game.stage.dpr, __game.stage.canvas.width]')
    page.evaluate('() => { window.__slow = 45; }')
    page.wait_for_function('__game.stage.dpr === 1', timeout=40000)
    after = page.evaluate('[__game.stage.dpr, __game.stage.canvas.width]')
    ok.append(say(before[0] == 2 and after == [1, 900], f'slow pictures: the canvas goes from {before} to {after}'))
finish(ok)
