"""Numbers check of the finished sheet: does sit + rest arm look exactly like the whole body, is there any gap at the shoulder, do all arms share the shoulder."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import *; import poses
J = S['regulars'][1]; bad = 0
def flat(fn): b = np.zeros((300 * K, 420 * K, 3), np.float32); b[:] = (150, 186, 206); fn(b); return b
def body(b, w, n): im, m = find(f'cust_{w}_{n}'); put(b, im, m, m['at'][0] - m['stool'] + 200, m['at'][1] - 170); return m
for w in [n[5:-4] for n in J if n.startswith('cust_') and n.endswith('_sit')]:
    a = flat(lambda b: body(b, w, 'body'))
    def parts(b): m = body(b, w, 'sit'); put(b, *find(f'sarm_{w}_rest'), m['at'][0] - m['stool'] + 200 + m['shoulder'][0], m['at'][1] - 170 + m['shoulder'][1])
    d = np.abs(a - flat(parts)).max(-1); seat = 1 if w == 'kid' else 0; g1, g2 = plate(), plate(); poses.seated(g1, w, seat, 'rest', dish=None, body='body'); poses.seated(g2, w, seat, 'rest', dish=None); e = np.abs(g1 - g2).max(-1)
    sit = J[f'cust_{w}_sit']; sh = [round(sit['at'][i] + sit['shoulder'][i], 1) for i in (0, 1)]; eat = J.get(f'cust_{w}_sit_eat', sit); sh2 = [round(eat['at'][i] + eat['shoulder'][i], 1) for i in (0, 1)]
    # gap: around the shoulder every arm must cover the hole completely
    holes = []
    for n in poses.JOBS: im, m = find(f'sarm_{w}_{n[0]}'); x, y = int(m['ax'] * m['w']), int(m['ay'] * m['h']); holes.append(im[max(0, y - 6):y + 7, max(0, x - 6):x + 7, 3].min())
    ok = np.percentile(d, 99.99) < 40 and (e > 60).sum() < 60 and min(holes) > 250 and max(abs(sh[0] - sh2[0]), abs(sh[1] - sh2[1])) < .2; bad += not ok
    print(f'{w:9} body vs parts: mean {d.mean():.3f} worst {d.max():.0f}, whole picture: worst {e.max():.0f}, pixels off {(e > 60).sum()}, shoulder {sh} {sh2}, cover {min(holes):.0f}', 'ok' if ok else 'LOOK')
sys.exit(bad)
