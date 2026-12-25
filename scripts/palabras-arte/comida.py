# Comida y bebida de la sala Palabras (unidad 16 y las que repiten sus palabras). Taller: scripts/unidades-arte (materiales, luces y acabado).
from formas import *
R_ = math.radians
def piel(ps, rug=.32, sube=.42, grano=.4, esc=1.8, **k):
    # piel de fruta: el color cambia con la altura y con un poco de mancha
    m = M('piel'); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; f = m.mate('ADD', m.mate('ADD', m.mate('MULTIPLY', z, sube*.5), .5-grano/2), m.mate('MULTIPLY', m.ruido(m.pos(), esc, 5, .6), grano))
    return m.fin(Base_Color=m.rampa(f, ps), Roughness=rug, Subsurface_Weight=.08, Subsurface_Scale=.1, Coat_Weight=.5, Coat_Roughness=.12, **k)
def mota(a, b, e=14, rug=.6, c=.5, **k):
    m = M('mota'); r = m.ruido(m.pos(), e, 6, .4); return m.fin(Base_Color=m.rampa(r, [(c-.14, a), (c+.14, b)]), Roughness=rug, Normal=m.bump(r, .35, .03), **k)
def hoja_(x, y, z, L, an, a=0, inc=.5, mat=None, dobla=.25):
    # una hoja con nervio que sale de (x, y, z) hacia el ángulo «a»
    n = 14; vs = []
    for i in range(n+1):
        u = i/n; w = an*math.sin(math.pi*min(1, u*.96+.03))**.8
        for t in (-1, -.5, 0, .5, 1): vs.append((L*u, w*t, abs(t)*w*.35-dobla*L*u*u+L*u*math.tan(inc)))
    o = malla('hoja', vs, [(i*5+j, i*5+j+1, i*5+j+6, i*5+j+5) for i in range(n) for j in range(4)], mat or verde()); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03; o.modifiers.new('b', 'SUBSURF').render_levels = 1; o.rotation_euler = (0, 0, a); o.location = (x, y, z); return o
def verde():
    m = M('hojita'); v = m.ruido(m.pos(), 2.2, 4, .6); return m.fin(Base_Color=m.rampa(v, [(.3, '#145c14'), (.55, '#2f8f1c'), (.78, '#6cc024')]), Roughness=.32, Coat_Weight=.4, Subsurface_Weight=.08)
def plato(z=-.5, r=1.4, mat=None, borde_=True):
    # plato de porcelana con filo de oro
    m = mat or azul(); giro([(0, z-.16), (r*.5, z-.16), (r*.52, z-.1), (r*.72, z-.04), (r*.98, z+.12), (r, z+.17), (r*.96, z+.17), (r*.7, z+.04), (0, z+.02)], m); toro(0, 0, z+.165, r*.98, .03, oro(), (0, 0, 0)); toro(0, 0, z-.15, r*.5, .025, oro(), (0, 0, 0)); return z+.03
def tazon(mat, r=1.2, h=1.0, z=-.9, dentro=None, nivel=.78):
    giro([(0, z), (r*.42, z), (r*.45, z+.1), (r*.5, z+.12), (r*.86, z+.4*h), (r, z+h), (r*.95, z+h), (r*.8, z+.45*h), (0, z+.2)], mat); toro(0, 0, z+h, r*.975, .035, oro(), (0, 0, 0)); toro(0, 0, z+.05, r*.44, .03, oro(), (0, 0, 0))
    if dentro: giro([(0, z+h*nivel), (r*(.62+.3*nivel), z+h*nivel), (r*.8, z+h*nivel-.1)], dentro)
    return z+h*nivel
def palillos(x, y, z, l=2.4, a=.5):
    g = nuevos(lambda: [(curva([(-l/2, d, 0, .7), (l/2, d*1.5, 0, 1.2)], .055, rojo()), curva([(l/2-.35, d*1.45, 0), (l/2, d*1.5, 0)], .075, oro())) for d in (-.1, .1)]); gira(g, a, 'Z'); mueve(g, x, y, z); return g
def vidrio(h='#e8f6f8', t=.9):
    # cristal fino: transparente de frente y con brillo y color en los bordes (así lo de dentro conserva su color)
    m = M('fino'); f = m.n('LayerWeight', {0: .38}).outputs['Facing']; g = m.n('BsdfPrincipled', {'Base Color': srgb(h), 'Roughness': .04, 'Coat Weight': 1., 'Emission Color': srgb(h), 'Emission Strength': .04}).outputs[0]
    m.n('OutputMaterial', {0: m.n('MixShader', {0: m.rampa(f, [(.0, (1-t)*.35), (.7, .10+(1-t)*.6), (1., .72)]), 1: m.n('BsdfTransparent').outputs[0], 2: g}).outputs[0]}); return m.m
def liquido(h, e=.12): return M('liquido').fin(Base_Color=srgb(viva(h, 1.2, .95)), Roughness=.08, Coat_Weight=.6, Emission_Color=srgb(viva(h, 1.4, .9)), Emission_Strength=e*.8)
def lleno(p, mat):
    # líquido: mismo torno, pero con las esquinas vivas (sin redondear al suavizar)
    q = []
    for a, b in zip(p, p[1:]): q += [a, (a[0]+(b[0]-a[0])*.04, a[1]+(b[1]-a[1])*.04), (a[0]+(b[0]-a[0])*.96, a[1]+(b[1]-a[1])*.96)]
    return giro(q+[p[-1]], mat)
def cubo_hielo(x, y, z, t, a): o = caja(x, y, z, t, t, t, vidrio('#f4fcff', .7), .06); o.rotation_euler = (a, a*1.7, a*.6); return o
def aro_perfil(R, n=36): return [(R*math.cos(2*math.pi*i/n), R*math.sin(2*math.pi*i/n)) for i in range(n)]
def rodaja(x, y, z, r, carne, corteza, rot=(0, 0, 0), g=8):
    # rodaja de cítrico con sus gajos
    def f():
        cil(0, 0, 0, r, .1, corteza, 'Y', .03); cil(0, 0, 0, r*.9, .115, liso('#fff3d8', .4), 'Y', .01)
        for k in range(g):
            a = 2*math.pi*k/g; q = [(r*.12*math.sin(a), r*.12*math.cos(a))]+[(r*.82*math.sin(a+d), r*.82*math.cos(a+d)) for d in (-.31, -.15, 0, .15, .31)]; placa_plana(q[:1]+q[1:], .15, carne, 0, .03)
    o = nuevos(f); gira(o, rot[0], 'X'); gira(o, rot[1], 'Y'); gira(o, rot[2], 'Z'); mueve(o, x, y, z); return o

# hambre: el cuenco vacío y los palillos cruzados · sed: el vaso con su última gota
def p_hambre():
    tazon(azul(), 1.3, 1.05, -.95); l = oro(); giro([(0, -.72), (.6, -.68), (1.0, -.4)], blanco())
    g = nuevos(lambda: [(curva([(-1.55, d, 0, .8), (1.7, d*2.2, .0, 1.25)], .062, rojo()), curva([(1.3, d*2.05, 0), (1.7, d*2.2, 0)], .085, l)) for d in (-.12, .12)]); gira(g, -.5, 'Z'); mueve(g, 0, 0, .19); toro(0, 0, -.7, .32, .03, l, (0, 0, 0))
def p_sed():
    def v(): giro([(0, -1), (.6, -1), (.62, -.94), (.8, 1), (.75, 1), (.56, -.84), (0, -.84)], vidrio('#d8eef6', .82)); toro(0, 0, 1, .78, .035, oro(), (0, 0, 0)); toro(0, 0, -.97, .61, .04, oro(), (0, 0, 0))
    gira(nuevos(v), 2.02, 'Y'); a = agua_('#5fc4ee'); giro([(0, .42), (.05, .3), (.17, .02), (.23, -.16), (.2, -.32), (.1, -.41), (0, -.43)], a, (1.24, 0, -.62)); giro([(0, -1.42), (.62, -1.42), (.66, -1.39), (.5, -1.35), (0, -1.36)], a, (1.24, 0, 0)); toro(1.24, 0, -1.38, .86, .025, a, (0, 0, 0))
# desayuno: tostada con su huevo, y el café al lado
def taza(x, y, z, e, liq, mat):
    def f(): giro([(0, -.6), (.42, -.6), (.46, -.52), (.66, -.2), (.78, .5), (.73, .5), (.6, -.12), (0, -.4)], mat); lleno([(0, .4), (.752, .4), (.7, .2)], liq); toro(0, 0, .5, .755, .03, oro(), (0, 0, 0)); curva(suave([(.72, 0, .32), (1.08, 0, .34), (1.16, 0, -.02), (.9, 0, -.3), (.6, 0, -.28)], 8), .075, mat)
    g = nuevos(f); [setattr(o, 'scale', o.scale*e) or setattr(o, 'location', o.location*e) for o in g]; mueve(g, x, y, z); return g
def cruasan(x, y, z, e, rz=0):
    ma = mota('#c06a1c', '#f2b04e', 3.2, .32, .5, Coat_Weight=.5)
    def f():
        for i in range(9):
            t = (i-4)/4; a = t*1.25; r = .47*(1-.72*abs(t)**1.7); px, py = 1.0*math.sin(a), .75-1.0*math.cos(a); o = bola(px, py, r*.55, r, ma, (.62, 1, .86)); o.rotation_euler = (0, 0, a+.12*(1 if t > 0 else -1))
    g = nuevos(f); gira(g, rz); [setattr(o, 'scale', o.scale*e) or setattr(o, 'location', o.location*e) for o in g]; mueve(g, x, y, z); return g
def p_desayuno():
    z = plato(-.55, 1.55); cruasan(-.42, -.45, z, .92, .25); taza(.62, .32, z+.58, .95, liquido('#5a2d12', .02), rojo())
    for k in range(3): bola(-.95+.22*k, .55+.1*(k % 2), z+.14, .15, piel([(.2, '#ff7a6a'), (.6, '#c8102e')]))
# merienda: magdalena con su guinda
def p_merienda():
    n = 24; pa = rojo()
    vs = []
    for z, r in ((-1.0, .62), (-.1, .92)):
        for k in range(n*2): a = math.pi*k/n; q = r*(1+.055*(1 if k % 2 else -1)); vs.append((q*math.cos(a), q*math.sin(a), z))
    malla('papel', vs, [(k, (k+1) % (2*n), 2*n+(k+1) % (2*n), 2*n+k) for k in range(2*n)], pa, False).modifiers.new('s', 'SOLIDIFY').thickness = .04; cil(0, 0, -.98, .6, .05, pa, 'Z'); toro(0, 0, -.1, .93, .05, oro(), (0, 0, 0))
    giro([(0, .2), (.98, .02), (1.02, -.06), (.9, -.14), (0, -.2)], mota('#b8651e', '#eab05c', 5, .6)); cr = liso('#fff0dc', .35, Coat_Weight=.4, Subsurface_Weight=.2)
    curva([((.80*(1-u)**.75)*math.cos(u*20), (.80*(1-u)**.75)*math.sin(u*20), .12+1.0*u, 1.25-.75*u) for u in [i/150 for i in range(151)]], .23, cr); giro([(0, 0), (.62, .1), (.3, .7), (0, 1.1)], cr)
    bola(0, 0, 1.32, .23, piel([(.3, '#8a0a1c'), (.7, '#e0203a')], .15)); curva([(0, 0, 1.5), (.08, 0, 1.75), (.25, 0, 1.92)], .025, liso('#3f6a24'))
    R = random.Random(5)
    for _ in range(34): u = R.uniform(.08, .75); a = R.uniform(0, 6.28); r = .80*(1-u)**.75+.2; q = R.choice(('#c8102e', '#1d8a59', '#f2b942', '#2c5fb0')); o = cil(r*math.cos(a), r*math.sin(a), .16+u, .025, .15, esmalte(q), 'X', .01); o.rotation_euler = (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3))
# cena: la olla de barro que humea
def p_cena():
    b = mota('#5a2413', '#94452a', 4, .35, .5, Coat_Weight=.5); giro([(0, -1), (.9, -1), (1.25, -.7), (1.38, -.2), (1.3, .2), (1.22, .2), (1.2, -.2), (0, -.6)], b); toro(0, 0, .2, 1.27, .05, oro(), (0, 0, 0)); [toro(s*1.42, 0, -.08, .2, .07, b) for s in (1, -1)]
    giro([(0, .02), (1.2, .02)], liquido('#d8541c', .1)); R = random.Random(4)
    for k in range(7): a = k*.9; r = .3+.65*((k*.618) % 1); o = bola(r*math.cos(a), r*math.sin(a), .08, .22, blanco(), (1, 1, .7))
    for k in range(6): a = k*1.05+.4; o = toro(.78*math.cos(a), .78*math.sin(a), .13, .17, .08, esmalte('#f0683a'), (.7, .4, a))
    for k in range(9): hoja_(R.uniform(-.6, .6), R.uniform(-.6, .6), .1, .5, .16, R.uniform(0, 6.3), .3)
def p_pollo():
    # pollo asado en su plato
    z = plato(-.62, 1.65); a = mota('#a8500f', '#e89a38', 2.4, .22, .5, Coat_Weight=.8); f = fundido([(0, .05, .1, .86, (1.12, .92, .78)), (-.35, .05, .25, .66, (1, .95, .8)), (.55, 0, -.02, .6, (1, 1, .8))]+hueso((.35, -.62, -.12), (.98, -.52, .38), .42, .2)+hueso((.35, .7, -.12), (.98, .6, .38), .42, .2)+hueso((-.55, -.7, .05), (-.05, -.95, -.15), .2, .15)+hueso((-.55, .8, .05), (-.05, 1.0, -.15), .2, .15), a)
    for s in (-1, 1): y = -.5 if s < 0 else .58; curva([(.95, y, .36), (1.28, y+s*.03, .62)], .085, blanco()); [bola(1.32+.03*d, y+s*.05+.07*d, .68-.03*d, .11, blanco()) for d in (-1, 1)]; toro(1.08, y, .46, .13, .045, oro(), (0, .8, 0))
    for k in range(11): b = 2*math.pi*k/11; hoja_(1.12*math.cos(b), 1.12*math.sin(b), z, .5, .2, b+.5, .25)
    for k in range(5): b = 2*math.pi*k/5+.5; bola(1.2*math.cos(b), 1.2*math.sin(b), z+.17, .17, piel([(.2, '#ff8a5a'), (.6, '#d3212c')], .15))
def p_carne():
    # chuletón: grasa, magro veteado y hueso
    m = M('magro'); r = m.ruido(m.pos((1, 1, 1)), 2.6, 8, 2.2); magro = m.fin(Base_Color=m.rampa(r, [(.34, '#7c0f16'), (.55, '#c22a30'), (.66, '#e05a50'), (.72, '#ffd8c6')]), Roughness=.25, Coat_Weight=.6, Subsurface_Weight=.1); gr = liso('#fbe6cf', .4, Coat_Weight=.4, Subsurface_Weight=.2)
    c = suave([(-1.15, .1), (-.95, .85), (-.1, 1.08), (.75, .8), (1.0, .15), (.55, -.42), (.42, -1.1), (-.05, -1.3), (-.4, -.95), (-.65, -.45), (-1.15, .1)], 7)[:-8]; cx, cz = -.05, .05
    c = [(x, z) for x, z in [(p[0], p[1]) for p in suave([(a, b, 0) for a, b in [(-1.15, .1), (-.95, .85), (-.1, 1.08), (.75, .8), (1.0, .15), (.55, -.42), (.42, -1.1), (-.05, -1.3), (-.4, -.95), (-.65, -.45)]], 7)]]
    def f(): placa_plana(c, .62, gr, 0, .16); placa_plana([(cx+(x-cx)*.86, cz+(z-cz)*.86) for x, z in c], .72, magro, 0, .08); [curva([(.02, y, .98), (.0, y, .45), (.12, y, .12), (.5, y, .02), (.9, y, .1)], .09, blanco()) for y in (-.37, .37)]; [curva([(.12, y, .12), (.1, y, -.4), (.02, y, -.9)], .045, gr) for y in (-.37, .37)]
    gira(nuevos(f), -.18, 'Y')
    for k, (x, z) in enumerate(((-.9, -1.0), (-.62, -1.12), (-1.0, -.72))): g = nuevos(lambda: hoja_(0, 0, 0, .75, .14, 0, .1)); gira(g, R_(-60-30*k), 'Y'); mueve(g, .72, -.3, -.75)
def pez(mat, al):
    # pez de perfil, a lo largo de X
    n, a = 40, 20; vs = []
    for i in range(n+1):
        u = i/n; h = .62*math.sin(math.pi*min(1, u*.93+.03))**.75*(1-.35*u)+.03; w = h*.5
        for k in range(a): t = 2*math.pi*k/a; vs.append((-1.35+2.3*u, w*math.cos(t), h*math.sin(t)))
    malla('pez', vs, [(i*a+k, i*a+(k+1) % a, (i+1)*a+(k+1) % a, (i+1)*a+k) for i in range(n) for k in range(a)]+[tuple(range(a))], mat)
    placa_plana([(.85, .06), (1.2, .3), (1.6, .62), (1.44, 0), (1.6, -.62), (1.2, -.3), (.85, -.06)], .07, al, 0, .03); placa_plana([(-.55, .5), (-.2, .92), (.35, .72), (.6, .28), (0, .42)], .06, al, 0, .03); placa_plana([(-.2, -.45), (.1, -.8), (.32, -.45)], .06, al, 0, .03)
    for s in (-1, 1): bola(-1.0, s*.2, .12, .1, liso('#fffdf0', .2)); bola(-1.03, s*.27, .12, .055, tinta()); curva([(-.72, s*.24, .36), (-.62, s*.3, 0), (-.74, s*.23, -.34)], .025, al); placa_plana([(-.45, 0), (0, .2), (.05, -.16)], .04, al, s*.33, .015)
def p_pescado():
    m = M('escama'); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; v = m.n('TexVoronoi', {'Vector': m.pos((1.3, 1, 1)), 'Scale': 9}).outputs[0]; mat = m.fin(Base_Color=m.rampa(m.mate('ADD', m.mate('MULTIPLY', z, .8), .5), [(.12, '#f3f4ee'), (.5, '#b9cdd8'), (.85, '#2d5f8c')]), Metallic=.35, Roughness=.24, Coat_Weight=.9, Normal=m.bump(v, .5, .03))
    z0 = plato(-.8, 1.42, rojo()); g = nuevos(lambda: pez(mat, esmalte('#3f7ba8', .25))); gira(g, .3, 'X'); gira(g, .12, 'Y'); mueve(g, -.05, .1, z0+.68)
    am = piel([(.1, '#ffe05a'), (.8, '#f2b81c')]); [rodaja(x, y, z0+.2, .36, liso('#ffe678', .2, Coat_Weight=.8), am, (.9, 0, a)) for x, y, a in ((-.62, -.72, .2), (-.02, -.86, 0), (.58, -.72, -.2))]
    for k in range(5): hoja_(.6-.35*k, .75, z0, .5, .16, 1.2+.2*k, .35)
def p_pan():
    # hogaza con sus cortes y una barra
    c = mota('#a2571b', '#dd9a48', 3, .6, .5); h = liso('#f6dcae', .8)
    def barra():
        n, a = 44, 20; vs = []
        for i in range(n+1):
            u = i/n; r = .43*(1-abs(2*u-1)**4)**.6+.01
            for k in range(a): t = 2*math.pi*k/a; vs.append((-1.6+3.2*u, r*1.05*math.cos(t), r*.86*math.sin(t)))
        malla('b', vs, [(i*a+k, i*a+(k+1) % a, (i+1)*a+(k+1) % a, (i+1)*a+k) for i in range(n) for k in range(a)], c)
        for k in range(5): x = -1.05+.52*k; q = []
        for u in [i/12 for i in range(13)]: px, py = x-.24+.48*u, -.24+.48*u; rr_ = .43*(1-abs(px/1.6)**4)**.6; q.append((px, py, .86*rr_*math.sqrt(max(0, 1-(py/rr_/1.05)**2))-.035, .3+.9*math.sin(math.pi*u)))
        curva(q, .075, h)
    g = nuevos(barra); gira(g, .85, 'X'); gira(g, .5, 'Y'); g = nuevos(barra); gira(g, .85, 'X'); gira(g, -.5, 'Y'); mueve(g, 0, .62, 0)
def p_arroz():
    a = azul(); tazon(a, 1.25, 1.0, -1.05); R = random.Random(3); bl = M('arroz').fin(Base_Color=srgb('#fdf9ee'), Roughness=.45, Subsurface_Weight=.3, Subsurface_Scale=.05); L = []
    for _ in range(1700): q, r = R.uniform(0, 6.28), R.random()**.5; L.append((1.14*r*math.cos(q), 1.14*r*math.sin(q), -.1+.98*(1-r*r)**.62+R.uniform(-.03, .03), .062, (R.uniform(.7, 1.5), R.uniform(.7, 1.5), .75)))
    bolas(L, bl); giro([(1.15, -.14), (1.05, .28), (.8, .5), (.4, .8), (0, .86)], bl); palillos(.15, -.2, 1.0, 2.6, .5)
def p_pasta():
    z = plato(-.55, 1.6); pa = liso('#f4c45a', .3, Coat_Weight=.5, Subsurface_Weight=.1); R = random.Random(8)
    for k in range(46):
        r = R.uniform(.35, 1.0); h = .62*(1-(r/1.15)**2); a0 = R.uniform(0, 6.28); L = R.uniform(2.6, 5.4); e = R.uniform(.7, 1)
        curva([(r*math.cos(a0+t)*(1+.08*math.sin(3*t+k)), r*math.sin(a0+t)*e, z+.1+h+.07*math.sin(2.3*t+k)) for t in [L*i/40 for i in range(41)]], .058, pa)
    giro([(0, z+.55), (.7, z+.35), (.95, z+.05)], pa); to = piel([(.2, '#e8442a'), (.7, '#b8141c')], .2, .2); bolas([(R.gauss(0, .24), R.gauss(0, .24), z+.72+R.uniform(-.06, .08), R.uniform(.12, .2), (1.2, 1.2, .7)) for _ in range(26)], to)
    [hoja_(.02, 0, z+.88, .5, .18, a, .35) for a in (.3, 2.2, 4.2)]
def tallo_tomate(z, e=1.):
    ve = liso('#2f7a2a', .5)
    for k in range(6): a = 2*math.pi*k/6; curva([(0, 0, z, 1), (.22*e*math.cos(a), .22*e*math.sin(a), z+.05, 1), (.5*e*math.cos(a+.2), .5*e*math.sin(a+.2), z-.04, .15)], .06*e, ve)
    curva([(0, 0, z), (.04, 0, z+.25*e), (.14, 0, z+.42*e)], .055*e, ve)
def esfera_fruta(r, gajos, hundo, mat, sc=1., x=0, y=0, z=0):
    n, a = 40, 90; vs = []
    for i in range(n+1):
        t = math.pi*i/n
        for k in range(a): p = 2*math.pi*k/a; q = r*(1+gajos[1]*abs(math.sin(gajos[0]*p/2))*math.sin(t)); pol = hundo*math.exp(-(t/.42)**2)+hundo*.5*math.exp(-((math.pi-t)/.3)**2); vs.append((x+q*math.sin(t)*math.cos(p), y+q*math.sin(t)*math.sin(p), z+r*sc*(math.cos(t)-(pol if t < 1.57 else -pol))))
    return malla('f', vs, [(i*a+k, (i+1)*a+k, (i+1)*a+(k+1) % a, i*a+(k+1) % a) for i in range(n) for k in range(a)], mat)
def p_tomate():
    esfera_fruta(1.1, (6, .05), .22, piel([(.15, '#ff5a2a'), (.5, '#e0231f'), (.9, '#c21020')], .14, .3, .25), .84); tallo_tomate(.76, 1.15)
def p_lechuga():
    R = random.Random(2)
    def ver(a, b, c): return jade(a, b, c)
    capas = ((7, 1.18, 1.35, .72, .62, ver('#0f5a1c', '#2f8f24', '#66b83a')), (7, 1.0, 1.6, .74, .30, ver('#2a7a1e', '#5cae30', '#9ad458')), (5, .8, 1.75, .85, .02, ver('#4a9a2c', '#8fcf4a', '#c8ec86')), (4, .6, 1.78, 1.0, -.35, ver('#7abf46', '#b8e272', '#e2f6b0')))
    def ho(R0, h, w, abre, mat, rz, s):
        # hoja ancha en cuchara, con el borde rizado
        n, a = 18, 28; vs = []; ne = []
        def pt(u, t):
            an = w*(.35+.65*math.sin(math.pi*min(1, u*.62+.12))); th = an*t; r = R0*math.sin(math.pi*(.12+.46*u))+abre*u**3*.7; riz = u*u*abs(t)**1.5+u**7; return ((r+.10*riz*math.sin(t*16+s))*math.sin(th), -(r+.10*riz*math.sin(t*16+s))*math.cos(th), -1.05+h*u*(1-.10*t*t)+.07*riz*math.sin(t*21+s*2))
        for i in range(n+1):
            for j in range(a+1): vs.append(pt(i/n, j/a*2-1))
        o = malla('h', vs, [(i*(a+1)+j, i*(a+1)+j+1, (i+1)*(a+1)+j+1, (i+1)*(a+1)+j) for i in range(n) for j in range(a)], mat); o.modifiers.new('s', 'SOLIDIFY').thickness = .04; o.modifiers.new('b', 'SUBSURF').render_levels = 1; ne = [o]; cl = liso('#dcefae', .4)
        def ner(f, g, r): q = [pt(f(u), g(u)) for u in [i/12 for i in range(13)]]; ne.append(curva([(x*1.012, y*1.012, z, 1.15-u/12) for u, (x, y, z) in enumerate(q)], r, cl))
        ner(lambda u: u*.92, lambda u: 0, .055); [ner(lambda u, b=b: b+u*.3, lambda u, s_=s_: s_*u*.7, .022) for b in (.2, .38, .55) for s_ in (-1, 1)]; gira(ne, rz)
    for q, (n, R0, h, w, ab, m) in enumerate(capas): [ho(R0*R.uniform(.96, 1.04), h*R.uniform(.94, 1.05), w, ab, m, 2*math.pi*k/n+q*.5, R.uniform(0, 6)) for k in range(n)]
    bola(0, 0, .25, .52, ver('#8fcf4a', '#c8ec86', '#ecf9c4')); bola(0, 0, -1.0, .32, liso('#f2f6da', .5), (1, 1, .5))
def p_zanahoria():
    m = M('zan'); z = m.ruido(m.pos((.5, .5, 7)), 1.6, 5, .2); mat = m.fin(Base_Color=m.rampa(z, [(.3, '#d8540c'), (.6, '#ff8a1e')]), Roughness=.35, Coat_Weight=.4, Normal=m.bump(z, .4, .04))
    def f(e=1.):
        giro([(0, 1.0), (.2, 1.02), (.36, .92), (.42, .7), (.36, .1), (.22, -.7), (.09, -1.35), (.02, -1.65), (0, -1.68)], mat); R = random.Random(3)
        for k in range(9):
            a = 2*math.pi*k/9; L = R.uniform(.75, 1.1); curva([(0, 0, .95), (.12*math.cos(a), .12*math.sin(a), 1.35), (.42*L*math.cos(a), .42*L*math.sin(a), 1.0+L*.95, .5)], .035, liso('#3f8a2c'))
            for q in range(5): u = .45+.14*q; hoja_(.42*L*math.cos(a)*u, .42*L*math.sin(a)*u, 1.05+L*.85*u, .34, .1, a+(1 if q % 2 else -1)*.9, .6)
    a = nuevos(f); gira(a, .55, 'Y'); mueve(a, .1, -.25, 0); b = nuevos(f); gira(b, -.5, 'Y'); mueve(b, .05, .35, -.05)
def p_cebolla():
    m = M('ceb'); ang = m.n('SeparateXYZ', {0: m.pos()}); t = m.n('Math', {0: ang.outputs[0], 1: ang.outputs[1]}, operation='ARCTAN2').outputs[0]; w = m.n('TexNoise', {'Vector': m.n('CombineXYZ', {0: m.mate('MULTIPLY', t, 7), 1: 0., 2: ang.outputs[2]}).outputs[0], 'Scale': 1.3, 'Detail': 5}).outputs[0]
    mat = m.fin(Base_Color=m.rampa(w, [(.3, '#a4561a'), (.5, '#d88f38'), (.7, '#f3c67a')]), Roughness=.22, Coat_Weight=.7, Subsurface_Weight=.1); p = [(0, 1.75), (.05, 1.7), (.09, 1.3), (.16, 1.05), (.5, .82), (.95, .4), (1.12, -.05), (1.0, -.5), (.6, -.88), (.2, -1.0), (0, -1.0)]
    g = nuevos(lambda: giro(p, mat)); R = random.Random(1); g += nuevos(lambda: [curva([(0, 0, -.96), (.14*math.cos(a), .14*math.sin(a), -1.1), (.3*math.cos(a)*R.uniform(.5, 1.2), .3*math.sin(a), -1.25, .3)], .022, liso('#e2c590')) for a in [k*.7 for k in range(9)]]); mueve(g, -.45, .35, 0)
    bl = liso('#fdf6ea', .25, Coat_Weight=.6, Subsurface_Weight=.25); mo = liso('#c9d7a4', .4)
    def media():
        giro([(1.0, .02), (.93, -.35), (.62, -.68), (0, -.82)], mat); giro([(0, 0), (.97, 0), (.99, .02)], bl); [toro(0, 0, .012, r, .022, mo, (0, 0, 0)) for r in (.2, .38, .56, .74, .9)]
    h = nuevos(media); gira(h, 1.15, 'X'); gira(h, .3, 'Z'); mueve(h, .75, -.75, -.25)
def p_manzana():
    esfera_fruta(1.12, (5, .03), .3, piel([(.12, '#f3c24a'), (.36, '#e2402c'), (.8, '#b80d22')], .12, .5, .45, 2.4), .95); curva([(0, 0, .72), (.04, 0, 1.05), (.16, 0, 1.36, 1.3)], .055, liso('#5a3217')); hoja_(.06, 0, 1.12, .95, .3, -.3, .35)
def p_platano():
    am = piel([(.1, '#d89a04'), (.5, '#ffc400'), (.9, '#ffd21e')], .35, .2, .3); ti = liso('#4a3218', .6)
    for k, (rz, inc) in enumerate(((-.62, .25), (-.12, .08), (.38, .2))):
        def f():
            pts = [(1.45*math.cos(a), 0, 1.45*math.sin(a), .22+.95*math.sin(math.pi*min(1, .1+.86*u))**.55) for u in [i/36 for i in range(37)] for a in [R_(205+130*u)]]; o = curva(pts, .27, am); o.data.bevel_resolution = 1; o.data.splines[0].use_smooth = True
            curva([pts[0][:3]+(1.,), (pts[0][0]-.05, 0, pts[0][2]+.26, 1.2)], .09, piel([(.3, '#a8a02c'), (.7, '#d8c23a')])); bola(pts[-1][0]+.01, 0, pts[-1][2]+.03, .09, ti)
        g = nuevos(f); gira(g, inc, 'X'); gira(g, rz, 'Z', (-1.32, 0, 0))
    curva([(-1.34, 0, -.42), (-1.38, 0, -.12)], .17, piel([(.3, '#8a7a1c'), (.7, '#c0a828')])); cil(-1.385, 0, -.1, .15, .05, ti, 'Z')
def p_naranja():
    m = M('nar'); r = m.n('TexVoronoi', {'Vector': m.pos(), 'Scale': 15}).outputs[0]; c = m.ruido(m.pos(), 1.5); pi = m.fin(Base_Color=m.rampa(c, [(.3, '#ee6a00'), (.7, '#ff9208')]), Roughness=.34, Coat_Weight=.5, Normal=m.bump(r, .35, .03)); esfera_fruta(1.05, (1, 0), .06, pi, .97, -.42, .4)
    cil(-.42, .4, 1.0, .07, .05, liso('#5f7a2c'), 'Z'); hoja_(-.4, .38, .98, .85, .28, -.5, .3); ca = liso('#ff8408', .15, Coat_Weight=1, Emission_Color=srgb('#ff7a04'), Emission_Strength=.2)
    def media(): giro([(.92, 0), (.86, -.34), (.62, -.68), (0, -.9)], pi); giro([(0, 0), (.9, 0), (.92, .01)], liso('#fff0d0', .5))
    h = nuevos(media)
    for k in range(9): a = 2*math.pi*k/9; g = nuevos(lambda: placa_plana([(.1*math.sin(a), .1*math.cos(a))]+[(.8*math.sin(a+d), .8*math.cos(a+d)) for d in (-.28, -.14, 0, .14, .28)], .1, ca, 0, .03)); gira(g, math.pi/2, 'X'); h += g
    gira(h, 1.2, 'X'); gira(h, .3, 'Z'); mueve(h, .62, -.62, -.18)
def p_fresa():
    ro = piel([(.1, '#ff4a34'), (.5, '#e0142a'), (.95, '#f0503c')], .16, .35, .3); se = liso('#ffd86a', .3)
    def f(e, x, y, z, inc, rz):
        def g():
            p = [(0, .78), (.4, .8), (.78, .6), (.86, .3), (.74, -.15), (.46, -.7), (.18, -1.06), (0, -1.14)]; giro(p, ro); L = []
            for i in range(11):
                zz = .62-.155*i; r = next(a[0]+(b[0]-a[0])*(a[1]-zz)/(a[1]-b[1]) for a, b in zip(p[1:], p[2:]) if a[1] >= zz >= b[1]); n = max(4, int(r*15))
                L += [(r*1.0*math.cos(2*math.pi*(k+.5*(i % 2))/n), r*1.0*math.sin(2*math.pi*(k+.5*(i % 2))/n), zz, .036, (.8, .8, 1.5)) for k in range(n)]
            bolas(L, se); [hoja_(0, 0, .8, .72, .2, 2*math.pi*k/8, .12, None, .5) for k in range(8)]; curva([(0, 0, .8), (.03, 0, 1.05), (.16, 0, 1.25)], .05, liso('#4a8a2c'))
        o = nuevos(g); [setattr(q, 'scale', q.scale*e) or setattr(q, 'location', q.location*e) for q in o]; gira(o, inc, 'Y'); gira(o, rz, 'Z'); mueve(o, x, y, z)
    f(1, -.35, 0, .05, .12, 0); f(.72, .85, -.45, -.3, -.55, .3)
def p_uva():
    R = random.Random(6); mo = M('uva'); r = mo.ruido(mo.pos(), 2, 4, .5); mat = mo.fin(Base_Color=mo.rampa(r, [(.3, '#3c0f58'), (.55, '#7a2a96'), (.75, '#b06ac8')]), Roughness=.12, Coat_Weight=.8, Subsurface_Weight=.15, Subsurface_Scale=.2); n = [1, 5, 8, 9, 8, 6, 4, 1]; r_ = [.0, .42, .68, .74, .62, .45, .26, 0]
    for i, (k, q) in enumerate(zip(n, r_)): [bola(q*math.cos(2*math.pi*(j+.5*(i % 2))/k)+R.uniform(-.04, .04), q*math.sin(2*math.pi*(j+.5*(i % 2))/k), .85-.33*i+R.uniform(-.05, .05), .27, mat, (1, 1, 1.08)) for j in range(k)]
    ta = liso('#6a4a22', .6); curva(suave([(0, 0, .8), (.02, 0, 1.25), (-.1, 0, 1.6)], 6), .06, ta); curva([(-.38, 0, 1.55), (-.1, 0, 1.58), (.3, .05, 1.66)], .06, ta); curva([(.1+.2*u+.13*math.sin(u*14), .13*math.cos(u*14), 1.6-.6*u) for u in [i/40 for i in range(41)]], .022, liso('#5f9a34'))
    pts = [(0, 0), (.22, .12), (.5, .05), (.42, .3), (.75, .42), (.5, .6), (.52, .95), (.2, .8), (0, 1.12), (-.2, .8), (-.52, .95), (-.5, .6), (-.75, .42), (-.42, .3), (-.5, .05), (-.22, .12)]; g = nuevos(lambda: (placa_plana(pts, .06, verde(), 0, .025), [curva([(0, -.05, .05), (x*.8, -.05, z*.8)], .018, liso('#c3e08a')) for x, z in ((0, 1.05), (.5, .8), (-.5, .8), (.6, .42), (-.6, .42))])); gira(g, -1.15, 'Y'); gira(g, -.35, 'X'); mueve(g, .02, -.18, 1.5)
def p_sandia():
    ro = piel([(.2, '#ff5a52'), (.8, '#e01e34')], .18, .1, .6, 3); bl = liso('#f1f8d2', .4); m = M('corteza'); w = m.ruido(m.pos((3, 3, 3)), 1.4, 6, 1.6); ve = m.fin(Base_Color=m.rampa(w, [(.42, '#0f4a22'), (.52, '#3f9a3a'), (.6, '#8fcc5c')]), Roughness=.2, Coat_Weight=.8)
    def tajada(e=1.):
        a = [R_(180+180*i/30) for i in range(31)]; me = lambda r: [(r*math.cos(t), r*math.sin(t)+.6) for t in a]
        placa_plana(me(1.45), .62, ve, 0, .03); placa_plana([(x, z+.004) for x, z in me(1.36)], .632, bl, 0, .03); placa_plana([(x, z+.012) for x, z in me(1.25)], .646, ro, 0, .03)
        for s in (-1, 1): [bola(r*math.cos(R_(t)), s*.325, .6+r*math.sin(R_(t)), .075, tinta(), (.6, .35, 1.1)) for r, ts in ((.95, (205, 235, 265, 295, 325)), (.55, (215, 255, 295, 330))) for t in ts]
    g = nuevos(tajada); gira(g, .2, 'Y'); mueve(g, -.1, -.3, 0); h = nuevos(tajada); gira(h, -.35, 'Y'); gira(h, .35, 'Z'); mueve(h, .25, .55, .15)
def p_huevos():
    # tres huevos en su nido de paja, dentro de un cesto
    ce = mota('#8a5520', '#d8a04c', 6, .6); [toro(0, 0, -.95+.13*i, .82+.075*i, .085, ce, (0, 0, 0)) for i in range(6)]; [curva([((.8+.42*u+.09*(1 if (k+i) % 2 else -1))*math.cos(a), (.8+.42*u+.09*(1 if (k+i) % 2 else -1))*math.sin(a), -1+.75*u) for i, u in enumerate((0, .2, .4, .6, .8, 1))], .05, ce) for k in range(28) for a in [2*math.pi*k/28]]; toro(0, 0, -.18, 1.26, .1, rojo(), (0, 0, 0)); toro(0, 0, -.18, 1.38, .025, oro(), (0, 0, 0)); cil(0, 0, -.98, .8, .06, ce, 'Z')
    R = random.Random(2); pa = liso('#f0cc74', .6); [curva([(1.1*r*math.cos(a), 1.1*r*math.sin(a), -.28+R.uniform(0, .14)), (1.1*r*math.cos(a+.7), 1.1*r*math.sin(a+.7), -.16+R.uniform(0, .14)), (1.1*r*math.cos(a+1.3), 1.1*r*math.sin(a+1.3), -.26)], .022, pa) for _ in range(120) for r, a in [(R.uniform(.2, 1), R.uniform(0, 6.28))]]
    pr = [(max(.001, .5*math.sin(t)*(1-.12*math.cos(t))), .66*math.cos(t)) for t in [math.pi*i/26 for i in range(27)]]
    for k, (x, y, h, inc) in enumerate(((-.5, -.3, '#fbf3e2', -.2), (.5, -.32, '#e2a878', .22), (0, .48, '#f3d6b4', .05))): g = nuevos(lambda: giro(pr, liso(h, .3, Coat_Weight=.35, Subsurface_Weight=.1))); gira(g, inc, 'Y'); mueve(g, x, y, .32)
def cuchara(L=1.7, mat=None):
    m = mat or oro(); giro([(0, -.12), (.2, -.08), (.3, .02), (.27, .02), (.18, -.05), (0, -.08)], m); curva(suave([(.24, 0, 0), (.6, 0, .12), (L, 0, .55)], 8), .05, m); bola(L, 0, .55, .09, m)
def p_sopa():
    z = tazon(rojo(), 1.35, 1.05, -1.0, liquido('#f0a02c', .12), .8); R = random.Random(9)
    for k in range(6): a = k*1.05; r = .45+.3*(k % 2); cil(r*math.cos(a), r*math.sin(a), z+.03, .19, .1, esmalte('#ff8a24', .25), 'Z', .03)
    [bola(R.uniform(-.8, .8), R.uniform(-.7, .7), z+.03, .09, esmalte('#63b23c', .2)) for _ in range(16)]; [hoja_(R.uniform(-.5, .5), R.uniform(-.5, .5), z+.03, .4, .13, R.uniform(0, 6), .2) for _ in range(6)]
    g = nuevos(lambda: cuchara(1.9)); gira(g, .5, 'Z'); mueve(g, .15, .1, z+.16)
def p_ensalada():
    z = tazon(azul(), 1.45, 1.0, -1.05); R = random.Random(12); v = [jade('#2c7a26', '#63b13a', '#c6e88a'), jade('#5fa83a', '#a6d868', '#ecf8c0'), jade('#4a1238', '#8a2f5c', '#c87a94')]
    giro([(0, .15), (.7, .1), (1.2, -.2)], v[0])
    for k in range(44): a = R.uniform(0, 6.28); r = R.uniform(.05, 1.0); o = hoja_(r*math.cos(a)*.8, r*math.sin(a)*.8, .1+.25*(1-r), R.uniform(.6, .85), R.uniform(.24, .36), a+R.uniform(-.6, .6), R.uniform(.25, .8), v[k % 7 // 3 if k % 7 < 6 else 2], R.uniform(.3, .7))
    to = piel([(.2, '#ff6a3a'), (.7, '#d8182a')], .15); [bola(.72*math.cos(a), .72*math.sin(a), .52, .23, to) for a in (.4, 2.5, 4.4, 5.5)]
    for a in (1.4, 3.5, 5.0): g = nuevos(lambda: (cil(0, 0, 0, .3, .09, liso('#d8efb0', .3, Coat_Weight=.5), 'Z', .02), toro(0, 0, 0, .3, .035, jade('#0f4a1e', '#1f7a30', '#3f9a3a'), (0, 0, 0)))); gira(g, .5, 'X'); gira(g, a, 'Z'); mueve(g, .55*math.cos(a), .55*math.sin(a), .64)
    for a in (0.9, 3.0): g = nuevos(lambda: (giro([(0, .28), (.13, .2), (.2, 0), (.16, -.18), (0, -.24)], liso('#fffaf0', .25)))); gira(g, 1.3, 'Y'); gira(g, a, 'Z'); mueve(g, .3*math.cos(a), .3*math.sin(a), .72)
def vaso_(liq, h=1.0, r=.72, nivel=.7, vid=None):
    v = vid or vidrio(); giro([(0, -1.1), (r*.86, -1.1), (r*.88, -1.02), (r, h), (r*.95, h), (r*.82, -.92), (0, -.94)], v); toro(0, 0, h, r*.975, .03, oro(), (0, 0, 0)); toro(0, 0, -1.08, r*.87, .04, oro(), (0, 0, 0)); lleno([(0, -.92), (r*.83, -.92), (r*(.885+.045*nivel), nivel), (0, nivel)], liq); return r
def p_agua():
    # jarra de cristal y su vaso
    a = M('agua').fin(Base_Color=srgb('#2aa4e0'), Roughness=.05, Emission_Color=srgb('#2aa8ee'), Emission_Strength=.14, Coat_Weight=.7)
    def j(): giro([(0, -1.2), (.62, -1.2), (.8, -.9), (.84, -.4), (.6, .25), (.46, .7), (.56, 1.15), (.52, 1.15), (.42, .7), (.55, .2), (0, -1)], vidrio('#dff3fa')); lleno([(0, -1.12), (.58, -1.12), (.76, -.9), (.81, -.42), (.63, .1), (0, .1)], a); toro(0, 0, 1.15, .54, .035, oro(), (0, 0, 0)); toro(0, 0, -1.18, .62, .04, oro(), (0, 0, 0)); toro(0, 0, .7, .46, .04, oro(), (0, 0, 0)); curva(suave([(.5, 0, .98), (1.05, 0, 1.0), (1.2, 0, .3), (.8, 0, -.25)], 9), .075, vidrio('#bfe6f4', .6))
    g = nuevos(j); mueve(g, -.4, .3, .1); h = nuevos(lambda: vaso_(a, .55, .6, .25)); mueve(h, .75, -.6, 0); [cubo_hielo(.62+.24*k, -.62, .15+.05*k, .3, .4+k) for k in range(2)]
def p_cafe():
    giro([(0, -.78), (.7, -.78), (.8, -.7), (1.38, -.56), (1.42, -.5), (1.34, -.5), (.8, -.6), (0, -.62)], blanco()); toro(0, 0, -.5, 1.38, .03, oro(), (0, 0, 0)); taza(0, 0, .02, 1.05, liquido('#4a220c', .02), blanco())
    cr = liso('#f0cf9c', .35); g = nuevos(lambda: (curva(suave([(0, 0, -.3), (.3, 0, .0), (.28, 0, .22), (.08, 0, .24), (0, 0, .1), (-.08, 0, .24), (-.28, 0, .22), (-.3, 0, .0), (0, 0, -.3)], 6), .045, cr))); gira(g, -math.pi/2, 'X'); [setattr(o, 'scale', o.scale*.8) for o in g]; mueve(g, 0, 0, .455)
    gr = mota('#2c1208', '#5a2c14', 5, .3, .5, Coat_Weight=.6)
    for x, y, a in ((-1.0, -.55, .4), (-.72, -.82, 1.4), (-.35, -1.0, .1)): bola(x, y, -.42, .17, gr, (1.3, .9, .7)).rotation_euler = (0, 0, a); curva([(x-.17*math.cos(a), y-.17*math.sin(a), -.31), (x+.17*math.cos(a), y+.17*math.sin(a), -.31)], .022, tinta())
def p_zumo():
    vaso_(liquido('#ff8c00', .2), 1.1, .78, .78); ca = liso('#ffa52c', .15, Coat_Weight=1, Emission_Color=srgb('#ff8a14'), Emission_Strength=.12); rodaja(.82, -.05, .95, .56, ca, piel([(.2, '#ff9a22'), (.8, '#f07a0c')]), (0, .2, .25)); curva([(-.15, 0, -.5), (-.42, .05, 1.35), (-.48, .05, 1.62), (-.95, .05, 1.88)], .075, esmalte('#c8102e')); [cubo_hielo(-.1+.32*k, -.15+.25*k, .76, .34, .5+k) for k in range(2)]
    for k in range(4): z = 1.0+.17*k; toro(-.375-.026*k*1.0, .045, z, .076, .018, blanco(), (0, .12, 0))
def p_cerveza():
    vaso_(liquido('#f09a00', .22), 1.0, .85, .72); [curva([(.70*math.cos(a), .70*math.sin(a), -.95), (.80*math.cos(a), .80*math.sin(a), .55)], .055, vidrio('#fff2cc', .75)) for a in [2*math.pi*k/14 for k in range(14)]]; curva(suave([(.82, 0, .62), (1.42, 0, .66), (1.5, 0, -.1), (1.35, 0, -.66), (.76, 0, -.62)], 9), .12, vidrio('#fff0c8', .55))
    R = random.Random(5); es = liso('#fffaf0', .5, Subsurface_Weight=.25); bolas([(.68*r*math.cos(a), .68*r*math.sin(a), 1.02+.28*(1-r)+R.uniform(-.03, .05), R.uniform(.17, .27), (1, 1, .85)) for _ in range(70) for r, a in [(R.random()**.5*1.15, R.uniform(0, 6.28))]], es); giro([(0, 1.1), (.78, .95), (.8, .7), (0, .7)], es); bolas([(-.62, -.6, .82, .16, (1, 1, 1.2)), (-.7, -.56, .6, .12, (1, 1, 1.7)), (.2, -.86, .8, .14, (1, .8, 1.6))], es)
def p_vino():
    vi = liquido('#7a0420', .06); v = vidrio()
    def copa(): giro([(0, -1.5), (.6, -1.5), (.62, -1.46), (.12, -1.38), (.06, -1.2), (.06, -.55), (.14, -.42), (.55, -.12), (.74, .4), (.62, 1.02), (.585, 1.02), (.69, .4), (.5, -.08), (0, -.32)], v); lleno([(0, -.32), (.3, -.24), (.52, -.05), (.7, .36), (0, .36)], vi); toro(0, 0, 1.02, .6, .025, oro(), (0, 0, 0)); toro(0, 0, -1.47, .6, .03, oro(), (0, 0, 0)); toro(0, 0, -.5, .09, .035, oro(), (0, 0, 0))
    def bot(): giro([(0, -1.5), (.5, -1.5), (.56, -1.42), (.56, .25), (.48, .55), (.22, .85), (.19, 1.0), (.19, 1.6), (.23, 1.62), (.23, 1.74), (0, 1.74)], esmalte('#123a22', .08)); giro([(.2, 1.05), (.215, 1.05), (.225, 1.76), (0, 1.78)], rojo()); giro([(.565, -1.0), (.578, -1.0), (.578, .0), (.565, .0)], papel_()); [toro(0, 0, z, .575, .018, oro(), (0, 0, 0)) for z in (-.98, -.02)]; bola(0, -.57, -.45, .2, rojo(), (1, .25, 1)); toro(0, -.6, -.45, .2, .02, oro())
    mueve(nuevos(bot), -.5, .4, 0); g = nuevos(copa); mueve(g, .55, -.35, 0)
def p_sangria():
    ro = M('liquido').fin(Base_Color=srgb('#9c0420'), Roughness=.08, Coat_Weight=.6, Emission_Color=srgb('#b00020'), Emission_Strength=.1); v = vidrio('#ffe8e4')
    giro([(0, -1.2), (.7, -1.2), (.95, -.8), (.98, -.2), (.78, .45), (.66, .85), (.76, 1.2), (.71, 1.2), (.6, .85), (.72, .4), (.9, -.2), (0, -1.05)], v); lleno([(0, -1.12), (.67, -1.12), (.92, -.78), (.95, -.22), (.76, .42), (.68, .62), (0, .62)], ro); toro(0, 0, 1.2, .735, .035, oro(), (0, 0, 0)); toro(0, 0, -1.17, .7, .045, oro(), (0, 0, 0)); toro(0, 0, .85, .655, .035, oro(), (0, 0, 0)); curva(suave([(.7, 0, 1.0), (1.35, 0, 1.0), (1.5, 0, .2), (.95, 0, -.42)], 9), .1, vidrio('#f6b8b8', .5))
    ca = liso('#ffa52c', .15, Coat_Weight=1, Emission_Color=srgb('#ff8a14'), Emission_Strength=.12); co = piel([(.2, '#ff9a22'), (.8, '#f07a0c')]); rodaja(-.3, -.12, .98, .5, ca, co, (0, -.3, .2)); rodaja(-.05, -.92, -.35, .42, ca, co, (.05, .4, 0)); rodaja(.72, -.62, -.6, .34, ca, co, (0, .2, .75))
    cu = nuevos(lambda: (curva([(0, 0, -.5), (.35, 0, 1.75)], .06, madera(1)), bola(.37, 0, 1.82, .12, madera(1)))); mueve(cu, .1, .15, .3); [hoja_(.25, .1, .9, .6, .2, a, .5) for a in (-.9, .1, 4.6)]
