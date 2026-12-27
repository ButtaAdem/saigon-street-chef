"""The stall in front: posts, ledge, counters, shelves, painted new. Food tubs and bowls are cut from Butta's own mockup (through the finished day plate). Out: assets/stall-day.webp, stall-night.webp"""
from lib import *
from PIL import Image
PD=rd(HOME+'work/plate-day.png')
G1=lambda p:[(x/3.4,415+y/3.4) for x,y in p]; G2=lambda p:[(700+x/4,415+y/4) for x,y in p]; G3=lambda p:[(1000+x/4,415+y/4) for x,y in p]
def ellp(cx,cy,rx,ry,a0,a1,n=26): return [(cx+math.cos(t)*rx,cy+math.sin(t)*ry) for t in np.linspace(a0,a1,n)]
WOOD=dict(top0='#cdb999',top1='#e6d6bb',lip0='#b8946c',lip1='#96704c',plank='#a58a68')
def planks(a,quad,rows,rng,col,al=.38,cuts=2):
    tl,tr,br,bl=[np.array(p,float) for p in quad]; P=lambda u,v:tuple((tl*(1-v)+bl*v)*(1-u)+(tr*(1-v)+br*v)*u); vs=[(i/rows)**1.25 for i in range(1,rows)]
    for v in vs: a.line(P(0,v),P(1,v)).paint(None,col,.8,al)
    e=[0]+vs+[1]
    for i in range(rows):
        for _ in range(cuts): u=rng.uniform(.1,.9); a.line(P(u,e[i]),P(u,e[i+1])).paint(None,col,.7,al*.8)
        if rng.random()<.5: u=rng.uniform(0,.5); a.poly([P(u,e[i]),P(u+.4,e[i]),P(u+.4,e[i+1]),P(u,e[i+1])]).paint('#fff3d8' if rng.random()<.5 else '#b98f60',a=.10)
    for _ in range(int(rows*7)):   # a few quiet grain lines
        v=rng.uniform(.03,.97); u=rng.uniform(.0,.8); d=rng.uniform(.05,.16); a.smooth([P(u,v),P(u+d*.5,v+.006),P(min(1,u+d),v)],False).paint(None,col,.6,al*.45)
def base():
    a=full(); rng=random.Random(4); steel=lambda y0,y1,c0='#dfe6e8',c1='#c3ccd0':lin(0,y0,0,y1,(0,c0),(1,c1))
    # wall under the ledge
    a.poly([(0,500),(68,455),(1272,455),(1344,500),(1344,570),(1262,497),(80,497),(0,564)]).paint(lin(0,458,0,500,(0,'#7c3a33'),(.35,'#99493d'),(1,'#a9574a')))
    a.poly([(0,500),(70,455),(82,497),(0,564)]).paint(lin(0,470,60,520,(0,'#7f3c35'),(1,'#93463b'))); a.poly([(1344,500),(1272,455),(1262,497),(1344,570)]).paint(lin(1344,470,1284,520,(0,'#a4574a'),(1,'#93463b')))
    a.line((82,497),(70,462)).paint(None,L,.8,.55); a.line((1262,497),(1272,462)).paint(None,L,.8,.55)
    # inside of the counters
    a.poly([(0,684),(1344,684),(1344,756),(0,756)]).paint('#4a2e22'); a.poly([(414,684),(480,496),(706,496),(724,684),(724,756),(400,756)]).paint(lin(0,500,0,756,(0,'#5b372a'),(1,'#3d251d')))
    return a
def ledge(night):
    a=full(); T=[(0,461.5),(69,427.6),(1272,427.6),(1344,460),(1344,494),(1271,450.5),(70,450.5),(0,490)]; F=[(0,490),(70,450.5),(1271,450.5),(1344,494),(1344,508),(1272,462.6),(68,462.6),(0,508.5)]
    c=('#eef1f0','#d3dadc','#9aa4a8','#7f8a8f') if not night else ('#d9a867','#c38e4e','#8b5c30','#734722')
    a.poly(T).paint(lin(0,427,0,455,(0,c[1]),(.25,c[0]),(1,c[1])),L,1.3); a.poly(F).paint(lin(0,450,0,464,(0,c[2]),(1,c[3])),L,1.2); a.line((0,488.6),(70,449.4),(1271,449.4),(1344,492.6)).paint(None,'#ffffff' if not night else '#ffe0a6',1.3,.8)
    a.line((0,490.4),(70,450.8),(1271,450.8),(1344,494.2)).paint(None,L,1)
    for x0,x1,y in ((420,640,434),(700,760,440),(800,1050,433.5),(330,400,441),(1120,1190,437)): a.line((x0,y),(x1,y)).paint(None,'#ffffff' if not night else '#ffd998',.9,.45)
    return a
def posts(night):
    a=full()
    for x0,x1,yb,s in ((72.6,97.6,434,0),(1246.4,1271.4,434,1)):
        w=x1-x0; c=('#7f8a90','#b9c3c7','#dfe5e6','#8d989d') if not night else ('#5c3a24','#8f6038','#b07c48','#6b4428')
        a.poly([(x0,-4),(x1,-4),(x1,yb),(x0,yb)]).paint(lin(x0,0,x1,0,(0,c[2]),(.18,c[1]),(.60,c[1]),(.62,c[3]),(1,c[0])),L,1.4); a.line((x0+w*.6,-4),(x0+w*.6,yb)).paint(None,L,.8,.6); a.line((x0+2.4,0),(x0+2.4,yb-1)).paint(None,'#ffffff' if not night else '#ffd9a0',1.4,.55)
        if night: [a.line((x0+w*u,rng0),(x0+w*u+.6,rng0+l)).paint(None,'#4a2c1a',.6,.5) for u,rng0,l in ((.3,120,70),(.42,230,60),(.24,320,50),(.8,180,60),(.86,330,50))]
        a.poly([(x0-4,yb-7),(x1+4,yb-7),(x1+5,yb+1.5),(x0-5,yb+1.5)]).paint(lin(x0,0,x1,0,(0,c[2]),(1,c[0])),L,1.2)
        for x in (x0+1,x1-1): a.ell(x,yb-2.8,1.3).paint(c[3],L,.6)
    return a
LW=[(80,496.5),(480,496.5),(413.8,684.6),(0,684.6),(0,563.5)]; BW=[(704.5,500),(973,500),(1052.5,684.6),(723,684.6)]; ST=[(974.5,494.8),(1262,494.8),(1344,565.5),(1344,684.6),(1064.5,684.6)]
def counters():
    a=full(); rng=random.Random(9); W=WOOD
    # sides that face the middle and the gap between wood and steel
    a.poly([(480,496.5),(488,496.5),(446,700),(413.8,702),(413.8,684.6)]).paint(lin(420,0,480,0,(0,'#8a6240'),(1,'#6e4a32')),L,1.1); a.poly([(973,500),(976,495),(1064.5,684.6),(1064.5,704),(1052.5,702),(1052.5,684.6)]).paint(lin(980,500,1060,690,(0,'#6d777c'),(1,'#8d979b')),L,1.1); a.poly([(697,500),(704.5,500),(723,684.6),(723,702),(706,692)]).paint('#6e4a32',L,1.1)
    for q,x0,x1 in ((LW,0,413.8),(BW,723,1052.5)):
        a.poly(q).paint(lin(0,497,0,685,(0,W['top0']),(.5,mix(W['top0'],W['top1'],.62)),(1,W['top1'])),L,1.3); a.save(); a.poly(q).clip()
        planks(a,[(80 if x0==0 else 704.5,498),(480 if x0==0 else 973,498),(x1,684.6),(-70 if x0==0 else x0,684.6)],6,rng,W['plank']); a.poly([(x0-60,679.5),(x1+30,679.5),(x1+30,685),(x0-60,685)]).paint('#fff4d8',a=.55); a.restore(); a.poly(q).paint(None,L,1.3)
        a.poly([(x0,684.6),(x1,684.6),(x1,702),(x0,702)]).paint(lin(0,684,0,702,(0,W['lip0']),(1,W['lip1'])),L,1.3); a.line((x0,686.4),(x1-1,686.4)).paint(None,'#e4bf8c',1,.7)
        for y,u0,u1 in ((692,.1,.45),(695.5,.55,.86),(690.4,.62,.75),(697.5,.2,.32)): a.line((x0+(x1-x0)*u0,y),(x0+(x1-x0)*u1,y)).paint(None,'#6e4a2c',.7,.45)
    # steel counter
    a.poly(ST).paint(lin(1000,495,1240,690,(0,'#a9b5bb'),(.35,'#c6d0d4'),(.62,'#d9e1e3'),(1,'#bcc7cc')),L,1.3); a.save(); a.poly(ST).clip()
    for x,w,al in ((1105,34,.22),(1168,16,.16),(1290,40,.18)): a.poly([(x,490),(x+w,490),(x+w+66,690),(x+66,690)]).paint('#ffffff',a=al)
    for x0,x1,y in ((1080,1190,560),(1210,1300,598),(1100,1160,650),(1240,1330,520),(1290,1340,668)): a.line((x0,y),(x1,y)).paint(None,'#ffffff',.8,.45)
    a.poly([(970,490),(1270,490),(1290,512),(975,512)]).paint(lin(0,494,0,514,(0,'#4b5a66',.30),(1,'#4b5a66',0))); a.restore(); a.poly(ST).paint(None,L,1.3); a.line((976.6,497),(1065.4,683)).paint(None,'#ffffff',1.6,.9); a.line((1066,683.2),(1344,683.2)).paint(None,'#ffffff',1.7,.95)
    a.poly([(1064.5,684.6),(1344,684.6),(1344,704.6),(1064.5,704.6)]).paint(lin(0,685,0,705,(0,'#9eaab0'),(1,'#7e8a91')),L,1.3); a.line((1066,686.6),(1344,686.6)).paint(None,'#e7eced',1,.7)
    # steel work top that carries the grill
    q=[(486,497),(698,497),(707,622),(443,622)]; a.poly(q).paint(lin(0,497,0,622,(0,'#8d989e'),(.4,'#aab5ba'),(1,'#c2cccf')),L,1.3); a.save(); a.poly(q).clip(); a.poly([(480,495),(560,495),(500,625),(440,625)]).paint('#ffffff',a=.12); a.poly([(590,495),(620,495),(600,625),(565,625)]).paint('#ffffff',a=.12); a.poly([(440,495),(710,495),(710,512),(440,512)]).paint(lin(0,497,0,512,(0,'#4b5a66',.35),(1,'#4b5a66',0))); a.restore()
    # steel shelf for the pork, the noodles and the plate
    a.poly([(449,622),(703,622),(706.5,680),(445.5,680)]).paint(lin(0,622,0,680,(0,'#a4b0b6'),(.4,'#c3cdd1'),(1,'#d8dfe1')),L,1.4); a.poly([(451,623.5),(701,623.5),(701.6,632),(450.4,632)]).paint(lin(0,623,0,633,(0,'#4b5a66',.5),(1,'#4b5a66',0))); a.poly([(445.5,680),(706.5,680),(706.5,691.5),(445.5,691.5)]).paint(lin(0,680,0,692,(0,'#98a4aa'),(1,'#7a868c')),L,1.4); a.line((447.5,682),(704.5,682)).paint(None,'#eef2f2',1,.85)
    for x in (455,697): a.ell(x,686.4,1.7).paint('#d4dadc',L,.7)
    return a
def shelves():
    a=full(); wd=lambda x0,x1:(a.poly([(x0,702),(x1,702),(x1,757),(x0,757)]).paint(lin(x0,0,x1,0,(0,'#a87e54'),(1,'#7d5736')),L,1.1),a.line((x0+1.6,704),(x0+1.6,757)).paint(None,'#d6ae7c',.9,.6))
    a.poly([(0,702),(414,702),(414,757),(0,757)]).paint(lin(0,702,0,757,(0,'#3a231c'),(.5,'#553527'),(1,'#604030'))); a.poly([(723,702),(1052,702),(1052,757),(723,757)]).paint(lin(0,702,0,757,(0,'#3a231c'),(.5,'#553527'),(1,'#604030')))
    # pot on the shelf
    a.poly([(56,722),(168,722),(168,757),(56,757)]).paint(lin(56,0,168,0,(0,'#c4ccd0'),(.2,'#e4e9ea'),(.55,'#a7b1b6'),(1,'#7f8a90')),L,1.2)
    for s,x in ((-1,55),(1,169)): a.smooth([(x,730),(x+s*12,725),(x+s*13,736),(x+s*3,744)],False).paint(None,L,6); a.smooth([(x,730),(x+s*12,725),(x+s*13,736),(x+s*3,744)],False).paint(None,'#a9b3b8',3.6)
    a.ell(112,722,59,14.5).paint('#98a3a8',L,1.2); a.ell(112,719.5,56,12.5).paint(lin(60,0,165,0,(0,'#dfe5e6'),(.5,'#b9c3c7'),(1,'#939da2')),L,1); a.ell(88,716,18,3,-.06).paint('#ffffff',a=.8); a.smooth([(97,716),(99,707),(125,707),(127,716)],False).paint(None,L,5.4); a.smooth([(97,716),(99,707),(125,707),(127,716)],False).paint(None,'#8e999e',3)
    def pile(cx,w,n,top,c,ring): 
        for i in range(n,-1,-1): y=top+i*6.2; a.ell(cx,y+2,w,12.5).paint(dk(c,.22),L,1.1); a.ell(cx,y,w,12.5).paint(lin(cx-w,0,cx+w,0,(0,lt(c,.4)),(.5,c),(1,dk(c,.16))),L,1.1)
        a.ell(cx,top,w*.66,7.6).paint(lin(cx-w,0,cx+w,0,(0,dk(c,.10)),(1,lt(c,.3))),ring,.9); a.ell(cx-w*.5,top-6,w*.24,2,-.35).paint('#ffffff',a=.7)
    pile(234,45,6,718,'#efe9df','#b9aea0'); pile(339,43,6,718,'#efe9df','#b9aea0'); wd(-4,11); wd(393,409)
    # two woven baskets and the bin
    def basket(cx,w,top,c):
        q=[(cx-w,top+4),(cx+w,top+4),(cx+w-6,760),(cx-w+6,760)]; a.poly(q).paint(lin(cx-w,0,cx+w,0,(0,lt(c,.3)),(.45,c),(1,dk(c,.3)))); a.save(); a.poly(q).clip()
        for j in range(5):
            y=top+12+j*7
            for i in range(-6,7): x=cx+i*w/6.6+(j%2)*w/13; a.ell(x,y,w/14,2.6).paint(lt(c,.32) if i<2 else c,dk(c,.45),.7)
        a.restore(); a.poly(q).paint(None,L,1.2); a.ell(cx,top+3,w+1.5,12).paint(lt(c,.22),L,1.2); a.ell(cx,top+4,w-6,8.6).paint(dk(c,.42),L,.9)
    basket(792,40,709,'#cf9f58'); a.save(); a.ell(792,713,33,8).clip()
    for x,y,r in ((772,716,10),(790,712,11),(809,716,10)): ball(a,x,y,r,r*.9,'#8bbf4e',lw=.9)
    a.restore(); basket(884,40,711,'#5f93bd'); a.save(); a.ell(884,715,33,8).clip()
    for x,y,r in ((866,717,10),(884,713,11),(903,717,10)): ball(a,x,y,r,r*.9,'#ef9a3d',lw=.9)
    a.restore(); wd(728,741)
    # steel cabinet
    a.poly([(1064.5,704.6),(1344,704.6),(1344,757),(1064.5,757)]).paint(lin(0,705,0,757,(0,'#7b878e'),(.3,'#96a2a8'),(1,'#a3aeb3')),L,1.3); a.poly([(1064.5,705),(1344,705),(1344,712),(1064.5,712)]).paint(lin(0,705,0,713,(0,'#2c3338',.5),(1,'#2c3338',0)))
    for x0,x1 in ((1082,1223),(1227,1346)): a.rrect(x0,716,x1-x0,50,2).paint(lin(x0,716,x1,760,(0,'#b6c0c4'),(1,'#98a4aa')),L,1); a.line((x0+3,718),(x1-3,718)).paint(None,'#e8edee',1,.8)
    for x in (1206,1238): a.rrect(x,732,6.5,30,3).paint(lin(x,0,x+6.5,0,(0,'#eef2f2'),(1,'#7f8a90')),L,1)
    # brick base under the grill with a dark niche and a basket of charcoal
    a.poly([(446,691.5),(706,691.5),(706,757),(446,757)]).paint('#7b4a3c'); a.save(); a.poly([(446,691.5),(706,691.5),(706,757),(446,757)]).clip(); rng=random.Random(2)
    for j in range(5):
        y=692+j*13; x=446-(j%2)*17
        while x<706: a.rrect(x+.8,y+.8,32.4,11.4,1.4).paint(mix('#b5604a',rng.choice(['#c97a5c','#a35040','#bd6d52']),rng.random())); a.line((x+2.4,y+2.6),(x+30,y+2.6)).paint(None,'#e0a184',.8,.4); x+=34
    a.restore(); a.poly([(446,691.5),(706,691.5),(706,700),(446,700)]).paint(lin(0,691,0,702,(0,'#2a1410',.55),(1,'#2a1410',0))); a.poly([(446,691.5),(706,691.5),(706,757),(446,757)]).paint(None,L,1.2)
    a.rrect(496,703,160,60,3).paint(lin(0,703,0,757,(0,'#21130f'),(1,'#3b231b')),L,1.3); a.rrect(498,705,156,60,2).paint(None,'#5b372a',1.2)
    for x,y,r in ((520,752,13),(544,755,12),(566,751,14),(592,754,13),(616,751,13),(636,755,11),(556,741,11),(580,740,12),(604,741,11)): n=6; ph=x*.7; a.smooth([(x+math.cos(ph+i*P2/n)*r,y+math.sin(ph+i*P2/n)*r*.7) for i in range(n)],True,.08).paint('#4b4348','#150d0d',1); a.smooth([(x-3+math.cos(ph+i*P2/n)*r*.55,y-3+math.sin(ph+i*P2/n)*r*.34) for i in range(n)],True,.1).paint('#6d646a')
    return a
def bin_(): 
    a=full()
    b=[(963,704),(966,697),(1028,697),(1034,703),(1048,729),(1046,737),(985,737),(976,729)]; a.poly([(976,730),(1047,730),(1044,757),(979,757)]).paint(lin(976,0,1047,0,(0,'#6d9a7a'),(1,'#46705a')),L,1.3); a.smooth(b,True,.06).paint('#7fae8b',L,1.3); a.poly([(970,703),(1025,703),(1040,729),(984,729)]).paint('#31483d',L,1); a.save(); a.poly([(970,703),(1025,703),(1040,729),(984,729)]).clip()
    a.poly([(980,732),(984,716),(996,711),(1003,722),(1012,732)]).paint('#f3efe6',L,.9); a.poly([(1008,732),(1014,714),(1026,711),(1034,720),(1040,732)]).paint('#e6dfd2',L,.9); a.restore()
    return a
def chopsticks(a,x=88.5,y=520):
    """bamboo cup with chopsticks"""
    for i,(dx,top,c) in enumerate(((-15,455,'#8b5a34'),(-10,447,'#c99a5e'),(-3,452,'#e0bd86'),(4,449,'#cf9d58'),(9,440,'#b97f42'),(15,443,'#d9a95f'),(20,446,'#a86f38'))): seg(a,(x+dx*.55,y-40),(x+dx,top),2.6,c,lw=.9)
    b=[(x-21,y-37),(x+20,y-37),(x+19.5,y-3),(x+14,y+1.5),(x-15,y+1.5),(x-20.5,y-3)]; a.poly(b).paint(lin(x-21,0,x+20,0,(0,'#e2b272'),(.3,'#d39c58'),(1,'#9b6530')),L,1.3); a.ell(x-.5,y-37,20.5,5.6).paint('#7a4a26',L,1.2); a.save(); a.poly([(x-22,y-37),(x+20,y-37),(x+20,y-28),(x-22,y-28)]).clip()
    for i,(dx,top,c) in enumerate(((-15,455,'#8b5a34'),(-3,452,'#e0bd86'),(9,440,'#b97f42'),(15,443,'#d9a95f'))): pass
    a.restore(); a.smooth([(x-21,y-37),(x-10,y-32.4),(x,y-31.4),(x+10,y-32.4),(x+20,y-37)],False).paint(None,L,1.1); a.line((x-15.5,y-28),(x-15,y-6)).paint(None,'#fff0cf',2,.65); a.line((x-20,y-20),(x-10,y-16.8),(x+8,y-16.8),(x+19.6,y-20)).paint(None,'#8c5a2a',.9,.6)
def jug(a,x=1218,y=544):
    """glass jug of iced tea, painted clean"""
    seg_=[(x+27,452-0),(x+42,449),(x+46,462),(x+44,488),(x+36,510),(x+30,516)]; a.smooth(seg_,False).paint(None,L,8.6); a.smooth(seg_,False).paint(None,'#cfe0e2',6); a.smooth([(p[0]-1.2,p[1]-.8) for p in seg_],False).paint(None,'#ffffff',2,.9)
    body=[(x-30,440),(x-27,433),(x-12,428),(x+8,428),(x+26,433),(x+29,441),(x+27,452),(x+27,470),(x+32,500),(x+35,522),(x+27,538),(x+10,544.5),(x-10,544.5),(x-26,538),(x-33,522),(x-31,500),(x-25,470),(x-25,452)]
    a.smooth(body,True,.12).paint('#dcecec',L,1.4); a.save(); a.smooth(body,True,.12).clip(); a.poly([(x-40,466),(x+40,466),(x+40,550),(x-40,550)]).paint(lin(x-34,0,x+36,0,(0,'#f7cf63'),(.45,'#f0b93c'),(1,'#d08a22'))); a.poly([(x-40,505),(x+40,505),(x+40,550),(x-40,550)]).paint(lin(0,505,0,546,(0,'#c97a1c',0),(1,'#c06f18',.55)))
    a.ell(x,466,28,5.4).paint('#ffe59a','#b77a20',.8)
    for i,(dx,dy,s,r) in enumerate(((-13,474,9,.2),(6,471,10,-.25),(17,482,8,.4),(-4,487,9,.6),(-18,494,8,-.2),(12,498,8,.1))):
        c,s_=math.cos(r),math.sin(r); q=[(x+dx+(u*c-v*s_)*s,dy+(u*s_+v*c)*s*.86) for u,v in ((-.8,-.8),(.8,-.8),(.8,.8),(-.8,.8))]; a.smooth(q,True,.06).paint('#fff3c4','#e2a83c',.8,.80); a.line(q[0],q[1]).paint(None,'#ffffff',1.2,.9)
    for dx,dy in ((10,524),(-14,520)): a.ell(x+dx,dy,9.5,7,.3).paint('#ffe36a','#c98a1c',.9,.9); a.ell(x+dx,dy,7,5,.3).paint('#fff2a6',a=.9); [a.line((x+dx,dy),(x+dx+math.cos(t)*7,dy+math.sin(t)*5)).paint(None,'#e6b030',.7,.8) for t in np.linspace(0,P2,7)[:-1]]
    a.poly([(x-29,470),(x-21,470),(x-24,528),(x-30,522)]).paint('#ffffff',a=.55); a.poly([(x-20,470),(x-17.6,470),(x-20,524),(x-22,520)]).paint('#ffffff',a=.4); a.restore(); a.ell(x-1,436.5,26.5,6.4).paint('#f2fafa','#5b6d74',.9,.8); a.smooth([(x-29,440),(x-35,437),(x-28,434)],False).paint(None,L,1.6); a.smooth(body,True,.12).paint(None,L,1.4)
def things():
    """food that stands on the counter, cut from the mockup"""
    T=[]; I=lambda *k,**w:T.append((*cutpoly(PD,*k,**w),))
    bowl=ellp(241,706,163.5,93.5,math.pi,P2)+[(405,712),(390,757),(362,799),(320,833),(302,850),(270,858),(240,861),(210,858),(182,850),(165,834),(130,803),(94,760),(78,712)]
    beef=ellp(569,748,145,83.5,math.pi,P2)+[(713,765),(690,808),(640,842),(600,855),(569,858),(535,855),(490,840),(448,806),(426,765)]
    herb=ellp(878,752,142,82,math.pi,math.pi*1.47)+[(866,654),(872,648),(884,650),(893,648),(903,654),(916,654),(945,672)]+ellp(878,752,142,82,math.pi*1.67,P2)+[(1018,772),(996,812),(950,845),(910,858),(878,861),(840,858),(800,843),(756,808),(738,772)]
    for q in (bowl,beef,herb): I(G1(q))
    tubs=[[(63,300),(66,290),(74,286),(258,286),(278,256),(286,245),(297,241),(308,246),(308,258),(292,286),(299,295),(318,450),(317,466),(306,478),(299,540),(290,546),(95,546),(86,537),(78,476),(71,464)],
      [(318,300),(322,290),(332,287),(505,287),(524,254),(533,246),(545,246),(551,254),(546,268),(534,290),(546,300),(580,450),(579,466),(569,478),(556,540),(548,546),(362,546),(352,537),(341,474),(332,460)],
      [(568,300),(573,288),(584,285),(782,285),(795,291),(802,304),(851,450),(849,466),(838,477),(829,540),(819,547),(632,547),(620,537),(609,478),(600,464)],
      [(820,300),(826,288),(840,285),(1036,285),(1050,293),(1056,306),(1121,455),(1121,470),(1112,478),(1112,520),(900,548),(892,545),(884,480),(873,468)],
      [(893,515),(900,503),(912,499),(1130,499),(1143,505),(1150,517),(1229,695),(1227,711),(1222,718),(1222,742),(1000,784),(974,782),(950,757),(937,722),(908,580)],
      [(985,757),(992,743),(1005,739),(1230,739),(1245,745),(1253,757),(1339,933),(1337,950),(1326,960),(1318,1008),(1306,1025),(1290,1029),(1082,1029),(1066,1021),(1056,1000),(1046,957),(1038,940)]]
    for q in tubs: I(G2(q))
    ice=ellp(551,178,174,76.5,math.pi,math.pi*1.38)+[(500,110),(524,101),(545,100),(562,106),(582,112)]+ellp(551,178,174,76.5,math.pi*1.64,P2)+[(724,190),(717,232),(700,330),(684,430),(675,455),(640,480),(600,491),(545,495),(500,491),(455,476),(424,455),(414,430),(409,385),(385,350),(371,310),(371,285),(380,250),(388,232),(377,190)]
    I(G3(ice)); return T
def contact(im,x0,x1,y,h,al=.42,dx=5):
    """soft shadow on the counter, falls to the lower right"""
    cx=(x0+x1)/2+dx; w=(x1-x0)/2; shade(im,lambda a:a.ell(cx,y,w*1.04,h).paint('#fff'),4.5,'#4a2a2c',al); shade(im,lambda a:a.ell(cx-dx*.6,y+.5,w*.92,h*.55).paint('#fff'),1.6,'#38201f',al*.95)
def build(night=False):
    im=np.zeros((1512,2688,4),np.uint8)
    for f in (base,shelves,counters,bin_): put(im,f())
    put(im,ledge(night)); put(im,posts(night))
    # shadow of the ledge on the wall, and soft light on the wood from the upper left
    lit=full(); lit.save(); lit.poly(LW).clip(); pool(lit,150,560,330,170,'#fff2cf',.40); lit.restore(); lit.save(); lit.poly(BW).clip(); pool(lit,790,560,250,150,'#fff2cf',.36); lit.restore(); put(im,lit)
    # cutting board: one calm piece, lighter than before
    shade(im,lambda a:a.poly([(730,664),(950,664),(958,679),(740,679)]).paint('#fff'),4,'#4a2a2c',.45); shade(im,lambda a:a.poly([(910,560),(918,562),(958,664),(948,668)]).paint('#fff'),4,'#4a2a2c',.35)
    b=full(); rng=random.Random(5); top=[(728,557.6),(906,557.6),(914,561),(947.4,653),(946.6,660),(940,663),(739,663),(731.5,658.5),(723,566),(724,560)]; lip=[(731.5,655),(739,663),(940,663),(947.6,655),(948,667),(942.5,673.5),(739,673.5),(733,668)]
    b.poly(lip).paint('#c29a6c',L,1.4); b.smooth(top,True,.04).paint(lin(0,557,0,663,(0,'#e8d0ab'),(1,'#f3e0c2')),L,1.4); b.save(); b.smooth(top,True,.04).clip(); planks(b,[(726,558),(912,558),(947,663),(733,663)],4,rng,'#c5a47a',.30,0); b.poly([(724,558),(912,558),(913.4,561),(724,561)]).paint('#fff4da',a=.8); b.line((736,661),(942,661)).paint(None,'#fff0cf',1.2,.7); pool(b,800,585,150,60,'#fff8e4',.6); b.restore(); put(im,b)
    # contact shadows, then the food
    for x0,x1,y,h in ((48,96,666,7),(132,204,665,7),(224,294,666,7),(68,108,521,6),(1106,1172,537,7)): contact(im,x0,x1,y,h)
    for q in ([(722,548),(776,549),(782,556),(728,557)],[(790,548),(841,549),(848,556),(796,557)],[(857,548),(908,549),(914,556),(863,557)],[(980,524),(990,532),(1012,596),(1004,598)],[(944,606),(1000,606),(1000,614),(950,614)],[(966,670),(1030,670),(1038,678),(974,678)],[(1022,600),(1030,612),(1040,652),(1034,660)]): shade(im,lambda a:a.poly(q).paint('#fff'),3,'#4a2a2c',.5)
    c=full(); chopsticks(c)
    for s,(x,y) in things():
        # food a touch brighter and richer than the rest
        over(im,grade(s,(1.05,1.035,1.01),.93,1.12),int(x*2),int(y*2))
    put(im,c)
    g=full()   # one crisp highlight on each tub rim and the ice bucket
    for p,q in (((719,488.5),(757,488.5)),((783,488.7),(820,488.7)),((846,488.2),(892,488.2)),((909,488.2),(956,488.2)),((930,541.6),(980,541.6)),((952,601.6),(1005,601.6)),((721,531),(774,531)),((788,531),(840,531)),((852,531),(908,531))): g.line(p,q).paint(None,'#ffffff',1.1,.85)
    g.smooth([(1112,485),(1113,505),(1116,522)],False).paint(None,'#ffffff',3,.75); g.ell(1121,447,6,2,-.4).paint('#ffffff',a=.9); put(im,g)
    return im
def to_night(im):
    """evening on the stall: dusk from outside, warm pool from the bulbs"""
    o=grade(im,(.90,.83,.81),1.05,.97); h,w=im.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=((xx/2-672)/800)**2+((yy/2-470)/300)**2; g=np.exp(-d*1.25)[...,None]; v=o[...,:3].astype(np.float32); v=v*(1+g*np.array([.17,.09,-.02],np.float32))*(1-.16*np.clip((yy[...,None]/2-600)/156,0,1)); o[...,:3]=np.clip(v,0,255).astype(np.uint8); return o
def night_food(n,d):
    """the food stays the brightest thing at night: only a light evening tint on it"""
    m=np.zeros(n.shape[:2],np.uint8)
    for s,(x,y) in things(): h,w=s.shape[:2]; q=m[int(y*2):int(y*2)+h,int(x*2):int(x*2)+w]; np.maximum(q,s[...,3],out=q)
    m=cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32)[...,None]/255*.8; f=np.clip(d[...,:3]*np.array([.985,.94,.87],np.float32),0,255); n=n.copy(); n[...,:3]=np.clip(n[...,:3]*(1-m)+f*m,0,255).astype(np.uint8); return n
def out(name,im,q=88):
    a=im.copy(); clear=a[...,3]==0; near=cv2.dilate((~clear).astype(np.uint8),np.ones((7,7),np.uint8)); f=blurred(a,3); a[clear]=np.concatenate([f[clear][:,:3],np.zeros((clear.sum(),1),np.uint8)],1); a[(near==0)]=0
    Image.fromarray(a).save(ASSETS+name+'.webp',quality=q,method=6,alpha_quality=90,exact=False); print(name,os.path.getsize(ASSETS+name+'.webp')//1024,'KB')
FOOD=('noodles','beef','herbs','pate','mayo','chalua','dochua','cucumber','cilantro','ice')
def food(day):
    """the same food as own sprites, so it can squish: colours from the finished stall, shape from the cut-out"""
    for n,(s,(x,y)) in zip(FOOD,things()):
        h,w=s.shape[:2]; c=day[int(y*2):int(y*2)+h,int(x*2):int(x*2)+w,:3]; save('food_'+n,np.dstack([c,s[...,3]]),w/2,0,0,trim=False,at=[x,y])
    from gear import W_,keep; a=W_(1164,412,1286,560); pool(a,1223,543,42,9,'#3a1c22',.42); jug(a); keep('gear_jug',a,(1218,544))
if __name__=='__main__':
    d=build(False); wr(V+'stall-day.png',d); food(d); n=night_food(to_night(build(True)),d); wr(V+'stall-night.png',n)
    if 'out' in sys.argv: out('stall-day',d); out('stall-night',n)
