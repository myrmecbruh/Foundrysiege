"""bake/ -> the game's files. Step 1 in Blender's Python (numpy), step 2: python pack.py jpg"""
import sys, os, json, base64
B = 'Z:/Claude_playground/foundry-siege-models/'; D = B+'zapper/bake/'; G = B+'game_next/'
if sys.argv[-1] == 'jpg':
    from PIL import Image
    for k, sz in (('c', 2048), ('n', 2048), ('m', 1024)):
        b = open(D+k+'.rgb', 'rb').read(); s = round((len(b)/3)**.5); i = Image.frombytes('RGB', (s, s), b); i = i.resize((sz, sz), Image.LANCZOS) if s != sz else i; i.save(G+f'tx/zapper_{k}.jpg', quality=87, subsampling=0); print(k, os.path.getsize(G+f'tx/zapper_{k}.jpg'))
    sys.exit()
import numpy as np
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)
im = lambda n, A: open(D+n+'.rgb', 'wb').write((np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1].tobytes())
gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files:
    X = z[k]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 3.99, k; r['p'] = np.round(X[:, :3]*8192); r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
open(G+'js/42-zapper-data.js', 'w', newline='\n').write('// the zapper\'s parts, made in Blender by zapper/scripts (halo2.py, bake.py, pack.py): 16 bytes per corner, tool space in decimetres (x away from the player, y left, z up)\nconst ZPM='+json.dumps(m, separators=(',', ':'))+',ZPB64="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob))
