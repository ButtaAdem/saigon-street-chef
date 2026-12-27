"""Make people.webp and people.json. python build.py [names]   (no names = everybody who is in the cast)"""
import sys, os, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2; from PIL import Image; from rig import *; import wear; from cast import CAST, POSES, OWN, posed
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', ''); K, OUT = 8, 2
def pose(who, i):
    if isinstance(i, str): return posed(who, i)
    p = walk(CAST[who], i); CAST[who]['mod'](p) if 'mod' in CAST[who] else None; return p
def down(a, f):
    """premultiplied BGRA, bigger -> smaller, back to straight RGBA uint8"""
    a = cv2.resize(a, None, fx=1 / f, fy=1 / f, interpolation=cv2.INTER_AREA); al = a[..., 3:].astype(np.float32); rgb = np.where(al > 0, a[..., 2::-1].astype(np.float32) * 255 / np.maximum(al, 1), 0); o = np.concatenate([rgb.clip(0, 255), al], -1).astype(np.uint8); o[o[..., 3] < 6] = 0; return o
def shot(who, i, out=OUT):
    sp = CAST[who]; u = sp.get('u', 1.0); p = pose(who, i); w, h, ox, oy = 232, 224, 116, 212; F = Fig(w, h, ox, oy, K); F.c.scale(u, u); wear.person(F, p, sp); im = down(F.np(), K // out)
    ys, xs = np.where(im[..., 3] > 0); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    assert x0 > 0 and y0 > 0 and x1 < im.shape[1] and y1 < im.shape[0], (who, i, 'too big for the canvas')
    ground = 0 if getattr(p, 'name', '') != 'hop' else y1 / out - oy; im = im[y0:y1, x0:x1]; lw, lh = im.shape[1] / out, im.shape[0] / out; ax, ay = ox - x0 / out, oy + ground - y0 / out; r = lambda v: [round(float(v[0]) * u, 2), round(float(v[1]) * u - ground, 2)]
    m = dict(lw=lw, lh=lh, ax=round(ax / lw, 4), ay=round(ay / lh, 4), head=r(p.neck) + [round(p.turn, 4)], hip=r(p.hip), hand=r(tip(p.arms[0])), hand2=r(tip(p.arms[1])))
    if sp.get('flip'): m['flip'] = 1
    if not isinstance(i, str): m['step'] = round(p.S * u, 2); m['fps'] = sp.get('fps', 10)
    return im, m
def tip(A): return A[2] + 6 * V(math.cos(A[3]), math.sin(A[3]))
def sprites(who):
    out = {f'walk_{who}_{i}': shot(who, i) for i in range(8)}; out.update({f'{n}_{who}': shot(who, n) for n in list(POSES) + [n for n in OWN.get(who, {}) if n not in POSES]}); return out
def sheet(im, name, width=4096, q=76, pad=4, aq=75):
    """shelf packing, tallest first, colour bleeds 4 px under the clear pixels"""
    items = sorted(im.items(), key=lambda t: -t[1][0].shape[0]); x = y = pad; row = 0; pos = {}
    for n, (a, m) in items:
        h, w = a.shape[:2]
        if x + w + pad > width: x = pad; y += row + pad; row = 0
        pos[n] = (x, y); x += w + pad; row = max(row, h)
    H = int(math.ceil((y + row + pad) / 8) * 8); S = np.zeros((H, width, 4), np.uint8); J = {}
    for n, (a, m) in im.items(): x, y = pos[n]; h, w = a.shape[:2]; S[y:y + h, x:x + w] = a; J[n] = dict(x=x, y=y, w=w, h=h, **m)
    al = S[..., 3]; d, l = cv2.distanceTransformWithLabels((al == 0).astype(np.uint8), cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.where(al > 0); lut = np.zeros((l.max() + 1, 3), np.uint8); lut[l[ys, xs]] = S[ys, xs, :3]; near = (al == 0) & (d < 4); S[near, :3] = lut[l[near]]
    Image.fromarray(S).save(A + name + '.webp', quality=q, method=6, exact=True, alpha_quality=aq, use_sharp_yuv=True); json.dump(dict(J, _size=[width, H]), open(A + name + '.json', 'w'), separators=(',', ':')); print(name, (width, H), len(J), 'pictures', os.path.getsize(A + name + '.webp') // 1024, 'KB')
if __name__ == '__main__':
    im = {}
    for w in sys.argv[1:] or CAST: im.update(sprites(w))
    if not sys.argv[1:]: import rides; im.update(rides.all_rides())
    sheet(im, 'people', q=82, aq=80)
