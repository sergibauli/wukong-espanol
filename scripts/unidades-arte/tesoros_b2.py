# Tesoros de B2
from formas import *
from tesoros_a2 import avion
def p_brote():
    l, h = oro(), jade('#12702c', '#3aa845', '#a6e06a'); giro([(0, -1.35), (.62, -1.35), (.70, -1.25), (1.0, -.52), (1.04, -.36), (1.14, -.34), (1.14, -.16), (1.0, -.16), (.94, -.34), (0, -.36)], azul()); toro(0, 0, -.16, 1.07, .045, l, (0, 0, 0)); toro(0, 0, -1.28, .66, .04, l, (0, 0, 0)); R = random.Random(2); ti = liso('#3a2012', .9); giro([(0, -.12), (.6, -.16), (.98, -.28)], ti); bolas([(R.uniform(-.65, .65), R.uniform(-.65, .65), -.18+R.uniform(-.03, .05), R.uniform(.05, .12), (1, 1, .7)) for _ in range(70)], ti)
    curva([(p[0], p[1], p[2], 1.2-.5*i/20) for i, p in enumerate(suave([(0, 0, -.2), (-.05, 0, .3), (.06, 0, .85)], 10))], .085, h)
    def hoja(L, W):
        vs = []; n = 18
        for i in range(n+1): u = i/n; w = W*math.sin(math.pi*u**.8)**.9; [vs.append((L*u, q*w, .55*math.sin(u*1.9)-.35*u*u+.16*abs(q)*w*1.5)) for q in (-1, -.5, 0, .5, 1)]
        o = malla('hoja', vs, [(5*i+j, 5*i+j+1, 5*i+j+6, 5*i+j+5) for i in range(n) for j in range(4)], h); o.modifiers.new('s', 'SOLIDIFY').thickness = .05; curva([(x, y, z+.03) for x, y, z in vs[2::5]], .022, l)
    for L, W, a, z, inc in ((1.35, .42, -.25, .78, -.35), (1.35, .42, math.pi+.25, .78, -.35), (.8, .26, -1.3, .82, -.7)): g = nuevos(lambda: hoja(L, W)); gira(g, inc, 'Y'); gira(g, a); mueve(g, .05, 0, z)
    bola(.72, -.62, 1.03, .09, agua_('#c8f0ff'))
def p_antifaz():
    l = oro(); arr = [(-1.55, .62), (-1.0, .56), (-.45, .42), (0, .22), (.45, .42), (1.0, .56), (1.55, .62)]; aba = [(1.42, .0), (1.05, -.52), (.55, -.60), (.22, -.30), (0, -.12), (-.22, -.30), (-.55, -.60), (-1.05, -.52), (-1.42, .0)]; f = lambda P, n=7: [(q[0], q[2]) for q in suave([(x, 0, z) for x, z in P], n)]; per = f(arr)+f(aba); N1 = len(per); yy = lambda x, z: -.62+.26*x*x-.16*math.exp(-(x/.22)**2)
    ojo = lambda s: [(s*(.68+.36*math.cos(a)*(1+.12*math.cos(a))), -.02+.20*math.sin(a)+.07*math.cos(a)) for a in [2*math.pi*i/40 for i in range(40)]]
    # rejilla recortada por el perfil
    import bisect
    def dentro(x, z, P):
        c = False; j = len(P)-1
        for i in range(len(P)):
            if (P[i][1] > z) != (P[j][1] > z) and x < (P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0]: c = not c
            j = i
        return c
    nx, nz = 260, 100; X = [-1.6+3.2*i/nx for i in range(nx+1)]; Z = [-.65+1.35*j/nz for j in range(nz+1)]; O1, O2 = ojo(1), ojo(-1); vs = [(x, yy(x, z), z) for z in Z for x in X]; F = [[], []]
    for j in range(nz):
        for i in range(nx):
            x, z = (X[i]+X[i+1])/2, (Z[j]+Z[j+1])/2
            if dentro(x, z, per) and not dentro(x, z, O1) and not dentro(x, z, O2): b = j*(nx+1)+i; F[x > 0].append((b, b+1, b+nx+2, b+nx+1))
    for q, m in ((0, rojo()), (1, laca('B2'))): o = malla('a', vs, F[q], m); o.modifiers.new('s', 'SOLIDIFY').thickness = .08
    C3 = lambda P, d=.03: [(x, yy(x, z)-d, z) for x, z in P]; curva(C3(per+per[:1]), .05, l); [curva(C3(o+o[:1]), .045, l) for o in (O1, O2)]; curva(C3([(0, .20-.32*i/8) for i in range(9)]), .035, l); bola(0, yy(0, .36)-.05, .34, .13, jade()); [voluta(s*1.12, yy(1.12, .3)-.06, .30, .13, s, l, .16) for s in (1, -1)]
    for k in range(9): a = -.75+1.5*k/8; L = 1.05-.35*abs(a); g = nuevos(lambda: (curva([(0, -.30, .3, .5), (0, -.27, .3+L*.35, 1.2), (0, -.2, .3+L*.75, 1.5), (0, -.12, .3+L, .3)], .10, seda(('#1f9a78', '#f0b020', '#c4161e')[k % 3])),)); gira(g, a, 'Y', (0, 0, .2)); [setattr(o, 'location', o.location+Vector((0, .02, 0))) for o in g]
    [cinta(suave([(s*1.52, -.05, .32), (s*1.75, .2, .1), (s*1.70, .3, -.5), (s*1.95, .3, -1.0)], 8), .14, seda('#f0b020'), (.4, 1, 0), .02) for s in (1, -1)]
def p_bolsa():
    l, r = oro(), esmalte('#c4201a', .3); vs = [(-1.0, -.42, -1.35), (1.0, -.42, -1.35), (1.0, .42, -1.35), (-1.0, .42, -1.35), (-1.15, -.52, .75), (1.15, -.52, .75), (1.15, .52, .75), (-1.15, .52, .75), (0, 0, 0)]; o = malla('b', vs[:8], [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], r, False); o.modifiers.new('s', 'SOLIDIFY').thickness = .05; curva([vs[4], vs[5], vs[6], vs[7], vs[4]], .045, l)
    for y in (-.50, .50): curva(suave([(-.48, y*1.02, .55), (-.50, y, 1.05), (-.28, y*.9, 1.42), (0, y*.9, 1.52), (.28, y*.9, 1.42), (.50, y, 1.05), (.48, y*1.02, .55)], 8), .055, l); [cil(s*.48, y*1.04, .55, .10, .06, l, bis=.02) for s in (1, -1)]
    g = nuevos(lambda: (cil(0, 0, 0, .56, .06, l, bis=.02), cil(0, -.03, 0, .48, .06, blanco(), bis=.01), voluta(-.14, -.09, .06, .22, -1, l, .15), voluta(.14, -.09, .06, .22, 1, l, .15))); gira(g, .045, 'X'); mueve(g, 0, -.50, -.38); R = random.Random(1)
    for k in range(9): x, y = -.8+.2*k, R.uniform(-.2, .2); cinta(suave([(x, y, .55), (x+R.uniform(-.15, .15), y+.05, .85), (x+R.uniform(-.25, .25), y-.05, 1.08+R.uniform(-.1, .1))], 6), .36, papel_(('#fff3d8', '#bfe6d2')[k % 2]), (1, .5, 0), .015)
def p_hotel():
    # hotel de porcelana con las ventanas encendidas
    l, b = oro(), blanco(); lu, ap = emite('#ffb84d', 2.2), cristal('#1a3a5c'); caja(0, 0, -.12, 1.9, 1.3, 2.5, b, .05, 4); [caja(s*1.28, .08, -.52, .85, 1.1, 1.7, b, .05, 4) for s in (1, -1)]
    for z in (-.75, .0, .72, 1.12): caja(0, 0, z-.05, 1.98, 1.38, .06, l, .02)
    for s in (1, -1): [caja(s*1.28, .08, z, .93, 1.18, .06, l, .02) for z in (-.75, 0, .33)]
    for j, z in enumerate((-.42, .32, .86)[:2]+(0,)[:0]):
        for i in range(4): x = -.68+.453*i; m = lu if (i*3+j) % 5 else ap; caja(x, -.66, z, .27, .05, .42, m, .01); borde(rr(.29, .44, .03, x, z), -.69, .022, l); caja(x, -.72, z-.27, .36, .12, .05, l, .015)
        for s in (1, -1):
            if j == 0 or 1: [(caja(s*1.28+q, -.48, z if j == 0 else .17, .24, .05, .42 if j == 0 else .2, lu if (q > 0) == (s > 0) or j else ap, .01), borde(rr(.26, .44 if j == 0 else .22, .03, s*1.28+q, z if j == 0 else .17), -.51, .02, l)) for q in (-.2, .2)]
    for s in (1, -1): [caja(s*1.72, .08+q, -.42, .05, .24, .42, lu, .01) for q in (-.25, .25)]
    caja(0, -.70, .92, 1.62, .10, .44, laca('A2'), .04); borde(rr(1.62, .44, .05, 0, .92), -.76, .025, l); texto('HOTEL', 0, -.78, .915, .44, oro_vivo(), .03, .01, 1.4)
    # puerta, marquesina y escalones
    placa_plana(rr(.62, .72, .05, 0, -1.02), .06, lu, -.68, .01); [caja(x, -.72, -1.02, .04, .05, .72, l, 0) for x in (-.31, 0, .31)]; caja(0, -.95, -.60, 1.1, .7, .10, rojo(), .03); caja(0, -1.30, -.60, 1.12, .04, .14, l, .02); [cil(s*.48, -1.2, -1.0, .04, .74, l, 'Z', .01) for s in (1, -1)]; [caja(0, -.86-.12*k, -1.36-.05*k, 1.2+.1*k, .5, .08, b, .02) for k in range(3)]; caja(0, .02, -1.42, 3.6, 1.6, .10, laca('A1'), .04)
    for s in (1, -1): g = nuevos(lambda: (tejado4(.62, 0, .34, jade(), l, .16),)); mueve(g, s*1.28, .08, .36); g2 = nuevos(lambda: (giro([(0, -.12), (.12, -.12), (.15, .05), (0, .05)], laca('A2')), bola(0, 0, .18, .17, jade('#12702c', '#3aa845', '#a6e06a')))); mueve(g2, s*.72, -1.05, -1.22)
    g = nuevos(lambda: (tejado4(1.25, 0, .55, jade(), l, .26), giro([(0, .50), (.09, .52), (.12, .62), (.04, .72), (.06, .78), (0, .92)], l))); [setattr(o, 'scale', (1, .72, 1)) for o in g]; mueve(g, 0, 0, 1.18)
def p_avion():
    a = nuevos(lambda: avion()); gira(a, -.62, 'Z'); gira(a, .38, 'Y'); b = blanco(); g = nuevos(lambda: bolas([(x, .35, z, r, (1, .8, .9)) for x, z, r in ((-.55, -1.0, .26), (-.2, -.88, .36), (.22, -.96, .30), (.55, -1.05, .22), (.0, -1.08, .3))], b)); mueve(g, .75, 0, .02); l = oro(); voluta(.62, -.02, -1.0, .16, -1, l, .15); voluta(1.0, -.0, -1.02, .13, 1, l, .15)
def p_estetoscopio():
    l, r = oro(), laca('A2'); t = esmalte('#0f6a58', .25)
    for s in (1, -1): curva(suave([(s*.42, 0, 1.42), (s*.66, 0, 1.12), (s*.62, 0, .55), (s*.30, 0, .02), (0, 0, -.22)], 9), .065, l if 0 else t); curva(suave([(s*.42, 0, 1.42), (s*.60, 0, 1.24), (s*.665, 0, .98), (s*.655, 0, .75)], 8), .055, l); g = nuevos(lambda: bola(0, 0, 0, .13, blanco(), (1.3, 1, 1))); mueve(g, s*.36, 0, 1.46)
    curva(suave([(0, 0, -.18), (-.04, 0, -.62), (.22, 0, -1.12), (.80, 0, -1.30), (1.22, 0, -.92), (1.18, 0, -.40), (1.05, 0, -.10)], 10), .085, t); cil(0, 0, -.22, .13, .28, l, 'Z', .04)
    g = nuevos(lambda: (cil(0, 0, 0, .56, .20, l, bis=.06), cil(0, -.10, 0, .47, .06, blanco(), bis=.02), toro(0, -.11, 0, .47, .045, l), caja(0, -.16, 0, .13, .05, .46, esmalte('#c4201a'), .02), caja(0, -.16, 0, .46, .05, .13, esmalte('#c4201a'), .02))); mueve(g, .92, -.08, .32); cil(1.02, 0, -.16, .09, .22, l, 'Z', .02)
def p_birrete():
    l, n = oro(), M('raso').fin(Base_Color=srgb('#141a3a'), Roughness=.38, Sheen_Weight=.4, Coat_Weight=.4, Coat_Roughness=.2); 
    def todo():
        giro([(0, .28), (.86, .28), (.90, .1), (.92, -.42), (.84, -.46), (0, -.44)], n); toro(0, 0, -.40, .92, .05, l, (0, 0, 0)); t = nuevos(lambda: caja(0, 0, .36, 2.5, 2.5, .10, n, .03)); gira(t, math.pi/4); curva([(1.76*math.cos(a), 1.76*math.sin(a), .36) for a in [math.pi/2*k for k in range(5)]], .04, l); cil(0, 0, .44, .12, .08, l, 'Z', .03); se = seda('#f0b020')
        curva(suave([(0, 0, .47), (.5, -.62, .46), (.92, -.98, .40), (1.0, -1.06, .05), (1.0, -1.06, -.28)], 8), .035, se); bola(1.0, -1.06, -.30, .11, l); [curva([(1.0+.05*math.cos(a), -1.06+.05*math.sin(a), -.34), (1.0+.12*math.cos(a), -1.06+.12*math.sin(a), -.95)], .03, se) for a in [2*math.pi*k/12 for k in range(12)]]; toro(1.0, -1.06, -.44, .09, .03, rojo(), (0, 0, 0))
    g = nuevos(todo); gira(g, -.18, 'X'); d = nuevos(lambda: (cil(0, 0, 0, .23, 1.9, papel_('#fff2d4'), 'X', .02), cil(0, 0, 0, .245, .26, seda('#c4161e'), 'X', .02), [toro(s*.95, 0, 0, .16, .05, papel_('#fff2d4'), (0, math.pi/2, 0)) for s in (1, -1)], bola(0, -.25, 0, .11, l))); gira(d, .12, 'Y'); mueve(d, -.15, -.75, -.98)
def p_mazo():
    l, w = oro(), madera(0, 4)
    def todo(): giro([(0, -.85), (.42, -.85), (.52, -.78), (.52, -.52), (.42, -.46), (.42, .46), (.52, .52), (.52, .78), (.42, .85), (0, .85)], w); [toro(0, 0, z, .50, .055, l, (0, 0, 0)) for z in (-.65, .65)]; toro(0, 0, 0, .43, .07, l, (0, 0, 0))
    g = nuevos(todo); gira(g, math.pi/2, 'Y'); m = nuevos(lambda: (cil(0, 0, -1.25, .10, 2.1, w, 'Z', .03), giro([(0, -2.5), (.15, -2.46), (.18, -2.3), (.11, -2.15), (.12, -1.9), (0, -1.9)], jade()), toro(0, 0, -1.88, .13, .04, l, (0, 0, 0)), toro(0, 0, -.55, .12, .045, l, (0, 0, 0)))); h = g+m; gira(h, -.85, 'Y'); mueve(h, -.55, 0, .75); giro([(0, -1.25), (1.0, -1.25), (1.02, -1.1), (.85, -.98), (.82, -.84), (0, -.82)], laca('A2'), (-.62, .0, 0)); toro(-.62, 0, -1.08, .98, .05, l, (0, 0, 0)); toro(-.62, 0, -.84, .80, .035, l, (0, 0, 0))
def p_television():
    l = oro(); caja(0, .1, 0, 2.8, 1.2, 2.0, rojo(), .22, 7); placa_plana(rr(1.95, 1.55, .30, -.32, 0), .10, l, -.50, .04); placa_plana(rr(1.72, 1.32, .28, -.32, 0), .10, M('pan').fin(Base_Color=srgb('#0e4a66'), Roughness=.06, Coat_Weight=1, Emission_Color=srgb('#1590b8'), Emission_Strength=.55), -.56, .03)
    # el mundo en la pantalla: noticias
    for r, a in ((.42, 0),): toro(-.32, -.64, .10, .40, .035, oro_vivo()); curva([(-.32+.40*math.cos(t), -.64, .10+.13*math.sin(t)) for t in [2*math.pi*i/40 for i in range(41)]], .022, oro_vivo()); curva([(-.32+.17*math.cos(t), -.64, .10+.40*math.sin(t)) for t in [2*math.pi*i/40 for i in range(41)]], .022, oro_vivo())
    placa_plana(rr(1.45, .16, .05, -.32, -.48), .05, esmalte('#c4201a'), -.62, .01)
    for z in (.52, .08): cil(1.02, -.52, z, .20, .16, l, bis=.04); caja(1.02, -.62, z, .05, .06, .28, ebano(), .01)
    [caja(1.02, -.51, -.36-.12*k, .44, .04, .045, l, .01) for k in range(4)]; [curva([(-.1, .1, .98), (s*.85-.1, .1, 1.85)], .035, l) for s in (1, -1)]; [bola(s*.85-.1, .1, 1.86, .09, jade()) for s in (1, -1)]; giro([(0, .96), (.30, .98), (.22, 1.12), (0, 1.16)], l, (-.1, .1, 0)); [curva([(s*.95, y, -.95), (s*1.15, y*1.1, -1.42)], .07, l) for s in (1, -1) for y in (-.3, .5)]
def p_cohete():
    l, b, r = oro(), blanco(), rojo()
    def todo():
        giro([(0, -.95), (.42, -.95), (.58, -.4), (.62, .1), (.52, .72)], b); giro([(.525, .70), (.40, 1.12), (.20, 1.45), (0, 1.66)], r); toro(0, 0, .71, .53, .045, l, (0, 0, 0)); toro(0, 0, -.62, .53, .04, l, (0, 0, 0)); toro(0, -.58, .18, .25, .06, l); bola(0, -.56, .18, .22, cristal('#1c5a9a'), (1, .4, 1)); cil(0, -.52, -.36, .10, .12, l, bis=.03); giro([(0, -1.18), (.36, -1.18), (.28, -.94), (0, -.94)], l)
        corona(3, lambda k: gira(nuevos(lambda: placa_plana([(.44, -.18), (.96, -.78), (1.0, -1.30), (.40, -.86)], .11, r, 0, .03)), -math.pi/2+math.pi/2+.0)); fu = M('fuego'); z = fu.n('SeparateXYZ', {0: fu.n('TexCoord').outputs['Generated']}).outputs[2]; fu = fu.n('OutputMaterial', {0: fu.n('Emission', {0: fu.rampa(z, [(.1, '#ff3a10'), (.55, '#ff9a20'), (.95, '#fff0a0')]), 1: 2.0}).outputs[0]}) and fu.m; giro([(0, -2.15), (.10, -1.92), (.27, -1.55), (.30, -1.30), (.22, -1.16), (0, -1.15)], fu)
    gira(nuevos(todo), .48, 'Y')
def p_tintero():
    l = oro(); giro([(0, -1.2), (.92, -1.2), (1.0, -1.1), (.98, -.55), (.72, -.22), (.42, -.10), (.40, .10), (.50, .14), (.50, .24), (.34, .24), (.30, -.1), (0, -.12)], azul()); toro(0, 0, .19, .47, .05, l, (0, 0, 0)); toro(0, 0, -1.12, .97, .05, l, (0, 0, 0)); toro(0, 0, -.55, .98, .035, l, (0, 0, 0)); g = nuevos(lambda: (cil(0, 0, 0, .36, .06, l, bis=.02), texto('ñ', 0, -.05, .04, .62, oro_vivo(), .03, .01))); gira(g, .1, 'X'); mueve(g, 0, -.98, -.80); giro([(0, .12), (.31, .12)], liso('#0a0a18', .05))
    ps = [Vector(p) for p in suave([(0, 0, 0), (.16, 0, .9), (.55, 0, 1.75), (1.15, 0, 2.35)], 12)]; vs, fs = [], []; pl = seda('#d8322c'); n = len(ps)
    for i, p in enumerate(ps):
        t = i/(n-1); d = (ps[min(i+1, n-1)]-ps[max(0, i-1)]).normalized(); q = Vector((-d.z, 0, d.x)); w = .40*math.sin(math.pi*max(0, (t-.22)/.78)**.75)**.8 if t > .22 else 0
        for s in (-1, -.5, 0, .5, 1): vs.append(tuple(p+q*s*w*(1.15 if s < 0 else .85)+Vector((0, -.10*abs(s)*w-.05*math.sin(i*1.3)*abs(s)*w, -.10*abs(s)))))
    for i in range(n-1): fs += [(5*i+j, 5*i+j+1, 5*i+j+6, 5*i+j+5) for j in range(4)]
    f = nuevos(lambda: (malla('pluma', vs, fs, pl).modifiers.new('s', 'SOLIDIFY'), curva([(p.x, p.y-.02, p.z, 1.3-.9*i/n) for i, p in enumerate(ps)], .035, l)))
    for o in f:
        for m in o.modifiers: m.thickness = .03
    mueve(f, .08, 0, -.02)
def p_cadena():
    l = oro(); ms = [jade(), l, rojo()]
    def esl(m): pts = [(.62*math.cos(a)+(.42 if math.cos(a) > 0 else -.42), 0, .62*math.sin(a)*.92) for a in [2*math.pi*i/64 for i in range(64)]]; curva(pts+pts[:2], .20, m)
    for k, m in enumerate(ms): g = nuevos(lambda: esl(m)); gira(g, (.55, -.75, .55)[k], 'X'); mueve(g, (k-1)*1.36, 0, 0); gira(g, -.55, 'Y')
def p_jarron():
    # jarrón roto y reparado con oro: «se rompió», «fue reparado»
    l = oro(); P = [(0, -1.45), (.52, -1.45), (.56, -1.36), (.50, -1.25), (.92, -.55), (1.02, 0), (.86, .48), (.42, .84), (.36, 1.08), (.42, 1.32), (.60, 1.46), (.58, 1.52), (.50, 1.46), (.30, 1.2)]; giro(P, azul()); toro(0, 0, 1.49, .58, .045, l, (0, 0, 0)); toro(0, 0, -1.40, .55, .04, l, (0, 0, 0))
    def rad(z):
        for (r0, z0), (r1, z1) in zip(P[2:], P[3:]):
            if z0 <= z <= z1: return r0+(r1-r0)*(z-z0)/(z1-z0)
        return .5
    def grieta(pts, g=.05): curva([(rad(z)*1.005*math.sin(a), -rad(z)*1.005*math.cos(a), z, .7+.5*random.random()) for a, z in pts], g, oro_vivo())
    def zig(a, b, n=9): return [(a[0]+(b[0]-a[0])*i/n+(random.uniform(-.09, .09) if 0 < i < n else 0), a[1]+(b[1]-a[1])*i/n+(random.uniform(-.07, .07) if 0 < i < n else 0)) for i in range(n+1)]
    c = (.10, .02); [grieta(zig(c, q)) for q in ((-.35, .80), (.75, .55), (1.15, -.25), (.35, -.95), (-.55, -.75), (-1.0, .15))]; [grieta(zig(a, b, 6), .035) for a, b in (((-.45, .08), (-.75, .60)), ((.62, -.12), (.85, -.75)), ((-.22, -.36), (.0, -1.1)))]
def p_trofeo():
    l = oro(); giro([(0, -.35), (.20, -.35), (.42, -.15), (.80, .30), (.98, .95), (1.02, 1.30), (.96, 1.30), (.88, .92), (.6, .3), (0, .0)], l); toro(0, 0, 1.30, 1.0, .06, l, (0, 0, 0)); toro(0, 0, .88, .96, .03, l, (0, 0, 0)); giro([(0, -.95), (.52, -.95), (.40, -.82), (.16, -.70), (.12, -.55), (.24, -.44), (.12, -.34), (0, -.34)], l); caja(0, 0, -1.15, 1.35, 1.35, .42, laca('A2'), .05, 5); caja(0, 0, -.93, 1.18, 1.18, .06, l, .02); caja(0, 0, -1.40, 1.55, 1.55, .12, ebano(), .04)
    for s in (1, -1): curva(suave([(s*.96, 0, 1.08), (s*1.42, 0, 1.15), (s*1.55, 0, .72), (s*1.25, 0, .28), (s*.72, 0, .12)], 9), .085, l); voluta(s*1.28, 0, .62, .13, s, l, .18)
    st = [(q*math.sin(math.pi*k/5)*.42, q*math.cos(math.pi*k/5)*.42+.62) for k in range(10) for q in ((1 if k % 2 == 0 else .42),)]; g = nuevos(lambda: (placa_plana(st, .16, jade(), 0, .03), borde(st, -.08, .025, l))); gira(g, .28, 'X', (0, 0, .62)); mueve(g, 0, -.93, 0); placa_plana(rr(.95, .28, .04, 0, -1.15), .04, l, -.70, .01); texto('DELE', 0, -.73, -1.155, .27, laca('A2'), .02, .004, .8)
def p_interrogacion():
    l, j = oro(), jade(); ce = suave([(-.72, 0, .62), (-.60, 0, 1.12), (0, 0, 1.42), (.62, 0, 1.15), (.72, 0, .60), (.32, 0, .16), (.04, 0, -.10), (0, 0, -.52)], 10); curva([(*p[:3], .85+.25*math.sin(math.pi*i/len(ce))) for i, p in enumerate(ce)], .27, j); bola(-.72, 0, .62, .235, l); bola(0, 0, -.55, .235, l); bola(0, 0, -1.18, .33, j); toro(0, 0, -1.18, .34, .04, l, (0, 0, 0)); [toro(ce[i][0], 0, ce[i][2], .30, .045, l, r) for i, r in ((20, (0, math.pi/2, 0)), (54, (0, .72, 0)))]
    nu = blanco(); bolas([(x, .1, z, r, (1, .8, .85)) for x, z, r in ((-.75, -1.38, .24), (-.45, -1.32, .30), (.48, -1.34, .30), (.80, -1.40, .22), (0, -1.50, .30))], nu); voluta(-.55, -.22, -1.38, .13, -1, l, .16); voluta(.58, -.22, -1.40, .13, 1, l, .16)
def p_grafico():
    l = oro(); caja(0, 0, -1.22, 3.0, 1.0, .18, ebano(), .05); caja(0, 0, -1.11, 2.85, .88, .05, l, .02)
    for i, (h, m) in enumerate(((.75, laca('B1')), (1.15, jade()), (1.60, laca('A2')), (2.15, laton(.14)))): x = -1.02+.68*i; caja(x, 0, -1.08+h/2, .50, .56, h, m, .05, 5); borde([(x-.25, -1.06), (x+.25, -1.06), (x+.25, -1.08+h), (x-.25, -1.08+h)], -.275, .022, l)
    p = suave([(-1.35, -.45, -.05), (-.70, -.45, .42), (-.05, -.45, .55), (.62, -.45, 1.12), (1.10, -.45, 1.55)], 8); curva(p, .07, esmalte('#ff5a2a', .2)); d = nuevos(lambda: placa_plana([(-.05, -.20), (.42, 0), (-.05, .20)], .14, esmalte('#ff5a2a', .2), 0, .02)); gira(d, -.72, 'Y'); mueve(d, 1.10, -.45, 1.55); [bola(x, -.45, z, .12, l) for x, z in ((-.70, .42), (-.05, .55), (.62, 1.12))]
def p_esfera():
    # esfera armilar de aros anchos con el cielo en el centro: el paso del tiempo
    l = oro(); bola(0, 0, .35, .62, laca('B1')); toro(0, 0, .35, .64, .04, l, (0, 0, 0)); toro(0, 0, .35, .64, .04, l, (math.pi/2, .5, 0))
    def aro(r, w, m): giro([(r-.05, -w), (r+.05, -w), (r+.05, w), (r-.05, w), (r-.05, -w)], m, n=96)
    for r, w, m, a, b in ((1.42, .13, l, math.pi/2, .0), (1.24, .12, rojo(), 1.15, .75), (1.04, .10, jade(), .25, -.45)): g = nuevos(lambda: (aro(r, w, m), [toro(0, 0, z, r+.02, .03, l, (0, 0, 0)) for z in (w, -w)])); gira(g, a, 'X'); gira(g, b, 'Z' if a > 1.5 else 'Y'); mueve(g, 0, 0, .35)
    curva([(0, 0, -1.2), (0, 0, 1.98)], .05, l); bola(0, 0, 1.98, .13, jade()); giro([(0, -1.75), (.85, -1.75), (.90, -1.62), (.55, -1.50), (.22, -1.34), (.18, -1.06), (0, -1.04)], l); toro(0, 0, -1.62, .87, .05, rojo(), (0, 0, 0))
