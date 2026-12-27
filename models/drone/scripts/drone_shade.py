"""The sky shadow the flying drone throws on the ground, for Photoshop (enemy_fx/fx_shadow.jsx, KIND drone): designs=drone.py extra=drone_shade.py tri=1 looks=D. Front = right of the picture, as the enemies' ones."""
for c in list(TG.values())+[WL, FX, VM, ST]: c.hide_render = True
q = LOOKS[0]; G2 = DF == 'tier2_game.py'; K = 't2'+opt['whole'] if G2 else 'impG' if DF == 'imp_game.py' else ('walk' if DF == 'walker.py' else 'grip')+q; o = PARTS[K]['m']
for n, c in COLS.items(): c.hide_render = n != K
HALF = 1.6; N = 512
PARTS[K]['root'].matrix_world = Mx.Translation((0, 0, 0 if DF in ('walker.py', 'imp_game.py', 'tier2_game.py') else .5)) @ Mx.Rotation(-90*D2R, 4, 'Z') @ Mx.Scale(.1, 4); o.visible_camera = False
bpy.ops.mesh.primitive_plane_add(size=HALF*8); g = bpy.context.object; m = bpy.data.materials.new('g'); m.use_nodes = True; nt = m.node_tree; ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 16; ao.inputs['Distance'].default_value = 2; e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(ao.outputs['AO'], e.inputs[0]); nt.links.new(e.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0]); g.data.materials.append(m)
cam.location = (0, 0, 30); cam.rotation_euler = (0, 0, 0); cd.type = 'ORTHO'; cd.ortho_scale = HALF*2; scn.render.engine = 'CYCLES'; scn.cycles.samples = 64; scn.cycles.use_denoising = False; scn.render.use_compositing = False; scn.render.resolution_x = scn.render.resolution_y = N; scn.view_settings.view_transform = 'Raw'; scn.render.image_settings.color_mode = 'BW'
O_ = os.path.join(os.path.dirname(BASE), 'out_'+q); os.makedirs(O_, exist_ok=True); rend(O_+(f'/sh_{dict(s="salam", j="journ", p="pig")[opt["whole"]]}.png' if G2 else '/sh_drone.png')); print('RES shadow done')
