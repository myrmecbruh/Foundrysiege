
import bpy,bmesh,random,math,sys
from mathutils import Vector,Matrix,noise
G=r"Z:\Claude_playground\foundry-siege-models\battletech_textured\glb"
OUT=r"Z:\Claude_playground\foundry-siege-models\wrecks"
MOD=sys.argv[-1] if len(sys.argv)>1 and not sys.argv[-1].endswith('.py') else 'furnaceA'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def load(x):
    bpy.ops.import_scene.gltf(filepath=G+"\\"+MOD+".glb")
    ob=[o for o in bpy.context.selected_objects if o.type=='MESH'][0]
    ob.location.x=x;return ob
def damage_mat(ob,soot,ember,heat):
    m=ob.data.materials[0].copy();ob.data.materials[0]=m;nt=m.node_tree;N=nt.nodes;L=nt.links
    bs=[n for n in N if n.type=='BSDF_PRINCIPLED'][0];col=[n for n in N if n.type=='TEX_IMAGE' and '_color' in n.image.name][0]
    for n in N:
        if n.type=='TEX_IMAGE' and '_glow' in n.image.name:
            for l in list(n.outputs[0].links):nt.links.remove(l)
    bs.inputs['Emission Strength'].default_value=0
    gl=[n for n in N if n.type=='TEX_IMAGE' and '_glow' in n.image.name]
    tc=N.new('ShaderNodeTexCoord');
    def nz(scale,det,rough):
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=det;t.inputs['Roughness'].default_value=rough;L.new(tc.outputs['Object'],t.inputs['Vector']);return t
    n1=nz(2.2,8,.65);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.62-soot*.45;cr.color_ramp.elements[1].position=.74-soot*.45;L.new(n1.outputs['Fac'],cr.inputs['Fac'])
    # heat tint on bare steel: straw/blue/violet bands
    n2=nz(1.3,3,.5);ht=N.new('ShaderNodeValToRGB');e=ht.color_ramp.elements;e[0].color=(.55,.4,.2,1);e[1].color=(.2,.25,.5,1);ht.color_ramp.elements.new(.5).color=(.35,.18,.4,1);L.new(n2.outputs['Fac'],ht.inputs['Fac'])
    mh=N.new('ShaderNodeMix');mh.data_type='RGBA';mh.blend_type='MULTIPLY';mh.inputs['Factor'].default_value=heat;L.new(col.outputs['Color'],mh.inputs[6]);L.new(ht.outputs['Color'],mh.inputs[7])
    ms=N.new('ShaderNodeMix');ms.data_type='RGBA';L.new(cr.outputs['Color'],ms.inputs['Factor']);L.new(mh.outputs[2],ms.inputs[6]);ms.inputs[7].default_value=(.018,.016,.015,1)
    if gl:
        mg=N.new('ShaderNodeMix');mg.data_type='RGBA';L.new(gl[0].outputs['Color'],mg.inputs['Factor']);L.new(ms.outputs[2],mg.inputs[6]);mg.inputs[7].default_value=(.01,.008,.006,1);L.new(mg.outputs[2],bs.inputs['Base Color'])
    else: L.new(ms.outputs[2],bs.inputs['Base Color'])
    if ember>0:
        n3=nz(7,6,.7);er=N.new('ShaderNodeValToRGB');er.color_ramp.elements[0].position=.8-ember*.45;er.color_ramp.elements[1].position=.83-ember*.45;L.new(n3.outputs['Fac'],er.inputs['Fac'])
        mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';L.new(er.outputs['Color'],mm.inputs[0]);L.new(cr.outputs['Color'],mm.inputs[1])
        if gl:
            mx=N.new('ShaderNodeMath');mx.operation='MAXIMUM';L.new(mm.outputs[0],mx.inputs[0]);gm_=N.new('ShaderNodeMath');gm_.operation='MULTIPLY';gm_.inputs[1].default_value=.5;L.new(gl[0].outputs['Color'],gm_.inputs[0]);L.new(gm_.outputs[0],mx.inputs[1]);mm=mx
        bs.inputs['Emission Color'].default_value=(1,.22,.03,1);L.new(mm.outputs[0],bs.inputs['Emission Strength'])
        mul=N.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=5;L.new(mm.outputs[0],mul.inputs[0]);L.new(mul.outputs[0],bs.inputs['Emission Strength'])
def parts(ob):
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.002);bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
    ps=list(bpy.context.selected_objects)
    for p in ps:
        for f in p.data.polygons: f.use_smooth=False
    for p in ps:
        bpy.context.view_layer.objects.active=p;bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS')
    return ps
def dent(ob,amt,scale,seed):
    me=ob.data;R=random.Random(seed)
    # add some cuts so flat panels can dent
    bm=bmesh.new();bm.from_mesh(me);big=[f for f in bm.faces if f.calc_area()>.08]
    bmesh.ops.subdivide_edges(bm,edges=list({e for f in big for e in f.edges}),cuts=2,use_grid_fill=True)
    mw=ob.matrix_world;c=[mw@Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(0,2.5))) for i in range(5)]
    for v in bm.verts:
        w=mw@v.co;d=noise.noise(w*scale+Vector((seed,0,0)))*amt
        for p in c:
            r=(w-p).length
            if r<.55:d-=amt*2.2*(1-r/.55)**2
        v.co+=v.normal*d
    bm.to_mesh(me);bm.free()
def wreck(ob,seed,blow,tilt,missing,sag):
    R=random.Random(seed);ps=parts(ob);base=min(p.location.z-p.dimensions.z/2 for p in ps)
    ps.sort(key=lambda p:-p.dimensions.length)
    keep=[]
    for i,p in enumerate(ps):
        small=p.dimensions.length<.35
        if i>0 and R.random()<missing*(1.5 if small else .6):
            bpy.data.objects.remove(p);continue
        h=p.location.z-base
        ax=Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.3,.3))).normalized()
        a=tilt*(.3+h/3)*R.uniform(.4,1.2)
        p.rotation_mode='AXIS_ANGLE';p.rotation_axis_angle=(a,*ax)
        out=Vector((p.location.x-ob_cx,p.location.y,0))
        if out.length<.01: out=Vector((R.uniform(-1,1),R.uniform(-1,1),0))
        out.normalize()
        if i>0 and R.random()<blow:
            p.location+=out*R.uniform(.6,1.8);p.location.z=max(p.dimensions.z/2*.6,base+.1+R.uniform(0,.3))
        else:
            p.location.z-=h*sag
        keep.append(p)
    return keep
objs=[]
for i,(name,cfg) in enumerate([('intact',None),('A',dict(soot=.35,ember=0,heat=.5,dent=.09,blow=0,tilt=.12,missing=.12,sag=.03)),('B',dict(soot=.6,ember=.12,heat=.35,dent=.16,blow=.35,tilt=.55,missing=.3,sag=.35)),('C',dict(soot=.8,ember=.28,heat=.2,dent=.16,blow=.08,tilt=.25,missing=.15,sag=.15))]):
    ob=load(i*4.2);ob_cx=ob.location.x
    if cfg:
        damage_mat(ob,cfg['soot'],cfg['ember'],cfg['heat']);dent(ob,cfg['dent'],2.5,i)
        if name=='C':
            # heat sag: upper parts droop and lean
            for v in ob.data.vertices:
                z=v.co.z;k=max(0,z-.6)/2.4
                v.co.z-=k*k*.9;v.co.x+=k*k*.35;v.co.y+=math.sin(v.co.x*3)*k*.12
        wreck(ob,i*17+3,cfg['blow'],cfg['tilt'],cfg['missing'],cfg['sag'])
# ground, lights, camera
bpy.ops.mesh.primitive_plane_add(size=60,location=(6.3,0,0));g=bpy.context.object;gm=bpy.data.materials.new('g');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.06,.055,.05,1);gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;g.data.materials.append(gm)
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(50),0,math.radians(35)));bpy.context.object.data.energy=4.5
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.16,.15,.2,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
bpy.ops.object.camera_add(location=(6.3,-17,7.5));cam=bpy.context.object;sc.camera=cam
d=Vector((6.3,0,1.1))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=33
sc.render.engine='BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
try: sc.eevee.use_bloom=True
except: pass
sc.render.resolution_x=2400;sc.render.resolution_y=900;sc.view_settings.view_transform='AgX'
sc.render.filepath=OUT+"\\"+MOD+"_damage_options.png";bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT+"\\"+MOD+"_damage_options.blend")
print("DONE")
