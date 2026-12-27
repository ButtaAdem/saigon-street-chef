"""Test pictures made only from the finished asset files, drawn the way the game stacks them."""
import sys,os,json,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np; from PIL import Image; from draw import *
A=ASSETS; R=HOME+'check/'
class Atlas:
    def __init__(s,n): s.j=json.load(open(A+n+'.json')); s.im=np.array(Image.open(A+n+'.webp').convert('RGBA'))
    def get(s,n): m=s.j[n]; return s.im[m['y']:m['y']+m['h'],m['x']:m['x']+m['w']]
    def draw(s,c,n,x,y,k=1,flip=False,a=1,top=False,k2=2,tint=None):
        """x,y = world position of the anchor (or of the top left corner)"""
        m=s.j[n]; p=s.get(n); w,h=int(round(m['lw']*k*k2)),int(round(m['lh']*k*k2)); p=rsz(p,w,h) if (w,h)!=(p.shape[1],p.shape[0]) else p; ax,ay=(0,0) if top else (m['ax'],m['ay'])
        if tint is not None: p=p.copy(); p[...,:3]=(p[...,:3]*np.array(tint)).clip(0,255).astype(np.uint8)
        if flip: p=p[:,::-1]; ax=ax if top else 1-ax
        over(c,p,int(round(x*k2-ax*w)),int(round(y*k2-ay*h)),a)
K=Atlas('kitchen')
STOOL={1:281.5,2:594,3:916,4:1092.5}
def customer(c,who,mood,seat,front=False,flip=None):
    b=K.j[f'cust_{who}_body']; flip=(seat==4) if flip is None else flip; sx=STOOL[seat] if who!='kid' else {1:459,2:766,3:1092.5}[seat]; x0=b['at'][0]-b['stool']; y0=b['at'][1]
    def X(dx,w=0): return sx+x0+dx if not flip else sx-(x0+dx)-w
    if not front:
        K.draw(c,f'cust_{who}_body',X(0,b['lw']),y0,top=True,flip=flip)
        hx,hy=b['head']
        for n in ('head',mood): K.draw(c,f'cust_{who}_{n}',X(hx),y0+hy,flip=flip)
    elif 'front' in b: f=b['front']; w=K.j[f'cust_{who}_front']['lw']; K.draw(c,f'cust_{who}_front',X(f[0],w),y0+f[1],top=True,flip=flip)
def table(c,n): t=K.j[f'table_{n}']; K.draw(c,f'table_{n}',*t['at'],top=True)
def scene(plate,seats,food):
    c=np.array(Image.open(A+plate+'.webp').convert('RGB')); K.draw(c,*('bike_couple',178,330)); K.draw(c,'bike_man',1166,331)
    for s in seats: 
        if s[0]!='kid': customer(c,*s)
    for n in (1,2,3): table(c,n)
    for s in seats:
        if s[0]=='kid': customer(c,*s)
        else: customer(c,*s,front=True)
    for f in food: K.draw(c,*f[:3],**(f[3] if len(f)>3 else {}))
    return c
def bubble(c,x,y,items):
    w=22+58*len(items); a=Art(1344,756,2); a.rrect(x,y,w,62,10).paint('#fffaf0',INK,1.6); a.poly([(x+16,y+61),(x+8,y+76),(x+32,y+61)]).paint('#fffaf0',INK,1.6); a.poly([(x+16.5,y+58),(x+32,y+58),(x+32,y+62),(x+16.5,y+62)]).paint('#fffaf0'); over(c,a.np())
    for i,n in enumerate(items): K.draw(c,n,x+40+58*i,y+(36 if 'ca' not in n and 'tr' not in n else 56),k=.5 if n not in('dish_caphe','dish_trada') else .66)
def save(n,c,w=1344): cv2.imwrite(R+n+'.jpg',cv2.resize(c,(w,int(c.shape[0]*w/c.shape[1])),interpolation=cv2.INTER_AREA)[...,::-1] if w!=c.shape[1] else c[...,::-1],[1,92])
def kitchen():
    food=[('noodle_clump',256,488,dict(k=.95)),*[(n,363,622) for n in ('bowl_empty','bowl_noodles')],*[(n,412,530,dict(k=.8)) for n in ('bowl_empty','bowl_noodles')],('bowl_broth',412,530,dict(k=.8,a=.85)),('beef_slices',412,530,dict(k=.8)),('herb_pinch',412,530,dict(k=.8)),
      ('chili_bottle',540,492,dict(k=.8)),('lime',580,482,dict(k=.9)),('skewer_raw',515,558),('skewer_cooked',560,556),('patty_cooked',610,575),('patty_raw',655,540),('tub_pork',495,655,dict(k=.86)),('tub_bun',575,655,dict(k=.86)),*[(n,652,652,dict(k=.8)) for n in ('buncha_plate','buncha_bun','buncha_pork','buncha_herbs')],
      ('oven',770,600),*[(n,884,612) for n in ('bread_open','fill_pate','fill_mayo','fill_chalua','fill_dochua','fill_cucumber')],('glass_coffee',1050,555),('phin',1050,503),('milk_can',1005,560),*[(n,1078,632,dict(k=.92)) for n in ('mat','ricepaper','roll_lettuce','roll_bun','roll_shrimp')],('tub_shrimp',1172,592,dict(k=.8)),('ricepaper_stack',1168,655,dict(k=.85)),('serve_tray',1265,634),('dish_pho',1238,630,dict(k=.62)),('dish_caphe',1300,650,dict(k=.75)),('dish_trada',1325,652,dict(k=.7))]
    c=scene('plate-day',[('student','happy',1),('driver','wait',2),('tourist','worried',3),('auntie_c','angry',4)],food); K.draw(c,'dish_pho',352,352,k=.52); K.draw(c,'dish_banhmi',690,352,k=.5); bubble(c,340,196,['dish_pho','dish_caphe']); bubble(c,668,196,['dish_banhmi']); bubble(c,985,190,['dish_buncha','dish_trada']); save('art-check-day',c)
    c=scene('plate-night',[('office','eat',1),('mom','happy',2),('kid','happy',2),('tourist','wait',3),('driver','happy',4)],food[:-6]+[('serve_tray',1265,634),('dish_goicuon',1240,632,dict(k=.65)),('dish_buncha',1300,630,dict(k=.6))]); K.draw(c,'dish_buncha',352,352,k=.52); bubble(c,668,196,['dish_banhmi','dish_banhmi']); save('art-check-night',c)
def faces():
    who=['student','driver','tourist','office','mom','kid','auntie_c']; moods=['happy','wait','worried','angry','eat','blink']; cw,ch=300,250; c=np.zeros((ch*7+34,cw*7+0,3),np.uint8); c[:]=(236,222,196)
    for i,w in enumerate(who):
        for j,m in enumerate(moods):
            x,y=j*cw,34+i*ch; t=np.zeros((ch,cw,3),np.uint8); t[:]=(236,222,196) if (i+j)%2 else (226,209,178); h=K.j[f'cust_{w}_head']
            for n in ('head',m): K.draw(t,f'cust_{w}_{n}',cw/4-h['lw']*(.5-h['ax']),ch/4-h['lh']*(.5-h['ay'])-0,k=1.3 if w!='kid' else 1.6)
            c[y:y+ch,x:x+cw]=t
        b=K.j[f'cust_{w}_body']; t=np.zeros((ch,cw,3),np.uint8); t[:]=(200,186,170); K.draw(t,f'cust_{w}_body',40,42,k=.8,top=True,k2=1); 
        for n in ('head','wait'): K.draw(t,f'cust_{w}_{n}',40+b['head'][0]*.8,42+b['head'][1]*.8,k=.8,k2=1)
        if 'front' in b: K.draw(t,f'cust_{w}_front',40+b['front'][0]*.8,42+b['front'][1]*.8,k=.8,top=True,k2=1)
        c[34+i*ch:34+(i+1)*ch,6*cw:7*cw]=t
    for j,m in enumerate(moods+['game size x0.8']): cv2.putText(c,m,(j*cw+90,24),0,.7,(60,35,25),2,cv2.LINE_AA)
    save('art-check-faces',c,2100)
def sprites():
    ns=[n for n in K.j if not n.startswith(('_','cust_'))]; cell=170; cols=14; rows=-(-len(ns)//cols); c=np.zeros((rows*cell,cols*cell,3),np.uint8)
    for i,n in enumerate(ns):
        x,y=i%cols*cell,i//cols*cell; c[y:y+cell,x:x+cell]=(255,0,255) if (i//cols+i%cols)%2 else (40,30,30); p=K.get(n); f=min((cell-26)/p.shape[1],(cell-30)/p.shape[0],1); q=rsz(p,max(1,int(p.shape[1]*f)),max(1,int(p.shape[0]*f))); over(c,q,x+(cell-q.shape[1])//2,y+(cell-18-q.shape[0])//2); cv2.putText(c,n,(x+4,y+cell-6),0,.38,(255,255,255),1,cv2.LINE_AA)
    save('art-check-sprites',c,cols*cell)
def street(night=False,vy='customer_vy'):
    """a still of the delivery street: camera 1.7 m up, horizon y 372, vanishing point (672,372), 1 m = F/z world units"""
    Dv=Atlas('delivery'); n='night' if night else 'day'; c=np.zeros((1512,2688,3),np.uint8); s=np.array(Image.open(A+f'sky-{n}.webp').convert('RGB')); c[:s.shape[0]]=s; F,CH,VX,VY=640,1.7,672,372; RW,SW=3.3,2.3
    P=lambda X,Y,Z:(VX+X*F/Z,VY+(CH-Y)*F/Z); g=Art(1344,756,2); road,pav,kerb,line=('#8d8984','#cdb899','#b5a28a','#ece6d4') if not night else ('#4d4a5e','#7d6672','#665464','#d9c9b0'); far,near=60,1.2
    q=lambda X0,X1,Y,Z0,Z1:[P(X0,Y,Z1),P(X1,Y,Z1),P(X1,Y,Z0),P(X0,Y,Z0)]
    g.poly([(0,VY+18),(1344,VY+18),(1344,756),(0,756)]).paint(road); g.poly(q(-RW,RW,0,near,far)).paint(lin(0,VY,0,756,(0,'#a39c90' if not night else '#6b5a68'),(1,'#7f7c79' if not night else '#3f3d50')))
    for sd in (-1,1):
        g.poly(q(sd*RW,sd*(RW+SW),.14,near,far)).paint(pav); g.poly([P(sd*RW,0,far),P(sd*RW,.14,far),P(sd*RW,.14,near),P(sd*RW,0,near)]).paint(kerb,INK,1.2); g.poly(q(sd*RW,sd*(RW+.22),.14,near,far)).paint('#dccbb0' if not night else '#95808a',INK,.9)
        z=1.4
        while z<40: g.line(P(sd*(RW+.22),.14,z),P(sd*(RW+SW),.14,z)).paint(None,'#a08a70' if not night else '#5c4a58',1); z*=1.16
        for u in (.8,1.4,2.0): g.line(P(sd*(RW+u),.14,far),P(sd*(RW+u),.14,near)).paint(None,'#a08a70' if not night else '#5c4a58',.9)
        g.poly(q(sd*(RW-.42),sd*(RW-.28),0,near,far)).paint(line,a=.55)
    z=1.5
    while z<50: g.poly(q(-.07,.07,0,z,z+1.5)).paint(line,a=.9); z+=3.4
    over(c,g.np()); f=np.array(Image.open(A+f'facade-{n}.webp').convert('RGB')); wh=9.0; wl=wh*f.shape[1]/f.shape[0]; X=RW+SW
    for sd in (-1,1):
        for i in range(2,-1,-1):
            z0,z1=max(1.25,2-8+i*wl+(6 if sd>0 else 0)),2-8+(i+1)*wl+(6 if sd>0 else 0); o=2-8+i*wl+(6 if sd>0 else 0)
            for za in np.arange(z0,min(z1,far),3.0)[::-1]:
                zb=min(za+3.02,z1); u0,u1=(za-o)/wl*f.shape[1],(zb-o)/wl*f.shape[1]
                if sd<0: src=np.float32([[u0,0],[u1,0],[u1,f.shape[0]],[u0,f.shape[0]]])
                else: src=np.float32([[f.shape[1]-u0,0],[f.shape[1]-u1,0],[f.shape[1]-u1,f.shape[0]],[f.shape[1]-u0,f.shape[0]]])
                dst=np.float32([P(sd*X,wh,za),P(sd*X,wh,zb),P(sd*X,.14,zb),P(sd*X,.14,za)])*2; M=cv2.getPerspectiveTransform(src,dst); w=cv2.warpPerspective(f,M,(2688,1512),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE); m=np.zeros((1512,2688),np.uint8); cv2.fillConvexPoly(m,np.round(dst).astype(np.int32),255); t=min(.62,max(0,(za-6)/60)); hz=np.array([250,232,190] if not night else [150,92,96]); w=(w*(1-t)+hz*t); c[m>0]=w[m>0]
    T=[]
    for sd in (-1,1):
        for z_ in (7,15,24,34): T.append(('sd_tree',sd*(RW+.55),z_+(3 if sd>0 else 0),False))
        for z_ in (11,22,33): T.append(('sd_pole',sd*(RW+.35),z_+(0 if sd>0 else 4),sd<0))
    T+=[('sd_cart',-4.6,5.6,False),('sd_parked',4.7,3.7,False),('sd_parked_red',-4.5,9.2,False),('sd_plant',5.2,5.0,False),('sd_table',4.7,8.2,False),('sd_cat',-4.0,3.3,False),(vy,4.35,5.9,False),('sd_plant',-5.2,4.3,False),('customer_man',-4.2,12.5,False),('customer_grandma',4.1,11.5,False)]
    T+=[('ob_scooter_red',-1.5,6.2,False),('ob_scooter_white',-2.4,13,False),('ob_driver_back',1.4,10,False),('ob_dog_1',1.05,5.2,False),('ob_cone',-.55,4.3,False),('ob_cone',2.6,7.5,False),('ob_pothole',.55,6.6,False)]
    for name,x,z_,fl in sorted(T,key=lambda t:-t[2]):
        k=F/z_/100; ground=.14 if not name.startswith('ob_') else 0; X_,Y_=P(x,ground,z_); sh=Art(1344,756,2); m=Dv.j[name]
        if name not in('ob_pothole','ob_dog_1','ob_dog_2'): sh.ell(X_,Y_,m['lw']*k*.42,max(1.2,m['lw']*k*.07)).paint('#2a1a20',a=.28); over(c,sh.np())
        Dv.draw(c,name,X_,Y_,k=k,flip=fl,tint=(.74,.68,.84) if night else None)
    X_,Y_=P(4.35,2.55,5.9); Dv.draw(c,'pin',X_,Y_,k=.62)
    ck=np.array(Image.open(A+'cockpit.webp').convert('RGBA')); ck[...,:3]=ck[...,:3]*(np.array([.84,.80,.92]) if night else 1); over(c,ck,0,int(Dv.j['cockpit']['at'][1]*2)); nd=Dv.j['cockpit']['needle']; a=Art(1344,756,2); t=math.radians(262); px,py=nd['pivot']; a.line((px,py),(px+math.cos(t)*nd['length'],py+math.sin(t)*nd['length'])).paint(None,'#ff5a3a',2.4); a.ell(px,py,4).paint('#1d1b1c'); over(c,a.np()); Dv.draw(c,'arrow_turn',549,560,k=.45); return c
def delivery(): save('art-check-delivery',street(False)); cv2.imwrite(R+'art-check-delivery-night.jpg',cv2.resize(street(True,'customer_vy_happy'),(1344,756),interpolation=cv2.INTER_AREA)[...,::-1],[1,92])
if __name__=='__main__':
    for n in sys.argv[1:] or ['kitchen','faces','sprites','delivery']: globals()[n]()
