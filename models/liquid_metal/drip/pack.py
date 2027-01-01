"""python3 pack.py <c.json's folder> <option> <out.js>: the picked loop for the game, one mesh a frame: all corners (int16 x3), all normals (int8 x3), all triangles (uint16), base64."""
import json, sys, base64, numpy as np
d, k, out = sys.argv[1:4]; h = json.load(open(f'{d}/{k}.json')); b = open(f'{d}/{k}.bin', 'rb').read(); p, n, t = [], [], []
for f in h['f']: V = np.frombuffer(b, np.uint8, f['nv']*20, f['v']).reshape(-1, 20); p.append(V[:, :6].tobytes()); n.append(V[:, 8:11].tobytes()); t.append(b[f['i']:f['i']+f['ni']*2])
raw = b''.join(p+n+t); H = dict(scale=round(h['scale'], 5), sec=h['sec'], f=[[f['nv'], f['ni']] for f in h['f']])
open(out, 'w').write('// liquid metal dripping upwards: made by models/liquid_metal/drip (drip.py, pack.py), unpacked in 87-liquid.js\nconst LQD_HEAD='+json.dumps(H, separators=(',', ':'))+',LQD_B64="'+base64.b64encode(raw).decode()+'";\n'); print(len(raw))
