"""The skeleton. World units, y down, (0,0) = the ground under the hips, everybody looks to the right.
Fig  = paints shapes: brown outline outside, base colour, a shadow on the side away from the lamp (lamp is up left).
Pose = where every joint is. walk(spec, i) makes the 8 pictures of a walk, still(...) makes the others."""
import math, numpy as np, cairocffi as cairo
INK = (0.13, 0.075, 0.06)
def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def C(c): return hexc(c) if isinstance(c, str) else c
def mix(a, b, t): a, b = C(a), C(b); return tuple(x + (y - x) * t for x, y in zip(a, b))
def dim(c, f=.84): r, g, b = C(c); return (r * f, g * f, b * min(1, f * 1.04))
V = lambda *p: np.array(p, float)
def cr(p, closed=True, n=7, t=1 / 6):
    """smooth curve through points, as many small points"""
    p = np.asarray(p, float); N = len(p); out = []; u = np.linspace(0, 1, n, endpoint=False)[:, None]
    g = (lambda i: p[i % N]) if closed else (lambda i: p[max(0, min(N - 1, i))])
    for i in range(N if closed else N - 1):
        a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2); c1, c2 = b + (d - a) * t, d - (e - b) * t
        out.append((1 - u) ** 3 * b + 3 * u * (1 - u) ** 2 * c1 + 3 * u * u * (1 - u) * c2 + u ** 3 * d)
    if not closed: out.append(p[-1:])
    return np.vstack(out)
def rot(p, a, o=(0, 0)):
    """turn clockwise on screen by a (radians) around o"""
    p = np.asarray(p, float) - o; c, s = math.cos(a), math.sin(a); return np.stack([p[..., 0] * c - p[..., 1] * s, p[..., 0] * s + p[..., 1] * c], -1) + o
def cap(a, b, ra, rb, end=True, start=True):
    """round stick from a to b. end=False cuts it straight (hems)"""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = max(1e-6, math.hypot(*d)); an = math.atan2(d[1], d[0]); k = math.acos(max(-1, min(1, (ra - rb) / L))) if L > abs(ra - rb) else math.pi / 2
    A = np.linspace(an + k, an + 2 * math.pi - k, 14) if start else np.array([an + math.pi / 2, an - math.pi / 2]); B = np.linspace(an - k, an + k, 14)
    q = [a + ra * np.stack([np.cos(A), np.sin(A)], -1)]
    if end: q.append(b + rb * np.stack([np.cos(B), np.sin(B)], -1))
    else:
        n = V(-math.sin(an), math.cos(an)); u = d / L; q.append(np.array([b - n * rb, b - n * rb * .5 + u * .9, b + u * 1.2, b + n * rb * .5 + u * .9, b + n * rb]))
    return np.vstack(q)
def limb(pts, r, flat=False, start=True):
    n = len(pts) - 1; return [cap(pts[i], pts[i + 1], r[i], r[i + 1], end=not (flat and i == n - 1), start=start or i > 0) for i in range(n)]
def area(p): x, y = p[:, 0], p[:, 1]; return (x * np.roll(y, -1) - y * np.roll(x, -1)).sum()
def ell(x, y, rx, ry=None, a=0, n=36): t = np.linspace(0, 2 * math.pi, n, endpoint=False); ry = rx if ry is None else ry; return rot(np.stack([np.cos(t) * rx, np.sin(t) * ry], -1), a) + V(x, y)
class Fig:
    def __init__(s, w=200, h=214, ox=100, oy=200, k=8):
        s.w, s.h, s.ox, s.oy, s.k = w, h, ox, oy, k; s.s = cairo.ImageSurface(cairo.FORMAT_ARGB32, int(w * k), int(h * k)); c = s.c = cairo.Context(s.s); c.scale(k, k); c.translate(ox, oy); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    def path(s, polys, off=(0, 0)):
        c = s.c; c.new_path()
        for p in polys:
            if area(p) < 0: p = p[::-1]
            c.move_to(p[0, 0] + off[0], p[0, 1] + off[1])
            for q in p[1:]: c.line_to(q[0] + off[0], q[1] + off[1])
            c.close_path()
    def src(s, col, a=1):
        if isinstance(col, cairo.Pattern): s.c.set_source(col)
        else: s.c.set_source_rgba(*C(col), a)
    def shape(s, polys, base, dark=None, light=None, o=1.25, sh=(-3.0, -2.2), more=None, glow=.16, open_=None):
        """outline around the whole group, then colour, then shadow, then `more` painted inside the shape"""
        c = s.c; polys = [np.asarray(p, float) for p in (polys if isinstance(polys, list) else [polys])]; mx = getattr(s, 'mx', 1); sh = (sh[0] * mx, sh[1])   # mx = -1: drawn mirrored, the lamp stays up left
        if o:
            s.src(INK); c.set_line_width(2 * o)
            if open_ is None: s.path(polys); c.stroke()
            else:   # no line where the sleeve grows out of the shirt
                hole, inside = open_; R = np.array([(-300, -300), (300, -300), (300, 300), (-300, 300)], float)
                for a, b in (([R, hole], None), ([hole], [R] + inside)):
                    c.save(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); s.path(a); c.clip()
                    if b: s.path(b); c.clip()
                    c.set_fill_rule(cairo.FILL_RULE_WINDING); s.path(polys); c.stroke(); c.restore()
        dark = dim(base, .80) if dark is None else dark; c.save(); s.path(polys); c.clip(); s.src(dark); c.paint()
        for f, a in ((.72, .5), (1.0, .55), (1.3, 1)): s.path(polys, (sh[0] * f, sh[1] * f)); s.src(mix(dark, base, .35) if f < 1 else base, a if f != 1.3 else 1); c.fill()
        P = np.vstack(polys); x0, y0, x1, y1 = P[:, 0].min(), P[:, 1].min(), P[:, 0].max(), P[:, 1].max()
        if light is not None: s.path(polys, (sh[0] * 2.4, sh[1] * 2.2)); s.src(light, .6); c.fill()
        if glow:
            g = cairo.LinearGradient(x0, y0, x1, y1) if mx > 0 else cairo.LinearGradient(x1, y0, x0, y1); g.add_color_stop_rgba(0, 1, .97, .88, glow); g.add_color_stop_rgba(.45, 1, .97, .88, 0); g.add_color_stop_rgba(.6, .1, .05, .1, 0); g.add_color_stop_rgba(1, .1, .05, .1, glow * .8); c.set_source(g); c.paint()
        if more: more(s)
        c.restore(); return s
    def fill(s, polys, col, a=1): s.path([np.asarray(p, float) for p in (polys if isinstance(polys, list) else [polys])]); s.src(col, a); s.c.fill(); return s
    def line(s, p, col=INK, lw=1.0, a=1, smooth=True):
        p = cr(p, False) if smooth and len(p) > 2 else np.asarray(p, float); c = s.c; c.new_path(); [c.line_to(*q) for q in p]; s.src(col, a); c.set_line_width(lw); c.stroke(); return s
    def np(s):
        s.s.flush(); a = np.frombuffer(s.s.get_data(), np.uint8).reshape(s.s.get_height(), s.s.get_stride() // 4, 4)[:, :s.s.get_width()]
        return a   # BGRA, premultiplied
# ---------------------------------------------------------------- joints
def per(keys, q):
    """keys = values at picture 0..n-1 of a loop, q in pictures, soft in between"""
    n = len(keys); i = math.floor(q); u = q - i; a, b, d, e = (keys[(i + j) % n] for j in (-1, 0, 1, 2)); return b + .5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a)))
def ik(h, f, l1, l2, front=1):
    """knee (front=1) or elbow (front=-1) between two points"""
    d = f - h; D = math.hypot(*d); m = l1 + l2 - .15
    if D > m: f = h + d * m / D; D = m; d = f - h
    a = math.acos(max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))); t = math.atan2(d[1], d[0]) - a * front; return h + l1 * V(math.cos(t), math.sin(t)), f
class Pose: pass
ANK = 9.0; BALL = 12.0; HEEL = -9.0
def foot(x, pitch, up, planted):
    """x = where the ankle is when the foot is flat. Returns ankle point, foot angle, toe bend"""
    a = -math.radians(pitch); o = V(x + (HEEL if pitch > 0 else BALL), 0); toe = -a * .92 if pitch < 0 and planted else -a * .45 if pitch < 0 else 0
    low = max(rot(V(HEEL, ANK), a)[1], rot(V(BALL, ANK), a)[1], (rot(V(BALL, ANK), a) + rot(V(12, 0), a + toe))[1])
    ank = rot(V(x, -ANK), a, o); ank = ank if planted else V(ank[0], -low); return ank - V(0, up), a, toe
W = dict(S=46, T=66, L=(39.8, 39.8), hip=87.5, bob=[.4, 3.0, .2, -2.4] * 2, sway=[0, .6, .4, -.3] * 2, lean=.05, leanb=.012, hx=4.0, sx=(-9, 13), sy=-52,
         fx=[.5, .25, 0, -.25, -.5, -.54, -.06, .40], pitch=[20, 0, 0, -7, -40, -56, -22, 12], up=[0, 0, 0, 0, 0, 3.0, 6.5, 5.5],
         arm=(27, 25), A=.44, a0=.0, e0=.22, eA=.30, twist=2.6, neck=(4, None), turn=0.0, nod=.02, armlag=.35, handlag=.9)
def walk(sp, i):
    w = dict(W, **sp.get('walk', {})); p = Pose(); q = i % 8; S = w['S']; p.i = i; p.w = w; p.S = S
    b = per(w['bob'], q); p.bob = b; p.hip = V(per(w['sway'], q), -w['hip'] * sp.get('scale', 1) + b); tw = math.cos(2 * math.pi * q / 8)
    air = w.get('air'); p.air = per(air, q) if air else 0; p.hip = p.hip - V(0, p.air)
    p.lean = w['lean'] + w['leanb'] * math.cos(4 * math.pi * (q - 1.2) / 8); p.tw = tw
    p.near = leg(w, p, q, w['hx'] * -.7 + tw * 1.6, 0, sp); p.far = leg(w, p, q + 4, w['hx'] - tw * 1.6, 1, sp)
    upper(sp, w, p, q); p.lag = lambda d, amp=1: per(w['bob'], q - d) * amp
    return p
def leg(w, p, q, hx, far, sp):
    h = p.hip + V(hx, 0); q %= 8; pl = q <= 4 if 'planted' not in w else (w['planted2'] if far and 'planted2' in w else w['planted'])[int(q)]; k = lambda n: per(w[n + '2'] if far and n + '2' in w else w[n], q)
    L = w['L']; pi, up = k('pitch'), k('up') + (0 if pl else p.air * w.get('carry', 1))
    for _ in range(30):   # out of reach: lift the heel more, or the toe less, the foot itself never slides
        a, an, toe = foot(k('fx') * p.S, pi, up, pl); d = math.hypot(*(a - h))
        if d < sum(L) - .2: break
        if pl: pi += -1.5 if q > 1.5 else -1
        else: up += .5
    else: p.warn = (p.i, far, round(d - sum(L), 1))
    kn, a = ik(h, a, *L); return h, kn, a, an, toe
def place(p, t, w):
    """a point on the chest, given in chest numbers (0,0 = hips, y up is minus)"""
    return rot(np.asarray(t, float), p.lean) + p.hip
def upper(sp, w, p, q):
    T = w['T']; p.T = T; p.at = lambda t: rot(np.asarray(t, float), p.lean) + p.hip; tw = p.tw
    p.neck = p.at((w['neck'][0], -T + (w['neck'][1] or 0))); p.turn = p.lean * .35 + w['turn'] + w['nod'] * math.cos(4 * math.pi * (q - 1.8) / 8)
    s = lambda d: math.cos(2 * math.pi * (q - d) / 8); A = w['A']
    # near arm goes with the far leg
    p.arms = []
    for j, sg in ((0, -1), (1, 1)):
        o = p.at((w['sx'][j] + sg * tw * w['twist'] * (1 if j == 0 else 1), w['sy'])); g = lambda n: w[n][j] if isinstance(w[n], (tuple, list)) else w[n]
        a = g('a0') + g('A') * sg * s(w['armlag']); e = g('e0') + g('eA') * (.5 + .5 * sg * s(w['handlag'])); p.arms.append(bend(o, a, e, w['arm']))
def bend(o, a, e, l, h=None):
    """arm from angles: a = upper arm from straight down (+ = forward), e = how much the elbow is bent"""
    el = o + l[0] * V(math.sin(a), math.cos(a)); b = a + e; wr = el + l[1] * V(math.sin(b), math.cos(b)); return o, el, wr, math.atan2(math.cos(b), math.sin(b)) if h is None else h
def reach(o, wr, l, front=-1, h=None):
    """arm that must end at a point"""
    el, wr = ik(np.asarray(o, float), np.asarray(wr, float), l[0], l[1], front); d = wr - el; return np.asarray(o, float), el, wr, math.atan2(d[1], d[0]) if h is None else h
def still(sp, hip=0, lean=.03, near=(-3, 0, 0), far=(9, 0, 0), arms=((-.02, .18), (.10, .25)), air=0, turn=0, bobv=0):
    """near, far = (foot x, pitch, up). arms = (angle, bend) or a point to reach"""
    w = dict(W, **sp.get('walk', {})); p = Pose(); p.i = 0; hip = w['hip'] - ANK - math.sqrt((sum(w['L']) - .5) ** 2 - max(abs(near[0] + w['hx'] * .7), abs(far[0] - w['hx'])) ** 2) if hip == 'up' else hip; p.w = w; p.S = w['S']; p.tw = 0; p.bob = bobv; p.air = air; p.hip = V(0, -w['hip'] * sp.get('scale', 1) + hip - air); p.lean = lean; L = w['L']
    out = []
    for hx, f, j in ((w['hx'] * -.7, near, 0), (w['hx'], far, 1)):
        a, an, toe = foot(f[0], f[1], f[2], f[2] == 0); h = p.hip + V(hx, 0); kn, a = ik(h, a, *L); out.append((h, kn, a, an, toe))
    p.near, p.far = out; T = w['T']; p.T = T; p.at = lambda t: rot(np.asarray(t, float), p.lean) + p.hip; p.neck = p.at((w['neck'][0], -T + (w['neck'][1] or 0))); p.turn = lean * .3 + turn; p.arms = []
    for j, a in enumerate(arms):
        o = p.at((w['sx'][j], w['sy'])); p.arms.append(bend(o, a[0], a[1], w['arm']) if a[0] != 'to' else reach(o, p.hip + V(*a[1]), w['arm'], a[2] if len(a) > 2 else -1))
    p.lag = lambda d, amp=1: bobv * amp; return p
