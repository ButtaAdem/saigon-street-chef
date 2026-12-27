"""Make regulars.webp and regulars.json: the six regulars sitting at the table, their heads and faces, the joy face for the old seven, and the round photos."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import *; from heads import *; import wear, cast; from old7 import OLD7, KJ, old_pics
from seats import SEATS, parts
BACK = dict(na=('#ffd9df', '#ffb9c6'), tuan=('#d5eec9', '#aedb9f'), hoa=('#ecdcf5', '#d3b5e6'), minh=('#ffeebf', '#ffdb85'), ben=('#cdeaf5', '#9fd3ea'), tu=('#fbe0c0', '#f3c48c'))
def photo(who, size=92, k=OUT):
    """a round photo in a thin wooden frame, body from the skeleton, head and joy face on top"""
    sp = CAST[who]; u = sp.get('u', 1.0); p = still(sp, **{**cast.POSES['stand'], 'lean': 0, 'turn': -.05}); p.hands = ('relax', 'relax'); p.items = {}; p.camsw = 0; p.nocam = 0; p.name = 'photo'; R0 = size / 2 - 2; F = Fig(size, size, size / 2, size / 2, K); c0, c1 = BACK[who]
    F.shape(ell(0, 0, R0, n=90), c0, o=1.4, sh=(0, 0), glow=0); F.c.save(); F.path([ell(0, 0, R0 - 4.2, n=90)]); F.c.clip()
    for i in range(12): a = i * math.pi / 6; F.fill([np.array([(0, 6), (70 * math.cos(a), 6 + 70 * math.sin(a)), (70 * math.cos(a + .26), 6 + 70 * math.sin(a + .26))])], c1, .75)
    z = .86 if who not in ('hoa', 'ben') else .74; z = z / (1 if u == 1 else .98); P = dict(hoa=(-6, 24), ben=(-6, 23), tu=(-8, 15), na=(-8, 23), minh=(-8, 24), tuan=(-7, 25))[who]
    F.c.save(); F.c.translate(P[0], P[1]); F.c.scale(z * u, z * u); F.c.translate(-p.neck[0], -p.neck[1]); wear.person(F, p, sp); F.c.restore()
    h, f, s = HEAD[who]; F.o = 1.25; F.c.save(); F.c.translate(*P); F.c.rotate(-.06); F.c.scale(z * s, z * s); h(F); f(F, 'joy'); F.c.restore(); F.c.restore()
    for lw, col in ((6.6, INK), (4.2, '#c98f52')): q = ell(0, 0, R0 - 2.2, n=90); F.line(np.vstack([q, q[:1]]), col, lw, smooth=False)
    q = ell(-.4, -.4, R0 - 1.6, n=90)[45:75]; F.line(q, '#eebf85', 1.3, .9, smooth=False); return down(F.np(), K // k), dict(lw=size, lh=size, ax=.5, ay=.5)
def straight(P, m, u=1): return {n: (down(a, K // OUT), dict(m)) for n, a in P.items()}
if __name__ == '__main__':
    im = {}
    for w in SEATS: im.update(parts(w)[0])
    for w in HEAD:
        P, m = head_pics(w); im[f'photo_{w}'] = photo(w)
        for n, t in straight(P, m).items(): im[f'cust_{w}_{n}'] = t
    for w in OLD7:   # the seven from the first build, same names, boxes and anchors as in kitchen.json, so this sheet wins
        P, m = old_pics(w)
        for n, a in P.items(): im[f'cust_{w}_{n}'] = (down(a, 4), dict(m)); assert im[f'cust_{w}_{n}'][0].shape[:2] == (KJ[f'cust_{w}_{n if n != "joy" else "happy"}']['h'], KJ[f'cust_{w}_head']['w'])
    sheet(im, 'regulars')
