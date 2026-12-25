# Twelve looks for the dropship (the HQ), A to L, all round the same bay, six belt intakes and two guns.
# usage: python3 ships.py <out folder> <letters, e.g. ACF> [views, e.g. front,back] [samples] [width]     (python with bpy)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
PL=(.13,.05,'main');PD=(.13,.05,'second')
def body(s,sec,xs,mat='main',**k):
    """convex block: one outline (y,z) at each x; sec = {x: [(y,z)..]} given for y>0, mirrored"""
    s.hull([(x,q*y,z) for x in xs for y,z in sec[x] for q in(-1,1)],mat,cut=True,**k)
def pod(s,x,y,z0,z1,r,mat='pale',bell=.8,L=1.05,cap='dark',rings=(.25,.72),staves=8,**k):
    """an upright engine: round barrel, bands, cap and a bell under it"""
    h=z1-z0;q=r-.07;P=[(q*.62,0),(q*.86,h*.05),(q,h*.16),(q,h*.80),(q*.9,h*.91),(q*.62,h*.98),(q*.6,h)];s.lathe(P,(x,y,z0),(0,0,1),'dark',**k)
    for a,b,m in((.17,rings[0]-.025,mat),(rings[0]+.05,rings[-1]-.05,mat),(rings[-1]+.05,.805,mat)):
        if b-a>.04:s.staves([(q,h*(a+(b-a)*i/3)) for i in range(4)],(x,y,z0),(0,0,1),staves,m,**k)
    s.staves([(q,h*.825),(q*.955,h*.87),(q*.9,h*.91),(q*.76,h*.95)],(x,y,z0),(0,0,1),staves,mat,**k);s.staves([(q*.7,h*.02),(q*.86,h*.05),(q*.95,h*.1),(q,h*.15)],(x,y,z0),(0,0,1),staves,mat,**k)
    for q in rings:s.ring(r-.03,.1,.22,(x,y,z0+h*q),(0,0,1),'dark',**k)
    s.lathe([(r*.5,0),(r*.5,.16),(r*.3,.24),(0,.24)],(x,y,z1-.02),(0,0,1),cap,**k)
    s.bell((x,y,z0+.06),(0,0,-1),bell,L,**k)
def PLATE(s,X,sh,spans,n,mat,t=.085):
    """armour plates over a rounded hull. X = [(x, half width, bottom, top)], sh(angle) = outline (across, up, height of the widest point), spans = [(x0,x1)], n plates over the back"""
    def f(x,a,h):
        for A,B in zip(X,X[1:]):
            if A[0]<=x<=B[0]:
                w=(x-A[0])/(B[0]-A[0])
                if len(X)>9:w=w*w*(3-2*w)
                hw,z0,z1=[A[i]+(B[i]-A[i])*w for i in(1,2,3)];break
        c,u,m=sh(a);zc=z0+(z1-z0)*m;g=1+h/max(.6,min(hw,(z1-z0)/2));return(x,hw*c*g,zc+((z1-zc) if u>0 else(zc-z0))*u*g)
    for x0,x1 in spans:
        for i in range(n):
            a0=-.62+(pi+1.24)*i/n+.012;a1=-.62+(pi+1.24)*(i+1)/n-.012;s.skin(f,(x0,x1),(a0,a1),mat,t,(8,8),cut=True)
# ---- A: the ship there is now, finished with care ----
def A(s):
    sec={-5.7:[(2.7,1.75),(3.1,3.0),(2.9,4.5),(1.9,5.2)],-4.5:[(4.05,.4),(4.35,1.3),(4.35,4.5),(3.3,5.6),(1.5,6.1)],4.3:[(4.05,.4),(4.35,1.3),(4.35,4.5),(3.3,5.6),(1.5,6.1)],6.0:[(2.3,.9),(2.8,2.0),(2.7,3.3),(2.0,4.1)]}
    body(s,sec,sec,'pale',panel=(.13,.06,'main'),bev=.07)
    for x in(-3.75,-1.25,1.25,3.75):
        for q in(1,-1):s.rib([(x,q*4.45,4.3),(x,q*4.42,4.62),(x,q*3.36,5.7),(x,q*1.5,6.2)],.34,.24,'pale',cut=True)
    s.hull([(x,y*q,z) for x,y,z in((-4.3,1.3,6.0),(4.5,1.3,6.0),(-3.9,1.05,6.42),(3.9,1.05,6.42)) for q in(1,-1)],'pale',panel=(.12,.04,'second'))
    s.gunring(6.55,6.3);s.slats((-.95,.95),(-.7,.7),(6.4,6.62),7)
    s.panes((4.62,-2.75,5.42),(4.62,2.75,5.42),(5.9,1.95,4.28),(5.9,-1.95,4.28),4,(1.2,0,1.35))
    for y in(-1.5,1.5):s.lamp((6.0,y*1.25,1.7),(1,0,0),.16)
    s.box((5.7,6.12),(-1.2,1.2),(1.2,3.1),'pale',panel=(.12,.05,'second'))
    pod(s,5.0,5.0,2.25,6.1,1.15,mirror='xy')
    s.beam((3.6,3.6,4.75),(5,5,4.75),.85,.6,'second',panel=(.1,.04,'main'),mirror='xy',cut=True);s.beam((4.1,3.6,3.2),(5,5,3.2),.4,.36,'dark',mirror='xy')
    s.ram((4.6,3.4,2.2),(5.45,3.7,.4),.16,mirror='xy');s.foot((5.45,3.75,0),.62,mirror='xy')
    for y in(-1.5,1.5):s.bell((-5.5,y,3.5),(-1,0,0),.72,.7)
    s.greeb((-5.72,-.6,4.4),(-5.72,.6,4.4),(-5.72,.6,2.0),(-5.72,-.6,2.0),(-1,0,0),3,4,size=(.14,.3))
    for x in(-2.5,0,2.5):
        for q in(1,-1):s.greeb((x-.9,q*1.75,6.0),(x+.9,q*1.75,6.0),(x+.9,q*3.1,5.68),(x-.9,q*3.1,5.68),(0,q*.27,1),int(x*2+q+20),4,size=(.13,.36))
    s.tube([(-4.4,3.0,5.75),(-3.2,2.55,5.95),(-2.9,1.5,6.2)],.1,'copper',mirror='xy')
# ---- B: long shoulders. Two great engines lie along the roof edges ----
def B(s):
    sec={-5.4:[(3.0,1.75),(3.3,3.4),(2.6,5.0)],-4.4:[(4.0,.4),(4.1,4.4),(3.0,5.6)],4.6:[(4.0,.4),(4.1,4.4),(3.0,5.6)],6.1:[(2.6,.55),(3.0,1.6),(1.7,3.4)]}
    body(s,sec,sec,'main',panel=(.16,.06,'second'),bev=.08)
    for q in(1,-1):
        o=(-5.4,q*4.0,5.75);s.lathe([(.95,0),(1.2,.25),(1.28,.9),(1.28,7.2),(1.22,8.2),(1.0,9.3),(.62,10.1),(.3,10.35),(0,10.4)],o,(1,0,0),'dark',n=40,cut=True)
        for i,(a,b) in enumerate(((.12,.55),(.85,2.25),(2.55,4.0),(4.3,5.75),(6.05,7.35))):s.staves([(1.28 if a>.5 else 1.12+.12*j/3,a+(b-a)*j/3) for j in range(4)],o,(1,0,0),8,'main' if i==3 else 'pale',start=.39,cut=True)
        s.staves([(1.27,7.65),(1.2,8.35),(1.0,9.25),(.72,9.92)],o,(1,0,0),8,'pale',start=.39,cut=True);s.lathe([(.62,0),(.45,.4),(.2,.58),(0,.62)],(o[0]+9.95,o[1],o[2]),(1,0,0),'metal')
        for x in(.7,2.4,4.15,5.9,7.5):s.ring(1.31,.14,.26,(o[0]+x,o[1],o[2]),(1,0,0),'dark',cut=True)
        s.bell((-5.3,q*4.0,5.75),(-1,0,-.42),1.12,1.35)
        for x in(-4.5,3.95):  # lifting nozzles swing out from under the barrels
            s.bell((x,q*4.6,4.5),(0,q*.12,-1),.62,.85);s.cyl((x,q*4.3,5.4),(x,q*4.6,4.4),.44,'dark')
        for x in(-1.6,0,1.6):s.beam((x,q*5.28,5.2),(x,q*5.28,6.3),.5,.12,'metal',up=(1,0,0))
        for x in(-3.6,-1.2,1.2,3.4):s.beam((x,q*1.6,6.15),(x,q*2.9,6.0),.42,.4,'dark')
        s.tube([(3.0,q*1.75,6.35),(1,q*1.95,6.3),(-1,q*1.95,6.3),(-3.8,q*1.75,6.35)],.11,'copper')
        s.greeb((-4.2,q*4.12,4.1),(-3.9,q*4.12,4.1),(-3.9,q*4.12,2.2),(-4.2,q*4.12,2.2),(0,q,0),3,2,size=(.1,.14))
    s.hull([(x,q*y,z) for x,y,z in((-4.6,1.9,5.4),(4.2,1.9,5.4),(-4.2,1.5,6.3),(3.4,1.5,6.3)) for q in(1,-1)],'pale',panel=(.13,.05,'main'));s.gunring(6.95,6.2);s.slats((-.9,.9),(-1.1,1.1),(6.25,6.5),6);s.box((-5.62,-5.3),(-1.9,1.9),(2.0,4.3),'pale',panel=(.14,.06,'second'));s.greeb((-5.6,-1.5,4.0),(-5.6,1.5,4.0),(-5.6,1.5,2.3),(-5.6,-1.5,2.3),(-1,0,0),5,9)
    s.hull([(4.0,1.75,5.5),(4.0,-1.75,5.5),(4.0,1.4,6.2),(4.0,-1.4,6.2),(5.9,1.5,3.6),(5.9,-1.5,3.6),(5.4,1.2,5.0),(5.4,-1.2,5.0)],'pale',bev=.07)
    s.panes((5.4,-1.1,5.0),(5.4,1.1,5.0),(5.9,1.4,3.75),(5.9,-1.4,3.75),3,(1,0,.38));s.panes((4.2,-1.25,6.1),(4.2,1.25,6.1),(5.32,1.12,5.1),(5.32,-1.12,5.1),3,(.85,0,1.0))
    s.hull([(5.4,q*2.5,z) for q in(1,-1) for z in(.5,1.5)]+[(6.35,q*1.9,z) for q in(1,-1) for z in(.45,1.0)],'dark')
    for y in(-2.2,2.2):s.lamp((5.55,y,2.25),(1,0,.3),.17)
    s.beam((4.7,3.0,1.5),(5.5,4.3,.45),.5,.42,'dark',mirror='xy');s.foot((5.5,4.35,0),.6,mirror='xy')
    return 6.97
# ---- C: the ball. A round armoured lander ----
def C(s):
    R=6.0;zc=4.35;prof=[(R*cos(a),R*sin(a)) for a in[math.radians(q) for q in range(-42,91,6)]]
    prof=[(3.2,prof[0][1]-.35)]+[p for p in prof if p[1]<4.35]+[(4.05,4.42),(0,4.42)];s.lathe(prof,(0,0,zc),(0,0,1),'second',n=64,cut=True)
    bands=[(-33,-9,12),(-6,20,12),(23,46,8)];tone=['main','pale','main','pale']
    for b,(a0,a1,n) in enumerate(bands):
        for i in range(n):
            t0=2*pi*(i+.03)/n+(pi/8 if b==2 else 0);t1=2*pi*(i+.97)/n+(pi/8 if b==2 else 0);bm=bmesh.new();G=[]
            for rr in(R-.02,R+.17):
                L=[]
                for u in range(7):
                    L.append([bm.verts.new((rr*cos(math.radians(a0+(a1-a0)*v/5))*cos(t0+(t1-t0)*u/6),rr*cos(math.radians(a0+(a1-a0)*v/5))*sin(t0+(t1-t0)*u/6),zc+rr*sin(math.radians(a0+(a1-a0)*v/5)))) for v in range(6)])
                G.append(L)
            I,O=G
            for u in range(6):
                for v in range(5):bm.faces.new((O[u][v],O[u+1][v],O[u+1][v+1],O[u][v+1]));bm.faces.new((I[u][v],I[u][v+1],I[u+1][v+1],I[u+1][v]))
            for u in range(6):bm.faces.new((I[u][0],I[u+1][0],O[u+1][0],O[u][0]));bm.faces.new((I[u][5],O[u][5],O[u+1][5],I[u+1][5]))
            for v in range(5):bm.faces.new((I[0][v],O[0][v],O[0][v+1],I[0][v+1]));bm.faces.new((I[6][v],I[6][v+1],O[6][v+1],O[6][v]))
            a=(t0+t1)/2%(2*pi);nose=b==1 and (a<.5 or a>2*pi-.5)
            if nose:
                bm.free();continue
            s.add(bm,tone[b],bev=.05,smooth=True,cut=True)
    # window band across the nose, set in the gap of the pale belt
    for i in range(-2,3):
        t=i*.2;P=[(R*1.012*cos(math.radians(e))*cos(t+d),R*1.012*cos(math.radians(e))*sin(t+d),zc+R*1.012*sin(math.radians(e))) for e,d in((17,-.088),(17,.088),(-3,.088),(-3,-.088))]
        s.window(P,(cos(t),sin(t),.12),.12)
    for z,r in((4.02,6.08),):s.ring(r-.12,.3,.2,(0,0,zc-.75),(0,0,1),'dark',n=64,cut=True)
    s.ring(3.75,.42,.55,(0,0,zc+4.35),(0,0,1),'pale',n=48);s.box((-3.3,3.3),(-1.15,1.15),(8.7,9.0),'pale',panel=(.13,.05,'main'));s.gunring(9.25,8.9,r=1.03)
    for q in(1,-1):s.greeb((-2.2,q*1.4,8.78),(2.2,q*1.4,8.78),(1.8,q*3.1,8.78),(-1.8,q*3.1,8.78),(0,0,1),7+q,11)
    for i in range(24):
        a=2*pi*i/24
        s.beam((3.95*cos(a),3.95*sin(a),8.95),(3.95*cos(a),3.95*sin(a),9.12),.2,.2,'dark',up=(1,0,0))
    for q in(1,-1):s.lathe([(0,-.05),(.62,-.03),(.7,.08),(.5,.18),(0,.2)],(-R*.93,q*1.4,zc+1.9),(-1,q*.24,.33),'dark');s.lathe([(0,0),(.34,0),(.3,.27),(0,.3)],(-R*.93,q*1.4,zc+1.9),(-1,q*.24,.33),'metal')
    for a in(38,142,218,322):  # legs: broad, folded, each with an engine beside it
        t=math.radians(a);c,q=cos(t),sin(t);k,j=(4.95,3.05);sx,sy=math.copysign(1,c),math.copysign(1,q)
        s.bell((sx*4.85,sy*3.05,1.75),(0,0,-1),.72,1.05);s.cyl((sx*4.7,sy*2.95,2.6),(sx*4.85,sy*3.05,1.7),.55,'dark')
        s.beam((sx*4.0,sy*3.25,3.75),(sx*5.75,sy*4.8,1.8),.85,.7,'pale',panel=(.1,.04,'main'));s.ram((sx*5.65,sy*4.7,2.0),(sx*5.65,sy*4.75,.45),.24);s.foot((sx*5.65,sy*4.75,0),.7)
    return 9.27
# ---- D: strider. A low hull hung from four tall legs, engines in the shoulders ----
def D(s):
    sec={-5.6:[(1.8,1.8),(2.6,3.2),(1.7,4.9)],-4.2:[(3.6,.7),(4.1,2.4),(4.1,4.4),(2.6,5.6)],4.0:[(3.6,.7),(4.1,2.4),(4.1,4.4),(2.6,5.6)],5.9:[(1.2,.9),(2.1,2.3),(1.3,3.5)]}
    body(s,sec,sec,'second',panel=(.14,.06,'main'),bev=.08)
    s.hull([(x,q*y,z) for x,y,z in((-3.9,1.5,5.4),(3.9,1.5,5.4),(-3.4,1.1,6.35),(3.4,1.1,6.35)) for q in(1,-1)],'pale',panel=(.13,.05,'second'));s.gunring(7.0,6.2)
    m={'mirror':'xy'}
    s.beam((2.9,2.2,5.6),(4.7,4.1,6.7),1.1,.95,'pale',panel=(.13,.05,'main'),bev=.09,**m)      # thigh, up and out
    s.lathe([(.0,-.75),(.8,-.75),(.95,-.6),(.95,.6),(.8,.75),(0,.75)],(4.75,4.2,6.7),(1,-1,0),'dark',n=28,**m) # knee
    s.lathe([(.0,-.85),(.5,-.85),(.5,.85),(0,.85)],(4.75,4.2,6.7),(1,-1,0),'metal',n=20,**m)
    s.hull([(4.75+a*c-b*d,4.2+a*d+b*c,z) for z,w,v in((6.75,.42,.62),(4.6,.5,.72),(1.6,.24,.3)) for a in(-v,v) for b in(-w,w) for c,d in((.707,.707),)]+[(5.35,4.85,1.6)],'pale',panel=(.12,.05,'main'),bev=.08,**m)
    s.ram((3.5,3.0,4.9),(4.75,4.15,4.0),.2,**m);s.ram((5.2,4.65,2.2),(5.35,4.8,.4),.27,**m);s.foot((5.35,4.8,0),.72,**m)
    s.bell((5.55,5.05,5.1),(.12,.12,-1),.72,1.15,**m);s.cyl((5.3,4.8,6.2),(5.55,5.05,5.0),.5,'dark',**m)          # engines outside the shins
    s.lathe([(.55,0),(.66,.2),(.5,.8),(0,.95)],(5.42,4.92,6.0),(.1,.1,1),'metal',**m)
    s.panes((4.35,-2.0,5.0),(4.35,2.0,5.0),(5.75,1.25,3.65),(5.75,-1.25,3.65),3,(1.1,0,1.15));s.window([(5.98,-1,2.9),(5.98,1,2.9),(5.95,.8,2.1),(5.95,-.8,2.1)],(1,0,-.05))
    for y in(-1.55,1.55):s.lamp((5.7,y,1.7),(1,0,-.1),.17)
    s.tube([(3.2,1.0,6.0),(3.9,2.6,6.5),(4.55,3.6,6.8)],.1,'copper',**m);s.tube([(2.7,1.2,6.1),(3.4,2.9,6.5),(4.3,3.85,7.0)],.08,'dark',**m)
    s.slats((-1,1),(-.8,.8),(6.3,6.55),7)
    s.hull([(-5.75,q*y,z) for q in(1,-1) for y,z in((1.5,2.0),(2.1,3.2),(1.3,4.5))]+[(-5.3,q*y,z) for q in(1,-1) for y,z in((1.5,1.95),(2.2,3.2),(1.4,4.6))],'pale',panel=(.14,.06,'second'),bev=.06)
    for y in(-.95,.95):s.lathe([(.5,0),(.62,.22),(.62,.4),(.42,.4),(.34,.1),(0,.1)],(-5.7,y,3.25),(-1,0,0),'metal')
    for x in(-2.6,0,2.6):
        for q in(1,-1):s.greeb((x-1,q*2.7,5.52),(x+1,q*2.7,5.52),(x+1,q*3.9,4.6),(x-1,q*3.9,4.6),(0,q*.62,.78),int(x*2+q*3+30),3,size=(.13,.33))
    return 7.02
# ---- E: sky crane. The bay hangs as a cargo box under a girder ship ----
def E(s):
    s.box((-4.3,4.3),(-4.0,4.0),(.35,4.9),'main',cut=True,panel=(.18,.07,'second'),bev=.08)
    for x in(-4.3,4.3):
        for y in(-4.0,4.0):s.box((x-.22,x+.22),(y-.22,y+.22),(.3,5.05),'pale',cut=True)
    for i in range(6):
        for q in(1,-1):
            if q>0:s.box((4.3,4.46),(-3.3+i*1.2,-2.75+i*1.2),(.9,4.4),'main',bev=.04)
            else:s.box((-4.46,-4.3),(-3.3+i*1.2,-2.75+i*1.2),(1.9,4.4),'main',bev=.04)
    T=[(y,z) for y in(-1.35,1.35) for z in(6.0,7.6)]
    for y,z in T:s.beam((-5.6,y,z),(4.6,y,z),.32,.32,'pale')
    n=6
    for y in(-1.35,1.35):
        for i in range(n):
            x0=-5.4+i*1.65;x1=x0+1.65;s.beam((x0,y,6.0 if i%2 else 7.6),(x1,y,7.6 if i%2 else 6.0),.2,.2,'metal')
    for i in range(n+1):s.beam((-5.4+i*1.65,-1.35,7.6),(-5.4+i*1.65,1.35,7.6),.22,.22,'pale');s.beam((-5.4+i*1.65,-1.35,6.0),(-5.4+i*1.65,1.35,6.0),.22,.22,'pale')
    for x in(-3.3,0,3.3):s.lathe([(0,-1.0),(.45,-.98),(.75,-.7),(.75,.7),(.45,.98),(0,1.0)],(x,0,6.75),(1,0,0),'copper' if x==0 else 'metal',n=28)
    for x in(-3.6,3.6):
        for q in(1,-1):s.beam((x,q*3.6,4.95),(x,q*1.45,6.0),.4,.4,'dark');s.box((x-.4,x+.4),(q*3.6-.35,q*3.6+.35),(4.85,5.25),'dark')
    # engine quads on outriggers at both ends
    for x in(-4.9,4.0):
        for q in(1,-1):
            s.beam((x,q*1.3,6.8),(x,q*4.1,6.9),.6,.7,'second',panel=(.1,.04,'main'));s.box((x-.95,x+.95),(q*4.9-.95,q*4.9+.95),(6.3,7.9),'pale',panel=(.13,.05,'main'),bev=.12)
            for a in(-.45,.45):
                for b in(-.45,.45):s.bell((x+a,q*4.9+b,6.32),(0,0,-1),.42,.85)
            s.slats((x-.7,x+.7),(q*4.9-.65,q*4.9+.65),(7.88,8.08),5)
    # crew cabin: a glazed drum on the front
    s.hull([(4.5,q*1.5,z) for q in(1,-1) for z in(5.2,7.9)]+[(6.1,q*1.25,z) for q in(1,-1) for z in(5.3,6.9)]+[(5.3,q*1.4,z) for q in(1,-1) for z in(4.85,7.9)],'pale',bev=.1)
    s.panes((5.38,-1.3,7.75),(5.38,1.3,7.75),(6.06,1.14,6.95),(6.06,-1.14,6.95),2,(.8,0,.7));s.panes((6.11,-1.15,6.85),(6.11,1.15,6.85),(6.11,1.15,5.5),(6.11,-1.15,5.5),2,(1,0,0))
    for q in(1,-1):s.window([(4.75,q*1.48,7.5),(5.4,q*1.42,7.5),(5.8,q*1.33,6.2),(4.75,q*1.47,6.2)],(.05,q,0))
    s.gunring(8.0,7.6,at=((-2.6,0),(2.2,0)),r=1.08)
    for q in(1,-1):
        for x in(-5.0,5.0):s.beam((x*.9,q*3.6,3.6),(x*1.06,q*4.5,1.3),.42,.42,'dark');s.ram((x*1.05,q*4.4,1.5),(x*1.08,q*4.6,.4),.2);s.foot((x*1.08,q*4.6,0),.6)
    for y in(-2.6,2.6):s.lamp((4.45,y,4.62),(1,0,0),.15)
    for q in(1,-1):s.greeb((-3.2,q*1.9,4.92),(3.2,q*1.9,4.92),(3.2,q*3.7,4.92),(-3.2,q*3.7,4.92),(0,0,1),11+q,12);s.tube([(-3.3,q*.6,6.6),(-3.9,q*1.4,6.3),(-4.6,q*2.6,6.5),(-4.8,q*3.9,6.7)],.11,'copper');s.tube([(3.3,q*.6,6.6),(3.4,q*1.4,6.3),(3.8,q*2.6,6.5),(3.95,q*3.9,6.7)],.11,'copper')
    return 8.02
# ---- F: the wedge. A winged ship with a sharp nose ----
def F(s):
    s.hull([(-5.5,q*3.6,z) for q in(1,-1) for z in(1.8,5.4)]+[(-5.2,q*2.6,6.1) for q in(1,-1)]+[(3.6,q*4.17,z) for q in(1,-1) for z in(.46,4.5)]+[(-4.35,q*4.23,z) for q in(1,-1) for z in(.46,5.0)]+[(6.4,q*1.15,z) for q in(1,-1) for z in(1.0,1.9)]+[(3.4,q*2.2,5.6) for q in(1,-1)],'pale',panel=(.15,.05,'main'),cut=True,bev=.03)
    # wings: roots over the side doors, tips turned down as landing legs
    for q in(1,-1):
        s.hull([(3.2,q*3.6,4.45),(3.0,q*3.6,5.15),(-5.6,q*3.6,4.45),(-5.6,q*3.6,5.5),(-2.6,q*6.3,4.85),(-2.6,q*6.3,5.1),(-6.4,q*6.3,4.8),(-6.4,q*6.3,5.25)],'main',panel=(.18,.05,'second'),cut=True,bev=.05)
        s.hull([(3.35,q*3.55,4.6),(3.35,q*3.55,4.95),(-2.45,q*6.42,4.8),(-2.45,q*6.42,5.12),(2.7,q*3.55,4.6),(2.7,q*3.55,4.97),(-3.0,q*6.42,4.8),(-3.0,q*6.42,5.14)],'dark')
        s.hull([(-2.7,q*6.2,5.3),(-6.5,q*6.2,5.4),(-2.7,q*6.45,5.3),(-6.5,q*6.45,5.4),(-4.6,q*6.35,2.6),(-5.6,q*6.35,2.6),(-4.6,q*6.55,2.6),(-5.6,q*6.55,2.6)],'pale',panel=(.14,.04,'main'));s.ram((-5.1,q*6.35,2.9),(-5.1,q*5.9,.4),.2);s.foot((-5.1,q*5.75,0),.6)
        s.hull([(-3.6,q*2.75,5.9),(-6.0,q*2.75,5.9),(-3.6,q*3.1,5.9),(-6.0,q*3.1,5.9),(-5.8,q*3.55,8.7),(-6.8,q*3.55,8.7),(-5.8,q*3.7,8.7),(-6.8,q*3.7,8.7)],'pale',panel=(.14,.05,'second'),bev=.05) # fins
        s.beam((4.1,q*3.0,1.8),(4.95,q*3.35,.42),.5,.42,'dark');s.ram((4.0,q*2.9,2.6),(4.9,q*3.45,.6),.13);s.foot((5.0,q*3.4,0),.58)
        s.bell((-4.9,q*4.9,4.75),(0,0,-1),.7,.95);s.bell((-3.3,q*5.4,4.85),(0,0,-1),.5,.75)
        s.tube([(1.6,q*2.4,5.75),(-1,q*2.6,5.85),(-3.6,q*2.4,6.15)],.1,'copper')
        s.hull([(3.0,q*1.9,5.3),(-.4,q*1.9,5.6),(3.0,q*3.2,4.8),(-.4,q*3.3,4.9),(1.8,q*2.2,6.0),(-.4,q*2.2,6.1),(-.4,q*3.0,5.9),(1.8,q*2.9,5.7)],'main',panel=(.1,.05,'dark'))
    for y,z,r in((0,3.7,1.15),(-2.25,3.85,.95),(2.25,3.85,.95)):s.lathe([(r*.9,0),(r*1.0,.3),(r*.8,.7)],(-5.3,y,z),(-1,0,0),'dark');s.bell((-5.75,y,z),(-1,0,-.08),r,1.05)
    s.box((-4.6,3.0),(-1.35,1.35),(5.6,6.3),'pale',panel=(.13,.05,'main'),bev=.12);s.gunring(6.6,6.2,r=1.1)
    s.panes((3.75,-1.8,5.42),(3.75,1.8,5.42),(5.2,1.35,3.62),(5.2,-1.35,3.62),4,(1.6,0,1.35))
    for y in(-.75,.75):s.lamp((6.38,y,1.45),(1,0,0),.13)
    s.beam((5.2,0,3.55),(6.35,0,2.05),.3,.2,'dark')
    for q in(1,-1):s.greeb((-3.4,q*3.75,5.5),(1.0,q*3.75,5.17),(-1.2,q*5.2,5.18),(-4.6,q*5.4,5.3),(.05,q*.12,1),21+q,8,size=(.13,.36))
# ---- G: four great fan rings on arms ----
def G(s):
    def rr(x,hw,z0,z1,p=3.2,n=40):
        zc=(z0+z1)/2;hh=(z1-z0)/2;f=lambda v:math.copysign(abs(v)**(2/p),v)
        return[(x,hw*f(cos(2*pi*i/n)),zc+hh*f(sin(2*pi*i/n))) for i in range(n)]
    s.greeb((-6.02,-1.1,4.0),(-6.02,1.1,4.0),(-6.02,1.1,2.3),(-6.02,-1.1,2.3),(-1,0,0),6,6)
    s.loft([rr(-6.0,1.7,2.0,4.2),rr(-5.75,2.7,1.5,5.0),rr(-5.1,3.6,.9,5.7),rr(-4.2,4.2,.45,6.05),rr(3.9,4.2,.45,6.05),rr(4.9,3.7,.5,5.6),rr(5.7,2.7,.75,4.5),rr(6.1,1.5,1.2,3.3)],'second',cut=True)
    G_=[(-6.0,1.7,2.0,4.2),(-5.75,2.7,1.5,5.0),(-5.1,3.6,.9,5.7),(-4.2,4.2,.45,6.05),(3.9,4.2,.45,6.05),(4.9,3.7,.5,5.6),(5.7,2.7,.75,4.5),(6.1,1.5,1.2,3.3)];PLATE(s,G_,lambda t:(math.copysign(abs(cos(t))**.625,cos(t)),math.copysign(abs(sin(t))**.625,sin(t)),.5),[(-5.9,-5.15),(-5.05,-4.2),(-3.78,-1.58),(-1.12,1.12),(1.58,3.5),(4.0,4.85),(4.95,5.85)],9,'main')
    for x in(-4.0,-1.35,1.35,3.75):
        R=[(y*1.022,3.25+(z-3.25)*1.03) for _,y,z in rr(0,4.2,.45,6.05)];s.loft([[(x+d,y,z) for y,z in R] for d in(-.17,.17)],'pale',cut=True,bev=.04)
    s.box((-4.2,3.9),(-1.25,1.25),(5.85,6.4),'pale',panel=(.13,.05,'second'),bev=.1);s.gunring(6.6,6.3,r=1.08)
    for sx in(1,-1):
        for q in(1,-1):
            c=V((sx*5.15,q*5.25,5.7));d=V((sx*.16,q*.24,1)).normalized();r=1.62
            s.lathe([(r,-.65),(r+.14,-.72),(r+.3,-.45),(r+.34,.2),(r+.22,.62),(r+.08,.7),(r-.02,.5),(r-.06,0)],c,d,'pale',closed=True,n=48)
            s.ring(r+.27,.12,.2,c+d*-.12,d,'dark',n=48)
            s.lathe([(0,-.5),(.3,-.45),(.42,-.1),(.42,.2),(.25,.5),(0,.62)],c,d,'dark',n=24)
            u=d.orthogonal().normalized();w=d.cross(u)
            for i in range(9):
                a=2*pi*i/9;e=u*cos(a)+w*sin(a);g=d.cross(e);s.hull([c+e*R_+g*h*k+d*(z*h*.55+.1) for R_,k in((.35,.16),(r-.08,.34)) for h in(-1,1) for z in(.5,)]+[c+e*R_+g*h*k+d*(z*h*.55+.04) for R_,k in((.35,.16),(r-.08,.34)) for h in(-1,1) for z in(.5,)],'metal',bev=.0)
            for a in(0,2*pi/3,4*pi/3):e=u*cos(a)+w*sin(a);s.beam(c+e*.3-d*.42,c+e*(r+.05)-d*.42,.16,.14,'dark',up=d)
            s.beam((sx*3.5,q*3.2,5.1),c-V((sx*1.1,q*1.15,.1)),.75,.62,'second',panel=(.1,.04,'main'),cut=True);s.lathe([(0,-.55),(.45,-.55),(.45,.55),(0,.55)],c-V((sx*1.2,q*1.25,.1)),(1,-sx*q,0),'dark',n=20)
            s.tube([(sx*4.3,q*2.6,2.0),(sx*5.1,q*3.3,1.6),(sx*5.4,q*3.7,.5)],.2,'dark');s.foot((sx*5.4,q*3.75,0),.6)
    for i in range(-2,3):
        t=i*.42;p=lambda e,t:(4.35+1.62*cos(e)*cos(t*.8),3.1*cos(e*.8)*sin(t),3.35+2.05*sin(e)*1.0);s.window([p(.95,t-.18),p(.95,t+.18),p(.3,t+.18),p(.3,t-.18)],(cos(t),sin(t)*.7,.75),.16)
    for y in(-1.2,1.2):s.lamp((5.98,y,1.75),(1,0,0),.17)
# ---- H: hammerhead. A broad bridge, a narrow neck and one huge engine block ----
def H(s):
    s.box((-4.0,3.6),(-4.1,4.1),(.4,5.3),'main',cut=True,panel=(.16,.06,'second'),bev=.08)
    s.hull([(x,q*y,z) for x,y,z in((-4.2,2.0,5.2),(4.2,2.0,5.2),(-4.2,1.4,6.3),(4.2,1.4,6.3)) for q in(1,-1)],'pale',panel=(.13,.05,'main'),bev=.07);s.gunring(7.0,6.2,at=((-1.45,0),(1.5,0)),r=1.08)
    # head
    s.hull([(3.75,q*4.9,z) for q in(1,-1) for z in(2.7,6.1)]+[(5.3,q*5.5,z) for q in(1,-1) for z in(3.2,5.6)]+[(6.4,q*3.9,z) for q in(1,-1) for z in(3.2,4.4)]+[(4.4,q*3.8,6.7) for q in(1,-1)],'pale',panel=(.16,.06,'main'),cut=True,bev=.09)
    s.panes((4.75,-3.6,6.38),(4.75,3.6,6.38),(6.3,3.7,4.6),(6.3,-3.7,4.6),6,(1.15,0,1.0))
    s.hull([(3.7,q*3.3,z) for q in(1,-1) for z in(.4,3.6)]+[(5.6,q*2.5,z) for q in(1,-1) for z in(.4,3.7)],'second',panel=(.14,.05,'main'),cut=True,bev=.07)
    for q in(1,-1):s.slats((5.55,5.72),(q*1.35-.75,q*1.35+.75),(1.1,2.9),5,ax='y');s.lamp((6.33,q*2.9,3.7),(1,0,0),.18);s.lamp((6.33,q*3.4,3.7),(1,0,0),.18)
    for q in(1,-1):s.bell((4.75,q*4.75,3.0),(0,0,-1),.75,1.1);s.ram((4.2,q*3.6,3.2),(4.75,q*3.55,.4),.2);s.foot((4.9,q*3.55,0),.62)
    # engine block, high enough for the tail belts to run under it
    s.hull([(-3.7,q*3.9,z) for q in(1,-1) for z in(1.8,6.0)]+[(-5.4,q*3.9,z) for q in(1,-1) for z in(2.0,5.6)]+[(-3.7,q*2.8,6.9) for q in(1,-1)]+[(-5.2,q*2.8,6.7) for q in(1,-1)],'main',panel=(.16,.06,'second'),cut=True,bev=.1)
    for y in(-1.75,1.75):
        for z in(2.95,5.35):s.lathe([(1.18,0),(1.25,.3),(1.0,.5)],(-5.3,y,z),(-1,0,0),'dark');s.bell((-5.5,y,z),(-1,0,-.05),1.08,1.1)
    for q in(1,-1):
        s.box((-5.35,-3.75),(q*4.6-.75,q*4.6+.75),(2.9,5.4),'pale',panel=(.13,.05,'second'),bev=.14);s.slats((-5.2,-3.9),(q*4.6-.6,q*4.6+.6),(5.38,5.55),5);s.bell((-4.55,q*4.6,3.0),(0,0,-1),.75,1.05);s.ram((-4.4,q*3.5,2.6),(-5.0,q*3.55,.4),.2);s.foot((-5.0,q*3.55,0),.62)
        s.tube([(-3.8,q*2.2,6.3),(-1.5,q*2.6,5.5),(1.5,q*2.6,5.5),(3.9,q*2.4,6.2)],.16,'copper');s.tube([(-3.8,q*2.6,6.0),(-1.5,q*3.05,5.45),(1.5,q*3.05,5.45),(3.9,q*2.8,6.0)],.11,'dark');s.greeb((-3.4,q*3.2,5.3),(3.3,q*3.2,5.3),(3.3,q*4.0,5.3),(-3.4,q*4.0,5.3),(0,0,1),31+q,9,size=(.12,.33))
    return 7.02
# ---- I: the keep. Stepped armour, a fortress that can fly ----
def I(s):
    def oct(a,c,z,b=None):b=b or a;return[(x*a,y*(b-c),z) for x in(1,-1) for y in(1,-1)]+[(x*(a-c),y*b,z) for x in(1,-1) for y in(1,-1)]
    s.hull(oct(5.9,2.0,1.75)+oct(5.7,2.0,4.0),'main',cut=True,panel=(.18,.07,'second'),bev=.09);s.hull(oct(4.5,.8,.4,4.2)+oct(5.7,2.0,1.8),'dark',cut=True)
    s.hull(oct(5.95,2.0,4.0)+oct(5.95,2.0,4.55),'pale',cut=True,bev=.08)
    s.hull(oct(5.2,1.8,4.5)+oct(4.5,1.6,6.2),'main',panel=(.16,.06,'second'),cut=True,bev=.08);s.hull(oct(4.62,1.6,6.15)+oct(4.62,1.6,6.5),'pale',bev=.07)
    s.hull(oct(3.5,1.2,6.45,2.4)+oct(3.1,1.1,7.7,2.0),'main',panel=(.14,.05,'second'),bev=.07);s.hull(oct(3.6,1.2,7.65,2.35)+oct(3.6,1.2,7.95,2.35),'pale',bev=.06);s.gunring(8.25,7.9,r=1.05,at=((-2.2,0),(2.2,0)))
    for a in range(4):
        for i in range(5):  # battlements round the middle step
            t=-2.3+i*1.15
            p={0:(4.55,t),1:(-4.55,t),2:(t,4.55),3:(t,-4.55)}[a];d=(.16,.36) if a<2 else(.36,.16);s.box((p[0]-d[0],p[0]+d[0]),(p[1]-d[1],p[1]+d[1]),(6.45,6.95),'pale',bev=.04)
    m={'mirror':'xy'}
    s.hull([(3.6,3.6,z) for z in(1.8,7.0)]+[(5.7,4.3,1.8),(4.3,5.7,1.8),(5.6,4.4,5.3),(4.4,5.6,5.3),(4.6,4.0,7.3),(4.0,4.6,7.3),(5.7,5.0,1.8),(5.0,5.7,1.8),(5.5,5.0,5.0),(5.0,5.5,5.0)],'pale',panel=(.15,.06,'main'),cut=True,bev=.09,**m)
    s.bell((4.95,4.95,1.95),(0,0,-1),.62,.95,**m);s.lathe([(.62,0),(.66,.35),(.45,.5),(0,.5)],(4.45,4.45,7.1),(.1,.1,1),'dark',n=12,smooth=False,**m)
    s.beam((5.25,2.6,2.0),(5.45,2.95,.4),.75,.55,'dark',**m);s.foot((5.45,2.95,0),.62,**m)
    s.panes((4.72,-1.9,6.0),(4.72,1.9,6.0),(5.05,1.9,5.05),(5.05,-1.9,5.05),5,(1,0,.38));s.panes((3.22,-.75,7.5),(3.22,.75,7.5),(3.42,.75,6.75),(3.42,-.75,6.75),2,(1,0,.3))
    s.box((5.6,6.02),(-1.5,1.5),(1.9,3.7),'pale',panel=(.14,.06,'second'));[s.lamp((5.9,y,3.2),(1,0,0),.17) for y in(-2.2,2.2)]
    for y in(-1.9,0,1.9):s.bell((-5.65,y,3.0),(-1,0,0),.62,.6)
    s.box((-5.98,-5.6),(-3.2,3.2),(1.95,2.1),'dark')
    for q in(1,-1):s.greeb((-3.2,q*2.6,6.5),(3.2,q*2.6,6.5),(3.2,q*4.0,6.5),(-3.2,q*4.0,6.5),(0,0,1),41+q,12,size=(.14,.4))
    return 8.27
# ---- J: the whale. One smooth rounded back ----
def J(s):
    def sec(x,hw,z0,z1,n=44):
        zc=z0+(z1-z0)*.42;return[(x,hw*(abs(cos(t))**.62)*math.copysign(1,cos(t)),zc+((z1-zc) if sin(t)>0 else (zc-z0))*(abs(sin(t))**.8)*math.copysign(1,sin(t))) for t in[2*pi*i/n for i in range(n)]]
    X=[(-7.0,.5,4.9,5.7),(-6.4,1.3,3.7,5.9),(-5.5,2.7,2.3,6.2),(-4.4,3.9,1.0,6.7),(-3,4.35,.45,7.1),(-1,4.45,.4,7.45),(1.2,4.45,.4,7.5),(3.2,4.35,.4,7.15),(4.6,3.95,.5,6.3),(5.6,3.2,.75,5.2),(6.2,2.2,1.2,4.0),(6.45,1.1,1.8,3.1)]
    def at(x,k=1.):
        for a,b in zip(X,X[1:]):
            if a[0]<=x<=b[0]:
                t=(x-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);q=[a[i]+(b[i]-a[i])*t for i in(1,2,3)];return sec(x,q[0]*k,q[1]-.1*(k-1)*10,q[2]+(k-1)*3.2)
    xs=[-6.99+13.43*i/36 for i in range(37)];s.loft([at(x) for x in xs],'second',cut=True);PLATE(s,X,lambda t:((abs(cos(t))**.62)*math.copysign(1,cos(t)),(abs(sin(t))**.8)*math.copysign(1,sin(t)),.42),[(-6.8,-5.75),(-5.65,-4.8),(-4.4,-3.75),(-3.35,-1.4),(-1.0,1.0),(1.4,3.35),(3.75,4.55),(4.95,5.65),(5.75,6.35)],9,'main')
    for x in(-4.6,-3.55,-1.2,1.2,3.55,4.75):
        R=[at(x-.16,1.02),at(x+.16,1.02)];s.loft(R,'pale',cut=True,bev=.04)
    # belly plates: dark keel strakes along the lower jaw
    for q in(1,-1):
        for i in range(5):
            z=1.1+i*.42;s.tube([(4.9,q*(3.82-.08*i),z),(5.7,q*(3.05-.05*i),z+.08),(6.25,q*(2.1-.02*i),z+.12),(6.5,q*1.0,z+.15)],.09,'dark')
        s.lathe([(0,-.16),(.62,-.14),(.7,.0),(.6,.12),(0,.14)],(5.5,q*2.9,4.4),(.9,q*.75,.28),'pale',n=28);s.lathe([(0,0),(.48,0),(.4,.16),(.2,.25),(0,.28)],(5.56,q*2.95,4.42),(.9,q*.75,.28),'glass',n=28,bev=0)
        s.hull([(-5.4,q*.4,5.2),(-5.4,q*.4,5.75),(-6.9,q*.4,5.3),(-6.9,q*.4,5.75),(-6.5,q*3.6,6.7),(-7.4,q*3.9,7.0),(-6.5,q*3.6,6.9),(-7.4,q*3.9,7.12)],'pale',panel=(.14,.04,'main'),bev=.07)
        for x in(4.55,-4.75):  # flippers: thick curved paddles with two bells under each
            d=.35 if x>0 else -.5
            s.hull([(x+a,q*y,z) for a,y,z in((-.75,3.3,3.5),(.75,3.3,3.5),(-.75,3.3,4.5),(.75,3.3,4.5),(d-.95,5.0,3.55),(d+.95,5.0,3.55),(d-.95,5.0,4.35),(d+.95,5.0,4.35))]+[(x+d*1.6+a,q*6.1,z) for a in(-.5,.5) for z in(3.0,3.3)],'pale',panel=(.13,.05,'main'),cut=True,bev=.12)
            for a in(-.45,.5):s.bell((x+d+a,q*4.95,3.6),(0,0,-1),.5,.95)
        for x in(4.75,-4.9):s.ram((x,q*3.0,1.9),(x*1.08,q*3.35,.4),.18);s.foot((x*1.1,q*3.4,0),.55)
    s.gunring(7.95,7.2,r=1.08,at=((-2.35,0),(2.35,0)));s.panes((4.72,-1.6,6.18),(4.72,1.6,6.18),(5.72,1.45,4.98),(5.72,-1.45,4.98),4,(1.0,0,.92))
    for y in(-2.4,2.4):s.lathe([(.62,0),(.7,.25),(.7,.5),(.5,.5),(.4,.1),(0,.1)],(-5.15,y,3.3),(-1,0,-.1),'metal')
    return 7.97
# ---- K: the survivor. Patched together from what was left, no side like the other ----
def K(s):
    s.hull([(x,y,z) for x,y,z in((-4.6,-4.1,.4),(-4.6,4.1,.4),(4.2,-4.1,.4),(4.2,4.1,.4),(-4.6,-4.1,5.0),(-4.6,4.1,4.6),(4.2,-4.1,5.0),(4.2,4.1,4.6),(-4.4,-2.6,6.0),(4.0,-2.6,6.0),(-4.4,2.2,5.6),(4.0,2.2,5.6))],'main',cut=True,panel=(.15,.05,'second'),bev=.07)
    s.hull([(4.0,-3.6,.6),(4.0,2.6,.6),(5.8,-3.0,.9),(5.8,1.4,.9),(4.0,-3.6,4.2),(4.0,2.6,4.2),(5.8,-3.0,2.6),(5.8,1.4,2.6)],'second',panel=(.14,.05,'main'),cut=True,bev=.07)
    # cockpit from another ship, set off to one side
    s.lathe([(0,-1.6),(.9,-1.55),(1.3,-1.1),(1.35,.3),(1.15,1.0),(.6,1.6),(0,1.8)],(4.45,-2.1,5.0),(1,0,-.12),'pale',n=32,cut=True)
    for i in range(-2,3):
        t=i*.5;c=V((5.35,-2.1,4.9));p=lambda r,h,t:c+V((h,r*sin(t),r*cos(t)));s.window([p(1.18,-.35,t-.21),p(1.18,-.35,t+.21),p(.72,.42,t+.21),p(.72,.42,t-.21)],(.6,sin(t),cos(t)),.07)
    # patches, bolted over the holes
    import random;R=random.Random(4)
    for x,y,z,a,b,ax,m in((4.95,2.0,3.35,1.1,.9,'n','orange'),(-4.68,2.9,3.9,1.0,.7,'x','pale'),(-4.68,-2.4,3.2,1.2,1.0,'x','copper'),(-4.68,.2,4.6,.8,.5,'x','pale')):
        if ax=='x':
            s.box((x-.1,x+.06),(y-a,y+a),(z-b,z+b),m,bev=.03)
            for i in(-1,1):
                for j in(-1,0,1):s.cyl((x-.15,y+j*(a-.15),z+i*(b-.15)),(x-.05,y+j*(a-.15),z+i*(b-.15)),.07,'metal',n=6,bev=0)
    for x,y,a,b,m in((-3.0,3.0,1.1,.6,'pale'),(.6,3.1,.8,.55,'copper'),(2.9,2.9,.9,.6,'second')):s.hull([(x+i*a,y+j*b,5.12-.35*(j*b)+k-(y-3)*.38) for i in(-1,1) for j in(-1,1) for k in(0,.12)],m,bev=.03)
    # one great engine from a hauler, two small pods, one stub on a girder
    pod(s,-4.85,-4.95,2.4,7.6,1.35,'main',bell=1.0,L=1.35,rings=(.2,.5,.78));s.beam((-3.5,-3.6,5.2),(-4.85,-4.95,5.2),.95,.8,'dark',cut=True);s.beam((-3.7,-3.5,3.4),(-4.85,-4.95,3.4),.5,.4,'dark',cut=True)
    pod(s,4.95,4.9,2.3,5.2,1.0,'pale',bell=.72,L=1.0);s.beam((3.6,3.4,4.6),(4.95,4.9,4.6),.6,.5,'dark',cut=True)
    pod(s,5.0,-4.95,2.2,4.9,.95,'pale',bell=.7,L=.95);s.beam((3.6,-3.4,4.6),(5,-4.95,4.4),.6,.5,'second',cut=True)
    for a in((-4.4,3.4,5.2),(-4.4,3.4,3.6)):s.beam(a,(-5.0,5.0,a[2]-.1),.28,.28,'metal')
    s.beam((-4.4,3.4,3.7),(-5.0,5.0,5.0),.2,.2,'metal');pod(s,-5.0,5.0,2.9,5.6,.85,'second',bell=.95,L=1.25,rings=(.5,))
    # spine, guns at two heights, mast, cargo under a net on the roof
    s.box((-3.9,-.9),(-1.4,1.4),(5.7,6.35),'pale',panel=(.13,.05,'main'),bev=.09);s.box((1.0,3.8),(-1.35,1.35),(5.7,6.35),'main',panel=(.13,.05,'second'),bev=.09);s.gunring(6.9,6.3)
    for x,y,z,a,b,c,m in((-.2,2.3,5.6,.75,.6,.75,'second'),(-1.9,2.6,5.45,.6,.55,.6,'orange'),(-.1,.8,5.8,.7,.55,.6,'main'),(-.15,2.2,6.38,.55,.45,.5,'pale')):s.box((x-a,x+a),(y-b,y+b),(z,z+c),m,bev=.06)
    s.lathe([(0,-.9),(.45,-.85),(.55,-.6),(.55,.6),(.45,.85),(0,.9)],(1.7,2.55,5.85),(1,0,0),'copper');s.lathe([(0,-.9),(.45,-.85),(.55,-.6),(.55,.6),(.45,.85),(0,.9)],(-3.3,2.6,5.95),(1,0,0),'metal')
    s.beam((3.4,3.0,5.0),(3.2,3.0,8.4),.18,.18,'metal');s.beam((3.35,3.0,7.0),(2.4,3.0,5.4),.1,.1,'metal');s.lathe([(0,.0),(.35,.05),(.75,.3),(.78,.36),(.35,.13),(0,.08)],(3.2,3.0,8.3),(.6,.5,.7),'pale')
    for q,h in((1,.0),(-1,.0)):
        for x in(4.9,-4.95):s.ram((x*.9,q*3.0,1.9),(x*1.06,q*3.3,.4),.19);s.foot((x*1.08,q*3.35,0),.58)
    s.tube([(-4.4,-3.3,5.9),(-2.8,-3.1,6.15),(0,-2.9,6.2),(2.8,-3.0,6.1),(3.7,-2.6,6.0)],.12,'copper');s.tube([(-4.6,1.6,5.2),(-4.95,1.9,4.4),(-4.95,2.0,2.4)],.12,'copper')
    s.greeb((-4.62,-3.6,4.7),(-4.62,3.6,4.4),(-4.62,3.6,2.0),(-4.62,-3.6,2.0),(-1,0,0),52,10);s.greeb((5.8,-.6,2.5),(5.8,1.2,2.5),(5.8,1.2,1.1),(5.8,-.6,1.1),(1,0,0),53,5,size=(.12,.28));s.greeb((-3.4,-2.75,5.95),(3.6,-2.75,5.95),(3.6,-3.95,5.15),(-3.4,-3.95,5.15),(0,-.55,.83),54,9,size=(.13,.34))
    s.lamp((5.8,-2.2,1.9),(1,0,0),.2);s.lamp((5.8,-1.6,1.9),(1,0,0),.13);s.lamp((5.6,.9,2.75),(1,0,.6),.16)
    return 6.92
# ---- L: the beetle. Two wing cases lifted over the side doors ----
def L(s):
    def dome(x,hw,z0,z1,n=36,k=1.):return[(x,k*hw*cos(t),z0+((z1-z0)*k*abs(sin(t))**.85 if sin(t)>0 else -.05)) for t in[pi*i/(n-1) for i in range(n)]]
    B=[(-6.1,1.4,2.4,4.6),(-5.6,2.6,1.75,5.5),(-4.7,3.7,1.0,6.1),(-3.4,4.2,.4,6.4),(3.0,4.2,.4,6.4),(4.2,3.9,.4,6.0)];s.loft([dome(*b) for b in B],'second',cut=True)
    # thorax and head: overlapping hoods
    for i,(x0,x1,hw0,hw1,z0,z1) in enumerate(((3.3,4.7,4.35,4.0,6.6,6.1),(4.4,5.5,3.85,3.3,5.8,4.9),(5.2,6.3,3.1,2.0,4.7,3.4))):
        s.loft([dome(x0,hw0,.45,z0),dome(x0+.12,hw0+.06,.42,z0+.08),dome((x0+x1)/2,(hw0+hw1)/2+.1,.42,(z0+z1)/2+.14),dome(x1,hw1,.5,z1)],'pale' if i%2==0 else 'main',cut=True)
    # tail segments
    for i,(x0,x1,hw0,hw1,z0,z1) in enumerate(((-3.5,-4.6,4.3,3.9,6.55,6.2),(-4.4,-5.5,3.8,2.9,6.05,5.45),(-5.3,-6.3,2.8,1.7,5.3,4.5))):
        zb=(.42,1.0,1.75)[i];s.loft([dome(x0,hw0,zb,z0),dome((x0+x1)/2,(hw0+hw1)/2+.1,zb,(z0+z1)/2+.12),dome(x1,hw1,zb+.1,z1)],'pale' if i%2==0 else 'main',cut=True)
    # wing cases: thick curved shells hinged at the spine
    for q in(1,-1):
        bm=bmesh.new();N=20;W=9;H=V((0,q*1.25,6.75));G=[]
        for t in(0,.22):
            L_=[]
            for i in range(N+1):
                x=-3.7+7.3*i/N;e=max(0,1-abs((x+.1)/3.95)**3.2)**.5;row=[]
                for j in range(W+1):
                    u=j/W;ln=(1.2+3.9*e)*u;a=.52-.34*u-.32*u*u;y=ln;z=.95*sin(u*2.2)*.9+ln*.2*(1-u*.9)
                    row.append(bm.verts.new((x*(1-.0*u),q*(1.2+y),6.55+z-t)))
                L_.append(row)
            G.append(L_)
        T,U=G
        for i in range(N):
            for j in range(W):bm.faces.new((T[i][j],T[i+1][j],T[i+1][j+1],T[i][j+1]));bm.faces.new((U[i][j],U[i][j+1],U[i+1][j+1],U[i+1][j]))
        for i in range(N):bm.faces.new((T[i][0],U[i][0],U[i+1][0],T[i+1][0]));bm.faces.new((T[i][W],T[i+1][W],U[i+1][W],U[i][W]))
        for j in range(W):bm.faces.new((T[0][j],T[0][j+1],U[0][j+1],U[0][j]));bm.faces.new((T[N][j],U[N][j],U[N][j+1],T[N][j+1]))
        s.add(bm,'main',bev=.06,smooth=True)
        for x in(-2.6,0,2.6):s.ram((x,q*2.6,5.55),(x,q*4.1,7.0),.13)
        for x in(-3.2,-1.1,1.1,3.2):s.beam((x-.18,q*1.3,6.72),(x+.18,q*1.3,6.72),.5,.5,'dark')
        for x,y in((4.75,4.75),(-4.8,4.6)):
            o=V((x,q*y,2.45));d=V((math.copysign(.22,x),q*.3,1)).normalized();s.lathe([(.6,0),(.86,.12),(.95,.5),(.95,1.1),(.7,1.55),(0,1.7)],o,d,'dark')
            s.staves([(.86,.1),(.95,.4),(.96,.8),(.93,1.1)],o,d,6,'main');s.staves([(.9,1.2),(.74,1.5),(.5,1.68),(.2,1.76)],o,d,6,'pale')
            for a in range(3):e=d.orthogonal().normalized();e.rotate(__import__('mathutils').Quaternion(d,2*pi*a/3));s.bell(o+e*.42+d*.12,-d,.42,.95)
            s.beam((x*.85,q*3.3,3.6),(x,q*y,3.6),.7,.5,'dark',cut=True)
        for x in(5.0,-5.0):s.rib([(x*.9,q*2.6,1.6),(x*1.02,q*3.0,1.9),(x*1.06,q*3.3,.4)],.34,.34,'dark');s.foot((x*1.07,q*3.3,0),.55)
        for i,(a,b) in enumerate(((.62,.42),(1.05,.2))):s.lathe([(0,-.05),(.42-.1*i,-.03),(.46-.1*i,.06),(.38-.1*i,.12),(0,.14)],(5.95-.28*i,q*(1.1+1.05*i),3.6-.0*i+.12*i),(1,q*.35*(i+1),.45),'dark',n=24);s.lathe([(0,.1),(.34-.08*i,.1),(.25-.05*i,.22),(0,.27)],(5.95-.28*i,q*(1.1+1.05*i),3.6+.12*i),(1,q*.35*(i+1),.45),'glass',n=24,bev=0)
        s.lamp((6.2,q*.9,1.5),(1,0,0),.17)
    s.box((-3.9,3.7),(-1.15,1.15),(6.1,6.75),'pale',panel=(.13,.05,'second'),bev=.12);s.gunring(7.15,6.7,r=1.03)
    for y in(-1.5,1.5):s.lathe([(.55,0),(.65,.25),(.65,.45),(.45,.45),(.36,.1),(0,.1)],(-5.6,y,3.3),(-1,0,-.1),'metal')
    return 7.17
COATS={'B':dict(main=(.15,.17,.13),second=(.08,.09,.075)),'C':dict(main=(.2,.2,.19),pale=(.6,.56,.46)),'D':dict(main=(.16,.13,.11),second=(.085,.07,.062)),'F':dict(main=(.11,.145,.18),second=(.06,.08,.105)),'H':dict(main=(.23,.21,.17),second=(.11,.1,.085)),'I':dict(main=(.24,.22,.2),second=(.13,.12,.11)),'J':dict(main=(.12,.15,.165)),'K':dict(main=(.17,.18,.17),orange=(.33,.13,.045)),'L':dict(main=(.1,.13,.11),second=(.06,.07,.065))}
if __name__=='__main__':
    out=sys.argv[1];views=(sys.argv[3] if len(sys.argv)>3 else 'front,back').split(',');sm=int(sys.argv[4]) if len(sys.argv)>4 else 48;w=int(sys.argv[5]) if len(sys.argv)>5 else 960
    for k in sys.argv[2]:
        m=scene();paint(m,**COATS.get(k,{}));s=Ship(m);z=globals()[k](s) or 6.6
        at={'H':((-1.45,0),(1.5,0)),'E':((-2.6,0),(2.2,0)),'I':((-2.2,0),(2.2,0))}.get(k,((-2.35,0),(2.35,0)))
        guns(z,at);t=s.carve();P=[o.matrix_world@v.co for o in s.objs for v in o.data.vertices];print('SHIP',k,'tris',t,'bounds',[(round(min(p[i] for p in P),2),round(max(p[i] for p in P),2)) for i in range(3)],flush=True)
        for v in[v for v in views if v in VIEWS]:shot(f'{out}/{k}_{v}.jpg',v,(w,w*3//4),sm)
