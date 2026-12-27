"""decor in place. python3 prevdeco.py out.jpg"""
import json
from prevgear import *
def M(n): return json.load(open(V+'spr/'+n+'.json'))
def dec(place,on,lv,season=None,tables='bamboo',pieces=True):
    t=place.split('-')[-1]; s='night' if t=='night' else 'day'; im=np.zeros((1512,2688,3),np.uint8); im[:880]=rd(V+f'street-{place}.png')
    if tables=='bamboo':
        for n in ('deco_bamboo_stool','deco_bamboo_table'): [sp(im,n,x,y) for x,y in M(n)['at']]
    elif tables:
        m=M('deco_cloth')
        for (x,y),w in zip(m['at'],m['wide']): a=full(); paste(a,rd(V+'spr/deco_cloth.png'),x,y,m['lw']*w,0,1,m['ax'],m['ay'],h=m['lh']); put(im,a)
    if tables: [sp(im,'deco_caddy',x,y) for x,y in M('deco_caddy')['at']]
    sp(im,season or 'deco_plants'); sp(im,'deco_plants',*M('deco_plants')['also']); sp(im,'deco_board'); m=M('deco_bulbs'); [sp(im,'deco_bulbs_on' if on else 'deco_bulbs',m['at'][0]+i*m['step'],m['at'][1]) for i in range(m['count'])]
    over(im,rd(V+f'awning-{s}.png')); over(im,rd(V+f'stall-{s}.png')); sp(im,'deco_wood'); sp(im,'deco_neon_on' if on else 'deco_neon'); sp(im,'deco_lanterns')
    for k in('pot','grill','oven','coffee'): sp(im,f'gear_{k}_{lv}')
    return im
if __name__=='__main__':
    a=dec('alley-day',0,2); b=dec('river-night',1,3,'sea_mai','cloth'); c=dec('market-day',1,1,'sea_tree','cloth')
    cv2.imwrite(sys.argv[1],cv2.resize(np.vstack([a[:940],b[:940],c[:940]]),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA)[...,::-1],[1,92])
