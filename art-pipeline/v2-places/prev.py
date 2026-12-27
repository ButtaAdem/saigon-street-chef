"""quick look: python3 prev.py out.jpg place-time[,place-time...] : street + stall + awning at world size"""
from lib import *
def scene(p,stall=True,furn=True):
    t=p.split('-')[-1]; s='night' if t=='night' else 'day'; b=np.zeros((1512,2688,3),np.uint8); st=rd(V+f'street-{p}.png'); b[:st.shape[0]]=st[...,:3]
    if furn:
        from place import HOOKS
        over(b,rd(V+f"furniture-{'bamboo-' if furn=='bamboo' else ''}{s}.png"),0,2*296)
        if not p.startswith('market'): a=full(); [paste(a,spr('lantern_'+k),x,y,40*z,ay=0) for x,y,k,z in HOOKS]; put(b,a)
    if stall: over(b,rd(V+f'stall-{s}.png')); over(b,rd(V+f'awning-{s}.png'))
    return b
if __name__=='__main__':
    o=[]
    for p in sys.argv[2].split(','): o.append(cv2.resize(scene(p),(1344,756),interpolation=cv2.INTER_AREA)[:int(sys.argv[3]) if len(sys.argv)>3 else 756])
    cv2.imwrite(sys.argv[1],np.vstack(o)[...,::-1],[1,92])
