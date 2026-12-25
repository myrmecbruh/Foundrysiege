"""Pictures for the model picker: extra=found_look.py out=folder only=foundA view=front px= spp="""
for c in list(TG.values())+[FX, VM, ST]: c.hide_render = True
O_ = opt['out']; os.makedirs(O_, exist_ok=True); REPO = os.path.dirname(os.path.dirname(os.path.dirname(BASE)))
with bpy.data.libraries.load(REPO+'/models/modules/battletech_textured.blend') as (s_, d_): d_.objects = [o for o in s_.objects if o in ('BTX_frameD', 'BTX_furnaceA', 'BTX_storeA', 'BTX_port_outE', 'BTX_beltD', 'BTX_batteryD', 'BTX_powerC')]
SC = coll('scene'); SRC = {o.name: o for o in d_.objects}


def put(n, x, y, z=0, rz=0, k=1):
    """Lowest corner of the turned piece at x, y, z (metres)."""
    o = bpy.data.objects.new(n+'_i', SRC[n].data); SC.objects.link(o); R = Mx.Rotation(rz*D2R, 4, 'Z') @ Mx.Scale(k, 4); q = [R @ v.co for v in o.data.vertices]; o.matrix_world = Mx.Translation(V((x, y, z))-V([min(p[i] for p in q) for i in range(3)])) @ R


for x in (0, 2):
    for z in (0, 2): put('BTX_frameD', x, 0, z)
put('BTX_furnaceA', .06, .06, .05, 0, .95); put('BTX_storeA', 2.06, .06, 1.02, 0, .95); put('BTX_batteryD', 3.03, .06, .05, 0, .93); put('BTX_batteryD', 3.03, 1.03, .05, 0, .93); put('BTX_port_outE', 2.04, 0, 0)
for i in range(5): put('BTX_beltD', 2.035, -1.1-i, 0)
dirt = plain('dirt', '#4a4236', 0, .95); N_ = dirt.node_tree.nodes; K_ = dirt.node_tree.links.new; nt = N_.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value = 2.5; nt.inputs['Detail'].default_value = 9; nt.inputs['Roughness'].default_value = .7
cr = N_.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .7; cr.color_ramp.elements[0].color = (*lin('#38322a'), 1); cr.color_ramp.elements[1].color = (*lin('#5f5647'), 1); K_(N_.new('ShaderNodeTexCoord').outputs['Object'], nt.inputs['Vector']); K_(nt.outputs[0], cr.inputs[0]); K_(cr.outputs[0], N_['Principled BSDF'].inputs['Base Color'])
bu = N_.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .7; bu.inputs['Distance'].default_value = .06; K_(nt.outputs[0], bu.inputs['Height']); K_(bu.outputs[0], N_['Principled BSDF'].inputs['Normal'])
# ground: soft swells, a little soil banked up against the foot
g = bmesh.new(); bmesh.ops.create_grid(g, x_segments=300, y_segments=300, size=9); from mathutils import noise as nz_
for v in g.verts:
    v.co.x += 2; v.co.y += 1; x, y = v.co.x, v.co.y; d = max(-.3-x, x-4.3, -.3-y, y-2.3); f = 0 if d < 0 else min(1, d/1.5); belt = 1.85 < x < 3.15 and y < 0
    v.co.z = -.12 if d < -.1 else nz_.noise(V((x*.7, y*.7, 3)))*.10*f-.02*f+(0 if belt else .05*math.exp(-max(d, 0)*5)*(1+1.5*nz_.noise(V((x*2.3, y*2.3, 8)))))+nz_.noise(V((x*6, y*6, 1)))*.012-(.03 if belt else .025)
me = bpy.data.meshes.new('ground'); g.to_mesh(me); me.materials.append(dirt); [setattr(p, 'use_smooth', True) for p in me.polygons]; SC.objects.link(bpy.data.objects.new('ground', me)); WL.hide_render = False
scn.world = W_st; scn.render.engine = 'CYCLES'; scn.cycles.device = 'CPU'; scn.cycles.samples = int(opt.get('spp', 24)); scn.cycles.use_denoising = True; scn.cycles.max_bounces = 3; scn.render.use_compositing = False; scn.render.resolution_x = int(opt.get('px', 960)); scn.render.resolution_y = scn.render.resolution_x*3//4
n = opt['only']
for k, c in COLS.items(): c.hide_render = k != n
PARTS[n]['root'].matrix_world = Mx.Scale(.1, 4)
at, to, le = {'front': ((-2.5, -3.9, 2.4), (1.5, .4, .55), 36), 'back': ((-1.75, -1.75, 1.15), (.55, .35, .12), 34)}[opt.get('view', 'front')]
cam.location = at; cam.rotation_euler = (V(to)-V(at)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = le; cd.sensor_fit = 'AUTO'
rend(f"{O_}/{n}_{opt.get('view', 'front')}.png")
