"""Packs export.py's parts and the unwrap from steel_bake.py for the game: js/99-popup-data.js. usage: python game.py FOLDER (steel.npz, art.npz, nodes.json, bake/uv.npz)"""
import sys, os, json, base64, numpy as np
F = sys.argv[1].rstrip('/')+'/'; REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); S = np.load(F+'steel.npz'); A = np.load(F+'art.npz'); U = np.load(F+'bake/uv.npz'); N = json.load(open(F+'nodes.json'))
dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)]); blob = b''; M = []; at = {}      # 16 bytes a corner, one unit = one slot
TEX = ['popup', 'flame', 'radar', 'dish', 'arc', 'relay', 'drone', 'farm', 'frame']
def mesh(i, tex):
    global blob
    if i in at: return at[i]
    Z = S if tex == 'steel' else A; p = Z[f'{i}_p']/10; c = p.mean(0) if np.abs(p).max() > 3.9 else np.zeros(3); r = np.zeros(len(p), dt); assert np.abs(p-c).max() < 3.99, (i, tex)
    r['p'] = np.round((p-c)*8192); r['l'] = Z[f'{i}_l']; r['n'][:, :3] = np.round(np.clip(Z[f'{i}_n'], -1, 1)*127); r['u'] = np.round(np.clip(U[str(i)] if tex == 'steel' else Z[f'{i}_u'], 0, 1)*65535); at[i] = (len(M), c); M.append([TEX.index('popup' if tex == 'steel' else tex), len(blob), len(p)]); blob += r.tobytes(); return at[i]
out = {}; big = []
for k, L in N.items():
    q = out[k] = []
    for i, tex, kind, K in L:
        m, c = mesh(i, tex); K = np.array(K).reshape(-1, 3, 4); K[:, :, 3] = K[:, :, 3]/10+K[:, :, :3] @ c; K = K.transpose(0, 2, 1).reshape(len(K), 12)      # three columns and the origin, as txPut wants them, in slots
        q.append([m, kind and (float(kind[1:]) if kind[0] == 'h' else 2 if kind == 'p' else 1), len(K) > 1 and len(K)-1, big.__len__()]); big += np.round(K, 4).ravel().tolist()
big = np.array(big, '<f4')
open(REPO+'/js/99-popup-data.js', 'w', newline='\n').write('// modules that rise out of the frame: every part, and how it stands from tucked away (first pose) to out (last). Made by models/popup (export.py, steel_bake.py, game.py).\n// PUM: [picture set, byte offset, corners], 16 bytes a corner, slots. PUN: module -> [part, follows the aim (1 turns, 2 turns and tilts, between: a hose), poses-1, where its poses start in PUK]\nconst PUT='+json.dumps(TEX)+',PUM='+json.dumps(M, separators=(',', ':'))+',PUN='+json.dumps(out, separators=(',', ':'))+',PUB64="'+base64.b64encode(blob).decode()+'",PUK64="'+base64.b64encode(big.tobytes()).decode()+'";\n')
print(len(M), 'meshes', len(blob)//1024, 'KB', len(big), 'numbers', os.path.getsize(REPO+'/js/99-popup-data.js')//1024, 'KB')
