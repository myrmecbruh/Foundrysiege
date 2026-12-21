# Foundry Siege ground plants: low-poly meshes. One mesh per plant, base pivot at the origin, Z up (game Y).
# Per vertex: h (0 root .. 1 tip, >1 = part that may glow). Per corner: uv (u round/across, v along).
import bpy, math
from mathutils import Vector as V
PI=math.pi
class B:
    def __init__(s): s.v=[];s.h=[];s.f=[];s.uv=[];s.smooth=[]
    def vert(s,p,h): s.v.append(tuple(p));s.h.append(h);return len(s.v)-1
    def tri(s,ids,uvs,smooth=True): s.f.append(ids);s.uv+=uvs;s.smooth.append(smooth)
    def tube(s,pts,rad,hs,sides,flat=False,close_tip=False,squash=1.0,vlen=1.0,phase=0,lobes=0,lobe=0):
        """pts: list of Vector, rad: radius per point, hs: h per point. Parallel-transported frame, so no twisting."""
        n=len(pts);T=[(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized() if (pts[min(i+1,n-1)]-pts[max(i-1,0)]).length>1e-9 else V((0,0,1)) for i in range(n)]
        for i in range(1,n):
            if T[i].dot(T[i-1])<0: T[i]=-T[i]
        a=V((1,0,0)) if abs(T[0].x)<.9 else V((0,1,0));u=T[0].cross(a).normalized();rings=[]
        for i in range(n):
            u=(u-T[i]*u.dot(T[i])).normalized();w=T[i].cross(u)
            if close_tip and i==n-1: rings.append([s.vert(pts[i],hs[i])]*sides);break
            r=[]
            for k in range(sides):
                an=phase+k/sides*2*PI;R=rad[i]*(1+lobe*(1 if (lobes and k%2) else 0))
                r.append(s.vert(pts[i]+u*math.cos(an)*R+w*math.sin(an)*R*squash,hs[i]))
            rings.append(r)
        for i in range(n-1):
            v0,v1=i/(n-1)*vlen,(i+1)/(n-1)*vlen
            for k in range(sides):
                k2=(k+1)%sides;a_,b_,c_,d_=rings[i][k],rings[i][k2],rings[i+1][k2],rings[i+1][k];u0,u1=k/sides,(k+1)/sides
                if a_!=b_: s.tri((a_,b_,c_),[(u0,v0),(u1,v0),(u1,v1)],not flat)
                if c_!=d_: s.tri((a_,c_,d_),[(u0,v0),(u1,v1),(u0,v1)],not flat)
        return rings
    def ribbon(s,pts,side,wid,hs,vlen=1.0):
        prev=None
        for i,p in enumerate(pts):
            v=i/(len(pts)-1)*vlen;w=side[i]*wid[i]
            cur=(s.vert(p-w,hs[i]),s.vert(p+w,hs[i]),v)
            if prev:
                a,b,v0=prev;c,d,v1=cur
                s.tri((a,b,d),[(0,v0),(1,v0),(1,v1)]);s.tri((a,d,c),[(0,v0),(1,v1),(0,v1)])
            prev=cur
    def mesh(s,name):
        m=bpy.data.meshes.new(name);m.from_pydata(s.v,[],s.f);uv=m.uv_layers.new(name='uv')
        for i,c in enumerate(s.uv): uv.data[i].uv=c
        a=m.attributes.new('h','FLOAT','POINT')
        for i,h in enumerate(s.h): a.data[i].value=h
        for p,sm in zip(m.polygons,s.smooth): p.use_smooth=sm
        m.update();return m
def needle(b):
    # a spray of three glass blades: three-sided, swollen low, leaning apart
    for k,(L,lean,r,off) in enumerate([(.35,.05,.0135,0),(.26,.30,.0105,.013),(.19,.52,.009,.013)]):
        a=k*2.35+.4;d=V((math.cos(a),math.sin(a),0));P=[];
        for t in (0,.28,.68,1): P.append(d*(off+lean*L*(t*.55+t*t*.45))+V((0,0,L*t*(1-.10*lean*t))))
        b.tube(P,[r*.55,r*1.15,r*.75,0],[0,.28,.68,1],3,flat=True,close_tip=True,phase=a,squash=.72)
def tube(b):
    # ringed worm tube: flared foot, fat ribs, rolled lip, dark throat, crown of short feelers
    cen=lambda t:V((.022*math.sin(t*3.6),.012*math.sin(t*5+1)-.0101,t*.29))
    prof=[(0,.047),(.10,.031),(.27,.036),(.44,.027),(.62,.032),(.80,.026),(.93,.034),(1.0,.047)]
    P=[cen(t) for t,_ in prof];R=[r for _,r in prof];H=[t*.95 for t,_ in prof]
    top=cen(1);P+=[top+V((0,0,-.004)),top+V((0,0,-.05))];R+=[.033,0];H+=[1.1,1.25]
    b.tube(P,R,H,8,close_tip=True)
    for k in range(9):
        a=k/9*2*PI+.2;d=V((math.cos(a),math.sin(a),0));q=V((-d.y,d.x,0));L=.052+.02*((k*7)%3)/2
        p0=top+d*.036+V((0,0,-.004));p1=p0+d*L*.5+V((0,0,L*.85))
        i=[b.vert(p0-q*.009,1.0),b.vert(p0+q*.009,1.0),b.vert(p1,1.2)];b.tri(i,[(0,0),(1,0),(.5,1)])
def coil(b):
    # two copper springs winding opposite ways, wire thick at the root, a loose curl at the top
    def sp(N,turns,r0,H,wr,sgn,c,hang):
        P=[];R=[];Hs=[]
        for i in range(N+1):
            t=i/N;a=sgn*t*turns*2*PI+(0 if sgn>0 else 2.1);r=r0*(1.15-.70*t**1.2)*(1+.08*math.sin(t*9));z=H*t+wr*.5
            if t>.84: z-=hang*((t-.84)/.16)**2*H;r*=1+.5*((t-.84)/.16)
            P.append(V((c[0]+math.cos(a)*r+.16*z*sgn,c[1]+math.sin(a)*r+.10*z,z)));R.append(wr*(1.3-.8*t));Hs.append(t)
        P[0].z-=wr;b.tube(P,R,Hs,4,close_tip=True,vlen=turns)
    sp(36,4.7,.044,.200,.0070,1,(0,0),.08);sp(11,1.6,.024,.070,.0056,-1,(.056,.030),.10)
def ribbon(b):
    # two quiet ribbons: strap-shaped, a slow twist, tips rolled over like paper streamers
    for L,W,N,az,lean,tw in ((.47,.019,10,0,.10,2.6),(.30,.015,6,2.5,.30,-1.9)):
        d=V((math.cos(az),math.sin(az),0));q=V((-d.y,d.x,0));P=[];S=[];Wd=[];H=[];p=d*.010;ang=.05
        for i in range(N+1):
            t=i/N;P.append(p.copy());f=min(t,.75)*tw;up=d*math.sin(ang)+V((0,0,math.cos(ang)));nrm=q.cross(up)
            S.append(q*math.cos(f)+nrm*math.sin(f));Wd.append(W*(.70+.45*math.sin(min(t*1.6,1)*PI*.5))*(1-t**5*.72));H.append(t)
            ang=.05+lean*t*1.3+max(0,t-.66)**1.25*4.6;p=p+up*(L/N)
        b.ribbon(P,S,Wd,H)
def bulb(b):
    # lantern pods: crooked stalks from one root; the pod hangs under the crook inside a cage of thin ribs
    def pod(c,R,sides,rows,ax):
        P=[];Rd=[];H=[]
        for i in range(rows+1):
            t=i/rows;th=t*PI;P.append(c+ax*(-math.cos(th)*R*1.22));Rd.append(math.sin(th)**.8*R*(1.10-.22*t) if 0<i<rows else 0);H.append(1.2)
        P[-1]=P[-1]+ax*R*.42
        rr=b.tube(P[1:],Rd[1:],H[1:],sides,close_tip=True,lobes=1,lobe=-.10);lo=b.vert(P[0],1.15)
        for k in range(sides): b.tri((lo,rr[0][(k+1)%sides],rr[0][k]),[((k+.5)/sides,0),((k+1)/sides,.1),(k/sides,.1)])
    def cage(c,R,ax,n):
        x=ax.orthogonal().normalized();y=ax.cross(x);base=c-ax*R*1.45
        for k in range(n):
            a=k/n*2*PI+.3;d=x*math.cos(a)+y*math.sin(a);s=ax.cross(d)
            p=[base,c-ax*R*.75+d*R*1.12,c+ax*R*.35+d*R*1.22,c+ax*R*1.25+d*R*.78,c+ax*R*1.75+d*R*1.30];w=[.20,.30,.17,.12,0];l=None
            for j in range(5):
                h=.76+.05*j;cur=[b.vert(p[j],h)] if j==4 else [b.vert(p[j]-s*R*w[j],h),b.vert(p[j]+s*R*w[j],h)]
                if l:
                    v0,v1=(j-1)/4,j/4
                    if len(cur)==2: b.tri((l[0],l[1],cur[1]),[(0,v0),(1,v0),(1,v1)]);b.tri((l[0],cur[1],cur[0]),[(0,v0),(1,v1),(0,v1)])
                    else: b.tri((l[0],l[1],cur[0]),[(0,v0),(1,v0),(.5,v1)])
                l=cur
    for az,L,ln,cr,R,sd,rw,N,hn in ((.3,.30,.030,.040,.037,8,6,8,4),(3.0,.165,.050,.028,.024,5,4,6,3)):
        d=V((math.cos(az),math.sin(az),0));o=V((-d.y,d.x,0));P=[];M=N-4
        for i in range(M+1): t=i/M;P.append(d*(ln*t**1.6+.006)+V((0,0,(L-cr)*t))+o*.012*math.sin(t*5.5))
        q0=P[-1]
        for i in range(1,5): th=i/4*PI*.93;P.append(q0+d*cr*(1-math.cos(th))+V((0,0,math.sin(th)*cr*1.1)))
        ax=(P[-1]-P[-2]).normalized();b.tube(P,[.0092*(1-.58*i/N) for i in range(N+1)],[i/N*.76 for i in range(N+1)],4)
        c=P[-1]+ax*R*1.35;pod(c,R,sd,rw,ax);cage(c,R,ax,hn)
def coral(b):
    # ash coral: a swollen foot, crooked arms thick at the joints, every twig ending in an open cup
    import random;rnd=random.Random(4)
    def arm(p,d,L,r0,r1,h0,h1,seg,cup,sides=5):
        P=[p];D=d.normalized();bend=V((rnd.uniform(-1,1),rnd.uniform(-1,1),.8))*.55;R=[r0];H=[h0]
        for i in range(1,seg+1):
            t=i/seg;P.append(P[-1]+D*L/seg);D=(D+bend/seg).normalized();R.append(r0+(r1-r0)*t);H.append(h0+(h1-h0)*t)
        if cup: R[-1]=r1*2.0;P.append(P[-1]-(P[-1]-P[-2]).normalized()*r1*2.6);R.append(0);H[-1]=1.0;H.append(1.25)
        b.tube(P,R,H,sides,close_tip=cup);return P[-2] if cup else P[-1],D
    top,D=arm(V((0,0,-.006)),V((.16,.05,1)),.085,.030,.016,0,.30,3,False,6)
    for k in range(3):
        a=k*2.15+.5;d=V((math.cos(a),math.sin(a),.62+.32*k));e,D1=arm(top-D*(.006+.014*k),d,.098-.006*k,.0150,.0088,.30,.66,2,False)
        for j in range(3):
            aa=a+(j-1)*1.75+.3*k;d2=D1*.55+V((math.cos(aa)*.80,math.sin(aa)*.80,.55+.35*(j%2)));arm(e-D1*.004,d2,.066+.026*((j+k)%2),.0086,.0050,.66,.97,2,True)
    arm(V((0,0,.030)),V((-.9,.45,.55)),.060,.0115,.0062,.15,.6,2,True)
KINDS=['needle','tube','coil','ribbon','bulb','coral'];FN=dict(needle=needle,tube=tube,coil=coil,ribbon=ribbon,bulb=bulb,coral=coral)
def build():
    out={}
    for k in KINDS: b=B();FN[k](b);out[k]=b.mesh('plant_'+k)
    return out
