"""Shared helpers for the big upgrade art. Everything is painted with cairo at 2x world size or more, in the mockup's style:
dark-brown outline, two tones, light from the upper left, one crisp highlight."""
import sys,os; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from paths import HOME, ASSETS
import cv2,numpy as np,math,random; from draw import *; import cairocffi as cairo
cv2.setNumThreads(2)
V=HOME+'v2/'; SPR=HOME+'work/spr/'; FURN=HOME+'work/furn/'; UP=HOME+'up/'
for d in ('','spr','look','check'): os.makedirs(V+d,exist_ok=True)
L=(0.13,0.08,0.065); LS=(0.33,0.23,0.18)   # ink for near things, ink for far things
P2=math.pi*2
def rd(p): a=cv2.imread(p,-1); return cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA) if a.shape[2]==4 else a[...,::-1].copy()
def wr(p,a): cv2.imwrite(p,cv2.cvtColor(a,cv2.COLOR_RGBA2BGRA) if a.shape[2]==4 else a[...,::-1])
def mix(a,b,t): return tuple(x*(1-t)+y*t for x,y in zip(C(a),C(b)))
def lt(c,t=.2): return mix(c,'#fff6dc',t)          # lighter is warmer
def dk(c,t=.2): return mix(c,'#2a1230',t)          # darker is cooler
def full(h=756,k=2): return Art(1344,h,k)
def put(im,art,a=1.0): return over(im,art.np() if hasattr(art,'np') else art,0,0,a)
def blurred(rgba,s,col=None):
    """blur a painted RGBA layer without dark fringes"""
    a=rgba.astype(np.float32); a[...,:3]*=a[...,3:]/255; a=cv2.GaussianBlur(a,(0,0),s); al=a[...,3:]; a[...,:3]=np.where(al>.3,a[...,:3]*255/np.maximum(al,.3),0) if col is None else np.array(C(col))*255
    return np.clip(a,0,255).astype(np.uint8)
def shade(im,paint,blur=4,col='#3a2030',al=.35,h=756,k=2):
    """soft shadow: paint(art) draws the shape in white"""
    a=Art(im.shape[1]/k,im.shape[0]/k,k); paint(a); s=blurred(a.np(),blur*k/2,col); return over(im,s,a=al)
def paste(a,im,x,y,w,rot=0,al=1,ax=.5,ay=.5,flip=False,h=None):
    """draw an RGBA picture into a cairo painting: x,y = its anchor, w = width in units"""
    hh,wd=im.shape[:2]; p=im.astype(np.float32); p[...,:3]*=p[...,3:]/255; b=np.ascontiguousarray(np.clip(p,0,255).astype(np.uint8)[...,[2,1,0,3]]); s=cairo.ImageSurface.create_for_data(bytearray(b.tobytes()),cairo.FORMAT_ARGB32,wd,hh,wd*4)
    c=a.c; c.save(); c.translate(x,y); c.rotate(rot); f=w/wd; g=f if h is None else h/hh; c.scale(-f if flip else f,g); c.set_source_surface(s,-wd*ax,-hh*ay); c.get_source().set_filter(cairo.FILTER_BEST); c.paint_with_alpha(al); c.restore(); return a
def cutpoly(im,pts,ink=1.3,smooth=False,k=2,pad=3,col=L,soft=.6,holes=(),fringe=1):
    """cut a world-unit polygon out of a 2x picture, outline redrawn on the cut edge. Returns RGBA and its corner in world units"""
    P=np.array(pts,float); x0,y0=np.floor(P.min(0))-pad; x1,y1=np.ceil(P.max(0))+pad; x0,y0=max(0,x0),max(0,y0); w,h=x1-x0,y1-y0; c=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k),:3].copy(); h2,w2=c.shape[:2]
    m=Art(w2/k,h2/k,k); q=[(x-x0,y-y0) for x,y in pts]; (m.smooth(q) if smooth else m.poly(q)).paint('#fff'); al=m.np()[...,3]
    for hq in holes: b=Art(w2/k,h2/k,k); b.smooth([(x-x0,y-y0) for x,y in hq]).paint('#fff'); al=(al*(1-b.np()[...,3]/255.)).astype(np.uint8)
    # colours from a little inside, so nothing of the old background is left on the edge
    solid=cv2.erode((al>250).astype(np.uint8),np.ones((3,3),np.uint8),iterations=fringe); d,l=cv2.distanceTransformWithLabels(1-solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(solid>0); lut=np.zeros((l.max()+1,3),np.uint8); lut[l[ys,xs]]=c[ys,xs]; mm=solid==0; c[mm]=lut[l[mm]]
    o=np.dstack([c,al])
    if ink: b=Art(w2/k,h2/k,k); (b.smooth(q) if smooth else b.poly(q)).paint(None,col,ink); e=b.np(); base=np.zeros_like(o); over(base,o); over(base,e); o=base
    return o,(x0,y0)
def grade(rgba,mul=(1,1,1),gam=1,sat=1,add=0):
    o=rgba.copy(); v=o[...,:3].astype(np.float32)/255
    if gam!=1: v=v**gam
    if sat!=1: g=v@np.array([.3,.59,.11],np.float32); v=g[...,None]+(v-g[...,None])*sat
    o[...,:3]=np.clip((v*np.array(mul,np.float32)+add)*255,0,255).astype(np.uint8); return o
def haze(rgba,col,t):
    """air between us and far things: t is a number or one value per row"""
    o=rgba.copy(); t=np.asarray(t,np.float32); t=t[:,None,None] if t.ndim==1 else t; o[...,:3]=np.clip(o[...,:3]*(1-t)+np.array(C(col),np.float32)*255*t,0,255).astype(np.uint8); return o
def soft_noise(h,w,seed,scales=((60,1),(18,.5)),amp=.03):
    """slow watercolour wobble, same for every picture of one size"""
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32)
    for s,a in scales: n=r.standard_normal((h//s+3,w//s+3)).astype(np.float32); o+=a*cv2.resize(n,(w+s*2,h+s*2),interpolation=cv2.INTER_CUBIC)[s:s+h,s:s+w]
    return 1+amp*o[...,None]
def text(a,txt,x,y,size,fill,line=None,lw=.5,maxw=None,font='Fira Sans',bold=True):
    c=a.c; c.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); c.set_font_size(size); e=c.text_extents(txt)
    while maxw and e[2]>maxw and size>1: size*=.97; c.set_font_size(size); e=c.text_extents(txt)
    f=c.text_extents('H'); c.new_path(); c.move_to(x-e[2]/2-e[0],y-f[1]/2+size*.03); c.text_path(txt); a.paint(fill,line,lw); return a
def ball(a,x,y,rx,ry=None,col='#e44',rot=0,line=L,lw=1.1,shine=.75,dark=.34):
    """round shiny thing: light from the upper left, warm bounce below"""
    ry=rx if ry is None else ry; g=rad(x-rx*.32,y-ry*.38,max(rx,ry)*1.45,(0,lt(col,.42)),(.42,col),(1,dk(col,dark))); a.ell(x,y,rx,ry,rot).paint(g,line,lw)
    if shine: a.ell(x-rx*.36,y-ry*.42,rx*.27,ry*.17,-.5+rot).paint('#ffffff',a=shine)
    return a
def glow(a,x,y,r,col='#ffd070',al=.6): return a.ell(x,y,r).paint(rad(x,y,r,(0,col,al),(.35,col,al*.45),(1,col,0)))
def pool(a,x,y,rx,ry,col='#fff2cf',al=.4):
    """soft oval of light"""
    c=a.c; c.save(); c.translate(x,y); c.scale(rx,ry); c.new_path(); c.arc(0,0,1,0,P2); g=rad(0,0,1,(0,col,al),(.5,col,al*.5),(1,col,0)); c.set_source(g); c.fill(); c.restore(); return a
def seg(a,p,q,w,col,line=L,lw=1.0,cap=True):
    """a rod with outline and a light side"""
    a.line(p,q).paint(None,line,w+lw*2); a.line(p,q).paint(None,col,w); dx,dy=q[0]-p[0],q[1]-p[1]; n=math.hypot(dx,dy) or 1; nx,ny=-dy/n,dx/n
    if nx*-.7+ny*-.7<0: nx,ny=-nx,-ny
    s=w*.22; a.line((p[0]+nx*s,p[1]+ny*s),(q[0]+nx*s,q[1]+ny*s)).paint(None,lt(col,.45),w*.3,.8); return a
def spr(n): return rd(SPR+n+'.png')
def save(name,im,lw,ax=.5,ay=.5,trim=True,**k):
    """keep one sprite with its size in world units. Meta goes to a json next to it"""
    import json
    if hasattr(im,'np'): im=im.np()
    if trim:
        ys,xs=np.where(im[...,3]>5); p=3; x0,y0,x1,y1=max(0,xs.min()-p),max(0,ys.min()-p),min(im.shape[1],xs.max()+p+1),min(im.shape[0],ys.max()+p+1); s=lw/im.shape[1]
        if 'px_anchor' in k: X,Y=k.pop('px_anchor'); ax,ay=(X/s-x0)/(x1-x0),(Y/s-y0)/(y1-y0)
        lw=k.pop('fit',(x1-x0)*s); im=im[y0:y1,x0:x1]
    elif 'px_anchor' in k: X,Y=k.pop('px_anchor'); s=lw/im.shape[1]; ax,ay=X/s/im.shape[1],Y/s/im.shape[0]
    wr(V+'spr/'+name+'.png',im); json.dump(dict(lw=round(lw,2),lh=round(lw*im.shape[0]/im.shape[1],2),ax=round(ax,4),ay=round(ay,4),**k),open(V+'spr/'+name+'.json','w')); return im
