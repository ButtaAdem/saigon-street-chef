import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2; from heads import *; from show import blend
who = sys.argv[2:] or list(HEAD); rows = []
for w in who:
    P, m = head_pics(w); r = np.zeros((116 * 4, 112 * 4 * 4 if len(who) > 1 else 112 * 4 * 7, 3), np.float32); r[:] = (150, 186, 206)
    for i, n in enumerate(MOODS if len(who) == 1 else ('happy', 'wait', 'joy', 'angry')):
        for q in ('head', n): a = cv2.resize(P[q], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA).astype(np.float32); blend(r, a, (112 * i + 44) * 4 - m['ax'] * a.shape[1], 87 * 4 - m['ay'] * a.shape[0])
    rows.append(r)
cv2.imwrite(sys.argv[1], np.vstack(rows).astype(np.uint8))
