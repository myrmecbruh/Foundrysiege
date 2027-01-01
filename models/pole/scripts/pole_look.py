"""Pictures for the model picker: extra=pole_look.py out=folder only=poleA view=pair px= spp="""
for c in list(TG.values())+[FX, VM, ST]: c.hide_render = True
O_ = opt['out']; os.makedirs(O_, exist_ok=True); REPO = os.path.dirname(os.path.dirname(os.path.dirname(BASE)))
with bpy.data.libraries.load(REPO+'/models/modules/battletech_textured.blend') as (s_, d_): d_.objects = [o for o in s_.objects if o in ('BTX_frameD', 'BTX_furnaceA', 'BTX_relayB', 'BTX_beaconE', 'BTX_swA')]
SC = coll('scene'); SRC = {o.name: o for o in d_.objects}


def put(n, x, y, z=0, rz=0, k=1):
    """Lowest corner of the turned piece at x, y, z (metres)."""
    o = bpy.data.objects.new(n+'_i', SRC[n].data); SC.objects.link(o); R = Mx.Rotation(rz*D2R, 4, 'Z') @ Mx.Scale(k, 4); q = [R @ v.co for v in o.data.vertices]; o.matrix_world = Mx.Translation(V((x, y, z))-V([min(p[i] for p in q) for i in range(3)])) @ R


dirt = plain('dirt', '#4a4236', 0, .95); N_ = dirt.node_tree.nodes; K_ = dirt.node_tree.links.new; nt = N_.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value = 2.5; nt.inputs['Detail'].default_value = 9; nt.inputs['Roughness'].default_value = .7
cr = N_.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .7; cr.color_ramp.elements[0].color = (*lin('#38322a'), 1); cr.color_ramp.elements[1].color = (*lin('#5f5647'), 1); K_(N_.new('ShaderNodeTexCoord').outputs['Object'], nt.inputs['Vector']); K_(nt.outputs[0], cr.inputs[0]); K_(cr.outputs[0], N_['Principled BSDF'].inputs['Base Color'])
bu = N_.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .7; bu.inputs['Distance'].default_value = .06; K_(nt.outputs[0], bu.inputs['Height']); K_(bu.outputs[0], N_['Principled BSDF'].inputs['Normal'])
from mathutils import noise as nz_
g = bmesh.new(); bmesh.ops.create_grid(g, x_segments=260, y_segments=260, size=22)
n = opt['only']; VW = opt.get('view', 'pair'); SPOT = {'pair': [(0, 0, None), (2.2, .5, 'BTX_relayB'), (4.3, 1.2, 'BTX_beaconE')], 'row': [(i*6, i*1.2, 'BTX_relayB') for i in range(4)]}[VW]
for v in g.verts:
    v.co.x += 6; v.co.y += 6; x, y = v.co.x, v.co.y; d = min(max(abs(x-p), abs(y-q))-.5 for p, q, _ in SPOT); f = max(0, min(1, d/1.5)); v.co.z = nz_.noise(V((x*.5, y*.5, 3)))*.14*f+nz_.noise(V((x*5, y*5, 1)))*.012-.01
me = bpy.data.meshes.new('ground'); g.to_mesh(me); me.materials.append(dirt); [setattr(p, 'use_smooth', True) for p in me.polygons]; SC.objects.link(bpy.data.objects.new('ground', me)); WL.hide_render = False
for k, c in COLS.items(): c.hide_render = True
PO = PARTS[n]['p'].data; q_ = [v.co for v in PO.vertices]; print('RES', n, 'tris', sum(len(p.vertices)-2 for p in PO.polygons), 'x y reach', max(max(abs(c.x), abs(c.y)) for c in q_), 'top', max(c.z for c in q_))
ends = []; UP = 4.0 if n == 'poleT' else 2.0
for x, y, m in SPOT:
    o = bpy.data.objects.new('pole', PO); SC.objects.link(o); o.location = (x, y, 0); o.scale = (.1,)*3
    if m: put(m, x-.47, y-.47, UP); ends.append(V((x, y, UP+.97)))
if VW == 'row':
    for a, b_ in zip([V((-6, -1.2, UP+.97))]+ends, ends):
        cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .028; cu.bevel_resolution = 3; s_ = cu.splines.new('POLY'); s_.points.add(24)
        for i, p in enumerate(s_.points): t = i/24; c = a.lerp(b_, t); p.co = (c.x, c.y, c.z-.9*4*t*(1-t)*.5, 1)
        cu.materials.append(M['gun']); SC.objects.link(bpy.data.objects.new('c', cu))
    for z in (0,): put('BTX_frameD', 9, -2.6, z); put('BTX_furnaceA', 9.06, -2.54, .05, 0, .95)
else: put('BTX_frameD', 5.6, 2.6, 0); put('BTX_furnaceA', 5.66, 2.66, .05, 0, .95)
scn.world = W_st; scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 3; scn.render.use_compositing = False; scn.render.resolution_x = int(opt.get('px', 1100)); scn.render.resolution_y = scn.render.resolution_x*3//4
at, to, le = ({'pair': ((-1.6, -8.6, 2.9), (1.95, .6, 2.4), 34), 'row': ((-4.4, -8.2, 2.9), (6.0, .9, 2.4), 28)} if UP > 3 else {'pair': ((-.9, -6.3, 2.6), (1.95, .6, 1.4), 38), 'row': ((-3.2, -6.0, 2.6), (6.5, .9, 1.5), 32)})[VW]
cam.location = at; cam.rotation_euler = (V(to)-V(at)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = le; cd.sensor_fit = 'AUTO'
rend(f"{O_}/{n}_{VW}.png")
