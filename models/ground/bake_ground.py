# Foundry Siege mineral ground, step 1 (Blender): the ground round each kind of ore, as a repeating square of real loose stones on packed fines, seen from above.
# blender -b --factory-startup --python bake_ground.py -- <work folder> <io|co|coal> [picture size, 1024] [samples, 32]
# Looks follow photographs of the real thing (dev/NOTES.md): iron = rust fines with rounded gravel and blue-grey haematite bits; copper = tan, iron-stained rubble
# with green crust in the gaps and films over the stones, a few blue specks; coal = sharp flat shards, black slack, grey dust and a little ochre bloom.
# Writes <work>/ps/gr_<kind>_{col,ao,dust,misc,hgt,nrm}.png for ground_ps.jsx and finish_ground.py. misc: red = stone, green = shine, blue = crust.
# Everything repeats at the edges: stones that cross one are there twice, the fines come from noise that wraps, and stone patterns are fixed to the stone.
import bpy,sys,os,math,time
import numpy as np
A=sys.argv[sys.argv.index('--')+1:];OUT=A[0];K=A[1];RES=int(A[2]) if len(A)>2 else 1024;SPP=int(A[3]) if len(A)>3 else 32
os.makedirs(OUT+'/ps',exist_ok=True);T0=time.time()
SIZE=3.0  # metres one repeat covers (js/87-mineral-ground.js MG_M)
C={
 'io':dict(seed=11,n=4600,r=(.007,.068),pw=2.5,cuts=(10,15),round=.45,flat=.75,sink=.36,bare=.58,bump=.05,
   fines=((.200,.100,.064),(.275,.150,.094)),stones=[(.42,(.175,.085,.058)),(.26,(.235,.128,.072)),(.12,(.33,.195,.095)),(.15,(.135,.128,.140)),(.05,(.36,.29,.22))],
   dust=(.26,.125,.072),dusty=.55,shine=(.10,.5),crust=None),
 'co':dict(seed=23,n=3900,r=(.007,.088),pw=2.35,cuts=(11,16),round=.12,flat=.66,sink=.36,bare=.55,bump=.055,
   fines=((.20,.165,.11),(.285,.235,.155)),stones=[(.40,(.235,.175,.115)),(.24,(.185,.118,.075)),(.18,(.30,.255,.185)),(.12,(.31,.175,.095)),(.06,(.165,.15,.13))],
   dust=(.265,.215,.14),dusty=.45,shine=(.06,.28),crust=((.085,.185,.150),(.175,.315,.255),(.075,.12,.225))),
 'coal':dict(seed=37,n=5000,r=(.006,.088),pw=2.35,cuts=(11,16),round=.08,flat=.42,sink=.28,bare=.55,bump=.04,
   fines=((.075,.068,.060),(.165,.150,.125)),stones=[(.62,(.045,.045,.052)),(.26,(.070,.069,.075)),(.11,(.11,.104,.098)),(.01,(.17,.135,.075))],
   dust=(.155,.142,.12),dusty=.32,shine=(.08,.45),crust=None)}[K]
rng=np.random.default_rng(C['seed'])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
def pnoise(n,cells,seed):
    """noise on an n x n square that wraps, 0..1"""
    g=np.random.default_rng(seed).random((cells,cells));t=np.arange(n)/n*cells;i=t.astype(int);f=t-i;f=f*f*(3-2*f);j=(i+1)%cells
    a=g[np.ix_(i,i)]*(1-f)[None]+g[np.ix_(i,j)]*f[None];b=g[np.ix_(j,i)]*(1-f)[None]+g[np.ix_(j,j)]*f[None];return a*(1-f)[:,None]+b*f[:,None]
def pfbm(n,cells,seed,oct=5,gain=.5):
    s=0;w=0;a=1
    for o in range(oct):
        if cells*2**o>n//2:break
        s=s+a*pnoise(n,cells*2**o,seed+o*13);w+=a;a*=gain
    return s/w
# ---- the packed fines: a height field; vertex colours carry what the material needs
G=768;h=pfbm(G,3,C['seed']+1,3);fine=pfbm(G,24,C['seed']+2,5,.62);dens=pfbm(G,4,C['seed']+3,4,.55);dens=(dens-dens.min())/(dens.max()-dens.min())
crk=1-np.abs(2*pfbm(G,5,C['seed']+4,4)-1);crk=np.clip((crk-.955)/.04,0,1)
H=(h-.5)*C['bump']*1.6+(fine-.5)*.022-crk*.002
def field(F,x,y):i=(np.asarray(x)/SIZE%1*G).astype(int)%G;j=(np.asarray(y)/SIZE%1*G).astype(int)%G;return F[j,i]
M=int(G*1.1);e=(M-G)//2;ii=np.arange(-e,G+e+1);X,Y=np.meshgrid(ii*SIZE/G,ii*SIZE/G);Z=H[np.ix_(ii%G,ii%G)];n=len(ii)
me=bpy.data.meshes.new('fines');v=np.stack([X,Y,Z],-1).reshape(-1,3).astype(np.float32);q=np.arange((n-1)*(n-1)).reshape(n-1,n-1)+np.arange(n-1)[:,None];F=np.stack([q,q+1,q+n+1,q+n],-1).reshape(-1,4)
me.from_pydata([],[],[]);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32));me.update()
me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
tone=pfbm(G,6,C['seed']+5,5,.6);crust=pfbm(G,5,C['seed']+6,5,.58);speck=pfbm(G,40,C['seed']+7,3,.6)
at=me.color_attributes.new('f','FLOAT_COLOR','POINT');ix=np.ix_(ii%G,ii%G);at.data.foreach_set('color',np.stack([tone[ix],crust[ix],speck[ix],fine[ix]],-1).astype(np.float32).ravel())
ground=bpy.data.objects.new('fines',me);col.objects.link(ground)
# ---- stone shapes: a ball cut by random planes, corners worn by 'round', a little roughness
import bmesh
from mathutils import Vector,noise
P=[]
for k in range(14):
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=5,radius=1);nc=int(rng.integers(*C['cuts']));D=rng.normal(size=(nc,3));D/=np.linalg.norm(D,axis=1)[:,None];o=.5+rng.random(nc)*.35;off=Vector(rng.random(3)*50)
    d=np.array([p.co[:] for p in b.verts]);dot=d@D.T;r=np.where(dot>1e-3,o/np.maximum(dot,1e-3),9.);
    s=34 if C['round']<.2 else 9 if C['round']<.4 else 5.5;R=(np.sum(np.clip(r,.2,3)**-s,1)+(1 if C['round']>.3 else .02))**(-1/s)   # soft minimum: smaller power = rounder corners
    for p,rr in zip(b.verts,R):
        c=p.co*float(rr);n1=noise.noise(c*2.2+off)*.09+noise.noise(c*6+off)*.035+noise.noise(c*17+off)*.014
        if K=='coal':n1=noise.noise(c*2+off)*.03+(math.floor(c.z*9+noise.noise(c*2+off)*1.2)%2)*.03   # thin seams along the sides
        p.co=c*(1+n1)
    m=bpy.data.meshes.new('s%d'%k);b.to_mesh(m);b.free();m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool));m.set_sharp_from_angle(angle=math.radians(28 if C['round']<.2 else 50));P.append(m)
# ---- scatter: many small, few large; they gather where 'dens' is high; big ones first, none through another
u=rng.random(C['n']);r0,r1=C['r'];a=1-C['pw'];rad=(r0**a+(r1**a-r0**a)*u)**(1/a);rad=np.sort(rad)[::-1];cell={};count=0;w=np.array([s[0] for s in C['stones']]);w/=w.sum()
for r in rad:
    for tr in range(12):
        x,y=rng.random(2)*SIZE;dn=float(field(dens,x,y))
        if dn<C['bare']*(.75+.5*rng.random()) and rng.random()<.93:continue
        cs=.11;gx,gy=int(x/cs),int(y/cs);nb=int(SIZE/cs);R=int(math.ceil((r+r1)/cs));bad=False
        for j in range(-R,R+1):
            for i in range(-R,R+1):
                for(px,py,pr)in cell.get(((gx+i)%nb,(gy+j)%nb),()):
                    dx=abs(px-x);dy=abs(py-y);dx=min(dx,SIZE-dx);dy=min(dy,SIZE-dy)
                    if dx*dx+dy*dy<((r+pr)*.80)**2:bad=True;break
                if bad:break
            if bad:break
        if bad:continue
        cell.setdefault((gx%nb,gy%nb),[]).append((x,y,r));count+=1
        z=float(field(H,x,y));f=C['flat'];sx,sy=.8+.45*rng.random(2);rot=(rng.normal()*.28,rng.normal()*.28,rng.random()*6.283);kind=int(rng.choice(len(w),p=w));idc=(C['stones'][kind][1]);t=.8+.4*rng.random();m=P[int(rng.integers(len(P)))];film=rng.random()
        for ox in(-SIZE,0,SIZE):
            for oy in(-SIZE,0,SIZE):
                if not(-.12<x+ox<SIZE+.12 and -.12<y+oy<SIZE+.12):continue
                ob=bpy.data.objects.new('p',m);ob.location=(x+ox,y+oy,z+r*f*(.62-C['sink']*1.1));ob.rotation_euler=rot;ob.scale=(r*1.35*sx,r*1.35*sy,r*1.35*f);ob.color=(idc[0]*t,idc[1]*t,idc[2]*t,film);ob.pass_index=int(kind);ob['s']=float((x*37.7+y*91.3)%7);col.objects.link(ob)
        break
print('stones',count,round(time.time()-T0,1),flush=True)
# ---- materials: every output is a flat light, so the picture holds the raw numbers
class N:
    def __init__(s,m):m.use_nodes=True;s.t=m.node_tree;s.t.nodes.clear()
    def a(s,ty,i={},**k):
        n=s.t.nodes.new('ShaderNode'+ty)
        for a,b in k.items():setattr(n,a,b)
        for a,b in i.items():
            if isinstance(b,(bpy.types.Node,)):b=b.outputs[0]
            if isinstance(b,bpy.types.NodeSocket):s.t.links.new(b,n.inputs[a])
            else:n.inputs[a].default_value=b if not(isinstance(b,tuple) and len(b)==3 and n.inputs[a].type=='RGBA') else (*b,1)
        return n
    def m(s,op,a,b=0.):return s.a('Math',{0:a,1:b},operation=op).outputs[0]
    def sm(s,e0,e1,x):return s.a('MapRange',{0:x,1:e0,2:e1,3:0.,4:1.},interpolation_type='SMOOTHSTEP').outputs[0]
    def mix(s,f,a,b):
        n=s.t.nodes.new('ShaderNodeMix');n.data_type='RGBA'
        for i,v in((0,f),(6,a),(7,b)):
            if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,n.inputs[i])
            else:n.inputs[i].default_value=v if not isinstance(v,tuple) else (*v,1)
        return n.outputs[2]
    def rgb(s,r,g,b):return s.a('CombineColor',{0:r,1:g,2:b}).outputs[0]
def common(n,c,dust,misc,W):
    g=n.a('NewGeometry');p=n.a('SeparateXYZ',{0:g.outputs['Position']}).outputs[2];hh=n.m('ADD',n.m('MULTIPLY',p,1/.24),.35)
    nn=n.a('VectorMath',{0:g.outputs['Normal'],1:(.5,.5,.5),2:(.5,.5,.5)},operation='MULTIPLY_ADD').outputs[0]
    ao=n.a('AmbientOcclusion',{'Distance':.09},samples=16);W.update(col=c,dust=n.rgb(dust,dust,dust),misc=misc,hgt=n.rgb(hh,hh,hh),nrm=nn,ao=ao.outputs['Color'])
    W['e']=n.a('Emission');o=n.a('OutputMaterial');n.t.links.new(W['e'].outputs[0],o.inputs[0]);W['t']=n.t
MATS=[]
def crusts(n,c,k,sp):
    lo,hi,bl=C['crust'];g=n.mix(sp,lo,hi);g=n.mix(n.sm(.70,.74,n.a('TexNoise',{'Vector':n.a('TexCoord').outputs['Object'],'Scale':3.,'Detail':3.}).outputs[0]),g,bl);return n.mix(k,c,g)
def fines():
    m=bpy.data.materials.new('fines');n=N(m);W={};f=n.a('Attribute',attribute_name='f');s=n.a('SeparateColor',{0:f.outputs[0]});fa=f.outputs['Alpha'];c=n.mix(n.sm(.3,.7,s.outputs[0]),*C['fines']);c=n.mix(n.m('MULTIPLY',n.sm(.62,.38,fa),.45),c,n.mix(.55,c,(0.,0.,0.)));c=n.mix(n.m('MULTIPLY',n.sm(.58,.72,s.outputs[2]),.5),c,C['dust'])
    k=0.
    if C['crust']:   # green gathers in patches between the stones, thin at its edges; blue only as specks in it
        lo,hi,bl=C['crust'];k=n.m('MULTIPLY',n.sm(.50,.62,n.m('ADD',s.outputs[1],n.m('MULTIPLY',n.m('SUBTRACT',fa,.5),.35))),.85);gc=n.mix(n.sm(.35,.68,s.outputs[2]),lo,hi);gc=n.mix(n.m('MULTIPLY',n.sm(.56,.70,s.outputs[2]),n.sm(.60,.68,s.outputs[1])),gc,bl);c=n.mix(k,c,gc)
    if K=='coal':c=n.mix(n.m('MULTIPLY',n.sm(.60,.74,s.outputs[1]),.35),c,(.23,.18,.085))   # ochre bloom
    common(n,c,1.,n.rgb(0.,C['shine'][0],k),W);MATS.append(W);return m
def stone():
    m=bpy.data.materials.new('stone');n=N(m);W={};oi=n.a('ObjectInfo');v=n.a('TexCoord').outputs['Object'];off=n.a('VectorMath',{0:v,1:n.a('CombineXYZ',{0:n.m('MULTIPLY',n.a('SeparateColor',{0:oi.outputs['Color']}).outputs[0],311.),1:n.m('MULTIPLY',oi.outputs['Alpha'],47.),2:0.}).outputs[0]},operation='ADD').outputs[0]
    b=n.a('TexNoise',{'Vector':off,'Scale':2.2,'Detail':6.,'Roughness':.65}).outputs[0];gr=n.a('TexNoise',{'Vector':off,'Scale':11.,'Detail':3.}).outputs[0];c=oi.outputs['Color'];c=n.mix(n.m('MULTIPLY',n.sm(.35,.65,b),.6),n.mix(.45,c,(0.,0.,0.)),n.mix(.10,c,(1.,.9,.8)));c=n.mix(n.m('MULTIPLY',n.sm(.55,.75,gr),.35),c,n.mix(.5,c,(0.,0.,0.)))
    g=n.a('NewGeometry');nz=n.a('SeparateXYZ',{0:g.outputs['Normal']}).outputs[2];pz=n.a('SeparateXYZ',{0:v}).outputs[2]
    # fines cling low on the sides and lie in a thin film on top
    d=n.m('MAXIMUM',n.sm(.25,-.35,n.m('ADD',pz,n.m('MULTIPLY',n.m('SUBTRACT',b,.5),1.2))),n.m('MULTIPLY',n.m('MULTIPLY',n.sm(.55,.95,nz),n.sm(.42,.66,b)),1.));d=n.m('MULTIPLY',d,C['dusty']);c=n.mix(d,c,C['dust']);k=0.
    if C['crust']:
        k=n.m('MULTIPLY',n.sm(.60,.72,n.m('ADD',n.a('TexNoise',{'Vector':off,'Scale':1.1,'Detail':5.,'Roughness':.55}).outputs[0],n.m('MULTIPLY',n.m('SUBTRACT',oi.outputs['Alpha'],.5),.42))),.85);c=crusts(n,c,k,n.sm(.30,.70,b))
    dark=n.a('SeparateColor',{0:oi.outputs['Color']}).outputs[0];sh=n.m('MULTIPLY',n.m('SUBTRACT',1.,d),C['shine'][1])
    if K=='io':sh=n.m('MULTIPLY',sh,n.sm(.17,.12,dark))   # only the haematite bits shine
    if K=='co':sh=n.m('MULTIPLY',sh,n.m('ADD',.4,k))
    if K=='coal':sh=n.m('MULTIPLY',sh,n.sm(.10,.04,dark))
    common(n,c,d,n.rgb(1.,n.m('MAXIMUM',sh,C['shine'][0]*.6),k),W);MATS.append(W);return m
ground.data.materials.append(fines());st=stone()
for m in P:m.materials.append(st)
# ---- camera straight down, raw numbers out
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=SIZE;cd.clip_end=20;co=bpy.data.objects.new('c',cd);co.location=(SIZE/2,SIZE/2,5);col.objects.link(co);sc.camera=co
r=sc.render;r.engine='CYCLES';r.resolution_x=r.resolution_y=RES;r.film_transparent=False;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.cycles.pixel_filter_type='BLACKMAN_HARRIS';sc.cycles.filter_width=1.2;sc.view_settings.view_transform='Raw';sc.display_settings.display_device='sRGB';sc.view_settings.look='None'
r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB'
try:   # a graphics card, if this Blender can use one
    pf=bpy.context.preferences.addons['cycles'].preferences
    for ty in('OPTIX','CUDA','HIP','ONEAPI'):
        try:pf.compute_device_type=ty;pf.get_devices()
        except Exception:continue
        if any(d.type==ty for d in pf.devices):
            for d in pf.devices:d.use=d.type==ty
            sc.cycles.device='GPU';print('device',ty);break
except Exception as x:print('cpu',x)
r.use_persistent_data=True
for p in('col','ao','dust','misc','hgt','nrm'):
    for W in MATS:W['t'].links.new(W[p],W['e'].inputs[0])
    r.image_settings.color_depth='16' if p=='hgt' else '8';sc.cycles.samples=SPP*2 if p=='ao' else SPP;r.filepath=f'{OUT}/ps/gr_{K}_{p}.png';bpy.ops.render.render(write_still=True)
print('done',K,round(time.time()-T0,1),flush=True)
