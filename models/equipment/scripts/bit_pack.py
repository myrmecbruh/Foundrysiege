"""equipment/bake_<n> -> c/n/m .png in equipment/out_<n> (bit.jsx makes the game's jpgs of them in Photoshop) and the game's data file. python bit_pack.py [bit | heads | band]"""
import os, sys, json, base64, struct, zlib
import numpy as np
R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))+'/'; W = (sys.argv+['bit'])[1]; D = R_+f'models/equipment/bake_{W}/'; G = R_+f'models/equipment/out_{W}/'; os.makedirs(G, exist_ok=True)
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)


def im(n, A):       # a plain PNG, so Photoshop can open it
    q = (np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1]; h, w = q.shape[:2]; raw = np.concatenate([np.zeros((h, 1), np.uint8), q.reshape(h, -1)], 1).tobytes(); ch = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    open(G+n+'.png', 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))


gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files:
    X = z[k]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 3.99, k; r['p'] = np.round(X[:, :3]*8192); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
F, V_, WHAT = dict(bit=('99-equipment-data', 'EQ', 'the Rock bit on the Zapper, made in Blender by models/equipment (bit.py, bit_bake.py, bit_pack.py): 16 bytes per corner, tool space in decimetres'), heads=('99-heads-data', 'HD', 'the second set\'s tool heads, the Trap mine and the Grapple winch\'s claw, made in Blender by models/equipment (heads.py, bit_bake.py, bit_pack.py heads): 16 bytes per corner, decimetres'), band=('99-band-data', 'BD', 'the Decoy and the Glider\'s wings, made in Blender by models/equipment (band.py, bit_bake.py, bit_pack.py band): 16 bytes per corner'))[W]
open(R_+f'js/{F}.js', 'w', newline='\n').write(f'// {WHAT}\nconst {V_}M='+json.dumps(m, separators=(',', ':'))+f',{V_}B64="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob))
