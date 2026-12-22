"""wall/bake -> game files. Run in Blender's Python (numpy): writes c/n/m .rgb pictures and 61-wall-data.js into wall/out; the jpgs are made from the .rgb files."""
import os, json, base64
import numpy as np
B = 'Z:/Claude_playground/foundry-siege-models/wall/'; D = B+'bake/'; G = B+'out/'; os.makedirs(G, exist_ok=True)
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)
im = lambda n, A: open(G+n+'.rgb', 'wb').write((np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1].tobytes())
gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files:
    X = z[k]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 3.99, k; r['p'] = np.round(X[:, :3]*8192); r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
open(G+'61-wall-data.js', 'w', newline='\n').write('// the wall tile shapes, made in Blender by models/wall (wall.py, wall_bake.py, wall_pack.py): 16 bytes per corner, metres (z up, ground at 0, neighbours: end +x, corner +x +y, run +x -x, tee all but -y)\nconst WLM='+json.dumps(m, separators=(',', ':'))+',WLB64="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob))
