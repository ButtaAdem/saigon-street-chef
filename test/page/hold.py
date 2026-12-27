"""Finger down on the pot, and it stays there. The bar with the green part, the bowl and the broth must be in full view:
all three pots, laptop, phone and two players, and the sugarcane press too. Real presses, then the pixels of the canvas."""
from common import *

ok = []
KNOW = {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}
# A bowl with everything but broth
BOWL = '''() => { const s = __game.app.scene, k = s.d ? s.d.k : s.k; const go = n => { for (let i = 0; i < n; i++) k.step(); }; for (const c of k.seats) if (c) { c.total = c.left = 1e6; }
  k.tap('noodles'); let n = 0; const { basket } = k; while (k.basket && n++ < 900) { go(1); if (n > 60) k.tap('basket'); } k.tap('beef'); k.tap('herbs'); const b = k.bowls.find(Boolean); return !!b && !b.parts.includes('broth'); }'''
# Where a spot of the kitchen is on the page
AT = '''([x, y]) => { const s = __game.app.scene, S = __game.stage; if (!s.d) return [S.ox + x * S.scale, S.oy + y * S.scale]; const c = s.view.l.cook, f = s.view.cook.panel.fold(x, y); return [c.x + (f[0] - 10000) * c.s, c.y + f[1] * c.s]; }'''
# The pixels while the finger is down. Same picture twice: as it is, and without the squish of the pot. Then the colors of the bar.
LOOK = '''async (what) => { const { SPOT } = await import('./src/data/layout.js'), { LADLE, CANE, sec } = await import('./src/data/balance.js'); const s = __game.app.scene, S = __game.stage, duo = !!s.d, k = duo ? s.d.k : s.k, v = duo ? s.view.cook : s.view, c = S.canvas, g = c.getContext('2d');
  const at = eval('(' + %s + ')'), held = !!k.ladle, down = v.pressed[what] !== undefined && v.squish(what) < 1, z = (duo ? s.view.l.cook.s : S.scale) * S.dpr;
  const gauge = v.gauge; let bar = null; v.gauge = function (q, cx, y, t0, a, b, full) { bar = { cx, y, a: a / full, b: b / full, q: t0 / full }; return gauge.call(this, q, cx, y, t0, a, b, full); };
  __game.render(0); v.gauge = gauge; if (!bar) return { held, down, bar: false };
  const p = at([bar.cx - 62, bar.y]).map(q => q * S.dpr), w = 124 * z, h = 16 * z, near = (d, i, r, gg, b, by = 26) => Math.abs(d[i] - r) < by && Math.abs(d[i + 1] - gg) < by && Math.abs(d[i + 2] - b) < by;
  const share = (x0, x1, color) => { const X = Math.round(p[0] + w * x0) + 2, W = Math.max(1, Math.round(w * (x1 - x0)) - 4), d = g.getImageData(X, Math.round(p[1] + h * 0.25), W, Math.max(1, Math.round(h * 0.5))).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (near(d, i, ...color)) n++; return n / (d.length / 4); };
  const green = share(bar.a, bar.b, [111, 192, 58]), yellow = share(0.03, bar.a, [255, 226, 166]), red = share(bar.b, 0.94, [232, 98, 60]);
  // The bowl and the way of the broth
  if (what !== 'pot') return { held, down, bar: true, q: bar.q, green, yellow, red, off: 0, ledge: 0 };       // the press itself moves under the finger
  const L = at([372, 434]).map(q => Math.round(q * S.dpr)), side = [L[0], L[1], Math.round(66 * z), Math.round(70 * z)];       // ledge and red wall right of the pot
  const spot = SPOT.bowl0, A = at([spot[0] - 26, spot[1] - 100]).map(q => Math.round(q * S.dpr)), box = [A[0], A[1], Math.round(84 * z), Math.round(150 * z)];
  const with_ = g.getImageData(...box).data, wall = g.getImageData(...side).data, keep = v.pressed[what]; delete v.pressed[what]; __game.render(0); const clean = g.getImageData(...box).data, wall2 = g.getImageData(...side).data; v.pressed[what] = keep;
  let off = 0; for (let i = 0; i < with_.length; i += 4) if (Math.abs(with_[i] - clean[i]) + Math.abs(with_[i + 1] - clean[i + 1]) + Math.abs(with_[i + 2] - clean[i + 2]) > 40) off++;
  let ledge = 0; for (let i = 0; i < wall.length; i += 4) if (Math.abs(wall[i] - wall2[i]) + Math.abs(wall[i + 1] - wall2[i + 1]) + Math.abs(wall[i + 2] - wall2[i + 2]) > 24) ledge++;
  return { held, down, bar: true, q: bar.q, green, yellow, red, off: off / (with_.length / 4), ledge }; }''' % repr(AT)

def hold(page, name, what='pot', touch=False):
    from_ = {'pot': (184, 520), 'cane': (1222, 485)}[what]
    x, y = page.evaluate(AT, list(from_)); page.wait_for_timeout(120)
    cdp = page.context.new_cdp_session(page) if touch else None
    if touch: cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    else: page.mouse.move(x, y); page.mouse.down()
    page.wait_for_timeout(330)
    page.evaluate('() => { window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = f => { window.__f = f; return 0; }; }'); page.wait_for_timeout(50)
    r = page.evaluate(LOOK, what)
    page.evaluate('() => { window.requestAnimationFrame = window.__raf; if (window.__f) { const f = window.__f; window.__f = null; window.__raf(f); } }')
    if touch: cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    else: page.mouse.up()
    good = r['held'] and r['down'] and r['bar'] and r['green'] > 0.7 and r['yellow'] > 0.55 and r['red'] > 0.7 and r['off'] < 0.02 and r['ledge'] == 0
    ok.append(say(good, f'{name}: ' + (f'the bar shows {r["yellow"]:.0%} of the yellow, {r["green"]:.0%} of the green, {r["red"]:.0%} of the red, {r["off"]:.1%} of the food is covered, {r["ledge"]} pixels of the ledge move' if r['bar'] else f'no bar at all {r}')))

for w, h, dpr, touch, where_ in ((1344, 756, 1, False, 'laptop'), (844, 390, 2, True, 'phone')):
    with game(w, h, dpr=dpr, touch=touch) as (page, log):
        # Nothing moves outside the box of the thing you press, whatever it is
        for n, up in ((1, {}), (13, {}), (24, {'pot': 2, 'grill': 2, 'banhmi': 2, 'coffee': 2, 'dochua': 1, 'trada': 1, 'rice': 1, 'cane': 1})):
            play(page, n, save={'learned': KNOW, 'up': up}); page.wait_for_timeout(300)
            r = page.evaluate('''() => { const v = __game.app.scene.view, S = __game.stage, c = S.canvas, g = c.getContext('2d'), sq = v.squish, up = v.update, bad = []; let n = 0; v.update = () => {}; const all = () => g.getImageData(0, 0, c.width, c.height).data; window.requestAnimationFrame = (r => f => (window.__f = f, 0))(window.__r2 = window.requestAnimationFrame);
              const s2 = __game.app.scene.update; __game.app.scene.update = () => {}; v.pressed = {}; __game.render(0); const clean = all(), ox = Math.round(S.ox * S.dpr), oy = Math.round(S.oy * S.dpr);
              for (const k in v.cuts) { const q = v.cuts[k]; if (!q || !q.on || q.name !== k) continue; n++; v.pressed = { [k]: v.now }; v.squish = name => name === k ? 0.92 : 1; __game.render(0); const now = all(); let out = 0, in_ = 0, far = null; for (let i = 0; i < now.length; i += 4) if (Math.abs(now[i] - clean[i]) + Math.abs(now[i + 1] - clean[i + 1]) + Math.abs(now[i + 2] - clean[i + 2]) > 24) { const p = i / 4, x = p % c.width - ox, y = Math.floor(p / c.width) - oy; if (x < q.X - 3 || x > q.X + q.w + 3 || y < q.Y - 3 || y > q.Y + q.h + 3) { out++; far = [Math.round(x / v.scale), Math.round(y / v.scale)]; } else in_++; } if (out || !in_) bad.push([k, out, in_, far]); }
              v.pressed = {}; delete v.squish; delete v.update; __game.app.scene.update = s2; delete __game.app.scene.update; window.requestAnimationFrame = window.__r2; if (window.__f) window.__r2(window.__f); return [n, bad]; }''')
            ok.append(say(r[0] >= 12 and not r[1], f'{where_}, level {n}: {r[0]} things pressed one by one, and nothing around them moves {r[1][:3]}'))
        for pot in (0, 1, 2):
            play(page, 13, save={'learned': KNOW, 'up': {'pot': pot}})
            if not page.evaluate(BOWL): ok.append(say(False, f'{where_}, pot {pot + 1}: no bowl to pour into')); continue
            hold(page, f'{where_}, pot {pot + 1}', touch=touch)
        play(page, 22, save={'learned': KNOW}); hold(page, f'{where_}, cane press', 'cane', touch)
        ok.append(say(not log['errors'], f'{where_}: 0 errors {log["errors"][:3]}'))
for w, h in ((1366, 768), (820, 1180)):
    with game(w, h, touch=True) as (page, log):
        for pot in (0, 2):
            page.evaluate('([know, pot]) => { const a = __game.app; a.save.learned = know; a.save.up.pot = pot; a.over.length = 0; a.playDuo(1); }', [KNOW, pot]); where(page, 'duo', 60000); page.wait_for_function('__game.app.scene.name === "duo" && !__game.app.wipe && __game.app.scene.d.k.seats.every(Boolean)')
            page.evaluate(BOWL); hold(page, f'two players {w} x {h}, pot {pot + 1}', touch=True)
        ok.append(say(not log['errors'], f'two players {w} x {h}: 0 errors {log["errors"][:3]}'))
finish(ok)
