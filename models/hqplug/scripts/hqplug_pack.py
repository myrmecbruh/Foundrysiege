"""hqplug/bake -> out/c n m .png (hqplug.jsx turns them into tx/hqplug_*.jpg in Photoshop) and js/83-hqplug-data.js. With "draft" the pictures are written without Photoshop, to try things out (needs Pillow)."""
import os, json, base64, struct, zlib
import numpy as np
import sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))).replace('\\', '/')+'/'; B = R+'models/hqplug/'; D = B+'bake/'; G = B+'out/'; os.makedirs(G, exist_ok=True)
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)


def im(n, A):       # a plain PNG, so Photoshop can open it
    q = (np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1]; h, w = q.shape[:2]; raw = np.concatenate([np.zeros((h, 1), np.uint8), q.reshape(h, -1)], 1).tobytes(); ch = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    open(G+n+'.png', 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))


gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files:
    X = z[k]; r = np.zeros(len(X), dt); r['p'] = np.round(X[:, :3]/10*8192); assert abs(X[:, :3]).max() < 39; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k.replace('0', '')] = [len(blob), len(X)]; blob += r.tobytes()
open(R+'js/83-hqplug-data.js', 'w', newline='\n').write('// power connector on the corners of the Anvil, made in Blender by models/hqplug (hqplug.py, hqplug_bake.py, hqplug_pack.py): 16 bytes per corner, metres, x and y outwards, z up\nconst HPLM='+json.dumps(m, separators=(',', ':'))+',HPLB64="'+base64.b64encode(blob).decode()+'";\n')
print('RES', m, len(blob)//1024, 'KB')
if 'draft' in sys.argv:
    from PIL import Image
    for k in 'cnm': Image.open(G+k+'.png').convert('RGB').save(R+'tx/hqplug_'+k+'.jpg', quality=90)
