# The combat visor: what you see of it from inside the helmet. usage: python visor.py A|B|C out.png [t 0..1] [width height samples]
# The eye is at the origin and looks along +y; directions are (azimuth, elevation) in degrees, r is the distance from the eye.
import bpy,sys,math
from mathutils import Vector
K,OUT=sys.argv[1],sys.argv[2];T=float(sys.argv[3]) if len(sys.argv)>3 else 1;W,H,SM=[int(v) for v in (sys.argv[4:7] or [1280,720,48])]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def P(az,el,r=1.):a,e=math.radians(az),math.radians(el);return Vector((r*math.sin(a)*math.cos(e),r*math.cos(a)*math.cos(e),r*math.sin(e)))
def mat(n,col,rough,metal=1.,wear=None,emit=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;L=t.links.new;N=t.nodes;b=N['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=(*emit[0],1);b.inputs['Emission Strength'].default_value=emit[1];return m
    tc=N.new('ShaderNodeTexCoord');n1=N.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=14;n1.inputs['Detail'].default_value=8;L(tc.outputs['Object'],n1.inputs['Vector'])
    n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=90;n2.inputs['Detail'].default_value=5;mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,.06);L(tc.outputs['Object'],mp.inputs['Vector']);L(mp.outputs[0],n2.inputs['Vector'])
    bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.004;L(n1.outputs[0],bu.inputs['Height']);bu2=N.new('ShaderNodeBump');bu2.inputs['Strength'].default_value=.18;bu2.inputs['Distance'].default_value=.002;L(n2.outputs[0],bu2.inputs['Height']);L(bu.outputs[0],bu2.inputs['Normal']);L(bu2.outputs[0],b.inputs['Normal'])
    mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=rough-.14;mr.inputs['To Max'].default_value=rough+.2;L(n1.outputs[0],mr.inputs['Value']);L(mr.outputs[0],b.inputs['Roughness'])
    if wear: # bare steel where edges were rubbed
        bv=N.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=.012;g=N.new('ShaderNodeNewGeometry');d=N.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';L(bv.outputs[0],d.inputs[0]);L(g.outputs['Normal'],d.inputs[1])
        r=N.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.995;r.inputs['From Max'].default_value=.90;L(d.outputs['Value'],r.inputs['Value']);mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';r2=N.new('ShaderNodeMapRange');r2.inputs['From Min'].default_value=.38;r2.inputs['From Max'].default_value=.55;L(n1.outputs[0],r2.inputs['Value']);L(r.outputs[0],mu.inputs[0]);L(r2.outputs[0],mu.inputs[1])
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*col,1);mx.inputs[7].default_value=(*wear,1);L(mu.outputs[0],mx.inputs[0]);L(mx.outputs[2],b.inputs['Base Color'])
    return m
STEEL=mat('steel',(.16,.17,.19),.38,1,(.62,.63,.66));PAINT=mat('paint',(.055,.06,.07),.5,.6,(.5,.5,.52));RED=mat('red',(.20,.022,.018),.5,.5,(.5,.48,.46));RUB=mat('rubber',(.012,.012,.013),.7,0)
LAMP=mat('lamp',(.1,0,0),.3,0,None,((1,.03,.015),3.2));BRASS=mat('brass',(.42,.27,.10),.34,1,(.8,.62,.35))
def obj(me,m,name='o'):
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);o.data.materials.append(m);return o
def bev(o,w=.006,seg=3):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';return o
# a bar with a chamfered section that follows a line of directions. w = across the view, d = towards the eye
def bar(pts,w,d,m,closed=False,r=1.,bv=.006):
    V=[P(a,e,r) for a,e in pts];n=len(V);vs=[];fs=[];k=4
    for i,p in enumerate(V):
        a=V[(i-1)%n] if closed or i else p;b=V[(i+1)%n] if closed or i<n-1 else p;t=(b-a).normalized();o=p.normalized();s=t.cross(o).normalized()
        u,v=(p-a),(b-p);c=1.
        if u.length>1e-5 and v.length>1e-5:c=max(.5,math.cos(u.angle(v)/2))
        for x,y in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)):vs.append(p+s*(x*w/c)+o*(y*d))
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for q in range(4):fs.append((i*k+q,i*k+(q+1)%4,j*k+(q+1)%4,j*k+q))
    if not closed:fs+=[(3,2,1,0),tuple((n-1)*k+q for q in range(4))]
    me=bpy.data.meshes.new('bar');me.from_pydata(vs,[],fs);me.validate();o=obj(me,m);o.modifiers.new('e','EDGE_SPLIT').split_angle=.6;o.modifiers.clear();bev(o,bv);return o
def along(pts,step=3.,closed=False):
    o=[];n=len(pts)
    for i in range(n if closed else n-1):
        a,b=pts[i],pts[(i+1)%n];c=max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/step))
        for q in range(c):o.append((a[0]+(b[0]-a[0])*q/c,a[1]+(b[1]-a[1])*q/c))
    if not closed:o.append(pts[-1])
    return o
def look(o,az,el,r,roll=0):
    p=P(az,el,r);o.location=p;o.rotation_euler=p.to_track_quat('Z','Y').to_euler();o.rotation_euler.rotate_axis('Z',math.radians(roll));return o
def block(az,el,r,sx,sy,sz,m,roll=0,b=.006):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);bev(o,b);return look(o,az,el,r,roll)
def bolt(az,el,r,s,m=STEEL):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=s,depth=s*.9);o=bpy.context.object;o.data.materials.append(m);bev(o,s*.15,2);return look(o,az,el,r,az*7+el*11)
def rod(a,b,s,m):
    d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=28,radius=s,depth=d.length);o=bpy.context.object;o.location=(a+b)/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def glass(pts,r,col,a0):
    m=bpy.data.materials.new('glass');m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links.new;N.clear();out=N.new('ShaderNodeOutputMaterial');tr=N.new('ShaderNodeBsdfTransparent');em=N.new('ShaderNodeEmission');em.inputs[0].default_value=(*col,1);em.inputs[1].default_value=.55
    gl=N.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.03;gl.inputs[0].default_value=(1,.86,.82,1);m1=N.new('ShaderNodeMixShader');m1.inputs[0].default_value=a0;L(tr.outputs[0],m1.inputs[1]);L(em.outputs[0],m1.inputs[2])
    tc=N.new('ShaderNodeTexCoord');wv=N.new('ShaderNodeTexNoise');wv.inputs['Scale'].default_value=5;mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,.5,0);mp.inputs['Scale'].default_value=(1.2,1,24);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],wv.inputs[0])
    mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.52;mr.inputs['From Max'].default_value=.8;mr.inputs['To Min'].default_value=.035;mr.inputs['To Max'].default_value=.10;L(wv.outputs[0],mr.inputs['Value'])
    m2=N.new('ShaderNodeMixShader');L(mr.outputs[0],m2.inputs[0]);L(m1.outputs[0],m2.inputs[1]);L(gl.outputs[0],m2.inputs[2]);L(m2.outputs[0],out.inputs[0])
    V=[P(0,sum(e for a,e in pts)/len(pts),r)] ;c=(sum(a for a,e in pts)/len(pts),sum(e for a,e in pts)/len(pts));vs=[P(*c,r)];fs=[];R=8;n=len(pts)
    for q in range(1,R+1):vs+=[P(c[0]+(a-c[0])*q/R,c[1]+(e-c[1])*q/R,r) for a,e in pts]
    for i in range(n):
        j=(i+1)%n;fs.append((0,1+i,1+j))
        for q in range(R-1):fs.append((1+q*n+i,1+(q+1)*n+i,1+(q+1)*n+j,1+q*n+j))
    me=bpy.data.meshes.new('g');me.from_pydata(vs,[],fs);o=obj(me,m);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.shade_smooth();o.visible_shadow=False;return o
mir=lambda L:[(-a,e) for a,e in reversed(L)]
def both(f):f(1);f(-1)
exec(open(__file__.replace('visor.py','looks.py')).read())
# light: cool sky from the front, warm sun from the right, the red of its own lamps
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links.new;tc=N.new('ShaderNodeTexCoord');g=N.new('ShaderNodeSeparateXYZ');L(tc.outputs['Generated'],g.inputs[0]);cr=N.new('ShaderNodeValToRGB');L(g.outputs[2],cr.inputs[0]);E=cr.color_ramp.elements;E[0].position=.0;E[0].color=(.05,.045,.06,1);E[1].position=.55;E[1].color=(.25,.25,.45,1);e=E.new(.06);e.color=(.75,.55,.62,1);L(cr.outputs[0],N['Background'].inputs[0]);N['Background'].inputs[1].default_value=.9
def area(p,size,pw,col):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=pw;l.color=col;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector((0,.8,0))-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((1.1,-.5,1.0),.5,9,(1,.9,.8));area((-1.2,-.4,.2),.6,5,(.6,.7,1));area((0,-.3,-.9),.5,2.2,(1,.25,.15))
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);co.rotation_euler=(math.pi/2,0,0);c.sensor_fit='VERTICAL';c.angle=math.radians(VF);c.clip_start=.01;S.camera=co
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.render.film_transparent=True;S.render.resolution_x=W;S.render.resolution_y=H;S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='Standard';S.render.filepath=OUT;S.cycles.max_bounces=5;S.cycles.transparent_max_bounces=12
bpy.ops.render.render(write_still=True)
