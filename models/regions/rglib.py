# Foundry Siege regions: shared helpers for bake_regions.py (noise, meshes from numpy grids, short ways to write shader nodes)
import bpy,math,numpy as np
from mathutils import Vector,Matrix,Euler
col=None   # set by bake_regions.py: the scene's collection
# ---------- noise ----------
def _h(i,j,k,s):
    n=(i.astype(np.uint32)*np.uint32(374761393)+j.astype(np.uint32)*np.uint32(668265263)+k.astype(np.uint32)*np.uint32(2147483647)+np.uint32(s*1274126177&0xffffffff))
    n=(n^(n>>np.uint32(13)))*np.uint32(1274126177); n=(n^(n>>np.uint32(15)))*np.uint32(2246822519); n^=n>>np.uint32(13)
    return n.astype(np.float64)/4294967295.
def vn(x,y,z=0.,s=0):
    x,y,z=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float),np.asarray(z,float))
    i,j,k=[np.floor(a).astype(np.int64) for a in(x,y,z)]
    f=[a-b for a,b in((x,i),(y,j),(z,k))]; u,v,w=[t*t*t*(t*(t*6-15)+10) for t in f]
    r=0
    for a in(0,1):
        for b in(0,1):
            for c in((0,1) if np.any(f[2]) else (0,)):
                r=r+_h(i+a,j+b,k+c,s)*(u if a else 1-u)*(v if b else 1-v)*(w if c else 1-w)
    return r
def fbm(x,y,z=0.,o=5,s=0,g=.5):
    r=0;a=1;t=0
    for n in range(o): r=r+a*vn(np.asarray(x)*2**n+17.3*n,np.asarray(y)*2**n-9.1*n,np.asarray(z)*2**n,s+n);t+=a;a*=g
    return r/t*2-1
def ridge(x,y,z=0.,o=4,s=0): 
    r=0;a=1;t=0
    for n in range(o): r=r+a*(1-abs(2*vn(np.asarray(x)*2**n,np.asarray(y)*2**n,np.asarray(z)*2**n,s+n)-1));t+=a;a*=.5
    return r/t
def ss(a,b,v): v=np.clip((v-a)/(b-a),0,1); return v*v*(3-2*v)
def cliff(d,w=2.2):
    """d = metres past the cliff foot (rough); 0..1 rise with buttresses"""
    return ss(0,w,d)
# ---------- meshes ----------
def mesh(name,v,f,mat=None,smooth=True,loc=None):
    m=bpy.data.meshes.new(name); v=np.asarray(v,np.float32); f=np.asarray(f,np.int32)
    m.vertices.add(len(v)); m.vertices.foreach_set('co',v.ravel())
    n=f.shape[1]; m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,n,dtype=np.int32))
    m.update(calc_edges=True); m.validate()
    m.polygons.foreach_set('use_smooth',np.full(len(m.polygons),smooth))
    if mat: m.materials.append(mat)
    return m
def obj(m,loc=(0,0,0),rot=(0,0,0),s=1.):
    o=bpy.data.objects.new(m.name,m); o.location=loc; o.rotation_euler=rot; o.scale=(s,s,s) if np.isscalar(s) else s; bpy.context.scene.collection.objects.link(o); return o
def grid_faces(nu,nv,cu=False,cv=False):
    i,j=np.meshgrid(np.arange(nu if cu else nu-1),np.arange(nv if cv else nv-1),indexing='ij')
    a=i*nv+j; b=((i+1)%nu)*nv+j; c=((i+1)%nu)*nv+(j+1)%nv; d=i*nv+(j+1)%nv
    return np.stack([a,b,c,d],-1).reshape(-1,4)
def surf(name,P,mat,cu=False,cv=False,smooth=True):
    nu,nv=P.shape[:2]; return mesh(name,P.reshape(-1,3),grid_faces(nu,nv,cu,cv),mat,smooth)
def normals(P,cu=False,cv=False):
    def d(P,ax,c): return (np.roll(P,-1,ax)-np.roll(P,1,ax)) if c else np.gradient(P,axis=ax)
    n=np.cross(d(P,0,cu),d(P,1,cv)); return n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9)
def tube(path,rad,ns=24,prof=None):
    """path (n,3), rad (n,) -> P (n,ns,3)"""
    path=np.asarray(path,float); t=np.gradient(path,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9
    up=np.array([.13,.21,1.]) if abs(t[0][2])<.9 else np.array([1.,.1,0])
    U=np.zeros_like(t); u=np.cross(t[0],up)
    for i in range(len(t)): u=u-t[i]*u.dot(t[i]); u/=np.linalg.norm(u)+1e-9; U[i]=u
    V=np.cross(t,U); a=np.linspace(0,2*np.pi,ns,endpoint=False); r=np.asarray(rad)[:,None]*(prof(a)[None] if prof else 1)
    return path[:,None]+U[:,None]*(np.cos(a)[None]*r)[...,None]+V[:,None]*(np.sin(a)[None]*r)[...,None]
# ---------- materials ----------
class N:
    def __init__(s,m): s.t=m.node_tree; s.n=s.t.nodes; s.l=s.t.links
    def a(s,ty,inp={},**k):
        o=s.n.new('ShaderNode'+ty)
        for a,b in k.items(): setattr(o,a,b)
        for a,b in inp.items():
            i=o.inputs[a]
            if hasattr(b,'is_output'): s.l.new(b,i)
            elif hasattr(b,'outputs'): s.l.new(b.outputs[0],i)
            else: i.default_value=b if not(isinstance(b,tuple) and len(b)==3 and i.type=='RGBA') else (*b,1)
        return o
    def m(s,op,a,b=0.,c=0.): return s.a('Math',{0:a,1:b,2:c},operation=op).outputs[0]
    def sm(s,a,b,v): return s.a('MapRange',{'Value':v,'From Min':a,'From Max':b},interpolation_type='SMOOTHSTEP').outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        o=s.n.new('ShaderNodeMix'); o.data_type='RGBA'; o.blend_type=blend
        for i,v in((0,f),(6,a),(7,b)):
            k=o.inputs[i]
            if hasattr(v,'is_output'): s.l.new(v,k)
            else: k.default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 else v
        return o.outputs[2]
    def noise(s,sc,det=6,vec=None,dist=0.,rough=.55):
        i={'Scale':sc,'Detail':det,'Distortion':dist,'Roughness':rough}
        i['Vector']=vec if vec is not None else s.pos(); return s.a('TexNoise',i).outputs[0]
    def pos(s):
        if not hasattr(s,'_p'): s._p=s.a('TexCoord')
        return s._p.outputs['Object']
    def nz(s): return s.a('SeparateXYZ',{0:s.a('NewGeometry').outputs['Normal']}).outputs[2]
    def z(s): return s.a('SeparateXYZ',{0:s.pos()}).outputs[2]
