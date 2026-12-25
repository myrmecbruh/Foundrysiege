"""After Photoshop: ps/out_c.png, out_r.png and the bakes -> OUTDIR/out/ruwreck|rupost|relic_c/n/m.jpg, icons and 99-ruins-data.js. cable_pack.py of models/cable must lie beside this file.
blender -b --factory-startup -P ruins_pack.py -- OUTDIR"""
import os, sys, json, glob, shutil, base64, numpy as np
ROOT = sys.argv[sys.argv.index('--')+1].replace('\\', '/').rstrip('/')+'/'; os.makedirs(ROOT+'out', exist_ok=True); SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cable_pack.py'), encoding='utf8').read().split("z = np.load(")[0]; js = []; H = {}
for st, nm, sc in (('wreck', 'ruwreck', 8), ('post', 'rupost', 8), ('relic', 'relic', .15), ('wreck2', 'ruship2', 8), ('post2', 'rupost2', 8)):   # sc: one unit of the packed mesh in metres (belt items are packed in decimetres; .15 makes these two thirds of their modelled size, so they fit a belt)
    sys.argv[sys.argv.index('--')+1] = ROOT+st; exec(SRC.replace("'cable_", "'"+nm+"_"))
    for p in 'cnm': shutil.move(D+f'{nm}_{p}.jpg', ROOT+f'out/{nm}_{p}.jpg')
    z = np.load(D+'bake/meshes.npz'); ix = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
    for k in z.files:
        X = z[k]; r = np.zeros(len(X), dt); q = X[:, :3]/sc*8192; assert abs(q).max() < 32767, k; r['p'] = np.round(q); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); ix[k] = [len(blob), len(X)]; blob += r.tobytes()
    H.update(json.load(open(D+'bake/hatch.json'))); v = {'wreck': 'RUW', 'post': 'RUP', 'relic': 'RUR', 'wreck2': 'RUX', 'post2': 'RUY'}[st]; js.append(f"const {v}M={json.dumps(ix, separators=(',', ':'))},{v}B64=\"{base64.b64encode(blob).decode()}\";"); print('RES', st, {k: a[1]//3 for k, a in ix.items()}, len(blob))
    for f in glob.glob(D+'icons/out/*.png'): shutil.copy(f, ROOT+'out/ic_'+os.path.basename(f))
open(ROOT+'out/99-ruins-data.js', 'w', newline='\n').write('// ruins, artifacts and ship parts, made in Blender and Photoshop by models/ruins: 16 bytes a corner; ruins 1 unit = 8 m, small things 1 unit = 1 dm\n'+'\n'.join(js)+'\nconst RUH='+json.dumps(H, separators=(',', ':'))+'; // where a ruin is searched, metres, z up\n')
