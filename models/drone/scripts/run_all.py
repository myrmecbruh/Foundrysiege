"""On the PC: bake, pack and Photoshop for one look. Lies in foundry-siege-models/drone/scripts."""
import subprocess, sys
F = 0x08000000; R = 'Z:/Claude_playground/foundry-siege-models/drone/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; L = open(R+'run_log.txt', 'w'); q = sys.argv[-1] if sys.argv[-1] in 'DR' else 'D'
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs='+('rover.py' if q == 'R' else 'drone.py'), 'extra=drone_bake.py', 'looks='+q, 'res=2048', 'views=x'], stdout=L, stderr=L, creationflags=F)
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/drone_pack.py', '--', q], stdout=L, stderr=L, creationflags=F)
subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_drone.ps1', '-Look', q], stdout=L, stderr=L, creationflags=F)
if q == 'R': subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs=walker.py', 'extra=drone_shade.py', 'looks=C', 'views=', 'm='], stdout=L, stderr=L, creationflags=F); subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_shadow.ps1'], stdout=L, stderr=L, creationflags=F)
L.write('ALLDONE'); L.close()
