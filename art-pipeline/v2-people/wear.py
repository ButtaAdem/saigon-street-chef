"""Clothes, shoes, hands and bags for the skeleton in rig.py."""
from rig import *
def clip(F, polys, fn): F.c.save(); F.path(polys); F.c.clip(); fn(F); F.c.restore()
def fr(o, an):
    """hand or foot space -> world: x along the bone"""
    return lambda t: rot(np.asarray(t, float), an) + o
# ---------------------------------------------------------------- shoes
def shoe(F, ank, an, toe, S, k=1.0, far=0, leg_=None):
    o = F.o; kind = S['kind']; q = lambda c: dim(c, .86) if far else C(c); col, sole = q(S['col']), q(S.get('sole', '#e9e7e2')); sk = q(S.get('skin', '#f2b085')); f = S.get('len', 1.0)
    def m(t, smooth=True, closed=True):
        t = np.asarray(t, float) * (f, 1); t = cr(t, closed) if smooth else t; b = V(BALL, ANK)
        if toe: w = np.clip((t[:, 0] - b[0] + 3) / 6, 0, 1)[:, None]; t = t * (1 - w) + rot(t, toe, b) * w
        return rot(t, an) + ank
    if kind == 'sneaker':
        up = m([(-8.5, -6), (-10.5, 1), (-10.6, 7), (-8, 9), (6, 9.2), (20, 9), (24.3, 7.4), (23.6, 3.6), (18, .2), (11.5, -3.2), (7.6, -6.6), (0, -7.4)])
        F.shape(up, col, sh=(-1.6, -2.4), o=o, more=lambda F: (F.fill(m([(-13, 6.1), (6, 6.7), (26, 5.8), (27, 12), (-13, 12)], False), sole), F.line(m([(-12, 6.0), (6, 6.6), (25, 5.7)], True, False), mix(INK, col, .35), .7)))
        F.line(m([(9.5, -1.2), (13.6, -2.7)], False), INK, .9); F.line(m([(12.8, .7), (16.6, -.7)], False), INK, .9); F.line(m([(-9.2, -1.6), (-3.5, -.6), (-1.6, 5.4)], True, False), mix(INK, col, .3), .7)
    elif kind == 'leather':
        up = m([(-8.5, -5), (-10, 2), (-10, 8.4), (-3, 9), (0, 7.8), (6, 8.8), (22, 9), (26, 7.2), (24, 4.2), (17, 1.4), (9.5, -3.4), (6.5, -6.6)]); F.shape(up, col, sh=(-1.4, -2.2), light=mix(col, '#ffffff', .35), o=o, more=lambda F: F.fill(m([(-12, 7.2), (26, 7.4), (27, 12), (-12, 12)], False), dim(col, .55)))
        F.line(m([(8.5, -1), (12.5, -2.6)], False), INK, .8); F.line(m([(11.5, .8), (15.5, -.8)], False), INK, .8)
    else:   # flat, sandal: skin foot first
        ft = m([(-7.2, -8), (-8.4, 2), (-8, 8), (4, 8.6), (18, 8.6), (21.4, 6.6), (19.6, 3.4), (12, -.6), (6.6, -8)]); F.shape([ft] + (leg_ or []), sk, sh=(-1.7, -1.6), o=o)   # foot and bare leg in one piece
        if kind == 'flat': F.shape(m([(-9.4, -.6), (-10.4, 5), (-9.4, 8.6), (4, 9.4), (20, 9.2), (24, 7), (21.6, 3), (16, .6), (13.6, 1.8), (9, 5.2), (2, 5.0), (-5, 3.6)]), col, sh=(-1.4, -2), o=o)
        if kind == 'maryjane':
            F.shape(m([(-9.4, -2), (-10.4, 5), (-9.4, 9), (4, 9.4), (20, 9.4), (24, 7), (21.6, 2.6), (16, .2), (12.6, 1.4), (9, 4.6), (2, 4.4), (-4, 2.0)]), col, sh=(-1.4, -2), light=mix(col, '#fff', .4) if 0 else None, o=o); F.line(m([(2, 4.6), (5.6, -1.6), (8.2, -2.6)], True, False), INK, 3.6); F.line(m([(2, 4.6), (5.6, -1.6), (8.2, -2.6)], True, False), col, 1.9)
        if kind == 'sandal':
            F.shape(m([(-10, 7), (4, 7.4), (22, 7), (23, 9.6), (4, 10), (-10, 9.8)]), sole, sh=(-1, -1), o=o)
            for t in ([(6.4, 7), (10, 1.4), (13.6, .2)], [(15.8, 7), (12.6, 3.6), (9.4, -2)]): F.line(m(t, True, False), INK, 3.8); F.line(m(t, True, False), col, 2.1)
            if S.get('back'): F.line(m([(-7.6, 1), (0, -1), (6.4, 1.2)], True, False), INK, 3.4); F.line(m([(-7.6, 1), (0, -1), (6.4, 1.2)], True, False), col, 1.8)
# ---------------------------------------------------------------- legs
def leg(F, p, L, sp, far):
    h, kn, a, an, toe = L; o = F.o; P = sp['pants']; q = lambda c: dim(c, .80) if far else C(c); kind = P['kind']; S = dict(sp['shoe'], skin=sp['skin']); sk = q(sp['skin']); d = (a - kn) / max(1e-6, math.hypot(*(a - kn))); g = P.get('w', 1.0)
    if kind in ('short', 'skirt'):
        so = S.get('sock'); bare = limb([h, h + (kn - h) * .55, kn, kn + (a - kn) * .38, a + d * 1.5], [11 * g, 10 * g, 8 * g, 8.2 * g, 6.2 * g])
        F.shape(bare, sk, sh=(-2.4, -1.2), o=o) if so else shoe(F, a, an, toe, S, far=far, leg_=bare)
        F.line([kn + V(1.0, 5.0), kn + V(4.2, 5.6), kn + V(6.4, 4.0)], mix(INK, sk, .45), .8, .6)
        if so:
            top = a - d * S.get('sockh', 9); F.shape(limb([top, a, a + d * 1], [7.4 * g, 6.8 * g, 6.8 * g], start=False), q(so), sh=(-2.2, -.6), o=o); n = V(-d[1], d[0]); F.line([top + d * 2.6 - n * 6.4 * g, top + d * 3.1, top + d * 2.6 + n * 6.4 * g], mix(INK, so, .45), .7, .8); shoe(F, a, an, toe, S, far=far)
        if kind == 'short':
            e = h + (kn - h) * P.get('len', .80); polys = limb([h + V(0, -3), h + (kn - h) * .4, e], [13.4 * g, 13 * g, 12.6 * g], flat=True); polys += [] if far else pelvis(p, sp)
            u = (kn - h) / max(1e-6, math.hypot(*(kn - h))); n = V(-u[1], u[0])
            F.shape(polys, q(P['col']), light=q(P['light']) if 'light' in P else None, o=o, more=lambda F: (F.line([e - u * 3.4 - n * 14 * g, e - u * 2.5, e - u * 3.4 + n * 14 * g], mix(INK, P['col'], .2), .8), P['more'](F, p, h, kn, far) if 'more' in P else None))
    else:
        shoe(F, a, an, toe, S, far=far, leg_=limb([kn + (a - kn) * .55, a - d * 1], [7.2 * g, 6.2 * g]) if P.get('hem', 0) < 0 else None); hem = a + d * P.get('hem', 1.5); r = P.get('r', [13.5, 12.8, 11.4, 10.8, 10.6]); r = [x * g for x in r]; s1 = kn + (a - kn) * .5
        polys = limb([h, h + (kn - h) * .5, kn, s1, hem], r, flat=True) + ([] if far else pelvis(p, sp)); bent = abs(math.atan2(*(kn - h)[::-1]) - math.atan2(*(a - kn)[::-1]))
        def more(F):
            n = V(-d[1], d[0]); F.line([hem - d * 3.0 - n * r[4], hem - d * 2.0, hem - d * 3.0 + n * r[4]], mix(INK, P['col'], .35), .75, .75)
            if bent > .35: F.line([kn + V(-9.5, -.5) * g, kn + V(-4.5, 1.2) * g, kn + V(.5, .2) * g], INK, .9, min(1, bent * 1.1))
            if bent > .6: F.line([kn + V(-8.5, 3.4) * g, kn + V(-4, 4.2) * g], INK, .8, .6)
            if P.get('seam') and not far: F.line([h + V(-2, 2), kn + V(-1, 0), hem - d * 3], mix(INK, P['col'], .45), .7, .6)
            if 'more' in P: P['more'](F, p, h, kn, far, a)
        F.shape(polys, q(P['col']), dark=q(P['dark']) if 'dark' in P else None, light=q(P['light']) if 'light' in P else None, sh=(-3.4, -1.6), o=o, more=more)
def pelvis(p, sp):
    g = sp.get('wide', 1.0); return [p.at(cr([(-16.5 * g, -10), (0, -11), (16.5 * g, -10), (17.5 * g, 2), (13 * g, 11), (0, 13), (-13 * g, 12), (-17.8 * g, 3)]))]
# ---------------------------------------------------------------- hands and arms
def hand(F, A, sk, kind='relax', far=0, thumb=-1, k=1.0):
    wr, an = A[2], A[3]; m = lambda t, c=True: rot(cr(np.asarray(t, float) * (k, k * -thumb), c), an) + wr; o = F.o; ln = mix(INK, sk, .15)
    if kind == 'relax':
        F.shape(m([(-1.5, -4.6), (3, -5.6), (7.6, -5.2), (11.6, -3.4), (14, .2), (12.6, 3.6), (8.4, 5.2), (3, 5.2), (-1.5, 4.4)]), sk, sh=(-1.6, -1.4), o=o); F.line(m([(13.2, .8), (10.4, .9), (8.6, 1.4)], False), ln, .8); F.line(m([(11.6, 3.4), (9.2, 3.2)], False), ln, .75)
        F.shape(m([(1, -4.4), (4, -7.4), (7.4, -7.6), (9.0, -5.8), (7.2, -4.0), (4.6, -2.0)]), sk, sh=(-1, -.8), o=o * .8); F.fill(m([(.4, -3.8), (3.8, -4.8), (5, -2.4), (2.6, 0), (0, -.6)]), sk)
    elif kind == 'fist':
        F.shape(m([(-1.5, -4.6), (3, -6), (8, -5.8), (11, -3.0), (11.4, 1.6), (9, 5.4), (3.6, 5.8), (-1.5, 4.4)]), sk, sh=(-1.6, -1.4), o=o)
        for y in (-2.6, .4, 3.2): F.line(m([(11.4, y), (8.0, y + .1)], False), ln, .8)
        F.shape(m([(2, -4.6), (6, -6.2), (8.6, -4.4), (7.4, -1.8), (3.6, -1.6)]), sk, sh=(-1, -.8), o=o * .7)
    elif kind == 'open':
        P = [cap(V(7.0, y), V(7.0, y) + l * V(math.cos(a_), math.sin(a_)), 2.5, 2.05) for y, a_, l in ((-4.2, -.34, 7.4), (-1.3, -.10, 8.8), (1.7, .12, 8.4), (4.4, .36, 6.6))] + [cap(V(2.4, -3.6), V(6.6, -11.2), 2.9, 2.2)]
        P = [rot(q * (k, k * -thumb), an) + wr for q in P]; P.append(m([(-1.5, -4.4), (3, -5.8), (7, -6.0), (9.4, -2), (9.2, 3), (6.6, 6.0), (2, 5.8), (-1.5, 4.4)]))
        F.shape(P, sk, sh=(-1.2, -1.2), o=o, glow=.06)
        for y in (-2.8, .3, 3.2): F.line(m([(9.6, y), (7.4, y * .9)], False), ln, .8)
        F.line(m([(3.0, -1.6), (5.6, .4), (5.8, 3.2)], False), ln, .7, .6)
    elif kind == 'flat':
        F.shape(m([(-1.5, -4.2), (4, -5.2), (10, -4.6), (16, -2.4), (17.4, .6), (14, 3), (6, 4.6), (-1.5, 4.2)]), sk, sh=(-1.2, -1.4), o=o); F.line(m([(16.4, .4), (11, .2)], False), ln, .75); F.line(m([(14.6, 2.4), (10.4, 2.2)], False), ln, .7)
        F.shape(m([(1.6, -3.6), (6, -7.2), (9.4, -7.2), (9.6, -5.2), (6, -3)]), sk, sh=(-1, -.8), o=o * .75)
    elif kind == 'rest':   # palm down on the table
        F.shape(m([(-1.5, -4.4), (3.6, -5.8), (9.6, -5.0), (14.8, -1.8), (17.6, 2.4), (16.4, 4.6), (12.4, 4.2), (6.4, 4.8), (-1.5, 4.2)]), sk, sh=(-1.2, -1.6), o=o)
        F.line(m([(16.6, 2.0), (13.6, .2), (11.4, -.4)], False), ln, .8); F.line(m([(14.6, 3.8), (11.8, 2.2), (9.6, 1.9)], False), ln, .8); F.line(m([(4.6, 4.6), (7.4, 2.8), (9.6, 3.6)], False), ln, .8)
    elif kind in ('point', 'press', 'drum', 'hold'):   # finger out, finger down, fingers drumming, holding chopsticks
        P = [m([(-1.5, -4.6), (3, -5.8), (8, -5.2), (10.6, -1.6), (10.4, 2.4), (8.4, 5.6), (3.4, 5.8), (-1.5, 4.4)])]; f = lambda q, r: [rot(x * (k, k * -thumb), an) + wr for x in limb([V(*t) for t in q], r)]
        if kind == 'point': P += f([(6, -3.0), (13, -3.4), (19.6, -3.0)], [2.8, 2.5, 2.0])
        if kind == 'press': P += f([(6, -3.0), (13.6, -2.4), (17.6, 4.4)], [2.8, 2.6, 2.1])
        if kind == 'hold': P += f([(5, -3.2), (12.4, -2.6)], [2.8, 2.3])
        if kind == 'drum': P = [m([(-1.5, -4.6), (4, -6.2), (9.6, -5.0), (11, -1), (8, 2.6), (3, 4.2), (-1.5, 4.2)])] + f([(6, 1.6), (11.4, 2.6), (12.4, 7.4)], [2.6, 2.4, 1.9]) + f([(8, -.8), (15.0, .2), (16.4, 6.4)], [2.7, 2.4, 1.9]) + f([(8, -3.0), (15.6, -4.6), (20.4, -2.2)], [2.7, 2.4, 1.9])
        F.shape(P, sk, sh=(-1.4, -1.4), o=o, glow=.06)
        if kind == 'drum': F.line(m([(9.6, 1.0), (12.6, 1.4), (13.6, 4.6)], False), ln, .8); F.line(m([(10, -1.6), (15, -2.0), (17.2, 1.2)], False), ln, .8)
        else:
            for y in (.2, 3.0): F.line(m([(10.6, y), (7.2, y + .1)], False), ln, .8)
            F.line(m([(11.4, -.6), (7.6, -.5)], False), ln, .8); F.shape(m([(2, -3.6), (5.6, -4.4), (8.6, -2.2), (7.6, .2), (3.6, -.4)]), sk, sh=(-1, -.8), o=o * .7)
    elif kind == 'thumb':
        F.shape(m([(-1.5, -4.6), (3, -5.8), (8, -5.6), (10.8, -3.0), (11.2, 1.6), (9, 5.2), (3.6, 5.6), (-1.5, 4.4)]), sk, sh=(-1.6, -1.4), o=o)
        F.shape(rot(cap(V(3.6, -4), V(4.8, -12.4), 2.9 * k, 2.5 * k) * (k, k * -thumb), an) + wr, sk, sh=(-1, -.8), o=o); F.fill(m([(.8, -4.4), (6.4, -4.8), (7, -1), (1, -1)]), sk)
        for y in (-1.6, 1.0, 3.4): F.line(m([(11.0, y), (7.4, y)], False), ln, .8)
def arm(F, A, sp, far, torso=None, hk='relax', item=None, itemover=None, thumb=-1):
    o0, el, wr, an = A; o = F.o; T = sp['top']; q = lambda c: dim(c, .86) if far else C(c); sk = dim(sp['skin'], .92) if far else C(sp['skin']); col = q(T['col']); sl = T.get('sleeve', 'short'); g = sp.get('armw', 1.0); hs = sp.get('hand', 1.0)
    if torso is not None: clip(F, torso, lambda F: F.fill([x + V(3.2, 2.6) for x in limb([o0, el, wr], [9 * g, 8 * g, 6 * g])], INK, .16))
    if sl == 'short':
        e = o0 + (el - o0) * T.get('slen', .70); F.shape(limb([o0 + (el - o0) * .4, el, el + (wr - el) * .35, wr], [6.8 * g, 6.3 * g, 6.4 * g, 4.7 * g]), sk, sh=(-1.9, -1.2), o=o)
        if item: item(F, A)
        hand(F, A, sk, hk, far, thumb, hs)
        polys = limb([o0, o0 + (el - o0) * .3, e], [9.4 * g, 10.2 * g, 10.0 * g], flat=True)
    else:
        if item: item(F, A)
        hand(F, A, sk, hk, far, thumb, hs); u = (wr - el) / max(1e-6, math.hypot(*(wr - el)))
        polys = limb([o0, o0 + (el - o0) * .4, el, el + (wr - el) * .5, wr - u * 1], [9.8 * g, 9.8 * g, 8.6 * g, 7.8 * g, 6.8 * g] if sl == 'long' else [9.4 * g, 9.2 * g, 8.6 * g, 8.8 * g, 9.6 * g], flat=True)
    def more(F):
        d = (wr - el) / max(1e-6, math.hypot(*(wr - el))); n = V(-d[1], d[0]); u = (el - o0) / max(1e-6, math.hypot(*(el - o0))); m = V(-u[1], u[0])
        if 'amore' in T: T['amore'](F, A, far)
        if sl == 'short': e = o0 + (el - o0) * T.get('slen', .70); F.line([e - u * 2.4 - m * 11 * g, e - u * 1.5, e - u * 2.4 + m * 11 * g], mix(INK, col, .5), .75, .8)
        elif sl == 'long':
            c = wr - d * 5.4; F.fill([np.array([c - n * 9, c + n * 9, c + n * 9 + d * 9, c - n * 9 + d * 9])], q(T['cuff'])) if 'cuff' in T else None; F.line([c - n * 9 * g, c + d * .7, c + n * 9 * g], INK, .9)
        if sl != 'short':
            b = abs((math.atan2(d[1], d[0]) - math.atan2(u[1], u[0]) + math.pi) % (2 * math.pi) - math.pi)
            if b > .5: s_ = 1 if (d @ m) > 0 else -1; F.line([el + m * s_ * 8.6 * g - u * .5, el + m * s_ * 3.0 * g + u * .6, el + m * s_ * -1 * g + u * .2], INK, .85, min(1, b))
    F.shape(polys, col, dark=q(T['dark']) if 'dark' in T else None, light=q(T['light']) if 'light' in T else None, sh=(-2.6, -1.4), o=o, more=more, glow=.12, open_=None if torso is None else (ell(*(o0 + V(1.2, -5.0) * g), 12.5 * g, 9.4 * g), torso))
    if itemover: itemover(F, A)
def skirt(F, p, sp):
    P = sp['pants']; pts = []; k = P.get('len', .74)
    for L in (p.far, p.near): h, kn = L[0], L[1]; pts.append(h + (kn - h) * k)
    lag = (p.lag(1.2) - p.bob); a, b = min(pts, key=lambda v: v[0]), max(pts, key=lambda v: v[0]); wl, wr = p.at((-15.6, -13)), p.at((16.4, -13)); l = a + V(-15 - .3 * lag, 1.5 + lag * .5); r = b + V(15 + .5 * lag, 1.5 + lag * .5); mid = (l + r) / 2 + V(0, 3.4)
    q = cr([wl, p.at((0, -14)), wr, (wr + r) / 2 + V(1.6, -1), r, mid + (r - mid) * .5 + V(0, .9), mid, mid + (l - mid) * .5 + V(0, .9), l, (wl + l) / 2 + V(-1.6, -1)], t=.12)
    def more(F):
        for t in (.16, .34, .52, .70, .87): e = l + (r - l) * t + V(0, 3.4 * (1 - abs(2 * t - 1))); F.line([wl + (wr - wl) * t + V(0, 4), e], mix(INK, P['col'], .3), .8, .8)
        F.line([l + V(-2, -3), mid + V(0, -3), r + V(2, -3)], P.get('trim', mix(P['col'], '#ffffff', .3)), 1.3, .9)
    F.shape(q, P['col'], light=P.get('light'), sh=(-3.4, -1.6), o=F.o, more=more)
def arm_part(F, A, sp, part, torso=None, hk='open', item_over=None, thumb=-1):
    """near arm cut at the elbow: 'upper' or 'fore'. Round on round, so the forearm can turn around the elbow without a gap"""
    o0, el, wr, an = A; o = F.o; T = sp['top']; sk, col = C(sp['skin']), C(T['col']); sl = T.get('sleeve', 'short'); g, hs = sp.get('armw', 1.0), sp.get('hand', 1.0); long_ = sl != 'short'; r = (8.6 if long_ else 6.3) * g; joint = ell(*el, r + 1.9); base = col if long_ else sk; kw = dict(dark=C(T['dark']) if 'dark' in T else None, light=C(T['light']) if 'light' in T else None) if long_ else {}; stripes = (lambda F: T['amore'](F, A, 0)) if 'amore' in T else None
    grow = None if torso is None else (ell(*(o0 + V(1.2, -5.0) * g), 12.5 * g, 9.4 * g), torso); d = (wr - el) / math.hypot(*(wr - el)); u = (el - o0) / math.hypot(*(el - o0)); m = V(-u[1], u[0])
    if part == 'upper':
        if long_: F.shape(limb([o0, o0 + (el - o0) * .4, el], [9.8 * g, 9.8 * g, r] if sl == 'long' else [9.4 * g, 9.2 * g, r]), col, sh=(-2.6, -1.4), o=o, more=stripes, glow=.12, open_=grow, **kw)
        else:
            F.shape(limb([o0 + (el - o0) * .4, el], [6.8 * g, r]), sk, sh=(-1.9, -1.2), o=o); e = o0 + (el - o0) * T.get('slen', .70)
            F.shape(limb([o0, o0 + (el - o0) * .3, e], [9.4 * g, 10.2 * g, 10.0 * g], flat=True), col, dark=C(T['dark']) if 'dark' in T else None, light=C(T['light']) if 'light' in T else None, sh=(-2.6, -1.4), o=o, glow=.12, open_=grow, more=lambda F: (stripes(F) if stripes else None, F.line([e - u * 2.4 - m * 11 * g, e - u * 1.5, e - u * 2.4 + m * 11 * g], mix(INK, col, .5), .75, .8)))
        return
    if not long_: F.shape(limb([el, el + (wr - el) * .35, wr], [r, 6.4 * g, 4.7 * g]), sk, sh=(-1.9, -1.2), o=o, open_=(joint, [joint])); hand(F, A, sk, hk, 0, thumb, hs)
    else:
        hand(F, A, sk, hk, 0, thumb, hs); n = V(-d[1], d[0])
        def more(F):
            stripes(F) if stripes else None
            if sl == 'long': c = wr - d * 5.4; F.fill([np.array([c - n * 9, c + n * 9, c + n * 9 + d * 9, c - n * 9 + d * 9])], C(T['cuff'])) if 'cuff' in T else None; F.line([c - n * 9 * g, c + d * .7, c + n * 9 * g], INK, .9)
        F.shape(limb([el, el + (wr - el) * .5, wr - d], [r, 7.8 * g, 6.8 * g] if sl == 'long' else [r, 8.8 * g, 9.6 * g], flat=True), col, sh=(-2.6, -1.4), o=o, more=more, glow=.12, open_=(joint, [joint]), **kw)
    if item_over: item_over(F, A)
# ---------------------------------------------------------------- tops
TORSO = {'shirt': [(-2, -64), (-10, -61), (-16.6, -55), (-19.6, -44), (-20.2, -28), (-19.4, -12), (-19, -2), (-10, 1), (4, 2.2), (15, .6), (19, -3), (19.6, -16), (20, -30), (20.8, -42), (19.4, -52), (15, -58.5), (9, -62)],
         'jacket': [(-2, -65), (-11, -62), (-18, -55), (-21, -44), (-22, -28), (-21.5, -10), (-20, 1), (-18, 5), (-6, 7), (8, 7), (18, 5), (20, 1), (22, -12), (22, -30), (22, -42), (20, -53), (15, -60), (9, -63)],
         'woman': [(-2, -63), (-9, -60.5), (-15, -55), (-17.4, -45), (-16.6, -32), (-16.4, -20), (-18.6, -6), (-19.4, 1), (-8, 4), (6, 4.6), (16, 2.6), (19.4, -1), (17.6, -14), (17.0, -24), (19.4, -35), (19.6, -43), (17.4, -52), (13, -58), (8, -61)],
         'baba': [(-2, -63), (-9, -61), (-15, -55), (-17.6, -45), (-17, -30), (-18.6, -14), (-21, 4), (-22, 12), (-10, 15), (6, 15.6), (18, 13.4), (21.6, 9), (19.4, -8), (18.4, -22), (19.6, -36), (19.4, -45), (17.4, -53), (13, -59), (8, -62)],
         'kid': [(-2, -61), (-10, -58), (-16, -52), (-19, -42), (-20, -24), (-21, -6), (-20.4, 2), (-8, 5), (6, 5.4), (18, 3), (21, -2), (20.6, -20), (20.4, -38), (18, -50), (13, -56), (8, -59)]}
def neck(F, p, sp):
    n = p.neck; a = p.lean * .5; F.shape([rot(np.array(q, float), a) + n for q in (cr([(-8, -13), (0, -14), (8, -13), (8, 4), (10, 12), (0, 16), (-10, 12), (-8.6, 4)]),)], dim(sp['skin'], .86), sh=(-3, 2), o=F.o, dark=dim(sp['skin'], .74), glow=0)
def torso(F, p, sp, lag=None):
    T = sp['top']; gx, gb = sp.get('wide', 1.0), sp.get('belly', 0); t = np.array(TORSO[T.get('cut', 'shirt')], float); hemw = np.clip((t[:, 1] + 20) / 20, 0, 1.3); by = np.exp(-((t[:, 1] + 17) / 17) ** 2) * (t[:, 0] > 0)
    t[:, 0] = t[:, 0] * gx + by * gb + hemw * (T.get('swing', 1.4) * (p.lag(1.2) - p.bob) * .35 - p.tw * .6); t[:, 1] += hemw * (p.lag(1.0) - p.bob) * .28; t[:, 1] = np.where(t[:, 1] < -30, t[:, 1] - (p.T - 66), t[:, 1])
    polys = [p.at(cr(t))]; col = C(T['col'])
    def more(F):
        if 'more' in T: T['more'](F, p)
        F.line(p.at([(-14 * gx, -9), (-6 * gx, -6.6), (1, -8)]), mix(INK, col, .3), .8, .55); F.line(p.at([(13 * gx, -13), (17 * gx, -15)]), mix(INK, col, .3), .8, .5)
    F.shape(polys, col, dark=C(T['dark']) if 'dark' in T else None, light=C(T['light']) if 'light' in T else None, sh=(-4.2, -2.4), o=F.o, more=more); return polys
def collar(F, p, col, tie=None, o=None, open_=0, tiecol2=None, sw=0):
    o = (o or F.o) * .8; T = p.T; at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - T))
    if tie:
        F.shape(at(cr([(5, -54), (10, -54.5), (9.4, -49), (12 + sw, -20), (8.6 + sw, -13.5), (4.6 + sw, -20), (5.6, -49)], t=.08)), tie, sh=(-2, -1), o=o); F.shape(at(cr([(4.4, -57), (10.6, -57.4), (9.6, -50.4), (5.6, -50)], t=.1)), tie, sh=(-1.5, -1), o=o)
    F.shape(at(cr([(9, -63), (15, -60.4), (15.4, -52.6), (11.4, -51), (7.8, -56.6)], t=.09)), dim(col, .94), sh=(-1.5, -1), o=o); F.shape(at(cr([(-4.6, -64.4), (3, -61), (7.6, -56.8), (3.0, -49.6), (-3.6, -54), (-8.4, -60)], t=.09)), col, sh=(-1.8, -1.4), o=o)
def round_neck(F, p, col, skin, w=1.0):
    at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T)); q = cr([(-5.4 * w, -65), (3, -67), (12.4 * w, -64.4), (11 * w, -57.6), (5, -54.4), (-2.6 * w, -58)]); F.fill(at(q), dim(skin, .86)); F.line(at(cr([(-6.6 * w, -61.6), (-2.8 * w, -56.4), (4.8, -52.8), (11.2 * w, -56), (13 * w, -60.6)], False)), INK, 3.6 * F.o / 1.25); F.line(at(cr([(-6.6 * w, -61.6), (-2.8 * w, -56.4), (4.8, -52.8), (11.2 * w, -56), (13 * w, -60.6)], False)), col, 1.7 * F.o / 1.25)
# ---------------------------------------------------------------- the whole person, back to front
def person(F, p, sp):
    F.o = sp.get('o', 1.25) / sp.get('u', 1.0); F.swing = -(p.lag(1.4) - p.bob) * .045; F.cane = getattr(p, 'cane', None); F.pocket = mix(sp['pants']['col'], '#ffffff', .10); hk = getattr(p, 'hands', sp.get('hands', ('relax', 'relax'))); it = getattr(p, 'items', sp.get('items', {}))
    if 'back' in sp: sp['back'](F, p, sp)
    if not getattr(p, 'fararm_front', 0) and not getattr(p, 'no_far', 0): arm(F, p.arms[1], sp, 1, None, hk[1], it.get('far'), it.get('far_over'), thumb=getattr(p, 'thumbs', (-1, -1))[1])
    leg(F, p, p.far, sp, 1); 
    if 'midleg' in sp: sp['midleg'](F, p, sp)
    leg(F, p, p.near, sp, 0)
    if 'skirt' in sp: sp['skirt'](F, p, sp)
    neck(F, p, sp); t = torso(F, p, sp)
    if 'front' in sp: sp['front'](F, p, sp, t)
    if getattr(p, 'fararm_front', 0): arm(F, p.arms[1], sp, 1, None, hk[1], it.get('far'), it.get('far_over'), thumb=getattr(p, 'thumbs', (-1, -1))[1])
    if 'mid' in sp: sp['mid'](F, p, sp, t)
    p.torso = t
    if not getattr(p, 'no_near', 0): arm(F, p.arms[0], sp, 0, t, hk[0], it.get('near'), it.get('near_over'), thumb=getattr(p, 'thumbs', (-1, -1))[0])
    if 'over' in sp: sp['over'](F, p, sp, t)
