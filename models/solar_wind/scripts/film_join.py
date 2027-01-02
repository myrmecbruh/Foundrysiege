"""python film_join.py FRAMES OUTDIR: in a frame and alone side by side: shut, rise, open, follow the sun, quickly back, shut."""
import sys, os, subprocess
from PIL import Image
F, O = sys.argv[1:3]
for k, n in (('SG', 'solar3A'), ('SH', 'solar3B')):
    seq = [0]*9+list(range(107))+[106]*6+list(range(105, 61, -3))+list(range(61, 0, -1))+[0]*5; im = {}
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '800x480', '-r', '15', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{O}/{n}.mp4'], stdin=subprocess.PIPE)
    for f in seq:
        if f not in im:
            b = Image.new('RGB', (800, 480), '#666b73')
            for i, v in enumerate(('frame', 'alone')): q = Image.open(f'{F}/{k}_{v}_{f:03d}.png').convert('RGBA'); b.paste(q, (i*400, 0), q)
            im[f] = b.tobytes()
        p.stdin.write(im[f])
    p.stdin.close(); print(n, p.wait(), len(seq)/15, 's')
