"""Rocket exhaust for the Hammer: a glowing gas volume in Blender (a wavering outer flame, a hot core, shock diamonds), three moments of it.
python3 plume.py <out folder>  -> plume0..2.png (768 x 256, nozzle at the left, black behind). Then Photoshop: plume.jsx -> tx/fx_plume0..2.png"""
import bpy,sys,math
O=sys.argv[1].rstrip('/')+'/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
bpy.ops.mesh.primitive_cube_add(size=1,location=(1.5,0,0),scale=(3,.98,.98));box=bpy.context.object;bpy.ops.object.transform_apply(location=True,scale=True)
m=bpy.data.materials.new('gas');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
def M(op,a,b=None,c=None):
    n=N('ShaderNodeMath');n.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None:continue
        if isinstance(v,(int,float)):n.inputs[i].default_value=v
        else:L(v,n.inputs[i])
    return n.outputs[0]
add=lambda a,b:M('ADD',a,b);mul=lambda a,b:M('MULTIPLY',a,b);sub=lambda a,b:M('SUBTRACT',a,b);div=lambda a,b:M('DIVIDE',a,b);exp=lambda a:M('EXPONENT',a);sq=lambda a:mul(a,a)
geo=N('ShaderNodeNewGeometry');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.7,6.,6.);L(geo.outputs['Position'],mp.inputs['Vector']);nz=N('ShaderNodeTexNoise');nz.inputs['Detail'].default_value=5;nz.inputs['Roughness'].default_value=.6;nz.inputs['Distortion'].default_value=.5;L(mp.outputs[0],nz.inputs['Vector'])
sep=N('ShaderNodeSeparateXYZ');L(geo.outputs['Position'],sep.inputs[0]);x,y,z=sep.outputs;u=div(x,3.);n=sub(nz.outputs[0],.5)
sn=N('ShaderNodeSeparateColor');L(nz.outputs[1],sn.inputs[0]);wy=mul(mul(sub(sn.outputs[0],.5),u),.42);wz=mul(mul(sub(sn.outputs[1],.5),u),.42)
r2=add(sq(add(y,wy)),sq(add(z,wz)));R=add(.085,mul(M('POWER',M('MAXIMUM',u,.0001),.8),.105)) # it widens as it goes
R=mul(R,add(1.,mul(n,mul(u,3.6))));g=exp(mul(div(r2,sq(R)),-1.));fade=M('POWER',M('MAXIMUM',sub(1.,M('MULTIPLY',u,add(1.06,mul(n,-2.2)))),0.),1.25);start=M('SMOOTH_MIN',mul(x,16.),1.,.2)
rag=M('MAXIMUM',add(1.,mul(n,add(1.2,mul(u,9.)))),0.);outer=mul(mul(mul(g,fade),rag),start)
Rc=add(.055,mul(u,.05));gc=exp(mul(div(r2,sq(Rc)),-1.));core=mul(mul(gc,exp(mul(u,-3.9))),start)
ph=M('COSINE',mul(M('POWER',M('MAXIMUM',u,.0001),.86),2*math.pi*7.2));dia=mul(M('POWER',add(mul(ph,.5),.5),5.),exp(mul(u,-5.4)));Rd=add(.02,mul(M('POWER',add(mul(ph,.5),.5),2.),.055));dia=mul(mul(dia,exp(mul(div(r2,sq(Rd)),-1.))),start)
S=None
for v,c,k in((outer,(1.,.36,.085,1),5.2),(core,(1.,.7,.32,1),13.),(dia,(1.,.93,.8,1),30.)):
    e=N('ShaderNodeEmission');e.inputs[0].default_value=c;L(mul(v,k),e.inputs[1])
    if S is None:S=e.outputs[0]
    else:
        a=N('ShaderNodeAddShader');L(S,a.inputs[0]);L(e.outputs[0],a.inputs[1]);S=a.outputs[0]
o=N('ShaderNodeOutputMaterial');L(S,o.inputs['Volume']);box.data.materials.append(m)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=3.;co=bpy.data.objects.new('c',c);co.location=(1.5,-4,0);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=20;sc.cycles.use_denoising=True;sc.cycles.volume_step_rate=.25;sc.cycles.volume_max_steps=256;sc.render.resolution_x=768;sc.render.resolution_y=256;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG'
for i in range(3):mp.inputs['Location'].default_value=(i*7.3+1,i*3.1,i*5.7);sc.render.filepath=O+f'plume{i}.png';bpy.ops.render.render(write_still=True)
