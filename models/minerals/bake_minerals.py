# Foundry Siege minerals, step 1 of 2 (Blender): shapes, texture layout and surface bakes.
# blender -b --factory-startup --python bake_minerals.py -- <work folder> [stone,io,co,coal]
# Writes <work>/<set>.npz; paint_minerals.py turns those into tx/min_* and js/40-minerals-data.js.
# Units: one mineral is about 1 across; the game scales it. Blender z is up, the game's y is up.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from minlib3 import *
import bmesh,itertools,time
from mathutils import Euler
A_=sys.argv[sys.argv.index('--')+1:];OUT=A_[0];SETS=(A_[1] if len(A_)>1 else 'stone,io,co,coal').split(',');RES=int(A_[2]) if len(A_)>2 else 2048
bpy.ops.wm.read_factory_settings(use_empty=True)
norm=lambda v:np.asarray(v,float)/max(1e-9,np.linalg.norm(v))
def solid(N_,D):
    P=[];N_=np.array(N_,float);N_/=np.linalg.norm(N_,axis=1)[:,None];D=np.array(D,float)
    T=np.array(list(itertools.combinations(range(len(D)),3)));A=N_[T];ok=np.abs(np.linalg.det(A))>1e-6
    if not ok.any():return np.zeros((0,3))
    X=np.linalg.solve(A[ok],D[T[ok]][...,None])[...,0];X=X[(X@N_.T<=D+1e-6).all(1)]
    return np.unique(np.round(X,6),axis=0)
class Geo:
    """Triangles with normals and, per corner, grain coordinates (tf: point -> along, across, depth)."""
    def __init__(s):s.t=[];s.tf=lambda p:p
    def face(s,pts,n,cav):   # flat polygon; cav: one value per corner
        m=len(pts);n=norm(n)
        for i in range(1,m-1):
            q=(0,i,i+1);c=[pts[j] for j in q]
            if np.dot(np.cross(c[1]-c[0],c[2]-c[0]),n)<0:q=(0,i+1,i);c=[pts[j] for j in q]
            if np.linalg.norm(np.cross(c[1]-c[0],c[2]-c[0]))<1e-9:continue
            s.t.append((np.array(c),np.array([n]*3),np.array([s.tf(x) for x in c],float)))
    def hull(s,P,M3,loc,cav,drop=None):
        if len(P)<4:return
        bm=bmesh.new();[bm.verts.new(p) for p in P];bmesh.ops.convex_hull(bm,input=bm.verts);bmesh.ops.dissolve_limit(bm,angle_limit=.01,verts=bm.verts,edges=bm.edges)
        cen=P.mean(0)
        for f in bm.faces:
            q=np.array([v.co[:] for v in f.verts]);n=np.array(f.normal);n=n if n@(q.mean(0)-cen)>0 else -n
            if drop is not None and drop(n,q):continue
            s.face(q@M3.T+loc,n@M3.T,[cav(v) for v in q])
        bm.free()
def R3(rot):return np.array(Euler(rot).to_matrix())
OC=np.array(list(itertools.product((1,-1),repeat=3)),float)/math.sqrt(3)
N4=np.array([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],float)/math.sqrt(3)
def iron(g,c,rad,rot,n,sd):
    """Octahedron crossed by plates along its four planes (Widmanstatten pattern); plates are ribs on each face."""
    rg=np.random.default_rng(sd);M3=R3(rot);c=np.array(c,float);ap=rad/math.sqrt(3);lo=.86
    g.tf=lambda p:(p-c)@M3/rad*3+np.array([0,0,40]);g.hull(solid(OC,[ap*lo]*8),M3,c,lambda v:.95)
    for k in range(4):
        d=-.92
        while d<.92:
            t=rg.uniform(.04,.09)*(6/n)**.5;d+=t
            if rg.random()<.85:
                e=ap*rg.uniform(.965,1.045);cut=None
                if rg.random()<.6:q=(k+1+rg.integers(3))%4;cut=(N4[q]*rg.choice((-1,1)),ap*rg.uniform(-.25,.6))
                o_=rg.uniform(0,50,3)
                for f in OC:
                    if abs(f@N4[k])>.9:continue
                    u_=norm(np.cross(f,N4[k]));g.tf=lambda p,u_=u_,f=f,o_=o_:np.array([((p-c)@M3)@u_,((p-c)@M3)@N4[k],((p-c)@M3)@f])/rad+o_
                    Ns=[*OC,N4[k],-N4[k],-f];D=[e]*8+[(d+t)*ap,(t-d)*ap,-ap*(lo-.004)]
                    if cut:Ns.append(cut[0]);D.append(cut[1])
                    # skip what is buried in the crystal or shared with the next face's rib
                    g.hull(solid(Ns,D),M3,c,lambda v,f=f:float(np.clip((ap*.985-v@f)/(ap*.1),0,1)),lambda n_,q,f=f,e=e:n_@f<-.9 or any(n_@o>.99 and abs(q[0]@o-e)<1e-4*rad for o in OC if abs(o@f)<.99))
            d+=t+rg.uniform(.05,.16)*(6/n)**.5
def book(g,c,rad,n,rot,s,sd,cells=True):
    """Graphite: six-sided leaves, every other one slid by a bond, growth terraces and the honeycomb net on top."""
    rg=np.random.default_rng(sd);M3=R3(rot);c=np.array(c,float);z=0
    g.tf=lambda p:(p-c)@M3/rad+np.array([0,0,sd*3.])
    H=[(math.cos(k*pi/3+pi/6),math.sin(k*pi/3+pi/6),0) for k in range(6)];UD=[(0,0,1),(0,0,-1)];t_=rg.uniform(0,6.28);gx=.34*rad*math.cos(t_);gy=.34*rad*math.sin(t_)
    def leaf(r,z0,z1,ox,oy,chip,til=0.,deep=0.):
        N_=list(H);D=[r*.866*rg.uniform(.9,1.04)+ox*h[0]+oy*h[1] for h in H]
        for _ in range(chip):
            t=rg.integers(12)*pi/6;N_.append((math.cos(t),math.sin(t),rg.uniform(-.5,.5)));D.append(r*rg.uniform(.42,.86)+ox*math.cos(t)+oy*math.sin(t)+N_[-1][2]*(z0+z1)/2)
        P=solid(N_+UD,D+[z1,-z0])
        if len(P)<4:return
        P=P+np.array([0,0,1])*((P[:,:1]*math.cos(til*9)+P[:,1:2]*math.sin(til*9))*til);g.hull(P,M3,c,lambda v:deep)
    for l in range(n):
        th=rad*rg.choice((.04,.06,.09,.14),p=(.3,.3,.25,.15));leaf(rad*rg.uniform(.88,1.03),z,z+th,s if l%2 else 0,0,rg.integers(1,4) if l<n-1 else 1,rg.normal(0,.035) if l<n-1 else 0);z+=th
        if rg.random()<.6 and l<n-1:q=rad*.05;leaf(rad*rg.uniform(.6,.8),z-.004,z+q+.004,0,0,0,0,.9);z+=q
    zt=z;r=rad*.56
    for l in range(5):t=l*pi/3;leaf(r,z-.004,z+rad*.03,gx+rad*.07*math.cos(t),gy+rad*.07*math.sin(t),1 if l<3 else 0);z+=rad*.03;r*=.74
    if cells:
        for i in range(-12,13):
            for j in range(-12,13):
                px=s*3**.5*(i+.5*(j%2));py=s*1.5*j
                if max(abs(px*h[0]+py*h[1]) for h in H)>rad*.76-s or math.hypot(px-gx,py-gy)<rad*.5 or noise(np.array([[px*2.6/rad,py*2.6/rad,sd*3.1]]),sd)[0]<.0:continue
                T=[pi/6+q*pi/3 for q in range(7)];A=lambda q,r_,h:np.array([px+s*r_*math.cos(T[q]),py+s*r_*math.sin(T[q]),zt+h]);h_=s*.2
                for q in range(6):
                    m=(math.cos(T[q]+pi/6),math.sin(T[q]+pi/6),0);W=lambda p:p@M3.T+c
                    g.face([W(A(q,.99,0)),W(A(q+1,.99,0)),W(A(q+1,.99,h_)),W(A(q,.99,h_))],np.array(m)@M3.T,[.6,.6,0,0])
                    g.face([W(A(q,.99,h_)),W(A(q+1,.99,h_)),W(A(q+1,.78,h_)),W(A(q,.78,h_))],M3[:,2],[0]*4)
                    g.face([W(A(q,.78,h_)),W(A(q+1,.78,h_)),W(A(q+1,.78,0)),W(A(q,.78,0))],-np.array(m)@M3.T,[.1,.1,.9,.9])
def fit(g,w,h=None,sink=.05):
    """Centre on the ground footprint, scale to radius w, sink the foot."""
    P=np.concatenate([t[0] for t in g.t]);lo=P[:,2].min();k=w/np.percentile(np.hypot(P[:,0],P[:,1]),99.5);T=[]
    for p,n,c in g.t:
        q=p*k-np.array([0,0,lo*k+sink])
        if q[:,2].max()>-.03:T.append((q,n,c))
    g.t=T;return g
CU=[(1,[((0,.1,.55),(.95,.85,.95)),((-.85,-.45,.25),(.55,.5,.5)),((.8,-.45,.3),(.55,.5,.6))]),
    (31,[((-.1,0,.6),(.8,.8,1.15)),((.65,.4,.3),(.65,.55,.65)),((.35,-.75,.2),(.5,.45,.45))]),
    (57,[((.2,.1,.4),(1.05,.8,.75)),((-.7,.1,.5),(.6,.6,.85)),((.1,-.8,.2),(.55,.45,.4)),((-.75,-.7,.1),(.35,.35,.3))])]
IO=[[((0,.1,.92),1.42,(.5,.28,.3),7,1),((1.05,-.45,.36),.62,(-.4,.5,.2),5,4),((-.95,-.6,.3),.5,(.2,-.6,.9),4,7)],
    [((0,0,1.0),1.35,(.05,.62,.8),7,21),((-.95,.35,.5),.8,(.7,.1,.2),5,24),((.55,-.95,.2),.42,(.9,.2,.1),4,29)],
    [((-.2,.1,.75),1.2,(.95,.1,1.1),6,41),((.8,.2,.7),1.0,(.2,.75,.2),6,44),((-.1,-1.0,.25),.5,(.4,.5,.1),4,47)]]
CO=[[((0,.3,.1),.95,10,(.12,-.42,.1),.1,1),((-.6,-.35,.1),.62,9,(.35,-.95,.4),.085,2),((.62,-.25,.05),.6,9,(-.12,.8,-.3),.08,3),((.1,-.8,0),.4,6,(.5,.2,.5),.06,4)],
    [((.1,.1,.35),.9,11,(1.0,.25,.3),.1,11),((-.55,.2,.1),.7,9,(.2,-.7,.1),.09,12),((.6,.35,.05),.62,9,(-.35,.6,.5),.08,13),((-.3,-.8,0),.42,6,(.35,-.2,.2),.06,14)],
    [((.1,.2,0),1.0,12,(-.1,.14,.5),.105,21),((.05,-.5,.1),.7,9,(1.15,.1,-.3),.09,22),((-.8,.0,.05),.52,8,(.1,-1.1,.2),.075,23)]]

# ---------- sculpting: only the cells near the surface are worked out ----------
def sculpt(F,lo,hi,h,K=None):
    lo=np.array(lo,float);n=(np.ceil((np.array(hi)-lo)/h/8).astype(int))*8;D=np.full(n,4*h,np.float32);B=8
    c=np.stack(np.meshgrid(*[np.arange(0,m,B)+(B-1)/2 for m in n],indexing='ij'),-1).reshape(-1,3);d=F(lo+c*h);near=np.abs(d)<B*h*1.35+.03
    for q,v in zip(c[~near],d[~near]):i,j,k=(q-(B-1)/2).astype(int);D[i:i+B,j:j+B,k:k+B]=4*h if v>0 else -4*h
    o=np.stack(np.meshgrid(*[np.arange(B)]*3,indexing='ij'),-1);C=(c[near]-(B-1)/2).astype(int)
    for a in range(0,len(C),1500):
        q=C[a:a+1500];v=F(lo+(q[:,None,None,None]+o)*h)
        for (i,j,k),x in zip(q,v):D[i:i+B,j:j+B,k:k+B]=x
    D=np.clip(D,-4*h,4*h);D[[0,-1]]=4*h;D[:,[0,-1]]=4*h;D[:,:,[0,-1]]=4*h
    g=vdb.FloatGrid(4*h);g.copyFromArray(D);v,t,q=g.convertToPolygons(0.,0.);v=v*h+lo
    me=bpy.data.meshes.new('hi');me.from_pydata(v.tolist(),[],[tuple(x)[::-1] for x in t]+[tuple(x)[::-1] for x in q]);me.update()
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);setattr_k(me,K(P) if K else np.zeros(len(P)));me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    ob=bpy.data.objects.new('hi',me);bpy.context.scene.collection.objects.link(ob);return ob
def lower(hi,ntri,nm,cut=-.1):
    """Light version of a sculpt: reduced, with the buried foot removed."""
    o=hi.copy();o.data=hi.data.copy();o.name=nm;bpy.context.scene.collection.objects.link(o)
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,cut),plane_no=(0,0,1),clear_inner=True);n=len(bm.faces);bm.to_mesh(o.data);bm.free()
    return thin(o,ntri)
def thin(o,ntri):
    n=sum(len(p.vertices)-2 for p in o.data.polygons);md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,ntri/n);md.use_collapse_triangulate=True
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me;me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));return o
# ---------- stone: chiselled chunks, stacked, split and leaning ----------
def chunk(sd,c,a,b,z0,z1,yaw=0.,taper=.1,lean=(0,0),n=6,tilt=.1,cham=.8,facets=2):
    """One chunk: a tapered many-sided block with knocked-off corners. Returns its distance function."""
    r=np.random.default_rng(sd);N=[];D=[];H=z1-z0
    for i in range(n):
        t=2*pi*(i+r.uniform(-.28,.28))/n;u=np.array([math.cos(t),math.sin(t)]);R_=math.hypot(a*u[0],b*u[1])*r.uniform(.88,1.06);tp=taper*r.uniform(.5,1.5)
        N.append([u[0],u[1],tp]);D.append(R_+tp*H*.35)
        if r.random()<cham:k=r.uniform(.8,1.5);N.append([u[0],u[1],k]);D.append(R_*r.uniform(.8,.95)+k*H*r.uniform(.9,.985)-taper*H*.5)
    for _ in range(facets):
        t=r.uniform(0,2*pi);k=r.uniform(-.1,.35);u=np.array([math.cos(t),math.sin(t)]);N.append([u[0],u[1],k]);D.append(math.hypot(a*u[0],b*u[1])*r.uniform(.8,.92)+k*H*r.uniform(.3,.6))
    N.append([r.normal(0,tilt),r.normal(0,tilt),1]);D.append(H);N.append([0,0,-1]);D.append(0)
    N=np.array(N);L=np.linalg.norm(N,axis=1);N/=L[:,None];D=np.array(D)/L;cy,sy=math.cos(yaw),math.sin(yaw);c=np.array(c,float)
    def F(p,edge=False):
        z=p[...,2]-z0;x=p[...,0]-c[0]-lean[0]*z;y=p[...,1]-c[1]-lean[1]*z;q=np.stack([x*cy+y*sy,-x*sy+y*cy,z],-1)
        s=q@N.T-D;d=s[...,0]
        for i in range(1,len(D)):d=smax(d,s[...,i],.0045)
        t=np.partition(s,-2,axis=-1);e=np.exp(-np.clip(t[...,-1]-t[...,-2],0,1)/.022)   # 1 on an edge
        if edge:return d,np.exp(-np.clip(t[...,-1]-t[...,-2],0,1)/.02)
        return d+e*.02*np.clip(fbm(p*9+sd,2,sd)*2.2-.25,0,1)+.004*fbm(p*4+sd,2,sd+3)
    return F
def stone(kind,sd):
    r=np.random.default_rng(900+sd);U=r.uniform;C=[];k=sd*31;j=lambda v,s=.12:v*U(1-s,1+s);f=U(0,2*pi);at=lambda t,d:(d*math.cos(f+t),d*math.sin(f+t))
    if kind=='stack':
        C+=[((0,0),.36,.30,-.14,j(.2),.04),((*at(.6,.05),),.27,.22,.17,j(.36),.05),((*at(2.6,.34),),.2,.15,-.14,j(.1),.06),((*at(-1.5,.33),),.22,.16,-.14,j(.06),.05),((*at(-.5,.36),),.15,.13,-.14,j(.13),.08)]
        if sd%2:C.append(((*at(1.9,.07),),.15,.12,.33,j(.46),.06))
    if kind=='stump':
        C+=[((*at(0,.06),),.25,.23,-.14,j(.62),.08),((*at(2.5,.24),),.18,.16,-.14,j(.4),.08),((*at(-1.3,.32),),.16,.14,-.14,j(.2),.06),((*at(1.3,.36),),.13,.12,-.14,j(.14),.08),((*at(3.6,.3),),.22,.15,-.14,j(.03),.05),((*at(.3,.05),),.17,.12,.58,j(.67,.05),.05)]
    if kind=='spire':
        C+=[((*at(0,.15),),.2,.17,-.14,j(1.1),.16),((*at(2.9,.17),),.18,.2,-.14,j(.8),.14),((*at(1.5,.25),),.14,.12,-.14,j(.42),.16),((*at(-1.4,.3),),.15,.12,-.14,j(.2),.1)]
    if kind=='butt':
        C+=[((0,0),.25,.2,-.14,j(1.0),.2),((*at(.3,.22),),.14,.17,-.14,j(.74),.16),((*at(2.8,.23),),.13,.16,-.14,j(.6),.18),((*at(1.6,.22),),.17,.1,-.14,j(.46),.14),((*at(-1.6,.27),),.18,.12,-.14,j(.26),.12)]
    if kind=='sheaf':
        for i in range(10):
            t=i*2.4;d=.1*math.sqrt(i)*1.02;C.append(((*at(t,d),),U(.09,.13),U(.08,.12),-.14,max(.12,(1.0-d*1.9)*U(.75,1.1)),.07))
    tall=kind in('spire','butt','sheaf');fs=[chunk(k+i,c,a,b,z0,z1,U(0,6.28),tp,(-c[0]*(.22 if tall and i<3 else 0),-c[1]*(.22 if tall and i<3 else 0)),int(U(5,8)),.16 if kind!='stack' else .07,.75,1+int(tall)) for i,(c,a,b,z0,z1,tp) in enumerate(C)]
    def F(p):
        w=p+.012*np.stack([fbm(p*4,2,sd+1),fbm(p*4,2,sd+2),fbm(p*4,2,sd+3)],-1);d=fs[0](w)
        for f_ in fs[1:]:
            e=f_(w);a=np.minimum(d,e);d=a+.016*np.exp(-np.abs(d-e)/.012)*np.exp(-np.clip(np.abs(a),0,1)/.03)   # a dark gap where two chunks meet
        return d*.8
    def K(p):   # how close to a chunk's own edge, for the worn light rims
        w=p+.012*np.stack([fbm(p*4,2,sd+1),fbm(p*4,2,sd+2),fbm(p*4,2,sd+3)],-1);b=None
        for f_ in fs:
            d,e=f_(w,True)
            if b is None:b,k=d,e
            else:k=np.where(d<b,e,k);b=np.minimum(b,d)
        return k
    return F,K
RK=['stack','stump','stack','stump','stack','stump','butt','spire','sheaf','spire','butt','sheaf']   # 0-5 low, 6-11 tall: 01-world.js relies on this order
def copper(sd,bodies):
    def fold(p):
        w=p+.35*np.stack([fbm(p*1.6,2,sd),fbm(p*1.6,2,sd+4),fbm(p*1.6,2,sd+8)],-1);return np.sqrt(np.sin(15*fbm(w*1.1,1,sd+20)+2.5*w[...,2])**2+.012)
    s=2.9
    def F(p):
        p=p*s+np.array([0,0,.1]);b=None
        for c,r in bodies:e=ell(p,c,r);b=e if b is None else smin(b,e,.06)
        return (b-.1*np.sqrt(fold(p)))*.6/s
    return F,lambda p:np.clip(1.25-fold(p*s+np.array([0,0,.1]))*1.7,0,1)
# ---------- texture layout and bakes ----------
def seen(g):
    """Drop triangles buried inside the pile: no ray from any of their sample points gets out."""
    from mathutils.bvhtree import BVHTree
    P=np.concatenate([t[0] for t in g.t]);bv=BVHTree.FromPolygons([tuple(v) for v in P],[(3*i,3*i+1,3*i+2) for i in range(len(g.t))]);i=np.arange(40)+.5;r=np.sqrt(i/40);t_=i*2.399963;RY=np.stack([r*np.cos(t_),r*np.sin(t_),np.sqrt(1-i/40)],1);n0=len(g.t);keep=[]
    W=[(a,b,1-a-b) for a in np.linspace(.03,.94,6) for b in np.linspace(.03,.94,6) if a+b<.98]
    for p,n,c in g.t:
        n=norm(n[0]);a=norm(np.cross(n,[1,0,0] if abs(n[0])<.8 else [0,1,0]));b=np.cross(n,a);ok=False
        for w in W:
            o=Vector(np.array(w)@p+n*.0015)
            if o[2]<-.02:continue
            if any(bv.ray_cast(o,Vector(a*d[0]+b*d[1]+n*d[2]),3.)[0] is None for d in RY):ok=True;break
        if ok:keep.append((p,n[None].repeat(3,0),c))
    g.t=keep;print('SEEN',n0,'->',len(keep),flush=True);return g
def geo_obj(g,nm):
    P=np.concatenate([t[0] for t in g.t]);me=bpy.data.meshes.new(nm);me.from_pydata(P.tolist(),[],[(3*i,3*i+1,3*i+2) for i in range(len(g.t))]);me.update()
    a=me.attributes.new('tc','FLOAT_VECTOR','CORNER');a.data.foreach_set('vector',np.concatenate([t[2] for t in g.t]).astype(np.float32).ravel())
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(nm,me);bpy.context.scene.collection.objects.link(o);return o
def only(*obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[-1]
def unwrap(L):
    only(*L)
    for o in L:o.data.uv_layers.new(name='uv') if not o.data.uv_layers else None
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(58),island_margin=0.,area_weight=.3,correct_aspect=False,scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=5/RES,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
def gpu():
    sc=bpy.context.scene;sc.render.engine='CYCLES';p=bpy.context.preferences.addons['cycles'].preferences
    for t in('OPTIX','CUDA'):
        try:
            p.compute_device_type=t;p.get_devices()
            for d in p.devices:d.use=d.type==t
            if any(d.use for d in p.devices):sc.cycles.device='GPU';break
        except Exception as e:print(e)
    print('DEVICE',sc.cycles.device,p.compute_device_type)
def mats(bev,tc):
    """One material whose output is switched between the passes."""
    m=bpy.data.materials.new('bake');m.use_nodes=True;T=m.node_tree;T.nodes.clear();N=T.nodes.new;L=T.links.new;out=N('ShaderNodeOutputMaterial');em=N('ShaderNodeEmission');bs=N('ShaderNodeBsdfDiffuse');im=N('ShaderNodeTexImage');T.nodes.active=im
    be=N('ShaderNodeBevel');be.samples=8;be.inputs['Radius'].default_value=bev;ge=N('ShaderNodeNewGeometry');dt=N('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';L(be.outputs[0],dt.inputs[0]);L(ge.outputs['True Normal' if tc else 'Normal'],dt.inputs[1])
    ao=N('ShaderNodeAmbientOcclusion');ao.samples=16;ao.inputs['Distance'].default_value=.16;A2=N('ShaderNodeAmbientOcclusion');A2.samples=16;A2.inputs['Distance'].default_value=.04
    b2=N('ShaderNodeBevel');b2.samples=8;b2.inputs['Radius'].default_value=max(.02,bev*2);d2=N('ShaderNodeVectorMath');d2.operation='DOT_PRODUCT';L(b2.outputs[0],d2.inputs[0]);L(ge.outputs['True Normal' if tc else 'Normal'],d2.inputs[1])
    cb=N('ShaderNodeCombineXYZ');L(d2.outputs['Value'],cb.inputs[0]);L(ao.outputs['AO'],cb.inputs[1]);L(A2.outputs['AO'],cb.inputs[2])
    ps=N('ShaderNodeVectorMath');ps.operation='ADD';ps.inputs[1].default_value=(10,10,10);L(ge.outputs['Position'],ps.inputs[0])
    at=N('ShaderNodeAttribute');at.attribute_name='tc' if tc else 'k';L(be.outputs[0],bs.inputs['Normal'])
    def sw(k):
        if k=='nrm':L(bs.outputs[0],out.inputs[0]);return
        L(em.outputs[0],out.inputs[0]);L({'pos':ps.outputs[0],'mix':cb.outputs[0],'tc':at.outputs['Vector'] if tc else at.outputs['Fac']}[k],em.inputs[0])
    return m,im,sw
def bake(nm,lows,his,bev,tc):
    sc=bpy.context.scene;m,im,sw=mats(bev,tc);R_={};sc.render.bake.margin=0;sc.render.bake.use_clear=False
    for o in lows+[h for h in his if h]:o.data.materials.clear();o.data.materials.append(m)
    if any(his):
        lm=bpy.data.materials.new('low');lm.use_nodes=True;n=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=n
        for o in lows:o.data.materials.clear();o.data.materials.append(lm)
    for o in bpy.data.objects:o.hide_render=True
    for k,spp in(('pos',1),('tc',1),('nrm',24),('mix',48)):
        img=bpy.data.images.new(k,RES,RES,alpha=False,float_buffer=True);img.colorspace_settings.name='Non-Color';im.image=img
        if any(his):n.image=img
        sw(k);sc.cycles.samples=spp
        for lo,hi in zip(lows,his):
            lo.hide_render=False;a=dict(type='NORMAL' if k=='nrm' else 'EMIT',margin=0,use_clear=False)
            if k=='nrm':a['normal_space']='OBJECT'
            if hi:hi.hide_render=False;only(hi,lo);a.update(use_selected_to_active=True,cage_extrusion=.03,max_ray_distance=.08)
            else:only(lo)
            bpy.ops.object.bake(**a);lo.hide_render=True
            if hi:hi.hide_render=True
        px=np.empty(RES*RES*4,np.float32);img.pixels.foreach_get(px);R_[k]=px.reshape(RES,RES,4)[...,:3].astype(np.float32);print('BAKED',nm,k,time.strftime('%H:%M:%S'),flush=True)
    return R_
def meshdata(o):
    me=o.data;me.calc_loop_triangles();n=len(me.loop_triangles);v=np.empty(n*3,np.int32);l=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('vertices',v);me.loop_triangles.foreach_get('loops',l)
    P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);N=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',N);U=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',U)
    return np.concatenate([P.reshape(-1,3)[v],N.reshape(-1,3)[l],U.reshape(-1,2)[l]],1)
gpu()
for S_ in SETS:
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    lows=[];his=[];far=[]
    if S_=='stone':
        for i,kd in enumerate(RK):
            F,K=stone(kd,i+1);h=sculpt(F,(-.68,-.68,-.2),(.68,.68,1.3),.0055,K);l=lower(h,640 if i<6 else 760,f'rock{i}');his.append(h);lows.append(l);print('STONE',i,kd,len(h.data.polygons),len(l.data.polygons),time.strftime('%H:%M:%S'),flush=True)
    for v in range(3):
        if S_=='co':F,K=copper(*CU[v]);h=sculpt(F,(-.62,-.62,-.1),(.62,.62,.85),.0062,K);lows.append(lower(h,2400,f'm_co{v}',-.06));his.append(h)
        if S_ in('io','coal'):
            g=Geo();[(iron if S_=='io' else book)(g,*a) for a in (IO if S_=='io' else CO)[v]];fit(g,.5,sink=.07 if S_=='io' else .05);seen(g);lows.append(geo_obj(g,f'm_{S_}{v}'));his.append(None)
    unwrap(lows);D=bake(S_,lows,his,{'stone':.006,'co':.008,'io':.005,'coal':.004}[S_],S_ in('io','coal'))
    for o in lows:
        D['mesh_'+o.name]=meshdata(o)
        if S_=='stone':f=o.copy();f.data=o.data.copy();bpy.context.scene.collection.objects.link(f);thin(f,170);D['mesh_'+o.name+'_l']=meshdata(f)
        print('MESH',o.name,len(D['mesh_'+o.name])//3,'h %.2f'%D['mesh_'+o.name][:,2].max(),flush=True)
    np.savez(os.path.join(OUT,S_+'.npz'),**D)
print('DONE')
