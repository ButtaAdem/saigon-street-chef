"""Step 5: customers. Cuts each person out of the sharpened mockups, splits body / head / front hands, wipes the painted face and draws six new ones.
Out: work/spr/cust_*.png at 4x world size, work/cust.json with offsets (world units)."""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np,math; from draw import *; import cut
W=HOME+'work/'; O=W+'spr/'; os.makedirs(O,exist_ok=True); U=HOME+'up/'
D=cv2.imread(U+'mockup-day-kitchen.png')[...,::-1]; N=cv2.imread(U+'mockup-night-kitchen.png')[...,::-1]
INKC=(0.13,0.075,0.06); HS=1.15
def pm(poly,h,w,k,soft=.7,smooth=False):
    """polygon in zoom pixels -> mask on the 4x crop"""
    a=Art(w/4,h/4,4); q=[(x/k,y/k) for x,y in poly]; (a.smooth(q) if smooth else a.poly(q)).paint('#fff'); return a.np()[...,3].astype(np.float32)/255
def bleed(rgb,al,t=.93):
    """push solid colours out under the soft edge so no background shows"""
    solid=(al>=t); solid=cv2.erode(solid.astype(np.uint8),np.ones((3,3),np.uint8))
    d,l=cv2.distanceTransformWithLabels(1-solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(solid>0); lut=np.zeros((l.max()+1,3),np.uint8); lut[l[ys,xs]]=rgb[ys,xs]
    o=rgb.copy(); m=solid==0; o[m]=lut[l[m]]; return o
def edge(rgb,al,w=5.5,col=INKC,near=None):
    """one even dark-brown outline just inside the cut edge"""
    d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); k=np.clip((w-d)/2.2,0,1)[...,None]*(al>.02)[...,None]
    if near is not None: k=k*near[...,None]
    return (rgb*(1-k)+np.array(col)*255*k).astype(np.uint8)
def film(im,m,it=80,s=7):
    m=m>0; f=im.astype(np.float32); w=(~m).astype(np.float32); done=~m; f[m]=0
    for q in (2,4,8,16,32,64):
        b=cv2.GaussianBlur(f*done[...,None],(0,0),q); ww=cv2.GaussianBlur(done.astype(np.float32),(0,0),q); n=(~done)&(ww>.04); f[n]=(b/np.maximum(ww,1e-5)[...,None])[n]; done|=n
    for _ in range(it): g=cv2.GaussianBlur(f,(0,0),s); f[m]=g[m]
    return f.clip(0,255).astype(np.uint8)
def legs(kind,h,w,k,dx=0,dy=0):
    """legs the table was hiding, painted under the real ones"""
    a=Art(w/4,h/4,4); P=lambda pts:[((x+dx)/k,(y+dy)/k) for x,y in pts]; s=lambda pts,f,t=1/6: a.smooth(P(pts),True,t).paint(f,INKC,1.15)
    if kind=='suit':
        s([(514,1050),(600,1050),(640,1082),(664,1108),(655,1128),(590,1128),(515,1106)],'#a3a09c'); a.smooth(P([(516,1104),(590,1122),(660,1118)]),False).paint(None,'#e9e7e2',2.2)
        s([(400,734),(500,738),(585,752),(612,800),(614,900),(610,1056),(512,1060),(502,900),(470,830),(400,800)],'#28344c',.09); a.poly(P([(512,1058),(505,900),(490,850),(530,860),(545,1050)])).paint('#1d273b',a=.8)
        s([(388,1092),(470,1096),(545,1130),(588,1165),(575,1190),(500,1196),(392,1180)],'#a9a6a2'); a.smooth(P([(394,1174),(500,1188),(580,1176)]),False).paint(None,'#eceae5',2.4); a.smooth(P([(540,1128),(500,1150)]),False).paint(None,INKC,.8)
        near=[(130,770),(260,762),(400,732),(462,752),(500,795),(515,880),(513,1098),(388,1096),(374,985),(366,922),(290,922),(200,906),(150,878),(126,828)]
        s(near,'#2d374c',.09); a.save(); a.smooth(P(near),True,.09).clip(); a.smooth(P([(190,822),(250,790),(360,782),(440,800),(462,850),(440,900),(400,880),(300,868),(215,866)])).paint('#3d4a63'); a.smooth(P([(140,862),(215,888),(330,900),(376,905),(384,1000),(396,1100),(360,1100),(360,930),(150,930)])).paint('#1f2738',a=.85); a.restore()
        a.smooth(P([(366,922),(392,900),(396,872)]),False).paint(None,INKC,1.0); a.smooth(P([(270,780),(330,772),(380,776)]),False).paint(None,INKC,.7,.7)
    if kind=='driver':
        s([(500,1070),(560,1080),(615,1105),(624,1130),(600,1154),(500,1146)],'#6d5a4a'); a.smooth(P([(505,1140),(600,1148)]),False).paint(None,'#a38f79',1.6)
        s([(330,785),(440,800),(520,830),(548,880),(548,1080),(470,1082),(462,900),(400,840)],'#4a494e',.09)
        s([(370,1165),(450,1160),(530,1172),(568,1205),(560,1230),(480,1242),(372,1215)],'#6a5748'); a.smooth(P([(376,1208),(480,1234),(560,1224)]),False).paint(None,'#a38f79',1.8)
        s([(350,880),(440,860),(478,900),(474,1000),(462,1170),(366,1168),(352,980)],'#5b5a5f',.09)
    if kind=='mom':
        s([(390,1075),(440,1080),(520,1090),(562,1110),(562,1132),(500,1140),(392,1120)],'#8a5f50'); a.poly(P([(400,1040),(440,1040),(480,1085),(430,1098),(396,1085)])).paint('#e2a47c')
        s([(300,745),(460,752),(520,800),(520,900),(500,1052),(420,1050),(430,900),(380,830)],'#4a6480',.09)
        s([(314,1130),(330,1128),(420,1160),(470,1180),(468,1204),(400,1202),(312,1172)],'#97695a'); a.poly(P([(328,1075),(410,1078),(425,1125),(445,1165),(380,1162),(330,1135)])).paint('#ecb088')
        s([(318,880),(420,830),(446,860),(440,980),(414,1084),(312,1076),(320,960)],'#557494',.09)
    if kind=='tour': s([(636,1062),(690,1100),(742,1140),(746,1166),(730,1180),(640,1178)],'#6d4a35'); a.smooth(P([(650,1172),(740,1168)]),False).paint(None,'#c9a98c',1.4)
    if kind=='kid':
        s([(196,900),(256,902),(256,960),(190,985),(178,965)],'#6f9079'); a.smooth(P([(186,976),(250,958)]),False).paint(None,'#f0ead8',1.6); a.poly(P([(188,860),(252,860),(252,925),(186,930)])).paint('#f1ece4',INKC,1)
        s([(180,760),(240,742),(268,800),(262,905),(186,908),(176,820)],'#e8a37b',.1); s([(170,735),(230,700),(262,760),(250,800),(196,790)],'#3f6768',.1)
    return a.np()
C_={
'student':dict(src=D,pants=[(100,790),(130,777),(200,785),(262,785),(338,770),(352,782),(372,764),(403,741),(480,746),(480,1000),(100,1000)],o=(244,226),k=6,wh=(116,206),keep=[(0,0),(648,0),(648,560),(604,694),(472,746),(458,762),(444,838),(436,936),(374,926),(362,918),(290,918),(200,903),(152,876),(124,826),(0,826)],legs=('suit',0,0),
  head=[(150,20),(575,20),(575,215),(513,214),(512,308),(498,368),(472,404),(450,421),(425,433),(400,436),(365,431),(330,417),(300,394),(284,366),(262,364),(222,350),(150,300)],pivot=(335,408),neck=[(286,350),(420,360),(410,440),(362,466),(330,440),(292,395)],nc='#c08558',
  front=[(410,500),(420,462),(442,432),(462,414),(486,412),(520,424),(545,488),(534,548),(505,560),(470,575),(420,560)],
  eyes=((366,284),(466,280)),nose=(444,322),mouth=(415,376),face=1,wipe=[(366,284,34,42),(470,278,27,34),(362,224,34,20),(470,222,28,18),(442,318,24,30),(412,374,56,36)]),
'driver':dict(src=D,force=[(388,266,36,13),(480,270,20,10),(388,300,32,24),(474,306,18,22)],o=(566,218),k=6,wh=(116,214),add=[[(536,597),(560,595),(611,592),(637,604),(656,633),(675,681),(668,692),(654,687),(637,681),(627,691),(603,689),(579,678),(544,674)],[(474,686),(560,680),(579,687),(611,706),(633,726),(639,747),(627,759),(611,756),(595,744),(590,767),(576,780),(558,783),(532,778),(524,766),(513,761),(474,759)]],solid=[[(536,597),(560,595),(611,592),(637,604),(656,633),(675,681),(668,692),(654,687),(637,681),(627,691),(603,689),(579,678),(544,674)],[(474,686),(560,680),(579,687),(611,706),(633,726),(639,747),(627,759),(611,756),(595,744),(590,767),(576,780),(558,783),(532,778),(524,766),(513,761),(474,759)]],sub=[[(334,777),(440,777),(482,760),(484,812),(440,803),(400,793),(350,784)],[(500,676),(548,672),(560,684),(500,684)]],keep=[(0,0),(620,0),(620,500),(546,588),(550,672),(484,682),(484,762),(466,830),(460,900),(444,1166),(368,1168),(348,968),(262,966),(150,955),(80,905),(40,850),(0,850)],legs=('driver',0,0),
  head=[(130,30),(600,30),(600,250),(518,252),(518,330),(492,398),(455,447),(425,468),(400,470),(368,467),(345,452),(334,458),(300,430),(272,402),(232,404),(205,390),(180,372),(130,300)],pivot=(320,420),neck=[(255,390),(400,400),(390,470),(330,470),(262,420)],nc='#9a6442',
  front=[[(440,676),(484,682),(484,758),(440,758)],[(474,686),(560,680),(579,687),(611,706),(633,726),(639,747),(627,759),(611,756),(595,744),(590,767),(576,780),(558,783),(532,778),(524,766),(513,761),(474,759)],[(536,597),(560,595),(611,592),(637,604),(656,633),(675,681),(668,692),(654,687),(637,681),(627,691),(603,689),(579,678),(544,674)],[(515,592),(550,590),(550,672),(515,680)]],
  eyes=((388,310),(470,308)),nose=(454,348),mouth=(410,398),face=1,wipe=[(386,306,36,32),(476,306,26,28),(388,265,38,18),(484,270,24,16),(456,345,20,40),(410,400,50,34)]),
'tourist':dict(src=D,force=[(482,214,26,15),(486,270,18,22)],o=(868,222),k=6,wh=(134,208),sub=[[(556,418),(618,418),(632,440),(618,500),(600,520),(520,480),(545,470)],[(700,0),(780,0),(780,300),(735,310),(700,280)]],keep=[(0,0),(780,0),(780,420),(660,620),(560,612),(520,745),(560,758),(612,782),(655,800),(672,850),(664,920),(634,1050),(670,1105),(725,1140),(720,1178),(655,1178),(664,1210),(650,1234),(560,1230),(462,1196),(470,1110),(478,1080),(470,950),(420,956),(262,922),(205,885),(168,836),(100,820),(0,760)],legs=('tour',0,0),exact=[(170,836),(250,790),(450,747),(520,752),(566,764),(608,784),(650,797),(670,830),(668,900),(650,985),(634,1045),(640,1068),(672,1108),(722,1138),(720,1176),(650,1178),(600,1168),(655,1204),(660,1222),(640,1232),(560,1228),(462,1190),(466,1130),(478,1100),(480,1040),(470,945),(440,954),(330,938),(230,908),(190,870)],
  head=[(195,30),(575,30),(575,178),(516,182),(516,292),(510,340),(500,385),(484,424),(462,436),(425,440),(400,435),(340,408),(308,370),(300,350),(268,350),(235,310),(195,250)],pivot=(368,416),neck=[(300,350),(430,390),(415,470),(370,482),(330,470),(300,400)],nc='#d08d6a',cheek=[(505,280),(514,295),(508,345),(496,390),(478,424),(445,438),(430,400),(470,300)],
  front=[(488,440),(484,400),(494,350),(512,318),(548,292),(580,300),(632,298),(640,280),(690,280),(735,340),(735,430),(700,440),(600,440),(575,425),(545,470),(520,520),(470,520)],
  eyes=((392,280),(480,275)),nose=(470,318),mouth=(428,366),face=1,wipe=[(388,276,34,30),(487,270,22,30),(384,228,44,22),(486,218,26,18),(466,310,22,42),(430,364,56,34)]),
'office':dict(src=N,pants=[(30,790),(58,765),(125,776),(225,776),(262,762),(276,774),(296,772),(333,728),(400,732),(400,1000),(30,1000)],o=(256,228),k=6,wh=(114,204),sub=[[(338,642),(350,622),(366,614),(384,641),(430,660),(480,661),(505,655),(545,622),(620,625),(470,676),(384,745),(376,742),(334,722)],[(450,510),(502,548),(532,560),(524,566),(488,574),(455,560),(432,552),(449,535)],[(425,440),(440,455),(520,520),(505,520),(455,485),(428,462),(385,462),(345,430)]],keep=[(0,0),(684,0),(684,400),(620,500),(626,612),(560,622),(470,672),(384,745),(376,800),(368,910),(320,905),(300,908),(220,904),(130,888),(76,850),(0,830)],legs=('suit',-70,-14),
  head=[(100,20),(500,20),(500,175),(443,186),(442,290),(424,358),(395,398),(355,421),(315,421),(272,406),(240,384),(217,347),(190,346),(160,320),(100,260)],pivot=(272,402),neck=[(216,350),(350,360),(330,420),(305,455),(270,440),(220,390)],nc='#b9794c',
  eyes=((304,276),(396,274)),nose=(378,316),mouth=(345,364),face=1,wipe=[(303,272,34,30),(400,272,30,30),(308,222,40,20),(398,224,34,18),(376,310,24,38),(343,364,50,30)]),
'mom':dict(src=N,o=(570,226),k=6,wh=(122,204),sub=[[(300,729),(440,721),(468,713),(462,768),(400,747),(330,733)],[(332,654),(364,603),(384,628),(430,646),(470,634),(500,605),(560,600),(470,640),(425,665),(390,666)]],keep=[(0,0),(720,0),(720,560),(625,545),(560,600),(470,640),(520,650),(542,690),(538,712),(500,710),(470,712),(448,765),(434,835),(426,960),(408,1078),(312,1076),(318,914),(240,912),(140,905),(70,880),(40,830),(0,800)],legs=('mom',0,0),
  head=[(90,20),(560,20),(560,300),(505,340),(484,400),(455,430),(415,440),(380,440),(358,430),(325,417),(290,390),(266,352),(264,419),(240,420),(212,404),(196,404),(158,388),(90,360)],pivot=(292,410),neck=[(262,360),(370,400),(330,440),(326,486),(290,486),(240,430),(250,400)],nc='#dba27c',
  front=[(430,650),(470,638),(515,648),(546,690),(540,714),(500,712),(470,706),(430,722)],
  eyes=((354,278),(442,280)),nose=(414,314),mouth=(382,364),face=1,wipe=[(350,274,34,30),(447,280,22,26),(350,228,36,16),(450,232,30,16),(414,308,22,42),(380,364,50,32)]),
'kid':dict(src=N,o=(710,272),k=8,wh=(86,138),solid=[[(268,802),(300,787),(335,800),(352,850),(352,888),(337,950),(334,1010),(310,1030),(240,1045),(216,1020),(238,992),(262,945),(270,905),(264,850)]],keep=[(48,308),(60,300),(235,300),(230,0),(688,0),(688,560),(556,735),(551,768),(525,806),(460,850),(357,888),(341,950),(332,1010),(310,1030),(240,1045),(216,1022),(238,992),(262,950),(270,905),(262,772),(262,760),(200,742),(300,670),(290,630),(235,560),(230,500),(120,415),(60,415),(36,330)],legs=('kid',0,0),
  head=[(200,10),(640,10),(640,340),(545,360),(530,385),(500,400),(472,396),(452,418),(425,430),(390,433),(340,433),(285,414),(245,382),(222,320),(222,200)],pivot=(405,424),neck=[(350,400),(470,390),(450,440),(400,470),(355,450)],nc='#d08c63',
  eyes=((392,284),(280,276)),nose=(316,300),mouth=(338,366),face=-1,wipe=[(396,282,34,40),(276,264,24,24),(408,226,34,22),(284,212,24,20),(312,292,24,30),(335,362,64,46)]),
}
def cutout(c):
    x0,y0=c['o']; w,h=c['wh']; k=c['k']; rgb=c['src'][y0*4:(y0+h)*4,x0*4:(x0+w)*4].copy(); H,Wd=rgb.shape[:2]
    M=cut.isnet(rgb,'isnet-general'); M=np.clip((M-.38)/.34,0,1); keep=pm(c['keep'],H,Wd,k)
    for q in c.get('add',[]): keep=np.maximum(keep,pm(q,H,Wd,k)); 
    for q in c.get('solid',[]): M=np.maximum(M,pm(q,H,Wd,k))
    for q in c.get('sub',[]): keep=np.minimum(keep,1-pm(q,H,Wd,k))
    c['nat']=M.copy(); al=M*keep
    if c.get('exact'): q=pm(c['exact'],H,Wd,k); al=np.maximum(al,q*keep); c['nat']=np.maximum(c['nat'],q)
    al=cv2.GaussianBlur(al,(0,0),.8)
    n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8)); big=1+np.argmax(st[1:,4]); al*=(cv2.dilate((l==big).astype(np.uint8),np.ones((5,5),np.uint8))>0)
    return rgb,al
def faces(key,c,sc):
    """six moods on a canvas the size of the head crop; coordinates in world units of the head"""
    k=c['k']; hx0,hy0,hw,hh=c['hbox']; out={}; f=c['face']; P=lambda p:(p[0]/k-hx0,p[1]/k-hy0)
    n,r=P(c['eyes'][0]),P(c['eyes'][1]); ns,mo=P(c['nose']),P(c['mouth']); sk=c.get('blush','#ff7f6a'); iris=c.get('iris','#4a2a1c')
    ex,ey=c.get('es',(3.15,4.25)); far=.80
    for mood in ('happy','wait','worried','angry','eat','blink'):
        a=Art(hw,hh,8); L=INKC
        def eye(p,q,look=(0,0),big=1,lid=0,brow=None):
            x,y=p; w,h_=ex*q*big,ey*big
            a.ell(x,y,w+.55,h_+.55).paint('#fffaf2'); a.ell(x,y,w+.55,h_+.55).paint(None,'#5a3a2c',.35,.6)
            ix,iy=x+look[0]*q+f*.35*q,y+look[1]+.15
            a.save(); a.ell(x,y,w+.5,h_+.5).clip(); a.ell(ix,iy,w*.96,h_*.98).paint('#24130d'); a.ell(ix,iy+h_*.38,w*.72,h_*.52).paint(iris,a=.95); a.ell(ix,iy-h_*.05,w*.5,h_*.55).paint('#1a0d09')
            a.ell(ix-w*.34*1,iy-h_*.42,w*.40,h_*.34).paint('#ffffff'); a.ell(ix+w*.40,iy+h_*.42,w*.20,h_*.16).paint('#ffffff',a=.95)
            if lid: a.poly([(x-w-2,y-h_-2),(x+w+2,y-h_-2),(x+w+2,y-h_+h_*2*lid),(x-w-2,y-h_+h_*2*lid)]).paint(c['skin'])
            a.restore()
            ty=y-h_-.45+(h_*2*lid if lid else 0); a.smooth([(x-w-.9,ty+1.9*(0 if lid else 1)),(x-w*.35,ty-.05),(x+w*.45,ty-.05),(x+w+.7,ty+1.4*(0 if lid else 1))],False).paint(None,L,1.15)
        def closed(p,q,up=True):
            x,y=p; w=(ex+.9)*q; d=2.3 if up else -1.5
            a.smooth([(x-w,y+d*.45),(x-w*.45,y-d*.45),(x+w*.45,y-d*.45),(x+w,y+d*.45)],False).paint(None,L,1.35)
        def brow(p,q,dy,tilt,arch=1.0):
            x,y=p; w=3.5*q; y=y-ey-3.6+dy
            a.smooth([(x-w*f,y+.5-tilt),(x,y-arch),(x+w*f,y+.5+tilt)],False).paint(None,c.get('browc',L),1.5)
        def cheeks(al=.42):
            for p,q in ((n,1),(r,.72)): a.ell(p[0]-f*(1.0 if q==1 else -.6),p[1]+ey+2.4,3.6*q,1.9).paint(rad(p[0]-f*(1.0 if q==1 else -.6),p[1]+ey+2.4,3.6*q,(0,sk,al),(.6,sk,al*.8),(1,sk,0)))
        def nose(): a.smooth([(ns[0]+f*.2,ns[1]-1.6),(ns[0]+f*1.3,ns[1]+.3),(ns[0]-f*.6,ns[1]+.8)],False).paint(None,'#9a5a3c',1.0,.95)
        # mouths: x runs toward the way the face looks, a bit shorter on the far side
        m=lambda pts:[(mo[0]+f*x,mo[1]+y) for x,y in pts]
        if mood=='happy':
            cheeks(.5); eye(n,1,(0,0),1.04); eye(r,far,(0,0),1.04); brow(n,1,-.6,0,1.4); brow(r,far,-.6,0,1.3); nose()
            a.smooth(m([(-6.0,-2.4),(-1.6,-1.7),(2.6,-1.9),(5.6,-3.0),(4.8,1.6),(1.1,4.7),(-2.9,3.7),(-5.2,.7)]),True,.14).paint('#8c2f2b',L,1.05); a.save(); a.smooth(m([(-6.0,-2.4),(-1.6,-1.7),(2.6,-1.9),(5.6,-3.0),(4.8,1.6),(1.1,4.7),(-2.9,3.7),(-5.2,.7)]),True,.14).clip()
            a.ell(mo[0]+f*.2,mo[1]+4.3,3.6,2.7).paint('#f07f78'); a.poly(m([(-6.5,-3.6),(6.5,-4.2),(5.6,-1.4),(-.5,-.3),(-5.6,-1.1)])).paint('#ffffff'); a.restore(); a.smooth(m([(-6.0,-2.4),(-1.6,-1.7),(2.6,-1.9),(5.6,-3.0),(4.8,1.6),(1.1,4.7),(-2.9,3.7),(-5.2,.7)]),True,.14).paint(None,L,1.05)
        if mood in('wait','blink'):
            cheeks(.36)
            if mood=='wait': eye(n,1,(.25*f,-.1)); eye(r,far,(.25*f,-.1))
            else: closed((n[0],n[1]+1),1,False); closed((r[0],r[1]+1),far,False)
            brow(n,1,0,0,1.0); brow(r,far,0,0,.9); nose(); a.smooth(m([(-4.2,-1.0),(-.8,1.1),(2.6,.7),(4.4,-1.1)]),False).paint(None,L,1.35)
        if mood=='worried':
            cheeks(.25); eye(n,1,(-.1*f,-.35),1.02); eye(r,far,(-.1*f,-.35),1.02); brow(n,1,-.7,-1.6,.25); brow(r,far,-.7,1.6,.25); nose()
            a.smooth(m([(-3.6,1.6),(-1.8,-.4),(0,.9),(1.8,-.5),(3.6,1.0)]),False).paint(None,L,1.25)
            sx,sy=n[0]-f*7.6,n[1]-ey-.4; a.smooth([(sx,sy-3.4),(sx+1.7,sy+.4),(sx+1.1,sy+2.2),(sx-1.1,sy+2.2),(sx-1.7,sy+.4)],True,.17).paint('#8fd4f5','#2f6f94',.8); a.ell(sx-.5,sy+.8,.45,.8).paint('#fff')
        if mood=='angry':
            for p,q in ((n,1),(r,.72)): a.ell(p[0]-f*(1.0 if q==1 else -.6),p[1]+ey+2.4,4.4*q,2.5).paint(rad(p[0]-f*(1.0 if q==1 else -.6),p[1]+ey+2.4,4.4*q,(0,'#ff4a3a',.62),(.6,'#ff4a3a',.45),(1,'#ff4a3a',0)))
            eye(n,1,(.1*f,.3),1,.27); eye(r,far,(.1*f,.3),1,.27); w=4.0
            for p,q,t in ((n,1,1),(r,far,-1)): x,y=p; y=y-ey-1.7; a.line((x-w*q*f*t,y-2.0),(x+w*q*f*t,y+1.6)).paint(None,c.get('browc',L),2.0)
            nose(); a.smooth(m([(-4.2,2.4),(-2.2,-.7),(1.6,-1.0),(4.0,1.7),(1.8,2.0),(-1.8,2.6)]),True,.14).paint('#ffffff',L,1.1); a.line(*m([(-3.4,1.1),(3.3,.5)])).paint(None,L,.7); a.line(*m([(-.9,-.7),(-.8,2.2)])).paint(None,L,.6); a.line(*m([(1.2,-.8),(1.3,2.0)])).paint(None,L,.6)
        if mood=='eat':
            cheeks(.62); closed((n[0],n[1]+.6),1,True); closed((r[0],r[1]+.6),far,True); brow(n,1,-.3,0,1.2); brow(r,far,-.3,0,1.1); nose()
            a.smooth(m([(-3.9,-1.2),(-3.0,1.2),(-1.2,1.3),(0,-.5),(1.2,1.2),(2.8,1.0),(3.6,-1.3)]),False).paint(None,L,1.35); a.smooth(m([(-1.3,2.9),(0,3.4),(1.2,2.8)]),False).paint(None,'#a8603f',.8,.7)
        out[mood]=a.np()
    return out
META={}
def save(n,im,lw,lh): cv2.imwrite(O+n+'.png',cv2.cvtColor(im,cv2.COLOR_RGBA2BGRA)); META[n]=dict(lw=lw,lh=lh)
def solo(im):
    """keep the one big shape, drop loose specks"""
    n,l,st,_=cv2.connectedComponentsWithStats((im[...,3]>40).astype(np.uint8)); m=cv2.dilate((l==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((5,5),np.uint8)); im=im.copy(); im[...,3]*=m; return im
def trim(im,pad=2):
    ys,xs=np.where(im[...,3]>3); x0,y0,x1,y1=max(0,xs.min()-pad),max(0,ys.min()-pad),min(im.shape[1],xs.max()+pad+1),min(im.shape[0],ys.max()+pad+1); return im[y0:y1,x0:x1],x0,y0
def build(key,c,body_fx=None,head_rgba=None):
    k=c['k']; ox,oy=c['o']; rgb,al=c['cut'] if 'cut' in c else cutout(c); H,Wd=al.shape; hm=pm(c['head'],H,Wd,k,smooth=True)
    # --- head
    if head_rgba is None:
        R=rgb.copy(); ha=al*hm; E=np.zeros((H,Wd),np.uint8)
        for x,y,rx,ry in c['wipe']: cv2.ellipse(E,(int(x/k*4),int(y/k*4)),(int(rx/k*4),int(ry/k*4)),0,0,360,255,-1)
        sk=np.median(R[(ha>.95)&(E==0)&(R[...,0]>200)],0); c['skin']=tuple(sk/255)
        # keep dark hair and outline out of the colour the face is filled with
        dk=(R.astype(int).sum(-1)<sk.sum()*.84).astype(np.uint8); nl,lb,st,_=cv2.connectedComponentsWithStats(dk); out_=np.bincount(lb[E==0].ravel(),minlength=nl); keepc=np.zeros(nl,bool); keepc[1:]=out_[1:]>c.get('hair',260)
        dark=cv2.dilate((keepc[lb]).astype(np.uint8),np.ones((5,5),np.uint8)); stray=cv2.dilate(((dk>0)&~keepc[lb]).astype(np.uint8),np.ones((7,7),np.uint8)); E=np.where((E>0)|((stray>0)&(cv2.dilate(E,np.ones((25,25),np.uint8))>0)),255,0).astype(np.uint8); fm=E.copy(); fm[(dark>0)]=0
        for x,y,rx,ry in c.get('force',[]): cv2.ellipse(fm,(int(x/k*4),int(y/k*4)),(int(rx/k*4),int(ry/k*4)),0,0,360,255,-1)
        t=film(R,((E>0)|(fm>0)|(dark>0)|(ha<.9)).astype(np.uint8)*255); R[fm>0]=t[fm>0]
        if 'cheek' in c:
            q=pm(c['cheek'],H,Wd,k,smooth=True); R=(R*(1-q[...,None])+np.array(sk)*.985*q[...,None]).astype(np.uint8); ha=np.maximum(ha,q)
        R=edge(bleed(R,ha),ha,4.6); head=np.dstack([R,(ha*255).astype(np.uint8)])
    else: head=head_rgba
    hd,hx,hy=trim(solo(head)); c['hbox']=(hx/4,hy/4,hd.shape[1]/4,hd.shape[0]/4)
    # --- body
    B=rgb.copy(); ba=al*(1-cv2.erode((hm>.5).astype(np.uint8),np.ones((3,3),np.uint8))); B=edge(bleed(B,al),al,4.6)
    body=np.zeros((H,Wd,4),np.uint8); nk=Art(Wd/4,H/4,4); nk.smooth([(x/k,y/k) for x,y in c['neck']]).paint(c['nc'])
    if c['legs']: over(body,legs(c['legs'][0],H,Wd,k,*c['legs'][1:]))
    if 'pants' in c: ba=ba*(1-pm(c['pants'],H,Wd,k)); al=al*(1-pm(c['pants'],H,Wd,k)); B=edge(bleed(rgb,al),np.maximum(al,pm(c['pants'],H,Wd,k)),4.6)
    over(body,nk.np()); over(body,np.dstack([B,(ba*255).astype(np.uint8)]))
    if body_fx is not None: body=body_fx(body)
    if 'front' in c:
        q=np.max([pm(p,H,Wd,k) for p in (c['front'] if hasattr(c['front'][0][0],'__len__') else [c['front']])],0)*al; fr,fx,fy=trim(np.dstack([body[...,:3] if key!='tourist' else B,(q*255).astype(np.uint8)])); save(f'cust_{key}_front',fr,fr.shape[1]/4,fr.shape[0]/4); c['fr']=(fx/4,fy/4)
    bd,bx,by=trim(solo(body)); lw,lh=bd.shape[1]/4,bd.shape[0]/4; save(f'cust_{key}_body',bd,lw,lh)
    save(f'cust_{key}_head',hd,hd.shape[1]/4*HS,hd.shape[0]/4*HS)
    for m,f in faces(key,c,HS).items(): save(f'cust_{key}_{m}',f,hd.shape[1]/4*HS,hd.shape[0]/4*HS)
    px,py=c['pivot'][0]/k,c['pivot'][1]/k; J=dict(at=[round(ox+bx/4,2),round(oy+by/4,2)],head=[round(px-bx/4,2),round(py-by/4,2)],stool=c['stool'],faces=['happy','wait','worried','angry','eat','blink'],looks='right' if c['face']>0 else 'left')
    ax,ay=(px-hx/4)/(hd.shape[1]/4),(py-hy/4)/(hd.shape[0]/4); J['head_anchor']=[round(ax,4),round(ay,4)]
    if 'fr' in c: J['front']=[round(c['fr'][0]-bx/4,2),round(c['fr'][1]-by/4,2)]
    return J
for n,x in dict(student=281.5,driver=594,tourist=916,office=281.5,mom=594,kid=766).items(): C_[n]['stool']=x
C_['tourist'].update(browc='#8a5a24',iris='#2f6f9a',blush='#ff8a78'); C_['kid'].update(es=(3.5,4.5)); C_['mom'].update(es=(3.2,4.4))
def recolor(im,fn):
    """shift clothes to other colours; fn gets h (0..360), s, v and returns new hsv arrays"""
    a=im.copy(); h=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV_FULL).astype(np.float32); H_,S,V=h[...,0]*360/255,h[...,1]/255,h[...,2]/255; H2,S2,V2=fn(H_,S,V)
    a[...,:3]=cv2.cvtColor(np.stack([(H2%360)*255/360,S2.clip(0,1)*255,V2.clip(0,1)*255],-1).astype(np.uint8),cv2.COLOR_HSV2RGB_FULL); return a
def auntie():
    """the market auntie: head from the shopkeeper on the upgrades sheet, sitting body from the mom, in a purple blouse"""
    import ai
    p=W+'auntie16.png'
    if not os.path.exists(p):
        s=cv2.imread(U+'sheet-upgrades.png')[1026*4:1100*4,62*4:138*4,::-1].copy(); cv2.imwrite(p,ai.up4(s)[...,::-1])
    s=cv2.imread(p)[...,::-1]; q=1.80; rgb=cv2.resize(s,None,fx=q*4/16,fy=q*4/16,interpolation=cv2.INTER_AREA); k=10/q; H,Wd=rgb.shape[:2]
    Z=lambda pts:[(x-20,y+40) for x,y in pts]   # zoom picture was cut at (60,1030), this one starts at (62,1026)
    bg=np.array([254,248,226]); lab=np.abs(rgb.astype(int)-bg).sum(-1); fg=(lab>60).astype(np.uint8); ff=np.zeros((H+2,Wd+2),np.uint8); t=fg.copy(); [cv2.floodFill(t,ff,q_,2) for q_ in ((2,H//3),(Wd-3,H//3),(2,2),(Wd//2,H//9))]; al=cv2.GaussianBlur((t!=2).astype(np.float32),(0,0),1.2)
    c=dict(o=(0,0),k=k,wh=(Wd/4,H/4),cut=(rgb,al),nat=al,legs=None,head=Z([(90,40),(470,40),(470,250),(436,245),(434,300),(412,345),(372,388),(332,400),(290,394),(247,372),(238,385),(222,376),(190,376),(120,340),(90,260)]),pivot=Z([(290,392)])[0],neck=[(0,0),(1,0),(1,1)],nc='#dba27c',
      eyes=(Z([(279,262)])[0],Z([(384,258)])[0]),nose=Z([(350,300)])[0],mouth=Z([(332,336)])[0],face=1,hair=500,wipe=[(*Z([(277,255)])[0],36,26),(*Z([(388,248)])[0],36,18),(*Z([(276,212)])[0],42,20),(*Z([(388,206)])[0],32,16),(*Z([(350,296)])[0],36,28),(*Z([(330,332)])[0],62,30)],browc='#4a3a36',es=(3.15,4.0),force=[(*Z([(279,212)])[0],36,13),(*Z([(277,254)])[0],32,20),(*Z([(388,246)])[0],30,15),(*Z([(389,207)])[0],30,8),(*Z([(350,297)])[0],32,24),(*Z([(329,331)])[0],56,27)])
    return c
def blouse(h,s,v):
    sh=((h<13)|(h>345))&(s>.40)&(v>.25); jn=(h>185)&(h<245)&(s>.18)
    H2=np.where(sh,292,np.where(jn,262,h)); S2=np.where(sh,s*.62,np.where(jn,s*.42,s)); V2=np.where(sh,v*.86,np.where(jn,v*.72,v)); return H2,S2,V2
