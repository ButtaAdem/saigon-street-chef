"""Test the finished files the way the game uses them: walks on the real sidewalk with the real heads on.
python scene.py video out.mp4 | python scene.py strips out.jpg names... | python scene.py frame out.png t"""
import sys, os, json, math, subprocess; import cv2, numpy as np
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', ''); K = 2
def sheet(n):
    a = cv2.imread(A + n + '.webp', -1).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a, json.load(open(A + n + '.json'))
S = {n: sheet(n) for n in ('people', 'kitchen', 'regulars', 'riders') if os.path.exists(A + n + '.webp')}
def find(n):
    for a, j in reversed(S.values()):   # later sheets win, like in the game
        if n in j: m = j[n]; return a[m['y']:m['y'] + m['h'], m['x']:m['x'] + m['w']], m
def put(bg, im, m, X, Y, turn=0, flip=False, k=1.0, px=None, sy=1.0):
    """X, Y = world point for the anchor (or px = a point in the picture, world units)"""
    ax, ay = (m['ax'] * m['w'], m['ay'] * m['h']) if px is None else px; s = m['lw'] / m['w'] * K * k; f = -1 if flip else 1; c, d = math.cos(turn), math.sin(turn); M = np.array([[c * f * s, -d * s * sy, 0], [d * f * s, c * s * sy, 0]], np.float32); M[:, 2] = (X * K, Y * K) - M[:, :2] @ np.array([ax, ay])
    q = M @ np.array([[0, m['w'], 0, m['w']], [0, 0, m['h'], m['h']], [1, 1, 1, 1]], float); x0, y0 = np.floor(q.min(1)).astype(int) - 1; x1, y1 = np.ceil(q.max(1)).astype(int) + 1; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(bg.shape[1], x1), min(bg.shape[0], y1)
    if x1 <= x0 or y1 <= y0: return
    M[:, 2] -= (x0, y0); t = cv2.warpAffine(im, M, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_LINEAR); b = bg[y0:y1, x0:x1]; b[...] = t[..., :3] + b * (1 - t[..., 3:] / 255)
def person(bg, who, pic, X, Y, mood='happy', flip=False, k=1.0, shadow=True, head=None):
    im, m = find(pic); f = -1 if flip else 1
    if shadow:
        ov = bg.copy(); cv2.ellipse(ov, (int((X + 3 * f) * K), int((Y - 1) * K)), (int(27 * k * K), int(5.5 * k * K)), 0, 0, 360, (40, 45, 70), -1, cv2.LINE_AA); y0, y1, x0, x1 = [max(0, int(v)) for v in ((Y - 12) * K, (Y + 12) * K, (X - 45) * K, (X + 45) * K)]; bg[y0:y1, x0:x1] = bg[y0:y1, x0:x1] * .72 + ov[y0:y1, x0:x1] * .28
    put(bg, im, m, X, Y, 0, flip, k); dx, dy, t = m['head']; hf = flip != bool(m.get('flip'))
    for n in ('head', mood): h, hm = find(f'cust_{head or who}_{n}'); put(bg, h, hm, X + dx * f * k, Y + dy * k, t * f, hf, k)
def plate(n='plate-day'): return cv2.imread(A + '../art-pipeline/old/' + n + '.webp').astype(np.float32)
def strips(names, out, seq=None):
    rows = []
    for w in names:
        bg = np.zeros((236 * K, 118 * 8 * K, 3), np.float32); bg[:] = (150, 186, 206); bg[222 * K:] = (130, 160, 178)
        for i in range(8): person(bg, w, f'walk_{w}_{i}', 118 * i + 56, 222)
        rows.append(bg)
    cv2.imwrite(out, np.vstack(rows).clip(0, 255).astype(np.uint8))
def cast(): return [n[5:-2] for n in S['people'][1] if n.startswith('walk_') and n.endswith('_0')]
def frame(t, names, bgp, dur=10):
    """everybody walks to the right in lanes; the picture and the way walked belong together, so feet stay put"""
    bg = bgp.copy(); jobs = []
    for i, w in enumerate(names):
        m = S['people'][1][f'walk_{w}_0']; v = m['step'] * m['fps'] / 4; lane = i % 3; L = 1344 + 260; x0 = (i * L / len(names) * 1.0) - 100; d = t * v; d = math.floor(d / (m['step'] / 4)) * m['step'] / 4 if '-snap' in sys.argv else d; x = (x0 + d) % L - 130; n = int(d / (m['step'] / 4) + .001) % 8; jobs.append((408 + lane * 9 - 8, w, n, x))
    for Y, w, n, x in sorted(jobs):
        if w == 'mom': person(bg, 'kid', f'walk_kid_{n}', x + 62.8, Y)   # hand in hand: same picture number
        person(bg, w, f'walk_{w}_{n}', x, Y)
    return bg.clip(0, 255).astype(np.uint8)
def video(out, names, dur=10, fps=30, p='plate-day'):
    b = plate(p); y0, y1 = 150, 450; W, H = 1344, y1 - y0; pr = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W * K}x{H * K}', '-r', str(fps), '-i', '-', '-vf', f'scale={W}:{H}:flags=area', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '2', out], stdin=subprocess.PIPE)
    for i in range(dur * fps): pr.stdin.write(frame(i / fps, [n for n in names if n != 'kid'], b)[y0 * K:y1 * K].tobytes())
    pr.stdin.close(); pr.wait(); print(out, os.path.getsize(out) // 1024, 'KB')
def contact(out):
    """one big picture of everything"""
    BG = (190, 214, 228); names = cast(); P = lambda w, h: np.full((int(h * K), int(w * K), 3), BG, np.float32); parts = []; W = 1530
    for w in names:
        c = P(W, 260 if w not in ('kid', 'na') else 200); G = c.shape[0] // K - 12; c[G * K:] = (150, 178, 194); [person(c, w, f'walk_{w}_{i}', 112 * i + 58, G) for i in range(8)]; x = 112 * 8 + 80
        for n in ('stand', 'crouch', 'hop', 'cheer') + (('snap',) if f'snap_{w}' in S['people'][1] else ()): person(c, w, f'{n}_{w}', x, G - (24 if n == 'hop' else 0), 'joy' if n == 'cheer' else 'happy', shadow=n != 'hop'); x += 124
        parts.append(c)
    for w in ('na', 'tuan', 'hoa', 'minh', 'ben', 'tu'):
        c = P(W, 214); b, m = find(f'cust_{w}_body'); X, Y = 70, 60 if w != 'hoa' else 62
        put(c, b, m, X, Y); f, fm = find(f'cust_{w}_front'); [(lambda h: put(c, h[0], h[1], X + m['head'][0], Y + m['head'][1]))(find(f'cust_{w}_{n}')) for n in ('head', 'happy')]; put(c, f, fm, X + m['front'][0], Y + m['front'][1])
        for i, n in enumerate(('happy', 'wait', 'worried', 'angry', 'eat', 'blink', 'joy')): [(lambda h: put(c, h[0], h[1], 330 + i * 150, 150, k=1.35))(find(f'cust_{w}_{q}')) for q in ('head', n)]
        im, m = find(f'photo_{w}'); put(c, im, m, 1430, 100, k=1.5); parts.append(c)
    for w in ('student', 'office', 'driver', 'tourist', 'mom', 'auntie_c', 'kid'):   # first the old one, then the new ones
        c = P(W, 128); a, j = S['kitchen']
        for q in ('head', 'happy'): m = j[f'cust_{w}_{q}']; put(c, a[m['y']:m['y'] + m['h'], m['x']:m['x'] + m['w']], m, 70, 108, k=1.35)
        cv2.line(c, (150 * K, 12 * K), (150 * K, 116 * K), (120, 150, 170), 3)
        for i, n in enumerate(('happy', 'wait', 'worried', 'angry', 'eat', 'blink', 'joy')): [(lambda h: put(c, h[0], h[1], 240 + i * 185, 108, k=1.35))(find(f'cust_{w}_{q}')) for q in ('head', n)]
        parts.append(c)
    c = P(W, 250); [put(c, *find(n), 170 + i * 370, 236, k=1.35) for i, n in enumerate(('ride_driver', 'ride_tuan', 'bike_green', 'bike_blue'))]; parts.append(c)
    c = P(W, 110); [put(c, *find(f'arm_{w}'), 40 + i * 112, 88, k=1.1) for i, w in enumerate(names)]; parts.append(c)
    for row, h, k in ((('ob_scooter_red', 'ob_scooter_white', 'ob_driver_back', 'ob_dog_1', 'ob_dog_2'), 450, 2.4), (('customer_na', 'customer_na_happy', 'customer_hoa', 'customer_hoa_happy', 'customer_tu', 'customer_tu_happy'), 450, 2.05), (('sd_tree', 'sd_pole'), 700, 1.0)):
        c = P(W, h); x = 20
        for n in row: im, m = find(n); k2 = 1.6 if n == 'sd_tree' else k; put(c, im, m, x + m['ax'] * m['lw'] * k2, h - 12, k=k2); x += m['lw'] * k2 + 24
        parts.append(c)
    import poses; st = [cv2.resize(poses.strip(w, i % 3), (int(W * K / 2), int(W * K / 2 * 510 / 2968)), interpolation=cv2.INTER_AREA) for i, w in enumerate(names)]; st += [np.full_like(st[0], BG)] * (len(st) % 2)   # at the table: rest, wave, wave, eat, eat, tap, thumb
    parts += [np.hstack(st[i:i + 2]) for i in range(0, len(st), 2)]
    a = np.vstack(parts).clip(0, 255).astype(np.uint8); cv2.imwrite(out, cv2.resize(a, None, fx=.8, fy=.8, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86]); print(out, a.shape, os.path.getsize(out) // 1024, 'KB')
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x[0] != '-']
    if a[0] == 'video': video(a[1], a[2:] or cast())
    if a[0] == 'strips': strips(a[2:] or cast(), a[1])
    if a[0] == 'contact': contact(a[1])
    if a[0] == 'frame': cv2.imwrite(a[1], frame(float(a[2]), a[3:] or cast(), plate())[150 * K:450 * K])
