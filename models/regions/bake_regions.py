# Foundry Siege region landmarks, step 1 (Blender): the giant things of each region, modelled, reduced, unwrapped and baked.
# blender -b --factory-startup --python bake_regions.py -- <work folder> 6 [picture size, 2048] [draft]
#   6 columns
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
# 1 Parasol Reef: grow_reef.py (v2.05)
# 2 Giants' Rest: grow_giants.py (v2.06)
# 3 Glass Surf: grow_surf.py (v2.11)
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
