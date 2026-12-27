"""Seated check: everybody on the real stools with the real tables, made only from the finished files. Add `old` for the heads of the first build, `wave` for the waving arm."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import *
SEATS = [281.5, 594, 916]; ARMY = dict(student=26, office=28, driver=28, tourist=40, mom=24, kid=22, auntie_c=24, na=24, tuan=28, hoa=28, minh=28, ben=28, tu=30)   # shoulder height, from src/view/people.js
def old(n): a, j = S['kitchen']; m = j[n]; return a[m['y']:m['y'] + m['h'], m['x']:m['x'] + m['w']], m
def sitting(bg, who, seat, mood, get=None, wave=0, kid=1):
    get = get or find; im, m = get(f'cust_{who}_body') if get is old and who not in ('na', 'tuan', 'hoa', 'minh', 'ben', 'tu') else find(f'cust_{who}_body'); X = SEATS[seat] + m['at'][0] - m['stool'] if who != 'kid' else (459, 766)[seat] + m['at'][0] - m['stool']; Y = m['at'][1]
    if wave: a, am = find(f'arm_{who}'); put(bg, a, am, X + m['head'][0] - 19, Y + ARMY[who] + 2, 0, True)   # the way people.js does it: mirrored, behind the body
    put(bg, im, m, X, Y)
    if who != 'kid': t, tm = find(f'table_{seat + 1}'); put(bg, t, tm, *tm['at'])
    for n in ('head', mood): h, hm = get(f'cust_{who}_{n}'); put(bg, h, hm, X + m['head'][0], Y + m['head'][1])
    if 'front' in m: f, fm = get(f'cust_{who}_front'); put(bg, f, fm, X + m['front'][0], Y + m['front'][1])
ROWS = (('student', 'driver', 'tourist'), ('office', 'mom', 'auntie_c'))
if __name__ == '__main__':
    rows = []; wv = 'wave' in sys.argv
    jobs = [(t, g, 0) for t in ROWS for g in (old, find)] if 'old' in sys.argv else [(t, find, wv) for t in ROWS + (('na', 'tuan', 'hoa'), ('minh', 'ben', 'tu'))]
    for trio, g, v in jobs:
        bg = plate()
        for s, w in enumerate(trio):
            sitting(bg, w, s, 'happy', g if w in ROWS[0] + ROWS[1] else find, v)
            if w == 'mom': sitting(bg, 'kid', 1, 'happy', g, v)
        rows.append(bg[185 * K:440 * K, 210 * K:1080 * K])
    cv2.imwrite(sys.argv[1], np.vstack(rows).clip(0, 255).astype(np.uint8))
