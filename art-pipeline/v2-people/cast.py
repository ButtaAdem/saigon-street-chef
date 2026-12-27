"""Who wears what and how each one moves."""
from wear import *
def pack_big(col, dark, roll=None, pocket=None, big=1.0, lagd=1.0, swing=1.0, charm=None, strap=None):
    """backpack behind the chest, a little late on every bounce"""
    def back(F, p, sp):
        dy = (p.lag(lagd) - p.bob) * swing + p.air * -.0; an = (p.lag(lagd + .6) - p.bob) * .009 * swing; at = lambda t: p.at(rot(np.asarray(t, float) * (big, big) + V(0, (1 - big) * -34 + dy) + V(0, 66 - p.T), an, (-12, -56)))
        o = F.o
        if roll: F.shape(at(cr([(-13, -72), (-34, -71), (-37, -64), (-34, -57), (-13, -58)])), roll, sh=(-1, -2.6), o=o)
        F.shape(at(cr([(-10, -60), (-22, -61), (-31, -57), (-36, -44), (-38, -24), (-36, -9), (-28, -4), (-12, -5)])), col, sh=(-4, -3), o=o)
        F.line(at(cr([(-33, -47), (-24, -45), (-14, -46)], False)), mix(INK, col, .2), .9)
        F.shape(at(cr([(-38.5, -29), (-30, -30), (-22, -29), (-21, -12), (-25, -8), (-34, -8.6), (-38.6, -13)], t=.1)), pocket or mix(col, '#ffffff', .06), sh=(-2.4, -2), o=o * .85); F.line(at(cr([(-38, -23.5), (-30, -24.4), (-22, -23.6)], False)), mix(INK, col, .2), .85)
        if roll: F.shape(at(ell(-30, -65, 8.2, 8.0)), mix(roll, '#ffffff', .06), sh=(-1.6, -1.6), o=o); F.line(at(ell(-30, -65, 4.6)), INK, .8, smooth=False); F.line(at(ell(-30, -65, 1.8)), INK, .8, smooth=False)
        if charm: charm(F, at)
    def mid(F, p, sp, t):
        o = F.o; at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T)); c = strap or dim(col, .92)
        for w, k in ((5.4 + 2 * o * .8, INK), (5.4, c)): F.line(at(cr([(-9.6, -61), (-3.0, -56), (.6, -46), (-1.6, -34), (-8, -24), (-17.4, -15)], False)), k, w, smooth=False)
        F.line(at(cr([(-8.4, -59.6), (-2.6, -54.6), (-.4, -46), (-2.4, -35)], False)), mix(c, '#ffffff', .25), 1.0, .5, smooth=False)
    return back, mid
SHOE = dict(kind='sneaker', col='#a9a6a2', sole='#efece6'); NAVY = dict(kind='long', col='#2f3a51', light='#3d4a63', dark='#212b3f')
CAST = {}
# ---- student: bouncy, the backpack jumps
b, m = pack_big('#3f506c', None, swing=1.8, lagd=1.3)
CAST['student'] = dict(skin='#f0b083', pants=NAVY, shoe=SHOE, top=dict(cut='shirt', col='#f7f3ec', dark='#d3d2d8', sleeve='short'), back=b, front=lambda F, p, sp, t: collar(F, p, '#fbf8f2', '#93453d', sw=(p.lag(1.4) - p.bob) * .7), mid=m,
    walk=dict(S=50, bob=[.2, 4.0, -.6, -4.8] * 2, A=.50, e0=.30, eA=.42, lean=.035, up=[0, 0, 0, 0, 0, 5, 9.5, 8.5], pitch=[24, 0, 0, -12, -46, -60, -26, 14], nod=.035, twist=3.2))
# ---- office: quick short steps, arm up to see the watch
def watch(F, A):
    el, wr = A[1], A[2]; d = (wr - el) / math.hypot(*(wr - el)); n = V(-d[1], d[0]); c = wr - d * .6; F.line([c - n * 5.6, c + n * 5.6], INK, 5.4, smooth=False); F.line([c - n * 5.2, c + n * 5.2], '#5a3a2c', 3.2, smooth=False); F.shape(ell(*(c - n * .6), 3.7), '#f6f1e2', sh=(-.6, -.6), o=1.0, glow=0); F.line([c - n * .6, c - n * .6 + V(0, -2.2)], INK, .7); F.line([c - n * .6, c - n * .6 + V(1.4, .6)], INK, .7)
def office_mod(p):
    q = p.i; u = max(0, math.cos(2 * math.pi * (q - 4.4) / 8)); o = p.arms[0][0]; low = bend(o, -.30 + .25 * u, 1.05, p.w['arm']); w = p.at((17 + 2 * u, -37 - 9 * u)); wr = low[2] * (1 - u) + w * u if 0 else low[2] + (w - low[2]) * u; p.arms[0] = reach(o, wr, p.w['arm']); p.turn += .10 * u
CAST['office'] = dict(skin='#eba877', pants=NAVY, shoe=SHOE, top=dict(cut='shirt', col='#dfe3ee', dark='#b4bccd', sleeve='long'), front=lambda F, p, sp, t: collar(F, p, '#e6e9f2', '#3a3848', sw=(p.lag(1.4) - p.bob) * 1.0 - 1), mod=office_mod, items=dict(near_over=watch),
    walk=dict(S=36, bob=[.2, 2.0, .2, -1.8] * 2, A=.34, a0=(-.10, -.20), e0=(.95, .62), eA=(.35, .40), lean=.12, leanb=.006, pitch=[14, 0, 0, -8, -34, -46, -16, 8], up=[0, 0, 0, 0, 0, 2, 4.5, 4], twist=2.8, turn=-.02))
# ---- driver: relaxed, leans back, long easy steps
def jacket(F, p):
    F.line(p.at([(9, -60), (11, -40), (11.4, -16), (10, 7)]), INK, 1.0); F.fill([p.at(np.array([(-26, -1.6), (0, .8), (26, -1.8), (26, 12), (-26, 12)]))], '#28452f'); F.line(p.at([(-24, -1.4), (0, 1.0), (24, -1.6)]), INK, .9); F.line(p.at([(-10, -20), (-3.4, -10)]), INK, 3.0); F.line(p.at([(-10, -20), (-3.4, -10)]), '#7fae7c', 1.2); F.line(p.at([(12.6, -56), (14.6, -40), (15, -16)]), '#2f5a3a', .9, .7)
def stripe(col='#bfe0a4', w=2.6):
    def f(F, A, far):
        o, el, wr, _ = A; u = (el - o) / math.hypot(*(el - o)); d = (wr - el) / math.hypot(*(wr - el)); m, n = V(-u[1], u[0]), V(-d[1], d[0]); F.line([o + V(0, -9) if u[1] > .1 else o - u * 9 + m * 1.5, o + m * 1.5 + u * 6, el + (m + n) * .8, wr + n * 1.2], dim(col, .85) if far else col, w)
    return f
def jcollar(F, p, sp, t):
    at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T)); o = F.o * .85
    F.shape(at(cr([(8, -64), (15, -62), (16, -54), (12, -51.4), (8.6, -56)], t=.1)), '#2f4436', sh=(-1.5, -1), o=o); F.shape(at(cr([(-6.6, -65.6), (2, -62.6), (8.6, -56.4), (5, -49.8), (-3, -53.6), (-9.6, -59)], t=.1)), '#33493a', sh=(-1.8, -1.4), o=o)
CAST['driver'] = dict(skin='#eaa67a', pants=dict(kind='long', col='#5c5b61', light='#6d6c73', dark='#434248'), shoe=dict(kind='sneaker', col='#6f5a4a', sole='#a8937c'), top=dict(cut='jacket', col='#3f7a4b', dark='#2c5a38', light='#4f8f59', sleeve='long', cuff='#2b4a33', amore=stripe(), more=jacket), front=jcollar,
    walk=dict(S=52, bob=[.6, 2.8, .4, -1.8] * 2, A=.36, a0=-.04, e0=.16, eA=.22, lean=-.045, leanb=.016, armlag=.7, handlag=1.4, twist=2.2, turn=.02, nod=.03))
# ---- tourist: loose, the camera swings on its strap
def cam(F, p, sw=None):
    if getattr(p, 'nocam', 0): return
    o = F.o; sw = getattr(p, 'camsw', None) if sw is None else sw; sw = (p.lag(1.6) - p.bob) * .05 - math.cos(2 * math.pi * (p.i - 1.2) / 4) * .10 if sw is None else sw; top = p.at((6, -57)); c = top + rot(V(3, 31 + (p.lag(1.0) - p.bob) * .5), -sw); a = -sw * 1.6
    for w, k in ((1.7 + 1.6 * o * .7, INK), (1.7, '#3a3b42')): F.line([p.at((-4.4, -62)), top + V(-5, 14), c + rot(V(-7.4, -5), a)], k, w); F.line([p.at((13.4, -61)), top + V(9.6, 14), c + rot(V(7.4, -5), a)], k, w)
    if getattr(p, 'nocam', 0): return
    cam_at(F, c, a)
def cam_at(F, c, a):
    o = F.o; r = lambda t: rot(np.asarray(t, float), a) + c
    F.shape(r(cr([(-10, -5.4), (-4, -5.6), (-3, -8), (3.6, -8), (4.6, -5.6), (10, -5.4), (10.4, 5.6), (-10.4, 5.6)], t=.06)), '#45464d', sh=(-1.8, -1.6), light='#5d5f68', o=o); F.shape(r(ell(.6, .4, 5.0)), '#2b2c33', sh=(-1, -1), o=o * .8); F.fill(r(ell(.6, .4, 3.0)), '#4c7f9e'); F.fill(r(ell(-.4, -.8, 1.0)), '#ffffff'); F.fill(r(ell(7.4, -3, 1.0)), '#e9d9a0')
def cargo(F, p, h, kn, far):
    if far: return
    u = (kn - h) / math.hypot(*(kn - h)); n = V(-u[1], u[0]); c = h + u * 17 + n * 2.0; F.shape(np.array([c - n * 5.4 - u * 5, c + n * 5.4 - u * 5, c + n * 5.4 + u * 6, c - n * 5.4 + u * 6]), F.pocket, o=.7, sh=(-1.4, -1.2)); F.line([c - n * 5.4 - u * 1.6, c + n * 5.4 - u * 1.6], INK, .7)
b, m = pack_big('#96703f', None, roll='#3f7480', pocket='#b08a55', swing=1.3, lagd=1.2, strap='#7e6440')
CAST['tourist'] = dict(skin='#f9bd9b', pants=dict(kind='short', col='#a08a61', light='#b29c72', more=cargo), shoe=dict(kind='sneaker', col='#7a5740', sole='#c9a98c', sock='#b9b9c6', sockh=10), top=dict(cut='shirt', col='#4b87a3', dark='#356679', light='#5d9ab5', sleeve='short', slen=.74), back=b, front=lambda F, p, sp, t: round_neck(F, p, '#417992', sp['skin']), mid=lambda F, p, sp, t, m=m: (m(F, p, sp, t), cam(F, p)),
    walk=dict(S=50, bob=[.4, 3.2, .2, -2.8] * 2, A=.46, e0=.16, eA=.36, lean=.015, leanb=.02, armlag=.8, handlag=1.7, twist=3.4, sway=[-.6, .8, .8, -.8] * 2, nod=.03, turn=-.02))

# ---- mom: steady, the hand in front stays low for the kid. Kid: skips along in front of her, same loop
JEANS = dict(kind='long', col='#50688a', light='#5f7a9d', dark='#3d4f6b', hem=-8, r=[14.4, 13, 11, 10.2, 10.0], seam=1)
FLAT = dict(kind='flat', col='#97695a')
HOLD = (38, -93)     # where the two hands meet, from mom's ground point
def mom_mod(p): p.arms[1] = reach(p.arms[1][0], V(*HOLD) + V(-4, -5), p.w['arm'], h=.95)
CAST['mom'] = dict(skin='#f3ad80', wide=.98, armw=.88, hand=.92, pants=JEANS, shoe=FLAT, top=dict(cut='woman', col='#d06a60', dark='#a94e49', light='#dc7d70', sleeve='short', slen=.80), front=lambda F, p, sp, t: round_neck(F, p, '#c96259', sp['skin'], .95), mod=mom_mod, hands=('relax', 'fist'), fps=10,
    walk=dict(S=44, hip=86, bob=[.3, 2.0, .1, -1.6] * 2, A=.34, e0=.20, eA=.24, lean=.02, twist=2.0, hx=3.6, sx=(-8, 12), sy=-51, neck=(4, 2.2), nod=.016, pitch=[16, 0, 0, -8, -38, -52, -20, 10], up=[0, 0, 0, 0, 0, 2.5, 5.5, 5]))
KU = .635
def kid_mod(p): p.arms[0] = reach(p.arms[0][0], V(-26, -93) / KU + V(5, 6), p.w['arm'], 1, h=-2.3)
CAST['kid'] = dict(u=KU, flip=1, wide=1.12, armw=1.0, hand=1.12, skin='#eeab7e', pants=dict(kind='short', col='#4b7370', light='#5b8682', w=1.12, len=.92), shoe=dict(kind='sneaker', col='#6f9079', sole='#f0ead8', sock='#f1ece4', sockh=13), top=dict(cut='kid', col='#f0b040', dark='#c98a2e', light='#f8c45e', sleeve='short', slen=.84), front=lambda F, p, sp, t: round_neck(F, p, '#e6a236', sp['skin'], .95), mod=kid_mod, hands=('fist', 'relax'), fps=10,
    walk=dict(S=44 / KU, T=64, neck=(1, None), hip=84, L=(38, 38), arm=(25, 23), sx=(-10, 12), sy=-48, bob=[3.4, -.6, -2.4, .8] * 2, air=[0, 0, 11, 1.5] * 2, carry=1.0, planted=[1, 1, 0, 1, 1, 0, 0, 0], fx=[.20, -.05, -.15, -.03, -.28, -.30, .10, .30], pitch=[4, -20, -44, -8, -36, -50, -6, 6], up=[0, 0, 1, 0, 0, 9, 27, 17], A=.75, a0=.2, e0=.5, eA=.35, lean=.05, leanb=.02, twist=3, nod=.03))
# ---- auntie: calm, hips sway a little
CAST['auntie_c'] = dict(skin='#eeb088', wide=1.03, armw=.92, hand=.92, pants=dict(JEANS, col='#4f4b58', light='#5f5b6a', dark='#3a3742', seam=0), shoe=FLAT, top=dict(cut='woman', col='#a676b0', dark='#80588c', light='#b78ac0', sleeve='short', slen=.82), front=lambda F, p, sp, t: round_neck(F, p, '#9c6ba6', sp['skin'], .95), fps=10,
    walk=dict(S=36, hip=85, L=(38.8, 38.8), bob=[.2, 2.0, .2, -1.4] * 2, sway=[-1, .4, 1.2, .2, 1, -.4, -1.2, -.2], A=.30, e0=.34, eA=.20, lean=.04, twist=2.2, hx=3.8, sx=(-8, 12), sy=-51, neck=(4, 2.2), nod=.02, armlag=.6, handlag=1.3, pitch=[12, 0, 0, -8, -32, -46, -16, 8], up=[0, 0, 0, 0, 0, 2, 4, 4]))
# ================================================================ the six regulars
# ---- Be Na: a hop on every second step, big pink backpack
def bear(F, at):
    o = F.o * .8
    for x, y in ((-41.5, -18), (-34.5, -18)): F.shape(at(ell(x, y, 2.2)), '#c98d57', o=o, glow=0)
    F.shape(at(ell(-38, -14.6, 4.6, 4.2)), '#d79c64', sh=(-.8, -.8), o=o, glow=0); F.shape(at(ell(-38, -7.6, 3.6, 4.2)), '#d79c64', sh=(-.8, -.8), o=o, glow=0); F.fill(at(ell(-38, -13.4, 2.0, 1.5)), '#f6dcb8'); [F.fill(at(ell(x, -15.4, .7)), INK) for x in (-39.8, -36.2)]
b, m = pack_big('#e8748f', None, big=1.16, swing=2.3, lagd=1.2, pocket='#f39bb0', charm=bear, strap='#cf5a78'); NU = .74
def pinafore(F, p):
    c = '#34496f'
    for q in ([(-13, -64), (-8, -64), (-6, -8), (-15, -8)], [(11, -64), (15.6, -64), (19, -8), (12, -8)]): F.fill([p.at(np.array(q, float) + V(0, 66 - p.T))], c); F.line(p.at(np.array(q[1:3], float) + V(0, 66 - p.T)), INK, .9); F.line(p.at(np.array([q[0], q[3]], float) + V(0, 66 - p.T)), INK, .9)
    F.fill([p.at(np.array([(-24, -24), (24, -24), (24, 12), (-24, 12)], float))], c); F.line(p.at([(-24, -24), (0, -22.6), (24, -24)]), INK, .9)
CAST['na'] = dict(u=NU, wide=.92, armw=.88, hand=1.04, skin='#f4b88d', pants=dict(kind='skirt', col='#34496f', light='#43598a', trim='#f3efe6', w=.98), shoe=dict(kind='maryjane', col='#c8413f', sock='#f7f3ec', sockh=13), top=dict(cut='shirt', col='#fbf7ef', dark='#d6d4dc', sleeve='short', slen=.62, more=pinafore), back=b, mid=m, skirt=skirt, front=lambda F, p, sp, t: collar(F, p, '#fffdf8'), fps=10,
    walk=dict(S=52, T=64, neck=(2, None), hip=84, L=(38.2, 38.2), arm=(25, 23), sy=-49, bob=[1.6, 2.6, -.4, -2.6, 1.8, 0, -2.4, 1.2], air=[0, 0, 0, 0, 0, 0, 13, 2], carry=.9, planted=[1, 1, 1, 1, 1, 0, 0, 0], planted2=[1, 1, 0, 1, 1, 0, 0, 0],
        up=[0, 0, 0, 0, 0, 5, 24, 13], pitch=[14, 0, 0, -9, -40, -54, -10, 8], fx2=[.36, .11, -.02, .02, -.24, -.42, -.02, .36], pitch2=[10, -16, -46, -6, -34, -54, -22, 10], up2=[0, 0, 1, 0, 0, 5, 9, 8], A=.60, e0=.5, eA=.4, lean=.04, twist=3.0, nod=.03))
# ---- Anh Tuan: easy swagger, open denim jacket
def denim(F, p):
    at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T)); F.fill([p.at(np.array([(3.5, -70), (15.4, -70), (14.6, -40), (16.2, 12), (6.2, 12), (7.4, -40)], float))], '#f6f2ea'); F.fill([p.at(np.array([(10.4, -70), (15.4, -70), (14.6, -40), (16.2, 12), (11.6, 12), (11.4, -40)], float))], '#d5d3da')
    F.line(p.at([(3.6, -62), (7.4, -40), (6.2, 8)]), INK, 1.1); F.line(p.at([(15.2, -62), (14.6, -40), (16.2, 8)]), INK, 1.1); F.line(p.at([(1.6, -56), (5.0, -40), (4.0, 4)]), '#d8a95c', .7, .9); F.fill([p.at(np.array([(-26, -1), (6.4, 1.2), (6.4, 12), (-26, 12)], float))], '#3d5f86'); F.line(p.at([(-24, -1), (6.4, 1.2)]), INK, .8)
    F.line(p.at([(-12, -40), (-2, -39), (-2.4, -29), (-7, -26.6), (-11.8, -29.4), (-12, -40)]), mix(INK, '#4c74a1', .2), .8, smooth=False)
def tcollar(F, p, sp, t):
    round_neck(F, p, '#f6f2ea', sp['skin'], .9); at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T)); o = F.o * .85
    F.shape(at(cr([(10.4, -64), (16.4, -61), (18, -52), (14.4, -46), (12.8, -55)], t=.09)), '#456b97', sh=(-1.5, -1), o=o); F.shape(at(cr([(-6.6, -65.4), (-1, -62.4), (4.6, -54), (3.4, -45), (-4, -50.6), (-9.8, -58.6)], t=.09)), '#5580ae', sh=(-1.8, -1.4), o=o)
CAST['tuan'] = dict(skin='#dd9b6c', pants=dict(kind='long', col='#6b6552', light='#7c7661', dark='#504b3c'), shoe=dict(kind='sneaker', col='#e9e5da', sole='#c9543f'), top=dict(cut='jacket', col='#4c74a1', dark='#365579', light='#5f88b6', sleeve='long', cuff='#3d5f86', more=denim, amore=stripe('#d8a95c', .8)), front=tcollar, fps=9,
    walk=dict(S=52, bob=[.6, 2.8, .4, -2.0] * 2, sway=[-1, .2, .8, .2, 1, .2, -.8, -.2], A=.40, a0=-.06, e0=.26, eA=.26, lean=-.05, leanb=.02, armlag=.8, handlag=1.5, twist=3.2, turn=.03, nod=.035))
# ---- Co Hoa: small quick steps, basket on her arm
def basket(F, A):
    el, wr = A[1], A[2]; t = getattr(F, 'swing', 0); c = el + (wr - el) * .56; o = F.o; m = lambda q: rot(np.asarray(q, float), t) + c
    F.line(m(cr([(-13, 20), (-9, 2), (0, -5.4), (9, 2), (13, 20)], False)), INK, 2.6 + 1.6 * o, smooth=False); F.line(m(cr([(-13, 20), (-9, 2), (0, -5.4), (9, 2), (13, 20)], False)), '#c8924e', 2.6, smooth=False)
    F.shape(m(cr([(6, 19), (12, 4), (17, -3), (20, 0), (15, 12), (12, 20)], t=.14)), '#e2a552', sh=(-1.4, -1), o=o); [F.line(m([(10 + i * 2.6, 8 - i * 4), (13.4 + i * 2.4, 9 - i * 4)]), '#a96d2c', .9) for i in range(3)]
    for x, y, r in ((-10, 14, 5.4), (-4, 11, 5.8), (2.6, 13, 5.2)): F.shape(m(ell(x, y, r, r * .95)), '#6fae4a', sh=(-1.4, -1.4), light='#8cc765', o=o)
    F.shape(m(ell(6.6, 15.4, 4.4)), '#e2543c', sh=(-1.2, -1.2), light='#f07a5c', o=o)
    F.shape(m(cr([(-17, 17), (0, 19), (17, 17), (13.4, 35), (0, 37.4), (-13.4, 35)], t=.1)), '#d9a661', dark='#b17d3f', sh=(-3, -2), o=o, more=lambda F: [F.line(m([(-18, 21.5 + 4.6 * i), (0, 23.6 + 4.6 * i), (18, 21.5 + 4.6 * i)]), '#9a6630', .9, .8) for i in range(3)] + [F.line(m([(x, 17), (x * .8, 38)]), '#9a6630', .8, .6) for x in (-12, -7, -2, 3, 8, 13)])
    F.shape(m(cr([(-18.4, 15.6), (0, 17.6), (18.4, 15.6), (18, 19.6), (0, 21.8), (-18, 19.6)], t=.1)), '#e6b873', sh=(-1, -1), o=o * .9)
def baba(F, p):
    F.line(p.at([(7, -56), (9.6, -30), (8.6, 16)]), INK, .95); [F.fill([p.at(ell(9.9 - abs(y + 26) * .03, y, 1.25))], '#f3e4c4') for y in (-46, -34, -22, -10, 2)]
    c = mix(INK, '#8e5aa6', .25)
    for x in (-13, 12.4): F.line(p.at([(x, -4), (x + 8.4, -3.4), (x + 8.0, 7), (x + .4, 6.4), (x, -4)]), c, .8, smooth=False) if x < 0 else None
def vneck(F, p, col, skin):
    at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T)); F.fill(at(cr([(-5, -66), (3, -68), (12, -65), (7.6, -53.6)], t=.08)), dim(skin, .86)); q = [(-6, -65), (0, -59), (7.4, -53), (10.6, -59), (12.4, -64)]; F.line(at(cr(q, False)), INK, 4.0); F.line(at(cr(q, False)), col, 2.0)
def hoa_mod(p):
    if p.i is not None and not hasattr(p, 'name'): o = p.arms[0][0]; p.arms[0] = reach(o, o + V(23.5, 25.5 + (p.lag(.8) - p.bob) * .5), p.w['arm'])
CAST['hoa'] = dict(skin='#eaa97c', armw=.92, hand=.92, wide=1.02, pants=dict(kind='long', col='#33303c', light='#47434f', dark='#24222b', r=[14, 13.2, 12.4, 12.6, 13.2], hem=-5), shoe=dict(kind='sandal', col='#8a4a35', sole='#b98452'), top=dict(cut='baba', col='#9a63b2', dark='#754789', light='#ad79c3', sleeve='bell', more=baba, swing=2.4), front=lambda F, p, sp, t: vneck(F, p, '#8a55a2', sp['skin']), mod=hoa_mod, items=dict(near_over=basket), hands=('fist', 'relax'), fps=12,
    walk=dict(S=28, hip=84, L=(38.2, 38.2), bob=[.2, 1.7, .2, -1.5] * 2, sway=[-1.2, .3, 1.2, .2, 1.2, -.3, -1.2, -.2], A=.36, a0=-.04, e0=.28, eA=.3, lean=.055, twist=2.6, hx=3.6, sx=(-8, 12), sy=-51, neck=(4, 2.2), nod=.02, pitch=[9, 0, 0, -6, -26, -36, -12, 5], up=[0, 0, 0, 0, 0, 1.6, 3.2, 2.6], armlag=.3))
# ---- Chu Minh: always late. Round belly, tie flies back, briefcase
def minh_tie(F, p, sp, t):
    o = F.o * .8; T = p.T; fl = (p.lag(.7) - p.bob) * .8 + (0 if hasattr(p, 'name') else 1); at = lambda t: p.at(np.asarray(t, float)); w = 1.2 * fl
    a = V(8.6, -50); b_ = V(12.6 - w, -36); c = V(17 - w * 3.2, -19 - abs(w) * 1.4) if not hasattr(p, 'name') else V(17.6, -20); L = [a, b_, c]; n = V(4.4, 1)
    F.shape(at(cr([a - V(2.4, 0), a + V(2.6, 0), b_ + V(3.6, -.6), c + V(5.0, -2), c + V(1.6, 5), c - V(4.6, -1), b_ - V(3.6, -.8)], t=.12)), '#b0413e', light='#c95a50', sh=(-2, -1), o=o); F.line(at([b_ + V(-3, 3), b_ + V(3.6, 0)]), '#f0d9a8', 1.3); F.line(at([b_ * .45 + c * .55 + V(-4, 2.4), b_ * .45 + c * .55 + V(4.4, -1)]), '#f0d9a8', 1.3)
    F.shape(at(cr([(4.8, -56), (11.6, -56.4), (10.8, -49.6), (6.4, -49.4)], t=.1)), '#b0413e', sh=(-1.5, -1), o=o); collar(F, p, '#fffdf6')
    F.shape(at(cr([(-13.4, -38), (-3.4, -37), (-3.6, -26), (-8.4, -23.6), (-13.4, -26)], t=.08)), '#fbf6e8', o=.7, sh=(-1.2, -1)); F.line(at([(-10.6, -42.4), (-10.6, -36)]), '#2f5f9a', 1.5); F.line(at([(-7.4, -41.6), (-7.4, -36)]), '#b0413e', 1.5)
def belt(F, p, h, kn, far, a=None):
    if not far: F.fill([p.at(np.array([(-30, -9), (30, -9), (30, -1.6), (-30, -1.6)], float))], '#4a2f22'); F.line(p.at([(-30, -1.4), (30, -1.4)]), INK, .8)
def case(F, A):
    wr, o = A[2], F.o; t = getattr(F, 'swing', 0) * 1.4; m = lambda q: rot(np.asarray(q, float), t) + wr + 7 * V(math.cos(A[3]), math.sin(A[3])) + V(.5, -2)
    F.line(m([(-5, 9), (-4.4, 3), (4.4, 3), (5, 9)]), INK, 3.4, smooth=False); F.line(m([(-5, 9), (-4.4, 3), (4.4, 3), (5, 9)]), '#6b4128', 1.5, smooth=False)
    F.shape(m(cr([(-17, 8), (17, 8), (18.4, 11), (18, 29), (15.6, 31), (-15.6, 31), (-18, 29), (-18.4, 11)], t=.08)), '#7d4d30', dark='#5c3722', light='#95613f', sh=(-2.4, -2), o=o); F.line(m([(-18, 16.4), (0, 19), (18, 16.4)]), INK, .9); F.shape(m(cr([(-3, 15.4), (3, 15.4), (3, 21.4), (-3, 21.4)], t=.08)), '#e2b554', o=.8, sh=(-.8, -.8))
def minh_mod(p):
    office_mod(p); w = p.w; p.arms[1] = bend(p.arms[1][0], .10 - .16 * math.cos(2 * math.pi * (p.i - .8) / 8) * -1, .16, w['arm'])
CAST['minh'] = dict(skin='#ecaa7c', wide=1.10, belly=5.5, pants=dict(kind='long', col='#7a5e47', light='#8d7058', dark='#5b4535', more=belt), shoe=dict(kind='leather', col='#4b332a'), top=dict(cut='shirt', col='#fbf5e4', dark='#d8cfc0', sleeve='short', slen=.76), front=minh_tie, mod=minh_mod, items=dict(near_over=watch, far=case), hands=('fist', 'fist'), fps=12,
    walk=dict(S=40, bob=[.3, 2.6, .2, -2.4] * 2, A=.36, a0=(-.10, .02), e0=(.95, .2), eA=(.35, .1), lean=.10, leanb=.012, pitch=[16, 0, 0, -8, -36, -50, -18, 8], up=[0, 0, 0, 0, 0, 2.5, 5.5, 5], twist=2.8, turn=-.03, nod=.03))
# ---- Ben: loose tourist, flower shirt, socks in sandals
def flowers(F, at, spots, col='#fff6e4'):
    for x, y, r in spots:
        for k in range(5): a = k * 2 * math.pi / 5 + x; F.fill([at(ell(x + math.cos(a) * r * .62, y + math.sin(a) * r * .62, r * .52, n=12))], col)
        F.fill([at(ell(x, y, r * .34, n=12))], '#f2c14e')
def hawaii(F, p):
    flowers(F, p.at, [(-12, -45, 4.4), (-13.6, -22, 4.6), (-3, -33, 4.0), (-4, -8, 4.4), (15, -30, 4.0), (13.6, -8, 4.2), (2.4, -20, 3.2), (-17, -4, 3.6)]); [F.line(p.at([(x, y), (x + 3.4, y - 3.6)]), '#2f8f6a', 1.7) for x, y in ((-8, -30), (-10, -12), (10, -44), (3, -6), (17, -18), (-17, -34))]
    F.line(p.at([(8, -56), (10.4, -30), (10.6, 4)]), INK, .95); [F.fill([p.at(ell(11, y, 1.2))], '#fff6e4') for y in (-40, -26, -12)]
def hawaii_sleeve(F, A, far): o, el = A[0], A[1]; flowers(F, lambda t: rot(np.asarray(t, float), math.atan2(*(el - o)[::-1]) - math.pi / 2) + o, [(-3.4, 5, 3.8), (4, 13, 3.6)], '#e3d6c8' if far else '#fff6e4')
CAST['ben'] = dict(skin='#f8b091', pants=dict(kind='short', col='#5d7fa3', light='#7092b6', len=.86, more=cargo), shoe=dict(kind='sandal', col='#6d4a35', sole='#a07a55', back=1, sock=None), top=dict(cut='baba', col='#ee8a4a', dark='#c66a35', light='#f6a062', sleeve='short', slen=.80, more=hawaii, amore=hawaii_sleeve, swing=2.2), front=lambda F, p, sp, t: collar(F, p, '#f29455'), mid=lambda F, p, sp, t: cam(F, p), fps=9,
    walk=dict(S=50, bob=[.4, 3.4, .2, -3.0] * 2, A=.48, e0=.18, eA=.40, lean=-.02, leanb=.03, armlag=.9, handlag=1.9, twist=3.8, sway=[-1, .8, 1, -.6, 1, .8, -1, -.6], nod=.04, turn=.0))
# ---- Ong Tu: slow, bent forward, cane goes ahead and stays on its spot
def cane(F, A):
    wr = A[2]; tip_ = F.cane; o = F.o; h = wr + V(3, 0); d = (tip_ - h) / math.hypot(*(tip_ - h)); n = V(-d[1], d[0]); q = cr([tip_, h + d * 12, h + d * 5, h - d * 1.5, h - d * 6.6 - n * .8, h - d * 9.4 - n * 5.4, h - d * 7.8 - n * 10.4, h - d * 3.4 - n * 11.8], False)
    F.line(q, INK, 3.4 + 1.7 * o, smooth=False); F.line(q, '#9c6438', 3.4, smooth=False); F.line(q - V(.8, .2), '#c08a55', 1.0, smooth=False); F.line([tip_, tip_ - d * 3.4], '#3a2f2b', 3.6, smooth=False)
def tu_mod(p):
    q = p.i; S = p.S; tx = [30 - S / 4 * k for k in range(6)] + [30 - S * .55, 30 + 1]; up = [0, 0, 0, 0, 0, 0, 5, 4][q]; p.cane = V(tx[q], -up - 1.5); hx = 25 + (tx[q] - 20) * .30; p.arms[0] = reach(p.arms[0][0], (hx, -74 + p.bob * .5), p.w['arm'], h=.9)
def scarf(F, p, sp, t):
    o = F.o; lag = (p.lag(1.3) - p.bob); at = lambda t: p.at(np.asarray(t, float) + V(0, 66 - p.T))
    def check(c, d, n, a0, a1, w):
        def more(F):
            for k in range(-3, 4): F.line([c + n * k * 4.3 + d * a0, c + n * k * 4.3 + d * a1], '#4a4650', 1.7, .72, smooth=False)
            for k in range(int(a0 / 4.4), int(a1 / 4.4) + 1): F.line([c - n * w + d * k * 4.4, c + n * w + d * k * 4.4], '#4a4650', 1.7, .72, smooth=False)
        return more
    for x, y, l, s_ in ((11.4, -51, 27, .10), (3.0, -51, 31, -.02)): a = s_ - lag * .05; d = V(math.sin(a), math.cos(a)); n = V(d[1], -d[0]); c = at((x, y)); F.shape(np.array([c - n * 4.6, c + n * 4.6, c + n * 5.4 + d * l, c - n * 5.4 + d * l]), '#f4f0e6', sh=(-1.6, -1), o=o, more=check(c, d, n, 0, l, 7)); [F.line([c + n * k + d * l, c + n * k * 1.1 + d * (l + 3)], INK, .9) for k in (-4, -1.4, 1.4, 4)]
    c = at((3, -58)); F.shape(at(cr([(-11, -65), (-4, -61.4), (5, -57.6), (13, -60), (17, -65.4), (18, -58), (12, -50.4), (4, -47.6), (-6, -51), (-13.4, -58)], t=.14)), '#f4f0e6', sh=(-2.4, -1.8), o=o, more=check(c, rot(V(0, 1), p.lean), rot(V(1, 0), p.lean), -14, 14, 20))
CAST['tu'] = dict(skin='#d99a6e', armw=.92, wide=.98, pants=dict(kind='long', col='#5a4a40', light='#6c5b50', dark='#42362e', r=[13.4, 12.8, 11.8, 11.8, 12.0], hem=-4), shoe=dict(kind='sandal', col='#4a342a', sole='#7a5a42'), top=dict(cut='baba', col='#c7a273', dark='#9f7c52', light='#d6b487', sleeve='long', more=baba, swing=1.8), front=scarf, mod=tu_mod, items=dict(near=cane), hands=('fist', 'relax'), fps=7,
    walk=dict(S=24, hip=83, L=(38.4, 38.4), T=62, bob=[.4, 1.8, .3, -1.2] * 2, A=.16, a0=-.30, e0=.55, eA=.10, lean=.20, leanb=.014, neck=(5, None), sy=-49, twist=1.4, nod=.03, turn=-.05, pitch=[7, 0, 0, -5, -22, -30, -10, 4], up=[0, 0, 0, 0, 0, 1.4, 2.4, 2.0]))
# ---------------------------------------------------------------- standing, crouching, hopping on the stool, cheering
UP = dict(hip='up', lean=-.03, near=(-4, 0, 0), far=(9, 0, 0), arms=((-2.35, -.42), (2.05, .55)))
POSES = {
 'stand': dict(hip='up', lean=.0, near=(-5, 0, 0), far=(7, 0, 0), arms=((-.06, .22), (.12, .26))),
 'crouch': dict(hip=17, lean=.26, near=(-3, 0, 0), far=(9, 0, 0), arms=((-.95, .45), (-.55, .4)), turn=-.10),
 'hop': dict(hip=-1.5, lean=.10, near=(3, -26, 21), far=(15, -8, 27), arms=((-1.0, .55), (1.15, .75)), turn=-.06),
 'cheer': UP}
def snapcam(F, A): cam_at(F, A[2] + V(9, -5), 0)
SNAP = dict(POSES['stand'], lean=.05, arms=(('to', (36, -62)), ('to', (54, -61))), hands=('fist', 'fist'), items=dict(near=snapcam), nocam=1, turn=.02)
OWN = {   # each one's own way to stand and cheer
 'student': dict(cheer=dict(UP, near=(-6, 0, 0), far=(8, -30, 0))),
 'office': dict(stand=dict(arms=(('to', (17, -43)), (.10, .20)), turn=.13)),
 'driver': dict(stand=dict(lean=-.03, arms=((-.10, .30), (.12, .24))), cheer=dict(UP, lean=-.04, arms=((-.08, .25), (1.35, .95)), hands=('relax', 'thumb'))),
 'tourist': dict(snap=SNAP), 'ben': dict(snap=SNAP),
 'mom': dict(stand=dict(arms=((-.04, .2), ('to', (34, -12))), hands=('relax', 'fist')), cheer=dict(UP, arms=((-2.35, -.42), ('to', (34, -12))), hands=('open', 'fist'))),
 'kid': dict(stand=dict(arms=(('to', (-36, -58), 1), (.2, .3)), hands=('fist', 'relax')), crouch=dict(hip=15), hop=dict(near=(3, -26, 18), far=(15, -8, 24)), cheer=dict(UP, arms=((-1.95, -.35), (1.70, .45)))),
 'na': dict(crouch=dict(hip=15), hop=dict(near=(3, -26, 18), far=(15, -8, 24)), cheer=dict(UP, near=(-6, 0, 0), far=(4, -45, 14), arms=((-2.1, -.35), (1.80, .45)))),
 'tuan': dict(stand=dict(lean=-.03, arms=((-.10, .30), (.12, .24))), cheer=dict(UP, lean=-.04, arms=((-.08, .25), (1.35, .95)), hands=('relax', 'thumb'))),
 'hoa': dict(stand=dict(arms=(('to', (15, -27)), (.10, .3))), crouch=dict(hip=14, arms=(('to', (17, -27)), (-.5, .4))), hop=dict(arms=(('to', (17, -30)), (1.15, .75)), near=(3, -26, 18), far=(15, -8, 24)), cheer=dict(UP, arms=(('to', (15, -27)), (1.62, .72)), hands=('fist', 'open'))),
 'minh': dict(stand=dict(arms=(('to', (17, -43)), (.10, .16)), turn=.10, hands=('fist', 'fist')), crouch=dict(hands=('fist', 'fist')), hop=dict(hands=('fist', 'fist')), cheer=dict(UP, items=dict(near_over=watch))),
 'tu': dict(stand=dict(lean=.13, arms=(('to', (24, 9)), (-.25, .5)), cane=30), crouch=dict(hip=12, lean=.30, arms=(('to', (26, -4)), (-.5, .5)), cane=32), hop=dict(lean=.14, near=(3, -26, 14), far=(14, -8, 18), arms=(('to', (24, 2)), (1.0, .6)), cane=34, caney=-10), cheer=dict(UP, lean=.04, arms=(('to', (24, 9)), (2.05, .55)), hands=('fist', 'open'), cane=30)),
}
def posed(who, name):
    sp = CAST[who]; k = dict(POSES.get(name, {})); k.update(OWN.get(who, {}).get(name, {})); hands = k.pop('hands', ('open', 'open') if name == 'cheer' else None); items = k.pop('items', None); cs = k.pop('camsw', None); nocam = k.pop('nocam', 0); cn = k.pop('cane', None); cy = k.pop('caney', -1.5); front = k.pop('front_far', 0); th = k.pop('thumbs', None); p = still(sp, **k)
    if hands: p.hands = hands
    if items is not None: p.items = items
    if th: p.thumbs = th
    p.camsw = cs; p.nocam = nocam; p.cane = None if cn is None else V(cn, cy); p.fararm_front = front; p.name = name; return p
