"""The street of the ride, drawn both ways: walls from the graphics card, and walls cut in strips. Straight on, around corners, leaning,
along the river, in the split window of two players, with the tab hidden, and when the card gives up in the middle of a ride."""
from common import *

ok = []
KNOW = {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}
# There is no graphics card here, so Chrome plays one in software. The game would say no to that, only this test lets it through.
CARD = '''const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, o) { if (kind !== 'webgl2') return get.call(this, kind, o); const { failIfMajorPerformanceCaveat, ...more } = o || {}; return (window.__gl = get.call(this, kind, more)); };'''
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
WAY = '''async (way) => { const m = await import('./src/view/walls-gl.js'); m.forceWalls(way); return m.wallState(); }'''
FREEZE = '() => { window.__raf = window.__raf || window.requestAnimationFrame; window.requestAnimationFrame = f => { window.__f = f; return 0; }; }'
THAW = '() => { if (!window.__raf) return; window.requestAnimationFrame = window.__raf; if (window.__f) { const f = window.__f; window.__f = null; window.__raf(f); } }'
# Rides on by itself. Pink under every picture: no pink may be left. And every so often the same picture both ways.
RIDE = '''async ([rounds, both, duo]) => { const m = await import('./src/view/walls-gl.js'); const a = __game.app, s = a.scene, r = duo ? s.d.r : s.r, v = duo ? s.view.ride : s.view, S = __game.stage, g = S.g, c = S.canvas, small = document.createElement('canvas'); small.width = 168; small.height = 94; const q = small.getContext('2d', { willReadFrequently: true });
  if (duo) { const { Bot } = await import('./src/logic/bot.js'); s.bot = { cook: new Bot(s.d.k), rider: {} }; } else s.bot = {};
  let holes = 0, n = 0, worst = 0, sum = 0, pairs = 0, at = '', turned = 0, leant = 0, used = 0; const way = both ? 'gl' : 'slices', pink = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ff00ff'; g.fillRect(0, 0, c.width, c.height); };
  const look = () => { q.drawImage(c, 0, 0, 168, 94); return q.getImageData(0, 0, 168, 94).data; };
  for (let i = 0; i < rounds && !(duo ? s.d.over : r.over); i++) { for (let j = 0; j < 11; j++) s.update(1 / 60); if (r.seg.len - r.d > 62 && !r.turning) { r.x = [-2.6, 0, 1.8, 2.6][i % 4]; v.prevX = r.x; } v.lean = [0, 0.9, 0, -0.9][(i >> 2) % 4]; if (r.turning) turned++; if (v.lean) leant++;
    m.forceWalls(way); pink(); __game.render(0); n++; const d = g.getImageData(0, 0, c.width, c.height).data; let bad = 0; for (let k = 0; k < d.length; k += 4) if (d[k] > 235 && d[k + 1] < 25 && d[k + 2] > 235) bad++; if (bad > holes) { holes = bad; at = i + (r.turning ? ' turning' : ''); }
    if (both) { const one = look().slice(); used++; if (i % 4 === 1) { m.forceWalls('slices'); __game.render(0); const two = look(); let off = 0; for (let k = 0; k < one.length; k += 4) off += Math.abs(one[k] - two[k]) + Math.abs(one[k + 1] - two[k + 1]) + Math.abs(one[k + 2] - two[k + 2]); off /= 168 * 94 * 3; pairs++; sum += off; worst = Math.max(worst, off); } } }
  return { n, holes, at, turned, leant, pairs, mean: pairs ? sum / pairs : 0, worst, state: m.wallState() }; }'''
def ride(page, n): page.evaluate(THAW); page.evaluate('() => { __game.app.over.length = 0; }'); play(page, n, save={'learned': KNOW}); page.evaluate(FREEZE); page.wait_for_timeout(60)

for both, name in ((True, 'graphics card'), (False, 'strips')):
    with game(args=ARGS if both else [], init=CARD if both else None) as (page, log):
        page.set_default_timeout(400000)
        for n, where_ in ((12, 'alley, night'), (23, 'market, day'), (34, 'river, day'), (42, 'river, night')):
            ride(page, n); r = page.evaluate(RIDE, [150, both, False]); like = f', {r["mean"]:.1f} of 255 away from the strips, {r["worst"]:.1f} at most' if both else ''
            ok.append(say(r['holes'] <= 2 and r['n'] > 80 and r['turned'] > 0 and r['leant'] > 20 and (not both or r['mean'] < 7 and r['worst'] < 16 and r['state']['on']), f'{name}, {where_}: {r["n"]} pictures, {r["turned"]} in a corner, {r["leant"]} leaning, {r["holes"]} pixels of hole at most{like} {r["at"] if r["holes"] else ""}'))
        ok.append(say(not log['errors'], f'{name}: 0 errors {log["errors"][:3]}'))
    for w, h in ((1366, 768), (820, 1180)):
        with game(w, h, args=ARGS if both else [], init=CARD if both else None) as (page, log):
            page.set_default_timeout(400000); page.evaluate('(k) => { const a = __game.app; a.save.learned = k; a.playDuo(3); }', KNOW); where(page, 'duo', 60000); page.wait_for_function('__game.app.scene.name === "duo" && !__game.app.wipe'); page.evaluate(FREEZE); page.wait_for_timeout(60)
            r = page.evaluate(RIDE, [90, both, True]); ok.append(say(r['holes'] <= 2 and r['n'] > 80 and (not both or r['mean'] < 7) and not log['errors'], f'{name}, two players {w} x {h}: {r["n"]} pictures, {r["holes"]} pixels of hole at most{f", {r["mean"]:.1f} away from the strips" if both else ""} {log["errors"][:2]}'))

with game(args=ARGS, init=CARD) as (page, log):
    ride(page, 34); page.evaluate(THAW); page.evaluate('() => { __game.app.scene.bot = {}; }'); page.evaluate(WAY, 'gl'); page.wait_for_timeout(400)
    # Away and back
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }"); page.wait_for_timeout(300); t0 = page.evaluate('__game.app.scene.r.time')
    page.evaluate("() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }"); page.wait_for_timeout(300)
    s = page.evaluate("async () => (await import('./src/view/walls-gl.js')).wallState()"); over = page.evaluate('__game.app.over.map(o => o.name)')
    ok.append(say('pause' in over and s['on'] and not s['lost'] and not log['errors'], f'tab hidden and back: the ride waits at {over}, the walls are still on the card {log["errors"][:2]}'))
    page.evaluate('() => { __game.app.over.length = 0; }'); page.wait_for_timeout(200)
    # The card gives up. The very next picture has its walls again.
    page.evaluate(FREEZE); page.wait_for_timeout(60)
    r = page.evaluate('''async () => { const m = await import('./src/view/walls-gl.js'), S = __game.stage, c = S.canvas, q = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); q.canvas.width = 168; q.canvas.height = 94; const look = () => { __game.render(0); q.drawImage(c, 0, 0, 168, 94); return q.getImageData(0, 0, 168, 94).data.slice(); };
      const off = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) n += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return n / (168 * 94 * 3); };
      const card = look(); window.__gl.getExtension('WEBGL_lose_context').loseContext(); const next = look(); await new Promise(r => setTimeout(r, 200)); const later = look(), state = m.wallState(); return { next: off(card, next), later: off(card, later), state }; }''')
    ok.append(say(r['next'] < 12 and r['later'] < 12 and r['state']['lost'] and not log['errors'], f'the card gives up: the next picture still has its houses ({r["next"]:.1f} away), and it goes on with strips ({r["later"]:.1f}) {log["errors"][:2]}'))
    page.evaluate(THAW); page.wait_for_timeout(700); ok.append(say(page.evaluate('__game.app.scene.r.time') > t0, 'and the ride goes on'))

# Nobody tells the game anything: it times the card by itself and takes the faster way
with game() as (page, log):
    play(page, 12, save={'learned': KNOW}); s = page.evaluate("async () => (await import('./src/view/walls-gl.js')).wallState()")
    ok.append(say(s['off'] or s['slow'], f'a card that is only played in software is not used {s}'))
finish(ok)
