"""T124. Every new screen: level card, cosy switch, daily special, badges, friends, three map pages, gray places, a way back from each.
No points anywhere."""
import re
from common import *

ok = []
SAVE = '''async (o) => { const { REGULAR_IDS } = await import('./src/logic/regulars.js'), { BADGES } = await import('./src/logic/badges.js'), a = __game.app, s = a.save;
  s.day = o.day; s.stars = Array.from({ length: 45 }, (_, i) => i < o.day - 1 ? o.stars : 0); s.money = 4200000; s.cosy = s.cosy.map((_, i) => i === 1);
  if (o.friends) { REGULAR_IDS.slice(0, 4).forEach((id, i) => { s.regulars[id] = { ...(s.regulars[id] || {}), stars: [4, 5, 2, 1][i], top: [4, 5, 3, 1][i], visits: 5 + i }; }); BADGES.slice(0, 7).forEach(b => { s.badges[b.id] = '2026-12-01'; }); } a.store(); }'''
all_words = set()

with game() as (page, log):
    note = lambda: all_words.update(words(page)) or words(page)
    page.evaluate("() => { __game.app.today = '2026-10-10'; }")
    page.evaluate(SAVE, {'day': 24, 'stars': 2, 'friends': True})
    page.reload(); page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe'); page.evaluate("() => { __game.app.today = '2026-10-10'; }")
    press(page, 'play'); where(page, 'map')
    page.wait_for_timeout(300); lines = note()
    ok.append(say(page.evaluate('__game.app.scene.page.place.id') == 'market' and 'The Market' in lines, 'the map opens at the place where you are: the Market'))
    ok.append(say(page.evaluate('__game.app.scene.buttons.filter(b => /^day/.test(b.id)).map(b => b.id)') == [f'day{n}' for n in range(16, 31)], 'its page has levels 16 to 30'))

    # Three pages with arrows
    press(page, 'prev'); page.wait_for_timeout(500); a = note(); press(page, 'nextPlace'); page.wait_for_timeout(500); press(page, 'nextPlace'); page.wait_for_timeout(500); c = note()
    ok.append(say('The Alley' in a and '30/45' in a and 'The Riverside' in c, 'arrows go through the Alley, the Market and the Riverside, each with its stars'))
    ok.append(say(any('First finish The Market' in s or 'more stars to open' in s for s in c), 'the Riverside is closed and says what it takes'))
    # Gray: a closed level has less color than an open one, but its number and its shape are there
    GRAY = '''(id) => { const a = __game.app, s = __game.stage, k = s.scale * s.dpr, b = a.scene.buttons.find(b => b.id === id), c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d'); __game.render(0); g.drawImage(s.canvas, (s.ox + b.x * s.scale) * s.dpr - 24 * k, (s.oy + b.y * s.scale) * s.dpr - 24 * k, 48 * k, 48 * k, 0, 0, 40, 40);
      const d = g.getImageData(0, 0, 40, 40).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); return n / 1600 / 255; }'''
    river = page.evaluate(GRAY, 'day31'); press(page, 'prev'); page.wait_for_timeout(500)
    open_, shut = page.evaluate(GRAY, 'day22'), page.evaluate(GRAY, 'day28')
    ok.append(say(shut < 0.16 and river < 0.16 and open_ > 0.35 and {'28', '31'} <= (set(note()) | set(c)), f'closed levels are gray with their number: color {shut:.2f} and {river:.2f}, an open one {open_:.2f}'))
    press(page, 'day28'); page.wait_for_timeout(200)
    ok.append(say(page.evaluate('__game.app.over.length') == 0 and 'Win the level before this one first' in note(), 'a closed level stays closed and says why'))
    press(page, 'prev'); page.wait_for_timeout(400); note()

    # Level card and the cosy switch
    press(page, 'nextPlace'); page.wait_for_timeout(400); press(page, 'day24'); where(page, 'card'); page.wait_for_timeout(300); lines = note()
    goals = page.evaluate('__game.app.over[0].level.goals')
    short = lambda n: (f'{int(n / 1e4 + 0.5) / 100:g}M' if n >= 1e6 else f'{int(n / 100 + 0.5) / 10:g}k')
    ok.append(say('24. The Market Never Sleeps' in lines and all(short(g) in lines for g in goals) and any('customers' in s for s in lines) and 'On the menu' in lines, f'the card of level 24 says its name, how many come, the menu and the goals {[short(g) for g in goals]}'))
    press(page, 'cosy'); page.wait_for_timeout(200); lines = note()
    cosy = page.evaluate('async () => { const { cosyGoals } = await import("./src/logic/money.js"); return cosyGoals(__game.app.over[0].level.goals); }')
    ok.append(say(all(short(g) in lines for g in cosy) and cosy[0] < goals[0], f'the cosy switch lowers the goals to {[short(g) for g in cosy]}'))
    press(page, 'start'); where(page, 'kitchen'); page.wait_for_timeout(300)
    ok.append(say(page.evaluate('__game.app.scene.k.cosy') is True, 'one tap from the card: you cook, cosy is on')); note()
    page.evaluate("__game.app.open('pause')"); page.wait_for_timeout(200); note(); press(page, 'quit'); where(page, 'map')

    # What's new on a card, for each kind of new thing
    for n, what in ((16, 'Cơm Tấm Sài Gòn'), (4, 'Delivery'), (22, 'Nước Mía')):
        page.evaluate('(n) => __game.app.card(n)', n); page.wait_for_timeout(150); lines = note()
        ok.append(say(what in lines and 'NEW' in lines, f'the card of level {n} shows what is new: {what}')); press(page, 'back'); where(page, 'map')

    # The special of the day, twice the same
    press(page, 'daily'); where(page, 'card'); page.wait_for_timeout(200); lines = note()
    one = page.evaluate('() => { const l = __game.app.over[0].level; return [l.daily, JSON.stringify(l.menu), l.guests, l.goals]; }')
    press(page, 'back'); where(page, 'map'); page.evaluate('() => { __game.app.dailyIs = null; }'); press(page, 'daily'); where(page, 'card')
    two = page.evaluate('() => { const l = __game.app.over[0].level; return [l.daily, JSON.stringify(l.menu), l.guests, l.goals]; }')
    ok.append(say(one == two and one[0] and 'Special of the day' in lines, f'the special of the day is the same when you look again: {one[1]}, {one[2]} guests'))
    press(page, 'start'); where(page, 'kitchen')
    page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); const a = __game.app, s = a.scene; window.__money = a.save.money; s.bot = new Bot(s.k); let n = 0; while (!a.over.length && n++ < 60000) s.update(1 / 60); }''')
    page.wait_for_timeout(200); r = page.evaluate('() => [__game.app.save.daily, __game.app.save.money - window.__money, __game.app.over[0].r.money]')
    ok.append(say(r[0]['won'] and r[0]['date'] == '2026-10-10' and r[1] == r[2] + 100000, f'won: {r[2]:,}đ and the gift of 100,000đ')); note()
    page.evaluate('() => { __game.app.over[0].now = 9; }'); press(page, 'next'); where(page, 'map'); page.wait_for_timeout(300)
    ok.append(say('Done for today' in note(), 'the map says it is done for today'))

    # Friends, badges, cookbook, settings, songs: open and close
    press(page, 'friends'); where(page, 'friends'); page.wait_for_timeout(250); a = note(); press(page, 'tab5'); page.wait_for_timeout(150); b = note()
    stories = page.evaluate('async () => { const { t } = await import("./src/data/text.js"); return [t("story.na.1"), t("story.na.3")]; }')
    norm = lambda ls: ' '.join(ls)
    ok.append(say('Bé Na' in a and all(s.split()[0] in norm(a) for s in stories) and 'Tells you at 5 stars' in a and 'You will meet soon' in b, 'friends: a picture, the stars, two stories open, the third waits, strangers are gray'))
    press(page, 'close'); where(page, 'map')
    press(page, 'badges'); where(page, 'badges'); page.wait_for_timeout(250); a = note()
    n = page.evaluate('__game.app.over[0].buttons.filter(b => b.id !== "close").length'); press(page, 'b' + page.evaluate('async () => (await import("./src/logic/badges.js")).BADGES.find(b => !__game.app.save.badges[b.id]).id')); page.wait_for_timeout(150); b = note()
    ok.append(say(n == 20 and re.search(r'\d+ of 20', ' '.join(a)) and any(' / ' in s for s in b), 'badges: 20 of them, a closed one says what to do and how far you are'))
    press(page, 'close'); where(page, 'map')
    for name in ('book', 'settings'):
        press(page, name); where(page, name); page.wait_for_timeout(150); note()
        if name == 'book':
            for i in range(8): press(page, f'tab{i}'); page.wait_for_timeout(60); note()
        else:
            press(page, 'credits'); where(page, 'credits'); page.wait_for_timeout(200); c = note()
            songs = page.evaluate('async () => Object.values((await import("./src/audio/songs.js")).SONGS).map(s => s.name)')
            ok.append(say(all(any(q in s for s in c) for q in songs), f'the credits name every song: {", ".join(songs)}')); press(page, 'close'); where(page, 'settings')
            on = page.evaluate('__game.app.calm'); press(page, 'calm'); page.wait_for_timeout(100); off = page.evaluate('[__game.app.calm, JSON.parse(localStorage.getItem("saigon-street-chef")).calm]'); press(page, 'calm')
            ok.append(say(off == [not on, not on], f'the less motion switch: {on} to {off[0]}, and it is saved'))
        press(page, 'close'); where(page, 'map')
    press(page, 'shop'); where(page, 'shop'); page.wait_for_timeout(200); note()
    for tab in ('decor', 'boost', 'kitchen'): press(page, 'tab-' + tab); page.wait_for_timeout(120); note()
    press(page, 'back'); where(page, 'map'); press(page, 'back'); where(page, 'title'); note()
    ok.append(say(True, 'a way back from every screen'))
    # Cô Ba has a room of her own. It is there before you open the shop, and only two streets stay in memory
    room = page.evaluate('''async () => { const { levelArt, rideArt, images } = await import('./src/view/art.js'); const there = !!images['shop-room']; for (const [p, s] of [['market', 'day'], ['market', 'night'], ['river', 'sunset'], ['alley', 'night']]) await levelArt(p, s); await rideArt('river', true); return [there, Object.keys(images).filter(k => k.startsWith('street-')).length]; }''')
    page.evaluate('() => __game.app.toShop()'); where(page, 'shop'); page.wait_for_function('!__game.app.wipe')
    seen = page.evaluate('''async () => { const { images } = await import('./src/view/art.js'); const g = __game.stage.g, d = g.drawImage; let n = 0; g.drawImage = function (img, ...a) { if (img === images['shop-room']) n++; return d.call(this, img, ...a); }; __game.render(0); delete g.drawImage; return n; }''')
    ok.append(say(room == [True, 2] and seen >= 1, f"Cô Ba's room is loaded before the shop opens and stands behind her, also after five other streets. {room[1]} street pictures in memory"))
    press(page, 'back'); where(page, 'map'); press(page, 'back'); where(page, 'title')
    ok.append(say(page.evaluate('__game.app.scene.buttons.some(b => b.id === "play")'), 'and home again'))
    bad = [s for s in all_words if re.search(r'\bpts\b|\bpoints?\b|điểm\b', s, re.I)]
    ok.append(say(len(all_words) > 250 and not bad, f'{len(all_words)} lines read, no points in any of them {bad[:3]}'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
