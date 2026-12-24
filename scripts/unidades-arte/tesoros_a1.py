# Tesoros de A1
from formas import *
def globo_texto(t, x, y, z, w, h, mat, l, cola):
    pts = rr(w, h, h*.42, 0, 0, 12); i = min(range(len(pts)), key=lambda k: (pts[k][0]-cola*w*.22)**2+(pts[k][1]+h/2)**2); pts = [p for p in pts if not (abs(p[0]-cola*w*.24) < .19 and p[1] < -h*.45)]
    j = max(range(len(pts)), key=lambda k: math.hypot(pts[k][0]-pts[(k+1) % len(pts)][0], pts[k][1]-pts[(k+1) % len(pts)][1]) if pts[k][1] < 0 and pts[(k+1) % len(pts)][1] < 0 else -1); a, b = pts[j], pts[(j+1) % len(pts)]
    pun = (cola*w*.40, -h*.5-.40); q0, q1 = (cola*w*.24-.17, -h/2), (cola*w*.24+.17, -h/2); pts = pts[:j+1]+[q0, pun, q1]+pts[j+1:]
    g = nuevos(lambda: (placa_plana(pts, .46, mat, 0, .13), borde([(p[0]*1.0, p[1]*1.0) for p in pts], -.12, .05, l), borde(pts, .12, .05, l), texto(t, 0, -.26, .0, h*.86, oro_vivo(), .05, .02, w*.86))); return mueve(g, x, y, z)
def p_dialogos():
    l = oro(); globo_texto('¡Adiós!', .38, .42, .66, 2.35, 1.2, rojo(), l, 1); globo_texto('¡Hola!', -.38, -.25, -.55, 2.35, 1.25, jade(), l, -1)
def p_regalo():
    l, r = oro(), rojo(); caja(0, 0, -.45, 1.9, 1.9, 1.5, r, .07, 5); caja(0, 0, .42, 2.08, 2.08, .36, r, .06, 5); s = seda('#c67a00')
    for a in (0, 1): g = nuevos(lambda: (caja(0, 0, -.45, .36, 1.94, 1.5, s, .015), caja(0, 0, .42, .36, 2.12, .39, s, .02))); gira(g, a*math.pi/2)
    for k, e in ((1, 1), (-1, 1)):
        cinta([(k*(.92*math.sin(math.pi*u)*(1-.25*u)), -.05, .66+.95*math.sin(math.pi*u*.98)*(u**.7)*1.0+.05) for u in [i/30 for i in range(31)]], .38, s, (0, 1, .05), .05)
        cinta(suave([(0, -.1, .66), (k*.35, -.3, .74), (k*.62, -.62, .67), (k*.78, -.98, .64)], 8), .3, s, (1, k*.5, 0), .04)
    bola(0, -.05, .76, .19, jade(), (1.1, 1, .85))
def busto(x, y, z, e, mat, pelo=None):
    bola(x, y, z+.34*e, .25*e, mat, (1, .7, 1.12)); g = nuevos(lambda: placa_plana([(-.46*e, -.28*e)]+arco(0, -.10*e, .46*e, math.pi, 0, 24, .24*e)+[(.46*e, -.28*e)], .22*e, mat, 0, .06*e)); mueve(g, x, y, z)
    if pelo: bola(x, y+.03*e, z+.43*e, .27*e, pelo, (1, .72, .92))
def p_credencial():
    l = oro(); placa_plana(rr(1.75, 2.15, .2, 0, -.45), .18, blanco(), 0, .06); borde(rr(1.75, 2.15, .2, 0, -.45), 0, .06, l); placa_plana(rr(1.5, .36, .08, 0, .38), .08, laca('B1'), -.1, .02); placa_plana(rr(.44, .11, .05, 0, .39), .1, tinta(), -.12, .01)
    placa_plana(rr(1.08, .98, .1, 0, -.42), .06, laca('A2'), -.1, .02); busto(0, -.16, -.54, .82, l)
    for z, w in ((-1.1, 1.1), (-1.29, .74)): caja(0, -.1, z, w, .05, .09, laca('B1'), .03)
    s = seda(); [cinta(suave([(0, -.02*k, .74), (k*.25, 0, 1.05), (k*.62, .05, 1.55), (k*.55, .1, 2.0), (0, .12, 2.18)], 8), .2, s, (.25, 1, 0), .04) for k in (1, -1)]; caja(0, -.02, .78, .26, .16, .22, l, .04); toro(0, -.04, .60, .13, .04, l)
def p_cien():
    l = oro(); o = texto('100', 0, 0, .1, 2.6, l, .30, .05); o.scale = (.80, 1.25, 1); o = texto('100', 0, -.45, .1, 2.6, esmalte('#c4201a'), .012, .004); o.data.offset = -.045; o.scale = (.80, 1.25, 1); caja(0, 0, -1.16, 3.1, 1.1, .24, ebano(), .05, 5); caja(0, 0, -1.02, 2.95, .95, .06, l, .02); [bola(x, -.56, -1.16, .08, jade()) for x in (-1.2, -.6, 0, .6, 1.2)]
def p_casco():
    a, l = esmalte('#e08a00', .16), oro(); vs, fs, n, m = [], [], 72, 20
    for j in range(m+1):
        t = j/m*math.pi/2
        for i in range(n): u = 2*math.pi*i/n; c = math.cos(u); vs.append((1.12*c*math.cos(t), 1.36*math.sin(u)*math.cos(t), 1.12*math.sin(t)+.07*max(0, math.cos(3.2*math.asin(max(-1, min(1, c*math.cos(t)))))) if abs(c*math.cos(t)) < .42 else 1.12*math.sin(t)))
    for j in range(m): fs += [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for i in range(n)]
    g = nuevos(lambda: (malla('casco', vs, fs, a), giro([(1.0, .0), (1.12, -.03), (1.30, -.08), (1.33, -.05), (1.30, -.01), (1.12, .06)], a), [curva([(x, 1.30*math.cos(q)*(1-.1*abs(x)), .03+1.16*math.sin(q)*(1-.12*abs(x))) for q in [math.pi*i/40 for i in range(41)]], .085 if x == 0 else .06, a) for x in (-.36, 0, .36)]))
    for o in g:
        if o.name.startswith('giro'): o.scale = (1, 1.2, 1)
    vis = [(1.13*math.cos(q), -1.35*math.sin(q)-.52*math.sin(q)**2, -.05-.10*math.sin(q)) for q in [math.pi*i/40 for i in range(41)]]; inn = [(1.08*math.cos(q), -1.30*math.sin(q), .04) for q in [math.pi*i/40 for i in range(41)]]; o = malla('visera', vis+inn, [(i, i+1, 42+i, 41+i) for i in range(40)], a); o.modifiers.new('s', 'SOLIDIFY').thickness = .06
    curva([(1.15*math.cos(q), -1.39*math.sin(q), .10) for q in [math.pi*2*i/80 for i in range(81)]], .035, l); cil(0, -1.33, .42, .30, .12, l, bis=.04); cil(0, -1.41, .42, .22, .06, jade(), bis=.02)
def p_calendario():
    l = oro(); g = nuevos(lambda: (caja(0, .1, 0, 2.3, .22, 2.2, ebano(), .05), caja(0, -.06, -.18, 2.05, .16, 1.72, papel_(), .03), caja(0, -.08, .85, 2.3, .24, .56, rojo(), .06, 5), texto('LUNES', 0, -.22, .84, .50, oro_vivo(), .02, .006, 1.7), texto('1', 0, -.16, -.12, 1.55, laca('A2'), .02, .01), [cil(-.84+.28*i, -.16, -.89, .075, .05, l if i == 0 else liso('#c9b78f', .6), bis=.01) for i in range(7)], [toro(x, -.06, 1.18, .16, .045, l, (0, math.pi/2, 0)) for x in (-.6, .6)])); gira(g, -.12, 'X'); caja(0, .1, -1.16, 2.5, 1.0, .14, ebano(), .04); caja(0, .1, -1.08, 2.36, .9, .05, l, .015)
def p_meses():
    # rueda del año: doce esmaltes, del invierno al invierno, con la luna de jade en medio
    l = oro(); cs = ['#dfe9f4', '#9cc7e8', '#7fc46a', '#3fa35a', '#a6d04a', '#f6cf3a', '#f59a24', '#e8552a', '#d8342c', '#b5622a', '#7a4a9a', '#4a78c0']
    toro(0, 0, 0, 1.36, .11, l); toro(0, 0, 0, .66, .07, l); cil(0, .04, 0, 1.34, .14, ebano())
    for k in range(12):
        a0, a1 = math.pi/2-math.pi/6*k-.045, math.pi/2-math.pi/6*(k+1)+.045; placa_plana(arco(0, 0, 1.25, a0, a1, 8)+arco(0, 0, .74, a1, a0, 8), .16, esmalte(cs[k]), -.06, .03); a = math.pi/2-math.pi/6*k; bola(1.36*math.cos(a), -.10, 1.36*math.sin(a), .085, l)
    cil(0, -.02, 0, .62, .14, laca('B1')); placa_plana(arco(0, 0, .46, math.pi*.28, math.pi*1.72, 30)+arco(.20, 0, .36, math.pi*1.64, math.pi*.36, 26), .14, l, -.12, .03); bola(.26, -.12, .10, .07, blanco())
def p_reloj():
    l = oro(); cil(0, .06, -.2, 1.28, .34, l, bis=.1); toro(0, -.12, -.2, 1.2, .10, l); esfera_reloj(0, -.14, -.2, 1.10, l); [bola(1.28*math.cos(a), .06, -.2+1.28*math.sin(a), .06, jade()) for a in [math.pi/6*k+.26 for k in range(12)] if abs(a-math.pi/2) > .3]
    cil(0, .06, 1.16, .16, .26, l, 'Z', .04); cil(0, .06, 1.34, .22, .16, l, 'Z', .05); toro(0, .06, 1.62, .27, .06, l)
def p_medalla():
    l, s = oro(), seda(); g = lambda k: cinta([(k*.10, -.02*k, .0), (k*.62, .05, 1.62)], .62, s if k > 0 else seda('#a80f16'), (1, .02, -.32*k), .05); g(-1); g(1)
    [cinta([(k*.10, -.05*k-.03, .0), (k*.62, .02, 1.62)], .14, seda('#f3c04a'), (1, .02, -.32*k), .05) for k in (-1, 1)]; caja(0, .06, 1.62, 2.0, .16, .16, l, .05); cil(0, 0, -.55, 1.05, .2, l, bis=.05); toro(0, -.1, -.55, .98, .08, l); cil(0, -.1, -.55, .84, .06, laca('A2'), bis=.01)
    toro(0, 0, .52, .14, .045, l, (0, math.pi/2, 0)); texto('1.º', .02, -.16, -.57, 1.2, oro_vivo(), .05, .025, 1.4)
    for k in range(40): a = 2*math.pi*k/40; bola(.985*math.cos(a), -.17, -.55+.985*math.sin(a), .035, l)
def p_retrato():
    l = oro(); CARAS = [(-.52, -.355, .02, .30), (.52, -.34, -.05, .275), (0, -.455, -.43, .185)]; g = nuevos(lambda: (caja(0, .06, 0, 2.5, .1, 2.1, ebano(), .02), caja(0, -.0, 0, 2.2, .06, 1.8, laca('B1'), .01), [(caja(0, -.04, z, 2.72, .24, .24, l, .08, 5)) for z in (1.02, -1.02)], [caja(x, -.04, 0, .24, .24, 2.28, l, .08, 5) for x in (1.24, -1.24)], [bola(x, -.16, z, .17, jade(), (1, .6, 1)) for x in (1.24, -1.24) for z in (1.02, -1.02)],
        busto(-.52, -.12, -.36, 1.18, rojo()), busto(.52, -.12, -.40, 1.08, jade()), busto(0, -.30, -.68, .72, blanco()), [bola(x, -.14, z, r, papel_('#f3cfa6'), (1, .72, 1.12)) for x, z, r in ((-.52, .05, .30), (.52, -.02, .275))], bola(0, -.32, -.42, .185, papel_('#f3cfa6'), (1, .72, 1.1)), [bola(x, -.06, z, r, tinta(), (1.04, .72, .95)) for x, z, r in ((-.52, .17, .315), (0, -.36, .195))], [bola(x+q*r*.36, y, z+r*.05, r*.105, tinta(), (1, .5, 1.25)) for x, y, z, r in CARAS for q in (1, -1)], [bola(x+q*r*.58, y+.02, z-r*.25, r*.15, liso('#e88a70', .6), (1, .3, .7)) for x, y, z, r in CARAS for q in (1, -1)], [curva([(x+r*.30*math.sin(a), y, z-r*.20-r*.22*math.cos(a)) for a in [-1.1+2.2*i/12 for i in range(13)]], r*.045, liso('#a02c20', .4)) for x, y, z, r in CARAS], bola(.52, -.03, .06, .34, liso('#4a2412', .4), (1.06, .6, 1.08)))); gira(g, -.10, 'X')
def p_sillon():
    s, l = seda('#b8161c'), oro(); caja(0, .1, -.62, 2.0, 1.5, .5, s, .14, 6); caja(0, -.08, -.26, 1.42, 1.4, .36, s, .15, 6); g = nuevos(lambda: caja(0, .72, .42, 1.9, .42, 1.75, s, .2, 6)); gira(g, -.12, 'X', (0, .72, -.4))
    for k in (1, -1):
        caja(k*.95, .02, -.24, .42, 1.62, .9, s, .18, 6); cil(k*.95, .02, .20, .25, 1.64, s, bis=.08); cil(k*.95, -.81, .20, .15, .04, l, bis=.01); [giro([(0, -1.18), (.06, -1.18), (.12, -.95), (.12, -.86), (0, -.86)], l, (k*.82, y, 0), 24) for y in (-.5, .72)]
    h = hilo(); pespunte([(-.62, -.795, -.32), (.62, -.795, -.32)], h); [pespunte([(k*.95+.17*math.cos(a), -.79, .20+.17*math.sin(a)) for a in [2*math.pi*i/40 for i in range(41)]], h) for k in (1, -1)]; pespunte([(-.86, -.655, -.68), (.86, -.655, -.68)], h)
    [bola(x, .46-.0, z, .045, l) for x in (-.5, 0, .5) for z in (.45, .85)]; g = nuevos(lambda: caja(0, 0, 0, .8, .26, .8, jade('#178a62', '#4fc094', '#c4efd8'), .12, 6)); gira(g, .5, 'Y'); gira(g, -.3, 'X'); mueve(g, .12, .22, .30)
def p_cuenco():
    a, l = azul(), oro(); giro([(0, -1.05), (.5, -1.05), (.52, -.9), (.62, -.86), (1.12, -.45), (1.36, .12), (1.38, .2), (1.32, .2), (1.05, -.35), (0, -.6)], a); toro(0, 0, .2, 1.35, .04, l, (0, 0, 0)); toro(0, 0, -1.0, .53, .04, l, (0, 0, 0)); R = random.Random(3)
    bl = M('arroz').fin(Base_Color=srgb('#fbf7ea'), Roughness=.45, Subsurface_Weight=.3, Subsurface_Scale=.05); L = []
    for _ in range(1500): q, r = R.uniform(0, 6.28), R.random()**.5; L.append((1.2*r*math.cos(q), 1.2*r*math.sin(q), .12+.62*(1-r*r)**.8+R.uniform(-.03, .03), .062, (R.uniform(.7, 1.5), R.uniform(.7, 1.5), .75)))
    bolas(L, bl); giro([(0, .0), (1.2, .08), (.9, .4), (.4, .66), (0, .70)], bl)
    ye = nuevos(lambda: (bola(0, 0, 0, .40, liso('#fffaf0', .25, Coat_Weight=.6), (1, .92, .36)), bola(0, 0, .09, .2, esmalte('#f59a1c'), (1, 1, .6)))); gira(ye, .55, 'X'); mueve(ye, -.30, -.62, .55)
    for x, y, z, r in ((.42, -.70, .48, .19), (.72, -.42, .48, .17)): toro(x, y, z, r, .085, esmalte('#f0582e'), (.9, .3, 0))
    [placa_plana([(x-.05, .55), (x+.05, .55), (x+.10, .98), (x, 1.12), (x-.10, .98)], .06, jade('#1b7a34', '#4bb04a', '#a8dc6a'), .1+.05*i, .02) for i, x in enumerate((-.62, -.45, -.76))]
    for d in (0, .26): curva([(1.75, .5+d*.4, 1.30-d*.1, 1.25), (-.95, -.35+d, .40+d*.25, .75)], .062, rojo()); curva([(1.75, .5+d*.4, 1.30-d*.1), (1.45, .405+d*.47, 1.2-d*.06)], .085, l)
def p_camisa():
    s, l = seda('#c4161e'), oro(); m = [(0, .88), (.30, 1.02), (.62, .98), (1.42, .42), (1.06, -.12), (.74, .16), (.78, -1.32), (0, -1.36)]; pts = m+[(-x, z) for x, z in m[-2:0:-1]]; o = placa_plana(pts, .42, s, 0, .16)
    placa_plana([(-.05, .86), (.05, .86), (.05, -1.36), (-.05, -1.36)], .46, seda('#8e0d14'), 0, .02)
    for k in (1, -1): curva(suave([(k*.03, -.24, .74), (k*.20, -.24, .90), (k*.31, -.12, 1.03), (k*.22, .12, 1.08)], 6), .06, l); curva([(k*1.42, -.2, .42), (k*1.06, -.2, -.12)], .045, l); curva([(k*1.42, .2, .42), (k*1.42, -.2, .42)], .045, l)
    curva([(-.78, -.2, -1.33), (.78, -.2, -1.33)], .045, l)
    for z in (.45, .02, -.41, -.84): curva([(-.24, -.25, z), (.24, -.25, z)], .035, l); bola(0, -.28, z, .075, jade())
    h = hilo(); [pespunte([(k*1.36, -.245, .36), (k*1.02, -.245, -.09)], h) for k in (1, -1)]; [pespunte([(k*.70, -.245, .28), (k*.72, -.245, -1.22)], h) for k in (1, -1)]; pespunte([(-.72, -.245, -1.23), (.72, -.245, -1.23)], h); [pespunte([(k*.66, -.24, .92), (k*.74, -.24, .20)], h) for k in (1, -1)]; pespunte([(.27, -.285, .30), (.27, -.285, -.06), (.61, -.285, -.06), (.61, -.285, .30)], h); placa_plana(rr(.42, .44, .06, .44, .12), .06, seda('#a81218'), -.24, .02); curva([(.24, -.28, .33), (.64, -.28, .33)], .025, l)
    curva(suave([(-1.0, .0, .86), (-.4, 0, 1.12), (0, 0, 1.28), (.4, 0, 1.12), (1.0, 0, .86)], 6), .05, madera(1, 2)); curva([(0, 0, 1.26)]+[(.17*math.sin(a), 0, 1.60-.17*math.cos(a)) for a in [.2+4.2*i/20 for i in range(21)]], .035, l)
def p_mano():
    j = jade(); L = hueso((-.05, 0, -1.15), (-.02, 0, -.5), .36, .42, 10, (1, .62, 1)); L += [(x, 0, z, r, (1, .5, 1)) for x, z, r in ((-.22, -.22, .46), (.20, -.22, .46), (0, .05, .48), (-.3, .1, .36), (.32, .08, .36))]
    for x, z, x1, z1, r in ((-.50, .25, -.78, 1.08, .135), (-.18, .38, -.27, 1.42, .15), (.16, .38, .20, 1.48, .152), (.47, .28, .66, 1.24, .145)): m = ((x+x1)/2, -.05, (z+z1)/2); L += hueso((x, 0, z-.1), m, r*1.12, r, 10)+hueso(m, (x1, -.02, z1), r, r*.82, 10)
    L += hueso((.36, -.05, -.42), (.80, -.12, .02), .24, .18, 10)+hueso((.80, -.12, .02), (1.10, -.14, .44), .18, .13, 10); fundido(L, j, .04, 9); l = oro(); giro([(.42, -1.2), (.50, -1.2), (.52, -1.1), (.50, -.98), (.42, -.98)], l); [bola(.49*math.cos(a), .33*math.sin(a), -1.09, .055, rojo()) for a in [2*math.pi*k/12 for k in range(12)]]
    for o in C.collection.objects:
        if o.name.startswith('giro'): o.scale = (1, .68, 1)
def p_autobus():
    r, l, b, v = esmalte('#c4201a'), oro(), esmalte('#f6f0de'), cristal('#15406a'); caja(0, 0, -.32, 3.3, 1.3, .84, r, .12, 6); caja(0, 0, .44, 3.24, 1.26, .92, b, .16, 6); caja(0, 0, .94, 3.0, 1.1, .14, r, .06, 5); caja(0, 0, .06, 3.36, 1.35, .09, l, .03)
    for y in (-1, 1):
        for x in (-1.02, -.36, .30): caja(x, y*.64, .46, .56, .05, .54, v, .05, 4); borde(rr(.56, .54, .07, x, .46), y*.665, .02, l)
        caja(.98, y*.64, .18, .56, .05, 1.1, v, .05, 4); borde(rr(.56, 1.1, .07, .98, .18), y*.665, .025, l); caja(.98, y*.66, .18, .03, .04, 1.1, l, 0)
        [rueda(x, y*.56, -.78, .34, .26, l) if y < 0 else cil(x, .56, -.78, .34, .26, liso('#17151a', .55), bis=.05) for x in (-1.0, .98)]
    for x in (1.63, -1.63): caja(x, 0, .48, .05, 1.02, .58, v, .05, 4); caja(x*1.012, 0, -.62, .1, 1.36, .16, l, .05)
    for y in (-.42, .42): g = nuevos(lambda: (cil(0, 0, 0, .13, .08, l, 'X', .02), cil(.03, 0, 0, .095, .06, emite('#fff0c0', 2.2), 'X', .01))); mueve(g, 1.67, y, -.28)
    caja(1.66, 0, -.28, .04, .42, .22, l, .02); texto('AUTOBÚS', -.36, -.665, -.33, .40, oro_vivo(), .012, .005, 1.75); [curva([(-1.6, y*.665, -.06), (.66, y*.665, -.06)], .018, l) for y in (-1, 1)]; [caja(x, 0, 1.03, .5, .7, .09, b, .03) for x in (-.9, .3)]
def p_fuente():
    b, l, w = blanco(), oro(), agua_(); giro([(0, -1.3), (1.5, -1.3), (1.55, -1.2), (1.42, -1.1), (1.42, -.82), (1.56, -.74), (1.56, -.64), (1.40, -.64), (1.34, -.8), (0, -.85)], b); toro(0, 0, -.65, 1.5, .045, l, (0, 0, 0)); giro([(0, -.70), (1.38, -.72)], w)
    giro([(0, -.85), (.36, -.85), (.2, -.6), (.17, -.25), (.26, -.02), (.62, .10), (.92, .26), (.95, .34), (.86, .34), (.55, .22), (0, .16)], b); toro(0, 0, .33, .91, .035, l, (0, 0, 0)); giro([(0, .30), (.82, .30)], w)
    giro([(0, .16), (.18, .16), (.11, .4), (.10, .66), (.18, .80), (.42, .88), (.56, .98), (.56, 1.03), (.48, 1.03), (.3, .94), (0, .92)], b); toro(0, 0, 1.02, .53, .03, l, (0, 0, 0)); giro([(0, 1.0), (.46, 1.0)], w); giro([(0, .95), (.09, .95), (.12, 1.1), (.05, 1.2), (0, 1.22)], l)
    for k in range(12): a = 2*math.pi*k/12; curva([((.90+.26*u)*math.cos(a), (.90+.26*u)*math.sin(a), .36+.16*u-1.22*u*u, 1-.3*u) for u in [i/12 for i in range(13)]], .035, w)
    for k in range(8): a = 2*math.pi*k/8+.2; curva([((.52+.16*u)*math.cos(a), (.52+.16*u)*math.sin(a), 1.04+.10*u-.82*u*u, 1-.3*u) for u in [i/12 for i in range(13)]], .028, w); curva([(.34*u*math.cos(a), .34*u*math.sin(a), 1.2+1.1*u-1.35*u*u, 1-.3*u) for u in [i/12 for i in range(13)]], .026, w)
def p_bascula():
    r, l = rojo(), oro(); placa_plana([(-1.12, -1.3), (1.12, -1.3), (.72, .22), (-.72, .22)], 1.1, r, .1, .1); borde([(-1.12, -1.3), (1.12, -1.3), (.72, .22), (-.72, .22)], -.46, .04, l); caja(0, .1, -1.34, 2.5, 1.35, .14, l, .05); cil(0, -.50, -.58, .60, .14, l, bis=.04); cil(0, -.58, -.58, .52, .05, esmalte('#fbf6e8'))
    for k in range(9): a = -2.2+4.4*k/8; o = caja(math.sin(a)*.42, -.62, -.58+math.cos(a)*.42, .035, .03, .12, tinta(), 0); o.rotation_euler = (0, a, 0)
    g = nuevos(lambda: placa_plana([(-.04, -.1), (.04, -.1), (0, .38)], .03, liso('#c4201a', .3), 0, .003)); gira(g, .7, 'Y'); mueve(g, 0, -.64, -.58); cil(0, -.66, -.58, .055, .06, l); cil(0, .1, .30, .12, .3, l, 'Z', .03)
    giro([(0, .40), (.9, .42), (1.25, .56), (1.30, .64), (1.24, .64), (.88, .50), (0, .48)], l, (0, .1, 0)); na = M('naranja'); n = na.ruido(na.pos(), 30, 2); na = na.fin(Base_Color=srgb('#dc5200'), Roughness=.35, Coat_Weight=.4, Subsurface_Weight=.1, Normal=na.bump(n, .25, .02)); h = jade('#1b7a34', '#4bb04a', '#a8dc6a')
    for x, y, z in ((-.46, -.18, .84), (.42, -.24, .84), (0, .42, .84), (0, -.02, 1.32)): bola(x, y+.1, z, .36, na); g = nuevos(lambda: placa_plana([(0, 0), (.16, .10), (.36, .06), (.2, -.07)], .03, h, 0, .01)); mueve(g, x, y+.02, z+.34)
def p_colores():
    # paleta de porcelana con siete colores vivos y un pincel cargado de rojo
    l = oro(); cs = ['#c20a08', '#e06000', '#e0a000', '#0a7a30', '#0848b0', '#4a1494', '#d02468']; giro([(0, -.24), (1.22, -.24), (1.36, -.12), (1.40, .04), (1.32, .07), (1.22, -.06), (0, -.08)], blanco()); toro(0, 0, .06, 1.36, .035, l, (0, 0, 0)); R = random.Random(4)
    for k, c in enumerate(cs):
        a = 2*math.pi*k/7; x, y = .88*math.cos(a), .88*math.sin(a); m = M('pintura'); g = m.ruido(m.pos((1, 1, 1), (k, 0, 0)), 5, 3, 2.5); p = m.fin(Base_Color=srgb(c), Roughness=.30, Coat_Weight=.25, Coat_Roughness=.2, Normal=m.bump(g, .35, .05)); toro(x, y, -.02, .335, .035, l, (0, 0, 0)); giro([(0, .10), (.16, .09), (.27, .05), (.33, -.03), (.33, -.08)], p, (x, y, 0), 48)
        for _ in range(2): q = R.uniform(0, 6.28); bola(x+.42*math.cos(q), y+.42*math.sin(q), -.055, R.uniform(.03, .05), p, (1.2, 1, .4))
    r = M('pintura').fin(Base_Color=srgb('#c20a08'), Roughness=.25, Coat_Weight=.4); b = nuevos(lambda: (giro([(0, .0), (.05, .02), (.085, .3), (.07, .9), (.05, 1.6), (0, 1.62)], madera(2, 2)), giro([(0, -.62), (.03, -.5), (.13, -.25), (.10, 0), (0, 0)], r), giro([(.10, -.04), (.115, 0), (.105, .26), (.088, .28)], l), bola(0, 0, 1.64, .08, l))); gira(b, .42, 'Y'); gira(b, -.15, 'X'); mueve(b, -.12, -.05, .42)
def p_credencial():
    # tarjeta ancha con el retrato grande y solo un cabo corto de cinta: se lee a 72 px
    l = oro(); placa_plana(rr(2.35, 2.75, .28, 0, -.35), .22, blanco(), 0, .07); borde(rr(2.35, 2.75, .28, 0, -.35), -.02, .085, l); placa_plana(rr(2.10, .50, .12, 0, .70), .08, laca('B1'), -.12, .02); placa_plana(rr(.62, .15, .07, 0, .72), .1, tinta(), -.14, .01)
    placa_plana(rr(1.62, 1.36, .16, 0, -.36), .06, laca('A2'), -.12, .02); borde(rr(1.62, 1.36, .16, 0, -.36), -.15, .035, l); busto(0, -.20, -.78, 1.32, jade()); cara(0, -.24, -.22, .40); caja(0, -.12, -1.33, 1.5, .06, .16, laca('B1'), .05)
    s = seda(); [cinta([(k*.12, -.02*k, 1.10), (k*.50, .06*k, 1.85)], .42, s if k > 0 else seda('#a80f16'), (1, 0, -.4*k), .05) for k in (-1, 1)]; caja(0, -.02, 1.10, .52, .24, .26, l, .06)
def p_abaco():
    # cinco varillas y pocas cuentas, gordas: arriba una, abajo tres
    l, e = oro(), ebano(); W, H = 2.9, 2.5
    for z in (1, -1): caja(0, 0, z*H/2, W+.26, .46, .26, e, .06, 5)
    for x in (1, -1): caja(x*W/2, 0, 0, .26, .46, H, e, .06, 5)
    caja(0, 0, .44, W, .36, .17, e, .04); [caja(x*W/2, 0, z*H/2, .40, .56, .40, l, .09, 5) for x in (1, -1) for z in (1, -1)]; [curva([(-W/2+.2, -.24, z), (W/2-.2, -.24, z)], .025, l) for z in (H/2, -H/2)]
    for i, (ar, ab) in enumerate(((1, 0), (0, 2), (0, 1), (1, 3), (0, 0))):
        x = -1.08+.54*i; cil(x, 0, 0, .045, H, l, 'Z', 0); m = (rojo, jade)[i % 2]()
        for z in [.70 if ar else .92]+[.18-.32*j if j < ab else -.96+.32*(2-j) for j in range(3)]: giro([(0, -.155), (.10, -.155), (.255, -.03), (.255, .03), (.10, .155), (0, .155)], m, (x, 0, z), 40)
