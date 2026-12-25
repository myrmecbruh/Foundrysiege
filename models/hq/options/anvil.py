# Three looks (A, B, C) of the Anvil, the pod with the workbench, and of the Hammer that carries it as the middle of its hull.
# usage: python3 anvil.py <out folder> <letters> <views: ground,tail,fly,bare> <samples> <width>
from ships import *
LOCK=6.6 # top of the four lugs the Hammer's clamps close on, at x +-4.2, y +-2.1; the guns stand between its girders
def lugs(s,z0):
    s.box((3.75,4.65),(1.7,2.5),(z0,LOCK-.25),'dark',bev=.07,mirror='xy');s.box((3.95,4.45),(1.85,2.35),(LOCK-.3,LOCK),'metal',mirror='xy');s.cyl((4.2,1.6,LOCK-.42),(4.2,2.6,LOCK-.42),.13,'metal',n=14,mirror='xy')
# ---- A: the payload box: slanted ends in a heavy frame, a foot folded out at each corner ----
def A(s):
    P=[(-5.0,.35),(-5.95,1.75),(-5.95,4.35),(-4.85,6.0),(4.85,6.0),(5.95,4.35),(5.95,1.75),(5.0,.35)]
    s.prism(P,'y',-4.1,4.1,'main',cut=True,panel=(.17,.06,'second'),bev=.03)
    for q in(1,-1):
        for y,w in((4.12,.3),(1.95,.22)):s.rib([(x,q*y,z) for x,z in P+P[:1]],w,.26,'pale',up=(0,1,0),cut=True)
        s.beam((-5.0,q*4.13,6.0),(5.0,q*4.13,6.0),.34,.34,'pale',cut=True);s.beam((-4.9,q*4.1,4.55),(4.9,q*4.1,4.55),.2,.3,'dark',cut=True)
        for x in(-5.3,5.3):
            d=1 if x>0 else -1;s.greeb((x*1.105,q*3.7,4.1),(x*1.105,q*2.3,4.1),(x*1.105,q*2.3,2.2),(x*1.105,q*3.7,2.2),(d,0,0),int(x*10+q*7+90),4,size=(.16,.42))
            s.beam((x*.95,q*3.7,1.7),(x*1.02,q*4.75,1.3),.6,.5,'dark',cut=True);s.ram((x*1.02,q*4.75,1.7),(x*1.02,q*4.75,.4),.22);s.foot((x*1.02,q*4.75,0),.66)
        for x in(-4.35,4.35):s.greeb((x-.65,q*4.1,4.0),(x+.65,q*4.1,4.0),(x+.65,q*4.1,2.0),(x-.65,q*4.1,2.0),(0,q,0),int(x*3+q+140),4,size=(.14,.36))
        s.greeb((-4.4,q*4.1,5.75),(4.4,q*4.1,5.75),(4.4,q*4.1,4.8),(-4.4,q*4.1,4.8),(0,q,0),150+q,9,size=(.15,.36))
        s.slats((-1.3,1.3),(q*2.9-.6,q*2.9+.6),(5.98,6.16),9);s.greeb((-4.6,q*2.3,6.02),(-1.6,q*2.3,6.02),(-1.6,q*3.8,6.02),(-4.6,q*3.8,6.02),(0,0,1),81+q,6);s.greeb((1.6,q*2.3,6.02),(4.6,q*2.3,6.02),(4.6,q*3.8,6.02),(1.6,q*3.8,6.02),(0,0,1),91+q,6)
        for z in(1.75,4.35):s.rivets((5.98,q*.3,z),(5.98,q*3.8,z));s.rivets((-5.98,q*.3,z),(-5.98,q*3.8,z))
        s.lamp((5.95,q*1.35,2.1),(1,0,0),.17)
    s.panes((5.0,-1.75,5.85),(5.0,1.75,5.85),(5.88,1.75,4.52),(5.88,-1.75,4.52),3,(1.65,0,1.1));s.box((5.8,6.08),(-.95,.95),(2.35,4.15),'pale',panel=(.13,.05,'second'));s.box((-4.7,4.7),(-1.3,1.3),(5.95,6.12),'pale',panel=(.13,.04,'main'))
    lugs(s,6.0);s.gunring(6.45,6.05,r=1.05);return 6.47
# ---- B: the capsule: a round drop pod on its heat shield ----
def B(s):
    prof=[(5.0,.3),(5.75,.45),(5.95,.8),(5.95,1.35),(5.78,2.9),(5.62,4.6),(5.2,5.35),(4.3,5.85)];s.lathe([(4.2,.12)]+[(r-.08,z) for r,z in prof]+[(4.2,5.9),(0,5.9)],(0,0,0),(0,0,1),'second',n=64,cut=True)
    s.staves([(5.0,.28),(5.68,.43),(5.88,.78),(5.88,1.3)],(0,0,0),(0,0,1),24,'dark',gap=.02,cut=True)
    s.staves([(5.86,1.45),(5.78,2.2),(5.72,2.85)],(0,0,0),(0,0,1),16,'main',cut=True);s.staves([(5.7,3.0),(5.63,3.8),(5.55,4.5)],(0,0,0),(0,0,1),16,'pale',start=pi/16,cut=True)
    s.staves([(5.52,4.68),(5.32,5.08),(5.1,5.38),(4.35,5.8)],(0,0,0),(0,0,1),12,'main',cut=True);s.ring(3.95,.42,.4,(0,0,5.95),(0,0,1),'pale',n=56)
    for i in range(-2,3):
        t=i*.2;r=5.78;P=[(r*cos(t+d),r*sin(t+d),z) for z,d in((4.35,-.075),(4.35,.075),(3.2,.075),(3.2,-.075))];s.window(P,(cos(t),sin(t),.08),.1)
    for a in(36,144,216,324):
        t=math.radians(a);c,k=cos(t),sin(t);q=lambda r,z:(r*c,r*k,z)
        s.beam(q(5.4,3.5),q(6.45,2.1),.85,.5,'pale',panel=(.1,.04,'main'));s.beam(q(5.6,1.9),q(6.4,2.0),.5,.35,'dark');s.ram(q(6.4,2.25),q(6.4,.4),.24);s.foot(q(6.4,0),.62)
    for i in range(12):  # spent braking rockets round the shoulder
        t=2*pi*(i+.5)/12;s.bell((4.95*cos(t),4.95*sin(t),5.62),(cos(t)*.75,sin(t)*.75,.62),.24,.42,throat=.5)
    for q in(1,-1):s.greeb((-3.0,q*2.4,5.9),(3.0,q*2.4,5.9),(2.4,q*3.4,5.9),(-2.4,q*3.4,5.9),(0,0,1),17+q,9,size=(.14,.38))
    for y in(-2.6,2.6):s.lathe([(0,-.04),(.55,-.03),(.6,.06),(.44,.13),(0,.15)],(-5.15,y,3.4),(-1,y*.42/2.6,.04),'dark',n=28)
    s.box((-3.6,3.6),(-1.3,1.3),(5.8,6.1),'pale',panel=(.13,.05,'main'));lugs(s,5.8);s.gunring(6.45,6.05,r=1.05);return 6.47
# ---- C: the jack fort: a low house between four towers that screw into the ground ----
def C(s):
    s.hull([(x,q*y,z) for x,y,z in((-4.5,4.05,.5),(-4.7,4.1,1.2),(-4.7,4.1,4.3),(-4.3,3.2,5.7),(4.3,3.2,5.7),(4.5,4.05,.5),(4.7,4.1,1.2),(4.7,4.1,4.3)) for q in(1,-1)],'main',cut=True,panel=(.16,.06,'second'),bev=.05)
    s.dome((4.75,0,2.55),(1,0,0),1.85,1.15);[s.hose([(4.6,q*2.4,4.2),(5.1,q*2.5,3.2),(5.2,q*2.3,1.6),(5.0,q*1.1,.75),(4.7,q*.3,.7)],.2) for q in(1,-1)]
    s.panes((4.42,-2.3,5.45),(4.42,2.3,5.45),(4.68,2.5,4.62),(4.68,-2.5,4.62),5,(.95,0,.3))
    for q in(1,-1):
        for x in(-4.72,4.72):s.rivets((x,q*3.9,1.25),(x,q*3.9,4.25));s.rivets((x*.985,q*.2,.75),(x*.985,q*3.8,.75))
        s.dome((-4.7,q*3.0,3.2),(-1,0,0),.85,.4)
    m={'mirror':'xy'};c=(5.25,4.85)
    s.lathe([(.5,.55),(.5,6.7),(.36,6.95),(0,6.95)],(*c,0),(0,0,1),'metal',n=28,**m)
    for i in range(9):s.ring(.47,.09,.09,(*c,1.0+i*.24),(0,0,1),'dark',n=24,**m)
    s.lathe([(.0,.02),(.95,.02),(.95,.16),(.62,.5),(.5,.8)],(*c,0),(0,0,1),'dark',n=10,smooth=False,**m)
    s.lathe([(.55,3.2),(.82,3.3),(.86,3.6),(.86,5.0),(.82,5.35),(.55,5.45)],(*c,0),(0,0,1),'pale',**m);s.ring(.83,.1,.2,(*c,3.75),(0,0,1),'dark',**m);s.ring(.83,.1,.2,(*c,4.9),(0,0,1),'dark',**m);s.ring(.5,.22,.3,(*c,5.55),(0,0,1),'dark',n=28,**m)
    s.beam((3.9,3.3,4.7),(4.9,4.5,4.6),.9,.8,'dark',cut=True,**m);s.beam((4.2,3.6,3.5),(4.9,4.5,3.6),.5,.4,'dark',cut=True,**m)
    for q in(1,-1):  # the drop shutters stand open as awnings
        for x0,x1 in((-3.3,-.06),(.06,3.3)):
            s.hull([(x,q*y,z) for x in(x0,x1) for y,z in((4.05,4.62),(4.05,4.8),(6.0,5.12),(6.0,5.27))],'main',panel=(.13,.04,'second'),bev=.03)
            for x in(x0+.35,x1-.35):s.ram((x,q*4.12,4.3),(x,q*5.4,5.02),.08)
        for x in(-2.4,0,2.4):s.greeb((x-.95,q*3.3,5.72-.12),(x+.95,q*3.3,5.72-.12),(x+.95,q*4.0,4.58),(x-.95,q*4.0,4.58),(0,q*.84,.54),int(x*2+q+60),3,size=(.12,.28))
    s.hull([(x,q*y,z) for x,y,z in((-4.6,2.7,5.55),(4.6,2.7,5.55),(-4.4,2.5,6.05),(4.4,2.5,6.05)) for q in(1,-1)],'pale',panel=(.14,.05,'main'),bev=.07)
    s.greeb((-4.72,1.8,4.2),(-4.72,-1.8,4.2),(-4.72,-1.8,2.0),(-4.72,1.8,2.0),(-1,0,0),71,7);[s.lamp((4.7,y,3.6),(1,0,0),.17) for y in(-3.0,3.0)]
    lugs(s,6.0);s.gunring(6.45,6.05,r=1.05);return 6.47
# ---- the Hammers, in the pod's own space: the Anvil is the middle of the ship. Free room: x +-6.35 below z 6.95 ----
GAP=((-6.35,6.35),(-30,30),(-5,6.95));GUNS=((-3.75,3.75),(-1.45,1.45),(6,8.1))
def fire(s,p,d,r,L):s.lathe([(r*.42,0),(r*.74,L*.14),(r*.9,L*.28),(r*.6,L*.64),(r*.1,L)],p,d,'flame',n=18,bev=0)
def clamps(s,z=7.6):
    for x in(-4.2,4.2):
        for q in(1,-1):
            s.box((x-.6,x+.6),(q*2.1-.55,q*2.1+.55),(6.72,z),'dark',bev=.07)
            for k in(-1,1):s.hull([(x+k*u,q*2.1+v,w) for u,w in((.5,6.95),(.74,6.95),(.62,6.0),(.45,6.0)) for v in(-.3,.3)],'metal',bev=.03)
def fan(s,c,d,r,h,mat='pale',blades=11,seed=1):
    """a ring fan on an engine drum, fire below"""
    c=V(c);d=V(d).normalized();u=d.orthogonal().normalized();w=d.cross(u)
    s.lathe([(r,-h*.32),(r+.16,-h*.4),(r+.4,-h*.26),(r+.46,.1*h),(r+.3,h*.33),(r+.1,h*.38),(r-.03,h*.26),(r-.08,0)],c,d,mat,closed=True,n=56);s.ring(r+.4,.12,.16,c-d*h*.06,d,'dark',n=56);s.ring(r+.36,.12,.12,c+d*h*.16,d,'metal',n=56)
    s.lathe([(0,h*.36),(r*.12,h*.34),(r*.2,h*.2),(r*.22,-h*.1),(r*.3,-h*.4)],c,d,'metal',n=28)
    for i in range(blades):
        e=u*cos(2*pi*i/blades)+w*sin(2*pi*i/blades);g=d.cross(e);s.hull([c+e*R_+g*k*m+d*(m*k*.5+o) for R_,k in((r*.2,.2),(r-.1,.42)) for m in(-1,1) for o in(.02,.08)],'metal',bev=0)
    for i in range(3):e=u*cos(2*pi*i/3+.4)+w*sin(2*pi*i/3+.4);s.beam(c+e*r*.15+d*h*.27,c+e*(r+.1)+d*h*.27,.16,.12,'dark',up=d)
    s.lathe([(r+.1,-h*.38),(r*.98,-h*.62),(r*.8,-h*.9),(r*.55,-h*1.0),(0,-h*1.0)],c,d,'dark',n=40);s.staves([(r+.06,-h*.42),(r*.97,-h*.62),(r*.8,-h*.88)],c,d,10,'main')
    for i in range(5):e=u*cos(2*pi*i/5)+w*sin(2*pi*i/5);s.greeb(*[c+e*(r*.97)+g*a-d*h*b for g in(d.cross(e),) for a,b in((-.5,.45),(.5,.45),(.5,.72),(-.5,.72))],e,seed+i,2,size=(.12,.22))
    s.bell(c-d*h*.97,-d,r*.52,h*.4);fire(s,c-d*h*1.2,-d,r*.5,h*1.35)
def H1(s):
    """gunship: long stepped nose, two great ring fans on the shoulders, a boom tail with canted fins"""
    N={6.35:[(2.6,.8),(3.5,2.2),(3.6,5.6),(2.9,8.2),(1.6,9.3)],8.6:[(2.5,.9),(3.2,2.2),(3.2,5.4),(2.3,7.9),(1.3,8.9)],11.6:[(1.8,1.5),(2.3,2.6),(2.1,4.6),(1.5,6.1)],14.2:[(.8,2.2),(1.2,2.8),(1.0,3.7)]}
    body(s,N,N,'main',panel=(.15,.05,'second'),bev=.05)
    s.panes((9.0,-1.25,8.75),(9.0,1.25,8.75),(11.45,1.4,6.3),(11.45,-1.4,6.3),3,(2.75,0,2.8));s.panes((11.75,-1.3,5.95),(11.75,1.3,5.95),(13.7,.95,4.1),(13.7,-.95,4.1),2,(2.3,0,2.5))
    for q in(1,-1):
        s.window([(8.9,q*2.35,7.75),(11.3,q*1.68,5.95),(11.0,q*2.05,5.1),(8.9,q*2.85,6.3)],(.25,q,.45));s.greeb((6.7,q*3.62,5.3),(8.4,q*3.3,5.2),(8.4,q*3.25,2.5),(6.7,q*3.55,2.5),(.1,q,0),5+q,7,size=(.16,.42));s.cyl((13.2,q*.35,2.2),(15.4,q*.35,2.1),.09,'metal',n=12);s.lamp((14.1,q*.5,3.1),(1,0,0),.15)
        s.hull([(6.5,q*3.3,1.6),(9.4,q*2.9,1.7),(6.5,q*4.3,1.5),(8.8,q*3.9,1.6),(6.5,q*3.3,3.4),(8.6,q*2.9,3.2),(6.5,q*4.1,3.0),(8.2,q*3.7,2.9)],'pale',panel=(.13,.05,'dark'),bev=.05)
    S={-6.6:[(3.0,6.95),(3.6,7.4),(3.0,8.7),(1.5,9.5)],6.6:[(3.0,6.95),(3.6,7.4),(3.0,8.6),(1.6,9.3)]};body(s,S,S,'main',panel=(.16,.05,'second'),bev=.05)
    s.hull([(x,q*y,z) for x,y,z in((-5.5,1.3,9.2),(5.6,1.3,9.0),(-4.6,.8,10.3),(2.6,.8,10.1)) for q in(1,-1)],'pale',panel=(.14,.05,'main'),bev=.07);s.lathe([(0,0),(.8,0),(.8,.25),(.55,.4),(0,.42)],(.9,0,10.12),(0,0,1),'dark',n=28);s.rib([(-2.6,0,10.2),(-3.4,0,11.8)],.07,.07,'metal')
    T={-6.35:[(2.6,1.6),(3.4,3.0),(3.4,6.6),(2.7,8.6),(1.5,9.4)],-9.3:[(1.8,3.4),(2.4,4.6),(2.2,7.6),(1.3,8.9)],-17.0:[(.6,6.7),(.95,7.3),(.7,8.2)]};body(s,T,T,'main',panel=(.15,.05,'second'),bev=.05)
    for q in(1,-1):
        s.greeb((-5.6,q*1.7,9.36),(5.0,q*1.7,9.2),(5.0,q*2.8,8.72),(-5.6,q*2.8,8.75),(0,q*.45,.9),15+q,16,size=(.18,.5));s.greeb((-6.6,q*3.42,6.2),(-8.8,q*2.45,7.0),(-8.8,q*2.5,5.0),(-6.6,q*3.42,3.4),(-.3,q,0),25+q,7,size=(.16,.4))
        s.hull([(-15.0,q*.6,7.6),(-17.4,q*.6,7.6),(-15.0,q*.7,7.95),(-17.4,q*.7,7.95),(-16.6,q*3.5,11.6),(-18.3,q*3.5,11.6),(-16.6,q*3.7,11.6),(-18.3,q*3.7,11.6)],'pale',panel=(.15,.04,'main'),bev=.04)
        s.hull([(-14.6,q*.7,7.3),(-16.6,q*.7,7.3),(-15.6,q*4.4,6.6),(-16.8,q*4.4,6.6),(-14.6,q*.7,7.6),(-16.6,q*.7,7.6),(-15.6,q*4.4,6.75),(-16.8,q*4.4,6.75)],'main',panel=(.14,.04,'second'),bev=.03)
        s.beam((.6,q*3.0,8.2),(.6,q*5.4,8.3),2.3,.9,'pale',panel=(.14,.05,'main'),bev=.09);s.cyl((.6,q*5.2,8.3),(.6,q*6.2,8.3),.62,'dark');s.ram((-1.6,q*3.2,7.4),(-.3,q*5.7,7.9),.14)
        fan(s,(.6,q*8.6,8.5),(.05,q*.05,1),2.35,2.5,seed=33+q)
        s.lathe([(.5,0),(.85,.3),(.95,1.2),(.9,3.0),(.6,3.5)],(-10.9,q*2.3,6.6),(1,0,0),'pale');s.ring(.92,.1,.24,(-9.6,q*2.3,6.6),(1,0,0),'dark');s.bell((-10.85,q*2.3,6.6),(-1,0,0),.78,.95);fire(s,(-11.4,q*2.3,6.6),(-1,0,0),.7,2.8)
        for x,y in((9.6,1.6),(-8.2,1.5)):s.bell((x,q*y,1.7 if x>0 else 3.6),(0,0,-1),.55,.8);fire(s,(x,q*y,1.2 if x>0 else 3.1),(0,0,-1),.5,2.4)
    clamps(s)
def H2(s):
    """turtle: one low armoured shell of close plates, a wrapped windshield, four box thrusters on arms"""
    X=[(-11.8,1.2,4.6,6.6),(-10.6,3.0,3.0,8.4),(-8.4,4.6,1.6,9.7),(-5.0,5.5,1.0,10.6),(0,5.8,.9,11.0),(4.5,5.5,.9,10.5),(8.0,4.6,1.0,8.9),(10.6,3.1,1.5,6.6),(12.2,1.3,2.3,4.6)]
    sh=lambda t:(math.copysign(abs(cos(t))**.7,cos(t)),math.copysign(abs(sin(t))**.75,sin(t)),.42)
    def at(x):
        for a,b in zip(X,X[1:]):
            if a[0]<=x<=b[0]:w=(x-a[0])/(b[0]-a[0]);return[a[i]+(b[i]-a[i])*w for i in(1,2,3)]
    def ring(x,k=1.):
        hw,z0,z1=at(x);zc=z0+(z1-z0)*.42;return[(x,hw*k*sh(t)[0],zc+((z1-zc) if sh(t)[1]>0 else (zc-z0))*sh(t)[1]*k) for t in[2*pi*i/52 for i in range(52)]]
    s.loft([ring(x) for x in[-11.79+23.98*i/40 for i in range(41)]],'dark',cut=True)
    for i,(x0,x1,n) in enumerate([(-11.6,-10.65,5),(-10.55,-8.45,7),(-8.35,-6.5,9),(-6.2,-3.9,8),(-3.8,-1.3,9),(-1.2,1.4,8),(1.5,3.9,9),(4.0,6.2,8),(6.5,7.95,9)]):PLATE(s,X,sh,[(x0,x1)],n,'main' if i%3 else 'second',t=.13)
    f=lambda x,a,h:(lambda q:(x+h*.4,q[0]*sh(a)[0]*(1+h/3),q[1]+(q[3]-q[1])*.42+((q[3]-q[1])*.58 if sh(a)[1]>0 else (q[3]-q[1])*.42)*sh(a)[1]*(1+h/4)))((at(x)[0],at(x)[1],0,at(x)[2]))
    for i in range(6):  # windshield: six panes round the brow
        a0=.42+i*(pi-.84)/6+.03;a1=.42+(i+1)*(pi-.84)/6-.03;P=[V(f(x,a,.1)) for x,a in((8.2,a0),(8.2,a1),(10.5,a1),(10.5,a0))];n=(P[1]-P[0]).cross(P[3]-P[0]);n=n if n.x>0 else -n;s.window(P,n,.14)
    for q,(a0,a1) in((1,(-.55,.36)),(-1,(pi-.36,pi+.55))):s.skin(lambda x,a,h:f(x,a,h),(8.15,10.5),(a0,a1),'main',.13,(8,8),cut=True)
    s.skin(lambda x,a,h:f(x,a,h),(10.7,12.1),(.0,pi),'second',.13,(6,20),cut=True)
    for q in(1,-1):
        for y,r in((.55,.2),(1.0,.14)):s.lamp((12.0-y*.5,q*y*1.3,2.9),(1,q*.2,-.1),r)
        s.greeb((6.7,q*5.05,5.5),(8.6,q*4.5,5.2),(8.6,q*4.4,2.6),(6.7,q*4.95,2.6),(.3,q,0),45+q,6,size=(.16,.4));s.hose([(6.6,q*4.6,1.9),(7.7,q*4.7,1.4),(9.2,q*3.6,1.6),(10.2,q*2.6,2.4)],.2)
        s.greeb((-6.6,q*5.1,5.6),(-8.4,q*4.55,5.6),(-8.4,q*4.5,3.0),(-6.6,q*5.0,2.8),(-.3,q,0),55+q,7,size=(.16,.42))
        for x,y,z in((8.6,7.4,5.6),(-8.3,8.0,7.2)):
            s.beam((x*.9,q*4.0,z+.6),(x,q*(y-1),z+.5),1.0,.75,'pale',panel=(.12,.05,'second'),bev=.07);s.ram((x*.82,q*4.5,z-.9),(x,q*(y-.9),z-.3),.15);s.lathe([(0,-.7),(.6,-.7),(.6,.7),(0,.7)],(x,q*(y-1.05),z+.5),(1,0,0),'dark',n=24)
            K=[(x+a*g,q*(y+.15)+b*g+q*c,z+w) for a in(-1.35,1.35) for b in(-.95,.95) for w,g,c in((-1.9,.8,.1),(-1.2,1,.1),(1.3,1,0),(1.9,.72,-.1))];s.hull(K,'main',panel=(.16,.07,'second'),bev=.11)
            s.slats((x-.85,x+.85),(q*(y+.05)-.55,q*(y+.05)+.55),(z+1.86,z+2.08),6)
            for a in(-.55,.55):
                s.lathe([(.34,0),(.42,.1),(.42,.7),(.3,.8),(0,.8)],(x+a,q*(y+1.02),z-.4),(0,0,1),'metal',n=18);s.bell((x+a,q*(y+.25),z-1.85),(0,q*.08,-1),.5,.65);fire(s,(x+a,q*(y+.3),z-2.2),(0,q*.08,-1),.5,2.6)
            s.greeb((x-1.0,q*(y+1.2),z+1.2),(x+1.0,q*(y+1.2),z+1.2),(x+1.0,q*(y+1.2),z+.5),(x-1.0,q*(y+1.2),z+.5),(0,q,0),int(65+x+q),4,size=(.14,.3))
        s.bell((-11.2,q*1.5,5.9),(-1,0,0),.95,1.2);fire(s,(-11.9,q*1.5,5.9),(-1,0,0),.8,3)
    s.lathe([(0,-1.9),(.5,-1.85),(.85,-1.4),(.85,1.2),(.5,1.7),(0,1.75)],(-6.2,0,11.0),(1,0,0),'dark',n=28);s.lathe([(1.0,0),(1.0,.4),(.75,.6),(0,.62)],(.8,0,10.98),(0,0,1),'dark',n=28);s.slats((-4.2,-1.6),(-.9,.9),(10.9,11.2),9);clamps(s)
def H3(s):
    """bruiser: a round steel drum for a head, a tall hump, hoses, stub wings and two jet pods"""
    c=(10.0,4.7);R=4.4;s.lathe([(R-.5,-3.1),(R-.1,-3.0),(R,-2.6),(R,2.6),(R-.1,3.0),(R-.5,3.1)],(c[0],0,c[1]),(0,1,0),'second',n=72,cut=True)
    for i,(a,b) in enumerate(((-2.65,-1.1),(-.95,.95),(1.1,2.65))):s.staves([(R-.02,a),(R-.02,(a+b)/2),(R-.02,b)],(c[0],0,c[1]),(0,1,0),18,'main' if i!=1 else 'pale',t=.1,gap=.05,start=pi/2 if i==1 else pi/2+pi/18,cut=True)
    for q in(1,-1):
        s.dome((c[0],q*3.0,c[1]),(0,q,0),3.45,1.75);s.lathe([(3.55,0),(4.35,0),(4.35,.28),(3.55,.28)],(c[0],q*2.95,c[1]),(0,q,0),'main',closed=True,n=64)
        for i in range(30):
            a=2*pi*i/30;s.cyl((c[0]+3.98*cos(a),q*3.2,c[1]+3.98*sin(a)),(c[0]+3.98*cos(a),q*3.3,c[1]+3.98*sin(a)),.09,'metal',n=8,bev=0)
        s.hose([(12.9,q*2.2,1.6),(12.4,q*3.9,1.5),(10.4,q*4.4,.55),(8.0,q*4.2,.9),(6.6,q*3.4,2.0)],.34);s.hose([(8.4,q*3.3,8.6),(7.0,q*3.8,8.0),(6.5,q*3.7,6.8),(6.6,q*3.3,5.6)],.24)
        for a in(-.28,.12):s.lamp((c[0]+4.45*cos(a),q*1.9,c[1]+4.45*sin(a)),(cos(a),0,sin(a)),.24)
        s.hull([(9.0,q*3.0,.75),(11.6,q*3.0,.75),(8.2,q*7.0,.25),(9.8,q*7.0,.25),(9.0,q*3.0,1.15),(11.6,q*3.0,1.15),(8.2,q*7.0,.42),(9.8,q*7.0,.42)],'main',panel=(.18,.04,'second'),bev=.04)
        for x in(9.4,-9.0):s.bell((x,q*1.7,.75 if x>0 else 2.4),(0,0,-1),.75,.9);fire(s,(x,q*1.7,.2 if x>0 else 1.9),(0,0,-1),.7,2.8)
    # windows: a band of small panes round the brow of the drum
    for i in range(3):
        for j in(-1,0,1):
            a0=.42+i*.27;P=[(c[0]+4.53*cos(a),y,c[1]+4.53*sin(a)) for a,y in((a0+.21,j*.6-.26),(a0+.21,j*.6+.26),(a0,j*.6+.26),(a0,j*.6-.26))];s.window(P,(cos(a0+.1),0,sin(a0+.1)),.08)
    # back: spine, hump, boom
    S={-6.6:[(3.0,6.95),(3.9,7.3),(3.8,8.3),(2.6,9.3)],8.0:[(3.0,6.95),(3.9,7.3),(3.7,8.2),(2.5,9.0)]};body(s,S,S,'main',panel=(.17,.05,'second'),bev=.06)
    P=[(11.6,8.6),(11.2,10.6),(9.8,12.2),(7.6,12.9),(1.0,12.3),(-4.2,11.0),(-7.5,9.2),(-7.5,8.4),(9.0,8.2)]
    s.prism(P,'y',-1.55,1.55,'main',panel=(.2,.05,'second'),bev=.13)
    for q in(1,-1):
        s.rib([(x,q*1.45,z) for x,z in P[:7]],.3,.3,'pale',up=(0,1,0));s.lathe([(0,-.05),(1.0,0),(1.05,.22),(.8,.36),(.72,.12),(.5,.12),(.42,.34),(.2,.38),(0,.38)],(3.6,q*1.5,10.8),(0,q,0),'metal',n=36)
        s.greeb((-3.4,q*1.55,10.6),(1.8,q*1.55,11.6),(1.8,q*1.55,9.6),(-3.4,q*1.55,9.6),(0,q,0),95+q,9,size=(.18,.5));s.greeb((5.2,q*1.55,12.0),(9.6,q*1.55,11.6),(9.6,q*1.55,9.4),(5.2,q*1.55,9.4),(0,q,0),105+q,9,size=(.18,.5))
        s.rivets((-6.2,q*3.93,7.75),(7.4,q*3.85,7.75),.36,.06);s.greeb((-6.0,q*2.75,9.22),(7.0,q*2.75,8.95),(7.0,q*3.6,8.4),(-6.0,q*3.65,8.5),(0,q*.6,.8),115+q,15,size=(.16,.42))
        for x in(4.4,5.6):s.lathe([(.32,0),(.46,.12),(.5,.7),(.4,.72),(.34,.2),(0,.2)],(x,q*3.55,8.3),(.7,q*.8,.1),'metal',n=24)
    s.lathe([(0,.7),(.5,.65),(.8,.4),(.88,0)],(11.6,0,10.6),(1,0,.1),'metal',n=32);s.lathe([(.95,-1.4),(1.2,-1.2),(1.25,.6),(1.12,.72),(1.0,.5),(.95,-.4)],(11.6,0,10.6),(1,0,.1),'pale',closed=True,n=36);s.cyl((13.4,0,3.0),(16.2,0,2.9),.1,'metal',n=12);s.cyl((15.9,0,2.91),(16.5,0,2.89),.2,'dark',n=12)
    T={-6.35:[(3.0,1.8),(3.7,3.0),(3.8,7.6),(2.7,9.2)],-10.0:[(2.0,3.2),(2.6,4.4),(2.5,7.6),(1.6,8.8)],-16.4:[(.6,6.6),(.9,7.1),(.7,8.1)]};body(s,T,T,'main',panel=(.17,.05,'second'),bev=.05)
    for q in(1,-1):
        o=(-11.6,q*4.3,6.2);s.beam((-8.6,q*2.0,6.4),(-8.9,q*4.0,6.2),1.8,.6,'dark');s.lathe([(.7,0),(1.0,.3),(1.15,1.0),(1.2,3.2),(1.15,4.4),(1.02,4.6)],o,(1,0,0),'dark',n=36);s.staves([(1.05,.4),(1.13,1.0),(1.17,1.9)],o,(1,0,0),8,'main');s.staves([(1.18,2.1),(1.18,3.2),(1.13,4.3)],o,(1,0,0),8,'pale')
        s.lathe([(0,.55),(.3,.5),(.5,.2),(.58,-.2)],(-7.2,q*4.3,6.2),(1,0,0),'metal',n=28);s.ring(1.0,.22,.4,(-7.05,q*4.3,6.2),(1,0,0),'metal',n=36);s.bell((-11.55,q*4.3,6.2),(-1,0,0),.98,1.1);fire(s,(-12.2,q*4.3,6.2),(-1,0,0),.9,3.4)
        s.hull([(-13.6,q*.7,7.5),(-15.4,q*.7,7.5),(-16.4,q*6.4,9.6),(-17.3,q*6.4,9.6),(-13.6,q*.7,7.75),(-15.4,q*.7,7.75),(-16.4,q*6.4,9.72),(-17.3,q*6.4,9.72)],'main',panel=(.15,.03,'second'),bev=.03)
        s.dome((-7.9,q*3.05,4.4),(-.3,q,0),1.1,.5);s.greeb((-6.7,q*3.72,6.9),(-8.4,q*3.2,6.9),(-8.4,q*3.2,5.7),(-6.7,q*3.75,5.7),(-.3,q,0),125+q,4)
    s.hull([(-14.6,.14,8.0),(-14.6,-.14,8.0),(-16.6,.14,7.8),(-16.6,-.14,7.8),(-16.9,.08,11.0),(-16.9,-.08,11.0),(-17.9,.08,11.0),(-17.9,-.08,11.0)],'pale',panel=(.14,.03,'main'),bev=.04);clamps(s)
HAM={'A':H1,'B':H2,'C':H3}
def shutters(s):
    for q in(1,-1):
        for k in range(6):s.box((-3.28,3.28),(q*3.85-.1,q*3.85+.1),(.2+k*.68,.85+k*.68),'pale' if k in(0,5) else 'main',bev=.04)
def flame():
    m=bpy.data.materials.new('flame');m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,.66,.3,1);e.inputs[1].default_value=9;tr=t.nodes.new('ShaderNodeBsdfTransparent');x=t.nodes.new('ShaderNodeMixShader');w=t.nodes.new('ShaderNodeLayerWeight');w.inputs[0].default_value=.35;c=t.nodes.new('ShaderNodeValToRGB');c.color_ramp.elements[0].color=(.75,.75,.75,1);c.color_ramp.elements[1].position=.8;c.color_ramp.elements[1].color=(0,0,0,1)
    t.links.new(w.outputs['Facing'],c.inputs[0]);t.links.new(c.outputs[0],x.inputs[0]);t.links.new(tr.outputs[0],x.inputs[1]);t.links.new(e.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],o.inputs[0]);return m
VIEWS['fly']=((26.5,-30,26),(-1.6,0,18.0),40);VIEWS['bare']=((-26,-31,14.5),(-2.2,0,18.8),36)
COAT={'A':dict(main=(.2,.195,.18),second=(.1,.1,.095),pale=(.42,.4,.36)),'B':dict(main=(.105,.115,.13),second=(.055,.062,.072),pale=(.3,.31,.32)),'C':dict(main=(.2,.175,.095),second=(.105,.092,.052),pale=(.46,.42,.3))}
JOB={'ground':('anvil','front','front'),'tail':('anvil','back','back'),'fly':('hammer','front','fly'),'bare':('hammer','back','bare')}
if __name__=='__main__':
    # views: ground, tail = the Anvil standing; fly = the Hammer carrying it; bare = the Hammer without it, from behind
    out=sys.argv[1];views=sys.argv[3].split(',');sm=int(sys.argv[4]);w=int(sys.argv[5])
    for k in sys.argv[2]:
        for v in views:
            m=scene();m['flame']=flame();paint(m,**COAT[k]);s=Ship(m);air=v in('fly','bare');z=6.47;t=0
            if v!='bare':
                z=globals()[k](s)
                if air:shutters(s)
                t=s.carve();guns(z)
            if air:h=Ship(m);HAM[k](h);h.carve(own=[GAP,GUNS] if k!='A' else [GAP,GUNS]);s.objs+=h.objs;t=(t,h.tris)
            P=[p.matrix_world@q.co for p in s.objs for q in p.data.vertices];print('ANVIL',k,v,'tris',t,[(round(min(p[i] for p in P),1),round(max(p[i] for p in P),1)) for i in range(3)],flush=True)
            if air:
                bay=bpy.data.objects['bay'];bay.data=bay.data.copy();bm=bmesh.new();bm.from_mesh(bay.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if abs(f.calc_center_median().y)>4.1],context='FACES');bm.to_mesh(bay.data);bm.free()
                for o in list(bpy.data.objects):
                    if o.name.startswith('BTX_beltD'):o.hide_render=True
                    elif o.type=='MESH' and (o in s.objs or o.name.startswith(('bay','intake','BTX_'))):
                        w_=o.matrix_world.copy();o.parent=None;o.matrix_world=M.Translation((0,0,12))@w_
                        if v=='bare' and o not in s.objs:o.hide_render=True
            n,side,cam=JOB[v];shot(f'{out}/{n}{k}_{side}.jpg',cam,(w,w*3//4),sm)
