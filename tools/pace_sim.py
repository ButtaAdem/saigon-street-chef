"""Pace test: a bot cook plays a lunch rush. How busy are your hands, how much is just waiting?
One tap = 0.45 s (look, decide, tap). Prints busy %, taps a minute, longest dull gap, walkouts."""
import random, statistics as st
TAP=0.45
# dish -> steps: ('tap', station) uses hands; ('wait', station, seconds) cooks by itself
D=lambda k:{'banhmi':['t',('w','oven',2.6*k),'t','t','t','t','t','t','s'],
 'pho':['t',('w','pot',3.2*k),'t','t','t',('h',0.9),'s'],
 'buncha':['t',('w','grill',3.0*k),'t',('w','grill',3.0*k),'t','t','t','s'],
 'caphe':['t','t',('w','phin',5.0*k),'t','s'],
 'trada':['t','s']}
CAP={'oven':2,'pot':2,'grill':3,'phin':2}
def run(seats,gap,patience,n,k,two=0.35,seed=0,refill=0.0):
    r=random.Random(seed); d=D(k); t=0; hands=0; busy=0; taps=0; nxt=0.5; left=n; cust=[]; lost=0; served=0; dull=0; worst=0; use=dict.fromkeys(CAP,0); total=0
    dt=0.05
    while (left or cust) and t<900:
        if left and t>=nxt and len(cust)<seats:
            o=[r.choice(['banhmi','pho','buncha','caphe'])]
            if r.random()<two: o.append(r.choice(['caphe','trada','trada']))
            p=r.uniform(*patience); cust.append({'p':p,'P':p,'o':[{'s':list(d[x]),'w':0,'st':None} for x in o]}); left-=1; nxt=t+r.uniform(*gap)
        for c in cust:
            c['p']-=dt
            for i in c['o']:
                if i['w']>0:
                    i['w']-=dt
                    if i['w']<=0: use[i['st']]-=1; i['st']=None
        for c in [c for c in cust if c['p']<=0]:
            for i in c['o']:
                if i['st']: use[i['st']]-=1
            cust.remove(c); lost+=1
        if hands>0: hands-=dt; busy+=dt; dull=0
        else:
            act=None
            for c in sorted(cust,key=lambda c:c['p']):
                for i in c['o']:
                    if i['w']<=0 and i['s']:
                        a=i['s'][0]; b=i['s'][1] if len(i['s'])>1 else None
                        if a=='t' and isinstance(b,tuple) and b[0]=='w' and use[b[1]]>=CAP[b[1]]: continue
                        act=(c,i,a,b); break
                if act: break
            if act:
                c,i,a,b=act; i['s'].pop(0)
                hands=a[1] if isinstance(a,tuple) else TAP; taps+=1; dull=0
                if isinstance(b,tuple) and b[0]=='w': i['s'].pop(0); i['w']=b[2]; i['st']=b[1]; use[b[1]]+=1
                if a=='s':
                    c['o'].remove(i); c['p']=min(c['P'],c['p']+refill*c['P'])
                    if not c['o']: cust.remove(c); served+=1
            else: dull+=dt; worst=max(worst,dull)
        t+=dt
    return busy/t*100, taps/t*60, worst, lost, t
def show(name,**k):
    x=[run(seed=s,**k) for s in range(40)]
    print(f"{name:<34} hands busy {st.mean(a[0] for a in x):4.0f}%  taps/min {st.mean(a[1] for a in x):4.0f}  longest wait {st.mean(a[2] for a in x):5.1f}s  walkouts {st.mean(a[3] for a in x):4.1f}  round {st.mean(a[4] for a in x):4.0f}s")
if __name__=='__main__':
    show("Your doc (75 s patience, 15-30 s)", seats=3,gap=(15,30),patience=(60,90),n=12,k=1.3)
    show("Real-game pace, easy day",          seats=3,gap=(5,8),patience=(26,34),n=10,k=1.0,refill=.25)
    show("Real-game pace, normal day",        seats=4,gap=(3.5,6),patience=(24,32),n=16,k=1.0,refill=.25)
    show("Real-game pace, rush",              seats=4,gap=(2,4),patience=(22,30),n=20,k=0.85,refill=.25)
    show("Too fast (rush, no upgrades)",      seats=4,gap=(1,2),patience=(14,18),n=20,k=1.2,refill=.25)
