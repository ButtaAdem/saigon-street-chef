"""Step 1b: sharpen the erased plate 4x. Takes about 2 minutes. Out: work/<which>_up.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import cv2,ai
from paths import HOME, ASSETS
W=HOME+'work/'; n=sys.argv[1]; im=cv2.imread(W+n+'_d.png')[...,::-1].copy(); cv2.imwrite(W+n+'_up.png',ai.up4(im)[...,::-1])
