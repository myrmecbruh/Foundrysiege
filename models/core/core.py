# The enemy core and its wells: smooth liquid metal, grown in Blender (bpy 5.3), with baked bone frames for js/34-enemies.js.
# usage: python3 core.py <out .js> [render.png]     (python with bpy, or blender -b -P core.py -- <out .js>)
# The core is modelled with its horns open. Bones close them (sealed), open them (when the last well has fallen) and let it all sink (dying).
import bpy,sys,math,json,base64
import numpy as np
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
PI=math.pi;rng=np.random.default_rng(7)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def tube(name,P,R,seg=20):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=seg//4;c.use_fill_caps=True
    s=c.splines.new('POLY');s.points.add(len(P)-1)
    for p,q,r in zip(s.points,P,R):p.co=(q[0],-q[2],q[1],1);p.radius=float(r)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return o
def ball(name,p,r,sub=5,sc=(1,1,1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=(p[0],-p[2],p[1]));o=bpy.context.object;o.name=name;o.scale=sc;return o
def fuse(objs,voxel,smooth):
    """join, one skin, melted together"""
    dg=bpy.context.evaluated_depsgraph_get();ms=[]
    for o in objs:
        m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));m.transform(o.matrix_world);ms.append(m)
    import bmesh
    b=bmesh.new()
    for m in ms:b.from_mesh(m)
    m=bpy.data.meshes.new('skin');b.to_mesh(m);b.free();o=bpy.data.objects.new('skin',m);bpy.context.collection.objects.link(o)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=voxel;r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=smooth
    for q in objs:q.hide_render=True;q.hide_viewport=True
    return o
def lods(o,tris):
    out=[]
    for n in tris:
        d=o.modifiers.new('d','DECIMATE');bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
        o.modifiers.remove(d);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));m.calc_loop_triangles();full=len(m.loop_triangles)
        d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,n/full);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
        m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));m.calc_loop_triangles();o.modifiers.remove(d)
        m.transform(o.matrix_world);v=np.array([(q.co.x,q.co.z,-q.co.y) for q in m.vertices]);nn=np.array([(q.normal.x,q.normal.z,-q.normal.y) for q in m.vertices]);t=np.array([q.vertices[:] for q in m.loop_triangles],dtype=np.int32)
        out.append((v,nn,t))
    return out
# ---- matrices, 3 x 4 ----
def rot(ax,a):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);x,y,z=ax;c,s=math.cos(a),math.sin(a);C=1-c
    M=np.eye(4);M[:3,:3]=[[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]];return M
def tr(p):M=np.eye(4);M[:3,3]=p;return M
def scl(s):return np.diag([*s,1.])
at=lambda p,M:tr(p)@M@tr(-np.asarray(p,float))
# ---- the core ----
NH=7;HORN=[]
for i in range(NH):
    a=i/NH*2*PI+(rng.random()-.5)*.28;H=[23,16.5,20,15.5,21.5,17,18.5][i];T=np.linspace(0,1,49)
    ro=5.2+6.4*np.sin(T*2.3)-7.6*T**2.4;y=-.6+H*T**1.08;th=a+.62*T**1.6
    P=np.stack([ro*np.cos(th),y,ro*np.sin(th)],1);R=1.75*(1-T)**.75*(1-.25*np.sin(T*PI))+.05
    HORN.append((a,P,R,T))
PEARL=np.array([0,9.6,0]);PR=4.1
DROP=[(PEARL+np.array([math.cos(b)*r,h,math.sin(b)*r]),s) for b,r,h,s in[(0.4,5.6,1.2,.62),(1.9,5.9,-2.1,.45),(3.1,5.4,2.6,.5),(4.2,6.1,-.6,.75),(5.4,5.7,-2.8,.4)]]
JT=[.04,.27,.5,.74] # where along a horn its joints sit
def core():
    clean();o=[tube('h%d'%i,P,R) for i,(a,P,R,T) in enumerate(HORN)]
    o.append(ball('mound',(0,-.9,0),1,5,(8.2,8.2,2.1)))
    for i in range(NH): # roots running out over the ground
        a=HORN[i][0]+.45;t=np.linspace(0,1,24);r=4+9.5*t;b=a+.5*t*t;o.append(tube('r%d'%i,np.stack([r*np.cos(b),.35-.75*t,r*np.sin(b)],1),1.05*(1-t)**.7+.08))
    return[fuse(o,.16,14),ball('pearl',PEARL,PR,6),*[ball('d%d'%i,p,r,4) for i,(p,r) in enumerate(DROP)]]
def core_bind(part,v):
    n=len(v);J=np.zeros((n,4),int);W=np.zeros((n,4));W[:,0]=1;dN=np.zeros(n)
    if part==1:
        J[:,0]=1;d=v-PEARL;ph=np.arctan2(d[:,2],d[:,0]);c=np.clip(d[:,1]/PR,-1,1);return J,W,PR*np.sqrt(1-c*c)*np.sin(3*ph+3.4*c)/3
    if part>1:J[:,0]=part;p,r=DROP[part-2];d=v-p;return J,W,r*np.sin(np.arctan2(d[:,2],d[:,0])+d[:,1]/r)
    best=np.full(n,1e9);k=np.zeros(n,int);s=np.zeros(n,int)
    for i,(a,P,R,T) in enumerate(HORN):
        d=np.linalg.norm(v[:,None]-P[None],axis=2)-R[None]*.9;q=d.argmin(1);m=d[np.arange(n),q];u=m<best;best[u]=m[u];k[u]=i;s[u]=q[u]
    for i,(a,P,R,T) in enumerate(HORN):
        u=np.where(k==i)[0];t=T[s[u]];b=2+len(DROP)+4*i
        w=np.stack([1-ss(JT[0]-.04,JT[0]+.10,t)]+[ss(JT[j]-(.04 if j==0 else .09),JT[j]+(.10 if j==0 else .09),t)-(ss(JT[j+1]-.09,JT[j+1]+.09,t) if j<3 else 0) for j in range(4)],1)
        w=np.clip(w,0,1);ids=np.array([0,b,b+1,b+2,b+3]);o=np.argsort(-w,axis=1)[:,:4];J[u]=ids[o];ww=np.take_along_axis(w,o,1);W[u]=ww/ww.sum(1,keepdims=True)
        p=P[s[u]];tg=np.gradient(P,axis=0)[s[u]];tg/=np.linalg.norm(tg,axis=1,keepdims=True);e=np.stack([np.cos(a)*np.ones(len(u)),0*t,np.sin(a)*np.ones(len(u))],1);e-=tg*(e*tg).sum(1,keepdims=True);e/=np.linalg.norm(e,axis=1,keepdims=True);f=np.cross(tg,e);d=v[u]-p
        an=np.arctan2((d*f).sum(1),(d*e).sum(1));L=np.linalg.norm(d,axis=1);h=L*np.sin(an-2.6*t*2)
        g=np.arctan2(v[u][:,2],v[u][:,0]);q=np.hypot(v[u][:,0],v[u][:,2]);base=q*np.sin(NH*(g-.12*q))/NH;m=ss(.05,.14,t);dN[u]=np.where(m>.5,h*(1+3*(1-m)),base*(1+3*m))
    return J,W,dN
def core_pose(cl,ph,sink=0.,q=0.):
    """bones: cl 1 = sealed, 0 = open; ph moment of the loop; sink 0..1 dying; q = shudder"""
    w=2*PI*ph;M=[];S=1-.965*ss(.35,1,sink);root=tr([0,-1.6*ss(.8,1,sink),0])@scl([1+.2*ss(.3,1,sink),S,1+.2*ss(.3,1,sink)]);M.append(root)
    drop=ss(.0,.45,sink);p=PEARL+np.array([0,.35*math.sin(w)-1.2*cl*0-(PEARL[1]-1.2)*drop**2,0]);sq=1-.93*ss(.38,.75,sink)
    M.append(tr(p)@scl([1+1.1*ss(.38,.8,sink),sq*(1+.03*math.sin(2*w)),1+1.1*ss(.38,.8,sink)])@rot((.15,1,.1),w)@tr(-PEARL))
    for i,(d,r) in enumerate(DROP):
        k=[1,-1,1,1,-1][i];o=d-PEARL;f=1-.35*cl;a=k*w+0;ca,sa=math.cos(a),math.sin(a);pos=np.array([(o[0]*ca-o[2]*sa)*f,o[1]*f+.5*math.sin(w*2+i),(o[0]*sa+o[2]*ca)*f]);y=PEARL[1]+pos[1];yy=max(.05,y*(1-ss(.05+.05*i,.3+.05*i,sink)))
        M.append(tr([pos[0],yy,pos[2]])@scl([1,1-.85*ss(.25+.05*i,.4+.05*i,sink),1])@tr(-d))
    for i,(a,P,R,T) in enumerate(HORN):
        ax=np.array([-math.sin(a+.3),0,math.cos(a+.3)]);G=root.copy()
        for j in range(4):
            c=P[int(JT[j]*48)];an=cl*[.20,.21,.24,.30][j]*(1+.12*math.sin(i*2.1))+.022*math.sin(w+i*1.7-j*.7)*(1+q*2)-[.35,.5,.6,.7][j]*ss(.05+.03*i,.8,sink)*1.1
            G=G@at(c,rot(ax,an));M.append(G)
    return[m[:3] for m in M]
# ---- a well ----
WT=np.linspace(0,1,40);WP=np.stack([.5*np.sin(WT*3.2),-.4+6.6*WT,.4*np.sin(WT*2.2+.6)-.22],1);WR=2.2*(1-WT)**2.2+.42
def well():
    clean();o=[tube('s',WP,WR),ball('b',WP[-1]+np.array([0,.9,0]),1.5,5,(1,1,1.22))]
    for i in range(5):
        a=i/5*2*PI+.3;t=np.linspace(0,1,30);h=[3.4,2.5,3.9,2.8,3.1][i];r=1.2+2.1*np.sin(t*2.0);b=a+1.0*t;o.append(tube('t%d'%i,np.stack([r*np.cos(b),-.3+h*t**1.25,r*np.sin(b)],1),.5*(1-t)**.7+.03))
    return[fuse(o,.09,10)]
def well_bind(part,v):
    n=len(v);d=np.linalg.norm(v[:,None]-WP[None],axis=2);s=d.argmin(1);t=np.clip(np.maximum(WT[s],(v[:,1]+.4)/6.6*0),0,1);r=np.hypot(v[:,0]-WP[s,0],v[:,2]-WP[s,2]);stem=r<WR[s]*1.35+.15;stem|=v[:,1]>4.6;t=np.where(stem,t,0)
    j=[.12,.4,.68];w=np.stack([1-ss(j[0]-.1,j[0]+.1,t),ss(j[0]-.1,j[0]+.1,t)-ss(j[1]-.1,j[1]+.1,t),ss(j[1]-.1,j[1]+.1,t)-ss(j[2]-.1,j[2]+.1,t),ss(j[2]-.1,j[2]+.1,t)],1);J=np.tile([0,1,2,3],(n,1))
    c=np.stack([WP[s,0],WP[s,2]],1);th=np.arctan2(v[:,2]-c[:,1],v[:,0]-c[:,0]);return J,w,np.maximum(r,.05)*np.sin(2*th+1.1*v[:,1])/2
def well_pose(ph,sink=0.):
    w=2*PI*ph;S=1-.96*ss(.3,1,sink);f=1+.7*ss(.3,1,sink);root=tr([0,-.6*ss(.8,1,sink),0])@scl([f,S,f]);M=[root];G=root
    for j,t in enumerate([.12,.4,.68]):
        c=WP[int(t*39)];G=G@at(c,rot((math.cos(w*1+j),0,math.sin(w+j)),.05*(j+1))@rot((1,0,.4),.75*ss(.0,.7,sink)))
        M.append(G)
    k=1+.07*math.sin(2*w);c=WP[-1]+np.array([0,.9,0]);M[3]=M[3]@at(c,scl([k,2-k,k]));return[m[:3] for m in M]
# ---- pack ----
chunks=[];off=0
def add(a):
    global off
    b=np.ascontiguousarray(a).tobytes();o=off;b+=b'\0'*((4-len(b)%4)%4);chunks.append(b);off+=len(b);return o
def pack(parts,bind,tris):
    L=[lods(o,t) for o,t in zip(parts,tris)];mx=max(np.abs(l[0][0]).max() for l in L)*1.02;out=[]
    for q in range(4):
        V=[];I=[];n0=0
        for k,l in enumerate(L):
            v,nn,t=l[q];J,W,d=bind(k,v);n=len(v);a=np.zeros(n,dtype=[('p','<i2',4),('n','i1',4),('j','u1',4),('w','u1',4)]);a['p'][:,:3]=np.round(v/mx*32767);a['p'][:,3]=np.clip(np.round(d*8000/NK),-32000,32000);a['n'][:,:3]=np.round(nn*127);a['j']=J
            w=np.round(W*255).astype(int);w[np.arange(n),w.argmax(1)]+=255-w.sum(1);a['w']=w;V.append(a);I.append(t.reshape(-1)+n0);n0+=n
        V=np.concatenate(V);I=np.concatenate(I).astype('<u2');assert n0<65536;out.append(dict(v=add(V),nv=int(n0),i=add(I),ni=int(len(I))))
    print('lods',[l['ni']//3 for l in out],'size',mx);return dict(scale=float(mx),lods=out)
bones=lambda fr:np.array(fr,dtype='<f2') # frames x bones x 3 x 4
NK=4 # the nerve's distance is stored four times smaller than on a grown body
F=96;H={}
P=core();h=pack(P,core_bind,[[26000,9000,3200,900],[5120,2560,900,300]]+[[320,160,80,40]]*len(DROP))
if len(A)>1:
    bpy.ops.wm.save_as_mainfile(filepath=A[1]+'_core.blend')
nb=len(core_pose(0,0))
h1=dict(h,nb=nb,F=F,D=60,b=add(bones([core_pose(1,f/F) for f in range(F)]+[core_pose(1-float(ss(.15,.85,f/59)),0,0,1) for f in range(60)])))
h2=dict(h,nb=nb,F=F,D=96,b=add(bones([core_pose(0,f/F) for f in range(F)]+[core_pose(0,0,f/95) for f in range(96)])))
H['core_s']=h1;H['core_o']=h2
P=well();h=pack(P,well_bind,[[9000,3000,1000,300]])
if len(A)>1:bpy.ops.wm.save_as_mainfile(filepath=A[1]+'_well.blend')
H['well']=dict(h,nb=4,F=F,D=48,b=add(bones([well_pose(f/F) for f in range(F)]+[well_pose(0,f/47) for f in range(48)])))
b=b''.join(chunks);open(A[0],'w').write('// ---------- the enemy core and its wells, made by models/core/core.py ----------\nconst CORE_HEAD='+json.dumps(H,separators=(',',':'))+';\nconst CORE_BIN="'+base64.b64encode(b).decode()+'";\n');print(len(b)//1024,'KB')
