"""Looks to choose from for the picker page: ship, outpost, pod, each A (in the game), B, C. Pictures only.
blender -b --factory-startup -P looks.py -- OUTDIR SET 0 look B|C|A     (python looks.py -- ... with pip's bpy)   -> OUTDIR/SET/look_<name>_front.png, _back.png"""
import os, sys, math
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ruins.py'); SRC = open(P, encoding='utf8').read(); WHICH = sys.argv[-1]
HEAD, REST = SRC.split("if SET == 'wreck':", 1); LIGHT = REST.split('def light():', 1)[1].split("if LOOK == 'icons'")[0]
if WHICH == 'A': exec(SRC.split("import json; json.dump")[0])
else: exec(HEAD)
exec('def light():'+LIGHT)
exec(open(os.path.join(os.path.dirname(P), 'more.py'), encoding='utf8').read())
N = {'wreck': 'ship', 'post': None}[SET]
if WHICH != 'A':
    for f in ((wrC, wrD) if SET == 'wreck' else (poB, poC, podB, podC)): {'wrC': 'B', 'wrD': 'C'}.get(f.__name__, f.__name__[-1]) == WHICH and f()
else: [o.__setattr__('name', {'wrA': 'shipA', 'wrB': 'shipA2', 'poA': 'outA', 'podA': 'podA'}[o.name]) for o in OBS]
for o in OBS: o.name = {'wrC': 'shipB', 'wrD': 'shipC', 'poB': 'outB', 'poC': 'outC'}.get(o.name, o.name)
light(); scn.cycles.samples = 40
bpy.ops.mesh.primitive_plane_add(size=400); g = bpy.context.object; gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.12, .095, .075, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; g.data.materials.append(gm)
for o in OBS:
    for x in OBS: x.hide_render = x is not o
    pod = o.name.startswith('pod'); at = (0, 0, 1.2) if pod else (0, 0, 4.5 if o.name in ('outC', 'shipA2') else 2.5); dist = 9.5 if pod else 31
    for nm, az in (('front', 62 if o.name != 'shipA' else 205), ('back', 235 if o.name != 'shipA' else 60)): shot(D+f'look_{o.name}_{nm}.png', at, dist, 4 if pod else 9, az, 480, 480, 50 if o.name not in ('shipC', 'outC') else 46)
