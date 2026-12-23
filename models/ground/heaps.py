# Foundry Siege: low heaps of soil that bank up round rocks and crystals (Blender). The game paints them with the ground they lie on (js/06-mineral-ground.js), so only the shape matters.
# blender -b --factory-startup --python heaps.py -- <game folder>      writes js/06-heap-data.js: radius 1, height 1 at the middle, rim just under the soil
import bpy,bmesh,sys,math,json,base64,struct
from mathutils import Vector,noise
G=sys.argv[sys.argv.index('--')+1];bpy.ops.wm.read_factory_settings(use_empty=True);blob=bytearray();idx={}
for k in range(4):
    b=bmesh.new();bmesh.ops.create_grid(b,x_segments=26,y_segments=26,size=1.);o=Vector((k*17.3,5.1,2.))
    for v in b.verts:                      # square grid -> disc, rings closer together at the rim
        x,y=v.co.x,v.co.y;m=max(abs(x),abs(y));l=math.hypot(x,y) or 1;v.co=Vector((x/l*m,y/l*m,0))
    bmesh.ops.triangulate(b,faces=b.faces[:])
    for v in b.verts:
        r=v.co.length;a=math.atan2(v.co.y,v.co.x);e=1-.30*(.5+.5*noise.noise(Vector((math.cos(a)*1.3,math.sin(a)*1.3,0))+o))-.10*(.5+.5*noise.noise(Vector((math.cos(a)*4,math.sin(a)*4,3))+o))
        t=min(1,r/e);h=(1-t*t*(3-2*t))**1.25;h*=1+.38*noise.noise(v.co*2.4+o)+.16*noise.noise(v.co*6.5+o);v.co.z=h-.06*max(0,(t-.9)/.1) if t<1 else -.06-(r-e)*.2
    me=bpy.data.meshes.new('heap%d'%k);b.to_mesh(me);b.free();ob=bpy.data.objects.new('heap%d'%k,me);bpy.context.collection.objects.link(ob)
    s=ob.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=2;ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    at=len(blob);n=[v.normal for v in ev.vertices]
    for v in ev.vertices:c=v.co;d=v.normal;blob+=struct.pack('<3h3b x2H',round(c.x*16000),round(c.z*16000),round(-c.y*16000),round(d.x*127),round(d.z*127),round(-d.y*127),0,0)
    F=[i for p in ev.polygons for i in p.vertices];blob+=struct.pack('<%dH'%len(F),*F);blob+=b'\0'*(len(blob)%2);idx['heap%d'%k]=[at,len(ev.vertices),len(F)]
open(G+'/js/06-heap-data.js','w',newline='\n').write('// Soil heaps from Blender (models/ground/heaps.py). Layout: see 41-minerals.js\nconst HEAPIDX='+json.dumps(idx,separators=(',',':'))+';\nconst HEAPB64="'+base64.b64encode(bytes(blob)).decode()+'";\n');print(idx,len(blob))
