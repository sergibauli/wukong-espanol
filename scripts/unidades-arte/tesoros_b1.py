# Tesoros de B1
from formas import *
def vidrio(h='#d8f0f0', a=.93): return M('vidrio').fin(Base_Color=srgb(h), Roughness=.02, Transmission_Weight=a, IOR=1.18, Coat_Weight=1)
def p_relojarena():
    l, r = oro(), rojo(); ar = M('arena').fin(Base_Color=srgb('#f0a92c'), Roughness=.7, Emission_Color=srgb('#f0a92c'), Emission_Strength=.15)
    giro([(.0, -1.12), (.72, -1.12), (.80, -.95), (.74, -.6), (.42, -.24), (.085, 0), (.42, .24), (.74, .6), (.80, .95), (.72, 1.12), (0, 1.12)], vidrio()); giro([(0, -1.08), (.70, -1.08), (.74, -.92), (.5, -.72), (.18, -.52), (0, -.44)], ar); giro([(0, .12), (.10, .10), (.40, .30), (.66, .58), (.64, .62), (.3, .56), (0, .52)], ar); cil(0, 0, -.2, .022, .62, ar, 'Z', 0)
    for s in (1, -1): cil(0, 0, s*1.26, 1.05, .2, r, 'Z', .06); cil(0, 0, s*1.40, .90, .10, l, 'Z', .03); toro(0, 0, s*1.15, 1.02, .045, l, (0, 0, 0))
    for k in range(4): a = math.pi/2*k+math.pi/4; x, y = .90*math.cos(a), .90*math.sin(a); cil(x, y, 0, .055, 2.4, l, 'Z', .01); [bola(x, y, z, .11, jade()) for z in (-.62, .62)]; bola(x, y, 0, .13, l)
def p_camara():
    l, e = oro(), liso('#171319', .45); caja(0, 0, -.1, 2.7, .85, 1.5, e, .14, 6); caja(0, 0, .44, 2.72, .87, .40, laca('A2'), .10, 5); caja(0, 0, .22, 2.74, .89, .05, l, .02); caja(0, 0, -.80, 2.74, .89, .08, l, .03); placa_plana([(-.42, .62), (.42, .62), (.28, .98), (-.28, .98)], .7, l, 0, .06); cil(0, -.37, .78, .15, .06, cristal(), bis=.02)
    for r, y, m in ((.66, -.50, l), (.58, -.66, e), (.52, -.80, l), (.44, -.86, cristal('#12305c'))): cil(0, y, -.14, r, .24, m, bis=.04)
    bola(0, -.90, -.14, .36, cristal('#1c4f8a'), (1, .35, 1)); bola(-.14, -1.0, .0, .07, emite('#ffffff', 1.2), (1, .3, 1)); cil(.95, 0, .72, .17, .16, l, 'Z', .03); cil(-.95, 0, .72, .22, .20, l, 'Z', .03); cil(-.95, 0, .85, .15, .08, jade(), 'Z', .02); caja(.92, -.45, .46, .34, .06, .2, cristal(), .03)
    for s in (1, -1): curva(suave([(s*1.36, 0, .3), (s*1.75, .1, -.2), (s*1.72, .12, -.8), (s*1.5, .1, -1.25)], 8), .05, laca('A2')); bola(s*1.36, 0, .3, .08, l)
def p_bolacristal():
    l = oro(); m = M('orbe'); r = m.ruido(m.pos(), 1.3, 6, 2.5); m = m.fin(Base_Color=m.rampa(r, [(.32, '#1a2f8c'), (.5, '#5a3cc0'), (.66, '#38b0d8')]), Roughness=.04, Coat_Weight=1, Emission_Color=m.rampa(r, [(.40, '#1a2f8c'), (.55, '#8a50f0'), (.68, '#a8f0ff')]), Emission_Strength=.55); bola(0, 0, .35, 1.12, m)
    for x, z, t in ((-.35, .75, .16), (.38, .45, .24), (-.1, .05, .12), (.12, 1.0, .09)): placa_plana([(q*math.sin(math.pi*k/4)*t+x, q*math.cos(math.pi*k/4)*t+z) for k in range(8) for q in ((1 if k % 2 == 0 else .3),)], .03, emite('#fff2b8', 2.4), -1.12*(1-((x)**2+(z-.35)**2)/1.254)**.5-.03, .003)
    giro([(0, -1.3), (1.0, -1.3), (1.02, -1.18), (.80, -1.05), (.62, -.86), (.70, -.66), (.80, -.52), (.72, -.50), (0, -.72)], laca('B2')); toro(0, 0, -.55, .78, .07, l, (0, 0, 0)); toro(0, 0, -1.22, 1.0, .05, l, (0, 0, 0)); toro(0, 0, -.88, .64, .04, l, (0, 0, 0)); corona(6, lambda k: (curva(suave([(0, -.98, -1.24), (0, -1.12, -.95), (0, -.86, -.72), (0, -.98, -.42), (0, -.90, -.30)], 6), .07, l), bola(0, -.90, -.28, .09, jade())))
def p_megafono():
    l = oro(); g = nuevos(lambda: (giro([(.22, -1.0), (.24, -.72), (.34, -.3), (.52, .2), (.82, .72), (1.16, 1.04), (1.20, 1.08), (1.16, 1.12), (1.08, 1.06), (.76, .72), (.46, .2), (.18, -.3), (0, -.32)], laton(.14)), toro(0, 0, 1.08, 1.17, .07, l, (0, 0, 0)), giro([(.38, -.18), (.40, -.18), (.55, .22), (.53, .22)], rojo()), toro(0, 0, -.18, .385, .035, l, (0, 0, 0)), toro(0, 0, .22, .54, .035, l, (0, 0, 0)), giro([(0, -1.42), (.26, -1.42), (.34, -1.34), (.30, -1.22), (.24, -1.0), (0, -1.0)], ebano()), toro(0, 0, -1.02, .24, .05, l, (0, 0, 0)), giro([(0, .0), (.16, .02), (.10, .2), (0, .28)], jade()),
        curva([(0, .30, -.62), (0, .62, -.66), (0, .74, -.48), (0, .74, -.0), (0, .66, .16), (0, .50, .14)], .07, l)))
    gira(g, math.pi/2-.10, 'Y'); gira(g, -.62, 'Z')
    for k, r in enumerate((.42, .72, 1.02)): o = nuevos(lambda: curva([(r*math.cos(a), 0, r*math.sin(a), .5+.5*math.cos(a*1.5)) for a in [-.75+1.5*i/20 for i in range(21)]], .055, emite('#ffd060', 1.5))); gira(o, -.62, 'Z'); mueve(o, 1.05*math.cos(.62)+.02, -1.05*math.sin(.62), -.12)
def p_lampara():
    l = oro(); g = nuevos(lambda: (giro([(0, -.95), (.62, -.95), (.66, -.86), (.36, -.76), (.22, -.62), (.34, -.50), (.82, -.28), (1.0, -.02), (.92, .20), (.55, .34), (.46, .38), (0, .38)], l), giro([(0, .36), (.48, .36), (.40, .52), (.18, .66), (.08, .74), (.15, .84), (.09, .96), (0, 1.0)], l)))
    for o in g:
        if o.name.startswith('giro'): o.scale = (1.15, .8, 1)
    curva(suave([(.75, 0, -.12, 1.5), (1.25, 0, -.05, 1.15), (1.6, 0, .22, .85), (1.88, 0, .52, .9)], 8), .22, l) if 0 else curva([(p[0], 0, p[2], 1.35-.75*i/32) for i, p in enumerate(suave([(.70, 0, -.10), (1.20, 0, -.02), (1.55, 0, .24), (1.90, 0, .56)], 11))], .22, l); toro(1.92, 0, .58, .13, .04, l, (0, .75, 0)); curva(suave([(-.95, 0, .16), (-1.35, 0, .48), (-1.72, 0, .22), (-1.6, 0, -.22), (-1.2, 0, -.38), (-.92, 0, -.20)], 8), .075, l)
    toro(0, 0, -.02, 1.02, .03, l, (0, 0, 0)).scale = (1.15, .8, 1); [bola(1.12*math.sin(a), -.79*math.cos(a), -.02, .10, m) for a, m in ((0, rojo()), (.55, jade()), (-.55, jade()), (1.05, rojo()), (-1.05, rojo()))]; voluta(-.35, -.70, -.32, .16, -1, l, .15); voluta(.35, -.70, -.32, .16, 1, l, .15)
    hu = M('humo').fin(Base_Color=srgb('#7a6af0'), Roughness=.3, Emission_Color=srgb('#8a7aff'), Emission_Strength=.5, Transmission_Weight=.2); curva([(p[0], p[1], p[2], .35+1.5*(i/45)*(1-(i/45)**3)) for i, p in enumerate(suave([(1.94, 0, .66), (2.05, 0, .98), (1.55, 0, 1.22), (.95, 0, 1.15), (.85, 0, 1.55), (1.35, 0, 1.68)], 9))], .13, hu); placa_plana([(1.05+q*math.sin(math.pi*k/5)*.26-.75, q*math.cos(math.pi*k/5)*.26+1.52) for k in range(10) for q in ((1 if k % 2 == 0 else .42),)], .08, emite('#ffd860', 2), 0, .01)
def p_paraguas():
    # sombrilla de papel aceitado, con varillas de bambú
    l = oro(); n = 16; R = 1.45; vs, fs, vs2 = [], [], []; perf = lambda t: .92-.72*t**1.7
    for j in range(13):
        t = j/12
        for i in range(n*4): a = 2*math.pi*i/(n*4); f = 1-.05*t*abs(math.sin(a*n/2)); vs.append((R*t*f*math.cos(a), R*t*f*math.sin(a), perf(t)+.03*t*(abs(math.cos(a*n/2))-.5)))
    m = n*4
    for j in range(12): fs += [(j*m+i, j*m+(i+1) % m, (j+1)*m+(i+1) % m, (j+1)*m+i) for i in range(m)]
    def todo():
        o = malla('tela', vs, fs, seda('#c8161c')); o.modifiers.new('s', 'SOLIDIFY').thickness = .02; curva([vs[9*m+i % m] for i in range(m+1)], .045, seda('#f3b636')); curva([vs[12*m+i % m] for i in range(m+1)], .035, l)
        for k in range(n): a = 2*math.pi*k/n; curva([(R*t*math.cos(a), R*t*math.sin(a), perf(t)+.03) for t in [i/12 for i in range(13)]], .016, l); curva([(.05*math.cos(a), .05*math.sin(a), .30), (.8*math.cos(a), .8*math.sin(a), perf(.55)-.02)], .014, madera(2, 1))
        cil(0, 0, -.35, .055, 2.5, madera(1, 1), 'Z', .01); giro([(0, .88), (.15, .88), (.10, 1.02), (.05, 1.12), (0, 1.22)], l); cil(0, 0, .30, .10, .14, l, 'Z', .02); curva([(.0, 0, -1.55)]+[(-.18+.18*math.cos(a), 0, -1.62-.18*math.sin(a)) for a in [math.pi*i/14 for i in range(15)]]+[(-.36, 0, -1.48)], .06, l)
    g = nuevos(todo); gira(g, .42, 'X'); gira(g, .42, 'Y')
def p_candado():
    l = oro(); pts = rr(2.0, 1.65, .34, 0, -.52, 10); placa_plana(pts, .75, laca('A2'), 0, .12); borde(pts, -.33, .05, l); borde(pts, .33, .05, l); ac = laton(.12); curva([(-.62, 0, .2), (-.62, 0, .72)]+[(-.62*math.cos(a), 0, .72+.66*math.sin(a)) for a in [math.pi*i/24 for i in range(25)]]+[(.62, 0, .72), (.62, 0, .2)], .17, ac); [toro(s*.62, 0, .31, .2, .05, l, (0, 0, 0)) for s in (1, -1)]
    cil(0, -.38, -.50, .46, .08, l, bis=.03); ne = liso('#120806', .6); cil(0, -.43, -.40, .13, .05, ne, bis=0); placa_plana([(-.055, -.42), (.055, -.42), (.12, -.78), (-.12, -.78)], .05, ne, -.43, .005); voluta(-.62, -.40, -.95, .13, -1, l, .16); voluta(.62, -.40, -.95, .13, 1, l, .16); [bola(s*.76, -.38, .02, .06, jade()) for s in (1, -1)]
def p_pergamino():
    l, p = oro(), papel_('#f6e6bf')
    def todo():
        vs = []; n = 30
        for i in range(n+1): z = 1.1-2.2*i/n; y = -.05+.05*math.sin(i*.5); vs += [(-.92, y, z), (.92, y, z)]
        o = malla('hoja', vs, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], p); o.modifiers.new('s', 'SOLIDIFY').thickness = .03
        for s in (1, -1): cil(0, .04, s*1.18, .22, 1.9, p, 'X', .02); [(cil(q*1.12, .04, s*1.18, .13, .36, rojo(), 'X', .03), cil(q*.98, .04, s*1.18, .25, .08, l, 'X', .02), bola(q*1.36, .04, s*1.18, .16, l)) for q in (1, -1)]
        for k in range(6): w = (1.4, 1.25, 1.4, 1.1, 1.35, .7)[k]; caja(-.70+w/2, -.12, .72-.26*k, w, .02, .055, tinta(), .01)
        cil(.52, -.15, -.72, .24, .07, esmalte('#c4201a'), bis=.03); toro(.52, -.18, -.72, .15, .025, l); [cinta([(.52+q*.06, -.12, -.80), (.52+q*.16, -.14, -1.12)], .13, seda(), (1, 0, 0), .02) for q in (1, -1)]
    gira(nuevos(todo), .16, 'Y')
def p_botella():
    l = oro(); 
    def todo():
        giro([(0, -1.35), (.52, -1.35), (.60, -1.25), (.60, .10), (.52, .40), (.22, .72), (.19, .86), (.19, 1.20), (.25, 1.22), (.25, 1.34), (.17, 1.34), (.15, .86), (.17, .72), (.46, .38), (.54, .10), (.54, -1.22), (0, -1.26)], vidrio('#9fe0c8', .9)); giro([(0, 1.06), (.15, 1.06), (.20, 1.52), (0, 1.54)], madera(2, 7)); p = papel_('#fff0cc'); cil(0, 0, -.42, .26, 1.35, p, 'Z', .02); toro(0, 0, -.42, .275, .05, rojo(), (0, 0, 0)); bola(0, -.29, -.42, .09, esmalte('#c4201a'), (1, .5, 1)); toro(0, 0, 1.28, .25, .04, l, (0, 0, 0)); toro(0, 0, .84, .20, .035, l, (0, 0, 0)); curva([(.23*math.cos(a), .23*math.sin(a), .92+.02*a) for a in [i*.5 for i in range(26)]], .02, madera(2, 1))
    gira(nuevos(todo), .62, 'Y'); w = agua_('#3f9fd8')
    for r, y in ((1.35, 0), (.95, 0)): toro(0, 0, -1.02, r, .07, jade('#14467e', '#3f7fc0', '#d5e6f5'), (0, 0, 0))
def p_microfono():
    l = oro(); giro([(0, -.35), (.42, -.35), (.62, -.20), (.66, 0), (.66, .62), (.60, .92), (.38, 1.16), (0, 1.24)], laton(.2)); ne = liso('#1a1214', .5)
    for k in range(18): a = 2*math.pi*k/18; curva([(.68*math.cos(a)*q, .68*math.sin(a)*q, z) for q, z in ((.70, -.30), (.96, -.16), (1, .02), (1, .62), (.92, .90), (.62, 1.14), (.25, 1.23))], .032, l)
    for z, r in ((.02, .69), (.22, .69), (.62, .69), (.82, .66), (1.0, .56)): toro(0, 0, z, r, .028, l, (0, 0, 0))
    toro(0, 0, .42, .70, .10, rojo(), (0, 0, 0)); bola(0, -.76, .42, .12, jade(), (1, .6, 1)); curva([(.86*math.cos(a), 0, .12+.95*math.sin(a)) for a in [math.pi+math.pi*i/30 for i in range(31)]], .075, l); [cil(s*.80, 0, .16, .11, .22, l, 'X', .03) for s in (1, -1)]; cil(0, 0, -1.12, .09, .6, l, 'Z', .02); giro([(0, -1.55), (.80, -1.55), (.80, -1.45), (.35, -1.36), (.12, -1.25), (0, -1.25)], laca('A2')); toro(0, 0, -1.50, .79, .04, l, (0, 0, 0))
def p_maletin():
    l, c = oro(), M('cuero'); r = c.ruido(c.pos(), 9, 6); c = c.fin(Base_Color=c.rampa(r, [(.3, '#4a1c0c'), (.7, '#8a3d1a')]), Roughness=.38, Coat_Weight=.5, Normal=c.bump(r, .15, .02)); caja(0, 0, -.35, 2.7, .8, 1.8, c, .14, 6); placa_plana(rr(2.74, .95, .16, 0, .12), .86, c, 0, .06); borde([(-1.37, .55), (-1.37, -.35), (1.37, -.35), (1.37, .55)][:4], -.44, .0001, l); curva([(-1.34, -.45, .5), (-1.34, -.45, -.33), (1.34, -.45, -.33), (1.34, -.45, .5)], .03, l)
    for s in (1, -1): caja(s*.72, -.45, -.36, .30, .08, .42, l, .05); cil(s*.72, -.50, -.42, .06, .04, tinta(), bis=0); [caja(s*1.24, y, -1.12, .30, .30, .30, l, .09, 5) for y in (-.3, .3)]
    curva(suave([(-.5, 0, .58), (-.48, 0, .86), (-.25, 0, .98), (.25, 0, .98), (.48, 0, .86), (.5, 0, .58)], 8), .085, c); [caja(s*.5, 0, .60, .2, .26, .10, l, .03) for s in (1, -1)]; h = hilo('#e8c48a'); [pespunte([(-1.27, y, .52), (-1.27, y, z), (1.27, y, z), (1.27, y, .52)], h) for y, z in ((-.435, -.26),)]; pespunte([(-1.02, -.41, -1.17), (1.02, -.41, -1.17)], h); cil(0, -.46, .14, .24, .06, l, bis=.02); cil(0, -.49, .14, .17, .04, jade(), bis=.01)
def p_carta():
    l, p = oro(), papel_('#fbf1da')
    def todo():
        caja(0, 0, -.15, 2.9, .10, 1.95, p, .03); placa_plana([(-1.44, .82), (1.44, .82), (.10, -.36), (-.10, -.36)], .05, papel_('#fff8e8'), -.08, .015); curva([(-1.44, -.10, .82), (-.08, -.11, -.36), (.08, -.11, -.36), (1.44, -.10, .82)], .022, l); [curva([(s*1.42, -.06, -1.10), (s*.45, -.065, -.10)], .012, liso('#c9b488', .7)) for s in (1, -1)]
        for i in range(14): caja(-1.32+.2031*i, -.055, -1.08, .11, .02, .07, (esmalte('#c4201a') if i % 2 else laca('B1')), 0)
        giro_ = nuevos(lambda: (giro([(0, 0), (.36, 0), (.42, .05), (.38, .13), (.30, .12), (0, .12)], esmalte('#c4201a', .25)), toro(0, 0, .11, .27, .03, esmalte('#d8342a'), (0, 0, 0)))); gira(giro_, math.pi/2, 'X'); mueve(giro_, 0, -.10, -.34); placa_plana([(q*math.sin(math.pi*k/5)*.17, q*math.cos(math.pi*k/5)*.17-.34) for k in range(10) for q in ((1 if k % 2 == 0 else .42),)], .05, oro_vivo(), -.24, .01)
        caja(1.02, -.0, .0, .001, .001, .001, p, 0)
    gira(nuevos(todo), .14, 'Y'); pi = nuevos(lambda: (curva([(p[0], p[1], p[2], .25+1.0*math.sin(math.pi*min(1, i/20*.9+.05))) for i, p in enumerate(suave([(0, 0, 0), (.10, 0, .75), (.35, 0, 1.45)], 10))], .20, papel_('#e8f2f0')), curva(suave([(0, 0, -.45), (0, 0, 0), (.10, 0, .75), (.36, 0, 1.5)], 8), .022, l), giro([(0, -.62), (.035, -.45), (.05, -.2), (0, -.2)], l)))
    for o in pi:
        if o.type == 'CURVE': o.scale = (1, .35, 1)
    gira(pi, .5, 'Y'); mueve(pi, .55, -.45, .25)
def p_carrito():
    l, r = oro(), rojo(); T = [(-1.0, .85), (1.25, .85), (.95, -.35), (-.72, -.35)]
    f = lambda u, v, y: ((T[0][0]*(1-u)+T[1][0]*u)*(1-v)+(T[3][0]*(1-u)+T[2][0]*u)*v, y*(1-.18*v), .85-1.2*v)
    for y in (-.62, .62):
        for i in range(9): curva([f(i/8, 0, y), f(i/8, 1, y)], .026, l)
        for v in (.33, .66): curva([f(0, v, y), f(1, v, y)], .026, l)
        curva([f(0, 0, y), f(1, 0, y), f(1, 1, y), f(0, 1, y), f(0, 0, y)], .055, r)
    for u in (0, 1):
        for i in range(1, 5): curva([f(u, 0, -.62+1.24*i/5), f(u, 1, -.62+1.24*i/5)], .026, l)
        for v in (0, .33, .66, 1): curva([f(u, v, -.62), f(u, v, .62)], .055 if v in (0, 1) else .026, r if v in (0, 1) else l)
    malla('suelo', [f(0, 1, -.62), f(1, 1, -.62), f(1, 1, .62), f(0, 1, .62)], [(0, 1, 2, 3)], r, False)
    for y in (-.5, .5): curva(suave([(-1.0, y*1.2, .85), (-1.38, y*1.2, 1.12), (-1.55, y*1.2, 1.15)], 6), .055, r); curva([(-.70, y, -.36), (-.88, y, -.92), (1.0, y, -.92)], .05, r); [(toro(x, y, -1.18, .19, .085, liso('#17151a', .5)), cil(x, y, -1.18, .13, .12, l, bis=.03)) for x in (-.72, .88)]
    cil(-1.55, 0, 1.15, .08, 1.4, jade(), 'Y', .03); caja(-.35, 0, .32, .85, .8, 1.15, papel_('#c98f4a'), .03); caja(-.35, -.0, .32, .16, .82, 1.17, papel_('#f0d9a4'), .02); caja(.52, .05, .35, .7, .75, 1.0, laca('B1'), .04); caja(.52, .05, .35, .72, .16, 1.02, l, .02); caja(.52, .05, .35, .16, .77, 1.02, l, .02)
def p_llavero():
    l = oro(); toro(0, 0, 1.15, .42, .055, l)
    def llave():
        toro(0, 0, -.50, .34, .095, l); bola(0, 0, -.50, .17, jade(), (1, .5, 1)); cil(0, 0, -1.55, .085, 1.55, l, 'Z', .02); [toro(0, 0, z, .11, .035, l, (0, 0, 0)) for z in (-.90, -1.02)]; placa_plana([(0, -2.28), (.44, -2.28), (.44, -2.08), (.30, -2.08), (.30, -1.98), (.44, -1.98), (.44, -1.78), (0, -1.78)], .10, l, 0, .02)
    g = nuevos(llave); mueve(g, 0, 0, 1.05); gira(g, .42, 'Y', (0, 0, 1.0)); mueve(g, -.05, -.05, 0)
    def casa_():
        placa_plana([(-.62, -1.5), (.62, -1.5), (.62, -.72), (-.62, -.72)], .30, blanco(), 0, .04); placa_plana([(-.86, -.76), (.86, -.76), (0, -.02)], .40, rojo(), 0, .05); borde([(-.86, -.76), (.86, -.76), (0, -.02)], -.19, .035, l); placa_plana([(-.16, -1.5), (.16, -1.5), (.16, -1.02), (-.16, -1.02)], .06, laca('B1'), -.16, .01); [caja(s*.40, -.16, -1.08, .22, .04, .24, emite('#ffbe55', 1.7), 0) for s in (1, -1)]; toro(0, 0, .08, .11, .035, l)
    h = nuevos(casa_); mueve(h, 0, 0, .75); gira(h, -.42, 'Y', (0, 0, .9)); mueve(h, .12, .12, 0)
def p_diana():
    l = oro()
    for i, (r, m) in enumerate(((1.42, laca('A2')), (1.12, blanco()), (.82, laca('A2')), (.52, blanco()), (.24, l))): cil(0, -.035*i, 0, r, .22, m, bis=.03); toro(0, -.035*i-.11, 0, r, .022, l)
    toro(0, 0, 0, 1.45, .085, l)
    def fl(): cil(0, 0, .95, .045, 1.9, madera(1, 1), 'Z', .01); [placa_plana([(0, 1.45), (.24*1, 1.72), (.24, 2.12), (0, 1.88)], .03, seda('#1f8a5a'), 0, .005) and None for _ in (0,)]; corona(3, lambda k: placa_plana([(.03, 1.42), (.26, 1.68), (.26, 2.08), (.03, 1.86)], .03, jade(), 0, .006)); bola(0, 0, 1.92, .07, l)
    f = nuevos(fl); gira(f, math.pi/2, 'X'); gira(f, -.42, 'X'); gira(f, .55, 'Z'); mueve(f, 0, -.22, 0)
def p_mochila():
    s, l = seda('#1c58b8'), oro(); caja(0, 0, -.1, 1.75, .95, 2.3, s, .38, 8); caja(0, -.50, -.62, 1.35, .42, .95, seda('#c4161e'), .18, 6); caja(0, -.72, -.32, 1.38, .06, .06, l, .02); caja(0, -.76, -.40, .07, .05, .2, l, .02); g = nuevos(lambda: caja(0, -.12, .62, 1.80, .98, .72, seda('#c4161e'), .30, 7)); [caja(q*.42, -.60, .26, .17, .07, .62, madera(0, 1), .02) for q in (1, -1)]; [caja(q*.42, -.65, .10, .25, .06, .18, l, .03) for q in (1, -1)]
    curva(suave([(-.28, .1, 1.0), (-.24, .1, 1.32), (0, .1, 1.42), (.24, .1, 1.32), (.28, .1, 1.0)], 8), .07, madera(0, 1)); [caja(q*.98, 0, -.65, .34, .66, .95, seda('#17489a'), .15, 6) for q in (1, -1)]; h = hilo(); pespunte(rr3(.98, .52, .16, 0, -.76, -.715), h); pespunte([(-.62, -.615, .36), (.62, -.615, .36)], h); bola(0, -.62, .62, .14, jade(), (1, .5, 1)); toro(0, -.62, .62, .15, .03, l)
def p_movil():
    l = oro()
    def todo():
        placa_plana(rr(1.55, 2.9, .28), .24, laton(.12), 0, .06); placa_plana(rr(1.40, 2.75, .22), .05, M('pantalla').fin(Base_Color=srgb('#10204a'), Roughness=.08, Coat_Weight=1, Emission_Color=srgb('#1c3a8c'), Emission_Strength=.5), -.12, .01); placa_plana(rr(.42, .10, .05, 0, 1.22), .04, tinta(), -.16, .01)
        c = [(.52*math.sin(t)**3*1.02, .036*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))+.28) for t in [2*math.pi*i/60 for i in range(60)]]; placa_plana(c, .26, rojo(), -.24, .08); borde(c, -.33, .03, l)
        placa_plana(rr(1.10, .28, .12, 0, -.62), .06, jade(), -.16, .02); placa_plana(rr(.78, .22, .10, -.16, -.98), .06, blanco(), -.16, .02)
    gira(nuevos(todo), .16, 'Y')
def p_chistera():
    l = oro(); s = M('fieltro').fin(Base_Color=srgb('#17141c'), Roughness=.45, Sheen_Weight=.5, Coat_Weight=.35, Coat_Roughness=.2); g = nuevos(lambda: (giro([(0, 1.0), (.95, 1.0), (1.04, .92), (.92, .3), (.86, -.55), (.90, -.72), (1.3, -.74), (1.62, -.60), (1.66, -.56), (1.62, -.64), (1.3, -.82), (.84, -.80), (0, -.80)], s), giro([(.875, -.60), (.915, -.62), (.905, -.20), (.875, -.20)], seda('#c4161e')), toro(0, 0, -.20, .89, .025, l, (0, 0, 0)), toro(0, 0, -.60, .90, .025, l, (0, 0, 0)), curva([(1.64*math.cos(a), 1.64*math.sin(a), -.59) for a in [2*math.pi*i/90 for i in range(91)]], .03, l), caja(0, -.90, -.40, .30, .08, .34, l, .04), caja(0, -.94, -.40, .18, .06, .22, jade(), .03))); gira(g, -.14, 'X'); gira(g, .12, 'Y')
