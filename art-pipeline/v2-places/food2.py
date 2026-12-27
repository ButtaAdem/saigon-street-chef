"""New dishes and the big hero dishes. Glossy, one crisp highlight, no steam in the picture. Out: v2/spr/*"""
from lib import *; from gear import leafy_, fluffy, cyl, tube, ST_, bread, under
SMALL=False
class Bold(Art):
    """for the small dishes: same picture, thicker outlines, so they read at table size"""
    def paint(s,fill=None,stroke=None,lw=1.6,a=1): return super().paint(fill,stroke,lw*1.5 if stroke is L and lw<=2.2 else lw,a)
def N_(w,h,k=4): a=(Bold if SMALL else Art)(w,h,k); a.x0=a.y0=0; return a
def scaled(a,x,y,s,f,*k,**kw): a.c.save(); a.c.translate(x,y); a.c.scale(s,s); f(a,*k,**kw); a.c.restore()
def shine(a,x,y,w,h,rot=-.35,al=.92): return a.ell(x,y,w,h,rot).paint('#ffffff',a=al)
# ------------------------------------------------ parts
def saucer(a,cx,cy,rx,ry,c='#fbf8f1',band='#5f86c4',lw=1.7):
    a.ell(cx,cy+3.4,rx,ry).paint('#c9c1b6',L,lw); a.ell(cx,cy,rx,ry).paint(lin(cx-rx,cy-ry,cx+rx,cy+ry,(0,'#ffffff'),(.5,c),(1,'#ddd6ca')),L,lw); a.ell(cx,cy,rx*.93,ry*.91).paint(None,band,1.5,.85); a.ell(cx,cy+1,rx*.74,ry*.70).paint(lin(cx,cy-ry*.7,cx,cy+ry*.7,(0,'#ddd6ca'),(1,'#fbf8f1')),'#b9b0a4',1); a.ell(cx-rx*.70,cy-ry*.48,rx*.16,ry*.09,-.42).paint('#ffffff')
def bowl_back(a,cx,cy,rx,ry,h,lw=1.7,c='#fdfaf4',band='#4f7cc0',foot=True,pattern=True):
    """porcelain bowl: outside and the inside wall. rim at cy"""
    if foot: a.poly([(cx-rx*.42,cy+h-6),(cx+rx*.42,cy+h-6),(cx+rx*.38,cy+h+5),(cx-rx*.38,cy+h+5)]).paint(lin(cx-rx*.4,0,cx+rx*.4,0,(0,'#fdfaf4'),(1,'#b8b0a8')),L,lw)
    c_=a.c; c_.new_path(); c_.move_to(cx-rx,cy); c_.curve_to(cx-rx*.97,cy+h*.55,cx-rx*.62,cy+h*.98,cx-rx*.36,cy+h); c_.line_to(cx+rx*.36,cy+h); c_.curve_to(cx+rx*.62,cy+h*.98,cx+rx*.97,cy+h*.55,cx+rx,cy); c_.close_path(); P=c_.copy_path(); a.paint(lin(cx-rx,0,cx+rx,0,(0,'#f3eee6'),(.18,'#ffffff'),(.55,c),(.86,'#d9d2ca'),(1,'#b5adab')),L,lw); a.save(); c_.append_path(P); c_.clip()
    a.poly([(cx-rx,cy+h*.6),(cx+rx,cy+h*.6),(cx+rx,cy+h+3),(cx-rx,cy+h+3)]).paint(lin(0,cy+h*.6,0,cy+h,(0,'#8a7a90',0),(1,'#8a7a90',.38)))
    if pattern:
        a.ell(cx,cy+ry*.30,rx*.995,ry*1.02).paint(None,band,3.2); a.ell(cx,cy+ry*.30+5,rx*.985,ry*1.02).paint(None,band,1.1)
        for t in np.linspace(.35,math.pi-.35,9): X,Y=cx+math.cos(t)*rx*.88,cy+ry*.36+math.sin(t)*ry*1.02+h*.17; w=rx*.055*(.4+math.sin(t)); [a.ell(X+dx*w,Y+dy*rx*.045,w*.62,rx*.030).paint(band,a=.9) for dx,dy in ((-.8,0),(.8,0),(0,-.9),(0,.9))]
    a.smooth([(cx-rx*.86,cy+h*.30),(cx-rx*.76,cy+h*.58),(cx-rx*.58,cy+h*.80)],False).paint(None,'#ffffff',rx*.055,.95); a.restore()
    a.ell(cx,cy,rx,ry).paint('#fffdf8',L,lw); a.ell(cx,cy,rx*.945,ry*.915).paint(lin(0,cy-ry,0,cy+ry*.6,(0,'#b9b0a8'),(.6,'#e9e3da'),(1,'#fdfaf4')),'#9a8f86',1.1)
def bowl_rim(a,cx,cy,rx,ry): a.ell(cx,cy,rx*.972,ry*.957,0,.10,math.pi-.10).paint(None,'#ffffff',2.4,.95)
def soup(a,cx,cy,rx,ry,c=('#ffd98a','#eeb04e','#c98230'),seed=2,fat=26):
    a.ell(cx,cy,rx,ry).paint(rad(cx-rx*.25,cy-ry*.3,rx*1.15,(0,c[0]),(.6,c[1]),(1,c[2])),'#8a5524',1.1); r=random.Random(seed); a.save(); a.ell(cx,cy,rx,ry).clip()
    for _ in range(fat): t=r.uniform(0,P2); d=math.sqrt(r.random())*.95; X,Y=cx+math.cos(t)*rx*d,cy+math.sin(t)*ry*d; q=r.uniform(.018,.05)*rx; a.ell(X,Y,q,q*.52).paint('#ffeab0','#c98a3a',.6,.85); a.ell(X-q*.3,Y-q*.16,q*.36,q*.17).paint('#ffffff',a=.95)
    a.ell(cx,cy,rx*.965,ry*.95,0,math.pi*.58,math.pi*.92).paint(None,'#fff3c8',2.2,.8); a.restore()
def strand(a,p,w,c='#fffaf0',ln='#b59a72'): a.smooth(p,False).paint(None,ln,w+1.3); a.smooth(p,False).paint(None,c,w); a.c.save(); a.c.translate(-w*.16,-w*.2); a.smooth(p,False).paint(None,'#ffffff',w*.3,.9); a.c.restore()
def nest(a,cx,cy,rx,ry,n=26,w=3.2,seed=1,c='#fdf6e6',ln='#c2a980'):
    """bundle of noodles: a dark bed, then loops from back to front"""
    r=random.Random(seed); a.ell(cx,cy,rx*1.0,ry*1.0).paint(rad(cx-rx*.2,cy-ry*.4,rx*1.2,(0,'#f6ead0'),(1,'#cdb487')),ln,1.1); a.save(); a.ell(cx,cy-ry*.05,rx*1.12,ry*1.18).clip()
    for i in range(n):
        v=i/(n-1); y=cy-ry*.92+v*ry*1.75; h=math.sqrt(max(.02,1-((y-cy)/ry)**2 if abs(y-cy)<ry else .02)); x0=cx-rx*h*r.uniform(.75,1.05); x1=cx+rx*h*r.uniform(.75,1.05); b=ry*r.uniform(.15,.55); t=r.uniform(.3,.7); xm=x0+(x1-x0)*t; s=r.choice((-1,1)); strand(a,[(x0,y+b*.3),(x0+(x1-x0)*.18,y-b*.35*s),(xm,y+b*.55*s),(x0+(x1-x0)*.82,y-b*.3*s),(x1,y+b*.35)],w*r.uniform(.85,1.1),mix(c,'#f3e4c2',r.random()*.6),ln)
    a.restore()
def beef(a,x,y,w,h,rot=0,rare=1,seed=0):
    """thin folded slice of beef"""
    r=random.Random(seed); c=a.c; c.save(); c.translate(x,y); c.rotate(rot); base=('#e8606a','#c43a48','#f7a3a0') if rare else ('#a8694a','#7d452f','#d39a72'); n=11; p=[]
    for i in range(n): t=i*P2/n; q=1+.10*math.sin(t*3+seed)+r.uniform(-.05,.05); p.append((math.cos(t)*w/2*q,math.sin(t)*h/2*q))
    a.smooth([(u+1.6,v+3) for u,v in p]).paint('#6a2a24' if rare else '#4f2a1c',L,1.5); a.smooth(p).paint(lin(-w*.4,-h*.5,w*.4,h*.5,(0,base[2]),(.45,base[0]),(1,base[1])),L,1.5); a.save(); a.smooth(p).clip(); a.smooth(p).paint(None,'#a5613f' if rare else '#6b3a26',4.4,.75)
    for i in range(4): u=-w*.30+i*w*.19; a.smooth([(u,-h*.36),(u+w*.06,-h*.02),(u-w*.02,h*.36)],False).paint(None,'#ffd9d2' if rare else '#e8bf9a',1.7,.8)
    a.smooth([(-w*.40,h*.06),(-w*.10,h*.22),(w*.2,h*.12),(w*.42,h*.2)],False).paint(None,base[1],2,.5); shine(a,-w*.16,-h*.24,w*.17,h*.085,-.15,.95); shine(a,w*.10,-h*.29,w*.05,h*.05,0,.9); a.restore(); c.restore()
def scallion(a,x,y,r=4,t=0): a.ell(x,y+.9,r,r*.72,t).paint('#3f7a2a'); a.ell(x,y,r,r*.70,t).paint(lin(x-r,y-r,x+r,y+r,(0,'#b8e676'),(1,'#5fa83a')),'#2f5a22',1); a.ell(x,y,r*.46,r*.30,t).paint('#f3fbd8','#5fa83a',.7); a.ell(x-r*.5,y-r*.36,r*.24,r*.12,-.5).paint('#fff')
def basil(a,x,y,l,rot,c='#4f9a3e'):
    cc=a.c; cc.save(); cc.translate(x,y); cc.rotate(rot); q=[(0,0),(l*.28,-l*.24),(l*.66,-l*.22),(l,0),(l*.66,l*.22),(l*.28,l*.24)]; a.smooth(q,True,.15).paint(lin(0,-l*.25,0,l*.25,(0,lt(c,.35)),(.5,c),(1,dk(c,.22))),'#1f4a20',1.3); a.line((l*.04,0),(l*.9,0)).paint(None,'#cdeaa0',1.3,.9); [a.line((l*u,0),(l*(u+.14),s*l*.13)).paint(None,'#cdeaa0',.8,.7) for u in (.22,.42,.62) for s in (-1,1)]; a.ell(l*.42,-l*.11,l*.14,l*.035,-.1).paint('#ffffff',a=.7); cc.restore()
def chili(a,x,y,r=4.4,t=0): a.ell(x,y,r,r*.74,t).paint('#e8392f',L,1.1); a.ell(x,y,r*.62,r*.44,t).paint('#ffb59a','#b8281f',.6); [a.ell(x+dx*r,y+dy*r,.7,.5).paint('#fff0b0') for dx,dy in ((-.2,0),(.2,.1),(0,-.16))]; a.ell(x-r*.5,y-r*.4,r*.2,r*.1,-.5).paint('#fff')
def limewedge(a,x,y,r,rot=0):
    c=a.c; c.save(); c.translate(x,y); c.rotate(rot); a.c.new_path(); c.arc(0,0,r,0,math.pi); c.close_path(); a.paint('#5fa83a',L,1.5); c.new_path(); c.arc(0,0,r*.86,0,math.pi); c.close_path(); a.paint('#f3fbd0'); 
    for i in range(4): t0,t1=math.pi*(i+.08)/4,math.pi*(i+.92)/4; a.smooth([(math.cos((t0+t1)/2)*r*.10,math.sin((t0+t1)/2)*r*.10+.6),(math.cos(t0)*r*.76,math.sin(t0)*r*.76),(math.cos(t1)*r*.76,math.sin(t1)*r*.76)],True,.08).paint(lin(0,0,0,r,(0,'#d3ee7a'),(1,'#a3d24a')),'#8fbf3f',.6)
    a.line((-r*.7,1.6),(r*.3,1.6)).paint(None,'#ffffff',1.6,.9); c.restore()
def cuke(a,x,y,r,rot=0): a.ell(x+.6,y+1.8,r,r*.72,rot).paint('#2f6a2c',L,1.2); a.ell(x,y,r,r*.72,rot).paint('#4f9a3e',L,1.2); a.ell(x,y,r*.86,r*.60,rot).paint(rad(x-r*.2,y-r*.2,r,(0,'#f3fbd0'),(1,'#c3e58a'))); [a.ell(x+math.cos(t)*r*.42,y+math.sin(t)*r*.28,r*.10,r*.055,t).paint('#fffbe0','#a3c860',.5) for t in np.linspace(0,P2,8)[:-1]]; a.ell(x-r*.42,y-r*.32,r*.20,r*.07,-.5).paint('#ffffff',a=.95)
def tomato(a,x,y,r,rot=0): a.ell(x+.6,y+1.8,r,r*.74,rot).paint('#a82a22',L,1.2); a.ell(x,y,r,r*.74,rot).paint('#e8443a',L,1.2); a.ell(x,y,r*.82,r*.58,rot).paint('#ff8a70'); [a.ell(x+math.cos(t)*r*.48,y+math.sin(t)*r*.33,r*.22,r*.13,t).paint('#ffd08a','#e8443a',.6) for t in np.linspace(.3,.3+P2,6)[:-1]]; a.ell(x-r*.44,y-r*.36,r*.2,r*.07,-.5).paint('#fff')
def shreds(a,cx,cy,rx,ry,n=60,seed=3,l=(6,11),w=2.4):
    r=random.Random(seed)
    for i in range(n):
        t0=r.uniform(0,P2); d=math.sqrt(r.random()); v=i/n; X=cx+math.cos(t0)*rx*d; Y=cy+ry*(v*1.6-.8)*(1-.25*d)-ry*.1; t=r.uniform(-1.1,1.1); q=r.uniform(*l); p=[(X-math.cos(t)*q,Y-math.sin(t)*q*.6),(X+r.uniform(-2,2),Y+r.uniform(-2.4,2.4)),(X+math.cos(t)*q,Y+math.sin(t)*q*.6)]; a.smooth(p,False).paint(None,'#8a4a1c',w+1.4); a.smooth(p,False).paint(None,'#ff9440' if r.random()<.56 else '#fffaf0',w); a.smooth([(u-.4,v_-.5) for u,v_ in p],False).paint(None,'#ffffff',w*.26,.8)
def chop(a,cx,cy,w,state='cooked',lw=1.6,oil=False,seed=2):
    """grilled pork chop with the bone, w wide"""
    s=w/100; T=lambda p:[(cx+x*s,cy+y*s) for x,y in p]; col=dict(raw=('#ffc3b8','#f0908a','#d3696c'),cooked=('#e08a42','#b85a26','#7a3216'),burnt=('#5a4038','#352320','#170e0e'))[state]
    meat=[(-46,6),(-44,-14),(-30,-27),(-8,-31),(16,-30),(34,-22),(44,-8),(43,8),(32,20),(12,27),(-10,29),(-32,24)]; bone=[(30,-22),(44,-27),(53,-22),(53,-13),(48,-8),(51,3),(47,14),(38,17),(34,8),(38,-4)]
    a.smooth([(x,y+4*s+1) for x,y in T(meat)]).paint(dk(col[2],.25),L,lw); a.smooth(T(bone)).paint(lin(cx+30*s,cy-26*s,cx+52*s,cy+14*s,(0,'#fffaf0' if state!='burnt' else '#8a7a70'),(1,'#d9c0a0' if state!='burnt' else '#4a3a36')),L,lw); a.smooth(T([(38,-18),(46,-20),(46,-14)]),False).paint(None,'#c9a884',1,.8)
    a.smooth(T(meat)).paint(rad(cx-16*s,cy-14*s,60*s,(0,col[0]),(.55,col[1]),(1,col[2])),L,lw); a.save(); a.smooth(T(meat)).clip(); r=random.Random(seed)
    if state=='raw':
        a.smooth(T([(-46,8),(-44,-14),(-30,-26),(-8,-30),(18,-29),(36,-20)]),False).paint(None,'#fff0e6',6*s,.95); [a.smooth(T([(x,y),(x+8,y+4),(x+15,y+1)]),False).paint(None,'#fff0e6',1.8*s,.9) for x,y in ((-30,-4),(-14,8),(-2,-12),(10,4),(20,-10),(-22,16),(4,18))]; [a.ell(*T([(r.uniform(-38,34),r.uniform(-20,20))])[0],1.3*s,.9*s).paint(c) for c in ('#5a3a2a','#8fbf4e','#fff3c0')*7]
    else:
        mk=('#4a1c0e','#ffb870') if state=='cooked' else ('#0d0808','#ff7a2a')
        for i in range(-2,4): p=T([(-42+i*19,26),(-28+i*19,-2),(-14+i*19,-34)]); a.smooth(p,False).paint(None,mk[0],5.2*s,.82 if state=='cooked' else .9); a.smooth([(u+3.4*s,v+.6) for u,v in p],False).paint(None,mk[1],1.1*s,.6 if state=='cooked' else .5)
        if state=='cooked': 
            a.smooth(T([(-44,10),(-20,24),(10,24),(36,14)]),False).paint(None,'#f6b060',3*s,.55); [a.ell(*T([(r.uniform(-38,36),r.uniform(-22,20))])[0],1.7*s,1.0*s,r.uniform(0,3)).paint('#fff0c4','#c98a4a',.5) for _ in range(14)]
        else: [a.ell(*T([(r.uniform(-40,38),r.uniform(-24,22))])[0],r.uniform(1,3)*s,r.uniform(.7,1.8)*s,r.uniform(0,3)).paint('#080505',a=.8) for _ in range(24)]; [a.ell(*T([(x,y)])[0],2.2*s,1.2*s).paint('#ff8a3a') for x,y in ((-20,4),(6,-10),(22,10),(-4,18))]
    if state!='burnt': a.smooth(T([(-36,-8),(-27,-19),(-12,-24)]),False).paint(None,'#ffffff',4.4*s,.92); a.ell(*T([(-1,-25)])[0],2.6*s,1.6*s).paint('#ffffff',a=.95)
    a.restore(); a.smooth(T(meat)).paint(None,L,lw)
    if oil: [scallion(a,*T([(x,y)])[0],3.6*s*1.05,x) for x,y in ((-26,4),(-12,-6),(2,4),(14,-10),(24,2),(-4,14),(-18,16),(10,16),(28,-10))]
def egg(a,cx,cy,rx,seed=1,lw=1.5):
    """fried egg, runny yolk, crispy edge"""
    r=random.Random(seed); p=[(cx+math.cos(t)*rx*r.uniform(.88,1.08),cy+math.sin(t)*rx*.62*r.uniform(.88,1.08)) for t in np.linspace(0,P2,12)[:-1]]; a.smooth([(x+.6,y+2.4) for x,y in p]).paint('#c98a3a',L,lw); a.smooth(p).paint(rad(cx-rx*.2,cy-rx*.2,rx*1.1,(0,'#ffffff'),(.72,'#fffaf0'),(.9,'#f7dca4'),(1,'#d99a4a')),L,lw); a.save(); a.smooth(p).clip(); [a.ell(cx+math.cos(t)*rx*.80,cy+math.sin(t)*rx*.48,rx*.05,rx*.03).paint('#e8c48a',a=.8) for t in np.linspace(0,P2,14)[:-1]]; a.restore()
    a.ell(cx+rx*.03,cy+rx*.05,rx*.42,rx*.30).paint('#d98a1c',a=.55); a.ell(cx,cy-rx*.05,rx*.41,rx*.31).paint(rad(cx-rx*.12,cy-rx*.16,rx*.6,(0,'#ffe25a'),(.5,'#ffb91f'),(1,'#ee8a12')),'#a8560f',1.2); a.ell(cx-rx*.14,cy-rx*.17,rx*.13,rx*.06,-.4).paint('#ffffff'); a.ell(cx+rx*.16,cy+rx*.08,rx*.05,rx*.03).paint('#ffe9a0',a=.9)
def lettuce(a,cx,cy,rx,ry,seed=1,c=('#5fae3c','#a3dc62','#dff5a8')):
    r=random.Random(seed); p=[]
    for i in range(26): t=i*P2/26; q=(1.0 if i%2 else .84)*r.uniform(.94,1.06); p.append((cx+math.cos(t)*rx*q,cy+math.sin(t)*ry*q))
    a.smooth(p,True,.2).paint(rad(cx-rx*.2,cy-ry*.3,rx*1.2,(0,c[1]),(1,c[0])),'#24501c',1.4); a.smooth([(cx+(x-cx)*.72,cy+(y-cy)*.70) for x,y in p],True,.2).paint(c[1],a=.8); [a.smooth([(cx,cy+ry*.2),(cx+math.cos(t)*rx*.4,cy+math.sin(t)*ry*.4),(cx+math.cos(t)*rx*.78,cy+math.sin(t)*ry*.78)],False).paint(None,c[2],1.5,.9) for t in (3.6,4.2,4.8,5.4,.2,2.9)]
def dip(a,cx,cy,r,c=('#ffb070','#e2622c','#a8351a'),peanut=False,lw=1.6):
    """small sauce bowl"""
    ry=r*.42; bowl_back(a,cx,cy,r,ry,r*.62,lw,foot=False,pattern=False); a.ell(cx,cy+ry*.12,r*.88,ry*.80).paint(rad(cx-r*.3,cy-ry*.3,r*1.2,(0,c[0]),(.55,c[1]),(1,c[2])),'#6a2a18',1); q=random.Random(5)
    for _ in range(9):
        t=q.uniform(0,P2); d=math.sqrt(q.random())*.7; X,Y=cx+math.cos(t)*r*d,cy+ry*.12+math.sin(t)*ry*d*.9; (a.ell(X,Y,r*.10,r*.06,q.uniform(0,3)).paint('#f3d79a','#8a5a24',.7) if peanut else a.ell(X,Y,r*.07,r*.045,q.uniform(0,3)).paint(q.choice(('#e8392f','#fff0c4','#8fcf52')),L,.5))
    a.ell(cx-r*.36,cy-ry*.22,r*.24,ry*.13,-.15).paint('#ffffff',a=.95); bowl_rim(a,cx,cy,r,ry)
# ------------------------------------------------ heroes
BOX=dict(pho=(118,37.3),banhmi=(118,29.8),buncha=(118,30),goicuon=(112,30.3),caphe=(50,5.35),trada=(50,4))   # width and room below the anchor of the old small dishes
def hero(name,a,cx,by,lw=200):
    if SMALL:
        im=a.np(); ys,xs=np.where(im[...,3]>150); x0,x1,y0,y1=xs.min()-2,xs.max()+3,max(0,ys.min()-2),min(im.shape[0],ys.max()+3); im=im[y0:y1,max(0,x0):x1]; w,below=BOX[name]; h=w*im.shape[0]/im.shape[1]; return save('dish_'+name,im,w,.5,round(1-below/h,4),trim=False)
    save('hero_'+name,a,a.w,px_anchor=(cx,by))
def floor_(a,cx,y,rx,ry=8): pool(a,cx+6,y,rx,ry*1.5,'#3a1c22',.45); pool(a,cx+3,y,rx*.92,ry,'#3a1c22',.4)
def pho():
    a=N_(236,190); cx,cy=116,74; floor_(a,cx,162,112); saucer(a,cx,146,104,24); bowl_back(a,cx,cy,96,43,70); a.save(); a.ell(cx,cy,90,39).clip(); soup(a,cx,cy+7,87,34); nest(a,cx-32,cy+10,46,20,20,4.2,3); nest(a,cx+34,cy+18,38,15,14,4,8)
    for i in range(7): X=cx+30+i*6; strand(a,[(X-6,cy+28+i),(X+4,cy+18+i*.6),(X+18,cy+20),(X+26,cy+12)],2.6,'#fdfdf0','#b8b48a')
    a.restore(); 
    for x,y,w,h,rt,rare,s in ((24,-14,42,24,.5,0,1),(-4,-22,44,24,.1,0,2),(-30,-12,42,25,-.35,1,3),(16,3,44,26,.25,1,4),(-14,4,46,27,-.12,1,5)): beef(a,cx+x,cy+y,w,h,rt,rare,s)
    basil(a,cx+44,cy-2,30,-.62); basil(a,cx+44,cy-1,26,.05,'#5aa845'); basil(a,cx+42,cy-4,24,-1.35,'#5aa845'); leafy_(a,cx+14,cy-18,11,.3); leafy_(a,cx-2,cy-12,9,-.7)
    for x,y in ((-50,-4),(-60,10),(-42,20),(-20,26),(6,28),(24,24),(-34,-20),(56,20),(66,8),(38,30)): scallion(a,cx+x,cy+y,4.4,x)
    chili(a,cx+48,cy+16,5.2,.4); chili(a,cx+58,cy+22,4.8,-.3); chili(a,cx-54,cy-14,4.6,.8); bowl_rim(a,cx,cy,96,43); limewedge(a,cx-84,cy-2,17,-.5); limewedge(a,212,142,17,.15) if not SMALL else None
    # chopsticks on the saucer
    if SMALL: return hero('pho',a,cx,160)
    seg(a,(18,162),(214,168),5,'#b8733c',lw=1.5); seg(a,(20,169),(214,176),5,'#c9854a',lw=1.5); [a.line((x,y),(x+14,y+.5)).paint(None,'#e8443a',5) for x,y in ((196,167.5),(196,175.4))]
    hero('pho',a,cx,160)
def banhmi():
    a=N_(250,190); (saucer(a,125,128,120,46) if SMALL else None); a.c.save(); (a.c.translate(125,98),a.c.scale(.93,.93),a.c.translate(-126,-88)) if SMALL else None; a.c.translate(126,92); a.c.rotate(-.13); a.c.translate(-126,-92); floor_(a,128,140,114,9) if not SMALL else pool(a,132,136,100,14,'#3a1c22',.35)
    low=[(18,100),(24,116),(44,128),(90,134),(160,134),(208,128),(230,115),(236,100),(226,90),(30,90)]; a.smooth(low,True,.12).paint(lin(0,92,0,136,(0,'#f0b25a'),(.5,'#dd8f3a'),(1,'#a85a1c')),L,1.9); a.smooth([(30,118),(70,128),(130,130),(190,127),(222,116)],False).paint(None,'#ffdc96',3,.6)
    a.smooth([(22,60),(60,46),(126,40),(196,44),(234,58),(236,100),(196,108),(126,110),(60,108),(20,100)],True,.08).paint(lin(0,40,0,108,(0,'#8a5a30'),(.5,'#c98f52'),(1,'#f3d9a0')),L,1.6); r=random.Random(7)
    # lettuce frill, pate, mayo, ham, pickles, cucumber, herbs
    p=[]
    for i in range(27): x=20+i*8.2; p.append((x,104+(7 if i%2 else -1)+3*math.sin(i)))
    a.smooth(p+[(230,84),(24,84)],True,.12).paint(lin(0,86,0,114,(0,'#6fbf45'),(1,'#b8e676')),'#24501c',1.5); [a.line((x,88),(x+r.uniform(-2,2),106)).paint(None,'#e6f8b4',1.2,.8) for x in range(30,226,12)]
    a.smooth([(26,96),(60,101),(120,103),(190,101),(228,95),(224,84),(30,84)],True,.12).paint(lin(0,84,0,103,(0,'#c98572'),(1,'#8f5044')),L,1.4); a.smooth([(34,95),(90,99),(160,99),(220,94)],False).paint(None,'#eab8a4',1.8,.8)
    a.smooth([(30,88),(44,94),(58,89),(74,95),(92,90),(110,96),(130,90),(150,95),(170,90),(190,94),(208,89),(222,91),(220,80),(34,80)],True,.16).paint(lin(0,80,0,96,(0,'#fffbe6'),(1,'#f7dd8a')),'#a8812e',1.3)
    for i,x in enumerate(range(44,220,21)):   # cha lua and ham
        a.ell(x,82+(i%2)*2,15.5,11.5,.12).paint('#d98a80',L,1.5); a.ell(x-1,80+(i%2)*2,15.5,11.5,.12).paint(rad(x-6,75,20,(0,'#ffd9ce'),(1,'#f0a598')),L,1.5); a.ell(x-1,80+(i%2)*2,12.4,8.8,.12).paint(None,'#ffe9e0',1.3,.9); [a.ell(x+r.uniform(-9,9),80+r.uniform(-5,6),.9,.7).paint('#c97868') for _ in range(6)]; a.ell(x-6,75+(i%2)*2,4,1.5,-.4).paint('#ffffff',a=.95)
    shreds(a,126,70,92,8,120,4,(7,12),2.8)
    for i,x in enumerate(range(50,216,27)): cuke(a,x,65+(i%2)*3,13,.1)
    for i,x in enumerate((36,62,88,112,138,164,190,214)): leafy_(a,x,57+(i%3)*3,11.5,(-.5,.3,.9,-.8,.2,-.3,.6,.1)[i],('#4a9a3a','#9ade6c') if i%2 else ('#3f8a34','#86cf5a'))
    chili(a,76,60,5.4,.3); chili(a,126,58,5.6,-.4); chili(a,178,61,5.4,.6)
    top=[(14,58),(24,36),(58,18),(110,10),(166,12),(212,26),(236,48),(236,60),(214,58),(170,51),(120,48),(70,51),(34,60),(20,66)]; a.smooth(top,True,.13).paint(lin(0,8,0,64,(0,'#ffcf7c'),(.35,'#efa347'),(.8,'#d07f2c'),(1,'#9c5218')),L,1.9); a.save(); a.smooth(top,True,.13).clip()
    for x in (52,92,132,172,208): a.smooth([(x-16,54),(x-4,36),(x+14,12)],False).paint(None,'#8f4a14',8,.75); a.smooth([(x-14,54),(x-2,36),(x+16,12)],False).paint(None,'#ffe9b8',5.4,.95); a.smooth([(x-10,54),(x+2,36),(x+20,13)],False).paint(None,'#fff8dc',1.6,.9)
    a.smooth([(26,52),(70,43),(120,40),(172,43),(224,53)],False).paint(None,'#a85a1c',5,.28); [a.ell(r.uniform(30,224),r.uniform(16,50),r.uniform(.8,1.7),r.uniform(.6,1.1)).paint('#fff3d0',a=.8) for _ in range(40)]; a.smooth([(36,34),(60,24),(96,17.5)],False).paint(None,'#ffffff',5,.85); a.ell(112,15.6,5,2.2,-.05).paint('#ffffff',a=.85); a.restore(); a.smooth(top,True,.13).paint(None,L,1.9); a.c.restore(); hero('banhmi',a,126,146)
def patty(a,x,y,w,seed=0):
    h=w*.62; a.ell(x,y+3,w/2,h/2).paint('#4a1c0e',L,1.5); a.ell(x,y,w/2,h/2).paint(rad(x-w*.16,y-h*.24,w*.75,(0,'#e59a56'),(.5,'#b8622c'),(1,'#7a3518')),L,1.5); a.save(); a.ell(x,y,w/2,h/2).clip(); [ (a.line((x+i*w*.24-w*.12,y+h*.5),(x+i*w*.24+w*.10,y-h*.5)).paint(None,'#4a1c0e',w*.075,.85)) for i in (-1,0,1)]; r=random.Random(seed); [a.ell(x+r.uniform(-w*.4,w*.4),y+r.uniform(-h*.4,h*.4),1.5,1).paint('#f6c88a',a=.8) for _ in range(9)]; a.restore(); shine(a,x-w*.18,y-h*.27,w*.15,h*.08)
def buncha():
    a=N_(256,180); cx=126; floor_(a,cx,150,118); saucer(a,cx,108,118,52)
    # herbs at the back, noodles right, bowl left
    lettuce(a,164,66,44,26,3); lettuce(a,200,80,34,22,5,('#4f9a38','#8fd050','#d3f09a')); basil(a,176,66,34,-.9); basil(a,186,70,32,-.35,'#5aa845'); basil(a,196,76,28,.15,'#8a5a9a'); basil(a,150,56,30,-1.7,'#5aa845'); basil(a,160,60,28,-1.2,'#8a5a9a'); leafy_(a,206,62,12,.6); leafy_(a,140,62,11,-.5)
    nest(a,190,116,42,22,24,3.4,5); nest(a,184,106,28,13,12,3.2,9); leafy_(a,196,98,9,.2)
    x,y=82,86; bowl_back(a,x,y,64,29,48,1.7); a.save(); a.ell(x,y,60,26.4).clip(); soup(a,x,y+4,58,23.6,('#ffcf7a','#e08a3a','#a8511e'),4,18); a.restore()
    for px,py,w,s in ((-24,-6,36,1),(12,-10,36,2),(-6,6,38,3),(32,3,32,4)): patty(a,x+px,y+py,w,s)
    for px,py,c in ((-44,6,1),(-38,12,0),(20,17,1),(38,14,0),(-16,20,1)): X,Y=x+px,y+py; a.smooth([(X+math.cos(t)*7*(1.1 if i%2 else .82),Y+math.sin(t)*4.6*(1.1 if i%2 else .82)) for i,t in enumerate(np.linspace(0,P2,11)[:-1])],True,.12).paint('#ff9a45' if c else '#fffaf0',L,1); a.ell(X-2,Y-1.4,1.8,.7,-.4).paint('#fff')
    scallion(a,x-8,y-14,3.8); scallion(a,x+26,y-8,3.6); chili(a,x+4,y+18,4.2,.3); chili(a,x-30,y-16,4,.6); bowl_rim(a,x,y,64,29); chili(a,214,132,4.6,.2); limewedge(a,152,140,15,.1); hero('buncha',a,cx,158)
def roll(a,x,y,l,w,rot,seed=1):
    """see-through summer roll with three shrimps"""
    c=a.c; c.save(); c.translate(x,y); c.rotate(rot); a.rrect(-l/2+1,-w/2+4,l,w,w*.46).paint('#7a8a5a',L,1.6); a.rrect(-l/2,-w/2,l,w,w*.46).paint(lin(0,-w/2,0,w/2,(0,'#f3f8e0'),(.5,'#d3e8b0'),(1,'#a3c87a')),L,1.7); a.save(); a.rrect(-l/2,-w/2,l,w,w*.46).clip(); r=random.Random(seed)
    for i in range(12): X=-l/2+6+i*l/12; a.smooth([(X,w*.5),(X+4,w*.12),(X-1,-w*.2)],False).paint(None,('#6fb544','#8fcf5a','#4f9a38')[i%3],3.4,.75)
    for i in range(9): X=-l/2+4+i*l/9; a.smooth([(X,w*.42),(X+12,w*.30),(X+22,w*.40)],False).paint(None,'#ffffff',2,.8)
    basil(a,l*.18,w*.16,w*.6,2.7,'#5aa845')
    for i in range(3): shrimp(a,-l*.29+i*l*.285,-w*.06,w*.33,.12)
    a.rrect(-l/2,-w/2,l,w,w*.46).paint('#ffffff',a=.26); a.poly([(-l/2,w*.22),(l/2,w*.22),(l/2,w/2),(-l/2,w/2)]).paint('#5a7a4a',a=.16); a.restore(); a.rrect(-l/2+w*.32,-w*.40,l*.46,w*.115,w*.05).paint('#ffffff',a=.96); a.rrect(l*.10+w*.1,-w*.40,l*.12,w*.115,w*.05).paint('#ffffff',a=.96); a.rrect(-l/2,-w/2,l,w,w*.46).paint(None,L,1.7); c.restore()
def shrimp(a,x,y,r,rot=0):
    c=a.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(r,r); lw=1.3/r; ln=(0.55,.18,.10); a.poly([(.62,.60),(1.18,.42),(1.02,.78),(1.22,1.10),(.66,.98)]).paint('#ff7d4d',ln,lw); o=[(.80,.62),(.98,.20),(.92,-.35),(.55,-.80),(.0,-.98),(-.58,-.80),(-.96,-.30),(-.98,.22),(-.78,.55),(-.52,.60),(-.22,.40),(-.24,.10),(-.10,-.12),(.10,-.16),(.24,-.02),(.26,.22),(.22,.50),(.34,.88),(.66,.94)]
    a.smooth(o).paint(rad(-.3,-.6,1.9,(0,'#ffe3d2'),(.5,'#ffa67c'),(1,'#f0683c')),ln,lw); a.save(); a.smooth(o).clip(); [a.smooth([(math.cos(t)*1.05,math.sin(t)*1.05),(math.cos(t+.1)*.72,math.sin(t+.1)*.72),(math.cos(t)*.2,math.sin(t)*.2)],False).paint(None,'#f0552c',.17) for t in (-2.75,-2.2,-1.6,-1.0,-.4,.2)]; a.ell(-.25,-.72,.42,.12,-.3).paint('#ffffff',a=.9); a.restore(); c.restore()
def goicuon():
    a=N_(256,176); cx=126; floor_(a,cx,142,116); saucer(a,cx,100,118,52); lettuce(a,78,62,42,24,2); lettuce(a,120,54,36,20,6,('#4f9a38','#8fd050','#d3f09a')); basil(a,150,56,30,-.9); basil(a,140,54,28,-1.6,'#8a5a9a')
    for (x,y,sx,sy) in ((150,64,1,1),(162,92,.9,.8)):
        for i in range(4): p=[(x-8,y+2),(x+14*sx,y-5+i*2.4),(x+(34+i*3)*sx,y+(-20+i*6.4)*sy)]; a.smooth(p,False).paint(None,'#24501c',4); a.smooth(p,False).paint(None,'#7fcf52',2.2); a.smooth([(u-.4,v-.6) for u,v in p],False).paint(None,'#d3f5a4',.7)
    roll(a,92,76,124,34,-.16,1); roll(a,102,104,128,36,-.13,2); roll(a,114,132,116,34,-.09,3); dip(a,200,98,34,('#d99a5a','#a8602c','#6a3418'),True); chili(a,190,97,4.4,.3); chili(a,212,104,4,-.4); limewedge(a,206,138,15,.08); hero('goicuon',a,cx,150)
def glassbox(a,x0,x1,y0,y1,tp,liquid,ice=(),lw=1.8,icec='#fff8e6',extra=None):
    """tall glass: narrower at the foot. liquid = list of (y share, colour)"""
    w0,w1=(x1-x0)/2,(x1-x0)/2*tp; cx=(x0+x1)/2; q=[(x0,y0),(x1,y0),(cx+w1,y1-6),(cx+w1-7,y1),(cx-w1+7,y1),(cx-w1,y1-6)]; a.smooth(q,True,.03).paint(lin(x0,0,x1,0,(0,'#eef6f6'),(.5,'#dcebec'),(1,'#c0d4d8')),L,lw); X=lambda s,y:cx+s*(w0+(w1-w0)*(y-y0)/(y1-y0)); a.save(); a.smooth(q,True,.03).clip(); yl=y0+(y1-y0)*liquid[0][0]
    li=[(X(-1,yl)+4,yl),(X(1,yl)-4,yl),(cx+w1-4,y1-7),(cx+w1-9,y1-5),(cx-w1+9,y1-5),(cx-w1+4,y1-7)]; a.poly(li).paint(lin(0,yl,0,y1-5,*[((s-liquid[0][0])/(1-liquid[0][0]),c) for s,c in liquid])); a.save(); a.poly(li).clip()
    if extra: extra(a)
    for x,y,s,t in ice:
        co,si=math.cos(t),math.sin(t); p=[(x+(u*co-v*si)*s,y+(u*si+v*co)*s*.9) for u,v in ((-.85,-.85),(.85,-.85),(.85,.85),(-.85,.85))]; a.smooth(p,True,.06).paint(lin(x-s,y-s,x+s,y+s,(0,'#ffffff',.95),(1,icec,.62)),'#ffffff',1.6); a.smooth(p,True,.06).paint(None,dk(icec,.35),.8,.7); a.line((p[0][0]*.8+p[1][0]*.2,p[0][1]+2.4),(p[1][0]*.75+p[0][0]*.25,p[1][1]*.75+p[0][1]*.25+2.4)).paint(None,'#ffffff',2.2)
    a.poly([(x1-w0*.5,yl),(x1,yl),(x1,y1),(x1-w0*.5,y1)]).paint(lin(x1-w0*.5,0,x1,0,(0,'#3a1c22',0),(1,'#3a1c22',.24))); a.restore(); a.ell(cx,yl,X(1,yl)-cx-4,(x1-x0)*.075).paint(lt(liquid[0][1],.16 if liquid[0][1]=='#5a2f1a' else .35),dk(liquid[0][1],.35),1)
    a.smooth([(X(-1,y0)+9,yl+8),(X(-1,(y0+y1)/2)+8.4,(y0+y1)/2),(cx-w1+9,y1-18)],False).paint(None,'#ffffff',6,.82); a.line((X(-1,y0)+17,yl+10),(X(-1,y0)+17.6,yl+34)).paint(None,'#ffffff',2.4,.7); a.restore(); a.ell(cx,y0,w0,(x1-x0)*.085).paint('#ffffff',L,lw,.55); a.ell(cx,y0,w0,(x1-x0)*.085).paint(None,L,lw); a.smooth(q,True,.03).paint(None,L,lw); return X
def drops(a,x0,x1,y0,y1,n,seed):
    r=random.Random(seed)
    for _ in range(n): x,y,q=r.uniform(x0,x1),r.uniform(y0,y1),r.uniform(1.2,2.6); a.ell(x,y,q,q*1.25).paint('#ffffff',a=.55); a.ell(x-q*.25,y-q*.35,q*.4,q*.4).paint('#ffffff')
def straw(a,p,q,c1='#ff6a5a',c2='#ffffff',w=6.4):
    a.line(p,q).paint(None,L,w+3); a.line(p,q).paint(None,c2,w); n=9
    for i in range(n): u,v=i/n,(i+.5)/n; a.c.save(); a.c.set_line_cap(cairo.LINE_CAP_BUTT); a.line((p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u),(p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v)).paint(None,c1,w); a.c.restore()
    a.line((p[0]-w*.22,p[1]),(q[0]-w*.22,q[1])).paint(None,'#ffffff',w*.22,.8)
def caphe():
    a=N_(170,200); floor_(a,72,184,54); 
    def swirl(b):
        for x,y,h,w in ((42,112,46,13),(66,104,52,15),(90,114,44,13),(106,120,34,9)): b.smooth([(x-w*.4,y),(x+w*.5,y+h*.2),(x-w*.1,y+h*.5),(x+w*.9,y+h),(x-w*.9,y+h),(x-w*.7,y+h*.5),(x+w*.1,y+h*.24)],True,.16).paint(lin(0,y,0,y+h,(0,'#f0d0a0',.75),(1,'#fdf0d4',.55)))
    straw(a,(92,70),(112,8)); glassbox(a,24,120,34,184,.74,((.16,'#5a2f1a'),(.42,'#4a2212'),(.62,'#8a5230'),(.80,'#d9ab78'),(.92,'#fdf0d4'),(1,'#fff6e2')),((46,76,14,.2),(76,70,14,-.25),(100,84,12,.4),(58,102,13,-.35),(88,106,13,.15)),icec='#d9b48a',extra=swirl); drops(a,40,104,60,172,16,3)
    if SMALL: return hero('caphe',a,72,186)
    # phin beside the glass, a few beans
    x=134; a.ell(x,172,31,8).paint(cyl(x-31,x+31),L,1.7); a.poly([(x-20,132),(x+20,132),(x+18,168),(x-18,168)]).paint(cyl(x-20,x+20),L,1.7); a.ell(x,168,18,4.6,0,0,math.pi).paint(None,L,1.4); a.ell(x,132,20,5.6).paint(cyl(x-20,x+20),L,1.6); a.ell(x,126,21,6).paint(cyl(x-21,x+21),L,1.6); a.ell(x,119,5,4).paint(rad(x-1.5,117,6,(0,'#fff'),(1,'#8f9aa0')),L,1.4); a.smooth([(x+19,140),(x+30,141),(x+29,156),(x+18,158)],False).paint(None,L,6.4); a.smooth([(x+19,140),(x+30,141),(x+29,156),(x+18,158)],False).paint(None,'#c3ccd0',3.8)
    for bx,by,t in ((22,186,.4),(108,190,-.3),(156,188,.9),(120,184,.2)): a.ell(bx,by,6.4,4.4,t).paint(rad(bx-2,by-2,8,(0,'#a86a40'),(1,'#4a2212')),L,1.3); a.smooth([(bx-5*math.cos(t),by-5*math.sin(t)),(bx+1,by-.6),(bx+5*math.cos(t),by+5*math.sin(t))],False).paint(None,'#2a100a',1.2)
    hero('caphe',a,72,186)
def trada():
    a=N_(150,200); floor_(a,72,184,52); straw(a,(90,74),(108,8),'#6fbf45')
    glassbox(a,24,120,34,184,.76,((.15,'#e9ee7a'),(.55,'#d3dc4a'),(1,'#b4bf2c')),((46,74,15,.15),(76,68,14,-.3),(100,84,13,.35),(56,104,14,-.3),(88,110,14,.2),(68,138,13,.1),(94,146,12,-.35),(48,150,11,.4)),icec='#eef6b0',extra=lambda b:(citrus(b,64,122,17,.2),citrus(b,90,160,14,-.3))); citrus(a,114,40,19,.25); basil(a,40,34,26,-.9); basil(a,42,34,24,-.25,'#5aa845'); drops(a,40,104,60,172,18,5); hero('trada',a,72,186)
def citrus(a,x,y,r,rot=0,c=('#6fb53a','#f3fbd0','#c3e25a')):
    a.ell(x,y,r,r*.94,rot).paint(c[0],L,1.5); a.ell(x,y,r*.86,r*.80,rot).paint(c[1]); 
    for i in range(8): t=rot+i*P2/8; t0,t1=t+.09,t+P2/8-.09; a.smooth([(x+math.cos((t0+t1)/2)*r*.12,y+math.sin((t0+t1)/2)*r*.12),(x+math.cos(t0)*r*.72,y+math.sin(t0)*r*.67),(x+math.cos(t1)*r*.72,y+math.sin(t1)*r*.67)],True,.07).paint(c[2],dk(c[2],.2),.5)
    a.ell(x-r*.36,y-r*.42,r*.24,r*.09,-.6).paint('#ffffff',a=.95)
def comtam():
    a=N_(256,184); cx=126; floor_(a,cx,148,118); saucer(a,cx,104,118,54); lettuce(a,196,72,36,22,4); fluffy(a,92,76,50,34,5,grains=.8); 
    for i,(x,y) in enumerate(((176,62),(194,66),(210,74),(222,86))): cuke(a,x,y,15,.2)
    for i,(x,y) in enumerate(((58,122),(80,132))): tomato(a,x,y,14,.1)
    shreds(a,196,112,30,13,80,6,(7,12),2.8); chop(a,132,110,104,'cooked',1.8,True); egg(a,74,64,38,3,1.7); [scallion(a,x,y,3.8,x) for x,y in ((108,56),(116,64),(48,84),(58,92),(100,88),(122,72))]; leafy_(a,210,106,9,.4); dip(a,212,146,25,('#ffd08a','#f0a03a','#c46a1c'))
    hero('comtam',a,cx,158)
def froth(b,yl=60):
    r=random.Random(4); [b.ell(r.uniform(28,118),r.uniform(yl-3,yl+12),r.uniform(2,6),r.uniform(2,5)).paint('#fffde6','#d3dc8a',.7,.95) for _ in range(46)]
def nuocmia():
    a=N_(170,200); floor_(a,72,184,54); 
    for i,(x0,x1,t,c) in enumerate(((118,150,54,'#b9cc66'),(132,160,72,'#9fb84e'))): seg(a,(x0,182),(x1,t),13,c,lw=1.7); [a.line((x0+(x1-x0)*u-6.4,182-(182-t)*u+1.6),(x0+(x1-x0)*u+6.4,182-(182-t)*u-1.6)).paint(None,'#5f7030',2) for u in (.25,.52,.80)]; a.ell(x1+.4,t-3,6.6,4.4,.2).paint('#f8f5cc',L,1.5); a.ell(x1+.4,t-3,3,1.8,.2).paint('#e0dc9a')
    straw(a,(88,72),(104,8),'#ffb03a'); glassbox(a,24,120,34,184,.76,((.15,'#f3f3a4'),(.5,'#dbe678'),(1,'#b7ca4c')),((46,86,14,.2),(78,80,14,-.25),(100,100,13,.35),(58,114,14,-.35),(88,126,14,.15),(64,150,12,.3)),icec='#f6fac8',extra=froth); citrus(a,38,38,18,-.2,('#f0902a','#fff0c4','#ffb84a')); drops(a,40,104,66,172,16,8); hero('nuocmia',a,72,186)
# ------------------------------------------------ com tam pieces for the kitchen
def steel_tub(contents):
    """same shape as the old food tubs"""
    q=[(x/2-178,y/2-65) for x,y in [(355,142),(357,135),(362,132),(464,132),(470,138),(498,216),(496,225),(490,228),(486,258),(483,261),(384,261),(380,257),(374,226),(370,218)]]; inn=[(x/2-178,y/2-65) for x,y in [(366,146),(460,146),(487,215),(382,216)]]; a=N_(76,70); a.c.translate(2,2)
    pool(a,42,62,34,7,'#3a1c22',.4); a.poly([(7.5,46),(69,46),(65,65.4),(14,65.4),(11.5,63)]).paint(lin(8,0,68,0,(0,'#dfe5e7'),(.5,'#a9b4b9'),(1,'#7f8a90')),L,1.4); a.line((14,50),(15.6,61)).paint(None,'#ffffff',2.2,.8); a.smooth(q[:8]+[(q[12][0],q[12][1]),q[13]],True,.05).paint(lin(0,0,0,48,(0,'#f3f6f6'),(1,'#c0cace')),L,1.4); a.poly(inn).paint(lin(0,8,0,44,(0,'#4c4d50'),(1,'#77797b')),L,1); b=N_(76,70); b.c.translate(2,2); contents(b); m=N_(76,70); m.c.translate(2,2); m.poly([(inn[0][0]-1,inn[0][1]-10),(inn[1][0]+1,inn[1][1]-10),inn[2],inn[3]]).paint('#fff'); o=b.np(); o[...,3]=(o[...,3].astype(float)*m.np()[...,3]/255).astype(np.uint8); im=a.np(); over(im,o); return im
def kitchen():
    save('tub_rice',steel_tub(lambda b:fluffy(b,36,26,31,21,7,grains=1.1)),76,.5,.5,fit=66)
    def eggs(b): b.poly([(2,3),(56,3),(72,46),(8,46)]).paint('#5a4a3a'); [egg(b,x,y,w,s,1.2) for x,y,w,s in ((24,12,15,1),(46,13,15,2),(31,24,16,3),(54,26,15,4),(40,37,17,5))]
    save('tub_egg',steel_tub(eggs),76,.5,.5,fit=66)
    def chops(b): b.poly([(2,3),(56,3),(72,46),(8,46)]).paint('#8a3f34'); [chop(b,x,y,w,'raw',1.1,seed=s) for x,y,w,s in ((25,12,34,1),(47,14,33,2),(30,24,35,3),(53,28,34,4),(38,37,36,5))]; leafy_(b,45,20,4.6,.4)
    save('tub_chop',steel_tub(chops),76,.5,.5,fit=66)
    for s in ('raw','cooked','burnt'): a=N_(68,52); chop(a,32,25,56,s,1.25); save('chop_'+s,a,68,px_anchor=(33,26))
    w,h=118,80; P=lambda:N_(w,h); cx,cy=59,46
    def plate(a): a.ell(cx,cy+2.4,56,31).paint('#cfc7bc',L,1.4); a.ell(cx,cy,56,31).paint(lin(0,cy-31,w,cy+31,(0,'#ffffff'),(.5,'#fbf8f1'),(1,'#ddd6ca')),L,1.4); a.ell(cx,cy,52,28.2).paint(None,'#5f86c4',1.2,.85); a.ell(cx,cy+.6,41,21).paint('#f0ebe2','#c3baae',.9); a.ell(cx-38,cy-15,9,2,-.5).paint('#fff')
    rice=lambda a:fluffy(a,46,38,27,17,5,grains=1); ch=lambda a:chop(a,60,53,58,'cooked',1.25,True); eg=lambda a:egg(a,36,31,19,3,1.2)
    def pick(a): shreds(a,88,41,13,9,42,6,(3.6,6.4),1.7); [cuke(a,x,y,7.4,.2) for x,y in ((74,24),(83,26),(92,31))]
    save('tam_plate',_do(P,plate),w,.5,.6,trim=False,stack='tam'); save('tam_rice',_do(P,rice),w,.5,.6,trim=False,stack='tam'); save('tam_chop',_do(P,ch),w,.5,.6,trim=False,stack='tam'); save('tam_egg',_do(P,eg),w,.5,.6,trim=False,stack='tam'); save('tam_pickle',_do(P,pick),w,.5,.6,trim=False,stack='tam')
    a=P(); [f(a) for f in (plate,rice,pick,ch,eg)]; tomato(a,28,60,7,.1); tomato(a,38,65,7,.1); [scallion(a,x,y,2.2,x) for x,y in ((58,28),(62,34),(22,44),(26,50))]; save('dish_comtam',a,w,.5,.6,trim=False)
def _do(P,f): a=P(); f(a); return a
def mia():
    a=N_(96,16); seg(a,(6,8),(90,8),8.4,'#b9cc66',lw=1.3); [ (a.line((x,3.2),(x,12.8)).paint(None,'#5f7030',1.7),a.line((x+2,4),(x+2,12)).paint(None,'#e3ecb0',1,.8)) for x in (26,48,70)]; a.ell(6,8,2.8,4.4).paint('#f8f5cc',L,1.2); a.ell(6,8,1.2,2).paint('#e0dc9a'); a.line((12,5.6),(86,5.6)).paint(None,'#f0f6cc',1.5,.9); save('cane_stick',a,96,px_anchor=(48,8))
    def g(full_):
        a=N_(56,86,6); cx=26; x0,x1,y0,y1=6,46,20,81
        if full_==2: straw(a,(31,34),(38,4),'#ffb03a',w=3.4)
        w0,w1=20,15.4; q=[(x0,y0),(x1,y0),(cx+w1,y1-3),(cx+w1-3,y1),(cx-w1+3,y1),(cx-w1,y1-3)]; a.smooth(q,True,.03).paint(lin(x0,0,x1,0,(0,'#f3f9f9'),(.5,'#dcebec'),(1,'#c0d4d8')),L,1.4,1 if full_ else .92); a.save(); a.smooth(q,True,.03).clip()
        if full_:
            yl=y0+(8 if full_==2 else 33); a.poly([(cx-19,yl),(cx+19,yl),(cx+w1-2,y1-3),(cx-w1+2,y1-3)]).paint(lin(0,yl,0,y1,(0,'#eef08e'),(.5,'#dbe678'),(1,'#b7ca4c')))
        for x,y,s,t in (((18,38,6.4,.2),(33,35,6.2,-.3),(24,51,6.2,-.3),(36,53,5.8,.3),(20,66,5.6,.2),(33,69,5.4,-.2)) if full_!=0 else ((20,58,6.2,.2),(33,56,6,-.3),(25,70,5.8,-.2),(35,70,5,.4))):
            co,si=math.cos(t),math.sin(t); p=[(x+(u*co-v*si)*s,y+(u*si+v*co)*s*.9) for u,v in ((-.85,-.85),(.85,-.85),(.85,.85),(-.85,.85))]; a.smooth(p,True,.06).paint('#ffffff','#a9c6a0' if full_ else '#9fc0cc',.7,.72); a.line(p[0],p[1]).paint(None,'#ffffff',1.2)
        if full_:
            r=random.Random(4); [a.ell(r.uniform(9,43),yl+r.uniform(-1,4.6),r.uniform(1,2.4),r.uniform(1,2)).paint('#fffde6','#d3dc8a',.5) for _ in range(24)]
        a.smooth([(x0+4.4,y0+8),(x0+5.4,50),(cx-w1+4,y1-8)],False).paint(None,'#ffffff',2.8,.85); a.restore(); a.ell(cx,y0,w0,3.6).paint('#ffffff',L,1.4,.5); a.ell(cx,y0,w0,3.6).paint(None,L,1.4); a.smooth(q,True,.03).paint(None,L,1.4)
        if full_==2: citrus(a,42,22,7.4,-.2,('#f0902a','#fff0c4','#ffb84a'))
        return a
    for n,f in (('mia_glass',0),('mia_half',1),('dish_nuocmia',2)): save(n,g(f),56,px_anchor=(26,81),trim=False)
def bowl_layers():
    """golden broth and juicier beef for the bowl on the counter, same box as before"""
    a=Art(122,98,4); soup(a,63.4,43.2,48.4,21.9,('#ffd98a','#efb556','#d0903a'),6,16); [a.ell(63.4,42.6,48.4*q,21.9*q,0,x0,x1).paint(None,'#ffe9b4',1.4,.75) for q,x0,x1 in ((.80,2.7,5.4),(.80,.2,1.7),(.52,3.0,5.6))]; save('bowl_broth',a,122,.5,.55,trim=False,stack='bowl')
    a=Art(122,98,4); [beef(a,x,y,w,h,r,1,s) for x,y,w,h,r,s in ((49,35,27,15.5,-.35,3),(66,33,27,15.5,.25,4),(58,43,29,16.5,-.05,5))]; save('beef_slices',a,122,.5,.55,trim=False,stack='bowl')
def small():
    global SMALL; SMALL=True; [f() for f in (pho,banhmi,buncha,goicuon,caphe,trada)]; SMALL=False
if __name__=='__main__':
    for w in sys.argv[1:] or ['pho','banhmi','buncha','goicuon','caphe','trada','comtam','nuocmia','kitchen','mia','bowl_layers','small']: globals()[w](); print(w,flush=True)
