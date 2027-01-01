# Third round (Dec 26): the Hammer again, after the user's picture: a smooth armoured shell, wrapped windshield, four box thrusters on arms, a wide open bay in the side. The bay holds the Anvil (look B).
# usage: python3 round3.py <out folder> <views: near,side,back,under> <samples> <width> [bare]   |   python3 round3.py check
from round2 import *
KEYS=[ # x, half width, top, bottom, height of the widest place
 (-14.15,.9,6.75,5.5,6.1),(-13.95,1.7,7.3,5.0,6.05),(-13.4,2.6,7.95,4.35,5.95),(-12.4,3.7,8.7,3.3,5.6),(-9.5,5.5,9.8,1.8,5.0),(-5.5,6.55,10.5,.95,4.7),(-1,6.95,10.8,.75,4.5),(3.5,6.9,10.6,.7,4.4),(7.5,6.35,9.75,.7,4.2),(10.5,5.3,8.35,.8,3.9),(13,4.2,6.7,1.05,3.6),(14.4,3.45,5.55,1.35,3.4),(15.3,2.65,4.7,1.75,3.25),(15.85,1.6,4.0,2.25,3.1),(16.05,.7,3.5,2.65,3.05)]
def key(x):
    K=KEYS;x=max(K[0][0],min(K[-1][0],x));i=max(j for j in range(len(K)-1) if K[j][0]<=x);a,b=K[i],K[i+1];t=(x-a[0])/(b[0]-a[0]);g=lambda j,c:0 if j<=0 or j>=len(K)-1 else (K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0]);h=b[0]-a[0];o=[]
    for c in range(1,5):
        m0=g(i,c) if i else (b[c]-a[c])/h*1.6;m1=g(i+1,c) if i+1<len(K)-1 else (b[c]-a[c])/h*1.6;o.append((2*t**3-3*t*t+1)*a[c]+(t**3-2*t*t+t)*h*m0+(-2*t**3+3*t*t)*b[c]+(t**3-t*t)*h*m1)
    return o
def B0(x,deg):
    w,t,b,c=key(x);a=math.radians(deg);cs,sn=cos(a),sin(a);f=lambda v,e:math.copysign(abs(v)**e,v);H=(t-c) if sn>0 else (c-b);return V((x,w*f(cs,.86 if sn>0 else .7),c+H*f(sn,.94 if sn>0 else .8)))
def N0(x,d):
    x=max(KEYS[0][0]+.03,min(KEYS[-1][0]-.03,x));return (B0(x,d+1.2)-B0(x,d-1.2)).cross(B0(x+.03,d)-B0(x-.03,d)).normalized()
def S(x,deg,h=0.):
    """a point h over the shell: deg 0 = widest place on the +y side, 90 = the ridge, 180 = the other side, below 0 = the belly"""
    p=B0(x,deg);return p+N0(x,deg)*h if h else p
def face(y,z,h=0.):
    """a point of the nose seen from the front"""
    lo,hi=12.,KEYS[-1][0]
    def inside(x):
        w,t,b,c=key(x);H=(t-c) if z>c else (c-b);q=(z-c)/H;return abs(q)<1 and abs(y)<w*(1-abs(q)**(2/(.94 if z>c else .8)))**((.86 if z>c else .7)/2)
    for _ in range(26):
        m=(lo+hi)/2
        if inside(m):lo=m
        else:hi=m
    p=V((lo,y,z))
    if not h:return p
    e=.06;return p+(face(y+e,z)-face(y-e,z)).cross(face(y,z+e)-face(y,z-e)).normalized()*h
# ---- moulded trim: one closed or open profile drawn along a rounded path, never a row of bars ----
def rounded(P,r,step=.12,closed=True):
    """corner points -> an even path with round corners. r: one radius or one per corner"""
    P=[V((*p,0)) for p in P];n=len(P);O=[]
    for i,p in enumerate(P):
        if not closed and i in(0,n-1):O.append(p);continue
        a,b=P[i-1],P[(i+1)%n];q=r[i] if isinstance(r,(list,tuple)) else r;u,w=(a-p),(b-p);l=min(q,u.length*.48,w.length*.48);s,e=p+u.normalized()*l,p+w.normalized()*l;m=8
        O+=[s*(1-t)**2+p*2*t*(1-t)+e*t*t for t in(k/m for k in range(m+1))]
    if closed:O.append(O[0])
    L=[0]
    for a,b in zip(O,O[1:]):L.append(L[-1]+(b-a).length)
    N=max(8 if closed else 2,round(L[-1]/step));R=[];k=0
    for i in range(N if closed else N+1):
        d=L[-1]*i/N
        while k<len(L)-2 and L[k+1]<d:k+=1
        R.append(tuple(O[k].lerp(O[k+1],(d-L[k])/max(L[k+1]-L[k],1e-9)))[:2])
    return R
FINE=[(-1,-.6),(-1,.28),(-.93,.44),(-.7,.52),(-.62,.62),(-.55,.88),(-.42,1),(.42,1),(.55,.88),(.62,.62),(.7,.52),(.93,.44),(1,.28),(1,-.6)];LEAN=[(-1,-.6),(-.95,.42),(-.5,1),(.5,1),(.95,.42),(1,-.6)]
BEAD=[(cos(t),sin(t)) for t in[-.6+i*(pi+1.2)/8 for i in range(9)]][::-1];BEAD5=[(cos(t),sin(t)) for t in[-.45+i*(pi+.9)/3 for i in range(4)]][::-1]
def sweep(s,P,N,w,h,mat='pale',closed=False,prof=None,taper=0,**k):
    """prof across the path: half width w, height h over the points P along their normals N; taper: metres over which an open end runs out"""
    prof=prof or (LEAN if s.lean else FINE);n=len(P);R=[]
    L=[0]
    for x,y in zip(P,P[1:]):L.append(L[-1]+(y-x).length)
    for i in range(n):
        g=min(1,(min(L[i],L[-1]-L[i])/taper)) if taper else 1;g=.12+.88*(1-(1-g)**2);t=(P[(i+1)%n]-P[i-1]) if closed or 0<i<n-1 else (P[1]-P[0] if i==0 else P[-1]-P[-2]);u=N[i].cross(t).normalized();v=t.cross(u).normalized();v=v if v.dot(N[i])>0 else -v;R.append([P[i]+u*a*w*(.4+.6*g)+v*b*h*g for a,b in prof])
    bm=bmesh.new();Q=[[bm.verts.new(p) for p in r] for r in R];m=len(prof)
    for A,B in list(zip(Q,Q[1:]))+([(Q[-1],Q[0])] if closed else []):
        for i in range(m-s.lean):bm.faces.new((A[i],A[(i+1)%m],B[(i+1)%m],B[i])) # the game model has no underside
    if not closed and not s.lean:bm.faces.new(Q[0]);bm.faces.new(Q[-1][::-1])
    return s.add(bm,mat,bev=0,smooth=True,**k)
def line(s,F,uv,w,h,mat='pale',closed=True,**k):
    """trim along a path given in the coordinates of the surface F(u, v, height)"""
    P=[F(u,v,0) for u,v in uv];N=[(F(u,v,.1)-p).normalized() for (u,v),p in zip(uv,P)];return sweep(s,P,N,w,h,mat,closed,**k)
def patch(s,F,uv,h,mat,c=None,rings=4,**k):
    """a plate of any outline that follows the surface F at height h, with an edge down into it"""
    c=c or (sum(p[0] for p in uv)/len(uv),sum(p[1] for p in uv)/len(uv));bm=bmesh.new();n=len(uv);R=[[bm.verts.new(F(*uv[i],-.05)) for i in range(n)],[bm.verts.new(F(*uv[i],h)) for i in range(n)]]
    for j in range(rings-1,0,-1):q=j/rings;R.append([bm.verts.new(F(c[0]+(u-c[0])*q,c[1]+(v-c[1])*q,h)) for u,v in uv])
    m=bm.verts.new(F(*c,h))
    for A,B in list(zip(R,R[1:]))[int(s.lean):]:
        for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    for i in range(n):bm.faces.new((R[-1][i],R[-1][(i+1)%n],m))
    return s.add(bm,mat,bev=0,smooth=True,**k)
def pane(s,F,cs,r,h,mat,bead=.06,trim='dark',step=.14,rings=3,c=None,raise_=.05):
    """a plate or window with round corners in its own rubber or steel bead"""
    if s.lean:step*=2.9;rings=max(2,rings-1)
    uv=rounded(cs,r,step);patch(s,F,uv,h,mat,c,rings);line(s,lambda u,v,q:F(u,v,h*.55+q),uv,bead,h*.45+raise_,trim,prof=BEAD5 if s.lean else BEAD);return uv
def blob(s,c,L,W,H,mat,e=.55,q=1,n=20,tip=(.45,.3)):
    """a smooth fairing along x: rounded box in section, drawn in at both ends. tip = how much is left at front and back"""
    n=12 if s.lean else n;m=7 if s.lean else 13;R=[];f=lambda v,e:math.copysign(abs(v)**e,v)
    for i in range(m):
        t=-1+2*i/(m-1);k=(1-abs(t)**2.6)**.5 if abs(t)<1 else 0;g=tip[0] if t>0 else tip[1];k=g+(1-g)*k;x=t*L;R.append([V((c[0]+x,c[1]+q*W*k*f(cos(2*pi*j/n),e),c[2]+H*k*f(sin(2*pi*j/n),e))) for j in range(n)])
    s.loft(R,mat)
G=lambda x,v,h=0.:S(x,v*10,h) # surface in metres both ways, about: v = angle / 10
def rect(x0,x1,a,b):return[(x0,a/10),(x1,a/10),(x1,b/10),(x0,b/10)]
def flip(cs):return[(x,18-v) for x,v in cs][::-1]
def cutters():
    """[outline (x,z), from y, to y]: where the Anvil comes in from below, room for its guns, the open sides"""
    return[([(-6.04,-5),(6.04,-5),(6.04,6.1),(-6.04,6.1)],-5.3,5.3),([(-5.25,5),(5.25,5),(5.25,8.2),(-5.25,8.2)],-2.9,2.9),([(x,z) for x,z in OPEN],-30,30)]
OPEN=rounded([(-5.0,-5),(5.0,-5),(5.0,3.5),(3.5,5.75),(-3.8,5.75),(-5.0,4.5)],[.01,.01,1.1,1.1,1.,1.],.3)
def finish(s,lite=False):
    """cut the holes, apply the bevels, smooth"""
    C=[]
    for P,a,b in cutters()+getattr(s,'wells',[]):
        bm=bmesh.new();A=[bm.verts.new((x,a,z)) for x,z in P];B=[bm.verts.new((x,b,z)) for x,z in P];n=len(P);bm.faces.new(A);bm.faces.new(B[::-1]);[bm.faces.new((A[i],B[i],B[(i+1)%n],A[(i+1)%n])) for i in range(n)];bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('c',me);bpy.context.scene.collection.objects.link(o);xs=[p[0] for p in P];zs=[p[1] for p in P];C.append((o,((min(xs),max(xs)),(a,b),(min(zs),max(zs)))))
    for o in s.objs:
        if not o.get('cut'):continue
        q=[v.co for v in o.data.vertices];B=[(min(v[i] for v in q),max(v[i] for v in q)) for i in range(3)]
        for c,b in C:
            if all(B[i][0]<b[i][1] and B[i][1]>b[i][0] for i in range(3)):m=o.modifiers.new('k','BOOLEAN');m.operation='DIFFERENCE';m.solver='EXACT';m.object=c
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();s.tris=0
    for o in list(s.objs):
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        if max((abs(v.co.y) for v in me.vertices),default=0)>12 or min((v.co.z for v in me.vertices),default=0)<-1.5: # the exact solver now and then keeps the cutter: the other one doesn't
            for q in o.modifiers:
                if q.type=='BOOLEAN':q.solver='FLOAT'
            bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear();o.data=me;s.tris+=sum(len(p.vertices)-2 for p in me.polygons);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        if len(me.polygons):me.set_sharp_from_angle(angle=math.radians(38 if o['smooth'] else 24))
        else:s.objs.remove(o);bpy.data.objects.remove(o);continue
        if max((abs(v.co.y) for v in me.vertices),default=0)>12:print('RES CUT FAILED',me.materials[0].name,len(me.vertices),[tuple(round(c,1) for c in v.co) for v in me.vertices if abs(v.co.y)<12][:6],flush=True)
    for c,_ in C:bpy.data.objects.remove(c)
def plates(s,xs,a0,a1,mat='main',t=.13,gx=.045,ga=.045,mats={}):
    """armour along the shell between two angles on both sides, split at xs"""
    for i,(x0,x1) in enumerate(zip(xs,xs[1:])):
        if x0 is None or x1 is None:continue
        r=max(2.,key((x0+x1)/2)[0]);d=math.degrees(ga/r);k=max(2,int((x1-x0)/.8)),max(2,int((a1-a0)/9))
        for q in(1,-1):f=lambda u,v,h,q=q:(lambda p:V((p.x,p.y*q,p.z)))(S(u,v,h));s.skin(f,(x0+gx,x1-gx),(a0+d,a1-d) if q>0 else (a1-d,a0+d),mats.get(i,mat),t,k,cut=True,bev=.035)
def strip(s,pts,w=.3,h=.2,mat='pale',off=.1):
    """a frame bar lying on the shell through (x, deg), both sides"""
    for q in(1,-1):
        P=[(lambda p:V((p.x,p.y*q,p.z)))(S(x,d,off)) for x,d in pts]
        for a,b,(x,d) in zip(P,P[1:],pts):n=S(x,d,1)-S(x,d,0);s.beam(a,b,w,h,mat,up=(n.x,n.y*q,n.z),bev=.035)
def degat(x,z):
    """the angle at which the shell's side is at height z"""
    lo,hi=-89.,89.
    for _ in range(30):
        m=(lo+hi)/2
        if S(x,m).z<z:lo=m
        else:hi=m
    return lo
def pod(s,o,q,root,k=1.,tilt=.14):
    """a box thruster on two arms: chamfered armour, tubes on top, a rocket below. o = its middle for the +y side"""
    ox,oy,oz=o;c,n=cos(tilt),sin(tilt);s.part='podf' if ox>0 else 'podr' # the box swivels on its bearing in the game: everything up to the arms is a part of its own
    def P(x,y,z):x*=k;y*=k;z*=k;return V((ox+x,q*(oy+y*c+z*n),oz+z*c-y*n))
    def pr(R,mat,**a):s.hull([P(*p) for p in R],mat,**a)
    ring=lambda X,Y,z,ch:[(x*X-(x*ch if i else 0),y*Y-(0 if i else y*ch),z) for x in(-1,1) for y in(-1,1) for i in(0,1)]
    R=[]
    for w_,d_,z_,c_ in((1.45,.74,-1.42,.34),(1.62,.88,-1.3,.36),(1.72,.96,-1.0,.38),(1.76,1.0,-.6,.4),(1.76,1.0,1.05,.4),(1.68,.92,1.35,.4),(1.52,.76,1.6,.38),(1.36,.6,1.7,.34)):R.append([P(u,v,z_) for u,v in rounded([(w_,d_),(-w_,d_),(-w_,-d_),(w_,-d_)],c_,.8 if s.lean else .22)])
    m_=min(len(x) for x in R);R=[[x[int(i*len(x)/m_)] for i in range(m_)] for x in R];s.loft(R[::q],'second')
    # doors on the outer and inner face, a hatch on the front and back, all with round corners in a bead
    for y in(1,):
        F=lambda u,v,h,y=y:P(u*y*q,y*(.99+h),v);cs=lambda e,f,g,h:[(e,g),(f,g),(f,h),(e,h)]
        for u0,u1,v0,v1 in((-1.36,-.06,-1.02,1.02),(.06,1.36,-.3,1.02),(.06,1.36,-1.02,-.42)):pane(s,F,cs(u0,u1,v0,v1),.17,.08,'main',.045,'dark',.11,2)
        for x in(-.71,.71):
            pane(s,lambda u,v,h:F(u,v,.07+h),cs(x-.4,x+.4,.38,.62),.1,.02,'dark',.035,'pale',.09,2);pane(s,lambda u,v,h:F(u,v,.07+h),cs(x-.46,x+.46,-.8,-.64),.05,.02,'trim',.015,'dark',.12,2,raise_=.0)
    for x in(1,-1):
        F=lambda u,v,h,x=x:P(x*(1.75+h),u*x*q,v);pane(s,F,[(-.55,-.8),(.55,-.8),(.55,1.0),(-.55,1.0)],.17,.08,'main',.045,'dark',.11,2);pane(s,lambda u,v,h:F(u,v,.07+h),[(-.33,-.02),(.33,-.02),(.33,.2),(-.33,.2)],.09,.02,'dark',.035,'pale',.09,2)
    for i in range(4):
        x=-1.05+.7*i;s.cyl(P(x,-.28,1.5),P(x,-.28,2.02),.22*k,'dark',n=14);s.cyl(P(x,-.28,1.95),P(x,-.28,2.05),.15*k,'metal',n=12);s.cyl(P(x,.32,1.5),P(x,.32,1.88),.2*k,'dark',n=14)
    d=(P(0,0,-1)-P(0,0,0)).normalized();s.ring(.72*k,.16*k,.3*k,P(0,0,-1.4),d,'dark',n=32);s.bell(P(0,0,-1.3),d,.74*k,.75*k);fire(s,P(0,0,-1.75),d,.66*k,2.4*k)
    for x in(-1.15,1.15):s.lathe([(.3*k,0),(.3*k,.25*k),(.2*k,.25*k),(.17*k,.05*k),(0,.05*k)],P(x,0,-1.3),d,'metal',n=16)
    s.lamp(P(1.7,.45,-1.0),(1,.1*q,-.2),.09)
    # the bearing it turns on: a wide race on the box, the housing with bolts and a motor on the arm
    ax=(P(0,-1,0)-P(0,0,0)).normalized();b0=P(0,-.9,.2);s.lathe([(1.02,0),(1.02,.1),(.95,.17),(.8,.2),(0,.2)],b0,ax,'metal',n=48);s.part=''
    b1=P(0,-1.08,.2);s.lathe([(0,0),(.84,0),(.9,.05),(.9,.3),(.8,.42),(.62,.5),(.55,.72),(0,.72)],b1,ax,'dark',n=48);u_=V((1,0,0));w_=ax.cross(u_)
    for i in range(12):t=2*pi*i/12;e=b1+ax*.4+(u_*cos(t)+w_*sin(t))*.74;s.lathe([(.055,0),(.055,.09),(0,.1)],e,ax,'metal',n=8)
    m0=b1+ax*.25+V((.0,0,.86));s.lathe([(0,-.5),(.2,-.46),(.24,-.38),(.24,.38),(.2,.46),(0,.5)],m0,(1,0,0),'second',n=24)
    # arms: a thick faired beam into the housing, a strut below it, a ram, a hose to the motor
    rx,ry,rz=root;A=V((rx,q*ry,rz));B=b1+ax*.45
    M_=[(0,1.),(.12,1.),(.35,.86),(.65,.82),(.88,.95),(1,1.)];L_=B-A-V((0,0,.2));N_=10 if s.lean else 24;R=[[A+V((0,0,.2))+L_*t+V((.58*k*g*math.copysign(abs(cos(e))**.6,cos(e)),0,.4*k*g*math.copysign(abs(sin(e))**.6,sin(e)))) for e in[2*pi*i/N_ for i in range(N_)]] for t,g in M_];s.loft(R[::q],'main')
    s.cyl(A+V((0,0,-.95)),b1+ax*.3+V((0,0,-.6)),.17,'second',n=18);s.ram(A+V((.62*k,q*-.3,-.3)),b1+ax*.25+V((.66,0,-.35)),.12*k);s.hose([A+V((-.5*k,-q*.2,.45)),(A+B)/2+V((-.66*k,0,.8)),m0+V((-.3,0,.05))],.1*k,'dark')
def amber(s,p,d,r=.1):s.cyl(p,V(p)+V(d).normalized()*.12,r*1.35,'dark',n=12);s.cyl(V(p),V(p)+V(d).normalized()*.14,r,'amber',n=12,bev=0)
def H3(s):
    s.lean=type(s) is not Ship;fine=not s.lean
    K0,K1=KEYS[0][0],KEYS[-1][0];n=30 if s.lean else 60;X=[K0+(K1-K0)*(.5-.5*cos(pi*i/n))*.45+(K1-K0)*.55*i/n for i in range(n+1)];m=48 if s.lean else 72;D=[-90+360*j/m for j in range(m)];s.loft([[S(x,d,-.02) for d in D] for x in X],'second',cut=True)
    # ---- armour ----
    plates(s,[-12.9,-9.2,-5.6,-1.4,2.6,6.1,8.6],72,89.2)
    plates(s,[-12.6,-10.4,-7.2,-3.4,.6,4.4,8.6],49,72)
    plates(s,[-13.3,-9.6,-6.2,-2.6,1.4,5.2,9.2],25,49)
    plates(s,[-13.0,-10.7,-7.9,-5.4,-1.8,2.6,5.8,8.2,9.6],3.6,25)
    plates(s,[-13.1,-11.4,-8.8,-6.1,6.1,8.9,11.6,14.2],-22,2.4);plates(s,[9.6,12.1,14.2],3.6,15.5);plates(s,[-6.1,-5.0],-22,2.4);plates(s,[5.0,6.1],-22,2.4)
    plates(s,[-12.4,-9.7,-6.1,-5.0],-52,-22);plates(s,[5.0,6.1,9.2,12.0,14.0],-52,-22);plates(s,[-11.8,-8.6,-6.1],-80,-52,'pale');plates(s,[6.1,9.4,12.4],-80,-52,'pale')
    # a rail round the widest place, broken by the bay
    for q in(1,-1):
        for x0,x1 in((-13.2,-5.35),(5.35,14.3)):k=max(8,int((x1-x0)/(.6 if s.lean else .25)));line(s,(lambda u,v,h:S(u,v*10,h)) if q>0 else (lambda u,v,h:S(u,180-v*10,h)),[(x0+(x1-x0)*i/k,.3) for i in range(k+1)],.13,.2,'pale',closed=False,taper=.8)
    # ---- windshield: one curved frame moulded round the whole nose, four panes a side in rubber ----
    H=[(8.75,9),(8.75,5.1),(9.35,4.4),(9.45,1.75),(13.3,1.75),(14.25,4.6)];out=rounded(H+[(x,18-v) for x,v in H[:0:-1]],[.01,.5,.5,.6,.9,.9,.9,.9,.6,.5,.5],.3 if s.lean else .13);patch(s,G,out,.13,'pale',(11.6,9),12 if fine else 8);line(s,G,out,.2,.27,'main')
    for cs,rr in((rect(9.15,11.4,52,87),.35),([(11.7,5.2),(13.65,5.2),(13.85,6.6),(13.85,8.7),(11.7,8.7)],.35),(rect(9.85,11.5,22.5,47.5),.32),([(11.8,2.25),(13.0,2.35),(13.65,4.75),(11.8,4.75)],.32)):
        for q in(1,-1):pane(s,G,cs if q>0 else flip(cs),rr,.19,'glass',.07,'dark',rings=4)
    k=9 if s.lean else 24;line(s,G,[(8.8+5.4*i/k,9) for i in range(k+1)],.13,.3,'main',closed=False)
    # ---- nose: lamps let into it, a mouth with bars, a bumper drawn round it in one piece ----
    for q in(1,-1):
        o=lambda P:[(y*q,z) for y,z in P][::q];pane(s,face,o([(.45,3.02),(2.45,3.0),(2.3,3.85),(.5,4.0)]),.3,.09,'dark',.075,'pale',.1)
        for y in(1.0,1.75):c=(q*y,3.46);uv=[(c[0]+.25*cos(t),c[1]+.25*sin(t)) for t in[2*pi*i/(10 if s.lean else 28) for i in range(10 if s.lean else 28)]];patch(s,face,uv,.14,'glow',rings=2);line(s,lambda u,v,h:face(u,v,.08+h),uv,.06,.15,'metal',prof=BEAD5 if s.lean else BEAD)
    pane(s,face,[(-1.7,2.38),(1.7,2.38),(1.95,2.82),(-1.95,2.82)],.18,.06,'dark',.06,'pale',.1)
    for z in(2.5,2.6,2.7):k=8 if s.lean else 20;line(s,lambda u,v,h:face(u,v,.05+h),[(-1.65+3.3*i/k,z) for i in range(k+1)],.03,.06,'metal',closed=False,prof=BEAD5)
    def level(z,x0):
        P=[]
        for i in range(60):
            x=x0+(16.0-x0)*(1-(1-i/59)**2)
            if key(x)[2]<z-.03:P.append((x,B0(x,degat(x,z)).y))
        P=P+[(x,-y) for x,y in P[::-1]];return rounded(P,.01,.55 if s.lean else .16,closed=False)
    for z,x0,w,h,mt in((2.02,12.3,.2,.32,'main'),(1.72,12.9,.09,.2,'dark')):
        L=level(z,x0);P=[V((x,y,z)) for x,y in L];N=[N0(p.x,degat(p.x,z) if p.y>=0 else 180-degat(p.x,z)) for p in P];N=[V((v.x,v.y,0)).normalized() for v in N];sweep(s,P,N,w,h,mt,taper=1.2)
    for q in(1,-1):
        for z in(2.42,2.75):p=face(q*2.3,z,-.08);amber(s,p,(.75,q*.6,0),.085)
        k=9 if s.lean else 26;line(s,(lambda u,v,h:S(u,v*10,h)) if q>0 else (lambda u,v,h:S(u,180-v*10,h)),[(14.3,-6.2+10.7*i/k) for i in range(k+1)],.11,.17,'pale',closed=False,taper=.5)
    # ---- one trim round the whole hole the Anvil comes through: up over both sides, across the belly at both ends ----
    def belly(x,y):
        lo,hi=-89.9,0.
        for _ in range(30):
            m=(lo+hi)/2
            if B0(x,m).y<y:lo=m
            else:hi=m
        return lo
    x5=5.06;foot=lambda x:B0(x,belly(x,5.5)).z;C=[(-x5,foot(-x5)),(-x5,4.5),(-3.8,5.8),(3.5,5.8),(x5,3.5),(x5,foot(x5))];side=[(x,degat(x,z)) for x,z in rounded(C,[0,1.,1.,1.1,1.1,0],.4 if s.lean else .16,closed=False)]
    e=6.24;k=6 if s.lean else 16;af=[(-e,-90+(belly(-e,4.9)+90)*(i/k)**.5) for i in range(k)];fo=[(e,d) for x,d in[(e,-90+(belly(e,4.9)+90)*(i/k)**.5) for i in range(k)]][::-1];cor=lambda s_:[(s_*(6.24-.35*(1-cos(t))-.83*(t/(pi/2))**3),belly(s_*(6.24-.35*(1-cos(t))-.83*(t/(pi/2))**3),4.9+.6*sin(t))) for t in[pi/2*i/6 for i in range(7)]]
    half=af+cor(-1)+side[1:-1]+cor(1)[::-1]+fo;W=[(x,d) for x,d in half]+[(x,180-d) for x,d in half[-2:0:-1]];line(s,lambda u,v,h:S(u,v,h),W,.2,.24,'pale')
    for q in(1,-1):
        for x,z in((-5.6,3.2),(-4.95,5.75),(4.75,5.2),(5.62,2.6)):d=degat(x,z);d=d if q>0 else 180-d;amber(s,S(x,d,.1),N0(x,d),.12)
        for x in(-3,-1,1,3):s.beam((x,q*5.35,6.0),(x,q*2.95,6.0),.2,.26,'dark',bev=.03)
        s.beam((-4.9,q*4.9,5.98),(4.9,q*4.9,5.98),.3,.3,'metal',bev=.03);s.slats((-2.4,2.4),(q*5.55-.12,q*5.55+.12),(5.62,5.8),8,mat='metal')
        for x in(-6.0,6.0):s.beam((x,q*5.35,1.5),(x,q*5.35,5.9),.16,.3,'metal',bev=.03)
    for d in(1,-1):
        for i,g in enumerate((.1,.2)):P=rounded([(4.0+g,1.15)]+[(y,z) for _,y,z in loop(g-.12)[2:-3]]+[(-4.0-g,1.15)],.25,.5 if s.lean else .2,closed=False);X0=d*(5.95+.07*i);sweep(s,[V((X0,*p)) for p in P],[(V((0,p[0],p[1]-3))).normalized() for p in P],.05,.18,'dark',prof=BEAD5)
    jaws(s)
    # ---- on the back: vents let into the armour, hatches with round corners, a round turret, faired launchers ----
    for q in(1,-1):
        o=lambda cs:cs if q>0 else flip(cs)
        for x0,x1 in((-4.9,-3.7),(-3.2,-2.0),(1.0,2.2),(2.8,4.0)):
            pane(s,G,o(rect(x0,x1,55,66)),.2,.15,'dark',.085,'pale',.12,2)
            for i in range(4):k=3 if s.lean else 6;x=x0+.24+i*.24;line(s,lambda u,v,h:G(u,v,.14+h),[(x,v if q>0 else 18-v) for v in[5.63+.84*j/k for j in range(k+1)]],.055,.09,'metal',closed=False,prof=BEAD5)
        for x0,x1,a_,b_,rr in((-8.6,-7.4,29,40,.3),(-1.0,.3,31,40,.3),(6.3,7.8,54,67,.4),(2.9,3.8,29,38,.25)):
            pane(s,G,o(rect(x0,x1,a_,b_)),rr,.18,'second',.07,'pale',.13,2);c=((x0+x1)/2,(a_+b_)/20);c=c if q>0 else(c[0],18-c[1]);p=G(*c,.17);s.lathe([(.2,0),(.2,.05),(.14,.09),(.1,.05),(0,.05)],p,G(*c,1)-G(*c),'metal',n=20)
        p=S(-10.0,50,.25);blob(s,(p.x,q*p.y,p.z),1.75,.62,.62,'main',q=q,tip=(.62,.18));s.lathe([(.5,-.15),(.5,.12),(.42,.18),(0,.18)],(p.x+1.62,q*p.y,p.z),(1,0,0),'dark',n=28)
        for i in range(3):t=pi/2+i*2*pi/3;c=(p.x+1.7,q*p.y+.22*cos(t),p.z+.22*sin(t));s.lathe([(.15,0),(.15,.3),(.1,.3),(.09,.1),(0,.1)],c,(1,0,0),'metal',n=18)
        s.lathe([(.12,0),(.12,.1),(.05,.2),(.035,1.7),(0,1.72)],(p.x-.5,q*p.y,p.z+.5),(-.25,0,1),'dark',n=12)
        for x,dg in((-6.6,60),(5.2,60)):s.lathe([(.36,-.05),(.36,.1),(.3,.18),(.22,.2),(.19,.1),(0,.1)],S(x,dg if q>0 else 180-dg,.1),N0(x,dg if q>0 else 180-dg),'metal',n=24)
    z=key(-7.4)[1];s.lathe([(2.3,-.75),(2.15,-.1),(1.98,.12),(1.75,.26),(1.6,.55)],(-7.4,0,z),(0,0,1),'main',n=48);s.lathe([(1.5,.4),(1.62,.6),(1.66,.95),(1.56,1.3),(1.2,1.62),(.6,1.78),(0,1.8)],(-7.4,0,z),(0,0,1),'dark',n=48);s.ring(1.62,.1,.12,(-7.4,0,z+.92),(0,0,1),'metal',n=48)
    s.lathe([(.55,0),(.55,.08),(.45,.14),(.36,.08),(0,.08)],(-7.4,0,z+1.74),(0,0,1),'pale',n=28)
    for q in(1,-1):
        blob(s,(-7.25,q*1.72,z+.92),1.15,.4,.46,'main',q=q,tip=(.62,.35));c=(q*1.72,z+.94);s.lathe([(.3,-.3),(.3,.05),(.22,.14),(.15,.2),(.15,1.75),(.23,1.82),(.23,2.2),(.17,2.26),(.12,2.2),(.12,1.9),(0,1.9)],(-6.25,*c),(1,0,0),'dark',n=20)
    for q in(1,-1):
        f=lambda u,v,h,q=q:S(u+(v-37)*.045,v if q>0 else 180-v,h)
        for x in(7.0,7.5,8.0):s.skin(f,(x,x+.24),(31,44) if q>0 else (44,31),'silver',.155,(1,3),bev=0)
        for x in(-11.6,-11.1,-10.6):s.skin(f,(x,x+.24),(12,22) if q>0 else (22,12),'silver',.155,(1,2),bev=0)
    # ---- tail: two main engines, each in a cowl that grows out of the shell ----
    for q in(1,-1):
        c=(-12.3,q*1.3,6.15);s.lathe([(.9,0),(1.28,.5),(1.42,1.1),(1.42,1.7),(1.34,2.1),(1.26,2.3),(1.12,2.36),(1.05,2.2),(1.0,1.5),(.56,1.45),(.5,2.05),(0,2.05)],c,(-1,0,0),'main',n=44)
        for x in(1.0,1.75):s.lathe([(1.38,x-.1),(1.47,x-.08),(1.5,x),(1.47,x+.08),(1.38,x+.1)],c,(-1,0,0),'pale',n=44,closed=True)
        s.bell((-14.2,q*1.3,6.15),(-1,0,0),1.0,1.5);fire(s,(-15.2,q*1.3,6.15),(-1,0,0),.9,3.6)
        p=S(-12.9,20 if q>0 else 160,.05);s.lamp(p,(-1,q*.6,0),.13)
    # ---- skids: bent runners on round legs ----
    for q in(1,-1):
        for x in(8.6,-9.2):
            if getattr(s,'gear',None):break # gear.py draws its own
            zz=key(x)[2];C=rounded([(x-2.0,.42),(x-1.5,.14),(x+1.5,.14),(x+2.2,.75)],.5,.45 if s.lean else .15,closed=False);T=[V((b[0]-a[0],0,b[1]-a[1])) for a,b in zip(C,C[1:])];T.append(T[-1]);sweep(s,[V((u,q*2.4,v)) for u,v in C],[V((-t.z,0,t.x)).normalized() for t in T],.26,.12,'dark',prof=BEAD5 if s.lean else BEAD)
            for a in(-.8,.8):s.lathe([(.24,0),(.2,.12),(.12,.22),(.12,zz+.5),(.2,zz+.6)],(x+a,q*2.4,.12),(-a*.25,0,1),'metal',n=18)
        pod(s,(8.7,8.75,3.5),q,(8.5,5.75,4.1));pod(s,(-9.6,8.9,5.6),q,(-9.5,5.3,5.3),1.0)
COAT3=dict(main=(.062,.078,.102),second=(.03,.035,.043),pale=(.1,.118,.145),trim=(.33,.24,.07),silver=(.42,.45,.48))
def coat3(m):
    """the Hammer's own set of paints: dark blue steel with fewer chips"""
    h={**m,**{k:m['pale' if k in('silver','trim') else k].copy() for k in COAT3}};paint(h,**COAT3);h['amber']=m['glow'].copy()
    for k in COAT3:
        n=h[k].node_tree.nodes['Map Range.001'];n.inputs['From Min'].default_value=.6;n.inputs['From Max'].default_value=.62
    for n in h['amber'].node_tree.nodes:
        if n.type=='BSDF_PRINCIPLED':n.inputs['Emission Color'].default_value=(1,.3,.03,1);n.inputs['Emission Strength'].default_value=min(4,n.inputs['Emission Strength'].default_value)
        elif n.type=='EMISSION':n.inputs[0].default_value=(1,.3,.03,1)
    return h
Z=12
VIEWS['pod']=((20,-19,7.5+Z),(8.7,-8,3.6+Z),58);VIEWS['near']=((29,-25,14+Z),(.6,0,4.4+Z),40);VIEWS['side']=((3,-42,5+Z),(-1,0,5+Z),40);VIEWS['back']=((-30,-24,17+Z),(-1,0,4.6+Z),42);VIEWS['under']=((20,-29,-7+Z),(0,0,4.5+Z),42);VIEWS['nose3']=((33,-7,8+Z),(2,0,4.6+Z),44)
if __name__=='__main__':
    chk=sys.argv[1]=='check';m=scene();skins(m);m['flame']=flame();paint(m,**COAT2['B']);s=Ship(m);z=B2(s,True)
    if not 'bare' in sys.argv:shut(s)
    s.carve(own=[((-3.7,3.7),(-3.9,3.9),(.5,4.33))]);guns(z);h=Ship(coat3(m));H3(h);finish(h);bpy.context.view_layer.update()
    P=[q.co for p in h.objs for q in p.data.vertices];print('HAMMER tris',h.tris,[(round(min(p[i] for p in P),1),round(max(p[i] for p in P),1)) for i in range(3)],flush=True)
    if chk:joined(h.objs,'Hammer');sealed(s.objs+h.objs,'both');sys.exit()
    for o in list(bpy.data.objects):
        if o.name.startswith(('BTX_beltD','BTX_port','bay','intake')):o.hide_render=True
        elif o.type=='MESH' and (o in s.objs or o in h.objs or o.name.startswith('BTX_')):
            w=o.matrix_world.copy();o.parent=None;o.matrix_world=M.Translation((0,0,Z))@w
            if 'bare' in sys.argv and o not in h.objs:o.hide_render=True
    w=int(sys.argv[4])
    for v in sys.argv[2].split(','):shot(f'{sys.argv[1]}/h3_{v}.jpg',v,(w,w*10//16),int(sys.argv[3]))
