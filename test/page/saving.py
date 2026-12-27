"""T137. Buy, reload, still there. Boosters, dishes you learned and the last day too. Then with saving blocked: it plays, and says so."""
import os
from common import *

ok = []
with game() as (page, log):
    page.evaluate('() => { const a = __game.app; Object.assign(a.save, { money: 1200000, day: 3, stars: [3, 2, ...Array(43).fill(0)] }); a.store(); a.toShop(); }')
    idle(page); page.wait_for_function('__game.app.scene.name === "shop"')
    press(page, 'banhmi'); page.wait_for_timeout(200)
    press(page, 'tab-boost'); page.wait_for_timeout(200); press(page, 'boosttea'); page.wait_for_timeout(200)
    press(page, 'tab-decor'); page.wait_for_timeout(200); press(page, 'cloth'); page.wait_for_timeout(200)
    # Only these taps, nothing else that saves
    page.reload(); page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe')
    got = page.evaluate('() => { const s = __game.app.save; return [s.money, s.up.banhmi, s.boost.tea, s.decor.cloth]; }')
    ok.append(say(got == [340000, 1, 1, True], f'an oven, a booster and a cloth, bought with taps, after a reload: {got}'))
    page.evaluate("() => { __game.app.setLang('vi'); __game.app.setSound('music', false); }")
    want = {'money': 340000, 'up': {'banhmi': 1}, 'tea': 1, 'day': 3, 'lang': 'vi', 'music': False}
    get = '() => { const s = __game.app.save; return { money: s.money, up: s.up, tea: s.boost.tea, day: s.day, lang: s.lang, music: s.music }; }'
    ok.append(say(page.evaluate(get) == want, f'bought: {page.evaluate(get)}'))
    page.reload()
    page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe')
    ok.append(say(page.evaluate(get) == want, f'after a reload: {page.evaluate(get)}'))
    for bad in ('{"stars":[3,3', '{"stars":"x","money":-9,"up":{"pot":99}}', 'null', '[]', '{"v":{"toString":null},"money":500000}'):
        page.evaluate("(t) => localStorage.setItem('saigon-street-chef', t)", bad)
        page.reload()
        page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe')
        ok.append(say(page.evaluate('__game.app.save.money >= 0 && __game.app.save.day >= 1'), 'a broken save still opens: ' + bad))
    # And if reading a save ever throws, for a reason nobody thought of: a fresh start, not a black page
    page.route('**/logic/save.js', lambda r: r.fulfill(content_type='text/javascript', body=open(os.path.join(ROOT, 'src/logic/save.js'), encoding='utf-8').read().replace('export function readSave(text) {', 'export function readSave(text) { throw new Error("nobody thought of this");')))
    page.reload(); page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe')
    ok.append(say(page.evaluate('[__game.app.scene.name, __game.app.save.day, __game.app.save.stars.some(Boolean)]') == ['title', 1, False], 'reading the save throws: the game opens with a fresh one'))
    page.unroute('**/logic/save.js')
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# A booster is gone the moment you use it, and a dish you learned stays learned
READY = 'window.__game && __game.app.scene && !__game.app.wipe'
with game() as (page, log):
    page.evaluate('() => { const a = __game.app; Object.assign(a.save, { day: 3, stars: [3, 2, ...Array(43).fill(0)], boost: { chili: 0, tea: 0, cash: 3 } }); a.store(); }')
    play(page, 2); page.wait_for_timeout(900)
    ok.append(say(page.evaluate(HAND) is not None, 'day 2, a new dish: the hand is there'))
    b = page.evaluate('() => { const b = __game.app.scene.view.hud.boost.find(b => b.id === "cash"), s = __game.stage; return [s.ox + b.x * s.scale, s.oy + b.y * s.scale]; }')
    page.mouse.click(*b); page.wait_for_timeout(150)
    used = page.evaluate('__game.app.scene.k.boosters.cash')
    page.reload(); page.wait_for_function(READY)
    ok.append(say(used == 2 and page.evaluate('__game.app.save.boost.cash') == 2, f'used one cash ticket of 3, reload in the middle of the day: {page.evaluate("__game.app.save.boost.cash")} left'))
    play(page, 2)
    page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); const s = __game.app.scene; s.bot = new Bot(s.k); let n = 0; while (!__game.app.over.length && n++ < 20000) s.update(1 / 60); }''')
    ok.append(say(page.evaluate('__game.app.over[0].name') == 'results', 'day 2 played to the end'))
    page.reload(); page.wait_for_function(READY)
    ok.append(say(page.evaluate('__game.app.save.boost.cash') == 2, 'the day is over: still 2 cash tickets'))
    play(page, 2); hands = 0
    for _ in range(12):
        page.wait_for_timeout(200); hands += page.evaluate(HAND) is not None
    ok.append(say(hands == 0 and page.evaluate('__game.app.scene.k.seats.some(Boolean)'), f'day 2 again after a reload: no hand for dishes you know (seen {hands} times)'))

    # The page closes in the second between the last guest and the card: the won level is saved all the same, once
    page.evaluate('() => { const a = __game.app; Object.assign(a.save, { stars: [3, 2, ...Array(43).fill(0)], money: 50000 }); a.store(); }'); play(page, 3)
    r = page.evaluate('''async () => { window.requestAnimationFrame = () => 0; const { Bot } = await import('./src/logic/bot.js'); const s = __game.app.scene; s.bot = new Bot(s.k); let n = 0; while (!s.k.over && n++ < 30000) s.update(1 / 60); return [__game.app.over.length, s.k.result().stars, s.k.result().money]; }''')
    page.reload(); page.wait_for_function(READY); got = page.evaluate('() => [__game.app.save.stars[2], __game.app.save.money]')
    ok.append(say(r[0] == 0 and r[1] > 0 and got == [r[1], 50000 + r[2]], f'closed right after the last guest, before the card: {got[0]} stars and {got[1]:,}đ are saved'))

    # A badge, a friend and the last level
    page.evaluate("""async () => { const { countBadge } = await import('./src/logic/save.js'); const a = __game.app; for (let i = 0; i < 30; i++) a.catTapped(); a.store(); }"""); page.reload(); page.wait_for_function(READY)
    ok.append(say(page.evaluate('Object.keys(__game.app.save.badges).length') > 0, f'a badge is still there after a reload: {page.evaluate("Object.keys(__game.app.save.badges)")}'))
    page.evaluate('async () => { const { LAST } = await import("./src/levels/index.js"); const a = __game.app; window.__last = LAST; Object.assign(a.save, { day: LAST, stars: [...Array(LAST - 1).fill(2), 0] }); a.store(); }')
    play(page, page.evaluate('window.__last'))
    page.evaluate('() => { const k = __game.app.scene.k; k.stars = 3; k.money = 2000000; k.over = true; }')
    where(page, 'results'); page.wait_for_timeout(300); page.evaluate('() => { __game.app.over[0].now = 9; }')
    press(page, 'next'); page.wait_for_timeout(300)
    ok.append(say(page.evaluate('__game.app.over.map(o => o.name)') == ['finale'], 'the last level won, Next: the finale shows'))
    press(page, 'map'); where(page, 'map')
    ok.append(say(page.evaluate('__game.app.save.day === window.__last + 1 && __game.app.scene.buttons.find(b => b.id === "endless").off === false'), 'and everything is open'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# A save from version 1 in the browser: money, stars and upgrades come along
OLD = '{"v":1,"day":6,"stars":[3,2,3,1,2,0,0,0,0,0,0,0,0,0,0],"money":777000,"up":{"pot":1,"banhmi":2},"boost":{"chili":1,"tea":0,"cash":2},"lang":"vi","sound":true,"music":true,"learned":{"pho":true},"best":{"kitchen":30000,"ride":9000}}'
with game(init="if (!localStorage.getItem('saigon-street-chef')) localStorage.setItem('saigon-street-chef', '" + OLD + "');") as (page, log):
    r = page.evaluate('() => { const s = __game.app.save; return [s.v, s.day, s.stars.length > 40, s.money, s.up.pot, s.up.banhmi, s.lang]; }')
    ok.append(say(r[1:] == [6, True, 777000, 1, 2, 'vi'], f'a save from the first version opens: {r}'))
    press(page, 'play'); where(page, 'map'); ok.append(say(page.evaluate('__game.app.scene.buttons.find(b => b.id === "day6").off') is False and not log['errors'], f'and you go on at level 6 {log["errors"][:2]}'))

block = "Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });"
with game(init=block) as (page, log):
    page.evaluate('__game.drawn.on = true'); page.wait_for_timeout(200)
    lines = page.evaluate('__game.drawn.list.map(d => d.str)')
    ok.append(say(any('blocks saving' in s for s in lines), 'the note says saving is blocked'))
    press(page, 'play'); page.wait_for_function('__game.app.scene.name === "kitchen" && !__game.app.wipe')
    page.wait_for_timeout(1500)
    ok.append(say(page.evaluate('__game.app.scene.k.time') > 20, 'and the game plays'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
