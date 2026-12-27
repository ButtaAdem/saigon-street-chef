"""T115. How people come, wait, eat and go. Read from the running game, picture by picture."""
from common import *

ok = []
TEA = [{'kind': 'trada', 'want': [], 'note': None}]
SET = '''async (list) => {
  const { Kitchen } = await import('./src/logic/kitchen.js'), { KitchenView } = await import('./src/view/kitchen-view.js');
  window.__sprites = await import('./src/view/sprites.js'); window.__people = await import('./src/view/people.js');
  if (!window.__raf) { window.__raf = 1; window.requestAnimationFrame = () => 0; }
  const s = __game.app.scene; window.__ev = [];
  s.k = new Kitchen({ day: 13, list, onEvent: e => { window.__ev.push({ ...e, at: s.k ? s.k.time : 0 }); s.view.on(e); } }); s.view = new KitchenView(__game.app, s.k); s.bot = null; s.ending = 0;
  window.__step = (n = 1) => { for (let i = 0; i < n; i++) s.update(1 / 60); };
  window.__who = id => s.view.crowd.people.find(p => p.on && p.id === id && p.who !== 'kid');
  // Which pictures of one person were drawn in the next picture: name and place
  window.__see = () => { const G = CanvasRenderingContext2D.prototype, draw = G.drawImage, out = []; const all = window.__names || (window.__names = Object.keys(window.__atlas));
    __game.render(0); G.drawImage = draw; return out; };
}'''
def guests(*g): return [{'who': w, 'at': at_, 'orders': TEA * n} for w, at_, n in [(x + (1,))[:3] for x in g]]

with game() as (page, log):
    play(page, 13)
    ev = page.evaluate
    ev(SET, guests(('student', 240), ('student', 2000)))

    # Start, way in, seat, ticket
    r = ev('''() => { const s = __game.app.scene, k = s.k, v = s.view, out = { from: -1, pics: new Set(), slide: 0, squash: 1 }; const { walkPicture, strideOf } = window.__people;
      let last = null;
      while (!k.seats[0]) { __step(); const p = __who(1); if (!p) continue; if (out.from < 0) out.from = k.time;
        if (p.mode === 'in' && p.v > 4) { const i = walkPicture(p.who, p.way), x = v.crowd.planted(p); out.pics.add(i); if (last && last.i === i) out.slide = Math.max(out.slide, Math.abs(x - last.x)); last = { i, x }; } }
      out.sat = k.time; let shown = -1, seen = -1, landed = -1;
      const bubble = v.hud.bubble; v.hud.bubble = function (...a) { if (shown < 0) shown = k.time; return bubble.apply(this, a); };
      for (let i = 0; i < 60; i++) { __step(); __game.render(0); if (landed < 0 && v.crowd.sat[0] > 0) landed = k.time; const q = window.__people.pose.squash; if (landed > 0) out.squash = Math.min(out.squash, q); if (seen < 0 && v.hud.cards[0].person) seen = k.time; }
      return { ...out, pics: out.pics.size, shown: (shown - out.sat) / 60, landed: (landed - out.sat) / 60, start: (out.sat - out.from) / 60, moved: k.seats[0].total - k.seats[0].left, age: k.seats[0].age }; }''')
    ok.append(say(r['start'] >= 1.4, f'the student starts {r["start"]:.1f} s before the seat'))
    ok.append(say(r['pics'] == 8, f'{r["pics"]} of 8 walk pictures used'))
    ok.append(say(r['slide'] < 0.75, f'a foot on the ground moves {r["slide"]:.2f} units while a picture stands'))
    ok.append(say(abs(r['landed'] - 0.3) < 0.04, f'on the stool {r["landed"]:.2f} s after the seat is given'))
    ok.append(say(r['shown'] <= 0.3, f'bubble there after {r["shown"]:.2f} s'))
    ok.append(say(abs(r['squash'] - 0.88) < 0.01, f'lands with a squash to {r["squash"] * 100:.0f}%'))
    ok.append(say(abs((r['age'] - r['moved']) - 18) <= 1, f'patience starts {(r["age"] - r["moved"]) / 60:.2f} s after the seat'))
    same = ev('() => { const { walkPicture } = window.__people; for (let w = 0; w < 900; w += 7) if (walkPicture("mom", w) !== walkPicture("mom", w)) return false; return walkPicture("student", 12) === 0 && walkPicture("student", 13) === 1; }')
    ok.append(say(same, 'the walk picture comes from the way walked'))

    # Even when somebody comes from nowhere, the ticket is not late
    ev(SET, guests(('tourist', 20), ('student', 2000)))
    r = ev('''() => { const s = __game.app.scene, k = s.k, v = s.view; while (!k.seats[0]) __step(); const p = __who(1); p.x = -60; p.mode = 'dash'; p.v = 300; const t0 = k.time; p.tx = 239; let shown = -1, bubble = -1, sits = -1; const b = v.hud.bubble; v.hud.bubble = function (...a) { if (bubble < 0) bubble = k.time; return b.apply(this, a); }; for (let i = 0; i < 160; i++) { __step(); __game.render(0); if (shown < 0 && v.hud.cards[0].person) shown = k.time; if (sits < 0 && v.crowd.sat[0] > 0) sits = k.time; } return [shown - t0, bubble - t0, sits - t0].map(x => x / 60); }''')
    ok.append(say(r[0] <= 0.31 and 0 < r[1] <= r[2], f'walk cut short: the ticket still comes after {r[0]:.2f} s, the bubble when they are nearly there ({r[1]:.2f} s), they sit after {r[2]:.2f} s'))

    # Own way for everybody
    ev(SET, guests(('student', 300), ('office', 700), ('tourist', 1100), ('student', 5000)))
    r = ev('''() => { const s = __game.app.scene, k = s.k, v = s.view, P = window.__people, bounce = {}, flash = 0; let lo = 1e9, hi = -1e9; const out = {};
      const G = CanvasRenderingContext2D.prototype, draw = G.drawImage; let art = null, ys = [];
      const { piece } = window.__sprites, head = piece('cust_student_head');
      G.drawImage = function (img, sx, sy, ...a) { if (img === head.img && sx === head.x && sy === head.y) { const m = this.getTransform(); ys.push((m.f - __game.stage.oy * __game.stage.dpr) / (__game.stage.scale * __game.stage.dpr)); } return draw.call(this, img, sx, sy, ...a); };
      while (!k.seats[0]) { __step(); const p = __who(1); if (p && p.mode === 'in' && p.v > 4) __game.render(0); else ys.length = ys.length; }
      G.drawImage = draw; out.bounce = Math.max(...ys) - Math.min(...ys); return out; }''')
    ok.append(say(r['bounce'] >= 8, f'the student bounces {r["bounce"]:.1f} units while walking'))
    slowest = ev('() => { const P = window.__people; const w = ["student", "office", "driver", "tourist", "mom", "na", "tuan", "hoa", "minh", "ben", "tu"].map(x => [P.paceOf(x), x]).sort((a, b) => a[0] - b[0]); return w[0][1]; }')
    ok.append(say(slowest == 'tu', f'the slowest is {slowest}, the grandpa'))

    # Waiting has body language
    ev(SET, guests(('student', 20), ('office', 60), ('student', 6000)))
    r = ev('''() => { const s = __game.app.scene, k = s.k, v = s.view, o = window.__people.pose, out = {}; while (!k.seats[0]) __step(); __step(70);
      const c = k.seats[0]; k.seats[1] && (k.seats[1].left = 99999, k.seats[1].total = 99999); c.total = 6000; const seen = f => { const l = []; for (let i = 0; i < 60 * 12; i++) { __step(); const keep = c.left; __game.render(0); l.push(f()); c.left = keep; } return l; };
      const S = v.sitting; let mine = null; v.sitting = function (g, i, ...a) { S.call(this, g, i, ...a); if (i === 0) mine = { ...o }; };
      c.left = 5900; let l = seen(() => { c.left = 5900; return [mine.look, mine.wave, mine.foot]; }); out.around = l.filter((x, i) => i && x[0] < 0 && l[i - 1][0] >= 0).length; out.calmWave = l.some(x => x[1] > 0);
      c.left = 2700; l = seen(() => { c.left = 2700; return mine.wave > 0.5; }); out.waves = l.filter((x, i) => i && x && !l[i - 1]).length;
      c.left = 1200; const sway = []; const B = v.hud.keptBubbles[0].show; l = seen(() => { c.left = 1200; return mine.foot > 0.5; }); out.taps = l.filter((x, i) => i && x && !l[i - 1]).length / 12;
      const T = CanvasRenderingContext2D.prototype.translate, xs = []; const bubble = v.hud.bubble; v.hud.bubble = function (g, i, ...a) { let first = true; const t = g.translate; g.translate = (x, y) => { if (first && i === 0) { xs.push(x); first = false; } return T.call(g, x, y); }; bubble.call(this, g, i, ...a); delete g.translate; };
      for (let i = 0; i < 90; i++) { __step(); c.left = 1200; __game.render(0); } out.shake = Math.max(...xs) - Math.min(...xs); return out; }''')
    ok.append(say(r['around'] >= 1 and not r['calmWave'], f'calm: looks around {r["around"]} times in 12 s, no wave yet'))
    ok.append(say(2 <= r['waves'] <= 4, f'under 50%: {r["waves"]} waves in 12 s, one every 4 s'))
    ok.append(say(abs(r['taps'] - 3) < 0.3, f'under 25%: the foot taps {r["taps"]:.1f} times a second'))
    ok.append(say(r['shake'] >= 3, f'and the bubble shakes {r["shake"]:.1f} units'))

    # Leaving
    LEAVE = '''([left, bad]) => { const s = __game.app.scene, k = s.k, v = s.view, out = { modes: [], hearts: 0, dust: 0, anger: 0, v: 0, bag: false, up: 0 }; while (!k.seats[0]) __step(); __step(40); const c = k.seats[0]; c.left = Math.max(1, Math.round(c.total * left));
      const part = v.fx.part; v.fx.part = function (kind, x, y, vx, vy, life, size, color, name) { if (name === 'fx_heart') out.hearts++; if (name === 'fx_anger') out.anger++; if (kind === 'dust') out.dust++; return part.call(this, kind, x, y, vx, vy, life, size, color, name); };
      if (left > 0.01) { k.tap('jug'); if (bad) k.tray[0].bad = 1; __step(20); k.drop('tray0', 'seat0'); }
      let n = 0, was = -1; out.closed = 0; while (n++ < 1500) { __step(); const p = v.crowd.people.find(q => q.on && q.id === c.id); if (p) { if (out.modes[out.modes.length - 1] !== p.mode) { out.modes.push(p.mode); if (was < 0) was = k.time; if ((p.mode === 'stomp' || p.mode === 'out' || p.mode === 'cheer') && !out.up) out.up = (k.time - was) / 60; } out.v = Math.max(out.v, p.v); out.bag = out.bag || (p.mode === 'out' && p.bag); } else if (was > 0 && out.modes.length > 1) break; if (!k.seats[0] && !out.closed && was > 0) out.closed = (k.time - was) / 60; }
      v.fx.part = part; return out; }'''
    ev(SET, guests(('student', 20), ('student', 9000))); good = ev(LEAVE, [0.95, False])
    ev(SET, guests(('student', 20), ('student', 9000))); fine = ev(LEAVE, [0.3, False])
    ev(SET, guests(('student', 20), ('student', 9000))); mad = ev(LEAVE, [0, False])
    ok.append(say('cheer' in good['modes'] and good['hearts'] >= 1 and good['bag'], f'80+: {" > ".join(good["modes"])}, {good["hearts"]} heart(s), a bag'))
    ok.append(say('cheer' not in fine['modes'] and fine['bag'] and fine['hearts'] == 0, f'60 to 79: {" > ".join(fine["modes"])}, with a bag, no heart'))
    ok.append(say('stomp' in mad['modes'] and mad['up'] <= 0.22 and mad['dust'] > 3 and mad['anger'] > 0 and not mad['bag'], f'walkout: up in {mad["up"]:.2f} s, dust {mad["dust"]}, anger marks {mad["anger"]}'))
    ok.append(say(abs(mad['v'] / fine['v'] - 1.4) < 0.08, f'stomps off {mad["v"] / fine["v"]:.2f} times as fast'))
    ok.append(say(mad['closed'] <= 0.52, f'the seat of a walkout is free after {mad["closed"]:.2f} s'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# A whole rush: never more than 10
with game() as (page, log):
    play(page, 14)
    most = page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); window.requestAnimationFrame = () => 0; const s = __game.app.scene; s.bot = new Bot(s.k, { tap: 0.75, wrongEvery: 15 }); let most = 0, n = 0; while (!s.k.over && n++ < 14000) { s.update(1 / 60); const c = s.view.crowd; let on = c.people.filter(p => p.on && p.alpha > 0.05).length + s.k.seats.filter((x, i) => x && x.state !== 'money' && x.state !== 'leaving' && !c.busy[i]).length; most = Math.max(most, on); } return most; }''')
    ok.append(say(most <= 10, f'level 14 with a slow cook: {most} people on the sidewalk at most'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# Whose table is far away walks, runs or rides there. Nobody flies further than to the next stool. Every kitchen, a quick and a slow cook.
with game() as (page, log):
    page.set_default_timeout(300000); play(page, 13)
    r = page.evaluate('''async () => { window.requestAnimationFrame = () => 0; const { Kitchen } = await import('./src/logic/kitchen.js'), { KitchenView } = await import('./src/view/kitchen-view.js'), { LEVELS } = await import('./src/levels/index.js'), { Bot } = await import('./src/logic/bot.js'), { STOOL } = await import('./src/data/layout.js');
      const a = __game.app, s = a.scene, air = [], foot = [], wheels = [], late = []; let rounds = 0, guests = 0, gone = 0;
      for (const level of LEVELS) for (const tap of [0.45, 1]) { if (!level || level.ride) continue; rounds++; s.k = new Kitchen({ level, onEvent: e => { if (e.type === 'arrive') guests++; s.view.on(e); } }); const v = s.view = new KitchenView(a, s.k), k = s.k, c = v.crowd, bot = new Bot(k, { tap }), was = new Map(), from = new Map(), since = [0, 0, 0, 0]; let n = 0;
        while (!k.over && n++ < 16000) { bot.step(); k.step(); v.now += 1 / 60; c.update(1 / 60, 0, 1344); v.fx.update(1 / 60);
          for (const p of c.people) { if (!p.on) { if (was.has(p) && (p.mode === 'out' || p.mode === 'stomp') && p.x > -50 && p.x < 1394) gone++; was.delete(p); from.delete(p); continue; } const o = was.get(p); if (o && o[1] === p.id && o[2] === p.who && ['in', 'dash', 'kidrun', 'roll'].includes(p.mode)) (p.mode === 'roll' ? wheels : foot).push(Math.abs(p.x - o[0]) * 60);
            if (p.mode === 'hop' || p.mode === 'kidhop') { if (!from.has(p)) { from.set(p, 1); air.push(Math.abs(p.x - (p.mode === 'hop' ? STOOL[p.seat] : p.tx))); } } else from.delete(p); was.set(p, [p.x, p.id, p.who]); }
          for (let i = 0; i < 4; i++) { if (c.busy[i]) since[i]++; else if (since[i]) { late.push(since[i] / 60); since[i] = 0; } } } }
      const at = (l, q) => { l.sort((x, y) => x - y); return l[Math.min(l.length - 1, Math.floor(l.length * q))]; }; return { rounds, guests, air: at(air, 1), foot: at(foot, 1), wheels: at(wheels, 1), half: at(late, 0.5), most: at(late, 0.95), last: at(late, 1), gone }; }''')
    ok.append(say(r['rounds'] >= 70 and r['air'] <= 130, f'{r["rounds"]} rounds, {r["guests"]} guests: the longest jump is {r["air"]:.0f} units, a table is 312 away'))
    ok.append(say(r['foot'] <= 600 and r['wheels'] <= 660, f'nobody is faster than {r["foot"]:.0f} units a second on foot and {r["wheels"]:.0f} on a scooter'))
    ok.append(say(r['gone'] == 0, f'everybody walks out of the picture, {r["gone"]} vanish in the middle of the street'))
    ok.append(say(r['half'] <= 0.35 and r['most'] <= 1.4 and r['last'] <= 3, f'half of them sit after {r["half"]:.2f} s, 95% after {r["most"]:.2f} s, the last one after {r["last"]:.2f} s'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# When a friend talks: under the tickets, over the heads. Every seat, everybody who leaves on a scooter, both languages.
with game() as (page, log):
    page.evaluate("async () => { __game.app.today = '2026-12-20'; const { REGULAR_IDS } = await import('./src/logic/regulars.js'); REGULAR_IDS.forEach(id => { __game.app.save.regulars[id] = { stars: 2, top: 2, visits: 3 }; }); window.requestAnimationFrame = window.requestAnimationFrame; }")
    play(page, 13)
    bad = page.evaluate("""async () => {
      window.requestAnimationFrame = () => 0; const a = __game.app, s = a.scene, { Kitchen } = await import('./src/logic/kitchen.js'), { KitchenView } = await import('./src/view/kitchen-view.js'), { levelAt } = await import('./src/levels/index.js'), { piece } = await import('./src/view/sprites.js'), { BAND } = await import('./src/view/moments.js');
      const bad = [], tea = () => [{ kind: 'trada', want: [], note: null }], G = CanvasRenderingContext2D.prototype, draw = G.drawImage; let n = 0, heads = 0;
      for (const lang of ['en', 'vi']) for (const who of ['tuan', 'na', 'minh', 'tu']) for (let seat = 0; seat < 4; seat++) {
        a.setLang(lang);
        const list = [0, 1, 2, 3].map(i => i === seat ? { who, reg: who, at: 0, orders: tea() } : { who: ['student', 'office', 'tourist', 'mom'][i], at: 0, orders: tea() }); list.push({ who: 'student', at: 99999, orders: tea() });
        s.k = new Kitchen({ level: levelAt(13), regulars: a.save.regulars, list, onEvent: e => s.view.on(e) }); s.view = new KitchenView(a, s.k); const v = s.view, k = s.k;
        for (let i = 0; i < 420; i++) s.update(1 / 60);
        const at = k.seats.findIndex(c => c && c.reg === who); if (at < 0) { bad.push([lang, who, 'has no seat']); continue; }
        const c = k.seats[at]; c.orders[0].served = true; c.orders[0].score = 96; c.score = 96; c.state = 'eating'; c.timer = 90;
        v.regular({ id: who, seat: at, stars: 3, change: 1, story: 3, photo: false });
        const faces = new Map(); for (const w of ['student', 'office', 'tourist', 'mom', 'kid', who]) for (const m of ['happy', 'wait', 'worried', 'angry', 'eat', 'blink', 'joy']) { const p = piece('cust_' + w + '_' + m); if (p) faces.set(p, p); }
        for (let f = 0; f < 60; f++) {
          for (let i = 0; i < 5; i++) s.update(1 / 60);
          const seen = []; G.drawImage = function (img, x, y, w, h, X, Y, W, H) { if (H && this.canvas === __game.stage.canvas) for (const p of faces.keys()) if (p.img === img && p.x === x && p.y === y) { const m = this.getTransform(), S = __game.stage, q = S.scale * S.dpr, pt = (u, z) => [(u * m.a + z * m.c + m.e) / q - S.ox / S.scale, (u * m.b + z * m.d + m.f) / q - S.oy / S.scale]; const A = pt(X + W * 0.25, Y + H * 0.46), B = pt(X + W * 0.75, Y + H * 0.92); seen.push([Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[0], B[0]), Math.max(A[1], B[1])]); } return draw.apply(this, arguments); };
          __game.render(0); G.drawImage = draw; const q = v.friend, t = v.now - q.at; if (t < 0.25 || t > q.life - 0.2) continue; n++; heads += seen.length;
          const box = [q.x - q.w / 2, BAND.y, q.x + q.w / 2, BAND.y + q.h];
          if (box[1] < 164 || box[0] < 0 || box[2] > 1344) bad.push([lang, who, seat, 'over a ticket or off the screen', box.map(Math.round)]);
          for (const h of seen) if (Math.min(box[2], h[2]) - Math.max(box[0], h[0]) > 1 && Math.min(box[3], h[3]) - Math.max(box[1], h[1]) > 1) bad.push([lang, who, seat, 'on a face', box.map(Math.round), h.map(Math.round)]);
        } }
      return { bad: bad.slice(0, 5), many: bad.length, n, heads }; }""")
    ok.append(say(not bad['many'] and bad['n'] > 900 and bad['heads'] > 1500, f'a friend talks on every seat, in both languages, also on the way out: {bad["n"]} pictures, {bad["heads"]} faces, never covered {bad["bad"]}'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
