# Los alimentos y bebidas de la guía de la unidad 16 que no estaban en comida.py: carnes, pescado, lácteos, granos, verduras, frutas, legumbres y las variantes de cada bebida.
from comida import *
def banderita(cabeza, x=.95, y=.35, z=-.4, e=1.):
    # palillo con la cabeza del animal: dice de qué es la carne
    def f(): cil(0, 0, .45, .045, 1.5, madera(1, 2), 'Z', .01); g = nuevos(cabeza); [setattr(o, 'scale', o.scale*e) or setattr(o, 'location', o.location*e) for o in g]; mueve(g, 0, -.05, 1.35)
    mueve(nuevos(f), x, y, z)
def ojos(y=-.4, dx=.17, z=.06, r=.055): [bola(s*dx, y, z, r, tinta(), (1, .6, 1.2)) for s in (-1, 1)]
def c_cerdo(): r = liso('#f7a8b4', .5); bola(0, 0, 0, .46, r, (1.05, .9, .95)); bola(0, -.4, -.08, .19, liso('#ee8298', .5), (1.15, .6, .85)); [bola(s*.07, -.52, -.08, .035, tinta()) for s in (-1, 1)]; ojos(-.39, .2, .12); [bola(s*.32, -.03, .38, .17, r, (.9, .4, 1.1)) for s in (-1, 1)]
def c_cordero(): w = liso('#fffaf0', .9); R = random.Random(1); bolas([(.42*math.sin(p)*math.cos(t), .1+.34*math.sin(p)*math.sin(t), .08+.42*math.cos(p), .17, (1, 1, 1)) for p, t in [(math.acos(R.uniform(-1, 1)), R.uniform(0, 6.28)) for _ in range(60)]], w); g = liso('#4a3a36', .6); bola(0, -.3, -.08, .28, g, (.85, .7, 1.1)); [bola(s*.36, -.2, .02, .13, g, (1.5, .5, .7)) for s in (-1, 1)]; [(bola(s*.1, -.49, .03, .05, liso('#ffffff', .2)), bola(s*.1, -.53, .03, .025, tinta())) for s in (-1, 1)]
def c_pavo(): R = ['#8a3a14', '#d8862a', '#f3d08a']; [bola(.52*math.sin(a), .22, .52*math.cos(a)-.1, .2, liso(R[k % 3], .6), (.55, .3, 1.35)).__setattr__('rotation_euler', (0, a, 0)) for k, a in enumerate([-1.5+.33*i for i in range(10)])]; bola(0, 0, -.12, .36, liso('#6a2c12', .6)); b = liso('#6fb8d8', .5); bola(0, -.14, .2, .21, b); bola(0, -.38, .17, .09, liso('#f7b52a', .4), (.8, 1.5, .7)); bola(.05, -.36, .02, .08, liso('#e2242e', .4), (.7, .7, 1.5)); ojos(-.32, .09, .26, .035)
def c_conejo(): g = liso('#d9c2a4', .7); bola(0, 0, 0, .4, g, (1, .9, .95)); [(bola(s*.16, .02, .58, .13, g, (.8, .5, 2.6)), bola(s*.16, -.045, .58, .09, liso('#f4a6b0', .6), (.7, .3, 2.6))) for s in (-1, 1)]; ojos(-.35, .15, .08); bola(0, -.38, -.05, .05, liso('#e8788a', .4)); [bola(s*.07, -.34, -.13, .1, liso('#fbf1e2', .7)) for s in (-1, 1)]
def verdes(z, n=10, r=1.15): [hoja_(r*math.cos(b), r*math.sin(b), z, .5, .19, b+.5, .25) for b in [2*math.pi*k/n for k in range(n)]]
def p_cerdo():
    z = plato(-.75, 1.6, rojo()); verdes(z); a = mota('#a8380f', '#e88438', 3, .2, .5, Coat_Weight=.9); g = liso('#ffe9d2', .4, Coat_Weight=.4)
    for k in range(5): h = nuevos(lambda: (caja(0, 0, 0, .3, 1.15, .62, a, .13, 5), caja(0, 0, .25, .28, 1.1, .1, g, .05), curva([(0, -.5, .1), (0, -.85, .28)], .075, blanco()), bola(0, -.9, .3, .1, blanco()))); gira(h, -.15+.05*k, 'Y'); mueve(h, -.8+.36*k, .05, z+.42)
    banderita(c_cerdo, .98, .5, z+.1, .95)
def p_cordero():
    z = plato(-.75, 1.6); verdes(z); a = mota('#8a3a10', '#d88a3a', 2.6, .22, .5, Coat_Weight=.8); g = nuevos(lambda: (fundido([(-.45, 0, 0, .6, (1.1, .95, .9)), (-.1, 0, .04, .5, (1, .95, .9))]+hueso((.1, 0, .05), (.85, 0, .3), .4, .16), a), curva([(.8, 0, .28), (1.2, 0, .42)], .09, blanco()), [bola(1.24, d*.09, .45-d*.04, .13, blanco()) for d in (-1, 1)])); mueve(g, -.1, -.2, z+.55); [curva([(-.7+.3*k, -.75, z+.62), (-.55+.3*k, -.6, z+.95)], .025, verde()) for k in range(3)]; banderita(c_cordero, .85, .6, z+.1)
def p_pavo():
    z = plato(-.8, 1.7, rojo()); verdes(z, 13, 1.25); a = mota('#7a3208', '#d88022', 2.4, .18, .5, Coat_Weight=1); fundido([(0, .0, z+.8, .92, (1.15, .95, .9)), (-.4, 0, z+.95, .68, (1, .95, .85))]+hueso((.35, -.7, z+.6), (1.0, -.62, z+1.15), .42, .2)+hueso((.35, .7, z+.6), (1.0, .62, z+1.15), .42, .2)+hueso((-.55, -.8, z+.8), (.0, -1.0, z+.5), .22, .15)+hueso((-.55, .8, z+.8), (.0, 1.0, z+.5), .22, .15), a); [(curva([(.96, s*.62, z+1.12), (1.25, s*.6, z+1.4)], .1, blanco()), giro([(.17, 0), (.24, .08), (.17, .14)], esmalte('#d0142c'), (1.04, s*.61, z+1.12), 24)) for s in (-1, 1)]; [bola(1.35*math.cos(b), 1.35*math.sin(b), z+.12, .13, piel([(.2, '#ff5a5a'), (.6, '#b8121c')], .12)) for b in (.4, 1.3, 2.3, 3.4, 4.4, 5.5)]; banderita(c_pavo, -.95, .75, z+.5, 1.05)
def p_conejo():
    giro([(0, -.9), (1.0, -.9), (1.25, -.7), (1.3, -.1), (1.22, -.1), (1.12, -.6), (0, -.7)], ceramica('#7a2c10', '#b85a24', '#e09a5a')); toro(0, 0, -.1, 1.26, .06, ceramica('#7a2c10', '#b85a24', '#e09a5a'), (0, 0, 0)); [curva([(s*1.24, -.2, -.25), (s*1.52, -.15, -.22), (s*1.52, .15, -.22), (s*1.24, .2, -.25)], .08, ceramica('#7a2c10', '#b85a24', '#e09a5a')) for s in (-1, 1)]; giro([(0, -.26), (1.2, -.26), (1.15, -.5)], liquido('#b8581a', .08))
    a = mota('#94420f', '#dc9440', 3, .24, .5, Coat_Weight=.8); [fundido(hueso((x-.3*math.cos(t), y-.3*math.sin(t), -.12), (x+.32*math.cos(t), y+.32*math.sin(t), -.05), .3, .19), a) for x, y, t in ((-.45, -.4, .3), (.4, -.45, -.5), (0, .4, 1.2))]; o = M('zan2').fin(Base_Color=srgb('#ff8a1e'), Roughness=.3, Coat_Weight=.4); [cil(x, y, -.14, .15, .14, o, 'Z', .03) for x, y in ((0, -.85), (.75, .1), (-.8, .15), (-.1, -.05))]; [bola(x, y, -.13, .1, liso('#5fb83a', .3)) for x, y in ((.3, -.9), (.55, .5), (-.5, .65), (-.85, -.35), (.15, .0), (.85, -.3))]; banderita(c_conejo, .55, .6, -.35, 1.05)
def p_salmon():
    # rodajas de salmón con su veta blanca
    m = M('salm'); s = m.n('SeparateXYZ', {0: m.pos()}).outputs; f = m.mate('FRACT', m.mate('MULTIPLY', m.mate('ADD', s[0], m.mate('MULTIPLY', m.mate('ABSOLUTE', s[2], 0), .9)), 3.6), 0); c = m.rampa(f, [(.0, '#ffd9c0'), (.12, '#ffb48c'), (.24, '#ff7a3e'), (.9, '#ff6a30')]); c = m.fin(Base_Color=c, Roughness=.2, Coat_Weight=.7, Subsurface_Weight=.12); pi = liso('#a8b4bc', .2, Metallic=.6)
    z = plato(-.8, 1.55); verdes(z, 11)
    for k in range(3): g = nuevos(lambda: (placa_plana([(p[0], p[1]) for p in suave([(-.95, -.35, 0), (-.7, .3, 0), (0, .52, 0), (.7, .3, 0), (.95, -.35, 0), (.4, -.3, 0), (0, -.12, 0), (-.4, -.3, 0)], 6)], .3, c, 0, .07), curva([(x, 0, zz) for x, zz, _ in suave([(-.95, -.35, 0), (-.7, .3, 0), (0, .52, 0), (.7, .3, 0), (.95, -.35, 0)], 8)], .05, pi))); gira(g, -.75, 'X'); mueve(g, -.05, .5-.55*k, z+.55)
    rodaja(.85, -.85, z+.22, .34, liso('#ffe678', .2, Coat_Weight=.8), piel([(.1, '#ffe05a'), (.8, '#f2b81c')]), (.9, 0, .2)); hoja_(-.8, -.9, z+.05, .6, .16, .4, .5)
def pez_plato(espalda, vientre, aleta, z0, n=1, esc=1., plato_=None, raya=None):
    m = M('esc'); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; v = m.n('TexVoronoi', {'Vector': m.pos((1.3, 1, 1)), 'Scale': 11}).outputs[0]; mat = m.fin(Base_Color=m.rampa(m.mate('ADD', m.mate('MULTIPLY', z, .8), .5), [(.2, vientre), (.52, raya or vientre), (.75, espalda)]), Metallic=.45, Roughness=.2, Coat_Weight=.9, Normal=m.bump(v, .4, .02)); return mat
def p_atun():
    mat = pez_plato('#12305c', '#e8eef2', '', 0, raya='#6f93b4'); z = plato(-.95, 1.5, rojo()); g = nuevos(lambda: pez(mat, esmalte('#f2b81c', .2))); [setattr(o, 'scale', Vector((o.scale.x*1.02, o.scale.y*1.25, o.scale.z*1.2))) for o in g]; gira(g, .12, 'Y'); mueve(g, -.05, .3, z+.95)
    r = M('atunrojo'); v = r.ruido(r.pos((1, 6, 6)), 2, 5); r = r.fin(Base_Color=r.rampa(v, [(.35, '#8a0f22'), (.7, '#d23a4a')]), Roughness=.2, Coat_Weight=.6); [caja(-.7+.42*k, -.8, z+.18, .34, .5, .3, r, .06, 4) for k in range(4)]; verdes(z, 7, 1.1)
def p_sardinas():
    # lata abierta con sardinas
    me = liso('#d8dce0', .14, Metallic=.95); la = laca('B1'); q = rr(2.5, 1.7, .5); n = len(q)
    malla('lata', [(x, y, zz) for zz in (-.55, .05) for x, y in q], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n))], la).modifiers.new('s', 'SOLIDIFY').thickness = .06; [curva([(x, y, zz) for x, y in q+q[:2]], .05, me) for zz in (.06, -.55)]; malla('aceite', [(x*.96, y*.95, -.12) for x, y in q], [tuple(range(n))], liquido('#f0b428', .12))
    mat = pez_plato('#2a4a68', '#f2f5f4', '', 0, raya='#a8bccc')
    for k in range(5): y = -.6+.3*k; o = fundido(hueso((-.95, y, -.05), (0, y, .0), .09, .17, 10, (1, .85, 1))+hueso((0, y, .0), (.95, y, -.05), .17, .07, 10, (1, .85, 1)), mat, .03, 5); bola(-.82, y-.09, .03, .035, tinta()); [bola(1.02, y+d*.05, -.03, .09, mat, (1.2, .3, .8)) for d in (-1, 1)]
    g = nuevos(lambda: (cil(0, 0, 0, .28, 1.75, me, 'Y', .03), [cil(0, 0, 0, .3+.0*k, 1.6, la, 'Y', .02) for k in range(1)])); mueve(g, 1.35, 0, .28); toro(-1.05, -.3, .12, .14, .035, me, (.4, 0, 0)); hoja_(-.2, -.95, -.4, .6, .18, -.4, .4)
def p_gambas():
    z = plato(-.85, 1.6, azul()); a = piel([(.15, '#ffc9a0'), (.45, '#ff8a50'), (.85, '#e8481e')], .2, .3, .5, 3); ro = liso('#d8401a', .3, Coat_Weight=.5); verdes(z, 9, 1.2)
    def arco(b, r=.72): return (r*1.12*math.cos(b), 0, r*math.sin(b))
    def f():
        # cuerpo en arco que se afina hacia la cola, con la juntura de cada anillo
        n = 34; B = [2.75-3.35*i/(n-1) for i in range(n)]; R = [.37*(1-.62*(i/(n-1))**1.2) for i in range(n)]; L = [(*arco(b), q, (1, .82, 1)) for b, q in zip(B, R)]
        c = arco(2.75); L += [(c[0]-.1-.13*k, 0, c[2]-.05-.07*k, .33-.065*k, (1, .8, 1)) for k in range(5)]; fundido(L, a, .04, 5)
        for i in range(6, n-2, 4): x = arco(B[i]); toro(x[0], 0, x[2], R[i]*.86, .022, ro, (0, -B[i], 0)).scale = (1.04, .84, 1)
        e = arco(B[-1]); [bola(e[0]-.12, s*.15, e[2]-.16, .2, ro, (.75, .55, 1.25)).__setattr__('rotation_euler', (s*.45, .5, 0)) for s in (-1, 0, 1)]
        h = (c[0]-.42, c[2]-.18); curva([(h[0]+.1, 0, h[1]+.22), (h[0]-.35, 0, h[1]+.28)], .035, ro); [bola(h[0]+.06, s*.2, h[1]+.1, .075, tinta()) for s in (-1, 1)]
        [curva(suave([(h[0]-.05, s*.06, h[1]), (h[0]-.45, s*.25, h[1]+.35), (h[0]-.2, s*.45, h[1]+.95), (h[0]+.35, s*.55, h[1]+1.25)], 8), .02, ro) for s in (-1, 1)]
        for i in range(5): x = arco(2.75-.36*i, .44); [curva(suave([(x[0], s*.12, x[2]), (x[0]*.75-.05, s*.2, x[2]-.22), (x[0]*.7+.02, s*.16, x[2]-.42)], 5), .032, ro) for s in (-1, 1)]
    g = nuevos(f); mueve(g, .15, .15, z+.78); am = piel([(.1, '#ffe05a'), (.8, '#f2b81c')]); [rodaja(x, y, z+.27, .36, liso('#ffe03a', .2, Coat_Weight=.8), am, (.8, 0, q)) for x, y, q in ((-.35, -1.0, .2), (.35, -1.08, -.1))]
def p_mejillones():
    z = plato(-.75, 1.6); n = liso('#17182a', .1, Coat_Weight=1); d = liso('#c8d4ea', .15, Metallic=.4, Coat_Weight=1); c = liso('#ff9a3a', .3, Coat_Weight=.6)
    for k in range(8):
        a = 2*math.pi*k/7 if k < 7 else 0; r = .92 if k < 7 else 0
        def f():
            for s in (-1, 1): h = nuevos(lambda: (bola(0, 0, 0, .46, n, (1.25, .68, .3)), bola(0, 0, .035*-s*-1, .42, d, (1.22, .65, .24)))); gira(h, s*.42, 'Y', (-.55, 0, 0)); mueve(h, 0, 0, -s*.06)
            bola(.1, 0, .04, .24, c, (1.3, .8, .5))
        g = nuevos(f); gira(g, -.5, 'Y'); gira(g, a+math.pi, 'Z'); mueve(g, r*math.cos(a), r*math.sin(a), z+.38+(.35 if k == 7 else 0))
    rodaja(.2, -1.1, z+.35, .34, liso('#ffe678', .2, Coat_Weight=.8), piel([(.1, '#ffe05a'), (.8, '#f2b81c')]), (.7, 0, .2)); [hoja_(-.7+.5*k, -1.0, z+.1, .4, .14, .5*k, .5) for k in range(3)]
def p_pulpo():
    a = piel([(.15, '#ffb0a0'), (.5, '#e85a6a'), (.9, '#a82a5a')], .18, .35, .3); z = -.95; L = [(0, 0, .55, .72, (1, .95, 1.1)), (0, 0, .0, .5, (1.1, 1, .9))]; v = liso('#ffe2d8', .4)
    for k in range(8):
        b = 2*math.pi*k/8+.2; ps = suave([(.25, 0, -.1), (.75, 0, -.5), (1.1, .12, -.78), (1.4, .3, -.7), (1.42, .42, -.42), (1.25, .4, -.34)], 8); m = len(ps)
        for i, p in enumerate(ps): x, y = p[0]*math.cos(b)-p[1]*math.sin(b), p[0]*math.sin(b)+p[1]*math.cos(b); L.append((x, y, p[2], .24*(1-.72*i/m), (1, 1, 1)))
        for i in range(8, m, 6): p = ps[i]; q = p[0]+.02; bola(q*math.cos(b)-(p[1]-.0)*math.sin(b), q*math.sin(b)+p[1]*math.cos(b), p[2]+.2*(1-.72*i/m), .055, v, (1, 1, .5))
    fundido(L, a, .045, 5); [(bola(s*.27, -.62, .45, .17, liso('#ffffff', .1, Coat_Weight=1)), bola(s*.25, -.74, .44, .09, tinta())) for s in (-1, 1)]; [bola(s*.46, -.56, .22, .09, liso('#ff8a9a', .5), (1, .4, .7)) for s in (-1, 1)]; curva([(.13*math.sin(t), -.67, .2-.08*math.cos(t)) for t in [-1.2+.24*i for i in range(11)]], .025, tinta())
# ---- lácteos y granos ----
def vaca(x, y, z, r, mat): [bola(x+a*r, y, z+b*r, r*c, mat, (1.2, .15, 1)) for a, b, c in ((0, 0, .5), (.5, .35, .35), (-.55, -.3, .3))]
def p_leche():
    v = vidrio('#eef8fc', .85); w = liso('#fffdf6', .25, Coat_Weight=.6); g = nuevos(lambda: (giro([(0, -1.35), (.62, -1.35), (.68, -1.25), (.68, .2), (.55, .55), (.36, .85), (.34, 1.2), (.4, 1.25), (.4, 1.35), (.34, 1.35), (.3, 1.2), (.32, .85), (.62, .1), (.62, -1.2), (0, -1.25)], v), lleno([(0, -1.24), (.61, -1.2), (.61, .15), (.48, .5), (.31, .8), (0, .8)], w), giro([(0, 1.3), (.43, 1.3), (.44, 1.5), (.38, 1.56), (0, 1.56)], esmalte('#1f6fd0')), giro([(.69, -.85), (.7, -.85), (.7, -.1), (.69, -.1)], esmalte('#2f8ae0')))); vaca(0, -.71, -.48, .28, w); mueve(g, -.4, .2, 0)
    h = nuevos(lambda: (giro([(0, -1.0), (.42, -1.0), (.5, .1), (.46, .1), (.39, -.93), (0, -.93)], v), lleno([(0, -.92), (.385, -.92), (.44, -.15), (0, -.15)], w))); mueve(h, .75, -.5, -.35)
def p_queso():
    m = M('queso'); a = m.fin(Base_Color=srgb('#ffc22e'), Roughness=.35, Coat_Weight=.4, Subsurface_Weight=.2, Subsurface_Scale=.1); z = plato(-.85, 1.55, madera(0, 1)); n = 26; A = 1.0; pts = [(-1.15, 0)]+[(-1.15+2.3*math.cos(-A/2+A*i/n), 2.3*math.sin(-A/2+A*i/n)) for i in range(n+1)]; k = len(pts)
    o = malla('cuna', [(x, y, zz) for zz in (z, z+.95) for x, y in pts], [tuple(range(k))[::-1], tuple(range(k, 2*k))]+[(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)], a, False)
    for x, y, zz, r in ((-.4, -.42, z+.5, .2), (.25, -.75, z+.3, .16), (.3, -.75, z+.72, .13), (.75, -1.0, z+.5, .19), (.0, .1, z+.98, .2), (.65, -.3, z+.98, .24), (.55, .45, z+.98, .16), (1.1, .15, z+.45, .22), (1.05, -.45, z+.7, .15)):
        C.view_layer.update(); b = bola(x, y, zz, r, a); b.hide_render = True; b.hide_viewport = False; q = o.modifiers.new('h', 'BOOLEAN'); q.operation = 'DIFFERENCE'; q.object = b
    O.object.select_all(action='DESELECT'); C.view_layer.objects.active = o; o.select_set(True)
    for q in [q.name for q in o.modifiers]: O.object.modifier_apply(modifier=q)
    [D.objects.remove(b) for b in list(D.objects) if b.hide_render]; b = o.modifiers.new('b', 'BEVEL'); b.width = .035; b.segments = 3; b.limit_method = 'ANGLE'
    [bola(-.95+.2*i, -.85-.08*(i % 2), z+.13, .15, piel([(.2, '#9a5ac8'), (.8, '#5a1f8a')], .15)) for i in range(4)]; hoja_(-1.0, -.7, z+.1, .5, .2, 2.4, .5)
def p_yogur():
    b = liso('#ffffff', .3, Coat_Weight=.6); giro([(0, -1.0), (.62, -1.0), (.66, -.94), (.9, .55), (.95, .6), (.95, .68), (.86, .68), (.85, .6), (.6, -.9), (0, -.9)], b); q = giro([(.7, -.72), (.715, -.72), (.875, .3), (.86, .3)], esmalte('#e84a7a')); giro([(0, .5), (.84, .5), (.8, .4)], liso('#fff2f4', .3, Subsurface_Weight=.3)); curva([(.62*(1-i/50)*math.cos(i*.32), .62*(1-i/50)*math.sin(i*.32), .52+.35*(i/50)) for i in range(50)], .15, liso('#fff6f6', .3, Subsurface_Weight=.3)); fr = piel([(.15, '#ff8a5a'), (.5, '#e8222c')], .15); [bola(x, y, .72, .2, fr, (1, 1, 1.15)) for x, y in ((-.38, -.35), (.4, -.25))]; [bola(x, y, .7, .13, liso('#3a4aa8', .3)) for x, y in ((0, -.55), (.1, .45), (-.45, .2))]; hoja_(.05, -.1, .85, .4, .14, .6, .6); g = nuevos(lambda: cuchara(1.9)); gira(g, -1.0, 'Y'); mueve(g, .72, .2, .62)
def p_mantequilla():
    a = liso('#ffdc5a', .3, Coat_Weight=.5, Subsurface_Weight=.25, Subsurface_Scale=.1); z = plato(-.65, 1.6, azul()); caja(-.2, .05, z+.42, 1.6, .85, .78, a, .09, 5); [caja(.85+.24*k, .05-.05*k, z+.36-.1*k, .13, .84, .74, a, .05, 4).__setattr__('rotation_euler', (0, .35+.55*k, 0)) for k in range(2)]; pa = liso('#e8f0f4', .2, Metallic=.6); caja(-.72, .05, z+.42, .62, .9, .84, pa, .08, 4); [caja(-.72+.17*k, .05, z+.42, .05, .92, .86, esmalte('#c8102e'), .04) for k in (-1, 0, 1)]
    g = nuevos(lambda: (caja(-.55, 0, 0, .95, .22, .035, liso('#e4e8ec', .1, Metallic=.95), .015), caja(.35, 0, 0, .85, .16, .12, madera(0, 1), .05))); gira(g, .25, 'Z'); mueve(g, .0, -1.1, z+.12); bola(-.6, -1.2, z+.2, .14, a, (1.6, .8, .5))
def p_nata():
    tazon(rojo(), 1.15, .95, -1.0); w = liso('#fffdf8', .35, Subsurface_Weight=.35, Subsurface_Scale=.1); ps = []
    for i in range(190): u = i/190; r = .98*(1-u)**.8; ps.append((r*math.cos(i*.3), r*math.sin(i*.3), -.12+1.25*u, 1-.45*u))
    curva(ps, .22, w); giro([(0, -.05), (.95, -.1), (.5, .5), (0, .95)], w); fr = piel([(.15, '#ff8a5a'), (.5, '#e8222c')], .15); bola(0, 0, 1.28, .24, fr, (1, 1, 1.1)); hoja_(.05, 0, 1.45, .4, .14, .5, .6); hoja_(-.05, 0, 1.45, .4, .14, 3.4, .6); curva([(.9, -.3, .0), (1.35, -.4, 1.25)], .055, oro()); [bola(.9*math.cos(a), .9*math.sin(a), .1, .06, liso(c, .4)) for a, c in ((-1.2, '#e8304a'), (-1.8, '#5fb83a'), (-2.4, '#f0a92c'), (-.7, '#4a8ae0'))]
def saco(tela_, dentro, z=-1.2, h=1.65, r=.82):
    # saco de tela abierto, con el borde vuelto
    m = tela_; o = giro([(0, z), (r*.85, z), (r*1.05, z+.2), (r*1.12, z+.6), (r*1.0, z+h*.8), (r*.95, z+h)], m, n=60); q = giro([(r*.95, z+h), (r*1.05, z+h+.06), (r*1.17, z+h-.04), (r*1.13, z+h-.26), (r*1.07, z+h-.24)], m, n=60)
    for a in (o, q):
        for v in a.data.vertices: t = math.atan2(v.co.y, v.co.x); d = 1+.03*math.sin(t*7+v.co.z*2)+.02*math.sin(t*13); v.co.x *= d; v.co.y *= d
    dentro(z+h-.1, r*.93)
def arpillera(h='#d8b070'): m = M('arpi'); v = m.ruido(m.pos((9, 9, 9)), 9, 2); return m.fin(Base_Color=m.rampa(v, [(.3, h), (.7, '#f0d49c')]), Roughness=.95, Normal=m.bump(v, .5, .02))
def monton(mat, r_, sc, n=420, alto=.5):
    def f(z, r):
        R = random.Random(4); L = []
        for _ in range(n): a = R.uniform(0, 6.28); u = R.random()**.5; L.append((r*u*math.cos(a), r*u*math.sin(a), z+alto*(1-u*u)+R.uniform(-.03, .03), r_, tuple(q*R.uniform(.85, 1.15) for q in sc)))
        giro([(0, z+alto-.03), (r*.5, z+alto*.72), (r, z-.03), (r, z-.2)], mat); bolas(L, mat)
    return f
def escudo(f, y=-.93, z=-.45): cil(0, y, z, .4, .05, papel_(), 'Y', .02); toro(0, y-.02, z, .4, .03, oro()); g = nuevos(f); mueve(g, 0, y-.06, z)
def espiga(): c = oro_vivo(); curva([(0, 0, -.3), (0, 0, .2)], .025, c); [bola(s*.08, 0, -.05+.11*k, .075, c, (.7, .5, 1.2)) for k in range(4) for s in (-1, 1)]; bola(0, 0, .3, .07, c, (.7, .5, 1.3))
def p_harina():
    w = liso('#fffdf8', .95); saco(arpillera('#e8d4a8'), lambda z, r: giro([(0, z+.5), (r*.35, z+.4), (r*.75, z+.12), (r, z-.05), (r, z-.2)], w)); escudo(espiga); R = random.Random(2); giro([(0, -1.0), (.3, -1.06), (.55, -1.2), (0, -1.2)], w, (1.05, -.65, 0)); g = nuevos(lambda: (curva([(-.1, 0, 0), (1.0, 0, 0)], .07, madera(0, 1)), bola(-.35, 0, 0, .3, madera(0, 1), (1.1, .8, .5)), bola(-.35, 0, .1, .26, w, (1, .75, .6)))); gira(g, -.6, 'Y'); mueve(g, .2, -.1, .85)
def p_cereales():
    tazon(azul(), 1.3, .95, -.95); giro([(0, -.22), (1.2, -.22), (1.1, -.4)], liso('#fffdf6', .2, Coat_Weight=.6)); R = random.Random(3); ms = [mota('#c8701c', '#f2b44e', 6, .6), mota('#d8902c', '#ffd06a', 6, .6)]
    for k in range(60): a = R.uniform(0, 6.28); r = 1.05*R.random()**.5; o = toro(r*math.cos(a), r*math.sin(a), -.12+.3*(1-r)+R.uniform(0, .08), .12, .055, ms[k % 2], (R.uniform(-.7, .7), R.uniform(-.7, .7), 0))
    fr = piel([(.15, '#ff8a5a'), (.5, '#e8222c')], .15); [bola(x, y, .22, .18, fr, (1, 1, 1.15)) for x, y in ((-.3, -.5), (.35, -.3))]; [bola(x, y, .17, .12, liso('#3a4aa8', .3)) for x, y in ((0, -.75), (.1, .2), (-.5, .1))]; g = nuevos(lambda: cuchara(2.0)); gira(g, -.8, 'Y'); mueve(g, .62, .3, .3)
# ---- verduras ----
def p_ajo():
    a = M('ajo'); p = a.pos((1, 1, .2)); v = a.ruido(p, 5, 5); a = a.fin(Base_Color=a.rampa(v, [(.35, '#c89ab8'), (.5, '#f6ecec'), (.8, '#fffdf6')]), Roughness=.4, Coat_Weight=.3, Subsurface_Weight=.15)
    def cabeza(e): [bola(.38*math.cos(b)*e, .38*math.sin(b)*e, -.1*e, .52*e, a, (.95, .95, 1.12)) for b in [2*math.pi*k/7 for k in range(7)]]; giro([(.5*e, .25*e), (.26*e, .5*e), (.14*e, .75*e), (.12*e, 1.15*e), (0, 1.18*e)], a); [curva([(.07*math.cos(b), .07*math.sin(b), -.62*e), (.17*math.cos(b), .17*math.sin(b), -.78*e)], .02, liso('#c8a878', .8)) for b in [2*math.pi*k/9 for k in range(9)]]
    g = nuevos(lambda: cabeza(1.15)); mueve(g, -.3, .2, 0)
    for x, y, t in ((.95, -.4, .5), (.5, -.95, -.6), (1.25, .15, 1.6)): h = nuevos(lambda: bola(0, 0, 0, .3, a, (.75, .7, 1.4))); gira(h, 1.3, 'Y'); gira(h, t, 'Z'); mueve(h, x, y, -.55)
def p_pimiento():
    def pim(cs): 
        m = piel(cs, .1, .25, .2); o = giro([(0, .62), (.3, .72), (.62, .74), (.86, .5), (.88, .1), (.76, -.5), (.55, -.95), (.25, -1.05), (0, -.98)], m, n=80)
        for v in o.data.vertices: t = math.atan2(v.co.y, v.co.x); d = 1+.13*math.cos(4*t)*(.4+.6*min(1, abs(v.co.z-.6)+.2)); v.co.x *= d; v.co.y *= d
        curva(suave([(0, 0, .6), (0, 0, .85), (.12, 0, 1.05), (.24, 0, 1.12)], 6), .1, liso('#3f8a2c', .5)); giro([(.0, .7), (.3, .72), (.26, .66)], liso('#3f8a2c', .5))
    g = nuevos(lambda: pim([(.2, '#ff4a2a'), (.6, '#d8141c'), (.9, '#a80a18')])); gira(g, -.12, 'Y'); mueve(g, -.45, .1, 0); h = nuevos(lambda: pim([(.2, '#a8d83a'), (.6, '#3f9a24'), (.9, '#1f6a18')])); [setattr(o, 'scale', o.scale*.8) or setattr(o, 'location', o.location*.8) for o in h]; gira(h, .35, 'Y'); mueve(h, .78, -.45, -.22)
def p_pepino():
    m = M('pep'); v = m.ruido(m.pos((.4, 5, 5)), 2.4, 4); b = m.n('TexVoronoi', {'Vector': m.pos(), 'Scale': 7}).outputs[0]; a = m.fin(Base_Color=m.rampa(v, [(.35, '#0f4a18'), (.55, '#2f8a28'), (.75, '#7ac04a')]), Roughness=.25, Coat_Weight=.5, Normal=m.bump(m.rampa(b, [(.1, 1.), (.25, 0.)]), .5, .03)); f = liso('#d8f0a4', .2, Coat_Weight=.6, Subsurface_Weight=.2)
    g = nuevos(lambda: fundido(hueso((-1.25, 0, -.1), (-.3, 0, .05), .36, .44)+hueso((-.3, 0, .05), (.65, 0, .0), .44, .42), a, .04, 4)); mueve(g, -.1, .35, -.1); cil(.98, .35, -.1, .36, .04, f, 'X', .01); s = liso('#f4fbd0', .3)
    for x, y, t in ((.35, -.7, .15), (.8, -.55, .5), (-.15, -.75, -.1)): h = nuevos(lambda: (cil(0, 0, 0, .42, .12, a, 'Y', .03), cil(0, -.01, 0, .37, .14, f, 'Y', .01), [bola(.2*math.cos(b_), -.085, .2*math.sin(b_), .05, s, (.6, .3, 1.2)).__setattr__('rotation_euler', (0, -b_+1.57, 0)) for b_ in [2*math.pi*k/8 for k in range(8)]])); gira(h, -.45, 'X'); gira(h, t, 'Z'); mueve(h, x, y, -.22)
def p_brocoli():
    a = M('bro'); v = a.ruido(a.pos(), 16, 5); a = a.fin(Base_Color=a.rampa(v, [(.35, '#0f5a1c'), (.6, '#3fa032'), (.8, '#7ac850')]), Roughness=.7, Normal=a.bump(v, .8, .05)); t = piel([(.2, '#d8f0a0'), (.8, '#8fc858')], .4); R = random.Random(5); fundido(hueso((0, 0, -1.35), (0, 0, -.3), .36, .42)+[q for b in [2*math.pi*k/5 for k in range(5)] for q in hueso((0, 0, -.5), (.62*math.cos(b), .62*math.sin(b), .1), .24, .2)], t, .05, 5)
    for cx, cy, cz, r in [(0, 0, .62, .6)]+[(.72*math.cos(b), .72*math.sin(b), .25, .48) for b in [2*math.pi*k/6 for k in range(6)]]: bolas([(cx+r*.8*math.sin(p)*math.cos(q), cy+r*.8*math.sin(p)*math.sin(q), cz+r*.75*math.cos(p), .15, (1, 1, 1)) for p, q in [(math.acos(R.uniform(-.35, 1)), R.uniform(0, 6.28)) for _ in range(60)]], a); bola(cx, cy, cz, r*.8, a)
def p_espinacas():
    t = liso('#a8d86a', .4); R = random.Random(2); toro(0, 0, -.55, .3, .07, esmalte('#c8102e'), (0, 0, 0))
    for k in range(15):
        b = 2*math.pi*k/15*2.4; inc = .55+.75*(1-k/15); L = R.uniform(.8, 1.0); r0 = .16; x, y = r0*math.cos(b), r0*math.sin(b); q = (.55*math.cos(b)*(1.6-inc), .55*math.sin(b)*(1.6-inc)); curva(suave([(x*1.4, y*1.4, -1.2), (x, y, -.55), (x+q[0]*.5, y+q[1]*.5, .1)], 6), .05, t); hoja_(x+q[0]*.45, y+q[1]*.45, .02, L, .56, b, min(1.25, inc+.25), verde(), .3)
def p_patata():
    a = mota('#a8742e', '#e2b464', 4, .75, .5); f = lambda x, y, z, s, sd: fundido([(x, y, z, .6*s, (1.3, .95, .85)), (x+.35*s, y+.05, z+.08, .5*s, (1.1, .95, .9)), (x-.3*s, y-.05, z-.04, .48*s, (1, 1, .9))], a, .045, 9); f(-.45, .3, -.2, 1.1, 1); f(.75, .1, -.35, .85, 2); f(.1, -.7, -.45, .75, 3); [bola(x, y, z, .04, liso('#7a4a1c', .8), (1.4, .6, .7)) for x, y, z in ((-.7, -.27, -.05), (-.2, -.3, .0), (.75, -.33, -.25), (.95, -.3, -.4), (.0, -1.1, -.4), (.3, -1.06, -.5))]; [hoja_(.55, -.55, -.75, .45, .14, .3+.7*k, .4) for k in range(2)]
# ---- frutas ----
def p_melon():
    m = M('mel'); v = m.n('TexVoronoi', {'Vector': m.pos(), 'Scale': 5}, feature='DISTANCE_TO_EDGE').outputs[0]; a = m.fin(Base_Color=m.rampa(v, [(.0, '#f4e8b8'), (.06, '#e8d890'), (.1, '#8fae4a')]), Roughness=.6, Normal=m.bump(m.rampa(v, [(.0, 1.), (.08, 0.)]), .6, .03)); g = nuevos(lambda: bola(0, 0, 0, .98, a, (1.15, 1, 1))); mueve(g, -.4, .35, .0); curva([(-.4, .35, .95), (-.35, .35, 1.2), (-.2, .35, 1.28)], .07, liso('#7a8a3a', .7)); f = liso('#ffb04a', .2, Coat_Weight=.6, Subsurface_Weight=.2); c = liso('#d8e89a', .3)
    def taj():
        A = [(-math.pi*.0+math.pi*i/20) for i in range(21)]; placa_plana([(1.0*math.cos(t), -1.0*math.sin(t)+.35) for t in A], .5, a, 0, .03); placa_plana([(.94*math.cos(t), -.94*math.sin(t)+.36) for t in A], .52, c, 0, .02); placa_plana([(.86*math.cos(t), -.84*math.sin(t)+.375) for t in A], .54, f, 0, .02); [bola(-.45+.15*k, -.27, .2-.12*math.sin(math.pi*k/6), .05, liso('#f8eac0', .4), (.7, .5, 1.3)) for k in range(7)]
    g = nuevos(taj); gira(g, -.2, 'X'); mueve(g, .4, -.75, -.4)
def p_pina():
    m = mota('#c8741a', '#f2b838', 5, .45, .5); o = giro([(0, -1.2), (.45, -1.18), (.72, -.85), (.82, -.3), (.76, .2), (.55, .55), (.3, .68), (0, .7)], m); L = []
    for j in range(9):
        z = -1.02+.19*j; r = .83*math.sqrt(max(.05, 1-((z+.28)/1.02)**2)); n = max(6, round(13*r/.8))
        for k in range(n): a = 2*math.pi*(k+(j % 2)*.5)/n; L.append((r*math.cos(a), r*math.sin(a), z, .135, (1, 1, 1.05)))
    bolas(L, m); bolas([(x*1.12, y*1.12, z, .035, (1, 1, 1)) for x, y, z, r, s in L], liso('#6a3a10', .7))
    for j in range(5): [hoja_(.12*math.cos(b), .12*math.sin(b), .6+.08*j, 1.0-.08*j, .12, b, .55+.2*j, None, .35) for b in [2*math.pi*k/8+j*.4 for k in range(8)]]
def p_pera():
    a = piel([(.15, '#e8d040'), (.5, '#a8c838'), (.9, '#5f9a24')], .28, .3, .5); g = nuevos(lambda: (giro([(0, -.95), (.45, -.92), (.85, -.6), (.92, -.2), (.7, .3), (.44, .7), (.34, 1.0), (.2, 1.15), (0, 1.14)], a), curva(suave([(0, 0, 1.1), (.03, 0, 1.35), (.14, 0, 1.55)], 6), .05, liso('#5a3416', .7)), hoja_(.05, 0, 1.3, .65, .2, -.3, .5))); gira(g, -.1, 'Y'); mueve(g, -.35, .15, 0); h = nuevos(lambda: (placa_plana([(x*.8, z*.8) for x, z in [(p[0], p[1]) for p in suave([(0, -.95, 0), (.75, -.7, 0), (.88, -.15, 0), (.5, .55, 0), (.25, 1.08, 0), (0, 1.12, 0), (-.25, 1.08, 0), (-.5, .55, 0), (-.88, -.15, 0), (-.75, -.7, 0)], 5)]], .3, a, .06, .1), placa_plana([(x*.74, z*.76) for x, z in [(p[0], p[1]) for p in suave([(0, -.95, 0), (.75, -.7, 0), (.88, -.15, 0), (.5, .55, 0), (.25, 1.08, 0), (0, 1.12, 0), (-.25, 1.08, 0), (-.5, .55, 0), (-.88, -.15, 0), (-.75, -.7, 0)], 5)]], .08, liso('#fdf6d8', .25, Coat_Weight=.4), -.09, .02), [bola(s*.08, -.15, -.2, .06, liso('#4a2410', .3), (.7, .5, 1.4)) for s in (-1, 1)])); gira(h, -.25, 'X'); gira(h, .3, 'Y'); mueve(h, .75, -.65, -.25)
def p_cereza():
    a = piel([(.15, '#ff3a3a'), (.5, '#c80f22'), (.9, '#8a0818')], .06, .3, .2); [(giro([(0, .42), (.2, .5), (.48, .42), (.62, .05), (.48, -.4), (.2, -.56), (0, -.55)], a, (x, y, z)), curva(suave([(x, y, z+.42), (x*.75, y*.5, z+1.1), (.1, 0, 1.5)], 8), .04, liso('#4f8a2c', .5))) for x, y, z in ((-.62, -.1, -.5), (.68, .1, -.35))]; hoja_(.1, 0, 1.48, 1.0, .3, .25, .2); hoja_(.1, 0, 1.48, .8, .26, 2.9, .3); bola(.1, 0, 1.5, .09, liso('#5a3416', .6))
def p_limon():
    a = piel([(.1, '#ffe21e'), (.5, '#ffc400'), (.9, '#e89a00')], .42, .3, .3, 5); m = a; g = nuevos(lambda: giro([(0, -1.12), (.1, -1.1), (.18, -.95), (.5, -.75), (.76, -.3), (.78, .2), (.55, .7), (.22, .92), (.12, 1.05), (0, 1.07)], a)); gira(g, 1.15, 'Y'); mueve(g, -.25, .35, .05); hoja_(.7, .35, .5, .75, .24, .3, .5); rodaja(-.35, -.6, -.35, .62, liso('#ffe03a', .15, Coat_Weight=.9), a, (-.3, 0, .2), 9); rodaja(.75, -.55, -.42, .52, liso('#ffe03a', .15, Coat_Weight=.9), a, (-.35, 0, -.4), 9)
# ---- legumbres ----
def p_lentejas(): saco(arpillera(), monton(mota('#5a3414', '#a86c34', 12, .5), .085, (1.2, 1.2, .5), 700)); escudo(lambda: [bola(x, 0, z, .12, liso('#8a5426', .4), (1.1, .4, .8)) for x, z in ((0, .14), (-.14, -.06), (.14, -.06), (0, -.22))]); [bola(x, y, -1.14, .09, liso('#8a5426', .4), (1.2, 1.2, .5)) for x, y in ((1.0, -.6), (1.15, -.35), (.8, -.85), (1.2, -.7))]
def p_garbanzos(): a = mota('#d8a04a', '#f6d690', 9, .5); saco(arpillera('#c89a5a'), monton(a, .13, (1, 1, 1), 330)); escudo(lambda: [bola(x, 0, z, .13, liso('#ecc06a', .4), (1, .5, 1)) for x, z in ((0, .13), (-.14, -.1), (.14, -.1))]); [bola(x, y, -1.1, .13, a) for x, y in ((1.0, -.6), (1.2, -.3), (.75, -.9), (1.3, -.7))]
def p_legumbres():
    z = plato(-.95, 1.7, madera(0, 1)); cs = ((liso('#8a1424', .2, Coat_Weight=.5), (1.5, .85, .85)), (mota('#d8a04a', '#f6d690', 9, .5), (1, 1, 1)), (liso('#5fae3a', .3, Coat_Weight=.4), (1, 1, 1)))
    for k, (m, sc) in enumerate(cs):
        b = 2*math.pi*k/3-1.57; def_ = (.78*math.cos(b), .78*math.sin(b)); g = nuevos(lambda: (tazon([rojo, azul, blanco][k](), .72, .62, z), monton(m, .11, sc, 170, .28)(z+.52, .64))); mueve(g, *def_, 0)
# ---- bebidas ----
def cafe_(liq, dibujo=None, mat=None, bol=1.05): giro([(0, -.78), (.7, -.78), (.8, -.7), (1.38, -.56), (1.42, -.5), (1.34, -.5), (.8, -.6), (0, -.62)], mat or blanco()); toro(0, 0, -.5, 1.38, .03, oro(), (0, 0, 0)); taza(0, 0, .02, bol, liq, mat or blanco()); dibujo and dibujo()
def p_cafeconleche():
    def d(): cr = liso('#fff3dc', .35); g = nuevos(lambda: [curva(suave([(-.42+.09*k, .22-.12*k, 0), (0, -.06-.12*k, 0), (.42-.09*k, .22-.12*k, 0)], 7), .05, cr) for k in range(4)]+[curva([(0, .3, 0), (0, -.55, 0)], .022, cr)]); mueve(g, 0, .05, .455)
    cafe_(liquido('#b8773c', .06), d, azul()); mueve(nuevos(lambda: giro([(0, -.5), (.26, -.5), (.32, -.2), (.24, .1), (.28, .22), (.24, .22), (0, .1)], blanco())), 1.05, -.75, -.1)
def p_cafesolo():
    mueve(nuevos(lambda: cafe_(liquido('#2a0f05', .01), None, rojo(), .82)), 0, 0, 0); curva([(.5*math.cos(t), .5*math.sin(t), .345) for t in [2*math.pi*k/40 for k in range(41)]], .035, liso('#c8843a', .4)); gr = mota('#2c1208', '#5a2c14', 5, .3, .5, Coat_Weight=.6); [bola(x, y, -.42, .17, gr, (1.3, .9, .7)) for x, y in ((-1.0, -.5), (-.75, -.82), (.9, -.75))]; caja(.45, -1.05, -.42, .24, .24, .24, liso('#ffffff', .5), .03); caja(.72, -.95, -.42, .24, .24, .24, liso('#ffffff', .5), .03)
def te_(liq, hojas_=None, mat=None):
    v = vidrio('#eef8f6', .88); giro([(0, -.85), (.5, -.85), (.58, -.78), (.8, -.3), (.86, .5), (.81, .5), (.75, -.28), (.52, -.72), (0, -.74)], v); lleno([(0, -.73), (.51, -.71), (.735, -.28), (.78, .25), (0, .25)], liq); toro(0, 0, .5, .835, .03, oro(), (0, 0, 0)); giro([(0, -1.0), (.9, -1.0), (1.2, -.88), (1.24, -.82), (1.15, -.82), (.85, -.9), (0, -.9)], mat or madera(1, 2)); hojas_ and hojas_()
def p_teverde(): te_(liquido('#a8d02c', .2), lambda: (hoja_(-.1, 0, .27, .55, .18, .5, .1), hoja_(-.1, 0, .27, .5, .16, 3.6, .1), hoja_(1.0, -.7, -.85, .7, .2, .5, .3), hoja_(1.0, -.7, -.85, .6, .18, -.6, .3), hoja_(-1.1, -.6, -.85, .6, .18, 2.8, .3)))
def p_tenegro(): te_(liquido('#8a2408', .1), lambda: (rodaja(.72, -.15, .65, .42, liso('#ffee7a', .15, Coat_Weight=.9), piel([(.1, '#ffe05a'), (.8, '#f2b81c')]), (0, .1, .3)), [bola(x, y, -.8, .09, liso('#2a120a', .7), (2, .6, .5)) for x, y in ((-1.0, -.7), (-.8, -.9), (1.0, -.7), (.85, -.95))]), rojo())
def margarita(x, y, z, e, inc=0): w = liso('#ffffff', .5); g = nuevos(lambda: ([bola(.24*e*math.cos(b), .24*e*math.sin(b), 0, .15*e, w, (1.3, .6, .25)).__setattr__('rotation_euler', (0, 0, b)) for b in [2*math.pi*k/10 for k in range(10)]], bola(0, 0, .03*e, .14*e, liso('#ffc21e', .6), (1, 1, .8)))); gira(g, inc, 'X'); mueve(g, x, y, z)
def p_manzanilla(): te_(liquido('#ffd23a', .22), lambda: (margarita(-.2, -.15, .3, 1.1), margarita(.35, .2, .3, .85), margarita(1.05, -.75, -.68, 1.2, .6), margarita(-1.0, -.8, -.7, 1.1, .6), hoja_(1.1, -.5, -.85, .5, .14, .6, .3)), azul())
def p_chocolate(): cafe_(liquido('#4a1c08', .02), lambda: ([bola(x, y, .5, .17, liso(c, .6), (1, 1, .75)) for x, y, c in ((-.2, -.15, '#ffffff'), (.22, .1, '#ffc4d4'), (-.05, .35, '#ffffff'), (.3, -.3, '#ffffff'))], [caja(-.95+.27*i, -.95+.27*j, -.42, .25, .25, .13, liso('#5a2410', .25, Coat_Weight=.5), .03) for i in range(2) for j in range(2)], curva([(.9, -.55, -.45), (1.35, -.25, -.4)], .08, mota('#8a4a1c', '#c07a3a', 6))), rojo())
def botella_agua(gas):
    v = vidrio('#bfe8f8' if not gas else '#a8e4c8', .8); giro([(0, -1.4), (.5, -1.4), (.56, -1.32), (.56, .3), (.5, .55), (.24, .95), (.2, 1.35), (.16, 1.35), (.2, .95), (.5, .3), (.5, -1.3), (0, -1.32)], v); lleno([(0, -1.31), (.49, -1.3), (.49, .3), (.42, .5), (0, .5)], agua_('#7fd4f2' if not gas else '#8fe8c8')); giro([(0, 1.3), (.25, 1.3), (.25, 1.55), (0, 1.57)], esmalte('#1f6fd0' if not gas else '#1f9a58')); giro([(.565, -.7), (.575, -.7), (.575, .05), (.565, .05)], esmalte('#ffffff'))
def p_aguasingas(): g = nuevos(lambda: botella_agua(False)); a = esmalte('#2f8ae0'); g += nuevos(lambda: giro([(0, .28), (.05, .16), (.17, -.05), (.2, -.17), (.14, -.29), (0, -.33)], a, (0, 0, 0))); g[-1].scale = (1, .3, 1); g[-1].location = (0, -.58, -.33); mueve(g, -.45, .25, 0); h = nuevos(lambda: vaso_(agua_('#7fd4f2'), .75, .6, .7)); mueve(h, .75, -.45, -.55)
def p_aguacongas():
    g = nuevos(lambda: botella_agua(True)); b = esmalte('#1f9a58'); g += nuevos(lambda: [toro(x, -.59, z, r, .03, b) for x, z, r in ((-.12, -.42, .13), (.14, -.3, .1), (0, -.12, .07))]); mueve(g, -.45, .25, 0); h = nuevos(lambda: vaso_(agua_('#8fe8c8'), .75, .6, .7)); R = random.Random(3); w = liso('#ffffff', .1, Emission_Color=srgb('#ffffff'), Emission_Strength=.5); h += nuevos(lambda: bolas([(.5*math.cos(a), .5*math.sin(a), R.uniform(-.55, .5), R.uniform(.03, .065), (1, 1, 1)) for a in [R.uniform(3.4, 6.0) for _ in range(34)]]+[(R.uniform(-.35, .35), R.uniform(-.4, .1), .55+R.uniform(0, .5), R.uniform(.04, .07), (1, 1, 1)) for _ in range(9)], w)); mueve(h, .75, -.45, -.55)
def p_zumonaranja(): g = nuevos(lambda: vaso_(liquido('#ff8c00', .2), 1.0, .7, .78)); mueve(g, -.4, .15, 0); n = piel([(.2, '#ffa02a'), (.8, '#f0780c')], .35, .3, .3, 6); bola(.85, -.35, -.5, .55, n); rodaja(.1, -.95, -.6, .45, liso('#ffa52c', .15, Coat_Weight=1), n, (-.3, 0, .1)); hoja_(.85, -.35, .02, .5, .18, .4, .4); curva([(-.4, .15, -.3), (-.65, .2, 1.75)], .06, esmalte('#ffffff'))
def p_zumomanzana(): g = nuevos(lambda: vaso_(liquido('#f0c030', .2), 1.0, .7, .78)); mueve(g, -.4, .15, 0); a = piel([(.2, '#ff5a3a'), (.6, '#d3151f')], .1); h = nuevos(lambda: (giro([(0, .38), (.15, .5), (.42, .5), (.62, .2), (.56, -.25), (.32, -.52), (0, -.48)], a), curva([(0, 0, .4), (.05, 0, .72)], .04, liso('#5a3416', .7)), hoja_(.03, 0, .6, .42, .15, .2, .5))); mueve(h, .85, -.4, -.5); curva([(-.4, .15, -.3), (-.65, .2, 1.75)], .06, esmalte('#5fb83a'))
def lata(c, x=0, y=0): me = liso('#dfe4e8', .14, Metallic=.95); giro([(0, -1.05), (.5, -1.05), (.62, -.92), (.62, .75), (.5, .92), (0, .92)], esmalte(c, .1), (x, y, 0)); toro(x, y, .92, .5, .04, me, (0, 0, 0)); cil(x, y, .92, .47, .03, me, 'Z'); toro(x, y-.12, .96, .12, .03, me, (0, 0, 0)); toro(x, y, -1.03, .5, .04, me, (0, 0, 0))
def p_refresco():
    g = nuevos(lambda: lata('#ff8a14')); w = liso('#ffffff', .3); g += nuevos(lambda: [bola(a, -.6, b, .16*c, w, (1, .3, 1)) for a, b, c in ((-.15, .1, 1.3), (.18, -.15, 1), (-.05, -.42, .7), (.15, .32, .6))]); mueve(g, -.55, .2, 0); h = nuevos(lambda: vaso_(liquido('#ff9a1e', .2), .9, .62, .72)); mueve(h, .65, -.35, -.2); [cubo_hielo(.55+.25*k, -.45+.2*k, .52, .3, .5+k) for k in range(2)]; curva([(.6, -.3, -.4), (.95, -.3, 1.35)], .055, esmalte('#c8102e'))
def p_cola():
    # refresco de cola, sin marca
    g = nuevos(lambda: lata('#c8101e')); w = liso('#ffffff', .3); g += nuevos(lambda: curva(suave([(-.5, -.42, -.1), (-.2, -.62, .16), (.15, -.64, -.12), (.5, -.42, .12)], 8), .075, w)); mueve(g, -.55, .2, 0); h = nuevos(lambda: vaso_(liquido('#3a1206', .02), .9, .62, .72)); mueve(h, .65, -.35, -.2); [cubo_hielo(.5+.27*k, -.45+.2*k, .5, .32, .5+k) for k in range(2)]; R = random.Random(2); bolas([(.65+.45*math.cos(a), -.35+.45*math.sin(a), .46+R.uniform(0, .06), .06, (1, 1, 1)) for a in [2*math.pi*k/26 for k in range(26)]], liso('#d8a878', .4))
def vino_(c, bot_, cap, fr):
    vi = liquido(c, .12); v = vidrio()
    def copa(): giro([(0, -1.5), (.6, -1.5), (.62, -1.46), (.12, -1.38), (.06, -1.2), (.06, -.55), (.14, -.42), (.55, -.12), (.74, .4), (.62, 1.02), (.585, 1.02), (.69, .4), (.5, -.08), (0, -.32)], v); lleno([(0, -.32), (.3, -.24), (.52, -.05), (.7, .36), (0, .36)], vi); [toro(0, 0, z, r, .028, oro(), (0, 0, 0)) for z, r in ((1.02, .6), (-1.47, .6))]
    def bot(): giro([(0, -1.5), (.5, -1.5), (.56, -1.42), (.56, .25), (.48, .55), (.22, .85), (.19, 1.0), (.19, 1.6), (.23, 1.62), (.23, 1.74), (0, 1.74)], bot_); giro([(.2, 1.05), (.215, 1.05), (.225, 1.76), (0, 1.78)], cap); giro([(.565, -1.0), (.578, -1.0), (.578, .0), (.565, .0)], papel_()); [bola(a*.11, -.58, -.38-.12*b, .075, fr, (1, .5, 1)) for b, l in enumerate(((-1.5, -.5, .5, 1.5), (-1, 0, 1), (-.5, .5), (0,))) for a in l]
    mueve(nuevos(bot), -.5, .4, 0); mueve(nuevos(copa), .55, -.35, 0)
def p_vinotinto(): vino_('#7a0420', esmalte('#12281a', .08), rojo(), liso('#6a1a5a', .3))
def p_vinoblanco(): vino_('#f0d85a', esmalte('#a8b83a', .08), oro(), liso('#a8c83a', .3))
def p_vinorosado(): vino_('#ff7a8a', esmalte('#f08a94', .08), esmalte('#ffffff'), liso('#e8506a', .3))
def p_cava():
    v = vidrio('#fff8e0', .88); li = liquido('#ffd860', .25); w = liso('#fffbe8', .1, Emission_Color=srgb('#fff6d0'), Emission_Strength=.6); R = random.Random(4)
    def flauta(): giro([(0, -1.5), (.5, -1.5), (.52, -1.46), (.08, -1.38), (.05, -1.2), (.05, -.6), (.2, -.35), (.36, .2), (.36, 1.1), (.325, 1.1), (.325, .2), (.15, -.3), (0, -.42)], v); lleno([(0, -.4), (.14, -.3), (.315, .2), (.32, .75), (0, .75)], li); toro(0, 0, 1.1, .343, .025, oro(), (0, 0, 0)); toro(0, 0, -1.47, .5, .03, oro(), (0, 0, 0)); bolas([(R.uniform(-.2, .2), -.27+R.uniform(0, .1), R.uniform(-.1, .75), R.uniform(.02, .045), (1, 1, 1)) for _ in range(26)]+[(.28*math.cos(a), .28*math.sin(a), .78, .05, (1, 1, 1)) for a in [2*math.pi*k/16 for k in range(16)]], w)
    b = nuevos(lambda: (giro([(0, -1.5), (.52, -1.5), (.6, -1.4), (.6, .0), (.5, .4), (.24, .8), (.2, 1.0), (.2, 1.3), (0, 1.3)], esmalte('#0f3a22', .08)), giro([(.42, .5), (.26, .82), (.23, 1.0), (.26, 1.42), (.2, 1.62), (0, 1.66)], oro()), giro([(.605, -.95), (.618, -.95), (.618, -.1), (.605, -.1)], papel_()), bola(0, -.62, -.5, .2, oro(), (1, .3, 1)))); mueve(b, -.65, .4, 0); mueve(nuevos(flauta), .3, -.45, 0); mueve(nuevos(flauta), 1.0, -.05, 0)
