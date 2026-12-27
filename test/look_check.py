"""T117. Food is the brightest thing. Measures wood, street and the dishes right in the art files.
Color strength = HSV saturation, 0 to 1. Spread = standard deviation of the brightness, 0 to 255."""
import json, os, sys
import numpy as np
from PIL import Image

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
pic = lambda n: Image.open(os.path.join(ART, n))
ok = []
def say(good, text): print(('ok    ' if good else 'FAIL  ') + text); ok.append(bool(good))
def strength(a):
    a = a.astype(np.float32); hi, lo = a.max(-1), a.min(-1)
    return np.where(hi > 0, (hi - lo) / np.maximum(hi, 1), 0)
light = lambda a: a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114

# Wood: the free part of the phở counter and of the cutting board, in world units x2
stall = np.array(pic('stall-day.webp').convert('RGB'))
wood = [stall[int(y0 * 2):int(y1 * 2), int(x0 * 2):int(x1 * 2)] for x0, y0, x1, y1 in ((150, 505, 440, 590), (310, 600, 415, 676), (745, 566, 900, 655))]
sat = np.concatenate([strength(w).ravel() for w in wood]).mean()
grain = max(light(w.astype(np.float32)).std() for w in wood)
say(sat <= 0.24 + 1e-3, f'wood: color strength {sat:.3f}, limit 0.24 (0.28 before)')
say(grain <= 26, f'wood: grain spread {grain:.1f}, limit 26 (30.7 before)')

# Street: what is behind the people, between the awning and the tables
for name in ('alley', 'market', 'river'):
    p = f'street-{name}-day.webp'
    if not os.path.exists(os.path.join(ART, p)): continue
    far = np.array(pic(p).convert('RGB'))[int(116 * 2):int(300 * 2), int(230 * 2):int(1110 * 2)].astype(np.float32)
    say(light(far).std() <= 34, f'{name}: brightness spread {light(far).std():.1f}, limit 34 (39 before)')

# Dishes: their strongest fifth against the wood
sheets = {}
for s in ('kitchen', 'food2'):
    j = os.path.join(ART, s + '.json')
    if os.path.exists(j): d = json.load(open(j)); sheets[s] = (np.array(pic(s + '.webp').convert('RGBA')), d.get('sprites', d))
for dish in ('pho', 'banhmi', 'buncha', 'goicuon', 'caphe', 'trada', 'comtam', 'nuocmia'):
    # The new sheet wins, like in the game
    hit = next((s for s in ('food2', 'kitchen') if s in sheets and 'dish_' + dish in sheets[s][1]), None)
    if not hit: say(False, f'{dish}: no dish_{dish} in the art'); continue
    img, d = sheets[hit]; q = d['dish_' + dish]
    a = img[q['y']:q['y'] + q['h'], q['x']:q['x'] + q['w']]; v = np.sort(strength(a[a[..., 3] > 200][:, :3]))
    top = v[-len(v) // 5:].mean()
    say(top >= 1.25 * sat, f'{dish}: strongest fifth {top:.2f}, {top / sat:.1f} times the wood')
print('PASS' if all(ok) else 'FAIL', f'({sum(ok)} of {len(ok)})'); sys.exit(0 if all(ok) else 1)
