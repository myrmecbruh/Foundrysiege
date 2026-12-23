# Fullscreen map pictures (v1.99): the fog of war tile and the map marks, seen from straight above.
# blender -b <file> -P map_assets.py -- <what> <out dir>     what: fog | arrow (no file needed), ship (hq_ship.blend), fab, stalker, wraith, colossus (enemies_v2.blend)
# Marks: 256 x 256, see-through, game east = right, north = up (the arrow points right).
import bpy,sys,math
from mathutils import Vector
what,out=sys.argv[sys.argv.index('--')+1:][:2]
sc=bpy.context.scene
def cam(cx,cy,size,z=60):
    c=bpy.data.objects.new('mapcam',bpy.data.cameras.new('mapcam'));sc.collection.objects.link(c);c.data.type='ORTHO';c.data.ortho_scale=size;c.data.clip_end=500;c.location=(cx,cy,z);sc.camera=c
def sun(rx,ry,e,col=(1,1,1),ang=.1):
    l=bpy.data.objects.new('mapsun',bpy.data.lights.new('mapsun','SUN'));sc.collection.objects.link(l);l.data.energy=e;l.data.color=col;l.data.angle=ang;l.rotation_euler=(rx,ry,0)
def rend(n,px,s=48,film=True):
    r=sc.render;r.engine='CYCLES';sc.cycles.samples=s;sc.cycles.use_denoising=False;r.resolution_x=r.resolution_y=px;r.resolution_percentage=100;r.film_transparent=film;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA' if film else 'RGB';r.image_settings.color_depth='16'
    r.use_compositing=False;r.use_sequencer=False;sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=0;r.filepath=out+'/'+n+'.png';bpy.ops.render.render(write_still=True)
def world(c,s):
    w=bpy.data.worlds.new('mapw');sc.world=w;w.use_nodes=True;b=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=s
if what in('fog','arrow'):
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
if what=='fog':
    # cloud banks from above. The noise is read on a 4D torus, so the tile repeats without a seam
    bpy.ops.mesh.primitive_plane_add(size=2);o=bpy.context.object;m=bpy.data.materials.new('fog');m.use_nodes=True;o.data.materials.append(m);N=m.node_tree.nodes;L=m.node_tree.links;N.clear()
    def mt(op,a,b=None):
        n=N.new('ShaderNodeMath');n.operation=op
        for i,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):n.inputs[i].default_value=v
            else:L.new(v,n.inputs[i])
        return n.outputs[0]
    uv=N.new('ShaderNodeTexCoord').outputs['UV'];sp=N.new('ShaderNodeSeparateXYZ');L.new(uv,sp.inputs[0]);a=mt('MULTIPLY',sp.outputs[0],2*math.pi);b=mt('MULTIPLY',sp.outputs[1],2*math.pi)
    R=.62;c4=[mt('MULTIPLY',mt(f,t),R) for f,t in(('COSINE',a),('SINE',a),('COSINE',b),('SINE',b))]
    def noise(v4,scale,det,rough,dist=0):
        n=N.new('ShaderNodeTexNoise');n.noise_dimensions='4D';cb=N.new('ShaderNodeCombineXYZ')
        for i in range(3):L.new(v4[i],cb.inputs[i])
        L.new(cb.outputs[0],n.inputs['Vector']);L.new(v4[3],n.inputs['W']);n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;n.inputs['Distortion'].default_value=dist;return n
    w=noise([mt('ADD',v,7.3) for v in c4],1.25,3,.42);wc=N.new('ShaderNodeSeparateColor');L.new(w.outputs['Color'],wc.inputs[0])
    off=[mt('MULTIPLY',mt('SUBTRACT',q,.5),1.9) for q in(wc.outputs[0],wc.outputs[1],wc.outputs[2],w.outputs[0])]
    v=[mt('ADD',x,y) for x,y in zip(c4,off)];h=noise(v,1.5,7,.47).outputs[0]
    billow=mt('SUBTRACT',1,mt('ABSOLUTE',mt('MULTIPLY',mt('SUBTRACT',noise([mt('ADD',x,3.1) for x in v],2.1,6,.45).outputs[0],.5),3.2)))
    H=mt('ADD',mt('MULTIPLY',h,.72),mt('MULTIPLY',billow,.28))
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.1;L.new(H,bp.inputs['Height'])
    rp=N.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].position=.4;e[0].color=(.012,.016,.021,1);e[1].position=.74;e[1].color=(.6,.66,.7,1);rp.color_ramp.interpolation='EASE';L.new(H,rp.inputs[0])
    df=N.new('ShaderNodeBsdfDiffuse');L.new(rp.outputs[0],df.inputs[0]);L.new(bp.outputs[0],df.inputs['Normal']);ou=N.new('ShaderNodeOutputMaterial');L.new(df.outputs[0],ou.inputs[0])
    world((.55,.7,.85),.35);sun(math.radians(48),math.radians(-34),3.2,(1,.96,.9),.3);cam(0,0,2,5);rend('fog_raw',1024,64,False)
elif what=='arrow':
    P=[(1,0),(-.78,.74),(-.42,0),(-.78,-.74)];me=bpy.data.meshes.new('a');me.from_pydata([(x,y,z) for z in(0,.34) for x,y in P],[],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]);o=bpy.data.objects.new('a',me);sc.collection.objects.link(o)
    b=o.modifiers.new('b','BEVEL');b.width=.17;b.segments=2;m=bpy.data.materials.new('a');m.use_nodes=True;q=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];q.inputs['Base Color'].default_value=(.86,.88,.9,1);q.inputs['Metallic'].default_value=.35;q.inputs['Roughness'].default_value=.38;me.materials.append(m)
    world((.8,.88,1),.75);sun(math.radians(40),math.radians(-30),3);cam(0,0,2.5);rend('arrow_raw',256,128)
else:
    for o in list(bpy.data.objects):
        if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
    if what=='ship':
        def ok(o):
            if o.type!='MESH' or o.hide_render:return False
            c=[o.matrix_world@Vector(v) for v in o.bound_box];return all(abs(v.x)<6.6 and abs(v.y)<6.6 for v in c) and not o.name.startswith('BTX_belt')
    else:
        pre={'fab':'Fabricator_','stalker':'Stalker_','wraith':'Wraith_','colossus':'Colossus_'}[what];ok=lambda o:o.name.startswith(pre)
    keep=[o for o in bpy.data.objects if ok(o)];print('@@keep',[o.name for o in keep])
    for o in bpy.data.objects:
        if o.type=='MESH':o.hide_render=o not in keep
    c=[o.matrix_world@Vector(v) for o in keep for v in o.bound_box];lo=[min(v[i] for v in c) for i in(0,1)];hi=[max(v[i] for v in c) for i in(0,1)]
    print('@@box',lo,hi);cam(0 if what=='ship' else (lo[0]+hi[0])/2,0 if what=='ship' else (lo[1]+hi[1])/2,12.6 if what=='ship' else max(hi[0]-lo[0],hi[1]-lo[1])*1.06)
    world((.75,.85,1),1.1 if what=='ship' else 1.6);sun(math.radians(42),math.radians(-32),4,(1,.95,.88));rend(what+'_raw',256,160)
