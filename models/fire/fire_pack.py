"""36 rendered frames of fire_sim.py -> one 6 x 6 picture strip. python models/fire/fire_pack.py flame|smoke FRAMEDIR   (needs Pillow, numpy)
flame: light only, the game adds it. smoke: the puff drifts and grows in the simulation; here every frame is cut out round it, so it fills its square
and the game decides where it goes and how big it gets."""
import sys, glob, numpy as np
from PIL import Image
k, d = sys.argv[1:3]; f = sorted(glob.glob(d+'/f*.png')); assert len(f) == 36, len(f); a = 170 if k == 'flame' else 128; I = [Image.open(p).convert('RGBA') for p in f]
if k == 'flame':
    s = Image.new('RGB', (a*6, a*6)); e = np.minimum(1, np.minimum(*np.meshgrid(*[np.minimum(np.arange(a), a-1-np.arange(a))/6.]*2)))[..., None]
    for i, m in enumerate(I): s.paste(Image.fromarray((np.asarray(m.convert('RGB').resize((a, a), Image.LANCZOS))*e).astype('uint8')), (i % 6*a, i//6*a))
else:
    s = Image.new('RGBA', (a*6, a*6)); B = []
    for m in I:
        A = np.asarray(m)[..., 3]/255.; y, x = np.nonzero(A > .03); B.append([(x.min()+x.max())/2, (y.min()+y.max())/2, max(np.ptp(x), np.ptp(y))/2*1.07])
    B = np.array(B); P = np.polynomial.polynomial; t = np.linspace(0, 1, 36); S = np.stack([P.polyval(t, P.polyfit(t, B[:, j], 3)) for j in range(3)], 1); S[:, 2] += max(0, (B[:, 2]-S[:, 2]+np.abs(B[:, :2]-S[:, :2]).max(1)).max())
    for i, m in enumerate(I):
        x, y, r = S[i]; m = m.convert('RGBa').transform((a, a), Image.EXTENT, (x-r, y-r, x+r, y+r), Image.BICUBIC).convert('RGBA'); s.paste(m, (i % 6*a, i//6*a))
s.save('tx/fx_'+{'flame': 'fire', 'smoke': 'smoke'}[k]+'.webp', quality=88 if k == 'flame' else 70, method=6, **({} if k == 'flame' else {'alpha_quality': 60}))
