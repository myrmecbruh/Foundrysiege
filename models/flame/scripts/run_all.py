"""On the PC: pictures of the designs, bake, pack and Photoshop, one after another. Started detached; log in flame/log.txt."""
import subprocess, os
S = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')+'/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; F = 0x08000000
with open(os.path.dirname(S[:-1])+'/log.txt', 'w') as L:
    r = lambda a: (subprocess.run(a, stdout=L, stderr=L, creationflags=F), L.flush())
    z = [E, '-b', '--factory-startup', '--python', S+'zt.py', '--', 'designs=flame.py', 'views=x']
    r(z+['extra=flame_bake.py', 'res=1024']); r([E, '-b', '--factory-startup', '--python', S+'flame_pack.py']); r(['powershell', '-ExecutionPolicy', 'Bypass', '-File', S+'make_flame.ps1']); r(z+['extra=flame_look.py']); L.write('ALLDONE')
