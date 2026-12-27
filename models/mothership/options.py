"""Five more motherships to pick from (A is mothership.py's own). All of them keep the armoured barrel with its mouth and way out, so that the opening's shots fit each of them.
python3 options.py pack <js file> [blend] opt=B      B refinery tow, C twin hulls, D ram, E manta, F spine; `look` and `lite` as in mothership.py"""
import mothership as M
from mothership import *
def moved(fn,f): # builds something, then puts every point through f
    o=len(VS);fn()
    for i in range(o,len(VS)):VS[i]=f(*VS[i])
def put(fn,x=0,y=0,z=0,k=1.,x0=0):moved(fn,lambda X,Y,Z:(x+(X-x0)*k,y+Y*k,z+Z*k))
def church(x,y,z,k):put(nave,x,y,z,k,37.) # its west front stands at x
def bell(x,y,z,r,n=20): # an engine's bell that looks back
    solid(cone((x,y,z),[(-.6*r,r*.62),(.1*r,r*.62),(.12*r,r*.5),(.35*r,r*.55),(1.05*r,r*.97),(1.35*r,r*1.04),(1.4*r,r*1.04),(1.36*r,r*.95),(.9*r,r*.72),(.3*r,r*.3),(.3*r,.01)],n,1,0,-1),[0,1,2,0,0,1,1,2,2,2],False,False)
    for t in(.55,.8,1.05):solid(cone((x,y,z),[(t*r-.05,r*(.55+.42*(t-.35)/.7)),(t*r-.05,r*(.63+.42*(t-.35)/.7)),(t*r+.05,r*(.65+.42*(t-.35)/.7)),(t*r+.05,r*(.57+.42*(t-.35)/.7))],n,1,0,-1),1,False,False)
def box(x0,x1,y0,y1,z0,z1,mn=.6,hh=(.06,.45),d=7,c=.5,sides='xyzXYZ'): # a hull block with bevelled long edges, clad on the sides asked for
    y,z=(y0+y1)/2,(z0+z1)/2;w=(y1-y0)/2;moved(lambda:core(x0,x1,w,z0-z,z1-z,c),lambda X,Y,Z:(X,Y+y,Z+z));e=c+.05
    if 'Y' in sides:clad(x0+.12,x1-.12,z0+e,z1-e,y1,1,1,d,mn,hh)
    if 'y' in sides:clad(x0+.12,x1-.12,z0+e,z1-e,y0,1,-1,d,mn,hh)
    if 'Z' in sides:clad(x0+.12,x1-.12,y0+e,y1-e,z1,2,1,d,mn*1.2,hh)
    if 'z' in sides:clad(x0+.12,x1-.12,y0+e,y1-e,z0,2,-1,d,mn*1.3,hh)
    if 'X' in sides:clad(y0+.2,y1-.2,z0+c*.6,z1-c*.6,x1,0,1,d-1,mn,hh)
    if 'x' in sides:clad(y0+.2,y1-.2,z0+c*.6,z1-c*.6,x0,0,-1,d-1,mn,hh)
def lancets(x0,x1,n,y,z,w,h,s): # a row of pointed windows on a long side
    for i in range(n):window((x0+(x1-x0)*(i+.5)/n,y+s*.1,z),w,h,1,s,4,.3)
def piers(x0,x1,n,s,y0,z0,h,y1,z1): # buttresses with a flying arch from each to the wall behind them
    for i in range(n):
        x=x0+(x1-x0)*i/(n-1);big=i%4==0;H=h*(1.35 if big else 1)
        blk(x-.17,x+.17,y0-.32,y0+.32,z0-.2,z0+H,1,.04,0,2,1,.9);solid(cone((x,y0,z0+H),[(-.05,.26),(.34,.22),(.36,.3),(.45,.3),(1.7 if big else 1.1,.01)],4,1),[0,1,1,5])
        Q=[(y0+(y1-y0)*u,z0+H*.7+(z1-z0-H*.7)*math.sin(u*pi/2)) for u in(0,.25,.5,.75,1)];add([(x+c,y,z+b) for y,z in Q for c,b in((-.09,.14),(.09,.14),(.09,-.22),(-.09,-.22))],[(4*t+q,4*t+(q+1)%4,4*t+4+(q+1)%4,4*t+4+q) for t in range(4) for q in range(4)],1)
def city(x0,x1,y0,y1,z,nx,ny,h0,h1,s=1,win=1): # a crowd of towers, tallest in the middle
    for i in range(nx):
        for j in range(ny):
            u,v=(i+R_.uniform(.25,.75))/nx,(j+R_.uniform(.25,.75))/ny;m=(1-abs(2*u-1))*.6+(1-abs(2*v-1))*.4;h=(h0+(h1-h0)*m**1.4)*R_.uniform(.75,1.2);w=min(1.9,.35+h*.13);spire(x0+(x1-x0)*u,y0+(y1-y0)*v,z,w,h,5 if R_.random()<.6 else 1,s,8 if w>1 else 4,w>.8,win if w>.7 else 0)
def pipes(x0,x1,L):
    for y,z,q in L:
        x=x0;p=[(x,y,z)]
        while x<x1:x+=R_.uniform(1.4,3.6);zz=z+R_.uniform(-.14,.14);p+=[(min(x,x1),y,p[-1][2]),(min(x+.16,x1+.2),y,zz)]
        tube(p,q,1,5)
def truss(x0,x1,n,L,q=.09): # girders: L = the corners of its section
    for y,z in L:tube([(x0,y,z),(x1,y,z)],q,1,5)
    for i in range(n):
        a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n
        for (y,z),(Y,Z) in zip(L,L[1:]+L[:1]):tube([(a,y,z),(b,Y,Z)] if i%2 else [(a,Y,Z),(b,y,z)],q*.6,1,4);tube([(a,y,z),(a,Y,Z)],q*.6,1,4)
def bridge(x,y,z): # an armoured brow with one band of windows
    blk(x-4.6,x,y-1.05,y+1.05,z-.85,z+.85,0,.25,0,0,1,.8);blk(x-1,x+.3,y-.65,y+.65,z-.4,z+.45,1,.1,0,0,1,.9)
    for q in range(9):window((x+.3,y-.55+q*.135,z+.05),.045,.22,0,1,4,.3)
    clad(x-4.4,x-.6,y-.75,y+.75,z+.8,2,1,5,.3,(.05,.4));tube([(x-3,y,z+.8),(x-3,y,z+3.6)],.05,1,5)
def engine(x0,x1,y,z,w,h,r): # a slung engine: a long clad block, intakes in front, a bell behind
    oc=lambda x,a,b:[(x,y+u*a,z+v*b) for u,v in((1,-.55),(1,.55),(.6,1),(-.6,1),(-1,.55),(-1,-.55),(-.6,-1),(.6,-1))]
    solid([oc(x0,w*.8,h*.8),oc(x0+.9,w,h),oc(x1-2,w,h),oc(x1,w*.7,h*.7)],[0,2,0])
    for s in(1,-1):clad(x0+1,x1-2.1,z-h*.5,z+h*.5,y+s*w,1,s,8,.6,(.06,.45));clad(x0+1,x1-2.1,y-w*.55,y+w*.55,z+s*h,2,s,7,.6,(.06,.45))
    for q in range(4):blk(x1-.3,x1+.6,y-w*.55,y+w*.55,z-h*.6+q*h*.31,z-h*.6+q*h*.31+h*.2,1,.08,0,0,1)
    for i in range(int((x1-x0-3)/2.4)+1):grid([oc(x0+1.2+i*2.4+d,w*e,h*e) for d,e in((-.16,.96),(-.14,1.08),(.14,1.08),(.16,.96))],1,True)
    bell(x0,y,z,r)
def hung(L):
    for x,y,z,w,h in L:spire(x,y,z,w,h,1,-1,pin=w>1.2)
def rigging(): # what lies on the barrel where it leaves the hull
    for a in(.45,-.45,1.15,-1.15,2.25,-2.25,2.75):
        for x,l in((30.4,2.2),(34.6,1.6)):
            w=R_.uniform(.4,.75);x+=R_.uniform(-.5,.9);at(a,x+l/2,lambda:(blk(x-.1,x+l+.1,-w-.08,w+.08,-.2,.13,2,.03,.1,2,1),clad(x,x+l,-w,w,.13,2,1,6,.2,(.04,.36))))
    for a in(.12,.85,-.85,1.62,-1.62,2.0,-2.0,2.5,-2.5):tube([P(24+i*13.6/12,a,.24+.03*(i%2)) for i in range(13)],R_.uniform(.06,.12),1,5)
    for x in(28.9,33.2,37.0):lathe([(x-.22,rad(x)-.1),(x-.20,rad(x)+.30),(x+.20,rad(x)+.30),(x+.22,rad(x)-.1)],1,40)
# ---- B: a blunt tug with the barrel as its nose tows a platform with four cathedral refineries
def tow():
    barrel(22);rigging();crown()
    box(13,29,-8.2,8.2,-3.2,1.6,d=9,c=.8);box(14,26,-6,6,1.4,4.4,d=8,c=.7,sides='xyYXZ');box(14.5,21,-4,4,4.2,6.6,c=.5,sides='xyYXZ');box(15,25,-5.6,5.6,-5.2,-3,c=.8,sides='xyYXz')
    for s in(1,-1):
        box(28.6,33,*sorted((s*5.3,s*7.8)),-1.9,1.2,.45,c=.4,d=6);piers(15,27.5,9,s,s*7.2,1.5,1.3,s*5.9,4.0);lancets(14.4,25.6,22,s*6.1,2.1,.13,1.3,s);lancets(15,20.6,12,s*4.1,4.8,.12,1.2,s);engine(10.5,19,s*9.2,-1.9,1.7,2.0,1.6)
    bridge(36.2,-6.9,-.2);church(24.5,0,4.2,.26);city(15,21,-3.4,3.4,6.4,4,3,1.4,4.2);hung([(17,2.6,-5,.9,2.4),(17.4,-2.4,-5,.9,2.9),(20.5,0,-5,1.4,4.2),(24,1.6,-5,.8,2.2)])
    # the neck
    truss(4.5,13.4,9,[(1.9,1.4),(-1.9,1.4),(-1.9,-1.8),(1.9,-1.8)],.16);solid(cone((4,0,-.2),[(0,1.1),(9.4,1.1)],14,0,0),0)
    for x in(6,8,10,12):solid(cone((x,0,-.2),[(-.25,1.1),(-.23,1.4),(.23,1.4),(.25,1.1)],14,1,0),1,False)
    pipes(4,13.6,[(1.3,1.6,.16),(-1.2,1.7,.12),(.5,1.75,.09),(2.2,-.4,.14),(-2.2,-.2,.14)])
    # the platform: a thick table, tanks slung below it
    box(-11,5.2,-12.6,12.6,-2.6,.4,.75,d=10,c=.7);box(-10,4,-9.5,9.5,-4.4,-2.4,.8,d=8,c=.7,sides='xyYXz')
    for x in(-8,-3,2):
        for y in(-6,-2,2,6):solid(cone((x,y,-5.0),[(-1.35*math.cos(t),max(.02,1.35*math.sin(t))) for t in np.linspace(.02,pi-.02,9)],16,0),0,False)
    for y in(-9.6,-4.8,0,4.8,9.6):bell(-11,y,-1.1,1.45)
    for s in(1,-1):lancets(-10.6,4.8,26,s*12.65,-1.6,.13,1.1,s)
    # the four refineries, each a round cathedral: tiers with windows, buttresses round its foot, a bronze dome, a lantern
    def tower(x,y,q,h):
        n=24;pf=[(-.3,q),(h*.30,q),(h*.31,q*1.08),(h*.34,q*1.08),(h*.35,q*.90),(h*.58,q*.88),(h*.59,q*.97),(h*.62,q*.97),(h*.63,q*.76),(h*.76,q*.74),(h*.77,q*.83),(h*.79,q*.83)]+[(h*.79+q*.78*math.sin(t),q*.78*math.cos(t)) for t in np.linspace(.05,1.25,6)]
        solid(cone((x,y,.3),pf,n,0),[0,1,1,1,0,1,1,1,0,1,1,1]+[5]*5);k=h*.79+q*.74+.3;spire(x,y,k-.1,q*.42,h*.46,5,1,8,True,1)
        for j in range(12):
            t=2*pi*(j+.5)/12;c,s=math.cos(t),math.sin(t);R=lambda X,Y,Z:(x+X*c-Y*s,y+X*s+Y*c,Z)
            def part():
                blk(q*1.02,q*1.28,-.17,.17,.2,h*.40,1,.04,0,2,1,.85);solid(cone((q*1.15,0,h*.40),[(-.05,.25),(.3,.2),(.32,.28),(.4,.28),(1.6,.01)],4,1),[0,1,1,5])
                Q=[(q*(1.15-.30*u),h*.36+h*.16*math.sin(u*pi/2)) for u in(0,.3,.6,1)];add([(X,b,Z+d) for X,Z in Q for b,d in((-.08,.13),(.08,.13),(.08,-.2),(-.08,-.2))],[(4*t_+e,4*t_+(e+1)%4,4*t_+4+(e+1)%4,4*t_+4+e) for t_ in range(3) for e in range(4)],1)
                solid(cone((q*.80,0,h*.79),[(0,.16),(.5,.13),(.52,.2),(.6,.2),(1.5,.01)],4,1),1)
            moved(part,R);t=2*pi*j/12;c2,s2=math.cos(t),math.sin(t)
            for zz,rr,w,hh in((h*.08,q*.985,.24,h*.2),(h*.40,q*.875,.2,h*.16),(h*.665,q*.735,.15,h*.08)):moved(lambda:window((rr,0,zz+.3),w,hh,0,1,4,.3),lambda X,Y,Z:(x+X*c2-Y*s2,y+X*s2+Y*c2,Z))
    T=[(-6.6,7.2,3.3,9.5),(-6.4,-7.0,3.5,11.5),(1.2,7.4,2.7,7.6),(1.0,-7.2,2.9,8.6)]
    for t in T:tower(*t)
    spire(-2.8,0,.3,2.6,15,5,1,8,True,3);city(-9.8,4.2,-3.2,3.2,.3,5,3,1.2,4)
    for (x,y,q,h),(X,Y,Q,H) in((T[0],T[1]),(T[2],T[3]),(T[0],T[2]),(T[1],T[3])):
        for z in(2.2,2.7,4.6):tube([(x,y,z),((x+X)/2,(y+Y)/2,z+.3),(X,Y,z)],.2 if z>4 else .1,1,6)
# ---- C: two long hulls side by side, the barrel hangs between them in arches
def twin():
    barrel(8);rigging();crown();solid(cone((-2,0,0),[(0,2.0),(1.2,3.0),(11,3.6)],28,0,0),0);bell(-2.2,0,0,2.1,28)
    for x in(0,2.5,5,7.5):solid(cone((x,0,0),[(-.3,3.2),(-.28,3.95),(.28,3.95),(.3,3.2)],28,1,0),1,False)
    for s in(1,-1):
        Y=s*7.7;iv,ov=sorted((Y-2.3,Y+2.3))
        box(-8,31,iv,ov,-3.6,2.6,.62,d=10,c=.7);box(-7,26,Y-1.7,Y+1.7,2.4,4.6,.55,d=9,c=.5,sides='xyYXZ');box(-5,24,Y-1.5,Y+1.5,-5.4,-3.4,.6,d=8,c=.6,sides='xyYXz')
        solid([[(x,Y+a*w,-.5+b*h) for a,b in((1,-.6),(1,.6),(.65,1),(-.65,1),(-1,.6),(-1,-.6),(-.65,-1),(.65,-1))] for x,w,h in((30.9,2.25,3.0),(34.5,1.8,2.5),(37.6,1.0,1.5),(38.0,.6,1.0))],[0,0,1]) # the bows
        for x in(32,33.5,35,36.4):w=2.3-(x-31)*.20;h=3.1-(x-31)*.24;grid([[(x+d,Y+a*w*e,-.5+b*h*e) for a,b in((1,-.6),(1,.6),(.65,1),(-.65,1),(-1,.6),(-1,-.6),(-.65,-1),(.65,-1))] for d,e in((-.12,.95),(-.1,1.07),(.1,1.07),(.12,.95))],1,True)
        for k in(iv,ov):
            o=1 if k>0 and k==ov or k<0 and k==ov else -1;lancets(-7,30,52,k+0*o,-1.9,.12,.95,o);lancets(-6.6,25.6,44,Y+o*1.72,2.9,.11,1.1,o)
        piers(-6,25,15,s,Y+s*2.0,2.5,1.0,Y+s*1.55,4.3);church(25.5,Y,4.4,.32);church(12.5,Y,4.4,.27);spire(28.6,Y,2.4,1.7,8.5,5,1,8,True,2);city(-6.8,2,Y-1.4,Y+1.4,4.4,5,2,1.4,5.2)
        bell(-8,Y,1.0,1.75);bell(-8,Y,-2.4,1.45);hung([(x,Y,-5.2,w,h) for x,w,h in((-2,.9,2.6),(4,1.4,4.6),(9,.9,2.6),(15,1.5,5.2),(21,.9,2.8))])
        pipes(-7,30,[(Y+s*2.55,-.4,.12),(Y+s*2.55,.1,.07),(Y+s*2.5,-2.9,.10)])
    # arches between the hulls, over and under the barrel, with towers on their crowns
    for i,x in enumerate((-4,2.5,9,15.5,22,28)):
        for u in(1,-1):
            Q=arch(5.5,.6,1.6,7,.9);Q=[(y,z*.95) for y,z in Q];grid([[(x+d,y*e,u*(z*e+.5)) for y,z in Q] for d,e in((-.5,.98),(-.45,1.1),(.45,1.1),(.5,.98),(.5,.9),(-.5,.9),(-.5,.98))],[1,0,1,1,2,1])
        spire(x,0,6.0,1.1 if i%2 else 1.6,4.5 if i%2 else 7.2,5,1,8,True,1);spire(x,0,-6.2,.9,3.4 if i%2 else 5,1,-1,pin=False)
        blk(x-.9,x+.9,-5.6,5.6,-.5,.5,0,.1,0,2,1);clad(-5.4,5.4,-.4,.4,x+.9,0,1,5,.4,(.05,.3))
    bridge(37.2,-3.9-2.6,2.7)
# ---- D: tall and narrow, a stepped cathedral castle over the stern, ram blades above and below the mouth, a gallery of great arches down each side
def ram():
    barrel(24);rigging();crown()
    box(-8,28,-5.6,5.6,-3.2,3.2,.65,d=10,c=.6);box(-8,26,-4.5,4.5,3,6.6,.6,d=9,c=.6,sides='xyYXZ');box(-8,14,-3.8,3.8,6.4,10,.55,d=8,c=.6,sides='xyYXZ');box(-7.5,5,-3,3,9.8,13,.5,d=7,c=.5,sides='xyYXZ')
    box(-7,27,-4.3,4.3,-6.6,-3,.6,d=9,c=.7,sides='xyYXz');box(-3,23,-2.6,2.6,-9.2,-6.4,.6,d=8,c=.7,sides='xyYXz')
    def blade(u,x0,x1,z0,z1,zt): # a ploughshare of plates, sharp in front
        n=7
        for i in range(n):
            a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n-.12;w=lambda x:.18+1.9*(1-((x-x0)/(x1-x0))**1.6);t=lambda x:z1+(zt-z1)*((x-x0)/(x1-x0))**2
            solid([[(x,w(x)*e,u*z0),(x,w(x)*e,u*(z0+(t(x)-z0)*.7)),(x,.12,u*t(x)),(x,-.12,u*t(x)),(x,-w(x)*e,u*(z0+(t(x)-z0)*.7)),(x,-w(x)*e,u*z0)] for x,e in((a,.94),(a+.12,1.),(b-.12,1.),(b,.94))],[1,0 if i%3 else 1,1]);solid(cone((a+.7,0,u*(t(a+.7)-.1)),[(-.1,.16),(.5,.13),(.52,.2),(.6,.2),(1.5,.01)],4,1,2,u),1)
    blade(1,24,41.5,4.75,8.6,6.0);blade(-1,22,43,4.55,10.4,5.6)
    for s in(1,-1): # the gallery
        for i in range(13):
            x=-6+i*2.5;o=arch(.92,-2.3,.5,5,1.4);Y=s*5.65
            grid([[(x+a*e,Y+s*d,z*f) for a,z in o] for d,e,f in((-.1,1,1),(.75,1,1),(.8,1.22,1.12),(.1,1.25,1.14))],1);add([(x+a,Y+s*.08,z) for a,z in o],[tuple(range(len(o)))],4 if i%3 else 2);FS_fix(0,1,s)
            blk(x+1.05,x+1.45,*sorted((s*5.5,s*6.7)),-2.6,3.6,0,.08,0,1,s,.95);solid(cone((x+1.25,s*6.2,3.5),[(-.1,.34),(.7,.28),(.72,.38),(.85,.38),(2.6,.01)],4,1),[0,1,1,5])
            for q in(-.45,0,.45):blk(x+q-.09,x+q+.09,*sorted((s*5.7,s*6.05)),-2.3,.9,1,.02,0,1,s)
        lancets(-7,25.4,48,s*4.55,3.9,.14,1.7,s);lancets(-7,13.4,30,s*3.85,7.2,.13,1.8,s);lancets(-6.8,4.4,18,s*3.05,10.5,.12,1.6,s);piers(-6,24,13,s,s*5.1,3.1,1.3,s*4.45,6.0);piers(-6,12,8,s,s*4.2,6.5,1.2,s*3.75,9.4);lancets(-6,26,40,s*4.35,-5.4,.12,1.1,s)
        box(27.6,32,*sorted((s*4.7,s*6.3)),-2.4,2.4,.45,c=.4,d=6);engine(-8.5,3,s*7.6,-3.8,1.7,2.0,1.6);pipes(-7,26,[(s*4.65,-3.7,.12),(s*4.65,-6.0,.08)])
    church(5.6,0,12.8,.42);church(25.4,0,6.4,.36);spire(-5.6,2.1,12.8,1.9,11,5,1,8,True,2);spire(-5.6,-2.1,12.8,1.9,11,5,1,8,True,2);spire(-2.4,0,12.8,2.2,14.5,5,1,8,True,3);city(6,13.4,-3.3,3.3,9.8,4,3,1.6,4.4)
    for y,z,q in((-3,0,1.5),(0,0,1.5),(3,0,1.5),(-1.9,-4.6,1.3),(1.9,-4.6,1.3),(-2.2,4.8,1.2),(2.2,4.8,1.2),(0,8.2,1.4)):bell(-8,y,z,q)
    hung([(1,0,-9,1.5,4.5),(6,1.4,-9,.9,2.8),(6.4,-1.4,-9,.9,3.2),(11,0,-9,1.8,6),(16,0,-9,1.0,3)]);bridge(35.4,-6.2,-.2)
# ---- E: a broad flat ray over the barrel, freighter machinery on its back, the cathedral hangs upside down from its belly
def manta():
    barrel(20);rigging();crown();T=[(-10,5),(-8,13),(2,15.5),(12,14.5),(24,8.2),(28,5.2)]
    def slab(z0,z1,e,m):
        p=[(x*1.,y*e) for x,y in T];p=p+[(x,-y) for x,y in p[::-1]];solid([[(x,y,z) for x,y in p] for z in(z0,z1)],m)
    slab(3.4,5.4,1.,0);slab(3.0,3.45,1.03,1);slab(5.35,5.6,.93,2);slab(2.2,3.1,.9,2)
    yy=lambda x:np.interp(x,[t[0] for t in T],[t[1] for t in T])
    for i in range(12): # machinery in strips that follow the outline
        x0=-9.6+i*3.05;x1=x0+2.95;w=min(yy(x0),yy(x1))*.92;clad(x0,x1,-w,w,5.6,2,1,7,.7,(.06,.6));clad(x0,min(x1,27),-w*.93,w*.93,2.2,2,-1,6,.8,(.06,.5))
        for s in(1,-1):
            for q in range(4):
                x=x0+.3+q*.7;y=yy(x)
                if x<27:blk(x-.05,x+.5,*sorted((s*(y-.7),s*(y+.12))),3.55+.2*(q%2),5.2,1 if q%3==0 else 0,.05,0,1,s);window((x+.62,s*(yy(x+.62)+.02),3.9),.09,.95,1,s,4,.3)
    box(-7,20,-5.6,5.6,5.5,7.4,.6,d=9,c=.5,sides='xyYXZ');box(-5,13,-3.6,3.6,7.2,9,.55,d=8,c=.5,sides='xyYXZ');box(3,29,-5.4,5.4,-3.4,3.2,.6,d=9,c=.7);box(5,24,-3.6,3.6,-5.2,-3.2,.6,d=8,c=.7,sides='xyYXz')
    for s in(1,-1):
        engine(-11,2,s*11.6,1.2,1.8,1.9,1.7);engine(-10.4,-1,s*7.4,1.0,1.4,1.6,1.4);lancets(3.6,28.4,34,s*5.45,-1.6,.14,1.4,s);lancets(-6.6,19.6,34,s*5.65,5.9,.11,1.0,s)
        for x,y,q,h in((-5,8.5,1.1,2.6),(1,10,1.3,3.2),(7.5,9.6,1.1,2.4),(13.5,8.6,.9,2.2)):drum(x,s*y,5.5,q,h,h*.9)
        for x in(6,11,16,21):tube([(x,s*5.2,-1),(x,s*8.2,.4),(x,s*8.6,2.4)],.3,1,6);tube([(x+.6,s*5.2,-1.3),(x+.6,s*8.6,.2),(x+.6,s*9.1,2.4)],.12,1,5)
    church(19,0,7.2,.30);city(-4.6,6,-3.2,3.2,8.8,4,3,1.6,4.6);bridge(33,-6.6,3.2)
    # what hangs below: a whole town of towers, the greatest far back
    spire(-2,0,2.2,3.4,19,5,-1,8,True);spire(4.5,3.2,2.2,2.2,12.5,5,-1,8,True);spire(4.2,-3.4,2.2,2.2,13.6,5,-1,8,True);spire(-6.4,2.8,2.2,1.9,10.5,5,-1,8,True);spire(-6.2,-3,2.2,1.9,11.2,5,-1,8,True);city(-9,2.4,-6,6,2.3,6,5,2.2,8,-1);city(2.6,20,6.6,11,2.3,8,2,1.4,4.6,-1);city(2.6,20,-11,-6.6,2.3,8,2,1.4,4.6,-1);hung([(9,0,-5,1.7,6.6),(13,1.8,-5,1,3),(13.4,-1.8,-5,1,3.4),(17.5,0,-5,1.3,4.4),(21.6,0,-5,.9,2.8)])
    for y in(-3.6,0,3.6):bell(-10,y,4.3,1.0)
# ---- F: a long bare spine with cargo clamped to it, held in seven gothic ribs
def spine():
    barrel(22);rigging();crown();box(20.5,30,-6.6,6.6,-3.2,3.2,.6,d=9,c=.8);box(21.5,27.5,-4.8,4.8,3,5.4,.55,d=7,c=.6,sides='xyYXZ');box(21.5,27.5,-4.6,4.6,-5,-3,.6,d=7,c=.6,sides='xyYXz')
    for s in(1,-1):lancets(21,29.6,16,s*6.65,-1.2,.15,1.5,s);lancets(21.8,27.2,10,s*4.85,3.5,.12,1.2,s);box(29.7,33.4,*sorted((s*4.7,s*6.5)),-1.6,1.4,.45,c=.35,d=5)
    church(27.6,0,5.2,.24);bridge(37,-6.4,-.4);hung([(23,0,-4.8,1.3,4.6),(25.8,1.8,-4.8,.8,2.4),(25.6,-1.8,-4.8,.8,2.8)])
    truss(-4.5,20.6,22,[(2.0,2.0),(-2.0,2.0),(-2.0,-2.0),(2.0,-2.0)],.2);solid(cone((-5,0,0),[(0,1.25),(26,1.25)],16,0,0),0);pipes(-4,20.4,[(1.5,1.6,.2),(-1.4,1.7,.15),(0,2.2,.12),(1.7,-1.2,.16),(-1.7,-1.3,.2)])
    X=[-3.4,.6,4.6,8.6,12.6,16.6,20.2]
    for i,x in enumerate(X): # the ribs: pointed hoops in steps, a tower on the point, a root below
        Q=arch(7.2,-3.8,0,8,1.25);Q=Q+[(-5.6,-6.0),(-2.2,-7.4),(2.2,-7.4),(5.6,-6.0)]
        grid([[(x+d,y*e,z*e) for y,z in Q] for d,e in((-.26,.97),(-.22,1.05),(-.10,1.05),(-.08,1.11),(.08,1.11),(.10,1.05),(.22,1.05),(.26,.97),(.26,.90),(-.26,.90),(-.26,.97))],[1,0,1,1,1,0,1,1,2,1],True)
        top=max(z for _,z in Q);spire(x,0,top-.2,1.5 if i%2==0 else 1.0,7.5 if i%2==0 else 4.6,5,1,8,True,1);spire(x,0,-7.6,.9,4.4 if i%2==0 else 2.6,1,-1,pin=False)
        for s in(1,-1):
            spire(x,s*7.7,-.6,.8,4.4,5,1,4,True,1);tube([(x,s*2,1.6),(x,s*6.6,3.0)],.2,1,6);tube([(x,s*2,-1.6),(x,s*5.6,-5.2)],.2,1,6)
            for t in range(5):solid(cone((x,s*(6.95-t*1.15),1.6+t*1.75-(t*t)*.06),[(-.1,.16),(.5,.12),(.52,.19),(.6,.19),(1.3,.01)],4,1),1)
        for q in(.3,.55,.8):rose(x+.30,0,top*.80,.55,0,1) if q==.3 else None
    for a,b in zip(X,X[1:]): # cargo: every bay holds other things, some hold nothing
        x0,x1=a+.55,b-.55
        for s in(1,-1):
            for z0,z1,w in((.5,4.2,3.4),(-4.6,-.4,3.6)):
                k=R_.random();y0,y1=sorted((s*2.35,s*(2.35+w*R_.uniform(.8,1.05))))
                if k<.10:continue
                if k<.66:box(x0,x1,y0,y1,z0,z1,.5,(.05,.4),6,.35);lancets(x0+.2,x1-.2,5,y1 if s>0 else y0,z0+.9,.1,.8,s)
                elif k<.84:
                    for q in(.28,.74):solid(cone((x0+(x1-x0)*q,(y0+y1)/2,(z0+z1)/2),[(-1.75*math.cos(t),max(.02,.78*math.sin(t)**.6)) for t in np.linspace(.02,pi-.02,9)],14,0),0,False)
                else:
                    for q in(.25,.75):solid(cone((x0,(y0+y1)/2,z0+(z1-z0)*q),[(0,.5),(.2,.85),(x1-x0-.2,.85),(x1-x0,.5)],14,0,0),[1,0,1])
        if R_.random()<.8:box(x0,x1,-1.7,1.7,2.5,2.5+R_.uniform(1.2,2.6),.5,(.05,.4),6,.3)
        if R_.random()<.8:box(x0,x1,-1.7,1.7,-2.5-R_.uniform(1.2,2.4),-2.5,.5,(.05,.4),6,.3)
    box(-9,-4.2,-7.4,7.4,-5,4.4,.65,d=9,c=1.);box(-8.6,-4.8,-4.6,4.6,4.2,7,.6,d=7,c=.6,sides='xyYXZ');city(-8.4,-4.8,-4,4,6.8,2,4,2,6.5)
    bell(-9,0,-.3,2.5,28)
    for j in range(8):t=2*pi*(j+.5)/8;bell(-9,5.1*math.cos(t),-.3+3.7*math.sin(t),1.25)
M.PAL.update(B=[.30,.31,.26,.38,.33,.22,.42,.24,.13,.42,.40,.33],C=[.34,.36,.38,.25,.27,.30,.47,.45,.40,.46,.44,.39],D=[.23,.235,.25,.30,.28,.26,.30,.10,.08,.44,.37,.25],E=[.45,.41,.33,.36,.33,.28,.26,.30,.31,.48,.44,.36],F=[.31,.315,.32,.46,.34,.12,.35,.17,.11,.41,.39,.35])
M.ship=dict(A=M.ship,B=tow,C=twin,D=ram,E=manta,F=spine).get(OPT,M.ship)
if __name__=='__main__':M.main()
