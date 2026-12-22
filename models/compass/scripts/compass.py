# Compass ring for the HUD (v1.71). Run headless: blender -b --factory-startup -P compass.py -- <out dir>
# A thin holographic dial, seen from straight above. North is +Y (up in the picture). No letters or numbers (art rule):
# north is a double chevron, the other three quarters a bar with a notch. Two marker glyphs sit in the picture's unused corners.
import bpy, math, sys, os
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
MATS = {}
def mat(v):
    if v not in MATS:
        m = bpy.data.materials.new('glow%.2f' % v); m.use_nodes = True; n = m.node_tree; n.nodes.clear()
        e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (v, v, v, 1)
        n.links.new(e.outputs[0], n.nodes.new('ShaderNodeOutputMaterial').inputs[0]); MATS[v] = m
    return MATS[v]
def poly(name, pts, v, h=.004):
    """flat plate with a little thickness"""
    n = len(pts); vs = [(x, y, 0) for x, y in pts] + [(x, y, h) for x, y in pts]
    fs = [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); o = bpy.data.objects.new(name, me); me.materials.append(mat(v)); sc.collection.objects.link(o); return o
D = math.radians
def P(r, a): return (r * math.sin(D(a)), r * math.cos(D(a)))          # a = bearing, clockwise from north
def arc(name, r0, r1, a0, a1, v):
    n = max(2, int((a1 - a0) / 1)); A = [a0 + (a1 - a0) * i / n for i in range(n + 1)]
    for i in range(n): poly(name, [P(r0, A[i]), P(r1, A[i]), P(r1, A[i + 1]), P(r0, A[i + 1])], v)
def tick(r0, r1, a, w, v, w1=None):
    """w, w1 = half widths in degrees at the inner and outer end"""
    w1 = w if w1 is None else w1; poly('tick', [P(r0, a - w), P(r1, a - w1), P(r1, a + w1), P(r0, a + w)], v)
# base rail: hairline all round, broken at the quarters; heavier inlaid segments between
for q in range(4):
    c = q * 90
    arc('rail', .842, .847, c + 5, c + 85, .62)
    arc('rail2', .962, .965, c + 9, c + 81, .30)
    for a0, a1 in ((12, 27), (33, 57), (63, 78)): arc('inlay', .822, .832, c + a0, c + a1, .28)
# scale
for i in range(180):
    a = i * 2
    if min(a % 90, 90 - a % 90) < 5: continue
    if a % 30 == 0: tick(.855, .935, a, .22, .85); tick(.945, .957, a, .55, .7)
    elif a % 10 == 0: tick(.855, .900, a, .16, .6)
    else: tick(.855, .873, a, .10, .36)
# east, south, west: split bar
for a in (90, 180, 270):
    tick(.850, .905, a, .95, .95); tick(.918, .950, a, .95, .95, .30)
    for s in (-1, 1): tick(.850, .880, a + s * 2.6, .28, .6)
# north: two chevrons pointing outward
def chev(r, a, w, d, t, v):
    c = P(r + d, a); L = P(r, a - w); R = P(r, a + w); c2 = P(r + d - t, a); L2 = P(r - t, a - w); R2 = P(r - t, a + w)
    poly('chev', [L, c, c2, L2], v); poly('chev', [c, R, R2, c2], v)
chev(.880, 0, 2.9, .035, .022, 1); chev(.922, 0, 2.9, .035, .014, .7)
for s in (-1, 1): tick(.836, .862, s * 3.6, .35, .7)
# marker glyphs, in the corners: home (upper left) and incoming (upper right)
def at(cx, cy, k, pts): return [(cx + x * k, cy + y * k) for x, y in pts]
def ringpoly(cx, cy, k, outer, inner, v):
    for i in range(len(outer)):
        j = (i + 1) % len(outer); poly('g', at(cx, cy, k, [outer[i], outer[j], inner[j], inner[i]]), v)
hx, hy, k = -.86, .86, .085
o = [(0, -1), (.62, -.2), (.62, .55), (0, 1), (-.62, .55), (-.62, -.2)]
ringpoly(hx, hy, k, o, [(x * .78, y * .8) for x, y in o], 1); poly('g', at(hx, hy, k, [(0, -.42), (.26, .0), (0, .42), (-.26, .0)]), 1)
tx = .86; o = [(0, -1), (.8, .55), (0, .2), (-.8, .55)]
poly('g', at(tx, hy, k, o), 1); poly('g', at(tx, hy, k, [(0, .55), (.8, .9), (.8, .98), (0, .68), (-.8, .98), (-.8, .9)]), .7)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2; co = bpy.data.objects.new('c', cam); co.location = (0, 0, 2); sc.collection.objects.link(co); sc.camera = co
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes.clear(); sc.world = w
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0
sc.render.resolution_x = sc.render.resolution_y = 2048; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
sc.render.filepath = os.path.join(out, 'compass_raw.png'); bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, 'compass.blend'))
