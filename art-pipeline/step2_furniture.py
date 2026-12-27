"""Step 2: clean tables and stools cut from the day picture at 4x. Out: work/furn/*.png (RGBA, 4x)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np; from draw import *
W=HOME+'work/'; os.makedirs(W+'furn',exist_ok=True)
D=cv2.imread(HOME+'up/mockup-day-kitchen.png')[...,::-1].copy()
src=open(os.path.dirname(os.path.abspath(__file__))+'/step1_plate_1x.py').read()
exec('\n'.join(l for l in src.splitlines() if l.startswith(('T1=','T2=','T3='))))
def film(im,m):
    """fill mask from its rim, only from allowed pixels (allow>0)"""
    m=m>0; f=im.astype(np.float32); f[m]=0; w=(~m).astype(np.float32)
    for s in (2,4,8,16,32,64):
        b=cv2.GaussianBlur(f*w[...,None],(0,0),s); ww=cv2.GaussianBlur(w,(0,0),s); n=m&(ww>.05)&(f.sum(-1)==0); f[n]=(b/np.maximum(ww,1e-5)[...,None])[n]
    q=f.copy()
    for _ in range(60): g=cv2.GaussianBlur(q,(0,0),6); q[m]=g[m]
    return q.astype(np.uint8)
def z(ox,oy,pts,k=7): return [(ox+x/k,oy+y/k) for x,y in pts]
def cutpoly(name,poly,top=None,rows=(),holes=(),pad=3,lw=1.25):
    """poly = outline in mockup px; top = (polygon, gradient) painted flat; rows = (x0,x1,ysrc,y1) repeat one clean row downwards"""
    xs=[p[0] for p in poly]; ys=[p[1] for p in poly]; x0,y0,x1,y1=int(min(xs))-pad,int(min(ys))-pad,int(max(xs))+pad+1,int(max(ys))+pad+1
    c=D[y0*4:y1*4,x0*4:x1*4].copy(); h,w=c.shape[:2]
    for a,b,ysrc,yend,dx in rows:
        r=c[int((ysrc-y0)*4)-3:int((ysrc-y0)*4)+1,int((a-x0)*4):int((b-x0)*4)].mean(0); n=int((yend-ysrc)*4)
        for i in range(n):
            j=int((ysrc-y0)*4)+i; o=int(round(dx*i/n*4)); c[j,int((a-x0)*4)+o:int((b-x0)*4)+o]=r
    A=Art(w/4,h/4,4)
    if top: A.poly([(x-x0,y-y0) for x,y in top[0]]).paint(top[1](x0,y0)); over(c,A.np())
    a=Art(w/4,h/4,4); a.c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); a.c.new_path()
    for q in (poly,*holes):
        a.c.new_sub_path(); [a.c.line_to(x-x0,y-y0) for x,y in q]; a.c.close_path()
    a.paint('#fff'); out=np.dstack([c,a.np()[...,3]]); l=Art(w/4,h/4,4)
    for q in (poly,*holes): l.poly([(x-x0,y-y0) for x,y in q]).paint(None,(0.09,0.05,0.05),lw)
    over(out,l.np()); cv2.imwrite(W+f'furn/{name}.png',cv2.cvtColor(out,cv2.COLOR_RGBA2BGRA)); np.save(W+f'furn/{name}.npy',np.array([x0,y0])); return out
g=lambda ax,bx,*st:(lambda x0,y0:lin(ax-x0,0,bx-x0,0,*st))
t1=cutpoly('table1',T1,([(322,351.6),(321.5,350),(355.5,331.4),(428,331.3),(397.5,352.2)],g(320,430,(0,'#d4584c'),(1,'#ea7060'))),[(312,326,399,430,-1.6),(392,408,397,430,1.2)])
t2=cutpoly('table2',T2,([(646.4,351.2),(647.4,345.8),(654.2,331),(724.3,330.8),(730.4,351)],g(645,732,(0,'#d95e50'),(1,'#ec7564'))),[])
t3=cutpoly('table3',T3,([(966.6,331.8),(1043,333.5),(1075,352.6),(997,353.2)],g(965,1075,(0,'#8fb1e0'),(1,'#87a9da'))),[])
hol=z(300,300,[(607,34),(617,27),(640,22),(668,17),(700,20),(735,20),(764,36),(760,60),(738,130),(743,140),(742,268),(725,280),(640,280),(624,270),(622,140),(634,130),(612,60)])
jar=z(300,300,[(528,192),(540,186),(600,186),(607,195),(607,292),(597,301),(540,298),(533,290)])
cup1=z(950,290,[(305,292),(325,283),(360,282),(383,292),(380,382),(365,391),(320,391),(308,380)]); cup2=z(950,290,[(384,303),(400,293),(445,292),(466,303),(468,398),(450,411),(402,411),(390,400)])
h1=cutpoly('holder',hol,lw=.6); j1=cutpoly('jar',jar,lw=.6); c1=cutpoly('cup1',cup1,lw=.6); c2=cutpoly('cup2',cup2,lw=.6)
sb=cutpoly('stool_blue',z(625,290,[(832,560),(845,540),(865,530),(1080,527),(1108,543),(1140,600),(1150,640),(1168,920),(1120,923),(1110,866),(917,866),(903,930),(845,925),(840,850),(805,838),(803,800),(822,620)]),holes=[z(625,290,[(942,668),(1034,664),(1040,738),(922,740),(930,690)]),z(625,290,[(921,776),(1040,774),(1046,822),(917,822)])],lw=1.0)
hsv=cv2.cvtColor(sb[...,:3],cv2.COLOR_RGB2HSV_FULL).astype(np.float32); m=hsv[...,1]>45
hsv[...,0]=np.where(m,3,hsv[...,0]); hsv[...,1]=np.where(m,np.clip(hsv[...,1]*1.18+28,0,255),hsv[...,1]); hsv[...,2]=np.where(m,np.clip(hsv[...,2]*1.05,0,255),hsv[...,2])
sr=np.dstack([cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB_FULL),sb[...,3]]); cv2.imwrite(W+'furn/stool_red.png',cv2.cvtColor(sr,cv2.COLOR_RGBA2BGRA)); np.save(W+'furn/stool_red.npy',np.load(W+'furn/stool_blue.npy'))
v=np.full((560,1900,3),(200,180,150),np.uint8); x=10
for t in (t1,t2,t3): over(v,t,x,10); x+=t.shape[1]+20
x=10
for t in (h1,j1,c1,c2): over(v,t,x,400); x+=t.shape[1]+20
over(v,sb,1400,20); over(v,sr,1640,20)
cv2.imwrite(HOME+'v/a.png',v[...,::-1])
