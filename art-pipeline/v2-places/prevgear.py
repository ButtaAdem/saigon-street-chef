"""put gear in the stall at its 'at' spot. python3 prevgear.py out.jpg place level [names]"""
from prev import *; import json
def sp(im,name,x=None,y=None,s=1,al=1,rot=0):
    m=json.load(open(V+'spr/'+name+'.json')); a=full(); X,Y=(x,y) if x is not None else m['at']; paste(a,rd(V+'spr/'+name+'.png'),X,Y,m['lw']*s,rot,al,m['ax'],m['ay']); put(im,a)
OLD=None
def old(im,name,x,y,s=1,al=1,sheet='kitchen'):
    global OLD
    if OLD is None: OLD=(json.load(open(ASSETS+'kitchen.json')),cv2.cvtColor(cv2.imread(ASSETS+'kitchen.webp',-1),cv2.COLOR_BGRA2RGBA))
    m=OLD[0][name]; a=full(); paste(a,OLD[1][m['y']:m['y']+m['h'],m['x']:m['x']+m['w']],x,y,m['lw']*s,0,al,m['ax'],m['ay'],h=m['lh']*s); put(im,a)
def kitchen(place,lv,extra=True):
    im=scene(place); n=lambda t:f'gear_{t}_{lv}'
    for t in ('pot','grill','oven','coffee'): sp(im,n(t))
    if lv>1: sp(im,'gear_fan'); sp(im,'gear_fan_blades',rot=.4); sp(im,'gear_fan_front'); sp(im,'gear_dochua')
    if lv>2: sp(im,'gear_cooler')
    if extra:
        old(im,'noodle_clump',262,487,.74); old(im,'tub_pork',495,652,.92); old(im,'tub_bun',575,652,.92); old(im,'buncha_plate',655,650,.8); old(im,'milk_can',1010,505); old(im,'tub_shrimp',1166,590); old(im,'ricepaper_stack',1166,655); old(im,'mat',1080,634); old(im,'chili_bottle',560,462,.8); old(im,'lime',640,468,1.1)
        for i,(x,y) in enumerate(((534,556),(640,556)) if lv==1 else ((512,556),(562,556),(612,556),(660,556))): old(im,('skewer','patty')[i%2]+'_cooked',x,y)
        old(im,'bread_toasted',770,607,.5); old(im,'bread_open',884,612); old(im,'fill_chalua',884,612); old(im,'fill_cucumber',884,612); old(im,'fill_cilantro',884,612); old(im,'bowl_empty',363,622); old(im,'bowl_noodles',363,622); old(im,'bowl_broth',363,622,1,.85); old(im,'beef_slices',363,622); old(im,'herb_pinch',363,622)
        P=[(1062,548)] if lv==1 else [(1046,514),(1066,538),(1088,561)]; z=1 if lv==1 else .7
        for x,y in P:
            old(im,'glass_coffee',x,y,z)
            if lv<3: old(im,'phin',x,y-60*z,z)
    return im
if __name__=='__main__':
    im=kitchen(sys.argv[2],int(sys.argv[3])); im=im[2*390:]; cv2.imwrite(sys.argv[1],cv2.resize(im,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA)[...,::-1],[1,92])
