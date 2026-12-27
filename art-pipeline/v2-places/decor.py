"""Decor you can buy and things for the season. 'at' = where it goes in the kitchen. Out: v2/spr/*"""
from lib import *; from props import *; from gear import cyl, tube, ST_, leafy_; from fx import star, heart, spark; import food2 as F
def N_(w,h,k=4): a=Art(w,h,k); a.x0=a.y0=0; return a
def glyph(a,txt,x,y,size,col,line=None,lw=.6,maxw=None): text(a,txt,x,y,size,col,line,lw,maxw)
def chain(a,x,y0,y1):
    n=int((y1-y0)/4.6); [a.ell(x,y0+2+i*4.6,1.7,2.6).paint(None,L,1.9) for i in range(n+1)]; [a.ell(x,y0+2+i*4.6,1.7,2.6).paint(None,'#c9a15e',.9) for i in range(n+1)]
def wood():
    a=N_(128,84); [chain(a,x,0,18) for x in (26,102)]
    q=[(6,20),(30,18),(64,20),(98,17),(121,20),(123,46),(120,72),(92,75),(62,73),(32,76),(7,73),(4,46)]; a.smooth([(x+1.4,y+3) for x,y in q],True,.05).paint('#4a2c1a',L,1.7); a.smooth(q,True,.05).paint(lin(4,18,122,76,(0,'#e8b87a'),(.5,'#cf9554'),(1,'#a86f38')),L,1.8); a.save(); a.smooth(q,True,.05).clip(); a.line((0,47),(128,46)).paint(None,'#6b4222',1.6,.8); r=random.Random(3)
    for i in range(24): x,y=r.uniform(0,100),r.uniform(20,74); a.smooth([(x,y),(x+r.uniform(8,16),y+r.uniform(-1,1)),(x+r.uniform(20,34),y)],False).paint(None,'#8a5a2c',.8,.5)
    a.line((8,22.4),(120,21.6)).paint(None,'#ffe3b0',1.5,.8); a.restore(); [(a.ell(x,y,2.4).paint('#6d787e',L,1),a.ell(x-.7,y-.7,.8).paint('#fff')) for x,y in ((13,27),(114,27),(13,67),(114,67))]
    glyph(a,'PHỞ',64,33.6,20,'#fff3cf','#5a2c14',.9); glyph(a,'BÁNH MÌ',64,60.4,19,'#fff3cf','#5a2c14',.9,96); save('deco_wood',a,128,px_anchor=(64,0),at=[274,106])
def neon():
    for on in (0,1):
        a=N_(150,104); ox,oy=75,0; [chain(a,x,0,24) for x in (36,114)]
        if on: pool(a,75,60,74,46,'#ff5a7a',.55); pool(a,75,60,60,34,'#ff9a5a',.35)
        a.rrect(20,26,110,64,9).paint(lin(0,26,0,90,(0,'#3a2438'),(1,'#241628')),L,2); a.rrect(20,26,110,64,9).paint(None,'#6a4a62',1); 
        P='#ff7a98' if on else '#b698a6'; Y='#ffe06a' if on else '#c4b494'
        def words(b,c1,c2,line=None,lw=0): text(b,'PHỞ',75,48.5,20.5,c2,line and c2,lw,84); text(b,'BÁNH MÌ',75,73.4,17.4,c1,line and c1,lw,88)
        if on:
            g=N_(150,104); g.rrect(26,32,98,53,6).paint(None,P,4.5); words(g,P,Y,True,2); im=blurred(g.np(),14); paste(a,im,75,52,150); im=blurred(g.np(),5); paste(a,im,75,52,150,al=.55)
        a.rrect(26,32,98,53,6).paint(None,P,2.2); words(a,P,Y)
        if on: a.rrect(26,32,98,53,6).paint(None,'#fff0f2',.8)
        save('deco_neon_on' if on else 'deco_neon',a,150,px_anchor=(75,0),trim=False,at=[1130,104])
def lanterns_():
    a=N_(118,112); seg(a,(4,8),(112,8),4.4,'#a87442',lw=1.4); a.smooth([(4,30),(14,22),(26,10)],False).paint(None,L,5.4); a.smooth([(4,30),(14,22),(26,10)],False).paint(None,'#a87442',3); a.rrect(0,2,7,34,2).paint(cyl(0,7,[(0,'#c98f52'),(1,'#8a5a30')]),L,1.4)
    def lan(x,y,w,h,c):
        a.line((x,8),(x,y-h-4)).paint(None,L,1.4); a.rrect(x-w*.34,y-h-5,w*.68,5.4,1.6).paint('#f6c64a',L,1.3); q=[(x-w*.34,y-h),(x-w*.98,y-h*.42),(x-w*.90,y+h*.18),(x-w*.30,y+h),(x+w*.30,y+h),(x+w*.90,y+h*.18),(x+w*.98,y-h*.42),(x+w*.34,y-h)]; a.smooth(q,True,.13).paint(rad(x-w*.3,y-h*.35,w*1.8,(0,lt(c,.55)),(.45,c),(1,dk(c,.34))),L,1.6); a.save(); a.smooth(q,True,.13).clip()
        for k in (.32,.70): a.ell(x,y,w*k,h*1.15).paint(None,dk(c,.42),1.1,.9)
        a.line((x,y-h),(x,y+h)).paint(None,dk(c,.42),1.1,.9); [a.ell(x+d*w,y+e*h,1.5).paint('#ffe9a0',a=.9) for d,e in ((-.5,.1),(.16,-.1),(.5,.2),(-.16,.42))]; a.ell(x-w*.42,y-h*.40,w*.22,h*.20,-.5).paint('#ffffff',a=.75); a.restore(); a.rrect(x-w*.30,y+h-1,w*.6,4.6,1.4).paint('#f6c64a',L,1.3); a.ell(x,y+h+6,2.2).paint('#f6c64a',L,1); [a.line((x+d*.5,y+h+8),(x+d,y+h+21)).paint(None,c,1.7) for d in (-3.6,-1.2,1.2,3.6)]
    lan(32,44,14.5,18,'#ee4f45'); lan(64,54,16,20,'#ffc23a'); lan(97,43,14.5,18,'#4aa8d8'); save('deco_lanterns',a,118,px_anchor=(0,8),at=[98,112],glow=[[32,36],[64,46],[97,35]])
def bulbs_():
    from awning import bulb
    w=229.6; sag=26; f=lambda t:(4+w*t,6+4*sag*t*(1-t))
    for on in (0,1):
        a=N_(238,62); P=[f(t) for t in (.1,.3,.5,.7,.9)]
        if on: [pool(a,x,y+13,24,24,'#ffcf62',.75) for x,y in P]
        a.line(*[f(t) for t in np.linspace(0,1,25)]).paint(None,L,2); a.line(*[f(t) for t in np.linspace(0,1,25)]).paint(None,'#5a4a42',.7); [bulb(a,x,y+13,1.25,bool(on)) for x,y in P]; save('deco_bulbs_on' if on else 'deco_bulbs',a,238,px_anchor=(4,6),trim=False,at=[98,108],step=w,count=5)
def plants():
    a=N_(140,132); a.c.translate(12,0); pool(a,66,124,54,7,'#3a1c22',.4)
    # areca palm, kumquat, snake plant
    for i in range(11):
        t=-1.35+i*.27; l=62*(1-.13*abs(t)); x,y=40,84; tip=(x+math.sin(t)*l*.86,y-l*math.cos(t*.78)); mid=(x+math.sin(t)*l*.42,y-l*.62*math.cos(t*.45)); a.smooth([(x,y),mid,tip],False).paint(None,'#2f5a22',2.6)
        for k in range(7):
            u=.30+k*.11; X=x+(tip[0]-x)*u+(mid[0]-(x+tip[0])/2)*4*u*(1-u); Y=y+(tip[1]-y)*u+(mid[1]-(y+tip[1])/2)*4*u*(1-u); [a.smooth([(X,Y),(X+math.cos(t-1.57+s*.75)*8,Y+math.sin(t-1.57+s*.75)*8-1.6),(X+math.cos(t-1.57+s*.62)*15,Y+math.sin(t-1.57+s*.62)*15),(X+math.cos(t-1.57+s*.5)*8,Y+math.sin(t-1.57+s*.5)*8+1.8)],True,.14).paint('#8ccc58' if (i+k)%2 else '#68ab44','#3f7a2c',.8) for s in (-1,1)]
    def pot(x,y,w,h,c): a.poly([(x-w,y-h),(x+w,y-h),(x+w*.72,y),(x-w*.72,y)]).paint(cyl(x-w,x+w,[(0,lt(c,.15)),(.25,lt(c,.45)),(.6,c),(1,dk(c,.28))]),L,1.6); a.rrect(x-w*1.12,y-h-6,w*2.24,8,2.4).paint(cyl(x-w,x+w,[(0,lt(c,.2)),(.25,lt(c,.55)),(.6,lt(c,.08)),(1,dk(c,.2))]),L,1.6)
    pot(40,120,19,32,'#f1ece0'); [a.line((x,96),(x+(40-x)*.2,113)).paint(None,'#6f9ad0',2.2,.8) for x in (30,40,50)]
    canopy(a,[(78,74,15),(102,74,15),(90,56,18),(80,64,13),(101,62,13)],('#3f7a3a','#5a9a45','#7fbf55','#b0dc76'),4,L,1.5); [ball(a,x,y,4.4,None,'#ffa23a',0,L,1.1) for x,y in ((78,72),(90,64),(102,74),(84,56),(98,54),(92,78),(74,62),(106,64))]; seg(a,(90,82),(90,98),4,'#9a6a42',lw=1.3); pot(90,124,16,25,'#d9704a')
    for i,(d,h) in enumerate(((-9,24),(9,26),(-4.6,34),(4.6,38),(0,44))): x=64+d*.5; X=64+d*1.15; a.smooth([(x-3.4,104),(X-4,104-h*.55),(X+d*.12,104-h),(X+4,104-h*.55),(x+3.4,104)],True,.10).paint(lin(X-4,0,X+4,0,(0,'#e8e07a'),(.3,'#6fae4c'),(.72,'#4f8a3e'),(1,'#d9cf6a')),L,1.2)
    pot(64,127,12,20,'#5a9ac0'); save('deco_plants',a,140,px_anchor=(76,126),at=[1190,431],also=[152,431])
def boardd():
    a=N_(84,108); pool(a,44,99,34,6,'#3a1c22',.45); [seg(a,p,q,5,'#a8743f',lw=1.4) for p,q in (((66,14),(77,96)),)]; q=[(14,8),(64,8),(70,98),(8,98)]; a.poly(q).paint(lin(8,8,70,98,(0,'#e8b87a'),(.5,'#c98d50'),(1,'#9a6433')),L,1.8); i=[(19,14),(59.4,14),(63.4,84),(15,84)]; a.poly(i).paint(lin(15,14,63,84,(0,'#3f5a52'),(1,'#26403a')),L,1.5); a.poly([(13.6,88),(65,88),(65.6,93),(13,93)]).paint('#8a5a30',L,1)
    W='#fff8e6'; a.save(); a.poly(i).clip(); [a.ell(x,y,w,h).paint('#ffffff',a=.05) for x,y,w,h in ((30,60,24,9),(50,30,20,7))]
    # chalk drawings: noodle bowl, bread, coffee
    a.ell(39,38,14,14,0,0,math.pi).paint(None,W,1.7); a.line((24.6,38),(53.4,38)).paint(None,W,1.7); [a.smooth([(x,34),(x-2,29),(x+1.6,25),(x,20)],False).paint(None,'#ffd98a',1.5) for x in (32,39,46)]; a.line((44,37),(56,24)).paint(None,'#ff9a8a',1.6); a.line((47,37),(58.6,27)).paint(None,'#ff9a8a',1.6); a.line((34,53),(44,53)).paint(None,W,1.6)
    a.smooth([(20,68),(26,62.6),(36,62.6),(42,68),(36,73),(26,73)],True,.15).paint(None,'#ffd98a',1.7); [a.line((x,71),(x+3,65)).paint(None,'#ffd98a',1.3) for x in (25,30,35)]; a.poly([(48,61),(58,61),(56.6,75),(49.4,75)]).paint(None,'#a9e0ff',1.6); a.line((49,66),(57.4,66)).paint(None,'#a9e0ff',1.3); a.line((54,61),(57,55)).paint(None,'#ff9a8a',1.5); [a.smooth([(x,79.6),(x+3,78.4),(x+6,79.6),(x+9,78.4)],False).paint(None,W,1.1,.7) for x in (22,36,48)]; a.restore(); a.line((16.4,10.6),(62,10.6)).paint(None,'#ffe9c0',1.3,.8); heart(a,39,8,5,lw=1.2); save('deco_board',a,84,px_anchor=(40,99),at=[526,431])
BC=[(0,'#cfa566'),(.2,'#f0d9ac'),(.5,'#dab884'),(1,'#a07c4a')]
def pole(a,p,q,w=6):
    seg(a,p,q,w,'#dab884',lw=1.3); n=math.hypot(q[0]-p[0],q[1]-p[1]); m=max(1,int(n/20)); dx,dy=(q[0]-p[0])/n,(q[1]-p[1])/n
    for i in range(1,m+1): u=i/(m+1); X,Y=p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u; a.line((X-dy*w*.56,Y+dx*w*.56),(X+dy*w*.56,Y-dx*w*.56)).paint(None,'#8a5f22',1.5)
def slats(a,x0,x1,y0,y1,n):
    w=(x1-x0)/n; a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).paint('#8a5f22',L,1.4)
    for i in range(n): x=x0+i*w; a.rrect(x+.5,y0+.6,w-1,y1-y0-1.2,1.4).paint(cyl(x,x+w,BC)); a.line((x+1,y0+(y1-y0)*(.32+.34*(i%2))),(x+w-1,y0+(y1-y0)*(.32+.34*(i%2)))).paint(None,'#8a5f22',1.1,.9)
def bamboo():
    a=N_(144,112); cx=72; pool(a,cx+4,104,60,7,'#3a1c22',.4); slats(a,17,127,31,103,13); [pole(a,(x,30),(x,106),7) for x in (15,129)]; pole(a,(15,92),(129,92),5.4); pole(a,(15,44),(129,44),4.4)
    q=[(17,8),(127,8),(136,28),(8,28)]; a.poly(q).paint('#8a5f22',L,1.6); a.save(); a.poly(q).clip()
    for i in range(12): u0,u1=i/12,(i+.92)/12; a.poly([(17+110*u0,8),(17+110*u1,8),(8+128*u1,28),(8+128*u0,28)]).paint(lin(0,8,0,28,(0,'#d3b078'),(1,'#efd5a2')))
    a.poly([(17,8),(127,8),(128,11),(16,11)]).paint('#ffffff',a=.25); a.restore(); a.poly(q).paint(None,L,1.6); pole(a,(6,30),(138,30),7); save('deco_bamboo_table',a,144,px_anchor=(72,8),at=[[376.5,330],[690.5,330],[1019,331]])
    a=N_(70,76); pool(a,38,69,26,5,'#3a1c22',.4); slats(a,10,58,18,64,7); a.ell(34,64,24,5).paint(None,L,0); a.smooth([(10,63),(20,67.6),(34,69),(48,67.6),(58,63)],False).paint(None,L,7); a.smooth([(10,63),(20,67.6),(34,69),(48,67.6),(58,63)],False).paint(None,'#dab884',4.6); a.ell(34,15,29,10.4).paint('#a87a30',L,1.6); a.ell(34,12.6,29,10.4).paint(lin(5,0,63,0,(0,'#f7e6c0'),(.5,'#e2c48e'),(1,'#b8925a')),L,1.6); [a.ell(34,12.6,29*k,10.4*k).paint(None,'#a87a30',.9,.8) for k in (.78,.56,.34)]; a.ell(22,8.6,8,2,-.2).paint('#ffffff',a=.7); save('deco_bamboo_stool',a,70,px_anchor=(34,2),at=[[281.5,365],[594,365],[916,365],[1092.5,364],[459,365],[766,365]])
    # little rack for chopsticks and sauce, stands on the bamboo table or the cloth
    a=N_(64,54); 
    for i,(x,t) in enumerate(((38,-4),(42,-1),(46,2),(50,5),(44,0))): seg(a,(x,34),(x+t,6+(i*5)%7),2.4,('#c99a5e','#e0bd86','#b97f42')[i%3],lw=1)
    a.rrect(9,16,10,24,3).paint(cyl(9,19,[(0,'#ff8a70'),(.4,'#e23d33'),(1,'#a01f28')]),L,1.3); a.rrect(11,8,6,9,2).paint('#5aa84a',L,1.2); a.rrect(22,20,10,20,3).paint(cyl(22,32,[(0,'#8a5a40'),(.4,'#5a2f1a'),(1,'#2f160c')]),L,1.3); a.rrect(24,13,6,8,2).paint('#ffd24a',L,1.2); slats(a,5,57,31,47,8); pole(a,(4,32),(58,32),4); pole(a,(4,46),(58,46),4); save('deco_caddy',a,64,px_anchor=(31,48),at=[[393,342],[708,342],[1038,343]])
def cloth():
    a=N_(142,70); w0=71; top=[(16,6),(126,6),(133,27),(9,27)]; c=a.c
    def drape(): 
        c.new_path(); c.move_to(9,27); c.line_to(133,27); c.line_to(136,53)
        for i in range(7,0,-1): x1=6+130*i/7; x0=6+130*(i-1)/7; c.curve_to(x1-4,63,x0+4,63,x0,53)
        c.close_path()
    drape(); a.paint('#fff8ea',L,1.6); a.save(); drape(); c.clip()
    for i in range(0,16,2): x=6+i*130/15; a.poly([(x,26),(x+8.6,26),(x+8.6+(x-71)*.02,66),(x+(x-71)*.02,66)]).paint('#e8534a',a=.62)
    for y in (34,50): a.poly([(0,y),(142,y),(142,y+8),(0,y+8)]).paint('#e8534a',a=.5)
    for i in range(8): x=6+130*i/7; a.poly([(x-6,27),(x+6,27),(x+4,62),(x-4,62)]).paint(lin(x-6,0,x+6,0,(0,'#5a1c28',0),(.5,'#5a1c28',.24),(1,'#5a1c28',0)))
    a.poly([(0,26),(142,26),(142,31),(0,31)]).paint(lin(0,26,0,32,(0,'#5a1c28',.28),(1,'#5a1c28',0))); a.restore(); drape(); a.paint(None,L,1.6); a.poly(top).paint('#fffaf0',L,1.6); a.save(); a.poly(top).clip()
    for i in range(0,14,2): u0,u1=i/13,(i+1)/13; a.poly([(16+110*u0,6),(16+110*u1,6),(9+124*u1,27),(9+124*u0,27)]).paint('#e8534a',a=.62)
    for y0,y1 in ((9,13),(18,23)): a.poly([(0,y0),(142,y0),(142,y1),(0,y1)]).paint('#e8534a',a=.5)
    pool(a,50,10,60,14,'#fff6da',.5); a.restore(); a.poly(top).paint(None,L,1.6); save('deco_cloth',a,142,px_anchor=(71,6),at=[[376.5,330],[690.5,330],[1019,330.5]],wide=[1,.84,1.02])
def season():
    # christmas tree in a red pot
    a=N_(118,160); cx=56; pool(a,cx+5,152,38,7,'#3a1c22',.42); a.poly([(cx-18,126),(cx+18,126),(cx+14,152),(cx-14,152)]).paint(cyl(cx-18,cx+18,[(0,'#f0706a'),(.3,'#ff9a90'),(.6,'#e2453f'),(1,'#a02a38')]),L,1.7); a.rrect(cx-21,121,42,8,2.4).paint(lin(cx-21,0,cx+21,0,(0,'#fff0b0'),(1,'#e0a02a')),L,1.6); seg(a,(cx,110),(cx,122),9,'#8a5a38',lw=1.5)
    for y,w,h in ((86,46,34),(64,38,32),(42,29,30),(22,20,26)):
        c=a.c; yb=y+h*.62; dip=lambda x:yb+5*(1-((x-cx)/w)**2); c.new_path(); c.move_to(cx,y-h*.52); c.curve_to(cx+w*.22,y-h*.05,cx+w*.62,y+h*.34,cx+w,yb); n=5
        for i in range(n): x0=cx+w-2*w*i/n; x1=cx+w-2*w*(i+1)/n; c.curve_to(x0-w*.08,dip(x0)+7,x1+w*.08,dip(x1)+7,x1,dip(x1))
        c.curve_to(cx-w*.62,y+h*.34,cx-w*.22,y-h*.05,cx,y-h*.52); c.close_path(); a.paint(lin(cx-w,y,cx+w,y+h*.5,(0,'#6fc06a'),(.4,'#3f9a55'),(1,'#1f6440')),L,1.7)
        a.smooth([(cx-w*.72,y+h*.58),(cx-w*.34,y+h*.16),(cx-w*.06,y-h*.24)],False).paint(None,'#b8eaa0',2.6,.6)
    for y,w in ((102,38),(80,31),(57,23),(35,14)): a.smooth([(cx-w,y-6),(cx-w*.4,y+2),(cx+w*.3,y+1),(cx+w*.9,y-8)],False).paint(None,L,4); a.smooth([(cx-w,y-6),(cx-w*.4,y+2),(cx+w*.3,y+1),(cx+w*.9,y-8)],False).paint(None,'#ffe08a',2.2)
    [ball(a,cx+x,y,5,None,c,0,L,1.3) for x,y,c in ((-28,100,'#ee4f45'),(-6,106,'#4aa8e8'),(20,103,'#ffc23a'),(34,96,'#ee4f45'),(-20,80,'#ffc23a'),(6,84,'#ee4f45'),(24,76,'#b98af0'),(-12,60,'#4aa8e8'),(13,58,'#ffc23a'),(-3,38,'#ee4f45'),(8,34,'#4aa8e8'))]; pool(a,cx,11,20,20,'#fff0a0',.8); star(a,cx,12,11.5,lw=1.6); save('sea_tree',a,118,px_anchor=(cx,153),at=[1190,431])
    a=N_(78,62); a.smooth([(12,46),(14,30),(26,14),(44,7),(60,14),(68,28),(66,35),(58,28),(56,40),(56,48)],True,.10).paint(rad(28,20,50,(0,'#ff8a80'),(.45,'#e8453f'),(1,'#a8242f')),L,1.7); a.smooth([(22,34),(28,21),(40,13)],False).paint(None,'#ffffff',3,.6); a.smooth([(46,16),(54,24),(57,34)],False).paint(None,'#8a1c28',1.4,.8); B=[(10,47),(19,49),(29,50.4),(39,50.4),(49,49),(58,47)]; [a.ell(x,y,7.6,6.8).paint('#fffaf4',L,2.8) for x,y in B]; [a.ell(x,y,7.6,6.8).paint(rad(x-3,y-3,11,(0,'#ffffff'),(1,'#ddd6e0'))) for x,y in B]; ball(a,67,38,7.6,7.2,'#f6f1f6',0,L,1.6); save('sea_santa',a,78,px_anchor=(35,53))
    # yellow apricot blossom, for Tet
    a=N_(142,164); cx=66; pool(a,cx+5,154,38,7,'#3a1c22',.42); br=[((66,126),(62,104),(70,84),(62,62),(68,34)),((64,100),(48,86),(34,72),(18,64)),((68,84),(86,72),(102,64),(122,48)),((63,64),(48,50),(40,34),(28,22)),((66,52),(82,38),(94,28),(102,14)),((36,74),(30,58),(18,46)),((100,65),(114,74),(130,74)),((66,36),(58,22),(60,10))]
    for i,b in enumerate(br): w=8 if i==0 else 4.6 if i<5 else 3; a.smooth(b,False).paint(None,L,w+2.8)
    for i,b in enumerate(br): w=8 if i==0 else 4.6 if i<5 else 3; a.smooth(b,False).paint(None,'#8a5a3c',w); a.smooth([(x-w*.18,y-w*.1) for x,y in b],False).paint(None,'#c9946a',w*.3,.8)
    r=random.Random(5); pts=[]
    for b in br[1:]+br[:1]:
        n=9 if b in br[1:5] else 6
        for k in range(n):
            u=.22+.78*k/(n-1) if b is not br[0] else .55+.45*k/(n-1); f=u*(len(b)-1); i0=min(int(f),len(b)-2); X=b[i0][0]+(b[i0+1][0]-b[i0][0])*(f-i0)+r.uniform(-7,7); Y=b[i0][1]+(b[i0+1][1]-b[i0][1])*(f-i0)+r.uniform(-7,7); pts.append((X,Y))
    for X,Y in pts[::3]: a.smooth([(X,Y),(X+5,Y-5),(X+11,Y-6),(X+7,Y)],True,.14).paint('#8fcf5a',L,.9)
    for X,Y in pts: q=r.uniform(5.4,7.2); t=r.uniform(0,2); [a.ell(X+math.cos(t+k*P2/5)*q*.62,Y+math.sin(t+k*P2/5)*q*.62,q*.50,q*.44,t+k*P2/5).paint(rad(X-1,Y-1,q*1.5,(0,'#ffb52a'),(.5,'#ffd93f'),(1,'#fff08a')),'#a8641a',.9) for k in range(5)]; a.ell(X,Y,q*.24).paint('#e8783a','#a8461a',.7)
    for x,y in ((34,82),(98,76),(80,46),(46,56)): a.line((x,y),(x,y+6)).paint(None,'#ffd24a',1.4); a.rrect(x-4.4,y+6,8.8,13,1).paint(lin(x-4,y,x+4,y+18,(0,'#ff6a5a'),(1,'#c2263a')),L,1.1); a.ell(x,y+12.4,2.2).paint('#ffd24a')
    a.poly([(cx-22,124),(cx+22,124),(cx+17,153),(cx-17,153)]).paint(cyl(cx-22,cx+22,[(0,'#5f8fd0'),(.25,'#cfe2fa'),(.55,'#7aa8e0'),(1,'#3a62a8')]),L,1.7); a.rrect(cx-25,118,50,9,2.6).paint(cyl(cx-25,cx+25,[(0,'#6f9ad8'),(.25,'#e3effc'),(1,'#3f68b0')]),L,1.6); a.poly([(cx-21.4,133),(cx+21.4,133),(cx+20,142),(cx-20,142)]).paint('#e8453f',L,1.3); star(a,cx,137.5,6,lw=1.1); save('sea_mai',a,142,px_anchor=(cx,154),at=[1190,431])
    a=N_(52,70); a.c.translate(26,36); a.c.rotate(-.12); a.c.translate(-26,-36); a.rrect(8,7,36,56,3).paint(lin(8,7,44,63,(0,'#ff7a6a'),(.45,'#e2393a'),(1,'#a81f30')),L,1.8); a.smooth([(8.6,9),(18,22),(26,26),(34,22),(43.4,9)],False).paint(None,'#ffd98a',1.7); a.ell(26,26,5.6).paint(rad(24,24,8,(0,'#fff6c0'),(1,'#f0b03a')),L,1.3); a.rrect(11.4,31,29.2,28.6,2).paint(None,'#ffd98a',1.2)
    for k in range(5): t=k*P2/5-.3; a.ell(26+math.cos(t)*5.4,45+math.sin(t)*5.4,4,3.4,t).paint('#ffd93f','#a8461a',.9)
    a.ell(26,45,2.2).paint('#e8783a','#a8461a',.7); a.line((12,13),(12,50)).paint(None,'#ffffff',1.8,.5); save('sea_lixi',a,52,.5,.5)
if __name__=='__main__':
    for w in sys.argv[1:] or ['wood','neon','lanterns_','bulbs_','plants','boardd','bamboo','cloth','season']: globals()[w](); print(w,flush=True)
