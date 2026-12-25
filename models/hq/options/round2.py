# Second round (Dec 25): three variations of Hammer C, mostly grey, every part joined and sealed, and three lightweight Anvils.
# Every Anvil has the same end faces and roof, so any Anvil fits any Hammer.
# usage: python3 round2.py <out folder> <letters> <views: ground,tail,fly,bare> <samples> <width>   |   python3 round2.py check <letters>
from anvil import *
from mathutils.bvhtree import BVHTree
SEC=[(3.5,.35),(4.12,1.05),(4.12,4.9),(3.45,6.0)] # outline (y,z) of the Anvil, where it meets the Hammer's seals at x = +-5.9 and under the spine
GAP2=((-5.98,5.98),(-30,30),(-5,6.06));ROOM=((-5.25,5.25),(-2.85,2.85),(5,8.15))
def loop(g=0.,x=0.):
    P=[(y+g,z+(g if z>3 else -g)) for y,z in SEC];P=P+[(-y,z) for y,z in P[::-1]];return[(x,y,z) for y,z in P+P[:1]]
def box8(s,x0,x1,mat,g=0.,**k):s.hull([(x,*p[1:]) for x in(x0,x1) for p in loop(g)[:-1]],mat,cut=True,**k)
# ---- what every Anvil shares: thin deck, end frames, lugs, gun mounts, four slim legs ----
def common(s,air,frame='pale'):
    s.box((-5.75,5.75),(-3.4,3.4),(5.78,6.02),'second',bev=.04);lugs(s,5.95);s.gunring(6.45,5.98,r=1.05,mat=frame)
    for x in(-5.78,5.78):s.rib(loop(-.04,x),.24,.26,frame,up=(1,0,0),cut=True)
    for x in(-5.35,5.35):
        for q in(1,-1):
            z=.62 if air else 0;s.hull([(x+a*w,y,z) for a in(-1,1) for y,z,w in((q*3.95,1.15,.3),(q*3.95,2.1,.3),(q*4.72,1.2,.2),(q*4.72,1.75,.2))],'dark',bev=.04);s.beam((x,q*3.95,3.3),(x,q*4.5,1.75),.13,.13,'metal',bev=.02)
            s.cyl((x,q*4.55,1.9),(x,q*4.55,.95),.19,'dark',n=18);s.cyl((x,q*4.55,1.0),(x,q*4.55,z+.2),.11,'metal',n=16);s.lathe([(.5,0),(.5,.07),(.2,.2),(.14,.42),(0,.42)],(x,q*4.55,z),(0,0,1),'dark',n=20)
def A2(s,air):
    """tube frame: a thin tight skin inside a cage of slim tubes"""
    box8(s,-5.72,5.72,'main',-.1,bev=.03);common(s,air);t=.085
    for q in(1,-1):
        y=q*4.14;tb=lambda a,b,r=t:s.cyl(a,b,r,'pale',n=14)
        tb((-5.75,y,4.86),(5.75,y,4.86),.1);tb((-5.75,q*3.5,5.98),(5.75,q*3.5,5.98),.1);tb((-5.75,q*3.6,.42),(5.75,q*3.6,.42),.1) if 0 else None
        for x in(-3.62,3.62):tb((x,y,4.86),(x,q*4.14,1.85),.085) 
        N=8
        for i in range(N):
            a,b=-5.7+11.4*i/N,-5.7+11.4*(i+1)/N;m=(a+b)/2;tb((a,y,4.86),(m,q*3.5,5.98),.055);tb((m,q*3.5,5.98),(b,y,4.86),.055)
        for d in(1,-1):
            tb((d*3.62,y,4.86),(d*5.72,y,1.9),.06);tb((d*5.72,y,4.86),(d*3.62,y,1.9),.06);tb((d*3.62,y,1.85),(d*5.72,y,1.85),.085)
            s.lathe([(.2,-.12),(.2,.07),(.12,.1),(0,.1)],(d*4.67,y,3.38),(0,q,0),'metal',n=20)
        for x in(-5.72,-3.62,3.62,5.72):s.lathe([(0,-.17),(.12,-.12),(.17,0),(.12,.12),(0,.17)],(x,y,4.86),(1,0,0),'metal',n=16)
    for d in(1,-1):  # end faces: tubes and two round tanks in the frame's corners
        X=d*5.76;tb=lambda a,b,r=.07:s.cyl(a,b,r,'pale',n=14)
        tb((X,-4.0,4.86),(X,4.0,4.86),.085);tb((X,-4.0,1.95),(X,4.0,1.95),.085)
        for y in(-2.2,2.2):tb((X,y,5.9),(X,y,.5 if d>0 else 1.95));tb((X,y,4.86),(X,math.copysign(4.05,y),1.95),.055);tb((X,y,1.95),(X,math.copysign(4.05,y),4.86),.055)
        if d>0:s.panes((5.66,-1.8,4.6),(5.66,1.8,4.6),(5.66,1.8,3.3),(5.66,-1.8,3.3),3,(1,0,0));s.slats((5.6,5.72),(-1.5,1.5),(.9,1.7),1,mat='second')
        else:s.panes((-5.66,1.8,4.6),(-5.66,-1.8,4.6),(-5.66,-1.8,3.3),(-5.66,1.8,3.3),3,(-1,0,0))
    return 6.47
def B2(s,air):
    """tin can: thin corrugated sheet pressed over light hoops"""
    n=171;R=[]
    for i in range(n):
        x=-5.7+11.4*i/(n-1);g=-.06+.06*sin(x*2*pi/.4);R.append([(x,*p[1:]) for p in loop(g)[:-1]])
    s.loft(R,'main',smooth=False,cut=True,bev=0);common(s,air,'second')
    for x in(-3.62,3.62):s.rib(loop(.05,x),.26,.16,'pale',up=(1,0,0),cut=True)
    for q in(1,-1):
        s.beam((-3.6,q*4.14,4.42),(3.6,q*4.14,4.42),.2,.36,'pale',bev=.03)
        for i in range(9):s.lathe([(.1,-.02),(.1,.12),(.075,.13),(.07,.09),(0,.09)],(-3.2+.8*i,q*4.14,4.42),(0,q,0),'dark',n=16)
        for d in(1,-1):
            s.box((d*4.67-.62,d*4.67+.62),(q*4.0,q*4.24),(2.45,4.35),'pale',panel=(.1,.04,'second'),bev=.04)
            for z in(2.75,4.05):s.beam((d*4.15,q*4.24,z),(d*5.2,q*4.24,z),.06,.07,'dark',bev=.01)
    s.panes((5.68,-2.2,4.7),(5.68,2.2,4.7),(5.68,2.2,3.5),(5.68,-2.2,3.5),4,(1,0,0));s.box((5.55,5.82),(-1.1,1.1),(.7,3.1),'pale',panel=(.12,.05,'second'),bev=.04);s.lathe([(.3,0),(.3,.1),(.2,.14),(.16,.08),(0,.08)],(5.75,0,2.0),(1,0,0),'dark',n=20)
    for y in(-3.0,3.0):s.box((-5.85,-5.55),(y-.6,y+.6),(2.3,4.5),'pale',panel=(.1,.04,'second'),bev=.04)
    s.slats((-5.84,-5.6),(-1.6,1.6),(2.6,4.3),1,mat='dark');[s.beam((-5.82,-1.6,2.7+i*.22),(-5.82,1.6,2.7+i*.22),.1,.1,'metal',bev=.02) for i in range(8)]
    return 6.47
def C2(s,air):
    """air tent: inflated padded ribs, laced between two light end frames"""
    n=149;m=44;L=loop()[:-1];C=[V(p) for p in L];C.append(C[0]);Q=[]
    T=sum((b-a).length for a,b in zip(C,C[1:]))
    for j in range(m):
        d=T*j/m
        for a,b in zip(C,C[1:]):
            l=(b-a).length
            if d<=l:Q.append(a.lerp(b,d/l));break
            d-=l
    mid=V((0,0,3.1));W=11.36/11
    # soften the corners of the outline a little
    Q=[(Q[j-1]+Q[j]*2+Q[(j+1)%m])/4 for j in range(m)];R=[]
    for i in range(n):
        x=-5.68+11.36*i/(n-1);b=abs(sin(pi*(x+5.68)/W))**.55;r=[]
        for p in Q:
            e=(p-mid).normalized();g=-.12+.42*b*(1-max(0,min(1,(p.z-5.0)/.8)))*(1 if p.z>.8 else .4);r.append((x,p.y+e.y*g,p.z+e.z*g*.5))
        R.append(r)
    s.loft(R,'cloth2',cut=True);common(s,air)
    for q in(1,-1):
        for i in range(1,11):  # laces: a strap in every valley, down to the sill
            x=-5.68+W*i;lo=4.45 if abs(x)<3.4 else 1.75;P=[(x,q*3.42,6.0),(x,q*3.98,5.05),(x,q*4.06,4.6)]+([(x,q*4.08,lo)] if lo<4 else []);s.rib(P,.13,.12,'dark',up=(1,0,0),bev=.02)
        s.hull([(x,q*y,z) for x in(-3.62,3.62) for y,z in((3.95,4.25),(4.42,4.25),(4.42,4.5),(3.95,4.62))],'pale',bev=.04)
        for x in(-3.45,3.45):s.box((x-.13,x+.13),(q*3.95,q*4.42),(1.65,4.4),'pale',bev=.04)
    for d in(1,-1):
        X=d*5.72;s.lathe([(0,-.2),(1.5,-.2),(1.5,.0),(1.25,.12),(0,.14)],(X,0,3.35),(d,0,0),'pale',n=40);s.ring(1.28,.16,.2,(X+d*.03,0,3.35),(d,0,0),'dark',n=40)
        if d>0:s.lathe([(1.0,0),(1.0,.18),(0,.2)],(X,0,3.35),(d,0,0),'glass',n=40,bev=0);[s.beam((X+.2,0,3.35),(X+.2,1.1*cos(a),3.35+1.1*sin(a)),.08,.08,'pale',up=(1,0,0),bev=.02) for a in[pi/6+i*pi/3 for i in range(6)]]
        else:s.lathe([(.3,0),(.3,.24),(.2,.28),(0,.28)],(X,0,3.35),(d,0,0),'dark',n=24)
        for y in(-2.9,2.9):s.lathe([(0,-.8),(.3,-.72),(.42,-.45),(.42,.45),(.3,.72),(0,.8)],(d*5.62,y,3.6),(0,0,1),'metal',n=24);[s.ring(.4,.06,.1,(d*5.62,y,3.6+h),(0,0,1),'dark',n=24) for h in(-.35,.35)]
    return 6.47
# ---- shared Hammer parts ----
def seals(s):
    """the sealed joint: a rubber bellows on either side and a rubber lip under the spine, pressed on the Anvil"""
    for d in(1,-1):
        for i,g in enumerate((.10,.2,.10)):s.rib(loop(g-.12,d*(5.93+.08*i)),.1,.36,'dark',up=(1,0,0),bev=.03)
        s.rib(loop(.04,d*6.28),.34,.4,'pale',up=(1,0,0),bev=.05)
    for q in(1,-1):s.box((-6.1,6.1),(q*2.9,q*3.6),(5.98,6.3),'dark',bev=.05)
def jaws(s):
    for x in(-4.2,4.2):
        for q in(1,-1):
            s.box((x-.6,x+.6),(q*2.1-.5,q*2.1+.5),(6.75,8.3),'dark',bev=.06)
            for k in(-1,1):s.hull([(x+k*u,q*2.1+v,w) for u,w in((.5,6.95),(.74,6.95),(.62,6.05),(.45,6.05)) for v in(-.3,.3)],'metal',bev=.03)
def drum(s,cx,cz,R,W,dr,dh,trim='trim',eyes=3,glass=True):
    """the round head: riveted drum with a steel dome each side"""
    s.lathe([(R-.5,-W-.1),(R-.1,-W),(R,-W+.4),(R,W-.4),(R-.1,W),(R-.5,W+.1)],(cx,0,cz),(0,1,0),'second',n=72)
    k=W-.35
    for i,(a,b) in enumerate(((-k,-k*.4),(-k*.36,k*.36),(k*.4,k))):s.staves([(R-.02,a),(R-.02,(a+b)/2),(R-.02,b)],(cx,0,cz),(0,1,0),18,'main' if i!=1 else 'pale',t=.1,gap=.03,start=pi/2 if i==1 else pi/2+pi/18)
    for q in(1,-1):
        s.dome((cx,q*W,cz),(0,q,0),dr,dh);s.lathe([(dr+.0,-.3),(R-.03,-.3),(R-.03,.24),(dr+.0,.24)],(cx,q*W,cz),(0,q,0),'main',closed=True,n=64);s.ring(dr-.02,.2,.4,(cx,q*(W+.12),cz),(0,q,0),trim,n=64)
        r=(R+dr+.2)/2;n=30
        for i in range(n):a=2*pi*i/n;s.cyl((cx+r*cos(a),q*(W+.15),cz+r*sin(a)),(cx+r*cos(a),q*(W+.32),cz+r*sin(a)),.085,'metal',n=8,bev=0)
        for a in(-.3,.08):s.lamp((cx+(R+.04)*cos(a),q*W*.62,cz+(R+.04)*sin(a)),(cos(a),0,sin(a)),.22)
    if glass:
        for i in range(eyes):
            for j in(-1,0,1):
                a0=.4+i*.27;w=W/5;P=[(cx+(R+.12)*cos(a),y,cz+(R+.12)*sin(a)) for a,y in((a0+.22,j*w-w*.44),(a0+.22,j*w+w*.44),(a0,j*w+w*.44),(a0,j*w-w*.44))];s.window(P,(cos(a0+.1),0,sin(a0+.1)),.08)
def neck(s,x1,sec1):
    """solid hull from the front seal into the drum"""
    A=[(y+.12,z) for y,z in((3.5,.45),(4.12,1.05),(4.12,4.9),(3.9,7.0),(3.0,8.6))];body(s,{6.3:A,x1:sec1},(6.3,x1),'main',panel=(.17,.05,'second'),bev=.06)
    for q in(1,-1):Y=lambda x:q*(4.24+(x-6.3)/(x1-6.3)*(sec1[1][0]-4.24));s.rivets((6.6,Y(6.6)-q*.02,1.5),(6.6,Y(6.6)-q*.02,4.8),.3,.055);s.greeb((6.8,Y(6.8),4.8),(7.7,Y(7.7),4.8),(7.7,Y(7.7),2.2),(6.8,Y(6.8),2.2),((4.24-sec1[1][0])/(x1-6.3),q,0),205+q,3,size=(.16,.34))
def spine(s,top=9.1):
    S=[(3.62,6.12),(4.2,6.6),(4.05,8.05),(2.7,top)];body(s,{-6.5:S,6.9:S},(-6.5,6.9),'main',panel=(.17,.05,'second'),bev=.06)
    for q in(1,-1):
        s.rivets((-6.2,q*4.16,7.0),(6.6,q*4.16,7.0),.36,.06);s.greeb((-6.0,q*2.7,top),(6.2,q*2.7,top),(6.2,q*4.05,8.05),(-6.0,q*4.05,8.05),(0,q*(top-8.05),1.35),215+q,14,size=(.16,.42))
        for x in(-4.6,-1.6,1.6,4.6):s.hull([(x+a,q*y,z) for a in(-.2,.2) for y,z in((3.5,6.02),(3.72,5.98),(4.32,6.55),(4.24,7.4),(4.0,7.4))],'pale',bev=.04)
        for x in(3.4,4.5):s.lathe([(0,-.3),(.42,-.3),(.42,.12),(.5,.2),(.5,.62),(.4,.64),(.34,.3),(0,.3)],(x,q*3.62,8.4),(.6,q*.8,.25),'metal',n=24)
def tail(s,x1,end,trim='trim'):
    A=[(y+.12,z) for y,z in((3.5,.45),(4.12,1.05),(4.12,4.9),(4.0,7.6),(2.7,9.05))];mid=[(3.0,2.3),(3.5,3.2),(3.4,7.5),(2.3,8.95)];body(s,{-6.3:A,-9.2:mid},(-6.3,-9.2),'main',panel=(.17,.05,'second'),bev=.06);body(s,{-9.1:mid,x1:end},(-9.1,x1),'main',panel=(.17,.05,'second'),bev=.06)
    s.rib([(-9.15,y,z) for y,z in mid+[(-y,z) for y,z in mid[::-1]]+mid[:1]],.36,.2,'pale',up=(1,0,0),bev=.05)
    for q in(1,-1):s.rivets((-6.6,q*4.2,1.5),(-6.6,q*4.2,4.8),.3,.055);s.greeb((-6.8,q*4.1,3.4),(-8.3,q*3.72,3.5),(-8.3,q*3.72,2.4),(-6.8,q*4.1,1.6),(-.24,q,0),225+q,4,size=(.16,.36))
def jet(s,o,root,r=1.2,L=4.6,trim='trim'):
    """a jet pod on a thick faired pylon. o = its tail end, root = where the pylon enters the hull"""
    o=V(o);k=r/1.2;q=math.copysign(1,o.y);p=lambda x,rr=0:(o.x+x*k,o.y,o.z)
    s.lathe([(.7*k,0),(1.0*k,.3*k),(1.15*k,1*k),(1.2*k,L-1.4),(1.15*k,L-.2),(1.02*k,L),(0,L)],o,(1,0,0),'second',n=36);a=(.4*k,(L-.2)*.42);b=(a[1]+.12,L-.25)
    s.staves([(1.05*k,a[0]),(1.13*k,(a[0]+a[1])/2),(1.17*k,a[1])],o,(1,0,0),8,'main',gap=.025);s.staves([(1.18*k,b[0]),(1.18*k,(b[0]+b[1])/2),(1.13*k,b[1])],o,(1,0,0),8,'pale',gap=.025);s.ring(1.14*k,.16*k,.2,(o.x+(a[1]+b[0])/2,o.y,o.z),(1,0,0),trim,n=36)
    s.lathe([(0,.6),(.3,.55),(.5,.25),(.6,-.4)],(o.x+L-.1,o.y,o.z),(1,0,0),'metal',n=28);s.ring(.98*k,.24*k,.5,(o.x+L,o.y,o.z),(1,0,0),'metal',n=36)
    x0,x1=o.x+L*.2,o.x+L*.82;R=V(root);s.hull([(x,y,z+h) for x,y,z,h in[(x0,o.y,o.z,-.45*k),(x1,o.y,o.z,-.45*k),(x0,o.y,o.z,.45*k),(x1,o.y,o.z,.45*k),(x0-.3,R.y,R.z,-.75*k),(x1+.3,R.y,R.z,-.75*k),(x0-.3,R.y,R.z,.75*k),(x1+.3,R.y,R.z,.75*k)]],'main',panel=(.14,.05,'second'),bev=.07)
    s.bell((o.x+.12,o.y,o.z),(-1,0,0),.98*k,1.15*k);fire(s,(o.x-.5*k,o.y,o.z),(-1,0,0),.9*k,3.4*k)
def lift(s,x,y,ztop,zb,r=.72):
    """a lifting rocket in a box housing that is part of the belly"""
    s.hull([(x+a*u,y+b*u,z) for z,u in((ztop,1.25),(zb+.25,1.2),(zb,1.0)) for a in(-r-.12,r+.12) for b in(-r-.12,r+.12)],'main',panel=(.14,.05,'second'),bev=.06);s.bell((x,y,zb+.12),(0,0,-1),r,.85);fire(s,(x,y,zb-.42),(0,0,-1),r*.92,2.8)
def plate(s,a,b,c,d,t=.2,mat='main',tip=.6):
    """a wing or fin: root a (front) b (back), tip d (back) c (front)"""
    a,b,c,d=map(V,(a,b,c,d));n=(b-a).cross(c-a).normalized();s.hull([p+n*h*t*u for p,u in((a,1),(b,1),(c,tip),(d,tip)) for h in(-.5,.5)],mat,panel=(.17,.03,'second'),bev=.04)
def hump(s,P,w,trim='trim',greebs=((-3.4,1.8,9.7,10.6,11.4),(5.2,9.4,9.7,11.8,11.8)),porthole=(3.6,10.8)):
    s.prism(P,'y',-w,w,'main',panel=(.2,.05,'second'),bev=.13)
    for q in(1,-1):
        s.rib([(x,q*(w-.1),z) for x,z in P[:-2]],.32,.32,trim,up=(0,1,0));x,z=porthole;s.lathe([(0,-.15),(1.0,-.1),(1.05,.22),(.8,.36),(.72,.12),(.5,.12),(.42,.34),(.2,.38),(0,.38)],(x,q*w,z),(0,q,0),'metal',n=36);s.ring(1.03,.14,.16,(x,q*w,z),(0,q,0),trim,n=36)
        for i,(x0,x1,z0,za,zb) in enumerate(greebs):u=q*(w-.03);s.greeb((x0,u,za),(x1,u,zb),(x1,u,z0),(x0,u,z0),(0,q,0),295+i*10+q,8,size=(.18,.46))
def scoop(s,x,z,r,trim='trim'):
    s.lathe([(r*.95,-1.7),(r*1.2,-1.4),(r*1.25,.6),(r*1.12,.75),(r*.98,.5),(r*.9,-.6),(r*.9,-1.6)],(x,0,z),(1,0,.06),'pale',closed=True,n=40);s.lathe([(r*.95,-1.5),(r*.95,-.5),(r*.6,-.1),(r*.3,.35),(0,.42)],(x,0,z),(1,0,.06),'metal',n=36);s.ring(r*1.2,.1,.24,(x+.3,0,z),(1,0,.06),trim,n=40)
def hoses(s,cx,cz,W,R):
    for q in(1,-1):
        s.hose([(cx+R*.72,q*(W-.35),cz-R*.6),(cx+R*.58,q*(W+.45),cz-R*.72),(cx+.2,q*(W+.75),cz-R*.9),(cx-R*.55,q*(W+.6),cz-R*.76),(6.9,q*4.0,cz-R*.62)],.33);s.hose([(cx-1.2,q*(W-.2),cz+R*.93),(cx-2.4,q*(W+.6),cz+R*.86),(7.3,q*4.25,6.9),(6.8,q*4.0,6.0)],.24)
# ---- the three variations ----
def K1(s):
    """closest to the picture: tall hump, big drum, two jet pods, long tail blades"""
    c=(10.7,4.6);seals(s);jaws(s);spine(s);neck(s,9.0,[(2.7,.7),(3.05,1.4),(3.05,6.6),(2.6,8.3)]);drum(s,*c,4.35,3.0,3.4,1.75);hoses(s,*c,3.0,4.35)
    hump(s,[(12.2,8.4),(11.8,10.6),(10.4,12.2),(8.0,12.9),(1.0,12.3),(-4.2,11.0),(-8.0,9.1),(-8.0,8.4),(9.0,8.2)],1.6);scoop(s,12.0,10.5,.95);s.cyl((14.6,0,3.0),(16.9,0,2.9),.1,'metal',n=12);s.cyl((16.6,0,2.91),(17.2,0,2.89),.2,'dark',n=12)
    tail(s,-16.2,[(.75,6.5),(1.05,7.1),(.8,8.2)])
    for q in(1,-1):
        jet(s,(-11.6,q*5.0,6.0),(0,q*2.6,6.0));lift(s,9.7,q*1.7,1.4,.35);lift(s,-7.8,q*2.2,2.6,.9)
        plate(s,(11.8,q*2.8,.95),(8.8,q*2.8,.95),(9.8,q*7.6,.4),(8.4,q*7.6,.4),.45,'main');plate(s,(-13.0,q*.6,7.7),(-15.6,q*.6,7.7),(-16.8,q*7.4,10.4),(-18.0,q*7.4,10.4),.32,'main')
        plate(s,(-12.6,q*.8,7.2),(-14.8,q*.8,7.2),(-14.6,q*5.6,6.7),(-15.6,q*5.6,6.7),.26,'main')
        s.dome((-7.6,q*3.8,4.6),(-.24,q,0),.9,.35)
def K2(s):
    """the bulldog: a wide low drum, a barrel along the back, four jet pods, twin upright fins"""
    c=(10.2,4.3);seals(s);jaws(s);spine(s,9.0);neck(s,8.8,[(3.2,.8),(3.5,1.4),(3.5,6.2),(2.8,7.8)]);drum(s,*c,3.95,3.6,3.05,1.35,eyes=3);hoses(s,*c,3.6,3.95)
    s.lathe([(0,-8.2),(1.1,-8.2),(1.6,-7.4),(1.9,-6.0),(1.95,5.2),(1.7,6.6),(0,6.6)],(0,0,9.5),(1,0,0),'second',n=48)
    for i,(a,b) in enumerate(((-7.3,-5.3),(-5.0,-2.5),(-2.2,.6),(.9,3.2),(3.5,5.3))):s.staves([(1.72 if a<-6 else 1.93,a),(1.93,(a+b)/2),(1.94,b)],(0,0,9.5),(1,0,0),10,'main' if i%2 else 'pale',gap=.025,start=pi/10)
    for x in(-5.15,-2.35,.75,3.35):s.ring(1.9,.22,.26,(x,0,9.5),(1,0,0),'trim' if x in(-2.35,.75) else 'dark',n=48)
    scoop(s,7.2,9.5,1.45);s.hull([(x,q*y,z) for x,y,z in((6.0,1.5,8.0),(9.0,1.5,7.6),(6.0,1.3,9.6),(7.6,1.2,8.6)) for q in(1,-1)],'main',bev=.08)
    tail(s,-15.0,[(1.4,5.6),(1.8,6.4),(1.3,8.1)])
    for q in(1,-1):
        jet(s,(-11.4,q*5.2,4.9),(0,q*2.6,5.0),1.2,4.6);jet(s,(4.0,q*6.0,7.9),(0,q*3.3,7.5),1.05,4.2);lift(s,9.4,q*2.0,1.4,.45);lift(s,-7.8,q*2.2,2.6,.9)
        plate(s,(-11.6,q*1.5,7.9),(-14.8,q*1.4,7.6),(-14.6,q*2.6,12.2),(-16.4,q*2.6,12.2),.36,'main');plate(s,(-12.2,q*1.5,6.8),(-14.8,q*1.3,6.8),(-14.2,q*5.4,7.2),(-15.4,q*5.4,7.2),.3,'main');s.lamp((-14.9,q*.9,6.9),(-1,0,0),.18)
        s.dome((-7.6,q*3.8,6.6),(-.24,q,0),.7,.3)
def K3(s):
    """the lookout: crew cabin up in the front of the hump, a second dome on the neck, one great engine in the tail"""
    c=(11.7,4.5);seals(s);jaws(s);spine(s);neck(s,10.2,[(2.6,.8),(2.9,1.5),(2.9,6.4),(2.4,8.0)]);drum(s,*c,4.1,2.8,3.2,1.9,glass=False);hoses(s,*c,2.8,4.1)
    P=[(12.4,8.2),(12.9,9.7),(11.3,12.1),(8.6,12.7),(2.0,11.6),(-5.0,10.2),(-8.6,8.9),(-8.6,8.2),(9.0,8.0)];hump(s,P,1.9,greebs=((-3.6,2.2,9.6,10.2,11.2),),porthole=(5.2,10.5))
    s.panes((11.45,-1.55,11.95),(11.45,1.55,11.95),(12.85,1.55,9.85),(12.85,-1.55,9.85),3,(2.4,0,1.6))
    for q in(1,-1):s.window([(8.7,q*1.9,12.1),(10.9,q*1.9,11.75),(12.1,q*1.9,10.0),(8.7,q*1.9,10.0)],(0,q,0),.1);s.dome((7.7,q*3.72,3.6),(.35,q,0),1.35,.6);s.lamp((12.55,q*1.1,9.1),(1,0,.0),.2)
    for a in(-.55,-.1,.35):s.slats((c[0]+4.0*cos(a)-.05,c[0]+4.0*cos(a)+.22),(-.9,.9),(c[1]+4.0*sin(a)-.3,c[1]+4.0*sin(a)+.3),7,ax='y',mat='metal')
    A=[(3.0,2.3),(3.4,3.4),(3.2,7.6),(2.2,8.95)];T=[(y+.12,z) for y,z in((3.5,.45),(4.12,1.05),(4.12,4.9),(4.0,7.6),(2.7,9.05))];body(s,{-6.3:T,-9.6:A},(-6.3,-9.6),'main',panel=(.17,.05,'second'),bev=.06)
    o=(-9.0,0,5.7);s.lathe([(0,0),(2.9,0),(3.15,.5),(3.2,3.6),(2.9,4.8),(2.3,5.3),(0,5.3)],o,(-1,0,0),'second',n=56);s.staves([(3.13,.6),(3.18,1.3),(3.18,2.0)],o,(-1,0,0),14,'main',gap=.03);s.staves([(3.18,2.35),(3.16,3.6),(2.88,4.75)],o,(-1,0,0),14,'pale',gap=.03,start=pi/14);s.ring(3.12,.24,.3,(-11.18,0,5.7),(1,0,0),'trim',n=56)
    s.bell((-14.1,0,5.7),(-1,0,0),2.2,2.3);fire(s,(-15.4,0,5.7),(-1,0,0),2.0,5.4)
    for q in(1,-1):
        lift(s,10.6,q*1.6,1.4,.35);lift(s,-7.7,q*2.2,2.6,.9);s.rivets((-6.6,q*4.2,1.5),(-6.6,q*4.2,4.8),.3,.055)
        for u in(1,-1):plate(s,(-10.4,q*2.0,5.7+u*2.0),(-13.2,q*2.0,5.7+u*2.0),(-13.2,q*5.2,5.7+u*5.0),(-14.9,q*5.2,5.7+u*5.0),.34,'main')
        s.lathe([(0,-1.8),(.5,-1.7),(.75,-1.3),(.75,1.3),(.5,1.7),(0,1.8)],(-7.6,q*4.1,6.6),(1,0,0),'metal',n=28);[s.ring(.72,.1,.16,(-7.6+x,q*4.1,6.6),(1,0,0),'dark',n=28) for x in(-.9,.9)]
        plate(s,(12.6,q*2.6,1.1),(9.8,q*2.6,1.1),(10.8,q*6.4,.7),(9.4,q*6.4,.7),.4,'main')
ANV={'A':A2,'B':B2,'C':C2};HAM2={'A':K1,'B':K2,'C':K3}
def shut(s):
    """in flight: one flush door over each side, hatches over the six belt openings"""
    for q in(1,-1):
        for k in range(6):s.box((-3.4,3.4),(q*3.95,q*4.12),(.36+k*.66,1.04+k*.66),'pale' if k in(0,5) else 'main',bev=.03)
        for x in(-3.5,3.5):s.box((x-.76,x+.76),(q*3.8,q*4.14),(.38,1.75),'second',panel=(.1,.04,'main'),bev=.03)
        s.box((-5.8,-5.5),(q*1.5-.76,q*1.5+.76),(.38,1.75),'second',bev=.03)
    s.box((-5.6,5.6),(-3.95,3.95),(.3,.5),'dark',bev=.03)
def skins(m):
    m['trim']=m['pale'].copy();c=m['cloth2']=bpy.data.materials.new('cloth2');c.use_nodes=True;t=c.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.8
    # coated grey tent cloth: a fine weave, soft creases, some dirt low down
    g=t.nodes.new('ShaderNodeTexCoord');cr=t.nodes.new('ShaderNodeTexNoise');cr.inputs['Scale'].default_value=1.6;cr.inputs['Detail'].default_value=7;cr.inputs['Distortion'].default_value=1.2;w=t.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=60;x=t.nodes.new('ShaderNodeValToRGB');x.color_ramp.elements[0].position=.3;x.color_ramp.elements[0].color=(.15,.155,.165,1);x.color_ramp.elements[1].position=.7;x.color_ramp.elements[1].color=(.3,.31,.325,1)
    b1=t.nodes.new('ShaderNodeBump');b1.inputs['Strength'].default_value=.35;b1.inputs['Distance'].default_value=.12;b2=t.nodes.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.12;b2.inputs['Distance'].default_value=.02
    for n in(cr,w):t.links.new(g.outputs['Object'],n.inputs['Vector'])
    t.links.new(cr.outputs[0],x.inputs[0]);t.links.new(x.outputs[0],b.inputs['Base Color']);t.links.new(cr.outputs[0],b1.inputs['Height']);t.links.new(w.outputs[0],b2.inputs['Height']);t.links.new(b1.outputs[0],b2.inputs['Normal']);t.links.new(b2.outputs[0],b.inputs['Normal'])
COAT2={'A':dict(main=(.18,.195,.212),second=(.09,.097,.106),pale=(.34,.36,.38),trim=(.27,.22,.11)),'B':dict(main=(.25,.268,.29),second=(.12,.128,.138),pale=(.17,.175,.18),trim=(.27,.22,.11)),'C':dict(main=(.125,.137,.15),second=(.075,.078,.083),pale=(.38,.385,.39),trim=(.27,.22,.11))}
VIEWS['fly']=((27,-30,25),(-1.4,0,18.0),40)
def tree(objs):
    vs=[];fs=[]
    for o in objs:
        k=len(vs);w=o.matrix_world;vs+=[w@v.co for v in o.data.vertices];fs+=[[k+i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(vs,fs)
def joined(objs,name):
    """is every part touching the rest? groups of parts that hang loose are printed"""
    O=[o for o in objs if len(o.data.vertices) and o.data.materials[0].name!='flame'];T=[tree([o]) for o in O];n=len(O);P=list(range(n));B=[]
    for o in O:q=[o.matrix_world@v.co for v in o.data.vertices];B.append([(min(p[i] for p in q),max(p[i] for p in q)) for i in range(3)])
    def f(i):
        while P[i]!=i:i=P[i]
        return i
    for i in range(n):
        for j in range(i):
            if f(i)!=f(j) and all(B[i][a][0]<=B[j][a][1]+.02 and B[j][a][0]<=B[i][a][1]+.02 for a in range(3)):
                ok=bool(T[i].overlap(T[j]))
                if not ok:
                    for a,b in((i,j),(j,i)):  # one part wholly inside the other
                        p=O[a].matrix_world@O[a].data.vertices[0].co;h=T[b].find_nearest(p)
                        if h[0] is not None and (p-h[0]).dot(h[1])<0:ok=True
                if ok:P[f(i)]=f(j)
    G={}
    for i in range(n):G.setdefault(f(i),[]).append(i)
    G=sorted(G.values(),key=len);print('JOINED',name,n,'parts,',len(G)-1,'loose groups')
    for g in G[:-1][:14]:print('   loose:',len(g),O[g[0]].data.materials[0].name,B[g[0]] and [tuple(round(x,2) for x in b) for b in B[g[0]]])
def sealed(objs,name):
    """rays from the inside of the shut Anvil: how many get out?"""
    import random;R=random.Random(4);t=tree([o for o in objs if len(o.data.vertices) and o.data.materials[0].name!='flame']);out=[];N=60000
    for _ in range(N):
        o=V((R.uniform(-3.2,3.2),R.uniform(-3.4,3.4),R.uniform(.8,4.6)));d=V((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized()
        if t.ray_cast(o,d)[0] is None:out.append(o+d*6)
    print('SEALED',name,N,'rays,',len(out),'got out',[tuple(round(x,1) for x in p) for p in out[:5]])
if __name__=='__main__':
    # check AB = Hammer A with Anvil B; one letter = the pair
    chk=sys.argv[1]=='check';out=sys.argv[1];views=['ground','fly'] if chk else sys.argv[3].split(',')
    for k in(sys.argv[2:] if chk else sys.argv[2]):
        for v in views:
            m=scene();skins(m);m['flame']=flame();paint(m,**COAT2[k[0]]);n=m['cloth2'].node_tree.nodes.get('Mix')
            s=Ship(m);air=v in('fly','bare');z=6.47;t=0
            if v!='bare':
                z=ANV[k[-1]](s,air)
                if air:shut(s)
                t=s.carve() if not air else s.carve(own=[((-3.7,3.7),(-3.9,3.9),(.5,4.33))]);guns(z)
            if air:h=Ship(m);HAM2[k[0]](h);h.carve(own=[ROOM]);t=(t,h.tris)
            if chk:
                bpy.context.view_layer.update();joined(s.objs,'Anvil '+k+' '+v)
                if air:joined(h.objs,'Hammer '+k);sealed(s.objs+h.objs,k);sealed(s.objs,k+' Anvil alone')
                continue
            if air:s.objs+=h.objs
            P=[p.matrix_world@q.co for p in s.objs for q in p.data.vertices];print('ANVIL',k,v,'tris',t,[(round(min(p[i] for p in P),1),round(max(p[i] for p in P),1)) for i in range(3)],flush=True)
            if air:
                for o in list(bpy.data.objects):
                    if o.name.startswith(('BTX_beltD','BTX_port','bay','intake')):o.hide_render=True
                    elif o.type=='MESH' and (o in s.objs or o.name.startswith('BTX_')):
                        w_=o.matrix_world.copy();o.parent=None;o.matrix_world=M.Translation((0,0,12))@w_
                        if v=='bare' and o not in s.objs:o.hide_render=True
            n,side,cam=JOB[v];shot(f'{out}/{n}{k}_{side}.jpg',cam,(w:=int(sys.argv[5]),w*3//4),int(sys.argv[4]))
