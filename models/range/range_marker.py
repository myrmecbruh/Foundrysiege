# Power range marker: one ground segment of the boundary shown while planning frames.
# Run headless: blender -b --factory-startup -P range_marker.py -- outdir
# Writes range_marker.blend, range_marker.png and range_marker.json (corner list in mm, three corners a triangle; game axes: x along the boundary, y up, +z toward the powered side).
import bpy,sys,os,json,math
out=sys.argv[sys.argv.index("--")+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def poly(name,pts,z0,z1,bev):
    n=len(pts);me=bpy.data.meshes.new(name)
    me.from_pydata([(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in pts],[],[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new("b","BEVEL");m.width=bev;m.segments=1;m.limit_method="ANGLE";m.angle_limit=math.radians(30)
    return o
parts=[]
# two rails with clipped ends, a gap between them for the arrow plate
for s in(-1,1):
    p=[(s*.16,-.045),(s*.52,-.045),(s*.60,.0),(s*.52,.045),(s*.20,.045)]
    parts.append(poly("rail",p if s>0 else p[::-1],0,.07,.014))
    # raised clamp block near the outer end
    q=[(s*.40,-.075),(s*.48,-.075),(s*.48,.075),(s*.40,.075)]
    parts.append(poly("clamp",q if s>0 else q[::-1],0,.11,.016))
# arrow plate pointing at the powered side (Blender -Y = game +z)
parts.append(poly("arrow",[(-.13,.05),(-.13,-.03),(0,-.20),(.13,-.03),(.13,.05),(0,-.07)],0,.09,.014))
dg=bpy.context.evaluated_depsgraph_get();P=[]
for o in parts:
    me=o.evaluated_get(dg).to_mesh();me.calc_loop_triangles()
    for t in me.loop_triangles:
        if t.normal.z<-.3:continue # underside and its bevels never show
        for v in t.vertices:
            c=me.vertices[v].co;P+=[round(c.x*1000),round(c.z*1000),round(-c.y*1000)]
json.dump(P,open(os.path.join(out,"range_marker.json"),"w"),separators=(",",":"))
mat=bpy.data.materials.new("power_yellow");mat.use_nodes=True;b=mat.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(.98,.65,.06,1);b.inputs["Emission Color"].default_value=(.98,.65,.06,1);b.inputs["Emission Strength"].default_value=.35
for o in parts:o.data.materials.append(mat)
cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam"));sc=bpy.context.scene;sc.collection.objects.link(cam);cam.location=(.9,-1.3,1.1);sc.camera=cam
e=bpy.data.objects.new("aim",None);sc.collection.objects.link(e);c=cam.constraints.new("TRACK_TO");c.target=e
l=bpy.data.objects.new("sun",bpy.data.lights.new("sun","SUN"));l.data.energy=3;l.rotation_euler=(.7,.3,0);sc.collection.objects.link(l)
sc.render.resolution_x=900;sc.render.resolution_y=560;sc.render.filepath=os.path.join(out,"range_marker.png")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,"range_marker.blend"))
sc.render.engine="CYCLES";sc.cycles.samples=16
bpy.ops.render.render(write_still=True)
