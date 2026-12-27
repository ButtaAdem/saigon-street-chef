"""Puts sprites on one sheet and writes the json, same format as kitchen.json. python3 pack.py gear food2 fx decor"""
from lib import *; import json,glob; from PIL import Image
def shelf(items,width,pad=4):
    items=sorted(items,key=lambda t:-t[1].shape[0]); x=y=pad; row=0; pos={}
    for n,im in items:
        h,w=im.shape[:2]
        if x+w+pad>width: x=pad; y+=row+pad; row=0
        pos[n]=(x,y); x+=w+pad; row=max(row,h)
    return pos,y+row+pad
def build(name,names,width,q=88,scale=2,over_={}):
    ims,meta={},{}
    for n in names:
        s=rd(V+'spr/'+n+'.png'); m=json.load(open(V+'spr/'+n+'.json')); k=over_.get(n,scale); w,h=max(2,round(m['lw']*k)),max(2,round(m['lh']*k)); s=rsz(s,w,h).copy() if (w,h)!=(s.shape[1],s.shape[0]) else s.copy(); s[s[...,3]<5]=0; ims[n]=s; meta[n]=m
    pos,H=min((shelf(list(ims.items()),w)+(w,) for w in ([width] if width else range(1400,3000,40))),key=lambda t:t[1]*t[2])[:2] if width else (None,None)
    H=int(math.ceil(H/8)*8); sheet=np.zeros((H,width,4),np.uint8); out={}
    for n,s in ims.items(): x,y=pos[n]; h,w=s.shape[:2]; sheet[y:y+h,x:x+w]=s; m=meta[n]; out[n]=dict(x=x,y=y,w=w,h=h,lw=m['lw'],lh=m['lh'],ax=m['ax'],ay=m['ay'],**{k:v for k,v in m.items() if k not in('lw','lh','ax','ay')})
    al=sheet[...,3]; d,l=cv2.distanceTransformWithLabels((al==0).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(al>0); lut=np.zeros((l.max()+1,3),np.uint8); lut[l[ys,xs]]=sheet[ys,xs,:3]; near=(al==0)&(d<4); sheet[near,:3]=lut[l[near]]
    Image.fromarray(sheet).save(ASSETS+name+'.webp',quality=q,method=6,exact=True,alpha_quality=92); json.dump(dict(out,_size=[width,H]),open(ASSETS+name+'.json','w'),separators=(',',':')); print(name,(width,H),len(out),os.path.getsize(ASSETS+name+'.webp')//1024,'KB')
def names(*pre): return sorted(os.path.basename(p)[:-5] for q in pre for p in glob.glob(V+'spr/'+q+'*.json'))
SHEETS=dict(gear=lambda:build('gear',names('gear_','food_'),2300,86),food2=lambda:build('food2',names('tub_','chop_','tam_','dish_','cane_stick','mia_','hero_','bowl_','beef_'),2600,90,2,{n:2.7 for n in names('hero_')}),fx=lambda:build('fx',names('fx_','stamp_','badge_','place_'),1800,86),decor=lambda:build('decor',names('deco_','sea_'),1700,86))
if __name__=='__main__':
    for n in sys.argv[1:]: SHEETS[n]()
