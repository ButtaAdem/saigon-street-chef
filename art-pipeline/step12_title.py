"""Step 12: title picture (2688x1512) and thumb (1200x630). The view from inside the stall at sunset. Built from the finished sprites, 4x versions."""
import sys,os,json,math,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np; from PIL import Image; from draw import *; import step3_plate_day as SP; from step10_facades import sky
A=ASSETS; W=HOME+'work/'; O=W+'spr/'; L=(0.13,0.075,0.06)
RD=lambda p:cv2.cvtColor(cv2.imread(p,-1),cv2.COLOR_BGRA2RGBA); IT=json.load(open(W+'items.json')); DJ=json.load(open(W+'delivery.json')); CJ=json.load(open(W+'cust.json')); K2=2
WARM=np.array([1.0,.90,.86])
def put(c,n,x,y,k=1,meta=None,flip=False,tint=WARM,rot=0,ax=None,ay=None,a=1):
    m=meta or IT.get(n) or DJ[n]; p=RD(O+n+'.png'); w,h=max(1,int(round(m['lw']*k*K2))),max(1,int(round(m['lh']*k*K2))); p=rsz(p,w,h).copy(); p[...,:3]=(p[...,:3]*tint).clip(0,255).astype(np.uint8)
    ax=m.get('ax',.5) if ax is None else ax; ay=m.get('ay',.5) if ay is None else ay
    if flip: p=p[:,::-1]; ax=1-ax
    over(c,p,int(round(x*K2-ax*w)),int(round(y*K2-ay*h)),a)
def glow(c,x,y,r,col,a):
    """light, screened on"""
    R=int(r*K2); X,Y=int(x*K2),int(y*K2); yy,xx=np.mgrid[-R:R,-R:R]; g=np.clip(1-np.sqrt(xx**2+yy**2)/R,0,1)**2*a; x0,y0=max(0,X-R),max(0,Y-R); x1,y1=min(c.shape[1],X+R),min(c.shape[0],Y+R); g=g[y0-(Y-R):y1-(Y-R),x0-(X-R):x1-(X-R)][...,None]; s=c[y0:y1,x0:x1]/255.; c[y0:y1,x0:x1]=((1-(1-s)*(1-g*np.array(C(col))))*255).astype(np.uint8)
def street(VY=462,F=640,CH=1.7,RW=3.3,SW=2.6,WH=8.2):
    c=np.zeros((1512,2688,3),np.uint8); s=sky(True,True); d=(VY-372)*2; top=np.median(s[:3].reshape(-1,3),0); c[:d]=(top*np.linspace(.90,1,d)[:,None,None]).astype(np.uint8); c[d:]=s[:1512-d] if s.shape[0]>=1512-d else np.vstack([s,np.repeat(s[-1:],1512-d-s.shape[0],0)])
    P=lambda X,Y,Z:(672+X*F/Z,VY+(CH-Y)*F/Z); g=Art(1344,756,2); far,near=60,1.2; q=lambda X0,X1,Y,Z0,Z1:[P(X0,Y,Z1),P(X1,Y,Z1),P(X1,Y,Z0),P(X0,Y,Z0)]
    g.poly([(0,VY+18),(1344,VY+18),(1344,756),(0,756)]).paint('#8a5f62'); g.poly(q(-RW,RW,0,near,far)).paint(lin(0,VY,0,700,(0,'#d08a6a'),(.25,'#8d6670'),(1,'#5a4e62')))
    for sd in (-1,1):
        g.poly(q(sd*RW,sd*(RW+SW),.14,near,far)).paint('#a87f78'); g.poly([P(sd*RW,0,far),P(sd*RW,.14,far),P(sd*RW,.14,near),P(sd*RW,0,near)]).paint('#7d5f66',L,1.2); g.poly(q(sd*RW,sd*(RW+.22),.14,near,far)).paint('#c39a8c',L,.9); z=1.4
        while z<40: g.line(P(sd*(RW+.22),.14,z),P(sd*(RW+SW),.14,z)).paint(None,'#7d5a5a',1); z*=1.16
        for u in (.9,1.7): g.line(P(sd*(RW+u),.14,far),P(sd*(RW+u),.14,near)).paint(None,'#7d5a5a',.9)
    z=1.5
    while z<50: g.poly(q(-.07,.07,0,z,z+1.5)).paint('#ffe2b8',a=.85); z+=3.4
    over(c,g.np()); f=np.array(Image.open(A+'facade-night.webp').convert('RGB')).astype(np.float32); f=(f*np.array([1.14,1.0,.90])+np.array([10,2,0])).clip(0,255).astype(np.uint8); wl=WH*4; X=RW+SW; FW,FH=f.shape[1],f.shape[0]
    for sd,off in ((-1,-13.5),(1,-9.0)):
        for i in range(2,-1,-1):
            o=off+i*wl
            for za in np.arange(max(1.6,o),min(o+wl,far),3.0)[::-1]:
                zb=min(za+3.02,o+wl); u0,u1=(za-o)/wl*FW,(zb-o)/wl*FW; src=np.float32([[u0,0],[u1,0],[u1,FH],[u0,FH]]) if sd<0 else np.float32([[FW-u0,0],[FW-u1,0],[FW-u1,FH],[FW-u0,FH]])
                dst=np.float32([P(sd*X,WH,za),P(sd*X,WH,zb),P(sd*X,.14,zb),P(sd*X,.14,za)])*2; M=cv2.getPerspectiveTransform(src,dst); w=cv2.warpPerspective(f,M,(2688,1512),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE); m=np.zeros((1512,2688),np.uint8); cv2.fillConvexPoly(m,np.round(dst).astype(np.int32),255); t=min(.7,max(0,(za-5)/48)); w=w*(1-t)+np.array([250,160,112])*t; c[m>0]=w[m>0]
    T=[]
    for sd in (-1,1): T+=[('sd_tree',sd*(RW+.7),z_,False) for z_ in (13,21,31)]+[('sd_pole',sd*(RW+.4),z_,sd<0) for z_ in (17,27)]
    T+=[('ob_scooter_red',-1.7,11,False),('ob_scooter_white',-1.2,19,False),('ob_driver_back',1.5,12.5,False),('sd_parked',4.6,9.5,False),('sd_parked_red',-4.6,10,False)]
    for n,x,z_,fl in sorted(T,key=lambda t:-t[2]):
        k=F/z_/100; X_,Y_=P(x,0 if n.startswith('ob') else .14,z_); sh=Art(1344,756,2); sh.ell(X_,Y_,DJ[n]['lw']*k*.42,max(1.2,DJ[n]['lw']*k*.07)).paint('#2a1020',a=.32); over(c,sh.np()); t=min(.55,z_/60); put(c,n,X_,Y_,k,flip=fl,tint=np.array([.92,.74,.74]))
    return c
def group(c,x0,y0,k,seats,table,dish=None):
    """a table with its people: kitchen coordinates mapped by scale k so that world (tx,428) lands at (x0,y0)"""
    tx={1:372,2:690}[table]; X=lambda x:x0+(x-tx)*k; Y=lambda y:y0+(y-428)*k; sb=np.load(W+'furn/stool_blue.npy')
    sh=Art(1344,756,2); sh.ell(x0,Y(422),165*k,13*k).paint('#2a1020',a=.35); over(c,sh.np())
    def furn(n,dx,dy): p=RD(W+f'furn/{n}.png'); put_raw(c,p,X(sb[0]+dx),Y(sb[1]+dy),p.shape[1]/4*k)
    furn('stool_red',{1:-484.5,2:-172}[table],2); furn('stool_blue',{1:-307,2:0}[table],0)
    def person(w,mood,sx,flip,front):
        J=CJ['at'][w]; M=CJ['meta']; b=M[f'cust_{w}_body']; dx=J['at'][0]-J['stool']; px=(lambda u,wd=0:X(sx+dx+u)) if not flip else (lambda u,wd=0:X(sx-dx-u-wd))
        if not front:
            put(c,f'cust_{w}_body',px(0,b['lw']),Y(J['at'][1]),k,dict(b,ax=0,ay=0) if not flip else dict(b,ax=1,ay=0),flip)
            for n in ('head',mood): put(c,f'cust_{w}_{n}',px(J['head'][0]),Y(J['at'][1]+J['head'][1]),k,dict(M[f'cust_{w}_{n}'],ax=J['head_anchor'][0],ay=J['head_anchor'][1]),flip)
        elif 'front' in J: m=M[f'cust_{w}_front']; put(c,f'cust_{w}_front',px(J['front'][0],m['lw']),Y(J['at'][1]+J['front'][1]),k,dict(m,ax=0,ay=0) if not flip else dict(m,ax=1,ay=0),flip)
    for s in seats:
        if s[0]!='kid': person(*s,False)
    t=IT[f'table_{table}']; put(c,f'table_{table}',X(t['at'][0]),Y(t['at'][1]),k)
    for s in seats: person(*s,s[0]!='kid')
    if dish: put(c,dish,X({1:352,2:684}[table]),Y({1:347,2:346}[table]),.44*k)
    return X,Y
def put_raw(c,p,x,y,w): q=rsz(p,int(w*K2),int(w*K2*p.shape[0]/p.shape[1])).copy(); q[...,:3]=(q[...,:3]*WARM).clip(0,255).astype(np.uint8); over(c,q,int(x*K2),int(y*K2))
def steam(c,x,y,h,a=.5):
    s=Art(1344,756,2); rng=random.Random(4)
    for i,dx in enumerate((-34,0,36)):
        p=[(x+dx+math.sin(t*5+i*1.9)*(5+13*t),y-h*t*(.86+.14*(i==1))) for t in np.linspace(0,1,11)]
        for j in range(len(p)-1): t=j/10; s.line(p[j],p[j+1]).paint(None,'#fff4e0',7*(1-t)**.6*(1.3 if j>1 else .8),a*(1-t)*min(1,.35+t*2.5))
    n=s.np().astype(np.float32); al=n[...,3]; n[...,3]=cv2.GaussianBlur(al,(0,0),5); n[...,:3]=(255,244,226); over(c,n.clip(0,255).astype(np.uint8))
def awning(c):
    a=Art(1344,756,2); n=24; w=1344/n; H0,H1=30,44
    a.poly([(0,0),(1344,0),(1344,H0),(0,H0)]).paint(lin(0,0,0,H0,(0,'#a8431c'),(1,'#d96a28')))
    for i in range(n):
        x0=i*w; q=a.c; q.new_path(); q.move_to(x0,H0-2); q.line_to(x0+w,H0-2); q.line_to(x0+w,H1); q.curve_to(x0+w*.75,H1+11,x0+w*.25,H1+11,x0,H1); q.close_path(); a.paint('#ea7f34' if i%2 else '#f6e2c0',L,1.5)
    a.poly([(0,H0-1),(1344,H0-1),(1344,H0+5),(0,H0+5)]).paint('#2a1020',a=.25); a.rrect(-6,H0-8,1356,8,3).paint('#7c5a4a',L,1.4); a.line((0,H0-6),(1344,H0-6)).paint(None,'#c69a80',1); over(c,a.np())
    # bulbs and lanterns, high in the corners
    s=Art(1344,756,2); P=[]
    for x0,y0,x1,y1,sag in ((0,58,336,44,42),(1008,44,1344,58,42)): p=[(x0+(x1-x0)*t,y0+(y1-y0)*t+4*sag*t*(1-t)) for t in np.linspace(0,1,25)]; s.smooth(p,False).paint(None,'#2a1418',1.8); P+=[p[i] for i in (2,6,10,14,18,22)]
    over(c,s.np())
    for i,(x,y) in enumerate(P):
        if i%6 in(1,4) or i in(3,8): n=('lantern_red','lantern_yellow','lantern_blue','lantern_red')[i%4]; glow(c,x,y+34,84,{'r':'#ff7a4a','y':'#ffc84a','b':'#6ac4ff'}[n[8]],.75); put(c,n,x,y,1.02,tint=np.array([1.06,1.03,1.0]))
        else: b=Art(1344,756,2); b.rrect(x-3,y-1,6,7,1.4).paint('#3a2a26',L,.9); b.smooth([(x,y+5),(x+6,y+11),(x+5.4,y+17),(x,y+20),(x-5.4,y+17),(x-6,y+11)]).paint('#fff0b4','#c97f2a',1); glow(c,x,y+12,46,'#ffd06a',.8); over(c,b.np())
def counter(c,y=640):
    rng=random.Random(5); a=Art(1344,756,2); a.poly([(0,y-14),(1344,y-14),(1344,y),(0,y)]).paint('#1c0c14',a=.0); a.poly([(0,y),(1344,y),(1344,724),(0,724)]).paint(lin(0,y,0,724,(0,'#a86a40'),(.12,'#c0804c'),(1,'#d6985c')))
    for v in (y+22,y+50): a.line((0,v),(1344,v)).paint(None,'#7c4a2a',1.2,.55)
    for x in (120,420,770,1090,1290): a.line((x,y),(672+(x-672)*1.03,y+22)).paint(None,'#7c4a2a',1.2,.5)
    for x in (260,610,930,1190): a.line((672+(x-672)*1.03,y+22),(672+(x-672)*1.08,y+50)).paint(None,'#7c4a2a',1.2,.5)
    SP.grain(a,[(0,y+2),(1344,y+2),(1344,722),(0,722)],150,rng,'#8a5430',.42,(30,130)); a.line((0,y+1.5),(1344,y+1.5)).paint(None,'#ffd9a0',2,.6); a.line((0,y),(1344,y)).paint(None,L,2)
    a.poly([(0,724),(1344,724),(1344,756),(0,756)]).paint(lin(0,724,0,756,(0,'#8a4f30'),(1,'#5f3322')),L,2); a.line((0,727),(1344,727)).paint(None,'#d9975c',1.4,.7); over(c,a.np())
def shadow(c,x,y,rx,ry): s=Art(1344,756,2); s.ell(x,y,rx,ry).paint('#2a1008',a=.55); n=s.np().astype(np.float32); n[...,3]=cv2.GaussianBlur(n[...,3],(0,0),7); n[...,:3]=(42,16,8); over(c,n.clip(0,255).astype(np.uint8))
def food(c):
    F=np.array([1.03,.98,.94])
    for n,x,y,k,rx in (('oven',122,668,1.42,64),('chili_bottle',214,706,.98,14),('dish_goicuon',470,692,1.22,62),('dish_banhmi',876,688,1.30,70),('dish_trada',1002,712,1.12,24),('dish_caphe',1062,716,1.18,24),('lucky_cat',1232,716,1.22,42),('dish_buncha',318,700,1.12,58),('dish_pho',672,664,1.86,104)):
        m=IT[n]; b=y+m['lh']*k*(1-m['ay']); shadow(c,x+4,b-4,rx*1.05,9 if rx<80 else 14); put(c,n,x,y,k,tint=F)
        if n=='lucky_cat': put(c,'lucky_cat_arm',x,y,k,tint=F)
        if n=='dish_pho': steam(c,672,592,128,.62)
    put(c,'lime',1140,722,1.1,tint=F); put(c,'coin',796,712,.62,tint=F); put(c,'coin',780,717,.62,tint=F)
def build():
    c=street(); glow(c,672,462,430,'#ffb870',.42)
    group(c,214,712,1.62,[('driver','happy',281.5,False),('student','eat',459,True)],1,'dish_pho'); X,Y=group(c,1132,712,1.62,[('mom','happy',594,False),('kid','happy',766,False)],2,'dish_banhmi')
    awning(c); counter(c); food(c)
    # warm light from the stall, darker corners
    v=Art(1344,756,2); v.poly([(0,0),(1344,0),(1344,756),(0,756)]).paint(rad(672,420,900,(0,'#2a1030',0),(.62,'#2a1030',0),(1,'#1a0826',.42),r0=0)); over(c,v.np()); return c
def fonts():
    """the game's own fonts (Bungee, Baloo 2, both OFL), turned into ttf once"""
    from fontTools.ttLib import TTFont
    for n in ('bungee-latin','bungee-vietnamese','baloo-2-latin','baloo-2-vietnamese'):
        if not os.path.exists(W+n+'.ttf'): f=TTFont(A+f'fonts/{n}.woff2'); f.flavor=None; f.save(W+n+'.ttf')
def words(txt,fam,size,weight=None):
    """black-on-clear mask of a line, taking each letter from whichever half of the font has it"""
    from PIL import ImageFont,ImageDraw; from fontTools.ttLib import TTFont
    F=[]
    for part in ('latin','vietnamese'):
        f=ImageFont.truetype(W+f'{fam}-{part}.ttf',size)
        if weight: f.set_variation_by_axes([weight])
        F.append((f,TTFont(W+f'{fam}-{part}.ttf').getBestCmap()))
    im=Image.new('L',(int(size*len(txt)*1.1)+80,int(size*2))); d=ImageDraw.Draw(im); x=40
    for ch in txt: f=F[0][0] if ord(ch) in F[0][1] else F[1][0]; d.text((x,size*1.5),ch,font=f,fill=255,anchor='ls'); x+=f.getlength(ch)
    a=np.array(im); xs=np.where(a.max(0)>0)[0]; ys=np.where(a.max(1)>0)[0]; return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
def label(c,m,cx,y,top,bot,edge=10,drop=8,ink=(58,22,20)):
    """gradient letters, thick outline, soft drop; y = top of the letters"""
    P=edge+drop+24; m=np.pad(m,P).astype(np.uint8); o=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*edge+1,)*2)); o=cv2.GaussianBlur(o,(0,0),.8); h,w=m.shape; x0,y0=int(cx-w/2),int(y-P); lay=lambda al,rgb: over(c,np.dstack([np.broadcast_to(np.array(rgb,np.uint8),(h,w,3)) if np.ndim(rgb)==1 else rgb,al]),x0,y0)
    sh=cv2.GaussianBlur(np.roll(o,drop+6,0),(0,0),9); over(c,np.dstack([np.full((h,w,3),20,np.uint8),(sh*.55).astype(np.uint8)]),x0,y0); over(c,np.dstack([np.broadcast_to(np.array(ink,np.uint8),(h,w,3)),o]),x0,y0+drop); lay(o,ink); t=np.clip((np.arange(h)-P)/(h-2*P),0,1)[:,None,None]; g=(np.array(C(top))*(1-t)+np.array(C(bot))*t)*255; g=np.broadcast_to(g,(h,w,3)).astype(np.uint8); lay(m,g)
    hi=cv2.subtract(m,np.roll(m,max(2,edge//3),0)); over(c,np.dstack([np.full((h,w,3),255,np.uint8),(hi*.55).astype(np.uint8)]),x0,y0)
def thumb(c):
    """1200x630 for link previews: the title picture with the name on it"""
    fonts(); h=int(2688*630/1200); t=c[1512-h-20:1512-20].copy() if h<1492 else c.copy(); t=t.copy(); label(t,words('SAIGON','bungee',250),1344,74,'#fff1c4','#ffc24a',16,14); label(t,words('STREET CHEF','bungee',176),1344,330,'#ffffff','#ffd98a',14,12); label(t,words('Hương Vị Việt','baloo-2',104,700),1344,540,'#ffe9c8','#ffb98a',9,7)
    Image.fromarray(cv2.resize(t,(1200,630),interpolation=cv2.INTER_AREA)).save(A+'thumb.png',optimize=True); print('thumb',os.path.getsize(A+'thumb.png')//1024,'KB')
if __name__=='__main__':
    c=build(); Image.fromarray(c).save(A+'title.webp',quality=90,method=6); cv2.imwrite(W+'title.png',c[...,::-1]); print('title',os.path.getsize(A+'title.webp')//1024,'KB'); cv2.imwrite(HOME+'v/p.jpg',cv2.resize(c,(1344,756),interpolation=cv2.INTER_AREA)[...,::-1],[1,93]); thumb(c)
