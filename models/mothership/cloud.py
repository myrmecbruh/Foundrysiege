"""Cloud banks the Hammer dives through: three real volumes lit from the upper left. python3 cloud.py <out folder> -> cloud0..2.png (see-through). Then Photoshop: tile.jsx -> tx/fx_cloud0..2.png"""
import bpy,sys,math
O=sys.argv[1].rstrip('/')+'/';bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
bpy.ops.mesh.primitive_cube_add(size=2);b=bpy.context.object;b.scale=(1.25,.8,.95)
m=bpy.data.materials.new('c');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
def M(op,x,y=None):
    n=N('ShaderNodeMath');n.operation=op
    for i,v in enumerate((x,y)):
        if v is None:continue
        if isinstance(v,(int,float)):n.inputs[i].default_value=v
        else:L(v,n.inputs[i])
    return n.outputs[0]
g=N('ShaderNodeNewGeometry');mp=N('ShaderNodeMapping');L(g.outputs['Position'],mp.inputs['Vector']);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.7;n.inputs['Detail'].default_value=8;n.inputs['Roughness'].default_value=.62;L(mp.outputs[0],n.inputs['Vector'])
s=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],s.inputs[0]);x,y,z=s.outputs;q=M('ADD',M('ADD',M('POWER',M('DIVIDE',x,1.2),2.),M('POWER',M('DIVIDE',y,.76),2.)),M('POWER',M('DIVIDE',z,.85),2.))
d=M('SUBTRACT',M('ADD',M('MULTIPLY',M('SUBTRACT',n.outputs[0],.5),2.9),.62),M('MULTIPLY',q,1.0));d=M('MULTIPLY',M('MINIMUM',M('MAXIMUM',M('MULTIPLY',d,3.2),0.),1.),9.)
v=N('ShaderNodeVolumePrincipled');v.inputs['Color'].default_value=(.97,.95,.98,1);v.inputs['Anisotropy'].default_value=.35;L(d,v.inputs['Density']);o=N('ShaderNodeOutputMaterial');L(v.outputs[0],o.inputs['Volume']);b.data.materials.append(m)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.34,.33,.62,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
l=bpy.data.lights.new('s','SUN');l.energy=9;l.color=(1,.80,.66);l.angle=.05;lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo);from mathutils import Vector as V;lo.rotation_euler=V((-.7,-.35,.75)).to_track_quat('Z','Y').to_euler()
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.6;co=bpy.data.objects.new('c',c);co.location=(0,-5,0);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=True;sc.cycles.volume_bounces=3;sc.cycles.max_bounces=4;sc.cycles.volume_step_rate=2.;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=384;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
for i in range(3):mp.inputs['Location'].default_value=(i*5.3+2,i*9.1,i*3.7);sc.render.filepath=O+f'cloud{i}.png';bpy.ops.render.render(write_still=True)
