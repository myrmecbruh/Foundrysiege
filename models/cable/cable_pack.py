"""After Photoshop: ps/out_c.png and out_r.png plus the bakes -> cable_c/n/m.jpg (pictures of 32-textured.js: colour | normal xy + roughness | metal, glow, shade) and 81-cable-data.js"""
import bpy, sys, json, base64, numpy as np
D = sys.argv[sys.argv.index('--')+1].replace('\\', '/').rstrip('/')+'/'; L = lambda n: np.load(D+'bake/'+n+'.npy').astype(np.float32); scn = bpy.context.scene; scn.view_settings.view_transform = 'Raw'
def save(p, X):
    X = np.clip(X, 0, 1).astype(np.float32); h, w = X.shape[:2]; im = bpy.data.images.new('x', w, h, alpha=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.concatenate([X, np.ones((h, w, 1), np.float32)], 2).ravel()); im.filepath_raw = D+p; im.file_format = 'JPEG'; im.save(quality=90)
def load(p): im = bpy.data.images.load(D+p); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; Q = np.empty(w*h*4, np.float32); im.pixels.foreach_get(Q); return Q.reshape(h, w, 4)[..., :3]
save('cable_c.jpg', load('ps/out_c.png')); save('cable_n.jpg', np.concatenate([L('normal')[..., :2], load('ps/out_r.png')[..., :1]], 2)); m = L('metal')[..., :1]; X = np.concatenate([m, m*0, L('ao')[..., :1]], 2); save('cable_m.jpg', (X[::2, ::2]+X[1::2, ::2]+X[::2, 1::2]+X[1::2, 1::2])/4)
z = np.load(D+'bake/meshes.npz'); ix = {}; blob = b''; dt = np.dtype([('p', '<i2', 3), ('l', 'u1'), ('z', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)])
for k in z.files: X = z[k]; r = np.zeros(len(X), dt); r['p'] = np.round(X[:, :3]*8192); r['n'][:, :3] = np.round(X[:, 3:6]*127); r['u'] = np.round(np.clip(X[:, 6:8], 0, 1)*65535); ix[k] = [len(blob), len(X)]; blob += r.tobytes()
open(D+'81-cable-data.js', 'w', newline='\n').write('// power cable parts, made in Blender by models/cable (cable.py, cable_pack.py): 16 bytes per corner, metres, y along the cable\nconst CBLM='+json.dumps(ix, separators=(',', ':'))+',CBLB64="'+base64.b64encode(blob).decode()+'";\n'); print('RES packed', {k: v[1]//3 for k, v in ix.items()})
