"""art-places.jpg: old kitchen next to new, all places, gear levels, new food. Only finished files from assets/."""
from lib import *; import json
A=ASSETS; RUN=os.path.join(ASSETS,'..','..','Runs','2026-12-26 big upgrade','')
SH={}
def sheet(n):
    if n not in SH: SH[n]=(json.load(open(A+n+'.json')),cv2.cvtColor(cv2.imread(A+n+'.webp',-1),cv2.COLOR_BGRA2RGBA))
    return SH[n]
ORDER=('gear','food2','fx','decor','regulars','kitchen')
def find(n):
    for s in ORDER:
        if n in sheet(s)[0]: return sheet(s)[0][n],sheet(s)[1]
    raise KeyError(n)
TINT=None
def sp(im,n,x=None,y=None,s=1,al=1,rot=0,sx=1,flip=False):
    m,p=find(n); c0=p[m['y']:m['y']+m['h'],m['x']:m['x']+m['w']]; c0=grade(c0,TINT) if TINT and n.startswith('gear_') else c0; X,Y=(x,y) if x is not None else m['at']; W_,H_=m['lw']*s,m['lh']*s; pad=20; bx0,by0=int(X-W_*1.1-pad),int(Y-H_*1.1-pad); w,h=int(W_*2.2+2*pad),int(H_*2.2+2*pad); a=Art(w,h,2); paste(a,c0,X-bx0,Y-by0,W_*sx,rot,al,m['ax'],m['ay'],flip,h=H_); over(im,a.np(),bx0*2,by0*2)
def lay(n): a=cv2.imread(A+('../art-pipeline/old/' if n.startswith('plate-') else '')+n+'.webp',-1); return cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA) if a.shape[2]==4 else a[...,::-1]
STOOL=(281.5,594,916,1092.5)
def person(im,who,seat,mood='happy',bamboo=False):
    b,_=find(f'cust_{who}_body'); s=STOOL[seat]; f=seat==3 and b.get('looks','right')!='left'; X=s-(b['at'][0]-b['stool'])-b['lw'] if f else s+b['at'][0]-b['stool']; Y=b['at'][1]; put_=lambda n,x,y:flipput(im,n,x,y,f); put_(f'cust_{who}_body',X,Y)
    t='table_%d'%min(3,seat+1); sp(im,'deco_bamboo_'+t if bamboo else t,*find(t)[0]['at'])
    hx=s-(b['at'][0]-b['stool'])-b['head'][0] if f else X+b['head'][0]; hy=Y+b['head'][1]
    for p in ('head',mood): sp(im,f'cust_{who}_{p}',hx,hy,flip=f)
    if 'front' in b: fr,_=find(f'cust_{who}_front'); fx_=s-(b['at'][0]-b['stool'])-b['front'][0]-fr['lw'] if f else X+b['front'][0]; put_(f'cust_{who}_front',fx_,Y+b['front'][1])
def flipput(im,n,x,y,f):
    m,p=find(n); c=p[m['y']:m['y']+m['h'],m['x']:m['x']+m['w']]; c=c[:,::-1] if f else c; over(im,rsz(c,round(m['lw']*2),round(m['lh']*2)),int(round(x*2)),int(round(y*2)))
def scene(place,lv,people=(),deco=(),corner='buncha',drink='trada',season=None,bamboo=False,h=756):
    global TINT
    t=place.split('-')[-1]; N=t=='night'; s='night' if N else 'day'; TINT=(.95,.89,.86) if N else None; im=np.zeros((1512,2688,3),np.uint8); im[:880]=lay('street-'+place); from place import HOOKS
    if not place.startswith('market'): [sp(im,'lantern_'+k,x,y,z) for x,y,k,z in HOOKS]
    im[872:930]=im[868]; over(im,lay('furniture-'+('bamboo-' if bamboo else '')+s),0,592); [person(im,w,i,m,bamboo) for w,i,m in people]
    if 'plants' in deco: sp(im,'deco_plants',152,431); (None if season else sp(im,'deco_plants'))
    if season: sp(im,season)
    if 'board' in deco: sp(im,'deco_board')
    if 'bulbs' in deco: m=find('deco_bulbs')[0]; [sp(im,'deco_bulbs_on' if N else 'deco_bulbs',m['at'][0]+i*m['step'],m['at'][1]) for i in range(5)]
    over(im,lay('awning-'+s)); over(im,lay('stall-'+s))
    for n in ('wood','neon','lanterns'):
        if n in deco: sp(im,'deco_neon_on' if n=='neon' and N else 'deco_'+n)
    for k in ('pot','grill','oven','coffee'): sp(im,f'gear_{k}_{lv}')
    if lv>1: sp(im,'gear_fan'); sp(im,'gear_fan_blades',rot=.4); sp(im,'gear_fan_front'); sp(im,'gear_dochua')
    if drink=='mia': sp(im,'gear_cane'); m=find('gear_cane')[0]; sp(im,'gear_cane_wheel',m['at'][0]+m['wheel'][0],m['at'][1]+m['wheel'][1])
    elif lv>2: sp(im,'gear_cooler')
    else: sp(im,'gear_jug')
    sp(im,'noodle_clump',262,487,.74); sp(im,'chili_bottle',560,462,.8); sp(im,'lime',640,468,1.1); G=((534,556),(640,556)) if lv==1 else ((512,556),(562,556),(612,556),(660,556))
    if corner=='tam':
        for n,x in (('tub_chop',483),('tub_rice',545),('tub_egg',607)): sp(im,n,x,652,.86)
        [sp(im,n,672,650,.8) for n in ('tam_plate','tam_rice','tam_chop','tam_egg')]; [sp(im,('chop_raw','chop_cooked','chop_cooked','chop_cooked')[i],x,y,.9) for i,(x,y) in enumerate(G)]
    else:
        sp(im,'tub_pork',495,652,.92); sp(im,'tub_bun',575,652,.92); [sp(im,n,655,650,.8) for n in ('buncha_plate','buncha_bun','buncha_pork')]; [sp(im,('skewer','patty')[i%2]+'_cooked',x,y) for i,(x,y) in enumerate(G)]
    sp(im,'bread_toasted',770,607,.5); [sp(im,n,884,612) for n in ('bread_open','fill_pate','fill_chalua','fill_cucumber','fill_cilantro')]; [sp(im,n,363,622,1,.85 if n=='bowl_broth' else 1) for n in ('bowl_empty','bowl_noodles','bowl_broth','beef_slices','herb_pinch')]
    z=1 if lv==1 else .7
    for x,y in (((1062,548),) if lv==1 else ((1046,514),(1066,538),(1088,561))): sp(im,'glass_coffee',x,y,z); (sp(im,'phin',x,y-60*z,z) if lv<3 else None)
    sp(im,'milk_can',1010,505); sp(im,'tub_shrimp',1166,590); sp(im,'ricepaper_stack',1166,655); sp(im,'mat',1080,634); sp(im,'dish_nuocmia' if drink=='mia' else 'dish_trada',1249,640,.84); sp(im,'dish_comtam' if corner=='tam' else 'dish_goicuon',1300,640,.6)
    return im[:h*2]
def title(b,t,x=0,w=None): a=Art(b.shape[1]/2,b.shape[0]/2,2); a.c.select_font_face('Fira Sans',0,1); a.c.set_font_size(13); a.c.move_to(x+10,16); a.c.text_path(t); a.paint('#fff3dc'); over(b,a.np())
def under(im,t):
    """label on its own strip above"""
    b=np.zeros((44,im.shape[1],3),np.uint8); b[:]=(42,26,24); title(b,t); return np.vstack([b,im])
def rs(im,w): return cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    W=1000; rows=[]; pair=lambda a,b,ta,tb:rows.append(np.hstack([tag(rs(a,W),ta),tag(rs(b,W),tb)]))
    tag=under
    P0=(('student',0,'happy'),('driver',1,'wait'),('tourist',2,'happy')); P1=(('office',0,'happy'),('mom',1,'happy'),('tourist',2,'wait'),('driver',3,'happy'))
    def old(n,people):
        global ORDER; keep=ORDER; ORDER=('kitchen',); im=lay('plate-'+n).copy(); [person(im,*p) for p in people]; sp(im,'noodle_clump',262,487,.74); sp(im,'oven',770,605); sp(im,'tub_pork',495,652,.92); sp(im,'tub_bun',575,652,.92); sp(im,'milk_can',1010,505); sp(im,'tub_shrimp',1166,590); sp(im,'ricepaper_stack',1166,655); sp(im,'mat',1080,634); sp(im,'chili_bottle',560,462,.8); sp(im,'lime',640,468,1.1); [sp(im,('skewer','patty')[i%2]+'_cooked',x,556) for i,x in enumerate((512,562,612,660))]; [sp(im,x,884,612) for x in ('bread_open','fill_pate','fill_chalua','fill_cucumber','fill_cilantro')]; [sp(im,x,363,622,1,.85 if x=='bowl_broth' else 1) for x in ('bowl_empty','bowl_noodles','bowl_broth','beef_slices','herb_pinch')]; [sp(im,x,655,650,.8) for x in ('buncha_plate','buncha_bun','buncha_pork')]; [(sp(im,'glass_coffee',x,y,.7),sp(im,'phin',x,y-42,.7)) for x,y in ((1046,514),(1066,538),(1088,561))]; ORDER=keep; return im
    a=scene('alley-day',2,P0); pair(old('day',P0),a,'Before: alley, day','Now: alley, day')
    pair(old('night',P1),scene('alley-night',2,P1),'Before: alley, night','Now: alley, night')
    pair(scene('market-day',2,(('hoa',0,'happy'),('na',1,'joy'),('tu',2,'wait')),(),'tam','mia'),scene('market-night',3,(('minh',0,'worried'),('auntie_c',1,'happy'),('ben',2,'joy')),('bulbs','wood','neon','board')),'Market, day','Market, night, with decor')
    pair(scene('river-day',1,(('tuan',0,'happy'),('student',2,'happy'))),scene('river-sunset',2,(('ben',0,'joy'),('hoa',1,'happy')),('plants','lanterns'),bamboo=True),'Riverside, day, first gear','Riverside, sunset, bamboo set')
    pair(scene('river-night',3,(('office',0,'happy'),('na',1,'happy'),('tu',2,'happy')),('plants','bulbs','lanterns','wood','neon'),'buncha','mia','sea_mai'),scene('alley-day',3,(('mom',1,'joy'),('tuan',2,'happy')),('plants','board','wood','lanterns','bulbs'),season='sea_tree'),'Riverside, night, Tet','Alley, December, all gear at level 3')
    g=[tag(rs(scene('alley-day',l,(),('x',) )[2*400:2*756],666),f'Gear level {l}') for l in (1,2,3)]; m=min(i.shape[0] for i in g); rows.append(np.hstack([i[:m] for i in g]+[np.zeros((m,2*W-3*666,3),np.uint8)]))
    def grid(names,cols,cw,ch,s,bg): 
        R=-(-len(names)//cols); b=np.zeros((R*ch*2,cols*cw*2,3),np.uint8); b[:]=np.array(C(bg))*255
        for i,n in enumerate(names): m,_=find(n); r,c=divmod(i,cols); k=min(s,(cw-10)/m['lw'],(ch-10)/m['lh']); sp(b,n,c*cw+cw/2+(m['ax']-.5)*m['lw']*k,r*ch+ch/2+(m['ay']-.5)*m['lh']*k,k)
        return b
    F_=['hero_pho','hero_banhmi','hero_buncha','hero_goicuon','hero_caphe','hero_trada','hero_comtam','hero_nuocmia']; rows.append(tag(rs(grid(F_,8,200,188,.9,'#dcc6a0'),2*W),'Big dishes'))
    rows.append(rs(grid(['tub_chop','tub_rice','tub_egg','chop_raw','chop_cooked','chop_burnt','tam_plate','tam_rice','tam_chop','tam_egg','tam_pickle','dish_comtam','cane_stick','mia_glass','mia_half','dish_nuocmia','gear_rice','gear_cane'],18,90,90,1,'#dcc6a0'),2*W)); fx=[n for n in sheet('fx')[0] if n!='_size']; rows.append(tag(rs(grid(sorted(fx,key=lambda n:(n.split('_')[0],n)),18,90,90,1,'#8a6a5a'),2*W),'Effects, badges, map'))
    b=np.vstack(rows); cv2.imwrite(RUN+'art-places.jpg',b[...,::-1],[1,88]); print(b.shape,os.path.getsize(RUN+'art-places.jpg')//1024,'KB'); [cv2.imwrite(V+f'look/w{i}.jpg',r[...,::-1],[1,92]) for i,r in enumerate(rows)]
