"""On the PC: bake, pack and Photoshop for one look. Lies in foundry-siege-models/drone/scripts."""
import subprocess, sys
F = 0x08000000; R = 'Z:/Claude_playground/foundry-siege-models/drone/'; E = r'Z:\Program Files\Blender Foundation\Blender 5.3\blender.exe'; L = open(R+'run_log.txt', 'w'); q = sys.argv[-1] if sys.argv[-1] in 'DRISWTUVL' else 'D'
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs='+dict(R='rover.py', I='imp_game.py', S='tier2_game.py', W='works_game.py', T='tier3_game.py', U='tier3_game.py', V='tier3_game.py', L='ladder_game.py').get(q, 'drone.py'), 'extra=drone_bake.py', 'looks='+q, 'res='+('1024' if q == 'V' else '2048'), 'views=x', *(['small=.35', 'ang=75', 'mar=.001'] if q in 'SW' else ['small=.25', 'ang=75', 'mar=.0005', 'mm=FRACTION'] if q in 'TUVL' else [])], stdout=L, stderr=L, creationflags=F)
subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/drone_pack.py', '--', q], stdout=L, stderr=L, creationflags=F)
subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_drone.ps1', '-Look', q], stdout=L, stderr=L, creationflags=F)
if q in 'RI': subprocess.run([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', *(['designs=walker.py', 'looks=C'] if q == 'R' else ['designs=imp_game.py', 'whole=1']), 'extra=drone_shade.py', 'views=', 'm='], stdout=L, stderr=L, creationflags=F); subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_shadow.ps1', '-Look', q], stdout=L, stderr=L, creationflags=F)
if q == 'S':       # three drones, three shadows
    P = [subprocess.Popen([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs=tier2_game.py', 'whole='+k, 'extra=drone_shade.py', 'views=', 'm='], stdout=L, stderr=L, creationflags=F) for k in 'sjp']; [p.wait() for p in P]
    for k in ('salam', 'journ', 'pig'): subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_shadow.ps1', '-Look', q, '-Kind', k], stdout=L, stderr=L, creationflags=F)
if q in 'TUV':       # a shadow for each of its drones
    K = dict(T=dict(por='porter', ram='ram', mul='mule'), U=dict(gol='golem', pil='pilot', ove='overseer'), V=dict(tin='tinker'))[q]
    P = [subprocess.Popen([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs=tier3_game.py', 'looks='+q, 'whole='+k, 'st=i', 'extra=drone_shade.py', 'views=', 'm='], stdout=L, stderr=L, creationflags=F) for k in K]; [p.wait() for p in P]
    for k in K.values(): subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_shadow.ps1', '-Look', q, '-Kind', k], stdout=L, stderr=L, creationflags=F)
if q == 'L':
    K = dict(dw='rover', pg='pig', im='imp', jy='journ', sa='salam'); P = [subprocess.Popen([E, '-b', '--factory-startup', '--python', R+'scripts/zt.py', '--', 'designs=ladder_game.py', 'looks='+q, 'whole='+k, 'extra=drone_shade.py', 'views=', 'm='], stdout=L, stderr=L, creationflags=F) for k in K]; [p.wait() for p in P]
    for k in K.values(): subprocess.run(['powershell', '-ExecutionPolicy', 'Bypass', '-File', R+'scripts/make_shadow.ps1', '-Look', q, '-Kind', k], stdout=L, stderr=L, creationflags=F)
L.write('ALLDONE'); L.close()
