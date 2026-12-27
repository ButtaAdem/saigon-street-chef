"""T140. Saves every picture for the look tests. Fails if one is missing or blank.
They go to test/shots, or to the folder in SHOTS_DIR. A name after the command makes only that picture."""
import io, os, sys
from PIL import Image, ImageStat
from common import *

os.makedirs(SHOTS, exist_ok=True)
ok, only = [], sys.argv[1:]
KNOW = {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}
NONE = dict(pot=0, grill=0, banhmi=0, coffee=0, dochua=0, fan=0, trada=0, fire=0, rice=0, cane=0)
HALF = dict(pot=1, grill=1, banhmi=1, coffee=1, dochua=1, fan=0, trada=0, fire=2, rice=0, cane=0)
FULL = dict(pot=2, grill=2, banhmi=2, coffee=2, dochua=1, fan=1, trada=1, fire=5, rice=1, cane=1)
DECOR = {d: True for d in ('cloth', 'wood', 'plants', 'board', 'bulbs', 'lanterns', 'bamboo', 'neon')}
FRIENDS = '''async () => { const { REGULAR_IDS } = await import('./src/logic/regulars.js'), { BADGES } = await import('./src/logic/badges.js'), s = __game.app.save;
  REGULAR_IDS.slice(0, 5).forEach((id, i) => { s.regulars[id] = { stars: [4, 5, 2, 0, 3][i], top: [4, 5, 3, 1, 3][i], visits: [9, 15, 4, 1, 6][i], fav: 3, photo: i < 2 }; }); BADGES.slice(0, 9).forEach(b => { s.badges[b.id] = '2026-12-26'; }); }'''
def grab(page, box=None): im = Image.open(io.BytesIO(page.screenshot())).convert('RGB'); return im.crop(box) if box else im
def save(name, im):
    p = os.path.join(SHOTS, name + '.png'); im.save(p); st = ImageStat.Stat(im.convert('L'))
    ok.append(say(os.path.getsize(p) > 30000 and st.stddev[0] > 18, f'{name}.png {im.size[0]} x {im.size[1]}'))
def sheet(ims, cols, w, gap=8):
    ims = [m.resize((w, round(m.height * w / m.width)), Image.LANCZOS) for m in ims]; h = max(m.height for m in ims); rows = -(-len(ims) // cols)
    out = Image.new('RGB', (cols * (w + gap) + gap, rows * (h + gap) + gap), (58, 34, 21))
    for i, m in enumerate(ims): out.paste(m, (gap + (i % cols) * (w + gap), gap + (i // cols) * (h + gap)))
    return out
def steps(page, n): page.evaluate('(n) => { const s = __game.app.scene; for (let i = 0; i < n - 1; i++) s.update(1 / 60); __game.render(1 / 60); }', n)
def over(page, n): page.evaluate('(n) => { const a = __game.app; for (let i = 0; i < n - 1; i++) a.over[a.over.length - 1].update(1 / 60); __game.render(1 / 60); }', n)
def until(page, cond, most=20000): return page.evaluate('(m) => { const s = __game.app.scene, k = s.k, v = s.view, r = s.r, d = s.d; let n = 0; while (!(%s) && n++ < m) s.update(1 / 60); __game.render(1 / 60); return n; }' % cond, most)
def day(page, n, up=FULL, decor=None, know=KNOW, bot=True, opts='{}', lang=None, date='2026-06-01'):
    """A level that stands still, and a bot that plays it while we step."""
    page.evaluate('''([lang, date]) => { const a = __game.app; if (window.__raf && window.requestAnimationFrame !== window.__raf) { window.requestAnimationFrame = window.__raf; if (window.__f) window.__raf(window.__f); } window.__raf = window.__raf || window.requestAnimationFrame; a.today = date; if (lang) a.setLang(lang); }''', [lang, date])
    play(page, n, save={'learned': know, 'up': up, 'decor': decor or {}, 'money': 1000000, 'boost': {'chili': 2, 'tea': 1, 'cash': 2}})
    page.evaluate('''async ([bot, opts]) => { window.requestAnimationFrame = f => { if (f.name === 'frame') window.__f = f; return 0; }; const { Bot } = await import('./src/logic/bot.js'), s = __game.app.scene; if (bot) s.bot = s.k ? new Bot(s.k, JSON.parse(opts)) : {}; }''', [bot, opts])
def shot(name):
    """Runs the function below only when its picture is wanted."""
    def go(f):
        if not only or name in only: f()
    return go

def level(place, sky):
    import subprocess, json
    out = subprocess.run(['node', '--input-type=module', '-e', "import { LEVELS } from './src/levels/index.js'; console.log(JSON.stringify(LEVELS.filter(Boolean).map(l => [l.n, l.place, l.sky || 'day', !!l.ride])))"], capture_output=True, text=True, cwd=ROOT).stdout
    return [n for n, p, s, ride in json.loads(out) if p == place and s == sky and not ride][-1]

@shot('day-kitchen')
def _():
    with game() as (page, log): day(page, 13); steps(page, 1800); save('day-kitchen', grab(page))
@shot('night-kitchen')
def _():
    with game() as (page, log): day(page, 15, decor={'bulbs': True, 'lanterns': True}); steps(page, 1900); save('night-kitchen', grab(page))
@shot('places')
def _():
    with game() as (page, log):
        ims = []
        for p, s in (('market', 'day'), ('market', 'night'), ('river', 'day'), ('river', 'sunset'), ('river', 'night'), ('river', 'rain')): day(page, level(p, s)); steps(page, 1700); ims.append(grab(page))
        save('places', sheet(ims, 2, 1000))
@shot('rides')
def _():
    with game() as (page, log):
        ims = []
        for n in (8, 12, 23, 27, 34, 42): day(page, n); steps(page, 330); ims.append(grab(page)); steps(page, 520 if n < 34 else 260); ims.append(grab(page))
        save('rides', sheet(ims, 3, 700))
@shot('walk-strip')
def _():
    with game() as (page, log):
        day(page, 13, bot=False); ims = []; box = (0, 150, 1344, 470); until(page, 'k.arrived > 0')
        for i in range(10): ims.append(grab(page, box)); steps(page, 22)
        until(page, 'k.seats.some(c => c && c.left < 40)')
        for i in range(6): ims.append(grab(page, box)); steps(page, 24)
        day(page, 13); until(page, 'k.seats.some(c => c && c.state === "eating")')
        for i in range(8): ims.append(grab(page, box)); steps(page, 24)
        save('walk-strip', sheet(ims, 3, 760))
@shot('regulars')
def _():
    with game() as (page, log):
        day(page, 13, bot=False); page.wait_for_timeout(300)          # the last picture of the kitchen has to be through, or it paints over the faces
        page.evaluate('''async () => { const P = await import('./src/view/people.js'), S = await import('./src/view/sprites.js'), D = await import('./src/view/draw.js'), g = __game.stage.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e8d2ab'; g.fillRect(0, 0, 1344, 756);
          S.castArt(new Set(['na', 'tuan', 'hoa', 'minh', 'ben', 'tu'])); S.fitArt(1);
          ['na', 'tuan', 'hoa', 'minh', 'ben', 'tu'].forEach((w, c) => { ['happy', 'wait', 'worried', 'angry', 'eat', 'blink'].forEach((m, r) => { P.resetPose(); g.save(); g.beginPath(); g.rect(74 + c * 212, r * 105, 208, 103); g.clip(); g.translate(74 + c * 212 - 200 * 0.72 + 30, r * 105 - 196 * 0.72); g.scale(0.72, 0.72); P.drawPerson(g, w, 0, Object.assign(P.pose || {}, { mood: m, now: 2.2, id: 1, calm: true })); g.restore(); if (!c) D.write(g, m, 8, 55 + r * 105, 19, '#4a2a16'); }); S.spriteFit(g, 'photo_' + w, 180 + c * 212, 692, 110, 110); }); }''')
        save('regulars', grab(page))
@shot('upgrades')
def _():
    with game() as (page, log):
        ims = []
        for n, up in ((13, NONE), (13, HALF), (13, FULL), (24, NONE), (24, HALF), (24, FULL), (5, NONE)): day(page, n, up=up); steps(page, 1500); ims.append(grab(page))
        save('upgrades', sheet(ims, 2, 1000))
@shot('decor')
def _():
    with game() as (page, log):
        ims = []
        for n, dec, date in ((13, {}, '2026-06-01'), (13, DECOR, '2026-06-01'), (15, DECOR, '2026-12-20'), (13, DECOR, '2026-02-01')): day(page, n, decor=dec, date=date); steps(page, 1700); ims.append(grab(page))
        save('decor', sheet(ims, 2, 1000))
@shot('serve-strip')
def _():
    with game() as (page, log):
        day(page, 13); page.evaluate('() => { const v = __game.app.scene.view, on = v.on.bind(v); window.__n = 0; v.on = e => { if (e.type === "served") window.__n++; on(e); }; }'); until(page, 'window.__n >= 4'); ims = []
        for n in (3, 3, 4, 5, 6, 8, 14): ims.append(grab(page)); steps(page, n)
        until(page, 'k.seats.some(c => c && c.state === "money") || v.coins > 0', 2500)
        for n in (12, 6, 6, 8, 10): ims.append(grab(page)); steps(page, n)
        save('serve-strip', sheet(ims, 3, 760))
@shot('first-and-win')
def _():
    with game() as (page, log):
        day(page, 1, up=NONE, know={}); page.evaluate("async () => { const { Bot } = await import('./src/logic/bot.js'); const s = __game.app.scene; s.bot = new Bot(s.k, { handOnly: {} }); }"); steps(page, 190); a = [grab(page)]; steps(page, 220); a.append(grab(page))
        day(page, 15); page.evaluate('() => { const a = __game.app, s = a.scene; let i = 0; while (!a.over.length && i++ < 60000) s.update(1 / 60); __game.render(1 / 60); }')
        for n in (18, 24, 26, 26, 50, 70, 90): a.append(grab(page)); over(page, n)
        save('first-and-win', sheet(a, 3, 760))
@shot('screens')
def _():
    with game() as (page, log):
        page.evaluate("(s) => { const v = __game.app.save; Object.assign(v.up, s.up); Object.assign(v.decor, s.decor); v.day = 34; v.money = 4200000; v.stars = v.stars.map((_, i) => i < 33 ? [3, 2, 3, 3, 1, 2][i % 6] : 0); }", {'up': HALF, 'decor': {'cloth': True, 'plants': True, 'bulbs': True}}); page.evaluate(FRIENDS); ims = []
        def pic(): page.wait_for_timeout(700); ims.append(grab(page))
        page.wait_for_timeout(1200); pic()
        page.evaluate('() => __game.app.toMap()'); page.wait_for_function('__game.app.scene.name === "map" && !__game.app.wipe')
        for p in range(3): page.evaluate("async (p) => { const { PAGES } = await import('./src/view/road.js'), m = __game.app.scene; m.page = PAGES[p]; m.make(); }", p); pic()
        page.evaluate('() => __game.app.card(34)'); pic(); page.evaluate('() => { __game.app.over.length = 0; __game.app.card(0, true); }'); pic(); page.evaluate('() => { __game.app.over.length = 0; }')
        page.evaluate("async () => { const { Shop } = await import('./src/screens/shop.js'); __game.app.go(new Shop(__game.app)); }"); pic()
        for tab in ('decor', 'boost'): page.evaluate('(t) => { const s = __game.app.scene; s.tab = t; s.make(); }', tab); pic()
        for w in ('friends', 'badges', 'book'): page.evaluate('(w) => { __game.app.over.length = 0; __game.app.open(w); }', w); pic()
        page.evaluate('() => { __game.app.over.length = 0; }'); day(page, 24, up=NONE, opts='{"tap":2.6}'); page.evaluate('() => { const a = __game.app, s = a.scene; let i = 0; while (!a.over.length && i++ < 60000) s.update(1 / 60); __game.render(1 / 60); }'); over(page, 260); ims.append(grab(page))
        save('screens', sheet(ims, 3, 760))
@shot('dishes')
def _():
    with game() as (page, log):
        day(page, 24, bot=False)
        page.evaluate('''async () => { const { sprite: s, has } = await import('./src/view/sprites.js'), g = __game.stage.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#d7a765'; g.fillRect(0, 0, 1344, 756); window.__none = [];
          const row = (y, z, list) => list.forEach((layers, i) => layers.forEach(([n, a = 1, dy = 0]) => { if (!has(n)) window.__none.push(n); s(g, n, 96 + i * 142, y + dy, z, 0, 1, 1, a); }));
          const B = [['bowl_empty']], n2 = [...B, ['bowl_noodles']], n3 = [...n2, ['beef_slices']]; row(62, 1, [[['noodle_clump']], [['noodle_soggy']], B, n2, n3, [...n3, ['herb_pinch']], [['bowl_empty'], ['bowl_noodles'], ['bowl_broth', 0.85], ['beef_slices'], ['herb_pinch']], [['dish_pho']]]);
          const br = [[['bread_whole']], [['bread_toasted']], [['bread_burnt']], [['bread_open']]]; let acc = [['bread_open']]; for (const f of ['pate', 'mayo', 'chalua', 'dochua', 'cucumber', 'cilantro']) { acc = [...acc, ['fill_' + f]]; if (['mayo', 'dochua', 'cilantro'].includes(f)) br.push(acc); } br.push([['dish_banhmi']]); row(168, 1, br);
          row(278, 1, [[['skewer_raw']], [['skewer_cooked']], [['skewer_burnt']], [['patty_raw', 1, -20], ['patty_cooked', 1, 22]], [['buncha_plate']], [['buncha_plate'], ['buncha_bun'], ['buncha_pork']], [['buncha_plate'], ['buncha_bun'], ['buncha_herbs'], ['buncha_pork']], [['dish_buncha']]]);
          const M = [['mat']]; row(388, 0.95, [M, [...M, ['ricepaper']], [...M, ['ricepaper'], ['roll_lettuce']], [...M, ['ricepaper'], ['roll_lettuce'], ['roll_bun']], [...M, ['ricepaper'], ['roll_lettuce'], ['roll_bun'], ['roll_shrimp']], [...M, ['roll_half']], [...M, ['roll_done']], [['dish_goicuon']]]);
          row(510, 0.9, [[['milk_can']], [['glass_empty']], [['glass_milk']], [['glass_milk', 1, 34], ['phin', 1, -32]], [['glass_coffee', 1, 34], ['phin', 1, -32]], [['glass_coffee']], [['dish_caphe', 1, 20]], [['dish_trada', 1, 10]]]);
          row(660, 1, [[['chop_raw']], [['chop_cooked']], [['chop_burnt']], [['dish_comtam']], [['dish_nuocmia']]].filter(l => has(l[0][0]))); }''')
        print('      not in the art:', page.evaluate('window.__none')); save('dishes', grab(page))
def duo(page, n, lang=None):
    page.evaluate('([n, know, lang]) => { const a = __game.app; if (lang) a.setLang(lang); a.save.learned = know; a.over.length = 0; a.playDuo(n); }', [n, KNOW, lang]); where(page, 'duo', 60000); page.wait_for_function('!__game.app.wipe && __game.app.scene.name === "duo"')
    page.evaluate("async () => { window.requestAnimationFrame = () => 0; const { Bot } = await import('./src/logic/bot.js'); const s = __game.app.scene; s.bot = { cook: new Bot(s.d.k), rider: {} }; }")
@shot('duo')
def _():
    ims = []
    for w, h, n in ((1366, 768, 1), (1180, 820, 2)):
        with game(w, h) as (page, log):
            duo(page, n); steps(page, 400); ims.append(grab(page)); until(page, 'v.hops.some(h => h.on)'); steps(page, 14); ims.append(grab(page)); until(page, 'v.fiveAt > 0 && v.now - v.fiveAt > .3'); ims.append(grab(page)); until(page, 'd.stats.boxes === 2'); steps(page, 60); ims.append(grab(page))
    with game(820, 1180) as (page, log): duo(page, 3); steps(page, 900); tall = grab(page)
    a, b = sheet(ims, 2, 1100), tall.resize((1100, 1583), Image.LANCZOS); out = Image.new('RGB', (a.width + 1116, a.height), (58, 34, 21)); out.paste(a, (0, 0)); out.paste(b, (a.width + 8, 8)); save('duo', out)
@shot('phone')
def _():
    with game(844, 390, dpr=2, touch=True) as (page, log): day(page, 13); steps(page, 1800); a = grab(page); day(page, 34); steps(page, 420); b = grab(page)
    with game(390, 844, dpr=2, touch=True) as (page, log): page.wait_for_timeout(1500); c = grab(page)
    out = Image.new('RGB', (1688 + 24 + 730, 780 * 2 + 24), (58, 34, 21)); out.paste(a, (8, 8)); out.paste(b, (8, 796)); out.paste(c.resize((722, 1562)), (1704, 8)); save('phone', out)
@shot('vietnamese')
def _():
    with game() as (page, log):
        page.evaluate("() => __game.app.setLang('vi')"); page.evaluate(FRIENDS); page.wait_for_timeout(1200); ims = [grab(page)]
        day(page, 13, lang='vi'); steps(page, 1500); ims.append(grab(page)); day(page, 34, lang='vi'); steps(page, 500); ims.append(grab(page))
        day(page, 15, lang='vi'); page.evaluate('() => { const a = __game.app, s = a.scene; let i = 0; while (!a.over.length && i++ < 60000) s.update(1 / 60); __game.render(1 / 60); }'); over(page, 300); ims.append(grab(page))
        page.evaluate('() => { window.requestAnimationFrame = window.__raf; window.__raf(window.__f); }')
        for go in ("__game.app.over.length = 0; const { Shop } = await import('./src/screens/shop.js'); __game.app.go(new Shop(__game.app));", "const { PlaceMap } = await import('./src/screens/map.js'); __game.app.go(new PlaceMap(__game.app));", "__game.app.open('friends');", "__game.app.over.length = 0; __game.app.card(13);"): page.evaluate('async () => { ' + go + ' }'); page.wait_for_timeout(900); ims.append(grab(page))
        save('vietnamese', sheet(ims, 3, 760))
finish(ok)
