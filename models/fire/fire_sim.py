"""Fire and smoke for the game: a real gas simulation in Blender (Mantaflow), rendered with Cycles to 36-frame picture strips.
  python models/fire/fire_sim.py flame|smoke OUTDIR [resolution] [picture size]   or blender -b --factory-startup --python models/fire/fire_sim.py -- flame ...
(needs a full Blender: the gas simulation in pip's bpy 5.3.1 crashes)
flame = one lick of fire from catching to burning out. smoke = one puff from birth to thinning away, lit from above, neutral grey so the game tints it.
fire_pack.py puts the frames into tx/fx_fire.webp and tx/fx_smoke.webp (6 x 6 each)."""
import bpy, sys, math, os, random
A_ = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; KIND, OUT = A_[0], os.path.abspath(A_[1]); RES = int(A_[2]) if len(A_) > 2 else 72; PX = int(A_[3]) if len(A_) > 3 else 170; FL = KIND == 'flame'; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 24; N = 36; STEP = 1 if FL else 2; FIRST = 7 if FL else 13; END = FIRST+N*STEP; sc.frame_start, sc.frame_end = 1, END
random.seed(5)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 1.6 if FL else 2.4)); dom = bpy.context.object; dom.scale = (2.4, 2.4, 3.2) if FL else (3.6, 3.6, 4.8); bpy.ops.object.transform_apply(scale=True)
m = dom.modifiers.new('f', 'FLUID'); m.fluid_type = 'DOMAIN'; d = m.domain_settings; d.domain_type = 'GAS'; d.resolution_max = RES; d.cache_directory = OUT+'/cache'; d.cache_type = 'ALL'; d.cache_frame_start, d.cache_frame_end = 1, END
d.use_adaptive_timesteps = True; d.vorticity = .28 if FL else .12; d.alpha = 1; d.beta = 2.2 if FL else .55; d.use_dissolve_smoke = True; d.dissolve_speed = 14 if FL else 95; d.burning_rate = .95; d.flame_smoke = .6; d.flame_vorticity = .7; d.flame_ignition = 1.6; d.flame_max_temp = 3.2; d.use_noise = False
for i in range(8 if FL else 9):  # uneven clump of sources, so no two sides look alike
    a = i*2.4; r = 0 if i == 0 else .24+.07*(i % 3); bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=random.uniform(.1, .22) if FL else random.uniform(.22, .42), location=(math.cos(a)*r*(1 if FL else 1.35), math.sin(a)*r*(1 if FL else 1.35), .32+random.uniform(0, .18) if FL else .62+random.uniform(-.16, .22)))
    o = bpy.context.object; f = o.modifiers.new('f', 'FLUID'); f.fluid_type = 'FLOW'; s = f.flow_settings; s.flow_type = 'FIRE' if FL else 'SMOKE'; s.flow_behavior = 'INFLOW'; s.fuel_amount = 1.3; s.temperature = 1.4 if FL else 1; s.density = 1; s.surface_distance = .6; s.use_initial_velocity = True; s.velocity_coord = (random.uniform(-.5, .5), random.uniform(-.5, .5), 1.2 if FL else .55); s.subframes = 2
    s.use_inflow = True; s.keyframe_insert('use_inflow', frame=1); off = random.randint(17, 31) if FL else random.randint(5, 9); s.use_inflow = False; s.keyframe_insert('use_inflow', frame=off); o.hide_render = True
tx = bpy.data.textures.new('n', 'CLOUDS'); tx.noise_scale = .35
bpy.context.view_layer.objects.active = dom; dom.select_set(True); print('baking', flush=True); bpy.ops.fluid.bake_all(); print('baked', flush=True)
# ---- look
mt = bpy.data.materials.new('gas'); mt.use_nodes = True; T = mt.node_tree; T.nodes.clear(); A = lambda k: T.nodes.new('ShaderNode'+k); out = A('OutputMaterial')
if FL:
    at = A('Attribute'); at.attribute_name = 'flame'; ramp = A('ValToRGB'); e = ramp.color_ramp.elements; e[0].position = .02; e[0].color = (0, 0, 0, 1); e[1].position = .95; e[1].color = (1, .86, .55, 1)
    for p, c in ((.18, (.32, .035, .004, 1)), (.4, (.9, .2, .02, 1)), (.68, (1, .52, .11, 1))): x = ramp.color_ramp.elements.new(p); x.color = c
    em = A('Emission'); mu = A('Math'); mu.operation = 'POWER'; mu.inputs[1].default_value = 1.25; k = A('Math'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = 5.5
    T.links.new(at.outputs['Fac'], ramp.inputs[0]); T.links.new(at.outputs['Fac'], mu.inputs[0]); T.links.new(mu.outputs[0], k.inputs[0]); T.links.new(ramp.outputs[0], em.inputs[0]); T.links.new(k.outputs[0], em.inputs[1]); T.links.new(em.outputs[0], out.inputs['Volume'])
else:
    pv = A('VolumePrincipled'); pv.inputs['Color'].default_value = (.86, .86, .86, 1); pv.inputs['Density'].default_value = 9; pv.inputs['Anisotropy'].default_value = .15; T.links.new(pv.outputs[0], out.inputs['Volume'])
dom.data.materials.clear(); dom.data.materials.append(mt)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = 40 if FL else 48; cy.use_denoising = True; cy.volume_bounces = 0 if FL else 3; cy.max_bounces = 4; sc.render.film_transparent = not FL; sc.render.resolution_x = sc.render.resolution_y = PX; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0 if FL else .45
if not FL: bpy.ops.object.light_add(type='SUN', rotation=(.5, .35, 0)); bpy.context.object.data.energy = 4
bpy.ops.object.camera_add(location=(0, -12, 1.4 if FL else 2.4), rotation=(math.pi/2, 0, 0)); c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = 2.9 if FL else 4.7; sc.camera = c
for i in range(N):
    sc.frame_set(FIRST+i*STEP); sc.render.filepath = f'{OUT}/f{i:02d}.png'; bpy.ops.render.render(write_still=True)
print('done')
