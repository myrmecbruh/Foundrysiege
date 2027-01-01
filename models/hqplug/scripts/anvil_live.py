"""The Anvil exactly as the game draws it, rebuilt from js/37-hq-data.js and tx/hqhull_*, hqbay_* (metres, x as in the game, y = north, z up). Needs REPO. anvil(link) -> list of objects."""
import re, json, base64, os, bpy, numpy as np


def _mat(k):
    m = bpy.data.materials.new('live_'+k); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links.new; b = N['Principled BSDF']

    def img(s, col):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{REPO}/tx/{k}_{s}.jpg'); t.image.colorspace_settings.name = 'sRGB' if col else 'Non-Color'; return t.outputs[0]

    def sep(x): q = N.new('ShaderNodeSeparateColor'); L(x, q.inputs[0]); return q.outputs
    L(img('c', 1), b.inputs['Base Color']); n = sep(img('n', 0)); q = sep(img('m', 0)); L(n[2], b.inputs['Roughness']); L(q[0], b.inputs['Metallic'])
    c = N.new('ShaderNodeCombineColor'); L(n[0], c.inputs[0]); L(n[1], c.inputs[1]); c.inputs[2].default_value = 1; nm = N.new('ShaderNodeNormalMap'); L(c.outputs[0], nm.inputs['Color']); L(nm.outputs[0], b.inputs['Normal'])
    b.inputs['Emission Color'].default_value = (1, .93, .8, 1); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 2; L(q[1], mu.inputs[0]); L(mu.outputs[0], b.inputs['Emission Strength']); return m


def anvil(link):
    s = open(REPO+'/js/37-hq-data.js').read(); M = json.loads(re.search(r'const HQM=(\{.*?\}),HQB64', s)[1]); raw = base64.b64decode(re.search(r'HQB64="([^"]+)"', s)[1])
    DT = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)]); out = []; mats = {k: _mat(k) for k in M}

    def put(k, i, f, name):      # f: points (half size) -> game place as (x, north, up)
        o, n = M[k][i]; X = np.frombuffer(raw[o:o+n*16], DT); P = f(X['p']/8192*2.); T = np.arange(n).reshape(-1, 3); N_ = f(X['n'][:, :3]/127.)-f(np.zeros((n, 3)))
        g = np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]); fl = (g*N_[T].sum(1)).sum(1) < 0; T = np.where(fl[:, None], T[:, ::-1], T)
        me = bpy.data.meshes.new(name); me.from_pydata(P.tolist(), [], T.tolist()); u = me.uv_layers.new(); uv = X['u']/65535.; u.data.foreach_set('uv', uv[T.ravel()].ravel().astype('f')); me.materials.append(mats[k]); me.shade_smooth(); me.normals_split_custom_set_from_vertices(N_/np.maximum(np.linalg.norm(N_, axis=1, keepdims=True), 1e-6))
        ob = bpy.data.objects.new(name, me); link(ob); out.append(ob)
    R = lambda sx, sy: lambda p: p*np.array([sx, sy, 1.])
    put('hqhull', 0, R(1, -1), 'hull_s'); put('hqhull', 0, R(1, 1), 'hull_n'); put('hqbay', 0, R(1, -1), 'bay')
    for i, (px, pz, dx, dz) in enumerate([(-3.5, 4, 0, 1), (3.5, 4, 0, 1), (-3.5, -4, 0, -1), (3.5, -4, 0, -1), (-4, -1.5, -1, 0), (-4, 1.5, -1, 0)]):
        put('hqhull', 3, lambda p: np.stack([dz*p[:, 0]+dx*p[:, 1]+px, -(-dx*p[:, 0]+dz*p[:, 1]+pz), p[:, 2]], 1), f'intake{i}')
    return out
