# Foundry Siege cliff rock, step 4: python finish_cliffs.py <work folder> <game folder> puts Photoshop's picture into the game.
import sys
from PIL import Image
Image.open(f'{sys.argv[1]}/ps/out_c.png').convert('RGB').save(f'{sys.argv[2]}/tx/cliff_c.jpg',quality=88)
