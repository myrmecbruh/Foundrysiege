"""On the PC: stills for the icons, bake, pack, Photoshop. Lies in foundry-siege-models/farm, the scripts in farm/scripts."""
import subprocess
F = 0x08000000; R = 'Z:/Claude_playground/foundry-siege-models/farm/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; L = open(R+'bake_log.txt', 'w')
for a in (['extra=farm_look.py', 'out='+R+'look', 'ren=sdp:sdp,sdm:sdm,sdg:sdg', 'sides=1', 'px=512'], ['extra=farm_bake.py', 'res=2048']): subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs=farm.py', 'views=x']+a, stdout=L, stderr=L, creationflags=F)
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/farm_pack.py'], stdout=L, stderr=L, creationflags=F)
subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_farm.ps1'], stdout=L, stderr=L, creationflags=F); L.write('ALLDONE'); L.close()
