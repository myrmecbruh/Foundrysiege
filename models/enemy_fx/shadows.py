"""Shadow each enemy throws on the ground, light coming from the whole sky. blender -b --factory-startup -P shadows.py -- <folder with the game GLBs> <outdir>
Averages six moments of the move loop, so the picture fits every step. Photoshop (fx_shadow.jsx) turns sh_*.png into tx/fx_shade_*.png."""
import bpy, sys, os, math, numpy as np
from mathutils import Vector as V
src, out = [a.replace('\\', '/').rstrip('/')+'/' for a in sys.argv[sys.argv.index('--')+1:][:2]]; os.makedirs(out, exist_ok=True); N = 512
for k, half, lift, dist in (('stalker', 2.2, 0, 1.6), ('wraith', 3.2, 1.6, 4), ('colossus', 4.6, 0, 3.4), ('fabricator', 6.4, 0, 6)):
    bpy.ops.wm.read_factory_settings(use_empty=True); scn = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f'{src}{k}.glb')
    for o in bpy.data.objects:
        if o.type == 'MESH' and not o.name.endswith('LOD1'): o.hide_render = True
        if o.type == 'MESH' and o.name.endswith('LOD1'): o.visible_camera = False
        if o.type == 'ARMATURE': o.location.z += lift
    bpy.ops.mesh.primitive_plane_add(size=half*8); g = bpy.context.object; m = bpy.data.materials.new('g'); m.use_nodes = True; nt = m.node_tree; ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 16; ao.inputs['Distance'].default_value = dist; e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(ao.outputs['AO'], e.inputs[0]); nt.links.new(e.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0]); g.data.materials.append(m)
    bpy.ops.object.camera_add(location=(0, 0, 30)); c = bpy.context.object; c.data.type = 'ORTHO'; c.data.ortho_scale = half*2; c.data.clip_end = 100; scn.camera = c
    scn.render.engine = 'CYCLES'; scn.cycles.samples = 24; scn.cycles.use_denoising = False; scn.render.resolution_x = scn.render.resolution_y = N; scn.view_settings.view_transform = 'Raw'; scn.render.image_settings.color_mode = 'BW'; f0, f1 = bpy.data.actions[0].frame_range; S = 0
    for i in range(6):
        scn.frame_set(round(f0+(f1-f0)*i/6)); scn.render.filepath = out+'t.png'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(out+'t.png'); im.colorspace_settings.name = 'Non-Color'; Q = np.empty(N*N*4, np.float32); im.pixels.foreach_get(Q); S = S+Q; bpy.data.images.remove(im)
    S = S/6; Q = S.reshape(N, N, 4)[..., 0]; print('RES', k, 'darkest', round(float(Q.min()), 3), 'edge', round(float(np.r_[Q[0], Q[-1], Q[:, 0], Q[:, -1]].min()), 3), flush=True)
    im = bpy.data.images.new('s', N, N, alpha=False); im.colorspace_settings.name = 'Non-Color'; S[3::4] = 1; im.pixels.foreach_set(S.astype(np.float32)); im.filepath_raw = f'{out}sh_{k}.png'; im.file_format = 'PNG'; im.save()
os.remove(out+'t.png')
