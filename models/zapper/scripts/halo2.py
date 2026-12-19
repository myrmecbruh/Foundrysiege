"""Halo, mechanical version. Nothing floats: a geared ring turns on the core, four arms hinge on the ring,
each plate is carried by a pitch hinge and a turntable at the end of its arm, and pistons drive both hinges.
A segmented tentacle cable carries the whole tool and runs out of view.

Radial plane of one arm: x forward, z outward. A = ring hinge, L = arm length, pivot of a plate = (PX, PZ) in plate space."""
AX, AZ, LA, PX, PZ = -.10, 1.90, 2.2, 1.00, 1.12
# per shape: ring turn, arm angle up from forward, plate pitch (inward +), turntable, nozzle travel
# last number: how far the arms slide round the ring track into two pairs (the wrench)
SH = dict(idle=(45, 11.8, 26, 0, -1.55, 0), mine=(0, -4.2, 0, 0, -1.55, 0), weld=(0, 14.2, 12.5, 0, -1.55, 20), shoot=(45, 40, -62, 0, .75, 0), build=(0, 32, 0, 90, -1.55, 0))
ORDER = ['idle', 'mine', 'weld', 'shoot', 'build']
NSEG = 40


def petal(i):
    c1, c2 = ('dark', 'steel') if i % 2 else ('steel', 'dark')
    b = B().hull([(x, y*s, z) for s in (1, -1) for x, y, z in ((0, .50, 0), (0, .80, .60), (.5, .54, 0), (.6, .95, .80), (2.4, .48, 0), (2.2, .72, .68), (3.5, .20, 0), (3.3, .26, .32))], c1, .09, c2, .17)
    b.box(.30, 3.1, -.15, .15, -.09, .06, 'gun', .02).box(.5, 2.9, -.06, .06, -.13, 0, 'cool', 0)
    b.lathe([(.74, .46, 'gun'), (.86, .46, 'steel_e'), (.90, .38, 'gun')], seg=12, c=(PX, 0, 0), ax='z')          # turntable seat
    b.lathe([(3.30, .13, 'gun'), (3.50, .13, 'steel_e'), (3.58, .08, 'cool')], seg=8, c=(0, 0, .10))          # fine laser in the tip
    b.box(2.15, 2.75, -.20, .20, .50, .74, 'gun', .05)
    return b


def halo2():
    # ---- fixed core: rear cap, bearing seat for the ring, throat
    b = B().lathe([(-2.0, .62, 'gun'), (-2.0, .86, 'steel_e'), (-1.8, 1.02, 'steel'), (-1.62, 1.24, 'steel'), (-.98, 1.36, 'steel_e'), (-.90, 1.28, 'gun'), (-.62, 1.28, 'gun'), (-.62, 1.16, 'gun'), (.42, 1.16, 'gun'), (.42, 1.34, 'steel_e'), (.62, 1.34, 'dark'), (.95, 1.08, 'steel_e'), (1.0, .70, 'black'), (.5, .60, 'black')])
    b.lathe([(.46, .56), (.60, .56)], 'cool')
    for i in range(4): a = (i*90+45)*D2R; b.hull([(x, r*math.cos(a+f), r*math.sin(a+f)) for x, r0, r1 in ((-1.75, .9, 1.22), (-1.0, 1.2, 1.50)) for r in (r0, r1) for f in (-.17, .17)], 'dark', .05)
    for i in range(4): a = i*90*D2R; b.box(-1.50, -1.22, math.cos(a)*1.22-.10, math.cos(a)*1.22+.10, math.sin(a)*1.22-.10, math.sin(a)*1.22+.10, 'cool', 0) if i in (0, 2) else None
    # gear motor that turns the ring: a fat can on the upper left with its pinion in the ring's teeth
    q = 112.5*D2R; my, mz = 1.86*math.cos(q), 1.86*math.sin(q); b.lathe([(-1.95, .24, 'gun'), (-1.88, .33, 'steel_e'), (-1.20, .33, 'copper'), (-1.14, .36, 'steel_e'), (-.94, .36, 'steel_e')], seg=10, c=(0, my, mz)); b.hull([(x, r*math.cos(q+f), r*math.sin(q+f)) for x in (-1.75, -1.05) for r in (1.1, 1.75) for f in (-.15, .15)], 'gun', .04)
    part('core', b); flag('core', (-1.30, -.48, 1.16), (22.5, 0, 0), .60, .60)
    g = B().lathe([(-.16, .20), (.16, .20)], 'steel_e', 8)
    for k in range(8): a = k*math.pi/4; g.hull([(x, r*math.cos(a+f/r), r*math.sin(a+f/r)) for x in (-.15, .15) for r, w in ((.17, .07), (.31, .035)) for f in (-w, w)], 'steel_e', 0)
    part('pinion', g, 'core', (-.76, my, mz))
    # ---- three nested tubes of the welding nozzle
    part('noz1', B().lathe([(-.6, .42, 'gun'), (.9, .42, 'steel_e'), (.98, .36, 'gun')]), 'core'); part('noz2', B().lathe([(-.6, .30, 'steel'), (.8, .30, 'steel_e'), (.9, .24, 'copper')]), 'core')
    part('noz3', B().lathe([(-.6, .19, 'steel_e'), (.7, .19, 'copper'), (.95, .12, 'hot'), (1.3, .03, 'hot')]), 'core')
    # ---- geared ring
    g = B().lathe([(-.90, 1.30, 'gun'), (-.90, 1.46, 'steel_e'), (-.62, 1.46, 'steel_e'), (-.58, 1.40, 'gun'), (-.54, 1.64, 'steel_e'), (-.45, 1.64, 'steel_e'), (-.45, 1.53, 'gun'), (.34, 1.53, 'steel_e'), (.34, 1.64, 'steel_e'), (.40, 1.60, 'gun'), (.40, 1.18, 'gun')], seg=16, a0=math.pi/8)
    for k in range(32): a = k*math.pi/16; g.hull([(x, r*math.cos(a+f/r), r*math.sin(a+f/r)) for x in (-.88, -.64) for r, w in ((1.42, .085), (1.60, .045)) for f in (-w, w)], 'steel_e', 0)
    part('ring', g)
    for i in range(4):
        part(f'h{i}', None, 'ring', rot=(90*i+45, 0, 0)); k = f'h{i}'
        l = B()
        for s in (1, -1): l.hull([(x, s*y, z) for x, z in ((-.42, 1.45), (.30, 1.45), (-.30, 2.12), (.12, 2.12)) for y in (.34, .54)], 'steel', .05).bolts([(AX, s*.54, AZ)], (0, s, 0), .15, .06)
        l.box(.06, .34, -.14, .14, 1.42, 1.68, 'gun', .04).rod((AX, -.5, AZ), (AX, .5, AZ), .13, 'steel_e'); part(f'lug{i}', l, k)
        # arm: two cheeks joined by a bridge
        l = B()
        for s in (1, -1):      # gooseneck cheeks, raised so the back of the plate can tip up under them
            for q in (((-.22, -.16), (-.22, .20), (.10, -.18), (.62, .20), (.42, .66), (.75, .74), (.75, .28)), ((.70, .28), (.70, .76), (1.20, .44), (1.45, .76), (1.58, .36)), ((1.30, .42), (1.40, .76), (1.60, .70), (2.36, .13), (2.32, -.12), (2.06, -.12), (1.62, .28))): l.hull([(x, s*y, z) for x, z in q for y in (.20, .34)], 'steel' if i % 2 else 'dark', .045)
        l.box(.30, .62, -.24, .24, .16, .30, 'gun', .03).rod((1.0, -.40, .44), (1.0, .40, .44), .10, 'steel_e').rod((.2, -.26, .50), (.2, .26, .50), .09, 'steel_e').box(.06, .34, -.22, .22, .12, .48, 'gun', .03).rod((LA, -.46, 0), (LA, .46, 0), .14, 'steel_e')
        part(f'arm{i}', l, k, (AX, 0, AZ))
        # yoke at the arm's end: pitch hinge, crank horn for the upper piston, turntable underneath
        l = B().hull([(x, y, z) for x, z in ((-.20, .16), (.20, .16), (-.28, -.18), (.28, -.18)) for y in (-.17, .17)], 'gun', .04).lathe([(-.23, .36, 'steel_e'), (-.14, .36, 'gun')], seg=12, ax='z').hull([(x, y, z) for x, z in ((-.16, .1), (.16, .1), (-.09, .62), (.09, .62)) for y in (-.10, .10)], 'steel', .03).rod((0, -.17, .55), (0, .17, .55), .08, 'steel_e')
        part(f'yoke{i}', l, f'arm{i}', (LA, 0, 0)); part(f'sw{i}', None, f'yoke{i}'); part(f'p{i}', petal(i), f'sw{i}', (-PX, 0, -PZ))
        # pistons: lower one lifts the arm, upper one pitches the plate
        part(f'cyA{i}', B().lathe([(-.06, .10), (.10, .13), (.62, .13), (.68, .10)], 'gun', 8), k); part(f'rdA{i}', B().lathe([(-.06, .09), (.06, .09), (.07, .06), (.66, .06)], 'steel_e', 8), k)
        part(f'cyB{i}', B().lathe([(-.08, .11), (.10, .16), (1.15, .16), (1.25, .12)], 'copper', 8), f'arm{i}'); part(f'rdB{i}', B().lathe([(-.08, .10), (.08, .10), (.10, .07), (1.25, .07)], 'steel_e', 8), f'arm{i}')
    # ---- tentacle: armoured rings strung on a dark core, with a swivel where it meets the tool
    part('cable_sw', B().lathe([(-2.62, .40, 'gun'), (-2.55, .62, 'steel_e'), (-2.30, .70, 'dark'), (-2.10, .70, 'steel_e'), (-2.02, .58, 'gun'), (-1.9, .58, 'gun')]).bolts([(-2.2, .70*math.cos(a), .70*math.sin(a)) for a in (.39, 1.18, 1.96, 2.75, 3.53, 4.32, 5.1, 5.89)], (0, 0, 1), .05, .02))
    ring = B().lathe([(-.34, .40, 'gun'), (-.20, .44, 'steel_e'), (-.12, .54, 'steel'), (.08, .58, 'steel_e'), (.16, .46, 'gun'), (.34, .40, 'gun')], seg=10)
    for s in (1, -1): ring.hull([(x, s*y, z*w) for w in (1, -1) for x, y, z in ((-.16, .48, .16), (.12, .52, .16), (-.16, .64, .10), (.12, .68, .10))], 'dark_e', 0)
    dark = B().lathe([(-.34, .40, 'gun'), (-.20, .44, 'gun'), (-.12, .54, 'dark'), (.08, .58, 'steel_e'), (.16, .46, 'gun'), (.34, .40, 'gun')], seg=10).lathe([(-.05, .60), (.03, .61)], 'copper', 10)
    o1 = part('cable_0', ring); o2 = part('cable_1', dark)
    for k in range(2, NSEG): o = part(f'cable_{k}', None); cur_ = PARTS[cur]; COLS[cur].objects.unlink(o); bpy.data.objects.remove(o); o = bpy.data.objects.new(f'{cur}_cable_{k}', (o1 if k % 4 else o2).data); COLS[cur].objects.link(o); o.parent = cur_['root']; cur_[f'cable_{k}'] = o


def aim(o, p, q):
    """Point a piston half, lying along +x, from p towards q."""
    o.location = p; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (V(q)-V(p)).to_track_quat('X', 'Z')


CAB = dict(end=V((.42, -1.02, -.62)), p1=.36, p2=V((.62, -.80, .26)), sway=0.0)   # metres, eye space; p1 = how far it runs straight back


def cable(studio):
    P = PARTS['halo2']; R = P['root'].matrix_world if not studio else None; p0 = V((-2.5, 0, 0))
    if studio: p1, p2, p3 = V((-5.2, 0, .2)), V((-6.5, -1.5, 2.6)), V((-9.5, -3.5, -2.5))
    else:
        I = (Mx.Translation(EYE) @ R_ @ INFO['halo2']['base']).inverted(); E = INFO['halo2']['base'].inverted(); k = INFO['halo2']['k']
        p1 = V((-2.5-CAB['p1']/k, 0, 0)); Q = R.inverted() @ Mx.Translation(EYE) @ R_; p2 = Q @ (CAB['p2']+V((0, 0, CAB['sway']))); p3 = Q @ CAB['end']
    bz = lambda t: p0*(1-t)**3+p1*3*t*(1-t)**2+p2*3*t*t*(1-t)+p3*t**3; S = [bz(i/400) for i in range(401)]; d = [0]
    for a, b in zip(S, S[1:]): d.append(d[-1]+(b-a).length)
    j = 0; st = .42
    for i in range(NSEG):
        want = .12+i*st; o = P[f'cable_{i}']
        while j < 399 and d[j+1] < want: j += 1
        over = max(0, want-d[-1]); tg = (S[min(j+1, 400)]-S[max(j-1, 0)]).normalized(); o.location = S[j].lerp(S[j+1], min(1, max(0, (want-d[j])/max(1e-6, d[j+1]-d[j]))))+tg*over; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = tg.to_track_quat('X', 'Z') @ Euler((0, 0, 0)).to_quaternion()


SS = lambda t: (lambda t: t*t*(3-2*t))(min(1, max(0, t)))
win = lambda t, a, b: SS((t-a)/(b-a))


def joints(a, b, t, i=0):
    """Each motor has its own turn: unlock and lift, then turn the ring and tables, then close and lock."""
    A_, B_ = SH[a], SH[b]
    if a == b: return A_
    mixf = lambda k, q: A_[k]+(B_[k]-A_[k])*q; top = max(A_[1], B_[1], 40); up = win(t, .02, .34); dn = win(t, .64, .96); arm = A_[1]+(top-A_[1])*up+(B_[1]-top)*dn
    cl = -14; pit = A_[2]+(cl-A_[2])*win(t, .08, .38)+(B_[2]-cl)*win(t, .62, .95); return (mixf(0, win(t, .30, .70)), arm, pit, mixf(3, win(t, .34, .68)), mixf(4, win(t, .05, .45) if b != 'shoot' else win(t, .55, .95)), mixf(5, win(t, .30, .66)))


EXTRA = dict(spin=0, studio=True, jolt=0)


def rig(a, b, t):
    P = PARTS['halo2']; E = EXTRA; r, arm, pit, sw, nz, pr_ = joints(a, b, t); arm += E.get('breathe', 0); rr = r+E['spin']; P['ring'].rotation_euler = (rr*D2R, 0, 0); P['pinion'].rotation_euler = ((-rr*4+5.6)*D2R, 0, 0)
    P['noz1'].location = (max(-.6, nz*.55-.25), 0, 0); P['noz2'].location = (max(-.6, nz*1.1+.25), 0, 0); P['noz3'].location = (max(-.6, nz*1.65+.75), 0, 0)
    for i in range(4):
        P[f'h{i}'].rotation_euler = ((90*i+45+(-1, 1, -1, 1)[i]*pr_)*D2R, 0, 0)
        P[f'arm{i}'].rotation_euler = (0, -arm*D2R, 0); P[f'yoke{i}'].rotation_euler = (0, (pit+arm)*D2R, 0); P[f'sw{i}'].rotation_euler = (0, 0, sw*D2R); q = arm*D2R
        e = V((AX+1.0*math.cos(q)-.36*math.sin(q), 0, AZ+1.0*math.sin(q)+.36*math.cos(q))); s = V((.20, 0, 1.60)); aim(P[f'cyA{i}'], s, e); aim(P[f'rdA{i}'], e, s)
        f = (pit+arm)*D2R; s, e = V((.2, 0, .50)), V((LA+.55*math.sin(f), 0, .55*math.cos(f))); aim(P[f'cyB{i}'], s, e); aim(P[f'rdB{i}'], e, s)
    h = a if t < .5 else b; w = 1-win(t, .0, .25) if t < .5 else win(t, .75, 1)
    for m in MODES: P['flag_'+m].location = (0, 0, -.22+(.34*w if m == h else 0))
    bpy.context.view_layer.update(); cable(scn.world == W_st if 'W_st' in globals() else True)


CON['halo2'] = halo2; RIG['halo2'] = rig; INFO['halo2'] = dict(at=(9.4, -3.9, -2.7), rot=(0, -3, 11), k=.092, base=Mx.Identity(4), muzzle=dict(mine=(4.6, 0, 0), weld=(4.4, 0, 0), shoot=(3.2, 0, 0), build=(1.8, 0, 0)), by=dict(idle=((10.2, -4.6, -3.0), (0, -6, 30)), mine=((11.2, -5.0, -3.0), (0, 0, 19)), weld=((13.4, -6.2, -2.9), (0, 0, 31)), shoot=((10.2, -4.4, -2.9), (0, -3, 9))))
