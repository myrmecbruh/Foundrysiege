"""fab/bake -> game files in fab/out: c/n/m .rgb pictures per set and meshes.bin/.json. blender -b -P fab_pack.py ; the pictures become tx/fab_*.jpg and tx/store_*.jpg,
fab_game.mjs puts the meshes into the game's data files."""
import os, json
import numpy as np
B = 'Z:/Claude_playground/foundry-siege-models/fab/'; G = B+'out/'; os.makedirs(G, exist_ok=True)
sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055); dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for s in ('fab', 'store'):
    D = B+'bake/'+s+'/'
    if not os.path.exists(D+'ao.npy'): continue
    L = lambda n: np.load(D+n+'.npy').astype(np.float32); im = lambda n, A: open(G+s+'_'+n+'.rgb', 'wb').write((np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1].tobytes())
    gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
    im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
    z = np.load(D+'meshes.npz'); m = {}; blob = b''
    for k in z.files:
        X = z[k]; S = 1 if k.startswith('wreck') else .1; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max()*S < 3.99, k; r['p'] = np.round(X[:, :3]*S*8192); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
    open(G+s+'.bin', 'wb').write(blob); json.dump(m, open(G+s+'.json', 'w')); print('RES', s, len(blob), m)
