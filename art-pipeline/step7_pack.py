"""Step 7: put every kitchen sprite on one sheet at 2x and write kitchen.json."""
import sys,os,json,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
import cv2,numpy as np; from PIL import Image; from draw import rsz
O=HOME+'work/spr/'; W=HOME+'work/'; A=ASSETS
def pack(items,width,pad=4):
    """shelf packing, tallest first"""
    items=sorted(items,key=lambda t:-t[1].shape[0]); x=y=pad; row=0; pos={}
    for n,im in items:
        h,w=im.shape[:2]
        if x+w+pad>width: x=pad; y+=row+pad; row=0
        pos[n]=(x,y); x+=w+pad; row=max(row,h)
    return pos,y+row+pad
def build(meta,name,width=4096,q=90,k=2):
    im={}
    for n,m in meta.items():
        s=cv2.cvtColor(cv2.imread(O+n+'.png',-1),cv2.COLOR_BGRA2RGBA); z=m.pop('px',k); w,h=max(2,round(m['lw']*z)),max(2,round(m['lh']*z)); s=rsz(s,w,h) if (w,h)!=(s.shape[1],s.shape[0]) else s
        s=s.copy(); s[s[...,3]<6]=0; im[n]=s
    pos,H=pack(list(im.items()),width); H=int(math.ceil(H/8)*8); sheet=np.zeros((H,width,4),np.uint8); out={}
    for n,s in im.items():
        x,y=pos[n]; h,w=s.shape[:2]; sheet[y:y+h,x:x+w]=s; m=meta[n]; out[n]=dict(x=x,y=y,w=w,h=h,lw=m['lw'],lh=m['lh'],ax=m.get('ax',.5),ay=m.get('ay',.5)); out[n].update({q_:v for q_,v in m.items() if q_ not in('lw','lh','ax','ay')})
    # colour under clear pixels: nearest solid colour, so filtering never shows a dark fringe
    al=sheet[...,3]; d,l=cv2.distanceTransformWithLabels((al==0).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(al>0); lut=np.zeros((l.max()+1,3),np.uint8); lut[l[ys,xs]]=sheet[ys,xs,:3]; near=(al==0)&(d<4); sheet[near,:3]=lut[l[near]]
    Image.fromarray(sheet).save(A+name+'.webp',quality=q,method=6,exact=True,alpha_quality=95); return out,(width,H)
def delivery():
    meta=json.load(open(W+'delivery.json')); ck=meta.pop('cockpit',None); [meta[n].update(px=q) for n,q in (('sd_pole',1.25),('sd_tree',1.7),('customer_vy',2.6),('customer_vy_happy',2.6),('customer_man',2.6),('customer_grandma',2.6),('customer_man_happy',2.6),('customer_grandma_happy',2.6),('ob_scooter_red',2.8),('ob_scooter_white',2.8),('ob_driver_back',2.8),('ob_dog_1',3.2),('ob_dog_2',3.2),('ob_cone',3),('sd_cat',3),('sd_plant',2.6),('ob_pothole',3)) if n in meta]
    out,size=build(meta,'delivery'); out['cockpit']=ck; json.dump(dict(out,_size=list(size)),open(A+'delivery.json','w'),separators=(',',':')); print('delivery',size,len(out),os.path.getsize(A+'delivery.webp')//1024,'KB')
if __name__=='__main__' and 'delivery' in sys.argv: delivery(); sys.exit()
if __name__=='__main__':
    meta=json.load(open(W+'items.json')); c=json.load(open(W+'cust.json'))
    for n,m in c['meta'].items():
        k=n.split('_')[1] if not n.startswith('cust_auntie_c') else 'auntie_c'; part=n[len('cust_'+k)+1:]; J=c['at'][k]; m=dict(m); m['ax'],m['ay']=(0,0) if part in('body','front') else J['head_anchor']; meta[n]=m
    out,size=build(meta,'kitchen')
    for k,J in c['at'].items():
        b=out[f'cust_{k}_body']; b['at']=J['at']; b['head']=J['head']; b['stool']=J['stool']; b['looks']=J['looks']
        if 'front' in J: b['front']=J['front']
    json.dump(dict(out,_size=list(size)),open(A+'kitchen.json','w'),separators=(',',':')); print(size,len(out),os.path.getsize(A+'kitchen.webp')//1024,'KB')
