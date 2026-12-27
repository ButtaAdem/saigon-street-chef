"""Shared by the page tests: a tiny web server that serves the game from a subfolder, and a real Chrome."""
import functools, http.server, os, sys, threading
from contextlib import contextmanager
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# Pictures go here. git ignores this folder. SHOTS_DIR puts them somewhere else.
SHOTS = os.path.abspath(os.environ.get('SHOTS_DIR') or os.path.join(ROOT, 'test', 'shots'))
CHROME = '/usr/bin/google-chrome'
FOLDER = '/some/folder/game'


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2'}

    def translate_path(self, path):
        path = path.split('?')[0]
        if not path.startswith(FOLDER + '/'):
            return os.path.join(ROOT, 'no-such-file')
        return super().translate_path(path[len(FOLDER):])

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, *a):
        pass


@contextmanager
def game(width=1344, height=756, dpr=1, touch=False, query='?test=1', init=None, args=(), wait=True, root=ROOT):
    """Yields (page, log). log has every request, console error and page error. root = the folder of the game, for a copy with more levels."""
    srv = Server(('127.0.0.1', 0), functools.partial(Handler, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}{FOLDER}/'
    log = {'requests': [], 'errors': [], 'base': base}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=user-gesture-required', '--mute-audio', '--disable-background-networking', *args])
        ctx = b.new_context(viewport={'width': width, 'height': height}, device_scale_factor=dpr, has_touch=touch, is_mobile=touch)
        page = ctx.new_page()
        page.on('request', lambda r: log['requests'].append(r.url))
        page.on('pageerror', lambda e: log['errors'].append('page: ' + str(e)))
        page.on('console', lambda m: log['errors'].append('console: ' + m.text) if m.type == 'error' else None)
        if init:
            page.add_init_script(init)
        page.goto(base + 'index.html' + query)
        if wait and 'test=1' in query:
            page.wait_for_function('window.__game && window.__game.app.scene && !window.__game.app.wipe', timeout=60000)
        try:
            yield page, log
        finally:
            b.close()
            srv.shutdown()


def say(ok, text):
    print(('ok    ' if ok else 'FAIL  ') + text, flush=True)
    return bool(ok)


def finish(results):
    good = all(results)
    print('PASS' if good else 'FAIL', f'({sum(map(bool, results))} of {len(results)})')
    sys.exit(0 if good else 1)


# ---- small things to do in the game, through the test hook
def play(page, n, endless=None, start=True, save=None, cosy=False, daily=False):
    """Starts level n at once, without its card. n = 0 with endless ('kitchen' or 'ride') or daily."""
    page.evaluate('([n, more, save]) => { const a = __game.app; if (save) Object.assign(a.save, save); a.over.length = 0; a.play(n, more); }', [n, {'endless': endless, 'cosy': cosy, 'daily': daily}, save or {}])
    page.wait_for_function('() => { const a = __game.app; return !a.wipe && a.scene && (a.scene.name === "kitchen" || a.scene.name === "ride") }', timeout=60000)


def where(page, name, timeout=30000):
    """Waits until this screen or card is on top and no wipe runs."""
    page.wait_for_function('(n) => { const a = __game.app; return !a.wipe && a.scene && (a.over.length ? a.over[a.over.length - 1].name : a.scene.name) === n; }', arg=name, timeout=timeout)


def words(page, frames=2):
    """Every line that is written on the screen right now."""
    return page.evaluate('(n) => { const d = __game.drawn; d.on = true; let l = []; for (let i = 0; i < n; i++) { __game.render(1 / 60); l = l.concat(d.list.map(q => q.str)); } d.on = false; return [...new Set(l)]; }', frames)


def at(page, x, y):
    """World position to page pixels."""
    return page.evaluate('([x, y]) => { const s = __game.stage; return [s.ox + x * s.scale, s.oy + y * s.scale]; }', [x, y])


def button(page, name):
    """Middle of a menu button on the top screen, in page pixels."""
    return page.evaluate('''(id) => { const a = __game.app, s = __game.stage, top = a.over[a.over.length - 1] || a.scene; const b = top.buttons.find(b => b.id === id); return b ? [s.ox + b.x * s.scale, s.oy + b.y * s.scale] : null; }''', name)


def press(page, name, touch=False):
    p = button(page, name)
    assert p, 'no button ' + name
    (page.touchscreen.tap if touch else page.mouse.click)(*p)


# Where the tip of the teaching hand is drawn in the next picture, in world units. null when there is no hand.
HAND = '''() => { const P = CanvasRenderingContext2D.prototype, draw = P.drawImage; let tip = null;
  P.drawImage = function (img, ...a) { if (img.width === 288 && img.height === 288 && a.length === 4) tip = [a[0] + 26 * a[2] / 96, a[1] + 14 * a[2] / 96]; return draw.call(this, img, ...a); };
  __game.render(1 / 60); P.drawImage = draw; return tip; }'''


def idle(page, timeout=20000):
    page.wait_for_function('!__game.app.wipe', timeout=timeout)
