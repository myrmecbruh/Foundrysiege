"""Second round of motherships, from scratch [user: "Start over from scratch. Reset inspo to just Nostromo and DS-9"]: worn industrial hauler hulls and a station of rings, bridges and curved pylons.
No barrel, no cathedral. 1 unit = 400 m, x forward, z up; each is built round 0,0,0 and then moved to x = CX.
python3 round2.py pack <js file> [blend] opt=A      A hauler with a ring, B refinery in a wheel, C crown, D claw, E axle, F crescent; G, H, I = B with towers, loading booms or tanks where its arms were; `look` and `lite` as in mothership.py"""
import mothership as M
from mothership import *
from options import box,bell,engine,pipes,truss,moved
CX=20.
_bell=bell
def bell(x,y,z,r,n=20):
    _bell(x,y,z,r,n);solid(cone((x,y,z),[(.36*r,r*.27),(.40*r,r*.27)],n,4,0,-1),4)
def spin(fn,a,x=0,y=0): # turns what fn builds about an upright axis
    c,s=math.cos(a),math.sin(a);moved(fn,lambda X,Y,Z:(x+X*c-Y*s,y+X*s+Y*c,Z))
def tip(fn,x=0,z=0): # lays what stands upright forward: up becomes ahead (an upright wheel round the x axis)
    moved(fn,lambda X,Y,Z:(x+Z,Y,z-X))
def rows(x0,x1,n,y,z,h,s,p=.8): # a band of lit windows on a long side
    for i in range(n):
        if R_.random()<p:a=x0+(x1-x0)*(i+.12)/n;b=x0+(x1-x0)*(i+.88)/n;blk(a,b,*sorted((y,y+s*.05)),z,z+h,4,.01,.05,1,s)
def prof(R,w,h,k=.35): # section of a ring: a flat hexagon, r and z
    return[(R-w,-h*k),(R-w,h*k),(R-w*.55,h),(R+w*.55,h),(R+w,h*k),(R+w,-h*k),(R+w*.55,-h),(R-w*.55,-h)]
def arc(p,a0,a1,m,n=3): # one piece of a ring with section p
    solid([[(r*math.cos(a),r*math.sin(a),z) for r,z in p] for a in[a0+(a1-a0)*i/n for i in range(n+1)]],m)
def ring(R,w,h,a0=0.,a1=2*pi,n=48,deck=True,win=2,z=0.,rib=2,mn=.45,hh=(.05,.35)):
    """a ring lying flat: plated pieces between ribs, machinery on it above and below, bands of windows outside and inside"""
    o=len(VS);d=(a1-a0)/n;g=.03/R
    for i in range(n):
        a,b=a0+d*i,a0+d*(i+1);arc(prof(R,w,h),a+g,b-g,0)
        if i%rib==0:arc(prof(R,w*1.07,h*1.12),a-.09/R,a+.09/R,1,1);arc(prof(R,w*1.03,h*1.05),a+.16/R,a+.26/R,2,1)
        def dress():
            L=R*d*.40
            if deck:
                for s in(1,-1):clad(-w*.50,w*.50,-L,L,s*h,2,s,4 if s>0 else 3,mn,hh)
            for f,r in((1,R+w),(-1,R-w)):
                L2=r*d*.42
                for q in range(win):
                    if h*k_>.12:
                        zz=-h*k_+2*h*k_*(q+.5)/win-.06;m=max(2,int(L2*2/.34))
                        for j in range(m):
                            if R_.random()<.72:y=-L2+L2*2*(j+.14)/m;blk(*sorted((r-R,r-R+f*.05)),y,y+L2*2*.72/m,zz,zz+.12,4,.01,.06,0,f)
                if R_.random()<.5:y=R_.uniform(-L2*.6,L2*.2);blk(*sorted((r-R,r-R+f*R_.uniform(.12,.4))),y,y+L2*R_.uniform(.4,.8),-h*.3,h*.3,R_.choice((0,1,2)),.04,.05,0,f)
        k_=.35;m_=(a+b)/2;spin(dress,m_,R*math.cos(m_),R*math.sin(m_))
    if z:
        for i in range(o,len(VS)):VS[i]=(VS[i][0],VS[i][1],VS[i][2]+z)
def bez(P,t):
    P=[V(p) for p in P]
    while len(P)>1:P=[a.lerp(b,t) for a,b in zip(P,P[1:])]
    return P[0]
def pylon(a,B,w0=2.0,w1=.75,t0=1.3,t1=.5,n=16,head=True,x=0,y=0):
    """a curved arm: B = its path as (outwards, up) points, w = width across, t = thickness, from root to tip; ribs, a spine of pipes, lights and a docking head at its end"""
    w0*=1.3;w1*=1.25;t0*=.85;n=max(6,int(n*.62)) # broad blades, not hoses
    def arm():
        S=[]
        for i in range(n*4+1):
            t=i/(n*4);p=bez([(b[0],0,b[1]) for b in B],t);q=(bez([(b[0],0,b[1]) for b in B],min(1,t+.01))-bez([(b[0],0,b[1]) for b in B],max(0,t-.01))).normalized();o_=V((q.z,0,-q.x));e=t**.8;S.append((p,q,o_,w0+(w1-w0)*e,t0+(t1-t0)*e)) # o_: the side that looks away
        sec_=lambda s,k=1.,f=0.:[tuple(s[0]+s[2]*(u*s[4]*k)+V((0,1,0))*(v*s[3]*k)+s[1]*f) for u,v in((.62,-.55),(1,-.25),(1,.25),(.62,.55),(-.45,1),(-1,.8),(-1,-.8),(-.45,-1))]
        for i in range(n):
            s=S[i*4:i*4+5];solid([sec_(s[0],1,.03)]+[sec_(q) for q in s[1:4]]+[sec_(s[4],1,-.03)],0);c=S[i*4];solid([sec_(c,.97,-.1),sec_(c,1.045,-.06),sec_(c,1.045,.06),sec_(c,.97,.1)],1 if i%3==0 else 2)
            m=S[i*4+2] # a raised plate on its back, lights along its edges
            for u,h in((.0,.10),):
                Q=[]
                for q in(S[i*4+1],S[i*4+3]):Q.append([tuple(q[0]+q[2]*(q[4]*(1+f))+V((0,1,0))*(v*q[3])) for v,f in((-.17,-.05),(-.15,h),(.15,h),(.17,-.05))])
                solid(Q,2 if i%3 else 1)
            for s_ in(1,-1):
                for k in(-.3,.0,.3):
                    if R_.random()<.7:p=m[0]+m[1]*(k*(S[i*4+4][0]-S[i*4][0]).length)+V((0,s_*m[3]*.98,0))-m[2]*m[4]*.62;blk(p.x-.09,p.x+.09,*sorted((p.y-s_*.1,p.y+s_*.05)),p.z-.09,p.z+.09,4,.01,0,1,s_)
        for v,r in((-.42,.10),(.42,.10),(-.7,.06),(.7,.06)):tube([tuple(q[0]+q[2]*(-q[4]*1.02)+V((0,1,0))*(v*q[3])) for q in S[2::3]],r,1,5)
        if head:
            p,q,o_,w,t=S[-1];b=[]
            for f,k in((-.2,1.15),(.1,1.5),(.9,1.5),(1.15,1.1),(1.5,.9),(1.55,.5)):b.append(sec_((p,q,o_,w,max(t,.55)),k,f))
            solid(b,[1,0,1,0,2])
            for s_ in(1,-1): # clamps for ships
                c=p+q*.6;tube([tuple(c+V((0,s_*w*1.2,0))),tuple(c+q*1.1+V((0,s_*w*1.7,0))),tuple(c+q*2.1+V((0,s_*w*1.1,0)))],.13,1,5)
            solid([sec_((p,q,o_,w*.55,max(t,.55)*.55),1,f) for f in(1.5,1.62)],4);tube([tuple(p+q*1.4+o_*.3),tuple(p+q*3.4+o_*.3)],.04,1,4)
    spin(arm,a,x,y)
def spoke(a,r0,r1,w,h,z=0.,x=0,y=0): # a bridge from the core to a ring
    def b():
        box(r0,r1,-w,w,z-h,z+h,.4,(.04,.25),5,min(w,h)*.5);n=max(3,int((r1-r0)/.5))
        for s in(1,-1):rows(r0+.4,r1-.4,n,s*(w+.03),z-.06,.13,s)
        for t in range(1,4):x_=r0+(r1-r0)*t/4;blk(x_-.14,x_+.14,-w-.14,w+.14,z-h-.14,z+h+.14,1,.04,0,2,1)
        for y_ in(-w*.5,w*.5):tube([(r0,y_,z+h+.2),(r1,y_,z+h+.2)],.09,1,5)
    spin(b,a,x,y)
def turned(pf,m,n=36,x=0,y=0,z=0): # a round body in steps about an upright axis: pf = (height, radius)
    if LITE:n=20
    for (a,b),mm in zip(zip(pf,pf[1:]),m):solid([[(x+r*math.cos(2*pi*(j+.5)/n),y+r*math.sin(2*pi*(j+.5)/n),z+h) for j in range(n)] for h,r in(a,b)],mm,True,True)
def studs(r,z0,z1,n,w,d,x=0,y=0,m=(0,1,2),lit=.35): # blocks and windows round a round body
    for i in range(n):
        def b():
            k=R_.uniform(.5,1);dd=d*R_.uniform(.4,1);zz=R_.uniform(0,.3)*(z1-z0);blk(-.1,dd,-w*k,w*k,z0+zz,z1-R_.uniform(0,.25)*(z1-z0),R_.choice(m),.04,0,0,1)
            if R_.random()<lit:blk(dd-.02,dd+.04,-w*k*.6,w*k*.6,(z0+z1)/2-.07,(z0+z1)/2+.07,4,.01,0,0,1)
        t=2*pi*(i+.5)/n;moved(lambda:spin(b,0),lambda X,Y,Z,c=math.cos(t),s=math.sin(t):(x+(r+X)*c-Y*s,y+(r+X)*s+Y*c,Z))
def drumtank(x,y,z,q,h): # a plain refinery drum: hoops, ladders of pipes, a flat stepped top with vents
    turned([(-.2,q),(h*.3,q),(h*.32,q*1.06),(h*.36,q*1.06),(h*.38,q*.97),(h*.68,q*.97),(h*.70,q*1.04),(h*.74,q*1.04),(h*.76,q*.9),(h,q*.86),(h+.25,q*.62),(h+.7,q*.6),(h+.8,q*.4)],[0,1,1,1,0,1,1,1,0,1,2,1],28,x,y,z);studs(q*.97,z+h*.42,z+h*.62,14,q*.13,.22,x,y);studs(q,z+.1,z+h*.26,10,q*.16,.35,x,y)
    for i in range(6):
        t=2*pi*i/6+.3;c,s=math.cos(t),math.sin(t);tube([(x+c*q*1.13,y+s*q*1.13,z),(x+c*q*1.13,y+s*q*1.13,z+h*.9),(x+c*q*.7,y+s*q*.7,z+h+.2)],.09,1,5)
    for i in range(5):
        t=2*pi*i/5;l=R_.uniform(.7,1.7);turned([(0,.16),(l,.16),(l+.05,.22),(l+.2,.22)],[0,1,1],10,x+math.cos(t)*q*.42,y+math.sin(t)*q*.42,z+h+.6)
def mast(x,y,z,h,dish=0):
    tube([(x,y,z),(x,y,z+h)],.06,1,5)
    for k in(.45,.65,.82):tube([(x-.4*(1.2-k),y,z+h*k),(x+.4*(1.2-k),y,z+h*k)],.03,1,4)
    if dish:solid(cone((x+.1,y,z+h*.3),[(0,.1),(.25,dish*.55),(.5,dish),(.55,dish),(.3,dish*.5),(.12,.05)],16,1,0),[1,0,1,2,2],False,False)
def hangar(x,y,z,w,h,d=1.6): # a bay that looks ahead: a heavy frame, a lit room behind it
    x+=d*.95
    for s in(1,-1):blk(x-d,x+.35,*sorted((y+s*w,y+s*(w+.35))),z-h-.35,z+h+.35,1,.06,0,0,1);blk(x-d,x+.35,y-w-.35,y+w+.35,*sorted((z+s*h,z+s*(h+.35))),1,.06,0,0,1)
    blk(x-d-.1,x-d,y-w,y+w,z-h,z+h,2,.02,0,0,1)
    for q in range(5):blk(x-d,x-d+.06,y-w*.86+q*w*.36,y-w*.86+q*w*.36+w*.26,z-h*.6,z+h*.7,4,.01,0,0,1)
    for s in(1,-1):
        for q in range(4):blk(x-d+.2+q*.34,x-d+.36+q*.34,*sorted((y+s*w,y+s*(w-.05))),z-h*.75,z+h*.75,4,.01,0,1,-s)
def brow(x,y,z,k=1.): # the hauler's bridge: a blunt head with two rows of windows
    box(x-4*k,x-.6*k,y-1.5*k,y+1.5*k,z-.9*k,z+.8*k,.35*k,(.03,.22),6,.3*k);solid([[(x-.7*k,y+a*1.35*k,z+b*k) for a,b in((-1,-.7),(1,-.7),(1,.65),(-1,.65))],[(x+.5*k,y+a*1.0*k,z+b*k) for a,b in((-1,-.55),(1,-.55),(1,.1),(-1,.1))]],0)
    for r in range(2):
        for q in range(11):blk(x-.1*k+(1-r)*.28*k,x+.02*k+(1-r)*.28*k,y+(-.95+q*.172)*k,y+(-.95+q*.172+.12)*k,z+(.02+r*.24)*k,z+(.16+r*.24)*k,4,.01,.2,0,1)
def hauler(x0,x1,w,z0,z1,top=((.08,.80,.72,.55),(.16,.62,.5,.45)),low=True): # a stepped slab hull: decks on decks, all sides busy
    L=x1-x0;H=z1-z0;box(x0,x1,-w,w,z0,z1,.6,(.06,.5),9,min(.8,H*.2));z=z1
    for a,b,k,h in top:h*=H;box(x0+L*a,x0+L*b,-w*k,w*k,z-.2,z+h,.5,(.05,.42),8,.4,'xyYXZ');z+=h
    if low:box(x0+L*.1,x0+L*.86,-w*.7,w*.7,z0-H*.38,z0+.2,.55,(.05,.42),8,.5,'xyYXz')
    for s in(1,-1):
        rows(x0+.5,x1-.5,int(L/.42),s*(w+.12),z0+H*.62,.13,s,.6);rows(x0+.5,x1-.5,int(L/.42),s*(w+.12),z0+H*.34,.13,s,.5);pipes(x0+.4,x1-.4,[(s*(w+.35),z0+H*.18,.13),(s*(w+.35),z0+H*.26,.07),(s*(w+.33),z0+H*.80,.09)])
    return z
# ---- A: closest to the Nostromo: a long slab-sided hauler that wears a docking ring with six curved pylons round its waist
def ringed():
    z=hauler(-24,21,6.2,-2.6,2.4);hauler(16,27,4.2,-1.9,1.8,((.1,.8,.7,.4),));hangar(27.2,0,-.2,2.4,1.1);brow(26,0,3.7,1.1);R=15.5
    ring(R,1.7,1.0,n=72,win=2);ring(R+2.3,.5,.45,n=72,deck=False,win=0,rib=3)
    for a in(30,90,150,210,270,330):spoke(math.radians(a),5.5,R-1.5,.9,.55)
    for a in(108,180,252):
        t=math.radians(a)
        for s in(1,-1):pylon(t,[(R+.8,s*.4),(R+6,s*2.5),(R+4.5,s*9.5),(R-4.5,s*13)],n=18)
    for s in(1,-1):engine(-29,-13,s*8.7,-.4,2.0,2.3,1.9);box(-24,-15,*sorted((s*5.8,s*7.2)),-1.2,.9,.5,d=6)
    for y in(-4,0,4):bell(-24.2,y,.2,1.5)
    for x,y,q,h in((-15,2,1.5,2.6),(-15,-2,1.3,2.2),(-10,0,1.7,3.0)):drumtank(x,y,z-.1,q,h)
    for x,y,h,d in((8,2,4,1.0),(10,-2.4,3,0),(-4,2.6,3.4,0),(16,3.4,2.4,.7)):mast(x,y,z-2.5,h+2,d)
# ---- B: a refinery platform with four plain drums sits as the hub of a great wheel, a tug in front of it
def wheel(arms=None):
    box(-9.5,9.5,-9.5,9.5,-2.2,.6,.75,d=10,c=.9);box(-7,7,-7,7,-4.4,-2,.7,d=8,c=.8,sides='xyYXz')
    for x,y,q,h in((-5,5,3.4,6.8),(-5,-5,3.6,8.2),(4.8,5,2.9,5.2),(4.8,-5,3.1,6.2)):drumtank(x,y,.6,q,h)
    turned([(.4,1.4),(9.5,1.2),(9.6,1.7),(10.2,1.7),(10.3,1.0),(12,.8),(12.1,.2)],[0,1,1,1,0,1],20)
    for (x,y),(X,Y) in(((-5,5),(-5,-5)),((4.8,5),(4.8,-5)),((-5,5),(4.8,5)),((-5,-5),(4.8,-5))):
        for zz,r in((2.4,.22),(3.0,.13),(4.6,.2)):tube([(x,y,zz),((x+X)/2,(y+Y)/2,zz+.3),(X,Y,zz)],r,1,6)
    R=20.;ring(R,2.0,1.2,n=96,win=3);ring(R-3.2,.45,.4,n=96,deck=False,win=0,rib=4)
    for i in range(6):spoke(math.radians(30+60*i),9.0 if i%3!=1 else 9.0,R-1.8,1.1,.6)
    for i in range(6):
        if arms:arms(i,R)
        else:
            for s in(1,-1):pylon(math.radians(60*i),[(R+1,s*.5),(R+4,s*1.5),(R+3.6,s*4.4),(R+.4,s*6.4)],1.3,.6,.9,.45,10)
    hauler(9,17.4,3.0,-1.7,1.2,((.1,.7,.7,.5),),False);hauler(23,33,4.4,-2.2,1.7,((.05,.75,.75,.45),(.1,.5,.5,.4)));box(17,24,-1.6,1.6,1.2,2.6,.5,d=7);hangar(33.2,0,-.4,2.6,1.1);brow(32.4,0,3.5,1.1)
    for s in(1,-1):engine(20.6,30,s*6.2,-.6,1.5,1.7,1.4);engine(-27,-19,s*9,0,1.8,2,1.8);spin(lambda:0,0)
    for s in(1,-1):bell(-9.5,s*4,-.8,1.5);bell(-9.5,0,-3,1.3)
    for x,y in((-1.5,-2.8),(-2,-3.2),(1.2,-2.6),(-1.4,-3.8)):
        for t in(1,-1):moved(lambda:turned([(0,.9),(.4,1.3),(2.2,1.3),(2.6,.9)],[1,0,1],16),lambda X,Y,Z:(x*3+X,t*3.4-Y,-4.4-Z))
# ---- third round [user: "Option B but something other than those claw arms"]: G towers, H loading booms, I tanks in the arms' place
def flip(fn): # upside down: what fn builds upwards hangs
    moved(fn,lambda X,Y,Z:(X,-Y,-Z))
def tower(h,w): # a refinery tower in steps: decks, collars, a crown of vents, pipes up its sides
    def b():
        box(-w*1.5,w*1.5,-w*1.7,w*1.7,.8,2.4,.45,(.05,.3),6,.4,'xyYXZ');z=2.2;k=1.
        for q in(.42,.33,.25):
            l=h*q;box(-w*k,w*k,-w*k,w*k,z,z+l,.4,(.04,.24),6,.28*k,'xyYXZ')
            for s in(1,-1):
                n=max(2,int(l/.55))
                for r in range(n):
                    if R_.random()<.7:zz=z+(r+.3)*l/n;blk(-w*k*.6,w*k*.6,*sorted((s*(w*k+.1),s*(w*k+.2))),zz,zz+.13,4,.01,0,1,s);blk(*sorted((s*(w*k+.1),s*(w*k+.2))),-w*k*.6,w*k*.6,zz,zz+.13,4,.01,0,0,s)
            z+=l;blk(-w*k*1.22,w*k*1.22,-w*k*1.22,w*k*1.22,z-.25,z+.12,1,.08,0,2,1);k*=.74
        for s in(1,-1):tube([(w*1.12,s*w*.6,2),(w*1.12,s*w*.6,2+h*.42),(w*.8,s*w*.4,2.2+h*.5),(w*.8,s*w*.4,2+h*.75)],.13,1,5);tube([(-w*1.12,s*w*.4,2),(-w*1.12,s*w*.4,2+h*.4)],.1,1,5)
        turned([(0,w*.42),(1.1,w*.42),(1.15,w*.6),(1.5,w*.6),(1.6,w*.36),(2.4,w*.3)],[0,1,1,1,0],14,0,0,z)
        for s in(1,-1):turned([(0,.13),(1.6,.13),(1.65,.2),(1.8,.2)],[0,1,1],8,w*.3*s,w*.34*s,z)
    return b
def towers(i,R):
    if i==0:return
    h=(0,9,12,14.5,12,9)[i];t=math.radians(60*i);spin(lambda:moved(tower(h,1.55),lambda X,Y,Z:(X+R,Y,Z)),t);spin(lambda:moved(lambda:flip(tower(h*.55,1.35)),lambda X,Y,Z:(X+R,Y,Z)),t)
def barge(n): # a ship at its berth: a blunt head, containers on a keel, two engines. It points away
    box(.2,1.+n*2.3,-.55,.55,-.5,.5,.4,(.03,.15),5,.2)
    for q in range(n):
        for s in(1,-1):
            x=1.1+q*2.3;box(x,x+2.,*sorted((s*.6,s*2.1)),-1.,1.,.4,(.03,.16),5,.16);blk(x+.9,x+1.1,*sorted((s*.5,s*2.2)),-1.12,1.12,1,.03,0,2,1)
    x=1.1+n*2.3;box(x,x+2.1,-1.3,1.3,-.9,1.1,.4,(.03,.2),5,.35);solid([[(x+2.,a*1.2,b) for a,b in((-1,-.8),(1,-.8),(1,1.),(-1,1.))],[(x+3.1,a*.8,b) for a,b in((-1,-.6),(1,-.6),(1,.2),(-1,.2))]],0)
    for q in range(6):blk(x+2.35,x+2.6,-.85+q*.29,-.65+q*.29,.62,.78,4,.01,.1,0,1)
    for s in(1,-1):bell(.3,s*1.2,0,.75,14)
def booms(i,R): # straight lattice cranes that reach out from the rim, a freighter hanging at each side
    if i==0:return
    L=(0,9,11,13,11,9)[i]
    def b():
        box(R-1.6,R+2.8,-2.,2.,-1.7,1.9,.5,(.05,.3),6,.4);truss(R+2.6,R+L,max(4,int(L/1.5)),[(1.,1.),(-1.,1.),(-1.,-1.),(1.,-1.)],.17)
        for y in(-.35,.35):tube([(R+2,y,0),(R+L+.4,y,0)],.17,1,6)
        box(R+L-.2,R+L+2.4,-1.7,1.7,-1.5,1.5,.45,(.04,.25),6,.35);box(R+L+.2,R+L+1.8,-.9,.9,1.4,2.6,.4,(.03,.2),5,.25,'xyYXZ');rows(R+L+.3,R+L+1.7,4,.95,2.,.14,1,1);rows(R+L+.3,R+L+1.7,4,-.95,2.,.14,-1,1)
        for q in range(5):blk(R+L+2.4,R+L+2.55,-1.2+q*.52,-.9+q*.52,-.2,.2,4,.01,0,0,1)
        tube([(R+.6,0,1.8),(R+.9,0,4.6)],.22,1,6);tube([(R+.9,0,4.6),(R+L+.6,0,1.6)],.08,1,4);tube([(R+.9,0,4.6),(R+L*.55,0,1.1)],.06,1,4) # a mast and stays hold it up
        for s in(1,-1):
            for q in range(3):x=R+4.2+q*1.7;tube([(x,s*.9,-.8),(x,s*1.6,-1.9)],.12,1,5)
            moved(lambda:barge(2 if L<13 else 3),lambda X,Y,Z:(R+2.4+X*.92,s*3.1+Y,-2.3+Z))
    spin(b,math.radians(60*i))
def tank(r,l): # a lying pressure tank: domed ends, hoops, a walkway
    pf=[(-l,.2*r),(-l+.12*r,.55*r),(-l+.4*r,.86*r),(-l+.8*r,r),(-l*.35,r),(-l*.33,1.06*r),(-l*.22,1.06*r),(-l*.2,r),(l*.2,r),(l*.22,1.06*r),(l*.33,1.06*r),(l*.35,r),(l-.8*r,r),(l-.4*r,.86*r),(l-.12*r,.55*r),(l,.2*r)]
    turned(pf,[1,0,0,0,1,1,1,0,1,1,1,0,0,0,1],24);studs(r,-l*.15,l*.15,9,r*.14,.2,lit=.5)
def tanks(i,R): # clusters of standing tanks clamped to the rim, some big, some small, tied by pipes
    if i==0:return
    big=(0,2.6,2.9,3.5,2.9,2.6)[i]
    def b():
        c=R+2.+big
        box(R+.8,c+big*.2,-big*1.1,big*1.1,-.7,.7,.5,(.04,.25),6,.3);moved(lambda:tank(big,big*1.75),lambda X,Y,Z:(c+X,Y,Z))
        for s in(1,-1):
            r=big*.52;y=s*(big+r+.35);x=R+2.1+r*.9;moved(lambda:tank(r,r*(2.6 if s>0 else 2.)),lambda X,Y,Z:(x+X,y+Y,Z));box(R+.8,x,*sorted((y-.5*s,y+.5*s)),-.5,.5,.4,d=5)
            for z in(1.,-1.):tube([(x,y,z*r*1.7),(x+.2,y,z*r*2.75),(c,s*big*.35,z*big*1.5)],.18,1,6)
            for z in(1,-1):moved(lambda:turned([(r*1.6,.42),(r*2.72,.42),(r*2.74,.6),(r*2.95,.6),(r*3.05,.3)],[0,1,1,1],12),lambda X,Y,Z:(x+.1+X,y+z*Y,z*Z)) # a valve at each end, where the pipe comes in
            tube([(R,s*1.2,1.1),(R+.6,s*1.2,big*1.1),(c-big*.6,s*.6,big*1.55)],.16,1,6)
        turned([(0,.5),(.5,.5),(.55,.75),(.9,.75)],[0,1,1],12,c,0,big*1.75-.1);mast(c,0,big*1.75+.7,2.2,0)
    spin(b,math.radians(60*i))
# ---- C: closest to DS9: two rings, a docking ring and great curved arms, but a hauler's stacked decks, drums and engines are its core
def crown():
    turned([(-8.6,.6),(-8.2,1.6),(-6.4,2.0),(-6.1,3.0),(-4.2,3.5),(-3.8,5.2),(-1.6,6.0),(1.4,6.0),(1.8,5.2),(2.4,5.0)],[1,0,1,0,1,0,0,1,1],48)
    for r,a,b,n,w,d in((5.95,-1.3,1.1,34,.42,.5),(5.0,-3.6,-1.9,24,.5,.6),(3.4,-6,-4.4,16,.4,.5)):studs(r,a,b,n,w,d,lit=.7)
    box(-4.4,3.6,-3.4,3.4,2.2,4.4,.5,d=8,c=.5,sides='xyYXZ');box(-3.6,1.4,-2.4,2.4,4.2,6.2,.45,d=7,c=.4,sides='xyYXZ');brow(5.4,0,3.6,1.1)
    for s in(1,-1):rows(-4,3.2,16,s*3.5,3.0,.13,s);drumtank(-2.6+.4*s,s*1.25,6.1,1.05,2.6+.7*s)
    drumtank(.6,0,6.1,.8,1.6);mast(-.8,2,6.1,4.5,.8);mast(1.1,-1.8,6.1,3.4,0)
    ring(10.4,1.5,1.0,n=48,win=3);ring(20,1.7,1.0,n=96,win=2);ring(22.2,.4,.35,n=96,deck=False,win=0,rib=4)
    for i in range(4):
        t=pi/2*i;spoke(t,5.6,18.5,1.2,.6)
        pylon(t,[(20.8,.5),(27.5,4),(26,14),(12.5,18.5)],2.3,.8,1.5,.55,22);pylon(t,[(20.8,-.4),(25.5,-2),(26,-6.5),(21,-10.5)],2.0,.7,1.3,.5,14)
        o=pi/4+pi/2*i;c,s_=math.cos(o),math.sin(o);b=lambda:(box(-1.4,2.4,-2.1,2.1,-1.0,1.1,.4,d=6,c=.3),hangar(2.5,0,.05,1.5,.6,1.0));moved(b,lambda X,Y,Z:((20.6+X)*c-Y*s_,(20.6+X)*s_+Y*c,Z))
    box(-7,5,-3.4,3.4,-5.4,-2.8,.5,d=8,c=.5)
    for y in(-2.2,0,2.2):bell(-7.2,y,-4.2,1.0)
    for s in(1,-1):engine(-10,1,s*5.0,-4.6,1.2,1.4,1.2)
# ---- D: a hauler whose bow opens like a hand: a half ring and six pylons reach forward round the bay the ships leave from
def claw():
    z=hauler(-24,8,6.6,-3.2,3,((.06,.74,.75,.6),(.12,.5,.5,.45)));hauler(4,12,8.4,-2.2,2,((.1,.8,.6,.3),),False);hangar(12.3,0,0,3.4,1.5,2.2);brow(10.5,0,5.2,1.2)
    for y in(-4.6,0,4.6):bell(-24.2,y,.6,1.9);bell(-24.2,y*.6,-3.2,1.2)
    for s in(1,-1):engine(-30,-12,s*9.4,0,2.2,2.5,2.1);box(-22,-14,*sorted((s*6.2,s*7.8)),-1.2,1.2,.5,d=6)
    # the half ring stands upright and open in front of the bow; the pylons grow from it and bend inwards
    R=12.5;moved(lambda:ring(R,1.5,1.6,n=72,win=2),lambda X,Y,Z:(9+Z,-Y,X))
    for i in range(6):
        t=math.radians(30+60*i);c,s=math.cos(t),math.sin(t)
        moved(lambda:spoke(0,5.,R-1.3,1.0,.7),lambda X,Y,Z:(9+Z,X*s-Y*c,X*c+Y*s))
        moved(lambda:pylon(0,[(R+.4,1.2),(R+6.5,5),(R+4.5,15),(R-6.5,21)],2.1,.7,1.4,.5,20),lambda X,Y,Z:(9+Z,X*s-Y*c,X*c+Y*s))
    for x,y,q,h in((-16,2.2,1.6,3),(-16,-2.2,1.6,2.4),(-10.5,0,1.9,3.4)):drumtank(x,y,z-.1,q,h)
    for x,y,h,d in((-3,3,4,1.0),(0,-3,3,0),(-6,3.4,3.4,0)):mast(x,y,z-2.6,h+2,d)
# ---- E: a long spine as an axle with two upright wheels on it; pylons run along the ship from wheel to wheel like the staves of a cage
def axle():
    hauler(8,24,5.2,-2.6,2.4,((.1,.72,.75,.5),(.15,.5,.5,.4)));hangar(24.2,0,-.2,2.7,1.3);brow(22.5,0,4.6,1.1)
    box(-25,-14,-5.6,5.6,-4,4,.65,d=9,c=1.1);box(-22,-15,-3.6,3.6,3.8,6,.5,d=7,c=.5,sides='xyYXZ');bell(-25.2,0,0,2.7,28)
    for i in range(6):t=2*pi*i/6;bell(-25,4.3*math.cos(t),3.1*math.sin(t),1.15)
    truss(-14,8,16,[(2.2,2.2),(-2.2,2.2),(-2.2,-2.2),(2.2,-2.2)],.2);solid(cone((-14.2,0,0),[(0,1.5),(22.6,1.5)],18,0,0),0);pipes(-14,8,[(1.7,1.8,.2),(-1.6,1.8,.15),(0,2.3,.12),(1.9,-1.3,.16),(-1.9,-1.4,.2)])
    for x in(-10.5,-6,-1.5,3): # cargo on the axle
        for y,z in((3.6,0),(-3.6,0),(0,3.7),(0,-3.7)):
            if R_.random()<.85:box(x-1.7,x+1.7,y-1.25,y+1.25,z-1.3,z+1.3,.45,(.05,.35),6,.3);rows(x-1.4,x+1.4,6,y+(1.3 if y>=0 else -1.3),z,.13,1 if y>=0 else -1)
    for x,R in((-11.5,13.),(9.5,13.)):
        moved(lambda:ring(R,1.4,1.3,n=72,win=2),lambda X,Y,Z:(x+Z,-Y,X))
        for i in range(6):t=math.radians(60*i);c,s=math.cos(t),math.sin(t);moved(lambda:spoke(0,2.4 if x<0 else 4.6,R-1.2,.9,.6),lambda X,Y,Z:(x+Z,X*s-Y*c,X*c+Y*s))
    for i in range(6): # the staves: long blades that bow out from wheel to wheel; every other one goes on as a horn round the bow
        t=math.radians(30+60*i);c,s=math.cos(t),math.sin(t);f=lambda X,Y,Z:(-11.5+Z,X*s-Y*c,X*c+Y*s)
        moved(lambda:pylon(0,[(13.6,.6),(18.5,6),(18.5,15),(13.6,20.4)],1.3,1.05,1.,.9,16,False),f)
        if i%2==0:moved(lambda:pylon(0,[(14,1),(19,3),(18.5,12),(8.5,18)],1.8,.7,1.2,.45,16),lambda X,Y,Z:(9.5+Z,X*s-Y*c,X*c+Y*s))
# ---- F: a crescent: three quarters of a huge ring built like a hauler, engines on its horns, the core held in the middle by bridges
def crescent():
    R=19.;a0,a1=math.radians(-132),math.radians(132);ring(R,3.4,1.5,a0,a1,72,win=3,mn=.6,hh=(.08,.6));ring(R-.3,2.1,.7,a0+.06,a1-.06,68,win=1,z=1.9,mn=.5,hh=(.06,.55));ring(R-.3,1.9,.6,a0+.1,a1-.1,66,win=1,z=-1.8,mn=.6);ring(R+4.1,.4,.4,a0,a1,72,False,0,rib=3)
    for s in(1,-1):
        c,q=R*math.cos(a1),s*R*math.sin(a1);box(c-6,c+1.5,q-3.4,q+3.4,-2.2,2.4,.6,d=8,c=.8);box(c-5,c,q-2.2,q+2.2,2.2,4.2,.5,d=6,c=.5,sides='xyYXZ')
        for y,z,r in((-1.7,-.2,1.5),(1.7,-.2,1.5)):bell(c-6,q+y,z,r)
        engine(c-8,c+2,q+s*5.6,.2,1.5,1.8,1.6)
    for a in(-100,-50,0,50,100):spoke(math.radians(a),5.4,R-3.2,1.0,.6)
    turned([(-7,.6),(-6.6,1.6),(-4.4,2.0),(-4.1,3.4),(-2.6,4.2),(-2.2,5.4),(-.8,5.8),(1.2,5.8),(1.6,5.0),(3.2,4.4),(3.6,3.0),(5.0,2.6),(5.3,3.3),(6.0,3.3),(6.3,1.8),(7.2,1.4)],[1,0,1,0,1,0,0,0,1,0,1,0,1,1,1],48)
    for r,a,b,n,w,d in((5.75,-.6,1.0,30,.42,.5),(4.7,1.7,3.0,22,.42,.6),(2.8,3.7,4.9,16,.4,.5),(4.6,-2.5,-1,22,.5,.6),(3.2,5.35,5.95,24,.26,.25)):studs(r,a,b,n,w,d,lit=.7)
    for a in(-116,-74,0,74,116):
        for s in(1,-1):pylon(math.radians(a),[(R+2.4,s*.8),(R+7.5,s*2.6),(R+7,s*8),(R+.5,s*(12 if s>0 else 9))],2.0,.7,1.3,.5,16)
    def prow():hangar(3.5,0,0,1.7,.75,1.2)
    for a in(-26,26):t=math.radians(a);moved(prow,lambda X,Y,Z,c=math.cos(t),s=math.sin(t):((R+X)*c-Y*s,(R+X)*s+Y*c,Z))
    brow(R+3.4,0,4.4,1.0)
    for a,h,d in((-70,4,1.),(-20,3,0),(30,4.4,.8),(75,3,0)):t=math.radians(a);mast(R*math.cos(t),R*math.sin(t),2.4,h,d)
def shifted(fn):
    def f():
        fn()
        for i in range(len(VS)):VS[i]=(VS[i][0]+CX,VS[i][1],VS[i][2])
    return f
M.PAL.update(**{k:[.37,.36,.31,.43,.39,.29,.42,.22,.12,.33,.30,.27] for k in 'GHI'});M.PAL.update(A=[.40,.39,.36,.30,.30,.30,.44,.31,.16,.36,.29,.22],B=[.37,.36,.31,.43,.39,.29,.42,.22,.12,.33,.30,.27],C=[.33,.29,.27,.26,.24,.25,.42,.38,.33,.42,.30,.19],D=[.30,.31,.33,.41,.40,.38,.45,.26,.10,.38,.27,.18],E=[.43,.42,.40,.31,.30,.29,.40,.18,.11,.31,.28,.27],F=[.34,.31,.30,.28,.25,.25,.45,.40,.33,.46,.33,.20])
M.ship=shifted(dict(A=ringed,B=wheel,C=crown,D=claw,E=axle,F=crescent,G=lambda:wheel(towers),H=lambda:wheel(booms),I=lambda:wheel(tanks))[OPT])
M.CAMS=(('a',(78,-62,30),(20,0,0),34),('c',(-44,-52,34),(18,0,0),34))
if __name__=='__main__':M.main()
