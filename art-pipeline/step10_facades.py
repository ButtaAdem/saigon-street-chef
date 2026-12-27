"""Step 10: the street walls (repeat left to right), day and night, and the two skies. Painted with cairo in the mockup's colours."""
import sys,os,random,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np; from PIL import Image; from draw import *; import step3_plate_day as SP
A_=ASSETS; O=HOME+'work/spr/'; W_,H_=2048,512; L=(0.19,0.12,0.10)
RD=lambda p:cv2.cvtColor(cv2.imread(p,-1),cv2.COLOR_BGRA2RGBA)
class Wall:
    def __init__(s,night):
        s.night=night; s.a=Art(W_,H_,2); s.glow=Art(W_,H_,2); s.im=None
    def T(s,c,k=.50):
        """evening version of a day colour"""
        if not s.night: return C(c)
        r=np.array(C(c)); g=r.mean(); r=r*.75+g*.25; return tuple(np.clip(r*np.array([.56,.53,.70])+np.array([.035,.02,.06]),0,1))
    def box(s,x,y,w,h,c,lw=1.6,r=0,raw=False,a=1):
        q=s.a.rrect(x,y,w,h,r) if r else s.a.poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]); return q.paint(c if raw or isinstance(c,cairo.Pattern) else s.T(c),L if lw else None,lw,a)
    def grad(s,x,y,h,c0,c1): return lin(x,y,x,y+h,(0,s.T(c0)),(1,s.T(c1)))
    def shade(s,x,y,w,h,a=.18): s.a.poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]).paint('#2a1a28',a=a)
    def light(s,x,y,r,c='#ffcf73',a=.55):
        if s.night: s.glow.ell(x,y,r).paint(rad(x,y,r,(0,c,a),(.5,c,a*.45),(1,c,0)))
    def window(s,x,y,w,h,shut=None,lit=False,bars=False,sill=True):
        s.box(x-4,y-4,w+8,h+8,'#f1e6cb',1.5)
        g=lin(x,y,x,y+h,(0,'#ffe19a'),(1,'#f0ad55')) if (s.night and lit) else s.grad(x,y,h,'#8fb0b8','#5f838e'); s.box(x,y,w,h,g,1.3)
        if s.night and lit: s.light(x+w/2,y+h/2,w*1.3,a=.42)
        if not (s.night and lit): s.a.poly([(x+w*.12,y+h),(x+w*.45,y),(x+w*.62,y),(x+w*.29,y+h)]).paint('#ffffff',a=.16 if not s.night else .05)
        s.a.line((x+w/2,y),(x+w/2,y+h)).paint(None,L,1.7); s.a.line((x,y+h*.36),(x+w,y+h*.36)).paint(None,L,1.3)
        if bars:
            for i in range(1,7): s.a.line((x+w*i/7,y),(x+w*i/7,y+h)).paint(None,s.T('#55606a'),1.4)
        if shut:
            sw=w*.52
            for sx in (x-sw-4,x+w+4):
                s.box(sx,y-3,sw,h+6,shut,1.5)
                for k in range(1,int(h/7)): yy=y-3+k*7; s.a.line((sx+3.5,yy),(sx+sw-3.5,yy)).paint(None,L,.7,.55)
                s.a.line((sx+3,y),(sx+3,y+h)).paint(None,'#ffffff',1,.18)
        if sill: s.box(x-8,y+h+4,w+16,6,'#e6d8b8',1.4)
    def rail(s,x0,x1,y0,y1,c='#4d5b60',fancy=False):
        s.a.line((x0,y1),(x1,y1)).paint(None,L,3.4); x=x0
        while x<=x1+.1:
            s.a.line((x,y0),(x,y1)).paint(None,L,2.6); s.a.line((x,y0),(x,y1)).paint(None,s.T(c),1.2)
            if fancy and x+12<=x1: s.a.ell(x+6,(y0+y1)/2,4.4,6).paint(None,L,1.3)
            x+=12
        s.a.line((x0-2,y0),(x1+2,y0)).paint(None,L,5.4); s.a.line((x0-2,y0),(x1+2,y0)).paint(None,s.T(c),2.8)
    def balcony(s,x,w,y,rng,c='#efe2c2',plants=True,fancy=False,laundry=False):
        """slab, railing, pots"""
        if laundry:
            s.a.line((x+6,y-50),(x+w-6,y-48)).paint(None,L,1)
            xx=x+16
            for col in rng.sample(['#e77f7a','#7fb0d8','#f2d06b','#f3ede0','#8fc59a'],3): s.a.smooth([(xx,y-49),(xx+22,y-49),(xx+28,y-38),(xx+20,y-36),(xx+20,y-20),(xx+2,y-20),(xx+2,y-36),(xx-6,y-38)],True,.05).paint(s.T(col),L,1.2); xx+=40
        if plants:
            for _ in range(rng.randint(2,4)): s.pot(x+rng.uniform(16,w-16),y-1,rng.uniform(.55,.8),rng,small=True)
        s.rail(x+4,x+w-4,y-34,y,fancy=fancy); s.box(x-4,y,w+8,11,c,1.7); s.shade(x-2,y+12,w+4,12,.22)
    def pot(s,x,y,k,rng,small=False,flower=None):
        g=[('#4f7f43','#7fae55'),('#467a4a','#74a862'),('#5b8a3f','#96bf5c')][rng.randint(0,2)]
        for i in range(9): t=-math.pi*(.08+.84*i/8); r=(26 if i%2 else 34)*k; ex,ey=x+math.cos(t)*r*.8,y-18*k+math.sin(t)*r; mx,my=x+math.cos(t)*r*.42+ (ey-y)*.04,y-18*k+math.sin(t)*r*.62; s.a.smooth([(x-3*k,y-16*k),(mx-4*k,my),(ex,ey),(mx+4*k,my+2*k),(x+3*k,y-16*k)],True,.12).paint(s.T(g[i%2]),L,1.2)
        if flower: [s.a.ell(x+rng.uniform(-18,18)*k,y-(26+rng.uniform(0,20))*k,3.6*k).paint(s.T(flower),L,.9) for _ in range(6)]
        s.a.poly([(x-13*k,y-18*k),(x+13*k,y-18*k),(x+9.5*k,y),(x-9.5*k,y)]).paint(s.T('#c06a43'),L,1.4); s.box(x-15*k,y-21*k,30*k,6*k,'#d27c52',1.3)
    def awning(s,x,w,y,h,c0,c1,drop=16,flat=False):
        """striped awning seen from the front"""
        n=max(4,int(w/22)); sw=w/n; ins=8
        for i in range(n): s.a.poly([(x+ins+(w-2*ins)*i/n,y),(x+ins+(w-2*ins)*(i+1)/n,y),(x+w*(i+1)/n,y+h),(x+w*i/n,y+h)]).paint(s.T(c0 if i%2==0 else c1))
        s.a.poly([(x+ins,y),(x+w-ins,y),(x+w,y+h),(x,y+h)]).paint(lin(0,y,0,y+h,(0,'#ffffff',.18),(1,'#000000',.10))); s.a.poly([(x+ins,y),(x+w-ins,y),(x+w,y+h),(x,y+h)]).paint(None,L,1.8)
        for i in range(n):
            x0=x+sw*i; c=s.a.c; c.new_path(); c.move_to(x0,y+h); c.line_to(x0+sw,y+h); c.line_to(x0+sw,y+h+drop*.55); c.curve_to(x0+sw*.85,y+h+drop*1.25,x0+sw*.15,y+h+drop*1.25,x0,y+h+drop*.55); c.close_path(); cc=np.array(s.T(c0 if i%2==0 else c1))*.86; s.a.paint(tuple(cc),L,1.4)
        s.shade(x+4,y+h+drop+2,w-8,16,.25)
    def text(s,t,x,y,w,h,bg,ink,edge,size=None,neon=False,font='Fira Sans'):
        s.box(x,y,w,h,bg,1.8,3,raw=neon and s.night); s.a.rrect(x+4,y+4,w-8,h-8,2).paint(None,edge if (neon and s.night) else s.T(edge),1.7)
        c=s.a.c; c.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); size=size or h*.60; c.set_font_size(size); e=c.text_extents(t)
        while e[2]>w-22: size*=.96; c.set_font_size(size); e=c.text_extents(t)
        cap=c.text_extents('H'); X,Y=x+w/2-e[2]/2-e[0],y+h/2-cap[1]/2+size*.06; c.move_to(X,Y); c.text_path(t); s.a.paint(ink if (neon and s.night) else s.T(ink),(0.1,0.06,0.07),1.0)
        if neon and s.night:
            g=s.glow.c; g.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); g.set_font_size(size); g.move_to(X,Y); g.text_path(t); s.glow.paint(edge,edge,3,.55); s.glow.rrect(x+4,y+4,w-8,h-8,2).paint(None,edge,4,.6); s.light(x+w/2,y+h/2,w*.62,edge,.40)
    def ac(s,x,y): s.box(x,y,42,28,'#e3e0d8',1.6,3); s.a.ell(x+15,y+14,10).paint(s.T('#b5b8b6'),L,1.3); s.a.line((x+5,y+14),(x+25,y+14)).paint(None,L,.9); s.a.line((x+15,y+4),(x+15,y+24)).paint(None,L,.9); [s.a.line((x+29,y+k),(x+38,y+k)).paint(None,L,.9) for k in (8,13,18)]
    def roofline(s,x,w,rng,kind):
        if kind==0: s.box(x-3,14,w+6,13,'#e9dcbd',1.7); s.shade(x,28,w,9,.18)
        elif kind==1:
            for i in range(int(w/14)+1): xx=x+i*14; s.a.poly([(xx,2),(min(xx+14,x+w),2),(min(xx+14,x+w),30),(xx,30)]).paint(s.T('#c4694a' if i%2 else '#b45a3f'),L,1.2)
            s.box(x-3,29,w+6,6,'#8e4a36',1.6); s.shade(x,36,w,12,.25)
        else: s.rail(x+6,x+w-6,8,34); s.box(x-3,33,w+6,10,'#e6d9ba',1.6); s.pot(x+30,34,.8,rng); s.pot(x+w-34,34,.7,rng,flower='#ef7aa8')
    def stains(s,x,w,y0,y1,rng):
        for _ in range(5): xx=x+rng.uniform(10,w-10); yy=rng.uniform(y0,y1-30); h=rng.uniform(16,46); s.a.smooth([(xx,yy),(xx+4,yy+h*.5),(xx+1,yy+h),(xx-3,yy+h*.6)]).paint('#5a4030',a=.09)
        for _ in range(3): xx=x+rng.uniform(12,w-40); yy=rng.uniform(y0+10,y1-10); s.a.line((xx,yy),(xx+14,yy)).paint(None,L,.8,.35); s.a.line((xx+7,yy+5),(xx+22,yy+5)).paint(None,L,.8,.35)
G0=316; GB=500   # ground floor from y=316 to 500, kerb strip below
def interior(s,x,w,rng,kind):
    y=G0+44; h=GB-y; lit=s.night; g=lin(0,y,0,GB,(0,'#e8b566'),(1,'#b9793c')) if lit else lin(0,y,0,GB,(0,'#4b4540'),(1,'#6b5f55')); s.box(x,y,w,h,g,1.8,raw=True)
    if lit: s.light(x+w/2,y+h*.4,w*.75,'#ffc566',.55)
    pal=['#d9675a','#e8b04c','#6fa58a','#6c93bd','#c98bb0','#efe0b8']; dim=(lambda c:C(c)) if lit else (lambda c:tuple(np.array(C(c))*.70+np.array([.05,.045,.04])))
    if kind in('goods','cafe','cloth'):
        for r_ in range(3 if kind=='goods' else 2):
            yy=y+34+r_*34; s.a.line((x+8,yy),(x+w-8,yy)).paint(None,L,3.2); s.a.line((x+8,yy),(x+w-8,yy)).paint(None,dim('#a9794f'),1.6); xx=x+12
            while xx<x+w-20:
                bw=rng.uniform(9,17); bh=rng.uniform(13,25); s.a.rrect(xx,yy-bh-1.4,bw,bh,2).paint(dim(rng.choice(pal)),L,1.1); s.a.line((xx+2.6,yy-bh+2),(xx+2.6,yy-4)).paint(None,'#ffffff',1,.28); xx+=bw+rng.uniform(1,5)
    if kind=='cloth':
        s.a.line((x+6,y+14),(x+w-6,y+14)).paint(None,L,1.6); xx=x+18
        while xx<x+w-26: c=rng.choice(pal); s.a.smooth([(xx,y+14),(xx+20,y+14),(xx+27,y+26),(xx+20,y+29),(xx+20,y+54),(xx,y+54),(xx,y+29),(xx-7,y+26)],True,.06).paint(dim(c),L,1.3); xx+=36
    if kind=='cloth':
        bx,bw=x+w*.10,w*.62; s.a.poly([(bx,GB-46),(bx+bw,GB-46),(bx+bw,GB-2),(bx,GB-2)]).paint(dim('#a8704a'),L,1.7); s.a.poly([(bx-4,GB-52),(bx+bw+4,GB-52),(bx+bw+4,GB-45),(bx-4,GB-45)]).paint(dim('#dca76c'),L,1.6)
        for j in range(int(bw/22)): c=dim(pal[j%6]); xx=bx+4+j*22; s.a.rrect(xx,GB-70,19,18,3).paint(c,L,1.3); s.a.ell(xx+9.5,GB-61,4.6).paint(dim('#efe0b8'),L,1); s.a.ell(xx+9.5,GB-61,1.6).paint(L)
    if kind in('goods','cafe'):
        bx,bw=x+w*.14,w*.5; s.a.poly([(bx,GB-54),(bx+bw,GB-54),(bx+bw,GB-2),(bx,GB-2)]).paint(dim('#b98252'),L,1.7); s.a.poly([(bx-4,GB-60),(bx+bw+4,GB-60),(bx+bw+4,GB-53),(bx-4,GB-53)]).paint(dim('#dca76c'),L,1.6)
        s.a.rrect(bx+8,GB-84,bw*.5,24,2).paint(dim('#cfe3e6'),L,1.4); [s.a.ell(bx+16+i*11,GB-66,6,4).paint(dim('#e0a04a'),L,1) for i in range(int(bw*.5/12))]
        [s.a.rrect(bx+bw*.62+i*13,GB-76,9,16,2).paint(dim(pal[i%6]),L,1.1) for i in range(3)]
    if lit or kind=='cafe':
        for bx in (x+w*.25,x+w*.7): s.a.line((bx,y),(bx,y+16)).paint(None,L,1.3); s.a.ell(bx,y+21,6,7).paint('#ffe9a8' if lit else '#f0dfae',L,1.2); s.light(bx,y+21,42,'#ffe08a',.8)
def gate(s,x,w,rng,kind,c):
    y=G0+44; h=GB-y
    if kind=='roll':
        s.box(x,y,w,h,s.grad(x,y,h,c,tuple(np.array(C(c))*.86)),1.8); [s.a.line((x+2,yy),(x+w-2,yy)).paint(None,L,.9,.6) for yy in np.arange(y+9,GB,9)]; s.box(x+w/2-9,GB-14,18,6,'#8b8f90',1.2)
    if kind=='fold':
        s.box(x,y,w,h,s.grad(x,y,h,'#4b4a48','#39373a'),1.8); n=int(w/13)
        for i in range(n+1): xx=x+w*i/n; s.a.line((xx,y),(xx,GB)).paint(None,L,3); s.a.line((xx,y),(xx,GB)).paint(None,s.T(c),1.7)
        for r_ in range(6):
            for i in range(n): x0,x1=x+w*i/n,x+w*(i+1)/n; y0=y+r_*h/6; s.a.line((x0,y0),(x1,y0+h/6)).paint(None,s.T(c),1.1); s.a.line((x1,y0),(x0,y0+h/6)).paint(None,s.T(c),1.1)
    if kind=='doors':
        for i in range(2):
            x0=x+i*w/2; s.box(x0,y,w/2,h,s.grad(x,y,h,c,tuple(np.array(C(c))*.84)),1.8); s.box(x0+9,y+10,w/2-18,h*.46,'#3b4a55' if not s.night else '#e2a957',1.4,raw=s.night)
            for k in range(1,5): xx=x0+9+(w/2-18)*k/5; s.a.line((xx,y+10),(xx,y+10+h*.46)).paint(None,s.T(c),1.8)
            s.box(x0+9,y+h*.58,w/2-18,h*.32,c,1.4); s.a.ell(x+w/2+(9 if i else -9),y+h*.54,2.6).paint(s.T('#e8c86a'),L,1)
        if s.night: s.light(x+w/2,y+h*.3,w*.5,a=.35)
SHOPS=[ # width, wall, trim, ground, sign, upper floors
 dict(w=262,c=('#f0dca6','#e8cd90'),g=('goods',),aw=('#4f86c6','#e9f0f4'),sg=('TẠP HÓA','#2f6f8f','#fff3c9','#9fe0ff'),up=('shut','#5c9a8b'),r=0),
 dict(w=238,c=('#cfdcc9','#bccdb9'),g=('fold','#7fa39b'),aw=None,sg=('SỬA XE','#d9a53a','#4a2614','#ffd76a'),up=('ac','#6f8f6a'),r=2),
 dict(w=272,c=('#f3c9a4','#eab78c'),g=('cafe',),aw=('#c94f43','#f6e6cf'),sg=('CÀ PHÊ','#6b3a26','#ffe2ae','#ffb35c'),up=('balc','#7a5a3c'),r=1),
 dict(w=236,c=('#e9e0cc','#dccfb4'),g=('doors','#4f7fa0'),aw=None,sg=None,up=('shut','#4f7fa0'),r=0,vine=1),
 dict(w=268,c=('#f1d680','#e6c468'),g=('goods',),aw=('#3f9a7d','#e6f2e4'),sg=('TIỆM BÁNH','#a8412f','#ffeec2','#ff9a7a'),up=('balc','#3f8f7a'),r=2),
 dict(w=246,c=('#c9d6e0','#b5c6d3'),g=('roll','#9fb0b4'),aw=None,sg=('NHÀ SÁCH','#3f5fa0','#f3f0dc','#8fb8ff'),up=('ac','#5a7796'),r=0),
 dict(w=274,c=('#f2cdbb','#e9b9a3'),g=('cloth',),aw=('#e0a03a','#fbf0d2'),sg=('VẢI LỤA','#8a3f6b','#ffe6ef','#ff9fd0'),up=('laun','#b56a5a'),r=1),
 dict(w=252,c=('#e6e4c4','#d8d5ae'),g=('doors','#7a5236'),aw=None,sg=('CƠM TẤM','#b03a2e','#fff0c4','#ffa07a'),up=('shut','#7d9a5a'),r=0),
]
assert sum(d['w'] for d in SHOPS)==W_
def facade(night):
    s=Wall(night); rng=random.Random(21); x=0; a=s.a
    for i,d in enumerate(SHOPS):
        w=d['w']; c0,c1=d['c']; s.box(x,0,w,H_,s.grad(x,0,H_,c0,c1),0); rr=random.Random(i*7+3)
        s.stains(x,w,60,300,rr); s.roofline(x,w,rr,d['r'])
        k,col=d['up']
        for f,y in ((0,58),(1,186)):   # two upper floors
            s.box(x-1,y+110,w+2,9,'#e8dab8',1.5) if not(k in('balc','laun') ) else None; s.shade(x,y+120,w,8,.14)
            if k=='shut': [s.window(x+cx-22,y+26,44,60,col,lit=rr.random()<.65) for cx in (w*.30,w*.72)] if w>240 else [s.window(x+w/2-26,y+26,52,60,col,lit=True)]
            if k=='ac':
                s.window(x+34,y+24,74,58,None,lit=f==0,bars=True); s.window(x+w-92,y+24,54,58,None,lit=f==1); s.ac(x+w-88,y+90) if f==0 else s.ac(x+40,y+90)
            if k in('balc','laun'):
                s.box(x+w*.5-38,y+16,76,90,'#efe3c6',1.5); s.window(x+w*.5-32,y+22,64,80,None,lit=rr.random()<.8,sill=False); s.window(x+22,y+32,34,44,None,lit=False,sill=False); s.window(x+w-56,y+32,34,44,None,lit=f==1,sill=False); s.balcony(x+10,w-20,y+108,rr,fancy=k=='balc',laundry=k=='laun' and f==1)
        # ground floor
        s.box(x,G0-6,w,10,'#ead9b4',1.7); gx,gw=x+20,w-40; g=d['g']; s.box(x,G0+4,w,H_-G0,s.grad(x,G0,190,tuple(np.array(C(c1))*.97),tuple(np.array(C(c1))*.88)),0)
        a.poly([(x,GB-34),(x+w,GB-34),(x+w,GB),(x,GB)]).paint(s.T('#9d8f7e'),a=.55); a.line((x,GB-34),(x+w,GB-34)).paint(None,L,1,.5)
        s.box(gx-6,G0+38,gw+12,GB-G0-38,'#d9c9a6',1.7)
        interior(s,gx,gw,rr,g[0]) if len(g)==1 else gate(s,gx,gw,rr,*g)
        if d['sg']: t,bg,ink,ed=d['sg']; s.text(t,x+w*.16,G0+3,w*.68,33,bg,ink,ed,neon=True)
        if d['aw']: s.awning(x+8,w-16,G0+40,26,*d['aw'])
        if d.get('vine'): 
            r2=random.Random(5); lv=Art(W_,H_,2)
            for q_ in range(13): xx,yy=x-4+q_*w*.082,G0-12+math.sin(q_*1.3)*12; lv.smooth([(xx+math.cos(t)*24*(1+.13*(j%2)),yy+math.sin(t)*20*(1+.13*(j%2))) for j,t in enumerate(np.linspace(0,6.28,17)[:-1])],True,.15).paint(s.T('#46733c'),L,1.6)
            for _ in range(110): xx,yy=x+rr.uniform(-14,w*.98),G0-12+rr.uniform(-34,34)*(1-.3*rr.random()); SP_leaf(lv,xx,yy,rr.uniform(8,13),s.T(rr.choice(['#4f7f43','#6a9a4c','#86b75a'])),rr)
            for _ in range(34): xx,yy=x+rr.uniform(0,w*.95),G0-10+rr.uniform(-30,28); lv.smooth([(xx+math.cos(q*1.257)*6.5*(1 if q%1==0 else .5),yy+math.sin(q*1.257)*5.6) for q in range(5)],True,.25).paint(s.T('#ec5f96'),L,1.1); lv.ell(xx,yy,1.8).paint(s.T('#ffe07a'))
            s.vine=lv
        # small things on the wall
        s.box(x+4,G0+60,11,17,'#cfd3d2',1.2,1.5); a.line((x+9,G0+60),(x+9,G0+4)).paint(None,L,1.3)
        if i%2==0: s.pot(x+13,GB+1,.95,rr,flower=['#ef7aa8',None,'#f4c94a',None][i//2%4])
        else: s.pot(x+w-14,GB+1,.85,rr)
        a.line((x,0),(x,GB)).paint(None,L,2.2); a.poly([(x-6,40),(x-1,40),(x-1,GB-2),(x-6,GB-2)]).paint(s.T('#8b8c88'),L,1.3); x+=w
    # pavement strip at the foot of the wall
    a.poly([(0,GB),(W_,GB),(W_,H_),(0,H_)]).paint(s.T('#c3b193')); a.line((0,GB),(W_,GB)).paint(None,L,2)
    for y0,s0 in ((300,16),(306,22),(311,13)): 
        for q in range(4): a.smooth([(q*512+512*t,y0+s0*4*t*(1-t)) for t in np.linspace(0,1,9)],False).paint(None,'#2b2320',1.5)
    im=a.np(); 
    if hasattr(s,'vine'): over(im,s.vine.np())
    for n,lx,y in (('lantern_red',528,G0+60),('lantern_yellow',752,G0+60),('lantern_red',1034,G0+60),('lantern_yellow',1262,G0+60),('lantern_blue',1522,G0+52),('lantern_red',1770,G0+60)):
        p=RD(O+n+'.png'); p=rsz(p,40,int(40*p.shape[0]/p.shape[1]))
        if night: p=p.copy(); p[...,:3]=np.clip(p[...,:3]*1.08,0,255); s.light(lx,y+18,46,{'red':'#ff6a4a','yellow':'#ffcf5a','blue':'#6ac0ff'}[n.split('_')[1]],.75)
        over(im,p,int(lx*2-20),int(y*2))
    im=im[...,:3].copy()
    if night:
        g=s.glow.np().astype(np.float32); al=g[...,3:]/255.; gl=g[...,:3]/255.*al; gl=cv2.GaussianBlur(gl,(0,0),5); im=(255*(1-(1-im/255.)*(1-gl*.55))).clip(0,255).astype(np.uint8)
    n='night' if night else 'day'; Image.fromarray(im).save(A_+f'facade-{n}.webp',quality=88,method=6); cv2.imwrite(HOME+f'work/facade-{n}.png',im[...,::-1]); print(n,im.shape,os.path.getsize(A_+f'facade-{n}.webp')//1024,'KB')
def SP_leaf(a,x,y,r,col,rng):
    t=rng.uniform(0,6.28); a.smooth([(x+math.cos(t)*r,y+math.sin(t)*r),(x+math.cos(t+1.5)*r*.45,y+math.sin(t+1.5)*r*.45),(x-math.cos(t)*r*.8,y-math.sin(t)*r*.8),(x+math.cos(t-1.5)*r*.45,y+math.sin(t-1.5)*r*.45)],True,.2).paint(col,L,1.1)
def cloud(a,x,y,k,c,a_=1,sh=None):
    P=[(-52,10),(-40,-6),(-22,-10),(-8,-26),(14,-24),(26,-10),(44,-8),(56,8),(40,14),(-36,14)]; q=[(x+u*k,y+v*k) for u,v in P]; a.smooth(q,True,.2).paint(c,a=a_)
    if sh: a.save(); a.smooth(q,True,.2).clip(); a.smooth([(x-60*k,y+6*k),(x-20*k,y+2*k),(x+20*k,y+5*k),(x+60*k,y+4*k),(x+60*k,y+24*k),(x-60*k,y+24*k)]).paint(sh,a=.7); a.restore()
def sky(night,dusk=False):
    """2688 x 1000 (world 1344 x 500). The street's vanishing point is world (672, 372)."""
    a=Art(1344,500,2); rng=random.Random(9); HZ=372
    if not night: a.poly([(0,0),(1344,0),(1344,500),(0,500)]).paint(lin(0,0,0,HZ,(0,'#8cc7ea'),(.45,'#b7dcec'),(.78,'#ecebd2'),(1,'#fbe6b8')))
    else: a.poly([(0,0),(1344,0),(1344,500),(0,500)]).paint(lin(0,0,0,HZ,(0,'#1c2148'),(.45,'#3a315f'),(.78,'#87506f'),(1,'#e08a62')) if not dusk else lin(0,0,0,HZ,(0,'#2c2f6b'),(.35,'#5b3f7f'),(.62,'#a4567d'),(.84,'#ee8a62'),(1,'#ffcf8a')))
    a.c.save(); a.c.translate(672,HZ-8); a.c.scale(1,.55); a.ell(0,0,420).paint(rad(0,0,420,(0,'#fff6d0' if not night else '#ffc58a',.9),(.4,'#fff0c4' if not night else '#ff9f70',.45),(1,'#fff0c4' if not night else '#ff8a6a',0))); a.c.restore()
    if night:
        for _ in range(130): x,y=rng.uniform(0,1344),rng.uniform(0,230)**1; a.ell(x,y,rng.choice([.7,.9,1.3])).paint('#fff3d6',a=rng.uniform(.35,.95))
        if not dusk: a.ell(930,72,30).paint('#fff2c8'); a.ell(930,72,56).paint(rad(930,72,56,(.5,'#fff2c8',.35),(1,'#fff2c8',0))); a.ell(941,66,26).paint('#2b2a55')
    for x,y,k in ((210,96,1.25),(470,170,.85),(860,120,1.1),(1130,80,1.35),(1010,215,.7),(330,250,.6),(700,60,.7)): cloud(a,x,y,k,'#ffffff' if not night else '#6a5283' if not dusk else '#d9839a',.95 if not night else .55,'#dcebf0' if not night else '#4a3c70' if not dusk else '#a8628c')
    H1,H2,H3=(('#c3d6d8','#b4c9c6','#e2d3ae') if not night else ('#4d3f6e','#3c335c','#5a4468'))
    def tower(x,w,h,c,lit=True):
        a.poly([(x,HZ+4),(x,HZ-h),(x+w,HZ-h),(x+w,HZ+4)]).paint(c)
        for yy in np.arange(HZ-h+5,HZ-6,7):
            for xx in np.arange(x+3,x+w-3,5.5):
                if rng.random()<(.55 if night else .8): a.rrect(xx,yy,2.8,3.4,.4).paint(('#ffd98a' if rng.random()<.8 else '#8fd0e8') if night else '#ffffff',a=.75 if night else .30)
    x=0
    while x<1344: w=rng.uniform(22,52); d=abs(x-672)/672; tower(x,w,rng.uniform(26,58)+60*d,H1); x+=w+rng.uniform(-4,5)
    # two shapes everyone from the city knows: a stepped tall tower and a curved one with a round deck
    for i,(w,h) in enumerate(((34,74),(27,98),(20,120),(12,138))): tower(596-w/2,w,h,H2)
    a.line((596,HZ-138),(596,HZ-156)).paint(None,H2,2.2)
    a.smooth([(735,HZ+4),(736,HZ-60),(744,HZ-108),(752,HZ-120),(759,HZ-106),(765,HZ-58),(766,HZ+4)],True,.10).paint(H2); a.ell(763,HZ-78,12,2.8).paint(H2)
    for yy in np.arange(HZ-104,HZ-6,8): a.line((742,yy),(761,yy)).paint(None,'#ffd98a' if night else '#ffffff',1.2,.55 if night else .35)
    x=-10
    while x<1360:
        w=rng.uniform(26,46); d=abs(x+w/2-672)/672; h=14+80*d**1.1+rng.uniform(0,16); c=rng.choice(['#ecd9ae','#e5cfa8','#d9cfb4','#efdcb8','#d6d9c2'] if not night else ['#5f4767','#57406a','#6b4a62','#4c3f66']); a.poly([(x,HZ+6),(x,HZ-h),(x+w,HZ-h),(x+w,HZ+6)]).paint(c,'#9b8a72' if not night else '#33284a',1); a.poly([(x-2,HZ-h),(x+w+2,HZ-h),(x+w+2,HZ-h+3.5),(x-2,HZ-h+3.5)]).paint('#c98a63' if rng.random()<.5 and not night else c,'#9b8a72' if not night else '#33284a',.8)
        for yy in np.arange(HZ-h+9,HZ-6,12):
            for xx in np.arange(x+5,x+w-7,10): a.rrect(xx,yy,5,6.5,.6).paint('#8fa7a4' if not night else ('#ffcf7a' if rng.random()<.6 else '#3d3358'),a=.85)
        x+=w
    for x in np.arange(-10,1360,15): 
        d=abs(x-672)/672; r=8+20*d+rng.uniform(-2,4); a.ell(x,HZ+2-r*.35,r,r*.85).paint(rng.choice(['#8fb072','#7fa468','#9cba7c'] if not night else ['#3b4a55','#34424f','#43505a']))
    a.poly([(0,HZ+2),(1344,HZ+2),(1344,500),(0,500)]).paint(lin(0,HZ,0,500,(0,'#cbbd9f' if not night else '#6a4f5c'),(1,'#a39a8c' if not night else '#4a4252')))
    a.poly([(0,HZ-30),(1344,HZ-30),(1344,HZ+14),(0,HZ+14)]).paint(lin(0,HZ-30,0,HZ+14,(0,'#fff0c8' if not night else '#f09a6a',0),(.65,'#fff0c8' if not night else '#f09a6a',.55),(1,'#fff0c8' if not night else '#f09a6a',0)))
    im=a.np()[...,:3]; n='night' if night else 'day'
    if dusk: return im
    Image.fromarray(im).save(A_+f'sky-{n}.webp',quality=88,method=6); cv2.imwrite(HOME+f'work/sky-{n}.png',im[...,::-1]); print('sky',n,im.shape,os.path.getsize(A_+f'sky-{n}.webp')//1024,'KB')
if __name__=='__main__':
    for n in (False,True): facade(n); sky(n)
