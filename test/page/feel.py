"""T118. A tap answers in the very next picture, springs back like jelly, taps are never lost, food flies and bounces,
and every coin is seen landing in the bar."""
from common import *

ok = []
FULL = {'up': {}, 'learned': {}}
SETUP = '''async (list) => {
  const { KitchenScene } = await import('./src/screens/kitchen.js');
  const { Kitchen } = await import('./src/logic/kitchen.js');
  const { KitchenView } = await import('./src/view/kitchen-view.js');
  const s = __game.app.scene;
  s.k = new Kitchen({ day: 13, list, onEvent: e => { (window.__events = window.__events || []).push({ ...e, at: performance.now() }); s.view.on(e); } });
  s.view = new KitchenView(__game.app, s.k);
  __game.app.sound.log = window.__sounds = [];
  window.__events = [];
}'''
bread = {'kind': 'banhmi', 'want': ['dochua', 'pate', 'mayo', 'chalua', 'cucumber', 'cilantro'], 'note': None}
tea = {'kind': 'trada', 'want': [], 'note': None}

def stage_day(page, list_):
    play(page, 13)
    page.evaluate(SETUP, list_)
    page.wait_for_timeout(700)

with game() as (page, log):
    page.mouse.click(5, 750)          # wakes the sound
    stage_day(page, [{'who': 'tourist', 'orders': [bread], 'at': 0}])

    # 1. Press the noodles. In the next picture they are drawn at 92% and the sound has played.
    x, y = at(page, 70, 630)
    page.evaluate('async () => { window.__piece = (await import("./src/view/sprites.js")).piece; }')
    page.evaluate('''() => {
      const c = document.getElementById('game'), v = __game.app.scene.view, G = CanvasRenderingContext2D.prototype, draw = G.drawImage;
      window.__feel = null;
      const p = v.cuts.noodles, art = v.placed.noodles, img0 = window.__piece(art.art);
      window.addEventListener('pointerdown', () => {
        const t = performance.now(); let frame = 0, size = 0;
        G.drawImage = function (img, ...a) { if (img === img0.img && a[0] === img0.x && a[1] === img0.y && this.canvas === c) { const m = this.getTransform(), S = __game.stage; size = a[7] * m.d / (S.scale * S.dpr) / (img0.lh * art.z); } return draw.call(this, img, ...a); };
        const look = () => { frame++; if (size || frame > 5) { G.drawImage = draw; window.__feel = { frame, size, sound: window.__sounds.filter(s => s.at >= t - 1).map(s => [s.name, s.at - t]) }; } else requestAnimationFrame(look); };
        requestAnimationFrame(look);
      }, { once: true, capture: true });
    }''')
    page.mouse.move(x, y); page.mouse.down()
    page.wait_for_function('window.__feel'); page.mouse.up()
    f = page.evaluate('window.__feel')
    ok.append(say(f['frame'] <= 1 and abs(f['size'] - 0.92) < 0.001, f'picture {f["frame"]} after the press draws it at {f["size"] * 100:.0f}%'))
    ok.append(say(f['sound'] and f['sound'][0][1] < 8, f'the sound came {f["sound"][0][1]:.1f} ms after the press ({f["sound"][0][0]})'))
    # Then over to 105% and still again. Measured in steps of 1/240 s.
    r = page.evaluate('''() => { const v = __game.app.scene.view, keep = v.now, out = []; v.pointers.clear(); v.pressed.mayo = v.now; for (let i = 0; i < 80; i++) { out.push(v.squish('mayo')); v.now += 1 / 240; } v.now = keep; delete v.pressed.mayo;
      let end = 0; out.forEach((s, i) => { if (Math.abs(s - 1) > 0.004) end = i; }); v.pressed.pot = v.now; const pot = v.squish('pot'); delete v.pressed.pot; return { low: Math.min(...out), high: Math.max(...out), ms: (end + 1) * 1000 / 240, pot }; }''')
    ok.append(say(abs(r['low'] - 0.92) < 0.003 and abs(r['high'] - 1.05) < 0.006, f'springs from {r["low"] * 100:.0f}% to {r["high"] * 100:.0f}%'))
    ok.append(say(130 <= r['ms'] <= 170, f'still again after {r["ms"]:.0f} ms'))
    ok.append(say(r['pot'] > 0.96, f'the heavy pot only gives {100 - r["pot"] * 100:.0f}%'))

    # 2. Six fillings, 60 ms apart, while things are still flying
    stage_day(page, [{'who': 'tourist', 'orders': [bread], 'at': 0}])
    page.evaluate('() => { const k = __game.app.scene.k; k.tap("oven"); for (let i = 0; i < 170; i++) k.step(); k.tap("oven"); }')
    spots = [at(page, *p) for p in ((747, 510), (813, 510), (877, 510), (942, 500), (968, 570), (990, 640))]
    page.evaluate('''async (spots) => { const c = document.getElementById('game'); for (const [i, [x, y]] of spots.entries()) { for (const type of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 20 + i, bubbles: true })); await new Promise(r => setTimeout(r, 60)); } }''', spots)
    parts = page.evaluate('__game.app.scene.k.breads[0].parts')
    ok.append(say(len(parts) == 6, f'six taps 60 ms apart: {len(parts)} landed ({", ".join(parts)})'))

    # 3. Times, read from the running game by hand-stepping 1/60 s pictures
    stage_day(page, [{'who': 'student', 'orders': [tea], 'at': 90}, {'who': 'tourist', 'orders': [tea], 'at': 130}, {'who': 'student', 'orders': [tea], 'at': 90000}])
    page.evaluate('async () => { window.__sprites = await import("./src/view/sprites.js"); window.__hud = await import("./src/view/hud.js"); }')
    times = page.evaluate('''() => {
      const s = __game.app.scene, v = s.view, k = s.k, step = () => { __game.render(1 / 60); };
      window.requestAnimationFrame = () => 0;
      const out = {}; let n = 0;
      while (!k.seats[0]) step();
      // Something flies on a curve, and bounces once when it lands
      k.tap('noodles'); const f = v.fx.flies.find(f => f.on); while (f.on && n < 60) { step(); n++; } out.fly = n / 60; out.arc = f.arc;
      k.tap('oven'); for (let i = 0; i < 175; i++) step(); k.tap('oven'); for (let i = 0; i < 30; i++) step();
      k.tap('mayo'); const d = k.breads[0], S = window.__sprites, G = CanvasRenderingContext2D.prototype, draw = G.drawImage, p = S.piece('fill_mayo'), hs = [], ys = []; let H = 0;
      G.drawImage = function (img, sx, sy, ...a) { if (img === p.img && sx === p.x && sy === p.y && v.landed(d, 'mayo') > 0) { H = a[5]; const m = this.getTransform(); ys.push(a[3] * m.d + m.f); hs.push(a[5]); } return draw.call(this, img, sx, sy, ...a); };
      for (let i = 0; i < 40; i++) step(); G.drawImage = draw;
      const rest = hs[hs.length - 1]; out.flat = Math.min(...hs) / rest; out.tall = Math.max(...hs) / rest; out.ends = hs.slice(-10).every(h => h === rest);
      // Ready: up to 115%, one glint, one ding. Then in the last 1.5 s it shakes.
      const snd = []; const play = __game.app.sound.play.bind(__game.app.sound); __game.app.sound.play = (name, i) => { snd.push(name); play(name, i); };
      k.breads[0] = null; k.tap('oven'); let glints = 0, big = 1; const part = v.fx.part; v.fx.part = function (kind, ...a) { if (kind === 'glint') glints++; return part.call(this, kind, ...a); };
      while (k.oven.t < k.oven.perfect - 2) step(); snd.length = 0; glints = 0; const back = []; for (let i = 0; i < 40; i++) { back.push(v.readyPop('oven')); step(); } out.ready = Math.max(...back); out.readyEnd = back[back.length - 1]; out.glints = glints; out.dings = snd.filter(x => x === 'ready').length + 0;
      const b = S.piece('bread_toasted'), xs = []; while (k.oven && k.oven.t < k.oven.perfect + 60) step(); const calm = [], wild = []; let into = calm;
      G.drawImage = function (img, sx, sy, ...a) { if (img === b.img && sx === b.x && sy === b.y) { const m = this.getTransform(); into.push(a[2] * m.a / __game.stage.scale + m.e / __game.stage.scale); } return draw.call(this, img, sx, sy, ...a); };
      for (let i = 0; i < 20; i++) step(); into = []; while (k.oven.t < k.oven.perfect + 100) step(); into = wild; for (let i = 0; i < 40; i++) step(); G.drawImage = draw;
      out.list = calm; out.calm = Math.max(...calm) - Math.min(...calm); out.wild = Math.max(...wild) - Math.min(...wild);
      // Burnt: a black puff with a face and a short trombone
      let face = 0; v.fx.part = function (kind, x, y, vx, vy, l, z, c, name) { if (name === 'fx_smokeface') face++; return part.call(this, kind, x, y, vx, vy, l, z, c, name); }; snd.length = 0;
      while (k.oven && k.oven.t < k.oven.perfect + 180) step(); step(); out.face = face; out.trombone = snd.includes('trombone'); v.fx.part = part; k.tap('oven'); for (let i = 0; i < 40; i++) step();
      // The face changes with the mood, in the next picture
      const faces = []; while (!k.seats[1]) step(); for (let i = 0; i < 50; i++) step();
      const c = k.seats[0]; c.left = Math.ceil(c.total * 0.25); const a0 = S.piece('cust_student_angry');
      G.drawImage = function (img, sx, sy, ...a) { if (img === a0.img && sx === a0.x && sy === a0.y) faces.push(1); return draw.call(this, img, sx, sy, ...a); };
      n = 0; while (!faces.length && n < 30) { step(); n++; } G.drawImage = draw; out.face2 = n;
      // Wrong dish: goes there and back, a small cross, a soft sound
      k.breads[0] = { id: 900, kind: 'banhmi', parts: [], bad: 0 }; snd.length = 0; let cross = 0; v.fx.part = function (kind, x, y, vx, vy, l, z, col, name) { if (name === 'cross') cross = z * 30; return part.call(this, kind, x, y, vx, vy, l, z, col, name); };
      k.drop('bread0', 'seat0'); step(); const first = v.fx.flies.filter(f => f.on && f.name === 'dish_banhmi').length; for (let i = 0; i < 16; i++) step(); const home = v.fx.flies.find(f => f.on && f.name === 'dish_banhmi'); out.back = !!first && !!home && Math.abs(home.x1 - 884) < 40; out.cross = cross; out.uhuh = snd.includes('uhuh') && !snd.includes('wrong'); v.fx.part = part; for (let i = 0; i < 30; i++) step(); k.breads[0] = null;
      // Serve both, coins land one after the other, the bar goes up with each
      k.tap('jug'); k.tap('jug'); k.drop('tray0', 'seat0'); k.drop('tray1', 'seat1');
      while (k.seats[0].state !== 'money') step();
      let clock = 0; const coins = [], h = v.hud; snd.length = 0; __game.app.sound.play = (name, i) => { if (name === 'coin') coins.push([clock, i, h.target]); play(name, i); };
      k.tap('seat0'); for (let i = 0; i < 90; i++) { step(); clock += 1 / 60; }
      out.coins = coins; out.gives = k.money; out.combo = [2, 3, 4, 5].map(window.__hud.comboSize); __game.app.sound.play = play; return out;
    }''')
    ok.append(say(abs(times['fly'] - 0.25) < 0.035, f'things fly for {times["fly"]:.2f} s on a curve {times["arc"]} high'))
    ok.append(say(times['flat'] < 0.9 and times['tall'] > 1.02 and times['ends'], f'a topping lands flat ({times["flat"] * 100:.0f}%), jumps once ({times["tall"] * 100:.0f}%), rests'))
    ok.append(say(abs(times['ready'] - 1.15) < 0.01 and times['readyEnd'] == 1 and times['glints'] == 1 and times['dings'] == 1, f'ready: grows to {times["ready"] * 100:.0f}% and back, {times["glints"]} glint, {times["dings"]} ding'))
    ok.append(say(times['calm'] < 0.6 and times['wild'] > 1.5, f'the last 1.5 s: it shakes {times["wild"]:.1f} units (before that {times["calm"]:.1f}) {[round(q, 1) for q in times["list"]] if times["calm"] > 0.6 else ""}'))
    ok.append(say(times['face'] == 1 and times['trombone'], 'burnt: one black puff with a face, a trombone'))
    ok.append(say(times['face2'] <= 2, f'the face swaps {times["face2"]} picture(s) after the mood'))
    ok.append(say(times['back'] and times['uhuh'] and 0 < times['cross'] <= 30, f'wrong dish: slides back home, "uh-uh", a red cross {times["cross"]:.0f} units'))
    c = times['coins']; gaps = [round(b[0] - a[0], 3) for a, b in zip(c, c[1:])]
    ok.append(say(3 <= len(c) <= 6 and all(b[1] > a[1] for a, b in zip(c, c[1:])) and all(abs(g - 0.07) < 0.02 for g in gaps), f'{len(c)} coins land one by one, {gaps} s apart, each note higher'))
    ok.append(say(all(b[2] > a[2] for a, b in zip(c, c[1:])) and c[-1][2] == times['gives'], f'the money goes up with each coin: {[x[2] for x in c]}'))
    z = times['combo']; ok.append(say(abs(z[3] / z[0] - 1.6) < 0.01 and z == sorted(z), f'combo text: {[round(q / z[0] * 100) for q in z]}% at x2 to x5'))
    # The wallet on the screen ends up at what the rules say
    w = page.evaluate('''async () => { const { money } = await import('./src/data/text.js'); const s = __game.app.scene, h = s.view.hud, k = s.k;
      while (k.seats[1] && k.seats[1].state !== 'money') __game.render(1 / 60);
      k.tap('seat1'); for (let i = 0; i < 150; i++) __game.render(1 / 60);
      __game.drawn.on = true; h.keptWallet.key = null; __game.render(1 / 60); __game.drawn.on = false;
      return [k.money, money(k.money), __game.drawn.list.some(d => d.str === money(k.money))]; }''')
    ok.append(say(w[0] > 0 and w[2], f'after the coins landed the wallet says {w[1]}'))
    # Three star marks on the bar, each lights up with a sound when the bar gets there
    st = page.evaluate('''() => { const v = __game.app.scene.view, h = v.hud, k = v.k, snd = []; h.goals = [40000, 60000, 80000]; h.lit = 0; const play = __game.app.sound.play; __game.app.sound.play = (n, i) => { if (n === 'star') snd.push([i, Math.round(h.shown)]); }; k.money = 0; h.target = h.shown = 0; h.coming = 1;
      for (const m of [30000, 45000, 61000, 90000]) { h.target = m; for (let i = 0; i < 60; i++) __game.render(1 / 60); } __game.app.sound.play = play; return [h.lit, snd]; }''')
    ok.append(say(st[0] == 3 and [q[0] for q in st[1]] == [0, 1, 2] and all(q[1] >= g for q, g in zip(st[1], (40000, 60000, 80000))), f'three stars on the bar light up one by one, with a sound {st[1]}'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

pho = {'kind': 'pho', 'want': ['beef', 'herbs', 'broth'], 'note': None}
roll = {'kind': 'goicuon', 'want': ['bun', 'cilantro', 'shrimp'], 'note': None}
coffee = {'kind': 'caphe', 'want': ['ice'], 'note': None}
with game() as (page, log):
    # The teaching hand is drawn on the thing it means
    bad, seen = [], []
    for item in (pho, bread, roll, coffee, tea):
        stage_day(page, [{'who': 'tourist', 'orders': [item], 'at': 0}])
        page.evaluate('() => { __game.app.learned = {}; __game.app.scene.view.hintAt = -1; }'); page.wait_for_timeout(250)
        tip = page.evaluate(HAND); m = page.evaluate('() => { const v = __game.app.scene.view; return v.hint && [v.hint.target, v.zones[v.hint.target]]; }')
        name, (x, y, w, h) = m; seen.append(name)
        if not tip or not (x - 14 <= tip[0] <= x + w + 14 and y - 14 <= tip[1] <= y + h + 14): bad.append((name, tip))
    ok.append(say(len(set(seen)) == 5 and not bad, f'the hand points right at {", ".join(seen)} {bad}'))

    # First coffee: it says that it drips by itself
    stage_day(page, [{'who': 'tourist', 'orders': [coffee], 'at': 0}])
    page.evaluate('() => { __game.app.learned = {}; const k = __game.app.scene.k; k.tap("milk"); k.tap("phin0"); __game.drawn.on = true; }'); page.wait_for_timeout(400)
    ok.append(say(page.evaluate('() => { const t = __game.drawn.list.some(d => d.str === "It drips by itself..."); __game.drawn.on = false; return t; }'), 'the first coffee says it drips by itself'))

    # Pause with the pot held down. The pour stops, waits, and goes on with the next hold.
    stage_day(page, [{'who': 'tourist', 'orders': [pho], 'at': 0}])
    page.evaluate('() => { const k = __game.app.scene.k; k.tap("noodles"); for (let i = 0; i < 215; i++) k.step(); k.tap("basket"); k.tap("beef"); k.tap("herbs"); }')
    page.mouse.move(*at(page, 160, 500)); page.mouse.down(); page.wait_for_timeout(350)
    page.keyboard.press('p'); page.wait_for_timeout(100)
    look = "() => { const k = __game.app.scene.k, b = k.bowls[0]; return { over: __game.app.over.length, ladle: !!k.ladle, broth: b.parts.includes('broth'), poured: b.poured || 0, bad: b.bad, t: k.time }; }"
    p = page.evaluate(look)
    page.keyboard.press('p'); page.wait_for_timeout(500); q = page.evaluate(look); page.mouse.up(); page.wait_for_timeout(60)
    ok.append(say(p['over'] == 1 and not p['ladle'] and not p['broth'] and p['poured'] > 12, f'pause while pouring: the bowl keeps {p["poured"] / 60:.2f} s of broth, not spoiled'))
    ok.append(say(q['t'] > p['t'] + 15 and not q['ladle'] and q['poured'] == p['poured'] and not page.evaluate(look)['broth'], 'after the pause nothing pours by itself'))
    page.mouse.down(); page.wait_for_function('__game.app.scene.k.ladle && __game.app.scene.k.ladle.t >= 50'); page.mouse.up(); page.wait_for_timeout(60)
    r = page.evaluate(look)
    ok.append(say(r['broth'] and r['bad'] == 0, 'hold again, let go in the green: perfect broth'))

    # The ticket shows every filling. First each one alone, to know its picture, then many together, also next to a second dish.
    stage_day(page, [{'who': 'tourist', 'orders': [bread], 'at': 0}])
    r = page.evaluate("""async () => { const { FILLINGS } = await import('./src/data/balance.js'), G = CanvasRenderingContext2D.prototype, draw = G.drawImage, s = __game.app.scene, card = s.view.hud.cards[0], c = s.k.seats[0], none = new Set(), of = {}, bad = [];
      const look = orders => { const seen = []; c.orders = orders; card.key = -1; G.drawImage = function (img, ...a) { if (this.canvas === card.canvas) seen.push([img.src || 'made', ...a.slice(0, 4).map(Math.round)].join()); return draw.call(this, img, ...a); }; __game.render(0); G.drawImage = draw; return seen; };
      const bread = want => ({ kind: 'banhmi', want, note: null }), tea = { kind: 'trada', want: [], note: null };
      look([bread([])]).forEach(p => none.add(p)); for (const f of FILLINGS) { const own = look([bread([f])]).filter(p => !none.has(p)); if (own.length !== 1) bad.push(f + ' alone: ' + own.length + ' pictures'); of[f] = own[0]; }
      let n = 0; for (let m = 1; m < 1 << FILLINGS.length; m++) for (const more of [[], [tea]]) { const want = FILLINGS.filter((f, i) => m >> i & 1), seen = look([bread(want), ...more]); n++; for (const f of FILLINGS) if (seen.includes(of[f]) !== want.includes(f)) bad.push(want.join('+') + ': ' + f); }
      return { n, all: new Set(Object.values(of)).size, bad: bad.slice(0, 4), many: bad.length }; }""")
    ok.append(say(r['all'] == 6 and not r['many'] and r['n'] == 126, f'the ticket shows every filling and no other one, {r["n"]} orders {r["bad"]}'))

    # The stamp says what the dish was worth
    STAMP = """([left, late]) => { const s = __game.app.scene, k = s.k; const c = k.seats[0]; c.left = Math.round(c.total * left); k.tap('jug'); k.tray[0].bad = late; const was = c.orders[0]; k.drop('tray0', 'seat0'); __game.drawn.on = true; const said = new Set(); for (let i = 0; i < 24; i++) { __game.render(1 / 60); __game.drawn.list.forEach(q => said.add(q.str)); } __game.drawn.on = false; return [was.score, [...said].filter(q => ['Perfect!', 'Ngon!', 'OK', 'Hmm...'].includes(q))]; }"""
    seen = []
    for left, late, name in ((1, 0, 'Perfect!'), (0.5, 0, 'Ngon!'), (0.05, 0, 'OK'), (0.05, 2, 'Hmm...')):
        stage_day(page, [{'who': 'student', 'orders': [tea], 'at': 0}, {'who': 'student', 'orders': [tea], 'at': 90000}])
        score, said = page.evaluate(STAMP, [left, late]); seen.append((score, said, name))
    ok.append(say(all(said == [name] for _, said, name in seen), f'the stamp fits the score: {", ".join(f"{a} {b}" for a, b, _ in seen)}'))

    # Food dragged to the bin is gone, with a real finger way: down, move, up
    stage_day(page, [{'who': 'student', 'orders': [bread], 'at': 0}])
    page.evaluate('() => __game.app.scene.k.tap("jug")'); page.wait_for_timeout(500); had = page.evaluate('() => !!__game.app.scene.k.tray[0]')
    x0, y0 = at(page, 1246, 600); x1, y1 = at(page, 1005, 720); page.mouse.move(x0, y0); page.mouse.down()
    for i in range(1, 7): page.mouse.move(x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6)
    page.mouse.up(); page.wait_for_timeout(120)
    ok.append(say(had and page.evaluate('() => { const k = __game.app.scene.k; return !k.tray[0] && k.stats.trashed === 1; }'), 'food dragged to the bin is gone'))

    # The bamboo mat works right up to its edges
    for x0, x1 in ((1026, 1090), (1134, 1070)):
        stage_day(page, [{'who': 'tourist', 'orders': [roll], 'at': 0}])
        page.evaluate('() => { const k = __game.app.scene.k; for (const t of ["paper", "bun", "cilantro", "shrimp"]) k.tap(t); }')
        for _ in range(2):
            page.mouse.move(*at(page, x0, 630)); page.mouse.down()
            for i in range(1, 5): page.mouse.move(*at(page, x0 + (x1 - x0) * i / 4, 630))
            page.mouse.up(); page.wait_for_timeout(60)
        ok.append(say(page.evaluate('__game.app.scene.k.mats[0].rolled'), f'two swipes that start at the edge, x {x0}: rolled'))

    # Keys on the ride: a pause lets go, and takes the key back if you never let go of it
    play(page, 4); page.wait_for_timeout(300)
    steer = lambda: page.evaluate('__game.app.scene.r.steer')
    page.keyboard.down('ArrowLeft'); page.wait_for_timeout(100); a = steer()
    page.keyboard.press('p'); page.wait_for_timeout(150); b = steer()
    page.keyboard.press('p'); page.wait_for_timeout(150); c = steer()
    page.keyboard.up('ArrowLeft'); page.wait_for_timeout(60); d = steer()
    ok.append(say([a, b, c, d] == [-1, 0, -1, 0], f'arrow held through a pause: steers {a}, paused {b}, goes on {c}, let go {d}'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
