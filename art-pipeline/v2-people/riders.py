"""Make riders.webp and riders.json: people on scooters, dog, tree, pole and three people at the door. 100 units = 1 metre, (0,0) = on the ground in the middle."""
import sys, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import *; from heads import *; import wear, cast; from old7 import path
O1 = 1.45
def sym(p, **k): p = np.asarray(p, float); q = p[::-1] * (-1, 1); return cr(np.vstack([p, q[np.abs(q[:, 0]) > .01]]), **k)
def mir(p): return np.asarray(p, float) * (-1, 1)
def both(fn): fn(1); fn(-1)
def wheel(F, top=-46, w=9.4):
    F.shape(sym([(0, 0), (w * .62, -.4), (w, -5), (w * 1.04, top * .5), (w, top), (0, top - 4)], t=.16), '#3a3842', dark='#25242c', light='#55535f', sh=(-2.6, -1), o=O1); [F.line([(s * w * .8, y), (s * w * .15, y + 2.2)], '#1b1a20', 1.2) for y in (-6, -11, -16, -21, -26) for s in (-1, 1)]
    F.line([(0, -1.6), (0, top)], '#1b1a20', 1.3)
def front_head(F, y, skin, face_kw, mood, hair):
    """face straight to the camera"""
    F.shape(sym([(0, y - 40), (13, -38 + y), (20.4, y - 28), (20.8, y - 16), (17.4, y - 5), (9, y + 1.6), (0, y + 3.2)], t=.17), skin, sh=(-2.2, -2.2), dark=dim(skin, .88), glow=.10, o=O1)
    face(F, mood, **dict(dict(eyes=((-8.6, y - 16.6), (9.4, y - 16.6)), far=1.0, es=(4.4, 5.5), nose=(.6, y - 9.4), mouth=(.6, y - 2.6), k=.82, skin=skin, bl=4.0, f=1), **face_kw))
def helmet(F, y, col, band=None, back=0):
    d, l = dim(col, .72), mix(col, '#ffffff', .32)
    q = [(0, y - 47), (12, y - 45), (21.6, y - 36), (24.6, y - 25), (24.8, y - 20)] + ([(20, y - 21.6), (10, y - 23.4), (0, y - 24)] if not back else [(24.4, y - 13), (21, y - 5), (12, y - .6), (0, y + .4)])
    def more(F):
        if band: F.fill([sym([(0, y - 50), (5.4, y - 50), (6.2, y - 20 if not back else y + 6), (0, y - 20 if not back else y + 6)], t=.02)], band); both(lambda s: F.line([(5.4 * s, y - 50), (6.2 * s, y - 20 if not back else y + 6)], mix(INK, col, .3), .9))
    F.shape(sym(q, t=.17), col, dark=d, light=l, sh=(-4, -3), o=O1, more=more); F.line([(-16.4, y - 31), (-12.4, y - 38), (-6.6, y - 41.6)], '#ffffff', 2.4, .7)
    if not back: F.shape(sym([(0, y - 27.6), (13, y - 26.6), (25.4, y - 22.6), (25.4, y - 18.8), (13, y - 22.4), (0, y - 23.4)], t=.13), dim(col, .55), sh=(-1, -1), o=O1 * .9)
def arm_front(F, s, col, skin, sleeve='short', hand_=(38, -92), sh_=(21, -116), el=(39, -106), glove=None):
    a, e, h = V(sh_[0] * s, sh_[1]), V(el[0] * s, el[1]), V(hand_[0] * s, hand_[1]); c = dim(col, .88) if s > 0 else C(col); sk = dim(skin, .93) if s > 0 else skin
    if sleeve == 'short': F.shape(limb([a, e, h], [6.6, 6.0, 4.8]), sk, sh=(-1.8, -1.2), o=O1); m = a + (e - a) * .72; F.shape(limb([a, m], [9.6, 9.0], flat=True), c, sh=(-2.2, -1.4), o=O1)
    else: F.shape(limb([a, e, h], [9.8, 8.8, 6.8], flat=True), c, sh=(-2.4, -1.4), o=O1); u = (h - e) / math.hypot(*(h - e)); n = V(-u[1], u[0]); F.line([h - u * 4 - n * 7, h - u * 3.2, h - u * 4 + n * 7], INK, 1.0)
    F.shape(ell(h[0] + .6 * s, h[1] + 1.4, 6.4, 5.8), glove or sk, sh=(-1.4, -1.4), o=O1); [F.line([(h[0] + k * s, h[1] - 1.6), (h[0] + (k + .3) * s, h[1] + 3.8)], mix(INK, glove or sk, .2), .9) for k in (-2.2, .6, 3.4)]
def bars(F, y=-92, grip=True):
    both(lambda s: (F.line([(18 * s, y - 3), (46 * s, y + 2.6)], INK, 7.4, smooth=False), F.line([(18 * s, y - 3), (46 * s, y + 2.6)], '#3c3b45', 4.6, smooth=False)))
def mirrors(F, y=-96):
    both(lambda s: (F.line([(24 * s, y), (31 * s, y - 12), (38 * s, y - 20)], INK, 3.8), F.line([(24 * s, y), (31 * s, y - 12), (38 * s, y - 20)], '#54535e', 1.5), F.shape(ell(41 * s, y - 24, 8.2, 6.2, .18 * s), '#3c3b45', sh=(-1, -1), o=O1), F.fill([ell(41 * s, y - 24, 6.0, 4.2, .18 * s)], '#bfe3f2'), F.line([(38.6 * s - 1, y - 22.6), (40.6 * s, y - 26.4)], '#ffffff', 1.3, .9)))
def legs_front(F, col, shoe_, skin=None):
    def one(s):
        c = dim(col, .86) if s > 0 else C(col); F.shape(cr([(14 * s, -27), (31 * s, -27), (33 * s, -21), (28 * s, -18.6), (13 * s, -19)], t=.16), shoe_, sh=(-1.4, -1.6), o=O1)
        F.shape(limb([V(13 * s, -78), V(28 * s, -66), V(22.6 * s, -29)], [12, 11.4, 8.2], flat=True), c, sh=(-2.8, -1.8), o=O1); F.line([(22 * s, -61), (27 * s, -58.6), (32 * s, -61)], INK, .9, .6)
    both(one)
def scooter_front(F, col, person):
    d, l = dim(col, .74), mix(col, '#ffffff', .30); wheel(F, -40)
    F.shape(sym([(0, -84), (20, -80), (22, -50), (17, -24), (0, -22)], t=.1), '#33323c', sh=(-2, -1), o=O1); person(F, 0)
    # leg shield
    F.shape(sym([(0, -87), (12, -86.4), (22.4, -82), (28.4, -70), (28.0, -56), (21.4, -40), (14.6, -29), (10, -27), (9.6, -40), (0, -45)], t=.15), col, dark=d, light=l, sh=(-4.4, -2.4), o=O1)
    F.shape(sym([(0, -82), (6, -80.6), (9.4, -66), (6.6, -52), (0, -48)], t=.14), mix(col, '#ffffff', .16) if sum(C(col)) < 2.3 else mix(col, INK, .10), dark=d, sh=(-2.4, -1.8), o=O1 * .7); F.shape(sym([(0, -73), (4.2, -71), (4.2, -66.4), (0, -64)], t=.14), '#e9e6de', o=.8, sh=(-.8, -.8))
    both(lambda s: (F.shape(cr([(14 * s, -75), (22.6 * s, -72.6), (24.6 * s, -66), (17.6 * s, -66.4)], t=.13), '#f6a63a', light='#ffd27a', sh=(-1, -1), o=1.0), F.line([(12.6 * s, -58), (19 * s, -47), (13.4 * s, -35)], d, 1.4, .9)))
    F.shape(sym([(0, -50), (8, -48.6), (12.6, -40), (13.0, -29), (10.6, -25.4), (0, -28.6)], t=.15), col, dark=d, light=l, sh=(-2.6, -2.2), o=O1)
    bars(F); mirrors(F)
    F.shape(sym([(0, -104), (12, -103), (23, -97.6), (27, -91), (22, -85.4), (12, -82), (0, -81)], t=.16), col, dark=d, light=l, sh=(-3.4, -2.6), o=O1)
    F.shape(sym([(0, -99.6), (9, -98.6), (14.6, -93.6), (12, -87.6), (0, -85.4)], t=.17), '#fff3c4', dark='#e8c873', light='#fffdf0', sh=(-1.8, -1.6), o=O1 * .85); F.fill([ell(-4, -94.6, 3.6, 2.2, -.3)], '#ffffff'); F.line([(5, -96.4), (8.6, -92.4)], '#ffffff', 1.3, .8)
    person(F, 1)
def man(F, part):
    sk = '#eba877'
    if part == 0:
        legs_front(F, '#4b617f', '#7a4f38'); F.shape(sym([(0, -127), (9, -126), (20, -121.6), (25.6, -112), (23.6, -92), (22, -76), (0, -74)], t=.14), '#4aa7a0', light='#6cc2ba', sh=(-4, -2.4), o=O1); F.line([(-10, -98), (-4, -96), (3, -97)], mix(INK, '#4aa7a0', .4), .9, .7); F.shape(sym([(0, -136), (7, -135), (8, -125), (0, -119.4)], t=.13), dim(sk, .86), sh=(-1, 2), o=O1)
        F.line([(-9.6, -127), (-6, -121), (0, -117.6), (6, -121), (9.6, -127)], INK, 4.6); F.line([(-9.6, -127), (-6, -121), (0, -117.6), (6, -121), (9.6, -127)], '#3a8a84', 2.2)
        both(lambda s: F.shape(ell(20.6 * s, -142.4, 3.8, 5.0), sk, sh=(-1, -1), o=O1)); front_head(F, -127, sk, dict(brow='#2a1813', bw=2.1), 'happy', None); both(lambda s: F.line([(18.4 * s, -147), (16 * s, -132), (7 * s, -124.6)], '#3c3b45', 1.6)); helmet(F, -127, '#f0873c', '#fdf0dc')
    else: both(lambda s: arm_front(F, s, '#4aa7a0', sk))
def woman(F, part):
    sk = '#f6bb92'; J = '#f29bb0'
    if part == 0:
        F.shape(sym([(0, -160), (18, -152), (23.6, -136), (22, -118), (15, -112), (0, -112)], t=.15), '#3a2620', light='#5f4034', sh=(-3, -2), o=O1)
        legs_front(F, '#5a5770', '#e8e2d8'); F.shape(sym([(0, -126), (9, -125.4), (19, -121), (24, -112), (22, -94), (22.6, -76), (0, -74)], t=.14), J, dark='#d1728c', light='#fab9c8', sh=(-4, -2.4), o=O1, more=lambda F: cast.flowers(F, lambda t: np.asarray(t, float), [(-15, -110, 4.4), (-8, -96, 3.8), (13, -104, 4.2), (17, -114, 3.4), (5, -88, 3.6), (-17, -90, 4.0)], '#fff6f2'))
        F.line([(0, -124), (.6, -76)], INK, 1.1); front_head(F, -127, sk, dict(brow='#3a2620', bw=1.6, lash=1, es=(4.7, 5.8)), 'joy', None)
        F.shape(sym([(0, -138.4), (9, -138), (18.8, -141), (18.6, -131), (11, -122.8), (0, -121)], t=.15), '#fbe3ea', dark='#e3b4c2', light='#ffffff', sh=(-2, -2), o=O1); [F.line([(-12 + i, y), (0, y + 1.8), (12 - i, y)], '#d794a8', .9, .8) for i, y in ((0, -134), (1, -130), (3, -126.4))]; F.fill([ell(-10, -132, 1.6), ell(9.6, -128.6, 1.5)], '#f08aa4')
        both(lambda s: F.line([(18.6 * s, -139), (21.4 * s, -144)], INK, 1.2)); helmet(F, -127, '#6fb7e6', '#ffffff')
    else: both(lambda s: arm_front(F, s, J, sk, 'long', glove='#fff4ea'))
def rider_back(F):
    G, Gd, Gl = '#3f8a4f', '#2c653a', '#57a566'; wheel(F, -38)
    both(lambda s: (F.shape(cr([(13 * s, -29), (30 * s, -30), (33 * s, -24.6), (27 * s, -21.4), (13 * s, -22)], t=.16), '#6d5848', sh=(-1.4, -1.4), o=O1), F.shape(limb([V(13 * s, -74), V(26 * s, -60), V(23 * s, -31)], [12.6, 11.6, 8.4], flat=True), dim('#5a5a62', .86) if s > 0 else '#5a5a62', sh=(-2.8, -1.8), o=O1)))
    F.shape(limb([V(20, -22), V(25.4, -31)], [5.0, 5.8]), '#b9bac2', light='#e8e9ee', sh=(-1.4, -1.6), o=O1); F.fill([ell(19.6, -21.4, 2.8)], '#2b2a31')
    F.shape(sym([(0, -72), (13, -71), (19.4, -62), (18.6, -50), (12, -41), (0, -38.6)], t=.15), '#45434e', dark='#2d2c35', light='#625f6d', sh=(-3, -2.2), o=O1)
    F.shape(sym([(0, -64), (9.6, -63), (14.4, -57.6), (10.6, -52), (0, -50.4)], t=.16), '#e23c34', dark='#a92521', light='#ff7a68', sh=(-2, -1.6), o=O1 * .85); F.fill([ell(-4.6, -59.4, 3.4, 1.7, -.2)], '#ffd0c4'); both(lambda s: F.shape(ell(18.4 * s, -56, 3.8, 3.2), '#f6a63a', light='#ffd27a', sh=(-.8, -.8), o=1.0))
    F.shape(sym([(0, -47.6), (11.6, -47), (11.6, -34.4), (0, -33.8)], t=.05), '#fbfaf4', dark='#d5d3d0', sh=(-1.4, -1.2), o=1.1); [F.fill([np.array([(x, y), (x + w_, y), (x + w_, y + 2.6), (x, y + 2.6)], float)], '#3a3a44') for x, y, w_ in ((-7.6, -44.4, 4), (-2.4, -44.4, 2.4), (1.6, -44.4, 6), (-7.6, -39.8, 3.2), (-3.2, -39.8, 3.2), (1.2, -39.8, 3.2), (5, -39.8, 2.8))]
    F.shape(sym([(0, -80), (17, -79), (23, -73), (20, -68), (0, -66.4)], t=.15), '#2f2d37', light='#4a4855', sh=(-2, -2), o=O1); F.shape(sym([(0, -92), (20, -90), (23.6, -80), (19, -73.6), (0, -72)], t=.15), '#5a5a62', sh=(-3, -2), o=O1); bars(F, -94); mirrors(F, -98)
    both(lambda s: arm_front(F, s, G, '#e9a77b', 'long', glove='#2b4a33', hand_=(39, -94), sh_=(21, -118), el=(40, -108)))
    def back(F):
        F.line([(-15, -112), (0, -117.6), (15, -112)], '#d3efb8', 3.0); F.fill([np.array([(-40, -84), (40, -84), (40, -70), (-40, -70)], float)], '#28452f'); F.line([(-30, -84), (0, -82.6), (30, -84)], INK, 1.0); F.line([(-12, -98), (-8, -90)], Gd, 1.2, .9); F.line([(12, -100), (9, -92)], Gd, 1.2, .9); F.line([(-4, -90), (3, -89)], Gd, 1.1, .8)
    F.shape(sym([(0, -129), (10, -128), (21, -123.4), (26.6, -112), (24.6, -94), (24, -78), (0, -76)], t=.14), G, dark=Gd, light=Gl, sh=(-4.4, -2.6), o=O1, more=back)
    F.shape(sym([(0, -133), (10, -132), (12.4, -126.4), (0, -123.8)], t=.15), '#2b4a33', sh=(-1, -1), o=O1); helmet(F, -128, '#3f9a53', '#f8f4e6', back=1); F.line([(-20.6, -138), (0, -134.6), (20.6, -138)], mix(INK, '#3f9a53', .3), 1.0, .7)
# ---------------------------------------------------------------- dog
def dog(F, n):
    T, Td, Tl, Cr, Crd = '#e0a254', '#b97a36', '#f0bd77', '#fbe9c9', '#e2c497'; up = 2 if n == 0 else 5; b = lambda t: np.asarray(t, float) - V(0, up); o = 1.2
    BODY = b(cr([(-30, -36), (-20, -41), (2, -40), (19, -41), (26, -32), (22, -20), (10, -15.6), (-8, -17.4), (-22, -17), (-30, -24)], t=.17))
    def leg_(p, far): F.shape(limb([b(p[0]), b(p[1]), V(*p[2])], [6.6, 4.6, 3.4]), dim(T, .80) if far else T, sh=(-1.6, -1), o=o, glow=0, open_=None if far else (ell(*(b(p[0]) - V(0, 3.4)), 9.4, 9.0), [BODY])); q = V(*p[2]); F.shape(cr([q + V(-3.6, -2.6), q + V(2, -3), q + V(6.4, -.2), q + V(5.6, 2.6), q + V(-3.4, 2.6)], t=.17), Crd if far else Cr, sh=(-1, -1), o=o); F.line([q + V(3.6, .2), q + V(3.8, 2.2)], INK, .8, .8)
    L = ([[(-25, -27), (-36, -19), (-46, -8)], [(17, -25), (31, -20), (44, -10)]], [[(-22, -26), (-30, -15), (-41, -4)], [(13, -24), (28, -15), (38, -4)]]) if n == 0 else ([[(-24, -27), (-14, -17), (-3, -9)], [(17, -25), (8, -15), (-1, -7)]], [[(-21, -26), (-9, -16), (4, -4)], [(13, -24), (13, -12), (2, -3)]])
    for p in L[0]: leg_(p, 1)
    w = -3 if n == 0 else 3; tail = b(cr([(-29, -35), (-38, -42 + w), (-41, -52 + w), (-34, -60 + w), (-26, -57 + w), (-27, -51 + w), (-32, -51 + w), (-32.4, -45 + w), (-24, -38)], t=.17)); F.shape(tail, T, dark=Td, light=Tl, sh=(-1.6, -1.6), o=o); F.fill([b(cr([(-34, -58.6 + w), (-28, -56 + w), (-28, -52.6 + w), (-32, -52 + w), (-37, -54 + w)]))], Cr)
    F.shape(b(cr([(-30, -36), (-20, -41), (2, -40), (19, -41), (26, -32), (22, -20), (10, -15.6), (-8, -17.4), (-22, -17), (-30, -24)], t=.17)), T, dark=Td, sh=(-2.4, -3), glow=0, o=o, more=lambda F: F.fill([b(cr([(-24, -18), (-8, -19.4), (8, -20), (16, -30), (28, -34), (30, -14), (0, -10)]))], Cr))
    for p in L[1]: leg_(p, 0)
    hx, hy = 31, -47 - up + (1.6 if n else 0); H = lambda t: rot(np.asarray(t, float), -.04 if n == 0 else .08) + V(hx, hy)
    F.line(b([(12.6, -39), (19, -30.6), (28.6, -29)]), INK, 5.2); F.line(b([(12.6, -39), (19, -30.6), (28.6, -29)]), '#e2473f', 2.8); F.shape(b(ell(22.6, -26.4, 2.9)), '#ffcf4a', o=.9, sh=(-.8, -.8))
    fl = -3.4 if n == 0 else 1.6; F.shape(H(cr([(10, -11), (12, -19 + fl), (17, -18 + fl), (17.6, -8)], t=.17)), Td, o=o, sh=(-1, -1))
    F.shape(H(cr([(-13, -4), (-10, -12.6), (1, -16), (12, -13), (17.6, -4.6), (23.6, -.6), (24.4, 5), (18, 10.6), (6, 12.6), (-6, 10), (-12.6, 4)], t=.17)), T, dark=Td, light=Tl, sh=(-2.2, -2.4), o=o, more=lambda F: (F.fill([H(cr([(8.4, 1), (14, -2.6), (26, -3), (30, 6), (16, 14), (2, 16), (3, 7)]))], Cr), F.fill([H(cr([(8, -18), (12.4, -18), (13, -6), (10, -4)]))], Cr)))
    F.shape(H(cr([(21.4, -3.0), (25.0, -2.2), (25.6, 1.0), (22.6, 2.6), (20.0, .4)], t=.17)), '#2b1b17', o=.9, sh=(-.6, -.6), light='#6d5650'); F.fill([H(ell(22.4, -1.4, 1.0, .6))], '#ffffff', .85)
    F.shape(H(cr([(11, 7.2), (16, 7.6), (20, 5.6), (19, 10.6), (15.4, 13.4), (11.8, 11.4)], t=.16)), '#8c2f2b', dark='#8c2f2b', o=1.0, glow=0, more=lambda F: F.fill([H(ell(15.4, 12.4, 3.4, 3.0))], '#f2807a')); F.line(H([(22.6, 2.8), (21, 5.4), (16, 7.4), (10, 6.6), (8.6, 5.2)]), INK, 1.2)
    for x, y, w_ in ((4.6, -3.0, 3.0), (15.2, -3.6, 2.5)): F.fill([H(ell(x, y, w_ + .5, 4.4))], '#fffaf4'); F.fill([H(ell(x + .3, y + .2, w_, 4.0))], '#25120c'); F.fill([H(ell(x + .3, y + 1.8, w_ * .7, 1.8))], '#6b3d22'); F.fill([H(ell(x - .6, y - 1.4, 1.25, 1.4)), H(ell(x + 1.3, y + 1.5, .6, .6))], '#ffffff'); F.line(H([(x - w_ - .2, y - 2.6), (x - w_ * .5, y - 4.5), (x + w_ * .5, y - 4.6), (x + w_ + .2, y - 2.8)]), INK, 1.15)
    soft(F, *H((2.0, 3.6)), 3.2, 1.9, '#ff7f6a', .55); F.shape(H(cr([(-6, -13), (-12, -18 + fl), (-19, -13 + fl * .5), (-19.6, -3 + fl), (-15, 2.6 + fl), (-9, -2)], t=.17)), Td, dark='#94602a', light='#cf9148', o=o, sh=(-1.6, -1.6))
# ---------------------------------------------------------------- tree and pole
def scallop(cx, cy, r, ry, n, amp, seed): rnd = random.Random(seed); P = []; [P.extend([(a, 1.0 + rnd.uniform(-.03, .04)), (a + math.pi / n * 1.0, 1 - amp)]) for a in [2 * math.pi * i / n for i in range(n)]]; return cr([(cx + math.cos(a) * r * k, cy + math.sin(a) * ry * k) for a, k in P], t=.21, n=6)
def tree(F):
    o = 2.1; F.shape(cr([(-58, -9), (-50, -17), (0, -21), (50, -17), (58, -9), (50, -2), (0, 0), (-50, -2)], t=.15), '#b9ada0', dark='#94887c', light='#d3c8ba', sh=(-4, -4), o=o); F.shape(cr([(-46, -11), (0, -17), (46, -11), (38, -6.4), (0, -4.6), (-38, -6.4)], t=.16), '#6b4a35', sh=(-2, 3), o=o * .7)
    trunk = cr([(-25, -8), (-20, -22), (-17, -60), (-17, -120), (-22, -160), (-50, -214), (-40, -222), (-14, -190), (-6, -200), (-8, -240), (8, -240), (8, -200), (16, -188), (46, -226), (56, -216), (26, -160), (18, -120), (17, -60), (21, -22), (27, -8), (0, -5)], t=.13)
    def bark(F):
        F.fill([np.array([(-40, -72), (40, -70), (40, 0), (-40, 0)], float)], '#efeae0'); F.fill([np.array([(3, -72), (40, -70), (40, 0), (6, 0)], float)], '#cbc5be', .9); F.line([(-20, -71), (0, -69), (20, -70.4)], INK, 1.2, .6)
        for q in ([(-9, -84), (-7, -104), (-10, -126)], [(4, -92), (6, -116), (3, -136)], [(-12, -140), (-16, -158), (-26, -178)], [(11, -100), (12, -122)], [(14, -150), (22, -168), (34, -188)], [(-1, -150), (0, -172)]): F.line(q, '#5d4030', 1.9, .75)
        F.shape(ell(-2, -112, 4.6, 6.6), '#6a4835', o=1.0, sh=(1, 1), glow=0)
        for q in ([(-10, -30), (-9, -50)], [(8, -24), (9, -44)]): F.line(q, '#b9b2a8', 1.6, .8)
    F.shape(trunk, '#96694a', dark='#6d4a35', light='#b2825f', sh=(-6, -3), o=o, more=bark)
    G, Gd, Gl, Gh = '#5a9a4c', '#3c7340', '#7dbb5b', '#a8d873'; B = [(-92, -250, 58, 46), (92, -252, 58, 46), (-52, -222, 50, 38), (48, -220, 54, 38), (0, -212, 44, 30), (-66, -318, 62, 52), (68, -322, 62, 54), (0, -362, 72, 58), (0, -290, 90, 66)]
    P = [scallop(x, y, r, ry, 11 + i % 3, .10, i) for i, (x, y, r, ry) in enumerate(B)]
    F.shape(P, Gd, dark=dim(Gd, .86), sh=(-8, -6), o=o * 1.15, glow=0)
    def tufts(F):
        for i, (x, y, r, ry) in sorted(enumerate([(0, -300, 84, 56), (-86, -262, 50, 36), (88, -264, 50, 36), (-38, -236, 44, 26), (42, -236, 46, 26), (-64, -326, 54, 42), (66, -330, 54, 42), (0, -370, 62, 46)]), key=lambda t: t[1][1] * -1 if 0 else t[1][1] * 0): F.fill([scallop(x - 2, y - 5, r, ry, 11 + i % 3, .10, 20 + i)], G); F.fill([scallop(x - r * .16, y - 6 - ry * .22, r * .74, ry * .62, 9, .13, 40 + i)], Gl, .92); F.fill([scallop(x - r * .30, y - 7 - ry * .42, r * .36, ry * .27, 7, .16, 60 + i)], Gh, .92)
        rnd = random.Random(4)
        for _ in range(64):
            x, y, r, ry = rnd.choice(B); a, k = rnd.uniform(0, 6.28), math.sqrt(rnd.random()) * .92; c = V(x + math.cos(a) * r * k, y + math.sin(a) * ry * k); t = rnd.uniform(-.7, .7); s = rnd.uniform(4.2, 6.4); col = rnd.choice([Gd, Gd, Gl, Gh, '#4a8745']); F.fill([rot(cr([(-s, 0), (0, -s * .48), (s, 0), (0, s * .48)], t=.2), t) + c], col, .9)
    F.c.save(); F.path(P); F.c.clip(); tufts(F); g = cairo.LinearGradient(-120, -420, 130, -180); g.add_color_stop_rgba(0, 1, 1, .7, .14); g.add_color_stop_rgba(.5, 1, 1, .7, 0); g.add_color_stop_rgba(1, .05, .12, .2, .26); F.c.set_source(g); F.c.paint(); F.c.restore()
def pole(F):
    o = 2.3
    F.shape(cr([(-18, -10), (-13.6, -668), (-11, -675), (-4, -678), (4, -678), (11, -675), (13.6, -668), (18, -10)], t=.02), '#c0bbb4', dark='#8f8a86', light='#d8d3cb', sh=(-10, 0), o=o, more=lambda F: (F.fill([np.array([(-30, -64), (30, -64), (30, -40), (-30, -40)], float)], '#e2b63f'), [F.fill([np.array([(x, -40), (x + 9, -40), (x + 21, -64), (x + 12, -64)], float)], '#3a3740') for x in (-42, -24, -6, 12)], F.line([(-20, -64), (20, -64)], INK, 1.2), F.line([(-20, -40), (20, -40)], INK, 1.2), [F.line(q, '#8f8a86', 1.5, .8) for q in ([(-6, -150), (-4, -176), (-8, -196)], [(5, -330), (7, -352)], [(-7, -280), (-5, -296)])]))
    F.shape(cr([(-27, 0), (-22, -26), (22, -26), (27, 0)], t=.04), '#a39d96', light='#bfb9b1', sh=(-4, -3), o=o)
    for y in (-640, -596):
        F.shape(np.array([(-104, y), (104, y), (104, y + 13), (-104, y + 13)], float), '#7d5b43', light='#9a7458', sh=(-3, -4), o=o); [F.line([(x, y + 6), (x + 26, y + 8)], '#5d4130', 1.3, .7) for x in (-94, -46, 30, 70)]
        for x in (-92, -56, 56, 92): F.shape(cr([(x - 5, y - 1), (x - 6.4, y - 8), (x - 4, y - 12), (x - 5.6, y - 18), (x, y - 21), (x + 5.6, y - 18), (x + 4, y - 12), (x + 6.4, y - 8), (x + 5, y - 1)], t=.15), '#f1ede4', dark='#c9c4bd', sh=(-2, -1), o=o * .8)
    both(lambda s: (F.line([(62 * s, -628), (12 * s, -580)], INK, 6.6, smooth=False), F.line([(62 * s, -628), (12 * s, -580)], '#a8a29b', 2.8, smooth=False)))
    W2 = '#2f2c33'
    for q, w_ in (([(-92, -616), (-60, -560), (-20, -530), (-10, -470)], 2.6), ([(92, -616), (70, -548), (30, -520), (14, -486)], 2.6), ([(-14, -560), (-44, -520), (-40, -470), (-14, -440)], 2.4), ([(-12, -556), (-34, -524), (-32, -480), (-12, -452)], 2.0), ([(12, -430), (34, -400), (26, -350), (13, -330)], 2.4), ([(-13, -430), (-30, -396), (-24, -360), (-13, -340)], 2.0)): F.line(q, W2, w_)
    for r in (17, 14, 11): F.line(np.vstack([ell(-19, -418, r * .8, r), ell(-19, -418, r * .8, r)[:1]]), W2, 2.0, smooth=False)
    F.shape(cr([(12, -520), (58, -520), (60, -516), (60, -440), (58, -436), (12, -436), (10, -440), (10, -516)], t=.08), '#a9b6bb', dark='#7f8c92', light='#c7d2d6', sh=(-5, -4), o=o); F.shape(cr([(18, -510), (52, -510), (52, -488), (18, -488)], t=.05), '#e6eef0', o=1.3, sh=(-2, -2)); F.line([(26, -492), (35, -504)], '#d9483f', 2.0, smooth=False); [F.line([(20, y), (50, y)], '#66737a', 2.0, .9, smooth=False) for y in (-474, -465, -456)]
    F.shape(cr([(-54, -334), (-12, -334), (-10, -330), (-10, -276), (-12, -272), (-54, -272), (-56, -276), (-56, -330)], t=.08), '#c3c9c4', dark='#969d9a', light='#dbe0dc', sh=(-4, -4), o=o); F.shape(ell(-33, -306, 12), '#eef4f5', o=1.4, sh=(-2, -2)); F.line([(-33, -306), (-27, -313)], '#d9483f', 2.0, smooth=False); F.line([(-46, -282), (-20, -282)], '#6f7774', 2.0, .9, smooth=False)
    both(lambda s: F.line([(-16, -300 + 170 * (s > 0)), (16, -302 + 170 * (s > 0))], '#6f6b69', 4.0, smooth=False)); F.shape(np.array([(-13, -232), (15, -230), (14, -188), (-14, -190)], float), '#fff4d8', dark='#e0cfa6', o=1.4, sh=(-3, -2)); [F.fill([np.array([(-9, y), (w_, y + .4), (w_, y + 4), (-9, y + 3.6)], float)], c_) for y, w_, c_ in ((-226, 10, '#d9483f'), (-217, 7, '#6f7774'), (-209, 9, '#6f7774'), (-201, 4, '#6f7774'))]
    F.shape(np.array([(-10, -176), (12, -178), (13, -150), (-9, -148)], float), '#bfe0ee', dark='#8fbacc', o=1.3, sh=(-2, -2)); [F.fill([np.array([(-6, y), (w_, y), (w_, y + 3.4), (-6, y + 3.4)], float)], '#3f6f86') for y, w_ in ((-171, 8), (-163, 5))]
# ---------------------------------------------------------------- people at the door
def bag(F, A):
    c = A[2] + 7 * V(math.cos(A[3]), math.sin(A[3])); o = F.o; F.line([c + V(-7, 13), c + V(-5, 1), c + V(5, 1), c + V(7, 13)], INK, 3.6); F.line([c + V(-7, 13), c + V(-5, 1), c + V(5, 1), c + V(7, 13)], '#c99a5e', 1.4)
    F.shape(np.array([c + V(-14, 11), c + V(14, 11), c + V(15, 42), c + V(-15, 42)]), '#fbf3e0', dark='#dccfb4', light='#ffffff', sh=(-2.6, -2), o=o); b_ = c + V(0, 27); F.shape(b_ + cr([(-8.4, 0), (8.4, 0), (6, 6.6), (2.6, 8.6), (-2.6, 8.6), (-6, 6.6)], t=.12), '#e2543c', o=1.0, sh=(-1, -1)); F.fill([b_ + ell(0, -.2, 7.4, 1.5)], '#f7cf6b'); [F.line([b_ + V(x, -3.6), b_ + V(x + 1.6, -6), b_ + V(x - .6, -8), b_ + V(x + .8, -10)], '#e2543c', 1.3) for x in (-4, 0, 4)]
def heart(x, y, s, a=0): t = np.linspace(0, 2 * math.pi, 40, endpoint=False); return rot(np.stack([16 * np.sin(t) ** 3, -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))], -1) * s / 16, a) + V(x, y)
FS = [(0, -60), (14, -57.6), (22.6, -47), (24.8, -31), (23.8, -17), (18.4, -5), (9.4, 3.2), (0, 5.4)]
def ears(F, sk, y=-17, x=23.4, r=1.0): both(lambda s: (F.shape(cr([(x * s, y - 7 * r), ((x + 5) * s, y - 7.4 * r), ((x + 7) * s, y - 1), ((x + 4) * s, y + 6 * r), ((x - 1) * s, y + 6 * r)]), sk, sh=(-1.2, -1.2), dark=dim(sk, .88)), F.line([((x + 1.6) * s, y - 4), ((x + 4.4) * s, y - 2.4), ((x + 2.2) * s, y + 2.6)], mix(INK, sk, .45), .85)))
def front_na(F, m):
    H, Hl, Hd, sk = '#3a2620', '#5f4034', '#26170f', '#f8c39a'
    def bun(x, y, r): F.shape(ell(x, y, r, r * .95), H, dark=Hd, light=Hl, sh=(-2.2, -2.2)); F.line([(x - r * .62, y + r * .1), (x - r * .2, y - r * .5), (x + r * .42, y - r * .36)], Hl, 1.2, .9); F.line([(x - r * .3, y + r * .5), (x + r * .3, y + r * .1), (x + r * .5, y - r * .3)], INK, .8, .6)
    def bow(x, y, a): q = lambda t: rot(np.asarray(t, float), a) + V(x, y); F.shape([q(cr([(0, 0), (-3, -4.2), (-8.4, -4.6), (-8.0, 1.6), (-3.6, 2.8)], t=.14)), q(cr([(0, 0), (3, -4.2), (8.4, -4.6), (8.0, 1.6), (3.6, 2.8)], t=.14))], '#ff6f86', light='#ff9aaa', sh=(-1, -1), o=1.0); F.shape(q(ell(0, -.4, 2.3)), '#ff8a9c', o=.8, sh=(-.6, -.6))
    bun(-21, -63, 10.6); bun(21, -63, 10.6); F.shape(sym([(0, -64), (17, -60.4), (28, -46), (29.4, -28), (25.6, -12), (18, -5), (0, -4)], t=.16), H, dark=Hd, light=Hl, sh=(-3, -2.4)); ears(F, sk, -16, 22.8, .9)
    F.shape(sym([(0, -56), (14, -54), (23, -45), (25, -30), (24.4, -15), (18.6, -3.6), (9.4, 3.6), (0, 5.2)], t=.17), sk, sh=(-2.4, -3), dark=dim(sk, .88), glow=.10)
    F.shape(path([(-24.4, -22), (-27.6, -34), (-25, -48), (-14, -59), (0, -63), (14, -59), (25, -48), (27.6, -34), (24.4, -22)], [(24.4, -22), (22.6, -29), (20.6, -33.6), (17.4, -38.6)], [(17.4, -38.6), (14.6, -34.4), (9.6, -33), (5, -39.6)], [(5, -39.6), (2.4, -34), (-2.4, -34), (-5, -39.6)], [(-5, -39.6), (-9.6, -33), (-14.6, -34.4), (-17.4, -38.6)], [(-17.4, -38.6), (-20.6, -33.6), (-22.6, -29), (-24.4, -22)]), H, dark=Hd, light=Hl, sh=(-2.4, -2.8)); shine(F, [(-19, -47), (-11, -54), (-2, -56.6)], '#8a6654', 2.4, .75); shine(F, [(5, -56), (10, -54)], '#8a6654', 2.2, .7)
    bow(-15.4, -55.6, -.42); bow(15.4, -55.6, .42); face(F, m, skin=sk, es=(5.2, 6.5), eyes=((-11, -20.4), (11, -20.4)), far=1.0, nose=(0, -12), mouth=(0, -4.2), k=.90, lash=1, brow='#3a2620', bw=1.5, bl=3.6, blush='#ff7a78', top=-33)
def front_hoa(F, m):
    sk, H, Hl, Hd = '#f2b78c', '#4a3a3a', '#6d5a58', '#33272a'
    F.shape(sym([(0, -58), (18, -56), (27.4, -42), (27.6, -26), (24, -12), (16, -7), (0, -6)], t=.16), H, dark=Hd, light=Hl, sh=(-3, -2)); ears(F, sk, -17, 22.8, .95); both(lambda s: F.shape(ell(25.8 * s, -7.4, 2.1, 2.6), '#58b98f', light='#9be0c2', o=.8, sh=(-.6, -.6))); F.shape(sym(FS, t=.17), sk, sh=(-2.4, -3), dark=dim(sk, .88), glow=.10)
    F.shape(path([(-24.6, -20), (-26.6, -34), (-20, -50), (0, -56), (20, -50), (26.6, -34), (24.6, -20)], [(24.6, -20), (21.4, -30), (13, -38), (0, -43.6)], [(0, -43.6), (-13, -38), (-21.4, -30), (-24.6, -20)]), H, dark=Hd, light=Hl, sh=(-2, -2)); [F.line(q, '#a99a96', 1.0, .8) for q in ([(-3, -45), (-13, -40.6), (-20, -34)], [(4, -44.6), (13, -40.4), (20, -34)])]
    both(lambda s: (F.line([(21.8 * s, -34), (22.4 * s, -16), (13 * s, -1), (1 * s, 5.4)], INK, 3.2), F.line([(21.8 * s, -34), (22.4 * s, -16), (13 * s, -1), (1 * s, 5.4)], '#e98aa8', 1.7)))
    L_, R_, top = V(-47, -35.6), V(47, -35.6), V(0, -83); F.shape(sym([(0, -31), (28, -32), (47, -35.6), (28, -43), (0, -44)], t=.14), '#a88450', dark='#8d6b3d', sh=(-1, 2))
    def bands(F):
        for k in (.30, .50, .70, .88): a, b = top + (L_ - top) * k, top + (R_ - top) * k; F.line([a, (a + b) / 2 + V(0, 7.2 * k), b], '#c89f5e', .95, .9)
        for k in np.linspace(.04, .96, 13): F.line([top, L_ + (R_ - L_) * k + V(0, 6 * (1 - (2 * k - 1) ** 2))], '#d9b676', .6, .55, smooth=False)
        F.fill([np.array([top + V(3, -3), R_ + V(6, 12), V(14, -20), V(17, -34)])], '#b98a4c', .20)
    F.shape([np.vstack([cr([L_, (-31, -52.6), (-13, -69.6), top], False), cr([top, (13, -69.6), (31, -52.6), R_], False), cr([R_, (28, -31.8), (0, -30.4), (-28, -31.8), L_], False)])], '#f3dcab', dark='#ddb97c', light='#fbecc6', sh=(-5, -2.4), more=bands); F.line([L_ + V(1.6, .4), (-28, -33.4), (0, -32), (28, -33.4), R_ + V(-1.6, .4)], '#fff3d2', 1.0, .8)
    def wr(F, m): both(lambda s: [F.line(q, mix(INK, sk, .55), .8, .7) for q in ([(18.8 * s, -20.4), (21.0 * s, -21.4)], [(18.8 * s, -18), (20.8 * s, -17.6)], [(9.6 * s, -9), (11.4 * s, -5.8), (10.6 * s, -3)])])
    face(F, m, skin=sk, brow='#4a3a3a', bw=1.5, lash=1, eyes=((-10.4, -19.6), (10.4, -19.6)), far=1.0, nose=(0, -12.2), mouth=(0, -4.2), es=(4.4, 5.3), k=.90, blush='#ff7d72', after=wr, top=-27.6)
def front_tu(F, m):
    sk, W_, Wd = '#e6ab7e', '#efece6', '#c6c4c8'
    both(lambda s: F.shape(cr([(18 * s, -8), (26 * s, -10), (31 * s, -20), (30 * s, -33), (24 * s, -40), (18 * s, -34)]), W_, dark=Wd, sh=(-2, -2))); ears(F, sk, -16.4, 23.8, 1.1); F.shape(sym([(0, -58), (13, -56), (22.6, -46), (25, -31)] + FS[4:], t=.17), sk, sh=(-2.6, -3.0), dark=dim(sk, .88), glow=.10)
    shine(F, [(-14, -48), (-8, -53), (0, -55)], '#fff2dc', 3.4, .75); F.fill([ell(6, -54, 1.7, 1.3)], '#fff2dc', .75); [F.line(q, mix(INK, sk, .5), .9, .7) for q in ([(-10, -41.6), (0, -43), (10, -41.6)], [(-7.6, -38), (0, -39), (7.6, -38)])]
    F.shape(path([(-24.6, -14), (-18, -8.8), (-8, -10.4), (0, -9.6), (8, -10.4), (18, -8.8), (24.6, -14)], [(24.6, -14), (25.6, -4), (22.6, 2.4), (22.4, 7), (17, 10), (15, 15.4), (9.4, 16.4), (4.6, 21), (0, 18.6), (-4.6, 21), (-9.4, 16.4), (-15, 15.4), (-17, 10), (-22.4, 7), (-22.6, 2.4), (-25.6, -4), (-24.6, -14)]), W_, dark=Wd, light='#ffffff', sh=(-2.6, -2)); [F.line(q, mix(INK, W_, .5), .85, .7) for q in ([(-12, 3), (-10, 9), (-7, 13)], [(0, 6.4), (.6, 11), (0, 15.4)], [(12, 3), (10.6, 9), (8, 13)], [(-19, -2), (-17, 4)], [(19, -2), (17.4, 4)])]; F.fill([cr([(-7, -5.4), (0, -7), (7, -5.4), (6, -.2), (0, 2), (-6, -.2)])], mix(sk, '#c97a5a', .35))
    def after(F, m):
        both(lambda s: [F.line(q, mix(INK, sk, .5), .85, .75) for q in ([(18.8 * s, -21.4), (21.6 * s, -22.6)], [(18.8 * s, -19), (21.4 * s, -18.6)], [(7 * s, -14), (10.4 * s, -12.8), (14 * s, -13.8)])])
        F.shape(path([(0, -11.6), (5, -12.8), (11, -10), (17.4, -4.6)], [(17.4, -4.6), (10, -4.4), (3.6, -6.4), (0, -8.2)], [(0, -8.2), (-3.6, -6.4), (-10, -4.4), (-17.4, -4.6)], [(-17.4, -4.6), (-11, -10), (-5, -12.8), (0, -11.6)]), '#f7f5f0', dark='#cfcdd0', sh=(-1.2, -1.4), o=.95); F.line([(0, -11), (0, -8.6)], mix(INK, '#f7f5f0', .4), .8)
    face(F, m, skin=sk, brow='#f7f5f0', bw=3, bl=6.0, eyes=((-10.2, -21.4), (10.2, -21.4)), far=1.0, es=(4.3, 5.0), nose=(0, -14.4), nr=3.4, mouth=(0, -2.8), k=.88, after=after)
FRONT = dict(na=(front_na, .95), hoa=(front_hoa, .98), tu=(front_tu, .98))
DOOR = dict(na=1.02, hoa=.84, tu=.84)
def door(F, who, happy):
    sp = dict(CAST[who]); u = sp.get('u', 1.0); z = DOOR[who]; k = u * z; basket_ = dict(near_over=cast.basket)
    if who == 'na': P = dict(hip='up', near=(-6, 0, 0), far=(8, 0, 0) if not happy else (3, -45, 13), arms=((-.10, .3), (2.0, .55)) if not happy else ((-2.1, -.35), (.95, -.15))); it = {} if not happy else dict(far=bag); hd = ('relax', 'open') if not happy else ('open', 'fist')
    if who == 'hoa': P = dict(hip='up', near=(-5, 0, 0), far=(8, 0, 0), arms=(('to', (15, -27)), (1.62, .72) if not happy else (.85, .05))); it = dict(near_over=cast.basket); it.update(dict(far=bag) if happy else {}); hd = ('fist', 'open' if not happy else 'fist')
    if who == 'tu': P = dict(hip='up', lean=.05, near=(-5, 0, 0), far=(8, 0, 0), arms=(('to', (24, 9)), (2.05, .55) if not happy else (.95, -.05))); it = dict(near=cast.cane); it.update(dict(far=bag) if happy else {}); hd = ('fist', 'open' if not happy else 'fist')
    p = still(sp, **P); p.items, p.hands = it, hd; p.name = 'door'; p.cane = V(30, -1.5); p.camsw = 0; sp['o'] = 1.5 / z; F.c.save(); F.c.scale(k, k); wear.person(F, p, sp); F.c.restore()
    f, s = FRONT[who]; F.c.save(); F.c.translate(*(p.neck * k + V(5, 0) * z)); F.c.rotate(-.05 if happy else .03); F.c.scale(s * z, s * z); f(F, 'joy' if happy else 'happy'); F.c.restore()
    if happy: top = p.neck[1] * k - (88 if who == 'hoa' else 74) * z; [(F.shape(heart(x, top + y, r, a), '#ff5a6e', light='#ff97a4', sh=(-1.4, -1.4), o=1.3), F.fill([ell(x - r * .42, top + y - r * .34, r * .2, r * .28, .6)], '#ffffff', .9)) for x, y, r, a in ((-36, 14, 7.6, -.2), (50, 2, 8.6, .22), (58, 24, 5, .1))]
# ---------------------------------------------------------------- list
def shoot(fn, box, k, ss=2, m=1.7):
    """box = left, top, right, bottom in world units"""
    x0, y0, x1, y1 = box; F = Fig(x1 - x0, y1 - y0, -x0, -y0, k * ss); F.o = O1; fn(F); im = down(F.np(), ss); ys, xs = np.where(im[..., 3] > 0); a, b, c, d = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; assert a > 0 and b > 0 and c < im.shape[1], (box, a, b, c, im.shape)
    im = im[b:d, a:c]; h, w = im.shape[:2]; return im, dict(lw=round(w / k, 2), lh=round(h / k, 2), ax=round((-x0 * k - a) / w, 4), ay=round(min(1, (-y0 * k - b) / h), 4), m=m)
LIST = {
 'ob_scooter_red': (lambda F: scooter_front(F, '#d8443c', man), (-62, -186, 62, 6), 4.6, 1.7), 'ob_scooter_white': (lambda F: scooter_front(F, '#f4f0e6', woman), (-62, -186, 62, 6), 4.6, 1.7), 'ob_driver_back': (rider_back, (-62, -186, 62, 6), 4.6, 1.7),
 'ob_dog_1': (lambda F: dog(F, 0), (-66, -82, 74, 6), 4.6, .7), 'ob_dog_2': (lambda F: dog(F, 1), (-66, -86, 74, 6), 4.6, .7), 'sd_tree': (tree, (-190, -440, 190, 8), 2.4, 4.3), 'sd_pole': (pole, (-120, -694, 120, 8), 1.5, 6.8)}
for w_, m_ in (('na', 1.6), ('hoa', 1.7), ('tu', 1.7)):
    LIST[f'customer_{w_}'] = ((lambda w: lambda F: door(F, w, 0))(w_), (-90, -240, 100, 8), 3.8, m_); LIST[f'customer_{w_}_happy'] = ((lambda w: lambda F: door(F, w, 1))(w_), (-90, -240, 110, 8), 3.8, m_)
if __name__ == '__main__':
    im = {n: shoot(f, b, k, 2, m) for n, (f, b, k, m) in LIST.items() if not sys.argv[1:] or any(a in n for a in sys.argv[1:])}
    if sys.argv[1:]:   # look only
        H = 620; bg = []; 
        for n, (a, m) in im.items(): s = H / a.shape[0]; a = cv2.resize(a.astype(np.float32) * np.concatenate([np.repeat(a[..., 3:] / 255., 3, 2), np.ones_like(a[..., 3:])], 2), None, fx=s, fy=s, interpolation=cv2.INTER_AREA); c = np.full((H + 20, a.shape[1] + 20, 3), (206, 186, 160), np.float32); c[10:-10, 10:-10] = a[..., :3] + c[10:-10, 10:-10] * (1 - a[..., 3:] / 255); bg.append(c); print(n, m)
        cv2.imwrite('riders-look.png', np.hstack(bg)[..., ::-1].clip(0, 255).astype(np.uint8))
    else: sheet(im, 'riders', q=76)
