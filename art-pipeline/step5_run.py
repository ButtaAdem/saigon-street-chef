import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import HOME, ASSETS
from step5_customers import *
RD=lambda p:cv2.cvtColor(cv2.imread(p,-1),cv2.COLOR_BGRA2RGBA)
def compose(key,mood,J,P=60,T=210):
    """body, head, face, front stacked the way the game does it; returns RGBA at 4x"""
    b=RD(O+f'cust_{key}_body.png'); h=RD(O+f'cust_{key}_head.png'); f=RD(O+f'cust_{key}_{mood}.png'); o=np.zeros((b.shape[0]+P+T,b.shape[1]+2*P,4),np.uint8); over(o,b,P,T)
    w,hh=int(h.shape[1]*HS),int(h.shape[0]*HS); x=int(P+J['head'][0]*4-J['head_anchor'][0]*w); y=int(T+J['head'][1]*4-J['head_anchor'][1]*hh); over(o,rsz(h,w,hh),x,y); over(o,rsz(f,w,hh),x,y)
    if 'front' in J: over(o,RD(O+f'cust_{key}_front.png'),int(P+J['front'][0]*4),int(T+J['front'][1]*4))
    return o
def make_auntie(J):
    """auntie = her own head and faces on the mom's recoloured body"""
    c=auntie(); c['stool']=0; j=build('auntie_c',c); m=J['mom']; M=json.load(open(W+'cust.json'))['meta'] if 'cust_mom_body' not in META else META
    for part in ('body','front'):
        im=recolor(RD(O+f'cust_mom_{part}.png'),blouse); cv2.imwrite(O+f'cust_auntie_c_{part}.png',cv2.cvtColor(im,cv2.COLOR_RGBA2BGRA)); META[f'cust_auntie_c_{part}']=dict(M[f'cust_mom_{part}'])
    return dict(m,head_anchor=j['head_anchor'],head=[m['head'][0]+1,m['head'][1]+1])
if __name__=='__main__':
    J={}; old=json.load(open(W+'cust.json')) if os.path.exists(W+'cust.json') else {'at':{},'meta':{}}
    for k in sys.argv[1:] or list(C_)+['auntie_c']: J[k]=make_auntie(J if 'mom' in J else old['at']) if k=='auntie_c' else build(k,C_[k])
    old['at'].update(J); old['meta'].update(META); json.dump(old,open(W+'cust.json','w'),indent=1)
    rows=[]
    for k in J:
        r=[]
        for m in ('happy','wait','worried','angry','eat','blink'):
            t=compose(k,m,J[k]); bg=np.zeros((1070,660,3),np.uint8); bg[:]=(255,0,255) if m in('blink',) else (214,196,165); over(bg,t,0,0); r.append(cv2.resize(bg,(330,535),interpolation=cv2.INTER_AREA))
        rows.append(np.hstack(r))
    for i in range(0,len(rows),2): cv2.imwrite(HOME+f'v/c{i//2}.png',np.vstack(rows[i:i+2])[...,::-1])
