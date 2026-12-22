# casing.json -> js/74-flash-data.js (same layout as 63-hit-fx-data.js: int16 position /16000, int8 normal). Run from the repo root: python3 models/flash/pack.py
import json, struct, base64
D = json.load(open('models/flash/casing.json')); b = b''; idx = {}
for k, m in D.items():
    n = len(m['p'])//3; idx[k] = [len(b), n]
    for i in range(n): b += struct.pack('<3h3b', *[round(v*16000) for v in m['p'][i*3:i*3+3]], *[max(-127, min(127, round(v*127))) for v in m['n'][i*3:i*3+3]])
open('js/74-flash-data.js', 'w').write("// shell casing from Blender (models/flash/casing.py), packed by models/flash/pack.py. Used by 75-flashes.js\nconst FLSIDX="+json.dumps(idx, separators=(',', ':'))+",FLSB64='"+base64.b64encode(b).decode()+"';\n")
print(idx, len(b))
