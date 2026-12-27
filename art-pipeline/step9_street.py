"""Step 9: delivery sprites and the scooter cockpit. Out: work/spr/*, work/delivery.json, assets/cockpit.webp"""
import sys,os,json,random,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np; from PIL import Image; from draw import *
import cut as C, step6_items as I, step5_customers as P5
from step6_items import S,trim,cut,polycut,flood,grade,clipto,_A,paste,star,leafy,O,W
from step5_customers import bleed,edge,film,recolor,INKC
import step3_plate_day as SP
X=HOME+'work/x16/'; A_=ASSETS; M={}; L=INKC
RD=lambda p:cv2.cvtColor(cv2.imread(p,-1),cv2.COLOR_BGRA2RGBA); X16=lambda n:cv2.imread(X+n+'.png')[...,::-1].copy()
def out(name,im,lh,meters,ax=.5,ay=1.0,tr=True,**k):
    """lh = height in world units at the reference distance (100 units = 1 metre), saved at 2x"""
    if tr: im=trim(im)
    cv2.imwrite(O+name+'.png',cv2.cvtColor(im,cv2.COLOR_RGBA2BGRA)); M[name]=dict(lw=round(lh*im.shape[1]/im.shape[0],2),lh=lh,ax=ax,ay=ay,m=meters,**k); return im
def matte(rgb,keep=None,lo=.35,hi=.75,e=5,sub=(),solid=(),only=None):
    h,w=rgb.shape[:2]
    if only: a=np.zeros((h,w),np.float32); solid=[only]
    else: a=C.isnet(rgb,'isnet-general'); a=np.clip((a-lo)/(hi-lo),0,1)
    for q in solid: m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array(q,np.int32)],1); a=np.maximum(a,m)
    for q,v in ([(keep,0)] if keep else [])+[(s,1) for s in sub]:
        m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array(q,np.int32)],1); a=a*(m if v==0 else 1-m)
    a=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.6); a=np.clip((a-.3)/.4,0,1); n,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); a*=cv2.dilate((l==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((7,7),np.uint8))
    r=bleed(rgb,a,.9); r=edge(r,a,e) if e else r; return np.dstack([r,(a*255).astype(np.uint8)])
def on(im,k,fn):
    """paint on top of a sprite with cairo; k = pixels per unit"""
    a=Art(im.shape[1]/k,im.shape[0]/k,k); fn(a); over(im,a.np()); return im
def eyes(a,p,q,w,h,closed=False,iris='#4a2a1c'):
    for x,y in (p,q):
        if closed: a.smooth([(x-w,y+h*.35),(x-w*.4,y-h*.35),(x+w*.4,y-h*.35),(x+w,y+h*.35)],False).paint(None,L,w*.42)
        else:
            a.ell(x,y,w*1.12,h*1.1).paint('#fffaf2'); a.ell(x,y,w,h).paint('#24130d'); a.ell(x,y+h*.4,w*.68,h*.45).paint(iris); a.ell(x,y-h*.02,w*.48,h*.5).paint('#1a0d09'); a.ell(x-w*.32,y-h*.42,w*.38,h*.32).paint('#fff'); a.ell(x+w*.4,y+h*.42,w*.2,h*.16).paint('#fff')
            a.smooth([(x-w*1.3,y-h*.6),(x-w*.4,y-h*1.15),(x+w*.4,y-h*1.15),(x+w*1.3,y-h*.6)],False).paint(None,L,w*.36)
def riders():
    # red scooter coming at you: real picture, new face
    r=X16('red'); H,Wd=r.shape[:2]; f=H/700.; F=lambda x,y:(x*f,y*f); wh=[F(99+36*math.cos(t),566+92*math.sin(t)) for t in np.linspace(0,6.28,24)]
    im=matte(r,e=7,solid=[[F(*p) for p in [(97,222),(130,186),(165,166),(218,165),(268,177),(290,198),(282,238),(262,268),(198,262),(140,255),(104,246)]],wh,[F(*p) for p in [(66,440),(100,420),(140,430),(140,560),(110,600),(70,520)]]],sub=[[F(0,0),F(120,0),F(120,150),F(80,200),F(46,180),F(46,240),F(0,240)]])
    def face(a):
        a.smooth([F(152,95),F(192,88),F(232,94),F(236,120),F(226,150),F(196,166),F(166,152),F(152,124)]).paint('#f0b083',L,5*f)
        a.smooth([F(152,96),F(192,86),F(234,94),F(233,104),F(192,97),F(153,106)]).paint('#c9824f',a=.55); eyes(a,F(174,118),F(212,117),8*f,11.5*f)
        a.smooth([F(182,137),F(193,144),F(205,136)],False).paint(None,L,4*f); [a.ell(*F(x,133),8*f,4.4*f).paint('#ff7f6a',a=.5) for x in (165,222)]
    on(im,1,face); red=trim(im); out('ob_scooter_red',red,170,1.7)
    wt=recolor(red,lambda h,s,v:(np.where(((h<16)|(h>340))&(s>.42),46,np.where((h>16)&(h<32)&(s>.60)&(v>.55),205,np.where((h>150)&(h<260)&(v>.35),350,h))),np.where(((h<16)|(h>340))&(s>.42),s*.16,np.where((h>16)&(h<32)&(s>.60)&(v>.55),s*.72,np.where((h>150)&(h<260)&(v>.35),.55,s))),np.where(((h<16)|(h>340))&(s>.42)&(v>.3),np.clip(v*1.08+.30,0,1),np.where((h>150)&(h<260)&(v>.35),np.clip(v*1.2,0,1),v))))
    hh=int(red.shape[0]*.092); top=recolor(red[:hh],lambda h,s,v:(np.where((h<38)&(s>.42),208,h),np.where((h<38)&(s>.42),s*.62,s),v)); y_=np.arange(hh)[:,None]; wt[:hh]=top; out('ob_scooter_white',wt[:,::-1],170,1.7)
    b=matte(X16('back'),e=8,sub=[[(int(X16('back').shape[1]*u),int(X16('back').shape[0]*v)) for u,v in q] for q in ([(0,.845),(.395,.845),(.43,.93),(.46,.96),(.46,1),(0,1)],[(1,.845),(.665,.845),(.625,.93),(.60,.96),(.60,1),(1,1)])]+[[(0,0),(int(X16('back').shape[1]*.20),0),(int(X16('back').shape[1]*.20),int(X16('back').shape[0]*.36)),(0,int(X16('back').shape[0]*.40))]]); b=trim(b); h,w=b.shape[:2]; q=b[int(h*.86):]; q[...,3]=np.where((q[...,:3]@np.array([.3,.59,.11]))>118,0,q[...,3]); b=trim(b); h,w=b.shape[:2]; b=grade(b,lambda v:np.clip(v*1.10,0,1))
    def back(a): a.smooth([(w*.30,h*.20),(w*.50,h*.165),(w*.72,h*.20)],False).paint(None,'#dff3c4',w*.02); a.ell(w*.44,h*.05,w*.09,h*.022,-.3).paint('#ffffff',a=.55); a.rrect(w*.37,h*.655,w*.26,h*.07,w*.02).paint('#f6f3ea',L,w*.016); a.rrect(w*.42,h*.675,w*.16,h*.012,1).paint('#5b5048'); a.rrect(w*.42,h*.698,w*.16,h*.012,1).paint('#5b5048')
    on(b,1,back); out('ob_driver_back',b,170,1.7)
def dog():
    d=X16('dog'); H,Wd=d.shape[:2]; f=H/700.; im=matte(d,e=8,sub=[[(1230*f*700/529*0+int(505*f),0),(Wd,0),(Wd,int(180*f)),(int(600*f),int(168*f)),(int(520*f),int(120*f))]] if 0 else ())
    fur='#d9a35c'; dk='#b97f3e'; lt='#f3d6a6'; F=lambda x,y:(x*1.0*f,y*f)
    # painted from the mockup dog: same colours and shape, two running poses, one clean outline
    def pose(two):
        a=Art(300,210,4); O_=L; lw=2.4
        def leg(p,c=fur): a.smooth(p,True,.13).paint(c,O_,lw)
        a.ell(150,196,96 if not two else 74,9).paint('#3a2a22',a=.20)
        if not two:   # stretched out
            leg([(78,112),(98,122),(74,150),(44,168),(30,166),(28,156),(48,142)],dk); leg([(196,122),(218,116),(252,142),(276,150),(276,161),(262,165),(236,158),(204,142)],dk)
            tail=[(60,96),(40,78),(26,50),(30,30),(42,36),(48,56),(62,74),(78,84)]
        else:         # legs gathered under the belly
            leg([(86,118),(110,122),(128,146),(140,164),(134,174),(120,172),(104,152),(84,140)],dk); leg([(188,122),(210,122),(186,150),(166,168),(152,170),(150,160),(166,146)],dk)
            tail=[(60,98),(36,88),(16,68),(10,48),(22,44),(34,60),(52,72),(76,84)]
        leg(tail); a.smooth([(tail[3][0],tail[3][1]),(tail[4][0],tail[4][1]),(tail[5][0],tail[5][1]),((tail[2][0]+tail[5][0])/2,tail[5][1]+2)],True,.13).paint(lt,a=.9)
        body=[(58,100),(74,78),(110,72),(156,74),(196,66),(222,78),(226,108),(210,130),(170,134),(120,130),(82,132),(62,122)]; a.smooth(body).paint(fur,O_,lw); a.save(); a.smooth(body).clip(); a.smooth([(70,132),(110,118),(160,122),(206,110),(230,96),(230,142),(70,142)]).paint(lt); a.smooth([(60,96),(80,80),(120,75),(160,78),(120,84),(84,92)]).paint('#edbd78',a=.9); a.restore()
        if not two: leg([(70,104),(92,108),(88,136),(62,162),(46,186),(34,186),(32,176),(46,152),(60,128)]); leg([(194,104),(218,100),(234,126),(256,166),(266,182),(256,190),(244,186),(222,154),(198,132)])
        else: leg([(68,104),(94,106),(112,130),(116,160),(124,178),(114,186),(102,182),(94,154),(76,136)]); leg([(196,102),(220,104),(214,136),(194,162),(186,182),(174,186),(168,176),(178,152),(190,130)])
        hx,hy=(236,62) if not two else (234,56)
        a.smooth([(hx-32,hy+6),(hx-24,hy-22),(hx,hy-32),(hx+26,hy-22),(hx+36,hy),(hx+30,hy+22),(hx+6,hy+34),(hx-20,hy+28)]).paint(fur,O_,lw)       # head
        a.smooth([(hx+6,hy+10),(hx+22,hy-1),(hx+42,hy+2),(hx+49,hy+12),(hx+42,hy+25),(hx+22,hy+31),(hx+6,hy+25)]).paint(lt,O_,lw*.75)
        a.smooth([(hx+14,hy+19),(hx+24,hy+24),(hx+38,hy+19),(hx+32,hy+34),(hx+22,hy+36)]).paint('#a8433c',O_,1.7); a.ell(hx+26,hy+31,5.6,4.6).paint('#f58a84'); a.smooth([(hx+12,hy+18),(hx+26,hy+22),(hx+42,hy+16)],False).paint(None,O_,2)
        a.ell(hx+44,hy+5,6.6,5.2).paint('#2a1713',O_,1); a.ell(hx+42,hy+3,2,1.3).paint('#fff'); eyes(a,(hx+4,hy-3),(hx+25,hy-6),4.6,6.2)
        a.smooth([(hx-20,hy-16),(hx-30,hy-22),(hx-44,hy-8 if not two else hy-20),(hx-48,hy+14 if not two else hy-2),(hx-36,hy+18 if not two else hy+6),(hx-20,hy+2)]).paint(dk,O_,lw); a.ell(hx+4,hy+11,5,2.8).paint('#ff8d74',a=.45)
        a.smooth([(hx-18,hy+26),(hx-4,hy+36),(hx+10,hy+36)],False).paint(None,'#d8392e',6); a.smooth([(hx-18,hy+26),(hx-4,hy+36),(hx+10,hy+36)],False).paint(None,'#ff6a55',2); a.ell(hx-1,hy+41,4.6).paint('#ffd24a',O_,1.4)
        return a.np()
    out('ob_dog_1',pose(False),70,.7); out('ob_dog_2',pose(True),70,.7)
def things():
    c=X16('cone'); a=flood(c,cream=True); H,Wd=a.shape; m=np.zeros((H,Wd),np.uint8); f=H/700.; cv2.fillPoly(m,[(np.array([(0,0),(304,0),(311,198),(347,384),(423,424),(427,458),(251,552),(0,552)])*f*np.array([1,1])).astype(np.int32)],1); im=np.dstack([edge(bleed(c,a*m,.9),a*m,8),(a*m*255).astype(np.uint8)]); im=I and im; n,l,st,_=cv2.connectedComponentsWithStats((im[...,3]>90).astype(np.uint8)); im[...,3]=np.where(l==1+np.argmax(st[1:,4]),im[...,3],0); out('ob_cone',im,75,.75)
    a=Art(150,64,4); r=random.Random(3); rim=[(75+math.cos(t)*(66+r.uniform(-5,5)),33+math.sin(t)*(25+r.uniform(-2.5,2.5))) for t in np.linspace(0,2*math.pi,19)[:-1]]; a.smooth(rim).paint('#8f8a80','#4b443d',1.6); inn=[(75+(x-75)*.84,34+(y-33)*.80) for x,y in rim]; a.smooth(inn).paint('#3b3632','#231d1a',1.8); a.save(); a.smooth(inn).clip(); a.smooth([(75+(x-75)*.9,43+(y-33)*.72) for x,y in rim]).paint('#5a5049'); a.ell(66,47,30,8).paint('#7d98a3',a=.85); a.ell(56,45,12,2.2).paint('#dff0f4',a=.9); a.restore()
    for x,y,s in ((14,44,4),(128,52,5),(136,20,3.5),(28,14,3)): a.smooth([(x-s,y),(x,y-s*.7),(x+s,y),(x,y+s*.6)],True,.1).paint('#9b958a','#4b443d',1.2)
    for p in ([(12,30),(2,26),(-2,30)],[(140,38),(148,44),(152,42)],[(60,8),(52,2)],[(96,58),(104,64)]): a.line(*p).paint(None,'#4b443d',1.3)
    out('ob_pothole',a.np(),46,.0,.5,.5)
    q=2.2075; out('sd_cat',matte(X16('cat'),e=8,only=[((x-1480)*q,y*q) for x,y in [(1517,112),(1530,101),(1560,103),(1592,106),(1622,88),(1680,63),(1740,48),(1800,46),(1860,59),(1905,94),(1936,140),(1953,190),(1949,216),(1920,241),(1880,256),(1800,264),(1750,263),(1700,262),(1640,270),(1580,264),(1549,252),(1552,226),(1534,206),(1531,170)]]),52,.3)
    f=S['D']; c=X16('cart'); H,Wd=c.shape[:2]; im=matte(c,e=7,only=[((x-388)*16,(y-326)*16) for x,y in [(392.6,348),(398,342.6),(429,329.3),(466,339),(504,351),(501.5,357.5),(492.5,356),(492,418),(491,446),(488.5,462),(484,472),(476.5,473),(470,462.5),(455,461),(432,461),(431,471),(427,479.5),(419,478.5),(413.5,463),(408,459),(407,426),(395.5,422),(394.5,416),(407,414),(409,353),(400,353.5),(393,352)]]); q=im.astype(int); pav=((q[...,0]>132)&(q[...,0]-q[...,2]>26)&(q[...,0]-q[...,1]<44)&(q[...,0]-q[...,1]>10)); pav[:int(im.shape[0]*.60)]=False; pav=cv2.dilate(cv2.morphologyEx(pav.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),np.ones((5,5),np.uint8)); n_,l_,st_,_=cv2.connectedComponentsWithStats(pav); rim=cv2.dilate((im[...,3]<128).astype(np.uint8),np.ones((13,13),np.uint8)); hit=np.bincount(l_[rim>0].ravel(),minlength=n_)>0; hit[0]=False; im[hit[l_],3]=0; im=trim(P5.solo(im)); out('sd_cart',im,215,2.1)
    # parked scooter: wheels finished where the dials covered them
    x0,y0=1070,405; rgb=cv2.imread(HOME+'up/mockup-delivery.png')[y0*4:600*4,x0*4:1344*4,::-1].copy(); z=4/5.
    hud=[(np.array(q)*z).astype(int).tolist() for q in ([(230,975),(262,935),(330,888),(430,855),(560,845),(690,860),(800,905),(860,975)],[(868,975),(875,920),(905,862),(960,822),(1030,803),(1070,803),(1370,820),(1370,975)])]
    keep=(np.array([(40,340),(130,340),(300,362),(470,390),(530,290),(510,240),(570,220),(480,170),(480,115),(560,115),(620,210),(780,180),(800,60),(890,55),(890,110),(830,200),(900,240),(890,270),(800,290),(940,420),(925,490),(1010,560),(1055,680),(1050,760),(1020,870),(900,880),(800,800),(600,820),(450,840),(400,900),(280,950),(110,860),(95,740),(40,735),(45,640),(60,520),(50,400)])*z).astype(int).tolist()
    im=matte(rgb,keep=keep,sub=hud,e=4,solid=[(np.array([(160,425),(230,430),(400,450),(540,525),(600,612),(560,640),(500,620),(480,592),(300,522),(180,498)])*z).astype(int).tolist()]); base=np.zeros_like(im); a=Art(im.shape[1]/4,im.shape[0]/4,4)
    for cx,cy,rx,ry in ((268,760,165,176),(940,712,110,158)): a.ell(cx/5,cy/5,rx/5,ry/5).paint('#3a3736',L,1.4); a.ell(cx/5,cy/5,rx*.62/5,ry*.62/5).paint('#8d8a86',L,1); a.ell(cx/5,cy/5,rx*.5/5,ry*.5/5).paint('#6a6764')
    over(base,a.np()); over(base,im); pk=trim(base); out('sd_parked',pk,115,1.15); full=base.copy(); bm=np.zeros(full.shape[:2],np.uint8)
    for q in ([(55,340),(200,350),(400,425),(560,515),(612,615),(645,680),(822,722),(828,480),(886,430),(770,292),(830,300),(925,440),(900,500),(1005,560),(880,575),(862,640),(852,745),(800,790),(560,745),(470,610),(180,508),(130,480),(230,452),(60,400)],): cv2.fillPoly(bm,[(np.array(q)*z).astype(np.int32)],1)
    rd=recolor(full,lambda h,s,v:(np.where((h>25)&(h<75)&(s<.30)&(v>.45),2,h),np.where((h>25)&(h<75)&(s<.30)&(v>.45),.74,s),np.where((h>25)&(h<75)&(s<.30)&(v>.45),v*.93,v))); rd=np.where(bm[...,None]>0,rd,full); out('sd_parked_red',rd[:,::-1],115,1.15)
    out('sd_plant',cut('UU',(780,563,826,629),largest=True),95,.95)
    # table set from the stall furniture
    c=np.zeros((600,1100,4),np.uint8); 
    def f_(n,x,y): s=RD(W+f'furn/{n}.png'); over(c,s,int(x*4),int(y*4))
    a=Art(275,150,4); a.ell(130,132,118,11).paint('#3a2a22',a=.22); over(c,a.np()); f_('stool_red',14,68); f_('table2',74,34); f_('stool_blue',196,66); f_('holder',100+22,5); over(c,rsz(RD(O+'dish_caphe.png'),88,int(88*RD(O+'dish_caphe.png').shape[0]/RD(O+'dish_caphe.png').shape[1])),4*92,4*6); out('sd_table',c,80,.8)
    a=Art(120,340,3); a.rrect(52,10,17,328,3).paint(lin(52,0,69,0,(0,'#8f8b86'),(.35,'#c3bfb8'),(1,'#7a7570')),L,1.8)
    for y in (26,46): a.rrect(8,y,104,7,2).paint('#6a5a4c',L,1.6); [a.rrect(x,y-7,5,8,1.5).paint('#e8e4da',L,1.1) for x in (12,30,84,102)]
    a.rrect(66,84,26,38,3).paint('#9fa6a8',L,1.7); a.rrect(70,90,18,10,1.5).paint('#c9cfd0',L,.9); a.line((72,108),(86,108)).paint(None,L,.8); a.line((72,113),(86,113)).paint(None,L,.8); a.rrect(34,130,20,28,3).paint('#b7bcbc',L,1.6); a.line((60,53),(60,84)).paint(None,'#2c2724',1.6)
    for x0_,x1_,y0_ in ((56,30,58),(64,96,60),(58,44,128)): a.smooth([(x0_,y0_),((x0_+x1_)/2,y0_+26),(x1_,y0_+22)],False).paint(None,'#2c2724',1.5)
    a.rrect(50,214,21,26,1.5).paint('#f2c94a',L,1.4); a.poly([(60.5,218),(67,235),(54,235)]).paint('#3a2c14'); a.poly([(48,325),(73,325),(76,338),(45,338)]).paint('#a39d94',L,1.6); out('sd_pole',a.np(),680,6.8)
    tree()
def tree():
    a=Art(260,330,3); rng=random.Random(12); a.poly([(96,300),(172,300),(178,326),(90,326)]).paint('#b7a48a',L,2.2); a.ell(134,302,36,6).paint('#6f5236',L,1.6)
    tr=[(122,304),(126,250),(120,205),(88,160),(98,154),(126,184),(132,140),(144,140),(144,186),(172,152),(182,160),(150,208),(146,250),(152,304)]; a.smooth(tr,True,.1).paint('#8a6544',L,2.4); a.smooth([(142,300),(140,250),(144,204),(150,250),(151,300)],True,.1).paint('#6b4a30',a=.7); a.line((130,290),(132,240)).paint(None,'#b08a62',1.8,.7)
    cen=[(70,120,46),(130,84,60),(190,118,48),(100,60,44),(168,66,46),(134,130,46)]; blob=Art(260,330,3)
    for cx,cy,r in cen:
        n=15; pts=[]
        for i in range(n): t=i*2*math.pi/n; pts.append((cx+math.cos(t)*r*1.03,cy+math.sin(t)*r*.86)); t+=math.pi/n; pts.append((cx+math.cos(t)*r*.88,cy+math.sin(t)*r*.74))
        blob.smooth(pts,True,.15).paint('#4d7a42')
    b=blob.np(); al=b[...,3]; o=np.zeros_like(b); o[...,:3]=(34,46,26); o[...,3]=cv2.GaussianBlur(cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))),(0,0),.8); im=a.np(); over(im,o); over(im,b)
    l=Art(260,330,3)
    for cx,cy,r in cen: SP.leaves(l,[(cx+math.cos(t)*r*.92,cy-6+math.sin(t)*r*.74) for t in np.linspace(0,6.28,14)],('#456f3c','#679a4c','#86b75a'),7,rng,(9,16))
    for cx,cy,r in cen[:5]: SP.leaves(l,[(cx-r*.7,cy-r*.7),(cx+r*.4,cy-r*.75),(cx+r*.2,cy-r*.1),(cx-r*.6,cy)],('#a8d072',),4,rng,(7,11))
    q=l.np(); q[...,3]=np.minimum(q[...,3],al); over(im,q); out('sd_tree',im,430,4.3)
def person(key,shirt,shirt2,pants,shoe,blouse=False,wave=True,mood='happy',bag=True,hs=1.0,skin='#eeb184',sk2='#d08c5e',stripe=None):
    """standing customer: a kitchen head on a painted body"""
    a=Art(190,270,4); lw=2.2; s=lambda p,f,t=1/6: a.smooth(p,True,t).paint(f,L,lw); a.ell(92,262,46,6).paint('#3a2a22',a=.22)
    s([(74,246),(92,246),(94,262),(60,264),(58,257)],shoe); s([(98,246),(116,246),(130,256),(130,264),(97,263)],shoe)
    s([(68,170),(94,172),(93,252),(72,252)],pants,.06); s([(94,172),(122,170),(118,252),(97,252)],pants,.06); a.line((95,182),(95,250)).paint(None,L,1.6)
    if wave: s([(116,112),(134,120),(150,104),(158,82),(170,86),(164,112),(146,138),(122,140)],skin); s([(154,86),(150,72),(153,58),(158,60),(160,70),(162,54),(168,54),(168,69),(173,58),(178,61),(175,74),(181,70),(184,75),(176,88),(166,94)],skin,.13)
    s([(68,110),(54,122),(44,150),(40,176),(50,180),(58,160),(70,140)],skin); s([(39,172),(52,176),(52,190),(44,196),(36,190),(35,180)],skin)
    body=[(66,108),(84,98),(106,98),(124,108),(128,140),(127,186 if blouse else 178),(95,190 if blouse else 182),(63,186 if blouse else 178),(62,140)]; s(body,shirt,.12); a.save(); a.smooth(body,True,.12).clip(); a.smooth([(60,150),(80,170),(128,172),(130,195),(58,195)]).paint(shirt2,a=.8); a.smooth([(60,112),(70,120),(66,190),(54,190)]).paint(shirt2,a=.55)
    if stripe: [a.line((56,y),(134,y)).paint(None,stripe,4) for y in (124,138,152,166)]
    a.restore(); a.smooth(body,True,.12).paint(None,L,lw)
    s([(66,107),(56,114),(46,140),(60,147),(72,128),(74,112)],shirt); s([(120,107),(132,112),(142,126),(130,140),(118,130),(114,114)],shirt) if wave else None
    a.smooth([(82,98),(95,112),(108,98),(102,94),(88,94)]).paint(sk2,L,1.8); a.line((95,112),(95,180)).paint(None,L,1.3) if blouse else None
    if blouse: [a.ell(95,y,1.6).paint('#fff3d0',L,.8) for y in (124,140,156,172)]
    im=a.np(); h=RD(O+f'cust_{key}_head.png'); f=RD(O+f'cust_{key}_{mood}.png'); J=json.load(open(W+'cust.json'))['at'][key]; w=int(h.shape[1]*1.22*hs); hh=int(h.shape[0]*1.22*hs); x,y=int(93*4-J['head_anchor'][0]*w),int(101*4-J['head_anchor'][1]*hh); T=70; c=np.zeros((im.shape[0]+T*4,im.shape[1],4),np.uint8); over(c,im,0,T*4); over(c,rsz(h,w,hh),x,y+T*4); over(c,rsz(f,w,hh),x,y+T*4)
    if bag: b=takeaway(); b=rsz(b,int(46*4),int(46*4*b.shape[0]/b.shape[1])); over(c,b,int(20*4),int((178+T)*4))
    return c
def takeaway():
    a=Art(60,70,4); a.smooth([(14,18),(16,6),(30,1),(44,6),(46,18)],False).paint(None,L,4.4); a.smooth([(14,18),(16,6),(30,1),(44,6),(46,18)],False).paint(None,'#f7f3e8',2); a.poly([(6,16),(54,16),(58,64),(2,64)]).paint('#fdf8ea',L,2); a.poly([(46,16),(54,16),(58,64),(48,64)]).paint('#e4dcc6'); a.poly([(6,16),(54,16),(58,64),(2,64)]).paint(None,L,2); a.smooth([(16,40),(44,40),(40,52),(20,52)],True,.12).paint('#e2574c',L,1.4); a.ell(30,40,14.5,4).paint('#f7c66a',L,1.4); [a.smooth([(x,34),(x+2.5,30),(x-.5,27),(x+2,23)],False).paint(None,'#e2574c',1.4) for x in (23,30,37)]; return a.np()
def people():
    k=7; x0,y0,x1,y1=855,325,945,510; rgb=S_('mockup-delivery')[y0*4:y1*4,x0*4:x1*4].copy(); z=4/7.; kp=(np.array([(60,200),(95,180),(170,215),(165,310),(200,375),(270,300),(235,220),(245,60),(480,50),(485,270),(440,290),(520,360),(535,500),(535,700),(500,770),(535,980),(465,1040),(470,1230),(420,1250),(365,1230),(350,1180),(210,1215),(210,1160),(280,1140),(275,1025),(190,985),(215,780),(238,450),(170,465),(120,400),(70,240)])*z).astype(int).tolist()
    im=matte(rgb,keep=kp,e=4,solid=[(np.array(q)*z).astype(int).tolist() for q in ([(280,1010),(349,1025),(343,1150),(353,1160),(351,1180),(300,1196),(240,1213),(216,1196),(222,1166),(270,1150),(290,1130)],[(387,1025),(457,1010),(450,1165),(462,1186),(458,1221),(420,1241),(380,1233),(370,1216),(385,1180),(400,1165)])]); up=lambda p:(p[0]/k,p[1]/k); H,Wd=im.shape[:2]
    E=np.zeros((H,Wd),np.uint8); 
    for x,y,rx,ry in ((310,180,28,14),(376,178,26,14),(300,152,24,9),(382,151,30,9),(343,208,28,14),(346,238,42,20)): cv2.ellipse(E,(int(x*z),int(y*z)),(int(rx*z),int(ry*z)),0,0,360,255,-1)
    skin=np.median(im[int(262*z):int(268*z),int(320*z):int(370*z),:3].reshape(-1,3),0); im[E>0,:3]=film(im[...,:3],cv2.bitwise_or(E,((im[...,:3].astype(int).sum(-1)<skin.sum()*.75)*255).astype(np.uint8)))[E>0]
    hd=(np.array([(236,40),(492,40),(492,262),(452,284),(412,283),(398,287),(345,288),(312,280),(286,279),(250,264),(236,230)])*z).astype(np.int32); m=np.zeros((H,Wd),np.uint8); cv2.fillPoly(m,[hd],1); head=im.copy(); head[...,3]=head[...,3]*m; body=im.copy(); body[...,3]=body[...,3]*(1-cv2.erode(m,np.ones((3,3),np.uint8)))
    n=Art(Wd/4,H/4,4); n.smooth([up(p) for p in [(320,250),(400,250),(412,300),(365,345),(312,310)]]).paint('#c98b62'); 
    def make(happy):
        P=26; c=np.zeros((H+P*4,Wd+8,4),np.uint8); over(c,n.np(),0,P*4); over(c,body,0,P*4); h=head.copy(); 
        def face(a):
            q=lambda x,y:(x/k,y/k); e1,e2=q(312,184),q(378,184)
            for x in (296,394): a.ell(*q(x,216),3.4,1.9).paint('#ff7f6a',a=.5 if not happy else .75)
            if happy: eyes(a,e1,e2,3.1,3.2,True)
            else: eyes(a,e1,e2,2.7,3.6)
            for x,s in ((308,-1),(382,1)): a.smooth([q(x-17,147+(0 if s>0 else 7)),q(x,139),q(x+17,147+(7 if s>0 else 0))],False).paint(None,'#3a2a26',1.1)
            a.smooth([q(338,208),q(345,212),q(352,208)],False).paint(None,'#9a5a3c',.8)
            p=[q(322,228),q(345,233),q(370,228),q(364,250),q(346,258),q(328,250)]; a.smooth(p,True,.15).paint('#8c2f2b',L,.9); a.save(); a.smooth(p,True,.15).clip(); a.ell(*q(346,258),2.8,1.9).paint('#f07f78'); a.poly([q(318,224),q(374,224),q(372,236),q(320,236)]).paint('#ffffff'); a.restore(); a.smooth(p,True,.15).paint(None,L,.9)
        on(h,4,face); hw,hh=int(Wd*1.2),int(H*1.2); px,py=352*z,285*z; over(c,rsz(h,hw,hh),int(px-px*1.2),int(P*4+py-py*1.2)+2)
        if happy: b=takeaway(); b=rsz(b,int(27*4),int(27*4*b.shape[0]/b.shape[1])); over(c,b,int(485*z-54),int(P*4+742*z)); a=Art(c.shape[1]/4,c.shape[0]/4,4); [heart(a,x,y,r) for x,y,r in ((20,30,5.0),(82,34,4.0),(12,46,3.2))]; over(c,a.np())
        return c
    out('customer_vy',make(False),175,1.6); hp=make(True); out('customer_vy_happy',hp,round(175*trim(hp).shape[0]/trim(make(False)).shape[0],1),1.6)
    out('customer_man',person('office','#7fb2d9','#5e93bd','#3c4252','#6b4a38',bag=False),180,1.7); hearty(person('office','#7fb2d9','#5e93bd','#3c4252','#6b4a38',mood='eat'),'customer_man_happy',180,1.7); hearty(person('auntie_c','#b48ac8','#946aac','#2f2d38','#7a5548',blouse=True,mood='eat'),'customer_grandma_happy',172,1.55); out('customer_grandma',person('auntie_c','#b48ac8','#946aac','#2f2d38','#7a5548',blouse=True,bag=False),172,1.55)
def hearty(im,name,lh,m):
    """same size as the waiting one, three hearts on top"""
    im=trim(im); P=22; c=np.zeros((im.shape[0]+P*4,im.shape[1]+40,4),np.uint8); over(c,im,20,P*4); a=Art(c.shape[1]/4,c.shape[0]/4,4); w=a.w; [heart(a,x,y,r) for x,y,r in ((w*.16,24,8),(w*.30,10,5.5),(w*.93,18,6.5))]; over(c,a.np()); out(name,c,round(lh*c.shape[0]/im.shape[0],1),m,tr=False)
def heart(a,x,y,r): a.c.new_path(); a.c.move_to(x,y+r); a.c.curve_to(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35); a.c.curve_to(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r); a.c.close_path(); a.paint('#ff5a68',L,1.1); a.ell(x-r*.42,y-r*.42,r*.22,r*.15).paint('#fff')
_s={}
def S_(n):
    if n not in _s: _s[n]=cv2.imread(HOME+f'up/{n}.png')[...,::-1]
    return _s[n]
def signs():
    a=Art(110,150,4); a.c.new_path(); drop=lambda a,s=0:(a.c.new_path(),a.c.move_to(55,138+s),a.c.curve_to(48,112,14-s,88,14-s,54),a.c.curve_to(14-s,30,32,14-s,55,14-s),a.c.curve_to(78,14-s,96+s,30,96+s,54),a.c.curve_to(96+s,88,62,112,55,138+s),a.c.close_path())
    drop(a); a.paint('#5dff7a'); g=a.np().astype(np.float32); g[...,3]=cv2.GaussianBlur(g[...,3],(0,0),18)*.95; g[...,:3]=(110,255,140); g=g.clip(0,255).astype(np.uint8); a=Art(110,150,4); drop(a); a.paint(lin(14,0,96,0,(0,'#3fcf5c'),(.55,'#27b34a'),(1,'#1b9440')),'#0c4a22',3.4); a.smooth([(24,58),(26,38),(38,26),(50,22)],False).paint(None,'#c9ffd2',5,.85); a.ell(55,54,20).paint('#ffffff','#0c4a22',3); over(g,a.np()); out('pin',g,140,1.4,.5,.93,tr=False)
    a=Art(120,110,4); p=[(18,96),(18,56),(24,36),(42,26),(66,26),(66,8),(110,40),(66,72),(66,54),(50,54),(46,58),(46,96)]; a.poly([(x+2,y+5) for x,y in p]).paint('#0c4a22','#0c4a22',7); a.poly(p).paint(lin(0,8,0,96,(0,'#5fe07a'),(1,'#22a545')),'#0c4a22',4); a.smooth([(26,84),(26,58),(32,42),(46,35),(72,35),(73,24)],False).paint(None,'#d6ffdc',4,.85); out('arrow_turn',a.np(),90,.9,.5,.5)
    for n,f,lh in (('xeom_side','xeom',150),('xeom_speed','xespeed',150),('thermal_box','box',95),('helmet','helmet',80)):
        c=X16(f); a=flood(c,cream=True); im=np.dstack([edge(bleed(c,a,.9),a,7),(a*255).astype(np.uint8)])
        im=trim(im); h,w=im.shape[:2]
        def label(x,y,size,lines,shear,cover,col):
            a=Art(w,h,1); a.poly([(w*u,h*v) for u,v in cover]).paint(col); c_=a.c; c_.save(); c_.translate(w*x,h*y); c_.transform(cairo.Matrix(1,shear,0,1,0,0)); c_.select_font_face('Fira Sans',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD)
            for i,(t,s_) in enumerate(lines): c_.set_font_size(h*size*s_); e=c_.text_extents(t); c_.move_to(-e[2]/2-e[0],h*size*1.05*i); c_.text_path(t); c_.set_source_rgb(.97,.97,.92); c_.fill()
            c_.restore(); over(im,a.np())
        col=lambda u,v:tuple(np.median(im[int(h*v)-4:int(h*v)+5,int(w*u)-4:int(w*u)+5,:3].reshape(-1,3),0)/255)
        if n=='xeom_side': label(.155,.425,.062,[('GIAO',1),('HÀNG',1)],.03,[(.055,.36),(.255,.365),(.25,.49),(.05,.485)],col(.06,.50))
        if n=='thermal_box': label(.30,.60,.17,[('XE ÔM',1.05),('GIAO HÀNG',.68)],.20,[(.06,.45),(.54,.545),(.54,.90),(.06,.80)],col(.05,.62))
        out(n,im,lh,1.7 if 'xeom' in n else .5)
def cockpit():
    src=S_('mockup-delivery').copy(); H,Wd=src.shape[:2]; k=4
    loose=[(222,757),(262,722),(292,697),(318,684),(308,674),(310,640),(330,634),(346,628),(352,612),(372,596),(398,590),(430,598),(452,600),(462,622),(463,602),(476,592),(478,578),(474,562),(402,522),(394,530),(380,539),(362,542.6),(343,539),(326,528),(315,512),(311.4,492),(315,473),(326,457),(343,446),(362,442),(380,446),(397,457),(408,473),(412,491),(412,502),(490,545),(497,558),(503,574),(503,540),(508,486),(522,484),(584,484),(590,490),(590,545),(596,552),(620,534),(650,525),(690,524),(724,534),(752,556),(772,576),(786,580),(796,570),(842,580),(846,586),(850,570),(853,552),(866,542),(931,502),(931.4,488),(935,473),(946,457),(963,446),(982,442),(1000,446),(1017,457),(1028,473),(1032,492),(1028,512),(1017,528),(1000,539),(982,542.8),(963,539),(946,528),(938,518),(872,562),(868,576),(870,598),(884,604),(890,612),(902,600),(920,598),(945,600),(966,608),(988,618),(998,640),(1012,638),(1032,646),(1032,680),(1014,682),(1024,692),(1048,700),(1068,722),(1112,757)]
    m=np.zeros((H,Wd),np.uint8); cv2.fillPoly(m,[(np.array(loose)*4).astype(np.int32)],1); y0=434*4; c=src[y0:]; mk=m[y0:]; lum=c@np.array([.3,.59,.11])
    free=cv2.morphologyEx(((lum>84)|(mk==0)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); free[mk==0]=1; t=free.copy(); ff=np.zeros((t.shape[0]+2,t.shape[1]+2),np.uint8); seeds=[(4,4)]+[(int(x*4),int((y-434)*4)) for x,y in ((450,735),(480,700),(870,740),(830,740),(800,672),(500,745))]
    # greens and skin are never road
    hs=cv2.cvtColor(c,cv2.COLOR_RGB2HSV).astype(int); grn=((hs[...,0]>38)&(hs[...,0]<90)&(hs[...,1]>75))|((hs[...,0]<20)&(hs[...,1]>90)); t[(grn)&(mk>0)]=0
    for s in seeds:
        if t[s[1],s[0]]==1: cv2.floodFill(t,ff,s,2)
    a=((t!=2)&(mk>0)).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype(np.uint8); inv=1-a; n,l,st,_=cv2.connectedComponentsWithStats(inv); small=np.isin(l,[i for i in range(1,n) if st[i,4]<2600]); a[small]=1
    a=np.clip((cv2.GaussianBlur(a.astype(np.float32),(0,0),1.6)-.32)/.4,0,1); r=edge(bleed(c,a,.9),a,4.2); im=np.dstack([r,(a*255).astype(np.uint8)]); g=Art(1344,(H-y0)/4,4); Y=lambda y:y-434
    # blank glass, phone and dial; the game draws those live
    for cx in (361.6,981.6): g.ell(cx,Y(492.3),42.4).paint(lin(cx-30,Y(455),cx+30,Y(530),(0,'#d5e8ee'),(.5,'#b4ced8'),(1,'#93b1be')),L,1.6); g.save(); g.ell(cx,Y(492.3),41.6).clip(); g.poly([(cx-34,Y(520)),(cx-6,Y(448)),(cx+6,Y(448)),(cx-22,Y(532))]).paint('#ffffff',a=.32); g.poly([(cx-14,Y(534)),(cx+14,Y(448)),(cx+19,Y(448)),(cx-9,Y(536))]).paint('#ffffff',a=.22); g.restore()
    g.rrect(517,Y(491),65,138.5,6).paint('#eaf4ea',L,1); g.rrect(532,Y(491),33,7,3).paint('#1d1b1c')
    g.save(); d=[(601,Y(585)),(612,Y(571)),(636,Y(563)),(672,Y(560.5)),(708,Y(563)),(733,Y(571)),(741.5,Y(585)),(739,Y(591)),(718,Y(614)),(700,Y(603)),(672,Y(601.5)),(643,Y(603)),(627,Y(615)),(604,Y(592))]; g.smooth(d,True,.10).paint('#3d3d40'); g.restore()
    cx,cy,rr=672,Y(607),39.5
    for i in range(0,13):
        t=math.pi*(1.10+.80*i/12); big=i%3==0; x,y=math.cos(t),math.sin(t); r1=rr+(-0 if big else 2.4); f=1.35; g.line((cx+x*r1*f,cy+y*r1),(cx+x*(rr+6)*f,cy+y*(rr+6))).paint(None,'#ff7a5a' if i>10 else '#ffffff',1.7 if big else 1.0)
    g.ell(cx,Y(594),5.6).paint('#1d1b1c',L,1); g.rrect(648,Y(609.5),51,15.5,2.5).paint('#cfe0b4','#33402a',1.3); over(im,g.np())
    o=rsz(im,2688,im.shape[0]//2); o[o[...,3]<6]=0; Image.fromarray(o).save(A_+'cockpit.webp',quality=90,method=6,alpha_quality=95); cv2.imwrite(W+'cockpit.png',cv2.cvtColor(o,cv2.COLOR_RGBA2BGRA))
    return dict(at=[0,434],lw=1344,lh=o.shape[0]/2,phone=[517,491,65,138.5],lcd=[648,609.5,51,15.5],needle=dict(pivot=[672,594],length=33,from_deg=198,to_deg=342),mirrors=[dict(x=361.6,y=492.3,r=42),dict(x=981.6,y=492.3,r=42)],hands=[[395,640],[950,640]])
ALL=dict(riders=riders,dog=dog,things=things,people=people,signs=signs)
if __name__=='__main__':
    seen=[]
    for n in [x for x in (sys.argv[1:] or list(ALL)) if x!='cockpit']: b=set(M); ALL[n](); seen+=[x for x in M if x not in b]
    p=W+'delivery.json'; old=json.load(open(p)) if os.path.exists(p) else {}; old.update(M)
    if not sys.argv[1:] or 'cockpit' in sys.argv: old['cockpit']=cockpit(); print(old['cockpit'])
    json.dump(old,open(p,'w'),indent=1)
    if seen: I.sheet(seen,HOME+'v/t.png',cols=7,cell=250)
