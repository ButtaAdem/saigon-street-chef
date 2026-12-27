"""Step 11: save the two plates as webp."""
from paths import HOME, ASSETS
import os; from PIL import Image
W=HOME+'work/'; A=ASSETS
for n in ('day','night'): Image.open(W+f'plate-{n}.png').convert('RGB').save(A+f'plate-{n}.webp',quality=91,method=6); print(n,os.path.getsize(A+f'plate-{n}.webp')//1024,'KB')
