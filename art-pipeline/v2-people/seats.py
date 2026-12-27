"""Everybody at the table, all from one skeleton per person, so the parts always fit:
cust_X_sit (no near arm), cust_X_sit_eat (far arm put down, only for who holds something), cust_X_sit_front (far hand and cane, in front of the table),
sarm_X_rest / wave / eat0 / eat1 / tap / thumb (near arm, anchor = shoulder), cust_X_body and cust_X_front = the same parts put together for the old way.
Numbers here: x from the middle of the stool, y from the ground (minus = up), world units, looking right. The kid is mirrored when he is painted."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import *; from heads import *; import wear, cast
GROUND, OX, OY, CW, CH = 425.0, 104, 208, 236, 222
def ground_basket(F): cast.basket(F, (V(0, 0), V(-46, -39.4), V(-46, -39.4), 0))
def ground_case(F): cast.case(F, (V(0, 0), V(0, 0), V(-42, -40), math.pi / 2))
def book(F, A):
    c = A[2] + V(9, -8); o = F.o
    for s, col in ((-1, '#d9483f'), (1, '#c23d36')): F.shape(np.array([c, c + V(12 * s, -2.6), c + V(12 * s, 13.4), c + V(0, 16)]), col, o=o, sh=(-1.4, -1.2))
    for s in (-1, 1): F.fill([np.array([c + V(.6 * s, 1.0), c + V(10.8 * s, -1.4), c + V(10.8 * s, 11.6), c + V(.6 * s, 14)])], '#fff8e8'); [F.line([c + V(2.4 * s, 3.8 + 2.7 * i), c + V(9 * s, 2.4 + 2.7 * i)], '#b9a78c', .8, smooth=False) for i in range(3)]
    F.line([c + V(0, .6), c + V(0, 15.4)], INK, .8)
def stick_pair(F, back, tip, s=1.0):
    d = (tip - back) / math.hypot(*(tip - back)); n = V(-d[1], d[0]) * s
    for w, col in ((3.5, INK), (1.7, '#b06e40')):
        for k in (-1, 1): F.line([back + n * k * 2.0, tip + n * k * 1.0], col, w * s, smooth=False)
    for k in (-1, 1): F.line([back + n * (k * 2.0 - .3), back + n * (k * 1.6 - .3) + d * 16 * s], '#dba574', .6 * s, .9, smooth=False)
def chop(tip, s):
    """chopsticks through the hand to the tip, always the same length"""
    def f(F, A): hc = A[2] + 7 * V(math.cos(A[3]), math.sin(A[3])); d = (tip - hc) / math.hypot(*(tip - hc)); stick_pair(F, tip - d * max(36 * s, math.hypot(*(tip - hc)) + 9 * s), tip, s)
    return f
LEG = dict(L=(36.5, 50), arm=(30, 29))       # the first seven sit like in the mockup: thighs flat, long shins
MOUTH = dict(student=(15.2, -5.8), office=(14.4, -6.6), driver=(18, -3), tourist=(13, -6), mom=(17, -6.2), auntie_c=(8.6, -6.6), kid=(8.8, -6), na=(13.1, -4), tuan=(15.6, -4.6), hoa=(15.1, -4.3), minh=(16.2, -2.4), ben=(15.6, -3.8), tu=(15.7, -2.7))
# each hand = (wrist x, wrist y, angle, kind). foot = (ankle x, pitch, up)
POINTER = dict(seat=64, dx=9.5, lean=.18, rig=dict(LEG, T=70.5, sy=-55), near=(36, 0, 0), far=(48, 0, 9), farhand=(66, -112, -.34, 'point'), fareat=(56, -95, .08, 'rest'), rest=(49, -87, .04, 'rest'))
SEATS = {
 'student': dict(seat=64, dx=4.5, lean=.15, rig=dict(LEG, T=68.5, sy=-54), wide=1.10, near=(36, 0, 0), far=(48, 0, 10), farhand=(51, -110, -2.2, 'fist'), fareat=(56, -95, .08, 'rest'), rest=(36, -110, -.95, 'relax'), over=1),
 'office': dict(seat=64, dx=5, lean=.16, rig=dict(LEG, T=67.5, sy=-53), wide=1.10, near=(36, 0, 0), far=(48, 0, 10), farhand=(63, -103, .05, 'fist'), faritem='sticks', fareat=(56, -95, .08, 'rest'), rest=(37, -107, -.42, 'fist'), watch=1),
 'driver': dict(seat=64, dx=9, lean=.21, rig=dict(LEG, T=75, sy=-59, arm=(31, 30)), wide=1.10, near=(41, 0, 0), far=(51, 0, 14), farhand=(60, -102, .10, 'press'), fareat=(56, -95, .08, 'rest'), rest=(48, -87, .08, 'press')),
 'tourist': dict(seat=64, dx=1, lean=.13, rig=dict(LEG, T=70.5, sy=-55), wide=1.10, near=(37, 0, 0), far=(51, 0, 7), farhand=(68, -131, -1.4, 'fist'), faritem='camera', fareat=(54, -95, .08, 'rest'), rest=(44, -134, -1.0, 'fist'), over=1),
 'mom': dict(POINTER, wide=1.06), 'auntie_c': dict(POINTER, wide=1.10),
 'kid': dict(seat=58.5, dx=.5, lean=.05, mirror=1, rig=dict(arm=(27, 25)), near=(23, -14, 24), far=(31, -6, 28), farhand=(41, -104, -.22, 'point'), fareat=(27, -90, .15, 'rest'), rest=(17, -78, -.10, 'relax'), eat0=(23, -97, .32, 'hold'), tip=(51, -93), tap=(25, -87, .15, 'drum'), thumb=(24, -91, -.12, 'thumb')),
 'na': dict(seat=66, dx=8, lean=.13, near=(32, -16, 23), far=(41, -6, 27), farhand=(51, -92, .10, 'rest'), rest=(42, -87, .16, 'rest'), eat0=(38, -100, .36, 'hold'), tip=(71, -95), tap=(38, -90, .15, 'drum'), thumb=(37, -95, -.12, 'thumb')),
 'tuan': dict(seat=66, dx=5, lean=.17, near=(37, 0, 0), far=(50, 0, 0), farhand=(59, -94, .06, 'rest'), rest=(48, -88, .15, 'fist')),
 'hoa': dict(seat=66, dx=5, lean=.16, near=(37, 0, 0), far=(50, 0, 0), farhand=(59, -94, .10, 'rest'), rest=(48, -89, .14, 'rest'), floor=ground_basket),
 'minh': dict(seat=66, dx=4, lean=.13, near=(36, 0, 0), far=(49, 0, 0), farhand=(58, -93, .12, 'rest'), rest=(28, -111, None, 'fist'), watch=1, floor=ground_case),
 'ben': dict(seat=66, dx=5, lean=.15, near=(37, 0, 0), far=(50, 0, 0), farhand=(52, -110, -.55, 'fist'), faritem='book', rest=(48, -88, .14, 'rest'), camsw=-.08),
 'tu': dict(seat=66, dx=5, lean=.20, near=(37, 0, 0), far=(50, 0, 0), farhand=(57, -92, .12, 'rest'), rest=(39, -88, .75, 'fist'), cane=((21, -1.5), (39, -88)), thumb=(50, -101, -.10, 'thumb')),
}
ARMS = ('rest', 'wave', 'eat0', 'eat1', 'tap', 'thumb', 'eat0_near')     # eat0_near = for the fourth seat, where the dish stands close
class Sitter:
    def __init__(s, who):
        s.who = who; S = s.S = SEATS[who]; base = CAST[who]; s.u = u = base.get('u', 1.0); s.sp = sp = dict(base, walk=dict(base.get('walk', {}), **S.get('rig', {}))); sp.pop('mod', None)
        if 'wide' in S: sp['wide'] = S['wide'] * base.get('wide', 1.0)
        s.w = w = dict(W, **sp['walk']); s.q = lambda x, y: V((x - S['dx']) / u, y / u); foot_ = lambda f: ((f[0] - S['dx']) / u, f[1], f[2] / u)
        s.p = p = still(sp, hip=w['hip'] * sp.get('scale', 1) - S['seat'] / u, lean=S['lean'], near=foot_(S['near']), far=foot_(S['far'])); p.name = 'sit'; p.items = {}; p.cane = None; s.pose = 'sit'
        s.so, s.fo = p.arms[0][0], p.arms[1][0]; s.neck = p.neck; Fd = s.fig(); s.person(Fd, 'sit', far=0); s.torso = p.torso
    def fig(s):
        F = Fig(CW, CH, OX, OY, K); F.mx = -1 if s.S.get('mirror') else 1; F.o = 1.25 / s.u; F.swing = 0; F.cane = None; F.pocket = mix(s.sp['pants']['col'], '#ffffff', .10); return F
    def within(s, F, fn): F.c.save(); F.c.scale(F.mx, 1); F.c.translate(s.S['dx'], 0); F.c.scale(s.u, s.u); fn(F); F.c.restore(); return F
    def grab(s, o, h): x, y, an, kind = h; return reach(o, s.q(x, y), s.w['arm'], -1, an), kind
    def far_arm(s, eat):
        S = s.S; A, kind = s.grab(s.fo, S['fareat'] if eat else S['farhand']); it, ov = None, None; i = None if eat else S.get('faritem')
        if i == 'book': it = book
        if i == 'camera': ov = lambda F, A: s.camera(F)
        if i == 'sticks': it = lambda F, A: stick_pair(F, s.q(38, -114), s.q(84, -96), 1 / s.u)
        return A, kind, it, ov
    def camera(s, F): cast.cam_at(F, s.q(58, -144), -.03)
    def person(s, F, mode, far=1):
        """mode = sit or eat. The whole body without the near arm"""
        p, sp = s.p, s.sp; eat = mode == 'eat'; A, kind, it, ov = s.far_arm(eat); p.arms = [p.arms[0], A]; p.hands = ('relax', kind); p.items = dict(far=it, far_over=ov); p.no_near = 1; p.no_far = not far; p.camsw = s.S.get('camsw', 0); p.nocam = s.S.get('faritem') == 'camera' and not eat
        if s.S.get('floor'): F.c.save(); F.c.translate(OX - OX, 0); s.S['floor'](F); F.c.restore()
        s.within(F, lambda F: (wear.person(F, p, sp), s.cane(F))); return F
    def cane(s, F):
        if 'cane' in s.S: a, b = s.S['cane']; F.cane = s.q(*a); F.o = 1.25 / s.u; cast.cane(F, (None, None, s.q(*b), 0)); F.cane = None
    def near(s, name):
        """joints, hand and things of the near arm"""
        S, sc = s.S, 1 / s.u; over = {}; it = None; ov = cast.watch if S.get('watch') else None; mirror_x = 1
        nx, ny = s.neck[0] * s.u + S['dx'], s.neck[1] * s.u; mx, my = MOUTH[s.who]
        if name == 'wave': return bend(s.so, -2.05, -.55, s.w['arm']), 'open', None, ov
        if name == 'eat1':
            k = 1 if s.u == 1 else .72; A = reach(s.so, s.q(nx + 32 * k, ny + 15 * k), s.w['arm'], -1, -1.95); return A, 'hold', chop(s.q(nx + mx + 3.5, ny + my + 1), sc * (1 if s.u == 1 else .8)), ov
        h = S.get(name) or dict(eat0=(48, -106, .36, 'hold'), tap=(48, -91, .14, 'drum'), thumb=(46, -111, -.14, 'thumb'), eat0_near=(28, -112, .50, 'hold') if s.u == 1 else (24, -105, .45, 'hold'))[name]; A, kind = s.grab(s.so, h)
        if name == 'eat0': it = chop(s.q(*S.get('tip', (76, -94))), sc * (1 if s.u == 1 else .8))
        if name == 'eat0_near': it = chop(s.q(51, -96), sc * (1 if s.u == 1 else .8))
        return A, kind, it, ov
    def arm(s, F, name, part=None):
        A, kind, it, ov = s.near(name)
        return s.within(F, lambda F: wear.arm(F, A, s.sp, 0, s.torso, kind, it, ov) if part is None else wear.arm_part(F, A, s.sp, part, s.torso, kind, ov))
    def world(s, p): return V(p[0] * s.u + s.S['dx'], p[1] * s.u) * (-1 if s.S.get('mirror') else 1, 1)
def px(F, k=OUT): return down(F.np(), K // k)
def crop(im): ys, xs = np.where(im[..., 3] > 0); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; assert x0 > 0 and y0 > 0 and x1 < im.shape[1] and y1 < im.shape[0], 'too big for the canvas'; return im[y0:y1, x0:x1], x0, y0
def pre(a): a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a
def unpre(a): al = a[..., 3:]; o = np.concatenate([np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1e-3), 0), al], -1); o = np.clip(o + .5, 0, 255).astype(np.uint8); o[o[..., 3] < 6] = 0; return o
def on(a, b): a, b = pre(a), pre(b); return unpre(b + a * (1 - b[..., 3:] / 255))
r2 = lambda v: [round(float(v[0]), 2), round(float(v[1]), 2)]
def parts(who, k=OUT):
    """every picture of one person, full canvas, and the numbers"""
    s = Sitter(who); S = s.S; mir = -1 if S.get('mirror') else 1; full = {}; full['sit'] = px(s.person(s.fig(), 'sit'))
    if 'fareat' in S: full['sit_eat'] = px(s.person(s.fig(), 'eat'))
    for n in ARMS if mir > 0 else ARMS[:-1]: full[n] = px(s.arm(s.fig(), n))
    full['wave_up'], full['wave_fore'] = (px(s.arm(s.fig(), 'wave', q)) for q in ('upper', 'fore'))
    edge = int((OX + 30) * k)      # the table starts here
    for m, eat in (('sit', 0), ('sit_eat', 1)):
        if m not in full: continue
        F = s.fig(); A, kind, it, ov = s.far_arm(eat); s.within(F, lambda F: wear.arm(F, A, s.sp, 1, None, kind, it, ov)); f = pre(px(F)); hide = px(s.person(s.fig(), 'eat' if eat else 'sit', far=0))[..., 3:] / 255.; f = unpre(f * (1 - hide)); f[:, :edge] = 0
        if 'cane' in S: f = on(f, px(s.within(s.fig(), s.cane)))
        full[m + '_front'] = f
    full['body'] = on(full['sit'], full['rest']); a = full['rest'].copy(); a[:, :edge] = 0; full['front'] = on(full['sit_front'], a)
    if not S.get('over'): low = [h[1] for h in (S['farhand'], S['rest']) if h[1] > -100]; full['front'][:int((OY + (min(low) - 9 if low else -101)) * k)] = 0     # only what lies on the table, so beard and chin stay in front
    if mir < 0: [full.pop(n) for n in ('front', 'sit_front', 'sit_eat_front')]     # nothing stands in front of the kid
    out = {}; sh = s.world(s.so); nk = s.world(s.neck); ank = s.world(s.p.near[2]); top = -17.0 if s.sp['pants']['kind'] == 'short' and 'sock' in s.sp['shoe'] and s.sp['shoe']['sock'] else -10.0; toe = (s.world(s.p.far[2]) if -S['far'][2] > top + 2 else ank)[0] + 27.5; hem = S['seat'] - dict(shirt=1.5, jacket=6, woman=4, baba=15, kid=5)[s.sp['top'].get('cut', 'shirt')] * s.u + 6 * s.u     # a bit above the hem
    box = {}
    for n, im in full.items(): im, x0, y0 = crop(im); box[n] = (im, x0, y0)
    for n, (im, x0, y0) in box.items():
        h, w = im.shape[:2]; m = dict(lw=w / k, lh=h / k)
        if n in ('sit', 'sit_eat', 'body'):
            X, Y = x0 / k - OX, y0 / k - OY; rel = lambda p: r2((p[0] - X, p[1] - Y)); st = dict(kid=766, driver=594, tourist=916, mom=594, auntie_c=594).get(who, 281.5); fl = who in ('kid', 'na')
            m.update(ax=0, ay=0, at=r2((st + X, GROUND + Y)), stool=st, looks='left' if mir < 0 else 'right', head=rel(nk), shoulder=rel(sh)); fr = {'body': 'front'}.get(n, n + '_front')
            if fr in box: m['front'] = r2(((box[fr][1] - x0) / k, (box[fr][2] - y0) / k))
            m['bend'] = dict(hip=round(float(-hem - Y), 1), foot=None if fl else [round(float(ank[0] - 11.6 - X), 1), round(float(toe - X), 1), round(float(top - Y), 1)], arm=rel(sh), sleeve=s.sp['top']['col'], skin=s.sp['skin'])
            if fl: m['bend']['dangle'] = round(float(-hem - Y + (3 if who == 'kid' else 8)), 1)
            out[f'cust_{who}_{n}'] = im, m
        elif 'front' in n: m.update(ax=0, ay=0, **(dict(over=1) if n == 'sit_front' and S.get('over') else {})); out[f'cust_{who}_{n}'] = im, m
        else:
            nm = 'wave' if n.startswith('wave') else n; A = s.near(nm)[0]; el = s.world(A[1]) - sh; c = el if n == 'wave_fore' else V(0, 0); m.update(ax=round(float(((sh[0] + c[0] + OX) * k - x0) / w), 4), ay=round(float(((sh[1] + c[1] + OY) * k - y0) / h), 4))
            if n != 'wave_fore': m['elbow'] = r2(el)
            m['tip'] = r2(s.world(tip(A)) - sh - c)
            if n == 'eat1' or (S.get('over') and not n.startswith('eat0')): m['over'] = 1
            out[f'sarm_{who}_{n}'] = im, m
    return out, full
