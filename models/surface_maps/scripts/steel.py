"""Deeper steel normals (v2.98) from the raw float bakes, so nothing turns blocky. Faint dents, scuffs and chips get GAIN times the slope; slopes that were already steep stay.
Roughness (blue) is taken from the game's own picture, untouched.   blender -b --factory-startup --python steel.py -- MODELS_DIR
MODELS_DIR = foundry-siege-models on the PC. Writes out/<set>_n.png; make_maps.ps1 turns them into tx/<set>_n.jpg."""
import bpy, os, sys
import numpy as np
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TX = os.path.join(H, '..', '..', 'tx'); OUT = os.path.join(H, 'out'); os.makedirs(OUT, exist_ok=True); SRC = sys.argv[-1]
SETS = dict(works=('drone/bake_W', 2.6), drone=('drone/bake_D', 2.4), rover=('drone/bake_R', 2.2), tier2=('drone/bake_S', 2.1), flame=('flame/bake', 2.3), radar=('radar/src/radar/bake', 2.3), store=('fab/bake/store', 2.3), stra=('structures/bake_stra', 2.3), strb=('structures/bake_strb', 2.2), wall=('wall/bake', 2.2), pack=('backpack/bake', 2.1), stilts=('stilts/bake', 2.0), eqbit=(None, 2.4))


def load(p):
    i = bpy.data.images.load(p); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; a = np.empty(w*h*4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[..., :3]


for k, (d, g) in SETS.items():
    old = load(os.path.join(TX, k+'_n.jpg')); n = old if d is None else np.load(os.path.join(SRC, d, 'normal.npy')).astype(np.float32); assert n.shape == old.shape, (k, n.shape, old.shape)
    hole = (old[..., 0] < .1) & (old[..., 1] < .1); xy = n[..., :2]*2-1; xy[(n[..., 0] < .1) & (n[..., 1] < .1)] = 0
    if d is None:       # only 8 bits left of this one: smooth the steps away first
        for ax in (0, 1): xy = .25*np.roll(xy, 1, ax)+.5*xy+.25*np.roll(xy, -1, ax)
        xy[hole] = 0
    v = ~hole; e = np.abs(xy-(old[..., :2]*2-1))[v].mean()          # does the bake lie where the game's picture has it?
    assert e < .03, (k, 'bake does not match the game picture', e)
    z = np.sqrt(np.clip(1-(xy**2).sum(2), .05, 1)); s = np.hypot(xy[..., 0], xy[..., 1])/z; q = 1+(g-1)/(1+(s/.22)**2); t = xy/z[..., None]*q[..., None]; t /= np.sqrt(1+(t**2).sum(2))[..., None]
    a = np.ones((*xy.shape[:2], 4), np.float32); a[..., :2] = t*.5+.5; a[..., 2] = old[..., 2]; h, w = xy.shape[:2]; i = bpy.data.images.new(k, w, h); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(np.clip(a, 0, 1).ravel()); i.filepath_raw = os.path.join(OUT, k+'_n.png'); i.file_format = 'PNG'; i.save(); bpy.data.images.remove(i)
    dg = lambda x: np.degrees(np.arcsin(np.clip(np.hypot(x[..., 0], x[..., 1]), 0, 1)))[v].mean(); print('RES %-7s match %.4f  tilt %.2f -> %.2f' % (k, e, dg(xy), dg(t)), flush=True)
