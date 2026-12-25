# Shore plants, one kind for each region's liquid (v2.51). Same rules as region_geo.py; +x points to the liquid: the game turns them so (js/16-grass.js, `shore`).
# They stand from a few metres up the bank down into the shallows (.25 m of liquid), so the lowest .1 m is often covered.
import math,random
from mathutils import Vector as V
from new_geo import skirt,pol,PI,TAU
from region_geo import spots,arc,ball,lathe
rnd=random.Random
def reed(b): # Reef water: hollow pipes with a flared, slanting mouth, drinking the mist
    rn=rnd(4)
    for i,(p,L) in enumerate(zip(spots(rn,8,.090,.040),(.50,.41,.33,.45,.24,.29,.17,.36))):
        v=pol(math.atan2(p.y,p.x),1);P=arc(p*.8-V((0,0,.012)),p*1.1+V((0,0,L*.55)),p*1.5+V((L*.10,0,L)),6);r=.0070+.0085*L
        b.cur=0;b.tube(P,[r*k for k in (1.5,1.0,1.22,.92,1.10,.95)],[0,.2,.4,.55,.7,.8],5,vlen=2)
        b.cur=1;lathe(b,P[-1]-V((0,0,.003)),[r*.95,r*1.35,r*2.5,r*2.9],[0,r*1.6,r*3.4,r*4.4],[.8,.88,1.0,1.08],7,lambda k,q:1+.13*math.sin(k*TAU/7*2+i)*(q>1),V((.55,rn.uniform(-.25,.25),1)))
def lash(b): # Bone milk: rows of lashes on a pale lid, bowed over the liquid
    rn=rnd(7)
    for x0,y0,W,L in ((.045,0,.150,.34),(-.045,.030,.110,.25),(-.105,-.045,.075,.17)):
        n=11 if W>.14 else 8 if W>.1 else 6;c=lambda t:V((x0-.055*t*t,y0+W*t,0))
        b.cur=1;b.sheet([[c(-1.12+2.24*j/8)+V((dx*(1-.8*(abs(-1+2*j/8))**3),0,z)) for j in range(9)] for dx,z in ((-.030,-.014),(-.014,.020),(.006,.026),(.024,.010),(.032,-.014))],[[h]*9 for h in (0,.3,.45,.3,0)])
        b.cur=0
        for i in range(n):
            t=-1+2*i/(n-1);l=L*(1-.42*t*t)*rn.uniform(.86,1.08);d=(V((1,t*.75,0))).normalized();p=c(t)+V((0,0,.012))
            b.tube(arc(p,p+d*l*.10+V((0,0,l*.95)),p+d*l*.85+V((0,0,l*.98)),6),[.0066,.0058,.0046,.0034,.0021,0],[.1,.3,.5,.7,.9,1.06],4,close_tip=True)
def spray(b): # Old sea: crowns, as a drop throws them up, never fallen back
    rn=rnd(3);b.cur=1
    for i,(p,r,H) in enumerate(zip((V((.030,.010,0)),V((-.075,.062,0)),V((-.055,-.085,0)),V((.080,-.095,0))),(.062,.040,.034,.024),(.215,.150,.110,.075))):
        n=12 if r>.05 else 10 if r>.03 else 8;b.cur=1;w=lambda k,q:1+(.05 if k%2 else -.03)*q
        lathe(b,p-V((0,0,.014)),[r*.62,r*.70,r*.92,r*1.18],[0,H*.18,H*.40,H*.56],[0,.3,.55,.72],n,w,V((.16,0,1)))
        for k in range(0,n,2):
            a=(k+1)/n*TAU;ax=V((.16,0,1)).normalized();u=ax.cross(V((.3,1,.1))).normalized();e=ax.cross(u);d=u*math.cos(a)+e*math.sin(a);l=H*rn.uniform(.32,.58);q=p-V((0,0,.014))+ax*H*.545+d*r*1.18
            b.cur=0;b.tube([q-d*r*.10-ax*H*.06,q+d*l*.25+ax*l*.5,q+d*l*.55+ax*l*.9],[.0072 if r>.05 else .0052,.0036,.0024],[.68,.85,.95],4);b.cur=2;ball(b,q+d*l*.58+ax*l*.95,rn.uniform(.0065,.0105),1.15,5,3,(.9,1.1))
def shelf(b): # Brine: brackets of salt, one ledge for every height the brine once had
    rn=rnd(9)
    for p,S in ((V((-.010,.0,0)),1.),(V((-.070,.105,0)),.62),(V((-.045,-.110,0)),.50)):
        H=.30*S;b.cur=0;b.tube([p-V((0,0,.014)),p+V((-.012*S,0,H*.35)),p+V((.006*S,0,H*.7)),p+V((-.004*S,0,H*1.02))],[.030*S,.021*S,.017*S,0],[0,.35,.7,1.],6,close_tip=True);b.cur=1
        m=6 if S>.9 else 4
        for i in range(m):
            z=H*(.13+.80*i/(m-1));r=S*(.125-.072*i/(m-1))*rn.uniform(.88,1.1);o=rn.uniform(-.55,.55);G=[]
            for q,dz in ((.10,-.020),(.72,-.010),(1.,0),(.93,.010),(.10,.004)):G.append([p+pol(o-1.75+3.5*j/8,r*q*(1+(.09 if j%2 else -.05)*(q>.5))*(1-.35*abs(-1+j/4)**3),z+dz*S) for j in range(9)])
            b.sheet(G,[[h]*9 for h in (.35,.55,1.05,.95,.5)],False)
def bristle(b): # Ferrofluid: thin plates all standing along the same field, combed towards the pool
    rn=rnd(5);b.cur=1
    for i in range(17):
        t=-1+2*i/16;y=.135*t;L=.36*(1-.55*t*t)*(1. if i%2 else .74)*rn.uniform(.92,1.06);x0=-.045+.035*(i%3)-.03*t*t;w=.021*(1-.35*abs(t));f=t*.55;d=V((1,f,0)).normalized();G=[];H=[]
        for u in (0,.25,.5,.75,1.):
            q=V((x0,y,-.014))+d*(L*.62*u**2.1)+V((0,0,L*(u-.20*u**3)));s=w*(1-u)**.65+.0006;tx=(d*(1.3*u**1.1)+V((0,0,1-.6*u*u))).normalized();nx=(d-tx*d.dot(tx)).normalized();G.append([q-nx*s,q+V((-d.y,d.x,0))*.0028*(1-u),q+nx*s]);H.append([u*1.06]*3)
        b.sheet(G,H)
    for i,p in enumerate(spots(rn,9,.105,.040)):r=rn.uniform(.010,.019);b.cur=2;ball(b,p+V((0,0,r*.2)),r,1.5,5,3,(.2,.7),-.3)
def wick(b): # Lava: charred stalks that draw the melt up and burn at the tip
    rn=rnd(6)
    for i,(p,L) in enumerate(zip(spots(rn,8,.095,.044),(.36,.27,.21,.31,.15,.24,.12,.18))):
        n=9;tw=rn.uniform(0,TAU);P=[p*(1+.35*j/(n-1))+pol(tw+j*1.15,.0105*math.sin(PI*j/(n-1)))+V((L*.16*(j/(n-1))**2,0,L*j/(n-1)-.012)) for j in range(n)];r=.0075+.013*L
        b.cur=0;b.tube(P,[r*k for k in (1.9,1.25,1.0,1.12,.88,1.0,.80,.92,.70)],[j/(n-1)*.82 for j in range(n)],5,vlen=3)
        c=P[-1]+V((0,0,r*.8));b.cur=2;ball(b,c,r*1.35,1.9,5,4,(.9,1.12),-.6);b.cur=1
        for k in range(3):
            f=k*TAU/3+i;G=[];H=[]
            for u,rr,z in ((0,.75,-1.3),(.35,1.75,-.1),(.7,1.9,1.5),(1.,1.35,3.1)):s=.72*(1-u*.72);G.append([c+pol(f+q*s,r*rr*(1+.10*(q==0)),r*z) for q in (-1,0,1)]);H.append([.6+.3*u]*3)
            b.sheet(G,H)
FEET=dict(reed=(.075,.155,9,.018),lash=None,spray=(.080,.165,10,.010),shelf=(.070,.170,10,.012),bristle=(.075,.165,10,.010),wick=(.085,.165,10,.018))
def feet(k,b):
    if FEET[k]:r0,r1,n,t=FEET[k];skirt(b,0,0,r0,r1,n,t,len(k)+r0*100//1)
KINDS={f.__name__:f for f in (reed,lash,spray,shelf,bristle,wick)}
