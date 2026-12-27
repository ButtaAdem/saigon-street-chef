"""One strip per person at a real table with a real dish, made only from the finished files, in the order the game should draw:
rest, wave left, wave right, eat0, eat1, tap, thumb. python poses.py out.jpg names..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import *
STOOL, DISH = [281.5, 594, 916], [(376, 344), (688, 344), (1000, 345)]
def seated(bg, who, seat, name, mood='happy', dish='dish_pho', swing=0.0, table=True, body=None):
    """body = draw cust_X_body the old way instead of the parts"""
    left = who == 'kid'; X0 = 766 if left else STOOL[seat]; sit = body or ('sit_eat' if name.startswith('eat') and f'cust_{who}_sit_eat' in S['regulars'][1] else 'sit'); im, m = find(f'cust_{who}_{sit}'); X, Y = X0 + m['at'][0] - m['stool'], m['at'][1]
    put(bg, im, m, X, Y)
    if table and not left: t, tm = find(f'table_{seat + 1}'); put(bg, t, tm, *tm['at'])
    def head():
        for n in ('head', mood): h, hm = find(f'cust_{who}_{n}'); put(bg, h, hm, X + m['head'][0], Y + m['head'][1])
    def front(): f, fm = find(f'cust_{who}_front' if body else f'cust_{who}_{sit}_front'); put(bg, f, fm, X + m['front'][0], Y + m['front'][1])
    def plate_(): d, dm = find(dish); put(bg, d, dm, *DISH[seat], k=.5)
    if body: head(); front() if 'front' in m else None; plate_() if dish else None; return
    a, am = find(f'sarm_{who}_{name}'); sx, sy = X + m['shoulder'][0], Y + m['shoulder'][1]
    def arm():
        if name == 'wave' and swing:   # upper arm stays, forearm turns around the elbow
            u, um = find(f'sarm_{who}_wave_up'); f, fm = find(f'sarm_{who}_wave_fore'); put(bg, u, um, sx, sy); put(bg, f, fm, sx + um['elbow'][0], sy + um['elbow'][1], swing)
        else: put(bg, a, am, sx, sy)
    has = 'front' in m; fo = has and find(f'cust_{who}_{sit}_front')[1].get('over')     # over = in front of the head
    if has and not fo: front()
    if dish: plate_()
    if not am.get('over'): arm()
    head()
    if fo: front()
    if am.get('over'): arm()
JOBS = (('rest', 0, 'happy'), ('wave', -.24, 'wait'), ('wave', .24, 'happy'), ('eat0', 0, 'eat'), ('eat1', 0, 'eat'), ('tap', 0, 'angry'), ('thumb', 0, 'joy'))
def strip(who, seat=0, h=255, dish='dish_pho'):
    row = []; seat = 1 if who == 'kid' else seat; x0 = STOOL[seat] - 62 if who != 'kid' else 766 - 150
    for n, sw, mood in JOBS: bg = plate(); seated(bg, who, seat, n, mood, dish, sw); row.append(bg[185 * K:(185 + h) * K, int(x0 * K):int((x0 + 212) * K)])
    return np.hstack(row)
if __name__ == '__main__':
    r = [strip(w, i % 3) for i, w in enumerate(sys.argv[2:] or [n[5:-4] for n in S['regulars'][1] if n.endswith('_sit')])]; cv2.imwrite(sys.argv[1], np.vstack(r).clip(0, 255).astype(np.uint8)); print(r[0].shape)
