# El reino del cielo de la portada: cuatro islas que flotan sobre un mar de nubes, en redondo alrededor de la cámara. Cada mundo es un trozo del
# mismo panorama (cilíndrico) a su hora del día: aprende al alba, escucha por la tarde, habla al ocaso y juega de noche. Los trozos se tocan, así que la cámara puede ir de uno a otro.
# Uso: python reino.py SALIDA aprende [aprende-m escucha …] [--escala=100] [--muestras=60] [--solo-mapa] [--sin-mapa] [--sin-tras]
#   MUNDO[-m].png (pintura), MUNDO[-m]-tras.png (lo que hay detrás de la isla), MUNDO[-m]-mapa.png y …-mapa-tras.png (R profundidad · G cascada, o la mitad si es nube · B luces).
# publicar.py hace los WebP.
import sys, os, math, random, time
_A = [a for a in sys.argv[1:] if not a.startswith('--')]; _O = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[1:] if a.startswith('--'))
sys.argv = [sys.argv[0]]; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lago-arte'))
import base, lago; from lago import *
ARG, OP = _A, _O
base.HILOS = int(OP.get('hilos', 4)); PI = math.pi; RAD = math.radians
OJO = 3.4                                                    # altura de la cámara
# trozo de cada vista: medio ancho y descentrado respecto a la isla (grados), alto en tangentes y tamaño
VISTAS = {'pc': (42, -12.6, -.39, .36, 2560, 1310), 'm': (32, 0, -.98, .40, 1480, 1828)}
ISLAS = [(-90, 25.5, .0), (-30, 27.5, .9), (30, 26., .3), (90, 25.5, .1)]   # ángulo, distancia, altura
MUNDOS = {'aprende': (0, 'alba'), 'escucha': (1, 'tarde'), 'habla': (2, 'ocaso'), 'juega': (3, 'noche')}
HORAS = {
    'alba':  dict(cie=[(.36, '#ffe6b8'), (.50, '#ffe9c2'), (.58, '#ffd9a8'), (.70, '#a9dcd6'), (.86, '#4fb0c8'), (1, '#2b7fae')], cf=1.0, nie='#ffe6cc', niebla=170, clave=('#ffe6bc', 2.5, (-7, -7, 5)), contra=('#ffbe6a', 4.4, (-.8, 1, .34)), amb=.85, ven=.8, far=1.3, exp=.02),
    'tarde': dict(cie=[(.36, '#dff2ff'), (.50, '#e6f6ff'), (.60, '#a8dcfb'), (.74, '#4fa8ec'), (1, '#1a62bd')], cf=1.0, nie='#dcf0ff', niebla=170, clave=('#fff6e4', 3.0, (-6, -7, 7)), contra=('#fff0cc', 2.4, (-.5, 1, .8)), amb=.8, ven=.6, far=1.2, exp=.0),
    'ocaso': dict(cie=[(.36, '#ffb070'), (.50, '#ffc27a'), (.57, '#ff8f5e'), (.68, '#e2577a'), (.84, '#7c3b8e'), (1, '#33246e')], cf=1.0, nie='#ff9a7c', niebla=190, clave=('#ffb98e', 2.2, (-7, -7, 4)), contra=('#ff9a3c', 5.6, (-.55, 1, .22)), amb=.85, ven=1.7, far=2.3, exp=.12),
    'noche': dict(cie=[(.36, '#4a4fa6'), (.50, '#5a5cb4'), (.58, '#41439a'), (.72, '#20246c'), (1, '#080b33')], cf=.75, nie='#4d50a8', niebla=120, clave=('#a9b8ff', 1.35, (-6, -8, 9)), contra=('#cdd8ff', 4.2, (-.6, 1, .6)), amb=.8, ven=2.9, far=3.6, exp=.22),
}
SOMBRA = {'alba': '#c3c6f2', 'tarde': '#c0d8ff', 'ocaso': '#a184ea', 'noche': '#5f6ae0'}   # color de lo que queda a la sombra
P = dict(nie=('#ffffff', 150), cielof=1., roca=('#6f6a6c', '#c9b9a0'), verde=('#3f7a3c', '#8cb552'))

def aire(m, sh, P_):
    # niebla por distancia (y más abajo, más): el color y la cantidad los pone cada hora
    d = m.n('CameraData').outputs['View Distance']; z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]
    q = m.n('Math', {0: m.mate('MAXIMUM', m.mate('SUBTRACT', d, 30), 0), 1: -150.}, operation='DIVIDE'); q.name = 'largo'
    f = m.mate('SUBTRACT', 1, m.n('Math', {0: q.outputs[0]}, operation='EXPONENT').outputs[0])
    b = m.mate('MULTIPLY', m.n('Clamp', {0: m.mate('DIVIDE', m.mate('SUBTRACT', -2.5, z), 7)}).outputs[0], .26)
    e = m.n('Emission', {0: srgb('#ffffff'), 1: 1.}); e.name = 'bruma'
    m.n('OutputMaterial', {0: m.n('MixShader', {0: m.n('Clamp', {0: m.mate('MAXIMUM', f, b)}).outputs[0], 1: sh, 2: e.outputs[0]}).outputs[0]}); return m.m
lago.niebla = base.nublar = aire

def polar(g, r): return r*math.sin(RAD(g)), r*math.cos(RAD(g))
def nuevos_():
    a = set(D.objects); return lambda: [o for o in D.objects if o not in a]

# --- materiales propios
def m_isla():
    m = M('isla'); g = m.n('NewGeometry'); p = g.outputs['Position']; nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; z = m.n('SeparateXYZ', {0: p}).outputs[2]
    r = m.ruido(m.n('Mapping', {0: p, 'Scale': (1, 1, .45)}).outputs[0], 1.5, 10, .6, .66); v = m.ruido(p, 2.6, 8, .2, .7); fino = m.ruido(p, 9, 6)
    franja = m.n('Math', {0: m.mate('MULTIPLY', m.mate('ADD', z, m.mate('MULTIPLY', r, 1.6)), 5.2)}, operation='SINE').outputs[0]
    ro = m.n('MixRGB', {0: m.n('Clamp', {0: m.mate('MULTIPLY', franja, .35)}).outputs[0], 1: m.rampa(r, [(.28, '#4c4650'), (.48, '#8d8078'), (.7, '#d8c6a6')]), 2: srgb('#a9876a')}).outputs[0]
    ve = m.rampa(m.mate('ADD', m.mate('MULTIPLY', v, .7), m.mate('MULTIPLY', fino, .3)), [(.32, '#2f6b34'), (.5, '#5f9a3e'), (.68, '#a8c95a')])
    f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .42), m.mate('MULTIPLY', m.mate('SUBTRACT', v, .5), 1.7)), 5)}).outputs[0]
    return aire(m, bsdf(m, Base_Color=m.n('MixRGB', {0: f, 1: ro, 2: ve}).outputs[0], Roughness=.88, Normal=m.bump(m.mate('ADD', r, m.mate('MULTIPLY', fino, .5)), .8, .12)), P)
def m_agua():
    m = M('cascada'); p = m.n('NewGeometry').outputs['Position']; r = m.ruido(m.n('Mapping', {0: p, 'Scale': (7, 7, .5)}).outputs[0], 1.3, 6, .3, .6)
    sh = m.n('MixShader', {0: .5, 1: bsdf(m, Base_Color=m.rampa(r, [(.32, '#7fc4e8'), (.5, '#d8f2ff'), (.62, '#ffffff')]), Roughness=.25, Specular_IOR_Level=.8), 2: m.n('Emission', {0: m.rampa(r, [(.3, '#8fd0ee'), (.6, '#ffffff')]), 1: .55}).outputs[0]}).outputs[0]
    return aire(m, m.n('MixShader', {0: m.rampa(r, [(.30, .55), (.45, 1.)]), 1: m.n('BsdfTransparent').outputs[0], 2: sh}).outputs[0], P)
def m_nube(suave_=.5, luz_=.38):
    # nube blanda: los cantos se deshacen y la luz la atraviesa
    m = M('nube'); g = m.n('NewGeometry'); p = g.outputs['Position']; fa = m.n('LayerWeight', {0: .5}).outputs[1]; r = m.ruido(p, .9, 8, .3, .62)
    sh = m.n('MixShader', {0: luz_, 1: bsdf(m, Base_Color=srgb('#ffffff'), Roughness=1., Specular_IOR_Level=0., Normal=m.bump(r, .14, .4)), 2: m.n('BsdfTranslucent', {0: srgb('#fff6ec')}).outputs[0]}).outputs[0]
    al = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', m.mate('ADD', m.mate('SUBTRACT', 1, fa), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .5), .9)), .10), 1/suave_)}).outputs[0]
    o = aire(m, m.n('MixShader', {0: al, 1: m.n('BsdfTransparent').outputs[0], 2: sh}).outputs[0], P)
    # la niebla no debe rellenar los bordes transparentes
    t = m.t; out = [n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'][0]; mix = out.inputs[0].links[0].from_node
    t.links.new(m.n('MixShader', {0: al, 1: m.n('BsdfTransparent').outputs[0], 2: mix.outputs[0]}).outputs[0], out.inputs[0]); t.links.new(sh, mix.inputs[1]); return o

# --- formas
def peñon(L, R0, H, sem, na=260, nt=46, nb=90):
    # isla: prado ondulado arriba y, debajo, una raíz de roca con crestas y terrazas que acaba en punta
    vs = []; S = Vector((sem*7.3, sem*3.1, 0))
    def borde(a): d = Vector((math.cos(a), math.sin(a), 0)); return R0*(1+.20*N.noise(d*1.1+S)+.11*N.noise(d*2.9+S)+.05*N.noise(d*7+S))
    B = [borde(2*PI*i/na) for i in range(na)]
    for j in range(nt+1):
        t = j/nt
        for i in range(na): a = 2*PI*i/na; x, y = math.cos(a)*B[i]*t, math.sin(a)*B[i]*t; al = .32*N.noise(Vector((x*.5, y*.5, sem)))*min(1, max(0, (t-.45)*3))-.55*max(0, t-.86)**1.5*8*.14; vs.append((x, y, al))
    for j in range(1, nb+1):
        s = j/nb
        for i in range(na):
            a = 2*PI*i/na; d = Vector((math.cos(a), math.sin(a), 0)); cr = abs(N.noise(Vector((d.x*2.6, d.y*2.6, s*1.1))+S)); cr2 = abs(N.noise(Vector((d.x*7, d.y*7, s*2.6))+S))
            te = .05*math.sin(s*30+4*N.noise(d*2+S)); r = B[i]*((1-s)**.62*(1.02-.42*cr-.16*cr2+te*(1-s))+.03*(1-s)); pr = H*(s**.9)*(1+.42*N.noise(d*1.6+S*2)*s)
            vs.append((d.x*r+.5*R0*.35*s*s*math.sin(sem), d.y*r, -.12-pr-.3*cr*s))
    K = nt+nb+1; L.malla('isla', vs, [(j*na+i, (j+1)*na+i, (j+1)*na+(i+1) % na, j*na+(i+1) % na) for j in range(K-1) for i in range(na)])
def colgantes(L, R0, H, sem, n=16):
    R = random.Random(sem)
    for _ in range(n):  # agujas de roca y raíces que cuelgan
        a = R.uniform(0, 2*PI); q = R.uniform(.25, .86)*R0; x, y = q*math.cos(a), q*math.sin(a); z0 = -H*(1-(q/R0))**1.1*.8-.3; h = R.uniform(.7, 2.2); r = R.uniform(.16, .42)
        L.giro('isla', x, y, [(r*1.5, z0+.5), (r, z0), (r*.72, z0-h*.35), (r*.4, z0-h*.7), (.01, z0-h)], 11)
    for _ in range(46):  # enredaderas del borde
        a = R.uniform(-PI, 0); q = R0*R.uniform(.93, 1.03); x, y = q*math.cos(a), q*math.sin(a); l = R.uniform(.6, 2.6); ps = []
        for j in range(int(l*26)): t = j/(l*26); ps.append((x*(1+.02*t)+.06*math.sin(t*9+a*5), y*(1+.03*t), -.15-l*t, R.uniform(.10, .2), R.uniform(0, 6.28), R.uniform(-1.3, .2)))
        hojitas(L, COPA['A1'], ps, R)
def cascada(L, a, R0, ancho, H, sem):
    # salta desde el borde y cae abriéndose hasta perderse en las nubes
    R = random.Random(sem); c, s = math.cos(a), math.sin(a); n, k = 60, 26; vs = []
    for j in range(n+1):
        t = j/n; f = min(1, t/.12); u = max(0, t-.10)/.9
        for i in range(k+1):
            q = (i/k-.5)*2; w = ancho*(.8+.55*u)*q; av = R0*(.80+.2*f)+.25*f+1.15*u**.5+.09*N.noise(Vector((q*4, u*5, sem)))+.05*N.noise(Vector((q*11, u*3, sem))); z = .10-.18*f*f-H*u**1.25
            vs.append((c*av-s*w, s*av+c*w, z))
    L.malla('agua', vs, [(j*(k+1)+i, j*(k+1)+i+1, (j+1)*(k+1)+i+1, (j+1)*(k+1)+i) for j in range(n) for i in range(k)])
    for q in (-1, 1): [L.bola('isla', c*(R0*(.84+.08*j))-s*q*ancho*1.12, s*(R0*(.84+.08*j))+c*q*ancho*1.12, .06, .26-.05*j, (1, 1, .8), 10) for j in range(3)]
def mata(L, k, x, y, z, r, R, n=260):
    ps = []
    for _ in range(n): a, i = R.uniform(0, 6.28), math.asin(R.uniform(0, 1)); q = r*R.uniform(.6, 1); ps.append((x+math.cos(a)*math.cos(i)*q, y+math.sin(a)*math.cos(i)*q, z+math.sin(i)*q*.75, R.uniform(.10, .2), a+R.uniform(-.6, .6), i*.7))
    hojitas(L, COPA[k], ps, R)
def bambu_(L, x, y, z, h, R):
    for _ in range(7):
        a, b = x+R.gauss(0, .28), y+R.gauss(0, .28); H = h*R.uniform(.75, 1.1); dx = R.uniform(-.10, .10)*H; n = 12; pt = lambda t: (a+dx*t*t, b, z+H*t)
        for i in range(n): L.tubo('hoja:#6aa83c', [pt(i/n), pt((i+.97)/n)], .035, 7)
        ps = []
        for _ in range(int(80*H/3)): t = R.uniform(.32, 1); q = pt(t); an = R.uniform(0, 6.28); r = R.uniform(.05, .42)*(1.15-t*.5); ps.append((q[0]+math.cos(an)*r, q[1]+math.sin(an)*r, q[2]+R.uniform(-.1, .1), R.uniform(.2, .36), an, R.uniform(-.8, .1)))
        hojitas(L, COPA['A1'], ps, R)
def torre_campana(L):
    # la torre de la gran campana: cuatro columnas, doble tejado azul y la campana de bronce al aire
    isla(L, chaflan(3.4, 3.0, .42), {2: (.2, .8), 6: (.2, .8), 0: (.33, .67)}, 7, .9); z = ZI; w, d, h = 2.5, 1.9, 2.05
    L.prisma('marmol', rect(w+.3, d+.3), [(0, z), (0, z+.14)]); z += .14; ps = [(sx*w/2, sy*d/2) for sx in (1, -1) for sy in (1, -1)]; columnas(L, ps, z, h, .10); columnas(L, [(sx*w*.27, d/2) for sx in (1, -1)], z, h, .07)
    lado = lambda w, d: [(0, w/2, d/2), (PI, w/2, d/2), (PI/2, d/2, w/2), (-PI/2, d/2, w/2)]; frisos(L, lado(w, d), z+h*.86, .3); L.caja('madera', 0, 0, z+h-.05, w*.96, .2, .16)
    # campana: perfil con labio, franjas y botones de oro
    c = z+.32; e = 1.12; perf = [(.0, 1.30), (.26, 1.29), (.42, 1.22), (.50, 1.08), (.545, .8), (.575, .5), (.62, .25), (.70, .08), (.74, 0), (.70, 0), (.62, .1)]
    L.giro('bronce', 0, 0, [(r*e, c+v*e) for r, v in perf[::-1]], 48)
    for v, r in ((1.02, .525), (.66, .567), (.24, .633)): L.giro('oro', 0, 0, [(r*e, c+(v-.02)*e), ((r+.025)*e, c+v*e), (r*e, c+(v+.02)*e)], 48)
    for q in range(3):
        for i in range(20): a = 2*PI*i/20; r = (.54+.012*q)*e; L.bola('oro', r*math.cos(a), r*math.sin(a), c+(.94-.09*q)*e, .028, n=8)
    L.tubo('oro', [(-.16, 0, c+1.27*e), (-.13, 0, c+1.45*e), (0, 0, c+1.52*e), (.13, 0, c+1.45*e), (.16, 0, c+1.27*e)], .045); L.caja('laca', 0, 0, c+1.5*e, .1, .1, z+h-c-1.5*e)
    L.tubo('madera', [(-1.12, -.25, c+.35), (-.74, -.12, c+.32)], .06); L.tubo('laca', [(-1.0, -.2, c+.35), (-1.0, -.2, z+h)], .012); L.tubo('laca', [(-.82, -.14, c+.33), (-.82, -.14, z+h)], .012)
    for sx in (1, -1): farol(L, sx*w*.5, -d*.5-.28, z+h-.42, .17)
    z += h; hx, hy = w/2+.55, d/2+.55; T = 'teja:#1660c0'; L.cubierta(caras_rect(hx, hy, hx*.62, hy*.50), z, .46, .34, T); z += .42; w, d = hx*1.18, hy*.96
    L.caja('laca', 0, 0, z-.05, w*.9, d*.9, .62)
    for i in range(4): celosia(L, ((i+.5)/4-.5)*w*.9, -d*.455, z+.06, w*.2, .44, 0, 'luz:1', 1)
    columnas(L, [((i/4-.5)*w, s*d/2) for i in range(5) for s in (1, -1)], z-.03, .56, .04); frisos(L, lado(w, d)[:1], z+.44, .22); z += .6
    L.cubierta(caras_rect(w/2+.42, d/2+.42, (w/2+.42)*.60, .05), z, .78, .32, T); L.cumbrera(0, 0, z+.78, (w+.84)*.60)
def noria(L):
    # la noria de los farolillos
    R, zc = 2.55, 3.15; n = 12
    for y in (-.32, .32):
        for r, g in ((R, .055), (R*.80, .035), (R*.34, .035)): L.tubo('laca' if r == R else 'oro', [(r*math.cos(2*PI*i/72), y, zc+r*math.sin(2*PI*i/72)) for i in range(73)], g, 8)
        for i in range(n): a = 2*PI*(i+.5)/n; L.tubo('oro', [(0, y, zc), (R*math.cos(a), y, zc+R*math.sin(a))], .026, 6); b = 2*PI*(i+1.5)/n; L.tubo('laca', [(R*.8*math.cos(a), y, zc+R*.8*math.sin(a)), (R*math.cos((a+b)/2), y, zc+R*math.sin((a+b)/2)), (R*.8*math.cos(b), y, zc+R*.8*math.sin(b))], .02, 6)
        for s in (1, -1): L.tubo('laca', [(0, y*1.5, zc), (s*1.25, y*2.4, .1)], .085, 10)
    L.tubo('oro', [(0, -.6, zc), (0, .6, zc)], .16, 16); L.bola('farol', 0, -.62, zc, .24)
    for i in range(n):
        a = 2*PI*(i+.5)/n; x, z = R*math.cos(a), zc+R*math.sin(a); L.tubo('oro', [(x, -.36, z), (x, .36, z)], .03, 6); L.tubo('oro', [(x, 0, z), (x, 0, z-.2)], .015, 5); L.bola('farol', x, 0, z-.46, .27, (1, 1, .92), 16); [L.cil('oro', x, 0, z-.46+q*.23-.02, .14, .04, 12) for q in (1, -1)]; L.tubo('laca', [(x, 0, z-.7), (x, 0, z-.95)], .02, 5)
def guirnalda(L, a, b, cae, n, r=.2):
    a, b = Vector(a), Vector(b); f = lambda t: a.lerp(b, t)-Vector((0, 0, cae*4*t*(1-t))); L.tubo('madera', [tuple(f(i/40)) for i in range(41)], .018, 5)
    for i in range(1, n): p = f(i/n); farol(L, p.x, p.y, p.z-r*1.35, r*(1.25 if i % 3 == 0 else 1), largo=r*.7)
def islote(L, g, r, z, e, sem, k='A1', casa=None):
    x, y = polar(g, r); R = random.Random(sem)
    with L.en(x, y, z, -RAD(g), e):
        peñon(L, 1.5, 2.6, sem, 90, 14, 36); [arbolito(L, R.uniform(-.8, .8), R.uniform(-.5, .8), -.05, R.uniform(1., 1.9), R.choice(k.split()), R) for _ in range(3)]; mata(L, 'A1', R.uniform(-.8, .8), -.8, -.05, .3, R)
        if casa: casa(L)
def templete(L):
    L.prisma('marmol', ngono(8, .62), [(.05, 0), (.05, .1), (0, .12), (0, .16)]); columnas(L, ngono(8, .5), .16, .75, .035); L.cubierta(caras_n(8, .80, .04), .9, .55, .16, 'teja:#f0a808', paso=.12)
    L.giro('oro', 0, 0, [(0, 1.4), (.07, 1.44), (.03, 1.55), (.06, 1.62), (0, 1.8)], 12); farol(L, 0, 0, .62, .1)
def mar():
    # mar de nubes: un manto ondulado de bultos redondos hasta el horizonte
    na, nr = 1700, 330; vs = []
    bu = lambda x, y, z: abs(N.noise(Vector((x, y, z))))
    for j in range(nr+1):
        r = 5*(320/5)**(j/nr)
        for i in range(na+1):
            a = RAD(-150+300*i/na); x, y = r*math.sin(a), r*math.cos(a); e = 1+min(2.4, r/70)
            h = 2.6*e*bu(x*.085/e, y*.085/e, 1)+1.5*e*bu(x*.2/e, y*.2/e, 5)+.62*bu(x*.52/e, y*.52/e, 9)*e+.13*bu(x*1.3/e, y*1.3/e, 3)*e; vs.append((x, y, -8.6+h))
    o = malla('mar', vs, [(j*(na+1)+i, j*(na+1)+i+1, (j+1)*(na+1)+i+1, (j+1)*(na+1)+i) for j in range(nr) for i in range(na)], m_nube(.10, .12)); o.pass_index = 2; return o
def moldes(n=5):
    # cúmulos: bolas soldadas y rizadas; luego se reparten como copias
    fu = []; mt = m_nube(.55)
    for q in range(n):
        R = random.Random(40+q); fin = nuevos_(); bs = [(R.gauss(0, .62), R.gauss(0, .30), 0, R.uniform(.34, .62)) for _ in range(9)]; bs += [(x*.75+R.gauss(0, .1), y, .34+R.uniform(0, .28), r*R.uniform(.5, .8)) for x, y, _, r in bs[:7]]
        for x, y, z, r in bs: O.mesh.primitive_uv_sphere_add(segments=16, ring_count=9, radius=r, location=(x, y, z*(1.1-min(1, abs(x)*.5))))
        os_ = fin(); O.object.select_all(action='DESELECT'); [o.select_set(True) for o in os_]; C.view_layer.objects.active = os_[0]; O.object.join(); o = C.object; O.object.transform_apply(location=True, rotation=True, scale=True)
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .035; r.use_smooth_shade = True; dg = C.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); D.objects.remove(o)
        co = [v.co.copy() for v in me.vertices]; no = [v.normal.copy() for v in me.vertices]
        for v, c, n_ in zip(me.vertices, co, no): v.co = c+n_*(.20*(abs(N.noise(c*2.3+Vector((q, 0, 0))))-.12)+.05*(abs(N.noise(c*5.5))-.1))
        me.materials.clear(); me.materials.append(mt); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); fu.append(me)
    return fu
def cumulo(fu, g, r, z, e, sem, achata=.62, cerca=False):
    R = random.Random(sem); x, y = polar(g, r); o = D.objects.new('cumulo', R.choice(fu)); C.collection.objects.link(o); o.location = (x, y, z); o.scale = (e*R.choice((1, -1)), e*.8, e*achata); o.rotation_euler = (0, 0, -RAD(g)+R.uniform(-.3, .3)); o.pass_index = 2; o['cerca'] = cerca; return o

def construir():
    nueva(); random.seed(7); L, LF = Lote(), Lote()
    def isla_(i, R0, H, sem):
        g, r, z = ISLAS[i]; x, y = polar(g, r); return L.en(x, y, z, -RAD(g))
    R = random.Random(3)
    with isla_(0, 5.2, 7, 1):  # Aprende: la escuela entre bambúes
        peñon(L, 5.2, 7.2, 1); colgantes(L, 5.2, 7.2, 1); cascada(L, RAD(-52), 5.1, .62, 9, 1)
        with L.en(-2.5, 1.5, .15, .12, 1.42): guia(L)
        with L.en(1.25, .1, -.12, -.10, 1.35): lecciones(L)
        for x, y, h in ((-4.3, .3, 3.6), (-4.0, 2.4, 4.4), (4.1, 1.6, 4.2), (3.4, 2.9, 5.), (-.4, 3.2, 4.4), (-4.4, -1.3, 2.6), (4.5, -.2, 2.8)): bambu_(L, x, y, 0, h, R)
        for x, y, h in ((-3.0, -2.2, 1.5), (3.6, -1.9, 1.3)): arbolito(L, x, y, 0, h, 'A1', R)
        [mata(L, 'A1', x, y, .02, r, R) for x, y, r in ((-1.6, -3.2, .5), (-4.1, -2.1, .55), (3.0, -3.0, .5), (4.6, -1.3, .5), (-.6, -3.9, .4))]
    with isla_(1, 5., 7, 2):  # Escucha: la gran campana y sus cerezos
        peñon(L, 5., 8., 2); colgantes(L, 5., 8., 2); cascada(L, RAD(-128), 4.9, .55, 10, 2); cascada(L, RAD(-40), 4.9, .34, 10, 5)
        with L.en(.1, .4, -.1, 0, 1.75): torre_campana(L)
        for x, y, h in ((-3.6, .6, 3.0), (3.5, .9, 3.3), (-2.9, 2.8, 3.8), (3.0, 3., 3.6), (-3.5, -1.7, 1.7), (3.6, -1.6, 1.9)): arbolito(L, x, y, 0, h, 'A2', R)
        [mata(L, 'A1', x, y, .02, r, R) for x, y, r in ((-2.2, -3.3, .5), (2.1, -3.4, .45), (-4.2, -.6, .5), (4.3, -.4, .5))]
        [mata(L, 'A2', x, y, .02, r, R) for x, y, r in ((-1.2, -3.8, .35), (3., -2.9, .4))]
    with isla_(2, 5.4, 7, 3):  # Habla: el palacio de la puerta dorada
        peñon(L, 5.4, 7.4, 3); colgantes(L, 5.4, 7.4, 3); cascada(L, RAD(-142), 5.3, .5, 9, 3)
        with L.en(0, .5, -.1, 0, 1.72): examen(L)
        for s in (1, -1):
            with L.en(s*3.75, .9, 0, -s*.2, 1.05): templete(L)
        for x, y, h in ((-2.9, 3.2, 3.6), (3., 3.3, 3.4), (-4.4, 2.4, 2.8), (4.6, 2.2, 2.8), (-3.9, -1.7, 1.8), (3.9, -1.8, 1.9)): arbolito(L, x, y, 0, h, 'B2', R)
        [mata(L, k, x, y, .02, r, R) for k, x, y, r in (('A1', -2.4, -3.4, .5), ('B2', -3.2, -2.9, .4), ('A1', 2.5, -3.6, .5), ('B2', 4.4, -.8, .45), ('A1', -4.8, -.4, .5))]
        for s in (1, -1): L.cil('madera', s*2.0, -3.1, 0, .05, 2.6, 8); farol(L, s*2.0, -3.1, 2.35, .26)
    with isla_(3, 5.2, 7, 4):  # Juega: la feria, con la noria de farolillos
        peñon(L, 5.2, 7., 4); colgantes(L, 5.2, 7., 4); cascada(L, RAD(-46), 5.1, .55, 9, 4)
        with L.en(1.0, 2.0, .05, .08, 1.42): noria(L)
        with L.en(-1.75, -.3, -.12, .12, 1.22): practica(L)
        with L.en(2.7, -1.5, 0, -.2, 1.3): templete(L)
        for x, y, h in ((-4.1, 1.8, 3.4), (4.3, 1.4, 2.8), (-3.4, 3.0, 3.8), (4.3, -1.7, 1.6), (-4.2, -1.6, 1.8)): arbolito(L, x, y, 0, h, R.choice(('A2', 'A1')), R)
        [mata(L, k, x, y, .02, r, R) for k, x, y, r in (('A1', -2.8, -3.2, .5), ('A2', .4, -3.6, .4), ('A1', 1.7, -3.4, .5), ('A2', -4.6, -.5, .45))]
        guirnalda(L, (-4.3, -1.9, 2.5), (.2, -3.3, 2.7), .7, 7, .15); guirnalda(L, (.2, -3.3, 2.7), (4.3, -1.6, 2.5), .7, 7, .15)
        for x, y in ((-4.3, -1.9), (.2, -3.3), (4.3, -1.6)): L.cil('laca', x, y, -.2, .05, 2.95, 8); L.bola('oro', x, y, 2.8, .09)
    # islotes sueltos: por cada isla, uno alto y lejos a la izquierda (tras el título), otro a la derecha y dos bajos y cerca
    for i, (g, _, _) in enumerate(ISLAS):
        K = ('A1', 'A2 A1', 'B2 A1', 'A2')[i]
        for dg, r, z, e, casa in ((-27, 46, 3.4, 1.7, templete), (19.5, 40, 4.6, 1.5, templete), (-16.5, 23, -3.3, .8, None), (15.5, 22, -2.6, .75, None), (-34.5, 58, 9.5, 1.5, None)): islote(L, g+dg, r, z, e, 21+i*7+int(dg), K, casa)
    fin = nuevos_(); mm = {}
    def mat(q):
        if q not in mm: mm[q] = {'isla': m_isla, 'agua': m_agua}[q]() if q in ('isla', 'agua') else aire(*(lambda m: (m, bsdf(m, Base_Color=m.rampa(m.ruido(m.n('NewGeometry').outputs['Position'], 4, 6), [(.35, '#6a4a22'), (.6, '#c8923e'), (.75, '#4f8a72')]), Metallic=.85, Roughness=.34)))(M('bronce')), P) if q == 'bronce' else hacer(q, 'A1', P, False)
        return mm[q]
    L.saca(mat)
    for o in fin(): o['cerca'] = True; o.pass_index = 1 if o.name.startswith('agua') else 3 if o.name.startswith(('luz:', 'farol')) else 0
    # al fondo: montes que asoman y el Palacio Celestial
    fin = nuevos_(); Rk = roca(P, False)
    R = random.Random(31); MO = []
    for i, (g, _, _) in enumerate(ISLAS): MO += [(g+dg, r, h, rr, p, 1) for dg, r, h, rr, p in ((-41, 82, 25, 7.5, 2.6), (-33, 125, 40, 10, 2.5), (-19, 100, 24, 6.5, 2.7), (-13, 150, 40, 11, 2.5), (11, 92, 24, 7, 2.6), (17, 128, 42, 10, 2.5), (3, 170, 44, 12, 2.5))]
    for j in range(19): MO.append((-148+296*j/18+R.uniform(-4, 4), R.uniform(170, 210), R.uniform(24, 40), R.uniform(9, 13), 2.6, 1.2))
    for g, r, h, rr, p, an in MO:
        if abs(g) < 14 and r < 160: continue
        x, y = polar(g, r); cerro(x, y, h, rr, p, an, Rk)
    for o in fin(): o.location.z = -10
    x, y = polar(0, 105); fin = nuevos_(); cerro(x, y, 25, 17, 4., 1.3, Rk); cerro(x-15, y+4, 17, 9, 3.4, 1.1, Rk); cerro(x+16, y+5, 19, 9, 3.4, 1.1, Rk)
    for o in fin(): o.location.z = -10
    salon(x, y-3, 13.6, 21, P); salon(x, y+3, 19.5, 14, P); [pagoda(x+s*15.5, y+3, P, 1.15, 7) for s in ()]
    fin = nuevos_(); pagoda(x-14.5, y+2, P, 1.05, 7); 
    for o in fin(): o.location.z += 6.4
    fin = nuevos_(); pagoda(x+15.5, y+3, P, 1.05, 7)
    for o in fin(): o.location.z += 8.4
    mar(); fu = moldes(); R = random.Random(12)
    for i, (g, r, z) in enumerate(ISLAS):  # al pie de cada isla
        for j in range(9): cumulo(fu, g+R.uniform(-15, 15), r+R.uniform(-6, 5), -6.6+R.uniform(-.5, 1.), R.uniform(1.8, 3.4), i*50+j, cerca=True)
    for j in range(240): r = 34*(8)**(R.random()); cumulo(fu, R.uniform(-148, 148), r, -7.+r*.012+R.uniform(0, 1.8), R.uniform(2.6, 5.)*(r/40)**.72, 400+j)
    for i, (g, _, _) in enumerate(ISLAS):  # lo que se ve justo debajo, en vertical
        for j in range(16): cumulo(fu, g+R.uniform(-34, 34), R.uniform(8, 16), R.uniform(-8.2, -7.), R.uniform(1.6, 3.), 900+i*30+j, .55)
    for i, (g, _, _) in enumerate(ISLAS):  # jirones que pasan cerca, por debajo
        for dg, r, z, e in ((-30, 17, -4.2, 1.9), (-19, 16, -5., 1.8), (-4, 17, -5.4, 1.6), (9, 17, -4.6, 1.7), (20, 16, -4.2, 1.9)): cumulo(fu, g+dg, r, z, e, int(i*90+dg), .5, True)

def cielo_():
    s = C.scene; w = D.worlds.new('c'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); m = M.__new__(M); m.m, m.t = w, t
    d = m.n('TexCoord').outputs['Generated']; z = m.n('SeparateXYZ', {0: d}).outputs[2]; ra = m.n('ValToRGB', {0: m.mate('ADD', m.mate('MULTIPLY', z, .95), .5)}); ra.name = 'cielo'
    nu = m.ruido(m.n('Mapping', {0: d, 'Scale': (1.5, 1.5, 8)}).outputs[0], 2.2, 9, .9, .62); f = m.mate('MULTIPLY', m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', nu, .5), 3.2)}).outputs[0], .55)
    ni = m.n('RGB'); ni.name = 'nieC'; col = m.n('MixRGB', {0: f, 1: ra.outputs[0], 2: ni.outputs[0]}).outputs[0]
    bg = m.n('Background', {0: col, 1: 1.}); bg.name = 'vista'; ba = m.n('Background', {0: srgb('#ffffff'), 1: 1.}); ba.name = 'ambiente'
    m.n('OutputWorld', {0: m.n('MixShader', {0: m.n('LightPath').outputs['Is Camera Ray'], 1: ba.outputs[0], 2: bg.outputs[0]}).outputs[0]})
def hora(k, luces, g):
    H = HORAS[k]; t = C.scene.world.node_tree; e = t.nodes['cielo'].color_ramp.elements
    while len(e) > 1: e.remove(e[-1])
    e[0].position = H['cie'][0][0]; e[0].color = srgb(H['cie'][0][1])
    for p, c in H['cie'][1:]: e.new(p).color = srgb(c)
    t.nodes['nieC'].outputs[0].default_value = srgb(H['nie']); t.nodes['vista'].inputs[1].default_value = H['cf']; t.nodes['ambiente'].inputs[0].default_value = srgb(SOMBRA[k]); t.nodes['ambiente'].inputs[1].default_value = H['amb']
    for m in D.materials:
        for n in (m.node_tree.nodes if m.node_tree else ()):
            if n.name.startswith('bruma'): n.inputs[0].default_value = srgb(H['nie']); n.inputs[1].default_value = H['cf']*.96
            elif n.name.startswith('largo'): n.inputs[1].default_value = -H['niebla']
            elif n.name.startswith('viva'): n.inputs[1].default_value = H['ven']
            elif n.type == 'EMISSION' and m.name.startswith('farol'): n.inputs[1].default_value = H['far']
    for l, (c, f, de) in zip(luces, (H['clave'], H['contra'])): l.data.color = srgb(c)[:3]; l.data.energy = f; l.rotation_euler = (-(Matrix.Rotation(-RAD(g), 3, 'Z') @ Vector(de))).to_track_quat('-Z', 'Y').to_euler()
    C.scene.view_settings.exposure = H['exp']

def main():
    t0 = time.time(); construir(); s = C.scene; cielo_(); luces = []
    for i in range(2): sol('#ffffff', 1, (0, -1, 1), .06 if i else .12); luces.append(C.collection.objects[-1])
    c = D.cameras.new('c'); o = D.objects.new('c', c); C.collection.objects.link(o); s.camera = o; o.location = (0, 0, OJO); o.rotation_euler = (PI/2, 0, 0); c.type = 'PANO'; c.panorama_type = 'CENTRAL_CYLINDRICAL'; c.clip_end = 2000
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = base.HILOS; s.cycles.use_denoising = True; s.cycles.adaptive_threshold = .025; s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 10; s.render.use_persistent_data = True; s.render.film_transparent = False
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; print('construido', round(time.time()-t0), 's', flush=True)
    esc, mu = int(OP.get('escala', 100)), int(OP.get('muestras', 60)); VE = [float(v) for v in OP['ventana'].split(',')] if 'ventana' in OP else None
    def foto(n, e, m): s.render.resolution_percentage = e; s.cycles.samples = m; s.render.filepath = os.path.join(ARG[0], n+'.png'); t = time.time(); O.render.render(write_still=True); print('LISTO', n, round(time.time()-t), 's', flush=True)
    def tras(si):
        for q in D.objects:
            if q.get('cerca'): q.hide_render = si
    vis = [(n, *MUNDOS[n.split('-')[0]], 'm' if n.endswith('-m') else 'pc') for n in ARG[1:]]
    def camara(i, v):
        me, dx, v0, v1, w, h = VISTAS[v]; g = ISLAS[i][0]+dx; c.central_cylindrical_range_u_min = RAD(g-me); c.central_cylindrical_range_u_max = RAD(g+me); c.central_cylindrical_range_v_min = v0; c.central_cylindrical_range_v_max = v1; c.central_cylindrical_radius = 1; s.render.resolution_x = w; s.render.resolution_y = h
    if 'solo-mapa' not in OP:
        for n, i, k, v in vis:
            camara(i, v); hora(k, luces, ISLAS[i][0]); foto(n, esc, mu)
            if 'sin-tras' not in OP: tras(True); foto(n+'-tras', esc//2, max(12, mu//2)); tras(False)
    if 'sin-mapa' in OP: return
    m = M('mapa'); d = m.n('CameraData').outputs['View Distance']; ix = m.n('ObjectInfo').outputs['Object Index']; es = lambda i: m.n('Math', {0: ix, 1: i, 2: .1}, operation='COMPARE').outputs[0]
    pr = m.n('Clamp', {0: m.mate('POWER', m.mate('DIVIDE', 8., d), .5)}).outputs[0]; m.n('OutputMaterial', {0: m.n('Emission', {0: m.n('CombineColor', {0: pr, 1: m.mate('ADD', es(1), m.mate('MULTIPLY', es(2), .5)), 2: es(3)}).outputs[0]}).outputs[0]}); C.view_layer.material_override = m.m
    t = s.world.node_tree; t.nodes.clear(); bg = t.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (0, 0, 0, 1); t.links.new(bg.outputs[0], t.nodes.new('ShaderNodeOutputWorld').inputs[0])
    s.cycles.use_denoising = False; s.render.dither_intensity = 0; s.view_settings.view_transform = 'Raw'; s.view_settings.exposure = 0
    for n, i, k, v in vis: camara(i, v); foto(n+'-mapa', esc, 4); tras(True); foto(n+'-mapa-tras', esc//2, 4); tras(False)
if __name__ == '__main__': os.makedirs(ARG[0], exist_ok=True); main()
