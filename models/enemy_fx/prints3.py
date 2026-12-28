"""blender -b --factory-startup --python prints3.py -- <output folder>
Tracks of everything that rolls or glides (v3.13): four strips, each 4 long and 1 wide, stacked in one square picture, print_strips_*.png.
From the top: 0 tyre (wedge-shaped lugs of the drones' wheels, 11 a strip, repeats lengthwise), 1 the Pig's tread (20 links, repeats),
2 and 3 a hem brushing over the soil (a player or friend: no feet, no wheels, nothing that says what is under the cloak; fades to both ends, pieces overlap by half).
Same method as prints2.py: a real displaced soil mesh, rendered from above. fx_print.jsx finishes it in Photoshop, pack_prints.py puts it in place 3 of tx/fx_prints.webp."""
import bpy, sys, math, numpy as np
from mathutils import Vector, noise
A = np.array; out = sys.argv[sys.argv.index('--')+1]; scn = bpy.context.scene; NX, NY, T = 1000, 240, math.tau
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def nz(Q, o=4, seed=0): return A([noise.fractal(Vector((a+seed, b-seed, c+seed*.7)), .9, 2.1, o) for a, b, c in Q])
def loop(x, y, s, o=4, seed=0, kx=1): r = s*4/T*kx; return nz(np.stack([np.cos(x*T/4)*r, np.sin(x*T/4)*r, y*s], 1), o, seed)       # soil that repeats after 4 along x
def cracks(x, y, s, seed): r = s*4/T; b = .3*loop(x, y, 5, 2, seed+3); d = [noise.voronoi(Vector((math.cos(a*T/4)*r+seed+c, math.sin(a*T/4)*r, b_*s+c)))[0] for a, b_, c in zip(x, y, b)]; return A([q[1]-q[0] for q in d])
st = lambda e, w: 1/(1+np.exp(np.clip(e/w, -40, 40)))                                                                        # 1 inside (e < 0), 0 outside
def strip(k):
    y, x = [a.ravel() for a in np.meshgrid(np.linspace(-.5, .5, NY), np.linspace(-.2, 4.2, NX), indexing='ij')]; ay = np.abs(y)
    if k < 2:
        w = .30 if k == 0 else .335; n = 11 if k == 0 else 20; p = 4/n; e = ay-w+.022*loop(x, y, 5, 3, 5); u = (x/p) % 1-.5; q = ay/w
        if k == 0:                                             # flat at the back, pointed in front; soil stands up between the lugs
            lug = np.maximum(-.27-u, u-(.27-.18*q)); d = lug*p; h = -.030*st(e, .012)-.050*st(d, .010)*st(e+.012, .010); h += .018*np.exp(-(np.maximum(d, 0)/.03)**2)*(d > 0)*st(e, .01)
        else:                                                  # plates side by side, each with a rib that bites in
            d = np.abs(u)*p-.030; h = -.045*st(e, .012)-.050*st(d, .008)*st(ay-w*.92, .008); h -= .012*st((.5-np.abs(u))*p-.010, .004)*st(e, .01)
        h += np.exp(-(np.maximum(e, 0)/.055)**2)*(e > -.015)*(.034+.045*loop(x, y, 6, 3, 2))                                   # what was squeezed out lies along both sides
        h -= .022*np.clip(1-cracks(x, y, 6, 3)/.10, 0, 1)*np.exp(-(e-.05)**2/.0025)*(e > 0); h += .011*loop(x, y, 16, 4, 9)
        m = np.clip(1.15-np.maximum(e, 0)/.10+.35*loop(x, y, 7, 3, 4), 0, 1); m *= np.clip(.86+.5*loop(x, y, 2.2, 2, 8), .55, 1)  # presses harder here and there
    else:                                                      # cloth: a shallow brushed band of long fine streaks that wander, soft at the edges
        s = k*17; bend = .035*np.sin(x*T/4+k*2)+.05*nz(np.stack([x*.7, x*0, x*0+s], 1), 2, 1); v = y-bend; w = .30+.05*nz(np.stack([x*.9, np.sign(v)*3, x*0+s], 1), 2, 6); e = np.abs(v)-w
        fine = nz(np.stack([x*.55, v*30, x*0+s], 1), 3, 2); folds = nz(np.stack([x*.35, v*8, x*0+s], 1), 2, 7)
        h = -.020*st(e, .045)+(.022*fine+.030*folds)*st(e-.01, .03); h += .016*np.exp(-(e/.05)**2)*(1+nz(np.stack([x*4, v*4, x*0+s], 1), 3, 3)); h += .005*nz(np.stack([x*14, y*14, x*0+s], 1), 3, 9)
        m = np.clip(.95-np.maximum(e+.03, 0)/.12+.5*nz(np.stack([x*1.2, v*14, x*0+s], 1), 3, 4), 0, 1)*np.clip(1-np.abs(x-2)/1.97, 0, 1)**.8
    f = np.clip((.5-ay)/.05, 0, 1); m *= f; h *= f; me = bpy.data.meshes.new(f'strip{k}'); i = np.arange(NX*NY).reshape(NY, NX); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me.vertices.add(NX*NY); me.vertices.foreach_set('co', np.stack([x, y+3.5-k, h], 1).ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(len(q))*4); me.polygons.foreach_set('use_smooth', [True]*len(q)); me.update()
    me.attributes.new('mask', 'FLOAT', 'POINT').data.foreach_set('value', m); o = bpy.data.objects.new(f'strip{k}', me); scn.collection.objects.link(o); return o
def look(mode):
    m = bpy.data.materials.new(mode); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; e = t.nodes.new('ShaderNodeEmission'); s = t.nodes.new('ShaderNodeOutputMaterial'); L(e.outputs[0], s.inputs[0])
    if mode == 'normal': g = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = v.inputs[2].default_value = (.5, .5, .5); L(g.outputs['Normal'], v.inputs[0]); L(v.outputs[0], e.inputs[0])
    elif mode == 'ao': a = t.nodes.new('ShaderNodeAmbientOcclusion'); a.samples = 24; a.inputs['Distance'].default_value = .16; L(a.outputs['Color'], e.inputs[0])
    else: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'mask'; L(a.outputs['Fac'], e.inputs[0])
    return m
scn.render.engine = 'CYCLES'; scn.cycles.samples = 16; scn.cycles.use_denoising = False; scn.view_settings.view_transform = 'Raw'; scn.render.resolution_x = scn.render.resolution_y = 1024; scn.render.image_settings.color_mode = 'RGB'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4; cam.location = (2, 2, 3); scn.collection.objects.link(cam); scn.camera = cam; S = [strip(k) for k in range(4)]
for mode in ('normal', 'ao', 'mask'):
    m = look(mode)
    for o in S: o.data.materials.clear(); o.data.materials.append(m)
    scn.render.filepath = f'{out}/print_strips_{mode}.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=out+'/prints3.blend', compress=True); print('DONE')
