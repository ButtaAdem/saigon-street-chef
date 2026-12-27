"""Kitchen gear in three levels, painted new. Same foot point and same working spots for every level of one thing.
Everything is painted in world coordinates (where it stands in the stall), so 'at' in the json is simply where the anchor goes."""
from lib import *; from props import *
def W_(x0,y0,x1,y1,k=4): a=Art(x1-x0,y1-y0,k); a.x0,a.y0=x0,y0; a.c.translate(-x0,-y0); return a
def keep(name,a,at,**k): save(name,a.np(),a.w,px_anchor=(at[0]-a.x0,at[1]-a.y0),at=list(at),**k)
ST_=[(0,'#8d989d'),(.10,'#dfe6e8'),(.24,'#fbfdfd'),(.42,'#c3ccd0'),(.70,'#8f9aa0'),(.88,'#b9c3c7'),(1,'#76818a')]
CL_=[(0,'#a85a38'),(.12,'#d98558'),(.26,'#f0a878'),(.48,'#cf7446'),(.80,'#9c4c2e'),(1,'#7d3a26')]
def cyl(x0,x1,st=ST_): return lin(x0,0,x1,0,*st)
def under(a,x,y,rx,ry,al=.42):
    """contact shadow, falls a little to the right"""
    pool(a,x+5,y,rx*1.16,ry*1.5,'#3a1c22',al); pool(a,x+3,y,rx*1.02,ry*1.05,'#3a1c22',al)
def tube(a,p,w,c='#b4bfc4',line=L,lw=1.2,smooth=True):
    """bent rod: handles, wires"""
    f=(lambda:a.smooth(p,False)) if smooth else (lambda:a.line(*p)); f().paint(None,line,w+lw*2); f().paint(None,c,w); a.c.save(); a.c.translate(-w*.16,-w*.18); f().paint(None,lt(c,.7),w*.34,.9); a.c.restore()
def flame(a,x,y,s,seed=0):
    r=random.Random(seed); 
    for k,c in ((1,'#ff7a22'),(.68,'#ffb23a'),(.38,'#fff0a0')): h=s*k*1.5; w=s*k*.62; a.smooth([(x-w,y),(x-w*.7,y-h*.45),(x-w*.15,y-h*(.72)),(x+w*.1,y-h),(x+w*.5,y-h*.5),(x+w,y)],True,.14).paint(c,a=.92)
# ---------------------------------------------------------------- pho pots
PX,PY,RX,RY=222.5,485,93,43     # rim
def broth(a,cx=PX,cy=497,rx=82,ry=33,c=('#f3c873','#dd9f47','#b4752c'),seed=1,bits=True):
    a.ell(cx,cy,rx,ry).paint(rad(cx-rx*.2,cy-ry*.2,rx*1.1,(0,c[0]),(.6,c[1]),(1,c[2])),'#7d4a20',.9); a.save(); a.ell(cx,cy,rx,ry).clip(); r=random.Random(seed)
    for q,al in ((.86,.35),(.62,.4),(.36,.4)): a.ell(cx,cy+1,rx*q,ry*q,0,r.uniform(2.6,3.2),r.uniform(5.2,6)).paint(None,'#ffe6ae',1.6,al)
    for _ in range(24): t=r.uniform(0,P2); d=math.sqrt(r.random())*.92; X,Y=cx+math.cos(t)*rx*d,cy+math.sin(t)*ry*d; q=r.uniform(1.6,4.6); a.ell(X,Y,q,q*.5).paint('#ffe2a0','#c98a3a',.5,.75); a.ell(X-q*.3,Y-q*.16,q*.34,q*.15).paint('#ffffff',a=.9)
    if bits:
        for x,y in ((-.46,.42),(-.12,.62),(.20,.72),(-.70,.0),(.55,.55),(-.22,-.62),(-.02,-.3)): X,Y=cx+x*rx,cy+y*ry; a.ell(X,Y,3,1.8,x*3).paint('#8fcf52','#3f7a2a',.8); a.ell(X,Y,1.3,.7,x*3).paint('#e6f6b4')
        for x,y in ((-.30,.10),(.02,.44)):   # star anise
            X,Y=cx+x*rx,cy+y*ry; [a.ell(X+math.cos(t)*4,Y+math.sin(t)*2.2,3.1,1.3,t*.8).paint('#7a4322','#3a1c10',.7) for t in np.linspace(0,P2,9)[:-1]]; a.ell(X,Y,1.4,.9).paint('#a8683a')
    a.ell(cx-rx*.42,cy-ry*.58,rx*.30,ry*.10,-.08).paint('#ffffff',a=.55); a.restore()
def ladle(a):
    tube(a,[(136,429),(136,420),(143,416),(150,421),(158,447),(167,476),(173,489)],5,'#c3ccd0'); a.ell(184.5,496,21,10.4).paint(cyl(163,206),L,1.3); a.ell(184.5,494.6,16.6,7).paint(rad(180,492,18,(0,'#ffdf98'),(1,'#d99a45')),'#6a4a30',.9); a.ell(178,492.4,5.4,1.6,-.1).paint('#ffffff',a=.8)
def noodle_basket(a):
    """wire basket at the game's noodle spot (262,487)"""
    cx,cy,rx,ry=260.5,482,33.4,14.2; a.c.new_path(); a.c.move_to(cx-rx,cy); a.c.curve_to(cx-rx*.92,cy+21,cx-rx*.62,cy+31,cx,cy+32); a.c.curve_to(cx+rx*.62,cy+31,cx+rx*.92,cy+21,cx+rx,cy); a.c.close_path(); P=a.c.copy_path(); a.paint('#8d7a58',a=.42); a.save(); a.c.append_path(P); a.c.clip()
    for i in range(-9,10): a.line((cx+i*8-20,cy-6),(cx+i*8+20,cy+36)).paint(None,'#4d4a48',1,.85); a.line((cx+i*8+20,cy-6),(cx+i*8-20,cy+36)).paint(None,'#4d4a48',1,.85); 
    for i in range(-9,10): a.line((cx+i*8-20.6,cy-6.4),(cx+i*8+19.4,cy+35.6)).paint(None,'#f1f4f4',.5,.8)
    a.ell(cx,cy+35,rx,9).paint('#dd9f47',a=.75); a.restore(); a.c.append_path(P); a.paint(None,L,1.1)
    a.ell(cx,cy,rx,ry).paint(rad(cx-8,cy-3,rx,(0,'#c9ae7c'),(1,'#9b7f54')),L,5); a.ell(cx,cy,rx,ry).paint(None,'#cfd7da',2.6); a.ell(cx,cy,rx,ry,0,math.pi*1.05,math.pi*1.75).paint(None,'#ffffff',1.2); a.save(); a.ell(cx,cy,rx-2,ry-1.8).clip()
    for i in range(-9,10): a.line((cx+i*7-14,cy-16),(cx+i*7+14,cy+16)).paint(None,'#5a5450',.8,.6); a.line((cx+i*7+14,cy-16),(cx+i*7-14,cy+16)).paint(None,'#5a5450',.8,.6)
    a.restore(); tube(a,[(285,489),(291,466),(296,452)],3.2,'#c3ccd0'); tube(a,[(291,473),(297,461),(299,452)],2.4,'#c3ccd0'); q=[(291.4,456),(290.6,450),(296,432),(302.4,410),(306,404.4),(311,405),(312.8,410),(309,428),(302.6,451),(299.6,457)]; a.smooth(q,True,.10).paint(lin(292,425,309,431,(0,'#d9955a'),(.5,'#b9713c'),(1,'#8a4c26')),L,1.3); a.smooth([(296.6,448),(302,428),(307,410)],False).paint(None,'#f6c48e',1.6,.8); a.ell(306.6,410.4,1.6).paint('#5a3018')
def ground(a,q):   # shadow under a stove
    s=Art(a.w,a.h,2); s.c.translate(-a.x0,-a.y0); s.poly(q).paint('#fff'); im=blurred(s.np(),7,'#3a1c22'); paste(a,im,a.x0+a.w/2+3,a.y0+a.h/2+4,a.w,al=.42)
def hob(a,kind=2):
    """steel gas hob, clear of the noodle bowl"""
    q=[(146,508),(350,506),(357,511),(310,600),(303,604),(101,599),(95,592)]; ground(a,q); a.smooth([(x,y+3.4) for x,y in q],True,.04).paint('#7a858b',L,1.4); a.smooth(q,True,.04).paint(lin(100,510,320,600,(0,'#dce3e5'),(.5,'#b2bcc1'),(1,'#98a3a9')),L,1.4); i=[(152,513),(341,511.5),(298,596),(112,592)]; a.smooth(i,True,.03).paint(lin(110,515,310,598,(0,'#6d777d'),(1,'#4f585e')),L,1)
def lid(a,c=ST_,glass=False,knob=None):
    """the pot's lid on the left"""
    cx,cy,rx,ry=42,555.6,51,31.4; pool(a,cx+4,cy+20,rx*1.1,20,'#3a1c22',.5); a.ell(cx,cy+3,rx,ry).paint(dk(c[4][1],.25),L,1.4); a.ell(cx,cy,rx,ry).paint(cyl(cx-rx,cx+rx,c) if not glass else lin(0,525,0,588,(0,'#dff0f3'),(1,'#a9c6cf')),L,1.4); a.ell(cx-2,cy-2.4,rx-6,ry-5).paint(rad(cx-14,cy-14,rx*1.1,(0,lt(c[2][1],.3)),(.55,c[3][1]),(1,c[4][1])) if not glass else rad(cx-14,cy-14,rx*1.1,(0,'#ffffff'),(.5,'#d3e8ed'),(1,'#9fbfca')),dk(c[4][1],.2),.9)
    a.ell(cx-16,cy-14,16,5.4,-.42).paint('#ffffff',a=.75); k=knob or c[3][1]; tube(a,[(20,553),(21,540),(29,533),(38,531),(43,537)],5,k)
def body(a,st,bot=594,bulge=0,rimc=None,liq=True,inner=None):
    """pot body, thick rim, inside wall"""
    c=a.c; b=bulge; c.new_path(); c.move_to(PX-RX+2,PY); c.curve_to(PX-RX+3-b*1.3,PY+36,PX-RX+4-b,bot-46,PX-RX*.90,bot-30); c.curve_to(PX-RX*.72,bot-8,PX-RX*.36,bot,PX,bot); c.curve_to(PX+RX*.36,bot,PX+RX*.72,bot-8,PX+RX*.90,bot-30); c.curve_to(PX+RX-4+b,bot-46,PX+RX-3+b*1.3,PY+36,PX+RX-2,PY); c.close_path(); P=c.copy_path(); a.paint(cyl(PX-RX-b,PX+RX+b,st),L,1.5); a.P=P
    a.save(); c.append_path(P); c.clip(); a.poly([(PX-RX-20,bot-42),(PX+RX+20,bot-42),(PX+RX+20,bot+4),(PX-RX-20,bot+4)]).paint(lin(0,bot-42,0,bot+2,(0,'#2a1a28',0),(1,'#2a1a28',.38))); a.ell(PX,PY+6,RX,RY+3).paint(None,'#2a1a28',5,.22); a.restore()
    a.ell(PX,PY,RX,RY).paint(cyl(PX-RX,PX+RX,rimc or st),L,1.5); a.ell(PX,PY,RX-6,RY-4.6).paint(inner or lin(0,PY-40,0,PY+30,(0,'#7f8a90'),(.5,'#b9c3c7'),(1,'#dfe5e7')),L,1.1)
def rim_front(a,st):
    """front of the rim once more, over the broth"""
    a.ell(PX,PY,RX-3,RY-2.3,0,.12,math.pi-.12).paint(None,lt(st[2][1],.4),3.4,.75); a.ell(PX,PY,RX-3,RY-2.3,0,math.pi*.62,math.pi*.86).paint(None,'#ffffff',3,.95)
def handles(a,c):
    tube(a,[(134,480),(122,479),(113,488),(106.5,500),(110,506),(122,511),(133,515),(135,526)],7,c); tube(a,[(312,484),(326,483),(336,484.5),(336,492),(328,506),(316,512),(306,517),(303,528)],7,c)
def pots():
    # 1: clay pot on a clay charcoal stove
    a=W_(-4,392,368,612); q=[(130,560),(316,560),(326,582),(312,600),(222,606),(132,600),(119,582)]; ground(a,q)
    a.smooth([(122,560),(322,560),(318,586),(300,602),(222,607),(144,602),(126,586)],True,.09).paint(cyl(120,324,[(0,'#8a5238'),(.14,'#c98a62'),(.3,'#e0a77e'),(.6,'#b8734c'),(1,'#7a4229')]),L,1.5); a.ell(222.5,563,100,24).paint('#5a2c1e',L,1.3); a.save(); a.ell(222.5,564,95,21).clip(); pool(a,222,574,100,24,'#ff8a2a',.95); r=random.Random(4)
    for i in range(17): x=132+i*11.4; coal(a,x,577+8*math.sin((x-222)/95*1.6+1.57)-2,8.5,i,True)
    a.restore(); a.rrect(203,580,40,17,7).paint('#2a1210',L,1.2); pool(a,223,592,22,10,'#ff8a2a',.95); [a.smooth([(x,574),(x+2,566)],False).paint(None,'#e8b48e',1.4,.6) for x in ()]
    for x,s in ((139,1),(306,1)): flame(a,x,572,9,int(x))
    body(a,CL_,586,7,None,inner=lin(0,PY-40,0,PY+30,(0,'#7a3d28'),(.5,'#b5673f'),(1,'#e09a6c'))); 
    a.save(); a.c.append_path(a.P); a.c.clip(); [a.ell(PX,PY+dy,RX+7,RY+4,0,.0,math.pi).paint(None,k,w,al) for dy,k,w,al in ((22,'#8a4329',1.6,.7),(24.4,'#f3b98c',1.1,.5),(30,'#8a4329',1.6,.7))]; a.smooth([(144,520),(141,542),(150,566)],False).paint(None,'#ffd9b4',7,.55); a.restore()
    for s in (-1,1): X=PX+s*(RX+2); a.smooth([(X-s*4,503),(X+s*12,498),(X+s*17,508),(X+s*11,519),(X-s*4,520)],True,.12).paint(CL_[3][1] if s<0 else CL_[4][1],L,1.4); a.ell(X+s*6.6,509,3.4,4.6).paint(dk(CL_[5][1],.2),L,.9)
    broth(a); ladle(a); noodle_basket(a); rim_front(a,CL_); lid(a,CL_); a.ell(35,533,9,6).paint(rad(32,530,10,(0,'#f0a878'),(1,'#9c4c2e')),L,1.2)
    keep('gear_pot_1',a,(222,602))
    # 2: steel pot on the gas hob, like the mockup
    a=W_(-4,392,368,612); hob(a); a.ell(222,566,104,33).paint('#2f363b',L,1.2); a.ell(222,565,97,29).paint(rad(222,570,100,(0,'#ff9a3a'),(.75,'#8a3a1c'),(1,'#2f363b')))
    for i,t in enumerate(np.linspace(.22,math.pi-.22,13)): X,Y=222+math.cos(t)*95,566+math.sin(t)*27; flame(a,X,Y+3,8.5,i)
    a.ell(119,585,12,6.4).paint('#3c4449',L,1.2); a.rrect(107,578,24,6.6,3).paint(cyl(107,131),L,1.1)
    handles(a,'#b4bfc4'); body(a,ST_); a.save(); a.c.append_path(a.P); a.c.clip(); pool(a,142,578,26,30,'#ff9a3a',.75); pool(a,304,578,26,30,'#ff9a3a',.75); a.smooth([(152,524),(152,560),(158,580)],False).paint(None,'#ffffff',9,.6); a.smooth([(168,530),(168,566)],False).paint(None,'#ffffff',3,.45); a.restore()
    broth(a); ladle(a); noodle_basket(a); rim_front(a,ST_); lid(a)
    keep('gear_pot_2',a,(222,602))
    # 3: electric double cauldron
    a=W_(-4,392,368,612); q=[(104,556),(341,556),(348,566),(342,598),(334,604),(110,604),(102,598),(97,566)]; ground(a,q); a.smooth([(99,566),(346,566),(341,603),(104,603)],True,.05).paint(lin(0,560,0,604,(0,'#e9595a'),(.5,'#cf3f45'),(1,'#9c2a35')),L,1.5); a.ell(222.5,566,122,25).paint(lin(100,0,345,0,(0,'#f7f9f9'),(.5,'#c3ccd0'),(1,'#8f9aa0')),L,1.4); a.line((108,597),(338,597)).paint(None,'#f6cf73',1.6)
    a.rrect(190,575.5,65,19,4).paint('#1f2a30',L,1.3); [a.rrect(196+i*8,580,5.4,10,1).paint('#6ff0c0') for i in (0,1,2)]; a.ell(228,585,2.6).paint('#6ff0c0'); a.ell(240,585,4.4).paint('#ff5a50','#5a1a1a',.8); a.ell(239,583.6,1.4).paint('#fff')
    for x in (128,152,176,270,294,318): a.ell(x,585,7.6).paint(rad(x-2,582,10,(0,'#ffffff'),(1,'#9aa5ab')),L,1.2); a.line((x,585),(x+(3.4 if x<222 else -3),580)).paint(None,L,1.6)
    G_=[(0,'#9aa4aa'),(.10,'#eef2f3'),(.24,'#ffffff'),(.42,'#cfd7da'),(.70,'#9ca7ad'),(.88,'#c8d1d4'),(1,'#838e96')]
    handles(a,'#3a4046'); body(a,G_,582); a.save(); a.c.append_path(a.P); a.c.clip(); [a.ell(PX,PY+dy,RX+3,RY+2,0,0,math.pi).paint(None,k,w) for dy,k,w in ((14,'#8a5a1c',5.4),(14,'#f2c454',3.6),(13,'#fff0b0',1))]; a.smooth([(152,532),(152,556),(157,572)],False).paint(None,'#ffffff',9,.7)
    for x,t in ((196,2.4),(250,.8)): Y=545; a.ell(x,Y,13).paint('#fffdf6',L,1.4); a.ell(x,Y,10.4,None,0,math.pi*.8,math.pi*1.4).paint(None,'#7fbf45',2.4); a.ell(x,Y,10.4,None,0,math.pi*1.4,math.pi*2.0).paint(None,'#f0a03a',2.4); a.line((x,Y),(x+math.cos(-t)*8.4,Y+math.sin(-t)*8.4)).paint(None,'#d43a35',1.8); a.ell(x,Y,1.8).paint(L)
    a.restore(); a.save(); a.ell(PX,PY,RX-6,RY-4.6).clip(); broth(a,PX,497,83,34); a.poly([(222,440),(300,440),(320,530),(226,532)]).paint(lin(222,450,310,530,(0,'#e9e3cc'),(1,'#cfc6a4')),a=1); r=random.Random(3); [a.ell(r.uniform(232,300),r.uniform(470,524),r.uniform(1.4,3.4),r.uniform(.8,1.8)).paint('#ffffff','#a8a080',.5,.85) for _ in range(22)]; a.restore(); a.save(); a.ell(PX,PY,RX-6,RY-4.6).clip(); a.poly([(219,440),(225,440),(229,532),(220,532)]).paint(cyl(218,230),L,1.3); a.restore()
    ladle(a); noodle_basket(a); rim_front(a,G_); a.ell(PX,PY,RX-6,RY-4.6).paint(None,L,1.1); noodle_basket(a); ladle(a); lid(a,G_,True,'#3a4046')
    keep('gear_pot_3',a,(222,602))
# ---------------------------------------------------------------- grills
def coal(a,x,y,s,seed=0,hot=False):
    r=random.Random(seed); n=6; ph=r.random(); p=[(x+math.cos(ph+i*P2/n)*s*r.uniform(.86,1.05),y+math.sin(ph+i*P2/n)*s*.66*r.uniform(.86,1.05)) for i in range(n)]; a.smooth(p,True,.09).paint('#46302c' if hot else '#4b4348','#160c0a',1); a.smooth([(q*.6+x*.4-1,w*.5+(y-s*.3)*.5) for q,w in p],True,.1).paint('#6d4a40' if hot else '#6d646a')
    if hot: a.smooth([(x-s*.7,y+s*.32),(x,y+s*.58),(x+s*.7,y+s*.32)],False).paint(None,'#ff9a3a',1.3,.9); a.ell(x+s*.2,y-s*.1,s*.3,s*.16,.3).paint('#ff7a2a',a=.6)
def embers(a,q,y0,y1,x0,x1,seed=4,rows=6):
    """bed of coals in a quad"""
    r=random.Random(seed); a.save(); a.poly(q).clip(); a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).paint(lin(0,y0,0,y1,(0,'#54281e'),(.4,'#a33f1c'),(1,'#e8762a'))); [pool(a,r.uniform(x0+20,x1-20),r.uniform(y0+10,y1-8),44,26,'#ffc84a',.8) for _ in range(8)]
    for j in range(rows):
        v=j/(rows-1); y=y0+4+(y1-y0-6)*v**1.1; s=7.5+6*v; x=x0+r.uniform(0,8)
        while x<x1:
            if r.random()<.80: coal(a,x+r.uniform(-1,1),y+r.uniform(-1.5,1.5),s*r.uniform(.8,1.05),r.random(),True)
            x+=s*r.uniform(1.5,1.9)
    [pool(a,r.uniform(x0+14,x1-14),r.uniform(y0+14,y1-6),18,10,'#ffe08a',.55) for _ in range(9)]; [a.ell(r.uniform(x0,x1),r.uniform(y0,y1),r.uniform(.6,1.3)).paint('#fff0a8') for _ in range(30)]; a.poly([(x0,y0),(x1,y0),(x1,y0+16),(x0,y0+16)]).paint(lin(0,y0,0,y0+16,(0,'#1c0f10',.7),(1,'#1c0f10',0))); a.restore()
def bars(a,q,n,w=2.1,c='#a9a4a6',cross=()):
    """grate that follows a quad tl,tr,br,bl"""
    tl,tr_,br,bl=[np.array(p,float) for p in q]; a.save(); a.poly(q).clip()
    def bar(p,q_,w): a.line(p,q_).paint(None,(.09,.06,.06),w+1.8); a.line(p,q_).paint(None,c,w); a.line((p[0]-w*.24,p[1]-w*.1),(q_[0]-w*.24,q_[1]-w*.1)).paint(None,'#ffffff',w*.36,.85)
    for v in cross: bar(tuple(tl*(1-v)+bl*v),tuple(tr_*(1-v)+br*v),w*.85)
    for i in range(1,n): u=i/n; bar(tuple(tl*(1-u)+tr_*u),tuple(bl*(1-u)+br*u),w)
    a.restore()
def bricks(a,q,seed=1,row=9.4,bw=27,c='#b5604a'):
    r=random.Random(seed); xs=[p[0] for p in q]; ys=[p[1] for p in q]; a.poly(q).paint('#e0c9ae'); a.save(); a.poly(q).clip(); y=min(ys); j=0
    while y<max(ys):
        x=min(xs)-(j%2)*bw/2
        while x<max(xs): k=mix(c,r.choice(('#d08564','#9f4d3c','#c46f52')),r.random()); a.rrect(x+.7,y+.7,bw-1.4,row-1.4,1.5).paint(k,'#7a3a2c',.5); a.line((x+2.6,y+2.4),(x+bw-3,y+2.4)).paint(None,'#f3bfa0',.9,.5); x+=bw
        y+=row; j+=1
    a.restore(); a.poly(q).paint(None,L,1.4)
GA=(574.5,616)
def grills():
    # 1: tin tray with coals and a small wire grate, two spots
    a=W_(438,430,714,757); q=[(506,524),(668,524),(690,590),(486,590)]; ground(a,[(486,528),(690,528),(706,606),(474,606)])
    for x0,y0,x1,y1 in ((512,520,502,534),(664,520,674,534),(482,586,470,606),(694,586,706,606)): tube(a,[(x0,y0),(x1,y1)],3.4,'#8f9aa0',smooth=False)
    a.poly([(494,533),(680,533),(697,594),(690,606),(484,606),(478,594)]).paint(lin(0,533,0,606,(0,'#7d888e'),(.75,'#a9b4b9'),(.8,'#e3e9ea'),(1,'#8e999f')),L,1.5); embers(a,[(502,538),(672,538),(686,590),(489,590)],536,592,484,692,7,5)
    g=[(500,519),(674,519),(698,592),(476,592)]; bars(a,g,17,1.7,'#b9b6b8',(.0,.33,.66,1)); tube(a,[g[0],g[1],g[2],g[3],g[0]],2.6,'#c9c6c8',smooth=False,lw=1.1)
    for s,x0,x1 in ((1,698,708),(-1,476,466)): pass
    keep('gear_grill_1',a,GA,spots=[[534,556],[640,556]])
    # 2: brick grill, fire below
    a=W_(438,430,714,757); out_=[(486,497),(696,497),(709,619),(441,619)]; bricks(a,out_,3,10,26); a.poly([(441,612),(709,612),(710,621),(440,621)]).paint(lin(0,612,0,621,(0,'#c97a5c'),(1,'#8f4636')),L,1.3); inn=[(500,508),(682,508),(692,604),(459,604)]; a.poly([(497,505.5),(685,505.5),(695.5,607),(455.5,607)]).paint('#4d5256',L,1.4); a.line((498,506.6),(684,506.6)).paint(None,'#aab4b8',1.1,.8); embers(a,inn,508,606,455,696,4,7); bars(a,inn,18,2.1,'#a29da0',(.02,.48,.98)); a.poly(inn).paint(None,L,1.3)
    b=[(447,692),(705,692),(705,760),(447,760)]; bricks(a,b,5,12,33); a.poly([(447,692),(705,692),(705,700),(447,700)]).paint(lin(0,692,0,701,(0,'#2a1410',.5),(1,'#2a1410',0))); a.c.new_path(); a.c.move_to(496,760); a.c.line_to(496,722); a.c.curve_to(498,698,654,698,656,722); a.c.line_to(656,760); a.c.close_path(); P=a.c.copy_path(); a.paint(lin(0,700,0,757,(0,'#3a1512'),(1,'#a8421c')),L,1.5); a.save(); a.c.append_path(P); a.c.clip(); pool(a,576,752,90,46,'#ffb23a',.95); [flame(a,x,756,s,int(x)) for x,s in ((522,15),(548,21),(578,25),(606,20),(632,15))]; [coal(a,x,754,12,x,True) for x in range(504,656,17)]; a.restore()
    keep('gear_grill_2',a,GA,spots=[[512,556],[562,556],[612,556],[660,556]])
    # 3: steel grill with a lid
    a=W_(438,430,714,757); ground(a,[(484,520),(700,520),(712,620),(438,620)])
    c=a.c; c.new_path(); c.move_to(484,505); c.curve_to(480,474,494,463,520,462); c.line_to(662,462); c.curve_to(688,463,702,474,698,505); c.close_path(); a.paint(lin(0,462,0,505,(0,'#d9dfe1'),(.3,'#a5b0b6'),(1,'#6f7a81')),L,1.5); c.new_path(); c.move_to(493,503); c.curve_to(490,481,500,471,522,470.5); c.line_to(660,470.5); c.curve_to(682,471,692,481,689,503); c.close_path(); a.paint(lin(0,470,0,503,(0,'#4f585e'),(1,'#7f8a90')),L,1); a.poly([(506,476),(560,474),(548,500),(498,500)]).paint('#ffffff',a=.18); tube(a,[(538,464),(538,457),(645,457),(645,464)],4.4,'#3a4046',smooth=False)
    fr=[(484,501),(698,501),(711,611),(438.8,611)]; a.poly(fr).paint(lin(440,500,710,610,(0,'#fbfdfd'),(.3,'#cfd7da'),(.6,'#eef2f2'),(1,'#a9b4b9')),L,1.5); a.poly([(438.8,611),(711,611),(712,622),(438,622)]).paint(lin(0,611,0,622,(0,'#e9595a'),(1,'#a82f38')),L,1.4); inn=[(501,509),(681,509),(690,600),(461,600)]; embers(a,inn,509,602,458,694,11,7)
    for i in range(4):   # clean burner lines under the coals
        pass
    bars(a,inn,22,2.5,'#c9ced1',(.5,)); a.poly(inn).paint(None,L,1.4)
    for x in (470,500,650,680): a.ell(x,616.4,4.6).paint(rad(x-1.4,615,6,(0,'#ffffff'),(1,'#8f9aa0')),L,1.1); a.line((x,616.4),(x+1.6,613)).paint(None,L,1.1)
    a.poly([(447,692),(705,692),(705,760),(447,760)]).paint(lin(447,0,705,0,(0,'#dfe5e7'),(.3,'#f6f9f9'),(.6,'#b9c3c7'),(1,'#98a3a9')),L,1.4); a.poly([(447,692),(705,692),(705,700),(447,700)]).paint(lin(0,692,0,701,(0,'#2a1a28',.45),(1,'#2a1a28',0)))
    for x0,x1,hx in ((456,573,560),(579,696,592)): a.rrect(x0,703,x1-x0,64,4).paint(lin(x0,700,x1,760,(0,'#d9dfe1'),(1,'#a5b0b6')),L,1.2); a.line((x0+4,705.6),(x1-4,705.6)).paint(None,'#ffffff',1.1,.9); tube(a,[(hx,716),(hx,740)],4,'#e9595a',smooth=False)
    keep('gear_grill_3',a,GA,spots=[[512,556],[562,556],[612,556],[660,556]])
# ---------------------------------------------------------------- bread ovens
OA=(770,645)
def bread(a,x,y,w,rot=-.10,c='#eda44a'):
    """little baguette"""
    h=w*.34; cc=a.c; cc.save(); cc.translate(x,y); cc.rotate(rot); a.smooth([(-w/2,0),(-w*.36,-h*.42),(0,-h*.54),(w*.36,-h*.42),(w/2,0),(w*.36,h*.40),(0,h*.48),(-w*.36,h*.40)],True,.15).paint(lin(0,-h*.5,0,h*.5,(0,lt(c,.38)),(.45,c),(1,'#b8671f')),L,1.1)
    for u in (-.26,-.04,.18): a.smooth([(u*w-2,h*.12),(u*w+1,-h*.10),(u*w+5,-h*.34)],False).paint(None,'#a85a1c',1.5,.8); a.smooth([(u*w-3.2,h*.10),(u*w-.2,-h*.12),(u*w+3.8,-h*.36)],False).paint(None,'#fff0c4',1,.8)
    a.ell(-w*.22,-h*.30,w*.12,h*.07,-.1).paint('#ffffff',a=.8); cc.restore()
def window(a,x0,y0,x1,y1,glowc='#ffb04a',r=3):
    a.rrect(x0,y0,x1-x0,y1-y0,r).paint(lin(0,y0,0,y1,(0,'#4a2418'),(1,'#8a4420')),L,1.3); a.save(); a.rrect(x0,y0,x1-x0,y1-y0,r).clip(); pool(a,(x0+x1)/2,y0+2,(x1-x0)*.6,(y1-y0)*.9,glowc,.95); a.restore()
def ovens():
    # 1: wooden bread box with a striped cloth roof and a pan of coals
    a=W_(706,538,846,664); ground(a,[(730,626),(812,626),(818,648),(726,648)]); a.poly([(728,590),(812,590),(812,642),(728,642)]).paint(lin(728,0,812,0,(0,'#d9a467'),(.5,'#c0854a'),(1,'#935f32')),L,1.4); [a.line((728,y),(812,y)).paint(None,'#7a4a26',1,.7) for y in (632,)]
    window(a,740,588,800,627); a.line((741,624),(799,624)).paint(None,'#3a1c12',2.4); [a.line((x,614),(x,627)).paint(None,'#c9a27a',1,.0) for x in (750,)]
    for x in (731.5,808.5): seg(a,(x,560),(x,642),4,'#b87c42',lw=1.1)
    a.c.save(); awn(a,722,818,556,17,('#e2574c','#fff3dc'),9,7,line=L,lw=1.3,val=8); a.c.restore(); a.rrect(727,641,86,5.6,2).paint('#8a5a30',L,1.3)
    keep('gear_oven_1',a,OA,window=[770,607])
    # 2: steel toaster oven, bread on top
    a=W_(706,538,846,664); ground(a,[(728,628),(816,628),(822,648),(724,648)]); a.poly([(806,574),(822,568),(822,634),(806,644)]).paint(lin(806,0,822,0,(0,'#7f8a90'),(1,'#a3aeb3')),L,1.3); a.poly([(724,574),(740,566),(822,566),(806,574)]).paint(lin(0,565,0,576,(0,'#f6f9f9'),(1,'#c9d2d5')),L,1.3); a.rrect(723,574,84,70,3).paint(lin(723,574,807,644,(0,'#eef2f3'),(.5,'#c0cace'),(1,'#98a3a9')),L,1.4); window(a,741,583,801,634); [a.line((742,y),(800,y)).paint(None,'#e6c39a',1,.8) for y in (621,)]; bread(a,757,628,26,0); bread(a,784,628,26,0); a.line((742,623),(800,623)).paint(None,'#3a1c12',1.6)
    a.poly([(743,585),(756,585),(746,622),(743,622)]).paint('#ffffff',a=.22); [ (a.ell(732,y,5).paint(rad(730.6,y-1.6,6,(0,'#ffffff'),(1,'#9aa5ab')),L,1.1),a.line((732,y),(733.6,y-3.4)).paint(None,L,1.2)) for y in (594,609)]; a.ell(732,623,2.4).paint('#ff5a50',L,.8); tube(a,[(746,579),(796,579)],2.8,'#e3e9ea',smooth=False); [a.rrect(x,643,9,5,1).paint('#3a4046',L,1) for x in (729,792)]; bread(a,760,563,52,-.10); bread(a,785,558,50,-.14)
    keep('gear_oven_2',a,OA,window=[770,607])
    # 3: rosy display oven with lights
    a=W_(706,530,846,664); ground(a,[(726,628),(820,628),(826,648),(722,648)]); a.poly([(808,570),(824,562),(824,634),(808,645)]).paint(lin(808,0,824,0,(0,'#a83a58'),(1,'#c95574')),L,1.3); a.poly([(720,570),(738,561),(824,561),(808,570)]).paint(lin(0,560,0,571,(0,'#ffd9e0'),(1,'#f39ab0')),L,1.3); a.rrect(719,570,90,75,6).paint(lin(719,570,809,645,(0,'#ff9db4'),(.4,'#f0708e'),(1,'#c9486a')),L,1.4); a.rrect(728,581,72,52,5).paint('#fff0f2',L,1.2); window(a,731.5,584,796.5,629,'#ffd98a',4); a.line((733,622),(795,622)).paint(None,'#fff0d8',1.6); [ (pool(a,x,587,9,8,'#fff6c8',1),a.ell(x,587,2).paint('#ffffff')) for x in (743,755,767,779,787)]; a.poly([(734,586),(750,586),(738,626),(734,626)]).paint('#ffffff',a=.30)
    [a.ell(x,639,2.6).paint(c,L,.8) for x,c in ((742,'#fff0a8'),(752,'#8ff0c8'),(762,'#ffffff'))]; a.rrect(774,636,22,5.6,2).paint('#3a2a40',L,1); a.line((777,638.8),(792,638.8)).paint(None,'#6ff0c0',1.4); [a.rrect(x,644,10,4.6,1.4).paint('#8a93a0',L,1) for x in (726,790)]
    a.rrect(745,541,50,22,9).paint('#ffe9ee',L,1.3); a.rrect(747.4,543.4,45.2,17.2,7).paint(None,'#ff7a9a',1.4); bread(a,770,552,38,-.12); [ (pool(a,x,y,6,6,'#fff0a0',.9),a.ell(x,y,1.8).paint('#fff6cf',L,.7)) for x,y in ((750,541.6),(770,540),(790,541.6))]
    keep('gear_oven_3',a,OA,window=[770,607])
# ---------------------------------------------------------------- coffee
CA=(1062,566)
def step(a,x0,x1,y,h,c='#c9955a',d=11):
    a.poly([(x0,y-d*.5),(x0+5,y-d),(x1,y-d),(x1+4,y-d*.5),(x1+4,y),(x0,y)]).paint(lin(0,y-d,0,y,(0,lt(c,.35)),(1,lt(c,.08))),L,1.2); a.poly([(x0,y),(x1+4,y),(x1+4,y+h),(x0,y+h)]).paint(lin(x0,0,x1,0,(0,c),(1,dk(c,.25))),L,1.2)
def coffees():
    # 1: a wooden coaster board and a tin of ground coffee
    a=W_(1012,416,1126,586); ground(a,[(1034,548),(1098,548),(1102,560),(1034,560)]); a.smooth([(1032,546),(1040,536),(1094,536),(1101,546),(1099,555),(1034,555)],True,.06).paint('#9c6636',L,1.3); a.smooth([(1032,544),(1040,535),(1094,535),(1101,544),(1096,551),(1036,551)],True,.06).paint(lin(1032,0,1101,0,(0,'#e3b27a'),(1,'#c48d50')),L,1.2); [a.line((1042+i*3,538+i*3.4),(1092+i*2,538+i*3.4)).paint(None,'#9c6636',.8,.6) for i in range(4)]; a.ell(1062,546,17,4.6).paint(None,'#8a5a30',1,.6)
    keep('gear_coffee_1',a,CA,glass=[[1062,548]],phin=1)
    # 2: bamboo steps for three
    a=W_(1012,416,1128,590); ground(a,[(1026,520),(1066,520),(1112,566),(1106,572),(1026,572)]); B='#dcae62'
    for x in (1027,1067): seg(a,(x,444),(x,512),3.6,B,lw=1.1)
    seg(a,(1024,449),(1070,449),4.2,B,lw=1.1); seg(a,(1024,462),(1070,462),3,B,lw=1); [a.line((x-2,y),(x+2,y)).paint(None,'#8a5a26',1) for x,y in ((1027,470),(1027,492),(1067,472),(1067,496))]
    step(a,1024,1066,516,52,B); step(a,1044,1086,540,30,B); step(a,1066,1107,563,8,B); [a.line((x,518),(x,566)).paint(None,'#9a6a30',.8,.7) for x in (1032,1040)]; [a.line((x,542),(x,568)).paint(None,'#9a6a30',.8,.7) for x in (1052,1060)]; [a.smooth([(x,y-7),(x+36,y-7)],False).paint(None,'#a8762f',.8,.7) for x,y in ((1028,516),(1048,540),(1070,563))]
    keep('gear_coffee_2',a,CA,glass=[[1046,514],[1066,538],[1088,561]],phin=1)
    # 3: chrome machine with three heads, glasses stand on its steps
    a=W_(1012,410,1128,590); ground(a,[(1028,520),(1066,520),(1114,566),(1108,574),(1028,574)]); step(a,1026,1068,516,53,'#aab5ba'); step(a,1046,1088,540,30,'#aab5ba'); step(a,1067,1108,563,8,'#aab5ba')
    a.poly([(1028,424),(1066,424),(1096,452),(1096,492),(1028,492)]).paint(lin(1028,0,1096,0,(0,'#fbfdfd'),(.35,'#cfd7da'),(1,'#8e999f')),L,1.4); a.poly([(1028,424),(1066,424),(1096,452),(1056,452)]).paint(lin(1028,424,1096,452,(0,'#e9595a'),(1,'#b93440')),L,1.3); a.poly([(1028,424),(1056,452),(1056,470),(1028,442)]).paint('#8f2a35',L,1.2)
    [a.ell(x,y,7,3.4,.4).paint('#fffaf0',L,.9) for x,y in ((1046,429),(1060,432),(1066,441),(1080,446))]; [a.ell(x,y,4,1.7,.4).paint('#d9c3a4',L,.5) for x,y in ((1046,428.4),(1060,431.4),(1066,440.4),(1080,445.4))]
    a.poly([(1060,458),(1093,458),(1093,470),(1060,470)]).paint('#1f2a30',L,1.1); [a.ell(x,464,2.2).paint(c) for x,c in ((1066,'#6ff0c0'),(1073,'#6ff0c0'),(1080,'#ffd060'),(1088,'#ff7a6a'))]
    for (x,y) in ((1046,514),(1066,538),(1088,561)):
        t=y-62; a.rrect(x-10,t,20,11,3).paint(cyl(x-10,x+10),L,1.2); a.rrect(x-12,t+10,24,7,2.4).paint('#3a4046',L,1.2); seg(a,(x+8,t+14),(x+19,t+19),4.4,'#5a3422',lw=1); a.poly([(x-4,t+17),(x+4,t+17),(x+2,t+22),(x-2,t+22)]).paint('#8f9aa0',L,1)
    keep('gear_coffee_3',a,CA,glass=[[1046,514],[1066,538],[1088,561]],phin=0)
# ---------------------------------------------------------------- the rest
def fan():
    x,y,R=1259,206,37; a=W_(1210,150,1310,262)
    a.poly([(x-16,y+22),(x+16,y+22),(x+18,y+42),(x-18,y+42)]).paint('#5a666c',L,1.4); a.rrect(x-19,y+34,38,13,4).paint(cyl(x-19,x+19),L,1.4); a.ell(x,y,R,R).paint(rad(x-8,y-10,R*1.2,(0,'#e8f4f8',.55),(1,'#a9c6d2',.55)),L,5.4); a.ell(x,y,R).paint(None,'#dfe6e8',2.8); [a.line((x,y),(x+math.cos(t)*R,y+math.sin(t)*R)).paint(None,'#7f8a90',1,.7) for t in np.linspace(0,P2,17)[:-1]]
    keep('gear_fan',a,(x,y)); b=Art(76,76,4)
    for i in range(3):
        c=b.c; c.save(); c.translate(38,38); c.rotate(i*P2/3); b.smooth([(-3,-2),(-15,-13),(-14,-28),(0,-33),(11,-25),(7,-10),(4,-2)],True,.14).paint(lin(-14,-20,12,-20,(0,'#c9f0f7'),(.5,'#7fcbe0'),(1,'#4a9dbd')),L,1.3); b.smooth([(-9,-14),(-9,-24),(-2,-29)],False).paint(None,'#ffffff',1.8,.75); c.restore()
    b.ell(38,38,7.4).paint(rad(36,36,9,(0,'#ffffff'),(1,'#8f9aa0')),L,1.3); save('gear_fan_blades',b,76,px_anchor=(38,38),at=[x,y]); a=W_(1210,150,1310,262)
    a.ell(x,y,R).paint(None,L,4.2); a.ell(x,y,R).paint(None,'#eef2f3',2.2); [a.smooth([(x+math.cos(t)*7,y+math.sin(t)*7),(x+math.cos(t+.16)*R*.6,y+math.sin(t+.16)*R*.6),(x+math.cos(t+.1)*R,y+math.sin(t+.1)*R)],False).paint(None,'#f4f7f7',1.3,.9) for t in np.linspace(0,P2,15)[:-1]]; a.ell(x,y,R*.62).paint(None,'#f4f7f7',1.1,.85); a.ell(x,y,7.6).paint(rad(x-2,y-2,9,(0,'#ff9a9a'),(1,'#d43f4a')),L,1.3); a.ell(x-2.4,y-2.6,2,1.4,-.5).paint('#fff'); a.ell(x,y,R,None,0,math.pi*1.05,math.pi*1.5).paint(None,'#ffffff',2.4,.95); keep('gear_fan_front',a,(x,y))
def cooler():
    """big tea jar with a tap; covers the jug completely"""
    a=W_(1168,410,1282,556); under(a,1224,544,44,7); 
    a.poly([(1184,520),(1264,520),(1266,548),(1182,548)]).paint(lin(1182,0,1266,0,(0,'#d9a467'),(.5,'#bd844c'),(1,'#8f5a2e')),L,1.5); [a.line((1183.6-i*.6,527+i*7),(1264.6+i*.6,527+i*7)).paint(None,'#7a4a26',1,.7) for i in (1,2)]; [a.ell(x,y,1.2).paint('#5a3018') for x in (1189,1259) for y in (531,543)]
    a.rrect(1180,514,88,11,3).paint(lin(1182,0,1266,0,(0,'#e3b27a'),(1,'#a87442')),L,1.4); b=[(1186,452),(1190,444),(1258,444),(1262,452),(1266,470),(1266,506),(1258,517),(1190,517),(1182,506),(1182,470)]; a.smooth(b,True,.08).paint('#dcecec',L,1.6); a.save(); a.smooth(b,True,.08).clip(); a.poly([(1176,458),(1272,458),(1272,520),(1176,520)]).paint(lin(1180,0,1268,0,(0,'#f0b45a'),(.3,'#e39a3a'),(1,'#a85f1e'))); a.ell(1224,458,43,6).paint('#ffd48a','#a8641f',.9); r=random.Random(5)
    for i in range(9):
        x,y,s,t=1192+r.random()*62,466+(i%3)*9+r.random()*5,8,r.uniform(-.6,.6); q=[(x+(u*math.cos(t)-v*math.sin(t))*s,y+(u*math.sin(t)+v*math.cos(t))*s*.85) for u,v in ((-.8,-.8),(.8,-.8),(.8,.8),(-.8,.8))]; a.smooth(q,True,.06).paint('#ffe9c0','#c98a3a',.9,.88); a.line(q[0],q[1]).paint(None,'#ffffff',1.4,.95)
    for x,y in ((1204,502),(1244,497)): a.ell(x,y,11,9,.2).paint('#ffe36a','#b87a1c',1); a.ell(x,y,8,6.4,.2).paint('#fff2a6'); [a.line((x,y),(x+math.cos(t)*8,y+math.sin(t)*6.4)).paint(None,'#e6b030',.9) for t in np.linspace(0,P2,8)[:-1]]
    a.smooth([(1192,456),(1189,480),(1192,508)],False).paint(None,'#ffffff',5.6,.75); a.smooth([(1202,458),(1200,480)],False).paint(None,'#ffffff',2.2,.6); a.restore(); a.smooth(b,True,.08).paint(None,L,1.6)
    a.rrect(1183,433,82,13,4).paint(cyl(1183,1265),L,1.5); a.ell(1224,433,36,6.4).paint(cyl(1188,1260),L,1.3); a.ell(1224,426,8,6).paint(rad(1221,423,10,(0,'#ff9a8a'),(1,'#c93a44')),L,1.3); a.ell(1221.6,423.6,2.4,1.6,-.5).paint('#fff')
    a.rrect(1217,503,14,9,2).paint(cyl(1217,1231),L,1.3); a.poly([(1219,511),(1229,511),(1228,523),(1220,523)]).paint(cyl(1218,1230),L,1.3); a.rrect(1214,497,20,6,2.6).paint('#e2574c',L,1.2); keep('gear_cooler',a,(1224,548))
def pickles():
    """tall box, heaped; covers the small tub"""
    a=W_(888,462,1000,552); box=[(902,496),(962,496),(984,534),(922,534)]; a.poly([(898,485),(965,485),(987,532),(985,541),(921,541),(917,536)]).paint(lin(900,0,986,0,(0,'#e3b27a'),(1,'#a87442')),L,1.5); a.poly([(918,532),(986,532),(985,541),(921,541)]).paint(lin(918,0,986,0,(0,'#c98f52'),(1,'#8f5a2e')),L,1.4); a.poly([(904,489),(961,489),(980,529),(923,529)]).paint('#8a5a30',L,1.1); r=random.Random(12)
    for i in range(210):
        u,v=r.uniform(-1,1),(i+r.random())/210; X=942+u*(23+v*5)+(v-.5)*17; Y=494+v*33-10*(1-u*u)*(1-abs(v-.4)*1.3); t=r.uniform(-1.2,1.2); l=r.uniform(5,9); p=[(X-math.cos(t)*l,Y-math.sin(t)*l*.6),(X+r.uniform(-2,2),Y+r.uniform(-2.6,2.6)),(X+math.cos(t)*l,Y+math.sin(t)*l*.6)]; a.smooth(p,False).paint(None,'#8a4a1c',3); a.smooth(p,False).paint(None,'#ff9440' if r.random()<.56 else '#fffaf0',2); 
        if i%4==0: a.line(p[0],p[1]).paint(None,'#ffffff',.6,.8)
    leafy_(a,948,494,5.6,.4); leafy_(a,930,503,5,-.5); tube(a,[(956,506),(966,486),(971,475)],3.4,'#c3ccd0'); keep('gear_dochua',a,(942,540))
def leafy_(a,x,y,r,rot=0,c=('#4f9a3c','#8fd063')):
    E=[]; S=[(-1.05,.80),(0,1.0),(1.05,.80)]
    for d,ln in S:
        t=rot-math.pi/2+d; cx,cy=x+math.cos(t)*r*.62*ln,y+math.sin(t)*r*.62*ln; E+=[(cx+math.cos(t+u)*r*.26,cy+math.sin(t+u)*r*.26,r*.27) for u in (-.95,0,.95)]+[(cx-math.cos(t)*r*.18,cy-math.sin(t)*r*.18,r*.24)]
    s0=(x-math.cos(rot-math.pi/2)*r*.55,y-math.sin(rot-math.pi/2)*r*.55); a.line((x,y),s0).paint(None,'#234a1c',2)
    for q in E: a.ell(*q).paint('#234a1c','#234a1c',1.5)
    a.line((x,y),s0).paint(None,c[1],.9); [a.ell(*q).paint(c[0]) for q in E]; [a.line((x,y),(x+math.cos(rot-math.pi/2+d)*r*.72*ln,y+math.sin(rot-math.pi/2+d)*r*.72*ln)).paint(None,c[1],max(.6,r*.1)) for d,ln in S]
def cane_press():
    """sugarcane press: two rollers, juice pan, wheel on the right. Stands where the jug is and covers it completely.
    Cane goes in from the left at 'feed', juice falls at 'spout'"""
    a=W_(1140,392,1300,562); ax,ay=1222,548; under(a,1226,547,52,7); X0,X1=1180,1268
    for i,(x,t,c) in enumerate(((1194,-5,'#9fb84e'),(1207,2,'#b9cc66'),(1220,-2,'#cfdc80'),(1233,5,'#a9c058'))): top=402+i%2*8; seg(a,(x,440),(x+t,top),7,c,lw=1.4); [a.line((x+t*u-4,440-(440-top)*u),(x+t*u+4,440-(440-top)*u-1)).paint(None,'#6d7f36',1.4) for u in (.62,.84)]; a.ell(x+t,top-1,3.6,2.2).paint('#f3f0c4',L,1.1)
    a.smooth([(1170,532),(1176,523),(1272,523),(1279,532),(1277,550),(1172,550)],True,.05).paint(lin(0,522,0,550,(0,'#7cc09a'),(1,'#3f8060')),L,1.6); a.line((1179,527),(1269,527)).paint(None,'#d9f5e2',1.7,.8); [a.ell(q,542,2.2).paint('#cfe6d8',L,.9) for q in (1181,1267)]
    a.smooth([(X0,526),(X0,433),(X0+7,424),(X1-7,424),(X1,433),(X1,526)],True,.05).paint(lin(X0,0,X1,0,(0,'#fbfdfd'),(.3,'#cfd7da'),(1,'#8a959b')),L,1.7); a.rrect(1190,441,62,58,4).paint('#2f3a3c',L,1.5); a.rrect(1192,428.5,64,8,2.6).paint(lin(0,428,0,437,(0,'#7cc09a'),(1,'#3f8060')),L,1.2)
    for y0 in (445,472): 
        a.rrect(1193,y0,56,22.5,4.6).paint(lin(0,y0,0,y0+22.5,(0,'#9aa5ab'),(.22,'#ffffff'),(.5,'#c0cace'),(1,'#59646a')),L,1.4); [a.line((x,y0+1.8),(x-2.6,y0+20.6)).paint(None,'#6d787e',1.2,.7) for x in range(1200,1249,7)]
    a.poly([(1158,465),(1190,465),(1190,474.6),(1158,474.6)]).paint(lin(0,465,0,475,(0,'#e9eec0'),(.4,'#b9cc66'),(1,'#7f963c')),L,1.3); a.line((1174,465),(1174,474.6)).paint(None,'#6d7f36',1.4); a.ell(1158,469.8,2.8,4.8).paint('#f3f0c4',L,1.2); a.poly([(1178,459),(1193,463),(1193,477),(1178,481)]).paint(cyl(1178,1196),L,1.3)
    a.poly([(1192,502),(1250,502),(1238,515),(1204,515)]).paint(cyl(1192,1250),L,1.4); a.poly([(1198,504),(1244,504),(1236,512),(1206,512)]).paint('#dbe86a','#7f8f2a',1); a.ell(1213,506.4,7,1.4).paint('#ffffff',a=.8); a.poly([(1213,514),(1229,514),(1227,526),(1215,526)]).paint(cyl(1213,1229),L,1.3); a.smooth([(X0+4.4,440),(X0+4,480),(X0+4.4,518)],False).paint(None,'#ffffff',2.8,.85); a.ell(1261,470,5.4,8).paint(rad(1259,467,10,(0,'#dfe6e8'),(1,'#6d787e')),L,1.4)
    keep('gear_cane',a,(ax,ay),wheel=[41,-78],feed=[-64,-78],spout=[-1,-20]); w=Art(68,68,4); c=34
    w.ell(c,c,28).paint(None,L,7.6); w.ell(c,c,28).paint(None,'#e2574c',5); w.ell(c,c,28,None,0,math.pi*1.0,math.pi*1.5).paint(None,'#ffb0a0',1.9,.9)
    for t in np.linspace(.4,.4+P2,6)[:-1]: seg(w,(c,c),(c+math.cos(t)*26,c+math.sin(t)*26),3.6,'#d9604a',lw=1.2)
    w.ell(c,c,7.6).paint(rad(c-2,c-2,10,(0,'#fff0b0'),(1,'#d99a35')),L,1.4); w.ell(c+19.6,c-19.6,5.4).paint('#5a3422',L,1.4); w.ell(c+18.2,c-21,1.7).paint('#e0a884'); save('gear_cane_wheel',w,68,px_anchor=(34,34))
def rice_pot():
    a=Art(124,118,4); a.x0=a.y0=0; cx=60; under(a,cx,106,46,7)
    a.smooth([(14,58),(16,92),(26,106),(94,106),(104,92),(106,58)],True,.07).paint(cyl(12,108,[(0,'#c94a4a'),(.12,'#f08078'),(.26,'#ffb3a8'),(.48,'#e2574c'),(.8,'#b0383e'),(1,'#8a2a35')]),L,1.5); a.rrect(42,80,36,15,6).paint('#fff8ea',L,1.2); a.ell(51,87.5,3.2).paint('#7fbf45',L,.8); a.rrect(58,85,15,5,2).paint('#5a3a3a'); [a.rrect(q,102,12,7,2).paint('#3a4046',L,1.1) for q in (24,84)]
    for s in (-1,1): a.smooth([(cx+s*46,66),(cx+s*56,66),(cx+s*56,76),(cx+s*46,76)],True,.1).paint('#3a4046',L,1.3)
    a.smooth([(20,46),(14,20),(40,6),(82,6),(108,20),(101,46)],True,.12).paint(lin(0,6,0,46,(0,'#f6f9f9'),(1,'#a5b0b6')),L,1.5); a.smooth([(27,46),(23,26),(43,14),(79,14),(99,26),(94,46)],True,.12).paint(lin(0,14,0,46,(0,'#8f9aa0'),(1,'#cfd7da')),L,1); a.ell(44,24,10,3.4,-.5).paint('#ffffff',a=.7); 
    a.ell(cx,58,47,15).paint(cyl(13,107),L,1.5); a.ell(cx,58.6,41,11.6).paint('#8f9aa0',L,1.1); fluffy(a,cx,57,38,15,3); a.save(); a.poly([(0,58),(124,58),(124,90),(0,90)]).clip(); a.ell(cx,58,44,13.4,0,.1,math.pi-.1).paint(None,L,5); a.ell(cx,58,44,13.4,0,.1,math.pi-.1).paint(None,'#e3e9ea',3); a.restore()
    seg(a,(82,54),(104,30),4.4,'#c98f52',lw=1.2); a.ell(79,56,8,5,-.7).paint('#dba868',L,1.2); save('gear_rice',a,124,px_anchor=(60,108))
def fluffy(a,cx,cy,rx,ry,seed=1,line='#8d7c66',grains=1):
    """heap of broken rice: soft mound, single grains, warm shadow"""
    r=random.Random(seed); p=[(cx+math.cos(t)*rx*(1+.05*math.sin(t*7+seed)),cy+math.sin(t)*ry*(1.0 if math.sin(t)>0 else 1.35)*(1+.04*math.sin(t*9))) for t in np.linspace(0,P2,30)[:-1]]
    a.smooth(p).paint(rad(cx-rx*.3,cy-ry*.7,rx*1.35,(0,'#ffffff'),(.6,'#fdf6e6'),(1,'#e0cfae')),line,1.2); a.save(); a.smooth(p).clip()
    for _ in range(int(rx*ry*.34*grains)):
        x,y=cx+r.uniform(-rx,rx),cy+r.uniform(-ry*1.35,ry); t=r.uniform(0,3.1); q=r.uniform(1.5,2.2); a.ell(x+.35,y+.5,q,q*.46,t).paint('#cdb88e',a=.7); a.ell(x,y,q,q*.46,t).paint('#ffffff' if r.random()<.75 else '#fbf0d6')
    a.restore(); a.smooth(p).paint(None,line,1.2)
if __name__=='__main__':
    which=sys.argv[1:] or ['pots','grills','ovens','coffees','fan','cooler','pickles','cane_press','rice_pot']
    for w in which: globals()[w](); print(w,flush=True)
