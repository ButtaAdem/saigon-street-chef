"""T128. Two players on one screen: big enough spots on three screens, two fingers at the same time, mouse and arrow keys at the same time,
dragging a dish into a box, gray on a phone, a whole round to the end and the money in the wallet."""
from common import *

ok = []
def start(page, n=1):
    page.evaluate('(n) => { const a = __game.app; a.save.learned = Object.fromEntries(["pho","banhmi","buncha","goicuon","caphe","trada","comtam","nuocmia","ride"].map(k => [k, true])); a.playDuo(n); }', n); where(page, 'duo', 60000); page.wait_for_function('__game.app.scene.d.k.seats.every(Boolean)')
# Every tap spot of the cook and every button of the rider, in css pixels
SPOTS = '''() => { const v = __game.app.scene.view, c = v.l.cook, F = 10000, out = {}; for (const n in v.cook.zones) { if (n.startsWith('seat')) continue; const z = v.cook.zones[n], a = v.cook.panel.zones[n]; out[n] = [c.x + (a[0] + a[2] / 2) * c.s, c.y + (a[1] + a[3] / 2) * c.s, a[2] * c.s, a[3] * c.s]; }
  c.seats.forEach((b, i) => { out['box' + i] = [c.x + (b.x + b.w / 2) * c.s, c.y + (b.y + b.h / 2) * c.s, b.w * c.s, b.h * c.s]; }); for (const b of v.l.ride.buttons) out['ride ' + b.id] = [b.x, b.y, b.w, b.h]; out.pause = [v.pauseB.x, v.pauseB.y, v.pauseB.s, v.pauseB.s]; return out; }'''

for w, h, least in ((1366, 768, 44), (1180, 820, 44), (820, 1180, 36)):
    with game(w, h, touch=True) as (page, log):
        for n in (1, 2, 3):
            start(page, n); s = page.evaluate(SPOTS); l = page.evaluate('() => { const l = __game.app.scene.view.l; return [l.tall, l.cook.way, l.cook.rows.length]; }')
            small = [(k, round(v[2]), round(v[3])) for k, v in s.items() if min(v[2], v[3]) < (least if 'ride' not in k and k != 'pause' else 44)]
            out = [k for k, v in s.items() if v[0] - v[2] / 2 < -1 or v[1] - v[3] / 2 < -1 or v[0] + v[2] / 2 > w + 1 or v[1] + v[3] / 2 > h + 1]
            food = [v for k, v in s.items() if 'ride' not in k and 'box' not in k and k != 'pause']
            if n == 2: ok.append(say(not small and not out, f'{w} x {h}: {len(s)} spots, the smallest {min(min(v[2], v[3]) for v in food):.0f} px (at least {least}), {"cook on top" if l[0] else "cook left"}, counter in {l[2]} rows {small[:4]} {out[:3]}'))
            elif small or out: ok.append(say(False, f'{w} x {h}, street {n}: {small[:4]} {out[:3]}'))
        ok.append(say(not log['errors'], f'{w} x {h}: 0 errors {log["errors"][:3]}'))

with game(1180, 820, touch=True) as (page, log):
    start(page); s = page.evaluate(SPOTS); cdp = page.context.new_cdp_session(page)
    send = lambda kind, *p: cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, x, y in p]})
    # One finger steers and stays down, the other one cooks
    send('touchStart', (1, *s['ride left'][:2])); page.wait_for_timeout(80); a = page.evaluate('__game.app.scene.d.r.steer')
    send('touchStart', (1, *s['ride left'][:2]), (2, *s['noodles'][:2])); page.wait_for_timeout(80)
    b = page.evaluate('() => [__game.app.scene.d.r.steer, !!__game.app.scene.d.k.basket]'); send('touchEnd'); page.wait_for_timeout(60)
    ok.append(say(a == -1 and b == [-1, True] and page.evaluate('__game.app.scene.d.r.steer') == 0, f'two fingers at once: one steers {a}, the other drops the noodles, and it still steers {b[0]}'))
    # Both rows and both edges of the cut answer
    hits = page.evaluate('''() => { const v = __game.app.scene.view, z = v.cook.zones, c = v.l.cook, bad = []; const { hitZone } = window.__lay; for (const n in z) { if (n.startsWith('seat')) continue; const a = v.cook.panel.zones[n]; for (const [dx, dy] of [[0, 0], [0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42]]) { const at = window.__un(c, c.x + (a[0] + a[2] * (0.5 + dx)) * c.s, c.y + (a[1] + a[3] * (0.5 + dy)) * c.s); if (hitZone(z, at[0], at[1]) !== n) bad.push(n); } } return bad; }''') if page.evaluate('async () => { window.__lay = await import("./src/data/layout.js"); window.__un = (await import("./src/view/split.js")).unfold; return true; }') else None
    ok.append(say(hits == [], f'every spot is where you see it {hits[:4]}'))
    # A glass of tea into a box: tap, then drag
    want = page.evaluate('() => __game.app.scene.d.k.seats.findIndex(c => c && c.orders.some(o => o.kind === "trada" && !o.served))')
    if want < 0: want = 0
    page.touchscreen.tap(*s['jug'][:2]); page.wait_for_timeout(500)
    t0 = s['tray0'][:2]; t1 = s[f'box{want}'][:2]
    send('touchStart', (3, *t0))
    for i in range(1, 9): send('touchMove', (3, t0[0] + (t1[0] - t0[0]) * i / 8, t0[1] + (t1[1] - t0[1]) * i / 8)); page.wait_for_timeout(16)
    grab = page.evaluate('!!__game.app.scene.view.cook.grab'); send('touchEnd'); page.wait_for_timeout(200)
    ok.append(say(grab and page.evaluate('__game.app.scene.d.k.stats.dishes') == 1, 'drag a glass of tea into the box that wants it'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

with game(1366, 768) as (page, log):
    start(page); s = page.evaluate(SPOTS)
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(80); a = page.evaluate('__game.app.scene.d.r.steer')
    page.mouse.click(*s['oven'][:2]); page.wait_for_timeout(60); b = page.evaluate('() => [__game.app.scene.d.r.steer, !!__game.app.scene.d.k.oven]')
    page.keyboard.down(' '); page.wait_for_timeout(60); c = page.evaluate('__game.app.scene.d.r.braking'); page.keyboard.up(' '); page.keyboard.up('ArrowRight'); page.wait_for_timeout(60)
    ok.append(say(a == 1 and b == [1, True] and c is True and page.evaluate('() => [__game.app.scene.d.r.steer, __game.app.scene.d.r.braking]') == [0, False], 'arrow keys and space ride while the mouse cooks'))
    # Pause
    page.mouse.click(*s['pause'][:2]); where(page, 'pause'); t0 = page.evaluate('__game.app.scene.d.time'); page.wait_for_timeout(300)
    ok.append(say(page.evaluate('__game.app.scene.d.time') == t0, 'pause stops both')); press(page, 'resume'); page.wait_for_timeout(200)
    # Turn the screen in the middle of it
    page.set_viewport_size({'width': 820, 'height': 1180}); page.wait_for_timeout(400); tall = page.evaluate('__game.app.scene.view.l.tall'); page.set_viewport_size({'width': 1366, 'height': 768}); page.wait_for_timeout(400)
    ok.append(say(tall and not page.evaluate('__game.app.scene.view.l.tall'), 'turn the tablet: the halves move, the round goes on'))
    # The first box is handed over: its money lands in the pot in the middle
    r = page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'), { money } = await import('./src/data/text.js'); const s = __game.app.scene, d = s.d, v = s.view; s.bot = { cook: new Bot(d.k), rider: {} }; const look = () => { __game.drawn.on = true; v.keptPot.key = null; __game.render(0); __game.drawn.on = false; return __game.drawn.list.some(q => q.str === money(d.money)); }; const before = d.money; let n = 0; while (!d.stats.boxes && n++ < 20000) s.update(1 / 60); for (let i = 0; i < 140; i++) s.update(1 / 60); const one = d.money, said = look(); d.k.spent += 5000; for (let i = 0; i < 60; i++) s.update(1 / 60); return [before, one, said, d.money, look()]; }''')
    ok.append(say(r[1] > r[0] and r[2], f'a box handed over: the pot goes from {r[0]:,}đ to {r[1]:,}đ, and says so'))
    ok.append(say(r[3] < r[1] and r[4], f'food in the bin: the pot goes down to {r[3]:,}đ, and says so'))
    # To the end, by two bots
    money = page.evaluate('__game.app.save.money')
    page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); const a = __game.app, s = a.scene; s.bot = { cook: new Bot(s.d.k), rider: {} }; let n = 0; while (!a.over.length && n++ < 40000) s.update(1 / 60); }'''); where(page, 'results'); page.evaluate('() => { __game.app.over[0].now = 9; }'); page.wait_for_timeout(300)
    r = page.evaluate('() => { const r = __game.app.over[0].r; return [r.stars, r.boxes, r.money, r.wallet, __game.app.save.duo[0]]; }'); lines = words(page)
    ok.append(say(r[1] == 8 and r[0] >= 1 and r[4] == r[0], f'a whole round: {r[1]} boxes, {r[0]} stars, {r[2]:,}đ in the pot'))
    ok.append(say(page.evaluate('__game.app.save.money') == money + r[3] and any(f'{r[3]:,}đ' in q for q in lines), f'{r[3]:,}đ of it are in the wallet, and the card says so'))
    press(page, 'next'); where(page, 'duo'); ok.append(say(page.evaluate('__game.app.scene.name') == 'title', 'Next goes back to the three streets'))
    press(page, 'duo3'); where(page, 'duo', 60000); page.wait_for_function('__game.app.scene.name === "duo"'); ok.append(say(page.evaluate('__game.app.scene.n') == 3, 'all three are open'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# No hole anywhere, whichever way you ride: pink under everything, and no pink may be left. Also what's open in a box stays readable, and the first round tells both what to do.
HOLES = '''async (rounds) => { const a = __game.app, s = a.scene, v = s.view, P = __game.stage.g; let worst = 0, n = 0, where = '';
  window.requestAnimationFrame = () => 0; const c = __game.stage.canvas, small = document.createElement('canvas'), p = { x: 0, y: 0, w: __game.stage.cssW, h: __game.stage.cssH }, k = __game.stage.dpr; small.width = p.w * k; small.height = p.h * k; const g = small.getContext('2d', { willReadFrequently: true });
  for (let r = 0; r < rounds && !s.d.over; r++) { for (let i = 0; i < 13; i++) s.update(1 / 60); s.d.r.x = [-2.6, 0, 1.8, 2.6][r % 4]; v.ride.prevX = s.d.r.x; P.setTransform(1, 0, 0, 1, 0, 0); P.fillStyle = '#ff00ff'; P.fillRect(0, 0, c.width, c.height); __game.render(1 / 60); g.drawImage(c, p.x * k, p.y * k, p.w * k, p.h * k, 0, 0, small.width, small.height); const d = g.getImageData(0, 0, small.width, small.height).data; let pink = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 235 && d[i + 1] < 25 && d[i + 2] > 235) pink++; n++; if (pink > worst) { worst = pink; where = r + ' turning ' + !!s.d.r.turning; } }
  return [worst, n, where]; }'''
for w, h in ((1366, 768), (1180, 820), (820, 1180)):
    with game(w, h) as (page, log):
        page.evaluate('() => { __game.app.save.duo = [0, 0, 0]; }'); start(page, 2)
        page.evaluate('async () => { const { Bot } = await import("./src/logic/bot.js"); const s = __game.app.scene; s.bot = { cook: new Bot(s.d.k), rider: {} }; }'); page.wait_for_timeout(700); said = words(page)
        ok.append(say('Fill box 1' in said and 'Take the box, follow the green pin' in said, f'{w} x {h}: the first round tells both what to do'))
        r = page.evaluate(HOLES, 420); ok.append(say(r[0] <= 2 and r[1] > 300, f'{w} x {h}: no hole on the whole screen in {r[1]} pictures, {r[0]} pixels at most {r[2] if r[0] else ""}'))
        ok.append(say(page.evaluate('() => { const v = __game.app.scene.view; return v.given > 0 && v.teachFade() === 0; }'), f'{w} x {h}: after the first delivery the two lines are gone'))
        ok.append(say(not log['errors'], f'{w} x {h}: 0 errors {log["errors"][:3]}'))
    with game(w, h) as (page, log):
        start(page, 3); page.evaluate('async () => { const { Bot } = await import("./src/logic/bot.js"); const s = __game.app.scene; s.bot = { cook: new Bot(s.d.k), rider: {} }; }')
        r = page.evaluate(HOLES, 420); ok.append(say(r[0] <= 2 and r[1] > 300 and not log['errors'], f'{w} x {h}, along the river: no hole on the whole screen in {r[1]} pictures, {r[0]} pixels at most {r[2] if r[0] else ""} {log["errors"][:2]}'))

# At your own stall you pick up, you don't drop off. And when nobody packed a box, the lost card says what helps. A tiny window breaks nothing.
with game(1366, 768) as (page, log):
    start(page); page.evaluate('() => { window.requestAnimationFrame = () => 0; const s = __game.app.scene; s.bot = { cook: null, rider: {} }; const r = s.d.r; let n = 0; while (!(r.next().type === "stop" && r.next().far < 16) && n++ < 4000) s.update(1 / 60); }'); said = words(page)
    ok.append(say('PICK UP!' in said and 'DROP OFF!' not in said, 'the sign at your own stall says PICK UP!'))
    page.evaluate('() => { const a = __game.app, s = a.scene; let n = 0; while (!a.over.length && n++ < 40000) s.update(1 / 60); for (let i = 0; i < 200; i++) a.over[0].update(1 / 60); }'); said = words(page)
    ok.append(say('Fill the first box together.' in said and not any('bump' in q for q in said), 'no box packed: the card says to fill the first box together'))
with game(1366, 768) as (page, log):
    start(page, 3)
    for w, h in ((240, 200), (600, 90)): page.set_viewport_size({'width': w, 'height': h}); page.wait_for_timeout(500)
    page.set_viewport_size({'width': 1366, 'height': 768}); page.wait_for_timeout(500); ok.append(say(not log['errors'] and page.evaluate('__game.app.scene.view.l.cook.s') > 0.5, f'down to 240 x 200 and 600 x 90 and back: 0 errors {log["errors"][:2]}'))

with game(844, 390, touch=True) as (page, log):
    b = button(page, 'duo'); page.touchscreen.tap(*b); page.wait_for_timeout(200)
    ok.append(say(page.evaluate('__game.app.over.length') == 0 and page.evaluate('__game.app.scene.buttons.find(b => b.id === "duo").off') is True and 'Needs a bigger screen' in words(page), 'on a phone the button is gray and says why'))
finish(ok)
