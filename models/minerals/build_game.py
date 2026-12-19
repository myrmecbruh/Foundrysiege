# Builds the game's minerals: 3 iron, 3 copper, 3 coal, 12 plain rocks (near and far versions).
# blender -b --factory-startup --python build_game.py -- <output js/40-minerals-data.js>
# Units: one mineral is about 1 across; the game scales it. Blender z is up, the game's y is up.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from minlib3 import *
import bmesh,itertools,struct,base64,json
from mathutils import Matrix,Euler
from mathutils.bvhtree import BVHTree
out=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
norm=lambda v:np.asarray(v,float)/max(1e-9,np.linalg.norm(v))
def solid(N_,D):
    P=[];N_=np.array(N_,float);N_/=np.linalg.norm(N_,axis=1)[:,None];D=np.array(D,float)
    T=np.array(list(itertools.combinations(range(len(D)),3)));A=N_[T];ok=np.abs(np.linalg.det(A))>1e-6
    if not ok.any():return np.zeros((0,3))
    X=np.linalg.solve(A[ok],D[T[ok]][...,None])[...,0];X=X[(X@N_.T<=D+1e-6).all(1)]
    return np.unique(np.round(X,6),axis=0)
class Geo:
    """Triangles with a normal, a crevice value and hard-edge marks per corner."""
    def __init__(s):s.t=[]
    def face(s,pts,n,cav):   # flat polygon; cav: one value per corner
        m=len(pts);n=norm(n)
        for i in range(1,m-1):
            q=(0,i,i+1);c=[pts[j] for j in q]
            if np.dot(np.cross(c[1]-c[0],c[2]-c[0]),n)<0:q=(0,i+1,i);c=[pts[j] for j in q]
            if np.linalg.norm(np.cross(c[1]-c[0],c[2]-c[0]))<1e-9:continue
            hard=[((q[(k+1)%3]-q[(k+2)%3])%m) in(1,m-1) for k in range(3)]
            s.t.append((np.array(c),np.array([n]*3),np.array([cav[j] for j in q],float),hard,[True]*3))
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
    g.hull(solid(OC,[ap*lo]*8),M3,c,lambda v:.95)
    for k in range(4):
        d=-.92
        while d<.92:
            t=rg.uniform(.04,.09)*(6/n)**.5;d+=t
            if rg.random()<.85:
                e=ap*rg.uniform(.965,1.045);cut=None
                if rg.random()<.6:q=(k+1+rg.integers(3))%4;cut=(N4[q]*rg.choice((-1,1)),ap*rg.uniform(-.25,.6))
                for f in OC:
                    if abs(f@N4[k])>.9:continue
                    Ns=[*OC,N4[k],-N4[k],-f];D=[e]*8+[(d+t)*ap,(t-d)*ap,-ap*(lo-.004)]
                    if cut:Ns.append(cut[0]);D.append(cut[1])
                    # skip what is buried in the crystal or shared with the next face's rib
                    g.hull(solid(Ns,D),M3,c,lambda v,f=f:float(np.clip((ap*.985-v@f)/(ap*.1),0,1)),lambda n_,q,f=f,e=e:n_@f<-.9 or any(n_@o>.99 and abs(q[0]@o-e)<1e-4*rad for o in OC if abs(o@f)<.99))
            d+=t+rg.uniform(.05,.16)*(6/n)**.5
def book(g,c,rad,n,rot,s,sd,cells=True):
    """Graphite: six-sided leaves, every other one slid by a bond, growth terraces and the honeycomb net on top."""
    rg=np.random.default_rng(sd);M3=R3(rot);c=np.array(c,float);z=0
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
def rays(n=48):
    i=np.arange(n)+.5;r=np.sqrt(i/n);t=i*2.399963;return np.stack([r*np.cos(t),r*np.sin(t),np.sqrt(1-i/n)],1)
RY=rays()
def occl(bvh,p,n,L):
    n=norm(n);a=norm(np.cross(n,[1,0,0] if abs(n[0])<.8 else [0,1,0]));b=np.cross(n,a);o=Vector(p+n*L*.02);h=0
    for d in RY:
        q=bvh.ray_cast(o,Vector(a*d[0]+b*d[1]+n*d[2]),L)
        if q[0] is not None:h+=1-.5*q[3]/L
    return h/len(RY)
def fit(g,w,h=None,sink=.05):
    """Centre on the ground footprint, scale to radius w, sink the foot."""
    P=np.concatenate([t[0] for t in g.t]);lo=P[:,2].min();k=w/np.percentile(np.hypot(P[:,0],P[:,1]),99.5);T=[]
    for p,n,c,hd,bv in g.t:
        q=p*k-np.array([0,0,lo*k+sink])
        if q[:,2].max()>-.03:T.append((q,n,c,hd,bv))
    g.t=T;return g
def shade(g,L=.1,mulk=1.):
    P=np.concatenate([t[0] for t in g.t]);bv=BVHTree.FromPolygons([tuple(v) for v in P],[(3*i,3*i+1,3*i+2) for i in range(len(g.t))]);ca={}
    for t in g.t:
        for j in range(3):
            inw=(t[0].mean(0)-t[0][j])*.08;key=tuple(np.round(np.concatenate([t[0][j]+inw,t[1][j]]),3))
            if key not in ca:ca[key]=occl(bv,t[0][j]+inw,t[1][j],L)
            t[2][j]=min(1,max(t[2][j],ca[key]*mulk))
    return g
def carve(F,K,lo,hi,h,ntri,flat,L=.1):
    """Sculpt a distance field, reduce it, and take the shading direction from the full-detail surface."""
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    mt=bpy.data.materials.get('x') or bpy.data.materials.new('x');o=field('f',F,K,mt,lo,hi,h,(0,0,0),False);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.triangulate(bm,faces=bm.faces);bm.normal_update();HB=BVHTree.FromBMesh(bm);bm.faces.ensure_lookup_table()
    HV=np.array([v.co[:] for v in bm.verts]);HN=np.array([v.normal[:] for v in bm.verts]);FV=[[v.index for v in f.verts] for f in bm.faces];bm.free()
    sg=1. if sum(np.dot(HN[f[0]],HV[f[0]]-HV.mean(0)) for f in FV[::50])>0 else -1.;HN=HN*sg
    md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,ntri/len(FV));me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();V=np.array([v.co[:] for v in me.vertices]);T=[]
    for p in me.polygons:
        q=list(p.vertices)
        for i in range(1,len(q)-1):T.append((q[0],q[i],q[i+1]))
    def hn(p):
        q,_,f,_=HB.find_nearest(Vector(p));f=FV[f];w=1/(np.linalg.norm(HV[f]-np.array(q),axis=1)+1e-4);return norm((HN[f]*w[:,None]).sum(0))
    g=Geo();fn=[];kv=K(V)
    for t in T:
        c=V[list(t)];n=norm(np.cross(c[1]-c[0],c[2]-c[0]));m=hn(c.mean(0))
        if n@m<0:n=-n
        fn.append(n)
    E_={}
    for i,t in enumerate(T):
        for j in range(3):E_.setdefault(tuple(sorted((t[j],t[(j+1)%3]))),[]).append(i)
    hard={e for e,f in E_.items() if flat and len(f)==2 and fn[f[0]]@fn[f[1]]<math.cos(math.radians(flat))};hv={v for e in hard for v in e}
    for i,t in enumerate(T):
        c=V[list(t)];o_=list(t)
        if np.dot(np.cross(c[1]-c[0],c[2]-c[0]),fn[i])<0:o_=[t[0],t[2],t[1]];c=V[o_]
        if c[:,2].max()<-.14:continue
        N_=np.array([norm(hn(c[j]+(c.mean(0)-c[j])*.3)*.6+fn[i]*.4) if flat else hn(c[j]) for j in range(3)])
        g.t.append((c,N_,np.array([kv[v] for v in o_],float),[tuple(sorted((o_[(j+1)%3],o_[(j+2)%3]))) in hard for j in range(3)],[v in hv for v in o_]))
    return shade(g,L)
# ---------- copper C: smooth body cut by winding folds ----------
def copper(sd,bodies,ntri):
    def fold(p):
        w=p+.35*np.stack([fbm(p*1.6,2,sd),fbm(p*1.6,2,sd+4),fbm(p*1.6,2,sd+8)],-1);return np.sqrt(np.sin(15*fbm(w*1.1,1,sd+20)+2.5*w[...,2])**2+.012)
    s=2.9   # sculpted at the size of the first sheet, then scaled
    def F(p):
        p=p*s+np.array([0,0,.1]);b=None
        for c,r in bodies:e=ell(p,c,r);b=e if b is None else smin(b,e,.06)
        return (b-.1*np.sqrt(fold(p)))*.6/s
    return carve(F,lambda p:np.clip(1.25-fold(p*s+np.array([0,0,.1]))*1.7,0,1),(-.62,-.62,-.1),(.62,.62,.85),.0085,ntri,0)
CU=[(1,[((0,.1,.55),(.95,.85,.95)),((-.85,-.45,.25),(.55,.5,.5)),((.8,-.45,.3),(.55,.5,.6))]),
    (31,[((-.1,0,.6),(.8,.8,1.15)),((.65,.4,.3),(.65,.55,.65)),((.35,-.75,.2),(.5,.45,.45))]),
    (57,[((.2,.1,.4),(1.05,.8,.75)),((-.7,.1,.5),(.6,.6,.85)),((.1,-.8,.2),(.55,.45,.4)),((-.75,-.7,.1),(.35,.35,.3))])]
# ---------- plain rocks ----------
def rock(kind,sd,ntri,hres=.0115):
    rg=np.random.default_rng(100+sd);r=np.array([.47,.45,.36])*rg.uniform(.93,1.05,3);n=dict(boulder=6,block=10,slab=8,split=9,ledge=8,shard=9,pair=8)[kind];sh=dict(boulder=.12,block=.03,slab=.03,split=.04,ledge=.03,shard=.02,pair=.05)[kind]
    if kind=='slab':r=r*(1.06,1.02,.62)
    if kind=='shard':r=r*(.86,.84,1.25)
    def part(c,r,m,sd2):
        rr=np.random.default_rng(sd2);Pn=[];i0=rr.uniform(0,6.28)
        for i in range(m):a=i0+i*2.399;z=rr.uniform(-.15,.95) if kind!='slab' else rr.choice((.05,.15,.97));q=math.sqrt(max(0,1-z*z));Pn.append((np.array([q*math.cos(a),q*math.sin(a),z]),rr.uniform(.66,.92)))
        def F(p):
            q=(p-np.array(c))/r;d=ln(q)-1
            for u,o in Pn:d=smax(d,q@u-o,sh*2.2)
            return d*min(r)
        return F
    if kind=='pair':fs=[part((-.12,.05,.06),r*.78,n,sd),part((.24,-.16,-.02),r*.5,n,sd+50)]
    else:fs=[part((0,0,.04),r,n,sd)]
    ct=norm([rg.normal(),rg.normal(),.25]);tl=norm([rg.normal(0,.22),rg.normal(0,.22),1])
    def F(p):
        w=p+.035*np.stack([fbm(p*5,2,sd+1),fbm(p*5,2,sd+2),fbm(p*5,2,sd+3)],-1);d=fs[0](w)
        for f in fs[1:]:d=np.minimum(d,f(w))
        if kind=='split':u=w@ct-.06+.03*fbm(p*4,2,sd);d=smax(d,.022-np.abs(u)-.05*np.clip(p[...,2]-.1,0,1),.012)
        if kind=='ledge':u=(w@tl)*9+sd;fr=u-np.floor(u);d=d+.032*_h(np.floor(u).astype(np.int64),np.zeros(u.shape,np.int64),np.zeros(u.shape,np.int64),sd)+.018*np.clip(1-np.minimum(fr,1-fr)*9,0,1)
        return (d+.016*fbm(p*7,3,sd+5)+.03*np.abs(fbm(p*3.1,2,sd+9)))*.7
    return carve(F,lambda p:np.zeros(len(p)),(-.62,-.62,-.2),(.62,.62,.66),hres,ntri,28,.12)
from minlib3 import _h
RK=['boulder','block','slab','split','ledge','pair','boulder','shard','block','ledge','slab','pair']
# ---------- pack ----------
blob=bytearray();idx={}
def pack(nm,g):
    Vt={};VL=[];C=[]
    for p,n,c,hd,bv in g.t:
        for j in range(3):
            x=p[j];m=norm(n[j]);key=(*[int(round(float(v)*16000)) for v in (x[0],x[2],-x[1])],*[int(round(float(v)*127)) for v in (m[0],m[2],-m[1])],int(round(min(1,max(0,c[j]))*255)))
            if key not in Vt:Vt[key]=len(VL);VL.append(key)
            C.append(Vt[key]|(16384 if hd[j] else 0)|(32768 if bv[j] else 0))
    assert len(VL)<16384,(nm,len(VL))
    o=len(blob)
    for k in VL:blob.extend(struct.pack('<3h3bB',*k))
    for q in C:blob.extend(struct.pack('<H',q))
    P=np.array([t[0] for t in g.t]).reshape(-1,3);idx[nm]=[o,len(VL),len(C)];print('MIN',nm,'tris',len(g.t),'verts',len(VL),'r %.2f h %.2f'%(np.hypot(P[:,0],P[:,1]).max(),P[:,2].max()),flush=True)
IO=[[((0,.1,.92),1.42,(.5,.28,.3),7,1),((1.05,-.45,.36),.62,(-.4,.5,.2),5,4),((-.95,-.6,.3),.5,(.2,-.6,.9),4,7)],
    [((0,0,1.0),1.35,(.05,.62,.8),7,21),((-.95,.35,.5),.8,(.7,.1,.2),5,24),((.55,-.95,.2),.42,(.9,.2,.1),4,29)],
    [((-.2,.1,.75),1.2,(.95,.1,1.1),6,41),((.8,.2,.7),1.0,(.2,.75,.2),6,44),((-.1,-1.0,.25),.5,(.4,.5,.1),4,47)]]
CO=[[((0,.3,.1),.95,10,(.12,-.42,.1),.1,1),((-.6,-.35,.1),.62,9,(.35,-.95,.4),.085,2),((.62,-.25,.05),.6,9,(-.12,.8,-.3),.08,3),((.1,-.8,0),.4,6,(.5,.2,.5),.06,4)],
    [((.1,.1,.35),.9,11,(1.0,.25,.3),.1,11),((-.55,.2,.1),.7,9,(.2,-.7,.1),.09,12),((.6,.35,.05),.62,9,(-.35,.6,.5),.08,13),((-.3,-.8,0),.42,6,(.35,-.2,.2),.06,14)],
    [((.1,.2,0),1.0,12,(-.1,.14,.5),.105,21),((.05,-.5,.1),.7,9,(1.15,.1,-.3),.09,22),((-.8,.0,.05),.52,8,(.1,-1.1,.2),.075,23)]]
for v in range(3):
    g=Geo();[iron(g,*a) for a in IO[v]];pack(f'm_io{v}',shade(fit(g,.5,sink=.07),.07,.8))
    g=Geo();[book(g,*a) for a in CO[v]];pack(f'm_coal{v}',shade(fit(g,.5),.09,1.1))
    g=copper(*CU[v],2600);pack(f'm_co{v}',g)
for i,k in enumerate(RK):pack(f'rock{i}',rock(k,i+1,620));pack(f'rock{i}_l',rock(k,i+1,130,.02))
open(out,'w',newline='\n').write('// Minerals from Blender (minerals/scripts/build_game.py). Layout: see 41-minerals.js\nconst MINIDX='+json.dumps(idx,separators=(',',':'))+';\nconst MINB64="'+base64.b64encode(bytes(blob)).decode()+'";\n')
print('BYTES',len(blob))
