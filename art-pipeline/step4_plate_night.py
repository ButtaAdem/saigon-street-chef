"""Step 4: the night plate. Street from the night picture, counters from the finished day plate in evening light. Out: work/plate-night.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
from step3_plate_day import *
NB=[(790,90),(800,70),(870,50),(940,65),(964,90),(955,160),(942,235),(880,247),(815,237),(805,182),(785,167),(785,140),(794,120)]
JG=[(973,45),(1000,25),(1030,17),(1075,24),(1093,42),(1091,60),(1118,61),(1128,80),(1121,170),(1113,215),(1101,230),(1080,250),(1030,260),(985,246),(971,210),(984,130),(991,80),(984,55)]
def mask(polys,blur=.8):
    m=np.zeros((1512,2688),np.uint8)
    for p in polys: cv2.fillPoly(m,[np.round(np.array(p)*2).astype(np.int32)],255)
    return cv2.GaussianBlur(m,(0,0),blur) if blur else m
def lay(im,src,m): m=m[...,None]/255.; im[:]=(im*(1-m)+src*m).astype(np.uint8)
def bulbs(im):
    a=full(); g=full()
    sag=lambda x0,x1:[(x0+(x1-x0)*t,69+4*19*t*(1-t)) for t in np.linspace(0,1,21)]
    for x0,x1 in ((400,582),(582,764),(764,946)): a.line(*sag(x0,x1)).paint(None,'#2a1a18',1.1)
    P=[(1105.5,88)]
    for x0,x1 in ((400,582),(582,764),(764,946)): P+=[(x0+(x1-x0)*t,y) for t,y in ((.13,88),(.37,96.5),(.63,96.5),(.87,88))]
    for x,y in P:
        g.ell(x,y+1,17).paint(rad(x,y+1,17,(0,'#ffd46a',.6),(1,'#ffb040',0)))
        a.rrect(x-2.4,y-9.5,4.8,5.5,1).paint('#3a2a26',(0.1,0.06,0.06),.8); a.smooth([(x,y-5),(x+4.6,y-1),(x+4.4,y+3.6),(x,y+6),(x-4.4,y+3.6),(x-4.6,y-1)]).paint('#ffe9a0','#c97f2a',.8); a.ell(x-1.2,y,1.7,2.2).paint('#fffdf0')
    put(im,g); put(im,a)
if __name__=='__main__':
    im=base('night'); tree=im.copy(); day=cv2.imread(W+'plate-day.png')[...,::-1].astype(np.float32)
    d0=cv2.resize(rd(U+'mockup-day-kitchen.png'),(2688,1512),interpolation=cv2.INTER_AREA).astype(np.float32); n0=cv2.resize(rd(U+'mockup-night-kitchen.png'),(2688,1512),interpolation=cv2.INTER_AREA).astype(np.float32)
    box=[(2*x0,2*y0,2*x1,2*y1) for x0,y0,x1,y1 in ((716,486,980,548),(130,612,300,668),(0,600,30,680),(1010,510,1060,560),(20,600,116,664))]
    k=np.sum([n0[b:d,a:c].reshape(-1,3).sum(0) for a,b,c,d in box],0)/np.sum([d0[b:d,a:c].reshape(-1,3).sum(0) for a,b,c,d in box],0); print('night/day light',k)
    k=np.minimum(k,1)*np.array([.99,.955,.90]); dn=(day*k).clip(0,255)
    put(im,foliage(im,True)); put(im,barend(im)); f=floors(im,night=True); put(im,f)
    r=tree.astype(int); g=((r[...,1]>r[...,0]+4)&(r[...,1]>r[...,2]+14)).astype(np.uint8)*255; q=np.zeros_like(g); q[2*122:2*190,2*474:2*592]=g[2*122:2*190,2*474:2*592]; q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); over(im,np.dstack([tree,cv2.GaussianBlur(q,(0,0),1)]))
    aw=full(); aw.poly([(868,151.4),(950,151.4),(950,170),(874,170)]).paint('#fff'); over(im,np.dstack([tree,aw.np()[...,3]])); aw=full(); aw.line((562,166),(683,166)).paint(None,'#2e2024',1); put(im,aw)
    put(im,wires('#241c22')); a=full(); leaves(a,[(486,140),(498,120),(530,106),(562,120),(586,140),(578,160),(498,160)],('#2f4a3a','#3b5c3f','#4c6f47'),13,random.Random(2),(6,11)); gg=a.np(); al=cv2.GaussianBlur(cv2.dilate(gg[...,3],np.ones((5,5),np.uint8)),(0,0),.7); over(im,np.dstack([np.full(gg.shape[:2]+(3,),(26,34,28),np.uint8),al])); over(im,gg)
    sign(im,152,130,252.5,156,'TRÀ SỮA','#24366f','#7fc4ff','#ffd9e6','#5aa8ff'); sign(im,906,125,1004,151.5,'BÚN CHẢ','#5a2338','#ff9f8f','#ffd2a8','#ff7a6a'); sign(im,711,168,823,182.5,'TẠP HÓA','#2f6673','#8fd0c8','#ffe9b0','#7fd0c0')
    # leaves of the left tree hang over the first sign
    lf=((r[...,1]>r[...,0]+6)&(r[...,1]>r[...,2]+16)).astype(np.uint8)*255; q=np.zeros_like(lf); q[2*124:2*162,2*146:2*166]=lf[2*124:2*162,2*146:2*166]; q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); over(im,np.dstack([tree,cv2.GaussianBlur(q,(0,0),.8)]))
    a=full(); a.poly([(1312,207),(1345,207),(1345,218.5),(1312,218.5)]).paint('#a8443a','#ffb07a',.8); 
    for x in (1319,1326,1333,1340): a.ell(x,212.8,1.7).paint('#ffd9a0')
    put(im,a)
    top,bot=at(im,960,92),at(im,960,99); put(im,awning(im,top,bot,(0.10,0.05,0.05))); bulbs(im)
    street(im,True); seats(im,tint=(.93,.90,.93)); ledge(im)
    # counters, pot and right corner from the day plate; steel ledge turned to wood
    lum=dn@np.array([.3,.59,.11]); rows=[2*y for y in (429.5,436,442,448,451,454,458,461.5,463)]; dl=[float(np.median(lum[int(r)-1:int(r)+1,2*950:2*980])) for r in rows]; nc=[np.median(im[int(r)-1:int(r)+1,2*950:2*980].reshape(-1,3),0) for r in rows]
    o=np.argsort(dl); lv=[0]+[dl[i] for i in o]; wood=np.stack([np.interp(lum,lv,[16-4*c]+[float(nc[i][c]) for i in o]) for c in range(3)],-1)
    P=lambda q:[(700+x/2,415+y/2) for x,y in q]
    lg=mask([[(985,426),(1344,426),(1344,510),(1267,464.4),(985,463.6)]],0); occ=mask([P(NB),P(JG)],0); lg=cv2.GaussianBlur(np.where(occ>0,0,lg).astype(np.uint8),(0,0),.6)[...,None]/255.; dc=dn*(1-lg)+wood*lg
    lay(im,dc,mask([[(985,428.4),(1246.4,428.4),(1246.4,436),(1271.4,436),(1271.4,427),(1276,427.5),(1344,459),(1344,756),(985,756)],P(NB),P(JG)]))
    bl=((day[...,2]>day[...,0]+22)|(day.sum(-1)<190)).astype(np.uint8)*255; q=np.zeros_like(bl); q[2*357:2*428,2*1157:2*1246]=bl[2*357:2*428,2*1157:2*1246]; q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); clean=mask([[(1157,360),(1246,360),(1246,428),(1157,428)]],4); lay(im,(day*np.array([.90,.80,.76])).clip(0,255),clean); lay(im,dn,cv2.GaussianBlur(q,(0,0),.7))
    lay(im,dn,mask([[(298,497.5),(990,497.5),(990,756),(298,756)],[(100,676),(300,676),(300,712),(100,712)],[(160,530),(280,530),(280,600),(160,600)]]))
    potm=mask([[(106,478),(131,472),(134,463),(152,452),(172,445.5),(198,441.6),(225,440.2),(262,441.4),(284,443.6),(298,449),(314,463),(317,480),(341,481),(341,500),(330,612),(106,612)]]); lay(im,dn,potm)
    handle(im,'night'); pothandle(im,'night')
    # warm pool of light under the bulbs
    a=full(); a.ell(672,470,760,330).paint(rad(672,470,760,(0,'#ffb45a',.10),(1,'#ffb45a',0))); 
    a.poly([(0,0),(1344,0),(1344,756),(0,756)]).paint(lin(0,560,0,756,(0,'#1a1030',0),(1,'#1a1030',.14))); put(im,a)
    cv2.imwrite(W+'plate-night.png',im[...,::-1]); cv2.imwrite(HOME+'v/p.jpg',cv2.resize(im,(1344,756),interpolation=cv2.INTER_AREA)[...,::-1],[1,92])
