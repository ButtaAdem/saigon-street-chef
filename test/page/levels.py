"""T105, the part you see. A copy of the game with 3 more levels at the Riverside and 1 more in the Alley, made with the level tool.
Every map page opens, the new last level can be played, and the one after it opens."""
import os, shutil, subprocess, tempfile
from common import *

ok = []
copy = os.path.join(tempfile.mkdtemp(), 'game')
shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns('.git', 'art-pipeline', 'shots', '__pycache__', 'node_modules'))
tool = lambda *a: subprocess.run(['node', 'tools/levels.mjs', *a], cwd=copy, capture_output=True, text=True, timeout=300)
try:
    for place, title in (('river', 'Lucky Friday'), ('river', 'Second Helping'), ('river', 'One More Boat'), ('alley', 'Grandma Has an Idea')):
        r = tool('new', place, title); assert r.returncode == 0, r.stdout + r.stderr
    r = tool('tune'); ok.append(say(r.returncode == 0, 'the tool added 4 levels and worked out their goals'))

    with game(root=copy) as (page, log):
        page.evaluate("() => { __game.app.today = '2026-10-10'; }")
        info = page.evaluate('''async () => { const { PAGES } = await import('./src/view/road.js'), { LAST, PLACES } = await import('./src/levels/index.js'); return { last: LAST, places: PLACES.map(p => [p.id, p.from, p.to]), pages: PAGES.map(p => [p.key, p.from, p.to, p.spots.length]) }; }''')
        n = info['last']
        ok.append(say(n == 49 and [p[1:3] for p in info['pages']] == [[1, 15], [16, 16], [17, 31], [32, 46], [47, 49]], f'{n} levels on {len(info["pages"])} map pages: ' + ', '.join(f'{p[0]} {p[1]}-{p[2]}' for p in info['pages'])))
        # Everything won but the last two
        page.evaluate('(n) => { const s = __game.app.save; s.stars = Array(n).fill(3); s.stars[n - 1] = s.stars[n - 2] = 0; s.day = n - 1; __game.app.store(); __game.app.toMap(); }', n); where(page, 'map'); page.wait_for_timeout(300)
        seen, names, tight = [], [], []
        for step in ('', 'prev', 'prev', 'prev', 'prev'):
            if step: press(page, step); page.wait_for_timeout(450)
            lines = words(page); got = page.evaluate('() => { const m = __game.app.scene; return m.buttons.filter(b => /^day/.test(b.id)).map(b => [+b.id.slice(3), b.x, b.y]); }')
            seen += [g[0] for g in got]; names.append(lines[0] if lines else ''); names[-1] = page.evaluate('async () => { const { pageName } = await import("./src/view/road.js"); return pageName(__game.app.scene.page, "en"); }')
            if not all(str(g[0]) in lines for g in got) or names[-1] not in lines: tight.append('not drawn: ' + names[-1])
            for i, a in enumerate(got):
                if not (60 < a[1] < 1284 and 200 < a[2] < 650): tight.append(f'level {a[0]} is off the page')
                for b in got[i + 1:]:
                    if (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < 88 ** 2: tight.append(f'{a[0]} touches {b[0]}')
        ok.append(say(sorted(seen) == list(range(1, n + 1)), f'every level from 1 to {n} has its spot'))
        ok.append(say(names == ['The Riverside 2', 'The Riverside', 'The Market', 'The Alley 2', 'The Alley'], f'pages: {", ".join(reversed(names))}'))
        ok.append(say(not tight, f'all spots are on the page and none touch {tight[:3]}'))
        ok.append(say(page.evaluate('() => __game.app.scene.buttons.find(b => b.id === "prev")') is None, 'no arrow before the first page'))
        for _ in range(4): press(page, 'nextPlace'); page.wait_for_timeout(450)

        # Play level 48, then 49 opens. Win that too and the finale comes
        for lvl, after in ((n - 1, 'map'), (n, 'finale')):
            ok.append(say(page.evaluate(f'() => __game.app.scene.buttons.find(b => b.id === "day{lvl}").off') is False, f'level {lvl} is open'))
            press(page, f'day{lvl}'); where(page, 'card'); page.wait_for_timeout(200); title = page.evaluate('__game.app.over[0].level.title.en')
            ok.append(say(f'{lvl}. {title}' in words(page), f'its card says {lvl}. {title}'))
            press(page, 'start'); where(page, 'kitchen')
            page.evaluate('''async () => { const { Bot } = await import('./src/logic/bot.js'); const a = __game.app, s = a.scene; s.bot = new Bot(s.k); let n = 0; while (!a.over.length && n++ < 60000) s.update(1 / 60); a.over[0].now = 9; }''')
            page.wait_for_timeout(200); stars = page.evaluate('__game.app.save.stars[%d]' % (lvl - 1)); press(page, 'next'); where(page, after); page.wait_for_timeout(500)
            ok.append(say(stars > 0, f'level {lvl} won with {stars} stars, then the {after}'))
        ok.append(say(any('49 levels' in s for s in words(page)) or any('49' in s for s in words(page)), 'the last card counts 49 levels'))
        press(page, 'map'); where(page, 'map'); page.wait_for_timeout(300)
        ok.append(say(page.evaluate('__game.app.save.day') == n + 1 and not log['errors'], f'0 errors {log["errors"][:3]}'))
        # The Alley with 16 levels: the Market opens after the 16th, not after the 15th
        page.evaluate('() => { const s = __game.app.save; s.stars = s.stars.map((_, i) => i < 15 ? 3 : 0); s.day = 16; __game.app.toMap(); }'); where(page, 'map'); page.wait_for_timeout(300)
        r = page.evaluate('() => { const a = __game.app, m = a.scene; return [m.page.key, m.buttons.find(b => b.id === "day16").off]; }'); press(page, 'nextPlace'); page.wait_for_timeout(450)
        ok.append(say(r == ['alley1', False] and page.evaluate('__game.app.scene.buttons.find(b => b.id === "day17").off') is True and 'First finish The Alley 2' in words(page), 'after level 15 comes the new 16, the Market waits behind it'))
        page.evaluate('() => { const s = __game.app.save; s.stars[15] = 1; s.day = 17; __game.app.toMap(); }'); where(page, 'map')
        ok.append(say(page.evaluate('__game.app.scene.page.key') == 'market0', 'win the 16th and the Market is open'))
        ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
    # Somebody who made level 49 wants to try it now, with a fresh save. And the save stays as it was
    with game(root=copy, query='?test=1&level=49') as (page, log):
        where(page, 'kitchen'); page.wait_for_timeout(300); n = page.evaluate('__game.app.scene.level.n')
        page.evaluate('() => { const k = __game.app.scene.k; k.stars = 3; k.money = 2000000; k.over = true; }'); where(page, 'results'); page.wait_for_timeout(300)
        ok.append(say(n == 49 and page.evaluate("() => Object.keys(localStorage).length === 0") and not log['errors'], f'?level=49 starts level {n} right away and saves nothing {log["errors"][:3]}'))
finally:
    shutil.rmtree(os.path.dirname(copy), ignore_errors=True)
finish(ok)
