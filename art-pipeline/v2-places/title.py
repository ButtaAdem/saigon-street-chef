"""Title picture without food, drinks, coins, steam and riders, so the game can put its own dishes and people there.
Nothing is erased: the same scene as step12_title.py is built again with those things left out. Out: assets/title-clean.webp"""
from lib import *; import builtins; import step12_title as T12; from PIL import Image
# where the game's own dishes stand: name, anchor x, anchor y, scale. The two on the small tables are the small dishes, drawn for that size. Lowest solid pixel of each stays above the counter's front edge (y 724)
DISHES=[('dish_pho',183,562,.66),('dish_banhmi',1119,572,.68),('hero_pho',673,699,1.13),('hero_buncha',318,717,.66),('hero_goicuon',470,716,.62),('hero_banhmi',886,722,.7),('hero_trada',1008,717,.6),('hero_caphe',1084,714,.6)]
def far_end(c):
    """the road used to stop at a gray band behind riders and steam: now it meets a cross street with a zebra crossing"""
    g=lambda x,y:tuple(np.median(c[int(y*2)-1:int(y*2)+2,int(x*2)-2:int(x*2)+3].reshape(-1,3),0)/255)
    # gap between two far buildings: same wall as next to it
    y0,y1=int(405*2),int(441.5*2); col=np.median(c[y0:y1,2*664:2*665].astype(np.float32),1); sky=c[y0:y1,2*667].astype(np.float32).sum(-1)>col.sum(-1)+60
    for x in range(2*665,2*669): m=(c[y0:y1,x].astype(np.float32).sum(-1)>col.sum(-1)+60)&(np.arange(y1-y0)>=6); c[y0:y1,x][m]=col[m]
    road=g(672-9,482.5); X0,X1=610.5,732.6; a=Art(1344,756,2); a.save(); a.poly([(X0,440),(X1,440),(X1,480.4),(X0,480.4)]).clip()
    a.poly([(X0,463.4),(X1,463.4),(X1,467.6),(X0,467.6)]).paint(lin(0,463,0,468,(0,mix(road,'#ffe2b8',.30)),(1,mix(road,'#ffe2b8',.12)))); a.line((X0,463.4),(X1,463.4)).paint(None,mix(road,'#3a1c22',.35),.7,.8); a.poly([(X0,467.6),(X1,467.6),(X1,468.8),(X0,468.8)]).paint(mix(road,'#3a1c22',.32))
    a.poly([(X0,468.8),(X1,468.8),(X1,481),(X0,481)]).paint(lin(0,468.8,0,480.4,(0,mix(road,'#3a1c22',.05)),(1,road)))
    for i in range(-5,6):   # zebra
        x=672+i*5.6; a.poly([(x-1.5,473.6),(x+1.5,473.6),(x+1.7+i*.02,477.6),(x-1.7+i*.02,477.6)]).paint('#ffe9c8',a=.72)
    a.restore(); over(c,a.np()); return c
def scene(clean=True):
    if not clean: return T12.build()
    keep=T12.food,T12.group
    # riders, with their shadows, never get into the list of things on the street
    T12.sorted=lambda l,key=None:builtins.sorted([t for t in l if not t[0].startswith('ob_')],key=key)
    # tables without the two small dishes
    T12.group=lambda c,x,y,k,seats,table,dish=None:keep[1](c,x,y,k,seats,table,None)
    def counter_things(c):
        F=np.array([1.03,.98,.94])
        for n,x,y,k,rx in (('oven',122,668,1.42,64),('chili_bottle',214,706,.98,14),('lucky_cat',1232,716,1.22,42)):
            m=T12.IT[n]; b=y+m['lh']*k*(1-m['ay']); T12.shadow(c,x+4,b-4,rx*1.05,9); T12.put(c,n,x,y,k,tint=F)
            if n=='lucky_cat': T12.put(c,'lucky_cat_arm',x,y,k,tint=F)
    st=T12.street; T12.street=lambda:far_end(st()); T12.food=counter_things
    try: return T12.build()
    finally: T12.food,T12.group=keep; T12.street=st; del T12.sorted
if __name__=='__main__':
    if 'check' in sys.argv:
        o=scene(False); r=rd(HOME+'work/title.png'); d=np.abs(o.astype(int)-r).max(-1); print('old picture again: biggest difference',d.max(),'pixels over 8:',(d>8).sum()); sys.exit()
    c=scene(); wr(V+'title-clean.png',c)
    if 'out' in sys.argv:
        Image.fromarray(c).save(ASSETS+'title-clean.webp',quality=int(os.environ.get('Q',78)),method=6); print('title-clean',c.shape,os.path.getsize(ASSETS+'title-clean.webp')/1000,'kB')
    from contact import sp; t=c.copy(); [sp(t,n,x,y,k) for n,x,y,k in DISHES]; wr(V+'title-look.png',t)
