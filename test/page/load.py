"""T132. Opens from a subfolder with no outside requests, none while playing, no errors, and small enough."""
import os, re
from common import *

ok = []
with game() as (page, log):
    away = [u for u in log['requests'] if not u.startswith(log['base']) and not u.startswith(('data:', 'blob:'))]
    ok.append(say(not away, f'0 requests to other sites (saw {len(away)}) {away[:2]}'))
    page.wait_for_function('performance.getEntriesByType("resource").length > 20')
    page.wait_for_load_state('networkidle')
    for day, what in ((6, 'kitchen'), (24, 'market kitchen'), (4, 'ride')):
        play(page, day)
        before = len(log['requests'])
        page.evaluate('''async (day) => { const s = __game.app.scene; if (s.k) { const { Bot } = await import('./src/logic/bot.js'); s.bot = new Bot(s.k); } else s.bot = {}; }''', day)
        before = len(log['requests'])
        page.wait_for_timeout(9000)
        ok.append(say(len(log['requests']) == before, f'0 requests while playing the {what} (saw {len(log["requests"]) - before})'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:4]}'))
    ok.append(say(len(log['requests']) > 30, f'{len(log["requests"])} files loaded from {FOLDER}/'))

# The shop and all menus: everything is there before you open them
with game() as (page, log):
    page.wait_for_load_state('networkidle'); before = len(log['requests'])
    for go in ('__game.app.toMap()', '__game.app.toShop()'): page.evaluate('() => { ' + go + ' }'); page.wait_for_timeout(1500)
    for w in ('friends', 'badges', 'book', 'settings', 'credits'): page.evaluate('(w) => { __game.app.over.length = 0; __game.app.open(w); }', w); page.wait_for_timeout(200)
    ok.append(say(len(log['requests']) == before, f'0 requests for map, shop, friends, badges and book (saw {len(log["requests"]) - before}) {log["requests"][before:][:3]}'))

# A slow line. The button doesn't show a blue box while the helmet is on its way, and a long wait says a word
with game(wait=False) as (page, log):
    held = []
    page.route('**/delivery.*', lambda r: held.append(r)); page.route('**/street-market-day.webp', lambda r: held.append(r)); page.reload(); page.wait_for_function('window.__game && __game.app.scene && !__game.app.wipe', timeout=60000)
    odd = page.evaluate('''async () => { const { has } = await import('./src/view/sprites.js'); let boxes = 0; const g = __game.stage.g, r = g.roundRect; g.roundRect = function (x, y, w, h, q) { if (Math.abs(w - 36) < 3 && Math.abs(h - 36) < 9 || Math.abs(w - 46) < 1) boxes++; return r.call(this, x, y, w, h, q); }; __game.render(0); delete g.roundRect; return [has('helmet'), boxes]; }''')
    ok.append(say(odd == [False, 0], f'no blue box on the two players button while the helmet loads {odd}'))
    page.evaluate('() => { const a = __game.app; a.save.stars = a.save.stars.map((_, i) => i < 15 ? 3 : 0); a.save.day = 16; a.play(16); }'); page.wait_for_timeout(450); early = 'Loading...' in words(page); page.wait_for_timeout(900); late = 'Loading...' in words(page)
    for r in held: r.continue_()
    page.wait_for_function('!__game.app.wipe && __game.app.scene.name === "kitchen"', timeout=60000)
    ok.append(say(not early and late and 'Loading...' not in words(page), 'a wait of more than half a second says "Loading...", and it goes away'))
    ok.append(say(not log['errors'], f'0 errors on a slow line {log["errors"][:3]}'))

with game(query='') as (page, log):
    page.wait_for_timeout(2500)
    ok.append(say(page.evaluate('typeof window.__game') == 'undefined', 'no test hook without ?test=1'))
    ok.append(say(not log['errors'], f'0 errors without the hook {log["errors"][:3]}'))

size = lambda paths: sum(os.path.getsize(p) for p in paths) / 1e6
files = lambda *top: [os.path.join(d, f) for t in top for d, _, fs in os.walk(os.path.join(ROOT, t)) for f in fs]
art = [f for f in files('assets') if '/fonts/' not in f]
everything = files('assets', 'src') + [os.path.join(ROOT, 'index.html')]
ok.append(say(size(everything) <= 11, f'all files {size(everything):.2f} MB, limit 11 (art {size(art):.2f} MB)'))
# Every picture that is shipped is also used somewhere
code = ' '.join(open(f, encoding='utf8').read() for f in files('src')) + open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
idle = [os.path.basename(f) for f in art if f.endswith(('.webp', '.png')) and not re.search(re.escape(os.path.splitext(os.path.basename(f))[0]), code)]
ok.append(say(not idle, f'no picture lies around unused {idle}'))
finish(ok)
