# Tesoros de A2
from formas import *
def p_semaforo():
    l = oro(); caja(0, 0, .25, 1.05, .7, 2.5, laca('A1'), .18, 6); borde(rr(1.05, 2.5, .18, 0, .25), -.30, .035, l); cil(0, 0, -1.3, .11, .7, l, 'Z'); basa(-1.62, .62, l)
    for z, c, f in ((1.02, '#e02a1c', .5), (.25, '#f2a81c', .5), (-.52, '#1fae5a', 2.6)):
        m = M('luz'); m = m.fin(Base_Color=srgb(c), Roughness=.12, Coat_Weight=1, Emission_Color=srgb(c), Emission_Strength=f); bola(0, -.33, z, .29, m, (1, .45, 1)); toro(0, -.36, z, .32, .045, l); vs = [(r*math.cos(a), y, z+r*math.sin(a)) for r, y in ((.36, -.35), (.38, -.72)) for a in [.15+(math.pi-.3)*i/20 for i in range(21)]]; o = malla('v', vs, [(i, i+1, 22+i, 21+i) for i in range(20)], l); o.modifiers.new('s', 'SOLIDIFY').thickness = .035
    giro([(0, 1.5), (.3, 1.5), (.18, 1.62), (.06, 1.7), (0, 1.78)], l)
def p_guitarra():
    l = oro(); per = [(0, -1.55), (.42, -1.50), (.74, -1.20), (.80, -.86), (.62, -.55), (.48, -.32), (.56, -.06), (.58, .16), (.42, .36), (.12, .42)]; q = suave([(x, 0, z) for x, z in per], 6); q = [(p[0], p[2]) for p in q]; pts = q+[(-x, z) for x, z in q[::-1]][1:-1]; g = nuevos(lambda: (placa_plana(pts, .40, laca('A2'), 0, .05), placa_plana([(x*.93, -.55+(z+.55)*.95) for x, z in pts], .04, madera(2, 5), -.21, .01), borde(pts, -.19, .035, l), borde(pts, .19, .03, l),
        cil(0, -.235, -.22, .23, .02, liso('#120806', .6), bis=0), toro(0, -.24, -.22, .26, .035, l), toro(0, -.24, -.22, .32, .02, jade()), caja(0, -.22, .78, .22, .12, 1.75, ebano(), .02), [caja(0, -.285, -.02+.19*k, .22, .015, .018, l, 0) for k in range(9)], caja(0, -.27, -.95, .5, .08, .09, ebano(), .02), placa_plana([(-.13, 1.62), (.13, 1.62), (.19, 2.12), (.08, 2.18), (0, 2.12), (-.08, 2.18), (-.19, 2.12)], .1, laca('A2'), -.18, .02),
        [cil(s*.24, -.18, z, .045, .12, l, 'X') for s in (1, -1) for z in (1.75, 1.89, 2.03)], [curva([(x, -.30, -.95), (x*.8, -.30, 1.64)], .008, l) for x in (-.08, -.048, -.016, .016, .048, .08)])); gira(g, .42, 'Y')
def p_portatil():
    l, e = oro(), ebano(); caja(0, 0, -.85, 2.7, 1.8, .14, laca('B1'), .06, 5); caja(0, -.0, -.77, 2.62, 1.72, .03, l, .01)
    for j in range(4):
        for i in range(11): caja(-1.05+.21*i, .52-.21*j, -.745, .17, .17, .05, papel_() if (i+j) % 7 else jade(), .02)
    caja(0, -.55, -.75, .8, .42, .03, laton(.2), .02); g = nuevos(lambda: (caja(0, .0, .85, 2.7, .11, 1.75, laca('B1'), .06, 5), borde(rr(2.7, 1.75, .06, 0, .85), -.05, .03, l), caja(0, -.05, .87, 2.44, .04, 1.48, emite('#0f5a72', .8), .01), texto('@', 0, -.10, .88, 1.35, emite('#ffd060', 1.8), .02, .015), toro(0, .07, .85, .2, .03, l))); gira(g, -.24, 'X'); mueve(g, 0, .88, -.80); cil(0, .88, -.80, .07, 2.2, l, 'X')
def p_cometa():
    l = oro(); p = [(0, 1.35), (.95, .45), (0, -1.05), (-.95, .45)]; g = nuevos(lambda: ([placa_plana([(0, .45), a, b], .05, m, 0, .01) for a, b, m in ((p[0], p[1], seda('#c8141c')), (p[1], p[2], seda('#f0b020')), (p[2], p[3], seda('#0f8f86')), (p[3], p[0], seda('#1c56b0')))], borde(p, -.02, .04, l), curva([(0, -.05, 1.35), (0, -.05, -1.05)], .035, l), curva([(-.95, -.05, .45), (.95, -.05, .45)], .035, l), bola(0, -.07, .45, .12, jade()),
        [curva(suave([(0, -.02, -1.05), (.22, 0, -1.30), (-.18, 0, -1.62), (.20, 0, -1.92), (-.05, 0, -2.2)], 8), .025, l)], [gira(nuevos(lambda: [placa_plana([(0, 0), (s*.26, .13), (s*.26, -.13)], .05, seda(c), 0, .01) for s in (1, -1)]), a, 'Y') and None for c, a in ()])); 
    for (x, z), c, a in zip(((.12, -1.24), (-.10, -1.62), (.12, -1.95)), ('#c8141c', '#f0b020', '#0f8f86'), (.5, -.5, .5)): b = nuevos(lambda: [placa_plana([(0, 0), (s*.30, .15), (s*.30, -.15)], .05, seda(c), 0, .01) for s in (1, -1)]+[bola(0, -.03, 0, .06, l)]); gira(b, a, 'Y'); mueve(b, x, -.04, z); g += b
    gira(g, .42, 'Y')
def avion(e=1, mat=None, l=None):
    # avión de juguete, con el morro hacia -X
    l = l or oro(); m = mat or blanco(); r = esmalte('#c4201a'); vs, fs, n, a = [], [], 40, 28
    for i in range(n+1):
        u = i/n; R = .27*(math.sin(math.pi*min(.5, u*2.6+.02))**.55)*(1 if u < .55 else (1-((u-.55)/.45)**1.7*.82)); vs += [(-1.35+2.7*u, R*math.cos(2*math.pi*k/a), R*math.sin(2*math.pi*k/a)+(.16*((u-.55)/.45)**2 if u > .55 else 0)) for k in range(a)]
    fs = [(i*a+k, i*a+(k+1) % a, (i+1)*a+(k+1) % a, (i+1)*a+k) for i in range(n) for k in range(a)]+[tuple(range(a))[::-1], tuple(n*a+k for k in range(a))]; malla('f', vs, fs, m)
    def ala(p, g, z, mt):
        o = malla('ala', [(x, y, zz+z+q) for q in (g, -g) for x, y, zz in p], [(0, 1, 2, 3), (7, 6, 5, 4)]+[(i, (i+1) % 4, 4+(i+1) % 4, 4+i)[::-1] for i in range(4)], mt, False); b = o.modifiers.new('b', 'BEVEL'); b.width = g*.8; b.segments = 3
    for s in (1, -1): ala([(-.38, s*.18, 0), (.22, s*.18, 0), (.62, s*1.35, .12), (.36, s*1.35, .12)], .035, -.08, r); ala([(.98, s*.05, 0), (1.26, s*.05, 0), (1.40, s*.52, .05), (1.24, s*.52, .05)], .025, .20, r); g = nuevos(lambda: (cil(0, 0, 0, .10, .38, l, 'X', .03), cil(-.18, 0, 0, .07, .04, tinta(), 'X', 0))); mueve(g, -.05, s*.58, -.18)
    o = placa_plana([(.88, .22), (1.24, .24), (1.46, .84), (1.24, .84)], .05, r, 0, .02)
    for s in (1, -1): [bola(-.72+.20*i, s*.255, .07, .042, cristal(), (1, .4, 1.2)) for i in range(8)]
    malla('cab', [(-1.12+.10*j, .20*math.sin(t)*(.75+.35*j), .13+.13*math.cos(t)*(.6+.5*j)) for j in (0, 1) for t in [-1.1+2.2*i/12 for i in range(13)]], [(i, i+1, 14+i, 13+i) for i in range(12)], cristal()); curva([(x, y, z) for x, y, z in [(-1.0, 0, -.2), (-.4, 0, -.275), (.3, 0, -.27)]], .02, l)
def p_maleta():
    l, r = oro(), rojo(); caja(0, 0, -.45, 2.5, .85, 1.7, r, .16, 6)
    for x in (-.78, .78): caja(x, 0, -.45, .24, .89, 1.74, madera(0, 2), .06, 4); g = nuevos(lambda: (caja(x, -.46, .10, .32, .06, .24, l, .03), bola(x, -.5, .10, .05, l)))
    caja(0, 0, -.30, 2.53, .88, .05, l, .02); [caja(sx*1.13, sy*.33, sz*.72-.45, .32, .26, .32, l, .10, 5) for sx in (1, -1) for sy in (1, -1) for sz in (1, -1)]; caja(0, -.44, -.28, .34, .08, .26, l, .04); cil(0, -.49, -.30, .05, .03, tinta(), bis=0)
    curva(suave([(-.42, 0, .40), (-.40, 0, .62), (-.2, 0, .74), (.2, 0, .74), (.40, 0, .62), (.42, 0, .40)], 8), .075, madera(0, 3)); [caja(x, 0, .42, .2, .3, .12, l, .04) for x in (-.42, .42)]
    a = nuevos(lambda: avion()); gira(a, -.55, 'Z'); gira(a, .32, 'Y')
    for o in a: o.matrix_world = Matrix.Translation((.30, -.35, 1.35)) @ Matrix.Scale(.86, 4) @ o.matrix_world
    curva([(1.45-.1*u, -.1, .72-.62*u+.1*math.sin(u*3)) for u in [i/10 for i in range(0)]] or [(1.2, 0, .2), (1.2, 0, .21)], .001, l); et = nuevos(lambda: (placa_plana([(-.16, -.28), (.16, -.28), (.16, .16), (0, .28), (-.16, .16)], .05, jade(), 0, .02), toro(0, -.01, .16, .05, .015, l))); gira(et, .22, 'Y'); mueve(et, .42, -.50, -.72+.30); curva(suave([(.36, -.1, .62), (.40, -.42, .42), (.38, -.52, -.24)], 6), .018, l)
def p_despertador():
    l = oro(); cil(0, 0, -.15, 1.12, .6, rojo(), bis=.14); toro(0, -.30, -.15, 1.03, .09, l); esfera_reloj(0, -.32, -.15, .94, l, 7, 0)
    for s in (1, -1):
        g = nuevos(lambda: giro([(0, .40), (.18, .38), (.42, .20), (.50, 0), (.44, 0), (0, .05)], l)+None if 0 else (giro([(0, .40), (.18, .38), (.42, .20), (.50, 0), (.44, 0), (0, .05)], l), bola(0, 0, .42, .07, l))); gira(g, s*.55, 'Y'); mueve(g, s*.66, 0, .92); curva([(s*.50, 0, .75), (s*.68, 0, 1.0)], .06, l); curva([(s*.62, 0, -.98), (s*.88, 0, -1.42)], .10, l); bola(s*.88, 0, -1.42, .13, l)
    curva([(0, 0, .95), (0, 0, 1.32)], .035, l); cil(0, 0, 1.34, .09, .28, l, 'X', .03); curva(suave([(-.36, .05, 1.28), (-.26, .05, 1.62), (0, .05, 1.74), (.26, .05, 1.62), (.36, .05, 1.28)], 8), .05, l)
def p_campanacocina():
    l, p = oro(), blanco(); giro([(0, -.95), (1.62, -.95), (1.72, -.86), (1.66, -.82), (1.4, -.86), (0, -.86)], p); toro(0, 0, -.84, 1.68, .035, l, (0, 0, 0)); g = nuevos(lambda: (giro([(1.32, -.80), (1.34, -.72), (1.28, -.66), (1.22, -.2), (.98, .28), (.60, .56), (0, .68)], laton(.10)), toro(0, 0, -.74, 1.32, .06, l, (0, 0, 0)), toro(0, 0, -.45, 1.275, .025, l, (0, 0, 0)), giro([(0, .66), (.10, .66), (.07, .78), (.17, .90), (.17, 1.0), (.09, 1.08), (0, 1.1)], jade()))); gira(g, -.0, 'Y')
    for k in range(8): a = 2*math.pi*k/8; v = nuevos(lambda: voluta(0, -1.24, -.28, .14, 1 if k % 2 else -1, l, .16)); gira(v, a)
def p_espejomano():
    l = oro(); g = nuevos(lambda: (cil(0, .02, .45, 1.0, .16, l, bis=.07), toro(0, -.05, .45, .93, .11, l), cil(0, -.06, .45, .84, .05, M('luna').fin(Base_Color=srgb('#cfe4f0'), Metallic=1, Roughness=.05), bis=0), giro([(0, -1.75), (.10, -1.72), (.16, -1.58), (.10, -1.42), (.15, -1.1), (.12, -.82), (.18, -.62), (.10, -.5), (0, -.5)], jade()), toro(0, 0, -.60, .16, .04, l, (0, 0, 0)), toro(0, 0, -1.46, .13, .03, l, (0, 0, 0)), [bola(1.0*math.sin(a), -.10, .45+1.0*math.cos(a), .06, rojo()) for a in [2*math.pi*k/16 for k in range(16)]]))
    # reflejo: una cara sonriente apenas dibujada en oro
    g += nuevos(lambda: ([curva(arco3(s*.28, -.10, .62, .12, .2, math.pi-.2), .035, laca('A2')) for s in (1, -1)], curva(arco3(0, -.10, .36, .36, math.pi+.45, 2*math.pi-.45), .04, laca('A2')))); gira(g, .30, 'Y')
def arco3(x, y, z, r, a0, a1, n=20): return [(x+r*math.cos(a0+(a1-a0)*i/n), y, z+r*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
def p_claqueta():
    l, e, w = oro(), ebano(), papel_('#fbf6e8'); caja(0, 0, -.42, 2.6, .22, 1.7, liso('#171d28', .3, Coat_Weight=.8), .06, 5); borde(rr(2.6, 1.7, .06, 0, -.42), -.11, .035, l)
    def listón(z, inv):
        caja(0, 0, z, 2.6, .24, .34, liso('#171d28', .3, Coat_Weight=.8), .03)
        for i in range(5): x = -1.0+.52*i; d = .11*inv; placa_plana([(x-.13-d, z-.165), (x+.13-d, z-.165), (x+.13+d, z+.165), (x-.13+d, z+.165)], .27, w, 0, .01)
    listón(.60, 1); g = nuevos(lambda: listón(.96, -1)); gira(g, -.30, 'Y', (-1.24, 0, .80)); cil(-1.18, -.15, .78, .10, .1, l); placa_plana([(-.24, -.36), (.38, 0), (-.24, .36)], .12, rojo(), -.14, .04); mueve([C.collection.objects[-1]], 0, 0, -.62)
    for z in (-.0,): caja(0, -.12, z, 2.3, .03, .03, w, 0)
    for x in (-.4, .4): caja(x, -.12, .20, .03, .03, .36, w, 0)
def p_puzle():
    j, l = jade(), oro(); pts = []
    def lado(a, b, s):
        a, b = Vector(a), Vector(b); d = b-a; n = Vector((d.y, -d.x)); L = [a, a+d*.36]
        c = a+d*.5+n*s*.17; r = .165*d.length; t0 = math.atan2(*( (a+d*.40-c)[::-1])); t1 = math.atan2(*((a+d*.60-c)[::-1])); 
        while (t1-t0)*s < 0: t1 += 2*math.pi*s
        if abs(t1-t0) < math.pi: t1 += 2*math.pi*s
        return L+[c+Vector((math.cos(t0+(t1-t0)*i/22), math.sin(t0+(t1-t0)*i/22)))*r for i in range(23)]+[a+d*.64]
    q = [(-.95, -.95), (.95, -.95), (.95, .95), (-.95, .95)]
    for i, s in enumerate((-1, 1, 1, -1)): pts += [tuple(p) for p in lado(q[i], q[(i+1) % 4], s)]
    g = nuevos(lambda: (placa_plana(pts, .55, j, 0, .07), borde(pts, -.24, .05, l), borde(pts, .24, .05, l), voluta(-.2, -.30, -.05, .32, 1, l, .15))); gira(g, .20, 'Y')
def p_engranaje():
    l, b = oro(), laton(.18); n = 12; pts = []
    for k in range(n): a = 2*math.pi*k/n; pts += [(r*math.cos(a+d), r*math.sin(a+d)) for r, d in ((1.12, -.15), (1.46, -.095), (1.46, .095), (1.12, .15))]
    g = nuevos(lambda: (placa_plana(pts, .55, b, 0, .05), toro(0, -.27, 0, .92, .05, l), cil(0, -.02, 0, .80, .62, laca('A1'), bis=.03), toro(0, -.33, 0, .78, .05, l), cil(0, -.06, 0, .36, .70, l, bis=.06), cil(0, -.42, 0, .20, .06, liso('#0f0a08', .7), bis=0), [cil(.57*math.cos(a), -.33, .57*math.sin(a), .10, .08, jade(), bis=.03) for a in [math.pi/3*k for k in range(6)]])); return g
def p_dado():
    b, r = blanco(), esmalte('#c4201a'); caja(0, 0, 0, 1.9, 1.9, 1.9, jade(), .28, 8); P = {1: [(0, 0)], 2: [(-.45, -.45), (.45, .45)], 3: [(-.5, -.5), (0, 0), (.5, .5)], 5: [(-.48, -.48), (.48, .48), (0, 0), (-.48, .48), (.48, -.48)], 6: [(x, z) for x in (-.42, .42) for z in (-.52, 0, .52)]}; l = oro_vivo()
    for n, f in ((5, lambda a, c: (a, -.95, c)), (3, lambda a, c: (.95, a, c)), (6, lambda a, c: (a, c, .95)), (2, lambda a, c: (a, .95, c)), (1, lambda a, c: (-.95, a, c))):
        for a, c in P[n]: x, y, z = f(a, c); bola(x, y, z, .17, l, (.35 if abs(x) == .95 else 1, .35 if abs(y) == .95 else 1, .35 if abs(z) == .95 else 1))
def p_portapapeles():
    l = oro(); g = nuevos(lambda: (placa_plana(rr(2.0, 2.7, .14), .16, laca('A2'), 0, .05), borde(rr(2.0, 2.7, .14), -.05, .035, l), caja(0, -.11, -.10, 1.72, .06, 2.25, papel_(), .02), caja(0, -.16, 1.22, .92, .20, .28, l, .07, 5), toro(0, -.12, 1.42, .17, .05, l), [(placa_plana(rr(.36, .36, .06, -.52, z), .06, jade(), -.15, .015), curva([(-.62, -.21, z+.02), (-.54, -.21, z-.09), (-.38, -.21, z+.14)], .038, oro_vivo()), caja(.24, -.145, z, .88, .03, .10, laca('B1'), .03)) for z in (.62, .02, -.58)])); gira(g, .10, 'Y')
def p_senal():
    l = oro(); cil(0, 0, -.1, .11, 3.0, madera(0, 1), 'Z', .03); basa(-1.62, .7, l); giro([(0, 1.38), (.17, 1.40), (.13, 1.56), (.05, 1.66), (0, 1.76)], l)
    for z, s, c in ((.98, 1, rojo()), (.30, -1, jade()), (-.38, 1, laca('B1'))): p = [(s*x, z+q) for x, q in ((-.85, -.26), (.85, -.26), (1.22, 0), (.85, .26), (-.85, .26))]; placa_plana(p[::s], .14, c, -.12, .03); borde(p, -.19, .035, l); curva([(s*-.45, -.22, z), (s*.55, -.22, z)], .045, oro_vivo()); curva([(s*.33, -.22, z+.13), (s*.58, -.22, z), (s*.33, -.22, z-.13)], .045, oro_vivo())
def p_caja():
    # la pelota, encima de la caja: preposiciones de lugar
    l, m = oro(), madera(1, 4); caja(0, 0, -.62, 2.0, 1.6, 1.3, rojo(), .06, 5); [caja(x*.98, y*.78, -.62, .14, .14, 1.36, l, .04) for x in (1, -1) for y in (1, -1)]; [caja(0, y*.80, z, 1.9, .05, .07, l, .02) for y in (1, -1) for z in (-.05, -1.2)]; [caja(x*1.0, 0, z, .05, 1.5, .07, l, .02) for x in (1, -1) for z in (-.05, -1.2)]; cil(0, -.80, -.62, .28, .08, l, bis=.03); cil(0, -.85, -.62, .19, .05, jade(), bis=.02)
    o = bola(0, 0, .72, .70, blanco()); [toro(0, 0, .72, .705, .03, l, r) for r in ((math.pi/2, 0, 0), (math.pi/2, 0, math.pi/2), (0, 0, 0))]; toro(0, 0, .06, .34, .06, l, (0, 0, 0))
def p_paella():
    l = oro(); giro([(0, -.55), (1.35, -.55), (1.52, -.2), (1.56, -.18), (1.52, -.12), (1.45, -.2), (1.3, -.45), (0, -.45)], liso('#22201f', .35, Metallic=.6)); toro(0, 0, -.14, 1.53, .05, l, (0, 0, 0)); [toro(s*1.72, 0, -.16, .26, .06, rojo(), (0, 0, 0)) for s in (1, -1)]; R = random.Random(6); ar = M('arroz').fin(Base_Color=srgb('#f0a010'), Roughness=.42, Coat_Weight=.3); giro([(0, -.12), (1.2, -.16), (1.42, -.26)], ar)
    bolas([(1.38*q**.5*math.cos(a), 1.38*q**.5*math.sin(a), -.12+R.uniform(-.02, .03), .055, (R.uniform(.7, 1.6), R.uniform(.7, 1.6), .8)) for q, a in [(R.random(), R.uniform(0, 6.28)) for _ in range(1500)]], ar)
    for k in range(5):  # gambas
        g = nuevos(lambda: (curva([(.30*math.cos(t), .30*math.sin(t), .02, 1.15-.7*(t-.3)/4) for t in [.3+3.9*i/24 for i in range(25)]], .115, esmalte('#ee4a1c')), [curva([(.42*math.cos(t), .42*math.sin(t), .05), (.50*math.cos(t+.1), .50*math.sin(t+.1), -.05)], .02, esmalte('#ee4a1c')) for t in (1, 1.5, 2, 2.5)])); gira(g, 1.1*k); mueve(g, .78*math.cos(2*math.pi*k/5+.6), .78*math.sin(2*math.pi*k/5+.6), .06)
    for k in range(5): a = 2*math.pi*k/5; x, y = 1.02*math.cos(a), 1.02*math.sin(a); g = nuevos(lambda: [bola(s*.10, 0, 0, .2, liso('#16141c', .15, Coat_Weight=1), (.45, 1.1, .7)) for s in (1, -1)]+[bola(0, 0, .03, .12, esmalte('#f08a20'), (.7, 1, .7))]); gira(g, a); mueve(g, x, y, .02)
    for k in range(3): a = 2*math.pi*k/3+.2; g = nuevos(lambda: (placa_plana(arco(0, 0, .30, 0, math.pi, 16), .12, esmalte('#f7d21c'), 0, .02), placa_plana(arco(0, .02, .22, 0.1, math.pi-.1, 16), .14, papel_('#fff4b0'), 0, .01))); gira(g, a+1.2); mueve(g, .34*math.cos(a), .34*math.sin(a), -.06)
    R = random.Random(2); jv = jade('#1b7a34', '#3f9a3a', '#8fcf5a'); [bola(R.uniform(-1, 1), R.uniform(-1, 1), 0, .07, jv) for _ in range(16)]
def p_pinata():
    l = oro(); cs = ['#e0261c', '#f5a81c', '#1fa05a', '#1f6ac8', '#e84a90', '#7a3ab8']; bs = []
    for k in range(6): a = math.pi/3*k+math.pi/6; g = nuevos(lambda: [giro([(.46-.42*t, .52+.92*t) for t in (j/6, (j+1)/6)]+[(.46-.42*(j+1)/6+.05, .52+.92*(j+1)/6-.03)], seda(cs[(k+j) % 6]) if j % 2 == 0 else papel_('#fff2d6'), n=28) for j in range(6)]+[bola(0, 0, 1.46, .07, l)]+[curva([(.03*q, 0, 1.46), (.12*q, -.03, 1.66), (.22*q, 0, 1.78)], .028, seda(cs[(k+q+7) % 6])) for q in (-1, 0, 1)]); gira(g, a, 'Y')
    for j in range(7): t0, t1 = math.pi*j/7, math.pi*(j+1)/7; giro([(.62*math.sin(t)*1.0+(.03 if i == 0 else 0), .62*math.cos(t)) for i, t in enumerate((t0+.001, t1))], seda(cs[j % 6]))
    toro(0, -.60, 0, .2, .05, l); bola(0, -.60, 0, .16, jade(), (1, .5, 1)); curva([(0, .1, .6), (0, .1, 2.0)], .03, l)
def p_mascara():
    # una sola cara, dos emociones: mitad risa de oro, mitad pena de jade
    N_ = 36; l = oro()
    def mitad(s, mat):
        vs, fs = [], []
        for j in range(N_+1):
            v = j/N_*2-1; w = 1.05*(1-abs(v)**2.6)**.5*(1-.16*max(0, -v)) if abs(v) < 1 else 0
            for i in range(N_//2+1): u = i/(N_//2); vs.append((s*u*w, -.62*(1-(u*w/1.12)**2)**.5*(1-v*v*.55)+.0-.20*math.exp(-((u*w)/.13)**2-((v+.02)/.26)**2), v*1.35))
        n = N_//2+1
        for j in range(N_):
            for i in range(N_//2):
                f = (j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i); fs.append(f if s > 0 else f[::-1])
        o = malla('m', vs, fs, mat); o.modifiers.new('s', 'SOLIDIFY').thickness = .10; return vs
    a = mitad(-1, laton(.16)); b = mitad(1, jade()); n = N_//2+1; ne = liso('#100a10', .5)
    ca = lambda x, v: -.62*max(0, 1-(x/1.12)**2)**.5*(1-v*v*.55)-.03
    P = lambda pts: [(x, ca(x, z/1.35)-.02, z) for x, z in pts]
    curva(P(arco(-.44, .28, .24, .15, math.pi-.15)), .075, ne); curva(P(arco(.44, .52, .24, math.pi+.3, 2*math.pi-.3)), .075, ne); curva(P(suave2([(0, -.72), (-.25, -.68), (-.52, -.44)])), .085, ne); curva(P(suave2([(0, -.72), (.25, -.76), (.50, -1.0)])), .085, ne); bola(.52, ca(.52, .05)-.03, .02, .11, esmalte('#2a78d0'), (.8, .5, 1.3))
    curva([(-x if 0 else -abs(x), y, z) for x, y, z in [b[j*n+n-1] for j in range(N_+1)]], .05, l); curva([b[j*n+n-1] for j in range(N_+1)], .05, l); curva([(0, b[j*n][1]-.02, b[j*n][2]) for j in range(N_+1)], .035, l)
    for s in (1, -1): cinta(suave([(s*1.0, 0, .35), (s*1.35, .1, .25), (s*1.45, .15, -.4), (s*1.7, .1, -1.0)], 8), .16, seda(), (.3, 1, 0), .03)
def suave2(p): return [(q[0], q[2]) for q in suave([(x, 0, z) for x, z in p], 8)]
def p_telefono():
    l, r = oro(), rojo(); placa_plana([(-1.25, -1.05), (1.25, -1.05), (1.12, -.62), (.72, .22), (-.72, .22), (-1.12, -.62)], 1.35, r, .1, .16); caja(0, .1, -1.06, 2.6, 1.5, .12, l, .05)
    g = nuevos(lambda: (cil(0, 0, 0, .68, .14, l, bis=.05), cil(0, -.08, 0, .60, .06, esmalte('#fbf6e8'), bis=.02), [cil(.43*math.sin(a), -.12, .43*math.cos(a), .105, .06, tinta(), bis=.02) for a in [.5+.56*k for k in range(10)]], [toro(.43*math.sin(a), -.14, .43*math.cos(a), .115, .02, l) for a in [.5+.56*k for k in range(10)]], cil(0, -.13, 0, .22, .06, jade(), bis=.02))); gira(g, -.16, 'X'); mueve(g, 0, -.64, -.40)
    for s in (1, -1): caja(s*.52, .1, .34, .14, .5, .34, l, .05); g = nuevos(lambda: giro([(0, -.24), (.36, -.24), (.40, -.12), (.24, .10), (.16, .24), (0, .24)], r, n=48)); mueve(g, s*1.06, .1, .52); toro(s*1.06, .1, .30, .37, .035, l, (0, 0, 0))
    curva(suave([(-1.06, .1, .66), (-.75, .1, .84), (0, .1, .92), (.75, .1, .84), (1.06, .1, .66)], 8), .17, r); curva([(1.18+.0*i+.10*math.sin(i*1.1), .35+.10*math.cos(i*1.1), .35-1.35*i/60) for i in range(0, 61)], .035, l)
def p_botiquin():
    l = oro(); caja(0, 0, -.25, 2.6, 1.0, 1.9, blanco(), .20, 6); caja(0, 0, .28, 2.64, 1.04, .05, l, .02); [caja(x, -.52, .28, .30, .07, .24, l, .04) for x in (-.8, .8)]; curva(suave([(-.5, 0, .68), (-.48, 0, .98), (-.25, 0, 1.10), (.25, 0, 1.10), (.48, 0, .98), (.5, 0, .68)], 8), .08, ebano()); g = nuevos(lambda: (cil(0, 0, 0, .60, .10, l, bis=.03), cil(0, -.05, 0, .53, .06, papel_(), bis=.01), caja(0, -.10, 0, .26, .08, .84, esmalte('#c4201a'), .03), caja(0, -.10, 0, .84, .08, .26, esmalte('#c4201a'), .03))); mueve(g, 0, -.50, -.42); [caja(sx*1.18, sy*.40, sz*.80-.25, .30, .26, .30, l, .10, 5) for sx in (1, -1) for sy in (1, -1) for sz in (1, -1)]
def p_espejomano():
    # espejo de mano con la cara de quien se mira
    l = oro(); g = nuevos(lambda: (cil(0, .05, .55, 1.12, .20, l, bis=.06), toro(0, -.06, .55, 1.05, .12, l), cil(0, -.06, .55, .95, .05, M('luna').fin(Base_Color=srgb('#8fc6e0'), Roughness=.12, Coat_Weight=1), bis=.01), cara(0, -.10, .40, .52), [bola(1.12*math.cos(a), -.12, .55+1.12*math.sin(a), .085, rojo()) for a in [math.pi/6*k for k in range(12)]],
        curva([(-.72, -.16, .82), (-.60, -.16, 1.02), (-.42, -.16, 1.18)], .035, blanco()), giro([(0, -1.95), (.16, -1.92), (.22, -1.78), (.13, -1.55), (.17, -1.1), (.13, -.72), (.24, -.60), (.24, -.48), (0, -.48)], jade()), toro(0, 0, -.60, .22, .05, l, (0, 0, 0)), toro(0, 0, -1.60, .14, .045, l, (0, 0, 0)), bola(0, 0, -1.98, .12, l)))
    g = [o for o in C.collection.objects if o.type in ('MESH', 'CURVE')]; gira(g, .30, 'Y')
def p_molinillo():
    # molinillo de papel de toda la vida: ocho puntas dobladas y un palo
    l = oro(); cs = ['#c8140f', '#e08a00', '#0a8a44', '#0f52b8', '#6a22a8', '#d02468']; g = []
    for k in range(6):
        c = esmalte(cs[k], .3); h = esmalte(cs[(k+3) % 6], .3)
        def aspa(): placa_plana([(0, .05), (.10, 1.32), (.86, .98), (.42, .30)], .045, c, 0, .01); malla('doblez', [(0, -.20, .04), (.10, -.03, 1.32), (.30, -.34, .72), (.50, -.10, .62), (.86, -.03, .98)], [(0, 1, 2), (2, 1, 4), (0, 2, 3)], h).modifiers.new('s', 'SOLIDIFY').thickness = .035
        gira(nuevos(aspa), math.pi/3*k, 'Y')
    mueve([o for o in C.collection.objects if o.type == 'MESH'], 0, 0, .7); cil(0, -.24, .7, .17, .12, l, bis=.04); bola(0, -.32, .7, .12, jade(), (1, .6, 1)); cil(0, .16, -.65, .075, 2.9, madera(1, 2), 'Z', .02); bola(0, .16, -2.12, .12, l); toro(0, .16, -.62, .09, .04, l, (0, 0, 0))
def p_balanza():
    # balanza de bronce con platillos grandes; el jade pesa más que la laca
    l = oro(); giro([(0, -1.5), (.78, -1.5), (.82, -1.38), (.55, -1.28), (.22, -1.14), (.13, -.9), (.10, .2), (.14, .95), (0, .95)], l); toro(0, 0, -.95, .15, .05, l, (0, 0, 0)); a = .20; P = lambda s: (s*1.18*math.cos(a), .98-s*1.18*math.sin(a)); (x0, z0), (x1, z1) = P(-1), P(1)
    curva([(x0, 0, z0), (-.6, 0, 1.13+.08), (0, 0, 1.0), (.6, 0, .88+.04), (x1, 0, z1)], .085, l); bola(0, -.04, 1.0, .22, jade(), (1, .8, 1)); bola(0, 0, 1.32, .12, l)
    for x, z, m, r in ((x0, z0, rojo(), .30), (x1, z1, jade(), .42)):
        b = z-1.25; bola(x, 0, z, .11, l); giro([(0, -.26), (.35, -.20), (.62, .0), (.66, .04), (.58, .03), (.32, -.13), (0, -.18)], l, (x, 0, b)); [curva([(x, 0, z), (x+.63*math.cos(q), .63*math.sin(q), b+.02)], .025, l) for q in (.5, 2.6, 4.71)]; bola(x, 0, b+r-.16, r, m)
def p_mascara():
    # las dos caras del teatro: la que ríe delante y la que llora detrás
    l = oro(); neg = liso('#120c14', .5)
    def cara_(col, rie):
        pts = suave([(-.95, .92, 0), (0, .74, 0), (.95, .92, 0), (1.02, .1, 0), (.72, -.72, 0), (0, -1.18, 0), (-.72, -.72, 0), (-1.02, .1, 0), (-.95, .92, 0)], 8); q = [(p[0], p[1]) for p in pts][:-1]; placa_plana(q, .34, esmalte(col, .18), 0, .13); borde(q, -.12, .055, l)
        for k in (1, -1):
            e = [(k*.42+.27*math.cos(a), .22+(.17 if rie else -.10)*math.sin(a)) for a in [math.pi*i/14 for i in range(15)]]; e += [(k*.42+.27*math.cos(a), .22+(.03 if rie else -.25)*math.sin(a)) for a in [math.pi*(14-i)/14 for i in range(1, 14)]]; placa_plana(e[::1 if rie else -1], .06, neg, -.33, .015)
            curva(suave([(k*.72, -.36, .50 if rie else .42), (k*.42, -.38, .66 if rie else .60), (k*.16, -.36, .50 if rie else .70)], 6), .045, l)
        s = 1 if rie else -1; b = [(.52*math.cos(a), (-.34 if rie else -.78)-s*.44*math.sin(a)) for a in [math.pi*i/20 for i in range(21)]]; b += [(.52*math.cos(a), (-.34 if rie else -.78)-s*.10*math.sin(a)) for a in [math.pi*(20-i)/20 for i in range(1, 20)]]; placa_plana(b, .06, neg, -.33, .015)
        bola(0, -.34, -.08, .12, esmalte(col, .18), (.8, 1, 1.5))
        if not rie: giro([(0, -.62), (.10, -.52), (.11, -.42), (.05, -.26), (0, -.16)], esmalte('#d8f2ff', .08), (.44, -.42, .10))
    a = nuevos(lambda: cara_('#2458c0', False)); gira(a, .22, 'Y'); mueve(a, .72, .50, .42); b = nuevos(lambda: cara_('#e09a00', True)); gira(b, -.16, 'Y'); mueve(b, -.55, -.15, -.35)
def p_paella():
    # paellera negra con asas rojas; arroz de azafrán a la vista, tres gambas, mejillones, limón y guisantes
    l = oro(); ne = liso('#17151a', .3, Metallic=.6, Coat_Weight=.6); giro([(0, -.55), (1.42, -.55), (1.68, -.12), (1.78, -.08), (1.78, .0), (1.62, .0), (1.36, -.42), (0, -.42)], ne); toro(0, 0, .0, 1.76, .035, l, (0, 0, 0)); [curva(suave([(s*1.62, -.42, -.02), (s*1.98, -.36, .16), (s*2.10, 0, .22), (s*1.98, .36, .16), (s*1.62, .42, -.02)], 8), .085, rojo()) for s in (1, -1)]
    R = random.Random(6); ar = M('arroz').fin(Base_Color=srgb('#e0a800'), Roughness=.42, Coat_Weight=.3); giro([(0, -.08), (1.2, -.10), (1.56, -.18)], ar); bolas([(1.50*q**.5*math.cos(a), 1.50*q**.5*math.sin(a), -.07+R.uniform(-.02, .03), .052, (R.uniform(.7, 1.7), R.uniform(.7, 1.7), .8)) for q, a in [(R.random(), R.uniform(0, 6.28)) for _ in range(1900)]], ar)
    for k in range(3):
        g = nuevos(lambda: (curva([(.40*math.cos(t), .40*math.sin(t), .08, 1.2-.75*(t-.3)/4) for t in [.3+3.7*i/28 for i in range(29)]], .15, esmalte('#e23c10')), [toro(.40*math.cos(t), .40*math.sin(t), .08, .15-.02*t, .018, esmalte('#ffb08a'), (math.pi/2, 0, t)) for t in (.9, 1.4, 1.9, 2.4)], placa_plana([(-.05, -.42), (.2, -.62), (.02, -.62), (-.08, -.70), (-.16, -.5)], .05, esmalte('#e23c10'), 0, .01))); a = 2*math.pi*k/3+.9; gira(g[:-1], a+.6); [D.objects.remove(o) for o in g[-1:]]; mueve(g[:-1], .72*math.cos(a), .72*math.sin(a), .04)
    for k in range(3): a = 2*math.pi*k/3-.15; g = nuevos(lambda: (bola(-.15, 0, 0, .26, ne, (.5, 1.15, .5)), bola(.15, 0, 0, .26, ne, (.5, 1.15, .5)), bola(0, 0, .05, .15, esmalte('#e07010'), (.8, 1.1, .7)))); gira(g, a); mueve(g, 1.08*math.cos(a), 1.08*math.sin(a), .08)
    for x, y, a in ((0, .05, .3),): g = nuevos(lambda: (giro([(0, -.06), (.27, -.06), (.31, .0), (.27, .06), (0, .06)], esmalte('#d8b400')), giro([(0, .065), (.24, .065), (.24, .05)], papel_('#fff2a0')), [caja(.13*math.cos(q), .13*math.sin(q), .075, .03, .03, .01, esmalte('#e8cc30'), 0) for q in [math.pi/3*i for i in range(6)]])); gira(g, .35, 'X'); mueve(g, x, y, .14)
    jv = esmalte('#1f8a28'); [bola(r*math.cos(a), r*math.sin(a), .0, .075, jv) for r, a in [(R.uniform(.35, 1.4), R.uniform(0, 6.28)) for _ in range(20)]]
