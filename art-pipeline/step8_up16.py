"""Step 8: small street things get a second sharpening pass (16x). Out: work/x16/*.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,ai,time; W=HOME+'work/x16/'; U=HOME+'up/'; os.makedirs(W,exist_ok=True)
B={'red':('mockup-delivery',(544,360,600,466)),'white':('mockup-delivery',(628,362,662,416)),'back':('mockup-delivery',(684,362,720,424)),'dog':('mockup-delivery',(724,422,776,472)),'cat':('mockup-delivery',(256,508,328,552)),'cone':('sheet-dining-delivery',(148,1018,232,1096)),'helmet':('sheet-dining-delivery',(738,864,818,938)),'box':('sheet-dining-delivery',(414,862,512,938)),'xeom':('sheet-dining-delivery',(54,698,160,792)),'xespeed':('sheet-dining-delivery',(180,698,316,792)),'cart':('mockup-delivery',(388,326,508,482)),'bag':('sheet-dining-delivery',(52,864,150,938))}
for n in sys.argv[1:] or B:
    f,(x0,y0,x1,y1)=B[n]; t=time.time(); c=cv2.imread(U+f+'.png')[y0*4:y1*4,x0*4:x1*4,::-1].copy(); cv2.imwrite(W+n+'.png',ai.up4(c)[...,::-1]); print(n,round(time.time()-t),flush=True)
