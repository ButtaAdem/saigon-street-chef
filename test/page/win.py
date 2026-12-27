"""T120. The win moment: it gets darker, the sign turns, three stars land, the money counts, the gift opens, all on time.
A tap jumps to the end. A lost card: the money stays yours, the line with the number, no rays."""
from common import *

ok = []
near = lambda a, b, d: abs(a - b) <= d
BOT = "async (o) => { const { Bot } = await import('./src/logic/bot.js'); window.requestAnimationFrame = () => 0; const s = __game.app.scene; s.bot = new Bot(s.k, o); }"
OVER = "() => { const s = __game.app.scene; let n = 0; while (!s.k.over && n++ < 60000) s.update(1 / 60); return s.k.over; }"

with game() as (page, log):
    play(page, 16, save={'day': 16, 'stars': [3] * 15 + [0] * 30, 'learned': {k: True for k in ('pho', 'banhmi', 'comtam', 'trada', 'goicuon', 'buncha', 'caphe')}})
    page.evaluate(BOT, {})
    ok.append(say(page.evaluate(OVER), 'level 16 played to the end by the good cook'))
    # From the last guest to the card, picture by picture
    r = page.evaluate('''() => { const a = __game.app, v = a.scene.view, seen = [], G = CanvasRenderingContext2D.prototype, rect = G.fillRect; let dark = 0;
      G.fillRect = function (...q) { const m = /^rgba\\(30, 14, 30, ([\\d.]+)\\)$/.exec(this.fillStyle); if (m) dark = +m[1]; return rect.apply(this, q); };
      const said = []; const play = a.sound.play.bind(a.sound); a.sound.play = (n, i) => { said.push([n, seen.length / 60]); play(n, i); };
      while (!a.over.length && seen.length < 200) { __game.render(1 / 60); seen.push([dark, v.closing]); }
      G.fillRect = rect; a.sound.play = play; return { t: seen.length / 60, dark: seen[seen.length - 1][0], close: said.find(s => s[0] === 'close') }; }''')
    ok.append(say(near(r['t'], 1.1, 0.06), f'the card comes {r["t"]:.2f} s after the last guest'))
    ok.append(say(near(r['dark'], 0.4, 0.02), f'the lights dim {r["dark"] * 100:.0f}%'))
    ok.append(say(r['close'] and r['close'][1] < 0.8, f'the sign turns to CLOSED with a sound after {r["close"][1]:.2f} s'))
    # The card
    t = page.evaluate('''() => { const a = __game.app, o = a.over[0], out = { stars: [], gift: 0, money: 0, done: 0, fanfare: 0 }, play = a.sound.play.bind(a.sound); let n = 0;
      a.sound.play = (name, i) => { if (/^(star|land)$/.test(name) && out.stars.length < 3) out.stars.push(n / 60); if (name === 'gift') out.gift = n / 60; if (name === 'coin' && !out.money) out.money = n / 60; play(name, i); };
      const d = __game.drawn, last = '+' + o.r.money.toLocaleString('en-US') + 'đ'; 
      while (n < 300) { n++; d.on = true; __game.render(1 / 60); d.on = false; if (!out.done && d.list.some(q => q.str === last)) out.done = n / 60; } a.sound.play = play; out.gifts = o.gifts.length; out.r = o.r.stars; return out; }''')
    ok.append(say(t['r'] == 3 and all(near(a, b, 0.05) for a, b in zip(t['stars'], (0.5, 0.95, 1.75))), f'stars land at {[round(q, 2) for q in t["stars"]]} s, with a wait before the third'))
    ok.append(say(t['stars'][2] < t['money'] < t['done'], f'then the money counts up, from {t["money"]:.2f} to {t["done"]:.2f} s'))
    ok.append(say(t['gifts'] > 0 and t['done'] - 0.4 < t['gift'], f'then the gift opens at {t["gift"]:.2f} s ({t["gifts"]} new things)'))
    ok.append(say(max(t['done'], t['gift']) <= 3.5, 'all done 3.5 s after the card'))
    lines = words(page)
    ok.append(say(not any('pts' in s or 'points' in s for s in lines), 'no points on the card, only money'))
    # Rays behind a won card
    RAYS = '''() => { const P = CanvasRenderingContext2D.prototype, f = P.fill; let n = 0; P.fill = function (...a) { if (/255, 226, 140/.test(this.fillStyle)) n++; return f.apply(this, a); }; __game.render(1 / 60); P.fill = f; return n; }'''
    ok.append(say(page.evaluate(RAYS) > 0, 'rays turn behind it'))

    # A tap jumps to the end
    r = page.evaluate('() => { const a = __game.app, r = { ...a.over[0].r }; a.over.length = 0; a.finish(r); for (let i = 0; i < 20; i++) __game.render(1 / 60); const o = a.over[0]; o.down(672, 300, 1); o.up(672, 300, 1); __game.render(1 / 60); __game.render(1 / 60); return [o.now, r.money]; }')
    lines = words(page)
    ok.append(say(r[0] >= 3.4 and f'+{r[1]:,}đ' in lines, f'one tap after 0.3 s: everything is there ({r[1]:,}đ)'))

    # Lost by a little, and lost by a lot
    def lost(opts, name):
        page.evaluate('() => { window.requestAnimationFrame = window.__keep || window.requestAnimationFrame; }')
        r = page.evaluate('''async ([opts, more]) => { const a = __game.app, { levelAt } = await import('./src/levels/index.js'), { Kitchen } = await import('./src/logic/kitchen.js'), { Bot } = await import('./src/logic/bot.js');
          const k = new Kitchen({ level: levelAt(16) }), b = new Bot(k, opts); for (let i = 0; i < 40000 && !k.over; i++) { b.step(); k.step(); } const r = { ...k.result(), ...more }; const before = a.save.money; a.over.length = 0; a.finish(r); for (let i = 0; i < 260; i++) __game.render(1 / 60); return [r.stars, r.money, a.save.money - before, r.goals[0], r.more]; }''', [opts, name])
        return r, words(page)
    r, lines = lost({'tap': 2.4}, {})
    ok.append(say(r[0] == 0 and r[1] > 0 and r[2] == r[1], f'a lost level: 0 stars, and the {r[1]:,}đ are in the wallet'))
    ok.append(say(any(s == f'{r[1]:,}đ of {r[3]:,}đ' for s in lines) and 'The money is yours to keep.' in lines, f'the card says {r[1]:,}đ of {r[3]:,}đ, and that you keep it'))
    ok.append(say(page.evaluate(RAYS) == 0, 'no rays and no ribbon when you lose'))
    r, lines = lost({'tap': 2.4}, {'more': 2, 'money': 420000})
    ok.append(say('2 more customers would do it!' in lines and 'So close!' in lines, 'lost by a little: "2 more customers would do it!"'))
    r, lines = lost({'tap': 2.4}, {'more': None, 'money': 0})
    ok.append(say('The money is yours to keep.' not in lines, 'no thanks for money when there is none'))
    # Twice in a row: a friendly cosy button
    page.evaluate('() => { __game.app.save.lost = { n: 0, times: 0 }; }')
    lost({'tap': 2.4}, {}); one = button(page, 'cosy'); lost({'tap': 2.4}, {}); two = button(page, 'cosy')
    ok.append(say(one is None and two is not None and 'Try it cosy' in words(page), 'lost twice in a row: the card offers cosy, not before'))
    page.evaluate('() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 16); const o = __game.app.over[0], b = o.buttons.find(b => b.id === "cosy"); b.onTap(b); for (let i = 0; i < 60; i++) __game.render(1 / 30); }')
    page.wait_for_function('() => { __game.render(1 / 30); const s = __game.app.scene; return s && s.k && s.k.cosy && !__game.app.wipe; }', timeout=30000)
    ok.append(say(True, 'one tap on it: the same level, cosy'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
