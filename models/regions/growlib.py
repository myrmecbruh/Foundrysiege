# Foundry Siege landmarks: grown from seeds (Blender). Shared by the recipes, one file a region (grow_reef.py ...).
# A model is a list of patches: a surface P(u, v), u round it, v along it, that can be drawn as fine or as coarse as one likes.
# The finely drawn one is baked onto the coarse one, and all distances share one layout and one picture: nothing is decimated, so nothing tears.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rglib import *
import time
pi=math.pi;sc=None;P={};MODELS=[];MESH=False
def start():
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
# a material gives three pictures: colour, relief (as a normal) and misc (red = worn edge, green = shine, blue = glow). f(n) -> colour, height, shine, glow, depth of the relief
def mat(name,f,edge=1.):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.clear();n=N(m);c,h,sh,gl,dist=f(n)
    b=n.a('Bump',{'Height':h,'Strength':1.,'Distance':dist});pr=n.a('BsdfPrincipled',{'Base Color':c,'Normal':b,'Roughness':.8});e=n.a('Emission',{'Color':c})
    w=n.m('MULTIPLY',n.sm(.52,.60,n.a('NewGeometry').outputs['Pointiness']),edge);k=n.a('CombineColor',{0:w,1:sh,2:gl});e2=n.a('Emission',{'Color':k})
    o=n.n.new('ShaderNodeOutputMaterial');P[name]=dict(m=m,pr=pr,col=e,misc=e2,o=o,n=n);n.l.new(pr.outputs[0],o.inputs[0]);return m
def at(n,k):return n.a('Attribute',attribute_name=k).outputs['Fac']
def bez(*p,n=40):
    p=np.array(p,float);t=np.linspace(0,1,n)[:,None]
    while len(p)>1:p=[p[i]*(1-t)+p[i+1]*t for i in range(len(p)-1)]
    return p[0]
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def turn(d,ang,roll):u=unit(np.cross(d,[.31,.17,.93] if abs(d[2])<.9 else [1.,.1,0]));w=np.cross(d,u);return unit(d*math.cos(ang)+(u*math.cos(roll)+w*math.sin(roll))*math.sin(ang))
def rotm(e):return np.array(Euler(e).to_matrix())
class Tube:
    """along a path with a radius; prof(a, t, fine) shapes the ring; end: share of the length in which it rounds off"""
    def __init__(s,path,rad,prof=None,end=.04):
        s.p=np.asarray(path,float);s.t=np.linspace(0,1,len(s.p));s.r=np.broadcast_to(np.asarray(rad,float),(len(s.p),));s.f=prof;s.end=end
        t=np.gradient(s.p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9;u=np.cross(t[0],[.13,.21,1.] if abs(t[0][2])<.9 else [1.,.1,0]);U=[]
        for q in t:u=u-q*u.dot(q);u=u/(np.linalg.norm(u)+1e-9);U.append(u)
        s.U=np.array(U);s.V=np.cross(t,s.U);d=np.linalg.norm(np.diff(s.p,axis=0),axis=1);s.len=d.sum()
    def i(s,A,v):return np.stack([np.interp(v,s.t,A[:,c]) for c in range(3)],-1)
    def __call__(s,u,v,fine):
        r=np.interp(v,s.t,s.r)
        if s.end:r=r*np.sqrt(np.clip(1-np.clip((v-1+s.end)/s.end,0,1)**2,0,1))
        a=u*2*pi
        if s.f:r=r*s.f(a,v,fine)
        return s.i(s.p,v)+s.i(s.U,v)*(np.cos(a)*r)[...,None]+s.i(s.V,v)*(np.sin(a)*r)[...,None]
class Model:
    def __init__(s,name,weight=1.):s.name=name;s.w=weight;s.q=[];s.vox=0;MODELS.append(s)
    def add(s,f,m,size,lods,hi,disc=False,face=None,a1=None,a2=0.,end=0.,w=1.,inside=False):
        """size: metres of picture (round, along) for a model 1 m big; lods: (round, along) for near, far and furthest, None = left out; inside: a wall seen from within; q['open']: does not go all the way round; face: the way it looks, for a flat one"""
        s.q.append(dict(f=f,m=m,size=size,lods=lods,hi=hi,disc=disc,face=face,a1=a1,a2=a2,end=end,w=w,inside=inside))
    def tube(s,path,rad,m,lods,hi,prof=None,end=.04,a1=None,a2=0.,w=1.,pw=1.):t=Tube(path,rad,prof,end);s.add(t,m,(2*pi*float(np.max(t.r[len(t.r)//8:])),t.len),lods,hi,a1=a1,a2=a2,end=end,w=w);s.q[-1]['pw']=pw;return t
def grid(q,nu,nv,fine):
    u=np.linspace(0,1,nu+1);v=np.linspace(0,1,nv+1)
    if q['end'] and nv>1:k=max(1,nv//6) if fine else 1;e=q['end'];v=np.concatenate([np.linspace(0,1-e,nv+1-k),1-e+e*np.sin(np.linspace(0,pi/2,k+1)[1:])])
    v=v**q.get('pw',1.)
    U,V=np.meshgrid(u,v,indexing='ij');X=q['f'](U,V,fine)
    if not q.get('open'):X[-1]=X[0]
    if fine and q.get('shut'):X[:,0]=X[:-1,0].mean(0)   # melting pieces together needs closed ones
    return U,V,X
def tris(q,X):
    F=grid_faces(*X.shape[:2]);T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);V=X.reshape(-1,3);n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);keep=np.linalg.norm(n,axis=1)>1e-10
    if q['face'] is not None:s=(n@np.asarray(q['face'],float)).sum()
    else:c=X[:-1].mean(0);C=np.broadcast_to(c[None],X.shape).reshape(-1,3);d=((V[T].mean(1)-C[T].mean(1))*n).sum(1);s=(d if not q.get('half') else d[(T%X.shape[1]).max(1)<q['half']*X.shape[1]]).sum()*(-1 if q['inside'] else 1)   # half: a sheet that goes up outside and down inside; only this share of it, from its start, tells which side is out
    return (T if s>=0 else T[:,[0,2,1]])[keep]
def pack(res,mg=3):
    """every patch gets a rectangle (or a square, for a disc) as big as it is on the model, all to one scale, on shelves"""
    R=[]
    for mo in MODELS:
        for q in mo.q:a,b=q['size'];k=mo.w*q['w'];q['turn']=a>b and not q['disc'];R.append((q,(b if q['turn'] else a)*k,(a if q['turn'] else b)*k))
    R.sort(key=lambda r:-r[2]);lo,hi=1.,res*4.
    def fit(k,put=False):
        x=y=h=0
        for q,a,b in R:
            a,b=max(5,a*k)+2*mg,max(5,b*k)+2*mg
            if a>res:return False
            if x+a>res:x=0;y+=h;h=0
            h=max(h,b)
            if y+h>res:return False
            if put:q['uv']=((x+mg)/res,(y+mg)/res,(a-2*mg)/res,(b-2*mg)/res)
            x+=a
        return True
    for _ in range(40):
        k=(lo+hi)/2
        if fit(k):lo=k
        else:hi=k
    fit(lo,True);print('picture: %.0f px a metre at 1 m, %d patches'%(lo,len(R)))
def uvs(q,U,V):
    x,y,w,h=q['uv']
    if q['disc']:return np.stack([x+w*(.5+.5*V*np.cos(U*2*pi)),y+h*(.5+.5*V*np.sin(U*2*pi))],-1)
    a,b=(V,U) if q['turn'] else (U,V);return np.stack([x+w*a,y+h*b],-1)
def build(mo,l,fine=False):
    """one distance of a model: points, triangles, picture places, normals, materials, attributes"""
    vs=[];ts=[];uv=[];mt=[];A=[];B=[];k=0
    for q in mo.q:
        n=q['hi'] if fine else q['lods'][l] if l<len(q['lods']) else None
        if n is None:continue
        U,V,X=grid(q,*n,fine);T=tris(q,X);vs.append(X.reshape(-1,3));ts.append(T+k);uv.append(uvs(q,U,V).reshape(-1,2));mt+=[q['m']]*len(T);k+=X.shape[0]*X.shape[1]
        g=lambda a:np.zeros(U.size) if a is None else np.broadcast_to(a(U,V) if callable(a) else a,U.shape).ravel();A.append(g(q['a1']));B.append(g(q['a2']))
    V=np.concatenate(vs);T=np.concatenate(ts);_,w=np.unique(np.round(V*4000).astype(int),axis=0,return_inverse=True);w=w.ravel();n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);S=np.zeros((w.max()+1,3))
    for c in range(3):np.add.at(S,w[T[:,c]],n)
    Nn=S[w];Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-12;return V,T,np.concatenate(uv),Nn,mt,np.concatenate(A),np.concatenate(B)
def thing(name,V,T,uv,mt,A,B):
    me=mesh(name,V,T);ms=[]
    for m in mt:
        if m not in ms:ms.append(m)
    for m in ms:me.materials.append(m)
    me.polygons.foreach_set('material_index',np.array([ms.index(m) for m in mt],np.int32))
    if uv is not None:l=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',l);me.uv_layers.new(name='uv').data.foreach_set('uv',uv[l].astype(np.float32).ravel())
    for k,a in(('a1',A),('a2',B)):me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',a.astype(np.float32))
    return obj(me)
def weld(o,vox,smooth):
    """all pieces melted into one skin, the attributes taken over from the nearest place"""
    from mathutils.kdtree import KDTree
    me0=o.data;V0=np.empty(len(me0.vertices)*3,np.float32);me0.vertices.foreach_get('co',V0);V0=V0.reshape(-1,3);at0=[np.empty(len(V0),np.float32) for _ in(0,1)];[me0.attributes[k].data.foreach_get('value',a) for k,a in zip(('a1','a2'),at0)]
    q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=vox;q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=smooth
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));m=me0.materials[0];bpy.data.objects.remove(o);me.materials.clear();me.materials.append(m);me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    kd=KDTree(len(V0));[kd.insert(v,i) for i,v in enumerate(V0)];kd.balance();ix=np.array([kd.find(v.co)[1] for v in me.vertices])
    for k,a in zip(('a1','a2'),at0):
        if k in me.attributes:me.attributes.remove(me.attributes[k])
        me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',a[ix])
    return obj(me)
def show(k):
    for q in P.values():q['n'].l.new(q[k].outputs[0],q['o'].inputs[0])
def finish(OUT,SET,RES,DRAFT):
    """layout, baking, files: <OUT>/rg<SET>_mesh.npz and the raw pictures <OUT>/ps/rg<SET>_*.png"""
    t0=time.time();pack(RES);M=[];Z={};os.makedirs(os.path.join(OUT,'ps'),exist_ok=True)
    for i,mo in enumerate(MODELS):
        cnt=[]
        for q in mo.q:q['shut']=mo.vox>0
        for l,sf in enumerate(('','_l','_f')):
            if not any(l<len(q['lods']) and q['lods'][l] for q in mo.q):continue
            V,T,uv,Nn,mt,A,B=build(mo,l);Z['mesh_'+mo.name+sf]=np.concatenate([V[T.ravel()],Nn[T.ravel()],uv[T.ravel()]],1).astype(np.float32);cnt.append(len(T))
            if not l:lo=thing(mo.name,V,T,uv,mt,A,B);size=np.abs(V).max(0).round(2)
        V,T,_,_,mt,A,B=build(mo,0,True);hi=thing(mo.name+'_hi',V,T,None,mt,A,B)
        if mo.vox:hi=weld(hi,mo.vox*(1.6 if DRAFT else 1),4)
        lo.location=hi.location=(i*4,0,0);M.append((mo,hi,lo));print('MODEL',mo.name,'triangles',cnt,'fine',len(hi.data.polygons),'size',size,flush=True)
    np.savez_compressed(os.path.join(OUT,f'rg{SET}_mesh.npz'),**Z);print('grown %.0fs'%(time.time()-t0),flush=True)
    if MESH:return
    c=sc.render;c.engine='CYCLES';cy=sc.cycles;cy.use_denoising=False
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
        for mo,hi,lo in M:
            bpy.ops.object.select_all(action='DESELECT')
            for a in M:
                for o in a[1:]:o.hide_render=o not in(hi,lo)
            kw=dict(type=ty,use_clear=False,margin=0,use_selected_to_active=True,cage_extrusion=getattr(mo,'cage',.012),max_ray_distance=getattr(mo,'cage',.012)*3.5)
            if space:kw['normal_space']=space
            hi.select_set(True);lo.select_set(True);bpy.context.view_layer.objects.active=lo;bpy.ops.object.bake(**kw)
        a=np.empty(RES*RES*4,np.float32);im.pixels.foreach_get(a);D[k]=a.reshape(RES,RES,4).astype(np.float16);print('baked',k,'%.0fs'%(time.time()-t0),flush=True)
    show('pr');bake('nrm','NORMAL',1 if DRAFT else 4,'OBJECT');bake('ao','AO',10 if DRAFT else 64);show('col');bake('col','EMIT',1 if DRAFT else 4);show('misc');bake('misc','EMIT',1 if DRAFT else 4)
    # colours run on past the edges of each patch, so the smaller mip levels don't pick up the empty background
    hit=D['nrm'][...,3]>.5;src=np.arange(RES*RES).reshape(RES,RES);have=hit.copy()
    for _ in range(16):
        for ax,st in((0,1),(0,-1),(1,1),(1,-1)):
            h=np.roll(have,st,ax);q=~have&h;src[q]=np.roll(src,st,ax)[q];have=have|q
    def pic(k,v,lin=False):
        v=v.astype(np.float32);v=v if v.ndim==3 else np.repeat(v[...,None],3,2);v=np.clip(v.reshape(-1,3)[src],0,1);v[~have]=(.5,.5,.5) if k=='nrm' else v[hit].mean(0)
        if lin:v=np.where(v<=.0031308,v*12.92,1.055*np.power(np.maximum(v,1e-6),1/2.4)-.055)
        im=bpy.data.images.new('o_'+k,RES,RES);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([v,np.ones((RES,RES,1),np.float32)],2).astype(np.float32).ravel());im.filepath_raw=os.path.join(OUT,'ps',f'rg{SET}_{k}.png');im.file_format='PNG';im.save()
    n=D['nrm'][...,:3].astype(np.float32)*2-1;ao=D['ao'][...,0];mi=D['misc'][...,:3]
    pic('col',D['col'][...,:3],True);pic('ao',ao);pic('edge',mi[...,0]);pic('top',ss(.45,.9,n[...,2])*ss(.3,.8,ao.astype(np.float32)));pic('nrm',np.stack([n[...,0],n[...,2],-n[...,1]],-1)*.5+.5);pic('misc',mi)
    if not DRAFT:bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,f'rg{SET}.blend'),compress=True)
    print('covered %.0f%%'%(hit.mean()*100),'DONE %.0fs'%(time.time()-t0))
