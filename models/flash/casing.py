# Foundry Siege: empty shell casing thrown out by the gun turrets (v1.77). Run: blender -b --factory-startup --python casing.py -- <outdir>
import bpy, sys, json, math
out = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
# outline (distance along the case, radius): rim, extractor groove, body with a slight taper, shoulder, neck, open mouth and the wall inside it
prof = [(-.5,0),(-.5,.05),(-.485,.05),(-.485,.062),(-.5,.07),(-.5,.150),(-.488,.160),(-.455,.160),(-.445,.128),(-.415,.128),(-.40,.156),(.18,.146),(.29,.104),(.49,.100),(.5,.094),(.49,.086),(.30,.088),(.10,.05),(.10,0)]
N = 12; vs = []; fs = []
for x, r in prof:
    for k in range(N):
        a = k/N*math.tau; vs.append((x, r*math.cos(a), r*math.sin(a)))
for i in range(len(prof)-1):
    for k in range(N):
        a, b, c, d = i*N+k, i*N+(k+1)%N, (i+1)*N+(k+1)%N, (i+1)*N+k; fs.append((a, b, c, d))
me = bpy.data.meshes.new('casing'); me.from_pydata(vs, [], fs); me.update()
ob = bpy.data.objects.new('casing', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
# one dent, as every spent case has
for v in me.vertices:
    d = math.dist(v.co, (-.05, .16, .03)); v.co.y -= .045*max(0, 1-d/.2)**2
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0005); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
P = []; Nn = []
for p in me.polygons:
    for li in p.loop_indices:
        v = me.vertices[me.loops[li].vertex_index].co; n = me.corner_normals[li].vector
        P += [round(v.x,4), round(v.z,4), round(-v.y,4)]; Nn += [round(n.x,3), round(n.z,3), round(-n.y,3)]
json.dump({'casing': {'p': P, 'n': Nn}}, open(out+'/casing.json', 'w'), separators=(',', ':'))
bpy.ops.wm.save_as_mainfile(filepath=out+'/casing.blend'); print('CASING', len(P)//9, 'tris')
