"""On the PC, from a clone of the repo: bake, pack and Photoshop, one after another. Log in hqplug/log.txt, ALLDONE at its end."""
import subprocess, os
S = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')+'/'; Z = S+'../../bottles/scripts/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; F = 0x08000000
with open(S+'../log.txt', 'w') as L:
    r = lambda a: (subprocess.run(a, stdout=L, stderr=L, creationflags=F, cwd=Z), L.flush())
    r([E, '-b', '--factory-startup', '--python', Z+'zt.py', '--', 'designs=../../hqplug/scripts/hqplug.py', 'extra=../../hqplug/scripts/hqplug_bake.py', 'looks=P', 'res=1024'])
    r([E, '-b', '--factory-startup', '--python', S+'hqplug_pack.py']); r(['powershell', '-ExecutionPolicy', 'Bypass', '-File', S+'make_hqplug.ps1']); L.write('ALLDONE')
