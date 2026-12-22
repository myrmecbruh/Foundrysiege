
"""Damaged module meshes for the game (v1.65): A battered (knocked-out modules), B torn apart, C burnt out (wrecks).
Geometry only; the game chars them procedurally and reuses each module's own textures. Writes wreck_data.js beside this file."""
import bpy,bmesh,random,math,struct,base64,json,sys
from mathutils import Vector,noise
D='Z:/Claude_playground/foundry-siege-models/battletech_textured/'
OUT='Z:/Claude_playground/foundry-siege-models/wrecks/'
bpy.ops.wm.open_mainfile(filepath=D+'battletech_textured.blend')
CFG={'A':dict(dent=.06,cuts=1,blow=0,tilt=.1,missing=.1,sag=.02,melt=0),
     'B':dict(dent=.08,cuts=0,blow=.3,tilt=.5,missing=.3,sag=.3,melt=0),
     'C':dict(dent=.1,cuts=0,blow=.06,tilt=.22,missing=.15,sag=.12,melt=1)}
WANT={'frame':'BC','belt':'B','curve':'B','router':'B','junc':'B','port_in':'AB','port_out':'AB'}
def dmg_mesh(src,v,seed):
    c=CFG[v];R=random.Random(seed)
    bm=bmesh.new();bm.from_mesh(src.data)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002)
    lo=Vector([min(p.co[i] for p in bm.verts) for i in range(3)]);hi=Vector([max(p.co[i] for p in bm.verts) for i in range(3)]);ctr=(lo+hi)/2;H=max(.01,hi.z-lo.z)
    if c['cuts']:
        big=[f for f in bm.faces if f.calc_area()>.06]
        bmesh.ops.subdivide_edges(bm,edges=list({e for f in big for e in f.edges}),cuts=c['cuts'],use_grid_fill=True)
    # dents: noise along the normal plus a few deep hits
    hits=[Vector((R.uniform(lo.x,hi.x),R.uniform(lo.y,hi.y),R.uniform(lo.z,hi.z))) for i in range(4)]
    for p in bm.verts:
        d=noise.noise(p.co*2.5+Vector((seed*.37,0,0)))*c['dent']
        for h in hits:
            r=(p.co-h).length
            if r<.5:d-=c['dent']*2*(1-r/.5)**2
        p.co+=p.normal*d
    if c['melt']:
        for p in bm.verts:
            k=max(0,p.co.z-lo.z-.25*H)/H
            p.co.z-=k*k*.55*H;p.co.x+=k*k*.18*H*(1 if seed%2 else -1);p.co.y+=math.sin(p.co.x*3+seed)*k*.08
    # split into loose pieces and knock them about
    bm.verts.ensure_lookup_table();par=list(range(len(bm.verts)))
    def f(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    for e in bm.edges:
        a,b=f(e.verts[0].index),f(e.verts[1].index);par[a]=b
    G={}
    for p in bm.verts:G.setdefault(f(p.index),[]).append(p)
    groups=sorted(G.values(),key=lambda g:-len(g))
    kill=[]
    for i,g in enumerate(groups):
        glo=Vector([min(p.co[j] for p in g) for j in range(3)]);ghi=Vector([max(p.co[j] for p in g) for j in range(3)]);gc=(glo+ghi)/2;sz=(ghi-glo).length
        if i>0 and R.random()<c['missing']*(1.5 if sz<.35 else .5):kill+=g;continue
        h=gc.z-lo.z;ax=Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.3,.3))).normalized()
        from mathutils import Matrix
        M=Matrix.Rotation(c['tilt']*(.3+h/2.5)*R.uniform(.4,1.2),3,ax)
        out=Vector((gc.x-ctr.x,gc.y-ctr.y,0))
        if out.length<.01:out=Vector((R.uniform(-1,1),R.uniform(-1,1),0))
        out.normalize()
        if i>0 and R.random()<c['blow']:off=out*R.uniform(.3,.9)+Vector((0,0,-(glo.z-lo.z)*.8))
        else:off=Vector((0,0,-h*c['sag']))
        for p in g:p.co=M@(p.co-gc)+gc+off
    if kill:bmesh.ops.delete(bm,geom=list(set(kill)),context='VERTS')
    # nothing below the ground
    for p in bm.verts:p.co.z=max(p.co.z,lo.z-.02)
    me=bpy.data.meshes.new('w');bm.to_mesh(me);bm.free();
    me.shade_flat() if hasattr(me,'shade_flat') else None
    return me
out={};blob=bytearray()
for o in sorted(bpy.data.objects,key=lambda o:o.name):
    if not o.name.startswith('BTX_') or '.' in o.name or o.type!='MESH':continue
    n=o.name[4:];k=n[:-1];vs=WANT.get(k,'ABC');out[k]={}
    for vi,v in enumerate(vs):
        me=dmg_mesh(o,v,sum(map(ord,k))*7+vi*101);uv=me.uv_layers.active.data;me.calc_loop_triangles();cn=me.corner_normals;b=bytearray()
        for t in me.loop_triangles:
            for l in t.loops:
                p=me.vertices[me.loops[l].vertex_index].co;nn=cn[l].vector;U=uv[l].uv
                b+=struct.pack('<3hBB4b2H',*[max(-32767,min(32767,round(x*8192))) for x in (p.x,-p.y,p.z)],0,0,*[round(x*127) for x in (nn.x,-nn.y,nn.z)],0,*[max(0,min(65535,round(x*65535))) for x in U])
        out[k][v]=[len(blob),len(b)//16];blob+=b;bpy.data.meshes.remove(me);print('W',k,v,len(b)//48,flush=True)
open(OUT+'wreck_data.js','w').write('// damaged module meshes (made in Blender, wrecks/wreck_pack.py): A battered, B torn apart, C burnt out; same corner layout as TXB64\nconst TXW='+json.dumps(out,separators=(',',':'))+',TXWB64="'+base64.b64encode(bytes(blob)).decode()+'";\n');print('W bytes',len(blob))
