"""On the PC: bake, pack and Photoshop for one look. Lies in foundry-siege-models/drone/scripts."""
import subprocess, sys
F = 0x08000000; R = 'Z:/Claude_playground/foundry-siege-models/drone/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; L = open(R+'run_log.txt', 'w'); q = sys.argv[-1] if sys.argv[-1] in 'DRI' else 'D'
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs='+dict(R='rover.py', I='imp_game.py').get(q, 'drone.py'), 'extra=drone_bake.py', 'looks='+q, 'res=2048', 'views=x'], stdout=L, stderr=L, creationflags=F)
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/drone_pack.py', '--', q], stdout=L, stderr=L, creationflags=F)
subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_drone.ps1', '-Look', q], stdout=L, stderr=L, creationflags=F)
if q in 'RI': subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', *(['designs=walker.py', 'looks=C'] if q == 'R' else ['designs=imp_game.py', 'whole=1']), 'extra=drone_shade.py', 'views=', 'm='], stdout=L, stderr=L, creationflags=F); subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_shadow.ps1', '-Look', q], stdout=L, stderr=L, creationflags=F)
L.write('ALLDONE'); L.close()
