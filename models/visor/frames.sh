#!/bin/sh
# the frames of the drop for the game: sh frames.sh A   (21:9, the game crops narrower screens from the middle). Needs pip install bpy pillow
K=${1:-A};D=$(dirname $0);O=/tmp/visor_$K;mkdir -p $O
for i in 1 2 3 4 5 6 7 8;do python3 $D/visor.py $K $O/$i.png $(python3 -c "print($i/9)") 840 360 32 >/dev/null 2>&1;done
python3 $D/visor.py $K $O/9.png 1 1680 720 96 >/dev/null 2>&1
python3 - <<P
from PIL import Image
for i in range(1,10):Image.open('$O/%d.png'%i).save('$D/../../tx/visor%d.webp'%i,quality=86 if i==9 else 74,alpha_quality=90,method=6)
P
