"""Destroyed wall: tears the finished wall tiles apart in Blender. Reads js/61-wall-data.js (the game's own wall meshes, so the wrecks keep the wall's
pictures), writes js/78-wall-wreck-data.js and wall_wreck.blend. Run from the repo root with Blender's Python:
  python models/wall/scripts/wall_wreck.py [still.png]      (pip install bpy, or blender -b --python ...)
Wrecks: A = burst open, stub still up to knee or chest height; B = toppled, plates flat on the ground.
The body is cut along a ragged line, given thickness, its steel ribs stick out bent; plates peel off at the foot or lie where they fell. Soot and embers are the game's."""
import bpy, bmesh, re, json, base64, math, random, sys, os
import numpy as np
from mathutils import Vector as V, Matrix as M, noise
sys.setrecursionlimit(9999)
s = open('js/61-wall-data.js').read(); WLM = json.loads(re.search(r'WLM=(\{.*?\}),WLB64', s).group(1)); raw = base64.b64decode(re.search(r'WLB64="([^"]+)"', s).group(1))
dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
bpy.ops.wm.read_factory_settings(use_empty=True)

def parts(k):  # the tile as loose closed pieces: list of bmeshes with uvs (z up, y as in the file)
    o, n = WLM[k]; r = np.frombuffer(raw, dt, n, o); P = r['p']/8192.; U = r['u']/65535.
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('uv')
    for t in range(0, n, 3):
        f = bm.faces.new([bm.verts.new(P[t+j]) for j in range(3)])
        for j, l in enumerate(f.loops): l[uv].uv = U[t+j]
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0015); bm.faces.ensure_lookup_table()
    if sum(f.normal.dot(V(np.array(r['n'][i*3][:3], float))) for i, f in enumerate(bm.faces) if i*3 < n and len(bm.faces)*3 == n) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    seen, out = set(), []
    for v0 in bm.verts:
        if v0 in seen: continue
        st, g = [v0], []; seen.add(v0)
        while st:
            v = st.pop(); g.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in seen: seen.add(w); st.append(w)
        b = bm.copy(); b.verts.ensure_lookup_table(); keep = {v.index for v in g} if bm.verts.index_update() is None else 0
        bmesh.ops.delete(b, geom=[v for v in b.verts if v.index not in keep], context='VERTS'); out.append(b)
    bm.free(); return out
lohi = lambda b: (V([min(v.co[i] for v in b.verts) for i in range(3)]), V([max(v.co[i] for v in b.verts) for i in range(3)]))
def move(b, m):
    for v in b.verts: v.co = m @ v.co
def cuts(b, step):  # slice into a grid so sheet metal can bend
    lo, hi = lohi(b)
    for a in range(3):
        k = int((hi[a]-lo[a])/step)
        for i in range(1, k+1):
            c = V((0, 0, 0)); c[a] = lo[a]+(hi[a]-lo[a])*i/(k+1); n = V((0, 0, 0)); n[a] = 1
            bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=c, plane_no=n)
def dent(b, amt, sd, f=2.2):
    b.normal_update()
    for v in b.verts: v.co += v.normal*noise.noise(v.co*f+V((sd*1.7, sd*.3, 0)))*amt
def bend(b, R, ang):  # curl the free end of a plate round a horizontal axis at its foot
    lo, hi = lohi(b); c = (lo+hi)/2; out = V((c.x, c.y, 0)); ax = int(abs(out.y) > abs(out.x)); H = hi.z-lo.z
    return lo, hi, c, ax, H

def build(k, var, sd):
    R = random.Random(sd); rr = R.uniform; bag = []
    for b in parts(k):
        lo, hi = lohi(b); c = (lo+hi)/2; H = hi.z-lo.z
        d = V((c.x, c.y, 0)); d = d.normalized() if d.length > .05 else V((0, 1, 0)) if R.random() < .5 else V((0, -1, 0))
        if k in ('run', 'run2') or (k == 'end' and abs(c.x) > .4): d = V((0, math.copysign(1, c.y or 1), 0)) if abs(c.y) > .02 else V((0, R.choice((1, -1)), 0))
        ax = V((-d.y, d.x, 0))
        if lo.z < .05 and hi.z > 2.5:  # ---- body: torn off along a ragged line, thick sheet
            cuts(b, .5); base = (1.25 if var == 'A' else .62)
            top = lambda p: base+.62*noise.noise(V((p.x*1.35+sd, p.y*1.35, 3.3)))+.42*noise.noise(V((p.x*4.1, p.y*4.1+sd, 1.1)))+(.25 if var == 'A' else .1)*math.sin(p.x*2.1+sd)
            bmesh.ops.delete(b, geom=[f for f in b.faces if f.calc_center_median().z > top(f.calc_center_median())], context='FACES')
            for v in b.verts:
                if v.is_boundary and v.co.z > .05: v.co += V((rr(-.05, .05), rr(-.05, .05), rr(-.17, .15)))+d*rr(-.02, .16)
                if v.co.z > .1: v.co += d*.12*(v.co.z/base)**2
            dent(b, .10, sd); b.normal_update()
            bmesh.ops.solidify(b, geom=b.faces[:], thickness=.07); bag.append(b); continue
        cuts(b, .62 if H > .6 else .8)
        if H > 1.2 and lo.z < .05:  # ---- lower plates: some hang on at the foot, bent outward; the rest lie flat
            if R.random() < (.62 if var == 'A' else .3):
                a = rr(.12, .5)
                for v in b.verts:
                    t = max(0, v.co.z)/H; q = V((c.x, c.y, 0))+d*(hi-lo).length*0; v.co = M.Rotation(a*(.35+.65*t), 4, ax) @ (v.co-q)+q
                dent(b, .16, sd+c.x)
            else:
                dent(b, .16, sd+c.x); move(b, M.Translation(V((c.x, c.y, 0))+d*rr(.35, .75)+V((rr(-.2, .2), rr(-.2, .2), .16))) @ M.Rotation(rr(-.5, .5), 4, 'Z') @ M.Rotation(1.42+rr(-.12, .08), 4, ax) @ M.Translation(-c))
        elif H > .9:  # ---- upper plates: fell off; lean on the stub or lie on the ground, some are gone
            q = R.random()
            if q < .22: b.free(); continue
            dent(b, .2, sd+c.y*3)
            if q < .6 and var == 'A': move(b, M.Translation(V((c.x*.8, c.y*.8, 0))+d*rr(.42, .55)+V((0, 0, .58))) @ M.Rotation(rr(-.35, .35), 4, d) @ M.Rotation(-rr(.35, .6), 4, ax) @ M.Translation(-c))
            else: move(b, M.Translation(V((c.x*.75, c.y*.75, 0))+d*rr(.5, .8)+V((rr(-.25, .25), rr(-.25, .25), .12))) @ M.Rotation(rr(0, 6.28), 4, 'Z') @ M.Rotation(1.5*R.choice((-1, 1))+rr(-.12, .12), 4, ax) @ M.Translation(-c))
        elif H > .3:  # ---- top rail: broken off, dropped across the stub or beside it
            for v in b.verts: v.co.z -= .22*abs(v.co.x-c.x)**1.6*(1 if var == 'A' else -.6)
            dent(b, .09, sd); lie = .3 if var == 'B' else rr(.65, .95)
            move(b, M.Translation(V((c.x*.7, c.y*.7, 0))+d*rr(.05, .3)+V((0, 0, lie))) @ M.Rotation(rr(-.6, .6), 4, 'Z') @ M.Rotation(rr(.25, .5)*R.choice((-1, 1)), 4, ax.cross(V((0, 0, 1)))) @ M.Rotation(rr(-.7, .7), 4, ax) @ M.Translation(-c))
        else:  # ---- red trim strips: scattered
            if R.random() < .35: b.free(); continue
            dent(b, .06, sd+c.x); move(b, M.Translation(V((c.x, c.y, 0))+d*rr(.5, .85)+V((rr(-.3, .3), rr(-.3, .3), .05))) @ M.Rotation(rr(0, 6.28), 4, 'Z') @ M.Rotation(1.5, 4, ax) @ M.Translation(-c))
        lo2, _ = lohi(b)
        if lo2.z < -.02: move(b, M.Translation((0, 0, -.02-lo2.z)))
        bag.append(b)
    # ---- steel ribs from inside the body, bent over (they take the look of the top rail's plain steel)
    src = [b for b in parts(k) if .3 < lohi(b)[1].z-lohi(b)[0].z < .5]; uvl = [l[b.loops.layers.uv.active].uv.copy() for b in src for f in b.faces for l in f.loops if f.calc_area() > .1]; mid = uvl[0] if uvl else V((.5, .5))
    dirs = {'post': [], 'end': [(1, 0)], 'corner': [(1, 0), (0, 1)], 'run': [(1, 0), (-1, 0)], 'run2': [(1, 0), (-1, 0)], 'tee': [(1, 0), (-1, 0), (0, 1)], 'cross': [(1, 0), (-1, 0), (0, 1), (0, -1)]}[k]
    spots = [(0, 0)]+[(x*t, y*t) for x, y in dirs for t in (.45, .85)]
    for x, y in spots:
        b = bmesh.new(); uv = b.loops.layers.uv.new('uv'); n = 4; w = .035; L = (rr(1.2, 1.95) if var == 'A' else rr(.7, 1.2)); a = rr(0, 6.28); cv = rr(.5, 1.5); p = V((x+rr(-.08, .08), y+rr(-.08, .08), 0)); rings = []
        for i in range(n+1):
            t = i/n; an = cv*max(0, t-.35)**1.5*1.9; dr = V((math.cos(a)*math.sin(an), math.sin(a)*math.sin(an), math.cos(an))); sd_ = V((-math.sin(a), math.cos(a), 0)); up = dr.cross(sd_)
            rings.append([b.verts.new(p+sd_*w*q[0]+up*w*q[1]) for q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); p = p+dr*L/n
        for i in range(n):
            for j in range(4): b.faces.new((rings[i][j], rings[i][(j+1) % 4], rings[i+1][(j+1) % 4], rings[i+1][j]))
        b.faces.new(rings[n]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
        for f in b.faces:
            for l in f.loops: l[uv].uv = mid+V(((l.vert.co.x+l.vert.co.z)*.012, l.vert.co.y*.012)).to_2d()
        bag.append(b)
    out = bmesh.new(); me = bpy.data.meshes.new(k+var)
    for b in bag: b.to_mesh(me); out.from_mesh(me); b.free()
    bmesh.ops.triangulate(out, faces=out.faces); bmesh.ops.dissolve_degenerate(out, edges=out.edges, dist=.002); bmesh.ops.triangulate(out, faces=out.faces)
    for v in out.verts: v.co.z = max(v.co.z, -.03)
    out.to_mesh(me); out.free(); me.set_sharp_from_angle(angle=math.radians(38)); ob = bpy.data.objects.new(k+var, me); bpy.context.collection.objects.link(ob); return ob

WANT = {'post': 'AB', 'end': 'AB', 'corner': 'A', 'run': 'AB', 'run2': '', 'tee': 'A', 'cross': 'A'}  # rare shapes get one wreck; run2 uses run's
blob, idx, obs = b'', {}, []
for i, k in enumerate(WLM):
    for var in WANT[k]:
        ob = build(k, var, 11+i*17+(5 if var == 'B' else 0)); me = ob.data; me.calc_loop_triangles(); cn = me.corner_normals; uv = me.uv_layers.active.data; r = np.zeros(len(me.loop_triangles)*3, dt); j = 0
        for t in me.loop_triangles:
            for l in t.loops: r['p'][j] = [round(x*8192) for x in me.vertices[me.loops[l].vertex_index].co]; r['n'][j][:3] = [round(x*127) for x in cn[l].vector]; r['u'][j] = [round(min(1, max(0, x))*65535) for x in uv[l].uv]; j += 1
        assert abs(r['p']).max() < 32700; idx[k+var] = [len(blob), len(r)]; blob += r.tobytes(); obs.append(ob); print(k+var, len(r)//3, 'triangles')
open('js/78-wall-wreck-data.js', 'w', newline='\n').write('// destroyed wall tiles, torn apart in Blender by models/wall/scripts/wall_wreck.py; same corner layout and pictures as 61-wall-data.js\nconst WWM='+json.dumps(idx, separators=(',', ':'))+',WWB64="'+base64.b64encode(blob).decode()+'";\n'); print('bytes', len(blob))
# ---- picture of all of them
mt = bpy.data.materials.new('wall'); mt.use_nodes = True; N, L = mt.node_tree.nodes, mt.node_tree.links; t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath('tx/wall_c.jpg')); bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); L.new(t.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .5; bs.inputs['Metallic'].default_value = .4
for i, ob in enumerate(obs): ob.data.materials.append(mt); ob.location = ((i//2)*3.6, (i % 2)*-4.2, 0)
if len(sys.argv) > 1 and sys.argv[-1].endswith('.png'):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x, sc.render.resolution_y = 1500, 620; sc.render.filepath = sys.argv[-1]
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .65, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
    bpy.ops.mesh.primitive_plane_add(size=80); bpy.ops.object.light_add(type='SUN', rotation=(.7, .3, .4)); bpy.context.object.data.energy = 3.5
    bpy.ops.object.camera_add(location=(10.8, -17, 11)); cam = bpy.context.object; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 26; cam.rotation_euler = (V((10.8, -2, .6))-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; bpy.ops.render.render(write_still=True)
