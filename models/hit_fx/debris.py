# Foundry Siege: zapper hit debris (v1.64). Run: blender -b --factory-startup --python debris.py -- <outdir>
import bpy, bmesh, sys, json, math, random
from mathutils import Vector, noise, Matrix
out = sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def ico(sub, r=.5):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); return bm
def soil(seed):
    # a wet clump of alien soil: lumpy, squashed, with a few stuck-on crumbs
    random.seed(seed); bm = ico(2); o = Vector((seed*3.1, seed*1.7, seed*.9))
    for v in bm.verts:
        n = noise.noise(v.co*2.2+o)*.22 + noise.noise(v.co*6+o)*.07
        v.co = v.co*(1+n); v.co.z *= .72; v.co.x *= 1.1
    for k in range(3):  # crumbs
        c = ico(1, .16+random.random()*.08); d = Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.3,.6))).normalized()*.42
        for v in c.verts: v.co = v.co + d
        me = bpy.data.meshes.new('t'); c.to_mesh(me); bm.from_mesh(me); bpy.data.meshes.remove(me); c.free()
    return bm, True
def stone(seed):
    # a fractured chip: a jittered blob cut by 4 random planes, so it has sharp broken faces
    random.seed(seed); bm = ico(2)
    for v in bm.verts: v.co *= 1+random.uniform(-.08,.08)
    for k in range(5):
        n = Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-1,1))).normalized()
        geom = bm.verts[:]+bm.edges[:]+bm.faces[:]
        r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=n*random.uniform(.12,.3), plane_no=n, clear_outer=True)
        edges = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        if edges: bmesh.ops.edgeloop_fill(bm, edges=edges) if False else bmesh.ops.holes_fill(bm, edges=edges)
    bmesh.ops.scale(bm, vec=(1.2,.9,.75), verts=bm.verts)
    return bm, False
def shred(seed):
    # a torn, curled strip of plant skin with thickness
    random.seed(seed); bm = bmesh.new(); nx, ny = 7, 3; L, Wd = 1.0, .42; grid = []
    for j in range(ny+1):
        row = []
        for i in range(nx+1):
            x = i/nx*L-L/2; y = (j/ny-.5)*Wd*(1-.55*abs(i/nx-.5)*2)
            if j in (0,ny) or i in (0,nx): y += random.uniform(-.06,.06); x += random.uniform(-.05,.05)
            a = x*2.6  # curl along the length
            z = -math.cos(a)*.22+.22 + (y**2)*1.4
            row.append(bm.verts.new((x, y + math.sin(x*4)*.04, z)))
        grid.append(row)
    for j in range(ny):
        for i in range(nx): bm.faces.new((grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]))
    bm.normal_update()
    # thickness: offset a back copy and stitch the rim
    ret = bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.035)
    bmesh.ops.rotate(bm, cent=(0,0,0), matrix=Matrix.Rotation(random.uniform(-.4,.4),3,'X'), verts=bm.verts)
    return bm, True
def sliver(seed):
    # a hot metal fleck torn off a machine: a thin bent tapered shard
    random.seed(seed); bm = bmesh.new(); pts = []
    prof = [(-.5,0,0,.0),(-.25,.05,.03,.11),(0,0,.06,.14),(.25,-.04,.04,.10),(.5,0,0,.0)]
    rings = []
    for x,dy,dz,r in prof:
        ring = []
        for k in range(4):
            a = k/4*math.tau+.3; ring.append(bm.verts.new((x, dy+math.cos(a)*r*(1+random.uniform(-.2,.2)), dz+math.sin(a)*r*.35)))
        rings.append(ring)
    for i in range(len(rings)-1):
        for k in range(4): bm.faces.new((rings[i][k],rings[i][(k+1)%4],rings[i+1][(k+1)%4],rings[i+1][k]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.001)
    return bm, False
kinds = [('soil',soil,3),('stone',stone,3),('shred',shred,3),('sliver',sliver,2)]
data = {}; objs = []
for name, fn, n in kinds:
    for s in range(n):
        bm, smooth = fn(s*13+5); bmesh.ops.triangulate(bm, faces=bm.faces[:])
        # centre on the bounding box and fit into a unit cube (the game scales per piece)
        mn = Vector((min(v.co[i] for v in bm.verts) for i in range(3))); mx = Vector((max(v.co[i] for v in bm.verts) for i in range(3)))
        c = (mn+mx)/2; sz = max(mx-mn)
        for v in bm.verts: v.co = (v.co-c)/sz
        bm.normal_update(); P=[];N=[];U=[]
        for f in bm.faces:
            for v in f.verts:
                no = v.normal if smooth else f.normal
                # Blender z-up -> game y-up
                P += [round(v.co.x,4), round(v.co.z,4), round(-v.co.y,4)]; N += [round(no.x,3), round(no.z,3), round(-no.y,3)]
                U += [round(v.co.x+.5,3), round(v.co.y+.5,3)]
        key = f'{name}{s}'; data[key] = {'p':P,'n':N,'u':U}
        me = bpy.data.meshes.new(key); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = smooth
        ob = bpy.data.objects.new(key, me); bpy.context.collection.objects.link(ob); objs.append(ob)
json.dump(data, open(out+'/debris.json','w'), separators=(',',':'))
# preview: a lineup rendered with Workbench
for i, ob in enumerate(objs): ob.location = ((i%6)*1.4-3.5, 0, -(i//6)*1.4)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam)
cam.location = (0,-9,1.2); cam.rotation_euler = (math.radians(84),0,0); cam.data.lens = 50
sc = bpy.context.scene; sc.camera = cam; sc.render.engine = 'BLENDER_WORKBENCH'; sc.display.shading.light = 'STUDIO'; sc.display.shading.show_cavity = True
sc.render.resolution_x, sc.render.resolution_y = 1400, 600; sc.render.filepath = out+'/debris_preview.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=out+'/debris.blend')
print('DEBRIS', {k: len(v['p'])//9 for k, v in data.items()})
