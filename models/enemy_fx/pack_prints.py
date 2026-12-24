"""python3 pack_prints.py <folder with prints2.py's renders> <repo>: one 1024 picture, four places: 0 light foot (made in Photoshop, fx_print_stalker.psd), 1 heavy foot, 2 trail, 3 empty.
Red + green = normal, blue = hollow shading, transparency = mask."""
import sys, numpy as np; from PIL import Image
src, repo = sys.argv[1:3]; out = np.zeros((1024, 1024, 4), np.uint8); rng = np.random.default_rng(3); rd = lambda n: np.asarray(Image.open(f'{src}/print_{n}.png').convert('RGB'), np.float32)
out[:512, :512] = np.asarray(Image.open(repo+'/models/enemy_fx/fx_print_stalker.png').convert('RGBA'))
for i, k in enumerate(('heavy', 'drag'), 1):
    n = rd(k+'_normal'); n[..., :2] += rng.normal(0, 3, n.shape[:2]+(2,)); n[..., 2] = rd(k+'_ao')[..., 0]; a = np.clip((rd(k+'_mask')[..., 0]-6)*255/246, 0, 255)
    y, x = divmod(i, 2); out[y*512:y*512+512, x*512:x*512+512] = np.dstack([np.clip(n, 0, 255), a]).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(repo+'/tx/fx_prints.webp', quality=90, alpha_quality=95, exact=True, method=6)
