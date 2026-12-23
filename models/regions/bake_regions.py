# Foundry Siege region landmarks, step 1 (Blender): the giant things of each region, modelled, reduced, unwrapped and baked.
# blender -b --factory-startup --python bake_regions.py -- <work folder> <set 1-6> [picture size, 2048] [draft]
#   1 parasols   2 shells and ribs   3 glass waves   4 brine terraces   5 spine stacks and arches   6 columns
# Writes <work>/rg<set>_mesh.npz and the raw pictures <work>/ps/rg<set>_*.png: col, ao, edge and top for Photoshop (region_ps.jsx), nrm and misc for finish_regions.py.
# Every model is 1 high or wide (game: sized in js/86-landmarks.js), Blender z is up. hi: the sculpted model, lo: what the game draws. Models without hi are baked from their own surface.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rglib import *
import rglib,time
A=sys.argv[sys.argv.index('--')+1:];OUT=A[0];SET=int(A[1]);RES=int(A[2]) if len(A)>2 else 2048;DRAFT=len(A)>3
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(40+SET)
# a material gives three pictures: colour, relief (as a normal) and misc (red = worn edge, green = shine, blue = glow)
def mat(name,f,edge=1.):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.clear();n=N(m);c,h,sh,gl,dist=f(n)
    b=n.a('Bump',{'Height':h,'Strength':1.,'Distance':dist});pr=n.a('BsdfPrincipled',{'Base Color':c,'Normal':b,'Roughness':.8});e=n.a('Emission',{'Color':c})
    pt=n.a('NewGeometry').outputs['Pointiness'];w=n.m('MULTIPLY',n.sm(.52,.60,pt),edge);k=n.a('CombineColor',{0:w,1:sh,2:gl});e2=n.a('Emission',{'Color':k})
    o=n.n.new('ShaderNodeOutputMaterial');m['out']=1;P[name]=dict(m=m,pr=pr,col=e,misc=e2,o=o,n=n);n.l.new(pr.outputs[0],o.inputs[0]);return m
P={}
def show(k):
    for q in P.values():q['n'].l.new(q[k].outputs[0],q['o'].inputs[0])
def lum(n,v,c1,c2):return n.mix(v,c1,c2)
def join(parts,name,up=False):
    """parts: [(points grid, closed around u, closed around v, material)] or [(verts, faces, None, material)] -> one object"""
    v=[];f3=[];f4=[];m3=[];m4=[];k=0;ms=[]
    for q in parts:
        if q[3] not in ms:ms.append(q[3])
        i=ms.index(q[3])
        if q[2] is None:V,F=np.asarray(q[0],float),np.asarray(q[1])
        else:V=q[0].reshape(-1,3);F=grid_faces(*q[0].shape[:2],q[1],q[2])
        v.append(V);(f4 if F.shape[1]==4 else f3).append(F+k);(m4 if F.shape[1]==4 else m3).append(np.full(len(F),i));k+=len(V)
    m=bpy.data.meshes.new(name);F=[t for q in f4+f3 for t in q.tolist()];m.from_pydata(np.concatenate(v).tolist(),[],F)
    for q in ms:m.materials.append(q)
    m.polygons.foreach_set('material_index',np.concatenate(m4+m3).astype(np.int32));m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool))
    import bmesh;b=bmesh.new();b.from_mesh(m);bmesh.ops.recalc_face_normals(b,faces=b.faces[:])   # all faces look outwards
    if up and sum(f.normal.z*f.calc_area() for f in b.faces)<0:bmesh.ops.reverse_faces(b,faces=b.faces[:])
    b.to_mesh(m);b.free();m.update();return obj(m)
def reduce(o,tris,name):
    q=o.copy();q.data=o.data.copy();q.name=name;sc.collection.objects.link(q);n=sum(len(p.vertices)-2 for p in q.data.polygons);d=q.modifiers.new('d','DECIMATE');d.ratio=min(1,tris/n);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(q.evaluated_get(dg));q.modifiers.clear();q.data=me;return q
M=[]   # (name, hi or None, lo, tris of the light version)
def add(name,hi,tris,light):M.append((name,hi,reduce(hi,tris,name),light))
def own(name,o,light,sharp=35):
    o.name=name;o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));o.data.set_sharp_from_angle(angle=math.radians(sharp));M.append((name,None,o,light))
g=1 if not DRAFT else .5
R=lambda n:max(8,int(n*g))
def rings(n,sc_,v=None):return n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',v if v is not None else n.z(),sc_),n.m('MULTIPLY',n.noise(5.,4),1.6)),'Detail':4.,'Scale':1.},noise_dimensions='1D').outputs[0]
# ---------------------------------------------------------------- 1 Parasol Reef
if SET==1:
    def cap(n):
        o=n.pos();r=n.a('VectorMath',{0:n.a('VectorMath',{0:o,1:(1,1,0)},operation='MULTIPLY').outputs[0]},operation='LENGTH').outputs['Value'];rg=n.sm(.35,.65,rings(n,38.,r));nz=n.nz()
        c=n.mix(rg,(.16,.17,.05),(.36,.30,.10));c=n.mix(n.m('MULTIPLY',n.sm(.45,.75,n.noise(18.,6)),.7),c,(.42,.24,.07));c=n.mix(n.sm(.15,-.15,nz),c,n.mix(rg,(.10,.09,.05),(.30,.19,.08)));c=n.mix(n.sm(.35,.7,n.noise(90.,5)),n.mix(.4,c,(0.,0.,0.)),c)
        return c,n.m('ADD',rg,n.m('MULTIPLY',n.noise(60.,6),.8)),n.m('MULTIPLY',n.sm(.4,.7,rg),.5),n.m('MULTIPLY',n.sm(.1,-.2,nz),.25),.006
    def stk(n):
        st=n.sm(.4,.6,rings(n,30.));b=n.noise(22.,7,None,.6);c=n.mix(st,(.11,.10,.07),(.25,.21,.14));c=n.mix(n.sm(.45,.7,b),c,(.10,.15,.07));return n.mix(n.sm(.3,.7,n.noise(100.,4)),n.mix(.5,c,(0.,0.,0.)),c),n.m('ADD',st,b),.15,0.,.008
    CAP=mat('cap',cap);STK=mat('stk',stk);THR=mat('thr',lambda n:((.75,.42,.12),0.,1.,1.,.001),0.)
    def parasol(name,seed,levels,W,thr,tris,light,nr=1.):
        r=np.random.default_rng(seed);t=np.linspace(0,1,R(110));bd=r.normal(size=2)*.07;path=np.stack([bd[0]*t**2,bd[1]*t**2,t*.985],1)
        rad=.05*nr*(1+1.9*np.exp(-t*13)+.16*np.sin(t*55+seed)*np.exp(-t)+.3*t**3);a=np.linspace(0,2*np.pi,R(72),endpoint=False);S=tube(path,rad,len(a),lambda q:1+.13*np.sin(q*7+seed)+.05*np.sin(q*15));S[...,:2]+=(S[...,:2]-path[:,None,:2])*(np.exp(-t*22)*.9)[:,None,None]*(np.sin(a*5+seed)*.5+.5)[None,:,None]   # root flares
        parts=[(S,False,True,STK)];th=[]
        for L in range(levels):
            f=1-L*(.62/max(levels,3))-r.random()*.05;RR=W*(1-.12*L if L else .8)*(.85+.3*r.random());a=np.linspace(0,2*np.pi,R(220),endpoint=False);q=np.linspace(.03,1,R(52));off=r.normal(size=2)*RR*.16
            ed=1+.17*fbm(np.cos(a)*1.5+seed,np.sin(a)*1.5+L*7,0,4,seed)+.035*np.sin(a*19+L);Q,AA=np.meshgrid(q,a,indexing='xy');rr=RR*Q*(1+(ed[:,None]-1)*Q);x=np.cos(AA)*rr+bd[0]*f*f+off[0]*Q;y=np.sin(AA)*rr+bd[1]*f*f+off[1]*Q
            w=RR*.07*fbm(x/.14,y/.14,0,4,seed+L)*Q;top=f+RR*(.16*Q**2.2-.02)+w;bot=top-RR*(.12*(1-Q)**.8+.018)-np.abs(np.sin(AA*28))*RR*.02*(Q*(1-Q)*4);C=np.concatenate([np.stack([x,y,top],-1),np.stack([x,y,bot],-1)[:,::-1]],1);parts.append((C,True,True,CAP))
            for _ in range(thr):i=r.integers(len(a));j=r.integers(len(q)//3,len(q)-1);th.append((C[i,2*len(q)-1-j],RR*(.12+.5*r.random()**2)))
        hi=join(parts,name+'_hi');lo=reduce(hi,tris,name)
        if th:   # hanging sap threads: thin three-sided drops, added to the light model as they are
            v=[];f=[]
            for p,l in th:
                k=len(v);w=.0011;v+=[p+np.array([w*math.cos(b),w*math.sin(b),z]) for z in(.004,-l) for b in(0,2.09,4.19)];f+=[(k+i,k+(i+1)%3,k+3+(i+1)%3) for i in range(3)]+[(k+i,k+3+(i+1)%3,k+3+i) for i in range(3)]
            for o in(hi,lo):
                q=join([(v,f,None,THR)],'t');bpy.ops.object.select_all(action='DESELECT');q.select_set(True);o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
        M.append((name,hi,lo,light))
    parasol('rg1a',3,4,.44,22,4600,900);parasol('rg1b',11,3,.50,26,4000,800);parasol('rg1s',24,2,.62,0,700,160,.8)
# ---------------------------------------------------------------- 2 Giants' Rest
if SET==2:
    def shl(c1,c2,c3):
        def f(n):
            a=n.noise(4.,8,None,.8);b=n.noise(24.,6);u=n.a('Attribute',attribute_name='along').outputs['Fac'];w=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',u,90.),n.m('MULTIPLY',a,3.)),'Detail':4.},noise_dimensions='1D').outputs[0]
            c=n.mix(n.sm(.4,.6,w),c1,c2);c=n.mix(n.m('MULTIPLY',n.sm(.5,.64,a),.6),c,c3);c=n.mix(n.sm(.3,.7,b),n.mix(.45,c,(0.,0.,0.)),c);pk=n.sm(.60,.63,n.noise(6.,5,None,1.));e=n.a('ValToRGB',{0:n.m('FRACT',n.m('MULTIPLY',n.noise(9.,3),3.))});r=e.color_ramp;r.elements[0].color=(.62,.46,.50,1);r.elements[1].color=(.62,.48,.52,1)
            for p,q in((.3,(.38,.60,.55,1)),(.6,(.64,.60,.44,1)),(.8,(.42,.46,.68,1))):r.elements.new(p).color=q
            c=n.mix(pk,c,e.outputs[0]);return c,n.m('SUBTRACT',n.m('ADD',w,n.m('MULTIPLY',b,.8)),n.m('MULTIPLY',pk,.9)),n.m('ADD',.08,n.m('MULTIPLY',pk,.9)),0.,.006
        return f
    SH=mat('sh',shl((.52,.43,.33),(.27,.17,.13),(.24,.26,.21)));S2=mat('s2',shl((.56,.50,.43),(.38,.25,.21),(.32,.29,.25)))
    def along(o,nu,nv):at=o.data.attributes.new('along','FLOAT','POINT');at.data.foreach_set('value',(np.arange(nu*nv)//nv/nu).astype(np.float32))
    def shell(name,seed,turns,W,ribs,m,sq,tris,light,sink,tilt,spin):
        nt=R(900);t=np.linspace(0,1,nt);th=t*turns*2*np.pi;RR=np.exp(-(1-t)*turns*math.log(1/W));a=np.linspace(0,2*np.pi,R(84),endpoint=False);rad=RR*(1-W)/2*1.06;cx=RR-rad;T,Aa=np.meshgrid(np.arange(nt),a,indexing='ij')
        rb=1+.06*np.abs(np.sin(t*turns*ribs))[:,None]**.6*(1+.35*np.cos(Aa*2))+.02*np.sin(Aa*18);rb=rb+.05*fbm(np.cos(a)[None]*2+t[:,None]*20,np.sin(a)[None]*2,t[:,None]*30,4,seed);rr=rad[:,None]*rb;q=cx[:,None]+np.cos(Aa)*rr;S=np.stack([np.cos(th)[:,None]*q,np.sin(Aa)*rr*sq,np.sin(th)[:,None]*q],-1);inn=[]
        for k in range(1,R(60)):j=nt-k*4;c=np.array([np.cos(th[j])*cx[j],0,np.sin(th[j])*cx[j]]);inn.append(c+(S[j]-c)*.92)
        S=np.concatenate([S,np.array(inn)]);S=S.reshape(-1,3)@np.array((Matrix.Rotation(tilt,3,'X')@Matrix.Rotation(spin,3,'Y')).transposed());S=S*.62;z=S[:,2];S[:,2]=z-z.min()-(z.max()-z.min())*sink;S=S.reshape(nt+len(inn),len(a),3);hi=join([(S,False,True,m)],name+'_hi');along(hi,*S.shape[:2]);add(name,hi,tris,light)
    shell('rg2a',1,2.9,.30,34,SH,.8,5200,900,.17,.22,1.1);shell('rg2b',2,2.6,.36,26,S2,.95,4600,800,.22,-.3,2.6)
    for i,(nm) in enumerate(('rg2h','rg2i')):
        r=np.random.default_rng(i+5);t=np.linspace(0,1,R(170));path=np.stack([.30*np.sin(np.pi*t*.9)-(.36+.08*r.random())*t**2.2,.05*np.sin(t*3+i),np.sin(t*1.5)*(.95+.04*i)-.05],1);S=tube(path,.05*(1-t)**.7*(1+.10*np.abs(np.sin(t*42)))+.003,R(40),lambda a:1+.13*np.cos(a*2)+.03*np.sin(a*9));hi=join([(S,False,True,S2)],nm+'_hi');along(hi,*S.shape[:2]);add(nm,hi,620,150)
# ---------------------------------------------------------------- 3 Glass Surf
if SET==3:
    def gls(n):
        a=n.noise(4.,8,None,1.2);b=n.noise(30.,6);u=n.a('Attribute',attribute_name='foam').outputs['Fac'];ft=n.sm(.72,1.02,n.m('ADD',u,n.m('MULTIPLY',n.m('SUBTRACT',a,.5),.55)));st=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',u,16.),n.m('MULTIPLY',a,1.6)),'Detail':4.},noise_dimensions='1D').outputs[0]
        c=n.mix(n.sm(.35,.65,st),(.05,.24,.21),(.17,.47,.40));c=n.mix(n.sm(.5,.8,n.noise(1.6,3)),c,(.08,.34,.36));c=n.mix(ft,c,(.66,.76,.71));return c,n.m('ADD',st,n.m('MULTIPLY',b,.5)),n.m('SUBTRACT',1.,n.m('MULTIPLY',ft,.65)),n.m('MULTIPLY',n.sm(.6,.9,n.m('SUBTRACT',u,ft)),.3),.007
    GL=mat('gl',gls,0.)
    OUTER=[(-1.3,-.05),(-.8,.22),(-.36,.62),(-.02,.98),(.36,1.16),(.72,1.10),(1.0,.88),(1.10,.62)];INNER=[(1.02,.74),(.80,.94),(.46,1.0),(.14,.80),(-.06,.48),(-.02,.2),(.2,.04),(.55,-.05)];MOUND=[(-1.15,-.05),(-.7,.12),(-.35,.32),(-.05,.45),(.15,.42),(.32,.30),(.42,.18),(.46,.12),(.47,.11),(.48,.10),(.49,.09),(.5,.08),(.52,.06),(.55,.03),(.6,.0),(.66,-.05)]
    def cr(p,n):p=np.array(p);p=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]);t=np.linspace(0,len(p)-3.0001,n);i=t.astype(int);u=(t-i)[:,None];a,b,c,d=p[i],p[i+1],p[i+2],p[i+3];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
    def wave(name,seed,L,tris,light):
        nu,nv=R(460),R(230);u=np.linspace(-1,1,nu);C=cr(OUTER+INNER,nv);MM=cr(MOUND,nv);V=np.linspace(0,1,nv);k=np.clip(1.35-.9*np.abs(u-.1)**2+.45*fbm(u*1.4+seed*3,0*u,0,3,seed),0,1)[:,None,None];k=k*k*(3-2*k);env=(ss(1,.55,u)*(.35+.65*ss(-1.,-.55,u))*(1.15+.25*fbm(u*1.6+seed,0*u,0,3,seed)))[:,None]
        P2=C[None]*k+MM[None]*(1-k);fo=np.exp(-((V-.49)/.13)**2)[None]*k[...,0]*ss(.25,.8,env);U=np.repeat(u[:,None],nv,1);x=P2[...,0]*(.35+.65*env)+fo*(.09*fbm(U*L*3,V[None]*0,seed,5,seed)+.012*fbm(U*L*9,V[None]*30,seed,3,seed))+.35*fbm(u*1.7,0*u,0,3,seed+8)[:,None];z=P2[...,1]*env+fo*(.11*fbm(U*L*4,V[None]*0,seed+4,5,seed)+.012*fbm(U*L*9,V[None]*30,seed+4,3,seed))-.09*(ss(.80,1,u)+ss(-.86,-1,u))[:,None];y=U*L/2+.03*fbm(U*6,V[None]*3,seed+5,5,seed)*(1-U**4)
        S=np.stack([x,y,z],-1);cap=[S[e].mean(0)+(S[e]-S[e].mean(0))*.02 for e in(0,-1)];S=np.concatenate([cap[0][None],S,cap[1][None]])*.8;hi=join([(S,False,True,GL)],name+'_hi');at=hi.data.attributes.new('foam','FLOAT','POINT');at.data.foreach_set('value',np.repeat(np.clip(1-np.abs(V-.46)/.42,0,1)[None],nu+2,0).ravel().astype(np.float32));add(name,hi,tris,light)
    wave('rg3a',0,3.6,4200,800);wave('rg3b',1,4.2,4200,800);wave('rg3c',4,3.,3200,600)
# ---------------------------------------------------------------- 4 Brine Stairs
if SET==4:
    def brn(n):
        z=n.z();lv=rings(n,26.);nz=n.nz();k=n.a('ValToRGB',{0:lv});e=k.color_ramp;e.elements[0].position=.3;e.elements[0].color=(.50,.38,.28,1);e.elements[1].position=.72;e.elements[1].color=(.62,.53,.44,1)
        for p,q in((.42,(.50,.27,.14,1)),(.5,(.58,.40,.22,1)),(.6,(.40,.18,.12,1))):e.elements.new(p).color=q
        b=n.noise(30.,6);c=n.mix(n.sm(.35,.7,b),n.mix(.35,k.outputs[0],(.2,.1,.06)),k.outputs[0]);w=n.a('Attribute',attribute_name='pool').outputs['Fac'];wc=n.mix(n.sm(.35,.65,n.noise(3.,3)),(.06,.27,.29),(.24,.42,.38));rm=n.a('Attribute',attribute_name='rim').outputs['Fac'];c=n.mix(rm,c,(.68,.60,.52));c=n.mix(w,c,wc)
        dr=n.a('TexNoise',{'Vector':n.a('VectorMath',{0:n.pos(),1:(1.,1.,.12)},operation='MULTIPLY').outputs[0],'Scale':46.,'Detail':5.}).outputs[0];return c,n.m('MULTIPLY',n.m('ADD',n.m('MULTIPLY',dr,1.4),b),n.m('SUBTRACT',1.,w)),n.m('ADD',.12,n.m('MULTIPLY',w,.88)),0.,.008
    BR=mat('br',brn)
    def terrace(name,seed,steps,H,pw,tris,light):   # a hill of rimmed pools: rounded basins stepping down from the vent
        na,nr=R(720),R(360);a=np.linspace(0,2*np.pi,na,endpoint=False);r=np.linspace(.018,1.1,nr);q,AA=np.meshgrid(r,a,indexing='xy');x=np.cos(AA);y=np.sin(AA);lob=1+.42*fbm(x*1.1+seed,y*1.1,0,3,seed);RR=q*lob/(1.1*lob.max())   # q = 1.1, the outer edge, is below ground on every side
        f=(1-np.clip(q,0,1.2)**pw)*steps;sc_=np.abs(np.sin(AA*11+2.2*fbm(x*2,y*2,q*3,3,seed)))*.33+1.5*fbm(x*q*2.2,y*q*2.2,0,3,seed+3);f=np.maximum(f+sc_*ss(0,.12,q)*ss(1.05,.8,q),0);k=np.floor(f);fr=f-k;st=H/steps
        w=ss(.24,0,fr)*(k>0);rise=ss(.62,1.,fr);z=(k+rise)*st;rim=np.exp(-((fr-.05)/.045)**2)*(k>0);z=z+rim*st*.2;pool=ss(.13,.19,fr)*ss(.60,.54,fr)*(k>0)*ss(.02,.1,q);z=z-pool*st*.02;z=z+.006*fbm(x*q*20,y*q*20,0,4,seed)*(1-pool);z=np.where(q<.07,z-st*.8*ss(.07,.03,q),z);z=np.where(q>1.05,0,z);z=z-.05*ss(.93,1.05,q);z[:,0]=-.05   # the vent in the middle is a shaft into the ground
        S=np.stack([x*RR*1.,y*RR*1.,z],-1);hi=join([(S,True,False,BR)],name+'_hi',True)
        for nm,v in(('pool',pool),('rim',np.clip(rim*.9+.5*w*0,0,1))):at=hi.data.attributes.new(nm,'FLOAT','POINT');at.data.foreach_set('value',v.ravel().astype(np.float32))
        add(name,hi,tris,light)
    terrace('rg4a',2,9,.86,.75,6200,900);terrace('rg4b',5,5,.34,.8,4600,800);terrace('rg4c',9,3,.30,.9,1500,300)
# ---------------------------------------------------------------- 5 Lodestone Thicket
if SET==5:
    def spm(n):
        b=n.noise(14.,7);c=n.mix(n.sm(.35,.65,b),(.075,.055,.055),(.19,.10,.075));c=n.mix(n.m('MULTIPLY',n.sm(.55,.9,n.nz()),.65),c,(.33,.13,.065));t=n.a('Attribute',attribute_name='tip').outputs['Fac'];c=n.mix(n.m('MULTIPLY',n.sm(.55,1.,t),.8),c,(.34,.33,.38));return c,n.m('ADD',b,n.m('MULTIPLY',n.noise(70.,4),.4)),n.m('ADD',.15,n.m('MULTIPLY',n.sm(.4,1.,t),.8)),0.,.006
    SP=mat('sp',spm,0.)
    class Bun:
        def __init__(s):s.p=[];s.t=[]
        def spine(s,p,d,l,w,seg=3,ns=4):
            d=np.asarray(d,float);d/=np.linalg.norm(d);u=np.cross(d,[.3,.2,.9]);u/=np.linalg.norm(u);v=np.cross(d,u);b=rng.normal(size=2)*.08*l;t=np.linspace(0,1,seg+1);ph=rng.random()*6;a=ph+np.arange(ns)*2*np.pi/ns;r=w*(1-t)**.8+w*.02;c=np.asarray(p)+d*(t*l)[:,None]+u*(b[0]*t**2)[:,None]+v*(b[1]*t**2)[:,None]
            S=c[:,None]+(u*np.cos(a)[None,:,None]*(1+.35*(np.arange(ns)%2))[None,:,None]+v*np.sin(a)[None,:,None])*r[:,None,None];s.p.append((S,False,True,SP));s.t.append(np.repeat(t,ns))
        def add(s,S,tip=0.):s.p.append((S,False,True,SP));s.t.append(np.full(S.shape[0]*S.shape[1],tip))
        def done(s,name,light):o=join(s.p,name);at=o.data.attributes.new('tip','FLOAT','POINT');at.data.foreach_set('value',np.concatenate(s.t).astype(np.float32));own(name,o,light,30)
    def dome(rx,rz,seed,na=14,nr=7):a=np.linspace(0,2*np.pi,na,endpoint=False);e=np.linspace(-.1,1.45,nr);k=1+.2*fbm(np.cos(a)[None]*1.4+seed,np.sin(a)[None]*1.4,e[:,None]*2,3,seed);return np.stack([np.cos(a)[None]*np.cos(e)[:,None]*rx*k,np.sin(a)[None]*np.cos(e)[:,None]*rx*k,np.sin(e)[:,None]*rz*k],-1)
    B=Bun();B.add(dome(.32,.46,3))
    for i in range(250):
        u=rng.normal(size=3);u[2]=abs(u[2]);u/=np.linalg.norm(u);p=u*np.array([.29,.29,.42]);B.spine(p,u+np.array([.12,0,.3])+rng.normal(size=3)*.09,rng.uniform(.2,.5)*(.65+.55*u[2]),.028)
    B.done('rg5a',1000)
    B=Bun();B.add(dome(.30,.30,8))
    for i in range(170):
        u=rng.normal(size=3);u[2]=abs(u[2]);u/=np.linalg.norm(u);p=u*np.array([.27,.27,.27]);B.spine(p,u+np.array([.75,.1,.45])+rng.normal(size=3)*.09,rng.uniform(.25,.62)*(.6+.5*u[2]),.03)
    B.done('rg5b',800)
    B=Bun();t=np.linspace(0,1,34);pt=np.stack([-1.+2*(t*.9+.1*(t*t*(3-2*t))),0*t,-.06+.86*np.sin(np.pi*t)**.72],1)   # a field-line arch, 2 wide
    for k in range(4):of=rng.normal(size=3)*.035;path=pt+of*np.sin(np.pi*t)[:,None]**.5+np.stack([fbm(t*5+k,t*0,j,3,k)*.05 for j in range(3)],1);B.add(tube(path,.075*(.42+.5*np.abs(1-2*t)**2)*(1+.25*fbm(t*18,t*0+k,0,3,k)),6))
    T_=np.gradient(pt,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True)
    for _ in range(230):i=rng.integers(1,33);B.spine(pt[i]+rng.normal(size=3)*.02,T_[i]*(1 if rng.random()<.5 else -1)*.9+rng.normal(size=3)*.42,.09*rng.uniform(.9,2.4)*(.6+.6*abs(1-2*t[i])),.013,2,3)
    B.done('rg5c',1100)
    B=Bun()
    for _ in range(26):q=rng.normal(size=2)*.24;B.spine((q[0],q[1],-.05),np.array([.5+q[0]*.5,q[1]*.5,1.])+rng.normal(size=3)*.16,rng.uniform(.4,1.),.05,2,3)
    B.done('rg5s',110)
# ---------------------------------------------------------------- 6 Ember Columns
if SET==6:
    def cl(n):
        a=n.noise(2.4,8);b=n.noise(16.,6);t=n.a('Attribute',attribute_name='tone').outputs['Fac'];z=n.a('Attribute',attribute_name='deep').outputs['Fac'];c=n.mix(n.sm(.35,.65,a),(.055,.05,.055),(.105,.092,.09));c=n.mix(n.m('MULTIPLY',t,.6),c,(.19,.155,.14));c=n.mix(n.m('MULTIPLY',n.sm(.55,.72,b),.5),c,(.24,.11,.05));c=n.mix(n.m('MULTIPLY',n.sm(.6,.95,n.nz()),.45),c,(.17,.15,.14));c=n.mix(n.sm(.3,.7,n.noise(90.,4)),n.mix(.5,c,(0.,0.,0.)),c)
        band=n.a('TexNoise',{'W':n.m('ADD',n.m('MULTIPLY',n.z(),34.),n.m('MULTIPLY',t,40.)),'Detail':2.},noise_dimensions='1D').outputs[0];hot=n.m('MULTIPLY',n.sm(.66,1.,z),n.sm(.35,.6,n.noise(3.,3)));c=n.mix(n.m('MULTIPLY',hot,.85),c,(.95,.42,.08));return c,n.m('ADD',b,n.m('MULTIPLY',n.sm(.5,.56,band),.7)),.15,hot,.006
    CO=mat('co',cl,0.)
    def cols(name,Rr,hf,keep,light,st):
        X=[];n=int(1.1/(Rr*1.5));
        for I in range(-n,n+1):
            for J in range(-n,n+1):
                x=I*Rr*1.5;y=(J+(I%2)*.5)*Rr*math.sqrt(3);h=hf(x,y)
                h=round(h/st)*st
                if keep(x,y) and h>.02:X.append((x,y,h+rng.random()*st*.28-(st*.5*rng.random() if rng.random()<.18 else 0)))
        X=np.array(X);v=[];f=[];f3=[];tn=[];dp=[]
        for x,y,h in X:
            tr=rng.random();k=len(v);tl=rng.normal(size=2)*.03;a=np.arange(6)*np.pi/3;I=round(x/(Rr*1.5));J=round(y/(Rr*math.sqrt(3))*2)
            for s,zz in((1.,-.05),(.97,h-.012),(.90,h)):
                for i in range(6):px=x+math.cos(a[i])*Rr*s;py=y+math.sin(a[i])*Rr*s;v.append((px,py,zz+((px-x)*tl[0]+(py-y)*tl[1] if zz>0 else 0)));tn.append(tr);dp.append(1. if zz<0 else 0.)
            for i in range(6):
                f.append((k+i,k+(i+1)%6,k+6+(i+1)%6,k+6+i))   # every side, also between neighbours: they lean in, so a missing one shows as a slit
                f.append((k+6+i,k+6+(i+1)%6,k+12+(i+1)%6,k+12+i))
            f+=[(k+12,k+13,k+14,k+15),(k+12,k+15,k+16,k+17)]
        o=join([(v,f,None,CO)],name)
        for nm,q in(('tone',tn),('deep',dp)):at=o.data.attributes.new(nm,'FLOAT','POINT');at.data.foreach_set('value',np.array(q,np.float32))
        print(name,len(X),'columns');own(name,o,light,25)
    n1=lambda x,y,s:float(fbm(np.array([x*2.5]),np.array([y*2.5]),0,3,s)[0])
    cols('rg6a',.062,lambda x,y:max(0,math.exp(-(math.hypot(x,y)/.58)**2.2)*(1+.35*n1(x,y,3))-.04),lambda x,y:math.hypot(x,y)<.95*(1+.2*n1(x,y,5)),1500,.27)
    cols('rg6b',.07,lambda x,y:max(0,math.exp(-(abs(y-.1*math.sin(x*3))/.34)**2.4)*.62*(1+.6*n1(x*1.4,y,8))*max(0,1-abs(x)**5)),lambda x,y:abs(x)<1.02 and abs(y)<.62,1200,.24)
    cols('rg6s',.16,lambda x,y:max(0,.75*math.exp(-(math.hypot(x,y)/.42)**2)*(1+.9*n1(x,y,12))),lambda x,y:math.hypot(x,y)<.6,220,.2)
# ================================================================ unwrap, bake, write
t0=time.time();LO=[q[2] for q in M]
bpy.ops.object.select_all(action='DESELECT')
for o in LO:
    while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='uv');o.select_set(True)
# bigger things get more of the picture: the small ones are shrunk while the islands are packed
size={'s':.55,'h':.55,'i':.55,'c':.9};bpy.context.view_layer.objects.active=LO[0]
for o in LO:o.scale=(size.get(o.name[3],1.),)*3
bpy.context.view_layer.update();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0015,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin=.0015);bpy.ops.object.mode_set(mode='OBJECT')
for i,o in enumerate(LO):o.scale=(1,1,1);o.location=(i*4,0,0)
for i,q in enumerate(M):
    if q[1]:q[1].location=(i*4,0,0)
print('unwrapped %.0fs'%(time.time()-t0),[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons)) for o in LO],flush=True)
c=sc.render;c.engine='CYCLES';cy=sc.cycles;cy.samples=1;cy.use_denoising=False
try:   # the graphics card, where there is one
    pf=bpy.context.preferences.addons['cycles'].preferences
    for ty in('OPTIX','CUDA','HIP','ONEAPI'):
        try:pf.compute_device_type=ty;pf.get_devices()
        except Exception:continue
        if any(d.type==ty for d in pf.devices):
            for d in pf.devices:d.use=d.type==ty
            cy.device='GPU';print('baking on',ty);break
except Exception as e:print('processor only',e)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;D={}
if hasattr(w,'light_settings'):w.light_settings.distance=.35
def bake(k,ty,smp,space=None):
    im=bpy.data.images.new(k,RES,RES,float_buffer=True,is_data=True);im.generated_color=(0,0,0,0);cy.samples=smp
    for q in P.values():n=q['n'].n.new('ShaderNodeTexImage');n.image=im;q['n'].n.active=n
    for i,(nm,hi,lo,_) in enumerate(M):
        bpy.ops.object.select_all(action='DESELECT');lo.hide_render=False
        for a in M:
            for o in a[1:3]:
                if o:o.hide_render=o not in(hi,lo)
        kw=dict(type=ty,use_clear=False,margin=0)
        if space:kw['normal_space']=space
        if hi:hi.select_set(True);kw.update(use_selected_to_active=True,cage_extrusion=.012,max_ray_distance=.05)
        lo.select_set(True);bpy.context.view_layer.objects.active=lo;bpy.ops.object.bake(**kw)
    a=np.empty(RES*RES*4,np.float32);im.pixels.foreach_get(a);D[k]=a.reshape(RES,RES,4).astype(np.float16);print('baked',k,'%.0fs'%(time.time()-t0),flush=True)
show('pr');bake('nrm','NORMAL',4 if not DRAFT else 1,'OBJECT');bake('ao','AO',64 if not DRAFT else 12);show('col');bake('col','EMIT',4 if not DRAFT else 1);show('misc');bake('misc','EMIT',4 if not DRAFT else 1)
def data(o):
    me=o.data;me.calc_loop_triangles();n=len(me.loop_triangles);li=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('loops',li);vi=np.empty(n*3,np.int32);me.loop_triangles.foreach_get('vertices',vi);v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);cn=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',cn);uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);return np.concatenate([v.reshape(-1,3)[vi],cn.reshape(-1,3)[li],uv.reshape(-1,2)[li]],1)
for nm,hi,lo,lt in M:
    D['mesh_'+nm]=data(lo);l=reduce(lo,lt,nm+'_l');D['mesh_'+nm+'_l']=data(l);print('MESH',nm,len(D['mesh_'+nm])//3,len(D['mesh_'+nm+'_l'])//3,'size',np.abs(D['mesh_'+nm][:,:3]).max(0).round(2),flush=True)
np.savez_compressed(os.path.join(OUT,f'rg{SET}_mesh.npz'),**{k:v.astype(np.float32) for k,v in D.items() if k.startswith('mesh_')})
# pictures: colours run on past the edges of each island, so the smaller mip levels don't pick up the empty background
hit=D['nrm'][...,3]>.5;todo=~hit;src=np.arange(RES*RES).reshape(RES,RES);have=hit.copy()
for _ in range(14):
    for ax,st in((0,1),(0,-1),(1,1),(1,-1)):
        h=np.roll(have,st,ax);q=~have&h;src[q]=np.roll(src,st,ax)[q];have=have|q
def pic(k,v,lin=False):
    v=v.astype(np.float32);v=v if v.ndim==3 else np.repeat(v[...,None],3,2);v=np.clip(v.reshape(-1,3)[src],0,1);v[~have]=(.5,.5,.5) if k=='nrm' else v[hit].mean(0)
    if lin:v=np.where(v<=.0031308,v*12.92,1.055*np.power(np.maximum(v,1e-6),1/2.4)-.055)
    os.makedirs(os.path.join(OUT,'ps'),exist_ok=True);im=bpy.data.images.new('o_'+k,RES,RES);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([v,np.ones((RES,RES,1),np.float32)],2).astype(np.float32).ravel());im.filepath_raw=os.path.join(OUT,'ps',f'rg{SET}_{k}.png');im.file_format='PNG';im.save()
n=D['nrm'][...,:3].astype(np.float32)*2-1;ao=D['ao'][...,0];mi=D['misc'][...,:3]
pic('col',D['col'][...,:3],True);pic('ao',ao);pic('edge',mi[...,0]);pic('top',ss(.45,.9,n[...,2])*ss(.3,.8,ao.astype(np.float32)));pic('nrm',np.stack([n[...,0],n[...,2],-n[...,1]],-1)*.5+.5);pic('misc',mi)
print('covered %.0f%%'%(hit.mean()*100))
if not DRAFT:bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,f'rg{SET}.blend'),compress=True)
print('DONE %.0fs'%(time.time()-t0))
