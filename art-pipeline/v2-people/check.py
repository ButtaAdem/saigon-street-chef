"""Numbers check: do standing feet stay on their spot, does the head stay close from picture to picture, do mom and kid hold hands."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import *
J = json.load(open(A + 'people.json')); bad = 0
for w, sp in CAST.items():
    u = sp.get('u', 1.0); step = sp['walk']['S'] / 4; slip = 0; P = [pose(w, i) for i in range(8)]
    for far in (0, 1):
        pl = sp['walk'].get('planted2' if far and 'planted2' in sp['walk'] else 'planted', [1] * 5 + [0] * 3)
        for q in range(8):
            if pl[q] and pl[(q + 1) % 8]:
                a, b = P[(q + 4 * far) % 8], P[(q + 1 + 4 * far) % 8]; c = lambda p, l: (lambda L, h: rot(V(BALL if h else HEEL, ANK), L[3]) + L[2])(p.far if far else p.near, l); on = 0 if q == 0 else 1
                d = (c(b, on)[0] - c(a, on)[0]) + step; slip = max(slip, abs(d) * u)
    H = np.array([p.neck for p in P]) * u; jump = np.abs(np.diff(np.vstack([H, H[:1]]), axis=0)).max(0); low = max((J[f'walk_{w}_{i}']['ay'] - 1) * J[f'walk_{w}_{i}']['lh'] for i in range(8)); total = -np.mean(H[:, 1])
    print(f'{w:9} foot slip {slip:.2f}  head jump x {jump[0]:.1f} y {jump[1]:.1f}  neck height {total:.0f}  speed {J[f"walk_{w}_0"]["step"] / 4 * J[f"walk_{w}_0"]["fps"]:.0f}'); bad += slip > 1.2
a = [np.array(J[f'walk_mom_{i}']['hand2']) - np.array(J[f'walk_kid_{i}']['hand']) for i in range(8)]; print('kid stands this far in front of mom', np.round(a, 1).tolist()); sys.exit(int(bad))
