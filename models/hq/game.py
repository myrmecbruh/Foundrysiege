# The Anvil and the Hammer (Anvil: look B, picked by the user on Dec 25; Hammer: round3.py, after the user's picture of Dec 26) as game models: fewer corners, half of each kept (the game mirrors it), one picture per set.
# python3 game.py <work folder> anvil|hammer [count]   -> <work>/<set>/bake/*.npy, meshes.npz, ps/in_*.png for hq_ps.jsx (Photoshop), <set>.blend. Then hq_pack.py.
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE+'/options')
import numpy as np
import round2,round3
from round3 import *
import gear
WORK,SET=sys.argv[1].rstrip('/')+'/',sys.argv[2];D=WORK+SET+'/';RES=2048
for d in('bake','ps'):os.makedirs(D+d,exist_ok=True)
AT={n:(40+6*i,8,0) for i,n in enumerate(gear.LEGS)} # the legs' parts stand apart while they are baked, and are moved back to their pivots
class Lite(Ship):
    """the same shapes with the corners the game can afford"""
    def add(s,bm,mat,bev=.05,smooth=False,**k):
        q=[v.co for v in bm.verts];z=sorted(max(p[i] for p in q)-min(p[i] for p in q) for i in range(3))
        if z[2]<.5 or z[1]<.22 or smooth and z[1]<1.6 or bev<.026:bev=0
        k['seg']=1;R=super().add(bm,mat,bev=min(bev,.05),smooth=smooth,**k);f=sys._getframe(1);f=f if f.f_code.co_name!='tube' else f.f_back
        for o in R:o['by']=f.f_code.co_name+':'+str(f.f_back.f_lineno)
        return R
    def lathe(s,prof,o,d,mat='main',n=32,**k):
        r=max(p[0] for p in prof);m=5 if r<.1 else 7 if r<.16 else 9 if r<.3 else 12 if r<.6 else 18 if r<1.4 else 28 if r<2.5 else 44
        if k.get('smooth',True) and len(prof)>9 and r<3:prof=prof[:1]+prof[1:-1:2]+prof[-1:]
        k['bev']=0;return super().lathe(prof,o,d,mat,n=min(n,m),**k)
    def rivets(s,a,b,step=.32,r=.045,mat='metal',**k):
        a,b=V(a),V(b);n=max(1,int((b-a).length/max(step,.42)));u=(b-a).normalized();bm=bmesh.new()
        for i in range(n+1):bmesh.ops.create_cone(bm,cap_ends=False,segments=4,radius1=r*1.3,radius2=0,depth=r*1.2,matrix=M.Translation(a.lerp(b,i/n)+V((0,.5*r*(1 if a.y>0 else -1),0)))@V((0,1 if a.y>0 else -1,0)).to_track_quat('Z','Y').to_matrix().to_4x4())
        s.add(bm,mat,bev=0,**k)
    def skin(s,f,u,v,mat='main',t=.09,n=(8,8),gap=.0,keep=False,**k):
        N=n if keep else (max(1,min(n[0],3)),max(1,min(n[1],2)));bm=bmesh.new();G=[[[bm.verts.new(f(u[0]+(u[1]-u[0])*i/N[0],v[0]+(v[1]-v[0])*j/N[1],h)) for j in range(N[1]+1)] for i in range(N[0]+1)] for h in(-.02,t)];I,O=G
        for i in range(N[0]):
            for j in range(N[1]):bm.faces.new((O[i][j],O[i+1][j],O[i+1][j+1],O[i][j+1]))
            for j in(0,N[1]):bm.faces.new((I[i][j],I[i+1][j],O[i+1][j],O[i][j]))
        for j in range(N[1]):
            for i in(0,N[0]):bm.faces.new((I[i][j],O[i][j],O[i][j+1],I[i][j+1]))
        k.pop('bev',0);return s.add(bm,mat,bev=0,smooth=True,**k)
    def tube(s,path,r,mat='dark',n=12,**k):return super().tube(path,r,mat,n=min(n,7),**k)
    def hose(s,path,r=.2,mat='metal',**k):
        P=[V(p) for p in path];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];C=[]
        for i in range(1,len(P)-2):
            p0,p1,p2,p3=P[i-1:i+3];n=max(3,int((p2-p1).length/.17))
            for j in range(n):t=j/n;C.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
        C.append(P[-2]);s.tube(C,[r*(1 if i%2 else .84) for i in range(len(C))],mat,n=7,**k)
round2.fire=round3.fire=lambda *a,**k:None # the game draws the fire
m=scene();skins(m);m['flame']=flame();paint(m,**COAT2['B'])
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
s=Lite(m);OBS=[]
if SET=='anvil':B2(s,False);s.carve()
else:
    s.mats=coat3(m);s.gear='B';s.lean=True;gear.wells(s);gear.gearHull(s);H3(s)
    for n in gear.DOORS:s.part=n;gear.doorPart(s,n[2],1 if n[3]=='o' else -1)
    gear.legParts(s,lambda n:AT[n]);s.part='';finish(s)
TOP=[(sum(len(p.vertices)-2 for p in o.data.polygons),o.get('by','?')) for o in s.objs] if 'count' in sys.argv else []
def half(objs,name):
    """one mesh of the y>0 side"""
    bm=bmesh.new();mats=[]
    for o in objs:
        me=o.data
        if not len(me.vertices) or max(v.co.y for v in me.vertices)<=.002:continue
        me=me.copy();remap=[]
        for q in me.materials:
            if q not in mats:mats.append(q)
            remap.append(mats.index(q))
        for p in me.polygons:p.material_index=remap[p.material_index]
        bm.from_mesh(me)
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(0,-1,0),clear_outer=True);bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_area()<1e-7],context='FACES')
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();[me.materials.append(q) for q in mats];o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(34));return o
OBS.append(half([o for o in s.objs if not o.get('part')],'anvil' if SET=='anvil' else 'hammer'))
if SET=='hammer':OBS+=[half([o for o in s.objs if o.get('part')==n],n) for n in['podf','podr']+gear.DOORS+gear.LEGS] # the swivelling thruster boxes, the landing gear
for o in s.objs:bpy.data.objects.remove(o)
if SET=='anvil':
    want=['door','doorlow','intake']
    with bpy.data.libraries.load(HQ+'/hq_game.blend') as (a,b):b.objects=want
    for o in b.objects:
        n=o.name.split('.')[0];me=o.data.copy();o.data=me;o.matrix_world=M.Identity(4) if n!='intake' else o.matrix_world;bpy.context.scene.collection.objects.link(o)
        for sl in o.material_slots:sl.material=m.get(sl.material.name.split('.')[0],sl.material)
        for u in list(me.uv_layers):me.uv_layers.remove(u)
        # shapes stay where the game expects them: doors round their own middle, the intake round the hood's inner end
        bmm=bmesh.new();bmm.from_mesh(me);bmesh.ops.triangulate(bmm,faces=bmm.faces[:]);bmm.to_mesh(me);bmm.free();print('RES part',n,[round(min(v.co[i] for v in me.vertices),2) for i in range(3)],[round(max(v.co[i] for v in me.vertices),2) for i in range(3)],[round(x,2) for x in o.matrix_world.translation]);o.name=n;OBS.append(o)
if 'count' in sys.argv:
    import collections;C=collections.Counter()
    for q,nn in TOP:C[nn]+=q
    print('RES by shape',C.most_common(14))
print('RES tris',{o.name:len(o.data.polygons) for o in OBS},flush=True)
if 'count' in sys.argv:
    sys.exit()
scn=bpy.context.scene
for o in OBS:o.data.uv_layers.new(name='uv')
def sel():
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in OBS];bpy.context.view_layer.objects.active=OBS[0]
sel();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(55),island_margin=0,area_weight=.3);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale() if SET=='anvil' else None;bpy.ops.uv.pack_islands(rotate=True,margin=.0011,margin_method='FRACTION' if SET=='anvil' else 'ADD',shape_method='CONCAVE' if SET=='anvil' else 'AABB');bpy.ops.object.mode_set(mode='OBJECT')
out={}
def fill():
    tot=0
    for o in OBS:
        u=o.data.uv_layers['uv'].data;U=np.array([q.uv[:] for q in u]).reshape(-1,3,2);a,b=U[:,1]-U[:,0],U[:,2]-U[:,0];tot+=np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0]).sum()/2
    return tot
print('RES picture filled',round(float(fill()),3),flush=True)
if 'uv' in sys.argv:sys.exit()
for o in OBS:
    me=o.data;cn=me.corner_normals;uv=me.uv_layers['uv'].data;out[o.name]=np.array([(*me.vertices[me.loops[l].vertex_index].co,*cn[l].vector,*uv[l].uv) for p in me.polygons for l in p.loop_indices],np.float32)
for n in gear.LEGS:
    if n in out:out[n][:,:3]-=np.array(AT[n],np.float32)
if SET=='hammer':print('RES hinges',{k:{n:[[round(c,3) for c in p] for p in P] for n,P in gear.hinge(k).items()} for k in'fr'},gear.CORN,flush=True)
np.savez(D+'bake/meshes.npz',**out)
if 'mesh' in sys.argv:sys.exit()
# ---- bake; the whole ship shades itself, so its other half stands beside it ----
mate=OBS[0].copy();mate.matrix_world=M.Scale(-1,4,V((0,1,0)));scn.collection.objects.link(mate)
for i,o in enumerate(OBS[1:] if SET=='anvil' else []):o.matrix_world=M.Translation((60+30*i,0,0))
scn.render.engine='CYCLES';scn.cycles.device='CPU';scn.cycles.use_denoising=False;scn.world=scn.world or bpy.data.worlds.new('w');scn.world.light_settings.distance=1.6;used={q for o in OBS for q in o.data.materials if q}
for q in used:print('RES mat',q.name,[n.type for n in q.node_tree.nodes if n.type.startswith('BSDF') or n.type=='EMISSION'],flush=True)
def bake(nm,ty,spp):
    im=bpy.data.images.new(nm,RES,RES,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color'
    for q in used:
        n=q.node_tree.nodes.get('BAKE') or q.node_tree.nodes.new('ShaderNodeTexImage');n.name='BAKE';n.image=im;q.node_tree.nodes.active=n
    sel();scn.cycles.samples=spp;bpy.ops.object.bake(type=ty,margin=6,use_clear=False);Q=np.empty(RES*RES*4,np.float32);im.pixels.foreach_get(Q);Q=Q.reshape(RES,RES,4)[...,:3].copy();np.save(D+'bake/'+nm+'.npy',Q.astype(np.float16));bpy.data.images.remove(im);print('RES baked',nm,flush=True);return Q
R={'normal':bake('normal','NORMAL',8)}
# shade from plain grey stand-ins: the bevel in the paint would be worked out for every ray
plain=bpy.data.materials.new('plain');plain.use_nodes=True;kept=[(o,[q for q in o.data.materials]) for o in OBS];was=used
for o in OBS:
    for i in range(len(o.data.materials)):o.data.materials[i]=plain
mate.data=OBS[0].data;used={plain};R['ao']=bake('ao','AO',40);used=was
for o,L in kept:
    for i,q in enumerate(L):o.data.materials[i]=q
def surf(q):
    nt=q.node_tree;return next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
for what,sk,spp in(('col','Base Color',12),('rough','Roughness',6),('metal','Metallic',4),('glow',None,2)):
    for q in used:
        nt=q.node_tree;o=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL');p=surf(q);e=nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission');e.name='EM';e.inputs[1].default_value=1
        for l in list(e.inputs[0].links):nt.links.remove(l)
        lit=q.name.split('.')[0] in('glow','green','jet')
        if sk is None:e.inputs[0].default_value=(1,1,1,1) if lit else (0,0,0,1)
        elif p is None:e.inputs[0].default_value=((.9,.8,.6,1) if what=='col' else (.4,.4,.4,1))
        elif p.inputs[sk].links:nt.links.new(p.inputs[sk].links[0].from_socket,e.inputs[0])
        else:
            x=p.inputs[sk].default_value
            if what=='col' and lit and max(p.inputs['Emission Color'].default_value[:3])>0:x=p.inputs['Emission Color'].default_value
            e.inputs[0].default_value=tuple(x) if what=='col' else (x,x,x,1)
        nt.links.new(e.outputs[0],o.inputs[0])
    R[what]=bake(what,'EMIT',spp)
g=R['normal'];dx=np.abs(np.roll(g,1,1)-g).sum(2)+np.abs(np.roll(g,1,0)-g).sum(2);R['edge']=np.repeat(np.clip((dx-.14)*1.5,0,1)[...,None],3,2)*(R['ao']**2)
sr=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055);scn.view_settings.view_transform='Raw'
for k in('col','ao','edge','rough'):
    X=np.clip(sr(np.clip(R[k],0,1)) if k=='col' else R[k],0,1).astype(np.float32);im=bpy.data.images.new('x',RES,RES,alpha=False);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([X,np.ones((RES,RES,1),np.float32)],2).ravel());im.filepath_raw=D+f'ps/in_{k}.png';im.file_format='PNG';im.save()
print('RES done',flush=True)
