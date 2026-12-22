# Foundry Siege cliff rock, step 1 (Blender): four pieces of cliff face, sculpted, reduced, unwrapped and baked.
# blender -b --factory-startup --python bake_cliffs.py -- <work folder> [picture size] [sculpting cell, .0055]
# The four sculpts run side by side, each in a Blender of its own (fourth argument = which one).
# Writes <work>/cliff.npz; paint_cliffs.py turns that into the raw pictures and the game's mesh file, cliff_ps.jsx finishes the pictures in Photoshop.
# Sculpting, unwrapping and baking come from ../minerals/bake_minerals.py; only the shapes are made here.
# Units: 1 = 10 metres. Blender -y looks out from the cliff, z = 0 is the land below, 1.2 the plateau's top, y = 0 the middle of the slope.
import sys,os,subprocess
HERE=os.path.dirname(os.path.abspath(__file__));MIN=os.path.join(HERE,'..','minerals');sys.path.insert(0,MIN);import bpy
sys.path+=[os.path.join(bpy.utils.resource_path('LOCAL'),'python/lib/python3.13/site-packages')]   # Blender installed with pip keeps openvdb here
A=sys.argv[sys.argv.index('--')+1:];ARGV=list(sys.argv);CELL=float(A[2]) if len(A)>2 else .0055;ONE=int(A[3]) if len(A)>3 else None;sys.argv=[*sys.argv[:sys.argv.index('--')+1],A[0],'none',A[1] if len(A)>1 else '2048']
exec(open(os.path.join(MIN,'bake_minerals.py'),encoding='utf8').read().split('\ngpu()\n')[0].replace('os.path.abspath(__file__)','os.path.join(MIN,"x")').replace('radians(58)','radians(80)'))
def cliff(sd):
    """Upright split blocks in two or three courses, leaning back a little, with fallen blocks at the foot."""
    r=np.random.default_rng(4100+sd*17);U=r.uniform;fs=[]
    def add(ch,seed,c,a,b,z0,z1,yaw,taper,lean,*q):
        f=ch(seed,c,a,b,z0,z1,yaw,taper,lean,*q);h=(z1-z0)/2;f.c=np.array([c[0]+lean[0]*h,c[1]+lean[1]*h,z0+h]);f.r=max(max(a,b)*1.35+(taper*1.5+max(map(abs,lean)))*h,h*1.15);fs.append(f)
    def near(f,w):   # only worked out close to the block; further off a safe guess will do
        g=np.abs(w-f.c).max(-1)-f.r;m=g<.03;d=np.maximum(g,.03)
        if m.any():d[m]=f(w[m])
        return d
    n=6;xs=np.linspace(-.42,.42,n)+r.uniform(-.045,.045,n);k=sd*97
    face=lambda z:-.17+.155*z   # how far out the face stands at height z
    for i,x in enumerate(xs):
        top=U(.98,1.17) if i in(1,2,3,4) else U(.8,1.12);cut=sorted(U(.22,.85,2 if r.random()<.6 else 1)*top);z=-.06;a=U(.075,.14);out=U(-.035,.035)
        if len(cut)==2 and cut[1]-cut[0]<.16:cut=cut[:1]
        for q,e in enumerate([*cut,top]):
            b=U(.17,.22);y=face((max(z,0)+e)/2)+out+b*.55+U(-.03,.012)*q
            add(chunk,k+len(fs)*7,(x+U(-.008,.008),y),a*(1-.07*q)*U(.96,1.04),b,z,e+.01,U(-.18,.18),U(.02,.07),(U(-.03,.03),U(.02,.07)),int(U(5,8)),.2,.9,4);z=e-.05
    for i in range(3):   # thin slabs standing in front
        x=U(-.38,.38);h=U(.25,.7);add(chunk,k+400+i,(x,face(h*.5)-.015),U(.05,.085),U(.09,.12),-.06,h,U(-.4,.4),U(.05,.12),(0,.08),6,.2,.9,1)
    for i in range(5):   # fallen blocks
        x=-.42+i*.21+U(-.05,.05);s=U(.045,.105);add(chunk,k+600+i,(x,-.235+U(-.035,.03)),s*U(1,1.4),s,-.05,s*U(.8,1.7),U(0,6.28),.1,(U(-.2,.2),U(-.1,.2)),int(U(5,8)),.25,.9,2)
    def lay(p):   # beds: thin level grooves that wander, the same all along the cliff
        z=p[...,2]+.02*fbm(p*np.array([2,2,1]),2,sd+8);return np.exp(-(np.abs(noise(np.stack([p[...,0]*0+sd,p[...,0]*.7,z*8],-1),5))/.05)**2)*np.clip(fbm(p*np.array([5,5,3]),2,sd+12)*4+.3,0,1)
    def W(p):return p+.014*np.stack([fbm(p*3.4,2,sd+1),fbm(p*3.4,2,sd+2),fbm(p*3.4,2,sd+3)],-1)
    def F(p):
        w=W(p);d=near(fs[0],w)
        for f_ in fs[1:]:
            e=near(f_,w);a=np.minimum(d,e);d=a+.016*np.exp(-np.abs(d-e)/.011)*np.exp(-np.clip(np.abs(a),0,1)/.03)
        g=fbm(p*np.array([9,9,5]),3,sd+30);d=d+.007*lay(p)+.011*g+.012*np.clip(np.abs(noise(p*np.array([6,6,3.5]),sd+40))*-6+.45,0,.45);return d*.75
    def K(p):
        w=W(p);b=None
        for f_ in fs:
            m=np.abs(w-f_.c).max(-1)<f_.r+.03;d=np.full(m.shape,9.);e=d*0
            if m.any():d[m],e[m]=f_(w[m],True)
            if b is None:b,k_=d,e
            else:k_=np.where(d<b,e,k_);b=np.minimum(b,d)
        return k_
    return F,K
def trim(o):   # what lies inside the hill is never seen
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,.24,0),plane_no=(0,1,0),clear_outer=True);bm.to_mesh(o.data);bm.free();return o
gpu()
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
if bpy.context.scene.world is None:bpy.context.scene.world=bpy.data.worlds.new('w')
lows=[];his=[]
if ONE is not None:
    F,K=cliff(ONE+1);h=sculpt(F,(-.62,-.42,-.1),(.62,.36,1.28),CELL,K);h.name=f'hi{ONE}';l=trim(lower(h,2600,f'cliff{ONE}',-.03));print('CLIFF',ONE,len(h.data.polygons),len(l.data.polygons),time.strftime('%H:%M:%S'),flush=True)
    bpy.data.libraries.write(os.path.join(OUT,f'piece{ONE}.blend'),{h,l});sys.stdout.flush();os._exit(0)
pip='--python' not in ARGV
J=[subprocess.Popen(([sys.executable,os.path.abspath(__file__)] if pip else [bpy.app.binary_path,'-b','--factory-startup','--python',os.path.abspath(__file__)])+['--',OUT,str(RES),str(CELL),str(i)]) for i in range(4)]
assert not any(j.wait() for j in J)
for i in range(4):
    with bpy.data.libraries.load(os.path.join(OUT,f'piece{i}.blend')) as(a,b):b.objects=[f'hi{i}',f'cliff{i}']
    for o in b.objects:bpy.context.scene.collection.objects.link(o)
    his.append(b.objects[0]);lows.append(b.objects[1])
unwrap(lows);bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'cliff.blend')) if RES>1024 else 0
D=bake('cliff',lows,his,.008,False)
for o in lows:
    D['mesh_'+o.name]=meshdata(o);f=o.copy();f.data=o.data.copy();bpy.context.scene.collection.objects.link(f);thin(f,560);D['mesh_'+o.name+'_l']=meshdata(f);print('MESH',o.name,len(D['mesh_'+o.name])//3,len(D['mesh_'+o.name+'_l'])//3,'h %.2f'%D['mesh_'+o.name][:,2].max(),flush=True)
np.savez(os.path.join(OUT,'cliff.npz'),**D);print('DONE')
