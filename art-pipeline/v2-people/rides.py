"""arm_X (raised arm for waving), ride_driver, ride_tuan (on the scooter, seen from the side) and the same scooters parked: bike_green, bike_blue. Goes into the people sheet."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import *; from heads import *; from old7 import OLD7, path; import cast
U, HX, SEAT = .78, -16, 61.0       # size of the rider, where he sits, height of his hips
def wheel(F, x, r=17, y=-17):
    F.shape(ell(x, y, r, r, n=60), '#3d3b45', dark='#28272f', light='#55535f', sh=(-2, -2)); F.shape(ell(x, y, r * .62, n=48), '#c4c6ce', dark='#9a9ca6', light='#e6e8ee', sh=(-1.6, -1.6), o=1.0); [F.line([V(x, y) + r * .16 * V(math.cos(a), math.sin(a)), V(x, y) + r * .56 * V(math.cos(a), math.sin(a))], '#8a8c97', 1.6, smooth=False) for a in np.arange(5) * 2 * math.pi / 5 + .3]; F.shape(ell(x, y, r * .19), '#8a8c97', o=.9, sh=(-.6, -.6))
def scooter(F, col, cream='#fbf3df', box=None, spare=None, stand=0):
    d, l = dim(col, .74), mix(col, '#ffffff', .22); D = '#35333d'
    if stand: F.line([(-12, -14), (-19, -1.4)], INK, 5.4, smooth=False); F.line([(-12, -14), (-19, -1.4)], '#8a8c97', 2.8, smooth=False)
    F.shape(path([(-60, -40), (-70, -28), (-74, -14)], [(-74, -14), (-66, -15), (-60, -24), (-52, -34)]), D, sh=(-1, -1)); F.shape(np.array([(-73, -36), (-63, -38), (-61, -27), (-71, -25)], float), '#fbfaf4', o=1.0, sh=(-1, -1))
    wheel(F, -42); F.line([(37, -58), (42, -38), (48, -17)], INK, 7.6); F.line([(37, -58), (42, -38), (48, -17)], '#aeb0ba', 5.0); wheel(F, 48); F.shape(ell(48, -17, 3.4), '#aeb0ba', o=1.0, sh=(-.8, -.8))
    # rear half: engine, exhaust, side cover
    F.shape(cr([(-34, -26), (-10, -27), (-4, -18), (-10, -10), (-26, -9), (-38, -15)]), '#5a5863', dark='#3f3d47', sh=(-2, -2)); F.shape(ell(-22, -18, 5.4), '#8a8c97', o=1.0, sh=(-1, -1))
    F.shape(limb([V(-26, -12), V(-44, -14), V(-66, -19)], [3.0, 4.4, 5.2]), '#c4c6ce', dark='#8f919c', light='#eceef3', sh=(-.6, -2.2)); F.shape(ell(-68.6, -19.6, 2.4, 3.6, -.2), '#35333d', o=.9, sh=(0, 0)); F.line([(-58, -21), (-46, -18.4)], '#ffffff', 1.3, .8)
    F.shape(path([(-68, -41), (-62, -47), (-44, -49), (-14, -48), (0, -44)], [(0, -44), (1, -32), (-3, -20)], [(-3, -20), (-12, -21), (-22, -29), (-34, -34.6), (-50, -35), (-60, -36.6), (-68, -41)]), col, dark=d, light=l, sh=(-3, -3)); F.line([(-60, -42.6), (-40, -42.6), (-20, -38.4), (-6, -29)], cream, 2.4)
    F.shape(cr([(-71, -43.6), (-67, -47.4), (-60.6, -47), (-60.4, -42), (-66, -39.6)]), '#e23c34', light='#ff7a68', o=1.0, sh=(-1, -1))
    F.shape(path([(-57, -48.6), (-54, -53.6), (-46, -54.4), (-34, -52), (-14, -53), (-1, -50.6), (2, -46.4)], [(2, -46.4), (-20, -45.6), (-57, -48.6)]), D, dark='#222129', light='#514f5b', sh=(-1.6, -2.2))
    if box or spare: F.line([(-72, -53), (-40, -53)], INK, 4.4, smooth=False); F.line([(-72, -53), (-40, -53)], '#8a8c97', 2.0, smooth=False)
    if box:
        F.shape(cr([(-77, -56), (-77.6, -84), (-38.6, -84), (-38, -56), (-41, -54), (-74, -54)], t=.06), box, dark=dim(box, .72), light=mix(box, '#ffffff', .16), sh=(-4, -3)); F.shape(cr([(-79.6, -84), (-79, -91), (-75, -94), (-41, -94), (-37, -91), (-36.4, -84), (-40, -82), (-76, -82)], t=.08), mix(box, '#ffffff', .12), dark=dim(box, .84), sh=(-3, -2)); F.shape(ell(-57.8, -68.6, 10, 10), '#fbf3df', o=1.0, sh=(-1.4, -1.4))
        b = V(-57.8, -67.6); F.shape(b + cr([(-6, 0), (6, 0), (4.4, 4.4), (1.8, 5.8), (-1.8, 5.8), (-4.4, 4.4)], t=.12), '#e2543c', o=.8, sh=(-.8, -.8)); F.line([b + V(-5, -.2), b + V(5, -.2)], '#f7cf6b', 1.5); [F.line([b + V(x, -2.4), b + V(x + 1, -4), b + V(x - .3, -5.4)], '#e2543c', 1.0) for x in (-2.6, .2, 3)]; F.shape(np.array([(-61, -86), (-54.6, -86), (-54.6, -79.6), (-61, -79.6)], float), '#e9b84a', o=.9, sh=(-.8, -.8))
    if spare: F.shape(path([(-70, -56), (-69, -66), (-60, -73), (-50, -71.6), (-43.6, -63), (-43, -56)], [(-43, -56), (-56, -53.6), (-70, -56)]), spare, dark=dim(spare, .74), light=mix(spare, '#ffffff', .3), sh=(-2.4, -2), more=lambda F: F.line([(-57, -76), (-52, -66), (-52, -52)], '#fdf0dc', 4)); F.shape(path([(-71, -57.6), (-56, -55.4), (-43, -57.6), (-35, -57)], [(-35, -57), (-37, -53.8), (-56, -52.4), (-70, -54.4), (-71, -57.6)]), dim(spare, .62), o=1.0, sh=(-1, -1.4)); F.line([(-66, -61), (-62.6, -67)], '#ffffff', 1.9, .75)
    # floor, leg shield, front
    F.shape(path([(-8, -21), (12, -20.4), (24, -22), (30, -15), (24, -10)], [(24, -10), (6, -9.4), (-6, -11), (-8, -21)]), cream, dark=dim(cream, .82), sh=(-1.6, -1.8)); F.line([(-6, -19.4), (10, -18.8), (21, -20)], D, 2.0)
    F.shape(path([(20, -18), (22.4, -36), (23.6, -54), (21.6, -70)], [(21.6, -70), (28, -73), (34, -69)], [(34, -69), (38.4, -52), (37.6, -33), (32, -17), (26, -11), (20, -18)]), cream, dark=dim(cream, .82), sh=(-2.8, -1.8)); F.shape(path([(28.4, -69), (34, -69), (38.4, -52), (37.6, -33), (32.6, -18.6)], [(32.6, -18.6), (31.8, -36), (32, -54), (28.4, -69)]), col, dark=d, light=l, sh=(-1.6, -1)); F.shape(ell(35, -47, 2.4, 3.2), '#f6a63a', light='#ffd27a', o=.9, sh=(-.6, -.6))
    F.shape(path([(27, -24), (32, -35), (45, -40.6), (59, -36.6), (67, -25)], [(67, -25), (60, -27), (50, -30.4), (40, -29), (33, -21.4), (27, -24)]), col, dark=d, light=l, sh=(-2, -2.4)); F.line([(37, -33.6), (46, -36.6), (55, -34.4)], '#ffffff', 1.6, .6)
    F.line([(23, -80), (19, -90), (18, -96)], INK, 3.6); F.line([(23, -80), (19, -90), (18, -96)], '#54535e', 1.4); F.shape(ell(17.4, -99.6, 6.2, 4.6, -.25), '#3c3b45', o=1.15, sh=(-1, -1)); F.fill([ell(17.0, -99.8, 4.4, 3.0, -.25)], '#bfe3f2')
    F.shape(cr([(17, -74.6), (18.6, -81), (27, -85), (37, -83.6), (42.6, -77), (40.4, -69.6), (32, -67), (22, -68.6)], t=.17), col, dark=d, light=l, sh=(-2.4, -2.4)); F.shape(ell(39.6, -76.6, 4.0, 5.4, -.12), '#fff3c4', dark='#e8c873', o=1.0, sh=(-1, -1)); F.fill([ell(38.8, -78.4, 1.4, 1.8)], '#ffffff')
    F.line([(23, -77.6), (9.6, -78.6)], INK, 7.6, smooth=False); F.line([(23, -77.6), (9.6, -78.6)], '#45434e', 5.0, smooth=False); F.line([(25, -73.6), (14, -73)], INK, 2.0)
BIKE = dict(driver=dict(col='#48945a', box='#3f9a53'), tuan=dict(col='#4fa3d0', spare='#f0873c'))
def ride(F, who):
    sp = dict(CAST[who], o=1.25 / U); w = dict(W, **sp.get('walk', {})); r = lambda x, y: ('to', (x / U, y / U))
    p = still(sp, hip=w['hip'] - SEAT / U, lean=.20, near=((6 - HX) / U, 0, 20 / U), far=((14 - HX) / U, 0, 20 / U), arms=(r(13 - HX - 5, SEAT - 78.6), r(19 - HX - 4, SEAT - 79))); p.arms = [a[:3] + (.12,) for a in p.arms]; p.name = 'ride'; p.hands = ('fist', 'fist'); p.items = {}
    def between(F, p, sp): o = F.o; F.c.save(); F.c.scale(1 / U, 1 / U); F.c.translate(-HX, 0); F.o = 1.25; scooter(F, **BIKE[who]); F.c.restore(); F.o = o
    sp['midleg'] = between; F.c.save(); F.c.translate(HX, 0); F.c.scale(U, U); wear.person(F, p, sp); h, f, s = HEAD[who] if who in HEAD else OLD7[who] + (1.0,); t = p.turn - .05
    F.o = 1.25; F.c.translate(*p.neck); F.c.rotate(t); F.c.scale(s, s); h(F); f(F, 'happy'); F.c.restore(); return [round(float(p.neck[0] * U + HX), 2), round(float(p.neck[1] * U), 2), round(t, 4)]
def crop(F, ox, oy, k=OUT):
    im = down(F.np(), K // k); ys, xs = np.where(im[..., 3] > 0); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; assert x0 > 0 and y0 > 0 and x1 < im.shape[1] and y1 < im.shape[0]; h, w = y1 - y0, x1 - x0
    return im[y0:y1, x0:x1], dict(lw=w / k, lh=h / k, ax=round(float((ox * k - x0) / w), 4), ay=round(float((oy * k - y0) / h), 4))
def wave_arm(who):
    """near arm up with an open hand, (0,0) = shoulder"""
    sp = CAST[who]; u = sp.get('u', 1.0); F = Fig(110, 100, 30, 76, K); F.c.scale(u, u); F.o = 1.25 / u; F.swing = 0; F.cane = None; F.pocket = None; w = dict(W, **sp.get('walk', {})); wear.arm(F, bend(V(0, 0), 2.05, .55, w['arm']), sp, 0, None, 'open'); return crop(F, 30, 76)
def all_rides():
    out = {f'arm_{w}': wave_arm(w) for w in CAST}
    for w, b in (('driver', 'bike_green'), ('tuan', 'bike_blue')):
        F = Fig(200, 200, 96, 190, K); h = ride(F, w); im, m = crop(F, 96, 190); m.update(head=h, headSize=U); out[f'ride_{w}'] = im, m
        F = Fig(200, 200, 96, 190, K); scooter(F, stand=1, **BIKE[w]); out[b] = crop(F, 96, 190)
    return out
if __name__ == '__main__':
    P = all_rides(); H = 185 * 4; bg = np.zeros((H * 2, 760 * 3, 3), np.float32); bg[:] = (206, 186, 160); x = 90 * 4
    def put_(im, m, x, y, k=2, fl=0):
        a = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC).astype(np.float32); ax = m['ax'] * a.shape[1]; a, ax = (a[:, ::-1], a.shape[1] - ax) if fl else (a, ax); X, Y = int(x - ax), int(y - m['ay'] * a.shape[0]); b = bg[Y:Y + a.shape[0], X:X + a.shape[1]]; al = a[:b.shape[0], :b.shape[1], 3:] / 255; b[...] = a[:b.shape[0], :b.shape[1], :3] * al + b * (1 - al)
    for i, n in enumerate(('ride_driver', 'ride_tuan', 'bike_green')): put_(*P[n], 340 + i * 680, 720); print(n, {k: v for k, v in P[n][1].items()})
    put_(*P['bike_blue'], 340, H + 700)
    for i, w in enumerate(CAST): put_(*P[f'arm_{w}'], 760 + (i % 7) * 215, H + 250 + (i // 7) * 330)
    cv2.imwrite(sys.argv[1], bg.clip(0, 255).astype(np.uint8)[..., ::-1])
