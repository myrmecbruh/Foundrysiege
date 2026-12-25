"""Baked layers -> game files, in two steps around Photoshop (st_ps.jsx). Run with Blender's Python (bpy, numpy). set=stra (floor, girder, post, ramp, roof) or strb (walls)
layers: bake_<set>/*.npy -> ps_<set>/in_*.png. game: ps_<set>/out_c.png and out_r.png plus the bake -> out/<set>_c/n/m.jpg and out/99-structures-<set>-data.js. draft: game without Photoshop, to try the pieces out."""
import os, sys, json, base64
import numpy as np, bpy
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')+'/'; ST = next((a[4:] for a in sys.argv if a.startswith('set=')), 'stra'); D, P, G = B+'bake_'+ST+'/', B+'ps_'+ST+'/', B+'out/'; [os.makedirs(d, exist_ok=True) for d in (P, G)]
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)
scn = bpy.context.scene; scn.view_settings.view_transform = 'Raw'; F = scn.render.image_settings


def save(p, X, half=False):
    X = np.clip(np.nan_to_num(X), 0, 1).astype(np.float32); X = np.repeat(X, 3, 2) if X.shape[2] == 1 else X
    if half: X = (X[::2, ::2]+X[1::2, ::2]+X[::2, 1::2]+X[1::2, 1::2])/4
    h, w = X.shape[:2]; im = bpy.data.images.new('x', w, h, alpha=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.concatenate([X, np.ones((h, w, 1), np.float32)], 2).ravel())
    im.filepath_raw = p; im.file_format = 'JPEG' if p.endswith('jpg') else 'PNG'; im.save(quality=90) if p.endswith('jpg') else im.save(); bpy.data.images.remove(im); print('RES', os.path.basename(p), w, flush=True)


def load(p):
    im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; Q = np.empty(w*h*4, np.float32); im.pixels.foreach_get(Q); return Q.reshape(h, w, 4)[..., :3]


OC, OR = ('in_col', 'in_rough') if 'draft' in sys.argv else ('out_c', 'out_r')
if 'layers' in sys.argv or 'draft' in sys.argv:
    save(P+'in_col.png', sr(np.clip(L('col'), 0, 1)))
    for n in ('ao', 'edge', 'rough', 'metal'): save(P+f'in_{n}.png', L(n)[..., :1])
if 'game' in sys.argv or 'draft' in sys.argv:
    gl = (L('glow')[..., :1] > .5).astype(np.float32); save(G+ST+'_c.jpg', load(P+OC+'.png')); save(G+ST+'_n.jpg', np.concatenate([L('normal')[..., :2], load(P+OR+'.png')[..., :1]], 2)); save(G+ST+'_m.jpg', np.concatenate([L('metal')[..., :1], gl, L('ao')[..., :1]], 2), True)
    z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
    for k in z.files:
        X = z[k]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 3.99, k; r['p'] = np.round(X[:, :3]*8192); r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
    N = dict(stra='STA', strb='STB')[ST]; open(G+f'99-structures-{ST}-data.js', 'w', newline='\n').write('// structure pieces at a third of their size, made in Blender by models/structures (st_game.py, st_bake.py, st_pack.py): 16 bytes per corner, metres, z up\nconst '+N+'M='+json.dumps(m, separators=(',', ':'))+','+N+'B64="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob))
