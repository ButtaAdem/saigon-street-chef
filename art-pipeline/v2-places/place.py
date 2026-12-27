"""What all places share: sidewalk with tables, trees at the sides, light and air. World 1344 x 440."""
from props import *; from PIL import Image
H=440; YB=[368.5,380.7,396,414.6,440]
def new(): return np.zeros((H*2,2688,4),np.uint8)
def A_(): return Art(1344,H,2)
def flat(rgba): return rgba[...,:3]
def walk(tone,line,kind='slab',seed=3):
    """paving with the mockup's vanishing point (672,-75). tone: far and near colour"""
    a=A_(); a.poly([(0,360),(1344,360),(1344,H),(0,H)]).paint(lin(0,362,0,H,(0,tone[0]),(1,tone[1]))); r=random.Random(seed); f=lambda k,y:672+(k*33-14)*(y+75)/443; ys=[361]+YB
    for j,(u,v) in enumerate(zip(ys,ys[1:])):
        for k in range(-27,28):
            q=[(f(k,u),u),(f(k+1,u),u),(f(k+1,v),v),(f(k,v),v)]; t=r.random()
            if kind=='slab' and t<.45: a.poly(q).paint('#a87f58' if r.random()<.5 else '#fff6e2',a=.10)
            if kind=='check': a.poly(q).paint(tone[2] if (j+k)%2 else tone[3],a=.55)
            if kind=='flower' and j>0:
                x,y=(q[0][0]+q[2][0])/2,(u+v)/2; w,h=(q[1][0]-q[0][0])*.30,(v-u)*.32; [a.ell(x+dx*w,y+dy*h,w*.42,h*.42).paint(tone[2],a=.55) for dx,dy in ((-.7,0),(.7,0),(0,-.7),(0,.7))]; a.ell(x,y,w*.34,h*.34).paint(tone[3],a=.8)
    for k in range(-27,28): a.line((f(k,361),361),(f(k,H),H)).paint(None,line,.8,.55)
    for y in YB[:-1]: a.line((0,y),(1344,y)).paint(None,line,.8,.55)
    # curb
    a.poly([(0,358.5),(1344,358.5),(1344,363.4),(0,363.4)]).paint(lin(0,358,0,364,(0,lt(tone[0],.45)),(1,tone[0])),LS,.8); a.poly([(0,363.4),(1344,363.4),(1344,367),(0,367)]).paint(dk(tone[0],.30),a=.5)
    return a
def piece(n):
    s=rd(FURN+n+'.png'); x0,y0=np.load(FURN+n+'.npy'); h,w=s.shape[:2]; return rsz(s,w//2,h//2),x0,y0
def seats(im,mul=(1,1,1),sh=.34,shc='#4a2f30',tables=True):
    """tables and stools at the game's fixed spots, plus the spare ones at the sides"""
    for q in ([(250,404),(320,404),(330,427),(252,427)],[(318,402),(440,402),(456,427),(318,428)],[(434,406),(492,406),(502,424),(440,424)],[(566,404),(626,404),(640,427),(566,427)],[(642,402),(744,402),(758,427),(642,428)],[(742,406),(800,406),(810,424),(748,424)],[(888,404),(950,404),(964,427),(888,427)],[(986,402),(1086,402),(1100,427),(990,427)],[(1066,406),(1126,406),(1136,424),(1070,424)],
              [(132,402),(200,402),(210,416),(138,416)],[(24,404),(170,404),(184,424),(30,424)],[(1160,402),(1226,402),(1238,416),(1166,416)],[(1200,404),(1330,404),(1340,424),(1204,424)]): shade(im,lambda a:a.poly(q).paint('#fff'),3.4,shc,sh)
    def F(n,dx=0,dy=0,flip=False,x=None):
        s,x0,y0=piece(n); s=grade(s,mul); s=s[:,::-1] if flip else s; over(im,s,int(round(((x if x is not None else x0)+dx)*2)),int(round((y0+dy)*2)))
    # spare sets at the edges
    F('stool_red',x=-28,dy=-3); F('table1',x=28,dy=-6,flip=True); F('stool_red',x=136,dy=-6)
    s,x0,y0=piece('table3'); s=grade(s,mul); over(im,s[:,::-1],int(1206*2),int((y0-3)*2)); F('stool_blue',x=1160,dy=-6); F('stool_red',x=1312,dy=-3)
    if not tables: return
    F('stool_red',-484.5,2); F('table1'); F('holder'); F('jar'); F('stool_blue',-307); F('stool_red',-172,2); F('table2'); F('holder',306.5,0); F('stool_blue'); F('stool_red',150,2); F('stool_blue',326.5,-1); F('table3'); F('cup1',36,-4); F('cup2',30,-6)
TREE=dict(day=('#4b7a3f','#6a9c4a','#93c05c','#c2dc7c'),night=('#23403f','#33594a','#4d7a55','#6f9a62'),sunset=('#5c6a38','#8a8a40','#c0a852','#f0cf78'))
def trunk(a,pts,w0,w1,c=('#a5784f','#7a5236'),line=LS):
    P=[np.array(p,float) for p in pts]; n=len(P); l,r=[],[]
    for i,p in enumerate(P): d=P[min(n-1,i+1)]-P[max(0,i-1)]; d/=np.linalg.norm(d); m=np.array([-d[1],d[0]]); w=(w0+(w1-w0)*i/(n-1))/2; l.append(tuple(p+m*w)); r.append(tuple(p-m*w))
    x0=min(p[0] for p in l+r); x1=max(p[0] for p in l+r); a.smooth(l+r[::-1],True,.12).paint(lin(x0,0,x1,0,(0,c[0]),(1,c[1])),line,1.1)
def side_trees(t,left=True,right=True,line=LS):
    """big street trees that frame every outdoor place"""
    a=A_(); pal=TREE[t]; tc={'day':('#b08259','#7d563a'),'night':('#5a463e','#3b2c2c'),'sunset':('#a8703f','#6b4430')}[t]; R=random.Random(8)
    if left:
        trunk(a,[(40,322),(36,270),(34,214),(33,160),(20,110)],23,13,tc,line); trunk(a,[(35,190),(56,152),(88,118),(124,92)],10,5,tc,line); trunk(a,[(34,170),(14,140),(-6,122)],9,5,tc,line)
        for i in range(6): x=30+R.uniform(-5,8); y=180+i*22; a.smooth([(x,y),(x+1,y+9),(x-.6,y+18)],False).paint(None,tc[1],1,.7)
        canopy(a,[(6,-6,60),(150,6,48),(-4,64,50),(178,62,30),(70,14,62),(120,60,48),(60,92,40),(146,98,30),(6,112,30),(96,116,24)],pal,4,line)
        a.poly([(-4,326),(74,326),(78,340),(-4,340)]).paint('#b8a894' if t!='night' else '#6d6068',line,1); a.poly([(-4,319),(66,319),(74,326),(-4,326)]).paint('#6b4c38' if t!='night' else '#3b2c30',line,.8); grass(a,-4,68,325,26,3,(pal[0],pal[1],pal[2]),line)
    if right:
        trunk(a,[(1311,322),(1314,270),(1312,214),(1306,160),(1312,110)],24,13,tc,line); trunk(a,[(1309,180),(1288,146),(1262,120),(1228,96)],10,5,tc,line); trunk(a,[(1310,166),(1330,140),(1350,122)],9,5,tc,line)
        for i in range(6): x=1310+R.uniform(-6,6); y=180+i*22; a.smooth([(x,y),(x+1,y+9),(x-.6,y+18)],False).paint(None,tc[1],1,.7)
        canopy(a,[(1340,-6,58),(1196,2,46),(1348,60,46),(1168,52,30),(1270,10,62),(1222,56,46),(1286,82,40),(1194,90,28),(1336,108,28),(1250,108,24)],pal,9,line)
        a.poly([(1272,326),(1348,326),(1348,340),(1268,340)]).paint('#b8a894' if t!='night' else '#6d6068',line,1); a.poly([(1280,319),(1348,319),(1348,326),(1272,326)]).paint('#6b4c38' if t!='night' else '#3b2c30',line,.8); grass(a,1276,1348,325,26,5,(pal[0],pal[1],pal[2]),line)
    return a
HOOKS=[(1068,134,'yellow',.44),(1096,140.5,'red',.44),(1126,143.5,'blue',.46),(1162,141,'red',.5),(1224,124,'yellow',.62),(1311,104,'red',.70)]   # x, y of the hook, colour, scale of lantern_X
def lantern_cord(im,t):
    """the cord from the right tree and its light at night. The lanterns themselves hang in the game, so they can swing"""
    a=A_(); a.smooth([(1034,122),(1080,138),(1130,144),(1180,138),(1232,122),(1262,112)],False).paint(None,LS,1.2); a.line((1311,86),(1311,106)).paint(None,LS,1.1)
    if t!='day': [pool(a,x,y+52*s,116*s,116*s,{'yellow':'#ffd060','red':'#ff8a5a','blue':'#7ec8f0'}[k],.5) for x,y,k,s in HOOKS]
    put(im,a)
def soften(rgb,t,rows=((0,1),(298,.75),(361,0))):
    """push the far street back: a little air and a little blur, none on the sidewalk"""
    col,amt={'day':('#fbf1dc',.29),'night':('#57486a',.16),'sunset':('#ffcf9a',.20)}[t]; y=np.arange(rgb.shape[0])/2; k=np.interp(y,[r[0] for r in rows],[r[1] for r in rows]).astype(np.float32); b=cv2.GaussianBlur(rgb,(0,0),1.25); w=np.clip(k*1.3,0,1)[:,None,None]; o=(rgb*(1-w)+b*w); c=np.array(C(col),np.float32)*255; o=o*(1-k[:,None,None]*amt)+c*k[:,None,None]*amt; return np.clip(o,0,255).astype(np.uint8)
def relight(rgb,amb,pools):
    """night from a day painting: dim cool air, plus warm pools around the lamps. pools: (x,y,rx,ry,(r,g,b),strength)"""
    h,w=rgb.shape[:2]; m=np.ones((h//4,w//4,3),np.float32)*np.array(amb,np.float32); yy,xx=np.mgrid[0:h//4,0:w//4].astype(np.float32); xx*=2; yy*=2
    for x,y,rx,ry,c,s in pools: m+=np.exp(-((xx-x)/rx)**2-((yy-y)/ry)**2)[...,None]*np.array(c,np.float32)*s
    m=cv2.resize(m,(w,h),interpolation=cv2.INTER_LINEAR); v=rgb.astype(np.float32)/255*m; v=np.where(v>.82,.82+(v-.82)*.45,v); return np.clip(v*255,0,255).astype(np.uint8)
def near(rgba,t): return haze(rgba,{'day':'#fbf1dc','night':'#57486a','sunset':'#ffcf9a'}[t],.07)
def bed(t):
    """front edge of the two tree beds, in front of the paving"""
    a=side_trees(t).np(); a[:2*318]=0; return near(a,t)
def light(rgb,t):
    """one light for the whole picture: warm from the upper left by day, bulbs near the stall at night"""
    h,w=rgb.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xx/=2; yy/=2
    if t=='day': g=np.clip(1-((xx-120)/900)**2-((yy-120)/500)**2,0,1)[...,None]; m=1+g*np.array([.055,.04,.0],np.float32)
    elif t=='sunset': g=np.exp(-((xx-900)/420)**2-((yy-190)/130)**2)[...,None]; m=1+g*np.array([.16,.08,-.04],np.float32)
    else: g=(np.exp(-((xx-672)/620)**2)*np.clip((yy-330)/90,0,1))[...,None]; m=1+g*np.array([.20,.11,.0],np.float32)
    return np.clip(rgb*m*soft_noise(h,w,7,amp=.012),0,255).astype(np.uint8)
def out(name,rgb,q=88):
    wr(V+name+'.png',rgb); Image.fromarray(rgb).save(ASSETS+name+'.webp',quality=q,method=6); print(name,rgb.shape,os.path.getsize(ASSETS+name+'.webp')//1024,'KB')

def furniture(night,bamboo=False):
    """tables and stools with their shadows on their own strip, y 296 to 436, so people can walk behind them"""
    im=new(); t='night' if night else 'day'
    if not bamboo: seats(im,(1.03,1.02,1.0) if not night else (.90,.84,.88))
    else:
        import json; seats(im,(1.03,1.02,1.0) if not night else (.90,.84,.88),tables=False); a=A_(); M=lambda n:json.load(open(V+'spr/'+n+'.json'))
        for n in ('deco_bamboo_stool','deco_bamboo_table','deco_caddy'):
            m=M(n); s=rd(V+'spr/'+n+'.png')
            for x,y in m['at']: paste(a,s,x,y,m['lw'],0,1,m['ax'],m['ay'])
        b=a.np(); over(im,b if not night else grade(b,(.88,.80,.82)))
    im[...,:3]=np.where(im[...,3:]>0,light(im[...,:3],t),0); return im[2*296:2*436]
def bamboo_tables():
    """deco_bamboo_table_1..3: same box and corner as the game's table_1..3"""
    import json; K=json.load(open(ASSETS+'kitchen.json')); T=rd(V+'spr/deco_bamboo_table.png'); C_=rd(V+'spr/deco_caddy.png'); M=lambda n:json.load(open(V+'spr/'+n+'.json')); m,c=M('deco_bamboo_table'),M('deco_caddy')
    for i in (1,2,3):
        q=K[f'table_{i}']; x0,y0=q['at']; x1,y1=x0+q['lw'],y0+q['lh']; a=Art(q['lw'],q['lh'],4); tx,ty=m['at'][i-1]; paste(a,T,tx-x0,ty-y0,m['lw'],0,1,m['ax'],m['ay']); cx,cy=c['at'][i-1]; paste(a,C_,cx-x0,cy-y0,c['lw'],0,1,c['ax'],c['ay'])
        save(f'deco_bamboo_table_{i}',a,q['lw'],0,0,trim=False,at=[x0,y0])
def out_strip(name,rgba,q=88):
    from stall import out as so; wr(V+name+'.png',rgba); so(name,rgba,q)
if __name__=='__main__':
    bamboo_tables(); [out_strip('furniture-'+('bamboo-' if b else '')+('night' if n else 'day'),furniture(n,b)) for n in (0,1) for b in (0,1)]
