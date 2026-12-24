"""After Photoshop: ps/out_c.png, ps/out_r.png and the bakes -> plug_c/n/m.jpg and 98-plug-data.js. The pictures are saved by cable_pack.py of models/cable, which must lie beside this file."""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cable_pack.py'), encoding='utf8').read().split("z = np.load(")[0].replace('cable_', 'plug_'))
X = np.load(D+'bake/plug.npz')['plug']; r = np.zeros(len(X), np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)]))
r['p'] = np.round(X[:, :3]*8192); r['l'] = X[:, 8]; r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); blob = r.tobytes()
open(D+'98-plug-data.js', 'w', newline='\n').write('// open power plug of a frame without power, made in Blender and Photoshop by models/plug: 16 bytes per corner, metres\nconst PLGM={"plug":[0,%d]},PLGB64="%s";\n' % (len(X), base64.b64encode(blob).decode())); print('RES packed', len(X)//3)
