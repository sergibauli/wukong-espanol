# UNO, «Los cuatro mundos»: un paisaje por color, con el taller de scripts/lago-arte. La carta que se tira cambia el mundo.
#   red = Montaña de las Llamas (火焰山) · green = bosque de bambú (竹林) · blue = palacio del Rey Dragón (龙宫) · yellow = palacio del Cielo (天宫)
# Uso: python cuatro_mundos.py SALIDA red green-alto … [--escala=50] [--muestras=N] [--sin-mapa]
#   K[-alto].png (pintura) y mapa-K[-alto].png (R profundidad · G lava o agua · B lo que se mece). publicar-uno.py hace los WebP.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lago-arte'))
import lago, base, pabellones
from lago import *
base.HILOS = int(OP.get('hilos', 4))
P4 = {
    'red': dict(cie=[(.5, '#ffc25e'), (.54, '#ff8a38'), (.62, '#d23a1c'), (.76, '#6a1420'), (1, '#1c0714')], astro=('#ffd070', -.27, .16, .07, 3.2), nie=('#e2552a', 74), ini=16, bajo=(1.5, 18, 50, .55), cielof=.95, roca=('#1c1016', '#4a2a2a'), verde=('#2c161a', '#5e3430'), agua='#000000'),
    'green': dict(cie=[(.5, '#fffbd0'), (.54, '#eef7a8'), (.62, '#b4e08c'), (.76, '#5cb47c'), (1, '#1a6a54')], astro=('#fffbd0', -.12, .17, .085, 3.4), nie=('#e4f0a0', 40), ini=10, bajo=(1.6, 14, 40, .5), cielof=1., roca=('#3c4a3a', '#8a8e70'), verde=('#1f6a2c', '#7cc044'), agua='#0c5a4c'),
    'blue': dict(cie=[(.5, '#2fb6dc'), (.54, '#2aa6d6'), (.62, '#1f86cc'), (.76, '#3fb4e8'), (1, '#c8fbff')], astro=('#ffffff', 0, 3, .001, 1), nie=('#1478bc', 27), ini=5, bajo=(9, 900, 1, 0), cielof=.92, roca=('#1a3a5c', '#4a7c98'), verde=('#1d5c70', '#5cb0a0'), agua='#000000'),
    'yellow': dict(cie=[(.5, '#fff6cc'), (.54, '#ffe48e'), (.62, '#ffc24a'), (.76, '#f29a2e'), (1, '#b8602c')], astro=('#fffbe0', .0, .15, .115, 3.6), nie=('#ffe0a0', 90), ini=22, bajo=(3, 30, 70, .5), cielof=1., roca=('#a87a4c', '#e8c890'), verde=('#8a9a4a', '#dcc860'), agua='#000000'),
}
def aire(m, sh, P):
    c = m.n('CameraData').outputs['View Z Depth']; z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]; h, i0, i1, f1 = P['bajo']
    d = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', m.mate('MAXIMUM', m.mate('SUBTRACT', c, P['ini']), 0), -P['nie'][1])}, operation='EXPONENT').outputs[0])
    b = m.mate('MULTIPLY', m.n('Math', {0: m.mate('DIVIDE', z, -h)}, operation='EXPONENT').outputs[0], m.n('Clamp', {0: m.mate('DIVIDE', m.mate('SUBTRACT', c, i0), i1)}).outputs[0])
    m.n('OutputMaterial', {0: m.n('MixShader', {0: m.n('Clamp', {0: m.mate('MAXIMUM', d, m.mate('MULTIPLY', b, f1))}).outputs[0], 1: sh, 2: m.n('Emission', {0: srgb(P['nie'][0]), 1: P['cielof']}).outputs[0]}).outputs[0]}); return m.m
lago.niebla = base.nublar = aire
def cielo4(P, G, alto):
    s = C.scene; w = D.worlds.new('c'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); m = M.__new__(M); m.m, m.t = w, t
    d = m.n('TexCoord').outputs['Generated']; z = m.n('SeparateXYZ', {0: d}).outputs[2]; ast, ax, az, ar, af = P['astro']; ax *= .6 if alto else 1; v = Vector((ax, 1, az)).normalized()
    ang = m.n('Math', {0: m.n('VectorMath', {0: d, 1: tuple(v)}, operation='DOT_PRODUCT').outputs['Value']}, operation='ARCCOSINE').outputs[0]
    nub = m.ruido(m.n('Mapping', {0: d, 'Scale': (1.5, 1.5, 8)}).outputs[0], 2.4, 9, .8, .6); col = m.rampa(m.mate('ADD', m.mate('MULTIPLY', z, .95), .5), P['cie'])
    col = m.n('MixRGB', {0: m.mate('MULTIPLY', m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', nub, .48), 3)}).outputs[0], P.get('nubes', .6)), 1: col, 2: srgb(P['nie'][0])}).outputs[0]
    hal = m.mate('POWER', m.n('Clamp', {0: m.mate('SUBTRACT', 1, m.mate('DIVIDE', ang, ar*7))}).outputs[0], 2.6); col = m.n('MixRGB', {0: m.mate('MULTIPLY', hal, .9), 1: col, 2: srgb(ast)}).outputs[0]
    dis = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', ar, ang), 220)}).outputs[0]
    m.n('OutputWorld', {0: m.n('MixShader', {0: dis, 1: m.n('Background', {0: col, 1: P['cielof']}).outputs[0], 2: m.n('Background', {0: srgb(ast), 1: 1.6}).outputs[0]}).outputs[0]})
def terreno(alt, mat, x=34, y0=-15, y1=70, nx=260, ny=320, idx=0):
    vs = [(X, Y, alt(X, Y)) for j in range(ny+1) for Y in [y0+(y1-y0)*(j/ny)**1.6] for i in range(nx+1) for u in [2*i/nx-1] for X in [x*u*(.35+.65*abs(u))]]
    o = malla('suelo', vs, [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)], mat); o.pass_index = idx; return o
liso_ = lambda a, b, v: (lambda t: t*t*(3-2*t))(min(1, max(0, (v-a)/(b-a))))
rio = lambda y: 1.5*math.sin(y*.16+.7)
def plano_z(mat, z=0, idx=1): O.mesh.primitive_plane_add(size=500, location=(0, 180, z)); pon(mat); C.object.pass_index = idx; return C.object
def pena(L, k, x, y, z, r, s, al=1.):
    vs, na, nz = [], 22, 15
    for j in range(nz):
        for q in range(na):
            d = Vector((math.sin(math.pi*j/(nz-1))*math.cos(2*math.pi*q/na), math.sin(math.pi*j/(nz-1))*math.sin(2*math.pi*q/na), math.cos(math.pi*j/(nz-1)))); f = r*(1+.6*N.noise(d*1.5+Vector((s*3.1, s*5.7, 0)))+.22*N.noise(d*4+Vector((s, 0, 0)))); vs.append((x+d.x*f*1.2, y+d.y*f, z+d.z*f*al))
    L.malla(k, vs, [(j*na+q, (j+1)*na+q, (j+1)*na+(q+1) % na, j*na+(q+1) % na) for j in range(nz-1) for q in range(na)])
# ---------------- Montaña de las Llamas
def lava(P, f=2.4):
    m = M('lava'); g = m.n('NewGeometry').outputs['Position']; v = m.n('Mapping', {0: g, 'Scale': (1, .55, 1)}).outputs[0]; r = m.ruido(v, .9, 8, 1.4, .62); q = m.ruido(v, 3.2, 6, .6, .6)
    k = m.mate('ADD', m.mate('MULTIPLY', r, .8), m.mate('MULTIPLY', q, .22)); col = m.rampa(k, [(.34, '#fff0a0'), (.42, '#ffb03a'), (.49, '#f2501a'), (.56, '#7a1410'), (.64, '#1c0a0c')])
    fu = m.rampa(k, [(.34, 1.), (.5, .8), (.62, .12)]); return aire(m, m.n('Emission', {0: col, 1: m.mate('MULTIPLY', fu, f)}).outputs[0], P)
def basalto(P):
    # roca negra; las grietas hondas dejan ver el fuego
    m = M('basalto'); g = m.n('NewGeometry'); p = g.outputs['Position']; r = m.ruido(m.n('Mapping', {0: p, 'Scale': (1, 1, .5)}).outputs[0], 1.5, 9, .5, .66); w = m.n('TexVoronoi', {'Vector': m.n('Mapping', {0: p, 'Scale': (1, 1, .45)}).outputs[0], 'Scale': .75}, feature='DISTANCE_TO_EDGE').outputs[0]
    z = m.n('SeparateXYZ', {0: p}).outputs[2]; gr = m.mate('MULTIPLY', m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', .045, w), 30)}).outputs[0], m.n('Clamp', {0: m.mate('ADD', m.mate('SUBTRACT', 1, m.mate('DIVIDE', z, 3.2)), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .55), 5))}).outputs[0])
    return aire(m, bsdf(m, Base_Color=m.rampa(r, [(.3, '#170c12'), (.52, '#3a2026'), (.72, '#6c3e38')]), Roughness=.82, Normal=m.bump(r, 1., .25), Emission_Color=srgb('#ff6a1e'), Emission_Strength=m.mate('MULTIPLY', gr, 1.7)), P)
def volcan(x, y, h, r, P):
    vs, na, nz = [], 200, 90; kr = .13
    for j in range(nz+1):
        t = j/nz; ra = r*(kr+(1-kr)*(1-t)**1.9)
        for i in range(na): a = 2*math.pi*i/na; d = Vector((math.cos(a)*1.6, math.sin(a)*1.6, t*2.2)); k = 1+.16*N.noise(d*1.4)+.12*N.noise(Vector((math.cos(a)*6, math.sin(a)*6, t*1.3)))*(1.2-t); vs.append((x+math.cos(a)*ra*k, y+math.sin(a)*ra*k, t*h*(1+.05*N.noise(d*3)*(t > .85))))
    m = M('volcan'); p = m.n('NewGeometry').outputs['Position']; v = m.n('Mapping', {0: p, 'Location': (-x, -y, 0)}).outputs[0]; s = m.n('SeparateXYZ', {0: v}); an = m.n('Math', {0: s.outputs[1], 1: s.outputs[0]}, operation='ARCTAN2').outputs[0]; al = m.mate('DIVIDE', s.outputs[2], h)
    ce = m.ruido(m.n('CombineXYZ', {0: m.mate('MULTIPLY', an, 3.2), 1: m.mate('MULTIPLY', al, 1.6), 2: 0}).outputs[0], 1.5, 5, .5); ho = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', m.mate('ADD', ce, m.mate('MULTIPLY', al, .20)), .72), 14)}).outputs[0]; r_ = m.ruido(p, .5, 8, .4, .65)
    malla('volcan', vs, [(j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i) for j in range(nz) for i in range(na)], aire(m, bsdf(m, Base_Color=m.rampa(r_, [(.3, '#1c0e16'), (.7, '#5a2c30')]), Roughness=.9, Normal=m.bump(r_, 1., .6), Emission_Color=m.rampa(al, [(.2, '#ff4a14'), (.9, '#ffc850')]), Emission_Strength=m.mate('MULTIPLY', ho, 2.6)), P))
    O.mesh.primitive_circle_add(vertices=48, radius=r*kr*1.02, fill_type='NGON', location=(x, y, h*.985)); pon(emite('#ffd870', 4))
def rojo_(P, L, R, alto):
    pos = (17 if not alto else 7.5, 64); volcan(*pos, 21 if not alto else 24, 24 if not alto else 20, P); bz = basalto(P); w = 2.5 if not alto else 1.9
    def alt(x, y): q = abs(x-rio(y)); n = N.noise(Vector((x*.35, y*.35, 0)))+.5*N.noise(Vector((x, y, 3)))+.2*N.noise(Vector((x*2.6, y*2.6, 5))); return -.45+1.1*liso_(w-.5, w+1.1, q+.7*n)+liso_(w+1, 17, q)*(5.0+4.5*n)+.22*n
    terreno(alt, bz); plano_z(lava(P))
    for x, y, h, r in ((-13, 26, 11, 3.0), (-19, 34, 15, 4.2), (-9, 46, 9, 2.8), (12.5, 22, 7.5, 2.4), (-30, 52, 19, 6), (30, 40, 15, 5), (3, 72, 8, 4)): cerro(x*(.62 if alto else 1), y, h, r, 2.4, 1., bz)
    for i in range(46): y = R.uniform(-9, 34); s = R.choice((-1, 1)); pena(L, 'basalto', rio(y)+s*(w+R.uniform(-.9, 1.4)), y, .1, R.uniform(.16, .55), i, R.uniform(.7, 1.5))
    # puerta y torre en los riscos, con todas las luces encendidas
    with L.en(-7.6 if not alto else -3.9, 15.5 if not alto else 17, 1.35 if not alto else 1.2, .30, 1.25): guia(L)
    for i, y in enumerate((-4, 1, 6, 11, 17, 24)):
        for s in (-1, 1): x = rio(y)+s*(w+1.0); z = alt(x, y); L.cil('laca', x, y, z-.3, .07, 1.7); farol(L, x, y, z+1.5, .2, 'farol', .02)
    for y, e in ((-6, 260), (2, 420), (12, 700), (26, 1300)): l = luz('POINT', (rio(y), y, .9), e, '#ff6a20', 1.4); l.visible_glossy = False
    sol('#ffb070', 1.7, (-6, 9, 6)); sol('#ff8a68', .8, (6, -9, 7)); sol('#8a6aff', .35, (-9, -6, 9)); return {'basalto': lambda: bz}
# ---------------- Bosque de bambú
def musgo(P):
    m = M('musgo'); g = m.n('NewGeometry'); p = g.outputs['Position']; r = m.ruido(p, 1.1, 8, .4, .65); f = m.ruido(p, 9, 5); 
    return aire(m, bsdf(m, Base_Color=m.rampa(m.mate('ADD', m.mate('MULTIPLY', r, .75), m.mate('MULTIPLY', f, .25)), [(.3, '#1c4a22'), (.48, '#3f8a30'), (.62, '#7ab83e'), (.75, '#c0d860')]), Roughness=.95, Normal=m.bump(m.mate('ADD', r, f), .9, .1), Subsurface_Weight=.15, Subsurface_Scale=.1), P)
def verde_(P, L, R, alto):
    w = 1.9 if not alto else 1.45; mu = musgo(P)
    def alt(x, y): q = abs(x-rio(y)); n = N.noise(Vector((x*.4, y*.4, 1)))+.5*N.noise(Vector((x*1.2, y*1.2, 3))); return -.5+.95*liso_(w-.6, w+.7, q+.5*n)+liso_(w, 14, q)*(2.2+1.4*n)+.10*n
    terreno(alt, mu); agua(P); D.objects['agua_lago'].pass_index = 1
    for x, y, h, r_, p, an in MONTES[:12]: cerro(x*(.7 if alto else 1), y+26, h*1.1, r_, p, an, roca(P, False))
    cs = ['cana:#2f8f3f', 'cana:#5aa83c', 'cana:#8cbf4a', 'cana:#3f7a3a']; H4 = ['hoja:#2f9a3c', 'hoja:#6fc248', 'hoja:#b2dc5a', 'hoja:#1c6e38']; ps = []; B = 4.1 if not alto else 2.7
    for i in range(210 if not alto else 190):
        s = 1 if i % 2 else -1; y = -11+58*R.random()**1.25; x = s*(B+.13*max(0, 12-y)*(.35 if not alto else .1)+abs(R.gauss(0, 1))*(4.2 if not alto else 2.3)); x += rio(y)*.5; r = R.uniform(.07, .125); inc = R.uniform(-.055, .012)*s; z = alt(x, y)-.2; k = R.choice(cs); al = R.uniform(9, 14); z0 = z
        while z < z0+al:
            h = R.uniform(.62, .84); X = x+inc*(z-z0)*(1+.05*(z-z0)); rr = r*(1-.55*(z-z0)/al); L.giro(k, X, y, [(rr*.94, z), (rr*.9, z+h*.5), (rr*.94, z+h-.04), (rr*1.14, z+h-.015), (rr*.95, z+h)], 10); z += h
            if z-z0 > (2.6 if y > -4 else 3.6) and R.random() < .85:
                a0 = R.uniform(0, 6.28); lr = R.uniform(.5, 1.3); q = Vector((X, y, z)); e = q+Vector((math.cos(a0)*lr, math.sin(a0)*lr, .3)); L.tubo(k, [tuple(q), tuple(e)], .012, 4)
                for _ in range(16 if y < 14 else 9): t = R.uniform(.25, 1.05); v = q.lerp(e, t); ps.append((v.x, v.y, v.z, R.uniform(.3, .58)*(1 if y < 14 else 1.35), a0+R.uniform(-1.3, 1.3), R.uniform(-.95, .1)))
    hojitas_l(L, H4, ps, R, .10)
    # hierba y helechos en las orillas, piedras del arroyo y puente de losas
    hb = []
    for i in range(2600): y = R.uniform(-12, 30); s = R.choice((-1, 1)); x = rio(y)+s*(w+R.uniform(.0, 2.6)); hb.append((x, y, alt(x, y), R.uniform(.12, .4), R.uniform(0, 6.28), R.uniform(.5, 1.5)))
    hojitas_l(L, H4, hb, R, .09)
    for i in range(34): y = R.uniform(-9, 28); s = R.choice((-1, 1)); pena(L, 'piedra', rio(y)+s*(w+R.uniform(-.7, .5)), y, -.02, R.uniform(.14, .42), i, .75)
    n = 26; y = 11.5; X = lambda t: rio(y)+(t-.5)*2*(w+1.5)
    for s in (-.62, .62): L.tubo('laca', [(X(i/n), y+s, .5+1.0*math.sin(math.pi*i/n)+.62, 1) for i in range(n+1)], .055, 8); [L.caja('laca', X(i/8), y+s, .4+1.0*math.sin(math.pi*i/8), .09, .09, .78) for i in range(9)]; [L.bola('oro', X(i/8), y+s, 1.22+1.0*math.sin(math.pi*i/8), .075, n=10) for i in range(9)]
    for i in range(n): L.caja('tarima', X((i+.5)/n), y, .38+1.0*math.sin(math.pi*(i+.5)/n), 2*(w+1.5)/n*.9, 1.4, .08)
    with L.en(rio(24)+(2.3 if not alto else 1.0), 25, .1, -.1, 1.55 if not alto else 1.35): lecciones(L)
    for y in (-3, 3, 9, 15): s = 1 if y % 2 else -1; x = rio(y)+s*(w+.65); farolillo_piedra(L, x, y, alt(x, y)-.05)
    sol('#ffe89a', 6.4, (-5, 9, 7), .03); sol('#e8ffd0', 1.5, (5, -9, 9)); return {'musgo': lambda: mu}
def farolillo_piedra(L, x, y, z):
    L.prisma('losa', ngono(6, .2), [(0, 0)]) if 0 else None
    with L.en(x, y, z): L.giro('losa', 0, 0, [(.24, 0), (.24, .08), (.09, .14), (.08, .5), (.2, .58), (.2, .64)], 6); L.giro('luz:1', 0, 0, [(.13, .64), (.13, .86)], 6); [L.caja('losa', .14*math.cos(k*math.pi/3), .14*math.sin(k*math.pi/3), .64, .04, .04, .22, k*math.pi/3) for k in range(6)]; L.giro('losa', 0, 0, [(.34, .84), (.33, .9), (.12, 1.02), (.05, 1.06), (.05, 1.14), (0, 1.17)], 6)
def hojitas_l(L, cs, ps, R, an):
    por = {c: ([], []) for c in cs}
    for x, y, z, l, a, inc in ps:
        vs, fs = por[R.choice(cs)]; d = Vector((math.cos(a)*math.cos(inc), math.sin(a)*math.cos(inc), math.sin(inc))); la = d.cross(Vector((0, 0, 1))).normalized()*l*an; q = Vector((x, y, z)); b = len(vs); cae = Vector((0, 0, -l*.12)); vs += [tuple(q), tuple(q+d*l*.35+la), tuple(q+d*l+cae), tuple(q+d*l*.35-la)]; fs.append((b, b+1, b+2, b+3))
    for c, (v, f) in por.items(): L.malla(c, v, f, False)
# ---------------- Palacio del Rey Dragón
def arena(P, sol_=1.):
    # fondo de arena con la red de luz que dibuja el agua
    m = M('arena'); g = m.n('NewGeometry'); p = g.outputs['Position']; nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; r = m.ruido(p, .7, 6, .5); f = m.ruido(m.n('Mapping', {0: p, 'Scale': (1, 5, 1)}).outputs[0], 1.8, 4, 1.2)
    q = m.n('MixRGB', {0: .34, 1: p, 2: m.n('TexNoise', {'Vector': p, 'Scale': .8, 'Detail': 3}).outputs[1]}).outputs[0]; v = m.n('TexVoronoi', {'Vector': q, 'Scale': 1.5}, feature='DISTANCE_TO_EDGE').outputs[0]
    red = m.mate('MULTIPLY', m.mate('POWER', m.n('Clamp', {0: m.mate('SUBTRACT', 1, m.mate('MULTIPLY', v, 5.5))}).outputs[0], 3), m.n('Clamp', {0: nz}).outputs[0])
    return aire(m, bsdf(m, Base_Color=m.rampa(r, [(.3, '#3f7480'), (.55, '#7fa49c'), (.75, '#c4c49a')]), Roughness=.9, Normal=m.bump(f, .5, .08), Emission_Color=srgb('#a8fff0'), Emission_Strength=m.mate('MULTIPLY', red, .26*sol_)), P)
CORAL = ['coral:#ff4f5e', 'coral:#ff8a4a', 'coral:#ff7ab8', 'coral:#ffc04a', 'coral:#b05af0', 'coral:#ff5a3a']
def coral(L, R, k, x, y, z, h, niv=4):
    def ram(p, d, l, r, n):
        q = p+d*l; m = p.lerp(q, .5)+Vector((R.gauss(0, .06), R.gauss(0, .06), 0))*l; L.tubo(k, [(*p, 1), (*m, .9), (*q, .78)], r, 7); L.bola(k, *q, r*.95, n=8)
        if n: [ram(q, (d+Vector((R.uniform(-.75, .75), R.uniform(-.6, .6), R.uniform(-.05, .4)))).normalized(), l*R.uniform(.68, .86), r*.74, n-1) for _ in range(3 if n > 2 else 2)]
    ram(Vector((x, y, z-.05)), Vector((0, 0, 1)), h*.30, h*.052, niv)
def alga(L, R, k, x, y, z, h, a):
    n = 22; f = R.uniform(0, 6); an = R.uniform(.07, .14); vs = []
    for i in range(n+1): t = i/n; cx, cy = x+.22*h*.3*math.sin(t*5+f)*t, y+.1*math.cos(t*4+f); w = an*(1-t**3)*(1+.35*math.sin(t*26+f)); vs += [(cx-math.cos(a)*w, cy-math.sin(a)*w, z+t*h), (cx, cy+.03, z+t*h), (cx+math.cos(a)*w, cy+math.sin(a)*w, z+t*h)]
    L.malla(k, vs, [(3*i+j, 3*i+j+1, 3*i+j+4, 3*i+j+3) for i in range(n) for j in (0, 1)])
def azul_(P, L, R, alto):
    ar = arena(P); e = .62 if alto else 1.
    def alt(x, y): q = abs(x-rio(y)*.6); n = N.noise(Vector((x*.22, y*.22, 2)))+.35*N.noise(Vector((x*.7, y*.7, 4))); return -.2+.35*n+liso_(3.4*e, 15, q)*(3.2+2.6*n)
    terreno(alt, ar); Rk = roca(P, False)
    for x, y, h, r in ((-14, 22, 12, 2.6), (-10, 34, 9, 2.2), (15, 25, 14, 3.0), (22, 34, 18, 4), (-23, 32, 17, 4), (11, 42, 9, 2.6)): cerro(x*(.6 if alto else 1), y, h, r, 2.6, 1., Rk)
    for i in range(120):
        y = -11.5+34*R.random()**1.5; s = R.choice((-1, 1)); x = s*(2.7*e+abs(R.gauss(0, 1))*3.0*e)+rio(y)*.6; z = alt(x, y); t = R.random(); k = R.choice(CORAL)
        if t < .5: coral(L, R, k, x, y, z, R.uniform(.9, 2.3), 5 if y < 0 else 4 if y < 12 else 3)
        elif t < .72: pena(L, k, x, y, z+.05, R.uniform(.2, .5), i, .8); [L.tubo(k, [(x+dx, y+dy, z), (x+dx*1.25, y+dy*1.25, z+hh)], .10, 10) for dx, dy, hh in [(R.uniform(-.4, .4), R.uniform(-.3, .3), R.uniform(.4, 1.0)) for _ in range(6)]]
        else: [alga(L, R, R.choice(('alga:#1f9a6a', 'alga:#5ac07a', 'alga:#0f7a7a')), x+R.gauss(0, .3), y+R.gauss(0, .3), z, R.uniform(1.2, 3.6), R.uniform(0, 3)) for _ in range(6)]
    for i in range(30): y = R.uniform(-10, 26); s = R.choice((-1, 1)); x = s*R.uniform(2.4, 8)*e; pena(L, 'piedra', x, y, alt(x, y), R.uniform(.15, .6), i, .8)
    # el palacio, sobre su isla de mármol, y dos torres
    px = 0 if alto else 5.2
    with L.en(px, 21 if not alto else 23, -.1, -.12 if not alto else 0, 3.1 if not alto else 2.0): examen(L)
    for x, y, q in ((-6.4, 19, 1.35), (15.5, 27, 1.6)) if not alto else ((-3.9, 19, 1.0), (4.3, 27, 1.2)):
        with L.en(x, y, alt(x, y)-.15, 0, q): guia(L)
    for i, y in enumerate((-3, 2.5, 8, 13.5)):
        for s in (-1, 1): x = rio(y)*.6+s*2.05*e; z = alt(x, y); L.giro('marmol', x, y, [(.2, z-.1), (.2, z+.12), (.1, z+.2), (.08, z+.9), (.17, z+1.0), (.2, z+1.06)], 12); L.bola('perla', x, y, z+1.24, .2, n=20); l = luz('POINT', (x, y-.3, z+1.4), 26, '#a8fff4', .3); l.visible_glossy = False
    for x, y, z, e_, c in ((px, 15, 3, 900, '#ffc070'), (0, 4, 6, 260, '#80f0ff'), (-6, 14, 3, 300, '#ffc070')): l = luz('POINT', (x, y, z), e_, c, 1.); l.visible_glossy = False
    sol('#b8f4ff', 2.7, (-3, 3, 10), .15); sol('#ffd8c8', 1.1, (4, -9, 6)); return {'piedra': lambda: Rk}
# ---------------- Palacio del Cielo
def nubes_m(P, a='#ffeab4', b='#fffdf0'):
    m = M('nubes'); g = m.n('NewGeometry'); p = g.outputs['Position']; r = m.ruido(p, .8, 7, .3); nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]
    return aire(m, bsdf(m, Base_Color=m.rampa(nz, [(.0, '#dca458'), (.5, a), (.95, b)]), Roughness=1., Normal=m.bump(r, .5, .12), Subsurface_Weight=.3, Subsurface_Scale=.3, Emission_Color=srgb('#ffc890'), Emission_Strength=.06), P)
def nube_(L, R, x, y, z, w, n=24, k='nubes', al=.42):
    for _ in range(n): u = R.uniform(-1, 1); r = w*(.18+.26*(1-abs(u)**1.5))*R.uniform(.7, 1.15); L.bola(k, x+u*w, y+R.gauss(0, .24)*w, z+R.uniform(-.1, .22)*w*al*(1.2-abs(u)), r, (1.15, 1, .72), 26)
def moldes(R, mat, n=7):
    # cada nube: racimo de bolas fundido en una sola piel, con bultos pequeños encima
    ms = []
    for k in range(n):
        l = [(0, 0, 0, .62, (1.2, 1, .8))]
        for _ in range(26): a, u = R.uniform(0, 6.28), R.random()**.6; l.append((math.cos(a)*u*1.25, math.sin(a)*u*.8, R.uniform(-.1, .62)*(1-u*.75), R.uniform(.2, .46)*(1.12-u*.5), (1, 1, .92)))
        for _ in range(60): a, u = R.uniform(0, 6.28), R.random()**.5; l.append((math.cos(a)*u*1.5, math.sin(a)*u*.95, .55*math.sqrt(max(0, 1-u*u))+R.uniform(-.12, .12), R.uniform(.08, .2), (1, 1, 1)))
        o = bolas(l, mat); o.modifiers.clear(); q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = .038; q.use_smooth_shade = True; z = o.modifiers.new('s', 'SMOOTH'); z.iterations = 5; z.factor = .6
        C.view_layer.update(); me = D.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); D.objects.remove(o); me.materials.clear(); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); ms.append(me)
    return ms
def oro_(P, L, R, alto):
    nb = nubes_m(P); e = .55 if alto else 1.; ms = moldes(R, nb)
    def nube(x, y, z, t, ap=.62): o = D.objects.new('nube', R.choice(ms)); C.collection.objects.link(o); o.location = (x, y, z); o.scale = (t*R.uniform(.9, 1.25), t, t*ap*R.uniform(.85, 1.2)); o.rotation_euler = (0, 0, R.uniform(-.5, .5)+R.choice((0, math.pi)))
    piso = lambda x, y: -1.9+1.1*N.noise(Vector((x*.13, y*.13, 4)))+3.0*liso_(3.2*e, 17*e, abs(x-rio(y)*.6))
    y = -13.
    while y < 95:
        t = 1.9+max(0, y+13)*.085; an = (10+(y+17)*.82)*(1 if not alto else .62); x = -an
        while x < an: nube(x+R.uniform(-.4, .4)*t, y+R.uniform(-.4, .4)*t, piso(x, y)-.45*t+R.uniform(-.28, .22)*t, t*R.uniform(.7, 1.3), .95); x += t*1.55
        y += t*.95
    terreno(lambda x, y: piso(x, y)-.25, nb, 60, -15, 110, 90, 90)
    def altar(x, y, z, q, f, g=0):
        with L.en(x, y, z, g, q): f(L)
        for i in range(17): a = 2*math.pi*i/17; nube(x+math.cos(a)*2.15*q, y+math.sin(a)*1.9*q, z-.10*q-.28*q*(math.sin(a) < 0), q*R.uniform(.62, .95), .6)
        for i in range(9): a = 2*math.pi*i/9; nube(x+math.cos(a)*1.4*q, y+math.sin(a)*1.1*q, z-.85*q, q*R.uniform(.8, 1.1), .8)
    if not alto: altar(6.2, 21, 2.0, 2.7, examen, -.18); altar(-7.8, 18, 2.6, 1.7, guia, .2); altar(-16, 36, 7, 2.2, dialogos, .3); altar(21, 44, 10, 2.8, guia, -.2); altar(-3.5, 54, 5, 2.8, palabras, 0)
    else: altar(1.0, 26, 2.6, 1.9, examen, 0); altar(-3.9, 19, 2.0, 1.1, guia, .15); altar(5.4, 40, 8, 1.7, guia, -.1); altar(-5.8, 46, 8, 2.0, dialogos, .1)
    # camino de losas de jade que sube hacia el palacio
    for i in range(15): y = -7+1.75*i; x = rio(y)*.6; z = .06*i; L.giro('jade', x, y, [(0, z+.2), (.3, z+.24), (.62, z+.34), (.68, z+.48), (.62, z+.52), (0, z+.52)], 40); L.giro('oro', x, y, [(.66, z+.43), (.71, z+.46), (.71, z+.50), (.64, z+.53)], 40)
    for i in range(7):
        y = -5+4.2*i
        for s in (-1, 1): x = rio(y)*.6+s*2.0*e; z = .3+.1*i; L.cil('laca', x, y, z-1.5, .075, 3.0); L.bola('oro', x, y, z+1.62, .13, n=16); farol(L, x, y-.2, z+1.1, .2, 'farol', .1)
    sol('#fff0b8', 4.2, (-2, 9, 4.5), .05); sol('#fff0dc', 1.7, (-9, -3, 7)); sol('#ffb070', .4, (9, -4, 1)); return {'nubes': lambda: nb}
def mat4(q, P, extra):
    if q in extra: return extra[q]()
    if q.startswith('luz:'):
        m = M(q); em = m.n('Emission', {0: m.rampa(m.ruido(m.n('NewGeometry').outputs['Position'], 1.6, 3), [(.3, '#ff9a3c'), (.55, '#ffc068'), (.75, '#ffe6b0')]), 1: P.get('luz', 1.7)}); return aire(m, em.outputs[0], P)
    if q.startswith(('cana:', 'coral:', 'alga:')):
        m = M(q); c = q.split(':')[1]; p = m.n('NewGeometry').outputs['Position']; r = m.ruido(m.n('Mapping', {0: p, 'Scale': (1, 1, .3)}).outputs[0], 2.4, 5); col = m.n('HueSaturation', {'Value': m.rampa(r, [(.3, .6), (.7, 1.3)]), 'Color': srgb(c)}).outputs[0]
        a = dict(cana=dict(Roughness=.32, Coat_Weight=.5), coral=dict(Roughness=.55, Subsurface_Weight=.25, Subsurface_Scale=.1, Emission_Color=srgb(c), Emission_Strength=.16, Normal=m.bump(m.ruido(p, 26, 3), .5, .02)), alga=dict(Roughness=.5, Emission_Color=srgb(c), Emission_Strength=.10))[q.split(':')[0]]; return aire(m, bsdf(m, Base_Color=col, **a), P)
    if q == 'perla': m = M(q); return aire(m, bsdf(m, Base_Color=srgb('#ffffff'), Roughness=.15, Coat_Weight=1., Emission_Color=srgb('#c8fff6'), Emission_Strength=1.3), P)
    return hacer(q, 'A1', P, False)
MUNDO = {'red': rojo_, 'green': verde_, 'blue': azul_, 'yellow': oro_}
def escena(cod):
    k, alto = cod.split('-')[0], cod.endswith('alto'); P = dict(P4[k]); w, h = (1600, 900) if not alto else (900, 1600); F, hor = (1120, .43) if not alto else (1120, .33); cx, cy, cz = 0, -17, 3.7; G = dict(isl=[], cam=(cx, cy, cz), F=F, hor=hor, w=w, h=h)
    nueva(); random.seed(5); s = C.scene; s.render.film_transparent = False; s.render.threads = base.HILOS; cielo4(P, G, alto); L = Lote(); R = random.Random(11); t0 = time.time()
    extra = MUNDO[k](P, L, R, alto); mm = {}; L.saca(lambda q: mm.setdefault(q, None) or mm.__setitem__(q, mat4(q, P, extra)) or mm[q])
    for o in D.objects:
        if o.name.startswith(('hoja:', 'alga:', 'cana:')): o.pass_index = 2
    cam = persp((cx, cy, cz), (cx, 0, cz), F/max(w, h)*36, w, h); cam.data.clip_end = 900; cam.data.shift_y = -(.5-hor)*h/max(w, h)
    s.cycles.adaptive_threshold = .03; s.cycles.max_bounces = 4; s.cycles.transparent_max_bounces = 4; s.render.use_persistent_data = True; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = P.get('expo', 0)
    s.render.resolution_percentage = int(OP.get('escala', 100)); s.cycles.samples = int(OP.get('muestras', 48)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; print('MONTADO', cod, round(time.time()-t0), 's', flush=True)
    if 'solo-mapa' not in OP: foto(cod)
    if 'sin-mapa' in OP: return
    m = M('mapa'); dz = m.n('CameraData').outputs['View Z Depth']; ix = m.n('ObjectInfo').outputs['Object Index']; ig = lambda v: m.n('Math', {0: ix, 1: v, 2: .1}, operation='COMPARE').outputs[0]
    pr = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', dz, -26)}, operation='EXPONENT').outputs[0]); m.n('OutputMaterial', {0: m.n('Emission', {0: m.n('CombineColor', {0: pr, 1: ig(1), 2: ig(2)}).outputs[0], 1: 1.}).outputs[0]}); C.view_layer.material_override = m.m
    t = s.world.node_tree; t.nodes.clear(); bg = t.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 0, 0, 1); t.links.new(bg.outputs[0], t.nodes.new('ShaderNodeOutputWorld').inputs[0])
    s.cycles.use_denoising = False; s.render.dither_intensity = 0; s.view_settings.view_transform = 'Raw'; s.view_settings.exposure = 0; s.cycles.samples = 8; s.render.resolution_percentage = s.render.resolution_percentage//2; foto('mapa-'+cod)
def foto(n): t = time.time(); C.scene.render.filepath = os.path.join(ARG[0], n+'.png'); O.render.render(write_still=True); print('LISTO', n, round(time.time()-t), 's', flush=True)
if __name__ == '__main__':
    os.makedirs(ARG[0], exist_ok=True)
    for p in ARG[1:]: escena(p)
