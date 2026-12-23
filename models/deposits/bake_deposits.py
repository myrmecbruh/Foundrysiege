# Foundry Siege region deposits, step 1 (Blender): the six materials dug in the regions, modelled, reduced, unwrapped and baked.
# blender -b --factory-startup --python bake_deposits.py -- <work folder> <set 7-12> [picture size, 2048] [draft]
#   7 sap: amber poured over roots   8 shell: nested ribbed valves   9 quartz: six-sided points   10 salt: hopper cubes   11 lodestone: stepped octahedra with filings   12 ember crystal: twelve-sided cells round a hot core
# Set = region + 6. a, b, c are the deposit's three shapes (half a unit in radius, foot just under the soil), d and e are loose pieces for the ground round it.
# Uses the first and last part of regions/bake_regions.py (helpers; unwrapping, baking, files), so the same Photoshop step (region_ps.jsx) follows. Then finish_deposits.py.
import sys,os;H=os.path.dirname(os.path.abspath(__file__));RD=os.path.join(H,'..','regions');sys.path.insert(0,RD)
S_=open(os.path.join(RD,'bake_regions.py'),encoding='utf-8').read();i_=S_.index('# ---------------------------------------------------------------- 1 Parasol Reef');j_=S_.index('# ================================================================ unwrap, bake, write')
exec(compile(S_[:i_].replace('os.path.abspath(__file__)','os.path.join(RD,"x")'),'regions_head','exec'),globals())
import bmesh,itertools
from mathutils.bvhtree import BVHTree
def bmat(name,f,bev=.012):
    """like mat(), for models baked from their own surface: rounded edges, and the worn edge read from that rounding"""
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.clear();n=N(m);c,h,sh,gl,dist=f(n);be=n.a('Bevel',{'Radius':bev},samples=8);b2=n.a('Bevel',{'Radius':bev*1.6},samples=8)
    b=n.a('Bump',{'Height':h,'Strength':1.,'Distance':dist,'Normal':be});pr=n.a('BsdfPrincipled',{'Base Color':c,'Normal':b,'Roughness':.8});e=n.a('Emission',{'Color':c})
    w=n.sm(.004,.10,n.m('SUBTRACT',1.,n.a('VectorMath',{0:b2,1:n.a('NewGeometry').outputs['True Normal']},operation='DOT_PRODUCT').outputs['Value']));e2=n.a('Emission',{'Color':n.a('CombineColor',{0:w,1:sh,2:gl})})
    o=n.n.new('ShaderNodeOutputMaterial');P[name]=dict(m=m,pr=pr,col=e,misc=e2,o=o,n=n);n.l.new(pr.outputs[0],o.inputs[0]);return m
def at(n,k):return n.a('Attribute',attribute_name=k).outputs['Fac']
def ramp(n,v,cs):
    e=n.a('ValToRGB',{0:v});r=e.color_ramp;r.elements[0].position=cs[0][0];r.elements[0].color=(*cs[0][1],1);r.elements[1].position=cs[-1][0];r.elements[1].color=(*cs[-1][1],1)
    for p,c in cs[1:-1]:r.elements.new(p).color=(*c,1)
    return e.outputs[0]
def rot(v=None,s=1.):   # a random turn, or the turn that brings z to v
    if v is None:return np.array(Euler(rng.uniform(0,6.28,3)*s).to_matrix())
    return np.array(Vector(v).normalized().to_track_quat('Z','Y').to_matrix())@np.array(Matrix.Rotation(rng.random()*6.28,3,'Z'))
class Pile:
    """closed solids with numbers per corner, put together to one model; what nobody can see is thrown away"""
    def __init__(s):s.v=[];s.f=[];s.m=[];s.k={};s.n=0;s.ms=[]
    def add(s,V,F,mt,**k):
        V=np.asarray(V,float)
        if mt not in s.ms:s.ms.append(mt)
        s.v.append(V);s.f+=[tuple(int(i)+s.n for i in f) for f in F];s.m+=[s.ms.index(mt)]*len(F)
        for q in set(s.k)|set(k):s.k.setdefault(q,[np.zeros(s.n)] if s.n else []).append(np.broadcast_to(np.asarray(k.get(q,0.),float),(len(V),)))
        s.n+=len(V)
    def hull(s,Pt,mt,M3=np.eye(3),c=(0,0,0),f=lambda p:{}):
        b=bmesh.new();[b.verts.new(p) for p in Pt];bmesh.ops.convex_hull(b,input=b.verts);bmesh.ops.dissolve_limit(b,angle_limit=.01,verts=b.verts,edges=b.edges);b.verts.index_update();V=np.array([v.co[:] for v in b.verts]);F=[[v.index for v in q.verts] for q in b.faces];b.free();s.add(V@np.asarray(M3).T+np.asarray(c),F,mt,**f(V))
    def obj(s,name,cull=True):
        V=np.concatenate(s.v);m=bpy.data.meshes.new(name);m.from_pydata(V.tolist(),[],s.f)
        for q in s.ms:m.materials.append(q)
        m.polygons.foreach_set('material_index',np.array(s.m,np.int32))
        for k,v in s.k.items():a=m.attributes.new(k,'FLOAT','POINT');a.data.foreach_set('value',np.concatenate(v).astype(np.float32))
        b=bmesh.new();b.from_mesh(m);bmesh.ops.recalc_face_normals(b,faces=b.faces[:]);bmesh.ops.triangulate(b,faces=b.faces[:]);b.normal_update()
        if cull:
            bv=BVHTree.FromBMesh(b);i=np.arange(36)+.5;r=np.sqrt(i/36);t=i*2.399963;Ry=np.stack([r*np.cos(t),r*np.sin(t),np.sqrt(1-i/36)],1);W=[(a,c,1-a-c) for a in np.linspace(.04,.92,5) for c in np.linspace(.04,.92,5) if a+c<.98];gone=[];gz=V[:,2].min()+s.sink if hasattr(s,'sink') else -1e9
            for q in b.faces:
                n=q.normal;u=n.orthogonal().normalized();w=n.cross(u);p=[v.co for v in q.verts];ok=False
                if max(c.z for c in p)>gz:
                    for g_ in W:
                        o=p[0]*g_[0]+p[1]*g_[1]+p[2]*g_[2]+n*.002
                        if o.z<gz-.01:continue
                        if any(bv.ray_cast(o,u*d[0]+w*d[1]+n*d[2],6.)[0] is None for d in Ry):ok=True;break
                if not ok:gone.append(q)
            bmesh.ops.delete(b,geom=gone,context='FACES')
        b.to_mesh(m);b.free();m.update();return obj(m)
def fit(o,rad=.5,sink=.06,q=99.):
    """half a unit in radius, foot under the soil"""
    n=len(o.data.vertices);v=np.empty(n*3,np.float32);o.data.vertices.foreach_get('co',v);v=v.reshape(-1,3);c=(v[:,:2].max(0)+v[:,:2].min(0))/2;v[:,:2]-=c;k=rad/np.percentile(np.hypot(v[:,0],v[:,1]),q);v*=k;v[:,2]-=v[:,2].min()+sink;o.data.vertices.foreach_set('co',v.ravel());o.data.update();return o
def smooth(o):o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));return o
def solid(N_,D):
    N_=np.array(N_,float);N_/=np.linalg.norm(N_,axis=1)[:,None];D=np.array(D,float);T=np.array(list(itertools.combinations(range(len(D)),3)));A_=N_[T];ok=np.abs(np.linalg.det(A_))>1e-6;X=np.linalg.solve(A_[ok],D[T[ok]][...,None])[...,0];return np.unique(np.round(X[(X@N_.T<=D+1e-6).all(1)],6),axis=0)
U=lambda a,b:float(rng.uniform(a,b));L3='abc'
nm=lambda i:f'rg{SET}'+'abcde'[i]
dark=lambda n,c,k,v:n.mix(v,c,n.mix(k,c,(0.,0.,0.)))
# ---------------------------------------------------------------- 7 sap
if SET==7:
    def amb(n):   # deep brown where it is thick, honey where it bulges and thins out; flow streaks, bubbles
        pt=n.a('NewGeometry').outputs['Pointiness'];z=n.z();fl=n.a('TexNoise',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,.35)},operation='MULTIPLY').outputs[0],'Scale':7.,'Detail':5.,'Distortion':1.4}).outputs[0]
        th=n.m('ADD',n.m('MULTIPLY',n.sm(.46,.56,pt),.75),n.m('MULTIPLY',n.m('SUBTRACT',fl,.5),1.1));c=ramp(n,th,[(.0,(.045,.010,.003)),(.28,(.19,.040,.005)),(.58,(.60,.19,.014)),(1.,(1.,.60,.12))])
        vo=n.a('TexVoronoi',{'Vector':n.pos(),'Scale':26.}).outputs[0];bb=n.m('MULTIPLY',n.sm(.16,.10,vo),n.sm(.52,.62,n.noise(5.,3)));c=n.mix(n.m('MULTIPLY',bb,.55),c,(1.,.72,.28));c=n.mix(n.m('MULTIPLY',n.sm(.60,.72,n.noise(11.,7)),.55),c,(.09,.035,.012))
        return c,n.m('ADD',n.m('MULTIPLY',fl,.8),n.m('MULTIPLY',bb,.5)),n.m('SUBTRACT',.95,n.m('MULTIPLY',n.sm(.60,.72,n.noise(11.,7)),.6)),n.m('MULTIPLY',n.sm(.35,1.,th),.16),.006
    def brk(n):
        v=n.a('VectorMath',{0:n.pos(),1:(1.,1.,.5)},operation='MULTIPLY').outputs[0];a=n.noise(20.,7,v,.5);c=n.mix(n.sm(.35,.65,a),(.035,.026,.016),(.17,.125,.075));c=n.mix(n.sm(.5,.7,n.noise(8.,5)),c,(.09,.105,.045));return c,a,.12,0.,.012
    AM=mat('amb',amb,.5);BK=mat('brk',brk)
    def blob(balls,name,vx=.011):
        me=[];b=bmesh.new()
        for c,r,sq in balls:bmesh.ops.create_icosphere(b,subdivisions=4,radius=1.,matrix=Matrix.Translation(c)@Matrix.Diagonal((r,r,r*sq,1.)))
        m=bpy.data.meshes.new(name);b.to_mesh(m);b.free();o=obj(m)
        for ty,k in(('REMESH',dict(mode='VOXEL',voxel_size=vx)),('SMOOTH',dict(factor=.6,iterations=int(16*(.011/vx))))):
            d=o.modifiers.new(ty,ty)
            for a,v in k.items():setattr(d,a,v)
        me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me;return o
    def run(balls,p,d,L,r0,fall):   # a tongue: thin where it left, a fat rounded front
        p=np.array(p,float);d=np.array(d,float);n_=int(L/.028)
        for i in range(n_):
            t=i/max(1,n_-1);w=r0*(.62+.10*math.sin(t*9+p[0]*20)+.75*ss(.62,.97,t));balls.append((tuple(p),w,.9));d=d+np.array([U(-.22,.22),U(-.22,.22),-fall*(1-t*.6)]);d/=np.linalg.norm(d);p=p+d*.028
            if p[2]<w*.35:p[2]=w*.35;d[2]=max(d[2],0)
    def sapm(i,h,nr,nroot):
        B=[]
        for k in range(26):t=k*2.4;q=math.sqrt(k/26);B.append(((.34*q*math.cos(t),.34*q*math.sin(t),h*.55*(1-q*q)*U(.7,1.1)),.17*(1.15-q*.55),.95))
        for k in range(nr):t=k*6.283/nr+U(-.3,.3);run(B,(.12*math.cos(t),.12*math.sin(t),h*U(.62,.95)),(math.cos(t),math.sin(t),.1),U(.42,.66),U(.052,.085),.24)
        for k in range(3):   # knobs that welled up on top
            t=U(0,6.28);x,y=.13*math.cos(t)*k*.7,.13*math.sin(t)*k*.7
            for j in range(9):B.append(((x+j*.004,y,h*(.5+.055*j)*(1-.12*k)),(.105-.006*j)*(1.12 if j>6 else 1.),1.))
        o=blob(B,nm(i)+'_am');o.data.materials.clear();o.data.materials.append(AM);parts=[]
        for k in range(nroot):   # old roots it ran over
            t=k*6.283/nroot+U(-.4,.4);s=np.linspace(0,1,60);r=.10+.50*s;a=t+.5*fbm(s*2.2+k*5,s*0,0,3,k)+.35*s;z=.13*np.sin(s*3.0+.35)*(1-.4*s)+.03-.16*s**3;parts.append((tube(np.stack([np.cos(a)*r,np.sin(a)*r,z],1),.078*(1.12-s)*(1+.18*np.sin(s*31+k)),22,lambda q:1+.12*np.cos(q*3+k)+.05*np.sin(q*7)),False,True,BK))
        r_=smooth(join(parts,'rt'));bpy.ops.object.select_all(action='DESELECT');r_.select_set(True);o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join();smooth(fit(o,.5,.05));add(nm(i),o,2300 if i<3 else 90,420 if i<3 else 40)
    sapm(0,.56,7,4);sapm(1,.40,9,5);sapm(2,.72,6,4)
    for i in(3,4):
        B=[((U(-.12,.12),U(-.12,.12),.2),U(.2,.3),.8) for _ in range(4)];o=blob(B,nm(i)+'_hi',.016);o.data.materials.clear();o.data.materials.append(AM);smooth(fit(o,.5,.1));add(nm(i),o,110,40)
# ---------------------------------------------------------------- 8 shell
if SET==8:
    def val(n):
        q=at(n,'q');inn=n.sm(.4,.6,at(n,'inn'));a=n.noise(6.,7,None,.7);b=n.noise(18.,4);w=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',q,34.),n.m('ADD',n.m('MULTIPLY',a,1.2),n.m('MULTIPLY',at(n,'id'),40.))),'Detail':3.},noise_dimensions='1D').outputs[0]
        c=ramp(n,w,[(.3,(.25,.15,.12)),(.45,(.52,.41,.33)),(.55,(.62,.55,.47)),(.7,(.38,.27,.25))]);c=dark(n,c,.25,n.sm(.62,.35,b))
        ir=ramp(n,n.m('FRACT',n.m('ADD',n.m('MULTIPLY',n.noise(3.2,4,None,.8),3.2),n.m('MULTIPLY',q,1.3))),[(0.,(.66,.56,.62)),(.25,(.42,.62,.62)),(.5,(.70,.68,.56)),(.75,(.50,.50,.74)),(1.,(.66,.55,.62))]);ir=n.mix(.35,ir,(.78,.75,.74));pk=n.m('MAXIMUM',inn,n.m('MULTIPLY',n.sm(.58,.64,n.noise(7.,5,None,1.)),.85));c=n.mix(pk,c,ir)
        return c,n.m('SUBTRACT',n.m('ADD',n.m('MULTIPLY',w,.9),n.m('MULTIPLY',b,.3)),n.m('MULTIPLY',pk,.7)),n.m('ADD',.12,n.m('MULTIPLY',pk,.85)),0.,.007
    VA=bmat('val',val,.004)
    def valve(R_,ribs,cup,M3,c,idn,open_=1.2,nv=7):   # a fan of real ribs, scalloped rim, cupped; two sides that meet along the rim
        nu=ribs*2+1;u=np.linspace(-1,1,nu);q=np.array([0,.10,.27,.46,.66,.85,1.])[:nv];A_,Q=np.meshgrid(u,q,indexing='ij');rib=(np.arange(nu)%2).astype(float)[:,None];ed=1+.05*fbm(u*3+idn*7,u*0,0,3,int(idn*99))-.20*np.abs(u)**3+.055*rib[:,0]*(1-np.abs(u)**6)
        rr=R_*Q*ed[:,None];an=np.sign(A_)*np.abs(A_)**.92*open_;x=np.sin(an)*rr;y=np.cos(an)*rr*1.08-R_*.08;cu=cup*R_*(np.sin(np.pi*Q**.58*.90)**.85)*(1-.5*A_**2);z=cu+R_*(.085*(rib-.5)*Q**1.15*(1-.4*np.abs(A_))+.018*np.sin(Q*17+idn*9)*Q)
        th=R_*(.050*(1-.45*Q))*(1-np.abs(A_)**8)*np.where(Q>=1,0,1);S=np.concatenate([np.stack([x,y,z+th/2],-1),np.stack([x,y,z-th/2],-1)[:,::-1]],1);sh=S.shape;S=(S.reshape(-1,3)@np.asarray(M3).T+np.asarray(c)).reshape(sh);n_=len(q)
        return S,np.tile(np.concatenate([q,q[::-1]]),nu),np.tile(np.concatenate([np.zeros(n_),np.ones(n_)]),nu),np.full(nu*n_*2,idn)
    def reef(i,rows,tris,light):
        parts=[];q=[];inn=[];ids=[]
        for cnt,rad,z,tilt,Rr in rows:
            t0=U(0,6.28)
            for k in range(cnt):
                t=t0+k*6.283/cnt+U(-.22,.22);flip=rng.random()<.38;tl=tilt+U(-.16,.16)
                # hinge down near the middle, the fan opens outwards and up
                Y=np.array([math.cos(t)*math.cos(tl),math.sin(t)*math.cos(tl),math.sin(tl)]);Zz=np.array([-math.cos(t)*math.sin(tl),-math.sin(t)*math.sin(tl),math.cos(tl)])*(-1 if flip else 1);X=np.cross(Y,Zz);M3=np.stack([X,Y,Zz],1)@np.array(Matrix.Rotation(U(-.35,.35),3,'Y'));S,a,b,c=valve(Rr*U(.82,1.15),int(rng.integers(8,12)),U(.26,.42),M3,(math.cos(t)*rad,math.sin(t)*rad,z),rng.random());parts.append((S,False,True,VA));q.append(a);inn.append(b);ids.append(c)
        o=join(parts,nm(i)+'_hi')
        for k,v in(('q',q),('inn',inn),('id',ids)):a=o.data.attributes.new(k,'FLOAT','POINT');a.data.foreach_set('value',np.concatenate(v).astype(np.float32))
        b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.dissolve_degenerate(b,edges=b.edges,dist=1e-6);bmesh.ops.recalc_face_normals(b,faces=b.faces[:]);b.to_mesh(o.data);b.free()   # the two sides meet along the rim and at the hinge
        fit(o,.5,.07 if i<3 else .03);own(nm(i),o,light,50)
    reef(0,[(5,.10,.0,.38,.56),(4,.04,.10,.90,.60),(1,.02,.2,1.32,.66)],3400,900);reef(1,[(6,.12,.0,.20,.60),(4,.06,.08,.62,.52),(2,.03,.14,1.05,.44)],3400,900);reef(2,[(5,.10,.0,.42,.48),(3,.05,.10,1.0,.66),(2,.0,.2,1.36,.80)],3200,850)
    reef(3,[(1,0,0,.12,.6)],220,90);reef(4,[(1,0,0,.2,.6)],220,90)
# ---------------------------------------------------------------- 9 quartz
if SET==9:
    def qz(n):   # milky at the foot, clear mint above, veils inside, fine lines across the sides
        t=at(n,'t');al=at(n,'al');a=n.noise(3.,3);v=n.sm(.55,.72,n.noise(3.2,6,None,1.8));st=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',al,11.),n.m('MULTIPLY',at(n,'id'),50.)),'Detail':4.,'Roughness':.7},noise_dimensions='1D').outputs[0]
        k=n.m('ADD',t,n.m('MULTIPLY',n.m('SUBTRACT',a,.5),.7));c=ramp(n,k,[(0.,(.52,.58,.50)),(.3,(.36,.56,.48)),(.65,(.12,.36,.31)),(1.,(.20,.52,.46))]);c=n.mix(n.m('MULTIPLY',v,.45),c,(.62,.80,.74));c=n.mix(n.m('MULTIPLY',n.sm(.6,.75,st),.12),c,(.06,.22,.20))
        return c,n.m('ADD',n.m('MULTIPLY',st,n.sm(1.,.8,t)),n.m('MULTIPLY',a,.1)),n.m('ADD',.55,n.m('MULTIPLY',n.sm(.1,.5,t),.45)),n.m('MULTIPLY',n.sm(.25,.9,t),.10),.0016
    QZ=bmat('qz',qz,.009)
    def point(G_,c,d,r,L):
        H=[(math.cos(k*math.pi/3),math.sin(k*math.pi/3),0.) for k in range(6)];big=rng.integers(2);N_=H+[(h[0]*.785,h[1]*.785,.62) for h in H]+[(0,0,-1)];w=[r*.866*U(.80,1.12) for _ in H];tip=L*.62/math.hypot(.785,.62)
        D=w+[tip-(0 if k%2==big else -1)*r*U(.05,.32)+0*k for k in range(6)]+[.05];Pt=solid(N_,D);idn=rng.random();G_.hull(Pt,QZ,rot(d),c,lambda V:dict(t=np.clip(V[:,2]/L,0,1),al=V[:,2]/r*.35,id=idn))
    def cluster(i,nb,ns,h,spread,light):
        G_=Pile();G_.sink=.10
        a=np.linspace(0,2*np.pi,11,endpoint=False);G_.hull([(math.cos(q)*U(.40,.52),math.sin(q)*U(.40,.52),-.1) for q in a]+[(math.cos(q)*U(.24,.34),math.sin(q)*U(.24,.34),U(.07,.13)) for q in a[::2]],QZ,f=lambda V:dict(t=0.,al=V[:,2]*4,id=.3))
        for k in range(nb+ns):
            b=k<nb;t=k*2.4+U(-.4,.4);q=(.24*math.sqrt(k/nb) if b else U(.20,.46));tl=q*spread*(1. if b else 1.5)+U(-.1,.1);d=(math.cos(t)*math.sin(tl),math.sin(t)*math.sin(tl),math.cos(tl));L=h*U(.62,1.)*(1-q*1.1) if b else U(.14,.34);point(G_,(math.cos(t)*q,math.sin(t)*q,0.),d,(U(.07,.125) if b else U(.03,.055)),L)
        o=G_.obj(nm(i));fit(o,.5,.07);own(nm(i),o,light,20)
    cluster(0,11,16,1.25,2.2,420);cluster(1,9,20,.88,3.2,420);cluster(2,12,14,1.5,1.5,420)
    for i in(3,4):G_=Pile();point(G_,(0,0,0),(1,.1,.12),.16,U(.6,.9));o=G_.obj(nm(i),False);fit(o,.5,.03);own(nm(i),o,24,20)
# ---------------------------------------------------------------- 10 salt
if SET==10:
    def slt(n):
        k=at(n,'k');a=n.noise(7.,6,None,.8);g=n.noise(60.,5);c=ramp(n,n.m('ADD',n.m('MULTIPLY',k,.6),n.m('MULTIPLY',n.m('SUBTRACT',a,.35),1.3)),[(0.,(.80,.62,.54)),(.35,(.78,.53,.45)),(.7,(.70,.40,.32)),(1.,(.60,.29,.21))]);c=n.mix(n.m('MULTIPLY',n.sm(.55,.75,n.noise(3.,5)),.5),c,(.88,.84,.80));return dark(n,c,.18,n.sm(.6,.35,g)),n.m('ADD',n.m('MULTIPLY',a,.5),n.m('MULTIPLY',g,.4)),n.m('SUBTRACT',.75,n.m('MULTIPLY',n.sm(.55,.75,n.noise(3.,5)),.4)),n.m('MULTIPLY',n.sm(.2,.8,k),.05),.004
    SL=bmat('slt',slt,.008)
    def hopper(G_,s,M3,c,lv):   # a cube whose faces step inwards: edges grow faster than the middles
        V=[];F=[];K=[]
        for ax in range(3):
            for sg in(1,-1):
                e=np.eye(3);n_=e[ax]*sg;u=e[(ax+1)%3];w=e[(ax+2)%3]*sg;O=np.concatenate([[0],np.cumsum(rng.uniform(.05,.20,lv))]);O*=min(1,.86/O[-1]);De=np.concatenate([[0],np.cumsum(rng.uniform(.03,.11,lv))]);of=rng.uniform(-.35,.35,2)
                def ring(i,dep,k):
                    b=len(V);o=O[i]
                    for a,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):V.append((n_*(1-dep)+u*(a*(1-o)+of[0]*o)+w*(b_*(1-o)+of[1]*o))*s);K.append(k)
                    return b
                pr=ring(0,0,0.)
                for l in range(lv):
                    i=ring(l+1,De[l],(l+.6)/lv);j=ring(l+1,De[l+1],(l+1)/lv)
                    for A_,B in((pr,i),(i,j)):F+=[(A_+c_,A_+(c_+1)%4,B+(c_+1)%4,B+c_) for c_ in range(4)]
                    pr=j
                F.append((pr,pr+1,pr+2,pr+3))
        V=np.array(V);_,ix,inv=np.unique(np.round(V,6),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();G_.add(V[ix]@np.asarray(M3).T+np.asarray(c),[tuple(inv[list(f)]) for f in F],SL,k=np.array(K)[ix])
    def halite(i,big,small,light,h):
        G_=Pile();G_.sink=.1;base=np.array(Euler((U(-.12,.12),U(-.12,.12),U(0,1.5))).to_matrix())
        for k in range(big):
            t=k*2.4+i;q=.30*math.sqrt(k/big);s=U(.095,.165)*(1.12-q);M3=base if rng.random()<.8 else np.array(Euler((U(-.5,.5),U(-.5,.5),U(0,1.5))).to_matrix());hopper(G_,s,M3,(math.cos(t)*q*1.1,math.sin(t)*q*1.1,max(.0,h*(1-q*2.6))*U(.75,1.1)+s*.45),3)
        for k in range(small):t=U(0,6.28);q=U(.26,.50);s=U(.045,.10);hopper(G_,s,np.array(Euler((U(-.5,.5),U(-.5,.5),U(0,1.5))).to_matrix()),(math.cos(t)*q,math.sin(t)*q,s*U(.3,.8)),1)
        o=G_.obj(nm(i));fit(o,.5,.06);own(nm(i),o,light,20)
    halite(0,22,10,600,.34);halite(1,20,14,600,.20);halite(2,25,9,600,.50)
    for i in(3,4):G_=Pile();hopper(G_,.4,rot(None,.12),(0,0,.4),2);o=G_.obj(nm(i),False);fit(o,.5,.12);own(nm(i),o,60,20)
# ---------------------------------------------------------------- 11 lodestone
if SET==11:
    def ld(n):
        k=at(n,'k');fz=at(n,'fz');a=n.noise(6.,6,None,.9);g=n.noise(44.,5);c=ramp(n,n.m('ADD',a,n.m('MULTIPLY',n.m('SUBTRACT',at(n,'id'),.5),.25)),[(.3,(.030,.029,.040)),(.5,(.072,.070,.115)),(.62,(.10,.098,.235)),(.75,(.115,.105,.125))]);c=n.mix(n.m('MULTIPLY',k,.45),c,(.17,.165,.27));c=n.mix(n.m('MULTIPLY',n.sm(.62,.74,n.noise(9.,6)),.7),c,(.17,.085,.045));c=n.mix(fz,c,n.mix(n.sm(.3,.7,g),(.02,.02,.026),(.13,.125,.16)))
        return dark(n,c,.3,n.sm(.6,.35,g)),n.m('ADD',n.m('MULTIPLY',a,.4),n.m('MULTIPLY',g,.5)),n.m('SUBTRACT',.92,n.m('MULTIPLY',n.sm(.62,.74,n.noise(9.,6)),.7)),0.,.0035
    LD=bmat('ld',ld,.0035)
    def octa(G_,s,M3,c,lv,tuft):   # growth steps: smaller and smaller three-sided plates on every face
        E=np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],float);V=[];F=[];K=[];idn=rng.random()
        for a in(0,1):
            for b in(2,3):
                for c_ in(4,5):
                    T=E[[a,b,c_]];n_=T.sum(0)/3**.5;m=T.mean(0);off=rng.normal(size=3)*.05;off-=n_*off.dot(n_);h=0.;pr=len(V);V+=list(T*s);K+=[0.]*3;sc_=1.
                    for l in range(lv):
                        sc_*=U(.62,.84);dh=U(.030,.050);p=(m+off*(l+1)+(T-m)*sc_);i=len(V);V+=list((p+n_*h)*s);K+=[.2]*3;h+=dh;j=len(V);V+=list((p+n_*h)*s);K+=[(l+1)/lv]*3
                        for A_,B in((pr,i),(i,j)):F+=[(A_+q,A_+(q+1)%3,B+(q+1)%3,B+q) for q in range(3)]
                        pr=j
                    F.append((pr,pr+1,pr+2))
        V=np.array(V);_,ix,inv=np.unique(np.round(V,6),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();G_.add(V[ix]@M3.T+np.asarray(c),[tuple(inv[list(f)]) for f in F],LD,k=np.array(K)[ix],id=idn,fz=0.)
        # filings stand up in tufts where the pull is strongest: at the corners
        for e in E:
            w=M3@e
            if w[2]<-.2 or tuft<=0:continue
            for _ in range(tuft):
                d=w+rng.normal(size=3)*.42;d/=np.linalg.norm(d);p=np.asarray(c)+w*s*.93+rng.normal(size=3)*s*.05;L=s*U(.16,.36);r=L*.085;M_=rot(d);G_.add(np.concatenate([[(r*math.cos(q),r*math.sin(q),-L*.1) for q in(0,2.09,4.19)],[(0,0,L)]])@M_.T+p,[(0,2,1),(0,1,3),(1,2,3),(2,0,3)],LD,k=0.,id=idn,fz=1.)
    def mag(i,big,small,light,h):
        G_=Pile();G_.sink=.1
        for k in range(big):t=k*2.4+i*2;q=.32*math.sqrt(k/big);s=U(.17,.30)*(1.2-q)*(.8 if k==0 else 1);octa(G_,s,rot(None) if k else rot((.2,.1,1)),(math.cos(t)*q,math.sin(t)*q,max(0.,h*(1-q*2.4))*U(.7,1.1)+s*.35),2,5 if k<5 else 0)
        for k in range(small):t=U(0,6.28);q=U(.28,.50);s=U(.055,.12);octa(G_,s,rot(None),(math.cos(t)*q,math.sin(t)*q,s*U(.2,.7)),1,0)
        o=G_.obj(nm(i));fit(o,.5,.07);own(nm(i),o,light,20)
    mag(0,12,12,520,.36);mag(1,10,16,520,.20);mag(2,15,10,520,.50)
    for i in(3,4):G_=Pile();octa(G_,.4,rot((1,1,1)),(0,0,.3),1,0);o=G_.obj(nm(i),False);fit(o,.5,.1);own(nm(i),o,30,20)
# ---------------------------------------------------------------- 12 ember crystal
if SET==12:
    def emb(n):   # dark bronze cells, hot where they touch
        ao=n.a('AmbientOcclusion',{'Distance':.075},samples=16).outputs['AO'];a=n.noise(6.,6,None,.7);g=n.noise(40.,5);ht=n.m('MULTIPLY',n.sm(.62,.22,n.m('ADD',ao,n.m('MULTIPLY',n.m('SUBTRACT',a,.5),.45))),n.sm(.62,.25,n.z()));c=ramp(n,n.m('ADD',a,n.m('MULTIPLY',n.m('SUBTRACT',at(n,'id'),.5),.4)),[(.3,(.060,.040,.014)),(.5,(.17,.115,.032)),(.65,(.30,.20,.055)),(.8,(.12,.07,.03))])
        c=dark(n,c,.35,n.sm(.6,.35,g));c=n.mix(ht,c,ramp(n,ht,[(0.,(.75,.20,.02)),(.5,(1.,.58,.12)),(1.,(1.,.90,.58))]));return c,n.m('ADD',n.m('MULTIPLY',a,.5),n.m('MULTIPLY',g,.4)),n.m('SUBTRACT',.8,n.m('MULTIPLY',ht,.6)),n.m('MULTIPLY',ht,.95),.004
    def core(n):v=n.noise(7.,5,None,.6);return ramp(n,v,[(.3,(.95,.42,.06)),(.5,(1.,.74,.26)),(.65,(1.,.94,.66))]),v,.1,n.m('ADD',.75,n.m('MULTIPLY',v,.25)),.004
    EM=bmat('emb',emb,.012);HC=bmat('hot',core,.01);RD_=[(a,b,0) for a in(1,-1) for b in(1,-1)]+[(a,0,b) for a in(1,-1) for b in(1,-1)]+[(0,a,b) for a in(1,-1) for b in(1,-1)]
    def cell(G_,s,M3,c):   # rhombic twelve-sided, the corners cut a little like real garnet
        D=[s*U(.86,1.04) for _ in RD_];cut=[(a,b,c_) for a in(1,-1) for b in(1,-1) for c_ in(1,-1)];N_=RD_+cut;D=D+[s*U(1.02,1.2) for _ in cut];idn=rng.random();G_.hull(solid(N_,D),EM,M3,c,lambda V:dict(id=idn))
    def garnet(i,big,small,light,h):
        G_=Pile();G_.sink=.1;X=[]
        rx=.30;ph=U(0,6.28)   # side by side on the hot core, narrow seams between them
        for k in range(big):
            u=1-.96*(k+.35)/big;t=ph+k*2.39996;w=math.sqrt(1-u*u);p=np.array([math.cos(t)*w*rx,math.sin(t)*w*rx,u*h])*U(.93,1.07);X.append((p,math.sqrt((rx*rx+rx*h)*3.2/big)*.60*U(.86,1.12)))
        for _ in range(300):
            s=U(.05,.10);t=U(0,6.28);q=U(.36,.52);p=np.array([math.cos(t)*q,math.sin(t)*q,s*U(.3,.7)])
            if len(X)<big+small and all(np.linalg.norm(p-c)>(s+r)*.8 for c,r in X):X.append((p,s))
        for p,s in X:cell(G_,s,rot(None),p)
        G_.hull([(rx*.97*math.cos(q)*math.cos(e),rx*.97*math.sin(q)*math.cos(e),h*.97*math.sin(e)) for q in np.linspace(0,2*np.pi,14,endpoint=False) for e in(-.2,.3,.75,1.15)]+[(0,0,h*.97)],HC,f=lambda V:dict(id=.5))
        o=G_.obj(nm(i));fit(o,.5,.07);own(nm(i),o,light,20);print(nm(i),len(X),'cells')
    garnet(0,22,10,460,.46);garnet(1,18,14,460,.32);garnet(2,28,9,460,.66)
    for i in(3,4):G_=Pile();cell(G_,.4,rot(None),(0,0,.35));o=G_.obj(nm(i),False);fit(o,.5,.1);own(nm(i),o,30,20)
E_=S_[j_:];a_="size={'s':.55,'h':.55,'i':.55,'c':.9}";assert a_ in E_
exec(compile(E_.replace(a_,"size={'d':.42,'e':.42}"),'regions_tail','exec'),globals())
