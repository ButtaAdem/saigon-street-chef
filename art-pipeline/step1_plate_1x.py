"""Step 1: erase everything the game draws itself, at mockup size (1344x756). Out: work/day_1x.png, work/night_1x.png and their masks."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np,ai,cut
R=HOME+'reference/'; W=HOME+'work/'
which=sys.argv[1]; day=which=='day'
src=cv2.imread(R+f'mockup-{which}-kitchen.jpg')[...,::-1].copy(); im=src.copy(); H,Wd=im.shape[:2]
allm=np.zeros((H,Wd),np.uint8)
def mk(shapes):
    m=np.zeros((H,Wd),np.uint8)
    for s in shapes:
        if isinstance(s,np.ndarray): m|=s
        elif len(s)==4 and not hasattr(s[0],'__len__'): cv2.rectangle(m,s[:2],s[2:],255,-1)
        elif len(s)==3 and not hasattr(s[0],'__len__'): cv2.circle(m,s[:2],s[2],255,-1)
        else: cv2.fillPoly(m,[np.array(s,np.int32)],255)
    return m
def erase(shapes,keep=(),box=None):
    global im,allm
    m=mk(shapes); m[mk(keep)>0]=0
    ys,xs=np.where(m>0); p=130
    x0,y0,x1,y1=box or (max(0,xs.min()-p),max(0,ys.min()-p),min(Wd,xs.max()+p),min(H,ys.max()+p))
    c=ai.lama(im[y0:y1,x0:x1],m[y0:y1,x0:x1]); im[y0:y1,x0:x1]=c; allm|=m
def text(box,thr=None,d=5,light=True):
    """tight mask of outlined text inside a box: bright letters grown by d"""
    x0,y0,x1,y1=box; c=im[y0:y1,x0:x1].astype(int); m=np.zeros((H,Wd),np.uint8)
    t=(c.min(2)>(thr or 170)) if light else ((c[...,0]>thr)&(c[...,0]-c[...,2]>90))
    m[y0:y1,x0:x1]=t*255; return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(d*2+1,d*2+1)))
def person(box,poly_keep=(),thr=.2,d=4):
    x0,y0,x1,y1=box; a=cut.isnet(cv2.resize(src[y0:y1,x0:x1],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),'isnet-general')
    m=np.zeros((H,Wd),np.uint8); m[y0:y1,x0:x1]=(cv2.resize(a,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)>thr)*255
    return cv2.dilate(m,np.ones((2*d+1,2*d+1),np.uint8))
def vcopy(x0,x1,y0,y1,s0,s1):
    """vertical post: copy its cross-section over rows y0..y1"""
    prof=np.median(im[s0:s1,x0:x1].astype(np.float32),0); im[y0:y1,x0:x1]=prof.astype(np.uint8); allm[y0:y1,x0:x1]=255
def post(x0,x1,a0,a1,b0,b1,y0,y1):
    a=np.median(im[a0:a1,x0:x1].astype(np.float32),0)[None]; b=np.median(im[b0:b1,x0:x1].astype(np.float32),0)[None]
    t=np.linspace(0,1,y1-y0)[:,None,None]; im[y0:y1,x0:x1]=(a*(1-t)+b*t).astype(np.uint8); allm[y0:y1,x0:x1]=255
def hcopy(x0,x1,y0,y1,l0,l1,r0,r1):
    """horizontal bands: blend the left cross-section into the right one"""
    a=np.median(im[y0:y1,l0:l1].astype(np.float32),1)[:,None]; b=np.median(im[y0:y1,r0:r1].astype(np.float32),1)[:,None]
    t=np.linspace(0,1,x1-x0)[None,:,None]; im[y0:y1,x0:x1]=(a*(1-t)+b*t).astype(np.uint8); allm[y0:y1,x0:x1]=255

stage=sys.argv[2] if len(sys.argv)>2 else 'abc'
def save(n):
    cv2.imwrite(W+f'{which}_{n}.png',im[...,::-1]); cv2.imwrite(W+f'{which}_{n}_mask.png',allm)
def load(n):
    global im,allm
    im=cv2.imread(W+f'{which}_{n}.png')[...,::-1].copy(); allm=cv2.imread(W+f'{which}_{n}_mask.png',0)
def smooth(shapes,sig=0):
    """flat surfaces: fill from the rim like a soap film, no invented texture"""
    global im,allm
    m=mk(shapes)>0; ys,xs=np.where(m); y0,y1,x0,x1=max(0,ys.min()-6),min(H,ys.max()+7),max(0,xs.min()-6),min(Wd,xs.max()+7)
    c=im[y0:y1,x0:x1].astype(np.float32); k=m[y0:y1,x0:x1]
    b=cv2.GaussianBlur(c,(0,0),2); f=c.copy(); f[k]=c[~k].mean(0)
    for sz in (4,2,1):   # coarse to fine
        cs=cv2.resize(b,None,fx=1/sz,fy=1/sz,interpolation=cv2.INTER_AREA); ks=cv2.resize(k.astype(np.uint8),(cs.shape[1],cs.shape[0]),interpolation=cv2.INTER_NEAREST)>0
        fs=cv2.resize(f,(cs.shape[1],cs.shape[0])); fs[~ks]=cs[~ks]
        for _ in range(1500 if sz>1 else 600):
            g=cv2.blur(fs,(3,3)); fs[ks]=g[ks]
        f=cv2.resize(fs,(c.shape[1],c.shape[0]))
    c[k]=f[k]; im[y0:y1,x0:x1]=c.astype(np.uint8); allm|=(m*255).astype(np.uint8)
if 'a' in stage:
    # ---- top: posts, tickets, HUD
    hcopy(401,946,4,94,396,400,944,948)
    name_w=230 if day else 300
    P=im.copy()
    erase([(46,47,37)],keep=[(98,0,Wd,H)],box=(0,0,300,300))
    erase([(70,14,name_w,43),(66,40,283,75)],box=(0,0,440,300))
    erase([(1066,14,1220,100),(1218,10,1278,72),(1274,10,1334,72)],box=(960,0,Wd,330))
    im[0:14,72:98]=P[0:14,72:98]; im[0:10,1246:1273]=P[0:10,1246:1273]
    post(72,98,4,11,84,95,11,84); post(1246,1273,2,8,82,98,8,82)
    erase([(401,94,945,167)],box=(290,60,1060,330))
    erase([(340,194,482,283),(666,194,806 if not day else 777,283),(983,194,1096,283)])
    # ---- bikes on the road
    erase([(1048,238,1124,285)]) if day else None; erase([(126,224,240,334)],box=(98,170,420,350)); erase([(1104,224,1225,336)],box=(960,170,1246,350)); erase([(3,3,4,4)]+([] if day else [(478,226,580,318)]))
    if not day: erase([(826,218,852,288)])   # the odd man by the shop
    save('a')

# tables, 1x outlines (used to protect them and later to cut them out)
T1=[(319.5,352),(321,350),(355.5,331.4),(428,331.3),(431,334),(434.5,366),(434,374),(432,378),(431,398.5),(429,392),(423.5,345),(420,346),(406,361),(405,372),(405.8,425),(403,427),(396,427),(394,400),(391,372),(388,366),(384,364),(365,364.5),(362,395),(360,397),(353.5,397),(353.7,364),(336,364),(330,367),(327,374),(322,410),(320,428),(313,428),(316,390),(318.5,362)]
T2=[(646,352),(647,346),(654,331),(724.5,330.6),(727,333),(731.5,349),(734,362),(738.5,425),(730,425),(726,400),(726.5,397),(722,397),(719.5,395),(716.5,364),(716,363.5),(662,363.5),(660,365),(657,395),(654,397),(652,401),(650,425),(640.3,425.5),(641,416),(644.5,370)]
T3=[(964,332.2),(966,331.5),(1043,333.5),(1075,352.5),(1077,360),(1078.5,380),(1081,425),(1073,425),(1072,422),(1067,372),(1064,365),(1061,363.5),(1044.5,363.5),(1044.5,397),(1036,396),(1032.8,364),(1009,363.8),(1005,366),(1003.5,370),(999,424),(996,425),(989,425),(987.5,423),(989,391),(989.5,369),(986,358),(966.5,345.5),(966,350),(962,349),(962.5,340)]
if 'b' in stage:
    load('a')
    # seats: people, tables and stools all go; clean furniture is pasted back at 2x in step 2
    erase([person((855,215,1002,436))],box=(790,130,1130,428)) if day else erase([person((855,215,1002,436)),person((1010,225,1135,436)),(985,276,1000,300)],box=(790,130,1246,428))
    if day:
        P=[[(262,222),(345,222),(345,296),(490,296),(492,428),(240,428),(240,300)],[(585,215),(662,215),(668,296),(745,296),(800,360),(800,428),(556,428),(556,300)],[(868,292),(1000,292),(1000,296),(1045,296),(1128,350),(1128,428),(865,428),(868,292)]]
    else:
        P=[[(262,222),(345,222),(345,296),(490,296),(492,428),(240,428),(240,300)],[(570,225),(662,225),(668,280),(722,268),(795,275),(805,360),(805,428),(556,428),(556,300)],[(868,292),(1000,292),(1000,250),(1105,236),(1130,300),(1130,428),(865,428),(868,292)]]
    for q,bx in zip(P,((100,130,560,428),(490,130,870,428),(790,130,1246,428))): erase([q],box=bx)
    erase([(170,300,320,428)],keep=[(0,300,193,428)],box=(100,200,560,428))
    save('b')

def vblend(x0,x1,y0,y1):
    a=np.median(im[y0-3:y0,x0:x1].astype(np.float32),0)[None]; b=np.median(im[y1:y1+3,x0:x1].astype(np.float32),0)[None]
    t=np.linspace(0,1,y1-y0)[:,None,None]; im[y0:y1,x0:x1]=(a*(1-t)+b*t).astype(np.uint8); allm[y0:y1,x0:x1]=255
if 'c' in stage:
    load('b')
    hcopy(316,694,428,498,702,716,702,716)
    if not day:
        erase([[(985,408),(1246,408),(1246,436),(1300,452),(1300,585),(985,585)]],box=(820,200,1344,756))
        save('c'); save('d'); sys.exit()
    erase([[(168,424),(291,424),(284,446),(262,443),(225,441.5),(190,445),(170,450)]],box=(60,330,480,560))
    smooth([(180,538,252,560),(162,555,272,576),(198,571,236,590)])
    erase([(316,518,332,536)])
    erase([[(356,494),(480,494),(417,684),(298,684),(300,612),(306,607),(330,558),(332,574),(316,574),(316,543),(338,543)]],box=(200,430,520,756))
    hcopy(498,666,497,513,492,496,667,671)
    erase([(488,614,690,682),(503,676,646,708)],box=(420,560,740,756))
    erase([(138,677,260,709)],box=(40,600,400,756))
    erase([[(728,612),(730,580),(757,552),(800,540),(838,541),(842,557),(900,556),(935,575),(940,600),(943,662),(733,664)]],box=(690,440,1010,756))
    erase([(803,677,950,709)],box=(690,560,1070,756))
    erase([(1008,414,1090,584)],box=(960,380,1240,640))
    erase([(1262,474,1304,500),[(1240,494),(1256,476),(1296,480),(1296,585),(1240,585)]],box=(1130,400,1344,660))
    erase([[(1060,560),(1100,532),(1174,532),(1186,570),(1190,674),(1056,674)],(1192,585,1328,674)],box=(960,460,1344,756))
    erase([(1106,676,1330,742)],box=(960,560,1344,756))
    hcopy(612,682,604,622,600,611,683,690)
    save('c')

if 'd' in stage:
    load('c')
    smooth([[(0,8),(72,8),(72,74),(60,80),(0,80)]]); smooth([[(98,0),(126,0),(196,58),(196,60),(165,72),(98,74)]]); smooth([(214,20,232,44)])
    smooth([[(1273,8),(1344,8),(1344,72),(1273,72)]]); smooth([[(1211,4),(1246,4),(1246,74),(1218,74),(1140,74),(1140,60)]])
    smooth([[(361,511),(470,511),(412,680),(304,680),(306,612),(318,592)]])
    smooth([[(733,566),(904,566),(938,655),(938,658),(738,658)]])
    smooth([[(985,498),(1088,498),(1096,548),(1180,560),(1186,552),(1246,552),(1262,530),(1300,540),(1338,600),(1344,683),(1070,683),(1010,540),(994,505)]])
    save('d')
