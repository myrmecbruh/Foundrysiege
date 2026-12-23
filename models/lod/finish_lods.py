# Foundry Siege rock LODs, step 2 (python with Pillow): python finish_lods.py <game folder> <work folder> <set>... turns the baked sheets into the game's pictures.
import sys
from PIL import Image
G,W=sys.argv[1:3];OUT={'cliff':'cliff_l','stone':'min_stone_l','rg3':'rg3_l','rg5':'rg5_l'}
for s in sys.argv[3:]:
    for k,q in(('c',88),('n',90),('m',85)):Image.open(f'{W}/{s}_{k}.png').convert('RGB').save(f'{G}/tx/{OUT[s]}_{k}.'+('webp' if s[:2]=='rg' else 'jpg'),quality=q,**({} if k=='c' or s[:2]=='rg' else {'subsampling':0}))
