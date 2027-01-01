# three looks of the combat visor. T = 0 up, 1 down. VF = the game's default field of view (up to down)
VF=70;TINT=(.30,.035,.03)
if K=='A': # one armoured plate that falls on two pistons
    o=(1-T)*62;u=(1-T)**2*16;L=[(-62,40),(-62,-8),(-50,-19),(-33,-25),(-14,-27.5),(-7,-23),(7,-23),(14,-27.5),(33,-25),(50,-19),(62,-8),(62,40)];L=[(a,e+o) for a,e in L]
    glass([L[i] for i in range(len(L))],1.0,TINT,.13)
    Q=along(L[1:-1]);bar(Q,.062,.05,STEEL);bar([(a*1.0,e-1.9) for a,e in Q],.030,.075,PAINT,bv=.004);bar([(a,e+2.2) for a,e in Q],.010,.03,RUB,bv=.002)
    def side(s):
        bar(along([(s*57,44+o),(s*55,20+o),(s*59.5,-11.5+o)]),.05,.05,PAINT);block(s*52.5,12+o,.93,.05,.16,.03,STEEL);block(s*52.5,12+o,.91,.026,.10,.03,RED)
        for e in(5,19):bolt(s*52.5,e+o,.905,.009)
        for a,e in((20,-26.9),(28,-26.2),(39,-23.6),(46,-21)):bolt(s*a,e+o,.955,.009)
        block(s*33,-25.3+o,.95,.13,.032,.03,STEEL,roll=s*6);block(s*33,-25.3+o,.932,.085,.011,.02,LAMP,roll=s*6)
        rod(P(s*44,34+u,.86),P(s*44,64+u,.86),.030,STEEL);rod(P(s*44,34+u,.86),P(s*47,14+o,.9),.013,BRASS);block(s*44,33.5+u,.85,.085,.05,.07,PAINT)
    both(side)
    bar(along([(-60,31.5+u),(-30,35.5+u),(30,35.5+u),(60,31.5+u)]),.085,.09,PAINT,r=.92);bar(along([(-60,28.6+u),(-30,32.6+u),(30,32.6+u),(60,28.6+u)]),.016,.05,STEEL,r=.9,bv=.003)
    block(0,-25.4+o,.95,.05,.03,.04,RED)
if K=='B': # two halves that slam shut from the sides and lock over each other
    o=(1-T)*48
    def half(s):
        L=[(s*a+s*o,e) for a,e in((0,40),(0,-17),(6,-24),(17,-29),(36,-27),(50,-17),(64,-12),(64,40))]
        glass(L if s>0 else L[::-1],1.0+.012*s,TINT,.13)
        bar(along(L[1:7]),.055,.05,STEEL);bar(along([(a,e-1.8) for a,e in L[1:7]]),.026,.075,PAINT,bv=.004)
        bar(along([(s*o+s*.35,40),(s*o+s*.35,-17)]),.007,.02,STEEL,bv=.002) # the seam
        bar(along([(s*a+s*o,e) for a,e in((0,27),(9,32.6),(30,34),(64,26))]),.06,.05,STEEL);bar(along([(s*a+s*o,e+2.6) for a,e in((0,27),(9,32.6),(30,34),(64,26))]),.05,.08,PAINT)
        for a,e in((11,-26.5),(25,-28.4),(44,-22),(58,-14)):bolt(s*a+s*o,e,.955,.010)
        block(s*3.4+s*o,-20.6,.95,.045,.07,.045,RED,roll=-s*40);block(s*3.1+s*o,27.6,.95,.05,.055,.045,RED,roll=s*40)
        bar(along([(s*a+s*o,e) for a,e in((30,-26.4),(37,-25.4),(46,-18.8))]),.012,.065,LAMP,bv=.002)
        for e in(-5,2,9,16):block(s*53+s*o,e,.94,.07,.05,.03,PAINT,roll=s*8)
        bar(along([(s*49.5+s*o,-14),(s*48.5+s*o,24)]),.022,.05,STEEL)
    both(half)
if K=='C': # a heavy round porthole, like a diving helmet, that swings down on a hinge
    o=(1-T)*64;R=[(47*math.cos(t),31*math.sin(t)) for t in(i*2*math.pi/72 for i in range(72))]
    def ring(f,g,w,d,m,r=1.,b=.005):bar([(a*f,e*g+o-1) for a,e in R],w,d,m,True,r,b)
    glass([(a*1.02,e*1.02+o-1) for a,e in R],1.01,TINT,.13)
    ring(1.03,1.03,.05,.07,BRASS,.98);ring(1.11,1.13,.075,.11,STEEL,.96);ring(1.235,1.28,.12,.06,PAINT,1.0);ring(.985,.98,.010,.03,RUB,1.0,.002)
    for i in range(20):
        t=(i+.5)*2*math.pi/20;bolt(47*1.115*math.cos(t),31*1.135*math.sin(t)+o-1,.89,.0135,BRASS)
    for t0 in(205,335):
        bar([(47*1.03*math.cos(math.radians(t0+q)),31*1.03*math.sin(math.radians(t0+q))+o-1) for q in range(-13,14,2)],.012,.095,LAMP,r=.955,bv=.002)
    for s in(-1,1):block(s*17,30.5+o,.90,.10,.05,.07,RED,roll=-s*9)
    # dark helmet wall round it
    ring(1.5,1.62,.30,.04,RUB,1.05)
