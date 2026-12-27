"""Things on the street, painted: trees, people far away, umbrellas, fruit, flowers, cats, laundry, boats."""
from lib import *
def scal(x,y,r,rng,n=11,ry=.8,depth=.20):
    """leafy blob outline: round bumps with small notches"""
    a0=rng.uniform(0,P2); p=[]
    for i in range(n):
        t=a0+i*P2/n; q=r*rng.uniform(.93,1.08); p.append((x+math.cos(t)*q,y+math.sin(t)*q*ry)); t+=P2/n*.5; q=r*(1-depth)*rng.uniform(.94,1.04); p.append((x+math.cos(t)*q,y+math.sin(t)*q*ry))
    return p
def canopy(a,blobs,pal=('#3f6b3a','#5a8a45','#7fae55','#a8cc6d'),seed=1,line=LS,lw=1.0,flecks=1):
    """tree crown out of leaf clumps, light from the upper left. blobs: (x,y,r) back to front"""
    r=random.Random(seed); S=[(x,y,q,scal(x,y,q,r,int(9+q/4))) for x,y,q in blobs]
    for x,y,q,p in S: a.smooth(p,True,.13).paint(dk(pal[0],.22),line,lw*2)
    for x,y,q,p in S:
        a.smooth(p,True,.13).paint(lin(x-q*.5,y-q*.7,x+q*.4,y+q*.8,(0,pal[1]),(.6,mix(pal[0],pal[1],.45)),(1,pal[0]))); a.save(); a.smooth(p,True,.13).clip()
        a.smooth(scal(x-q*.16,y-q*.17,q*.80,r,int(8+q/5)),True,.13).paint(pal[1]); a.smooth(scal(x-q*.27,y-q*.27,q*.56,r,int(7+q/6)),True,.13).paint(pal[2],a=.9); a.smooth(scal(x-q*.36,y-q*.36,q*.30,r,6),True,.13).paint(pal[3],a=.75)
        for _ in range(int(q*.7*flecks)):
            t=r.uniform(0,P2); d=q*math.sqrt(r.random())*.95; X,Y=x+math.cos(t)*d,y+math.sin(t)*d*.8; s=r.uniform(1.6,3.4); up=(X-x)+(Y-y)<0; a.ell(X,Y,s,s*.5,r.uniform(-1,1)).paint(pal[3] if up else pal[2],a=r.uniform(.35,.8))
        a.restore(); a.smooth(p,True,.13).paint(None,line,lw*.6,.35)
    return a
def grass(a,x0,x1,y,h,seed=1,pal=('#4f8040','#79a94f','#a5c968'),line=LS):
    r=random.Random(seed); n=int((x1-x0)/3.4)
    for i in range(n):
        x=x0+(x1-x0)*(i+r.random())/n; t=r.uniform(-.8,.8); l=h*r.uniform(.6,1.1); w=r.uniform(1.6,2.8); q=[(x-w,y),(x+math.sin(t)*l*.45-w*.5,y-l*.6),(x+math.sin(t)*l,y-l*math.cos(t*.6)),(x+math.sin(t)*l*.45+w*.6,y-l*.55),(x+w,y)]; a.smooth(q,True,.1).paint(r.choice(pal),line,.7)
SK=('#f0bd92','#d99a6c','#e8ad80')
def nonla(a,x,y,w,c='#ecd9a4',line=LS):
    """cone hat, tip at y"""
    a.smooth([(x-w,y+w*.62),(x-w*.5,y+w*.24),(x,y),(x+w*.5,y+w*.24),(x+w,y+w*.62),(x,y+w*.80)],True,.10).paint(lin(x-w,0,x+w,0,(0,lt(c,.45)),(.5,c),(1,dk(c,.22))),line,.9)
    for k in (.4,.7): a.smooth([(x-w*k,y+w*k*.66),(x,y+w*k*.82),(x+w*k,y+w*k*.66)],False).paint(None,dk(c,.35),.5,.7)
def person(a,x,y,h=48,shirt='#7fb0d8',pants='#4b5672',hat=None,skin=0,hair='#33262a',pose='stand',face=1,apron=None,line=LS,lw=.8):
    """small person across the street, feet at y. face 1 looks right, -1 left, 0 front"""
    s=h/48; X=lambda u:x+u*s*(face or 1); Y=lambda v:y-v*s; sk=SK[skin%3]; q=lambda p:[(X(u),Y(v)) for u,v in p]
    if pose!='half':
        for u,w in ((-3.2,0),(2.6,2 if pose=='walk' else 0)): a.poly(q([(u-2.8,20),(u+2.8,20),(u+2.4+w,1.5),(u-2.2+w,1.5)])).paint(pants,line,lw); a.ell(X(u+w+.8),Y(1.2),3.4*s,1.6*s).paint('#5b4238',line,lw*.8)
    a.smooth(q([(-6.4,19),(-7.2,30),(-4.6,35),(4.6,35),(7,30),(6.2,19)]),True,.09).paint(lin(X(-7),0,X(7),0,(0,lt(shirt,.22)),(1,dk(shirt,.14))),line,lw)
    if apron: a.poly(q([(-1,31),(6,31),(6.2,14),(-2,14)])).paint(apron,line,lw*.8)
    if pose=='carry': a.line((X(4),Y(31)),(X(10),Y(25)),(X(9),Y(20))).paint(None,line,4.4*s+1.4); a.line((X(4),Y(31)),(X(10),Y(25)),(X(9),Y(20))).paint(None,sk,3.2*s)
    elif pose=='wave': a.line((X(5),Y(32)),(X(12),Y(34)),(X(14),Y(42))).paint(None,line,4.4*s+1.4); a.line((X(5),Y(32)),(X(12),Y(34)),(X(14),Y(42))).paint(None,sk,3.2*s)
    else: a.line((X(-5),Y(32)),(X(-7.6),Y(25)),(X(-6),Y(18))).paint(None,line,4*s+1.2); a.line((X(-5),Y(32)),(X(-7.6),Y(25)),(X(-6),Y(18))).paint(None,sk,3*s)
    a.ell(X(0),Y(41.5),6*s,6.4*s).paint(hair,line,lw); a.ell(X(1.4),Y(40.6),4.7*s,5*s).paint(sk); a.smooth(q([(-5,43),(-3,47.4),(3,47.4),(6,43.6),(1,44.4)]),True,.12).paint(hair)
    for u in ((3.2,.4) if face else (-1.4,2.4)): a.ell(X(u),Y(40.4),.65*s,.95*s).paint('#2c1c1c')
    a.ell(X(4.3),Y(38.2),1.1*s,.7*s).paint('#e88a78',a=.7)
    if hat=='nonla': nonla(a,X(0),Y(52),11*s,line=line)
    elif hat: a.smooth(q([(-6,43),(-5,48.4),(3,48.6),(6,44),(10.4,43)]),True,.1).paint(hat,line,lw)
def umbrella(a,x,y,w,cols=('#e2574c','#fbf1dc'),n=8,h=None,pole=None,line=LS,lw=1.0,tilt=0):
    """market umbrella, rim at y, w = half width"""
    h=h or w*.52; c=a.c; c.save(); c.translate(x,y); c.rotate(tilt)
    if pole: a.poly([(-1.8,-h*.3),(1.8,-h*.3),(1.8,pole),(-1.8,pole)]).paint('#b8a58c',line,lw*.8)
    a.ell(0,0,w*.96,w*.10).paint('#6b4a3c',a=.55); xs=[-w*math.cos(math.pi*i/n) for i in range(n+1)]
    for i in range(n):
        x0,x1=xs[i],xs[i+1]; c.new_path(); c.move_to(0,-h); c.curve_to(x0*.42,-h*.96,x0*.86,-h*.52,x0,0); c.curve_to(x0+(x1-x0)*.25,w*.055,x0+(x1-x0)*.75,w*.055,x1,0); c.curve_to(x1*.86,-h*.52,x1*.42,-h*.96,0,-h); c.close_path(); col=cols[i%len(cols)]; a.paint(lin(-w,-h,w,h*.4,(0,lt(col,.25)),(.5,col),(1,dk(col,.26))),line,lw)
    a.ell(0,-h-1.6,2,2.4).paint('#f3d9a0',line,lw*.8); c.restore()
def awn(a,x0,x1,y,h,cols,n=9,over_=9,line=LS,lw=1.0,skew=0,val=8):
    """shop awning: slopes towards us, striped"""
    c=a.c; f=lambda i:x0+(x1-x0)*i/n; g=lambda i:x0+over_+skew+(x1-x0-2*over_)*i/n
    for i in range(n): col=cols[i%len(cols)]; a.poly([(g(i),y),(g(i+1),y),(f(i+1),y+h),(f(i),y+h)]).paint(lin(0,y,0,y+h,(0,dk(col,.06)),(1,lt(col,.22))))
    a.poly([(g(0),y),(g(n),y),(f(n),y+h),(f(0),y+h)]).paint(None,line,lw)
    for i in range(n):
        col=cols[i%len(cols)]; u0,u1=f(i),f(i+1); w=u1-u0; c.new_path(); c.move_to(u0,y+h); c.line_to(u1,y+h); c.line_to(u1,y+h+val*.7); c.curve_to(u1-w*.25,y+h+val*1.15,u0+w*.25,y+h+val*1.15,u0,y+h+val*.7); c.close_path(); a.paint(dk(col,.12),line,lw*.7)
    a.line((f(0),y+h),(f(n),y+h)).paint(None,line,lw*.8)
# ---------------------------------------------------------------- fruit, all small
def orange(a,x,y,r,line=LS): ball(a,x,y,r,r*.94,'#f5962e',0,line,.8)
def lime_(a,x,y,r,line=LS): ball(a,x,y,r,r*.9,'#7fbf45',0,line,.8)
def mango(a,x,y,r,line=LS): ball(a,x,y,r*1.15,r*.85,'#f6c33d',.5,line,.8); a.ell(x+r*.4,y+r*.1,r*.45,r*.3,.5).paint('#ee8a3c',a=.45)
def apple(a,x,y,r,line=LS): ball(a,x,y,r,r*.92,'#d94a44',0,line,.8); a.line((x,y-r*.8),(x+r*.2,y-r*1.3)).paint(None,'#5b3a22',.9)
def dragon(a,x,y,r,line=LS):
    for t in (-2.5,-2,-1.57,-1.1,-.6,.2,2.9): a.poly([(x+math.cos(t)*r*.8-1,y+math.sin(t)*r*.8),(x+math.cos(t)*r*1.38,y+math.sin(t)*r*1.36),(x+math.cos(t)*r*.8+1.6,y+math.sin(t)*r*.8+.8)]).paint('#8fc552',line,.6)
    ball(a,x,y,r,r*1.05,'#e8447f',0,line,.8,.5)
    for dx,dy in ((-.3,.2),(.4,-.2),(.2,.55)): a.poly([(x+dx*r-r*.2,y+dy*r),(x+dx*r,y+dy*r-r*.42),(x+dx*r+r*.2,y+dy*r)]).paint('#b6d96a',line,.4)
def melon(a,x,y,r,line=LS,cut=False):
    if cut: a.ell(x,y,r,r*.8,0,0,math.pi); a.c.close_path(); a.paint('#3f8a45',line,.9); a.ell(x,y,r*.86,r*.66,0,0,math.pi); a.c.close_path(); a.paint('#f4f0d2'); a.ell(x,y,r*.78,r*.58,0,0,math.pi); a.c.close_path(); a.paint('#ee4f52'); [a.ell(x+dx*r,y+dy*r,.8,1.2).paint('#3a1c1c') for dx,dy in ((-.4,.18),(0,.3),(.4,.18),(-.2,.12),(.2,.12))]; return
    ball(a,x,y,r*1.15,r*.9,'#4f9a4a',0,line,.9,.55); a.save(); a.ell(x,y,r*1.15,r*.9).clip(); [a.smooth([(x+u*r-1,y-r),(x+u*r*1.5,y),(x+u*r-1,y+r)],False).paint(None,'#2d6a35',1.7,.8) for u in (-.75,-.25,.25,.75)]; a.restore()
def pineapple(a,x,y,r,line=LS):
    for t in (-.9,-.5,-.1,.3,.8): a.smooth([(x-1.6,y-r*.9),(x+math.sin(t)*r*.9-1,y-r*1.6),(x+math.sin(t)*r*1.6,y-r*2.1*math.cos(t*.7)),(x+math.sin(t)*r*.9+1.6,y-r*1.5),(x+1.6,y-r*.9)],True,.1).paint('#6fa84c',line,.7)
    ball(a,x,y,r*.82,r*1.15,'#eda93a',0,line,.9,0); a.save(); a.ell(x,y,r*.82,r*1.15).clip()
    for k in range(-4,5): a.line((x+k*r*.4-r,y-r*1.2),(x+k*r*.4+r,y+r*1.2)).paint(None,'#a8651f',.6,.8); a.line((x+k*r*.4+r,y-r*1.2),(x+k*r*.4-r,y+r*1.2)).paint(None,'#a8651f',.6,.8)
    a.restore()
def bananas(a,x,y,r,line=LS,n=5,col='#f5d04a'):
    """hanging bunch, stem at the top"""
    for i in range(n):
        t=(i/(n-1)-.5)*1.7; p=[(x,y),(x+math.sin(t)*r*.8,y+r*.7),(x+math.sin(t)*r*1.15,y+r*1.5)]; a.smooth(p,False).paint(None,line,r*.44+1.5); a.smooth(p,False).paint(None,col if i%2 else dk(col,.08),r*.44); a.smooth([(u-r*.08,v) for u,v in p],False).paint(None,'#fdeb9a',r*.12)
    a.rrect(x-r*.22,y-r*.3,r*.44,r*.5,1).paint('#8a9a3c',line,.7)
def durian(a,x,y,r,line=LS):
    n=16; a.poly([(x+math.cos(i*P2/n/1)*(r*1.12 if i%2 else r*.9),y+math.sin(i*P2/n)*(r*1.12 if i%2 else r*.9)) for i in range(n)]).paint(rad(x-r*.3,y-r*.4,r*1.5,(0,'#d3cf74'),(.6,'#a3a548'),(1,'#6e7a35')),line,.8); [a.poly([(x+u*r-1.4,y+v*r+1),(x+u*r,y+v*r-2),(x+u*r+1.4,y+v*r+1)]).paint('#e0dc8c',line,.4) for u,v in ((-.4,-.3),(.1,-.45),(-.1,.05),(.4,0),(-.5,.25),(.15,.45))]
def coco(a,x,y,r,line=LS): ball(a,x,y,r,r*.95,'#7db04e',0,line,.9); a.ell(x,y-r*.55,r*.5,r*.24).paint('#f5f2de',line,.7); a.line((x,y-r*.5),(x+r*.5,y-r*1.5)).paint(None,'#e2574c',1.3)
FR=dict(orange=orange,lime=lime_,mango=mango,apple=apple,dragon=dragon,melon=melon,pineapple=pineapple,durian=durian,coco=coco)
def heap(a,x0,x1,y,fruit,r,rows=2,line=LS,seed=0):
    """fruit piled in a crate: rows get shorter going up"""
    f=FR[fruit]; rng=random.Random(seed)
    for j in range(rows):
        n=max(1,int((x1-x0)/(r*1.75))-j); w=(n-1)*r*1.75; xm=(x0+x1)/2
        for i in range(n): f(a,xm-w/2+i*r*1.75+rng.uniform(-.4,.4),y-j*r*1.35,r,line)
def crate(a,x0,x1,y0,y1,c='#c99a62',line=LS,lw=.9):
    a.poly([(x0,y0),(x1,y0),(x1-1.5,y1),(x0+1.5,y1)]).paint(dk(c,.35),line,lw); n=max(2,int((y1-y0)/6)); h=(y1-y0)/n
    for i in range(n): a.poly([(x0,y0+i*h+.6),(x1,y0+i*h+.6),(x1-.4,y0+(i+1)*h-1),(x0+.4,y0+(i+1)*h-1)]).paint(lin(x0,0,x1,0,(0,lt(c,.28)),(1,dk(c,.10))),line,lw*.6)
    for x in (x0+2.4,x1-2.4): a.line((x,y0),(x,y1)).paint(None,dk(c,.3),1.5,.8)
def basket(a,x,y,w,h=None,c='#d6aa66',line=LS,lw=.9):
    """round woven basket, rim at y, w = half width"""
    h=h or w*.62; q=[(x-w,y),(x+w,y),(x+w*.78,y+h),(x-w*.78,y+h)]; a.smooth(q,True,.06).paint(lin(x-w,0,x+w,0,(0,lt(c,.3)),(.5,c),(1,dk(c,.28))),line,lw)
    for i in range(1,4): a.smooth([(x-w*(1-.06*i),y+h*i/4),(x,y+h*i/4+w*.10),(x+w*(1-.06*i),y+h*i/4)],False).paint(None,dk(c,.35),.7,.7)
    a.ell(x,y,w,w*.24).paint(dk(c,.36),line,lw)
def bucket(a,x,y,w,h,c='#6fa3c7',line=LS): a.poly([(x-w,y),(x+w,y),(x+w*.78,y+h),(x-w*.78,y+h)]).paint(lin(x-w,0,x+w,0,(0,lt(c,.35)),(.5,c),(1,dk(c,.22))),line,.9); a.line((x-w,y+h*.22),(x+w,y+h*.22)).paint(None,'#ffffff',.8,.5)
def bouquet(a,x,y,w,col,seed=0,kind='round',line=LS):
    r=random.Random(seed); 
    for i in range(9): t=-1.2+i*.3; a.line((x,y),(x+math.sin(t)*w*1.0,y-w*1.1*math.cos(t*.7))).paint(None,'#5f9447',1.4)
    for i in range(8): t=r.uniform(-1.3,1.3); d=w*r.uniform(.5,1.05); a.ell(x+math.sin(t)*d,y-d*math.cos(t*.7),w*.26,w*.12,t-1.5).paint('#7fb255',line,.5)
    for i in range(11):
        t=-1.25+2.5*(i%6)/5+r.uniform(-.12,.12); d=w*(1.18 if i<6 else .72); X,Y=x+math.sin(t)*d,y-d*math.cos(t*.72)-1; q=w*.25
        if kind=='sun': [a.ell(X+math.cos(k)*q*.8,Y+math.sin(k)*q*.8,q*.42,q*.26,k).paint(col,line,.3) for k in np.linspace(0,P2,9)[:-1]]; a.ell(X,Y,q*.5).paint('#6b4226')
        elif kind=='lotus': [a.smooth([(X,Y+q*.6),(X+math.sin(k)*q*1.1-q*.3,Y-q*.2),(X+math.sin(k)*q*1.3,Y-q*1.0*math.cos(k)),(X+math.sin(k)*q*1.1+q*.3,Y-q*.1)],True,.12).paint(lt(col,.2*abs(k)),line,.45) for k in (-.9,.9,-.45,.45,0)]
        else: ball(a,X,Y,q,q*.92,col,0,line,.5,.4,.2); a.ell(X,Y,q*.45,q*.38).paint(None,dk(col,.25),.6,.8)
def cat(a,x,y,s=1,c='#e9a24e',pose='sit',face=1,line=LS,lw=1.0,tail=True):
    """cat, paws at y"""
    X=lambda u:x+u*s*face; Y=lambda v:y-v*s; q=lambda p:[(X(u),Y(v)) for u,v in p]; d=dk(c,.22)
    if pose=='sit':
        if tail: a.smooth(q([(-7,2),(-14,3),(-16,10),(-12,14)]),False).paint(None,line,4.6*s+1.6); a.smooth(q([(-7,2),(-14,3),(-16,10),(-12,14)]),False).paint(None,c,4.6*s)
        a.smooth(q([(-9,0),(-10,8),(-5,18),(3,20),(7,10),(8,0)]),True,.12).paint(c,line,lw); a.ell(X(2.5),Y(5),3.6*s,5*s).paint('#fff3dc'); hx,hy=2.5,24
    else:   # loaf
        if tail: a.smooth(q([(-13,3),(-19,1),(-21,-6)]),False).paint(None,line,4.2*s+1.6); a.smooth(q([(-13,3),(-19,1),(-21,-6)]),False).paint(None,c,4.2*s)
        a.smooth(q([(-15,0),(-15,8),(-7,13),(5,12),(11,6),(11,0)]),True,.12).paint(c,line,lw); [a.line((X(u),Y(12.6)),(X(u-1),Y(8.4))).paint(None,d,1.5*s) for u in (-9,-5,-1)]; hx,hy=10,13
    for e in (-1,1): a.poly(q([(hx+e*6.4,hy+3),(hx+e*5.6,hy+11),(hx+e*1.4,hy+6.4)])).paint(c,line,lw); a.poly(q([(hx+e*5.4,hy+4.4),(hx+e*5,hy+8.6),(hx+e*2.6,hy+6)])).paint('#f3a79a')
    a.ell(X(hx),Y(hy),7.4*s,6.4*s).paint(c,line,lw); [a.line((X(hx+u),Y(hy+6)),(X(hx+u*.7),Y(hy+3.2))).paint(None,d,1.3*s) for u in (-2.2,0,2.2)]
    a.ell(X(hx),Y(hy-2.4),3.6*s,2.6*s).paint('#fff3dc'); 
    for e in (-1,1): a.smooth(q([(hx+e*4.4,hy+.2),(hx+e*3.2,hy+1.4),(hx+e*2,hy+.2)]),False).paint(None,'#2c1a18',1.1*s)
    a.ell(X(hx),Y(hy-1.4),.9*s,.7*s).paint('#d9686a')
def laundry(a,x0,x1,y,items,line=LS,sag=4):
    a.smooth([(x0,y),((x0+x1)/2,y+sag),(x1,y)],False).paint(None,line,.8)
    for u,k,c,s in items:
        x=x0+(x1-x0)*u; yy=y+sag*4*u*(1-u)
        if k=='shirt': q=[(-5,0),(-9,4),(-7,7),(-5,5.4),(-5,15),(5,15),(5,5.4),(7,7),(9,4),(5,0),(0,2)]
        elif k=='pants': q=[(-4.5,0),(4.5,0),(5,16),(1,16),(0,5),(-1,16),(-5,16)]
        else: q=[(-7,0),(7,0),(7,13),(-7,13)]
        a.smooth([(x+p*s,yy+r*s) for p,r in q],True,.04).paint(lin(x-8*s,0,x+8*s,0,(0,lt(c,.3)),(1,dk(c,.1))),line,.8); 
        if k=='towel': a.line((x-7*s,yy+10*s),(x+7*s,yy+10*s)).paint(None,'#ffffff',1.2,.7)
def pot_plant(a,x,y,w,kind='bush',c='#c9714a',seed=1,line=LS):
    r=random.Random(seed); h=w*.95; a.poly([(x-w*.62,y-h),(x+w*.62,y-h),(x+w*.45,y),(x-w*.45,y)]).paint(lin(x-w*.6,0,x+w*.6,0,(0,lt(c,.3)),(1,dk(c,.24))),line,.9); a.rrect(x-w*.7,y-h-2,w*1.4,w*.26,1).paint(lt(c,.12),line,.8); t=y-h
    if kind=='bush': canopy(a,[(x-w*.45,t-w*.5,w*.62),(x+w*.5,t-w*.55,w*.6),(x,t-w*1.0,w*.72)],seed=seed,line=line,flecks=.6)
    elif kind=='flower': canopy(a,[(x-w*.4,t-w*.45,w*.6),(x+w*.45,t-w*.5,w*.6),(x,t-w*.85,w*.65)],seed=seed,line=line,flecks=.3); [ball(a,x+r.uniform(-w*.85,w*.85),t-r.uniform(w*.2,w*1.35),w*.17,None,r.choice(('#e8548c','#f27fae')),0,line,.4,.3,.2) for _ in range(13)]
    else:
        for i in range(9): q=-1.2+i*.3; l=w*2.1*(1-.25*abs(q)); a.smooth([(x-1.4,t),(x+math.sin(q)*l*.6-1.2,t-l*.62*math.cos(q*.7)),(x+math.sin(q)*l,t-l*.8*math.cos(q)),(x+math.sin(q)*l*.6+1.6,t-l*.5*math.cos(q*.7)),(x+1.4,t)],True,.12).paint('#6fa54c' if i%2 else '#8abf5c',line,.7)
def lamp(a,x,y,s=1,c='#4f8a78',cord=20,on=1,line=LS):
    """hanging market lamp, cone shade, bulb at y"""
    a.line((x,y-8*s),(x,y-8*s-cord)).paint(None,line,.9); a.poly([(x-9*s,y-1*s),(x-2.4*s,y-9*s),(x+2.4*s,y-9*s),(x+9*s,y-1*s)]).paint(lin(x-9*s,0,x+9*s,0,(0,lt(c,.35)),(1,dk(c,.2))),line,.9); a.ell(x,y+.4*s,4*s,3.6*s).paint('#fff3bf','#c98a34',.8)
def lanterns(a,pts,s=.5):
    for i,(x,y,k) in enumerate(pts): im=spr('lantern_'+k); paste(a,im,x,y,40*s,ay=0)
