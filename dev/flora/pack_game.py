# blender -b --factory-startup -P pack_game.py -- <js file> [regions | shore | kind,kind..]
# Packs the ground plants for the game (js/55-flora-data.js): 3 detail levels each. With a second word only those kinds are made anew and the rest of the file stays (regions: the 24 of region_geo.py, shore: the 6 of shore_geo.py).
# Vertex, 16 bytes: int16 x,y,z (metres*32767/.6) | uint8 h*200 | uint8 part*100 | int8 normal xyz,0 | uint16 u,v (*8192)
import bpy,sys,os,re,math,struct,base64,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import flora_geo as fg,new_geo as ng,region_geo as rg,shore_geo as sg
A=sys.argv[sys.argv.index('--')+1:];out=A[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
FEET=dict(needle=lambda b:ng.skirt(b,0,0,.020,.062,5,.014),tube=lambda b:ng.skirt(b,0,0,.046,.100,8,.022),coil=lambda b:ng.skirt(b,0,0,.052,.100,7,.012),
 ribbon=lambda b:ng.skirt(b,0,0,.020,.060,5,.014),bulb=lambda b:ng.skirt(b,0,0,.018,.066,6,.018),coral=lambda b:ng.skirt(b,0,0,.034,.095,8,.026))
KINDS=fg.KINDS+[f.__name__ for l in ng.FAM.values() for f in l]+list(rg.KINDS)+list(sg.KINDS)
if len(A)>1:KINDS=list(rg.KINDS) if A[1]=='regions' else list(sg.KINDS) if A[1]=='shore' else A[1].split(',')
NEW={**{f.__name__:f for l in ng.FAM.values() for f in l},**rg.KINDS,**sg.KINDS}
MIN2=dict(needle=9,ribbon=8)
def body(k,feet):
    b=ng.B()
    if k in NEW:
        NEW[k](b)
        if feet: (sg if k in sg.KINDS else rg if k in rg.KINDS else ng).feet(k,b)
    else:
        fg.FN[k](b)
        if feet: b.cur=0;FEET[k](b)
    return b.mesh(k)
def reduce(m,ratio):
    o=bpy.data.objects.new('t',m);bpy.context.scene.collection.objects.link(o);d=o.modifiers.new('d','DECIMATE');d.ratio=ratio;d.use_collapse_triangulate=True
    bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());r=bpy.data.meshes.new_from_object(e);bpy.data.objects.remove(o);return r
def pack(m):
    m.calc_loop_triangles();uv=m.uv_layers['uv'].data;h=m.attributes['h'].data;p=m.attributes['part'].data;cn=m.corner_normals;V={};B=bytearray();I=[]
    c=lambda x,a,b:max(a,min(b,int(round(x))))
    for t in m.loop_triangles:
        if t.area<1e-9: continue
        for li,vi in zip(t.loops,t.vertices):
            q=m.vertices[vi].co;n=cn[li].vector;w=uv[li].uv
            r=struct.pack('<hhhBBbbbbHH',c(q.x*32767/.6,-32767,32767),c(q.z*32767/.6,-32767,32767),c(-q.y*32767/.6,-32767,32767),c(h[vi].value*200,0,255),c(p[vi].value*100,0,255),c(n.x*127,-127,127),c(n.z*127,-127,127),c(-n.y*127,-127,127),0,c(w.x*8192,0,65535),c(w.y*8192,0,65535))
            if r not in V: V[r]=len(V);B+=r
            I.append(V[r])
    return dict(v=base64.b64encode(bytes(B)).decode(),i=base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode()),len(I)//3
D=json.loads(re.search(r'const FLD=(\{.*\});',open(out).read()).group(1)) if len(A)>1 else {}
for k in KINDS:
    L=[];T=[]
    for lv in range(3):
        m=body(k,lv<2)
        if lv: m=reduce(m,(.46,.20)[lv-1] if k not in MIN2 else (.7,.45)[lv-1])
        d,n=pack(m);L.append(d);T.append(n)
    D[k]=L;print('TRIS',k,T)
s='// ground plants: meshes made by dev/flora/pack_game.py (Blender), 3 detail levels each; drawn by 16-grass.js\nconst FLD='+json.dumps(D,separators=(',',':'))+';\n'
open(out,'w',newline='\n').write(s);print('BYTES',len(s))
