"""T119. New save: one tap on Play and you cook. Dark with one bright spot, a hand on it. Who only follows the hand serves within 20 s."""
from common import *

ok = []
# How bright a small patch of the picture is, in world units
LIGHT = '''([x, y]) => { const s = __game.stage, k = s.scale * s.dpr, c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(s.canvas, (s.ox + x * s.scale) * s.dpr - 6, (s.oy + y * s.scale) * s.dpr - 6, 12, 12, 0, 0, 12, 12); const d = g.getImageData(0, 0, 12, 12).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; return n / 144; }'''

with game(init="localStorage.clear();") as (page, log):
    page.wait_for_function('performance.getEntriesByType("resource").length > 12'); page.wait_for_load_state('networkidle')
    page.wait_for_timeout(600)
    p = button(page, 'play')
    page.evaluate('() => { document.getElementById("game").addEventListener("pointerdown", () => { window.__tap = performance.now(); }, { once: true }); const look = () => { const a = __game.app; if (window.__tap && a.scene && a.scene.name === "kitchen" && a.scene.k.time > 0 && !a.over.length && (!a.wipe || a.wipe.half)) { window.__runs = performance.now(); return; } requestAnimationFrame(look); }; look(); }')
    before = len(log['requests'])
    page.mouse.click(*p)
    page.wait_for_function('window.__runs', timeout=20000)
    took = page.evaluate('(window.__runs - window.__tap) / 1000')
    ok.append(say(page.evaluate('__game.app.over.length') == 0 and page.evaluate('__game.app.scene.k.day') == 1, 'one tap on Play: level 1, no map, no card'))
    ok.append(say(took <= 2.5, f'it runs {took:.2f} s after the tap (limit 2.5)'))
    ok.append(say(len(log['requests']) == before, f'files were already there ({len(log["requests"]) - before} asked for after the tap)'))

    # Dark, but for one spot
    page.wait_for_function('!__game.app.wipe && __game.app.scene.view.dark > 0.98', timeout=8000); page.wait_for_timeout(500)
    spot = page.evaluate('() => { const v = __game.app.scene.view, z = v.zones[v.hint.target]; return [v.hint.target, z[0] + z[2] / 2, z[1] + z[3] / 2]; }')
    far = [[430, 440], [620, 650], [1180, 730], [830, 480]]
    now = [page.evaluate(LIGHT, q) for q in far]; lit = page.evaluate(LIGHT, [spot[1] - 24, spot[2] + 30])
    page.evaluate('() => { const v = __game.app.scene.view; window.__lesson = v.lesson; v.lesson = () => false; }'); page.wait_for_timeout(900)
    plain = [page.evaluate(LIGHT, q) for q in far]; litplain = page.evaluate(LIGHT, [spot[1] - 24, spot[2] + 30])
    page.evaluate('() => { delete __game.app.scene.view.lesson; }'); page.wait_for_timeout(500)
    share = [1 - a / b for a, b in zip(now, plain)]
    ok.append(say(all(0.42 <= s <= 0.62 for s in share), f'everything else is {min(share) * 100:.0f} to {max(share) * 100:.0f}% darker'))
    ok.append(say(abs(lit - litplain) < litplain * 0.12, f'the {spot[0]} stays bright ({lit:.0f} of {litplain:.0f})'))

    # Other spots still work in the dark
    n = page.evaluate('__game.app.scene.k.version'); page.mouse.click(*at(page, 747, 510)); page.wait_for_timeout(80)
    ok.append(say(page.evaluate('__game.app.scene.k.version') > n, 'the other spots still answer in the dark'))

    # Do only what the hand shows
    done = None
    for _ in range(400):
        s = page.evaluate('() => { const k = __game.app.scene.k; return [k.stats.dishes, performance.now() - window.__tap]; }')
        if s[0] > 0: done = s[1] / 1000; break
        m = page.evaluate('() => { const v = __game.app.scene.view, m = v.hint; if (!m || v.now - v.hintSince < 0.35) return null; const z = v.zones[m.target]; return z ? [z[0] + z[2] / 2, z[1] + z[3] / 2] : null; }')
        if m: page.mouse.click(*at(page, *m)); page.wait_for_timeout(120)
        else: page.wait_for_timeout(40)
    ok.append(say(done is not None and done <= 20, f'first bánh mì served {done or 99:.1f} s after the tap, only following the hand'))
    page.wait_for_timeout(900)
    ok.append(say(page.evaluate('__game.app.scene.view.dark') == 0, 'the dark is gone after that dish'))

    # Later the hand waits until you stand still
    page.evaluate('() => { const s = __game.app.scene; for (let i = 0; i < 60; i++) s.update(1 / 60); }')
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
