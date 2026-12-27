"""The awning on its own, so the cloth can wave. Out: assets/awning-day.webp, awning-night.webp (world 1344 x 116)"""
from lib import *; from stall import out
H=116; X0,X1=209.,1133.; N=20
def scallop(i,n=N): w=(X1-X0)/n; return X0+i*w,w
def valance_path(a,y0=71,yb=99,drop=10.5):
    c=a.c; c.new_path(); c.move_to(X0,y0); c.line_to(X1,y0); c.line_to(X1,yb+2)
    for i in range(N-1,-1,-1): x,w=scallop(i); c.curve_to(x+w*.74,yb+drop+2.5,x+w*.26,yb+drop+2.5,x,yb if i else yb+2)
    c.close_path(); return a
def awning(night=False):
    a=full(H); O=('#f09a42','#e07f2c','#c9641f','#a84c17') if not night else ('#ef8534','#d9691f','#b95015','#8d3a10'); st=('#c8d0d3','#8f9a9f','#6f7a80') if not night else ('#b9a89c','#857468','#5f5048'); r=random.Random(3)
    cloth=[(126,-6),(198,61),(1138,61),(1216,-6)]
    a.poly(cloth).paint(lin(0,-6,0,61,(0,O[1]),(.55,O[0]),(1,O[1])),L,1.4); a.save(); a.poly(cloth).clip()
    # panels run to the front bar, every second one a touch lighter, light comes through on the left
    f=lambda u,y:672+(u-672)*(1+(61-y)*.0030)
    xs=np.linspace(198,1138,11)
    for i in range(10):
        a.poly([(f(xs[i],-6),-6),(f(xs[i+1],-6),-6),(xs[i+1],61),(xs[i],61)]).paint('#ffd08a' if i%2==0 else '#a84a12',a=.13)
    for x in xs[1:-1]: a.line((f(x,-6),-6),(x,61)).paint(None,O[3],.9,.55); a.line((f(x,-6)+1.6,-6),(x+1.6,61)).paint(None,'#ffd9a0',.7,.45)
    for i in range(10): xm=(xs[i]+xs[i+1])/2; a.smooth([(xm-30,61),(xm-10,34),(xm+4,8),(xm+16,34),(xm+34,61)]).paint(O[2],a=.10)
    pool(a,430,12,420,60,'#ffe2a6',.42); a.poly([(120,46),(1220,46),(1220,62),(120,62)]).paint(lin(0,46,0,62,(0,O[3],0),(1,O[3],.55))); a.restore(); a.poly(cloth).paint(None,L,1.4)
    # folding arms
    def arm(p,q,s,wd=11): seg(a,p,q,wd,st[1],lw=1.3); seg(a,q,s,8.5,st[1],lw=1.3); a.ell(q[0],q[1],6.4).paint(st[0],L,1.3); a.ell(q[0],q[1],2.2).paint(st[2],L,.8)
    # valance: soft folds, cream piping
    valance_path(a).paint(lin(0,71,0,111,(0,O[2]),(.25,O[1]),(1,O[1])),L,1.4); a.save(); valance_path(a).clip()
    for i in range(N):
        x,w=scallop(i); a.poly([(x,70),(x+w,70),(x+w,114),(x,114)]).paint(lin(x,0,x+w,0,(0,O[3],.42),(.16,O[1],.0),(.40,'#ffc079',.48),(.62,O[1],0),(1,O[3],.34)))
    a.poly([(X0,70),(X1,70),(X1,80),(X0,80)]).paint(lin(0,71,0,80,(0,O[3],.7),(1,O[3],0))); a.restore()
    for i in range(1,N): x,w=scallop(i); a.line((x,74),(x,98)).paint(None,O[3],.8,.6)
    for i in range(N):
        x,w=scallop(i); y0,y1=(99 if i else 101),(99 if i<N-1 else 101); c=a.c; c.new_path(); c.move_to(x+1.2,y0-3.2); c.curve_to(x+w*.26,108.2,x+w*.74,108.2,x+w-1.2,y1-3.2); a.paint(None,'#fff0cf' if not night else '#f6cf9a',1.9,.92)
    valance_path(a).paint(None,L,1.4)
    # front bar
    a.rrect(193,60.5,948,12.4,6.2).paint(lin(0,60,0,73,(0,st[0]),(.3,'#eef2f2' if not night else '#d9c6b6'),(.55,st[1]),(1,st[2])),L,1.4); a.line((202,64),(1132,64)).paint(None,'#ffffff' if not night else '#ffe3bd',1.1,.65)
    for x in (193+8,1141-8): a.line((x+3,61.5),(x+3,72)).paint(None,L,.9)
    arm((236,-8),(314,33),(308,74)); arm((1108,-8),(1030,33),(1036,74))
    # ticket rail
    for x in (330,1036): seg(a,(x,-8),(x,14),6.5,st[1],lw=1.2)
    seg(a,(316,15),(1050,15),6.6,st[0],lw=1.4)
    for x in (314,1052): a.ell(x,15,6.6).paint(rad(x-2,13,9,(0,'#f4f7f7' if not night else '#ecd9c8'),(1,st[1])),L,1.4)
    if night: bulbs(a)
    return a
BULB=[]
def bulb(a,x,y,s=1,on=True):
    a.rrect(x-2.5*s,y-10*s,5*s,6*s,1).paint('#4a3a34',L,.9); a.smooth([(x,y-5.4*s),(x+5*s,y-1*s),(x+4.6*s,y+3.8*s),(x,y+6.4*s),(x-4.6*s,y+3.8*s),(x-5*s,y-1*s)]).paint(rad(x-1,y,7*s,(0,'#fffdf0'),(.5,'#ffe58c'),(1,'#ffbf4d')) if on else rad(x-1.5,y-1.5,8*s,(0,'#ffffff'),(.5,'#fbeec6'),(1,'#d9c084')),'#a8641f' if on else L,1); a.ell(x-1.4*s,y-.4*s,1.5*s,2.3*s,.3).paint('#ffffff')
def bulbs(a):
    P=[]; B=np.linspace(212,1130,6)
    for x0,x1 in zip(B,B[1:]):
        s=[(x0+(x1-x0)*t,72+4*15*t*(1-t)) for t in np.linspace(0,1,21)]; a.line(*s).paint(None,'#2a1a18',1.2); P+=[(x0+(x1-x0)*t,72+4*15*t*(1-t)+9.5) for t in (.1,.3,.5,.7,.9)]
    for x,y in P: pool(a,x,y+1,21,21,'#ffcf62',.62)
    for x,y in P: bulb(a,x,y)
if __name__=='__main__':
    for n in ('day','night'):
        im=awning(n=='night').np(); wr(V+f'awning-{n}.png',im)
        if 'out' in sys.argv: out(f'awning-{n}',im,88)
