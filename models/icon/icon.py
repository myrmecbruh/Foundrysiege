# Foundry Siege app icon options. blender -b <blend> -P icon.py -- <A|B|C|D> <size> <outdir>
import bpy,bmesh,sys,math,os
from mathutils import Vector as V, Matrix
opt,size,out=sys.argv[sys.argv.index('--')+1:][:3]; size=int(size)
M="Z:\\Claude_playground\\foundry-siege-models\\"
S=bpy.context.scene; D=bpy.data
def keep(names):
    for o in list(D.objects):
        if o.name not in names: D.objects.remove(o,do_unlink=True)
def link(o): S.collection.objects.link(o); return o
def mat(name,col,metal,rough,emit=None,es=0,wear=None,bump=.12,paint=False):
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if emit:
        b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es; return m
    tc=n.new('ShaderNodeTexCoord')
    def noise(sc,det=6,stretch=None):
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=det
        if stretch:
            mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs['Vector'])
        else: L.new(tc.outputs['Object'],t.inputs['Vector'])
        return t.outputs[0]
    def ramp(s,a,b_):
        r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=a; r.inputs[2].default_value=b_; L.new(s,r.inputs[0]); return r.outputs[0]
    def math_(op,a,b_):
        r=n.new('ShaderNodeMath'); r.operation=op; r.use_clamp=True
        for i,x in enumerate((a,b_)):
            if isinstance(x,(int,float)): r.inputs[i].default_value=x
            else: L.new(x,r.inputs[i])
        return r.outputs[0]
    # burnished corners: bevel normal against the true normal
    bv=n.new('ShaderNodeBevel'); bv.inputs['Radius'].default_value=.05; bv.samples=8
    g=n.new('ShaderNodeNewGeometry'); dt=n.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'
    L.new(bv.outputs[0],dt.inputs[0]); L.new(g.outputs['Normal'],dt.inputs[1])
    e=ramp(math_('SUBTRACT',1,dt.outputs['Value']),.004,.06); e=math_('MULTIPLY',e,ramp(noise(5),.32,.5))
    if paint: e=math_('MAXIMUM',e,ramp(noise(7,9),.60,.63))
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(e,mx.inputs[0]); mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(.62,.62,.64,1); L.new(mx.outputs[2],b.inputs['Base Color'])
    L.new(math_('MAXIMUM',e,metal),b.inputs['Metallic'])
    r=ramp(noise(3,8),.3,.7); mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=rough-.1; mr.inputs[4].default_value=rough+.14; L.new(r,mr.inputs[0]); L.new(mr.outputs[0],b.inputs['Roughness'])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.03
    L.new(math_('ADD',math_('MULTIPLY',noise(2.2,3),.7),math_('MULTIPLY',noise(14,4,(1,1,9)),.25)),bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def obj(name,bm,m,bev=.03,seg=3):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=D.meshes.new(name); bm.to_mesh(me); bm.free(); o=link(D.objects.new(name,me)); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    if bev:
        k=o.modifiers.new('b','BEVEL'); k.width=bev; k.segments=seg; k.limit_method='ANGLE'; k.angle_limit=math.radians(28); k.harden_normals=True
    return o
def loft(name,rings,m,bev=.03,cap=True):
    bm=bmesh.new(); R=[[bm.verts.new(p) for p in r] for r in rings]; n=len(R[0])
    for a,b in zip(R,R[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    if cap: bm.faces.new(R[0]); bm.faces.new(R[-1])
    return obj(name,bm,m,bev)
def oct_(hx,hy,c,z): return [V((x,y,z)) for x,y in ((hx-c,-hy),(hx,-hy+c),(hx,hy-c),(hx-c,hy),(-hx+c,hy),(-hx,hy-c),(-hx,-hy+c),(-hx+c,-hy))]
def box(name,c,h,m,bev=.03,ch=.06,rot=None):
    o=loft(name,[oct_(h[0],h[1],ch,-h[2]),oct_(h[0],h[1],ch,h[2])],m,bev); o.location=c
    if rot: o.rotation_euler=rot
    return o
def aim(o,t): o.rotation_euler=(V(t)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,t,e,col,sz,vis=True):
    l=D.lights.new('l','AREA'); l.energy=e; l.color=col; l.size=sz; o=link(D.objects.new('l',l)); o.location=p; aim(o,t); o.visible_camera=False; return o
def cam(p,t,lens,roll=0):
    c=D.cameras.new('c'); c.lens=lens; o=link(D.objects.new('c',c)); o.location=p; aim(o,t); o.rotation_euler.rotate_axis('Z',roll); S.camera=o; c.clip_end=500
def world(top,bot,s):
    w=D.worlds.new('w'); S.world=w; w.use_nodes=True; n=w.node_tree.nodes; L=w.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB')
    L.new(tc.outputs['Generated'],sp.inputs[0]); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; L.new(sp.outputs[2],mr.inputs[0]); L.new(mr.outputs[0],r.inputs[0])
    r.color_ramp.elements[0].position=.42; r.color_ramp.elements[0].color=(*bot,1); r.color_ramp.elements[1].position=.75; r.color_ramp.elements[1].color=(*top,1); L.new(r.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=s
def hotmat(rad,cx=1,cy=1,cz=1):
    m=D.materials.new('hot'); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links; n.remove(n['Principled BSDF']); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(cx/rad,cy/rad,cz/rad)
    ln=n.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],ln.inputs[0])
    c=n.new('ShaderNodeValToRGB'); L.new(ln.outputs['Value'],c.inputs[0]); e=c.color_ramp.elements; e[0].position=.25; e[0].color=(1,.93,.68,1); e[1].position=1; e[1].color=(1,.17,.012,1); k=e.new(.62); k.color=(1,.56,.10,1)
    em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=1.25; L.new(c.outputs[0],em.inputs[0]); L.new(em.outputs[0],n['Material Output'].inputs[0]); return m
def dimglow():
    for m in D.materials:
        if m.name.startswith('FE2_Glow') and m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type=='EMISSION': n.inputs[1].default_value=1.3; [m.node_tree.links.remove(l) for i in n.inputs for l in list(i.links)]; n.inputs[0].default_value=(1,.10,.55,1)
                if n.type=='BSDF_PRINCIPLED':
                    for k in ('Emission Color','Emission Strength'):
                        for l in list(n.inputs[k].links): m.node_tree.links.remove(l)
                    n.inputs['Emission Strength'].default_value=1.3; n.inputs['Emission Color'].default_value=(1,.10,.55,1); n.inputs['Base Color'].default_value=(0,0,0,1)
HOT=(1,.62,.22); MAG=(1,.05,.55)
def tide():
    with D.libraries.load(M+"enemies\\v2\\enemies_v2.blend") as (a,b): b.materials=["FE2_LiquidMetal","FE2_GlowCore","FE2_GlowEdge"]
    return b.materials
def tendril(pts,r0,m,glow,off=(0,0,0),tp=.75):   # off: one offset for the seam, or one per point
    # one smooth tapering body, and a glowing seam that follows it
    for nm,rad,mt,o in (('t',1,m,V((0,0,0))),('g',.13,glow,off)):
        c=D.curves.new(nm,'CURVE'); c.dimensions='3D'; c.bevel_depth=r0; c.bevel_resolution=10; c.resolution_u=24; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=4; s.use_endpoint_u=True
        for i,p in enumerate(pts):
            k=max(.02,(1-i/(len(pts)-1))**tp); s.points[i].co=(*(V(p)+(V(o[i]) if isinstance(o,list) else V(o))*k),1); s.points[i].radius=k*rad
        ob=link(D.objects.new(nm,c)); c.materials.append(mt)

if opt in 'AEF':   # the furnace mouth: armoured round door, bars, white-hot inside
    keep([]); st=mat('steel',(.27,.285,.32),1,.36); dk=mat('dark',(.03,.032,.038),.9,.5); pn=mat('paint',(.85,.24,.02),0,.42,paint=True)
    hot=hotmat(.95)
    def ring(n,r,y,ph=0): return [V((r*math.sin(i/n*math.tau+ph),y,r*math.cos(i/n*math.tau+ph))) for i in range(n)]
    e8=math.tau/16
    def tube(name,prof,n,m,bev,ph): 
        rr=[ring(n,r/math.cos(math.pi/n) if n==8 else r,y,ph) for r,y in prof]; return loft(name,rr+[rr[0]],m,bev,False)
    tube('outer',[(1.62,.5),(1.62,-.12),(1.45,-.32),(1.22,-.32),(1.16,-.2),(1.16,.5)],8,st,.035,e8)
    tube('inner',[(1.18,.5),(1.18,-.12),(1.08,-.22),(.93,-.22),(.86,-.05),(.86,.5)],64,dk,.02,0)
    for i in range(8):
        a=i/8*math.tau; R=Matrix.Rotation(a,4,'Y')
        o=box('clamp',(0,0,0),(.19,.17,.27),pn if i%2==0 else st,.03,.05); o.matrix_world=R@Matrix.Translation((0,-.36,1.33))
        for z in (-.13,.13):
            b=loft('bolt',[[V((.055*math.cos(k*math.pi/3),.055*math.sin(k*math.pi/3),q)) for k in range(6)] for q in (0,.06)],dk,.01); b.matrix_world=R@Matrix.Translation((0,-.52,1.33+z))@Matrix.Rotation(math.pi/2,4,'X')
    bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=64,radius=.95); box('back',(0,.46,0),(1.12,.05,1.12),dk,.03,.45); o=obj('fire',bm,hot,0); o.rotation_euler=(math.pi/2,0,0); o.location=(0,.3,0)
    for x in (-.44,0,.44) if opt=='A' else ():
        h=math.sqrt(.92**2-x*x); box('bar',(x,-.04,0),(.095,.12,h),dk,.03,.05)
    if opt=='A': box('cross',(0,-.1,0),(.9,.09,.1),st,.03,.04)
    else:   # the Tide spirals out of the fire: E inside the mouth, F big, over the rim
        liq,gc,ge=tide(); N=64; P=[]; O=[]; big=opt=='F'
        T,R0,R1,A0,r0=(1.95,1.2,.10,math.radians(205),.27) if big else (1.9,.84,.07,math.radians(215),.21)
        for i in range(N):
            t=i/(N-1); a=A0-t*T*math.tau; q=min(1,t/.22); q=q*q*(3-2*q)
            rad=(R0+(R1-R0)*t**.85)*(.5+.5*q); y=.75-(1.35 if big else .95)*q-(.25 if big else .15)*t
            d=V((math.cos(a),0,math.sin(a))); P.append(d*rad+V((0,y,0))); O.append((d*.45+V((0,-.9,0))).normalized()*r0*.96)
        tendril(P,r0,liq,gc,O,.8)
    light((0,.15,0),(0,-3,0),60,HOT,1.6); light((-3,-4,4),(0,0,0),420,(.75,.85,1),2.5); light((4,-3,1),(0,0,0),160,(1,.75,.5),2); light((0,-3,-4),(0,0,0),60,MAG,2)
    world((.5,.58,.75),(.05,.03,.05),.5); cam((-.9,-7.2,.7),(0,0,0),66)
elif opt=='B': # the Stalker against the furnace light
    keep([o.name for o in D.objects if o.name.startswith('Stalker')])
    c=V((5,-3.2,0)); F=os.environ.get('F','0')
    light(c+V((-4*math.sin(math.radians(float(F))),4*math.cos(math.radians(float(F))),2.4)),c+V((0,0,.8)),900,(1,.45,.12),4); light(c+V((-3,-3,4)),c+V((0,0,.8)),150,(.6,.7,1),1.5); light(c+V((3,-2,1)),c+V((0,0,.8)),90,MAG,1.5)
    world((.30,.22,.35),(.25,.07,.02),.6); a=math.radians(float(F)); cam(c+V((3.1*math.sin(a),-3.1*math.cos(a),.5)),c+V((.07*math.cos(a),.07*math.sin(a),.76)),39)
elif opt=='C': # the Anvil: white-hot bar on top, the Tide coiled round it
    keep([]); st=mat('steel',(.36,.375,.42),1,.33); dk=mat('dark',(.17,.18,.2),1,.42); hot=hotmat(.95,1,1.5,1.5); liq,gc,ge=tide()
    loft('foot',[oct_(1.08,.66,.16,0),oct_(1.08,.66,.16,.2),oct_(.86,.52,.14,.36)],dk,.03)
    loft('waist',[oct_(.86,.50,.14,.34),oct_(.52,.36,.1,.62),oct_(.5,.35,.1,.8),oct_(.82,.46,.1,1.08)],st,.03)
    loft('head',[oct_(.98,.48,.08,1.04),oct_(1.06,.5,.08,1.12),oct_(1.06,.5,.08,1.5)],st,.035)
    rr=[]
    for i in range(15):
        t=i/14; w=.42*(1-t**1.7)+.015; zt=1.44+.06*t; h=.46*(1-t**1.5)+.02; x=1.02+1.05*t
        rr.append([V((x,w*math.cos(k*math.tau/28),zt-h/2+h/2*max(-1,min(1,1.25*math.sin(k*math.tau/28))))) for k in range(28)])
    loft('horn',rr,st,.02); 
    loft('heel',[[V((x,y,z)) for y,z in ((-w,zb),(w,zb),(w,1.5),(-w,1.5))] for x,w,zb in ((-1.0,.44,1.1),(-1.5,.4,1.3))],st,.035)
    box('bar',(-.15,-.02,1.62),(.62,.17,.12),hot,.04,.05,(0,0,.18))
    P=[(-3.4,-.6,-.75),(-2.2,-.75,-.15),(-1.2,-.85,.3),(-.2,-.98,.62),(.75,-.72,.8),(.95,.1,.95),(.6,.85,1.15),(-.5,.95,1.5),(-1.55,.6,1.95),(-1.65,-.1,2.6),(-.95,-.3,2.95),(-.35,-.3,2.55),(-.4,-.3,2.2)]
    tendril(P,.33,liq,gc,(.03,-.24,.2))
    light((-.15,-.05,1.85),(-.15,0,3),25,HOT,.9); light((-3,-4,4.5),(0,0,1),420,(.75,.85,1),2.4); light((3.5,2.5,3),(0,0,1),380,(1,.5,.2),2.5); light((-4,1.5,1),(0,0,1),220,MAG,2)
    world((.45,.5,.7),(.06,.03,.06),.55); cam((1.5,-6.6,3.0),(.16,0,1.42),58)
elif opt=='D': # the gun turret, from low down
    keep(['BTX_gunA']); o=D.objects['BTX_gunA']; bb=[o.matrix_world@V(q) for q in o.bound_box]; o.location-=sum(bb,V())/8-V((0,0,.48))
    F=float(os.environ.get('F','30')); a=math.radians(F)
    light((-3,-4,4),(0,0,.5),380,(.8,.88,1),2.2); light((3,3,2),(0,0,.5),420,(1,.45,.12),2.5); light((3.5,-2,.6),(0,0,.5),120,MAG,1.5)
    world((.5,.5,.7),(.12,.05,.04),.6); cam((5*math.sin(a),-5*math.cos(a),1.2),(0,0,.44),68)
dimglow()
R=S.render; R.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.refresh_devices()
for d in p.devices: d.use=d.type=='OPTIX'
S.cycles.device='GPU'; S.cycles.samples=160 if size>600 else 48; S.cycles.use_denoising=True; S.cycles.max_bounces=8
R.resolution_x=R.resolution_y=size; R.resolution_percentage=100; R.film_transparent=True; R.use_compositing=False; S.use_nodes=False if hasattr(S,'use_nodes') else None
S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.view_settings.exposure=0
for l in D.lights: l.energy*=.5
R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; R.filepath=out+"\\"+opt+os.environ.get('F','')+'.png'
bpy.ops.render.render(write_still=True); print('RENDERED',R.filepath)
