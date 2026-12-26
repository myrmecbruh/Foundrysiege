"""A square of hull detail for the mothership, 160 m wide, that repeats without a seam: panels, hatches, vents, pipes, rows of windows.
python3 tile.py <out folder>  -> t_n.png (slopes), t_ao.png, t_id.png (red: how light each part is, green: windows). Then Photoshop: tile.jsx -> tx/mother_c.jpg, tx/mother_n.jpg"""
import bpy,sys,random,math
O=sys.argv[1].rstrip('/')+'/';R=random.Random(11);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
VS=[];FS=[];ID=[]
def bx(x0,y0,x1,y1,h,b,c,g=0):
    b=min(b,(x1-x0)*.3,(y1-y0)*.3)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            X0,X1,Y0,Y1=x0+dx,x1+dx,y0+dy,y1+dy
            if X1<-.08 or X0>1.08 or Y1<-.08 or Y0>1.08:continue
            o=len(VS)
            for z,e in((-.05,0),(h-b*.7,0),(h,b)):VS.extend([(X0+e,Y0+e,z),(X1-e,Y0+e,z),(X1-e,Y1-e,z),(X0+e,Y1-e,z)])
            for k in(0,4):
                for i in range(4):FS.append((o+k+i,o+k+(i+1)%4,o+k+4+(i+1)%4,o+k+4+i));ID.append((c,0))
            FS.append((o+8,o+9,o+10,o+11));ID.append((c,g))
def cut(x0,y0,x1,y1,d):
    w,h=x1-x0,y1-y0
    if d<=0 or (d<4 and R.random()<.16) or min(w,h)<.035:return[(x0,y0,x1,y1)]
    t=R.uniform(.3,.7)
    if w*R.uniform(.7,1.4)>h:m=x0+w*t;return cut(x0,y0,m,y1,d-1)+cut(m,y0,x1,y1,d-1)
    m=y0+h*t;return cut(x0,y0,x1,m,d-1)+cut(x0,m,x1,y1,d-1)
G=.0016
for x0,y0,x1,y1 in cut(.013,.021,1.013,1.021,6):
    w,h=x1-x0,y1-y0;z=R.choice((0,.002,.004,.004,.007,.011));c=R.uniform(.38,.62);bx(x0+G,y0+G,x1-G,y1-G,z,.002,c);k=R.random()
    if min(w,h)<.03:continue
    if k<.22:                                            # vent: slats
        n=max(3,int(h/.008));a,b=x0+w*.16,x1-w*.16;bx(a-.004,y0+h*.14,b+.004,y1-h*.14,z+.0015,.001,.25)
        for i in range(n):y=y0+h*(.18+.64*i/n);bx(a,y,b,y+h*.64/n*.55,z+.005,.001,.42)
    elif k<.40:                                          # rows of windows
        for j in range(R.choice((1,1,2,3))):
            y=y0+h*(.25+.2*j)
            if y>y1-.008:break
            x=x0+w*.1
            while x<x1-w*.1:
                if R.random()<.55:bx(x,y,x+.0026,y+.0021,z+.0006,.0002,.2,R.uniform(.25,1))
                x+=.0062
    elif k<.62:                                          # smaller fittings
        for _ in range(R.randint(2,7)):a,b=R.uniform(.008,w*.4),R.uniform(.008,h*.4);x,y=R.uniform(x0+.006,x1-a-.006),R.uniform(y0+.006,y1-b-.006);bx(x,y,x+a,y+b,z+R.uniform(.003,.012),.0018,R.uniform(.3,.6))
    elif k<.76:                                          # a hatch in its frame
        m=min(w,h)*.34;cx,cy=(x0+x1)/2,(y0+y1)/2;bx(cx-m,cy-m,cx+m,cy+m,z+.005,.002,.36);bx(cx-m*.82,cy-m*.82,cx-m*.04,cy+m*.82,z+.0075,.002,.52);bx(cx+m*.04,cy-m*.82,cx+m*.82,cy+m*.82,z+.0075,.002,.52)
for _ in range(9):                                       # pipes in bundles
    v=R.random()<.5;p=R.random();n=R.randint(2,4);a,b=(0,1) if R.random()<.5 else sorted((R.random(),R.random()))
    for i in range(n):q=p+i*.0062;bx(*((q,a,q+.0046,b) if v else(a,q,b,q+.0046)),.013,.0018,.30)
    t=a
    while t<b:t+=R.uniform(.04,.09);bx(*((p-.003,t,p+n*.0062+.001,t+.006) if v else(t,p-.003,t+.006,p+n*.0062+.001)),.016,.0015,.45)
o=len(VS);VS.extend([(-.2,-.2,-.012),(1.2,-.2,-.012),(1.2,1.2,-.012),(-.2,1.2,-.012)]);FS.append((o,o+1,o+2,o+3));ID.append((.2,0)) # the bottom of the gaps
me=bpy.data.meshes.new('t');me.from_pydata(VS,[],FS);ca=me.color_attributes.new('id','FLOAT_COLOR','CORNER')
for p,(c,g) in zip(me.polygons,ID):
    for l in p.loop_indices:ca.data[l].color=(c,g,0,1)
ob=bpy.data.objects.new('t',me);sc.collection.objects.link(ob)
ms={}
def mat(n,f):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);f(t,e);ms[n]=m
def fn(t,e):g=t.nodes.new('ShaderNodeNewGeometry');v=t.nodes.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(.5,)*3;v.inputs[2].default_value=(.5,)*3;t.links.new(g.outputs['Normal'],v.inputs[0]);t.links.new(v.outputs[0],e.inputs[0])
def fa(t,e):a=t.nodes.new('ShaderNodeAmbientOcclusion');a.inputs['Distance'].default_value=.03;a.samples=16;t.links.new(a.outputs[0],e.inputs[0])
def fi(t,e):a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='id';t.links.new(a.outputs[0],e.inputs[0])
mat('n',fn);mat('ao',fa);mat('id',fi);me.materials.append(ms['n'])
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1;co=bpy.data.objects.new('c',c);co.location=(.5,.5,2);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.render.resolution_x=sc.render.resolution_y=1024;sc.view_settings.view_transform='Raw';sc.render.image_settings.file_format='PNG'
for n,s in(('n',12),('ao',12),('id',12)):me.materials[0]=ms[n];sc.cycles.samples=s;sc.render.filepath=O+'t_'+n+'.png';bpy.ops.render.render(write_still=True)
