# La poza de la Puerta del Dragón (Palabra desordenada): río de montaña visto desde arriba, con la cascada y el pailou.
# Uso: python poza.py SALIDA ancho|alto … [--escala=50] [--muestras=N] [--estacion=0..3]
#   poza-K-E.png = paisaje SIN agua (el fondo ya sale teñido; el agua, las ondas y la cascada las pinta la página encima)
#   mascara-K.png = rojo: agua de la poza · verde: agua de arriba. La cámara (CAMARA) debe ser la misma que en src/pages/juegos/desordenada/escena.js
import sys, os, math, random, time; AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '../lago-arte'))
from base import *
import base; base.HILOS = 4
OP = dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--') and '=' in a); ARG = [a for a in sys.argv[1:] if not a.startswith('--')]
CAMARA = dict(ancho=dict(w=1920, h=1200, fov=34, dist=23, ang=43, mira=(0, 1.6, 0), B=7.6, G=1.75), alto=dict(w=1080, h=1620, fov=34, dist=23, ang=43, mira=(0, 1.9, 0), B=3.3, G=1.1))
ALTO = 2.5; PIE = 1.7   # altura de la cascada y dónde cae
EST = [dict(flor=['#ffd3dd', '#f7a3b8', '#fff0f2'], musgo=('#3f6b2a', '#8fae4a'), hoja=('#4f8a34', '#a9c95a')), dict(flor=['#4f9440', '#79b84e', '#a6cf62'], musgo=('#2f6a30', '#6fa044'), hoja=('#2f7a38', '#7fb84c')),
       dict(flor=['#e2571f', '#f29a2e', '#c22f1c'], musgo=('#6a6428', '#a8933c'), hoja=('#a8702a', '#e0aa40')), dict(flor=['#ffffff', '#e4eefa', '#ffd9e0'], musgo=('#c9d8e4', '#ffffff'), hoja=('#8fa6a4', '#eef6fb'))]
E_ = int(OP.get('estacion', 0)); Q = EST[E_]
def acaba(m, col, **k):
    # bajo el agua todo se tiñe de jade según la hondura
    z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]
    f = m.n('MapRange', {0: z, 1: .02, 2: -1.55, 3: 0, 4: .93}).outputs[0]
    c = m.n('MixRGB', {0: f, 1: col, 2: srgb('#07666a')}).outputs[0]
    c = m.n('MixRGB', {0: m.n('MapRange', {0: z, 1: .10, 2: -.02, 3: 0, 4: .55}).outputs[0], 1: c, 2: m.n('MixRGB', {0: .5, 1: c, 2: srgb('#1b4a40')}).outputs[0]}).outputs[0]
    return m.fin(Base_Color=c, **k)
def piedra(claro=0, musgo=.5):
    m = M('piedra'); P = m.n('NewGeometry').outputs['Position']; r = m.ruido(P, 1.3, 9, .7, .62); g = m.ruido(P, 9, 6); az = m.n('ObjectInfo').outputs['Random']
    A = [('#2e3536', '#697270', '#a7a99c'), ('#5c5f58', '#9a988a', '#d3ccb8')][claro]
    c = m.rampa(m.mate('ADD', m.mate('MULTIPLY', r, .8), m.mate('MULTIPLY', g, .2)), [(.3, A[0]), (.52, A[1]), (.72, A[2])])
    c = m.n('HueSaturation', {0: .5, 1: .9, 2: m.n('MapRange', {0: az, 3: .75, 4: 1.2}).outputs[0], 4: c}).outputs[0]
    if musgo:
        nz = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Normal']}).outputs[2]
        f = m.rampa(m.mate('ADD', m.mate('MULTIPLY', nz, .62), m.mate('MULTIPLY', m.ruido(P, 1.7, 7), .62)), [(.98-musgo*.42, 0.), (1.1-musgo*.42, 1.)])
        c = m.n('MixRGB', {0: f, 1: c, 2: m.rampa(m.ruido(P, 6, 5), [(.3, Q['musgo'][0]), (.7, Q['musgo'][1])])}).outputs[0]
    h = m.mate('ADD', r, m.mate('MULTIPLY', g, .35)); return acaba(m, c, Roughness=.72, Normal=m.bump(h, .7, .06))
def guijarro():
    m = M('guijarro'); az = m.n('ObjectInfo').outputs['Random']; P = m.n('NewGeometry').outputs['Position']
    c = m.rampa(az, [(0, '#54605c'), (.25, '#8b8f80'), (.45, '#c9bfa2'), (.62, '#6d7a78'), (.8, '#b38f6a'), (1., '#e2dcc8')]); c = m.n('MixRGB', {0: .35, 1: c, 2: m.rampa(m.ruido(P, 14, 5), [(.35, '#3f4a47'), (.65, '#e6e0cc')])}, blend_type='OVERLAY').outputs[0]
    return acaba(m, c, Roughness=.45)
def liso2(h, rug=.5, **k): m = M('l'+h); r = m.ruido(m.n('NewGeometry').outputs['Position'], 5, 6); c = srgb(h); return m.fin(Base_Color=m.rampa(r, [(.3, tuple(0 for _ in ()) or h), (.7, h)]), Roughness=rug, Normal=m.bump(r, .15, .02), **k)
def vegetal(a, b, tr=.25):
    m = M('veg'); az = m.n('ObjectInfo').outputs['Random']; c = m.rampa(az, [(0, a), (1, b)]); return m.fin(Base_Color=c, Roughness=.6, Subsurface_Weight=tr, Subsurface_Radius=(.1, .1, .05))
def mall(n, vs, fs, mat, liso=True):
    me = D.meshes.new(n); me.from_pydata(vs, [], fs); me.polygons.foreach_set('use_smooth', [liso]*len(fs)); me.materials.append(mat); return me
def pone(me, loc, esc=(1, 1, 1), rot=(0, 0, 0)):
    o = D.objects.new('o', me); C.collection.objects.link(o); o.location = loc; o.scale = esc if hasattr(esc, '__len__') else (esc,)*3; o.rotation_euler = rot; return o
def roca_malla(sem, mat, det=5, filo=.35):
    O.mesh.primitive_ico_sphere_add(subdivisions=det, radius=1); o = C.object; me = o.data; R = random.Random(sem); caras = [(Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(), R.uniform(.62, .95)) for _ in range(16)]; s = Vector((sem*7.1, sem*3.3, sem*1.7))
    for v in me.vertices:
        p = v.co.normalized(); d = 1.0
        for n_, k in caras:   # planos de corte: da aristas de roca y no de patata
            q = p.dot(n_)
            if q > .05: d = min(d, k/q)
        d = min(d, 1.12); d += .10*N.noise(p*2.1+s)+.05*N.noise(p*5+s)+.022*N.noise(p*12+s); v.co = p*d
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.clear(); me.materials.append(mat); D.objects.remove(o); return me
def fondo_z(x, y, B): # hondura del lecho
    k = min(1, max(0, (B+.5-abs(x))/1.6)); return -.12-1.45*k**.8+.10*N.noise(Vector((x*.6, y*.6, 2)))
def orilla(y, B, s): return B+.55*math.sin(y*.55+s*1.3)+.3*math.sin(y*1.3+s*2.1)
def tejado(w, d, z, mt, mo, alza=.35):
    n, k = 28, 8; vs = []
    for j in range(k+1):
        t = j/k
        for i in range(n+1):
            u = -1+2*i/n; yy = d*(1-t); al = alza*abs(u)**3*(1-t)**1.2; vs.append((u*(w+.22*(1-t)*abs(u)**2), -yy, z+.62*t**1.5+al))
    f = [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(k) for i in range(n)]
    return vs, f
def pailou(x0, y0, z0, G):
    laca_ = liso2('#c22318', .35, Coat_Weight=.5); oro_ = laton(.24); teja = liso2('#1c6b62', .3, Coat_Weight=.4); az = liso2('#1d5a86', .5); osc = liso2('#5e1410', .4); mar = piedra(1, .1); gota = roca_malla(3, oro_, 2); gota.transform(Matrix.Scale(.05, 4))
    col = [(-G-1.05, 1.95), (-G, 2.6), (G, 2.6), (G+1.05, 1.95)]
    for x, h in col:
        cil(x0+x, y0, z0+h/2, .15, h, laca_, 'Z'); caja(x0+x, y0, z0+.2, .56, .74, .5, mar, .06); toro(x0+x, y0, z0+h-.35, .155, .03, oro_, (0, 0, 0)); toro(x0+x, y0, z0+.62, .155, .03, oro_, (0, 0, 0))
    def cuerpo(xa, xb, z):
        c, w = (xa+xb)/2, xb-xa; caja(x0+c, y0, z0+z, w, .16, .2, laca_); caja(x0+c, y0, z0+z+.27, w, .1, .34, az); caja(x0+c, y0, z0+z+.52, w+.1, .18, .16, laca_)
        for s in (-1, 1): caja(x0+c, y0+s*.06, z0+z+.27, w*.96, .02, .03, oro_, 0)
        n = max(3, round(w/.24))
        for i in range(n):
            q = xa+(i+.5)*w/n; caja(x0+q, y0, z0+z+.68, .13, .46, .07, osc, .01); caja(x0+q, y0, z0+z+.76, .17, .72, .06, oro_, .01)
        for s in (0, math.pi):
            vs, f = tejado(w/2+.36, .86, z+.82, None, None); me = mall('t', vs, f, teja); o = pone(me, (x0+c, y0, z0), 1, (0, 0, s)); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .07
            for i in range(int((w+.9)/.135)):   # canales de teja
                u = -1+2*(i+.5)/int((w+.9)/.135); ps = []
                for j in range(9): t = j/8; ps.append((u*(w/2+.36+.22*(1-t)*u*u), -.86*(1-t), z+.86+.62*t**1.5+.35*abs(u)**3*(1-t)**1.2))
                c_ = curva(ps, .034, teja); c_.location = (x0+c, y0, z0); c_.rotation_euler = (0, 0, s); p0 = Vector(ps[0]); p0.rotate(c_.rotation_euler); pone(gota, p0+Vector((x0+c, y0, z0)))
        cw = w/2+.34; curva([(x0+c+cw*u, y0, z0+z+1.5+.10*abs(u)**4) for u in [-1+i/12 for i in range(25)]], .075, teja)
        for s in (-1, 1): curva([(x0+c+s*cw, y0, z0+z+1.55, 1), (x0+c+s*(cw+.13), y0, z0+z+1.72, 1), (x0+c+s*(cw+.02), y0, z0+z+1.88, .7), (x0+c+s*(cw-.12), y0, z0+z+1.8, .4)], .07, oro_)
    cuerpo(-G-1.05, -G, 1.2); cuerpo(G, G+1.05, 1.2); cuerpo(-G, G, 1.75); bola(x0, y0, z0+3.45, .17, oro_); toro(x0, y0, z0+3.45, .25, .025, oro_)
    caja(x0, y0-.16, z0+2.0, 1.35, .1, .56, oro_, .03); caja(x0, y0-.2, z0+2.0, 1.22, .08, .44, liso2('#12304f', .3), .02)
    try:
        t = D.curves.new('t', 'FONT'); t.body = '龙门'; t.size = .4; t.align_x = t.align_y = 'CENTER'; t.extrude = .02; f = next(p for p in ('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf') if os.path.exists(p)); t.font = D.fonts.load(f)
        o = D.objects.new('t', t); C.collection.objects.link(o); o.location = (x0, y0-.26, z0+2.0); o.rotation_euler = (math.pi/2, 0, 0); t.materials.append(oro_)
    except Exception as e: print('sin rótulo', e)
def arbol(x, y, z, h, sem, hacia, corteza, flores, n=900):
    R = random.Random(sem); pts = []
    def rama(p, d, l, r, k):
        ps = [tuple(p)+(1,)]; q = Vector(p); d = Vector(d).normalized(); m = 7
        for i in range(m): d = (d+Vector((R.gauss(0, .17), R.gauss(0, .17), R.gauss(.03 if k else .08, .12)))).normalized(); q = q+d*l/m; ps.append(tuple(q)+(1-.5*(i+1)/m,)); (k >= 2 and pts.append(q.copy()))
        curva(ps, r, corteza)
        if k < 4:
            for _ in range(3 if k else 4): a = d+Vector((R.gauss(0, .75), R.gauss(0, .75), R.gauss(.1, .4))); i = R.randint(3, m); rama(Vector(ps[i][:3]), a, l*R.uniform(.55, .78), r*.55, k+1)
    rama((x, y, z), hacia, h*.5, h*.055, 0)
    for _ in range(n): p = R.choice(pts)+Vector((R.gauss(0, .16), R.gauss(0, .16), R.gauss(0, .13))); s = R.uniform(.055, .105); pone(R.choice(flores), p, s, (R.uniform(0, 6), R.uniform(-.9, .9), R.uniform(0, 6)))
def flor(mat):
    vs, fs = [], []
    for k in range(5):
        a = 2*math.pi*k/5; b = len(vs)
        for r, w, z in ((.1, .05, 0), (.55, .42, .12), (.95, .36, .3), (1.12, .12, .34)):
            for s in (-1, 1): vs.append((r*math.cos(a)-s*w*math.sin(a), r*math.sin(a)+s*w*math.cos(a), z))
        fs += [(b+2*i, b+2*i+1, b+2*i+3, b+2*i+2) for i in range(3)]
    return mall('flor', vs, fs, mat)
def mata(sem, mat, n=26):
    R = random.Random(sem); vs, fs = [], []
    for _ in range(n):
        a, l, c, w = R.uniform(0, 6.28), R.uniform(.6, 1.2), R.uniform(.3, .9), .035; b = len(vs)
        for j in range(5): t = j/4; r = c*l*t**1.4; z = l*(t-.45*c*t**2.4); q = w*(1-t**2)+.003; vs += [(r*math.cos(a)-q*math.sin(a), r*math.sin(a)+q*math.cos(a), z), (r*math.cos(a)+q*math.sin(a), r*math.sin(a)-q*math.cos(a), z)]
        fs += [(b+2*j, b+2*j+1, b+2*j+3, b+2*j+2) for j in range(4)]
    return mall('mata', vs, fs, mat)
def linterna(x, y, z, e):
    m = piedra(1, .35)
    for r, h, zz in ((.3, .16, .08), (.11, .7, .5), (.27, .12, .9)): cil(x, y, z+zz*e, r*e, h*e, m, 'Z', .03)
    caja(x, y, z+1.13*e, .36*e, .36*e, .34*e, m, .02); caja(x, y, z+1.13*e, .22*e, .38*e, .2*e, emite('#ffc36a', 3), .01); giro([(0, .62*e), (.08*e, .55*e), (.2*e, .32*e), (.5*e, .12*e), (.52*e, .03*e), (.0, 0)][::-1], m, (x, y, z+1.3*e), 24); bola(x, y, z+1.95*e, .08*e, m)
def escena(cod):
    K = CAMARA[cod]; nueva(); s = C.scene; s.render.film_transparent = False; mundo(.75, '#6fa3ad', '#e8f3f0'); B, G = K['B'], K['G']; R = random.Random(4+E_)
    a = math.radians(K['ang']); mx, my, mz = K['mira']; cam = persp((mx, my-K['dist']*math.cos(a), mz+K['dist']*math.sin(a)), K['mira'], 50, K['w'], K['h']); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle_y = math.radians(K['fov'])
    luz('SUN', (-6, 5, 9), [4.2, 4.6, 4.0, 3.2][E_], ['#ffe6c4', '#fff2d8', '#ffc98a', '#e8f0ff'][E_], .06, (0, 0, 0))
    gris, gris2, gui = piedra(0, .55), piedra(1, .3), guijarro(); rocas = [roca_malla(i, gris) for i in range(9)]; claras = [roca_malla(20+i, gris2) for i in range(4)]; pie = [roca_malla(40+i, gui, 2) for i in range(8)]; mus = piedra(0, 1.4); hum = piedra(1, 0); pied = [roca_malla(60+i, hum, 2) for i in range(5)]
    pailou(0, PIE+1.75, ALTO-.1, G+.25)
    linterna(-orilla(-1.2, B, -1)-.95, -.9, .5, .95)
    # lecho de la poza y lecho del río de arriba
    X, Y = 90, 80; lx, y0, y1 = B+3.5, -11, PIE+.6
    v = [(x, y, fondo_z(x, y, B)) for y in [y0+(y1-y0)*j/Y for j in range(Y+1)] for x in [-lx+2*lx*i/X for i in range(X+1)]]; cara = [(j*(X+1)+i, j*(X+1)+i+1, (j+1)*(X+1)+i+1, (j+1)*(X+1)+i) for j in range(Y) for i in range(X)]; pone(mall('lecho', v, cara, gui), (0, 0, 0))
    v = [(x, y, -1.5 if y < PIE+.4 else ALTO-.16+max(0, abs(x)-G-.7)*.45+.12*N.noise(Vector((x, y, 0)))) for y in [PIE+.7+16*j/40 if j else PIE+.36 for j in range(41)] for x in [-14+28*i/80 for i in range(81)]]; pone(mall('arriba', v, [(j*81+i, j*81+i+1, (j+1)*81+i+1, (j+1)*81+i) for j in range(40) for i in range(80)], mus), (0, 0, 0)); pone(mall('cauce', [(-G-1, PIE+.4, ALTO-.08), (G+1, PIE+.4, ALTO-.08), (G+1.4, 14, ALTO-.08), (-G-1.4, 14, ALTO-.08)], [(0, 1, 2, 3)], hum), (0, 0, 0)); pone(mall('muro', [(-16, PIE+1.0, -2), (16, PIE+1.0, -2), (16, PIE+.8, ALTO), (-16, PIE+.8, ALTO)], [(0, 1, 2, 3)], gris), (0, 0, 0))
    for _ in range(900): r = R.uniform(.05, .17); pone(R.choice(pied), (R.uniform(-G-.9, G+.9), R.uniform(PIE+.45, PIE+9), ALTO-.05), (r, r*.8, r*.5), (0, 0, R.uniform(0, 6)))
    for _ in range(int(B*1100)):
        x, y = R.uniform(-B-.9, B+.9), R.uniform(-10.5, PIE+.3); r = R.uniform(.05, .15)*(2.1 if R.random() < .07 else 1); pone(R.choice(pie), (x, y, fondo_z(x, y, B)+r*.25), (r, r*R.uniform(.7, 1), r*.6), (0, 0, R.uniform(0, 6)))
    # orillas
    for s_ in (-1, 1):
        v = [(s_*(orilla(y, B, s_)+.25+q*9), y, -.6+min(1, q*6)*1.0+q*2.6+.25*N.noise(Vector((q*7, y*.8, s_)))) for y in [-12+17*j/60 for j in range(61)] for q in [i/24 for i in range(25)]]; pone(mall('tierra', v, [(j*25+i, j*25+i+1, (j+1)*25+i+1, (j+1)*25+i) for j in range(60) for i in range(24)], mus), (0, 0, 0))
        y = -10
        while y < PIE+.4:
            r = R.uniform(.38, .85); x = s_*(orilla(y, B, s_)+r*.45); pone(R.choice(rocas if R.random() < .75 else claras), (x, y, .02+r*.12), (r, r*R.uniform(.8, 1.1), r*R.uniform(.6, .85)), (R.uniform(-.2, .2), R.uniform(-.2, .2), R.uniform(0, 6))); y += r*R.uniform(.9, 1.35)
        for _ in range(16): y = R.uniform(-9, PIE); r = R.uniform(.5, 1.2); x = s_*(orilla(y, B, s_)+R.uniform(1.2, 5)); pone(R.choice(rocas), (x, y, .4), (r, r, r*.8), (0, 0, R.uniform(0, 6)))
        for _ in range(26): y = R.uniform(-8.5, PIE); r = R.uniform(.1, .26); x = s_*(orilla(y, B, s_)-R.uniform(0, .5)); pone(R.choice(rocas), (x, y, -.02), (r, r, r*.7), (0, 0, R.uniform(0, 6)))
    # pared de la cascada: hileras de roca a los lados y losa mojada detrás del agua
    for _ in range(int(46+B*7)):
        x = R.uniform(-B-4, B+4); z = R.uniform(-.2, ALTO+.15)
        if abs(x) < G+.35: continue
        r = R.uniform(.55, 1.05); pone(R.choice(rocas), (x, PIE+.75+R.uniform(-.25, .25)-(1-z/ALTO)*.35, z), (r*1.15, r*.8, r*.8), (R.uniform(-.2, .2), R.uniform(-.2, .2), R.uniform(0, 6)))
    for i in range(16): x = -G-.2+(2*G+.4)*(i+.5)/16; pone(rocas[i % 9], (x, PIE+.72, R.uniform(.2, 1.9)), (.5, .45, 1.1), (0, 0, i))
    for s_ in (-1, 1): pone(rocas[2 if s_ > 0 else 5], (s_*(G+.62), PIE+.35, 1.25), (.72, .8, 1.55), (0, 0, s_)); pone(rocas[3], (s_*(G+1.5), PIE+.1, .55), (.95, .8, .95), (0, 0, 2*s_)); pone(rocas[7], (s_*(G+.45), PIE+.85, ALTO+.05), (.5, .6, .42), (0, 0, s_))
    for x, r in ((-G*.7, .3), (G*.55, .26), (-G*.1, .2)): pone(rocas[1], (x, PIE-.1, .0), (r*1.3, r, r*.8), (0, 0, x))
    # orillas de arriba y monte
    for s_ in (-1, 1):
        for j in range(22): y = PIE+1+j*.6; r = R.uniform(.35, .7); pone(R.choice(rocas), (s_*(G+1.0+.12*j+R.uniform(-.1, .3)), y, ALTO+.0), (r, r, r*.7), (0, 0, R.uniform(0, 6)))
        for _ in range(26): x = s_*R.uniform(G+3, 13); y = R.uniform(PIE+1.4, 15); r = R.uniform(.6, 1.9)*(1+max(0, y-6)*.1); pone(R.choice(rocas), (x, y, ALTO+.5+(abs(x)-G)*.3), (r, r, r*1.1), (R.uniform(-.2, .2), 0, R.uniform(0, 6)))
    pet = [flor(vegetal(c, c, .5)) for c in Q['flor']]; cort = liso2('#4a2f26', .8); hoj = [mata(i, vegetal(*Q['hoja'])) for i in range(4)]; Bz = max(B, 3.6)
    arbol(-G-3.1, PIE+1.5, ALTO+.2, 4.2, 3, (.35, -.35, 1), cort, pet, 2600); arbol(G+3.3, PIE+2.4, ALTO+.3, 4.4, 8, (-.3, -.3, 1), cort, pet, 2600)
    arbol(-Bz-1.6, -3.6, .5, 3.6, 5, (.75, .15, .9), cort, pet, 1900); arbol(Bz+1.8, -6.2, .5, 3.4, 11, (-.8, .2, .8), cort, pet, 1900)
    if B > 5: arbol(-G-6.6, PIE+3.2, ALTO+1.2, 4.6, 14, (.1, -.3, 1), cort, pet, 2200); arbol(G+7.2, PIE+3.6, ALTO+1.4, 4.6, 17, (-.1, -.3, 1), cort, pet, 2200)
    for _ in range(int(150+B*22)):
        s_ = R.choice((-1, 1)); y = R.uniform(-9.5, PIE+7); arr = y > PIE+.8; x = s_*((G+1.5 if arr else orilla(y, B, s_)+.55)+abs(R.gauss(0, 1.4))); pone(R.choice(hoj), (x, y, ALTO+.15+max(0, abs(x)-G-1)*.3 if arr else .32+max(0, abs(x)-B-.6)*.24), R.uniform(.3, .62), (0, 0, R.uniform(0, 6)))
    s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = [.35, .3, .3, .2][E_]; s.render.resolution_percentage = int(OP.get('escala', 100)); s.cycles.samples = int(OP.get('muestras', 64)); s.cycles.adaptive_threshold = .03; s.cycles.max_bounces = 4; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'
    foto(f'poza-{cod}-{E_}')
    if 'sin' not in OP and E_ == 0: mascara(cod, B, G)
def mascara(cod, B, G):
    s = C.scene; neg = emite('#000000', 0); s.cycles.use_denoising = False; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.cycles.samples = 24; s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for me in D.meshes:
        for i in range(len(me.materials)): me.materials[i] = neg
    for c in D.curves:
        for i in range(len(c.materials)): c.materials[i] = neg
    for l in D.lights: l.energy = 0
    def em(c): m = M('e'); m.n('OutputMaterial', {0: m.n('Emission', {0: c, 1: 1}).outputs[0]}); return m.m
    pone(mall('a', [(-B-3, -12, 0), (B+3, -12, 0), (B+3, PIE+.6, 0), (-B-3, PIE+.6, 0)], [(0, 1, 2, 3)], em((1, 0, 0, 1))), (0, 0, 0)); pone(mall('b', [(-9, PIE+.4, ALTO), (9, PIE+.4, ALTO), (9, 18, ALTO), (-9, 18, ALTO)], [(0, 1, 2, 3)], em((0, 1, 0, 1))), (0, 0, 0)); foto(f'mascara-{cod}')
def foto(n): t = time.time(); C.scene.render.filepath = os.path.join(ARG[0], n+'.png'); O.render.render(write_still=True); print('LISTO', n, round(time.time()-t), 's', flush=True)
for c in ARG[1:]: escena(c)
