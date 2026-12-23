# Foundry Siege rock LODs (Blender): new light versions of the cliff pieces, boulders and landmarks, each with a texture layout of its own.
# blender -b --factory-startup --python retopo_lods.py -- <game folder> <work folder> <set> [write]      (or plain python with pip's bpy)
# Reducing a model that already has its texture layout tears it at every seam: blocks turn into stretched shards. So here:
#   1. the close-up model is read from the game's own data, its seams are welded and its layout is dropped;
#   2. it is reduced for each distance as one closed skin, so flat faces and block corners survive;
#   3. each light model gets a fresh layout with few, large pieces, all on one small sheet per set;
#   4. the finished close-up pictures (painted in Photoshop) are baked across: colour, surface direction, openness / wear / shine.
# Writes the light models back into the set's data file and <work>/<set>_{c,n,m}.png; finish_lods.py makes the game's pictures from those.
import bpy,bmesh,sys,os,re,json,base64,struct,math,time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];GAME,WORK,SET=A[:3];WRITE='write' in A[3:]
# set: data file, names of its list and its data, which models, pictures, sheet size, [ending, triangles, finest gap kept]
SETS={'cliff':('81-cliff-data.js','CLIFFIDX','CLIFFB64',r'cliff\d','tx/cliff_%s.jpg',1024,[('_l',900,.009),('_f',280,.022)]),
      'stone':('40-minerals-data.js','MINIDX','MINB64',r'rock\d+','tx/min_stone_%s.jpg',1024,[('_l',230,.012)]),
      # spines (gap 0): every needle is rebuilt as a plain three- or four-sided spike, only the body underneath is reduced. The number is the body's triangles
      'rg3':('86-region-data.js','RGMIDX','RGMB64',r'rg3[abc]','tx/rg3_%s.webp',1024,[('_l',760,.02)]),
      'rg5':('86-region-data.js','RGMIDX','RGMB64',r'rg5[abcs]','tx/rg5_%s.webp',1024,[('_l',{'rg5a':110,'rg5b':110,'rg5c':420,'rg5s':0},0)])}
FILE,IDXN,B64N,PICK,PIC,RES,LODS=SETS[SET];os.makedirs(WORK,exist_ok=True)
src=open(f'{GAME}/js/{FILE}',encoding='utf8').read();IDX=json.loads(re.search(r'const '+IDXN+r'=(\{.*?\});',src).group(1));RAW=base64.b64decode(re.search(r'const '+B64N+r'="([^"]*)"',src).group(1))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
VT=np.dtype([('p','<i2',3),('n','i1',3),('x','u1'),('u','<u2',2)])
def read(nm):   # game axes (y up) to Blender's (z up)
    o,nv,nc=IDX[nm];v=np.frombuffer(RAW,VT,nv,o);c=np.frombuffer(RAW,'<u2',nc,o+nv*14).astype(int);p=v['p']/16000;return np.stack([p[:,0],-p[:,2],p[:,1]],1),v['u']/65535,c.reshape(-1,3)
def obj(nm,P,F):
    me=bpy.data.meshes.new(nm);me.from_pydata(P.tolist(),[],F.tolist());me.update();o=bpy.data.objects.new(nm,me);sc.collection.objects.link(o);return o
def only(*L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[-1]
def smooth(o):o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool))
def needles(P,F,sides):
    """Split loose needles (parts of up to 24 triangles) from the body; give each back as an open spike with the same root, width and tip."""
    g=np.arange(len(P))
    while True:
        k=g.copy();m=g[F].min(1)
        for c in range(3):np.minimum.at(k,F[:,c],m)
        if (k==g).all():break
        g=k
    c=g[F[:,0]];u,n=np.unique(c,return_counts=True);V=[];T=[]
    for i in u[n<=24]:
        q=P[np.unique(F[c==i])];d=np.linalg.svd(q-q.mean(0))[2][0];t=(q-q.mean(0))@d;L=np.ptp(t);A=q[t<t.min()+.12*L];B=q[t>t.max()-.12*L];w=lambda a:np.linalg.norm(a-a.mean(0),axis=1).max()
        if w(A)<w(B):A,B=B,A
        tip=B.mean(0);o=A.mean(0);r=w(A);d=(tip-o)/np.linalg.norm(tip-o);x=A[np.argmax(np.linalg.norm(A-o,axis=1))]-o;x-=d*(x@d);x/=np.linalg.norm(x);y=np.cross(d,x);b=len(V);a=np.arange(sides)*2*np.pi/sides
        V+=[*(o+r*(np.cos(k)*x+np.sin(k)*y) for k in a),tip];T+=[(b+k,b+(k+1)%sides,b+sides) for k in range(sides)]
    return F[np.isin(c,u[n>24])],np.array(V),np.array(T)
def reduce(nm,P,F,n,gap):
    # weld: corners at a seam lie on exactly the same spot; triangles without area and doubles go
    _,a,b=np.unique(np.round(P*16000).astype(int),axis=0,return_index=True,return_inverse=True);P=P[a];F=b.reshape(-1)[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];F=F[np.unique(np.sort(F,1),axis=0,return_index=True)[1]]
    if not gap:
        F,V,T=needles(P,F,3 if n else 4);o=obj(nm+'body',P,F);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.to_mesh(o.data);bm.free()
        if len(F):d=o.modifiers.new('d','DECIMATE');d.ratio=n/len(F);d.use_collapse_triangulate=True;bake_mod(o)
        m=o.data;bv=np.array([v.co[:] for v in m.vertices]).reshape(-1,3);bf=np.array([p.vertices[:] for p in m.polygons],int).reshape(-1,3);bpy.data.objects.remove(o);o=obj(nm,np.concatenate([bv,V]),np.concatenate([bf,T+len(bv)]));smooth(o);return o
    o=obj(nm,P,F);bm=bmesh.new();bm.from_mesh(o.data)
    # crumbs that nobody can see from further away
    seen=set();dead=[];lim=.05 if n<400 else .025
    for v in list(bm.verts):
        if v in seen:continue
        g=[v];seen.add(v)
        for a in g:
            for e in a.link_edges:
                b=e.other_vert(a)
                if b not in seen:seen.add(b);g.append(b)
        q=np.array([a.co[:] for a in g])
        if np.ptp(q,axis=0).max()<lim:dead+=g
    if dead:bmesh.ops.delete(bm,geom=dead,context='VERTS')
    # close it (foot and back are open), melt narrow gaps and tunnels shut, open it again: what is left is one simple skin that can be reduced as far as we like
    lo=np.min([v.co[:] for v in bm.verts],0);hi=np.max([v.co[:] for v in bm.verts],0);bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    d=o.modifiers.new('r','REMESH');d.mode='VOXEL';d.voxel_size=gap;d.adaptivity=0;bake_mod(o)
    bm=bmesh.new();bm.from_mesh(o.data);cut=[((0,0,lo[2]+gap*1.2),(0,0,-1))]+([((0,hi[1]-gap*1.2,0),(0,1,0))] if SET=='cliff' else [])
    for c,q in cut:bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=c,plane_no=q,clear_outer=True)
    bmesh.ops.triangulate(bm,faces=bm.faces);m=len(bm.faces);bm.to_mesh(o.data);bm.free()
    d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,n/m);d.use_collapse_triangulate=True;bake_mod(o);smooth(o);return o
def bake_mod(o):me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me
def layout(L):
    only(*L);[o.data.uv_layers.new(name='uv') for o in L if not o.data.uv_layers];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(78),island_margin=0.,area_weight=.6,correct_aspect=False,scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=6/RES,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
def bake(o,P,U,F,pics,out):
    """For every texel of a light model: the spot on the close-up model in front of it, or the nearest one where a melted gap leaves nothing in front, and that spot's pictures."""
    tr=BVHTree.FromPolygons([Vector(p) for p in P],F.tolist());me=o.data;me.calc_loop_triangles();uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)*RES-.5
    T=[];W=[];Q=[];N=[]
    for t in me.loop_triangles:
        a,b,c=uv[list(t.loops)];lo=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);hi=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int);y,x=np.mgrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1];x=x.ravel();y=y.ravel();d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9:continue
        v=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/d;u=1-v-w;k=(np.minimum(np.minimum(u,v),w)>-.0)|(np.minimum(np.minimum(u,v),w)*np.sqrt(abs(d))>-.7);k&=(x>=0)&(y>=0)&(x<RES)&(y<RES)
        if not k.any():continue
        B=np.stack([u,v,w],1)[k];p=np.array([me.vertices[q].co[:] for q in t.vertices]);n=np.array(t.normal);m=np.array([q[:] for q in t.split_normals]);m=B@m+n;m/=np.linalg.norm(m,axis=1)[:,None]
        T.append(np.stack([x[k],y[k]],1));Q.append(B@p);N.append(m)
    T=np.concatenate(T);Q=np.concatenate(Q);N=np.concatenate(N);tri=np.zeros(len(Q),int);hit=np.zeros((len(Q),3));mis=0
    for r in range(len(Q)):
        q=Vector(Q[r]);n=Vector(N[r]);h,m,f,_=tr.ray_cast(q+n*.03,-n,.08)
        if h is None or m.dot(n)<.25:h,m,f,_=tr.find_nearest(q+n*.02);mis+=1
        tri[r]=f;hit[r]=h
    a,b,c=(P[F[tri,k]] for k in range(3));e,g,h=b-a,c-a,hit-a;ee,eg,gg,he,hg=(np.einsum('ij,ij->i',*z) for z in((e,e),(e,g),(g,g),(h,e),(h,g)));d=np.maximum(ee*gg-eg*eg,1e-14);v=np.clip((gg*he-eg*hg)/d,0,1);w=np.clip((ee*hg-eg*he)/d,0,1);st=U[F[tri,0]]*(1-v-w)[:,None]+U[F[tri,1]]*v[:,None]+U[F[tri,2]]*w[:,None]
    for k,im in pics.items():
        H=im.shape[0];xy=np.clip(st*H-.5,0,H-1.001);i=xy.astype(int);f=(xy-i)[...,None];s_=(im[i[:,1],i[:,0]]*(1-f[:,0])+im[i[:,1],i[:,0]+1]*f[:,0])*(1-f[:,1])+(im[i[:,1]+1,i[:,0]]*(1-f[:,0])+im[i[:,1]+1,i[:,0]+1]*f[:,0])*f[:,1]
        if k=='n':   # a direction that looks away from the light model's own surface belongs to the inside of a gap: lean on the surface instead
            z=s_*2-1;z=z[:,[0,2,1]]*[1,-1,1];z/=np.maximum(1e-6,np.linalg.norm(z,axis=1))[:,None];g=np.clip((np.einsum('ij,ij->i',z,N)-.1)/.4,0,1)[:,None];z=z*g+N*(1-g);z/=np.linalg.norm(z,axis=1)[:,None];s_=(z[:,[0,2,1]]*[1,1,-1])*.5+.5
        out[k][T[:,1],T[:,0]]=s_
    out['on'][T[:,1],T[:,0]]=True;return mis/len(Q)
def half(im):return(im[::2,::2]+im[1::2,::2]+im[::2,1::2]+im[1::2,1::2])/4
def load(f):im=bpy.data.images.load(os.path.abspath(f));im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);return half(a.reshape(h,w,4)[...,:3])
def spread(im,on):   # carry the edge colours out over the empty parts, so nothing foreign bleeds in from afar
    im=im.copy();on=on.copy()
    while not on.all():
        s_=np.zeros_like(im);c=np.zeros(on.shape,np.float32)
        for y,x in((0,1),(0,-1),(1,0),(-1,0)):r=np.roll(on,(y,x),(0,1));s_+=np.roll(im,(y,x),(0,1))*r[...,None];c+=r
        k=~on&(c>0);im[k]=s_[k]/c[k][:,None];on|=k
    return im
names=[k for k in IDX if re.fullmatch(PICK,k)];pairs=[]
for nm in names:
    P,U,F=read(nm);hi=obj(nm,P,F);l=hi.data.uv_layers.new(name='uv');l.data.foreach_set('uv',U[F.ravel()].astype(np.float32).ravel());smooth(hi)
    for e,n,gap in LODS:o=reduce(nm+e,P,F,n if type(n) is int else n[nm],gap);pairs.append((o,hi));print(time.strftime('%H:%M:%S'),nm+e,len(F),'->',len(o.data.polygons),flush=True)
lows=[o for o,_ in pairs]
layout(lows);print('LAID OUT',time.strftime('%H:%M:%S'),flush=True)
pics={k:load(f'{GAME}/'+PIC%k) for k in'cnm'};out={k:np.zeros((RES,RES,3),np.float32) for k in'cnm'};out['on']=np.zeros((RES,RES),bool)
for o,h in pairs:print('BAKED',o.name,'without a spot in front: %.0f%%'%(100*bake(o,*read(h.name),pics,out)),time.strftime('%H:%M:%S'),flush=True)
print('sheet used %.0f%%'%(100*out['on'].mean()))
for k in'cnm':t=bpy.data.images.new('t'+k,RES,RES,alpha=False);t.colorspace_settings.name='Non-Color';t.pixels.foreach_set(np.concatenate([spread(out[k],out['on']),np.ones((RES,RES,1),np.float32)],2).astype(np.float32).ravel());t.filepath_raw=os.path.abspath(f'{WORK}/{SET}_{k}.png');t.file_format='PNG';t.save()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{WORK}/{SET}.blend'))
def pack(o):   # same layout as every model from Blender: see 41-minerals.js
    me=o.data;me.calc_loop_triangles();n=len(me.loop_triangles)*3;v=np.empty(n,np.int32);l=np.empty(n,np.int32);me.loop_triangles.foreach_get('vertices',v);me.loop_triangles.foreach_get('loops',l)
    P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);N=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',N);U=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',U)
    P=P.reshape(-1,3)[v][:,[0,2,1]]*[1,1,-1];N=N.reshape(-1,3)[l][:,[0,2,1]]*[1,1,-1];U=U.reshape(-1,2)[l];M=np.concatenate([np.round(P*16000),np.round(N*127),np.round(np.clip(U,0,1)*65535)],1).astype(int)
    V,C=np.unique(M,axis=0,return_inverse=True);return b''.join(struct.pack('<3h3b x2H',*a) for a in V.tolist())+C.astype('<u2').tobytes(),len(V),len(C)
new={o.name:pack(o) for o in lows};old={k for k in IDX if re.fullmatch(PICK+r'_[lf]',k)};blob=bytearray();idx={}
for k in[*(k for k in IDX if k not in old and k not in new),*new]:
    if k in new:b,nv,nc=new[k]
    else:o,nv,nc=IDX[k];b=RAW[o:o+nv*14+nc*2]
    idx[k]=[len(blob),nv,nc];blob+=b
    if len(blob)%2:blob+=b'\0'
print('data',len(RAW),'->',len(blob));out=src.replace(re.search(r'const '+IDXN+r'=\{.*?\};',src).group(0),'const '+IDXN+'='+json.dumps(idx,separators=(',',':'))+';').replace(re.search(r'const '+B64N+r'="[^"]*"',src).group(0),'const '+B64N+'="'+base64.b64encode(bytes(blob)).decode()+'"')
open(f'{GAME}/js/{FILE}' if WRITE else f'{WORK}/{FILE}','w',encoding='utf8',newline='\n').write(out)
