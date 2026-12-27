"""Step 6: food, tools, shop and street sprites. Cut from the sharpened pictures where they exist, painted with cairo in the same style where they don't.
Out: work/spr/*.png, work/items.json (world sizes and anchors)."""
import sys,os,json,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np,math; from draw import *
from step5_customers import bleed,edge,film,recolor,INKC,O,W,U
S={k:cv2.imread(U+f+'.png')[...,::-1] for k,f in dict(D='mockup-day-kitchen',N='mockup-night-kitchen',DD='sheet-dining-delivery',KK='sheet-kitchen',UU='sheet-upgrades').items()}
M={}
def trim(im,pad=3):
    ys,xs=np.where(im[...,3]>5); x0,y0,x1,y1=max(0,xs.min()-pad),max(0,ys.min()-pad),min(im.shape[1],xs.max()+pad+1),min(im.shape[0],ys.max()+pad+1); return im[y0:y1,x0:x1]
def out(name,im,lw,ax=.5,ay=.5,tr=True,**k):
    """save one sprite; lw = width in world units, height follows"""
    if tr: im=trim(im)
    cv2.imwrite(O+name+'.png',cv2.cvtColor(im,cv2.COLOR_RGBA2BGRA)); M[name]=dict(lw=round(lw,2),lh=round(lw*im.shape[0]/im.shape[1],2),ax=ax,ay=ay,**k); return im
def flood(rgb,dark=95,seeds=None,holes=(),grow=0,cream=False,sliver=0,largest=False):
    """everything the background can reach without crossing a dark outline becomes clear"""
    h,w=rgb.shape[:2]; lum=rgb@np.array([.3,.59,.11])
    free=((rgb.min(-1)>205)&(rgb.max(-1).astype(int)-rgb.min(-1)<60)) if cream else (lum>dark)
    t=cv2.morphologyEx(free.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); ff=np.zeros((h+2,w+2),np.uint8)
    pts=seeds or [(x,y) for x in range(2,w-2,25) for y in (2,h-3)]+[(x,y) for y in range(2,h-2,25) for x in (2,w-3)]
    for p in list(pts)+list(holes):
        if t[p[1],p[0]]==1: cv2.floodFill(t,ff,p,2)
    a=(t!=2).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(a); keep=np.zeros(n,bool); keep[1:]=st[1:,4]>max(120,st[1:,4].max()*.02); a=keep[l].astype(np.float32)
    if largest: n,l,st,_=cv2.connectedComponentsWithStats(cv2.erode((a>.5).astype(np.uint8),np.ones((5,5),np.uint8))); a=a*cv2.dilate((l==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((9,9),np.uint8))
    if sliver:   # slivers of paper left between the glow and the outline
        pale=((rgb.min(-1)>200)&(rgb[...,0].astype(int)-rgb[...,2]>8)&(rgb[...,0]>238)).astype(np.uint8)
        for _ in range(3):
            near=cv2.dilate((a<.5).astype(np.uint8),np.ones((9,9),np.uint8)); n,l,st,_c=cv2.connectedComponentsWithStats(pale*(a>.5).astype(np.uint8)); hit=np.bincount(l[near>0].ravel(),minlength=n)>0; hit[0]=False; hit&=st[:,4]<sliver; a[hit[l]]=0
        n,l,st,_c=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8)); keep=np.zeros(n,bool); keep[1:]=st[1:,4]>max(150,st[1:,4].max()*.03); a=a*keep[l]
    a=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.0); a=np.clip((a-.30)/.5,0,1); return a
def cut(src,box,k=1,**kw):
    x0,y0,x1,y1=box; rgb=S[src][int(y0*4):int(y1*4),int(x0*4):int(x1*4)].copy(); cream=src in('DD','KK','UU') and kw.pop('cream',True); holes=[(int((x-x0)*4),int((y-y0)*4)) for x,y in kw.pop('holes',())]; kp=kw.pop('keep',None)
    a=flood(rgb,holes=holes,cream=cream,**kw)
    if kp: m=np.zeros(a.shape,np.uint8); cv2.fillPoly(m,[np.array([[(446+(x-446)/3-x0)*4,(178+(y-143)/3-y0)*4] for x,y in kp],np.int32)],1); a=a*m
    r=bleed(rgb,a,.9); r=edge(r,a,3.0) if cream else r; return np.dstack([r,(a*255).astype(np.uint8)])
def polycut(src,o,k,pts,smooth=True,e=4.2,holes=(),box=None,ell=()):
    """cut along points read off a zoomed picture (origin o, zoom k)"""
    P=np.array(pts,float)/k if len(pts) else np.zeros((1,2)); x0,y0=o; w,h=box or (int(P[:,0].max())+4,int(P[:,1].max())+4); rgb=S[src][int(y0*4):int((y0+h)*4),int(x0*4):int((x0+w)*4)].copy(); h2,w2=rgb.shape[:2]
    a=Art(w2/4,h2/4,4)
    if len(pts): (a.smooth([(x/k,y/k) for x,y in pts]) if smooth else a.poly([(x/k,y/k) for x,y in pts])).paint('#fff')
    for x,y,rx,ry in ell: a.ell(x/k,y/k,rx/k,ry/k).paint('#fff')
    al=a.np()[...,3]/255.
    for q in holes: b=Art(w2/4,h2/4,4); b.smooth([(x/k,y/k) for x,y in q]).paint('#fff'); al=al*(1-b.np()[...,3]/255.)
    r=bleed(rgb,al,.9); r=edge(r,al,e) if e else r; return np.dstack([r,(al*255).astype(np.uint8)])
def grade(im,f):
    o=im.copy(); o[...,:3]=np.clip(f(im[...,:3].astype(np.float32)/255)*255,0,255).astype(np.uint8); return o
def clipto(im,art): im=im.copy(); im[...,3]=(im[...,3].astype(float)*art.np()[...,3]/255).astype(np.uint8); return im
# ------------------------------------------------ dishes
def dishes():
    k=5; o=(1050,555); im=polycut('D',o,k,[(76,255),(650,255),(632,330),(600,395),(540,450),(180,450),(120,390),(92,325)],smooth=False,ell=[(363,238,292,155),(362,411,300,167)],box=(134,118),e=4.6)
    g=Art(im.shape[1]/4,im.shape[0]/4,4); g.ell(363/k,239/k,286/k,150/k,0,math.pi*1.0,math.pi*2.0); g.paint(None,'#f7f3ea',2.4); g.ell(363/k,238/k,291/k,154/k,0,math.pi*.97,math.pi*2.03); g.paint(None,INKC,1.25); over(im,g.np()); out('dish_pho',im,118,.5,.62)
    out('dish_banhmi',cut('D',(1193,586,1327,672),dark=80),118,.5,.6); out('dish_buncha',cut('DD',(305,186,424,264)),118,.5,.6); out('dish_goicuon',cut('DD',(440,186,558,266)),112,.5,.6)
    q=[(52,320),(70,285),(130,255),(210,242),(300,238),(372,245),(420,70),(432,55),(450,50),(470,60),(473,75),(412,262),(455,285),(482,315),(488,350),(478,450),(455,650),(425,950),(405,975),(350,992),(280,999),(210,994),(145,975),(108,945),(98,850),(78,600),(60,400)]
    im=polycut('D',(1235,470),9,q,smooth=False,box=(62,113)); g=Art(62,113,4); g.poly([(118/9,300/9),(150/9,300/9),(150/9,375/9),(130/9,385/9)]); out('dish_caphe',im,50,.5,.95)
    im=cut('DD',(730,176,792,268)); out('dish_trada',im,50,.5,.95)
# ------------------------------------------------ pho bowl layers, all on the same box
def bowl():
    k=9; w,h=122,98; bx=(300,574); oy=-4*9  # crop starts 4 units lower than the zoom picture
    body=[(60,384),(66,430),(90,520),(130,590),(170,640),(240,705),(330,770),(362,815),(395,845),(480,872),(570,878),(680,870),(748,838),(790,795),(812,768),(960,680),(1010,615),(1050,540),(1076,430),(1082,384)]
    q=[(x,y+oy) for x,y in body]; im=polycut('D',bx,k,q,smooth=False,box=(w,h)); g=Art(w,h,4); E=lambda cx,cy,rx,ry:g.ell(cx/k,(cy+oy)/k,rx/k,ry/k)
    E(571,374,513,277).paint('#f6f2e8',INKC,1.15); E(571,371,479,254).paint(lin(0,(120+oy)/k,0,(620+oy)/k,(0,'#b7b0a4'),(.45,'#d5cfc4'),(1,'#f0ebe0')),'#6d6259',.7)
    g.save(); E(571,371,479,254).clip(); g.ell(571/k,(500+oy)/k,430/k,190/k).paint('#fbf7ee',a=.55); g.ell(330/k,(300+oy)/k,60/k,120/k,.5).paint('#ffffff',a=.35); g.restore()
    over(im,g.np()); H,Wd=im.shape[:2]; lay={}
    lay['bowl_empty']=im
    n=S['D'][596*4:652*4,26*4:116*4].copy(); ns=Art(90,56,4); pts=[((x/2-26),(y/2+420-596)) for x,y in [(62,420),(68,407),(86,393),(108,381),(126,376),(142,372),(162,375),(182,381),(203,392),(218,406),(222,420),(212,434),(185,445),(145,450),(105,446),(75,436)]]; ns.smooth(pts).paint('#fff'); na=ns.np()[...,3]/255.
    noodle=np.dstack([edge(bleed(n,na),na,3.4,(0.45,0.36,0.26)),(na*255).astype(np.uint8)]); t=trim(noodle); lay['noodle']=t
    c=np.zeros((H,Wd,4),np.uint8); s=rsz(t,int(98*4),int(t.shape[0]*98*4/t.shape[1])); s=grade(s,lambda v:v*1.03); over(c,s,int(571/k*4-s.shape[1]/2),int((398+oy)/k*4-s.shape[0]*.44))
    m=Art(w,h,4); m.ell(571/k,(371+oy)/k,476/k,250/k).paint('#fff'); lay['bowl_noodles']=clipto(c,m)
    b=Art(w,h,4); b.ell(571/k,(425+oy)/k,436/k,197/k).paint(rad(571/k,(425+oy)/k,440/k,(0,'#cf9f58'),(.7,'#bd8a45'),(1,'#a8763a')),'#6f4a22',.8)
    b.save(); b.ell(571/k,(425+oy)/k,436/k,197/k).clip()
    for r,x0,x1,wd in ((330,2.6,5.6,1.3),(300,-.5,1.0,1.1),(210,2.9,5.2,1.4),(215,.1,1.9,1.1),(110,3.4,6.0,1.3)): b.ell(571/k,(418+oy)/k,r/k,r*.43/k,0,x0,x1).paint(None,'#f3d79a',wd,.85)
    for x,y,r in ((300,360,26),(780,330,20),(820,470,24),(420,540,18),(640,350,16),(500,430,14)): b.ell(x/k,(y+oy)/k,r/k,r*.6/k).paint('#f2cf83','#a8763a',.4,.8); b.ell((x-5)/k,(y-4+oy)/k,r*.3/k,r*.2/k).paint('#fff8e0')
    b.ell(350/k,(330+oy)/k,60/k,14/k,-.35).paint('#ffffff',a=.55); b.restore(); lay['bowl_broth']=b.np()
    # beef from the plate, three petals
    bf=cut_beef(); c=np.zeros((H,Wd,4),np.uint8); s=rsz(bf,int(52*4),int(bf.shape[0]*52*4/bf.shape[1])); over(c,s,int(300/k*4),int((300+oy)/k*4)); lay['beef_slices']=c
    hb=Art(w,h,4); rng=random.Random(8)
    for x,y,r in ((640,300,0),(720,345,.8),(600,365,2),(760,420,1.4),(690,440,2.6)): leafy(hb,x/k,(y+oy)/k,7.2,r)
    for x,y in ((420,470),(500,500),(560,460),(610,505),(660,390),(540,330),(800,370),(470,300)):
        X,Y=x/k,(y+oy)/k; hb.ell(X,Y,2.7,2.0,rng.uniform(-.5,.5)).paint('#8fc64f','#2f5a22',.7); hb.ell(X,Y,1.2,.8).paint('#dff0b4','#4f8a34',.4)
    lay['herb_pinch']=hb.np()
    for n_ in ('bowl_empty','bowl_noodles','bowl_broth','beef_slices','herb_pinch'): out(n_,lay[n_],w,.5,.55,tr=False,stack='bowl')
    out('noodle_clump',noodle,52,.5,.5); sg=grade(noodle,lambda v:np.clip(v*np.array([.90,.82,.62]),0,1)); hh,ww=sg.shape[:2]; yy,xx=np.mgrid[0:hh,0:ww].astype(np.float32); sg=cv2.remap(cv2.GaussianBlur(sg,(0,0),1.6),xx+4*np.sin(yy/9),yy-5*np.abs(np.sin(xx/26)),cv2.INTER_LINEAR); out('noodle_soggy',sg,54,.5,.5); return lay
def cut_beef():
    c=S['D'][608*4:662*4,128*4:208*4].copy(); h=cv2.cvtColor(c,cv2.COLOR_RGB2HSV).astype(int); m=(((h[...,0]<9)|(h[...,0]>165))&(h[...,1]>95)&(h[...,2]>70)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))); n,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(st[1:,4])).astype(np.uint8); m=cv2.dilate(m,np.ones((5,5),np.uint8)).astype(np.float32); m=np.clip((cv2.GaussianBlur(m,(0,0),2.2)-.35)/.35,0,1); return trim(np.dstack([edge(bleed(c,cv2.erode(m,np.ones((5,5),np.uint8)),.9),m,4.4),(m*255).astype(np.uint8)]))
def leafy(a,x,y,r,rot=0,c=('#4f9a3c','#8fd063')):
    """one cilantro leaf: three frilly lobes on a stem, outlined as one shape"""
    E=[]
    for i,(d,ln) in enumerate(((-1.05,.80),(0,1.0),(1.05,.80))):
        t=rot-math.pi/2+d; cx,cy=x+math.cos(t)*r*.62*ln,y+math.sin(t)*r*.62*ln
        for u in (-.95,0,.95): E.append((cx+math.cos(t+u)*r*.26,cy+math.sin(t+u)*r*.26,r*.27))
        E.append((cx-math.cos(t)*r*.18,cy-math.sin(t)*r*.18,r*.24))
    s0=(x-math.cos(rot-math.pi/2)*r*.55,y-math.sin(rot-math.pi/2)*r*.55); a.line((x,y),s0).paint(None,'#234a1c',1.9)
    for q in E: a.ell(*q).paint('#234a1c','#234a1c',1.3)
    a.line((x,y),s0).paint(None,c[1],.8)
    for q in E: a.ell(*q).paint(c[0])
    for d,ln in ((-1.05,.80),(0,1.0),(1.05,.80)): t=rot-math.pi/2+d; a.line((x,y),(x+math.cos(t)*r*.72*ln,y+math.sin(t)*r*.72*ln)).paint(None,c[1],max(.5,r*.09))
# ------------------------------------------------ banh mi
def banhmi():
    k=7; o=(724,535); L=INKC
    full=[(62,420),(64,380),(95,325),(160,250),(280,165),(400,110),(500,78),(600,64),(690,75),(750,105),(778,150),(782,200),(755,255),(690,318),(600,378),(490,440),(390,482),(300,503),(190,517),(110,500),(75,465)]
    vis=[(62,420),(64,380),(95,325),(160,250),(280,165),(400,110),(500,78),(600,64),(690,75),(750,105),(778,150),(781,200),(762,218),(700,243),(620,282),(545,335),(500,385),(460,432),(400,468),(300,501),(190,516),(110,499),(75,465)]
    u=Art(120,80,4); u.smooth([(x/k,y/k) for x,y in full]).paint(lin(0,20,0,74,(0,'#e39a3c'),(1,'#b96a22')),L,1.3); im=u.np(); over(im,polycut('D',o,k,vis,box=(120,80),e=0)); e=Art(120,80,4); e.smooth([(x/k,y/k) for x,y in full]).paint(None,L,1.3); over(im,e.np()); whole=trim(im)
    out('bread_whole',grade(whole,lambda v:v**.94*np.array([1.03,1.02,1.03])),100)
    t=grade(whole,lambda v:np.stack([v[...,0]*.93,v[...,1]*.80,v[...,2]*.62],-1)); a=Art(t.shape[1]/4,t.shape[0]/4,4); W_,H_=t.shape[1]/4,t.shape[0]/4
    a.save(); a.ell(W_*.5,H_*.5,W_*.46,H_*.36,-.52).clip()
    for i in range(5): x=W_*(.18+.16*i); a.line((x-5,H_*1.0),(x+22,0)).paint(None,'#7a3a12',2.2,.40)
    a.restore(); a.ell(W_*.30,H_*.62,9,3.2,-.5).paint('#fff3cf',a=.55); over(t,a.np()); out('bread_toasted',t,100)
    b=grade(whole,lambda v:(v.mean(-1,keepdims=True)*.55+v*.12)*np.array([.62,.50,.45])); a=Art(W_,H_,4); rng=random.Random(2)
    for _ in range(26): a.ell(rng.uniform(W_*.15,W_*.85),rng.uniform(H_*.2,H_*.8),rng.uniform(.8,2.6),rng.uniform(.6,1.6),rng.uniform(0,3)).paint('#120a08',a=.5)
    for x,y in ((.36,.60),(.62,.34),(.5,.55)): a.ell(W_*x,H_*y,1.3).paint('#ff8a3a',a=.9)
    a=clipto(a.np(),_A(b)); over(b,a); out('bread_burnt',b,100)
    # open baguette: real top half, painted bottom half, one shared box
    ox,oy=784-724,559-535; w,h=124,102; T=lambda p:[(x/k-ox,y/k-oy) for x,y in p]
    top=[(434,560),(432,520),(448,460),(490,395),(560,335),(650,270),(760,220),(850,192),(945,182),(1040,195),(1094,225),(1113,262),(1105,310),(1070,365),(1035,402),(940,455),(840,512),(760,560),(700,595),(640,612),(560,632),(510,635),(465,612)]
    tp=polycut('D',(784,559),k,[(x-ox*k,y-oy*k) for x,y in top],box=(w,h)); a=Art(w,h,4)
    low=T([(553,705),(565,665),(610,622),(700,575),(780,535),(900,465),(1000,415),(1080,382),(1150,372),(1215,388),(1255,430),(1264,480),(1255,535),(1220,590),(1160,645),(1070,702),(960,758),(850,812),(770,841),(700,848),(635,838),(585,805),(558,760)])
    a.smooth(low).paint(lin(0,30,0,h-6,(0,'#eaa445'),(.6,'#d98a35'),(1,'#b9661f')),L,1.4); lens=T([(562,706),(600,652),(690,597),(800,537),(920,470),(1030,418),(1110,386),(1175,382),(1230,408),(1243,445),(1205,512),(1130,573),(1050,625),(920,690),(800,748),(720,776),(650,772),(590,745)])
    a.smooth(lens).paint('#f6deaf','#7a3e18',1.1); a.save(); a.smooth(lens).clip(); a.smooth([(x*.86+.14*62,y*.86+.14*58+1.2) for x,y in lens]).paint('#fdf0d2'); rng=random.Random(6)
    for _ in range(46): x=rng.uniform(20,96); y=92-(x-14)*.60+rng.uniform(-9,9); a.ell(x,y,rng.uniform(.7,2.2),rng.uniform(.5,1.1),-.5).paint('#ecd09a',a=.75)
    a.restore(); a.smooth(T([(600,812),(700,832),(850,790),(1000,722),(1140,640)]),False).paint(None,'#ffd58a',1.6,.6); im=tp.copy(); over(im,a.np()); out('bread_open',im,w,tr=False,stack='bread')
    # fillings follow the long axis of the bottom half
    A0,A1=np.array(T([(640,712)])[0]),np.array(T([(1190,440)])[0]); ax_=A1-A0; n_=np.array([-ax_[1],ax_[0]])/np.linalg.norm(ax_); rot=math.atan2(ax_[1],ax_[0]); at=lambda t,d:tuple(A0+ax_*t+n_*d*1.0)
    def smear(col,hi,dk,d,wd,seed):
        s=Art(w,h,4); r=random.Random(seed); up=[at(t,d-wd*(.85+.25*r.random())) for t in np.linspace(-.02,1.02,9)]; dn=[at(t,d+wd*(.85+.3*r.random())) for t in np.linspace(1.02,-.02,9)]; s.smooth(up+dn).paint(col,dk,1.1); s.save(); s.smooth(up+dn).clip()
        for t in np.linspace(.04,.94,6): s.smooth([at(t,d-wd*.3),at(t+.06,d+wd*.35),at(t+.13,d-wd*.2)],False).paint(None,hi,1.7,.85)
        s.restore(); s.smooth([at(.1,d-wd*.55),at(.35,d-wd*.62),at(.55,d-wd*.5)],False).paint(None,'#ffffff',1.0,.6); return s.np()
    out('fill_pate',smear('#a9665a','#c98a7b','#5a2a22',-3.2,6.6,1),w,tr=False,stack='bread'); out('fill_mayo',smear('#fbe9a6','#fff8d8','#a8812e',3.0,5.4,2),w,tr=False,stack='bread')
    s=Art(w,h,4)
    for i,t in enumerate(np.linspace(.03,.93,5)):
        x,y=at(t,-6.5+(i%2)*1.2); s.ell(x+1,y+1.6,10.6,8.4,rot).paint('#c98078',L,1.1); s.ell(x,y,10.6,8.4,rot).paint('#f4b9ab',L,1.1); s.ell(x,y,8.6,6.6,rot).paint(None,'#e79a90',.9)
        r=random.Random(i)
        for _ in range(6): s.ell(x+r.uniform(-6,6),y+r.uniform(-4.5,4.5),.7).paint('#fbe0d6')
        s.ell(x-3.4,y-3,2.6,1.1,rot).paint('#fff',a=.7)
    out('fill_chalua',s.np(),w,tr=False,stack='bread'); s=Art(w,h,4); r=random.Random(4)
    for i in range(46):
        t=r.uniform(.0,.98); d=r.uniform(-4,4.5); a0=rot+r.uniform(-.9,.9); l=r.uniform(5,9); x,y=at(t,d); p=[(x-math.cos(a0)*l,y-math.sin(a0)*l),(x+r.uniform(-2,2),y+r.uniform(-2.4,2.4)),(x+math.cos(a0)*l,y+math.sin(a0)*l)]; c='#f08a33' if r.random()<.58 else '#fbf3df'; s.smooth(p,False).paint(None,'#7a4a20',3.1); s.smooth(p,False).paint(None,c,2.0)
    out('fill_dochua',s.np(),w,tr=False,stack='bread')
    cu=trim(polycut('D',(818,614),k,[(x-94*k,y-79*k) for x,y in [(675,672),(681,632),(718,592),(778,572),(836,581),(864,613),(867,655),(847,700),(802,733),(756,741),(708,726),(684,700)]],box=(34,30),e=3.6)); c=np.zeros((h*4,w*4,4),np.uint8)
    for t in (.95,.72,.49,.26,.03): x,y=at(t,4.0); q=rsz(cu,int(24.5*4),int(24.5*4*cu.shape[0]/cu.shape[1])); over(c,q,int(x*4-q.shape[1]/2),int(y*4-q.shape[0]/2))
    out('fill_cucumber',c,w,tr=False,stack='bread'); s=Art(w,h,4); r=random.Random(9)
    s.smooth([at(-.02,1),at(.3,-2),at(.6,1),at(.98,-1)],False).paint(None,'#2f6a24',2.2); s.smooth([at(-.02,1),at(.3,-2),at(.6,1),at(.98,-1)],False).paint(None,'#79bb52',1.1)
    for i,t in enumerate(np.linspace(.02,.98,11)): x,y=at(t,r.uniform(-5,5)); leafy(s,x,y,r.uniform(7,9.5),r.uniform(0,6.3),('#4a9a3a','#86cf62') if i%2 else ('#3c8431','#74bd52'))
    out('fill_cilantro',s.np(),w,tr=False,stack='bread')
    ov=polycut('KK',(300,165),3,[(36,82),(92,63),(94,52),(105,38),(130,25),(180,16),(214,16),(227,24),(246,18),(300,40),(339,60),(339,196),(329,202),(326,216),(311,216),(300,209),(136,263),(135,283),(118,288),(111,272),(62,240),(55,249),(45,242),(38,232)],smooth=False,box=(118,100),e=0); fa=flood(ov[...,:3]*0+S['KK'][165*4:265*4,300*4:418*4],cream=True); al=ov[...,3]/255.*fa; ov=np.dstack([edge(bleed(S['KK'][165*4:265*4,300*4:418*4].copy(),al,.9),al,3.4),(al*255).astype(np.uint8)]); out('oven',ov,96,.5,.6)
def _A(im):
    class Z: pass
    z=Z(); z.np=lambda:im; return z
def ovenclean(q):
    """drop the tongs lying next to the oven"""
    h,w=q.shape[:2]; m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[(np.array([[368,250],[371,240],[392,236],[404,240],[406,236],[420,232],[420,268],[368,268]])*4-np.array([308*4,167*4])).astype(np.int32)],255); q[m>0,3]=0; return q
# ------------------------------------------------ grill
def grill():
    k=5; o=(440,490); sk=[(505,108),(514,113),(497,158),(507,182),(502,212),(464,250),(457,262),(455,285),(441,310),(416,326),(412,350),(405,370),(379,400),(376,412),(368,432),(345,447),(318,447),(301,438),(233,521),(221,515),(289,424),(262,406),(257,385),(264,360),(291,344),(297,320),(314,292),(341,284),(339,255),(354,228),(384,210),(389,188),(404,162),(430,149),(458,147),(484,153)]
    s=trim(polycut('D',o,k,sk,smooth=False,e=4.4)); hot=grade(s,lambda v:np.clip(v*1.06+np.array([.03,.0,-.01]),0,1)); hw,hh=s.shape[1]/4,s.shape[0]/4
    g=Art(hw,hh,4)
    for x,y in ((.62,.17),(.55,.33),(.40,.55),(.28,.75)): g.ell(hw*x,hh*y,3.6,1.3,-.7).paint('#ffe9c4',a=.75)
    over(hot,clipto(g.np(),_A(s))); out('skewer_cooked',hot,58)
    raw=recolor(s,lambda h,s_,v:(np.where((h<40)|(h>340),np.where(v>.80,h,4),h),np.where((h<40)|(h>340),s_*.62,s_),np.clip(v*1.28+.10,0,1)*np.where(v<.28,.55,1))); g=Art(hw,hh,4)
    for x,y in ((.62,.17),(.55,.33),(.40,.55),(.28,.75)): g.ell(hw*x,hh*y,3.4,1.2,-.7).paint('#ffffff',a=.7)
    over(raw,clipto(g.np(),_A(s))); out('skewer_raw',raw,58)
    char=lambda im,seed:_char(im,seed); out('skewer_burnt',char(s,1),58)
    p=trim(polycut('D',o,k,[(750,428),(754,388),(790,352),(850,329),(912,322),(972,333),(1020,360),(1040,400),(1036,440),(1006,480),(952,505),(890,517),(830,510),(780,480)],e=4.4)); pw,ph=p.shape[1]/4,p.shape[0]/4; c=grade(p,lambda v:np.clip(v*1.06,0,1)); g=Art(pw,ph,4); g.ell(pw*.34,ph*.26,8,2.4,-.35).paint('#ffe3c0',a=.6); over(c,g.np()); out('patty_cooked',c,56)
    r=Art(pw,ph,4); r.ell(pw/2,ph/2,pw/2-1.2,ph/2-1.2).paint('#e58f86',INKC,1.3); r.save(); r.ell(pw/2,ph/2,pw/2-1.8,ph/2-1.8).clip(); r.ell(pw/2-2,ph/2-3,pw/2-5,ph/2-6).paint('#f2aaa0'); rg=random.Random(3)
    for _ in range(26): x,y=rg.uniform(6,pw-6),rg.uniform(4,ph-4); r.ell(x,y,rg.uniform(.7,2.2),rg.uniform(.5,1.3),rg.uniform(0,3)).paint(rg.choice(['#fbd2c8','#cf6f68','#fbd2c8','#7fae58']),a=.85)
    r.restore(); r.ell(pw*.34,ph*.26,8,2.4,-.35).paint('#ffffff',a=.7); out('patty_raw',r.np(),56); out('patty_burnt',char(p,5),56)
def _char(im,seed):
    b=grade(im,lambda v:(v.mean(-1,keepdims=True)*.42+v*.10)*np.array([.72,.58,.52])); w,h=im.shape[1]/4,im.shape[0]/4; a=Art(w,h,4); r=random.Random(seed)
    for _ in range(18): a.ell(r.uniform(0,w),r.uniform(0,h),r.uniform(.8,2.6),r.uniform(.6,1.6),r.uniform(0,3)).paint('#0d0706',a=.55)
    for _ in range(7): x,y=r.uniform(w*.15,w*.85),r.uniform(h*.15,h*.85); a.ell(x,y,1.7,.8,r.uniform(0,3)).paint('#ff7a2a',a=.85); a.ell(x,y,.8,.4).paint('#ffd27a')
    over(b,clipto(a.np(),_A(im))); return b
# ------------------------------------------------ steel tubs
def tub(contents):
    o=(664+178,420+65); q=[(x-356,y-130) for x,y in [(355,142),(357,135),(362,132),(464,132),(470,138),(498,216),(496,225),(490,228),(486,258),(483,260),(384,260),(380,257),(374,226),(370,218)]]
    im=polycut('D',o,2,q,smooth=False,box=(74,70),e=3.6); a=Art(74,70,4); inn=[(x-356,y-130) for x,y in [(368,147),(458,147),(486,214),(383,216)]]; P=[(x/2,y/2) for x,y in inn]; a.poly(P).paint(lin(0,8,0,44,(0,'#4c4d50'),(1,'#77797b'))); over(im,a.np())
    c=Art(74,70,4); contents(c); m=Art(74,70,4); z=[(P[0][0]-1,P[0][1]-9),(P[1][0]+1,P[1][1]-9),(P[2][0]+.5,P[2][1]+.4),(P[3][0]-.5,P[3][1]+.4)]; m.poly(z).paint('#fff'); over(im,clipto(c.np(),m)); return im
def paste(a,im,x,y,w,rot=0,al=1):
    """draw an RGBA sprite into a cairo picture, centred"""
    h,wd=im.shape[:2]; p=im.astype(np.float32); p[...,:3]*=p[...,3:]/255; b=np.ascontiguousarray(np.clip(p,0,255).astype(np.uint8)[...,[2,1,0,3]]); s=cairo.ImageSurface.create_for_data(bytearray(b.tobytes()),cairo.FORMAT_ARGB32,wd,h,wd*4); c=a.c; c.save(); c.translate(x,y); c.rotate(rot); f=w/wd; c.scale(f,f); c.set_source_surface(s,-wd/2,-h/2); c.paint_with_alpha(al); c.restore()
def shrimp(a,x,y,r,rot=0,flip=1):
    """one curled cooked shrimp"""
    c=a.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(r*flip,r); L=INKC; lw=1.1/r
    a.poly([(.62,.60),(1.18,.42),(1.02,.78),(1.22,1.10),(.66,.98)]).paint('#ff7d4d',L,lw)
    o=[(.80,.62),(.98,.20),(.92,-.35),(.55,-.80),(.0,-.98),(-.58,-.80),(-.96,-.30),(-.98,.22),(-.78,.55),(-.52,.60),(-.22,.40),(-.24,.10),(-.10,-.12),(.10,-.16),(.24,-.02),(.26,.22),(.22,.50),(.34,.88),(.66,.94)]
    a.smooth(o).paint('#ffb08a',L,lw); a.save(); a.smooth(o).clip()
    for t in (-2.75,-2.2,-1.6,-1.0,-.4,.2): a.smooth([(math.cos(t)*1.05,math.sin(t)*1.05),(math.cos(t+.10)*.72,math.sin(t+.1)*.72),(math.cos(t)*.2,math.sin(t)*.2)],False).paint(None,'#f2693f',.17)
    a.ell(-.25,-.72,.42,.12,-.3).paint('#ffffff',a=.8); a.restore(); a.smooth(o).paint(None,L,lw); a.ell(-.72,.30,.07).paint('#2a1410'); c.restore()
def tubs():
    bf=cut_beef(); pk=recolor(bf,lambda h,s,v:(np.full_like(h,12),s*.62,np.clip(v*1.16+.06,0,1))); noo=cv2.cvtColor(cv2.imread(O+'noodle_clump.png',-1),cv2.COLOR_BGRA2RGBA); raw=cv2.cvtColor(cv2.imread(O+'patty_raw.png',-1),cv2.COLOR_BGRA2RGBA)
    def pork(a): [paste(a,raw,x,y,w,r) for x,y,w,r in ((24,14,30,.1),(43,13,30,-.1),(31,22,31,.05),(50,22,30,-.05),(27,31,31,.1),(46,32,32,0))]; leafy(a,37,24,5,.4); [a.ell(x,y,.8).paint('#fbe3a8') for x,y in ((22,28),(34,16),(52,29),(43,24))]
    def bun(a): paste(a,noo,35,21,64,0); paste(a,noo,33,28,56,3.1); paste(a,noo,40,31,54,.05)
    def shr(a): a.poly([(4,5),(54,5),(68,44),(10,44)]).paint('#b9dff0'); [a.rrect(x,y,8,7,2).paint('#e4f5fd','#8fb9cf',.6) for x,y in ((10,9),(50,16),(14,34),(56,34),(30,8))]; [shrimp(a,x,y,8.2,r,f) for x,y,r,f in ((21,16,.2,1),(39,14,-.4,-1),(28,27,.5,1),(47,26,.1,1),(36,36,-.3,-1),(55,37,.4,1))]
    def pickle(a):
        a.poly([(4,8),(54,8),(68,44),(10,44)]).paint('#c9682a'); r=random.Random(4)
        for i in range(90):
            x,y,t,l=r.uniform(6,64),r.uniform(6,42),r.uniform(-1.2,1.2),r.uniform(5,10); p=[(x-math.cos(t)*l,y-math.sin(t)*l*.7),(x+r.uniform(-2,2),y+r.uniform(-3,3)),(x+math.cos(t)*l,y+math.sin(t)*l*.7)]; a.smooth(p,False).paint(None,'#7a4a20',3.0); a.smooth(p,False).paint(None,'#f08a33' if r.random()<.5 else '#fdf5e2',2.0)
    out('tub_pork',tub(pork),66,.5,.5); out('tub_bun',tub(bun),66,.5,.5); out('tub_shrimp',tub(shr),66,.5,.5); out('up_dochua',tub(pickle),100,.5,.6)
# ------------------------------------------------ bun cha plate, same box
def buncha():
    w,h=118,80; k=8; ox,oy=(306-300)*k,(184-182)*k; T=lambda p:[(x-ox,y-oy) for x,y in p]; z=lambda n,pts,e=3.4: polycut('DD',(306,184),k,T(pts),box=(w,h),e=e,smooth=True)
    a=Art(w,h,4); cx,cy=(516-ox)/k,(386-oy)/k; a.ell(cx,cy,442/k,250/k).paint('#fbf9f4',INKC,1.4); a.ell(cx,cy+2,440/k-1.2,247/k-2).paint('#dedad2'); a.ell(cx,cy-1.2,440/k-1.5,247/k-3).paint('#faf8f2'); a.ell(cx,cy-.4,330/k,168/k).paint('#efebe3','#c9c3b8',.8); a.ell(cx-26,cy-19,13,2.4,-.42).paint('#ffffff'); out('buncha_plate',a.np(),w,.5,.6,tr=False,stack='buncha')
    noo=cv2.cvtColor(cv2.imread(O+'noodle_clump.png',-1),cv2.COLOR_BGRA2RGBA); a=Art(w,h,4); paste(a,noo,(752-ox)/k,(470-oy)/k,47,.1); paste(a,noo,(745-ox)/k,(425-oy)/k,34,-.15); out('buncha_bun',a.np(),w,.5,.6,tr=False,stack='buncha')
    b=[(106,300),(118,268),(160,235),(230,208),(300,197),(380,194),(460,200),(540,225),(590,262),(616,310),(617,360),(600,420),(560,470),(500,510),(430,532),(350,539),(270,528),(210,500),(160,455),(125,400),(108,350)]; out('buncha_pork',z('p',b),w,.5,.6,tr=False,stack='buncha')
    g=S['DD'][184*4:(184+h)*4,306*4:(306+w)*4].copy(); hs=cv2.cvtColor(g,cv2.COLOR_RGB2HSV); m=((hs[...,0]>32)&(hs[...,0]<85)&(hs[...,1]>60)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)); m=cv2.dilate(m,np.ones((5,5),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(st[1:,4])).astype(np.float32); m=np.clip((cv2.GaussianBlur(m,(0,0),1.5)-.35)/.4,0,1); gm=(((hs[...,0]>32)&(hs[...,0]<85)&(hs[...,1]>70))|(hs[...,2]<70)).astype(np.float32); hb=np.dstack([edge(bleed(g,np.minimum(m,gm),.9),m,3.6,(.10,.22,.08)),(m*255).astype(np.uint8)]); out('buncha_herbs',hb,w,.5,.6,tr=False,stack='buncha')
# ------------------------------------------------ goi cuon, all on the mat's box
def waterbowl():
    """small bowl of warm water for the rice paper"""
    a=Art(60,46,6); L=INKC; a.c.new_path(); a.c.move_to(4,15); a.c.curve_to(6,34,17,41,22,42); a.c.line_to(38,42); a.c.curve_to(43,41,54,34,56,15); a.c.close_path(); a.paint(lin(4,0,56,0,(0,'#eef5f6'),(.6,'#d9e8ec'),(1,'#b7ced6')),L,1.7)
    a.ell(30,15,26,8.6).paint('#f4fafa',L,1.7); a.ell(30,16.6,22.6,6.4).paint('#8ccbe2','#5f8d9f',.8); a.ell(24,15.2,8,1.5,-.05).paint('#ffffff',a=.85); a.ell(38,19,5,1).paint('#ffffff',a=.5); a.smooth([(10,24),(13,31),(18,36)],False).paint(None,'#ffffff',2.2,.8); a.smooth([(7,24),(30,34),(53,24)],False).paint(None,'#5f8fc0',1.6,.8); return a.np()
def rolls():
    w,h=126,76; L=INKC; q=[(4,4),(98,4),(122,71),(24,71)]; tl,tr_,br,bl=[np.array(p,float) for p in q]; P=lambda u,v:tuple((tl*(1-v)+bl*v)*(1-u)+(tr_*(1-v)+br*v)*u)
    a=Art(w,h,4); a.poly([(x,y+3) for x,y in q]).paint('#8a5a2a',L,1.3); a.poly(q).paint('#e6bd78',L,1.3); n=19
    for i in range(n):
        v0,v1=i/n,(i+1)/n; a.poly([P(0,v0),P(1,v0),P(1,v1),P(0,v1)]).paint(('#efcb8a','#e3b86f','#e9c27c')[i%3]); a.line(P(0,v1-.022),P(1,v1-.022)).paint(None,'#fbe3b0',.5,.6) if i%2 else None; a.line(P(0,v1),P(1,v1)).paint(None,'#a8762f',.75)
    for u in (.13,.5,.87): a.line(P(u,0),P(u,1)).paint(None,'#8a4a24',1.7); a.line(P(u-.003,0),P(u-.003,1)).paint(None,'#d98a4a',.7)
    a.poly(q).paint(None,L,1.3); out('mat',a.np(),w,.5,.5,tr=False,stack='mat')
    cx,cy=63,37.5; a=Art(w,h,4); a.ell(cx,cy,42,27).paint('#fbf8f0','#a59d8c',1.1,.88); a.save(); a.ell(cx,cy,41.4,26.4).clip()
    for i in range(-14,15):
        a.line((cx+i*6-30,cy-30),(cx+i*6+30,cy+30)).paint(None,'#e3dccb',.6,.8); a.line((cx+i*6+30,cy-30),(cx+i*6-30,cy+30)).paint(None,'#e3dccb',.6,.8)
    a.restore(); a.ell(cx,cy,38,23.6).paint(None,'#ffffff',1.2,.8); a.ell(cx-17,cy-15,12,2.6,-.4).paint('#ffffff',a=.95); out('ricepaper',a.np(),w,.5,.5,tr=False,stack='mat')
    a=Art(w,h,4); r=random.Random(5); pts=[(cx+math.cos(t)*(27+(i%2)*3.4),cy+1+math.sin(t)*(12.5+(i%2)*2.2)) for i,t in enumerate(np.linspace(0,2*math.pi,23)[:-1])]; a.smooth(pts,True,.2).paint('#7cc04f','#2c5a1f',1.1); a.smooth([(cx+(x-cx)*.72,cy+(y-cy)*.66) for x,y in pts],True,.2).paint('#a5da70'); a.line((cx-25,cy+2),(cx+24,cy)).paint(None,'#dff3b8',1.8)
    for i in range(-3,4): a.line((cx+i*7,cy+1),(cx+i*7+4,cy-7)).paint(None,'#dff3b8',.9); a.line((cx+i*7,cy+1),(cx+i*7+4,cy+9)).paint(None,'#dff3b8',.9)
    out('roll_lettuce',a.np(),w,.5,.5,tr=False,stack='mat')
    noo=cv2.cvtColor(cv2.imread(O+'noodle_clump.png',-1),cv2.COLOR_BGRA2RGBA); a=Art(w,h,4); paste(a,noo,cx-9,cy,32,.1); paste(a,noo,cx+10,cy,32,-.08); out('roll_bun',a.np(),w,.5,.5,tr=False,stack='mat')
    a=Art(w,h,4); [shrimp(a,cx+d,cy-1+e,8.2,.1*i,1) for i,(d,e) in enumerate(((-17,0),(0,-1),(17,0)))]; leafy(a,cx-8.5,cy+6,4.6,.3); leafy(a,cx+9,cy+6,4.6,-.4); out('roll_shrimp',a.np(),w,.5,.5,tr=False,stack='mat')
    def tube(a,x0,x1,y0,y1,al=.62):
        rr=(y1-y0)/2; a.rrect(x0,y0,x1-x0,y1-y0,rr*.86).paint('#cfe8a8',L,1.4); a.save(); a.rrect(x0+.6,y0+.6,x1-x0-1.2,y1-y0-1.2,rr*.82).clip(); a.ell((x0+x1)/2,y1-2,(x1-x0)/2,rr*.7).paint('#86c257'); 
        for q_ in range(9): a.smooth([(x0+4+q_*6,y1-4),(x0+7+q_*6,y0+rr),(x0+3+q_*6,y0+6)],False).paint(None,'#5da23c',1.4,.7)
        N=3; [shrimp(a,x0+(x1-x0)*(.21+.29*i),(y0+y1)/2-.6,rr*.66,.15,1) for i in range(N)]
        a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).paint('#fdfcf6',a=1-al); a.poly([(x0,y1-rr*.5),(x1,y1-rr*.5),(x1,y1),(x0,y1)]).paint('#5a8a4a',a=.20); a.rrect(x0+6,y0+2.6,(x1-x0)*.62,3.0,1.5).paint('#ffffff',a=.95); a.rrect(x0+6+(x1-x0)*.66,y0+2.6,6,3.0,1.5).paint('#ffffff',a=.95); a.restore(); a.rrect(x0,y0,x1-x0,y1-y0,rr*.86).paint(None,L,1.4)
    a=Art(w,h,4); a.save(); a.poly([(0,0),(w,0),(w,cy+8),(0,cy+8)]).clip(); a.ell(cx,cy,42,27).paint('#fbf8f0','#a59d8c',1.1,.88); a.ell(cx-17,cy-15,12,2.6,-.4).paint('#ffffff'); a.restore(); tube(a,cx-34,cx+34,cy-1,cy+23,.72); out('roll_half',a.np(),w,.5,.5,tr=False,stack='mat')
    a=Art(w,h,4); a.ell(cx+1,cy+12,35,6).paint('#3a2410',a=.22); tube(a,cx-34,cx+34,cy-13,cy+13); out('roll_done',a.np(),w,.5,.5,tr=False,stack='mat')
    out('ricepaper_stack',polycut('KK',(498,176),3,[(x-594,y-33) for x,y in [(601,92),(676,46),(686,46),(763,93),(763,130),(698,165),(690,165),(606,120)]],smooth=False,box=(64,50),e=4.6),64,.5,.55); out('water_bowl',waterbowl(),52,.5,.55); 0 and out('x',cut('KK',(444,180,496,223),cream=False,dark=110,keep=[(446,205),(456,193),(485,184),(512,182),(530,184),(548,170),(560,176),(577,170),(577,182),(562,200),(566,216),(561,238),(546,262),(520,276),(490,276),(464,262),(448,236)]),58,.5,.55)
# ------------------------------------------------ drinks
def drinks():
    k=8; hole=[(538,226),(575,216),(602,225),(612,255),(600,292),(570,324),(538,344)]
    ph=polycut('D',(1005,412),k,[(72,165),(80,154),(136,152),(138,122),(170,95),(240,72),(340,60),(450,70),(520,92),(558,130),(563,168),(592,172),(630,195),(652,240),(645,290),(610,345),(550,378),(590,402),(612,445),(608,475),(580,502),(520,535),(440,558),(340,568),(240,558),(150,525),(95,490),(70,450),(78,415),(110,392),(148,380),(148,240),(118,234),(96,216),(92,202),(145,198),(143,180),(85,178)],smooth=False,holes=[hole],e=4); out('phin',ph,68,.5,.93)
    w,h=60,66; x0,x1,b0,b1,y0,y1=3,57,11,49,3,62; L=INKC
    def glass(kind):
        a=Art(w,h,4); body=[(x0,y0+2),(b0,y1-5),(b0+3,y1-1.5),(30,y1),(b1-3,y1-1.5),(b1,y1-5),(x1,y0+2)]; X=lambda y,s:(x0+(b0-x0)*(y-y0)/(y1-y0)+2.6) if s==0 else (x1+(b1-x1)*(y-y0)/(y1-y0)-2.6)
        a.poly(body).paint('#eef6f6',a=.38); a.ell(30,y0+3,27,4.6).paint('#dfeaea',a=.35)
        def liq(yt,yb,col,topc,line):
            a.c.new_path(); a.c.move_to(X(yt,0),yt); a.c.line_to(X(yb,0),yb); a.c.curve_to(X(yb,0)+4,yb+4,X(yb,1)-4,yb+4,X(yb,1),yb); a.c.line_to(X(yt,1),yt); a.c.close_path(); a.paint(col); rx=(X(yt,1)-X(yt,0))/2; a.ell(30,yt,rx,3.9).paint(topc,line,.7)
        if kind=='milk': liq(48,54,'#f3e2ab','#fdf3cd','#b9993f')
        if kind=='coffee': liq(48,54,'#f3e2ab','#f3e2ab',None); liq(22,48,lin(0,20,0,52,(0,'#4a2412'),(1,'#2f140a')),'#7a4526','#2a120a'); a.ell(24,21.4,7,1.1).paint('#b57a4c',a=.8)
        a.poly([(12,9),(17,9),(21,52),(17,52)]).paint('#ffffff',a=.38 if kind=='coffee' else .55); a.poly([(46,11),(48.5,11),(44,46),(42,46)]).paint('#ffffff',a=.35)
        a.smooth([(b0+2,y1-6),(30,y1-3.4),(b1-2,y1-6)],False).paint(None,'#ffffff',1.6,.8); a.line((x0+1.8,y0+4),(b0+1.8,y1-5)).paint(None,'#ffffff',1.5,.85); a.line((x1-1.8,y0+4),(b1-1.8,y1-5)).paint(None,'#ffffff',1.2,.7); a.poly(body,False).paint(None,L,1.5); a.ell(30,y0+3,27,4.4).paint(None,L,1.3); return a.np()
    for n in ('empty','milk','coffee'): out('glass_'+n,glass(n),w,.5,.95,tr=False,stack='glass')
    a=Art(46,56,6); a.ell(23,48,18,5.2).paint('#8d9498',L,1.4); a.poly([(5,10),(41,10),(41,48),(5,48)]).paint(lin(5,0,41,0,(0,'#a9b1b5'),(.25,'#eef1f2'),(.7,'#c4cbce'),(1,'#8d9498'))); a.line((5,10),(5,48)).paint(None,L,1.4); a.line((41,10),(41,48)).paint(None,L,1.4)
    a.c.new_path(); a.c.move_to(5,15); a.c.curve_to(14,19,32,19,41,15); a.c.line_to(41,43); a.c.curve_to(32,48,14,48,5,43); a.c.close_path(); a.paint('#2f7fc4',L,1.1); a.c.new_path(); a.c.move_to(5,34); a.c.curve_to(14,30,30,41,41,33); a.c.line_to(41,43); a.c.curve_to(32,48,14,48,5,43); a.c.close_path(); a.paint('#fff6df',L,.9)
    a.ell(23,10,18,5.2).paint('#d7dcde',L,1.4); a.ell(23,10,14.4,3.7).paint('#b7bec2','#6d7478',.7); a.ell(17,9.2,2.6,1.1).paint('#fff6df','#8a7a50',.6); a.c.select_font_face('Fira Sans',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); a.c.set_font_size(12); e=a.c.text_extents('SỮA'); a.c.move_to(23-e[2]/2-e[0],32); a.c.text_path('SỮA'); a.paint('#ffffff','#123a63',.5); a.line((9.5,17),(9.5,34)).paint(None,'#ffffff',1.6,.55); a.smooth([(33,36.5),(35.4,40),(33,42.6),(30.6,40)],True,.2).paint('#8ec9ee','#2f6f9a',.6); out('milk_can',a.np(),36,.5,.95)
    a=Art(150,66,4); q=[(5,7),(128,7),(145,53),(20,53)]; a.poly([(x,y+6) for x,y in q]).paint('#4d2f1f',L,1.5); a.poly(q).paint('#8a5a3c',L,1.5); a.poly([(13,12),(124,12),(136,48),(26,48)]).paint('#6f4630','#3d2417',1); a.poly([(13,12),(124,12),(125,15),(14,15)]).paint('#3d2417',a=.35); a.line((9,9),(126,9)).paint(None,'#b98a64',1.1,.8); a.line((32,42),(80,42)).paint(None,'#8a5a3c',1.2,.7); out('serve_tray',a.np(),146,.5,.5)
# ------------------------------------------------ extras and shop
def star(a,x,y,r,fill,line,lw,inner=.56): a.smooth([(x+math.sin(i*math.pi/5)*(r if i%2==0 else r*inner),y-math.cos(i*math.pi/5)*(r if i%2==0 else r*inner)) for i in range(10)],True,.07).paint(fill,line,lw)
def dong(a,x,y,size,col,line=None,lw=.5): a.c.select_font_face('Fira Sans',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); a.c.set_font_size(size); e=a.c.text_extents('đ'); a.c.move_to(x-e[2]/2-e[0],y-e[1]/2-(e[3]+e[1])/1.0*0); a.c.text_path('đ'); a.paint(col,line,lw)
def extras():
    L=INKC
    b=cut('KK',(341,532,370,607)); a=Art(29,75,4); a.poly([(4.5,46.5),(24,46.5),(24,63.5),(4.5,63.5)]).paint('#fff6e0','#8a1f16',.7); a.smooth([(8,60),(13,60.5),(19,56),(21,50.5),(18.5,50.8),(15,54.5),(9.5,56.8)],True,.17).paint('#e23b2e','#6a120c',.8); a.line((19.8,51),(21.5,48.6)).paint(None,'#3c7a2c',1.5); q=a.np(); q[...,3]=np.minimum(q[...,3],b[:q.shape[0],:q.shape[1],3]); over(b,q); out('chili_bottle',b,31,.5,.95)
    a=Art(60,44,6); a.ell(38,25,18,15,-.2).paint('#6fae3a',L,1.5); a.ell(33,18,6,3,-.5).paint('#c8ec8a',a=.9); a.ell(20,26,15.5,14).paint('#5a9a2e',L,1.5); a.ell(20,26,13.2,11.8).paint('#f3f9d6'); 
    for i in range(8): t=i*math.pi/4+.2; c_=(20+math.cos(t)*6.6,26+math.sin(t)*5.8); a.smooth([(20+math.cos(t)*1.4,26+math.sin(t)*1.3),(20+math.cos(t-.30)*10.6,26+math.sin(t-.30)*9.4),(20+math.cos(t)*11.6,26+math.sin(t)*10.3),(20+math.cos(t+.30)*10.6,26+math.sin(t+.30)*9.4)],True,.1).paint('#bfe06a','#9cc548',.5)
    a.ell(15,20,3.2,1.4,-.5).paint('#ffffff',a=.95); out('lime',a.np(),34,.5,.8)
    out('trash_open',cut('KK',(766,876,826,966)),64,.5,.9)
    mp=cut('UU',(50,882,150,950)); a=Art(100,68,4)
    for x,y in ((96.6-50,894-882),(69.6-50,914.2-882)): a.ell(x,y+.2,12.4,5.9).paint('#f6c94e'); a.ell(x,y+.2,12.4,5.9).paint(None,'#c98f22',.7); a.c.save(); a.c.translate(x,y+.4); a.c.scale(1,.58); dong(a,0,-1,15,'#a86a14'); a.c.restore()
    q=a.np(); over(mp,q); out('money_pile',mp,62,.5,.9)
    im=cut('UU',(50,882,150,950)); m=Art(100,68,4); m.poly([(34.8,40.2),(77.8,21.8),(99.8,33.6),(99.8,45),(57,65.5),(34.8,56)]).paint('#fff'); q=clipto(im,m); g=((q[...,0].astype(int)-q[...,2])>82).astype(np.uint8); g[:,int(64*4):]=0; g=cv2.dilate(cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),np.ones((7,7),np.uint8)); q[g>0,3]=0; k_=cv2.morphologyEx((q[...,3]>90).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(k_); q[...,3]=q[...,3]*cv2.dilate((l==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((5,5),np.uint8)); al=q[...,3]/255.; q[...,:3]=edge(bleed(q[...,:3],al,.9),al,3.6); out('cash',q,58,.5,.6)
    a=Art(48,48,8); a.ell(24,25.4,21,21).paint('#b9781c',L,2); a.ell(24,23.4,21,21).paint('#ffcf4a',L,2); a.ell(24,23.4,16.4,16.4).paint('#f7b92e','#c98a1c',1.2); dong(a,23.6,21.5,27,'#fff0b0','#a8690f',1.6); a.smooth([(9,18),(12,11.5),(18,7.6)],False).paint(None,'#ffffff',2.6,.95); a.ell(21.6,6.4,1.4).paint('#fff'); out('coin',a.np(),30)
    for n,f,ln,hi in (('star','#ffcf3f','#7a4308','#fff3b0'),('star_empty','#8f8272','#4a3e35','#a99c8a')):
        a=Art(60,60,8); star(a,30,32,25,f,ln,3); 
        if n=='star': star(a,30,33,17,'#ffe07a',None,0); a.smooth([(20,25),(27,22),(29.5,13)],False).paint(None,'#ffffff',2.6,.95); a.ell(38,25,1.6).paint('#fff')
        else: star(a,30,33,18,hi,None,0)
        out(n,a.np(),46)
    # lucky cat: body with a painted shoulder, arm on its own
    cat=cut('UU',(604,874,664,953)); k=8; dx,dy=604-580,874-875; T=lambda p:[(x/k-dx,y/k-dy) for x,y in p]; arm=T([(566,192),(580,182),(608,179),(632,186),(646,205),(646,235),(636,290),(622,345),(604,372),(560,398),(540,385),(520,360),(522,325),(545,270),(566,232),(562,210)])
    H,Wd=cat.shape[:2]; A=Art(Wd/4,H/4,4); A.smooth(arm).paint('#fff'); am=clipto(cat,A); al=am[...,3]/255.; am[...,:3]=edge(bleed(am[...,:3],al,.9),al,4,(.36,.17,.05)); body=cat.copy(); B=Art(Wd/4,H/4,4); B.smooth(T([(556,200),(590,170),(660,175),(660,300),(625,360),(596,378),(570,392),(540,330),(560,250)])).paint('#fff'); body[...,3]=(body[...,3]*(1-B.np()[...,3]/255.)).astype(np.uint8)
    hd=Art(Wd/4,H/4,4); hd.save(); hd.smooth(T([(505,340),(530,322),(556,330),(572,360),(572,400),(540,420),(500,430)])).paint('#f0b63f','#5a2c0c',1.0); hd.restore(); t=hd.np(); t2=np.zeros_like(body); over(t2,t); over(t2,body); body=t2; cc=cv2.morphologyEx((body[...,3]>90).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))); cc=cv2.dilate(cc,np.ones((5,5),np.uint8)); body[...,3]=body[...,3]*cc
    hw=Wd/4; out('lucky_cat',body,74,.45,1.0,tr=False); ax_,ay_=(540/k-dx)/hw,(372/k-dy)/(H/4); out('lucky_cat_arm',am,74,.45,1.0,tr=False,pivot=[round(ax_,3),round(ay_,3)])
    out('trophy',cut('UU',(726,870,800,953)),84,.5,1.0); ch=cut('KK',(56,697,182,800),holes=[(119,755),(176,753),(113,735)]); out('chef',ch,170,.5,1.0)
    from step5_customers import W as W5
    s=cv2.imread(W5+'auntie16.png')[...,::-1]; s=cv2.resize(s,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); s=s[5*8+8:int((1096.3-1026)*8)]; a=flood(s,cream=True); s=s[:-14]; a=a[:-14]; q=np.dstack([edge(bleed(s,a,.9),np.pad(a,((0,40),(0,0)),mode='edge'),4)[:a.shape[0]] if 0 else bleed(s,a,.9),(a*255).astype(np.uint8)]); out('auntie',q,190,.5,1.0)
    red=cut('UU',(312,535,348,617)); hue=lambda d,sm,vm:recolor(red,lambda h,s,v:(np.where((h<50)|(h>330),np.where(h>330,h-360,h)*.35+d,h),s*sm,np.clip(v*vm,0,1))); out('lantern_red',red,40,.5,0.0); out('lantern_yellow',hue(43,.92,1.16),40,.5,0.0); out('lantern_blue',hue(200,.88,1.06),40,.5,0.0)
    a=Art(48,60,8); a.smooth([(13,30),(13,18),(17,9),(24,6),(31,9),(35,18),(35,30)],False).paint(None,L,10.5); a.smooth([(13,30),(13,18),(17,9),(24,6),(31,9),(35,18),(35,30)],False).paint(None,'#b9c0c4',6.6); a.smooth([(11.6,26),(11.8,17.5),(16,8.2),(22,5.4)],False).paint(None,'#ffffff',1.8,.85)
    a.rrect(4,26,40,30,7).paint('#d98f1f',L,2); a.rrect(5,26.6,38,25,6).paint('#ffc63f'); a.rrect(4,26,40,30,7).paint(None,L,2); a.ell(24,38,4.4).paint('#5a3310'); a.poly([(22,39),(26,39),(27.6,48.5),(20.4,48.5)]).paint('#5a3310','#5a3310',.8); a.smooth([(8.5,40),(8.6,33),(12,30.2),(18,30)],False).paint(None,'#ffffff',2,.9); out('lock',a.np(),38,.5,.6)
    U_=lambda n,b,w,**k_: out(n,cut('UU',b,**k_),w,.5,.9)
    U_('up_pot_1',(38,212,92,266),104); U_('up_pot_2',(96,202,154,266),112); U_('up_pot_3',(158,188,220,266),112,holes=[(218,206)]); U_('up_grill_1',(238,222,292,264),112,holes=[(262,254),(247,246),(250,243),(286,250),(284,246)]); g=cut('UU',(292,190,356,266)); g[:int((212-190)*4),:,3]=0; out('up_grill_2',g,116,.5,.9); U_('up_grill_3',(354,188,426,266),118,holes=[(393,197)])
    U_('up_banhmi_1',(438,192,498,264),104,holes=[(462,222),(452,222),(480,220),(487,222),(490,215)]); U_('up_banhmi_2',(500,192,556,266),100); U_('up_banhmi_3',(560,184,628,266),110,holes=[(600,216),(612,220)]); U_('up_coffee_1',(648,208,692,264),84,holes=[(682,245)]); U_('up_coffee_2',(694,206,756,266),112,holes=[(698,232),(745,240),(749,244),(753,246)]); U_('up_coffee_3',(760,184,826,267),108)
    U_('up_fan',(582,358,630,450),84); U_('up_trada',(58,712,142,794),116); U_('boost_chili',(200,1036,266,1097),84); U_('boost_tea',(336,1034,394,1098),80); U_('boost_cash',(460,1040,538,1096),96,sliver=900)
def street():
    """riders that drive past: cut with ISNet, wheels closed by hand-made ellipses"""
    import cut as C
    for n,src,box,lw in (('bike_couple','D',(126,224,240,334),108),('bike_man','D',(1106,224,1224,336),110),('bike_woman','N',(478,222,582,318),98)):
        x0,y0,x1,y1=box; rgb=S[src][y0*4:y1*4,x0*4:x1*4].copy(); a=C.isnet(rgb,'isnet-general'); a=np.clip((a-.35)/.4,0,1)
        if n=='bike_woman': m=np.zeros(a.shape,np.uint8); cv2.fillPoly(m,[np.array([[(230+px/3-x0)*4,(220+py/3-y0)*4] for px,py in [(740,10),(884,10),(889,62),(892,80),(904,90),(902,99),(870,121),(848,121),(831,117),(815,128),(740,150)]],np.int32)],1); a=a*(1-m); rgb=np.clip(rgb*1.12,0,255).astype(np.uint8)
        n_,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); a*=(cv2.dilate((l==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((5,5),np.uint8))>0); out(n,np.dstack([bleed(rgb,a,.9),(a*255).astype(np.uint8)]),lw,.5,1.0,looks='right' if n=='bike_couple' else 'left')
def furniture():
    for n in ('table1','table2','table3'):
        t=cv2.cvtColor(cv2.imread(W+f'furn/{n}.png',-1),cv2.COLOR_BGRA2RGBA); x0,y0=np.load(W+f'furn/{n}.npy'); P=136; c=np.zeros((t.shape[0]+P,t.shape[1],4),np.uint8); over(c,t,0,P); X,Y=x0,y0-P/4
        for i,dx,dy in {'table1':(('holder',0,0),('jar',0,0)),'table2':(('holder',306.5,0),),'table3':(('cup1',36,-4),('cup2',30,-6))}[n]:
            s=cv2.cvtColor(cv2.imread(W+f'furn/{i}.png',-1),cv2.COLOR_BGRA2RGBA); a,b=np.load(W+f'furn/{i}.npy'); over(c,s,int((a+dx-X)*4),int((b+dy-Y)*4))
        ys,xs=np.where(c[...,3]>5); xa,ya=xs.min(),ys.min(); out(n.replace('table','table_'),c[ya:ys.max()+1,xa:xs.max()+1],(xs.max()+1-xa)/4,0,0,tr=False,at=[float(X+xa/4),float(Y+ya/4)])
ALL=dict(dishes=dishes,bowl=bowl,banhmi=banhmi,grill=grill,tubs=tubs,buncha=buncha,rolls=rolls,drinks=drinks,extras=extras,street=street,furniture=furniture)
def sheet(names,path,cols=8,cell=200,bg=((255,0,255),(38,30,30))):
    rows=[]
    for i in range(0,len(names),cols):
        for b in bg:
            r=np.zeros((cell+16,cols*cell,3),np.uint8); r[:]=b
            for j,n in enumerate(names[i:i+cols]):
                im=cv2.cvtColor(cv2.imread(O+n+'.png',-1),cv2.COLOR_BGRA2RGBA); f=min((cell-12)/im.shape[1],(cell-12)/im.shape[0]); q=rsz(im,max(1,int(im.shape[1]*f)),max(1,int(im.shape[0]*f))); over(r,q,j*cell+(cell-q.shape[1])//2,(cell-q.shape[0])//2); cv2.putText(r,n,(j*cell+3,cell+10),0,.36,(255,255,255),1,cv2.LINE_AA)
            rows.append(r)
    cv2.imwrite(path,np.vstack(rows)[...,::-1])
if __name__=='__main__':
    want=sys.argv[1:] or list(ALL); seen=[]
    for n in want:
        b=set(M); ALL[n](); seen+=[x for x in M if x not in b]
    p=W+'items.json'; old=json.load(open(p)) if os.path.exists(p) else {}; old.update(M); json.dump(old,open(p,'w'),indent=1)
    for i in range(0,len(seen),32): sheet(seen[i:i+32],HOME+f'v/s{i//32}.png')
    print(len(seen))
