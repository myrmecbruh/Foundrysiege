"""Bakes, packs and finishes wanderers on the PC, two bakes at a time: python run_wander.py ABC. Log: mates/run_log.txt, ends with ALLDONE. Beside this file must lie drone/scripts/zt.py, enemy_fx/fx_shadow.jsx and hit_fx's fx_lib.jsx; ../../drone and ../../equipment as in the repo."""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
F = 0x08000000; H = os.path.dirname(os.path.abspath(__file__))+'/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; Q = sys.argv[-1] if sys.argv[-1].isupper() else 'ABCDEFGHIJKL'; L = open(os.path.dirname(os.path.dirname(H))+'/run_log.txt', 'w')
def one(q):
    l = open(f'{H}../bake_{q}.log', 'w'); subprocess.run([E, '-b', '--factory-startup', '--python', H+'zt.py', '--', 'designs=wander_game.py', 'extra=wander_bake.py', 'looks='+q, 'mate=#ffffff', 'res=2048', 'views=x', 'small=.4', 'ang=85', 'mar=.0008'], stdout=l, stderr=l, creationflags=F)
    subprocess.run([E, '-b', '--factory-startup', '--python', H+'wander_pack.py', '--', q], stdout=l, stderr=l, creationflags=F); L.write(q+' '); L.flush()
with ThreadPoolExecutor(2) as T: list(T.map(one, Q))
subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', H+'make_wander.ps1', '-Looks', Q], stdout=L, stderr=L, creationflags=F); 
subprocess.run([E, '-b', '--factory-startup', '--python', H+'zt.py', '--', 'designs=wander_game.py', 'extra=wander_shade.py', 'looks=G', 'whole=1', 'views=', 'm='], stdout=L, stderr=L, creationflags=F); os.replace(H+'../out_G/sh_drone.png', H+'../out_G/sh_wander.png')
subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', H+'make_wander.ps1', '-Shade', 'G'], stdout=L, stderr=L, creationflags=F); L.write('ALLDONE'); L.close()
