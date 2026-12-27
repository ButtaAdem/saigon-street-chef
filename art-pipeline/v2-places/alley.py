"""The alley: Butta's own street, cleaned. Posts and awning erased, shop insides painted new, air in front of the far side. Out: assets/street-alley-day.webp, street-alley-night.webp"""
from place import *; from ai import lama
from step3_plate_day import sign as sign_
def clean(which):
    """his street without posts, awning, pot handle and ladle"""
    p=V+f'alley_{which}_clean.png'
    if os.path.exists(p): return rd(p)
    im=rd(HOME+f'work/plate-{which}.png')[:H*2+40,:,:3]; s=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); m=np.zeros(s.shape[:2],np.uint8); 
    for x0,x1 in ((67,103),(1241,1277)): m[0:300,x0:x1]=255
    for x0,y0,x1,y1 in ((1054,128,1084,184),(1080,132,1108,186),(1110,128,1142,184),(1144,124,1180,182),(1206,98,1246,172),(1286,78,1338,160),(1030,118,1210,140)): m[y0:y1,x0:x1]=255
    o=lama(s,m); o=cv2.resize(o,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC); w=cv2.GaussianBlur(cv2.resize(m,(im.shape[1],im.shape[0])),(0,0),1.5)[...,None]/255.; im=(im*(1-w)+o*w).astype(np.uint8); wr(p,im); return im
def interior(a,x0,y0,x1,y1,kind,night,seed=1):
    """inside of a small shop: back wall, shelves with goods, lamp, someone at the counter"""
    r=random.Random(seed); w,h=x1-x0,y1-y0; wall=('#a27f63','#7a5a49') if not night else ('#ffdc98','#e8a75c'); ln=LS
    a.save(); a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).clip(); a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).paint(lin(0,y0,0,y1,(0,wall[1]),(.5,wall[0]),(1,wall[1]))); a.poly([(x0,y0),(x1,y0),(x1,y0+7),(x0,y0+7)]).paint('#2a1a1c',a=.35 if not night else .12)
    G=['#e2574c','#f0b645','#6fa8c9','#8fbf5e','#f3ead2','#d98a4a','#b884c0'];
    def shelf(yy,hh=11,pad=5):
        a.line((x0+pad,yy),(x1-pad,yy)).paint(None,'#5f4231',2); x=x0+pad+2
        while x<x1-pad-5:
            q=r.uniform(4,7.5); g=r.uniform(.5,1)*hh; c=r.choice(G)
            (a.rrect(x,yy-g-1,q,g,1) if r.random()<.6 else a.ell(x+q/2,yy-g*.45-1,q/2,g*.45)).paint(c,ln,.5); x+=q+r.uniform(.6,2.2)
    if kind=='food':
        shelf(y0+h*.34); 
        for u in (.2,.5,.8): lamp(a,x0+w*u,y0+14,.62,'#c9574a',10)
        a.rrect(x0+w*.60,y0+h*.44,w*.34,h*.18,1.5).paint('#f6ecd2',ln,.7); [a.line((x0+w*.64,y0+h*(.49+.05*i)),(x0+w*(.88-.06*i),y0+h*(.49+.05*i))).paint(None,'#c9574a',1) for i in range(3)]
    elif kind=='goods': [shelf(y0+h*k) for k in (.30,.50,.70)]
    elif kind=='cloth':
        a.line((x0+3,y0+8),(x1-3,y0+8)).paint(None,'#4a3830',1.4); x=x0+7
        while x<x1-8: c=r.choice(G+['#f4a6b8','#7cc0b0']); q=r.uniform(4.4,6); a.smooth([(x-1.5,y0+9),(x-q,y0+13),(x-q*.8,y0+17),(x-q*.62,y0+30+r.uniform(0,6)),(x+q*.62,y0+30),(x+q*.8,y0+17),(x+q,y0+13),(x+1.5,y0+9)],True,.06).paint(lin(x-q,0,x+q,0,(0,lt(c,.3)),(1,c)),ln,.6); x+=q*1.75
        shelf(y0+h*.74,9)
    elif kind=='cafe':
        shelf(y0+h*.36); lamp(a,x0+w*.3,y0+16,.7,'#3f7f78',10); lamp(a,x0+w*.72,y0+16,.7,'#3f7f78',10)
    a.restore()
def desk(a,x0,x1,y0,y1,c='#d8b483'):
    a.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]).paint(lin(0,y0,0,y1,(0,c),(1,dk(c,.22))),LS,.9); a.poly([(x0-2,y0-4),(x1+2,y0-4),(x1+2,y0),(x0-2,y0)]).paint(lt(c,.3),LS,.8); n=max(2,int((x1-x0)/16)); [a.line((x0+(x1-x0)*i/n,y0+2),(x0+(x1-x0)*i/n,y1)).paint(None,LS,.6,.45) for i in range(1,n)]
def street(which):
    night=which=='night'; im=clean(which)[:H*2].copy(); 
    # behind the awning: carry the upper floors further up
    y=226; k=np.minimum(np.arange(y)[::-1],20); im[:y]=im[y+k]; put(im,shadeband(night))
    a=A_(); N=night
    interior(a,153,200,232,276,'cafe',N,2); person(a,186,276,46,'#7fb0d8',apron='#f3ead2',face=1); desk(a,156,229,257,277); [a.rrect(x,248,6,8,1).paint(c,LS,.6) for x,c in ((164,'#e2574c'),(172,'#f0b645'),(216,'#8fbf5e'))]
    interior(a,304,190,400,272,'food',N,5); person(a,350,270,46,'#e9e2d0',hat='#ffffff',apron='#c9574a',face=-1); desk(a,308,396,250,273,'#c98a5e'); heap(a,312,340,247,'mango',2.6,1); [a.ell(x,246.5,5,2).paint('#ffffff',LS,.6) for x in (366,380)]
    interior(a,574,191,686,264,'food',N,8); person(a,612,266,45,'#f4a6b8',face=1); person(a,652,266,46,'#7a9a6a',hat='nonla',face=-1); desk(a,572,686,247,272,'#cfae83')
    interior(a,716,184,822,276,'goods',N,11); person(a,770,275,50,'#d98a4a',face=1,pose='wave'); 
    interior(a,912,192,1024,272,'cloth',N,14); person(a,964,274,47,'#8a6fb0',skin=1,face=-1); desk(a,980,1022,252,273,'#d8a870')
    interior(a,1062,192,1150,274,'goods',N,17); person(a,1100,274,48,'#5fa39a',face=1,skin=2); desk(a,1114,1148,253,274,'#b98457')
    # folding doors back in front
    for x0,x1,y0 in ((304,315,190),(389,401,190),(716,731,184),(808,823,184),(1132,1151,192)):
        n=4; w=(x1-x0)/n
        for i in range(n): a.poly([(x0+i*w,y0),(x0+(i+1)*w,y0),(x0+(i+1)*w,274),(x0+i*w,274)]).paint('#6f9c92' if i%2 else '#4f7f78',LS,.6)
    put(im,a if not night else grade(a.np(),(1.0,.92,.86)))
    # small stories
    a=A_(); laundry(a,560,690,121,[(.12,'shirt','#f4a6b8',.8),(.27,'towel','#7fc0d8',.8),(.42,'pants','#5a78a8',.85),(.58,'shirt','#f6d267',.8),(.74,'towel','#f7f1e2',.8),(.88,'shirt','#8fc27a',.75)],sag=3)
    cat(a,652,166.5,.62,'#f0a850','loaf',-1); pot_plant(a,424,280,9,'flower',seed=3); pot_plant(a,834,281,9,'bush',seed=6,c='#5f93bd'); pot_plant(a,694,281,8,'spiky',seed=6)
    put(im,a if not night else grade(a.np(),(.66,.60,.74)))
    s=grade(spr('sd_parked_red'),(1,1,1)); h=int(44*2); s=rsz(s,int(s.shape[1]*h/s.shape[0]),h); s=s if not night else grade(s,(.7,.62,.74)); shade(im,lambda q:q.ell(478,283,34,4).paint('#fff'),2,'#3a2030',.4); over(im,s,int(442*2),int(241*2))
    if night:   # window light spills on the pavement
        a=A_(); [pool(a,x,284,w,16,'#ffc466',.55) for x,w in ((200,66),(352,60),(630,70),(770,66),(968,70),(1106,60))]; [pool(a,x,y,w,h,c,.42) for x,y,w,h,c in ((202,143,70,26,'#6aa8ff'),(343,143,80,34,'#ff8a5a'),(347,177,66,20,'#ffc060'),(955,138,66,24,'#ff7a6a'),(767,176,70,18,'#7fe0d0'))]; put(im,a)
    # sidewalk and road
    a=A_(); rc=('#a5a6a8','#94969b') if not night else ('#6b6472','#5b5566'); a.poly([(0,298),(1344,298),(1344,360),(0,360)]).paint(lin(0,298,0,360,(0,rc[0]),(1,rc[1]))); a.poly([(0,289.5),(1344,289.5),(1344,298),(0,298)]).paint(lin(0,289,0,298,(0,'#d9cbb8' if not night else '#8a7a80'),(1,'#a8998a' if not night else '#64566a')),LS,.8)
    for x in range(-34,1344,102): a.poly([(x+2,322),(x+62,322),(x+64,325.6),(x,325.6)]).paint('#f3efe2' if not night else '#b9aaa8',a=.85)
    for x0,x1,y in ((60,180,309),(420,560,344),(700,860,311),(980,1100,350),(240,330,336)): a.line((x0,y),(x1,y)).paint(None,'#ffffff' if not night else '#cdb8b8',1.2,.22)
    if night: [pool(a,x,312,w,22,'#ffb45a',.26) for x,w in ((200,90),(352,90),(630,110),(770,90),(968,100),(1106,80))]
    put(im,a); im=soften(im,which); put(im,near(side_trees(which).np(),which))
    w=walk(('#e3cfb2','#d2b896') if not night else ('#a58476','#8d6a5e'),'#8f7a62' if not night else '#4e3640'); b=im.copy(); put(b,w)
    put(b,bed(which)); im=b; lantern_cord(im,which); im=light(im,which); return im
def shadeband(night): a=A_(); a.poly([(0,0),(1344,0),(1344,120),(0,120)]).paint(lin(0,60,0,120,(0,'#3a2432',.35 if night else .22),(1,'#3a2432',0))); return a
if __name__=='__main__':
    for n in ('day','night'):
        im=street(n) if 'pack' not in sys.argv else rd(V+f'street-alley-{n}.png'); wr(V+f'street-alley-{n}.png',im)
        if 'out' in sys.argv: out(f'street-alley-{n}',im)
