"""python weld_pack.py [small]: small = the one-slot Mender and Small Battery (small_game.py). welder/bake_weld -> game files: c/n/m .png pictures and 99-welder-data.js in welder/out; weld.jsx turns them into the game's jpgs in Photoshop."""
import os, sys, json, base64, struct, zlib
import numpy as np
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/"; SM = "small" in sys.argv; D = f"{B}bake_{'small' if SM else 'weld'}/"; G = f"{B}out{'_small' if SM else ''}/"; os.makedirs(G, exist_ok=True)
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)


def im(n, A):       # a plain PNG, so Photoshop can open it
    q = (np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1]; h, w = q.shape[:2]; raw = np.concatenate([np.zeros((h, 1), np.uint8), q.reshape(h, -1)], 1).tobytes(); ch = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    open(G+n+'.png', 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))


gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files:
    if k[0] == 'M': continue       # the two-slot Mender of v3.08
    X = z[k]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 39.9, k; r['p'] = np.round(X[:, :3]*819.2); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
m = {k.replace('W', 'welder').replace('E', 'mender').replace('Q', 'battery'): v for k, v in m.items()}
T = ('99-small-data.js', 'Mender: mender0 foot and mast, mender1 cap with the arms; Small Battery: battery0', 'small_game.py, weld_pack.py small', 'SML') if SM else ('99-welder-data.js', 'Welder: welder0 body, welder1 turning head', 'weld_game.py, weld_pack.py', 'WLD')
open(G+T[0], 'w', newline='\n').write(f'// {T[1]}; made in Blender by models/welder ({T[2]}): 16 bytes per corner, metres\nconst {T[3]}M='+json.dumps(m, separators=(',', ':'))+f',{T[3]}B64="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob), m)
