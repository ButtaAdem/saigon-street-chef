"""The river walk, painted new: water, food boats, bridge, city far away. Out: assets/street-river-day.webp, -sunset, -night"""
from place import *; from market import board, GOODS
from awning import bulb
SKY=dict(day=[(0,'#7fc3e6'),(.45,'#b5def0'),(.8,'#e6f3ec'),(1,'#fbf3dc')],sunset=[(0,'#7a6bb0'),(.30,'#c9779f'),(.58,'#f59a72'),(.82,'#fdc578'),(1,'#ffe3a0')],night=[(0,'#141b40'),(.45,'#27306a'),(.8,'#4a4a8a'),(1,'#76609a')])
FAR=dict(day=('#a9c9d8','#c3dbe0','#8fb79a'),sunset=('#b8708c','#e29a86','#7d6a63'),night=('#2c3266','#3a4078','#22324a'))
WAT=dict(day=('#cfe9e6','#8fcbd0','#6fb3c0'),sunset=('#ffd9a0','#ef9f7c','#a8729a'),night=('#4b4c86','#2f3a72','#232c5c'))
WL=193.
def cloud(a,x,y,w,c,al=.95):
    for dx,dy,r in ((-.55,.05,.30),(-.2,-.10,.42),(.22,-.04,.36),(.58,.08,.26),(0,.12,.5)): a.ell(x+dx*w,y+dy*w,r*w*.62,r*w*.42).paint(c,a=al)
def sky(a,t):
    a.poly([(0,0),(1344,0),(1344,WL),(0,WL)]).paint(lin(0,20,0,WL,*SKY[t]))
    if t=='day':
        pool(a,250,110,260,120,'#fff6d0',.6); [cloud(a,x,y,w,'#ffffff',.55) for x,y,w in ((214,132,62),(300,118,40),(470,140,70),(1092,128,66),(1190,146,46),(860,140,70),(640,132,54))]
    if t=='sunset':
        pool(a,1096,172,300,120,'#fff0b0',.85); a.ell(1096,172,21).paint(rad(1096,172,21,(0,'#fffbe0'),(.8,'#ffe08a'),(1,'#ffcf70'))); [cloud(a,x,y,w,c,.55) for x,y,w,c in ((200,128,70,'#ffb79a'),(300,146,50,'#ffd0a0'),(460,136,70,'#f59a94'),(1190,132,56,'#ffc39a'),(1010,124,50,'#ffb79a'),(800,140,60,'#ffc8a0'))]; [a.rrect(x,y,w,1.8,.9).paint('#ffe2ae',a=.7) for x,y,w in ((120,154,90),(1130,152,80),(960,148,60),(230,162,70))]
    if t=='night':
        r=random.Random(3)
        for _ in range(90): a.ell(r.uniform(0,1344),r.uniform(60,165),r.uniform(.5,1.2)).paint('#fff8dc',a=r.uniform(.4,.95))
        pool(a,236,132,80,60,'#fff3c0',.5); a.ell(236,132,13).paint('#fff6d4'); a.ell(241.5,129.5,11.5).paint(SKY[t][1][1]); [cloud(a,x,y,w,'#5a5a98',.35) for x,y,w in ((300,150,60),(1150,136,60),(1070,150,40))]
def city(a,t):
    c1,c2,g=FAR[t]; r=random.Random(12); lights=[]
    def tower(x,w,h,c,top='flat',k=0):
        y=WL-h; a.poly([(x,y),(x+w,y),(x+w,WL),(x,WL)]).paint(lin(x,0,x+w,0,(0,lt(c,.22)),(1,dk(c,.06)))); 
        if top=='spire': a.poly([(x+w*.2,y),(x+w*.3,y-9),(x+w*.7,y-9),(x+w*.8,y)]).paint(c); a.line((x+w/2,y-9),(x+w/2,y-24)).paint(None,c,1.4)
        if top=='slant': a.poly([(x,y),(x+w,y-8),(x+w,y)]).paint(c)
        if top=='round': a.ell(x+w/2,y,w/2,5).paint(c)
        if top=='disc': a.ell(x+w*.95,y+h*.30,w*.42,2.8).paint(dk(c,.12)); a.poly([(x+w*.1,y),(x+w*.5,y-13),(x+w*.9,y)]).paint(c)
        for j in range(int(h/5)):
            for i in range(max(1,int(w/4))):
                q=(x+2+i*4,y+3+j*5)
                if t=='night':
                    if r.random()<.55: a.rrect(q[0],q[1],1.9,2.3,.3).paint(r.choice(('#ffdf94','#ffc870','#bfe4ff')),a=.9)
                elif r.random()<.6: a.rrect(q[0],q[1],1.8,2.2,.3).paint('#ffffff',a=.28)
    x=-10
    while x<1350: w=r.uniform(12,26); far=1-abs((x-300)/500) if x<800 else .35; tower(x,w,r.uniform(10,24)+max(0,far)*16,c2,r.choice(('flat','slant','round','flat'))); x+=w+r.uniform(-3,5)
    for x,w,h,k in ((112,16,38,'flat'),(134,14,54,'slant'),(156,18,44,'round'),(182,17,76,'disc'),(208,16,48,'flat'),(262,13,84,'spire'),(280,18,56,'flat'),(303,15,66,'slant'),(330,22,46,'round'),(362,16,58,'flat'),(520,16,40,'flat'),(700,20,34,'round'),(1206,16,42,'slant'),(1228,18,52,'flat'),(30,18,46,'flat'),(52,14,58,'slant'),(1282,18,48,'round'),(1306,16,62,'flat')): tower(x,w,h,c1,k)
    return a
def bridge(a,t):
    """cable bridge on the right"""
    c={'day':'#f1f3ee','sunset':'#7d4f6e','night':'#8f97c8'}[t]; ln={'day':'#8aa2ad','sunset':'#5a3a5a','night':'#4a5288'}[t]; dy=lambda x:180-7*(1-((x-1040)/420)**2)
    for x in (700,790,880,1260,1330): a.poly([(x-3,dy(x)),(x+3,dy(x)),(x+3,WL+1),(x-3,WL+1)]).paint(ln)
    for px in (960,1146):
        a.poly([(px-4,WL+2),(px-1.6,112),(px+1.6,112),(px+4,WL+2)]).paint(lin(px-4,0,px+4,0,(0,lt(c,.4)),(1,dk(c,.12))),ln,.7)
        for i in range(1,9): 
            for s in (-1,1): X=px+s*i*10.4; a.line((px,116+i*3.0),(X,dy(X))).paint(None,ln if t!='night' else '#a8b0e0',.6,.8)
    p=[(x,dy(x)) for x in range(640,1360,20)]; a.line(*p).paint(None,ln,5); a.line(*[(x,y-.8) for x,y in p]).paint(None,c,2.6)
    if t=='night': [(pool(a,x,dy(x)-3,6,6,'#ffd27a',.8),a.ell(x,dy(x)-3,1.1).paint('#fff3c8')) for x in range(650,1350,18)]; [pool(a,px,112,12,12,'#ff8a8a',.8) for px in (960,1146)]
def bank(a,t):
    """trees and little houses on the other side"""
    g=FAR[t][2]; r=random.Random(6); hs=('#f3ddb0','#e9b79a','#cfe0d6','#f7ecd0'); 
    canopy(a,[(x,186+r.uniform(-1.5,2),r.uniform(8,14)) for x in range(-6,1360,15)],(dk(g,.22),g,lt(g,.22),lt(g,.4)),3,dk(g,.4),.5,.4)
    for x,w,h in ((398,26,14),(432,22,18),(470,30,13),(560,24,16),(596,30,14),(640,22,17),(770,26,14),(812,24,16)):
        c=hs[int(x)%4] if t=='day' else mix(hs[int(x)%4],FAR[t][0],.55); y=WL-1; a.poly([(x,y-h),(x+w,y-h),(x+w,y),(x,y)]).paint(c,dk(g,.4),.6); a.poly([(x-2.5,y-h),(x+w*.5,y-h-7),(x+w+2.5,y-h)]).paint('#c9745a' if t=='day' else mix('#c9745a',FAR[t][0],.5),dk(g,.4),.6)
        for u in (.2,.6): a.rrect(x+w*u,y-h*.7,w*.18,h*.4,.4).paint('#6f8a94' if t=='day' else '#ffd98a')
def water(im,t):
    c=WAT[t]; a=A_(); a.poly([(0,WL),(1344,WL),(1344,300),(0,300)]).paint(lin(0,WL,0,296,(0,c[0]),(.35,c[1]),(1,c[2]))); put(im,a)
    # mirror of the far side, broken by ripples
    h=2*62; src=im[int(2*WL)-h:int(2*WL),:,:3][::-1].copy(); src=cv2.GaussianBlur(src,(0,0),sigmaX=2.5,sigmaY=3.5); yy,xx=np.mgrid[0:h,0:2688].astype(np.float32); xx+=np.sin(yy*.42+np.sin(xx*.011)*3)*(1.5+yy*.06); src=cv2.remap(src,xx,yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); k=(np.linspace(1,0,h)**1.0*(.62 if t!='day' else .46))[:,None,None]; y0=int(2*WL); im[y0:y0+h,:,:3]=np.clip(im[y0:y0+h,:,:3]*(1-k)+src*k,0,255).astype(np.uint8)
    a=A_(); r=random.Random(9); hi={'day':'#ffffff','sunset':'#fff0b8','night':'#a9b4f0'}[t]; lo={'day':'#5a9fb0','sunset':'#9a6a90','night':'#1b2350'}[t]
    for i in range(420):
        v=r.random()**1.3; y=WL+2+v*100; w=(5+v*30)*r.uniform(.5,1.2); x=r.uniform(-10,1354); a.smooth([(x,y),(x+w*.5,y-1.1-v),(x+w,y)],False).paint(None,hi if i%5<3 else lo,.6+v*.9,.40 if i%5<3 else .30)
    if t=='sunset':
        for i in range(90): v=r.random(); y=WL+1+v*98; w=(6+v*26)*r.uniform(.4,1.2); x=1096+r.gauss(0,8+v*26); a.rrect(x-w/2,y,w,1.0+v*1.2,.6).paint('#fff3b8',a=.8)
    if t=='night':
        for x,c_ in ((262,'#ffd27a'),(190,'#ffd27a'),(310,'#bfe4ff'),(960,'#ff9a9a'),(1146,'#ff9a9a'),(1050,'#ffd27a'),(1000,'#ffd27a'),(1100,'#ffd27a'),(1200,'#ffd27a'),(136,'#ffcf8a')):
            for i in range(16): v=i/16; w=(2+v*12)*r.uniform(.5,1.2); a.rrect(x-w/2+r.uniform(-2,2)*(1+v*2),WL+3+v*60,w,1.3,.6).paint(c_,a=.55*(1-v))
        pool(a,236,232,14,46,'#fff3c0',.35)
    put(im,a)
def hyacinth(a,x,y,n,seed,line=LS):
    r=random.Random(seed)
    for i in range(n): X=x+r.uniform(-1,1)*n*2.3; Y=y+r.uniform(-1,1)*2.4; a.ell(X,Y,4.4,2.6,r.uniform(-.7,.7)).paint(r.choice(('#6fa84c','#8cc25e','#5a9444')),line,.6)
    for i in range(max(1,n//5)): X=x+r.uniform(-1,1)*n*1.7; a.line((X,y),(X,y-6)).paint(None,'#6f9a4a',1); [a.ell(X+dx,y-7+dy,1.8,1.6).paint('#b79be0',line,.4) for dx,dy in ((-1.6,0),(1.6,0),(0,-1.8),(0,1.4))]
def hull(a,x0,x1,y,h,c='#9a6238',eye=True,bow=1):
    """river boat: long wooden hull, painted eye at the bow"""
    q=[(x0,y-h*.55),(x0+(x1-x0)*.10,y),(x0+(x1-x0)*.5,y+h*.16),(x0+(x1-x0)*.90,y),(x1,y-h*.75),(x1-(x1-x0)*.05,y+h*.55),(x1-(x1-x0)*.14,y+h),(x0+(x1-x0)*.12,y+h),(x0+(x1-x0)*.04,y+h*.5)]
    a.smooth(q,True,.10).paint(lin(0,y-h*.6,0,y+h,(0,lt(c,.25)),(.5,c),(1,dk(c,.35))),LS,1.1); a.smooth([(x0+3,y-h*.35),(x0+(x1-x0)*.12,y+h*.24),(x0+(x1-x0)*.5,y+h*.40),(x0+(x1-x0)*.88,y+h*.24),(x1-2,y-h*.45)],False).paint(None,'#e2574c',2,.95); a.smooth([(x0+6,y+h*.12),(x0+(x1-x0)*.14,y+h*.58),(x0+(x1-x0)*.86,y+h*.58),(x1-7,y+h*.05)],False).paint(None,dk(c,.4),.7,.8)
    if eye: X=x1-(x1-x0)*.075; a.ell(X,y+h*.12,4.2,3).paint('#fff8e6',LS,.8); a.ell(X+.8,y+h*.12,1.8,2).paint('#2a1a1a')
def foam(a,x0,x1,y,t): 
    for k,al in ((0,.75),(3.2,.4)): a.smooth([(x0-4+k*2,y+k),((x0+x1)/2,y+2.6+k),(x1+4-k*2,y+k)],False).paint(None,'#ffffff' if t!='night' else '#8f9ae0',1.4,al)
def boats(im,t):
    N=t=='night'; a=A_(); shade(im,lambda q:[q.ell(x,y,w,3.6).paint('#fff') for x,y,w in ((432,261,104),(748,234,46),(1004,256,88),(196,228,34))],2.4,'#1a3a4a' if not N else '#0a1030',.4,h=H)
    # far ferry and small sails
    a.poly([(560,199),(624,199),(618,205),(566,205)]).paint('#f3efe2',LS,.7); a.poly([(570,193),(612,193),(614,199),(568,199)]).paint('#e8716a',LS,.6); [a.rrect(573+i*7,194.6,4,2.8,.5).paint('#ffe7a0' if N else '#8fb7c8') for i in range(6)]
    # fruit boat with a woven roof and the pole that shows what's for sale
    hull(a,330,536,240,19); 
    for i,(f,r_,x0,x1) in enumerate((('pineapple',5.6,346,378),('melon',5.8,380,416),('orange',4.4,486,520))): heap(a,x0,x1,237+(2 if i==2 else 0),f,r_,2,seed=i)
    c=a.c; c.new_path(); c.move_to(418,240); c.curve_to(420,203,484,203,488,240); c.close_path(); a.paint(lin(418,0,488,0,(0,'#e9c987'),(.5,'#cfa45e'),(1,'#9b7040')),LS,1.1)
    for i in range(1,7): X=418+i*10; k=math.sqrt(max(0,1-((X-453)/35)**2)); a.line((X,240),(X,240-27.5*k)).paint(None,'#8a6236',.7,.7)
    for v in (.3,.6): a.smooth([(418+3*v*4,240-27*v),(453,240-27.4*(v+.05)-1),(488-3*v*4,240-27*v)],False).paint(None,'#8a6236',.7,.7)
    a.smooth([(432,240),(434,220),(453,213),(470,220),(473,240)],True,.10).paint('#6b4a34' if not N else '#ffcf7a',LS,.8); person(a,452,250,36,'#c98ad0',hat='nonla',face=1,pose='half'); hull_front(a,330,536,240,19); seg(a,(396,238),(392,186),1.8,'#c9a15e',LS,.6); pineapple(a,392,186,5); 
    foam(a,334,532,259,t)
    # lady rowing a small boat
    hull(a,706,792,224,11,'#7d5236',eye=False); person(a,742,231,40,'#8fbf8a',hat='nonla',face=1,skin=2,pose='carry'); seg(a,(751,206),(784,240),1.8,'#c9a15e',LS,.6); a.ell(785,241,5,2.4,.8).paint('#c9a15e',LS,.6); heap(a,712,732,221,'lime',3.2,2); hull_front(a,706,792,224,11,'#7d5236'); foam(a,710,790,235,t)
    # noodle boat
    hull(a,912,1092,238,19,'#5f8f8a'); person(a,972,250,42,'#e8716a',hat='#ffffff',apron='#fff3dc',face=1,pose='half'); person(a,1042,250,40,'#6fa8c9',face=-1,pose='half',skin=1)
    for x in (936,1066): a.line((x,240),(x,206)).paint(None,LS,2.4); a.line((x,240),(x,206)).paint(None,'#c9a15e',1.3)
    a.poly([(944,228),(1062,228),(1062,240),(944,240)]).paint('#d8b483',LS,.8); a.poly([(998,216),(1020,216),(1018,228),(1000,228)]).paint(lin(998,0,1020,0,(0,'#e2e8e9'),(1,'#8e9aa0')),LS,.9); a.ell(1009,216,11,2.6).paint('#f0d9a2',LS,.8); [a.ell(x,226.4,5,2.4).paint('#fffaf0',LS,.6) for x in (952,964,1034)]; [a.smooth([(1006+i*5,212),(1004+i*5,206),(1008+i*5,200)],False).paint(None,'#ffffff',1.8,.55) for i in range(2)]
    awn(a,924,1078,190,14,('#e2574c','#fff3dc'),11,8,val=7); a.rrect(1027,212,34,13,2).paint('#b4473a',LS,.9); text(a,'PHỞ',1044,218.6,10.5,'#fff1c9',None,.3); hull_front(a,912,1092,238,19,'#5f8f8a'); foam(a,918,1088,257,t)
    # little rowing boat far left
    hull(a,166,226,221,8,'#8a5a3a',eye=False); person(a,194,226,28,'#5f93bd',hat='nonla',face=-1,lw=.6); foam(a,168,224,229,t)
    for x,y,n,s in ((262,268,9,1),(610,262,10,2),(842,272,9,3),(1150,262,11,4),(660,278,7,5),(118,262,8,6),(560,280,6,7)): hyacinth(a,x,y,n,s)
    s=a.np(); s=s if t=='day' else grade(s,(1.0,.84,.74)) if t=='sunset' else grade(s,(.62,.55,.78)); put(im,s)
    if N:
        a=A_(); [pool(a,x,y,w,h,'#ffbf5a',al) for x,y,w,h,al in ((453,228,54,34,.75),(1001,214,80,34,.7),(742,212,24,20,.4),(194,212,22,18,.45),(453,266,60,14,.45),(1001,264,80,14,.45),(592,198,36,10,.6))]
        for x in (948,975,1002,1029,1056): bulb(a,x,209,.5)
        a.ell(478,222,3).paint('#fff3c8')
        for x,y in ((270,250),(318,272),(576,246),(640,256),(690,268),(824,250),(868,262),(1130,248),(1186,270),(120,246),(548,274),(1222,250)): pool(a,x,y-2,15,11,'#ffb04a',.75); pool(a,x,y+6,9,8,'#ffb04a',.4); [a.smooth([(x+dx,y),(x+dx*1.9,y-3.6),(x+dx*.6,y-4.6)],True,.1).paint('#f38db0',LS,.4) for dx in (-3,3,-1.4,1.4)]; a.ell(x,y-4.4,1.1,2.2).paint('#fff3c0')
        put(im,a)
def hull_front(a,x0,x1,y,h,c='#9a6238'):
    """near side of the hull again, over the people and the goods"""
    a.save(); a.poly([(x0-4,y+h*.0),(x0+(x1-x0)*.12,y+h*.08),(x0+(x1-x0)*.5,y+h*.2),(x0+(x1-x0)*.88,y+h*.08),(x1+4,y-h*.05),(x1+4,y+h+3),(x0-4,y+h+3)]).clip(); hull(a,x0,x1,y,h,c,eye=c!='#7d5236'); a.restore()
def rail(a,t):
    """white railing of the river walk with round lamps"""
    c={'day':'#f6f2e6','sunset':'#f7d9b8','night':'#8a86b0'}[t]; d=dk(c,.22); xs=[-20+97*i for i in range(15)]
    a.poly([(0,288),(1344,288),(1344,300),(0,300)]).paint(lin(0,288,0,300,(0,c),(1,d)),LS,1)
    for x0,x1 in zip(xs,xs[1:]):
        for y,w in ((258,3.6),(284,2.6)): a.line((x0,y),(x1,y)).paint(None,LS,w+1.6); a.line((x0,y),(x1,y)).paint(None,c,w); 
        n=5
        for i in range(n):
            X=x0+9+(x1-x0-18)*(i+.5)/n; w=(x1-x0-18)/n; a.ell(X,271,w*.42,10.6).paint(None,LS,2.5); a.ell(X,271,w*.42,10.6).paint(None,c,1.2); a.ell(X,271,1.9).paint(c,LS,.7)
    for i,x in enumerate(xs):
        a.poly([(x-6.4,252),(x+6.4,252),(x+6.4,299),(x-6.4,299)]).paint(lin(x-6.4,0,x+6.4,0,(0,lt(c,.4)),(.55,c),(1,d)),LS,1); a.poly([(x-8.4,248),(x+8.4,248),(x+7.4,253),(x-7.4,253)]).paint(lt(c,.2),LS,1); a.poly([(x-8.4,295),(x+8.4,295),(x+8.4,300),(x-8.4,300)]).paint(d,LS,.9)
        if i%3!=1: a.ell(x,244.6,4.4).paint(rad(x-1.4,243,6,(0,lt(c,.5)),(1,d)),LS,.9)
        elif x>90 and x<1250: lamp_post(a,x,248,t)
def lamp_post(a,x,y,t):
    c='#3f6b62' if t!='night' else '#2a4654'; seg(a,(x,y),(x,y-72),3,c,LS,.9); a.ell(x,y-4,5,3).paint(c,LS,.8); a.ell(x,y-40,3.4,2).paint(c,LS,.8)
    for s in (-1,1): a.smooth([(x,y-62),(x+s*8,y-66),(x+s*14,y-60)],False).paint(None,LS,3.4); a.smooth([(x,y-62),(x+s*8,y-66),(x+s*14,y-60)],False).paint(None,c,2); globe(a,x+s*14,y-66,t)
    globe(a,x,y-77,t); basket(a,x-9,y-32,7,5); [a.ell(x-9+dx,y-34+dy,2.8).paint(k,LS,.5) for dx,dy,k in ((-5,1,'#f27f9d'),(-2,-2,'#e8504f'),(2,-2,'#f7a7c4'),(5,1,'#f27f9d'),(0,1,'#f6c23a'),(-6,5,'#7fb255'),(6,5,'#7fb255'))]
def globe(a,x,y,t):
    if t!='day': pool(a,x,y,30,30,'#ffd98a',.75 if t=='night' else .45)
    a.ell(x,y,5.6).paint(rad(x-1.8,y-2,8,(0,'#ffffff'),(1,'#f3e6c4' if t=='day' else '#ffe08a')),LS,.9)
def street(t):
    N=t=='night'; im=new(); a=A_(); sky(a,t); city(a,t); put(im,a); im[:2*196]=np.dstack([cv2.GaussianBlur(im[:2*196,:,:3],(0,0),1.6),im[:2*196,:,3]]); a=A_(); bridge(a,t); bank(a,t); put(im,a); water(im,t); boats(im,t)
    a=A_(); rc={'day':('#d9ccbd','#c6b7a7'),'sunset':('#d8a893','#b98a80'),'night':('#6f658a','#5b5276')}[t]; a.poly([(0,298),(1344,298),(1344,362),(0,362)]).paint(lin(0,298,0,362,(0,rc[0]),(1,rc[1])))
    for j,(y0,y1) in enumerate(((300,309),(309,320),(320,333),(333,348),(348,362))):
        a.line((0,y1),(1344,y1)).paint(None,LS,.6,.22); w=30+j*4
        for i in range(-1,int(1344/w)+2): x=i*w+(j%2)*w/2+(672%w); a.line((x,y0),(x+(x-672)*.02,y1)).paint(None,LS,.6,.20)
    # bike lane
    for x in range(-34,1344,102): a.poly([(x+2,322),(x+50,322),(x+52,325.4),(x,325.4)]).paint('#ffffff' if not N else '#c9bce0',a=.75)
    put(im,a); shade(im,lambda q:q.poly([(0,299),(1344,299),(1344,307),(0,307)]).paint('#fff'),3,'#3a2030',.35,h=H)
    a=A_(); rail(a,t); 
    mul={'day':(1,1,1),'sunset':(1,.86,.76),'night':(.66,.60,.80)}[t]; b=A_()
    cat(b,756,248.5,.78,'#f0a850','loaf',-1);
    person(b,1166,302,56,'#6fa8c9',hat='#e8c27a',face=1,skin=1,pose='carry'); seg(b,(1176,276),(1206,222),1.6,'#8a5a34',LS,.6); b.smooth([(1206,222),(1212,240),(1211,262)],False).paint(None,LS,.5,.8); bucket(b,1150,292,6,10,'#6fa3c7')
    # shoulder pole with two fruit baskets, resting by the rail
    person(b,520,304,56,'#b884c0',hat='nonla',face=-1,skin=0); basket(b,486,292,15,12); heap(b,474,498,289,'mango',4.6,2); basket(b,556,292,15,12); heap(b,544,568,289,'dragon',4.6,2); b.smooth([(484,262),(520,257),(558,262)],False).paint(None,LS,3.6); b.smooth([(484,262),(520,257),(558,262)],False).paint(None,'#c9a15e',2.2); [b.line((x,262),(x+d,291)).paint(None,LS,.7) for x in (486,556) for d in (-13,13)]
    pot_plant(b,300,303,11,'flower',seed=5); pot_plant(b,860,303,11,'flower',seed=8,c='#5f93bd'); put(im,a); put(im,grade(b.np(),mul))
    s=spr('sd_parked'); hh=92; s=rsz(s,int(s.shape[1]*hh/s.shape[0]),hh); shade(im,lambda q:q.ell(152,305,34,4).paint('#fff'),2,'#3a2030',.4,h=H); over(im,grade(s,mul),int(116*2),int(259*2))
    if N: a=A_(); [pool(a,x,318,110,26,'#ffc466',.34) for x in (174,465,756,1047)]; [pool(a,x,192,60,60,'#ffd98a',.22) for x in (174,465,756,1047)]; put(im,a)
    if t=='sunset': a=A_(); [pool(a,x,318,90,20,'#ffd08a',.25) for x in (174,465,756,1047)]; pool(a,1096,316,260,26,'#ffe0a0',.35); put(im,a)
    rgb=soften(flat(im),t); im=np.dstack([rgb,np.full(rgb.shape[:2],255,np.uint8)]); put(im,near(side_trees(t).np(),t))
    w={'day':('#e6e2d4','#d3cfbf'),'sunset':('#e6bda0','#cf9f88'),'night':('#8d83a0','#776c8a')}[t]; put(im,walk(w,{'day':'#857d6e','sunset':'#7d5648','night':'#443a58'}[t])); put(im,bed(t))
    lantern_cord(im,t)
    return light(im[...,:3],t)
if __name__=='__main__':
    for n in ('day','sunset','night'):
        if len(sys.argv)>1 and sys.argv[1] in ('day','sunset','night') and sys.argv[1]!=n: continue
        im=street(n) if "pack" not in sys.argv else rd(V+f"street-river-{n}.png"); wr(V+f'street-river-{n}.png',im)
        if 'out' in sys.argv: out(f'street-river-{n}',im)
