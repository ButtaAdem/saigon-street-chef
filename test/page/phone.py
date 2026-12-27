"""T130. An 844 x 390 phone with real touches: sizes, overlaps, near misses, dragging, full screen, portrait."""
from common import *

ok = []
MIN = 44

def boxes(page):
    """All buttons on the screen you see, as page pixels: name, left, top, width, height."""
    return page.evaluate('''() => {
      const a = __game.app, s = __game.stage, top = a.over[a.over.length - 1] || a.scene, out = [];
      const add = (n, x, y, w, h) => out.push([n, s.ox + (x - w / 2) * s.scale, s.oy + (y - h / 2) * s.scale, w * s.scale, h * s.scale]);
      if (top.buttons) for (const b of top.buttons) { const [w, h] = top.area(b); add(b.id, b.x, b.y, w, h); }
      else {
        const v = top.view, h = v.hud && v.hud.buttons ? v.hud : v;
        for (const b of h.buttons) add(b.id, b.x, b.y, b.s, b.s);
        if (h.boost && Array.isArray(h.boost)) for (const b of h.boost) add('boost ' + b.id, b.x, b.y, b.s, b.s);
        for (const n of ['boostB', 'brakeB']) if (v[n]) add(n, v[n].x, v[n].y, v[n].r * 2, v[n].r * 2);
        const roll = v.rollButton && v.rollButton(); if (roll) add('roll', roll.x, roll.y, roll.w, roll.h);
      }
      return out; }''')

def check(name, list_, width=844, height=390):
    small = [(b[0], round(b[3]), round(b[4])) for b in list_ if b[3] < MIN - 0.01 or b[4] < MIN - 0.01]
    out = [b[0] for b in list_ if b[1] < -1 or b[2] < -1 or b[1] + b[3] > width + 1 or b[2] + b[4] > height + 1]
    over = [(a[0], b[0]) for i, a in enumerate(list_) for b in list_[i + 1:] if min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]) > 0.6 and min(a[2] + a[4], b[2] + b[4]) - max(a[2], b[2]) > 0.6]
    ok.append(say(list_ and not small and not over and not out, f'{name}: {len(list_)} buttons, all 44 px or more, none overlap, all on the screen {small[:3]} {over[:3]} {out[:3]}'))

def touch(page, x, y):
    page.touchscreen.tap(x, y)

KNOWN = {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}
FULL = {'day': 32, 'stars': [3] * 31 + [0] * 14, 'money': 900000, 'boost': {'chili': 2, 'tea': 2, 'cash': 2}, 'up': {'pot': 2, 'grill': 2, 'banhmi': 2, 'coffee': 2}, 'learned': KNOWN}
def readable(page, name):
    """Sentences on a phone: 9 px or more. Short names of 4 or 5 words: 8.4 px."""
    lines = page.evaluate('() => { const d = __game.drawn; d.on = true; __game.render(1 / 60); d.on = false; return d.list.map(q => [q.str, q.size * __game.stage.scale]); }')
    tiny = [(s, round(z, 1)) for s, z in lines if (len(s.split()) > 5 and z < 9) or (len(s.split()) > 3 and z < 8.4)]
    if tiny: ok.append(say(False, f'{name}: too small to read {tiny[:3]}'))
    return not tiny

with game(844, 390, dpr=2, touch=True) as (page, log):
    check('title', boxes(page))
    page.evaluate("async (s) => { Object.assign(__game.app.save, s); __game.app.today = '2026-10-10'; const { REGULAR_IDS } = await import('./src/logic/regulars.js'); REGULAR_IDS.slice(0, 4).forEach(id => { __game.app.save.regulars[id] = { stars: 5, top: 5, visits: 7 }; }); }", FULL)
    fine = []
    page.evaluate('__game.app.toMap()'); where(page, 'map'); page.wait_for_timeout(400); check('map, Riverside', boxes(page)); fine.append(readable(page, 'map'))
    for name in ('Market', 'Alley'): press(page, 'prev', touch=True); page.wait_for_timeout(500); check('map, ' + name, boxes(page))
    page.evaluate('__game.app.toShop("fire", () => __game.app.toMap())'); where(page, 'shop'); page.wait_for_timeout(300)
    for tab in ('kitchen', 'decor', 'boost'): press(page, 'tab-' + tab, touch=True); page.wait_for_timeout(200); check('shop, ' + tab, boxes(page)); fine.append(readable(page, 'shop ' + tab))
    page.evaluate('__game.app.toMap()'); where(page, 'map')
    for n in (16, 22, 4): page.evaluate(f'__game.app.card({n})'); page.wait_for_timeout(200); check(f'card of level {n}', boxes(page)); fine.append(readable(page, f'card {n}')); page.evaluate('__game.app.over.length = 0')
    page.evaluate('__game.app.card(0, true)'); page.wait_for_timeout(200); check('card of the special', boxes(page)); page.evaluate('__game.app.over.length = 0')
    for name in ('friends', 'badges', 'book', 'settings', 'credits', 'pause'):
        page.evaluate(f'__game.app.open("{name}")'); page.wait_for_timeout(150); check(name, boxes(page)); fine.append(readable(page, name))
        if name == 'settings':
            ok.append(say(any(b[0] == 'full' for b in boxes(page)) == page.evaluate('!!document.fullscreenEnabled'), 'a full screen button where the browser allows it'))
        page.evaluate('__game.app.over.length = 0')
    # The cosy switch with a finger
    page.evaluate('__game.app.card(16)'); page.wait_for_timeout(200); press(page, 'cosy', touch=True); page.wait_for_timeout(120)
    ok.append(say(page.evaluate('__game.app.over[0].cosy') is True, 'a finger turns the cosy switch')); page.evaluate('__game.app.over.length = 0')
    R = {'n': 9, 'won': True, 'ride': False, 'endless': False, 'cosy': False, 'daily': False, 'duo': False, 'stars': 2, 'money': 700000, 'goals': [450000, 600000, 800000], 'score': 88, 'dishes': 13, 'ordered': 14, 'customers': 11, 'walkouts': 1, 'bestCombo': 4, 'best95': 3, 'more': None, 'tip': None, 'regulars': [], 'counts': {}, 'seconds': 90}
    for name, more in (('won', {}), ('lost', {'stars': 0, 'won': False, 'money': 90000, 'tip': 'tip.walkouts'})):
        page.evaluate('(r) => { __game.app.finish(r); __game.app.over[0].now = 9; }', {**R, **more}); page.wait_for_timeout(200); check('results, ' + name, boxes(page)); fine.append(readable(page, 'results ' + name)); page.evaluate('__game.app.over.length = 0')
    ok.append(say(all(fine), f'{len(fine)} screens: no sentence under 9 px'))

    # Cơm tấm and nước mía corners with fingers
    play(page, 24); page.wait_for_timeout(300)
    z = page.evaluate('() => { const v = __game.app.scene.view, s = __game.stage; return Object.fromEntries(Object.entries(v.zones).map(([n, z]) => [n, [s.ox + (z[0] + z[2] / 2) * s.scale, s.oy + (z[1] + z[3] / 2) * s.scale, z[2] * s.scale, z[3] * s.scale]])); }')
    touch(page, *z['chop'][:2]); page.wait_for_timeout(500); g = page.evaluate('!!__game.app.scene.k.grill[0]')
    cdp0 = page.context.new_cdp_session(page); cdp0.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': z['cane'][0], 'y': z['cane'][1]}]})
    page.wait_for_function('() => { const l = __game.app.scene.k.ladle; return l && l.t >= (l.from + l.to) / 2; }', timeout=9000); cdp0.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); page.wait_for_timeout(300)
    ok.append(say(g and page.evaluate('__game.app.scene.k.tray.some(d => d && d.kind === "nuocmia")'), 'a finger grills a chop and holds the cane press for a glass of nước mía'))
    title = page.evaluate('() => { const d = __game.drawn; d.on = true; __game.app.scene.view.hud.cards.forEach(c => { c.key = ""; }); for (let i = 0; i < 200; i++) __game.app.scene.update(1 / 60); d.list.length = 0; __game.app.scene.view.hud.cards.forEach(c => { c.key = ""; }); __game.app.scene.draw(__game.stage.g); d.on = false; const names = Object.values(__game.names || {}); return d.list.filter(q => q.size >= 16 && q.max === 158).map(q => [q.str, Math.round(q.size * __game.stage.scale * 10) / 10]); }')
    ok.append(say(title and all(z >= 8.4 for _, z in title), f'ticket titles are big enough on a phone {title[:3]}'))
    play(page, 13)

    # Food spots: size, no overlap, and 12 px off still hits
    zones = page.evaluate('''async () => { const L = await import('./src/data/layout.js'), v = __game.app.scene.view, s = __game.stage, out = [];
      for (const n in v.zones) { const [x, y, w, h] = v.zones[n], hit = [[12, 0], [-12, 0], [0, 12], [0, -12]].every(([a, b]) => L.hitZone(v.zones, x + w / 2 + a / s.scale, y + h / 2 + b / s.scale) === n); out.push([n, w * s.scale, h * s.scale, hit]); } return out; }''')
    bad = [z[:3] for z in zones if min(z[1], z[2]) < 28 or max(z[1], z[2]) < 44]
    ok.append(say(not bad, f'{len(zones)} food spots, at least 28 x 44 px {bad[:3]}'))
    ok.append(say(all(z[3] for z in zones), 'a tap 12 px off still hits the right one'))
    check('kitchen buttons', boxes(page))
    clash = page.evaluate('''() => { const v = __game.app.scene.view, out = []; for (const b of [...v.hud.buttons, ...v.hud.boost]) for (const n in v.zones) { const [x, y, w, h] = v.zones[n]; if (Math.min(x + w, b.x + b.s / 2) - Math.max(x, b.x - b.s / 2) > 1 && Math.min(y + h, b.y + b.s / 2) - Math.max(y, b.y - b.s / 2) > 1) out.push([b.id, n]); } return out; }''')
    ok.append(say(not clash, f'no button covers a food spot {clash}'))

    # The stall sits where it should, not shifted or doubled: compare colors with the picture itself
    off = page.evaluate('''async () => { __game.render(0); const img = __game.images['stall-day'], c = document.createElement('canvas'); c.width = 1344; c.height = 756; const q = c.getContext('2d'); q.drawImage(img, 0, 0, 1344, 756);
      const s = __game.stage, k = s.scale * s.dpr, t = document.createElement('canvas'); t.width = 1344; t.height = 756; const u = t.getContext('2d'); u.drawImage(s.canvas, s.ox * s.dpr, s.oy * s.dpr, 1344 * k, 756 * k, 0, 0, 1344, 756);
      let worst = 0; for (const [x, y] of [[400, 440], [690, 443], [960, 443], [430, 730], [715, 730], [1200, 735], [20, 470], [1300, 560]]) { const a = q.getImageData(x, y, 6, 6).data, b = u.getImageData(x, y, 6, 6).data; let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); worst = Math.max(worst, d / a.length); window.__off = (window.__off || []).concat([[x, y, Math.round(d / a.length)]]); } return worst; }''')
    ok.append(say(off < 14, f'the stall is drawn in its place (colors differ by {off:.1f} of 255 at most) {page.evaluate("window.__off") if off >= 14 else ""}'))

    # A real tap, and a real drag of a finished tea to a customer
    page.evaluate('''async () => { const { Kitchen } = await import('./src/logic/kitchen.js'); const { KitchenView } = await import('./src/view/kitchen-view.js'); const s = __game.app.scene;
      const tea = () => [{ kind: 'trada', want: [], note: null }];
      s.k = new Kitchen({ level: (await import('./src/levels/index.js')).levelAt(13), list: [{ who: 'tourist', orders: tea(), at: 0 }, { who: 'office', orders: tea(), at: 60 }], onEvent: e => { (window.__ev = window.__ev || []).push(e.type); s.view.on(e); } }); s.view = new KitchenView(__game.app, s.k); }''')
    page.wait_for_timeout(2200)
    touch(page, *at(page, 1222, 490)); page.wait_for_timeout(500)
    ok.append(say(page.evaluate('!!__game.app.scene.k.tray[0]'), 'touch the jug: a glass of tea on the tray'))
    a, b = at(page, 1249, 600), at(page, 625, 320)
    cdp = page.context.new_cdp_session(page)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': a[0], 'y': a[1]}]})
    for i in range(1, 9):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': a[0] + (b[0] - a[0]) * i / 8, 'y': a[1] + (b[1] - a[1]) * i / 8}]}); page.wait_for_timeout(16)
    held = page.evaluate('!!__game.app.scene.view.grab')
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); page.wait_for_timeout(120)
    ok.append(say(held and page.evaluate('window.__ev.includes("served")'), 'drag it to the customer: served'))

    # The ride
    play(page, 4); page.wait_for_timeout(200)
    check('ride buttons', boxes(page))
    for side, sign in ((250, -1), (900, 1)):
        p = at(page, side, 380)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': p[0], 'y': p[1]}]}); page.wait_for_timeout(120)
        ok.append(say(page.evaluate('__game.app.scene.r.steer') == sign, f'hold {"left" if sign < 0 else "right"}: it steers that way'))
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); page.wait_for_timeout(60)
    # Pause with a thumb down: it lets go, and stays off until you touch again
    p = at(page, 250, 380)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': p[0], 'y': p[1]}]}); page.wait_for_timeout(100)
    a = page.evaluate('__game.app.scene.r.steer'); page.evaluate('__game.app.pauseNow()'); page.wait_for_timeout(100)
    b = page.evaluate('__game.app.scene.r.steer'); page.evaluate('__game.app.close()'); page.wait_for_timeout(150)
    c = page.evaluate('__game.app.scene.r.steer'); cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); page.wait_for_timeout(60)
    ok.append(say([a, b, c] == [-1, 0, 0], f'pause with a thumb down: steers {a}, then {b} and {c}'))
    p = page.evaluate('() => { const v = __game.app.scene.view, s = __game.stage; return [s.ox + v.brakeB.x * s.scale, s.oy + v.brakeB.y * s.scale]; }')
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': p[0], 'y': p[1]}]}); page.wait_for_timeout(900)
    ok.append(say(page.evaluate('__game.app.scene.r.v') < 0.5, 'hold the brake: it stops'))
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# Turned upright in the middle of a day: everything stands still until you turn it back or close the note
for day, clock in ((13, '__game.app.scene.k.time'), (4, '__game.app.scene.r.time')):
    with game(844, 390, dpr=1, touch=True) as (page, log):
        play(page, day); page.wait_for_timeout(500)
        page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(200)
        a = page.evaluate(clock); page.wait_for_timeout(700); b = page.evaluate(clock)
        page.set_viewport_size({'width': 844, 'height': 390}); page.wait_for_timeout(500); c = page.evaluate(clock)
        page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(200)
        s = page.evaluate('__game.app.turn.spot()'); d = page.evaluate(clock); touch(page, s['x'], s['y']); page.wait_for_timeout(500); e = page.evaluate(clock)
        ok.append(say(a > 5 and a == b and c > b and e > d, f'day {day}, upright: the clock stands still at {a}, turned back {c}, note closed {e}'))
        ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

with game(390, 844, dpr=2, touch=True) as (page, log):
    page.wait_for_timeout(300)
    ok.append(say(page.evaluate('__game.app.turn.shown'), 'upright: the "turn your phone" note shows'))
    b = page.evaluate('__game.app.turn.spot()')
    ok.append(say(b['w'] >= 44 and b['h'] >= 44, f'its button is {round(b["w"])} x {round(b["h"])} px'))
    touch(page, b['x'], b['y']); page.wait_for_timeout(200)
    ok.append(say(not page.evaluate('__game.app.turn.shown'), 'a tap closes it'))
    p = button(page, 'play'); touch(page, *p); where(page, 'kitchen'); page.wait_for_timeout(1600)
    touch(page, *at(page, 757, 620)); page.wait_for_timeout(200)
    ok.append(say(page.evaluate('!!__game.app.scene.k.oven'), 'and the game still works upright'))
finish(ok)
