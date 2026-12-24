"""python3 prints2.py -- <unused> <output folder>
Footprints of the grown bodies (v2.21): a heavy pointed foot and the trail of a body without legs. Same method as prints.py.
pack_prints.py puts them and the light pointed foot into the one picture the game uses, tx/fx_prints.webp."""
import bpy, sys, os, math, numpy as np
from mathutils import Vector, noise
A = np.array; src, out = sys.argv[sys.argv.index('--')+1:][:2]; scn = bpy.context.scene; N = 420
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def fbm(P, s, o=4, seed=0): return A([noise.fractal(Vector((x*s+seed, y*s-seed, seed*.7)), .9, 2.1, o) for x, y in P])
def cell(P, s, seed, bend=.35):
    P = P+np.stack([fbm(P, s*1.7, 3, seed+20), fbm(P, s*1.7, 3, seed+40)], 1)*bend/s; r = []          # bent, so cracks wander like torn soil instead of a tidy net
    for x, y in P: d = noise.voronoi(Vector((x*s+seed, y*s, seed)))[0]; r.append(d[1]-d[0])
    return A(r)
def soil(kind, half):
    ax = np.linspace(-half, half, N); Y, X = np.meshgrid(ax, ax, indexing='ij'); P = np.stack([X.ravel(), Y.ravel()], 1); x, y = P.T
    if kind == 'heavy':                                         # the same pointed foot with tons on it: a deep hole, plates of soil lifted and cracked around it, a short tear behind
        u = np.clip((x+.20)/.40, 0, 1); w = .05+.075*u**1.3; e = np.hypot(np.where(x < -.20, x+.20, np.where(x > .20, x-.20, 0)), y)-w+.016*fbm(P, 9, 3, 5)
        h = -(.05+.15*u**1.6)/(1+np.exp(e/.014)); h += np.exp(-(np.maximum(e, 0)/.10)**2)*(e > -.01)*(.045+.05*fbm(P, 7, 3, 2))*(.55+.6*u)
        c = cell(P, 4.2, 3); ck = np.clip(1-c/.10, 0, 1)*np.clip(.6+1.6*fbm(P, 3, 2, 7), 0, 1); h -= .045*ck*np.exp(-(e-.10)**2/.02)*(e > 0); h += .02*np.clip(c*1.6, 0, 1)*np.exp(-(e-.12)**2/.012)*(e > 0)
        h += .010*fbm(P, 20, 4, 9)*np.exp(-np.maximum(e, 0)/.15); mask = np.clip(1.25-np.maximum(e, 0)/.27+.3*fbm(P, 6, 3, 4), 0, 1)
    else:                                                       # a belly slides by: a shallow trough with long scratches and a low bank each side. Pieces overlap by half, so each fades to both ends
        y0 = y+.010*np.sin(x*math.pi/half); w = .115+.010*fbm(np.stack([x*.6, y*0], 1), 5, 2, 3); e = np.abs(y0)-w
        h = -.030*np.clip(-e/.10, 0, 1)**.6; G = np.stack([x*.10, y0], 1); h += .010*fbm(G, 30, 3, 5)*(e < 0)+.004*fbm(P, 45, 3, 9); h += np.exp(-((e-.018)/.026)**2)*(.022+.016*fbm(P, 16, 3, 2)); h -= .006*np.clip(1-cell(P, 13, 3)/.09, 0, 1)*np.exp(-(e-.04)**2/.0012)*(e > 0)
        mask = np.clip(1.2-np.maximum(e, 0)/.075+.22*fbm(P, 16, 3, 4), 0, 1)*np.clip(1-np.abs(x)/(half*.98), 0, 1)
    edge = np.abs(y) if kind == 'drag' else np.maximum(np.abs(x), np.abs(y)); mask *= np.clip((half-edge)/(half*.12), 0, 1); h *= 1 if kind == 'drag' else np.clip(mask*2.5, 0, 1); me = bpy.data.meshes.new('print_'+kind); i = np.arange(N*N).reshape(N, N); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me.vertices.add(N*N); me.vertices.foreach_set('co', np.stack([x, y, h], 1).ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(len(q))*4); me.polygons.foreach_set('use_smooth', [True]*len(q)); me.update(); at = me.attributes.new('mask', 'FLOAT', 'POINT'); at.data.foreach_set('value', mask)
    o = bpy.data.objects.new('print_'+kind, me); scn.collection.objects.link(o); return o
def look(mode, half):
    m = bpy.data.materials.new(mode); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; e = t.nodes.new('ShaderNodeEmission'); s = t.nodes.new('ShaderNodeOutputMaterial'); L(e.outputs[0], s.inputs[0])
    if mode == 'normal': g = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = v.inputs[2].default_value = (.5, .5, .5); L(g.outputs['Normal'], v.inputs[0]); L(v.outputs[0], e.inputs[0])
    elif mode == 'ao': a = t.nodes.new('ShaderNodeAmbientOcclusion'); a.samples = 24; a.inputs['Distance'].default_value = half*.45; L(a.outputs['Color'], e.inputs[0])
    else: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mask'; L(a.outputs['Fac'], e.inputs[0])
    return m
scn.render.engine = 'CYCLES'; scn.cycles.samples = 16; scn.cycles.use_denoising = False; scn.view_settings.view_transform = 'Raw'; scn.render.resolution_x = scn.render.resolution_y = 512; scn.render.image_settings.color_mode = 'RGB'; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.location = (0, 0, 3); scn.collection.objects.link(cam); scn.camera = cam
for kind, half in (('heavy', .62), ('drag', .26)):
    o = soil(kind, half); cam.data.ortho_scale = half*2
    for mode in ('normal', 'ao', 'mask'): o.data.materials.clear(); o.data.materials.append(look(mode, half)); scn.render.filepath = f'{out}/print_{kind}_{mode}.png'; bpy.ops.render.render(write_still=True)
    o.hide_render = True
bpy.ops.wm.save_as_mainfile(filepath=out+'/prints2.blend', compress=True); print('DONE')
