"""The five picked modules as the game draws them, every moving part on its own round its own pivot (user's picks, Jan 1 and 2 2027): solar A with larger three-sided cells, wind C, access port C, pump, jacket.
Units decimetres. Where the parts stand and how they move: js/99-sunwind.js, js/99-access.js, js/93-pipes.js. Pictures: python zt.py -- designs=game.py extra=game_look.py out=/folder; bake: run_all.ps1"""
_g = open(os.path.join(BASE, 'rig.py'), encoding='utf-8').read(); exec(compile(_g.split('\ndef build(k)')[0], 'rig_head', 'exec'), globals())
LOW = float(opt.get('low', .5))       # the stills used far rounder turned parts than the game can carry
def fewer(C):
    l0 = C.lathe
    def lathe(self, *a, **k): k['seg'] = max(10, int(k.get('seg', 24)*LOW+.5)); return l0(self, *a, **k)
    C.lathe = lathe
fewer(B); old()
if _f['B'] is not B: fewer(_f['B'])
_sw, _be = _f['sweep'], _f['bend']; _f['sweep'] = lambda b, p, r, m, seg=12, caps=True: _sw(b, p, r, m, 8 if r < 1 else 12, caps); _f['bend'] = lambda p, r, n=4, *a: _be(p, r, 3, *a)
_bs = open(os.path.join(BASE, 'looks2.py'), encoding='utf-8').read(); _bs = _bs[_bs.index('def body('):_bs.index('def stem(')]; exec(_bs.replace('n = 88', 'n = 56').replace('/11*', '/6*').replace('range(1, 12)', 'range(1, 7)'), globals())
if LOW < 1:
    _horn = horn
    def horn(b, p, w0, w1, m, *a, **k): k['n'] = max(8, int(k.get('n', 16)*.6)); k['k'] = max(1, int(k.get('k', 3)*.6+.5)); return _horn(b, p, w0, w1, m, *a, **k)


def tri_cells(b, T, inv=None, n=3, gap=.09, z=-.05, h=.16):       # three-sided cells: the seams between centre and petals lie on lines of the grid
    s = R0*math.sqrt(3)/n; H = s*math.sqrt(3)/2; y0 = min(hexv(R0, k)[1] for k in (0, 2, 4)); x0 = min(hexv(R0, k)[0] for k in (0, 2, 4))
    if sum(T[i-1][0]*T[i][1]-T[i-1][1]*T[i][0] for i in range(3)) < 0: T = T[::-1]
    for j in range(-6, 9):
        for i in range(-9, 12):
            for f in (0, 1):
                x, y = x0+i*s+j*s/2, y0+j*H; P = [(x, y), (x+s, y), (x+s/2, y+H)] if f == 0 else [(x+s, y), (x+1.5*s, y+H), (x+s/2, y+H)]; P = clip(P, T)
                if len(P) < 3 or abs(sum(P[k-1][0]*P[k][1]-P[k-1][1]*P[k][0] for k in range(len(P)))) < .5: continue
                c = (sum(p[0] for p in P)/len(P), sum(p[1] for p in P)/len(P)); O = []
                for k in range(len(P)):       # every side moved in by the same width
                    p, q, r = V((*P[k-1], 0)), V((*P[k], 0)), V((*P[(k+1) % len(P)], 0)); u, w = q-p, r-q
                    if u.length < 1e-4 or w.length < 1e-4: continue
                    u.normalize(); w.normalize(); nu, nw = V((-u.y, u.x, 0)), V((-w.y, w.x, 0)); v = nu+nw
                    if v.length < 1e-3: continue
                    O.append(q+v/v.dot(nu)*(gap+.03))
                O = [inv @ p if inv else p for p in O]; b.hull([(p[0], p[1], w) for p in O for w in (z, h)], 'cell' if f else 'cell2', .04)
    return b


R0 = 9.35
def g_hub(): T = [hexv(R0, k) for k in (0, 2, 4)]; h = plate_(B(), T, 1.0, ch=.8); tri_cells(h, T); h.lathe([(-2.1, .9, 'gun'), (-1.9, 1.3, 'steel_e'), (-1.3, 2.9, 'steel_e'), (-.9, 3.3, 'steel')], ax='z', seg=44); return h
def g_flap(): return tri_cells(flap(), [hexv(R0, 0), hexv(R0, 1), hexv(R0, 2)], flapM(0).inverted())       # one petal serves for all three, the grid repeats every 120 degrees


def g_wind():       # what stands still: house, generator
    t = B; b = house(B(), 5.6, top='cap')
    return b.lathe([(3.3, 2.6, 'gun'), (3.6, 3.3, 'steel_e')]+[q for k in range(6) for q in ((4.3+k*1.9, 3.3, 'steel'), (4.5+k*1.9, 2.9, 'copper_e'), (4.7+k*1.9, 3.15, 'copper'), (5.6+k*1.9, 3.15, 'copper_e'), (5.8+k*1.9, 2.9, 'gun'), (6.0+k*1.9, 3.3, 'steel_e'))]+[(16.4, 3.3, 'steel_e'), (16.8, 2.4, 'gun'), (17.7, 1.4, 'steel_e')], ax='z', seg=30)
def g_rotor():       # the two hoops the blades hang in
    b = B()
    for z in (3.7, 16.4): ring(b, [(z, 3.2, 'gun'), (z, 7.4, 'steel_e'), (z+.3, 7.7, 'steel'), (z+.7, 7.7, 'steel_e'), (z+.9, 7.3, 'steel_e'), (z+.9, 3.2, 'gun')], 32)
    return b
def g_blade(y=0):       # one of eight, its pin at the origin, the middle of the drum at -x
    R = 6.5; q = shell(B(), (-R, 0), R+.45, .9, -.058, .058, (4.7, 4.95, 16.0, 16.25), 'steel', 7); shell(q, (-R, 0), R+.62, .25, -.032, .032, (6.2, 6.4, 14.5, 14.7), 'yel' if y else 'dark', 4); return q.lathe([(4.5, .5, 'steel_e'), (16.5, .5, 'steel_e')], ax='z', seg=16)


def g_visor():       # drawn shut, turning round x through (0, 5)
    b = B(); X = (-8.25, -8.05, 8.05, 8.25); R = 4.35
    def plate(r, th, a0, a1, m, xs=X, e='steel_e', n=14):
        R_ = [[(x, C_((a0+(a1-a0)*i/n)*TAU)*q, S1((a0+(a1-a0)*i/n)*TAU)*q) for i, q in [(i, r) for i in range(n+1)]+[(i, r-th) for i in range(n, -1, -1)]] for x in xs]; return skin(b, R_, lambda j, i: m if 1 < i < n-2 and 0 < j < len(xs)-2 else e if i <= n else 'gun')
    plate(R, .45, -.10, .19, 'steel')
    for x in (-5.2, 0, 5.2): plate(R+.16, .25, -.06, .15, 'green' if x == 0 else 'steel_e', (x-1.3, x-1.2, x+1.2, x+1.3), n=8)
    return plate(R+.1, .8, -.125, -.085, 'steel_e', n=4)
def g_access():       # cradle, side drums, the fixed rear shell
    b = B(); b.box(-9.2, 9.2, -4.6, -3.9, 1.6, 6.4, 'dark', .2)
    for s in (-1, 1):
        b.lathe([(s*9.45, 4.0, 'gun'), (s*9.3, 4.5, 'steel_e'), (s*8.5, 4.6, 'steel'), (s*8.2, 4.3, 'steel_e'), (s*8.1, 3.6, 'gun')], ax='x', c=(0, 0, 5), seg=56); b.lathe([(s*9.3, 1.9, 'gun'), (s*9.5, 1.8, 'steel_e'), (s*9.62, 1.2, 'green'), (s*9.66, .5, 'steel_e')], ax='x', c=(0, 0, 5), seg=32)
    X = (-8.25, -8.05, 8.05, 8.25)
    for r, th, a0, a1, m, n in ((3.7, .4, .5, .96, 'dark', 14), (3.85, .35, .17, .52, 'steel', 12)):
        skin(b, [[(x, C_((a0+(a1-a0)*i/n)*TAU)*q, 5+S1((a0+(a1-a0)*i/n)*TAU)*q) for i, q in [(i, r) for i in range(n+1)]+[(i, r-th) for i in range(n, -1, -1)]] for x in X], lambda j, i, n=n, m=m: m if 1 < i < n-2 and 0 < j < 2 else 'steel_e' if i <= n else 'gun')
    b.hull([(x, y, z) for x in (-8.2, 8.2) for y, z in ((-4, .5), (4.5, .5), (4.5, 1.2), (3.4, 2.1), (-4, 2.1))], 'steel', .3)
    for x in (-6.2, -2.1, 2.1, 6.2): horn(b, [(x, -3.0, 4.6), (x, -2.0, 2.9), (x, 1.2, 2.5), (x, 3.3, 3.2)], (1.0, .7), (.8, .6), 'steel_e', n=14, e=4, k=5); horn(b, [(x, -1.6, 3.1), (x, .9, 2.95)], (.6, .3), (.6, .3), 'copper', n=12, e=4, k=2)
    for x in (-4.15, 4.15): b.box(x-1.3, x+1.3, -3.9, -3.55, 6.6, 7.1, 'lampg', .1)
    return b


def g_pump(beam):       # PU in two: what stands, and the beam with its two rods, turning round (10, 8) in y and z
    import types
    src = open(os.path.join(BASE, 'looks.py'), encoding='utf-8').read(); s = src[src.index('def PU():'):src.index('def JA():')]; b0 = B()
    a = s.index("b.hull([(x, y, z) for x in (4.1, 6.0)"); e = s.index('sw = g['); mv = s[a:e].strip()
    if beam: loc = dict(globals(), b=b0, g=_f); exec('\n'.join(l.strip() for l in mv.split('\n')[:1]), loc); [b0.rod((5.05, y, 5.6), (5.05, y, 7.6), .6, 'steel_e', 12) for y in (4.4, 15.6)]; bmesh.ops.translate(b0.bm, verts=b0.bm.verts, vec=(0, -10, -8)); return b0
    ns = {}; exec(s[:a]+'pass\n    '+s[e:], globals(), ns); return ns['PU']()


def mov(b, v): bmesh.ops.translate(b.bm, verts=b.bm.verts, vec=v); return b
SETS = dict(sunw=['solar0', 'solarm', 'solarn', 'solara', 'solarh', 'solarp', 'wind0', 'windr', 'windb', 'windy'], portw=['access0', 'accessv', 'pump0', 'pump1', 'jacket0'])
SHAPES = dict(solar0=lambda: mov(bowl('SG'), (10, 10, 0)), solarm=lambda: tube_(2.0, 8.8), solarn=lambda: tube_(1.55, 8.8), solara=arm_a, solarh=g_hub, solarp=g_flap,
              wind0=lambda: mov(g_wind(), (10, 10, 0)), windr=g_rotor, windb=g_blade, windy=lambda: g_blade(1), access0=lambda: mov(g_access(), (10, 5, 0)), accessv=g_visor, pump0=lambda: g_pump(0), pump1=lambda: g_pump(1), jacket0=JB)
CON.clear(); RIG.clear()
for i_ in SHAPES: CON[i_] = (lambda k: lambda: shade(part('m', SHAPES[k]())))(i_); RIG[i_] = lambda a, b, t: None
