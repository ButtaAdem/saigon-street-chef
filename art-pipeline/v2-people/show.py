"""Look at walks: strips with real heads. python show.py student office ..."""
import sys, os, json, cv2; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import *; from cast import CAST, posed; import wear, heads
SPR = os.path.join(os.environ.get('ART_HOME', '.'), 'work', 'spr', '')   # big pictures from the first pipeline
REF = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'kitchen.json')))
_h = {}
def headpic(who, mood='happy', K=4):
    if (who, mood, K) not in _h and who in heads.HEAD:
        P, m = heads.head_pics(who); r = [cv2.resize(P[n], (round(m['lw'] * K), round(m['lh'] * K)), interpolation=cv2.INTER_AREA).astype(np.float32) for n in ('head', mood)]; _h[who, mood, K] = (r[1] + r[0] * (1 - r[1][..., 3:] / 255), m)
    if (who, mood, K) not in _h:
        r = [cv2.imread(SPR + f'cust_{who}_{n}.png', -1).astype(np.float32) for n in ('head', mood)]; m = REF[f'cust_{who}_head'] if f'cust_{who}_head' in REF else json.load(open(SPR + '../regulars.json'))[f'cust_{who}_head']
        for a in r: a[..., :3] *= a[..., 3:] / 255
        r = [cv2.resize(a, (round(m['lw'] * K), round(m['lh'] * K)), interpolation=cv2.INTER_AREA) for a in r]; a = r[1] + r[0] * (1 - r[1][..., 3:] / 255); _h[who, mood, K] = (a, m)
    return _h[who, mood, K]
def blend(bg, im, x, y):
    """premultiplied im over bg (float), whole pixels"""
    x, y = int(round(x)), int(round(y)); h, w = im.shape[:2]; X0, Y0, X1, Y1 = max(0, x), max(0, y), min(bg.shape[1], x + w), min(bg.shape[0], y + h)
    if X1 > X0 and Y1 > Y0: t = im[Y0 - y:Y1 - y, X0 - x:X1 - x]; b = bg[Y0:Y1, X0:X1]; b[...] = t[..., :b.shape[2]] + b * (1 - t[..., 3:4] / 255)
def body(sp, p, k=8):
    """returns premultiplied BGRA float at k px per unit, and the ground point in pixels"""
    F = Fig(210, 250, 100, 236, k); u = sp.get('u', 1.0); F.c.scale(u, u); wear.person(F, p, sp); return F.np(), (F.ox * k, F.oy * k)
def full(who, p, K=4, mood='happy', head=None):
    sp = CAST[who]; u = sp.get('u', 1.0); b, (gx, gy) = body(sp, p); s = K / 8; b = cv2.resize(b, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).astype(np.float32); h, m = headpic(head or who, mood, K); fl = sp.get('flip')
    c = (gx * s + p.neck[0] * u * K, gy * s + p.neck[1] * u * K); ax = m['ax'] * h.shape[1]; h2 = h[:, ::-1] if fl else h; ax = h.shape[1] - ax if fl else ax
    M = cv2.getRotationMatrix2D((ax, m['ay'] * h.shape[0]), -math.degrees(p.turn), 1); M[0, 2] += c[0] - ax; M[1, 2] += c[1] - m['ay'] * h.shape[0]; w = cv2.warpAffine(h2.copy(), M, (b.shape[1], b.shape[0]), flags=cv2.INTER_LINEAR); out = w + b * (1 - w[..., 3:] / 255); return out, (gx * s, gy * s)
def pose(who, i):
    if isinstance(i, str): return posed(who, i)
    sp = CAST[who]; p = walk(sp, i); sp['mod'](p) if 'mod' in sp else None; return p
def strip(who, K=3, mood='happy', seq=range(8), W_=118):
    H_ = 232; bg = np.zeros((H_ * K, W_ * len(seq) * K, 3), np.float32); bg[:] = (150, 186, 206); bg[int((H_ - 14) * K):] = (130, 160, 178)
    for j, i in enumerate(seq):
        p = pose(who, i); im, (gx, gy) = full(who, p, K, mood); blend(bg, im, (j + .47) * W_ * K - gx, (H_ - 14) * K - gy); print(who, i, getattr(p, 'warn', '')) if hasattr(p, 'warn') else None
    return bg.clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    st = '-s' in sys.argv; a = np.vstack([strip(w, 2, seq=['stand', 'crouch', 'hop', 'cheer'], W_=170) if st else strip(w, 2) for w in sys.argv[2:] if w != '-s']); cv2.imwrite(sys.argv[1], a); print(a.shape)
