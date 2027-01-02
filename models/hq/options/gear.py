# Landing gear for the Hammer, three looks (Jan 1, the user's "redesigned thicker Hammer skids with hydraulic landing and retracting landing gear"):
# A two long runners on four swinging arms a side   B four fat shoes on one thick hydraulic leg each, folding into wells with doors   C four outrigger legs with knees
# python3 gear.py <out> <letters> <views: low,corner,fly> <samples> <width> [g,...]     g = 1 down, 0 folded away; 'low'/'corner' stand on the ground, 'fly' is in the air
from round3 import *
def oleo(s,a,b,R,L,q=1,link=None):
    """a thick hydraulic leg: sleeve of fixed length L from a, polished rod to b, collars, a pipe down its side; link = way the scissor link points"""
    a,b=V(a),V(b);d=(b-a).normalized();D=(b-a).length;L=min(L,D-.12)
    s.lathe([(0,-.12),(R*.8,-.12),(R*1.08,0),(R*1.08,.16),(R,.22),(R,L-.3),(R*1.16,L-.24),(R*1.16,L-.06),(R*1.02,L),(0,L)],a,d,'second',n=32)
    for t in(.34,.62):s.lathe([(R*.98,L*t-.06),(R*1.09,L*t-.05),(R*1.09,L*t+.05),(R*.98,L*t+.06)],a,d,'metal',n=32,closed=True)
    s.cyl(a+d*(L-.05),b,R*.68,'silver',n=28)
    s.lathe([(0,-.2),(R*.95,-.2),(R*1.02,-.1),(R*1.02,.1),(R*.7,.2),(0,.2)],b-d*.12,-d,'dark',n=28)
    if link:
        k=V(link).normalized();c=d.cross(k).normalized();A=a+d*(L-.14)+k*R*1.1;B=b-d*.16+k*R*.95;m=(A+B)/2+k*min(.55,.2+.3*(D-L));
        for e in(-1,1):s.beam(A+c*e*R*.45,m+c*e*.07,.11,.14,'pale',up=k,bev=.03);s.beam(B+c*e*R*.45,m+c*e*.07,.11,.14,'pale',up=k,bev=.03)
        s.cyl(m-c*.2,m+c*.2,.085,'metal',n=14)
def joint(s,p,ax,r,w,mat='dark'):
    """a pin with a fat knuckle round it"""
    p=V(p);ax=V(ax).normalized();s.lathe([(0,-w/2),(r*.9,-w/2),(r,-w/2+.05),(r,w/2-.05),(r*.9,w/2),(0,w/2)],p,ax,mat,n=28)
    for e in(-1,1):s.lathe([(r*.5,0),(r*.5,.07),(r*.3,.1),(0,.1)],p+ax*e*w/2,ax*e,'metal',n=18)
def arm(s,a,b,w,h,mat='main',up=(0,0,1),waist=.82):
    """a cast arm: thick at both ends, slimmer between"""
    a,b=V(a),V(b);d=(b-a).normalized();x=d.cross(V(up)).normalized();y=x.cross(d);R=[]
    for t,g in((0,1),(.16,1),(.36,waist),(.66,waist),(.86,.95),(1,.92)):R.append([a.lerp(b,t)+x*(w/2*g*math.copysign(abs(cos(e))**.5,cos(e)))+y*(h/2*g*math.copysign(abs(sin(e))**.5,sin(e))) for e in[2*pi*i/28 for i in range(28)]])
    s.loft(R,mat)
def ski(s,c,L0,L1,w,q,t=.3,nose=.5,mat='main',ribs=3):
    """a shoe: L0 back, L1 ahead of c (its sole's middle), upturned ends, wear plate below, bars that grip"""
    x,y,z=c;C=rounded([(x-L0,z+nose*.55),(x-L0+.55,z+.1),(x+L1-.8,z+.1),(x+L1,z+nose)],.6,.12,closed=False);T=[V((b[0]-a[0],0,b[1]-a[1])) for a,b in zip(C,C[1:])];T.append(T[-1]);N=[V((-k.z,0,k.x)).normalized() for k in T];P=[V((u,y,v)) for u,v in C]
    sweep(s,[p+n*.06 for p,n in zip(P,N)],N,w/2,t,mat,taper=.35);sweep(s,P,N,w/2*.86,.1,'metal',taper=.3)
    n=len(P)
    for e in(-1,1):sweep(s,[p+n_*(t*.98)+V((0,e*w*.4,0)) for p,n_ in zip(P,N)][6:-6],N[6:-6],.055,.1,'pale',taper=.3)
    for i in range(ribs):
        u=x-L0+.75+(L0+L1-1.7)*i/max(1,ribs-1);s.box((u-.07,u+.07),(y-w*.47,y+w*.47),(z-.0,z+.12),'dark',bev=.02)
# ---- A ----
def gearA(s,g):
    a0,a1=math.radians(62),math.radians(4);an=a1+(a0-a1)*g;L=1.5;Y=6.0;zr=.68+L*sin(a0);dz=zr-L*sin(an)-.68;dx=-L*cos(an)+L*cos(a0)
    for q in(1,-1):
        o=V((dx,0,dz));ski(s,(dx,q*Y,dz),10.9,11.9,1.35,q,.56,.95,ribs=15)
        for x in(9.6,6.5,-6.6,-9.6):
            p=V((x+L*cos(a0),q*Y,zr));f=p+V((-L*cos(an),0,-L*sin(an)));f.z=dz+.68
            yi=q*(B0(x+.7,degat(x+.7,max(1.05,zr))).y-.35);s.cyl((p.x,yi,zr),(p.x,q*(Y+.3),zr),.27,'second',n=26);joint(s,(p.x,q*(Y),zr),(0,1,0),.46,.74)
            arm(s,p,f,.6,.7,'pale',up=(1,0,0));joint(s,f,(0,1,0),.34,1.0)
        for x in(8.05,-8.1): # the fat rams between the arms, on the hull's flank
            f=V((x-1.35*1+dx,q*Y,dz+.84));r=V((x+1.0,q*(Y-.15),2.95-.0));oleo(s,r,f,.34,1.2,q);joint(s,r,(0,1,0),.36,.7);yi=B0(r.x,degat(r.x,2.95)).y-.3;s.cyl((r.x,q*yi,2.95),r,.3,'second',n=24);joint(s,f,(0,1,0),.34,1.0)
            s.hose([(r.x-.3,q*yi,2.75),(x+.3,q*(Y-.55),2.2),(f.x+.5,q*(Y-.34),dz+1.1)],.07,'dark')
# ---- B ----
WB=[(8.75,1),(-9.35,-1)]
def gearB(s,g):
    s.wells=[] if g==0 else [([(x-2.15,-5),(x+2.15,-5),(x+2.15,3.1),(x-2.15,3.1)],q*4.05-1.02,q*4.05+1.02) for x,_ in WB for q in(1,-1)]
    for q in(1,-1):
        for x,e in WB:
            y=q*4.05;bz=key(x)[2]
            if g>0:
                t=math.radians(88)*(1-g);T=V((x+e*1.15,y,2.75)) # the leg swings about T towards the ship's middle
                def R(p):X,Z=p[0],p[2];return T+V((e*(X*cos(t)+Z*sin(t)),p[1],-X*sin(t)+Z*cos(t)))
                f=R((-.35,0,-2.75+.62+.42*(1-g)));oleo(s,T,f,.42,1.25,q,link=(e*cos(t),0,-sin(t)) if g>.6 else None);joint(s,T,(0,1,0),.5,1.5)
                # the shoe keeps level on its ankle
                joint(s,f,(0,1,0),.33,1.0);zf=f.z-.62;ski(s,(f.x,y,zf),1.75,1.95,1.35,q,.34,.62)
                s.hull([(f.x+a,y+b*.42,zf+.36) for a in(-.75,.75) for b in(-1,1)]+[(f.x+a,y+b*.34,zf+.74) for a in(-.3,.3) for b in(-1,1)],'second',bev=.05)
                # drag brace with its own ram
                B=T+V((-e*2.3,0,-.1));m=T.lerp(f,.42)
                for k in(-1,1):s.ram(B+V((0,k*.48,0)),m+V((0,k*.48,0)),.15);
                joint(s,m,(0,1,0),.5,1.2,'metal');s.cyl(B+V((0,-.8,0)),B+V((0,.8,0)),.16,'metal',n=16)
                s.hose([T+V((-e*.5,q*.5,.1)),T.lerp(f,.3)+V((-e*.55,q*.55,0)),T.lerp(f,.62)+V((-e*.42,q*.3,0))],.07,'dark')
                # a moulded rim round the well; the outer door swings up like a wing, the inner one hangs
                def ang(u,v):
                    lo,hi=-89.9,0.
                    for _ in range(26):
                        c_=(lo+hi)/2
                        if B0(u,c_).y<v:lo=c_
                        else:hi=c_
                    return lo
                rim=[(u,ang(u,v)) for u,v in rounded([(x-2.1,3.07),(x+2.1,3.07),(x+2.1,5.03),(x-2.1,5.03)],.12,.16)]
                line(s,lambda u,v,h,q=q:(lambda p_:V((p_.x,p_.y*q,p_.z)))(S(u,v,h)),rim,.13,.24,'pale')
                for yy,dy,dz in((5.12,1.0,.16-.5*(1-g)),(2.98,-.12,-.72*min(1,g*1.5))):
                    zz=[S(x+u,ang(x+u,yy),.12).z for u in(-2.02,2.02)];P=[V((x+u,q*(yy+dy*v),zz[i]+dz*v)) for i,u in enumerate((-2.02,2.02)) for v in(0,1)];n=(P[1]-P[0]).cross(P[2]-P[0]).normalized()*.06;s.hull([p_+n*o for p_ in P for o in(-1,1)],'main',bev=.04)
                    k=(P[0]+(P[1]-P[0])*.12,P[0]+(P[1]-P[0])*.85);s.hull([a_+V((c_,0,0))+n*o for a_ in k for c_ in(.25,3.79) for o in(.8,1.6)],'pale',bev=.03)
                    for u in(.5,3.5):a_=P[0]+V((u,0,0));s.cyl(a_-V((.25,0,0)),a_+V((.25,0,0)),.1,'metal',n=14);s.ram(V((a_.x,q*(yy-(.35 if dy>0 else -.35)),zz[0]+.45)),a_+(P[1]-P[0])*.6,.075)
            else:
                # shut: two doors flush with the belly, a seam, hinges
                for a0,a1 in((-77,-60),(-59,-38)):
                    f=lambda u,v,h,q=q:(lambda p:V((p.x,p.y*q,p.z)))(S(u,v,h));s.skin(f,(x-2.1,x+2.1),(a0,a1) if q>0 else (a1,a0),'pale',.2,(8,6),bev=.04)
# ---- C ----
def gearC(s,g):
    for q in(1,-1):
        for x,e in((12.0,1),(-12.3,-1)):
            zr=2.75 if e>0 else 4.15;yr=B0(x,degat(x,zr)).y+.1;H=V((x,q*yr,zr));u=V((e*.30,q*.95,0)).normalized();up=V((0,0,1))
            L1=2.35 if e>0 else 2.6;K0=math.radians(24 if e>0 else 12);K1=math.radians(78);th=K1+(K0-K1)*g;K=H+u*L1*cos(th)+up*L1*sin(th)
            F=H+u*(L1*cos(K0)+.55)+up*(.62-zr);L2=(F-(H+u*L1*cos(K0)+up*L1*sin(K0))).length;a_=math.atan2((F-K).z,(F-K).dot(u)) if g==1 else None
            s0=math.atan2(F.z-(H.z+L1*sin(K0)),.55);s1=math.radians(-97);sh=s1+(s0-s1)*g;D=u*cos(sh)+up*sin(sh);L=L2 if g==1 else L2-.75*(1-g);f=K+D*L
            side=u.cross(up)
            s.lathe([(0,-.5),(.72,-.5),(.78,-.4),(.78,-.05),(.6,.1),(0,.1)],H+u*-.0,u,'dark',n=36);joint(s,H+u*.15,side,.52,1.2)
            arm(s,H+u*.15,K,.78,.86,'main',up=up if abs(th)<1 else u);joint(s,K,side,.58,1.15)
            oleo(s,K,f,.45,min(1.7,L-.6),q,link=u if g>.5 else None)
            r0=H-up*.75+u*.05;r1=(H+u*.15).lerp(K,.66)-(up*cos(th)-u*sin(th))*.3
            for k in(-1,1):s.ram(r0+side*k*.25,r1+side*k*.25,.15)
            s.cyl(r0-side*.42,r0+side*.42,.2,'metal',n=18);joint(s,r1,side,.2,.8,'metal')
            s.hose([H+side*.45+up*.3,H.lerp(K,.5)+side*.5+up*.35,K+side*.5+up*.1,K+D*.7+side*.45],.075,'dark')
            # foot: a broad shoe along the ship, tips up; hangs along the leg when folded
            joint(s,f,side,.32,.9);z=f.z-.62;ski(s,(f.x,f.y,z),1.55,1.75,1.5,q,.34,.6)
            s.hull([(f.x+a,f.y+b*.5,z+.36) for a in(-.8,.8) for b in(-1,1)]+[(f.x+a,f.y+b*.3,z+.76) for a in(-.32,.32) for b in(-1,1)],'second',bev=.05)
# ---- B as moving parts for the game (picked Jan 1). Each corner: middle of the well x, across y, which way it faces e, height of the leg's pivot. js/99-hammer-gear.js moves them ----
CORN=dict(f=(8.6,3.75,1,2.75),r=(-9.0,3.3,-1,4.0));HALF=2.2;WID=.95
def under(u,v):
    """the angle at which the belly is v metres from the middle"""
    lo,hi=-89.9,2.
    for _ in range(28):
        c=(lo+hi)/2
        if B0(u,c).y<v:lo=c
        else:hi=c
    return lo
def hinge(k):
    """ends of both doors' hinges, on the belly"""
    x,y,e,tz=CORN[k];return {n:[S(x+a*HALF*.97,under(x+a*HALF*.97,y+o*WID),.05) for a in(-1,1)] for n,o in(('o',1),('i',-1))}
def wells(s):
    s.wells=[([(x-HALF,-5),(x+HALF,-5),(x+HALF,tz+.65),(x-HALF,tz+.65)],q*y-WID,q*y+WID) for x,y,e,tz in CORN.values() for q in(1,-1)]
def gearHull(s):
    """what stays on the hull: the rim of each well, the axles in it"""
    for x,y,e,tz in CORN.values():
        rim=[(u,under(u,v)) for u,v in rounded([(x-HALF,y-WID),(x+HALF,y-WID),(x+HALF,y+WID),(x-HALF,y+WID)],.1,.45 if s.lean else .16)]
        for q in(1,-1):
            line(s,lambda u,v,h,q=q:(lambda p:V((p.x,p.y*q,p.z)))(S(u,v,h)),rim,.12,.24,'pale')
            for dx,dz,r in((.9,0,.2),(-1.05,.15,.13)):s.cyl((x+e*dx,q*(y-WID-.1),tz+dz),(x+e*dx,q*(y+WID+.1),tz+dz),r,'metal',n=16)
            for k in(-1,1):s.hull([(x+e*.9+a,q*y+k*(WID-.05)+b,tz+c) for a,c in((-.42,.66),(.42,.66),(-.3,-.35),(.3,-.35)) for b in(-.07,.07)],'dark',bev=.03)
def doorPart(s,k,o):
    """one door, shut: a curved plate with a frame inside. o = 1 outer, -1 inner"""
    x,y,e,tz=CORN[k];a,b=(y+.02,y+WID-.06) if o>0 else (y-WID+.06,y-.02);n,m=(8,3);F=lambda u,v,h:S(u,under(u,v),h);X=(x-HALF+.08,x+HALF-.08)
    bm=bmesh.new();G=[[[bm.verts.new(F(X[0]+(X[1]-X[0])*i/n,a+(b-a)*j/m,h)) for j in range(m+1)] for i in range(n+1)] for h in(-.05,.13)];I,O=G
    for i in range(n):
        for j in range(m):bm.faces.new((O[i][j],O[i+1][j],O[i+1][j+1],O[i][j+1]));bm.faces.new((I[i][j],I[i][j+1],I[i+1][j+1],I[i+1][j]))
        for j in(0,m):bm.faces.new((I[i][j],I[i+1][j],O[i+1][j],O[i][j]))
    for j in range(m):
        for i in(0,n):bm.faces.new((I[i][j],O[i][j],O[i][j+1],I[i][j+1]))
    s.add(bm,'main',bev=0,smooth=True)
    for u in(-1.75,-.6,.6,1.75):s.hull([F(x+u+c,v,h) for c in(-.09,.09) for v in(a+.08,b-.08) for h in(-.17,-.04)],'pale',bev=.0)
    for v in(a+.1,b-.1):
        for i in range(4):u0,u1=x-1.75+3.5*i/4,x-1.75+3.5*(i+1)/4;s.hull([F(u,v+c,h) for u in(u0,u1) for c in(-.06,.06) for h in(-.16,-.04)],'second',bev=.0)
def legParts(s,at):
    """the parts of a leg round their own pivot, hanging down; at(name) = where each one stands while it is baked"""
    def part(n):s.part=n;return V(at(n))
    z=V((0,0,-1));o=part('gleg');R=.42;L=1.3
    s.lathe([(0,-.12),(R*.8,-.12),(R*1.08,0),(R*1.08,.16),(R,.22),(R,L-.3),(R*1.16,L-.24),(R*1.16,L-.06),(R*1.02,L),(0,L)],o,z,'second',n=28);joint(s,o,(0,1,0),.5,1.5)
    for t in(.42,):s.lathe([(R*.98,L*t-.06),(R*1.09,L*t-.05),(R*1.09,L*t+.05),(R*.98,L*t+.06)],o,z,'metal',n=28,closed=True)
    joint(s,o+z*.92,(0,1,0),.3,1.66,'metal')
    for k in(-1,1):s.tube([o+V((-.3,k*.5,-.1)),o+V((-.44,k*.3,-.45)),o+V((-.44,k*.22,-1.2))],.065,'dark')
    o=part('grod');s.cyl(o,o+z,.285,'silver',n=24)
    o=part('gshoe');joint(s,o,(0,1,0),.34,1.0);s.lathe([(0,0),(.4,0),(.43,.08),(.43,.24),(.3,.34),(0,.34)],o+V((0,0,.12)),-z,'dark',n=24);ski(s,(o.x,o.y,o.z-.62),1.55,1.7,1.35,1,.34,.55)
    s.hull([(o.x+a,o.y+b*.42,o.z-.26) for a in(-.75,.75) for b in(-1,1)]+[(o.x+a,o.y+b*.34,o.z+.12) for a in(-.3,.3) for b in(-1,1)],'second',bev=.05)
    o=part('gram')
    for k in(-1,1):s.lathe([(0,-.16),(.15,-.16),(.17,-.1),(.17,.1),(.13,.16),(.13,.86),(.16,.88),(.16,.95),(0,.95)],o+V((0,k*.72,0)),z,'dark',n=16)
    o=part('gramr')
    for k in(-1,1):s.cyl(o+V((0,k*.72,0)),o+V((0,k*.72,0))+z,.08,'silver',n=14)
    o=part('glink')
    for k in(-1,1):s.hull([o+V((a,k*.2+b,0)) for a in(-.08,.08) for b in(-.06,.06)]+[o+V((a,k*.07+b,-1)) for a in(-.06,.06) for b in(-.05,.05)],'pale',bev=.02)
    s.part=''
LEGS=['gleg','grod','gshoe','gram','gramr','glink'];DOORS=['gdfo','gdfi','gdro','gdri']
GEAR=dict(A=gearA,B=gearB,C=gearC)
VIEWS['low']=((25,-21,3.2),(1.2,0,3.9),38);VIEWS['corner']=((17.5,-15.5,2.1),(8.6,-4.6,2.1),46);VIEWS['flyg']=((21,-27,2+Z),(.2,0,3.9+Z),40);VIEWS['cornerg']=((17.5,-15.5,1.2+Z),(8.6,-4.6,2.3+Z),46)
if __name__=='__main__':
    out,L,views,spp,w=sys.argv[1],sys.argv[2],sys.argv[3].split(','),int(sys.argv[4]),int(sys.argv[5]);gs=[float(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else [1]
    for k in L:
        for g in gs:
            air=views[0].endswith('g');m=scene();skins(m);m['flame']=flame();paint(m,**COAT2['B']);s=None
            if not 'bare' in sys.argv:
                s=Ship(m);z=B2(s,air)
                if air:shut(s);s.carve(own=[((-3.7,3.7),(-3.9,3.9),(.5,4.33))])
                else:s.carve()
                guns(z)
            h=Ship(coat3(m));h.gear=k;h.lean=False;GEAR[k](h,g);H3(h);finish(h);print('RES',k,g,h.tris,flush=True)
            for o in list(bpy.data.objects):
                if o.name.startswith(('BTX_beltD','BTX_port','bay','intake')) and (air or o.name.startswith(('BTX_beltD','BTX_port'))):o.hide_render=True
                elif air and o.type=='MESH' and (s and o in s.objs or o in h.objs or o.name.startswith('BTX_')):W=o.matrix_world.copy();o.parent=None;o.matrix_world=M.Translation((0,0,Z))@W
            for v in views:shot(f'{out}/g{k}_{v}_{int(g*10)}.jpg',v,(w,w*9//16),spp)
