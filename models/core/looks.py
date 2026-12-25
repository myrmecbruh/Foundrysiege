# Three looks (A, B, C) of the enemy core and its wells for the model picker, as still pictures.
# usage: python3 looks.py <out folder> [names, e.g. coreB_front wellC_back]      (python with bpy)
# A is the shape the game has (core.py); B is a standing ring with an eye, C a frozen splash. front = shut for the core, back = open; wells: from the front, from above.
import os,sys
OUT=sys.argv[1];ONLY=sys.argv[2:]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'core.py')).read().split('# ---- pack ----')[0];sys.argv=['x','x'];exec(src)
def mat(name,col,metal,rough,emit=None,power=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=power
    return m
def real(o,name):
    dg=bpy.context.evaluated_depsgraph_get();bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));m.transform(o.matrix_world);m.name=name;return m
def show(parts):
    """keep only these meshes, smooth, dark mirror metal; names starting with 'glow' shine"""
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    dark=mat('liquid',(.035,.03,.045),1,.13);glow=mat('pearl',(.3,.01,.18),.5,.2,(1,.02,.5),.55)
    for n,m in parts:
        m.materials.clear();m.materials.append(glow if n.startswith('glow') else dark);m.polygons.foreach_set('use_smooth',[True]*len(m.polygons));bpy.context.collection.objects.link(bpy.data.objects.new(n,m))
def shot(path,size,look,frm,lens=42):
    import mathutils
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.resolution_x=sc.render.resolution_y=480;sc.view_settings.view_transform='Filmic';sc.view_settings.exposure=.75
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];g=nt.nodes.new('ShaderNodeTexGradient');tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,PI/2,0);cr=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],g.inputs[0]);nt.links.new(g.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);e=cr.color_ramp.elements;e[0].color=(.10,.085,.17,1);e[1].color=(.02,.02,.04,1);bg.inputs[1].default_value=.9
    bpy.ops.mesh.primitive_plane_add(size=400);f=bpy.context.object;gm=mat('ground',(.075,.062,.055),0,.85);f.data.materials.append(gm)
    for p,s,c,q in[((-1.1,-1.3,1.6),.8,(1,.86,.7),95),((1.5,-.5,.9),.5,(.55,.6,1),60),((.2,1.6,1.3),.9,(1,.35,.8),55)]:
        l=bpy.data.lights.new('l','AREA');l.energy=q*size*size;l.size=s*size;l.color=c;o=bpy.data.objects.new('l',l);o.location=mathutils.Vector(p)*size;o.rotation_euler=(mathutils.Vector((0,0,look))-o.location).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=frm;o.rotation_euler=(mathutils.Vector((0,0,look))-o.location).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);sc.camera=o
    sc.render.image_settings.file_format='WEBP';sc.render.image_settings.quality=86;sc.render.filepath=path;bpy.ops.render.render(write_still=True)
def surf(name,f,nu,nv,thick,sub=0):
    """a skin of revolution: f(u,v) -> game x,y,z; closed round u"""
    V=[];F=[]
    for j in range(nv):
        for i in range(nu):x,y,z=f(i/nu,j/(nv-1));V.append((x,-z,y))
    for j in range(nv-1):
        for i in range(nu):F.append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
    m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);s=o.modifiers.new('t','SOLIDIFY');s.thickness=thick;s.offset=0;return o
# ---- the core ----
def coreA(shut):
    P=core();ms=[real(o,'p%d'%i) for i,o in enumerate(P)];M=np.array(core_pose(1. if shut else 0.,.1))
    for i,m in enumerate(ms):
        v=np.array([(q.co.x,q.co.z,-q.co.y) for q in m.vertices]);J,W,_=core_bind(i,v);h=np.c_[v,np.ones(len(v))];r=np.einsum('nk,nkij,nj->ni',W,M[J],h);m.vertices.foreach_set('co',np.stack([r[:,0],-r[:,2],r[:,1]],1).ravel());m.update()
    show([('glow' if i==1 else 'p%d'%i,m) for i,m in enumerate(ms)])
def coreB(shut):
    clean();t=np.linspace(0,2*PI,97);R0=7.2;cy=8.6;o=[tube('ring',np.stack([R0*np.cos(t)*1.02,cy+R0*np.sin(t),.5*np.sin(3*t)],1),1.55+.75*np.sin(t-PI/2+PI)*-1+.25*np.sin(5*t+.6))]
    o.append(ball('mound',(0,-.7,0),1,5,(9.4,5.2,2.3)))
    for i in range(8):
        a=i/8*2*PI+.2;q=np.linspace(0,1,24);r=4+[9,7.5,8.5,7,9,7.5,8,7][i]*q;b=a+.45*q*q;o.append(tube('r%d'%i,np.stack([r*np.cos(b)*1.1,.4-.8*q,r*np.sin(b)],1),1.0*(1-q)**.7+.08))
    n=9
    for i in range(n): # lashes: long and turned in when shut
        a=i/n*2*PI+.1;q=np.linspace(0,1,40);L=7.6 if shut else [3.4,2.6,3.9,2.8,3.5,2.5,3.7,3.0,2.7][i];r=R0-.3-L*q;b=a+(1.15 if shut else .75)*q**1.3
        o.append(tube('l%d'%i,np.stack([r*np.cos(b),cy+r*np.sin(b),(.15+(1.7 if shut else 2.2)*np.sin(q*PI*.75))*(1 if i%2 else -1)*(1. if not shut else 1.0)],1),(2.0 if shut else 1.0)*(1-q)**.5+.06))
    s=fuse(o,.17,12);ms=[('ring',real(s,'ring')),('glow',real(ball('e',(0,cy,0),3.0 if not shut else 2.1,6),'eye'))]
    if not shut:
        for i,(b,r,h) in enumerate([(.7,4.6,.5),(2.6,4.4,.36),(4.3,4.7,.42)]):ms.append(('d%d'%i,real(ball('d',(r*math.cos(b),cy+r*math.sin(b),.4),h,4),'d')))
    show(ms)
def coreC(shut):
    clean();n=13;hs=[1,.72,.9,.62,1.05,.8,.68,.96,.74,1.02,.66,.88,.78]
    def f(u,v):
        a=u*2*PI;k=u*n;i=int(k)%n;w=.5+.5*math.cos(2*PI*(k%1));w=w**2.2;h=hs[i] if k%1<.5 else hs[(i+1)%n];tip=v**1.6*w*h
        if shut:y=-.5+15.5*v+4.5*tip;r=6.2+2.6*math.sin(v*PI*.8)-8.4*v**2.2;a+=.9*v*v
        else:y=-.5+8.2*v+6.2*tip;r=6+1.1*v+3.6*v**2.6+1.6*tip
        r=max(.15,r-.35*(1-w)*v);return r*math.cos(a),y,r*math.sin(a)
    o=[surf('crown',f,n*18,70,.75),ball('mound',(0,-.9,0),1,5,(8.4,8.4,1.9))];ms=[]
    for i in range(n):
        x,y,z=f((i+0)/n,1.)
        if shut:continue
        o.append(ball('b%d'%i,(x,y+.1,z),.62+.35*hs[i]-.15,3))
        if i%3==0:ms.append(('d%d'%i,real(ball('d',(x*1.12,y+2.1+.5*(i%2),z*1.12),.5,4),'d')))
    for i in range(2): # ripples in the ground
        t=np.linspace(0,2*PI,97);r=9.3+2.0*i;o.append(tube('w%d'%i,np.stack([r*np.cos(t),0*t-.12-.1*i,r*np.sin(t)],1),np.full(97,.62-.13*i)))
    s=fuse(o,.17,8);ms.append(('crown',real(s,'crown')));q=np.linspace(0,1,40)
    if not shut:
        st=fuse([tube('s',np.stack([.25*np.sin(q*4),-.5+7.5*q,.2*np.cos(q*3)],1),2.6*(1-q)**1.6+.55)],.12,6);ms.append(('stem',real(st,'stem')))
    ms.append(('glow',real(ball('p',(0,10.4,0),3.4,6),'pearl')));show(ms)
# ---- a well ----
def wellA():
    P=well();show([('w',real(P[0],'w'))]);m=bpy.data.objects['w'].data
def wellB():
    clean();q=np.linspace(0,1,80);a=q*PI;P=np.stack([-2.7*np.cos(a),-.5+7.4*np.sin(a)**.8,.9*np.sin(a*2)],1);R=.62+.55*np.exp(-((q-.62)/.085)**2)+.5*(np.exp(-(q/.1)**2)+np.exp(-((1-q)/.1)**2))+.25*np.exp(-((q-.27)/.07)**2)
    o=[tube('loop',P,R),ball('m1',(-2.7,-.5,0),1,4,(1.7,1.7,.9)),ball('m2',(2.7,-.5,0),1,4,(1.9,1.9,1.0))]
    a2=.45*PI;P2=np.stack([-1.5*np.cos(a)+.3,-.5+4.3*np.sin(a)**.8,-1.2+1.7*np.cos(a)*.6],1);o.append(tube('loop2',P2,.34+.24*np.exp(-((q-.4)/.09)**2)+.3*(np.exp(-(q/.1)**2)+np.exp(-((1-q)/.1)**2))));show([('w',real(fuse(o,.08,8),'w'))])
def wellC():
    clean();q=np.linspace(0,1,60);o=[tube('jet',np.stack([.15*np.sin(q*5),-.4+5.6*q,.12*np.cos(q*4)],1),1.9*(1-q)**2.4+.34+.42*np.exp(-((q-.93)/.07)**2)+.16*np.exp(-((q-.62)/.06)**2)),ball('m',(0,-.6,0),1,4,(2.6,2.6,.95))]
    n=9
    def f(u,v):
        a=u*2*PI;w=(.5+.5*math.cos(2*PI*((u*n)%1)))**2;t=v**1.5*w;r=2.0+.5*v+.9*v*v+.35*t;return r*math.cos(a),-.4+1.3*v+1.3*t,r*math.sin(a)
    o.append(surf('c',f,n*16,30,.3));
    for r,k in((3.9,.26),(4.8,.18)):
        t=np.linspace(0,2*PI,65);o.append(tube('w',np.stack([r*np.cos(t),0*t-.05,r*np.sin(t)],1),np.full(65,k)))
    s=real(fuse(o,.08,6),'w');show([('w',s),('glow',real(ball('d',(.1,6.9,0),.78,5),'d')),('d2',real(ball('d2',(-.15,8.3,.1),.34,4),'d2'))])
J={}
for k,f in(('A',coreA),('B',coreB),('C',coreC)):
    J['core%s_front'%k]=(lambda f=f:f(True),18,8.2,(17,-31,9));J['core%s_back'%k]=(lambda f=f:f(False),18,9.2,(17,-33,10))
for k,f in(('A',wellA),('B',wellB),('C',wellC)):
    J['well%s_front'%k]=(f,8,3.6,(5,-14,4.2));J['well%s_back'%k]=(f,8,3.7,(-8,-12.6,10.5))
for n,(f,s,l,frm) in J.items():
    if ONLY and n not in ONLY:continue
    f();shot(os.path.join(OUT,n+'.webp'),s,l,frm)
