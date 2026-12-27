"""mates/bake_A -> mates/out_A: c, n, m, k .png (k: where the player's colour goes) and 99-wander-a-data.js. make_wander.ps1 turns the pictures into the game's. python wander_pack.py A"""
import os, sys, json, base64, struct, zlib
import numpy as np
Q = sys.argv[-1]; B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/"; D = f"{B}bake_{Q}/"; G = f"{B}out_{Q}/"; os.makedirs(G, exist_ok=True)
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)


def im(n, A):       # a plain PNG, so Photoshop can open it
    q = (np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1]; h, w = q.shape[:2]; raw = np.concatenate([np.zeros((h, 1), np.uint8), q.reshape(h, -1)], 1).tobytes(); ch = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    open(G+n+'.png', 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))


gl = L('glow')[..., :1] > .5; col = L('col'); k = np.clip((col-L('dark')).max(-1, keepdims=True)/np.maximum(col.max(-1, keepdims=True), 1e-3), 0, 1); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2)); im('k', np.repeat(k, 3, 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for q in z.files:
    X = z[q]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 39.9, q; r['p'] = np.round(X[:, :3]*819.2); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[q] = [len(blob), len(X)]; blob += r.tobytes()
q = Q.lower(); open(G+f'99-wander-{q}-data.js', 'w', newline='\n').write(f'// one of the twelve wanderers, how other players look; made in Blender by models/mates (wander_game.py, wander_bake.py, wander_pack.py): 16 bytes per corner, metres\nWDM.{q}='+json.dumps(m, separators=(',', ':'))+f';WDB.{q}="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob))
