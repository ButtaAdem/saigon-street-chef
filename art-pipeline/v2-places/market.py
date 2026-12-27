"""The covered market, painted new with his lanterns, tables, tree and scooters. Out: assets/street-market-day.webp, street-market-night.webp"""
from place import *
from alley import desk
GOODS=['#e2574c','#f0b645','#6fa8c9','#8fbf5e','#f3ead2','#d98a4a','#b884c0','#f4a6b8','#7cc0b0']
def roof(a):
    """steel roof with light panels, looking into the hall"""
    a.poly([(0,0),(1344,0),(1344,180),(0,180)]).paint(lin(0,0,0,175,(0,'#7fa79a'),(1,'#cfe0cf'))); vx,vy=672,190; g=lambda x,y0,y1:[(vx+(x-vx)*(vy-y0)/(vy+60),y0),(vx+(x-vx)*(vy-y1)/(vy+60),y1)]
    for i in range(-16,17):
        x0,x1=672+i*150-55,672+i*150+55; q0,q1=g(x0,-60,164),g(x1,-60,164); a.poly([q0[0],q1[0],q1[1],q0[1]]).paint('#f7fbe9' if i%2==0 else '#a9cbbd',a=.75 if i%2==0 else .6)
        for x in (x0,x1): p=g(x,-60,164); a.line(*p).paint(None,'#4f7f74',1.3,.7)
    for y,w in ((22,5),(66,4),(100,3.2),(127,2.6),(147,2)):
        a.poly([(0,y),(1344,y),(1344,y+w),(0,y+w)]).paint('#5f9184',LS,.7); n=int(1344/(w*12)); [a.line((j*1344/n,y+w),((j+.5)*1344/n,y+w+w*2.4),((j+1)*1344/n,y+w)).paint(None,'#5f9184',w*.32) for j in range(n)]; a.line((0,y+w*3.4),(1344,y+w*3.4)).paint(None,'#4f7f74',w*.45)
def hall(a):
    """yellow market building with arches"""
    a.poly([(0,158),(1344,158),(1344,292),(0,292)]).paint(lin(0,158,0,292,(0,'#f6dd9c'),(1,'#edcb84'))); a.poly([(0,152),(1344,152),(1344,161),(0,161)]).paint(lin(0,152,0,161,(0,'#fdf0c8'),(1,'#e3c284')),LS,.9)
    c=a.c
    for x0,x1 in ((6,62),(108,226),(250,414),(436,556),(584,760),(784,932),(950,1078),(1100,1236),(1282,1338)):
        w=x1-x0; c.new_path(); c.move_to(x0,292); c.line_to(x0,206); c.curve_to(x0,170,x1,170,x1,206); c.line_to(x1,292); c.close_path(); a.paint(lin(0,176,0,292,(0,'#80645a'),(.6,'#9a7a66'),(1,'#b59478')),LS,1.1); a.save(); c.new_path(); c.move_to(x0,292); c.line_to(x0,206); c.curve_to(x0,170,x1,170,x1,206); c.line_to(x1,292); c.close_path(); c.clip()
        r=random.Random(int(x0)); 
        for y in (218,236,254):   # shelves far inside
            a.line((x0,y),(x1,y)).paint(None,'#5a4038',1.5); x=x0+3
            while x<x1-4: q=r.uniform(3.5,7); h=r.uniform(4,11); a.rrect(x,y-h-.6,q,h,1).paint(r.choice(GOODS),a=.75); x+=q+1.2
        for u in np.linspace(.2,.8,max(2,int(w/40))): pool(a,x0+w*u,200,16,12,'#ffd98a',.5); a.ell(x0+w*u,199,2.2).paint('#fff3bf')
        a.restore(); c.new_path(); c.move_to(x0-2.5,292); c.line_to(x0-2.5,205); c.curve_to(x0-2,166,x1+2,166,x1+2.5,205); c.line_to(x1+2.5,292); a.paint(None,'#fdf0c8',3); 
    for x in (84,238,425,570,772,941,1089,1258): a.poly([(x-6,161),(x+6,161),(x+6,292),(x-6,292)]).paint(lin(x-6,0,x+6,0,(0,'#fdeabf'),(1,'#dcb878')),LS,.8); a.poly([(x-8.5,161),(x+8.5,161),(x+7,168),(x-7,168)]).paint('#fdf0c8',LS,.8); a.poly([(x-8,284),(x+8,284),(x+8,292),(x-8,292)]).paint('#cda86c',LS,.8)
def board(a,x,y,w,h,txt,bg='#b4473a',ink='#fff0cf',edge='#f2c667'):
    for q in (x-w*.36,x+w*.36): a.line((q,y-h/2-7),(q,y-h/2)).paint(None,LS,1)
    a.rrect(x-w/2,y-h/2,w,h,2.4).paint(lin(0,y-h/2,0,y+h/2,(0,lt(bg,.14)),(1,dk(bg,.10))),LS,1.1); a.rrect(x-w/2+2,y-h/2+2,w-4,h-4,1.6).paint(None,edge,1); text(a,txt,x,y,h*.74,ink,(0.25,.12,.1),.4,maxw=w-10)
def table_front(a,x0,x1,y0,y1,c,stripe=None):
    a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).paint(lin(0,y0,0,y1,(0,c),(1,dk(c,.20))),LS,.9); n=int((x1-x0)/10)
    for i in range(n):
        x=x0+(x1-x0)*i/n
        if stripe and i%2: a.poly([(x,y0+.5),(x+(x1-x0)/n,y0+.5),(x+(x1-x0)/n,y1-.5),(x,y1-.5)]).paint(stripe,a=.8)
    for i in range(1,n,2): x=x0+(x1-x0)*i/n; a.line((x,y0+3),(x,y1)).paint(None,LS,.6,.35)
    a.poly([(x0-2,y0-3),(x1+2,y0-3),(x1+2,y0+1),(x0-2,y0+1)]).paint(lt(c,.35),LS,.8)
def flowers(a):
    umbrella(a,166,190,64,('#5fa3cf','#f7f1e0'),pole=96); person(a,150,286,50,'#c987c9',hat='nonla',face=1,skin=2)
    for x,y,k,c in ((116,250,'round','#f27f9d'),(136,246,'sun','#f6c23a'),(178,248,'lotus','#f38db0'),(200,246,'round','#fdf3df'),(220,252,'round','#e8504f')): bucket(a,x,y,8,16,'#7fa9b8'); bouquet(a,x,y,11,c,int(x),k)
    a.poly([(104,266),(230,266),(230,272),(104,272)]).paint('#c99a62',LS,.9)
    for x,k,c in ((114,'lotus','#f7a7c4'),(136,'round','#b98adb'),(158,'round','#f6a13a'),(180,'sun','#f8cc45'),(202,'round','#f0708e'),(222,'lotus','#fbd3df')): bucket(a,x,276,8.6,18,('#e2806a','#7fa9b8','#8fbf8a')[int(x)%3]); bouquet(a,x,276,11.5,c,int(x)+3,k)
def fruit(a):
    person(a,316,286,52,'#f0a24a',apron='#f7f1e2',face=1); person(a,372,286,50,'#6fae9e',hat='nonla',face=-1,skin=1)
    for x in (246,414): a.poly([(x-1.6,176),(x+1.6,176),(x+1.6,292),(x-1.6,292)]).paint('#b98a5a',LS,.8)
    for x in (262,284,346,398): a.line((x,190),(x,202)).paint(None,LS,.8); bananas(a,x,203,7.5,n=5,col='#f5d04a' if x!=346 else '#b9cf52')
    awn(a,238,424,166,20,('#e2574c','#fff3dc'),13,8); board(a,330,203,70,15,'TRÁI CÂY','#3f8a55','#fff3cf','#bfe08a')
    for i,(f,r) in enumerate((('orange',5.2),('dragon',5),('mango',5.4),('apple',5))): x0=250+i*41; crate(a,x0,x0+38,246,255); heap(a,x0+2,x0+36,244,f,r,2,seed=i)
    a.poly([(244,255),(418,255),(422,263),(240,263)]).paint('#8a6444',LS,.8)
    for i,(f,r) in enumerate((('melon',7.4),('lime',4.8),('pineapple',6.4),('durian',7.4))): x0=242+i*45; crate(a,x0,x0+42,272,284,'#b9885a'); heap(a,x0+3,x0+39,269,f,r,1 if f in('melon','pineapple','durian') else 2,seed=i+7)
    table_front(a,240,422,284,293,'#4f9a78','#fff3dc'); melon(a,258,262,7,cut=True)
def veg(a):
    umbrella(a,498,196,60,('#7fb25a','#fbf1dc'),pole=92); person(a,508,287,45,'#e8e0f0',hat='nonla',face=-1); r=random.Random(5)
    for x,y,w,c in ((450,262,15,'#6fae4c'),(480,264,14,'#e4574a'),(536,262,15,'#f08a3a')): basket(a,x,y,w,14); [ball(a,x+r.uniform(-w*.75,w*.75),y-1-r.uniform(0,6),3.4,3.1,c,0,LS,.6) for _ in range(13)]
    for x,y,w,k in ((440,280,15,'leaf'),(470,282,16,'chili'),(502,283,15,'garlic'),(532,281,16,'leaf2'),(556,284,11,'lime')):
        basket(a,x,y,w,11)
        for _ in range(16):
            X,Y=x+r.uniform(-w*.78,w*.78),y-r.uniform(-1,6)
            if k=='leaf': a.ell(X,Y,4.6,2,r.uniform(-1.6,1.6)).paint(r.choice(('#5f9e46','#86c05a','#a6d472')),LS,.5)
            elif k=='leaf2': a.ell(X,Y,4.6,2,r.uniform(-1.6,1.6)).paint(r.choice(('#8a4f8f','#6fae4c','#a870a8')),LS,.5)
            elif k=='chili': a.smooth([(X-4,Y),(X,Y-2),(X+4,Y+1)],False).paint(None,LS,3.4); a.smooth([(X-4,Y),(X,Y-2),(X+4,Y+1)],False).paint(None,'#e23d33',2.2)
            elif k=='garlic': ball(a,X,Y,3,2.8,'#f7efe2',0,LS,.5,.4,.2)
            else: lime_(a,X,Y,2.6)
def gate(a):
    """middle arch: way into the hall with lamps in a row"""
    c=a.c; path=lambda:(c.new_path(),c.move_to(592,292),c.line_to(592,212),c.curve_to(594,176,750,176,752,212),c.line_to(752,292),c.close_path()); path(); a.paint(lin(0,184,0,292,(0,'#8d6a55'),(.55,'#c99a6c'),(1,'#e6c08a')),LS,1.2); a.save(); path(); c.clip(); vx,vy=672,240
    for s in (-1,1):
        a.poly([(672+s*80,190),(672+s*16,228),(672+s*16,250),(672+s*80,292)]).paint('#7a5646')
        for i in range(5):
            u0,u1=i/5,(i+.8)/5; X=lambda u:672+s*(80-64*u**.7); yt=lambda u:214+22*u**.7; yb=lambda u:288-37*u**.7; a.poly([(X(u0),yb(u0)),(X(u1),yb(u1)),(X(u1),yb(u1)-14*(1-u1*.7)),(X(u0),yb(u0)-14*(1-u0*.7))]).paint(GOODS[(i*2+(s>0))%9],LS,.6); a.poly([(X(u0),yt(u0)),(X(u1),yt(u1)),(X(u1),yt(u1)-6*(1-u1*.7)),(X(u0),yt(u0)-6*(1-u0*.7))]).paint(GOODS[(i*3+4+(s>0))%9],LS,.6)
    a.poly([(656,250),(688,250),(744,292),(600,292)]).paint(lin(0,250,0,292,(0,'#f3d9a6'),(1,'#d9b582'))); pool(a,672,238,30,22,'#fff3c4',.95)
    for y,s in ((206,1),(216,.7),(224,.5),(230,.34)): 
        for d in (-1,1): lamp(a,672+d*38*s,y,.8*s,'#4f8a78',10*s)
    person(a,656,272,24,'#8a6fb0',hat='nonla',face=1,lw=.5); person(a,690,276,28,'#4f86b0',face=-1,lw=.5,pose='walk'); a.restore(); path(); a.paint(None,LS,1.1)
    a.c.new_path(); a.rrect(606,164,132,25,3).paint(lin(0,164,0,190,(0,'#d9604a'),(1,'#a83c34')),LS,1.3); a.rrect(609,167,126,19,2).paint(None,'#f6cf73',1.2); text(a,'CHỢ',672,177,19.5,'#fff1c9',(0.3,.12,.1),.5)
    crate(a,584,608,268,292,'#c99a62'); crate(a,587,605,254,268,'#b9885a'); cat(a,596,254,.72,'#f0a850','sit',1); pot_plant(a,756,293,10,'flower',seed=4)
def clothes(a):
    awn(a,778,936,166,18,('#4fa898','#f7f1e0'),11,7); a.line((784,206),(930,206)).paint(None,LS,1.4)
    for i,x in enumerate((794,810,826,842,858)):
        c=('#f4a6b8','#7fc0d8','#f6d267','#e8716a','#9fce84')[i]; a.line((x,203),(x,207)).paint(None,LS,.8); q=[(-1.5,0),(-6,3),(-7.6,10),(-5,11),(-4.4,8),(-4.6,17),(-6.4,34),(6.4,34),(4.6,17),(4.4,8),(5,11),(7.6,10),(6,3),(1.5,0)]; a.smooth([(x+u,207+v) for u,v in q],True,.05).paint(lin(x-7,0,x+7,0,(0,lt(c,.3)),(1,dk(c,.08))),LS,.7)
    person(a,892,288,52,'#e9dcc4',hat=None,face=-1,skin=0); [nonla(a,x,y,9) for x,y in ((908,212),(924,212),(908,226),(924,226))]
    y=262; [ (a.rrect(784+(i%6)*15.5,y+(i//6)*10-4,15,9,3).paint(lin(0,y+(i//6)*10-4,0,y+(i//6)*10+6,(0,lt(GOODS[i%9],.3)),(1,GOODS[i%9])),LS,.7),a.ell(784+(i%6)*15.5+2.6,y+(i//6)*10+.5,2.2,4).paint(lt(GOODS[i%9],.45),LS,.5)) for i in range(12)]
    table_front(a,780,934,276,293,'#d98a72','#fff3dc'); crate(a,900,930,262,275,'#b9885a'); [ball(a,906+i*6,260,3.4,3.2,c,0,LS,.6) for i,c in enumerate(('#c23d6a','#f2b632','#3f9ab0','#7ab04a'))]
def cane(a):
    """sugarcane juice cart"""
    umbrella(a,1012,184,66,('#f2b13c','#fff3dc'),pole=60)
    for i in range(8): x=1050+i*3; seg(a,(x-2,286),(x+4+i*.9,206+(i%3)*4),3,'#9fb84e' if i%2 else '#b9cc66',LS,.6); [a.line((x+u*5-1.6,286-78*u),(x+u*5+1.8,286-78*u-.6)).paint(None,'#6d7f36',.7) for u in (.2,.4,.6,.8)]
    person(a,994,268,52,'#5f93bd',hat='#f2f2f2',face=1,skin=1)
    a.poly([(960,246),(1046,246),(1046,276),(960,276)]).paint(lin(0,246,0,276,(0,'#8fc7a8'),(1,'#5f9a80')),LS,1); a.poly([(956,242),(1050,242),(1050,247),(956,247)]).paint('#e6ecec',LS,.9); board(a,1003,261,74,15,'NƯỚC MÍA','#2f7a55','#fff3b0','#d8e88a')
    a.rrect(1016,216,26,26,2).paint(lin(1016,0,1042,0,(0,'#e2e8e9'),(1,'#9aa6ab')),LS,1); a.ell(1021,226,4.4).paint('#c4cdd0',LS,.8); a.ell(1031,226,5.6).paint('#c4cdd0',LS,.8); a.ell(1044,226,8).paint(None,LS,2.6); a.ell(1044,226,8).paint(None,'#d9604a',1.5); [a.line((1044-math.cos(t)*8,226-math.sin(t)*8),(1044+math.cos(t)*8,226+math.sin(t)*8)).paint(None,LS,.8) for t in (.3,1.35,2.4)]
    for x in (966,975): a.poly([(x-3.4,229),(x+3.4,229),(x+2.6,241),(x-2.6,241)]).paint('#d8e27a',LS,.7); a.line((x,230),(x+2,223)).paint(None,'#e2574c',1.1)
    for x in (976,1032): a.ell(x,284,9).paint('#3c3436',LS,1); a.ell(x,284,6).paint('#d9dfe0',LS,.7); a.ell(x,284,1.8).paint('#7a8287')
def dry(a):
    awn(a,1094,1244,168,18,('#e88f3c','#fff3dc'),11,7); person(a,1186,288,52,'#d9736a',apron='#fff3dc',face=-1,skin=2)
    for x,y,w,c,t in ((1104,250,13,'#f5efdc','#c9a676'),(1132,252,13,'#d98a3a','#c9a676'),(1218,250,13,'#8a4a34','#c9a676')): sack(a,x,y,w,26,c,t)
    for x,y,w,c,t in ((1112,268,15,'#c23d33','#d8bb8c'),(1144,270,15,'#f2c03c','#d8bb8c'),(1176,270,15,'#7f9a4a','#d8bb8c'),(1208,269,15,'#f1e4c4','#d8bb8c'),(1234,271,12,'#5b3a2a','#d8bb8c')): sack(a,x,y,w,23,c,t)
    for x,k in ((1108,'red'),(1130,'yellow'),(1152,'blue'),(1212,'red'),(1232,'yellow')): paste(a,spr('lantern_'+k),x,190,13,ay=0)
def sack(a,x,y,w,h,c,t):
    a.smooth([(x-w,y),(x-w*1.12,y+h*.6),(x-w*.9,y+h),(x+w*.9,y+h),(x+w*1.12,y+h*.6),(x+w,y)],True,.08).paint(lin(x-w,0,x+w,0,(0,lt(t,.3)),(1,dk(t,.18))),LS,.9); a.ell(x,y,w,w*.36).paint(lt(t,.3),LS,.9); a.smooth([(x-w*.82,y),(x-w*.3,y-w*.42),(x+w*.3,y-w*.42),(x+w*.82,y),(x,y+w*.26)],True,.14).paint(rad(x-w*.3,y-w*.3,w*1.3,(0,lt(c,.35)),(1,dk(c,.12))),LS,.8)
    r=random.Random(int(x*7+y)); [a.ell(x+r.uniform(-w*.6,w*.6),y+r.uniform(-w*.3,w*.1),.8,.6).paint(dk(c,.35),a=.7) for _ in range(9)]; a.poly([(x-4,y-w*.55),(x+5,y-w*.62),(x+5,y-w*.62-6),(x-4,y-w*.55-6)]).paint('#fffaf0',LS,.6); a.line((x+.5,y-w*.5),(x+.5,y-w*.2)).paint(None,LS,.8)
def sides(a):
    """near the posts: green columns with crates and plants"""
    for x in (30,1312): a.poly([(x-7,-4),(x+7,-4),(x+7,330),(x-7,330)]).paint(lin(x-7,0,x+7,0,(0,'#a4d0be'),(.5,'#6fa893'),(1,'#4a7d6c')),LS,1.2); a.poly([(x-12,318),(x+12,318),(x+12,332),(x-12,332)]).paint('#4a7d6c',LS,1.1); [a.ell(x+d,322,1.2).paint('#cfe6d8') for d in (-8,8)]; [a.smooth([(x+s*7,56),(x+s*24,46),(x+s*38,22)],False).paint(None,'#5f9184',4) for s in (-1,1)]
    crate(a,-10,30,300,332,'#c99a62'); heap(a,-8,28,297,'pineapple',9,1); crate(a,34,70,308,334,'#b9885a'); heap(a,36,68,304,'orange',6.4,2)
    basket(a,1296,310,22,20); heap(a,1278,1314,307,'dragon',7,2); crate(a,1318,1352,306,334,'#c99a62'); heap(a,1320,1350,302,'mango',7,2)
LAMPS=[(166,236),(284,222),(376,222),(498,240),(600,150),(744,150),(858,224),(1010,232),(1130,226),(1200,226)]
def street(t):
    night=t=='night'; im=new(); a=A_(); roof(a); hall(a); put(im,a); a=A_()
    # bunting under the roof
    for x0,x1,y in ((92,330,120),(1016,1250,120)):
        s=[(x0+(x1-x0)*u,y+4*14*u*(1-u)) for u in np.linspace(0,1,15)]; a.smooth(s,False).paint(None,LS,.8); [a.poly([(p[0]+1,p[1]),(q[0]-1,q[1]),((p[0]+q[0])/2,(p[1]+q[1])/2+11)]).paint(GOODS[i%5],LS,.6) for i,(p,q) in enumerate(zip(s,s[1:]))]
    for x,y in ((130,146),(205,150),(290,146),(1060,146),(1140,150),(1215,146),(400,150),(560,152),(790,152),(950,150)): lamp(a,x,y,1.05,'#4f8a78',46)
    # floor in front of the stands
    a.poly([(0,288),(1344,288),(1344,362),(0,362)]).paint(lin(0,288,0,362,(0,'#c9bdab'),(1,'#b3a897')))
    for k in range(-24,25): f=lambda y:672+k*46*(y+20)/381; a.line((f(289),289),(f(361),361)).paint(None,LS,.7,.28)
    for y in (300,316,336): a.line((0,y),(1344,y)).paint(None,LS,.7,.28)
    gate(a); flowers(a); fruit(a); veg(a); clothes(a); cane(a); dry(a); put(im,a)
    # soft shadow under the stands, then wet shine on the floor
    ref=im[2*170:2*292][::-1].copy(); ref=cv2.GaussianBlur(ref,(0,0),sigmaX=5,sigmaY=11); rh=2*46; ref=cv2.resize(ref,(2688,rh)); k=np.linspace(.30,0,rh)[:,None,None]*(1.5 if night else 1); im[2*294:2*294+rh,:,:3]=np.clip(im[2*294:2*294+rh,:,:3]*(1-k)+ref[...,:3]*k,0,255).astype(np.uint8)
    shade(im,lambda q:[q.ell(x,294,w,5).paint('#fff') for x,w in ((166,66),(332,96),(500,66),(858,80),(1004,56),(1168,78),(596,16))],3,'#3a2030',.42,h=H)
    b=A_(); [b.ell(x,y,w,3.2).paint('#ffffff',a=.22) for x,y,w in ((210,330,50),(470,346,64),(800,322,44),(1080,342,60),(620,312,30))]; put(im,b); rgb=flat(im).copy()
    if night:
        rgb=relight(rgb,(.40,.37,.60),[(x,y,72,62,(1,.80,.46),.80) for x,y in LAMPS]+[(672,236,70,52,(1,.82,.5),.62),(672,330,700,40,(.5,.36,.22),.5)]); g=rgb.astype(np.float32)[...,None]
        n=np.dstack([rgb,np.full(rgb.shape[:2],255,np.uint8)]); b=A_()
        for x,y in ((130,146),(205,150),(290,146),(1060,146),(1140,150),(1215,146),(400,150),(560,152),(790,152),(950,150)): pool(b,x,y+2,46,40,'#ffc860',.62); b.ell(x,y+.6,4.2,4).paint('#fff8d8')
        for x0,x1 in ((108,226),(250,414),(436,556),(784,932),(950,1078),(1100,1236)): [pool(b,x0+(x1-x0)*u,202,24,18,'#ffcf6a',.55) for u in (.25,.5,.75)]
        for x,k in ((1108,'#ff8a5a'),(1130,'#ffd060'),(1152,'#7ec8f0'),(1212,'#ff8a5a'),(1232,'#ffd060')): pool(b,x,204,20,20,k,.6)
        pool(b,672,177,90,26,'#ff9a5a',.4); [pool(b,x,318,w,24,'#ffb85a',.30) for x,w in ((166,80),(332,110),(500,80),(672,100),(858,90),(1010,80),(1168,90))]; put(n,b); rgb=n[...,:3]
    else:   # sun through the roof
        b=A_(); [b.poly([(x,96),(x+34,96),(x-60,362),(x-130,362)]).paint(lin(0,96,0,340,(0,'#fff4c4',.34),(1,'#fff4c4',.0))) for x in (330,560,900,1130)]; n=np.dstack([rgb,np.full(rgb.shape[:2],255,np.uint8)]); put(n,b); rgb=n[...,:3]
    rgb=soften(rgb,t); im=np.dstack([rgb,np.full(rgb.shape[:2],255,np.uint8)])
    put(im,walk(('#eadcc0','#dcc9a6','#5fa08f','#d9785a') if not night else ('#a08a86','#8a7270','#4d7a7c','#a85f56'),'#93826a' if not night else '#4b3844','flower')); s=A_(); sides(s); s=s.np(); s=s if not night else grade(s,(.62,.55,.70)); put(im,near(s,t))
    return light(im[...,:3],t)
if __name__=='__main__':
    for n in ('day','night'):
        im=street(n) if 'pack' not in sys.argv else rd(V+f'street-market-{n}.png'); wr(V+f'street-market-{n}.png',im)
        if 'out' in sys.argv: out(f'street-market-{n}',im)
