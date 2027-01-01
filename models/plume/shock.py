# The shell of vapour that runs out from the great arm and from the fallen Hammer (hamBlast in js/99-hammer.js): a sphere that glows only at its rim, uneven like condensation. usage: python3 shock.py <out.png>
import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=.96);o=bpy.context.object;bpy.ops.object.shade_smooth()
m=bpy.data.materials.new('v');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
def math(op,a,b):
    n=N('ShaderNodeMath');n.operation=op
    for i,v in enumerate((a,b)):
        if isinstance(v,(int,float)):n.inputs[i].default_value=v
        else:L(v,n.inputs[i])
    return n.outputs[0]
g=N('ShaderNodeNewGeometry');d=N('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';L(g.outputs['Normal'],d.inputs[0]);L(g.outputs['Incoming'],d.inputs[1])
c=math('ABSOLUTE',d.outputs['Value'],0);rim=math('POWER',math('SUBTRACT',1,c),3.2);edge=math('MINIMUM',math('MULTIPLY',c,7),1) # bright towards the rim, soft where it ends
n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.2;n.inputs['Detail'].default_value=7;n.inputs['Roughness'].default_value=.62
a=math('MULTIPLY',math('MULTIPLY',rim,edge),math('ADD',math('MULTIPLY',n.outputs['Fac'],1.5),-.1))
e=N('ShaderNodeEmission');e.inputs[0].default_value=(1,1,1,1);T=N('ShaderNodeBsdfTransparent');x=N('ShaderNodeMixShader');L(math('MINIMUM',math('MAXIMUM',a,0),1),x.inputs[0]);L(T.outputs[0],x.inputs[1]);L(e.outputs[0],x.inputs[2]);O=N('ShaderNodeOutputMaterial');L(x.outputs[0],O.inputs[0]);o.data.materials.append(m)
bpy.ops.object.camera_add(location=(0,-5,0),rotation=(1.5707963,0,0));C=bpy.context.object;C.data.type='ORTHO';C.data.ortho_scale=2;S.camera=C
S.render.engine='CYCLES';S.cycles.samples=48;S.cycles.use_denoising=False;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=512;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=sys.argv[-1];bpy.ops.render.render(write_still=True)
