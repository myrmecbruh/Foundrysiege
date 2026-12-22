"""blender -b --factory-startup --python prints.py -- <folder with the game GLBs> <output folder>
Presses each walker's foot into a patch of soil (a real displaced mesh) and renders it from above: normals and hollow shading.
Photoshop (fx_prints.jsx) then packs these into tx/fx_print_*.png."""
import bpy, sys, os, math, numpy as np
from mathutils import Vector, noise
A = np.array; src, out = sys.argv[sys.argv.index('--')+1:][:2]; scn = bpy.context.scene; N = 420
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def fbm(P, s, o=4, seed=0): return A([noise.fractal(Vector((x*s+seed, y*s-seed, seed*.7)), .9, 2.1, o) for x, y in P])
def cell(P, s, seed, bend=.35):
    P = P+np.stack([fbm(P, s*1.7, 3, seed+20), fbm(P, s*1.7, 3, seed+40)], 1)*bend/s; r = []          # bent, so cracks wander like torn soil instead of a tidy net
    for x, y in P: d = noise.voronoi(Vector((x*s+seed, y*s, seed)))[0]; r.append(d[1]-d[0])
    return A(r)
def foot_outline(kind, foot, z, rad):
    """Radius of the real foot, seen from below, for every direction."""
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{src}/{kind}.glb'); new = [o for o in bpy.data.objects if o not in old]; m = next(o for o in new if o.type == 'MESH' and ('LOD0' in o.name or (o.parent and 'LOD0' in o.parent.name)))
    P = A([(m.matrix_world@v.co)[:] for v in m.data.vertices]); P = P[(P[:, 2] < z) & (np.hypot(P[:, 0]-foot[0], P[:, 1]-foot[1]) < rad)]; q = P[:, :2]-P[:, :2].mean(0); a = np.arctan2(q[:, 1], q[:, 0]); d = np.hypot(q[:, 0], q[:, 1]); b = np.linspace(-math.pi, math.pi, 49)[:-1]; r = A([d[np.abs((a-t+math.pi) % (2*math.pi)-math.pi) < .22].max(initial=0) for t in b]); r[r == 0] = r[r > 0].mean()
    for _ in range(2): r = (np.roll(r, 1)+2*r+np.roll(r, -1))/4
    for o in new: bpy.data.objects.remove(o)
    print('FOOT', kind, len(P), r.min().round(3), r.max().round(3)); return b, r
def soil(kind, half):
    ax = np.linspace(-half, half, N); Y, X = np.meshgrid(ax, ax, indexing='ij'); P = np.stack([X.ravel(), Y.ravel()], 1); x, y = P.T; a = np.arctan2(y, x); d = np.hypot(x, y)
    if kind == 'colossus':
        b, r = foot_outline('colossus', (1.20, 1.86), .16, 1.0); R = np.interp(a, np.r_[b, math.pi], np.r_[r, r[0]])*1.05+.03*fbm(P, 3, 3, 5); e = d-R                    # flat sole, steep wall, soil squeezed up around it, plates cracked outward
        h = -.13/(1+np.exp(e/.018)); lip = np.exp(-(np.maximum(e, 0)/.13)**2)*(e > -.02); h += lip*(.055+.045*fbm(P, 4.5, 4, 2)); ck = np.clip(1-cell(P, 3.0, 3)/.09, 0, 1)*np.clip(.5+1.6*fbm(P, 2.2, 2, 7), 0, 1); h -= .035*ck*np.exp(-(e-.12)**2/.03)*(e > 0); h += .010*fbm(P, 14, 4, 9)*np.exp(-np.maximum(e, 0)/.2)+.010*fbm(P, 5, 3, 8)*(e < 0)
        mask = np.clip(1.25-np.maximum(e, 0)/.30+.25*fbm(P, 4, 3, 4), 0, 1)
    else:                                                       # a spike goes in, leans back and tears a short furrow behind it
        u = np.clip((x+.10)/.24, 0, 1); w = .018+.030*u**1.5; e = np.hypot(np.where(x < -.10, x+.10, np.where(x > .14, x-.14, 0)), y)-w+.006*fbm(P, 30, 3, 5)
        h = -(.012+.062*u**2)/(1+np.exp(e/.006)); h += np.exp(-(np.maximum(e, 0)/.028)**2)*(e > -.004)*(.012+.014*fbm(P, 28, 3, 2))*(.5+u); ck = np.clip(1-cell(P, 14, 3)/.09, 0, 1)*np.clip(.5+1.6*fbm(P, 10, 2, 7), 0, 1); h -= .008*ck*np.exp(-(e-.03)**2/.0016)*(e > 0); h += .0025*fbm(P, 70, 3, 9)*np.exp(-np.maximum(e, 0)/.05); mask = np.clip(1.2-np.maximum(e, 0)/.075+.25*fbm(P, 18, 3, 4), 0, 1)
    fade = np.clip((half-np.maximum(np.abs(x), np.abs(y)))/(half*.12), 0, 1); mask *= fade; h *= np.clip(mask*2.5, 0, 1); me = bpy.data.meshes.new('print_'+kind); i = np.arange(N*N).reshape(N, N); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me.vertices.add(N*N); me.vertices.foreach_set('co', np.stack([x, y, h], 1).ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(len(q))*4); me.polygons.foreach_set('use_smooth', [True]*len(q)); me.update(); at = me.attributes.new('mask', 'FLOAT', 'POINT'); at.data.foreach_set('value', mask)
    o = bpy.data.objects.new('print_'+kind, me); scn.collection.objects.link(o); return o
def look(mode, half):
    m = bpy.data.materials.new(mode); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; e = t.nodes.new('ShaderNodeEmission'); s = t.nodes.new('ShaderNodeOutputMaterial'); L(e.outputs[0], s.inputs[0])
    if mode == 'normal': g = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = v.inputs[2].default_value = (.5, .5, .5); L(g.outputs['Normal'], v.inputs[0]); L(v.outputs[0], e.inputs[0])
    elif mode == 'ao': a = t.nodes.new('ShaderNodeAmbientOcclusion'); a.samples = 24; a.inputs['Distance'].default_value = half*.45; L(a.outputs['Color'], e.inputs[0])
    else: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mask'; L(a.outputs['Fac'], e.inputs[0])
    return m
scn.render.engine = 'CYCLES'; scn.cycles.samples = 16; scn.cycles.use_denoising = False; scn.view_settings.view_transform = 'Raw'; scn.render.resolution_x = scn.render.resolution_y = 512; scn.render.image_settings.color_mode = 'RGB'; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.location = (0, 0, 3); scn.collection.objects.link(cam); scn.camera = cam
for kind, half in (('stalker', .26), ('colossus', 1.15)):
    o = soil(kind, half); cam.data.ortho_scale = half*2
    for mode in ('normal', 'ao', 'mask'): o.data.materials.clear(); o.data.materials.append(look(mode, half)); scn.render.filepath = f'{out}/print_{kind}_{mode}.png'; bpy.ops.render.render(write_still=True)
    o.hide_render = True
bpy.ops.wm.save_as_mainfile(filepath=out+'/prints.blend', compress=True); print('DONE')
