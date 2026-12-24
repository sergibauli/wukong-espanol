# Los cuatro mundos del diccionario a pantalla completa, en 3D de verdad: picos de Guilin, agua que refleja, sol o luna y niebla por distancia.
# Uso: python3 scripts/botica-arte/mundos.py SALIDA pieza… [--rapido]   piezas: A1 A2 B1 B2 (1600 × 900), A1-alto … B2-alto (840 × 1400, móvil); cada una sale con su mapa, peana
import sys, os, math, random
ARG = [a for a in sys.argv[1:] if a != '--rapido']; RAPIDO = '--rapido' in sys.argv
sys.argv = [sys.argv[0], ARG[0]]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import botica as B
from botica import *
from mathutils import noise as N
NIV = {  # cielo del horizonte arriba · astro (color, dirección x, altura, tamaño) · sol (color, fuerza, desde) · niebla (color, distancia) · roca, verde · agua
    'A1': dict(cie=[(.5, '#fff0c4'), (.53, '#ffe0a0'), (.6, '#a9dcc0'), (.75, '#4fb0a6'), (1, '#1d7a86')], astro=('#fff6cc', -.17, .27, .06, 4), sol=('#ffe6a8', 5.5, (-9, 6, 7)), nie=('#ffe49a', 210), roca=('#3c4a3a', '#a09a78'), verde=('#0a5a30', '#6cc04a'), agua='#0c5a4c', cielof=1.),
    'A2': dict(cie=[(.5, '#f0a27e'), (.53, '#c9708e'), (.6, '#6c4a9c'), (.75, '#27307c'), (1, '#0a1040')], astro=('#ffeec2', .27, .24, .085, 2.4), sol=('#b9b6ff', 2.6, (9, 8, 9)), nie=('#b45f9e', 190), roca=('#2a2f5c', '#5a5c94'), verde=('#1b2c56', '#3e5a86'), agua='#0b1440', cielof=.85),
    'B1': dict(cie=[(.5, '#ffffff'), (.53, '#e3eef4'), (.6, '#a9cbe2'), (.75, '#4f86ba'), (1, '#17457f')], astro=('#ffffff', .26, .2, .05, 4), sol=('#ffffff', 4.2, (8, 3, 8)), nie=('#d2e6f6', 170), roca=('#2f4a68', '#6f8ca8'), verde=('#ffffff', '#dcebf6'), agua='#1b4a74', cielof=1.),
    'B2': dict(cie=[(.5, '#ffd46a'), (.53, '#ff9c3e'), (.58, '#e8503c'), (.68, '#9c2458'), (1, '#2a0a48')], astro=('#fff3b8', 0., .115, .12, 5), sol=('#ff9a58', 3.2, (-9, 7, 5)), nie=('#f0709a', 230), roca=('#3d1440', '#8a2f58'), verde=('#4a1a4a', '#c0503c'), agua='#4a1030', cielof=1.),
}
def nublar(m, sh, P):
    # aire: cuanto más lejos y más pegado al agua, más niebla
    c = m.n('CameraData').outputs['View Z Depth']; z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]
    d = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', c, -P['nie'][1])}, operation='EXPONENT').outputs[0])
    b = m.mate('MULTIPLY', m.n('Math', {0: m.mate('DIVIDE', z, -1.3)}, operation='EXPONENT').outputs[0], m.n('Clamp', {0: m.mate('DIVIDE', m.mate('SUBTRACT', c, 30), 60)}).outputs[0])
    f = m.n('Clamp', {0: m.mate('MAXIMUM', d, m.mate('MULTIPLY', b, .8))}).outputs[0]
    m.n('OutputMaterial', {0: m.n('MixShader', {0: f, 1: sh, 2: m.n('Emission', {0: srgb(P['nie'][0]), 1: P['cielof']}).outputs[0]}).outputs[0]}); return m.m
def bsdf(m, **i): return m.n('BsdfPrincipled', {k.replace('_', ' '): v for k, v in i.items()}).outputs[0]
def simple(h, P, rug=.6, luz_=0, **k):
    m = M('s'); return nublar(m, bsdf(m, Base_Color=srgb(h), Roughness=rug, Emission_Color=srgb(h), Emission_Strength=luz_*.27, **k), P)
def malla(nombre, vs, fs, mat, suav=True):
    me = D.meshes.new(nombre); me.from_pydata(vs, [], fs); o = D.objects.new(nombre, me); C.collection.objects.link(o); me.materials.append(mat)
    if suav: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def pico(x, y, h, r, s, mat):
    # un pico kárstico: ladera casi vertical y cima redonda, con grietas
    na, nz = 120, 90; vs, fs = [], []
    for j in range(nz+1):
        t = j/nz; perf = (1-t**1.9)**.62*(1+.5*(1-t)**6)
        for i in range(na):
            a = 2*math.pi*i/na; d = Vector((math.cos(a)*1.3+s*3.1, math.sin(a)*1.3+s*1.7, t*h/r*.75))
            k = 1+.45*N.noise(d*1.1)+.26*N.noise(d*2.6)+.10*N.noise(Vector((d.x*7, d.y*7, d.z*2.2)))+.05*N.noise(d*15)
            vs.append((x+math.cos(a)*r*perf*k, y+math.sin(a)*r*perf*k, -.5+t*h*(1+.1*N.noise(d*2))))
    for j in range(nz):
        for i in range(na): b = j*na; fs.append((b+i, b+(i+1) % na, b+na+(i+1) % na, b+na+i))
    malla('pico', vs, fs, mat)
def roca(P, nieve):
    m = M('roca'); g = m.n('NewGeometry'); nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; v = m.n('Mapping', {0: g.outputs['Position'], 'Scale': (1, 1, .35)}).outputs[0]
    r = m.ruido(v, 1.6, 9, .5, .65); u = m.ruido(g.outputs['Position'], 3.4, 8, .3, .7); base = m.rampa(r, [(.32, P['roca'][0]), (.68, P['roca'][1])]); ve = m.rampa(u, [(.35, P['verde'][0]), (.7, P['verde'][1])])
    f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .30 if nieve else .06), m.mate('MULTIPLY', m.mate('SUBTRACT', u, .5), 1.6)), 5)}).outputs[0]
    return nublar(m, bsdf(m, Base_Color=m.n('MixRGB', {0: f, 1: base, 2: ve}).outputs[0], Roughness=.9, Normal=m.bump(m.mate('ADD', r, u), .9, .16)), P)
def tejado(x, y, z, hx, hy, rx, ry, h, mat, alza=.22, n=24):
    # cubierta china: faldón cóncavo y esquinas que se levantan
    per = [(-1+2*i/n, -1) for i in range(n)]+[(1, -1+2*i/n) for i in range(n)]+[(1-2*i/n, 1) for i in range(n)]+[(-1, 1-2*i/n) for i in range(n)]; vs, fs, q = [], [], len(per)
    for j in range(13):
        t = j/12; e = t**.8
        for a, b in per: esq = (abs(a)*abs(b))**7; vs.append((x+a*(hx+(rx-hx)*e)*(1+.05*esq*(1-t)), y+b*(hy+(ry-hy)*e)*(1+.05*esq*(1-t)), z+h*(t**1.75)+alza*esq*(1-t)**2))
    for j in range(12):
        for i in range(q): fs.append((j*q+i, j*q+(i+1) % q, (j+1)*q+(i+1) % q, (j+1)*q+i))
    o = malla('tejado', vs, fs, mat); o.modifiers.new('s', 'SOLIDIFY').thickness = .05
def teja(c, P):
    m = M('teja'); p = m.n('NewGeometry').outputs['Position']; w = m.n('TexWave', {'Vector': p, 'Scale': 2.6}).outputs[1]
    return nublar(m, bsdf(m, Base_Color=srgb(c), Roughness=.3, Normal=m.bump(w, .5, .05)), P)
def pagoda(x, y, P, e=1., pisos=7):
    mu, co, te, lu, or_ = simple('#5a1a24', P), simple('#a8242a', P, .35), teja('#1c3a5e', P), simple('#ffb040', P, luz_=5), simple('#ffc860', P, .2, .5)
    caja(x, y, .15*e, 4.4*e, 4.4*e, .5*e, simple('#7c7490', P)); z = .4*e
    for k in range(pisos):
        w = (3.1-k*.3)*e; h = (1.05-k*.055)*e; caja(x, y, z+h/2, w*.62, w*.62, h, mu, 0)
        for s in (-1, 0, 1): caja(x+s*w*.19, y-w*.312, z+h*.48, w*.12, .03, h*.55, lu, 0); caja(x-w*.312, y+s*w*.19, z+h*.48, .03, w*.12, h*.55, lu, 0); caja(x+w*.312, y+s*w*.19, z+h*.48, .03, w*.12, h*.55, lu, 0)
        for a in (-1, -.36, .36, 1): cil(x+a*w*.33, y-w*.35, z+h/2, .035*e, h, co, 'Z', 0)
        z += h; tejado(x, y, z-.12*e, w*.62, w*.62, w*.27, w*.27, .42*e, te, .24*e); [bola(x+a*w*.63, y-w*.63, z-.02*e, .06*e, lu, (1, 1, 1.3)) for a in (-1, 1)]; z += .2*e
    cil(x, y, z+.6*e, .06*e, 1.4*e, or_, 'Z', 0); [toro(x, y, z+(.25+.2*i)*e, (.24-.035*i)*e, .03*e, or_, (0, 0, 0)) for i in range(5)]; bola(x, y, z+1.35*e, .11*e, or_)
def salon(x, y, z, w, P, doble=True):
    ro, te, lu, or_, ve = simple('#a8201c', P, .4), teja('#ffb01e', P), simple('#ffb648', P, luz_=4), simple('#ffcf6a', P, .25, .5), simple('#1d6a5c', P)
    p, h = w*.42, w*.17; caja(x, y, z+h/2, w*.86, p*.8, h, simple('#6a1418', P), 0); n = 9 if doble else 5
    for k in range(n+1): cil(x+(k/n-.5)*w*.94, y-p*.52, z+h/2, w*.011, h, ro, 'Z', 0)
    for k in range(n): caja(x+((k+.5)/n-.5)*w*.86, y-p*.405, z+h*.45, w*.86/n*.62, .03, h*.66, lu, 0)
    caja(x, y-p*.5, z+h*.97, w*.96, .1, h*.16, ve, 0); caja(x, y-p*.53, z+h*.97, w*.96, .06, h*.04, or_, 0); tejado(x, y, z+h, w*.6, p*.72, w*.44, p*.34, w*.075, te, w*.035); z2 = z+h+w*.075
    if doble: caja(x, y, z2+w*.02, w*.84, p*.64, w*.07, simple('#8a1a1c', P), 0); caja(x, y-p*.33, z2+w*.035, w*.8, .05, w*.02, lu, 0); z2 += w*.05; tejado(x, y, z2, w*.52, p*.55, w*.34, .06, w*.15, te, w*.04); z2 += w*.15
    else: tejado(x, y, z2-.02, w*.44, p*.34, w*.34, .05, w*.08, te, 0); z2 += w*.08
    caja(x, y, z2, w*.7, .14, w*.018, or_, 0); [bola(x+s*w*.35, y, z2+w*.018, w*.022, or_, (1, .7, 1.5)) for s in (-1, 1)]
def hojas(ps, mats):
    # cada hoja: rombo doblado
    por = [([], []) for _ in mats]
    for (x, y, z, L, a, inc) in ps:
        vs, fs = random.choice(por); d = Vector((math.cos(a)*math.cos(inc), math.sin(a)*math.cos(inc), math.sin(inc))); la = d.cross(Vector((0, 0, 1))).normalized()*L*.085; q = Vector((x, y, z)); b = len(vs)
        vs += [tuple(q), tuple(q+d*L*.35+la), tuple(q+d*L*.35-la), tuple(q+d*L*.4+Vector((0, 0, .02))), tuple(q+d*L+Vector((0, 0, -L*.18)))]; fs += [(b, b+1, b+3), (b, b+3, b+2), (b+1, b+4, b+3), (b+3, b+4, b+2)]
    for (vs, fs), m in zip(por, mats): malla('hojas', vs, fs, m, False)
def bambues(P, cerca):
    ca = [simple(c, P, .3, Coat_Weight=.5) for c in ('#2f8f3f', '#5aa83c', '#8cbf4a')]; ho = [simple(c, P, .5, .12, Subsurface_Weight=.4) for c in ('#2f9a3c', '#6fc248', '#b2dc5a', '#1c6e38')]; hs = []
    for i in range(34):
        s = 1 if i % 2 else -1; f = random.random(); y = -9.5+f*11; x = s*((y+14)*(.52*cerca)+random.uniform(0, 2.4)*(1 if cerca == 1 else .5)); r = random.uniform(.06, .12); inc = random.uniform(-.05, .02)*s; z = -.6; m = random.choice(ca)
        while z < 11:
            h = random.uniform(.6, .8); o = cil(x+inc*z, y, z+h/2, r, h-.02, m, 'Z', .012); z += h
            if z > 1.6 and random.random() < .75:
                a0 = random.uniform(0, 6.28); L = random.uniform(.5, 1.3); q = Vector((x+inc*z, y, z)); e = q+Vector((math.cos(a0)*L, math.sin(a0)*L, .35)); curva([tuple(q), tuple(e)], .012, m)
                for k in range(16): t = random.uniform(.25, 1); w = q.lerp(e, t); hs.append((w.x, w.y, w.z, random.uniform(.35, .65), a0+random.uniform(-1.3, 1.3), random.uniform(-.9, .15)))
    hojas(hs, ho)
def rama(pts, r0, r1, mat, nudos=.16, n=10):
    # tronco o rama: se afina hacia la punta y tiene nudos y vetas
    ps = [Vector(q) for q in suave(pts, 9)]; vs, fs = [], []; na = 18
    for i, q in enumerate(ps):
        t = i/(len(ps)-1); d = (ps[min(i+1, len(ps)-1)]-ps[max(i-1, 0)]).normalized(); u = d.cross(Vector((0, 1, .13))).normalized(); v = d.cross(u); r = (r0*(1-t)+r1*t)
        for k in range(na): a = 2*math.pi*k/na; w = u*math.cos(a)+v*math.sin(a); vs.append(tuple(q+w*r*(1+nudos*1.6*N.noise(q*2.3+w*1.4)+nudos*.6*math.sin(a*5+t*9))))
    for i in range(len(ps)-1):
        for k in range(na): b = i*na; fs.append((b+k, b+(k+1) % na, b+na+(k+1) % na, b+na+k))
    malla('rama', vs, fs, mat); return ps
def corteza(P):
    m = M('corteza'); g = m.n('NewGeometry'); q = m.n('Mapping', {0: g.outputs['Position'], 'Scale': (3, 3, 1)}).outputs[0]; r = m.ruido(q, 3.2, 8, .6, .8); nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]
    f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .55), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .5), 1.2)), 5)}).outputs[0]
    return nublar(m, bsdf(m, Base_Color=m.n('MixRGB', {0: f, 1: m.rampa(r, [(.35, '#2a1712'), (.65, '#7a4a34')]), 2: srgb('#f4f8ff')}).outputs[0], Roughness=.9, Normal=m.bump(r, .9, .08)), P)
def pino(x, y, z, s, P, nieve, giro_=1):
    # pino viejo de pintura china: tronco retorcido y copas en nubes con nieve encima
    co = corteza(P); g = giro_*s; tr = rama([(x-.1*g, y, z-1), (x+.25*g, y, z+.6*s), (x-.18*g, y, z+1.45*s), (x+.5*g, y, z+2.35*s), (x+1.0*g, y, z+3.0*s), (x+1.05*g, y, z+3.5*s)], .3*s, .06*s, co); hs, bl = [], simple('#ffffff', P, .55, .25, Subsurface_Weight=.3)
    v = [simple(c, P, .7) for c in ('#1f5a4a', '#123e38', '#3a8068')]
    for f, dx, h, w in ((.36, 1.7, 1.35, .95), (.46, -1.35, 1.75, .9), (.6, 2.15, 2.3, 1.0), (.72, -.55, 2.75, .8), (.84, 1.95, 3.15, .85), (1., 1.0, 3.6, .8)):
        a0 = tr[min(len(tr)-1, int(f*len(tr)))]; cx, cz = x+dx*g, z+h*s
        if f < 1: rama([tuple(a0), (a0.x*.62+cx*.38, y-.05*s, a0.z*.8+cz*.2-.16*s), (a0.x*.25+cx*.75, y+.04*s, a0.z*.25+cz*.75-.1*s), (cx+.25*w*g*(1 if dx > 0 else -1), y, cz)], .1*s, .02*s, co, .2)
        for _ in range(5):
            e = random.uniform(-.75, .75)*w*s; curva([(cx, y, cz-.05*s), (cx+e*.6, y+random.uniform(-.2, .2)*s, cz-.02*s), (cx+e, y+random.uniform(-.35, .35)*s, cz+.07*s)], .013*s, co)
        # cada copa, varias nubecillas de agujas
        for _ in range(11):
            q = random.uniform(-1, 1); ux, uy, ur = cx+q*w*.85*s, y+random.uniform(-.45, .45)*w*s, random.uniform(.2, .36)*s*(1.15-.45*abs(q)); uz = cz+random.uniform(0, .1)*s+(1-abs(q))*.12*s
            for _ in range(150):
                a, inc = random.uniform(0, 6.28), math.asin(random.uniform(-.15, 1)); l = ur*random.uniform(.55, .8); hs.append((ux+math.cos(a)*math.cos(inc)*ur*.5, uy+math.sin(a)*math.cos(inc)*ur*.5, uz+math.sin(inc)*ur*.35, l, a, inc*.8))
            if nieve: bolas([(ux+random.uniform(-.55, .55)*ur, uy+random.uniform(-.5, .5)*ur, uz+ur*random.uniform(.42, .56), ur*random.uniform(.22, .42), (1.45, 1.25, .55)) for _ in range(6)], bl)
    hojas(hs, v)
def barca(x, y, e, P):
    # sampán: casco curvo de tablas, toldo de bambú con nieve y farol en la proa
    m = M('tabla'); g = m.n('NewGeometry').outputs['Position']; r = m.ruido(m.n('Mapping', {0: g, 'Scale': (.8, 5, 9)}).outputs[0], 2.5, 6, .5); ma = nublar(m, bsdf(m, Base_Color=m.rampa(r, [(.3, '#3a1a10'), (.7, '#8a4a28')]), Roughness=.5, Normal=m.bump(r, .5, .03)), P)
    vs, fs, nx, ns = [], [], 40, 14
    for i in range(nx+1):
        t = -1+2*i/nx; an = (1-abs(t)**2.6)**.7*.42+.06; al = .30+.42*abs(t)**2.4*(1.25 if t > 0 else 1); fo = -.10+.34*abs(t)**2.8
        for k in range(ns+1): a = math.pi*k/ns; vs.append((x+t*1.75*e, y-math.cos(a)*an*e, (al+(fo-al)*math.sin(a)**.55)*e))
    for i in range(nx):
        for k in range(ns): b = i*(ns+1); fs.append((b+k, b+k+1, b+ns+2+k, b+ns+1+k))
    malla('casco', vs, fs, ma).modifiers.new('s', 'SOLIDIFY').thickness = .05*e
    for s_ in (0, ns): curva([vs[i*(ns+1)+s_] for i in range(nx+1)], .032*e, simple('#a8622e', P, .45))
    ca, ni = simple('#b88a4a', P, .7), simple('#ffffff', P, .55, .2); vs, fs = [], []
    for i in range(25):
        for k in range(17): a = math.pi*k/16; o = 1+.018*math.sin(i*2.1); vs.append((x+(-.55+1.15*i/24)*e, y-math.cos(a)*.40*e*o, (.30+math.sin(a)*.50*o)*e))
    for i in range(24):
        for k in range(16): b = i*17; fs.append((b+k, b+k+1, b+18+k, b+17+k))
    malla('toldo', vs, fs, ca).modifiers.new('s', 'SOLIDIFY').thickness = .03*e
    for i in (0, 6, 12, 18, 24): curva(vs[i*17:i*17+17], .02*e, simple('#6a3a1c', P, .6))
    bolas([(x+random.uniform(-.55, .6)*e, y+random.uniform(-.2, .2)*e, .80*e, random.uniform(.07, .13)*e, (1.6, 1.3, .5)) for _ in range(34)], ni)
    curva([(x-1.3*e, y, .45*e), (x-1.32*e, y, 1.05*e), (x-1.12*e, y, 1.16*e)], .02*e, ma); bola(x-1.1*e, y, .98*e, .10*e, simple('#ff8a28', P, luz_=6), (1, 1, 1.15)); cil(x-1.1*e, y, 1.10*e, .05*e, .03*e, ma, 'Z', .003)
    bola(x+.05*e, y-.36*e, .5*e, .05*e, simple('#ff9a38', P, luz_=5))
def mundo3(cod):
    k, alto = cod[:2], cod.endswith('alto'); P = NIV[k]; cerca = .34 if alto else 1.; nueva(); random.seed(5); s = C.scene; s.render.film_transparent = False; s.render.threads = 2
    w = D.worlds.new('c'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); m = M.__new__(M); m.m, m.t = w, t
    d = m.n('NewGeometry').outputs['Incoming'] if False else m.n('TexCoord').outputs['Generated']; z = m.n('SeparateXYZ', {0: d}).outputs[2]; ast, ax, az, ar, af = P['astro']; ax *= .42 if alto else 1
    dirA = Vector((ax, 1, az)).normalized(); dot = m.n('VectorMath', {0: d, 1: tuple(dirA)}, operation='DOT_PRODUCT').outputs['Value']; ang = m.n('Math', {0: dot}, operation='ARCCOSINE').outputs[0]; ar *= .8 if alto else 1
    nub = m.ruido(m.n('Mapping', {0: d, 'Scale': (1.6, 1.6, 9)}).outputs[0], 2.2, 7, .6, .6); col = m.rampa(m.mate('ADD', m.mate('MULTIPLY', z, .5), .5), P['cie'])
    fn = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', nub, .52), 2.4)}).outputs[0]; col = m.n('MixRGB', {0: m.mate('MULTIPLY', fn, .6), 1: col, 2: srgb(P['nie'][0])}).outputs[0]
    hal = m.mate('POWER', m.n('Clamp', {0: m.mate('SUBTRACT', 1, m.mate('DIVIDE', ang, ar*7))}).outputs[0], 2.6); col = m.n('MixRGB', {0: m.mate('MULTIPLY', hal, .8), 1: col, 2: srgb(ast)}).outputs[0]
    dis = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', ar, ang), 260)}).outputs[0]
    if k == 'A2': lunar = m.ruido(d, 16, 6, .4); tint = m.rampa(lunar, [(.38, '#e6bf86'), (.55, '#ffeec2'), (.7, '#fffbe8')]); est = m.n('TexVoronoi', {'Vector': d, 'Scale': 95}).outputs[0]; col = m.n('MixRGB', {0: m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', .085, est), 14)}).outputs[0], 1: col, 2: (1, .95, .85, 1)}).outputs[0]
    else: tint = srgb(ast)
    fondo = m.n('Background', {0: col, 1: P['cielof']}).outputs[0]; m.n('OutputWorld', {0: m.n('MixShader', {0: dis, 1: fondo, 2: m.n('Background', {0: tint, 1: af if k != 'A2' else 1.5}).outputs[0]}).outputs[0]})
    c, f, desde = P['sol']; L = D.lights.new('sol', 'SUN'); L.color = srgb(c)[:3]; L.energy = f; L.angle = .05; o = D.objects.new('sol', L); C.collection.objects.link(o); o.rotation_euler = (-Vector(desde)).to_track_quat('-Z', 'Y').to_euler()
    luz('AREA', (-4, -16, 9), 500 if k != 'B2' else 260, '#ffe9cc' if k != 'A2' else '#ffc9a0', 8, (0, 0, 2))
    # agua
    m = M('agua'); g = m.n('NewGeometry').outputs['Position']; r = m.ruido(m.n('Mapping', {0: g, 'Scale': (.55, 1.5, 1)}).outputs[0], 1.5, 5, .4, .5); q = m.ruido(g, .12, 3)
    sh = bsdf(m, Base_Color=srgb(P['agua']), Roughness=.045, Metallic=.35, IOR=1.33, Specular_IOR_Level=1., Normal=m.bump(m.mate('MULTIPLY', r, q), .22, .10)); O.mesh.primitive_plane_add(size=400, location=(0, 150, 0)); pon(nublar(m, sh, P))
    # picos: cerca a los lados, lejos por detrás; el centro queda abierto
    R = roca(P, k == 'B1'); e = .52 if alto else 1
    for x, y, h, r_ in ((-21, 26, 11, 4.2), (-14.5, 34, 8.5, 3.6), (20, 28, 9.5, 4.0), (27, 34, 14, 5), (-31, 40, 16, 6), (13, 46, 9.5, 4.2), (-9, 56, 11.5, 4.6), (4.5, 70, 9, 5), (24, 62, 17, 7), (-24, 66, 18, 7), (-44, 62, 17, 8), (46, 58, 19, 8), (-3, 95, 17, 7.5), (17, 100, 21, 9), (-19, 105, 22, 9), (40, 100, 23, 10), (-42, 104, 21, 10)):
        if k == 'B2' and abs(x) < 16 and y < 80: continue
        pico(x*e, y, h*(1.5 if alto else 1.32), r_*(.66 if alto else .8), x+y, R)
    if k == 'A1':
        bambues(P, cerca)
    if k == 'A2':
        pagoda(-9.2 if not alto else -3.3, 12 if not alto else 15, P, 1. if not alto else .82); [pico(x*(1 if not alto else .5), y, h, r_, x*3, R) for x, y, h, r_ in ((-10.5, 13.5, 1.2, 4.4), (12.5, 13, 1.6, 2.6))]
        lu, fa = simple('#ff9a30', P, luz_=7), simple('#ffb95a', P, luz_=3.4)
        for i in range(46): y = random.uniform(-6.5, 22); x = random.uniform(-1, 1)*(y+15)*.95*(1 if not alto else .36); t_ = random.uniform(.10, .16); bola(x, y, .13, t_, lu, (1, 1, .9)); cil(x, y, .03, t_*1.7, .05, simple('#d8507a', P) if i % 3 else fa, 'Z', .01)
    if k == 'B1':
        for x, y, z_, s_, g_ in ((-9.6, 2, .7, 1.7, 1), (10.8, 6, .6, 1.4, -1)): pico(x*(1 if not alto else .46), y+.6, 1.5, 2.6 if not alto else 1.6, x, R); pino(x*(1 if not alto else .46), y, z_, s_*(1 if not alto else .72), P, True, g_)
        barca(5.6 if not alto else 1.5, 5, 1.15 if not alto else .9, P)
    if k == 'B2':
        bl = simple('#e8c8a8', P, .5); y = 34 if not alto else 40; W = 19 if not alto else 13
        for q in range(3): caja(0, y, .35+q*.6, W*(1.75-.22*q), W*(.9-.12*q), .62, bl, .03); [cil((i/22-.5)*W*(1.74-.22*q), y-W*(.449-.06*q), .85+q*.6, .07, .5, bl, 'Z', .02) for i in range(23)]
        caja(0, y-W*.42, 1., W*.22, W*.2, 1.6, simple('#c89a7a', P), 0); salon(0, y, 1.85, W, P); [salon(sx*W*1.18, y+5, .4, W*.58, P, False) for sx in (-1, 1)]
        lu = simple('#ff8a2a', P, luz_=7)
        for i in range(34): yy = random.uniform(-6, 18); bola(random.uniform(-1, 1)*(yy+15)*.95*(1 if not alto else .36), yy, .1, random.uniform(.07, .11), lu)
    cam = persp((0, -14, 1.9), (0, 10, 3.3 if not alto else 3.4), 26 if not alto else 25, *((1600, 900) if not alto else (840, 1400))); cam.data.clip_end = 900; cam.data.sensor_fit = 'HORIZONTAL' if not alto else 'VERTICAL'
    s.view_settings.exposure = 0; s.cycles.adaptive_threshold = .03; s.cycles.max_bounces = 4; 
    saca('mundo-'+cod, 26, .1, 'Standard')
    # mapa para animarlo: R profundidad · G agua · B luces y astro (cielo: R y B llenos)
    m = M('mapa'); dz = m.n('CameraData').outputs['View Z Depth']; ge = m.n('NewGeometry'); alt_ = m.n('SeparateXYZ', {0: ge.outputs['Position']}).outputs[2]
    pr = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', dz, -40)}, operation='EXPONENT').outputs[0]); ag = m.mate('LESS_THAN', m.mate('ABSOLUTE', alt_, 0), .012)
    m.n('OutputMaterial', {0: m.n('Emission', {0: m.n('CombineColor', {0: pr, 1: ag, 2: 0.}).outputs[0], 1: 1.}).outputs[0]}); C.view_layer.material_override = m.m
    t.nodes.clear(); bg = t.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 0, 1, 1); t.links.new(bg.outputs[0], t.nodes.new('ShaderNodeOutputWorld').inputs[0])
    s.cycles.use_denoising = False; s.render.dither_intensity = 0; saca('mapa-'+cod, 8, 0, 'Raw')
def peana():
    # peana de laca y jade para el tesoro que está delante, vista un poco desde arriba
    nueva(); C.scene.render.threads = 2; mundo(.7, '#3a3a5e', '#ffe9c4'); luz('AREA', (-5, -7, 8), 1100, '#fff0d6', 4); luz('AREA', (7, -4, 3), 500, '#a9bfff', 4); luz('AREA', (0, 6, 5), 500, '#ffc777', 3); l = laton(.16)
    eb, ja = liso('#5a0f14', .16, Coat_Weight=1, Coat_Roughness=.04), liso('#2f9a78', .12, Coat_Weight=1, Subsurface_Weight=.3)
    cil(0, 0, -.55, 4.6, .5, eb, 'Z', .1); cil(0, 0, -.12, 4.1, .4, ja, 'Z', .08); cil(0, 0, .2, 3.5, .3, eb, 'Z', .08); cil(0, 0, .37, 3.1, .06, l, 'Z', .02); cil(0, 0, .41, 2.85, .05, ja, 'Z', .02)
    for z, r in ((-.3, 4.55), (-.8, 4.6), (.08, 4.05), (.35, 3.45)): toro(0, 0, z, r, .07, l, (0, 0, 0))
    for k in range(28):
        a = 2*math.pi*k/28; n0 = len(C.collection.objects); voluta(0, 0, 0, .2, 1 if k % 2 else -1, l, .16)
        for o in list(C.collection.objects)[n0:]: o.rotation_euler = (0, 0, a+math.pi/2); o.location = (4.62*math.cos(a), 4.62*math.sin(a), -.55)
    orto(9.8, 1000, 330, (0, -20, 4.0), (0, 0, -.2)); saca('peana', 64, .5)
if __name__ == '__main__':
    B.SAL = ARG[0]; B.RAP = RAPIDO
    for p in ARG[1:]: peana() if p == 'peana' else mundo3(p)
