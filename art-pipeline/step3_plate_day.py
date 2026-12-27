"""Step 3: finish the day plate at 2x: sharpened base, then repaint what the eraser can't do (awning edge, upper floors, tiles, grate, shelf) and put the furniture back. Out: work/plate-day.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np,random,math; from draw import *
W=HOME+'work/'; U=HOME+'up/'; DK=(0.12,0.08,0.07)
def rd(p): return cv2.cvtColor(cv2.imread(p,cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA) if p.endswith('.png') and cv2.imread(p,cv2.IMREAD_UNCHANGED).shape[2]==4 else cv2.imread(p)[...,::-1].copy()
def base(which):
    a=cv2.resize(rd(U+f'mockup-{which}-kitchen.png'),(2688,1512),interpolation=cv2.INTER_AREA); b=cv2.resize(rd(W+f'{which}_up.png'),(2688,1512),interpolation=cv2.INTER_AREA)
    m=cv2.resize(cv2.dilate(cv2.imread(W+f'{which}_d_mask.png',0),np.ones((5,5),np.uint8)),(2688,1512)); m=cv2.GaussianBlur(m,(0,0),2)[...,None]/255.
    return (a*(1-m)+b*m).astype(np.uint8)
def put(im,art): over(im,art.np())
def full(): return Art(1344,756,2)
def at(im,x,y): return tuple(np.median(im[int(y*2)-3:int(y*2)+4,int(x*2)-3:int(x*2)+4].reshape(-1,3),0)/255)
def mix(a,b,t): return tuple(x*(1-t)+y*t for x,y in zip(C(a),C(b)))
def leaves(art,area,cols,n,rng,size=(5.5,10)):
    """soft leaf clumps with jagged edges inside area, dark first, light last"""
    xs=[p[0] for p in area]; ys=[p[1] for p in area]; P=np.array(area,np.float32)
    for ci,col in enumerate(cols):
        k=0
        while k<n:
            x,y=rng.uniform(min(xs),max(xs)),rng.uniform(min(ys),max(ys))
            if cv2.pointPolygonTest(P,(x,y),True)<4: continue
            k+=1; r=rng.uniform(*size)*(1.2-.15*ci); m=rng.randint(7,9); a0=rng.uniform(0,6.28); pts=[]
            for q in range(m):
                a=a0+q*2*math.pi/m; pts.append((x+math.cos(a)*r*rng.uniform(.95,1.15),y+math.sin(a)*r*.72*rng.uniform(.95,1.15))); a+=math.pi/m; pts.append((x+math.cos(a)*r*.72,y+math.sin(a)*r*.52))
            art.smooth(pts,True,.10).paint(col,a=.82)
def foliage(im,night=False):
    rng=random.Random(5); a=full()
    d=(lambda c:c) if not night else (lambda c:mix(mix(c,'#1f3a4a',.42),'#000000',.12))
    dark,mid,lt,hi=map(d,('#48723f','#5d8646','#73994c','#86aa56'))
    A=[(-6,-6),(74,-6),(74,86),(-6,86)]; B=[(95,-6),(130,-6),(197,58),(200,64),(188,78),(95,82)]; D=[(1216,-6),(1250,-6),(1250,84),(1150,82),(1141,66)]; E=[(1270,-6),(1350,-6),(1350,82),(1270,82)]
    a.save(); a.c.new_path()
    for x0,x1 in ((-9,71.6),(98.4,1245.8),(1273.4,1353)): a.c.rectangle(x0,-9,x1-x0,110)
    a.c.clip(); a.poly([(98,-9),(124,-9),(196,56),(203,64),(203,110),(98,110),(98,-9),(-9,-9),(-9,110),(71.6,110),(71.6,-9)]) ; a.c.new_path()
    for z,n in ((A,11),(B,10),(D,10),(E,11)): leaves(a,z,(dark,mid,lt,hi)[:4] if z is not A else (dark,mid,dark,mid,lt),n,rng)
    a.restore(); return a
def awning(im,top,bot,line=DK):
    """scalloped edge between the clean ends of the real awning"""
    a=full(); xs=np.linspace(391,952,13); c=a.c; c.new_path(); c.move_to(397,91); c.line_to(946,91); c.line_to(946,102)
    c.new_path(); c.move_to(391,91); c.line_to(952,91); c.line_to(952,100)
    for i in range(12,0,-1):
        x1,x0=xs[i],xs[i-1]; w=x1-x0; c.curve_to(x1-w*.28,109.6,x0+w*.28,109.6,x0,100)
    c.close_path(); a.paint('#fff'); m=a.np()[...,3:]/255.; row=np.median(im[2*88-4:2*88,:].astype(np.float32),0)
    row[2*400:2*947]=cv2.GaussianBlur(np.stack([np.interp(np.arange(2*400,2*947),[800,1893],[np.median(row[2*380:2*398,q]) if not (row[2*380:2*398,1]>150).all() else row[2*398,q],np.median(row[2*935:2*946,q])]) for q in range(3)],-1).astype(np.float32),(1,41),0)
    sh=np.linspace(1,.93,1512-2*88)[:,None,None]; sh=np.concatenate([np.ones((2*88,1,1)),1-np.clip(np.arange(1512-2*88)[:,None,None]/40.,0,1)*.07]); im[:]=(im*(1-m)+np.clip(row[None]*sh,0,255)*m).astype(np.uint8); a=full(); c=a.c
    c.new_path(); c.move_to(952,100)
    for i in range(12,0,-1):
        x1,x0=xs[i],xs[i-1]; w=x1-x0; c.curve_to(x1-w*.28,109.6,x0+w*.28,109.6,x0,100)
    a.paint(None,line,1.3)
    for x in (438,520,612,655,742,828,902): a.line((x,74),(x+(x-672)*.006,104)).paint(None,line,.7,.45)
    for x,dx in ((470,-26),(560,-13),(785,14),(876,24)): a.line((x-dx*-.0,24),(x+dx*-.9+0,60)).paint(None,line,.7,.35)
    return a
def barend(im,night=False):
    a=full(); c0=at(im,230,63.5); c1=at(im,230,69); a.rrect(197.5,61,26,11.6,2).paint(lin(0,61,0,72.6,(0,c0),(.5,at(im,230,66.5)),(1,c1))); a.line((226,61),(200,61)).paint(None,DK,1.2); a.line((226,72.6),(200,72.6)).paint(None,DK,1.2)
    a.c.new_path(); a.c.arc(200,66.8,5.8,math.pi/2,1.5*math.pi); a.paint(None,DK,1.2); return a
def floors(im,wires=True,night=False):
    """second floor of the houses behind the tickets"""
    a=full(); T=(lambda c:c) if not night else (lambda c:mix(mix(c,'#4a4a68',.5),'#20182a',.12)); LN=T('#5a4c3e')
    def win(x,y,w,h,shut,open_=True,glass='#7d8f92'):
        a.rrect(x-1.6,y-1.6,w+3.2,h+3.2,.6).paint(T('#efe2c0'),LN,.8)
        if night and open_: a.poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]).paint(lin(0,y,0,y+h,(0,'#f2c572'),(1,'#d99a52')),LN,.7)
        else: a.poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]).paint(lin(0,y,w*0,y+h,(0,T(mix(glass,'#ffffff',.18))),(1,T(glass))),LN,.7)
        a.line((x+w/2,y),(x+w/2,y+h)).paint(None,LN,.7); a.line((x,y+h*.42),(x+w,y+h*.42)).paint(None,LN,.5)
        if shut:
            sw=w*.46
            for sx in (x-sw-1.8,x+w+1.8):
                a.poly([(sx,y-1),(sx+sw,y-1),(sx+sw,y+h+1),(sx,y+h+1)]).paint(T(shut),LN,.8)
                for k in range(1,int(h/3.4)): a.line((sx+1.4,y-1+k*3.4),(sx+sw-1.4,y-1+k*3.4)).paint(None,LN,.35,.6)
    def rail(x0,x1,y0,y1):
        a.line((x0,y0),(x1,y0)).paint(None,LN,1.3); a.line((x0,y1),(x1,y1)).paint(None,LN,1)
        x=x0
        while x<=x1+.1: a.line((x,y0),(x,y1)).paint(None,LN,.55); x+=4.1
    def wall(x0,x1,c0,c1): a.poly([(x0,98),(x1,98),(x1,166),(x0,166)]).paint(lin(0,100,0,166,(0,T(c0)),(1,T(c1))))
    wall(402,413,'#ecd9a6','#efdcae'); wall(413,556,'#c9c5ae','#d3ceb6'); wall(556,692,'#eed9a0','#efdca9'); wall(692,851,'#dccbb0','#e6d6b8'); wall(851,948,'#ecdcb2','#efdfb8')
    for x in (413,556,692,851): a.line((x,98),(x,166)).paint(None,LN,1)
    # gate shop: two plain windows and an air box
    win(432,106,26,26,None,glass='#74888a'); win(524,106,22,26,None,glass='#74888a')
    # yellow shop: teal shutters and a balcony
    for x in (589,645): win(x,104,18,36,'#5f9a8c',True)
    # teal shop: barred windows
    for x in (712,752,800): win(x,107,24,25,None,True,'#8b7f74')
    for x in (712,752,800):
        for k in range(1,6): a.line((x+k*4,107),(x+k*4,132)).paint(None,LN,.5)
    # green shop
    win(882,104,18,34,'#6b9f93',True); win(934,104,16,34,None,False)
    # slabs and mouldings
    for x0,x1,c in ((402,413,'#f1e2ba'),(413,556,'#dad6c0'),(556,692,'#f3e4b8'),(692,851,'#e9dcc2'),(851,948,'#f1e4be')):
        a.poly([(x0,149),(x1,149),(x1,156.5),(x0,156.5)]).paint(T(c),LN,.8); a.poly([(x0,156.5),(x1,156.5),(x1,159),(x0,159)]).paint(T('#8a7a62'),a=.45)
    rail(560,688,128,149); a.rrect(478,112,26,17,1.5).paint(T('#d9d6cc'),LN,.8); a.ell(487,120.5,6).paint(T('#a9aba6'),LN,.7); a.line((482,120.5),(492,120.5)).paint(None,LN,.5); a.line((487,115.5),(487,125.5)).paint(None,LN,.5)
    a.poly([(866,140),(916,140),(916,149),(866,149)]).paint(T('#cdbf9c'),LN,.7)
    for x in (872,884,897,909): a.ell(x,137,5.5,4.5).paint(T('#6b9a52'),LN,.6); a.ell(x-1.5,135.5,2.2,1.6).paint(T('#8fbb62'))
    return a
def wires(line='#3a322c'):
    a=full()
    for y0,y1,s in ((124,122,34),(129,124,30),(134,127,26),(139,131,18)):
        p=[(402+(948-402)*t, (y0+(y1-y0)*t)+s*4*(.18*t*(1-t))+ (1-abs(2*t-1))*4) for t in np.linspace(0,1,24)]; a.line(*p).paint(None,line,.95)
    return a
def street(im,night=False):
    """fresh lane dashes and paving lines"""
    X=slice(2*166,2*1184); rd_=im[2*298:2*361,X].astype(np.float32); low=cv2.GaussianBlur(rd_,(0,0),60); base_=cv2.GaussianBlur(np.median(rd_,1)[:,None],(0,0),6); w=np.minimum(np.linspace(0,18,rd_.shape[1]),np.linspace(18,0,rd_.shape[1])).clip(0,1)[None,:,None]; det=np.clip(rd_-low,-9,9)*np.interp(np.arange(rd_.shape[1]),[2*(790-166),2*(850-166)],[1,0])[None,:,None]
    im[2*298:2*361,X]=np.clip(rd_*(1-w)+(base_+det*.8)*w,0,255).astype(np.uint8)
    kb=im[2*284:2*298].astype(np.float32); pr=np.median(kb[:,2*690:2*840],1)[:,None]; w=np.interp(np.arange(2688),[2*850,2*870,2*1150,2*1180],[0,1,1,0])[None,:,None]; im[2*284:2*298]=(kb*(1-w)+pr*w).astype(np.uint8)
    y0,y1=316*2,331*2; x0,x1=2*166,2*1184; A=np.median(im[y0-8:y0,x0:x1].astype(np.float32),0); B=np.median(im[y1:y1+8,x0:x1].astype(np.float32),0)
    A=cv2.GaussianBlur(A[None],(0,0),25)[0]; B=cv2.GaussianBlur(B[None],(0,0),25)[0]; t=np.linspace(0,1,y1-y0)[:,None,None]; im[y0:y1,x0:x1]=(A*(1-t)+B*t).astype(np.uint8)
    a=full(); dash='#cfcdbf' if not night else '#b9a894'
    for x in range(172,1160,102): a.poly([(x+2,321.6),(x+62,321.6),(x+64,325),(x,325)]).paint(dash,a=.92)
    put(im,a)
    # paving: flatten the old lines, then draw new ones to the picture's vanishing point
    X0,X1=196,1156; yb=[368.5,380.7,396,414.6,426.3]
    for u,v in zip(yb,yb[1:]):
        s=im[int(u*2)+2:int(v*2)-1,X0*2:X1*2]; rowm=np.median(s.astype(np.float32),0); f=cv2.GaussianBlur(cv2.medianBlur(np.clip(rowm,0,255).astype(np.uint8)[None].repeat(3,0),5).astype(np.float32),(0,0),40)[1]
        old=im[int(u*2)-1:int(v*2)+1,X0*2:X1*2].astype(np.float32); w=np.interp(np.arange((X1-X0)*2),[0,50,(X1-X0)*2-50,(X1-X0)*2],[0,1,1,0])[None,:,None]
        im[int(u*2)-1:int(v*2)+1,X0*2:X1*2]=(old*(1-w)+w*f[None]*np.linspace(1.012,.985,int(v*2)-int(u*2)+2)[:,None,None]).clip(0,255).astype(np.uint8)
    a=full(); vx,vy=672,-75; rng=random.Random(3); ln='#8f7a62' if not night else '#5e4640'
    a.save(); a.poly([(X0,368),(X1,368),(X1,426.6),(X0,426.6)]).clip()
    ks=[k for k in range(-20,21)]
    f=lambda k,y: vx+(k*33-14)*(y-vy)/(368-vy)
    for j,(u,v) in enumerate(zip(yb,yb[1:])):
        for k in ks:
            if rng.random()<.35: a.poly([(f(k,u),u),(f(k+1,u),u),(f(k+1,v),v),(f(k,v),v)]).paint('#a07850' if rng.random()<.6 else '#fff2d8',a=.07)
    for k in ks: a.line((f(k,368),368),(f(k,427),427)).paint(None,ln,.8,.85)
    for y in yb[1:4]: a.line((X0,y),(X1,y)).paint(None,ln,.8,.85)
    a.restore(); a.line((X0,367.6),(X1,367.6)).paint(None,'#6d5b49' if not night else '#4a3630',1); put(im,a)
def shadow(im,pts,al=.30,blur=5):
    a=full(); a.poly(pts).paint('#4a2f20',a=al); s=a.np(); s=cv2.GaussianBlur(s.astype(np.float32),(0,0),blur); s[...,:3]=(74,47,32); over(im,s.clip(0,255).astype(np.uint8))
def furn(im,name,dx=0,dy=0,tint=None):
    s=rd(W+f'furn/{name}.png'); x0,y0=np.load(W+f'furn/{name}.npy'); h,w=s.shape[:2]; s=rsz(s,w//2,h//2)
    if tint is not None: s=s.copy(); s[...,:3]=np.clip(s[...,:3]*np.array(tint),0,255).astype(np.uint8)
    over(im,s,int(round((x0+dx)*2)),int(round((y0+dy)*2)))
def seats(im,tint=None):
    for q in ([(252,398),(316,398),(312,427),(246,427)],[(322,396),(436,396),(446,427),(312,427)],[(432,402),(486,402),(494,424),(436,424)],
              [(566,398),(624,398),(628,427),(560,427)],[(640,396),(742,396),(746,427),(636,427)],[(742,402),(795,402),(800,424),(744,424)],
              [(888,398),(946,398),(952,427),(882,427)],[(984,396),(1084,396),(1086,427),(984,427)],[(1064,402),(1122,402),(1130,424),(1066,424)]): shadow(im,q)
    F=lambda n,dx=0,dy=0: furn(im,n,dx,dy,tint)
    F('stool_red',-484.5,2); F('table1'); F('holder'); F('jar'); F('stool_blue',-307)
    F('stool_red',-172,2); F('table2'); F('holder',306.5,0); F('stool_blue')
    F('stool_red',150,2); F('stool_blue',326.5,-1); F('table3'); F('cup1',36,-4); F('cup2',30,-6)
def handle(im,which='day'):
    D=rd(U+f'mockup-{which}-kitchen.png'); x0,y0,x1,y1=280,400,330,470; c=D[y0*4:y1*4,x0*4:x1*4]; a=Art(x1-x0,y1-y0,4)
    q=[(445,282),(480,285),(505,185),(530,150),(560,133),(600,135),(640,160),(652,190),(625,225),(590,285),(586,315),(560,410),(520,540),(440,830),(262,830),(300,720),(380,460)]
    a.poly([(270+x/14-x0,395+y/14-y0) for x,y in q]).paint('#fff'); over(im,np.dstack([rsz(np.dstack([c,a.np()[...,3]]),c.shape[1]//2,c.shape[0]//2)]),x0*2,y0*2)
def grain(a,quad,n,rng,col='#7a5230',al=.35,seg=(20,70)):
    """wood grain that follows the top and bottom edges of a four-cornered surface: tl,tr,br,bl"""
    tl,tr,br,bl=[np.array(p,float) for p in quad]
    for _ in range(n):
        v=rng.uniform(.04,.96); u=rng.uniform(.02,.7); L=np.linalg.norm(tr-tl); du=rng.uniform(*seg)/L; u1=min(.97,u+du)
        P=lambda u,v:(tl*(1-v)+bl*v)*(1-u)+(tr*(1-v)+br*v)*u; w=rng.uniform(-.6,.6)
        p=[P(u+(u1-u)*t,v)+np.array([0,math.sin(t*3.1)*w]) for t in np.linspace(0,1,7)]; a.smooth([tuple(q) for q in p],False).paint(None,col,rng.uniform(.5,1.0),al*rng.uniform(.6,1))
def ledge(im,flat=(0,0,0)):
    """steel ledge behind the pot: one clean cross-section"""
    prof=np.median(im[2*428:2*463,2*702:2*716].astype(np.float32),1); a=full()
    a.poly([(168,428.6),(302,428.6),(296,446),(284,443.4),(262,441.2),(225,440),(195,442),(170,447)]).paint('#fff'); a.poly([(309,428.6),(360,428.6),(360,463),(320,463),(318,457),(302,449.5)]).paint('#fff')
    m=cv2.GaussianBlur(a.np()[...,3],(0,0),1)[2*428:2*463]; r=np.repeat(prof[:,None],2688,1); im[2*428:2*463]=(im[2*428:2*463]*(1-m[...,None]/255.)+r*(m[...,None]/255.)).astype(np.uint8)
def pothandle(im,which='day'):
    D=rd(U+f'mockup-{which}-kitchen.png'); x0,y0,x1,y1=290,470,350,540; c=D[y0*4:y1*4,x0*4:x1*4]; a=Art(x1-x0,y1-y0,4)
    q=[(436,298),(640,263),(690,263),(724,295),(724,340),(642,560),(592,627),(520,657),(400,692),(330,707),(320,730),(320,790),(302,837),(270,847),(226,840),(228,760),(243,680),(288,628),(380,596),(520,553),(548,528),(634,348),(560,362),(424,392),(430,340)]
    a.poly([(280+x/12-x0,460+y/12-y0) for x,y in q]).paint('#fff'); over(im,rsz(np.dstack([c,a.np()[...,3]]),c.shape[1]//2,c.shape[0]//2),x0*2,y0*2)
def counters(im):
    rng=random.Random(11); a=full(); L=(0.10,0.06,0.05)
    wood=[(314.8,495.5),(479,495.5),(413.8,684.6),(304,684.6),(304,611.5),(361,510),(357,507),(314.8,507)]
    a.poly(wood).paint(lin(0,495,0,685,(0,'#a97b50'),(.045,'#ad7f53'),(.05,'#c0925f'),(.5,'#cc9b66'),(1,'#d6a56d')))
    a.save(); a.poly(wood).clip()
    for v in (504.5,533,565,598,634,668): a.line((300,v),(480,v)).paint(None,'#94663e',.8,.5)
    for x,y0,y1 in ((436,504,533),(396,533,565),(432,565,598),(352,598,634),(404,634,668)): a.line((x,y0),(x-(y1-y0)*.30,y1)).paint(None,'#94663e',.8,.45)
    grain(a,[(330,500),(476,500),(414,682),(306,682)],60,rng,'#8e6038',.38)
    a.poly([(479,495),(472,495),(406,685),(414,685)]).paint('#6b4226',a=.18); a.restore()
    wd=a.np().astype(np.float32); rr=np.interp(np.arange(2688),[2*303,2*330],[0,1]); wd[2*612:,:,3]*=rr[None,:]; over(im,wd.astype(np.uint8)); a=full()
    a.line((314.8,495.3),(479,495.3),(413.8,684.8)).paint(None,L,1.2); a.line((413.8,684.8),(330,684.8)).paint(None,L,1.0)
    a.line((305,609.6),(359.4,510.5)).paint(None,'#4a2f20',1.6,.55); put(im,a)
    # cutting board, painted new in the same colours
    a=full(); top=[(728,557.6),(908,557.6),(915,561),(947.4,654),(946.6,660),(940,663),(739,663),(731.5,658.5),(723,566),(724,560)]; lip=[(731.5,656),(739,663),(940,663),(947.6,656),(948,667),(942.5,672.8),(739,672.8),(733,668)]
    s=Art(1344,756,2); s.poly([(728,668),(950,668),(950,680),(734,680)]).paint('#4a2f20',a=.35); sh=s.np(); sh=cv2.GaussianBlur(sh.astype(np.float32),(0,0),5); sh[...,:3]=(74,47,32); over(im,sh.clip(0,255).astype(np.uint8))
    a.poly(lip).paint('#a4713f',L,1.4); a.poly(top).paint(lin(0,557,0,663,(0,'#d2a066'),(1,'#deb077')),L,1.4)
    a.save(); a.poly(top).clip(); b=[(730,561),(908,561),(941,660),(737,660)]; grain(a,b,64,rng,'#b07d47',.5,(25,120))
    for x,y in ((790,603),(884,634)):
        for r in (1.2,2.8,4.6): a.ell(x,y,r*2.2,r*.8).paint(None,'#a8743f',.6,.45)
    a.poly([(724,559),(912,559),(913,562),(725,562)]).paint('#f6d8a4',a=.55); a.line((737,661.2),(941,661.2)).paint(None,'#f3cf98',1,.5); a.restore(); put(im,a)
def cabinet(im):
    a=full(); c0=at(im,1072,694); face=at(im,1093,730)
    a.poly([(1106,687),(1344,687),(1344,704),(1106,704)]).paint(at(im,1095,695)); a.poly([(1082,705.6),(1344,705.6),(1344,716),(1082,716)]).paint(at(im,1095,711)); a.poly([(1082.5,717),(1344,717),(1344,757),(1082.5,757)]).paint(lin(0,717,0,756,(0,face),(1,mix(face,'#000000',.06))))
    L='#1c1614'
    a.line((1065,685.6),(1344,685.6)).paint(None,L,1.2); a.line((1065,704.8),(1344,704.8)).paint(None,L,1); a.line((1081.5,716.4),(1344,716.4)).paint(None,L,.9); a.line((1081.5,705),(1081.5,757)).paint(None,L,.9); a.line((1225,717),(1225,757)).paint(None,L,1)
    for x in (1206,1238): a.rrect(x,734,6.5,30,2).paint(lin(x,0,x+6.5,0,(0,'#b9bcbc'),(1,'#7d8080')),L,1)
    put(im,a)
def grill(im):
    a=full(); q=[(494,507.5),(683,507.5),(693,607),(461.5,607)]; rng=random.Random(4)
    fr=[(490,505),(494,504),(682,504),(687,506),(697,604),(694,609.5),(462,609.5),(457,605)]
    a.poly(fr).paint('#2a1f1c',(0.07,0.05,0.05),1.4); a.save(); a.poly([(488,509),(688,509),(696,607),(459,607)]).clip()
    a.poly([(440,500),(710,500),(710,615),(440,615)]).paint(lin(0,508,0,607,(0,'#3a2320'),(.35,'#6d2c18'),(.75,'#c4501c'),(1,'#d8661f')))
    glow=[(520,585,40),(560,560,34),(596,590,44),(640,575,46),(676,595,34),(480,600,26),(612,540,30),(655,545,28),(540,600,36)]
    for x,y,r in glow: a.ell(x,y,r,r*.62).paint(rad(x,y,r,(0,'#ffd45a',.95),(.45,'#ff8a24',.75),(1,'#d8481a',0)))
    # coals: chunky blocks, back rows small, front rows big
    for row,(y,s) in enumerate(((514,8.5),(525,9.5),(538,11),(553,12.5),(570,14),(589,15.5),(606,16))):
        x=452+rng.uniform(0,10)
        while x<706:
            if rng.random()<(.9 if row<3 else .76):
                n=6; w=s*rng.uniform(.8,1.1); h=s*rng.uniform(.55,.72); ph=rng.uniform(0,1); pts=[(x+math.cos(ph+i*2*math.pi/n)*w*rng.uniform(.86,1.05),y+math.sin(ph+i*2*math.pi/n)*h*rng.uniform(.86,1.05)) for i in range(n)]
                a.smooth(pts,True,.09).paint('#372622' if row>1 else '#2c1f1e','#160c0a',1); up=[(px*.62+x*.38-1,py*.52+(y-h*.55)*.48) for px,py in pts]; a.smooth(up,True,.1).paint('#59413a' if row>1 else '#443330')
                a.smooth([(x-w*.75,y+h*.45),(x,y+h*.92),(x+w*.75,y+h*.45)],False).paint(None,'#ff9a3a',1.0,.75 if row>2 else .35)
            x+=s*rng.uniform(1.55,2.0)
    for x,y,r in ((548,578,22),(602,566,20),(646,592,26),(500,596,18)): a.ell(x,y,r,r*.55).paint(rad(x,y,r,(0,'#ffe08a',.55),(1,'#ff7a1e',0)))
    a.poly([(440,500),(710,500),(710,532),(440,532)]).paint(lin(0,505,0,532,(0,'#1c1211',.75),(1,'#1c1211',0)))
    for i in range(26): x,y=rng.uniform(475,690),rng.uniform(520,600); a.ell(x,y,rng.uniform(.5,1.1)).paint('#ffd97a',a=.9)
    a.poly([(440,500),(710,500),(710,615),(440,615)]).paint('#2b1512',a=.34); a.poly([(440,500),(640,500),(520,615),(440,615)]).paint(lin(450,540,600,570,(0,'#1f1210',.55),(1,'#1f1210',0)))
    # bars
    def bar(p,q,w):
        a.line(p,q).paint(None,(0.09,0.06,0.06),w+1.7); a.line(p,q).paint(None,'#8b8385',w); a.line((p[0]-w*.22,p[1]),(q[0]-w*.22,q[1])).paint(None,'#c9c3c2',w*.34)
    bar((476,556),(692,556),1.5)
    for i in range(-1,17): bar((506+11.72*i,508),(477+14.2*i,609),2.0)
    bar((490,510.5),(690,510.5),1.5); bar((458,605.5),(698,605.5),1.6); a.restore()
    a.poly(fr).paint(None,(0.07,0.05,0.05),1.5); put(im,a)
def shelf(im):
    """steel shelf across the front of the grill, 452-702 x 622-690"""
    shadow(im,[(456,688),(700,688),(700,700),(456,700)],.45,4); a=full(); L=(0.09,0.06,0.06)
    a.poly([(449,622),(703,622),(706,681),(446,681)]).paint(lin(0,622,0,681,(0,'#a9adae'),(.5,'#bcc0c0'),(1,'#cdd1d0')),L,1.6)
    a.poly([(451.5,624),(701,624),(701.6,634),(450.8,634)]).paint(lin(0,623,0,634,(0,'#5d5a5b',.75),(1,'#7f8283',0)))
    a.poly([(446,681),(706,681),(706,691.5),(446,691.5)]).paint(lin(0,681,0,692,(0,'#8c9091'),(1,'#6f7374')),L,1.6); a.line((448.5,683),(703.5,683)).paint(None,'#e9ecea',1,.8)
    for x0,x1,y in ((470,520,645),(560,640,660),(600,690,641),(480,560,671)): a.line((x0,y),(x1,y)).paint(None,'#e6e9e7',.8,.5)
    for x in (456,696): a.ell(x,686.5,1.7).paint('#c9cccb',L,.7)
    put(im,a)
def sign(im,x0,y0,x1,y1,txt,bg,edge,ink,glow=None,size=None,font='Fira Sans',weight=True):
    a=full(); a.rrect(x0,y0,x1-x0,y1-y0,1.8).paint(bg,(0.10,0.07,0.08),1.2); a.rrect(x0+2,y0+2,x1-x0-4,y1-y0-4,1).paint(None,edge,1.0)
    c=a.c; c.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); size=size or (y1-y0)*.80; c.set_font_size(size); e=c.text_extents(txt)
    while e[2]>(x1-x0-9): size*=.96; c.set_font_size(size); e=c.text_extents(txt)
    f=c.text_extents('H'); X=(x0+x1)/2-e[2]/2-e[0]; Y=(y0+y1)/2-f[1]/2+ (size*.05)
    if glow:
        g=full(); g.c.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); g.c.set_font_size(size); g.c.move_to(X,Y); g.c.text_path(txt); g.paint(glow,glow,2); g.rrect(x0+2,y0+2,x1-x0-4,y1-y0-4,1).paint(None,glow,2)
        n=g.np().astype(np.float32); n[...,3]=cv2.GaussianBlur(n[...,3],(0,0),5)*.9; n[...,:3]=np.array(C(glow))*255; put(im,a); over(im,n.clip(0,255).astype(np.uint8)); a=full(); c=a.c; a.rrect(x0+2,y0+2,x1-x0-4,y1-y0-4,1).paint(None,edge,1.0); c.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(size)
    c.move_to(X,Y); c.text_path(txt); a.paint(ink,(0.12,0.07,0.07),.5 if not glow else .4); put(im,a)
if __name__=='__main__':
    im=base('day'); tree=im.copy()
    put(im,foliage(im)); put(im,barend(im)); f=floors(im); put(im,f)
    r=tree.astype(int); g=((r[...,1]>r[...,0]+6)&(r[...,1]>r[...,2]+22)).astype(np.uint8)*255; k=np.zeros_like(g); k[2*122:2*172,2*474:2*592]=g[2*122:2*172,2*474:2*592]; k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); k=cv2.GaussianBlur(k,(0,0),1); over(im,np.dstack([tree,k]))
    aw=full(); aw.poly([(868,151.4),(950,151.4),(950,170),(874,170)]).paint('#fff'); over(im,np.dstack([tree,aw.np()[...,3]])); aw=full(); aw.line((562,166),(683,166)).paint(None,'#4a3c28',1); aw.line((402,98),(402,166)).paint(None,'#5a4c3e',.9); put(im,aw)
    put(im,wires()); a=full(); leaves(a,[(486,140),(498,120),(530,106),(562,120),(586,140),(578,160),(498,160)],('#4a6b3e','#587a44','#6c8f4c'),13,random.Random(2),(6,11)); g=a.np(); al=cv2.GaussianBlur(cv2.dilate(g[...,3],np.ones((5,5),np.uint8)),(0,0),.7); over(im,np.dstack([np.full(g.shape[:2]+(3,),(44,54,36),np.uint8),al])); over(im,g)
    top,bot=at(im,960,88),at(im,960,97); put(im,awning(im,top,bot))
    sign(im,711,168,823,182.5,'TẠP HÓA','#55828c','#7ba5a8','#f0e3bd'); sign(im,299.5,165.5,400,184.5,'CƠM TẤM','#b4573e','#cf7f5f','#f7e6c0')
    street(im); seats(im); ledge(im); handle(im); counters(im); pothandle(im); cabinet(im); grill(im); shelf(im)
    cv2.imwrite(W+'plate-day.png',im[...,::-1]); cv2.imwrite(HOME+'v/p.jpg',cv2.resize(im,(1344,756),interpolation=cv2.INTER_AREA)[...,::-1],[1,92])
