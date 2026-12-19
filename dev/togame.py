"""Packs the 27 textured pieces for the game: one JS file of meshes, plus textures made by maps_game.py."""
import bpy, base64, json, struct, sys
import numpy as np
D='Z:/Claude_playground/foundry-siege-models/battletech_textured/'
bpy.ops.wm.open_mainfile(filepath=D+'battletech_textured.blend'); out={}; blob=[]; pos=0
def part(k,b):  # which moving group a loose piece belongs to; 0 = still
    (x0,x1),(y0,y1),(z0,z1)=b; cx=(x0+x1)/2
    if k=='gun': return int(z1>.27)
    if k=='fan': return int(y0>-.84 and y1<-.57 and z0>.3 and z1<1.7 and (y1>-.61 or abs(cx-1)<.02) and x1-x0<.65 and not(z1-z0>1.5))
    if k=='drill': return int(z0<.03 and x0>.45 and x1<1.6 and z1<.8)
    if k=='arm': return int(x0>.6 and x1<1.4 and y0>-1.96 and y1<-1.0 and z0>1.43 and z1<1.98)
    if k=='press': return int((y0>-1.99 and y1<-1.47 and x1-x0>.7 and x1<.95) or (x0>.3 and x1<.7 and y0>-1.53 and y1<-1.05 and z0>.35))
    if k=='frame': return int(z1<.06)
    if k in('belt','curve'): return int(z0>.215 and z1<.27)
    return 0
for o in sorted(bpy.data.objects,key=lambda o:o.name):
    if not o.name.startswith('BTX_') or '.' in o.name: continue
    n=o.name[4:]; k=n[:-1]; me=o.data; par=list(range(len(me.vertices)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for e in me.edges: a,b=f(e.vertices[0]),f(e.vertices[1]); par[a]=b
    g={}
    for v in me.vertices: g.setdefault(f(v.index),[]).append(v.co)
    pt={r:part(k,[(min(v[i] for v in c),max(v[i] for v in c)) for i in range(3)]) for r,c in g.items()}
    im=bpy.data.images[n+'_glow']; w,h=im.size; px=np.empty(w*h*4,np.float32); im.pixels.foreach_get(px); px=px.reshape(h,w,4); uv=me.uv_layers.active.data; me.calc_loop_triangles(); cn=me.corner_normals; grp=[bytearray(),bytearray()]
    for t in me.loop_triangles:
        c=sum((np.array(uv[l].uv) for l in t.loops),np.zeros(2))/3; q=px[min(h-1,int(c[1]*h)),min(w-1,int(c[0]*w))]; lamp=1 if q[1]>.3 and q[1]>q[0]*1.4 and q[1]>q[2]*1.2 else 0; p=pt[f(me.loops[t.loops[0]].vertex_index)]
        for l in t.loops:
            v=me.vertices[me.loops[l].vertex_index].co; nn=cn[l].vector; U=uv[l].uv
            grp[p]+=struct.pack('<3hBB4b2H',*[max(-32767,min(32767,round(x*8192))) for x in (v.x,-v.y,v.z)],lamp,0,*[round(x*127) for x in (nn.x,-nn.y,nn.z)],0,*[max(0,min(65535,round(x*65535))) for x in U])
    out[k]=dict(f=n,m=[[pos,len(grp[0])//16],[pos+len(grp[0]),len(grp[1])//16]]); blob+=grp; pos+=len(grp[0])+len(grp[1]); print('G',k,len(grp[0])//48,len(grp[1])//48,flush=True)
open('game/js/31-textured-data.js','w').write('// textured module meshes (made in Blender): 16 bytes per corner = slot position, lamp flag, normal, texture position\nconst TXM='+json.dumps(out,separators=(',',':'))+',TXB64="'+base64.b64encode(b''.join(bytes(b) for b in blob)).decode()+'";\n'); print('G bytes',pos)
