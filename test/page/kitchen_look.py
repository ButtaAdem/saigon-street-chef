"""T116. The kitchen is alive: awning, lights, steam, someone going by and leaves, birds or the cat, all within 5 s.
Every upgrade changes what you see, no tap spot moves, decor covers nothing, and what comes later is there in gray."""
from common import *

ok = []
KNOW = {k: True for k in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia', 'ride')}
UP = {k: 0 for k in ('pot', 'grill', 'banhmi', 'coffee', 'dochua', 'fan', 'trada', 'fire', 'rice', 'cane')}
# Freeze the loop and draw by hand. shot() = brightness and color of every world unit of the picture.
TOOLS = '''() => { window.requestAnimationFrame = () => 0; const keep = document.createElement('canvas'); keep.width = 1344; keep.height = 756; const g = keep.getContext('2d', { willReadFrequently: true });
  window.shot = () => { const s = __game.stage, k = s.scale * s.dpr; g.drawImage(s.canvas, s.ox * s.dpr, s.oy * s.dpr, 1344 * k, 756 * k, 0, 0, 1344, 756); return g.getImageData(0, 0, 1344, 756).data; };
  // Share of the box that is clearly different
  window.differ = (a, b, x0, y0, w, h) => { let n = 0; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * 1344 + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 42) n++; } return n / (w * h); }; }'''
# An empty kitchen, always at the same moment, with these things bought
STILL = '''async ([level, up, decor]) => { const { Kitchen } = await import('./src/logic/kitchen.js'), { KitchenView } = await import('./src/view/kitchen-view.js'), { levelAt } = await import('./src/levels/index.js'), a = __game.app, s = a.scene;
  a.save.up = up; a.save.decor = decor; s.k = new Kitchen({ level: levelAt(level), upgrades: up, decor, list: [{ who: 'student', at: 99999, orders: [{ kind: 'pho', want: ['beef', 'herbs', 'broth'], note: null }] }], onEvent: e => s.view.on(e) }); s.view = new KitchenView(a, s.k); s.view.scenery.still = true;
  const r = Math.random; Math.random = () => 0.5; for (let i = 0; i < 30; i++) s.update(1 / 60); __game.render(1 / 60); Math.random = r; return JSON.stringify(s.view.zones); }'''

with game() as (page, log):
    page.evaluate("() => { __game.app.today = '2026-10-10'; }")
    # 1. What moves in five seconds of play
    play(page, 13, save={'learned': KNOW, 'decor': {'bulbs': True}, 'day': 14}); page.evaluate(TOOLS)
    page.evaluate("async () => { const { Bot } = await import('./src/logic/bot.js'); const s = __game.app.scene; s.bot = new Bot(s.k); for (let i = 0; i < 1500; i++) s.update(1 / 60); __game.render(1 / 60); }")
    r = page.evaluate('''() => { const v = __game.app.scene.view, sc = v.scenery, S = __game.stage, P = CanvasRenderingContext2D.prototype, draw = P.drawImage, out = {}, was = {}, first = shot(); let steam = 0, air = 0, by = 0, cat = 0;
      const part = v.fx.part; v.fx.part = function (k, ...a) { if (k === 'steam') steam++; return part.call(this, k, ...a); };
      const boxes = { awning: [250, 72, 800, 48], lights: [100, 90, 1100, 50], pot: [130, 380, 190, 70], cat: [430, 400, 70, 60], street: [100, 200, 1140, 160] }; const move = {}; for (const n in boxes) move[n] = 0;
      let a = first; for (let i = 0; i < 300; i++) { __game.render(1 / 60); if (i % 12 === 11) { const b = shot(); for (const n in boxes) move[n] = Math.max(move[n], differ(a, b, ...boxes[n])); a = b; } }
      v.fx.part = part; return { move, steam }; }''')
    m = r['move']
    ok.append(say(m['awning'] > 0.01 and m['lights'] > 0.004 and r['steam'] > 5 and m['pot'] > 0.004 and m['cat'] > 0.004 and m['street'] > 0.01, f'in 5 s everything moves: {", ".join(f"{k} {v * 100:.1f}%" for k, v in m.items())}, {r["steam"]} puffs of steam'))
    drift = page.evaluate('''() => { const sc = __game.app.scene.view.scenery; let most = 0; const keep = sc.now; for (let i = 0; i < 2400; i++) { sc.now = i / 30; for (let x = 0; x < 15; x++) most = Math.max(most, Math.abs(sc.wave(x))); } sc.now = keep; return most; }''')
    ok.append(say(1 < drift <= 6, f'the awning drifts {drift:.1f} units at most'))

    # 2. Every buy shows, and no spot moves
    def look(level, up, decor={}): return page.evaluate(STILL, [level, {**UP, **up}, decor])
    # What, level, before, after, where to look
    BUYS = [('pot 2', 13, {}, {'pot': 1}, (120, 420, 230, 180)), ('pot 3', 13, {'pot': 1}, {'pot': 2}, (120, 420, 230, 180)),
            ('grill 2', 13, {}, {'grill': 1}, (460, 470, 250, 130)), ('grill 3', 13, {'grill': 1}, {'grill': 2}, (460, 470, 250, 130)),
            ('oven 2', 13, {}, {'banhmi': 1}, (716, 556, 112, 100)), ('oven 3', 13, {'banhmi': 1}, {'banhmi': 2}, (716, 556, 112, 100)),
            ('coffee 2', 13, {}, {'coffee': 1}, (1015, 424, 90, 150)), ('coffee 3', 13, {'coffee': 1}, {'coffee': 2}, (1015, 424, 90, 150)),
            ('pickle box', 13, {}, {'dochua': 1}, (905, 480, 80, 60)), ('fan', 13, {}, {'fan': 1}, (1200, 160, 110, 110)), ('tea cooler', 13, {}, {'trada': 1}, (1170, 420, 100, 140)),
            ('rice cooker', 16, {}, {'rice': 1}, (512, 610, 70, 70)), ('cane motor', 24, {}, {'cane': 1}, (1160, 360, 130, 190))]
    weak = []; spots = set(); shares = []
    for name, level, a, b, box in BUYS:
        z = look(level, a); page.evaluate('() => { window.__a = shot().slice(); }'); y = look(level, b)
        q = page.evaluate('(b) => differ(window.__a, shot(), ...b)', list(box)); shares.append(f'{name} {q * 100:.0f}%')
        if q < 0.08: weak.append((name, round(q, 3)))
        # Grill, oven and coffee give more places, but the old spots stay
        o, n = __import__('json').loads(z), __import__('json').loads(y)
        for k in o:
            if k in n and k not in ('grill0', 'grill1', 'bread0', 'phin0') and o[k] != n[k]: spots.add((name, k))
    ok.append(say(not weak, f'every upgrade changes 8% of its place or more: {", ".join(shares)} {weak}'))
    ok.append(say(not spots, f'no tap spot moves {list(spots)[:4]}'))
    fire = page.evaluate('''() => { const v = __game.app.scene.view, out = []; for (let n = 0; n <= 5; n++) { v.app.save.up.fire = n; let size = 0; const f = v.flames; v.flames = (g, a, b, c, d, s) => { size = Math.max(size, s); }; __game.render(0); v.flames = f; out.push(size); } v.app.save.up.fire = 0; return out; }''')
    grow = [b / a for a, b in zip(fire, fire[1:])]
    ok.append(say(all(abs(q / fire[0] - (1 + 0.12 * i)) < 0.02 for i, q in enumerate(fire)), f'flames grow with every fire step: {[round(q / fire[0], 2) for q in fire]}'))

    # 3. Decor: seen at once, covers no spot, no ticket, no face
    # The spots, the tickets on their rail and the heads of everybody who sits
    look(13, {}); page.evaluate('() => { window.__a = shot().slice(); }')
    KEEP = [(327 + i * 183, 24, 166, 142) for i in range(4)]
    HEADS = [(270, 222, 80, 76), (588, 222, 80, 76), (912, 222, 80, 76), (1040, 222, 74, 74)]
    zones = page.evaluate('() => Object.values(__game.app.scene.view.zones).filter(z => z[1] > 440)')
    faint, over = [], []
    WHERE = {'cloth': (330, 330, 110, 70), 'wood': (205, 100, 130, 90), 'plants': (1090, 330, 130, 110), 'board': (490, 330, 90, 110), 'bulbs': (120, 90, 1080, 50), 'lanterns': (100, 100, 120, 100), 'bamboo': (240, 330, 760, 110), 'neon': (1060, 100, 140, 110)}
    for d, box in WHERE.items():
        look(13, {}, {d: True})
        q = page.evaluate('([b]) => differ(window.__a, shot(), ...b)', [list(box)])
        if q < (0.02 if d == 'bulbs' else 0.08): faint.append((d, round(q, 3)))
        hit = page.evaluate('(list) => { const b = shot(); return list.map(z => differ(window.__a, b, ...z.map(Math.round))); }', [list(z) for z in KEEP + HEADS] + zones)
        if max(hit[4:]) > 0.02: over.append((d, round(max(hit[4:]), 3), ([list(z) for z in KEEP + HEADS] + zones)[4 + hit[4:].index(max(hit[4:]))]))
    ok.append(say(not faint, f'all 8 pretty things show in the kitchen {faint}'))
    ok.append(say(not over, f'and cover no tap spot and no head {over[:4]}'))
    # Tickets are drawn after the decor, so nothing hangs in front of them
    order = page.evaluate('''() => { const v = __game.app.scene.view; let n = 0, decor = 0, tickets = 0; const a = v.drawHanging, b = v.hud.draw; v.drawHanging = function (g) { decor = ++n; return a.call(this, g); }; v.hud.draw = function (g) { tickets = ++n; return b.call(this, g); }; __game.render(0); v.drawHanging = a; v.hud.draw = b; return [decor, tickets]; }''')
    ok.append(say(order[1] > order[0] > 0, 'tickets hang in front of the decor'))
    page.evaluate('() => { const a = __game.app; a.save.decor = { cloth: true, neon: true }; a.store(); }'); page.reload(); page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe')
    ok.append(say(page.evaluate('__game.app.save.decor') == {'cloth': True, 'neon': True}, 'decor is still there after a reload'))

    # 4. What comes later stands there in gray
    play(page, 1, save={'learned': KNOW, 'up': UP, 'decor': {}}); page.evaluate(TOOLS)
    look(1, {}); page.evaluate('() => { window.__a = shot().slice(); }'); look(13, {}); 
    sat = page.evaluate('''() => { const b = shot(), out = []; const color = (d, x0, y0, w, h) => { let n = 0; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * 1344 + x) * 4; n += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); } return n / (w * h) / 255; };
      for (const [n, x, y] of [['beef', 160, 636], ['noodles', 76, 630], ['herbs', 262, 636]]) out.push([n, color(window.__a, x - 26, y - 14, 52, 28), color(b, x - 26, y - 14, 52, 28), differ(window.__a, b, x - 40, y - 26, 80, 52)]); return out; }''')
    ok.append(say(all(b > 0.08 or a < b for _, a, b, _2 in sat[:1]) and all(d > 0.05 for *_, d in sat), f'on level 1 the phở things are there, but gray: {[(n, round(a, 2), round(b, 2)) for n, a, b, d in sat]}'))
    # Every station that opens later lies under a cloth with a sign that says when. Nothing is covered that you can use.
    cloth = page.evaluate('''async () => { const { stage } = __game, v = __game.app.scene.view, out = {}; for (const day of [1, 5, 13]) { const { levelAt } = await import('./src/levels/index.js'), { Kitchen } = await import('./src/logic/kitchen.js'), { KitchenView } = await import('./src/view/kitchen-view.js'); const k = new Kitchen({ level: levelAt(day), upgrades: {}, decor: {}, regulars: {} }); __game.drawn.on = true; __game.drawn.list.length = 0; const w = new KitchenView(__game.app, k); if (!w.placed) w.build(); const signs = [...new Set(__game.drawn.list.map(d => d.str).filter(s => /^Level \\d+$/.test(s)))]; __game.drawn.on = false;
      const open = { pot: 'noodles', grill: 'grill0', phin0: 'milk', jug: 'jug', paper: 'paper' }, cloths = Object.keys(open).filter(n => w.placed[n] && w.placed[n].art.startsWith('cover_')); out[day] = { cloths, signs, wrong: cloths.filter(n => k.targetOpen(open[n])) }; } return out; }''')
    ok.append(say(len(cloth['1']['cloths']) == 5 and len(cloth['1']['signs']) == 5 and 0 < len(cloth['5']['cloths']) < 5 and not cloth['13']['cloths'] and not any(c['wrong'] for c in cloth.values()), f'what opens later lies under a cloth with a sign: level 1 {cloth["1"]["cloths"]} {cloth["1"]["signs"]}, level 5 {len(cloth["5"]["cloths"])}, level 13 none'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
