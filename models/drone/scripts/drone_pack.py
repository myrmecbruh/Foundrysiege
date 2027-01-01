"""drone/bake_A -> game files: c/n/m .png pictures and 97-drones-data.js in drone/out_A; drone.jsx turns them into the game's jpgs in Photoshop. python drone_pack.py [look]"""
import os, sys, json, base64, struct, zlib
import numpy as np
Q = sys.argv[-1] if sys.argv[-1] in "ABCDEFRISWTUVL" else "D"; B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+"/"; D = f"{B}bake_{Q}/"; G = f"{B}out_{Q}/"; os.makedirs(G, exist_ok=True)
L = lambda n: np.load(D+n+'.npy').astype(np.float32); sr = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 1e-6)**(1/2.4)-.055)


def im(n, A):       # a plain PNG, so Photoshop can open it
    q = (np.clip(np.nan_to_num(A), 0, 1)*255+.5).astype(np.uint8)[::-1]; h, w = q.shape[:2]; raw = np.concatenate([np.zeros((h, 1), np.uint8), q.reshape(h, -1)], 1).tobytes(); ch = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    open(G+n+'.png', 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))


gl = L('glow')[..., :1] > .5; col = L('col'); ao = L('ao')[..., :1]; n = L('normal')
im('c', sr(np.clip(np.where(gl, col, col*(.35+.65*np.clip(ao*1.15, 0, 1))), 0, 1))); im('n', np.concatenate([n[..., :2], L('rough')[..., :1]], 2)); im('m', np.concatenate([L('metal')[..., :1], gl.astype(np.float32), ao], 2))
z = np.load(D+'meshes.npz'); m = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files:
    X = z[k]; r = np.zeros(len(X), dt); assert abs(X[:, :3]).max() < 39.9, k; r['p'] = np.round(X[:, :3]*819.2); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); m[k] = [len(blob), len(X)]; blob += r.tobytes()
NAME, TXT, V1, V2 = ('99-ladder-data.js', 'the Dwarf, Pig, Imp, Journeyman and Salamander with the shutter claws, made in Blender by models/drone (ladder_game.py', 'LDM', 'LDB64') if Q == 'L' else ('99-tier3-data.js', 'the Porter, Ram and Mule, with the shutters and tentacles of all tier 3 drones, made in Blender by models/drone (tier3_game.py', 'T3M', 'T3B64') if Q == 'T' else ('99-tier3b-data.js', 'the Golem, Pilot and Overseer, made in Blender by models/drone (tier3_game.py', 'T3N', 'T3C64') if Q == 'U' else ('99-tier3c-data.js', 'the Tinker, made in Blender by models/drone (tier3_game.py', 'T3O', 'T3D64') if Q == 'V' else ('99-works-data.js', 'the Droneworks and its turbine, made in Blender by models/drone (works_game.py', 'WKM', 'WKB64') if Q == 'W' else ('99-tier2-data.js', 'the tier 2 drones (Salamander, Journeyman, Pig), made in Blender by models/drone (tier2_game.py', 'T2M', 'T2B64') if Q == 'S' else ('99-imp-data.js', 'the Imp (the smallest ground drone), made in Blender by models/drone (imp_game.py', 'IMM', 'IMB64') if Q == 'I' else ('99-crew-data.js', 'the ground drone (the rover), made in Blender by models/drone (rover.py', 'RVM', 'RVB64') if Q == 'R' else ('97-drones-data.js', 'the collector drone and its bay, made in Blender by models/drone (drone.py', 'DRM', 'DRB64')
open(G+NAME, 'w', newline='\n').write('// '+TXT+', drone_bake.py, drone_pack.py): 16 bytes per corner, metres\nconst '+V1+'='+json.dumps(m, separators=(',', ':'))+','+V2+'="'+base64.b64encode(blob).decode()+'";\n'); print('RES bytes', len(blob))
