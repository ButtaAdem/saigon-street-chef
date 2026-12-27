"""T138. A real play-through with touches only: title, level 1, shop, map, a ride, and the first level of the Market with cơm tấm.
The good cook decides, but every move is a finger on the screen."""
from common import *

ok = []
# Where the next right tap is, in page pixels
NEXT = '''async () => { const { nextMove } = window.__cook || (window.__cook = await import('./src/logic/cook.js')); const a = __game.app, s = a.scene, S = __game.stage; if (a.over.length || !s.k) return { type: 'over' };
  const m = nextMove(s.k); if (!m) return null; const z = s.view.zones[m.target]; return { ...m, x: S.ox + (z[0] + z[2] / 2) * S.scale, y: S.oy + (z[1] + z[3] / 2) * S.scale }; }'''
state = lambda page: page.evaluate('() => { const a = __game.app; return { scene: a.scene.name, over: a.over.map(o => o.name), money: a.save.money, day: a.save.day, stars: a.save.stars.slice(0, 5) }; }')

with game(844, 390, dpr=1, touch=True) as (page, log):
    cdp = page.context.new_cdp_session(page)
    finger = lambda kind, *p: cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(p)]})
    tap = lambda name: (press(page, name, touch=True), page.wait_for_timeout(120))
    where = lambda name: page.wait_for_function('(n) => { const a = __game.app; return !a.wipe && (a.over.length ? a.over[a.over.length - 1].name : a.scene.name) === n; }', arg=name, timeout=90000)

    # Every menu opens and has a way back
    tap('settings'); where('settings'); tap('close'); where('title')
    tap('play'); where('kitchen')
    ok.append(say(state(page)['over'] == [], 'title, Play: one touch and you cook on level 1'))
    page.wait_for_timeout(300)
    b = page.evaluate('() => { const b = __game.app.scene.view.hud.buttons, S = __game.stage; return b.map(b => [S.ox + b.x * S.scale, S.oy + b.y * S.scale]); }')
    page.touchscreen.tap(*b[0]); where('pause')
    t0 = page.evaluate('__game.app.scene.k.time'); page.wait_for_timeout(400)
    ok.append(say(page.evaluate('__game.app.scene.k.time') == t0, 'pause stops the level'))
    for name in ('book', 'settings'):
        tap(name); where(name); tap('close'); where('pause')
    tap('resume'); where('kitchen')
    page.touchscreen.tap(*b[1]); where('book'); tap('close'); where('kitchen')
    ok.append(say(True, 'pause, recipe book and settings open and close'))

    # Leaving the tab
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    ok.append(say(state(page)['over'] == ['pause'], 'leaving the tab pauses'))
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    page.wait_for_timeout(150); tap('resume'); where('kitchen')

    # Finger by finger until the level is over. A hold is a finger that stays down until the green.
    def cook():
        taps = 0
        while True:
            m = page.evaluate(NEXT)
            if m and m['type'] == 'over': break
            if not m: page.wait_for_timeout(40); continue
            if m['type'] == 'hold':
                finger('touchStart', (m['x'], m['y'])); page.wait_for_function('() => { const l = __game.app.scene.k.ladle; return !l || l.t >= (l.from + l.to) / 2; }', timeout=8000); finger('touchEnd')
            elif m['type'] == 'swipe':
                for _ in range(2):
                    finger('touchStart', (m['x'] - 26, m['y']))
                    for i in range(1, 5): finger('touchMove', (m['x'] - 26 + i * 13, m['y']))
                    finger('touchEnd')
            else: page.touchscreen.tap(m['x'], m['y'])
            taps += 1; page.wait_for_timeout(200)
            if taps > 600: break
        where('results'); return taps
    start = state(page)['money']; taps = cook()
    r = page.evaluate('() => { const r = __game.app.over[0].r; return [r.stars, r.dishes, r.ordered, r.money]; }'); s = state(page)
    ok.append(say(r[0] >= 1 and r[1] == r[2], f'level 1 with {taps} touches: {r[1]}/{r[2]} dishes, {r[0]} stars, {r[3]}đ'))
    ok.append(say(s['money'] == start + r[3] and s['day'] == 2 and s['stars'][0] == r[0], 'money and stars are saved, level 2 opens'))
    page.wait_for_timeout(1500)
    page.wait_for_function('__game.app.over[0].now > 3.5')       # the stars land first, then the money counts up
    page.evaluate('() => { __game.drawn.on = true; }'); page.wait_for_timeout(100)
    card = page.evaluate('() => { const l = __game.drawn.list.map(d => d.str); __game.drawn.on = false; return [...new Set(l.filter(s => /^[+-][\\d,]+đ$/.test(s)))]; }')
    ok.append(say(card == [f'+{r[3]:,}đ'], f'the card says {card}'))
    page.wait_for_timeout(400); tap('next'); where('shop')
    ok.append(say(page.evaluate('__game.app.scene.lit') == 'banhmi', 'after the first win: the shop, with the first upgrade lit up'))
    before = state(page)['money']; tap('banhmi'); page.wait_for_timeout(150); ok.append(say(state(page)['money'] == before - 500000, 'the start money is enough for it')); tap('go'); where('map'); tap('shop'); where('shop'); tap('tab-boost'); page.wait_for_timeout(150)
    before = state(page)['money']; tap('boostchili'); page.wait_for_timeout(150)
    ok.append(say(state(page)['money'] == before - 60000, 'the shop sells a booster'))
    tap('back'); where('map')
    p = button(page, 'day3'); page.touchscreen.tap(*p); page.wait_for_timeout(400)
    ok.append(say(state(page)['scene'] == 'map', 'a closed level stays closed'))
    tap('day2'); where('card'); tap('back'); where('map')
    tap('book'); where('book'); tap('close'); where('map'); tap('settings'); where('settings'); tap('close'); where('map')
    tap('back'); where('title'); tap('play'); where('map')
    ok.append(say(True, 'title, map, card, shop and back again'))

    # Level 4: levels 2 and 3 get their stars here, the ride is all fingers
    page.evaluate('() => { const a = __game.app; a.save.stars[1] = a.save.stars[2] = 2; a.save.day = 4; a.store(); }')
    tap('back'); where('title'); tap('play'); where('map'); tap('day4'); where('card'); tap('start'); where('ride')
    before = state(page)['money']
    page.evaluate('''async () => { const { drive } = await import('./src/logic/driver.js'); const s = __game.app.scene, v = s.view, S = __game.stage;
      // The driver bot steers a copy, we only read what its hands want
      window.__want = () => { const r = s.r; if (r.over) return null; const p = Object.create(r); p.boost = () => { window.__boost = true; }; window.__boost = false; drive(p, {}); return [p.steer, p.braking, window.__boost]; };
      window.__px = (x, y) => [S.ox + x * S.scale, S.oy + y * S.scale]; window.__pads = { brake: __px(v.brakeB.x, v.brakeB.y), boost: __px(v.boostB.x, v.boostB.y), left: __px(300, 420), right: __px(1000, 420) }; }''')
    pads = page.evaluate('window.__pads'); held = []
    while True:
        w = page.evaluate('window.__want()')
        if w is None: break
        want = (['brake'] if w[1] else []) + (['left'] if w[0] < 0 else ['right'] if w[0] > 0 else [])
        if want != held:
            if held: finger('touchEnd')
            if want: finger('touchStart', *[pads[n] for n in want])
            held = want
        page.wait_for_timeout(12)
    if held: finger('touchEnd')
    where('results')
    r = page.evaluate('() => { const r = __game.app.over[0].r; return [r.won, r.stops, r.stars, Math.round(r.heat), r.crashes + r.potholes, r.money]; }'); s = state(page)
    ok.append(say(r[0] and r[1] == 2 and r[2] >= 1, f'level 4: {r[1]} deliveries, {r[2]} stars, heat {r[3]}%, {r[4]} bumps'))
    ok.append(say(s['money'] == before + r[5] and s['day'] == 5, f'paid {r[5]}đ, level 5 opens'))
    page.wait_for_timeout(1500); tap('next'); where('map')
    page.reload(); page.wait_for_function('window.__game && __game.app.scene')
    ok.append(say(state(page)['day'] == 5 and state(page)['money'] == s['money'], 'all of it is still there after a reload'))

    # The first level of the Market, cơm tấm, finger by finger
    page.evaluate('() => { const a = __game.app; a.save.stars = a.save.stars.map((_, i) => i < 15 ? 3 : 0); a.save.day = 16; a.store(); }')
    tap('play'); where('map'); tap('day16'); where('card'); tap('start'); where('kitchen')
    taps = cook(); r = page.evaluate('() => { const r = __game.app.over[0].r; return [r.stars, r.dishes, r.ordered, r.counts.comtam || 0]; }')
    ok.append(say(r[0] >= 1 and r[3] >= 3, f'level 16 with {taps} touches: {r[1]}/{r[2]} dishes, {r[3]} of them cơm tấm, {r[0]} stars'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
