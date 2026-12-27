"""Small cairo helpers: paint shapes in the mockup's style (dark-brown outline, two tones, one white highlight)."""
import cairocffi as cairo, numpy as np, math, random, cv2
INK=(0.20,0.12,0.09)
def hexc(h):
    h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h)==3 else h
    return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def C(c): return hexc(c) if isinstance(c,str) else c
class Art:
    """w,h in world units, k = pixels per unit"""
    def __init__(s,w,h,k=8):
        s.w,s.h,s.k=w,h,k; s.s=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(round(w*k)),int(round(h*k))); s.c=cairo.Context(s.s); s.c.scale(k,k); s.c.set_line_join(cairo.LINE_JOIN_ROUND); s.c.set_line_cap(cairo.LINE_CAP_ROUND)
    def paint(s,fill=None,stroke=None,lw=1.6,a=1):
        c=s.c
        if fill is not None:
            if isinstance(fill,cairo.Pattern): c.set_source(fill)
            else: c.set_source_rgba(*C(fill),a)
            c.fill_preserve()
        if stroke is not None: c.set_source_rgba(*C(stroke),a); c.set_line_width(lw); c.stroke_preserve()
        c.new_path(); return s
    def poly(s,p,close=True):
        s.c.new_path(); [s.c.line_to(*q) for q in p]
        if close: s.c.close_path()
        return s
    def smooth(s,p,close=True,t=1/6):
        """rounded curve through the points"""
        n=len(p); c=s.c; c.new_path(); c.move_to(*p[0])
        g=(lambda i:p[i%n]) if close else (lambda i:p[max(0,min(n-1,i))])
        for i in range(n if close else n-1):
            a,b,d,e=g(i-1),g(i),g(i+1),g(i+2)
            c.curve_to(b[0]+(d[0]-a[0])*t,b[1]+(d[1]-a[1])*t,d[0]-(e[0]-b[0])*t,d[1]-(e[1]-b[1])*t,d[0],d[1])
        if close: c.close_path()
        return s
    def ell(s,x,y,rx,ry=None,rot=0,a0=0,a1=2*math.pi):
        c=s.c; ry=rx if ry is None else ry; c.new_path(); c.save(); c.translate(x,y); c.rotate(rot); c.scale(rx,ry); c.arc(0,0,1,a0,a1); c.restore(); return s
    def rrect(s,x,y,w,h,r):
        c=s.c; c.new_path(); c.arc(x+w-r,y+r,r,-math.pi/2,0); c.arc(x+w-r,y+h-r,r,0,math.pi/2); c.arc(x+r,y+h-r,r,math.pi/2,math.pi); c.arc(x+r,y+r,r,math.pi,1.5*math.pi); c.close_path(); return s
    def line(s,*p):
        s.c.new_path(); [s.c.line_to(*q) for q in p]; return s
    def clip(s): s.c.clip(); return s
    def save(s): s.c.save(); return s
    def restore(s): s.c.restore(); return s
    def np(s):
        """RGBA uint8, straight alpha"""
        s.s.flush(); a=np.frombuffer(s.s.get_data(),np.uint8).reshape(s.s.get_height(),s.s.get_stride()//4,4)[:,:s.s.get_width()].astype(np.float32).copy()
        al=a[...,3:]; rgb=np.where(al>0,a[...,2::-1]*255/np.maximum(al,1),0); return np.concatenate([np.clip(rgb,0,255),al],-1).astype(np.uint8)
def lin(x0,y0,x1,y1,*st):
    g=cairo.LinearGradient(x0,y0,x1,y1)
    for o,c,*a in st: g.add_color_stop_rgba(o,*C(c),a[0] if a else 1)
    return g
def rad(x,y,r,*st,r0=0):
    g=cairo.RadialGradient(x,y,r0,x,y,r)
    for o,c,*a in st: g.add_color_stop_rgba(o,*C(c),a[0] if a else 1)
    return g
def over(base,top,x=0,y=0,a=1.0):
    """paste RGBA top on RGB or RGBA base at x,y (pixels)"""
    h,w=top.shape[:2]; X0,Y0,X1,Y1=max(0,x),max(0,y),min(base.shape[1],x+w),min(base.shape[0],y+h)
    if X1<=X0 or Y1<=Y0: return base
    t=top[Y0-y:Y1-y,X0-x:X1-x].astype(np.float32); b=base[Y0:Y1,X0:X1].astype(np.float32); al=t[...,3:]/255*a
    if base.shape[2]==3: o=t[...,:3]*al+b*(1-al)
    else:
        ba=b[...,3:]/255; oa=al+ba*(1-al); o=np.concatenate([(t[...,:3]*al+b[...,:3]*ba*(1-al))/np.maximum(oa,1e-6),oa*255],-1)
    base[Y0:Y1,X0:X1]=np.clip(o+.5,0,255).astype(np.uint8); return base
def rsz(im,w,h):
    """resize RGBA with premultiplied alpha, no halos"""
    a=im.astype(np.float32); a[...,:3]*=a[...,3:]/255; o=cv2.resize(a,(int(w),int(h)),interpolation=cv2.INTER_AREA if w<im.shape[1] else cv2.INTER_CUBIC)
    al=np.clip(o[...,3:],0,255); return np.concatenate([np.clip(o[...,:3]*255/np.maximum(al,1),0,255)*(al>0),al],-1).astype(np.uint8)
