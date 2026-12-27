"""contact sheet of sprites on wood, white and dark. python3 sheet.py out.jpg scale cols name..."""
from lib import *; import json
def sheet(names,path,sc=2,cols=4,bg=('#dcc297','#3a2a2c')):
    I=[]
    for n in names: s=rd(V+'spr/'+n+'.png'); m=json.load(open(V+'spr/'+n+'.json')); I.append(rsz(s,m['lw']*sc,m['lh']*sc))
    cw=max(i.shape[1] for i in I)+16; ch=max(i.shape[0] for i in I)+16; R=-(-len(I)//cols); b=np.zeros((ch*R,cw*cols,3),np.uint8)
    for k,i in enumerate(I): r,c=divmod(k,cols); b[r*ch:(r+1)*ch,c*cw:(c+1)*cw]=np.array(C(bg[(r+c)%len(bg)]))*255; over(b,i,c*cw+(cw-i.shape[1])//2,r*ch+(ch-i.shape[0])//2)
    cv2.imwrite(path,b[...,::-1],[1,92])
if __name__=='__main__': sheet(sys.argv[4:],sys.argv[1],float(sys.argv[2]),int(sys.argv[3]))
