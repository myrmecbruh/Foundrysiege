# Foundry Siege minerals: field sculpting, hopper crystals, materials, stage. Background Blender only.
import bpy, math, numpy as np, openvdb as vdb
from mathutils import Vector
pi=math.pi
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffffff)/0xffffff
def noise(p,s=0):
    p=np.asarray(p,float);i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f)
    x,y,z=i[...,0],i[...,1],i[...,2];u,v,w=f[...,0],f[...,1],f[...,2]
    L=lambda a,b,t:a+(b-a)*t;c=lambda a,b,d:_h(x+a,y+b,z+d,s)
    return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w)*2-1
def fbm(p,o=3,s=0):
    p=np.asarray(p,float);a=.5;t=0
    for k in range(o):t=t+a*noise(p,s+k);p=p*2.03+7.1;a*=.5
    return t
ln=lambda p:np.sqrt((p*p).sum(-1))
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
smax=lambda a,b,k:-smin(-a,-b,k)
sph=lambda p,c,r:ln(p-np.array(c,float))-r
def ell(p,c,r):
    q=(p-np.array(c,float))/np.array(r,float);return (ln(q)-1)*min(r)
def cap(p,a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return ln(p-a-t[...,None]*d)-(ra+(rb-ra)*t)
def rz(p,a):
    c,s=math.cos(a),math.sin(a);return np.stack([p[...,0]*c+p[...,1]*s,-p[...,0]*s+p[...,1]*c,p[...,2]],-1)
def setattr_k(me,k):
    a=me.attributes.new('k','FLOAT','POINT');a.data.foreach_set('value',np.clip(np.asarray(k,np.float32),0,1))
def obj(nm,v,faces,k,mat,loc=(0,0,0),smooth=True):
    me=bpy.data.meshes.new(nm);me.from_pydata(np.asarray(v).tolist(),[],faces);me.update()
    setattr_k(me,k if not np.isscalar(k) else np.full(len(me.vertices),k));me.materials.append(mat)
    o=bpy.data.objects.new(nm,me);o.location=loc;bpy.context.scene.collection.objects.link(o)
    import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),smooth));return o
def field(nm,F,K,mat,lo,hi,h=.025,loc=(0,0,0),whole=False):
    """F(p)->signed distance, K(p)->accent 0..1 at the surface points."""
    ax=[np.arange(a,b+h,h) for a,b in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    D=np.empty(P.shape[:3],np.float32)
    for i in range(0,len(P),16):D[i:i+16]=F(P[i:i+16])
    D=np.clip(D,-4*h,4*h)
    D[[0,-1]]=4*h;D[:,[0,-1]]=4*h;D[:,:,[0,-1]]=4*h
    g=vdb.FloatGrid(4*h);g.copyFromArray(D);v,t,q=g.convertToPolygons(0.,0.)
    v=v*h+np.array(lo);o=obj(nm,v,[tuple(x) for x in t]+[tuple(x) for x in q],K(v),mat,loc)
    if whole:  # drop loose crumbs
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data);left=set(bm.verts);best=[]
        while left:
            st=[left.pop()];c=[]
            while st:
                a=st.pop();c.append(a)
                for e in a.link_edges:
                    b=e.other_vert(a)
                    if b in left:left.remove(b);st.append(b)
            if len(c)<3000:best+=c
        bmesh.ops.delete(bm,geom=best,context='VERTS');bm.to_mesh(o.data);bm.free()
    return o
def hopper(nm,sz,mat,levels=5,q=.13,d=.1,n=4,loc=(0,0,0),rot=(0,0,0),twist=0.,bev=.012,open_=1):
    """Box (half sizes sz) whose every face steps inward like a frozen square whirlpool."""
    V=[];Fc=[];K=[];sx,sy,sz_=sz
    for ax in range(3):
        for sg in(1,-1):
            e=np.eye(3);N=e[ax]*sg;U=e[(ax+1)%3];W=e[(ax+2)%3]*sg;hn=sz[ax];hu=sz[(ax+1)%3];hw=sz[(ax+2)%3];m=min(sz)
            def ring(s,dep,k,a=0.):
                b=len(V);ca,sa=math.cos(a),math.sin(a);off=m*s*1.0
                for u,w in((-1,-1),(1,-1),(1,1),(-1,1)):
                    uu=u*(hu-off);ww=w*(hw-off);uu,ww=uu*ca-ww*sa,uu*sa+ww*ca
                    V.append(N*(hn-dep)+U*uu+W*ww);K.append(k)
                return b
            prev=ring(0,0,0)
            for l in range(levels):
                kk=(l+1)/levels;a=twist*(l+1);i=ring(q*(l+1),d*m*l,kk*.8,a);j=ring(q*(l+1),d*m*(l+1),kk,a)
                for A,B in((prev,i),(i,j)):
                    for c in range(4):Fc.append((A+c,A+(c+1)%4,B+(c+1)%4,B+c))
                prev=j
            Fc.append((prev,prev+1,prev+2,prev+3))
    o=obj(nm,V,Fc,K,mat,loc,False);import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    o.rotation_euler=rot
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2;b.limit_method='ANGLE'
    return o
def prism(n,r,z0,z1,a,c=(0,0),taper=1.):
    V=[(c[0]+r*math.cos(a+2*pi*i/n),c[1]+r*math.sin(a+2*pi*i/n),z0) for i in range(n)]+[(c[0]+r*taper*math.cos(a+2*pi*i/n),c[1]+r*taper*math.sin(a+2*pi*i/n),z1) for i in range(n)]
    return V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
def bevel(o,w=.012,s=2):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=s;b.limit_method='ANGLE';return o
# ---------- materials ----------
def lin(h):
    h=h.lstrip('#');f=lambda x:x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(nm,base,acc,rough=.45,metal=.6,bump=.25,scale=7.,edge=.35,film=0.,dark=.35,grow=None,stri=0.,cv=.75):
    """base colour, accent colour where the k attribute is high, worn bright edges, grime in hollows."""
    m=bpy.data.materials.new(nm)
    if not m.node_tree:m.use_nodes=True
    T=m.node_tree;T.nodes.clear();N=T.nodes.new;L=T.links.new
    def math_(op,a,b=0.,c=0.):
        n=N('ShaderNodeMath');n.operation=op
        for i,x in enumerate((a,b,c)):
            if hasattr(x,'is_output'):L(x,n.inputs[i])
            else:n.inputs[i].default_value=x
        return n.outputs[0]
    def mix(f,a,b,bt='MIX'):
        n=N('ShaderNodeMix');n.data_type='RGBA';n.blend_type=bt;n.clamp_factor=True
        for i,x in((0,f),(6,a),(7,b)):
            if hasattr(x,'is_output'):L(x,n.inputs[i])
            else:n.inputs[i].default_value=x
        return n.outputs[2]
    def rng(x,a,b):
        n=N('ShaderNodeMapRange');L(x,n.inputs[0]);n.inputs[1].default_value=a;n.inputs[2].default_value=b;return n.outputs[0]
    g=N('ShaderNodeNewGeometry');tc=N('ShaderNodeTexCoord').outputs['Object']
    def nz(s,d=6):
        n=N('ShaderNodeTexNoise');L(tc,n.inputs['Vector']);n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;return n.outputs[0]
    a=N('ShaderNodeAttribute');a.attribute_name='k';big=nz(scale*.35);fine=nz(scale*4,8)
    k=rng(math_('ADD',a.outputs['Fac'],math_('MULTIPLY',math_('SUBTRACT',big,.5),.7)),.3,.75)
    c=mix(k,lin(base),lin(acc));c=mix(1.,c,mix(big,(.55,.55,.55,1),(1.35,1.35,1.35,1)),'MULTIPLY')
    pt=g.outputs['Pointiness'];c=mix(math_('MULTIPLY',rng(pt,.5,.44),1-dark),c,(.01,.01,.013,1))
    hi=tuple(min(1,x*2.2+.06) for x in lin(base)[:3])+(1,);c=mix(math_('MULTIPLY',rng(pt,.52,.60),edge),c,hi)
    hgt=math_('ADD',math_('MULTIPLY',fine,.3),math_('MULTIPLY',nz(scale),.7));gm=None
    if grow:  # same rule as the game's shader: patch noise x faces pointing down, set by the moss sliders
        tones,ma,mf,ms,kk=grow;sp=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],sp.inputs[0]);cb=N('ShaderNodeCombineXYZ')
        for q in(0,1):L(math_('MULTIPLY',sp.outputs[q],ms),cb.inputs[q])
        cb.inputs[2].default_value=3.;tn=N('ShaderNodeTexNoise');L(cb.outputs[0],tn.inputs['Vector']);tn.inputs['Scale'].default_value=1.;tn.inputs['Detail'].default_value=2.;tn.inputs['Lacunarity'].default_value=2.3
        def ss(x,a,b):
            n=N('ShaderNodeMapRange');n.interpolation_type='SMOOTHSTEP';L(x,n.inputs[0]);n.inputs[1].default_value=a;n.inputs[2].default_value=b;return n.outputs[0]
        ns=N('ShaderNodeSeparateXYZ');L(g.outputs['Normal'],ns.inputs[0]);down=math_('SUBTRACT',1.,ss(ns.outputs[2],mf-.3,mf+.3))
        if kk:down=math_('MAXIMUM',down,math_('MULTIPLY',a.outputs['Fac'],kk))
        th=.8+(.15-.8)*ma;tp=math_('ADD',tn.outputs[0],math_('MULTIPLY',math_('SUBTRACT',fine,.5),.16));ao=N('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.3;ao.samples=6;cav=math_('SUBTRACT',1.,ao.outputs['AO']);tp=math_('ADD',tp,math_('MULTIPLY',cav,.28));down=math_('MAXIMUM',down,math_('MULTIPLY',cav,cv))
        gm=math_('MULTIPLY',math_('MULTIPLY',down,1.3),ss(tp,th,th+.17));n=N('ShaderNodeClamp');L(gm,n.inputs[0]);gm=n.outputs[0]
        if ma<=.001:gm=math_('MULTIPLY',gm,0.)
        mott=nz(scale*2.2,5);rp=N('ShaderNodeValToRGB');L(math_('ADD',math_('MULTIPLY',mott,.75),math_('MULTIPLY',gm,.25)),rp.inputs[0]);el=rp.color_ramp.elements
        while len(el)<len(tones):el.new(.5)
        for q,t_ in enumerate(tones):el[q].position=.36+.36*q/(len(tones)-1);el[q].color=lin(t_)
        c=mix(gm,c,rp.outputs[0])
        hgt=math_('ADD',hgt,math_('MULTIPLY',gm,math_('ADD',.5,math_('MULTIPLY',nz(scale*9,3),1.1))))
    if stri:
        vm=N('ShaderNodeVectorMath');vm.operation='MULTIPLY';L(tc,vm.inputs[0]);vm.inputs[1].default_value=(.6,.6,stri);sn=N('ShaderNodeTexNoise');L(vm.outputs[0],sn.inputs['Vector']);sn.inputs['Scale'].default_value=1.;sn.inputs['Detail'].default_value=3.
        hgt=math_('ADD',math_('MULTIPLY',hgt,.6),math_('MULTIPLY',sn.outputs[0],.9))
    b=N('ShaderNodeBump');L(hgt,b.inputs['Height']);b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.06
    p=N('ShaderNodeBsdfPrincipled');L(c,p.inputs['Base Color']);L(b.outputs[0],p.inputs['Normal']);p.inputs['Metallic'].default_value=metal
    if gm is not None:L(math_('MULTIPLY',metal,math_('SUBTRACT',1.,gm)),p.inputs['Metallic'])
    ro=math_('ADD',rough-.12,math_('MULTIPLY',fine,.25))
    if gm is not None:ro=math_('ADD',ro,math_('MULTIPLY',gm,math_('SUBTRACT',.92,ro)))
    L(ro,p.inputs['Roughness'])
    if film:p.inputs['Thin Film Thickness'].default_value=film;p.inputs['Thin Film IOR'].default_value=1.6
    o=N('ShaderNodeOutputMaterial');L(p.outputs[0],o.inputs[0]);return m
def mats():
    return dict(io=mat('iron','#8f9fb4','#39406f',.36,.75,.2,6),co=mat('copper','#b0684a','#2f9a86',.42,.6,.22,6),
                coal=mat('coal','#17171c','#2a2a3a',.34,.0,.3,8,edge=.25),st=mat('stone','#7b7480','#564e66',.8,0.,.5,5,edge=.3))
# ---------- stage ----------
def stage(seed=3,keep=()):
    s=bpy.context.scene;R=np.random.default_rng(seed)
    w=bpy.data.worlds.new('w');s.world=w
    if not w.node_tree:w.use_nodes=True
    T=w.node_tree;T.nodes.clear();N=T.nodes.new
    g=N('ShaderNodeTexCoord');sx=N('ShaderNodeSeparateXYZ');T.links.new(g.outputs['Generated'],sx.inputs[0]);r=N('ShaderNodeValToRGB');T.links.new(sx.outputs[2],r.inputs[0])
    e=r.color_ramp.elements;e[0].position=0;e[0].color=lin('#b08fa6');e[1].position=.6;e[1].color=lin('#2c2f5c');x=e.new(.16);x.color=lin('#6f6a9c')
    b=N('ShaderNodeBackground');T.links.new(r.outputs[0],b.inputs[0]);b.inputs[1].default_value=.75;o=N('ShaderNodeOutputWorld');T.links.new(b.outputs[0],o.inputs[0])
    l=bpy.data.lights.new('sun','SUN');l.energy=4.2;l.angle=.03;l.color=(1,.83,.66);q=bpy.data.objects.new('sun',l);q.rotation_euler=Vector((-.75,-.6,.62)).to_track_quat('Z','Y').to_euler();s.collection.objects.link(q)
    # soil
    n=260;xs=np.linspace(-26,26,n);ys=np.linspace(-9,42,n);X,Y=np.meshgrid(xs,ys,indexing='ij');Z=fbm(np.stack([X*.6,Y*.6,X*0],-1),4,9)*.12-.03
    i=np.arange(n-1)[:,None]*n+np.arange(n-1)[None];f=np.stack([i,i+n,i+n+1,i+1],-1).reshape(-1,4)
    soil=mat('soil','#3a3640','#2a2c38',.95,0.,.6,3,edge=0.);obj('soil',np.stack([X,Y,Z],-1).reshape(-1,3),f.tolist(),0.,soil)
    # glass needles (alien cover) kept clear of the deposits
    m=9000;x=R.uniform(-16,16,m);y=R.uniform(-4,30,m);keepm=fbm(np.stack([x/3,y/3,x*0],-1),3,5)>-.02
    for cx,cy,cr in keep:keepm&=np.hypot(x-cx,y-cy)>cr
    x,y=x[keepm],y[keepm];V=[];F=[]
    for a,c in zip(x,y):
        h=R.uniform(.15,.55);t=R.uniform(0,6.28);w_=.012+h*.02;lx,ly=R.normal(0,.1,2)*h;b0=len(V)
        for j in range(3):V.append((a+w_*math.cos(t+j*2.094),c+w_*math.sin(t+j*2.094),-.05))
        V.append((a+lx,c+ly,h));F+=[(b0,b0+1,b0+3),(b0+1,b0+2,b0+3),(b0+2,b0,b0+3)]
    gm=bpy.data.materials.new('glass');gm.use_nodes=True;p=next(z for z in gm.node_tree.nodes if z.type=='BSDF_PRINCIPLED');p.inputs['Base Color'].default_value=lin('#8fb7b4');p.inputs['Roughness'].default_value=.15;p.inputs['Transmission Weight'].default_value=.6
    obj('needles',V,F,0.,gm,smooth=False)
def drill(loc,rot=.4):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='Z:/Claude_playground/foundry-siege-models/battletech_textured/glb/drillB.glb')
    for o in set(bpy.data.objects)-old:
        if o.parent is None:
            o.rotation_mode='XYZ';o.location=loc;o.rotation_euler[2]=rot
def render(path,eye,look,w=1800,h=760,fov=50,spp=96):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.angle=math.radians(fov);o=bpy.data.objects.new('c',c);s.collection.objects.link(o)
    o.location=eye;o.rotation_euler=(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler();s.camera=o;s.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
    for d in p.devices:d.use=d.type=='OPTIX'
    s.cycles.device='GPU';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    s.view_settings.exposure=.6;s.render.resolution_x=w;s.render.resolution_y=h;s.render.image_settings.file_format='PNG';s.render.filepath=path;bpy.ops.render.render(write_still=True)
