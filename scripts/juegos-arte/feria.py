# La feria de los farolillos (Ruleta de palabras): canal de noche entre dos calles, con el taller de scripts/lago-arte.
# Uso: python feria.py SALIDA ancho alto piezas [--escala=50] [--muestras=N]
#   feria-K-0.png (casi a oscuras) y feria-K-1.png (toda encendida), misma cámara: la página las funde según las palabras acabadas · tarima, farol-0/1/2 y toldo con transparencia
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lago-arte'))
from lago import *
P0 = dict(cie=[(.5, '#e8a35a'), (.53, '#b98a5c'), (.58, '#4f8f86'), (.7, '#12616a'), (1, '#062a3a')], astro=('#fff0c8', .25, .2, .085, 2.4), sol=('#9fe0e0', 2.0, (9, 8, 9)), nie=('#c08a58', 150), roca=('#17474a', '#3c7470'), verde=('#0f4a48', '#2f7a68'), agua='#06343c', cielof=.72)
TEJAS = ['teja:#17625e', 'teja:#1f4f66', 'teja:#0f7a5c', 'teja:#a5481c', 'teja:#1a6a72']
def casa(L, R, w, pisos, d=3.0):
    # tienda de cara a -Y: el frente en y = 0
    z = .0; c = R.choice(TEJAS); pared = R.choice(('cal', 'laca', 'madera', 'cal')); L.prisma('marmol', rect(w+.2, d+.2), [(0, z), (0, z+.16)]) if 0 else None
    with L.en(0, d/2):
        L.caja('marmol', 0, 0, z, w+.16, d+.16, .18); z += .18; W, Dp = w, d
        for p in range(pisos):
            h = 1.75 if p == 0 else 1.45; L.caja(pared, 0, .06, z, W-.08, Dp-.12, h); n = max(3, round(W/.8)); a = W*.96/n
            for i in range(n): celosia(L, ((i+.5)/n-.5)*W*.96, -Dp/2+.03, z+(.0 if p == 0 else .3), a*.84, h*(.80 if p == 0 else .54), 0, f'luz:{R.randint(1, 6)}', 0 if p == 0 else R.choice((1, 2)))
            for s in (1, -1): celosia(L, s*(W/2-.02), 0, z+.45, 1.0, h*.5, s*math.pi/2, f'luz:{R.randint(1, 6)}', 1)
            columnas(L, [((i/n-.5)*W, -Dp/2-.04) for i in range(n+1)], z, h, .06); frisos(L, [(0, W/2, Dp/2), (math.pi/2, Dp/2, W/2), (-math.pi/2, Dp/2, W/2)], z+h*.84, h*.18)
            if p: baranda(L, (-W/2, -Dp/2-.34, z+.02), (W/2, -Dp/2-.34, z+.02), None, .45, .3, 'laca'); L.caja('tarima', 0, -Dp/2-.2, z-.06, W, .42, .08)
            z += h+.04
            for i in range(n+1):
                if R.random() < .75: farol(L, (i/n-.5)*W*.98, -Dp/2-.42, z-.52, R.choice((.13, .16)), R.choice(('farol', 'farol', 'farolb')), .22)
            hx, hy = W/2+.5, Dp/2+.55
            if p < pisos-1: L.cubierta(caras_rect(hx, hy, W/2-.1, Dp/2-.1), z, .42, .26, c); z += .40; W *= .9; Dp *= .86
            else: L.cubierta(caras_rect(hx, hy, hx*.82, hy*.5), z, .42, .34, c); z += .40; dos_aguas(L, hx*.82, hy*.5, z, .62, c)
        if R.random() < .7:  # rótulo de tela que cuelga
            s = R.choice((-1, 1)); L.tubo('oro', [(s*W*.36, -d/2-.1, 2.9), (s*W*.36, -d/2-.75, 2.9)], .02, 6); L.caja('seda', s*W*.36, -d/2-.55, 1.75, .03, .36, 1.1); L.caja('oro', s*W*.36, -d/2-.55, 1.72, .045, .4, .04)
def puesto(L, R, k):
    # tenderete: mostrador, toldo a rayas con volante y género
    L.caja('madera', 0, 0, 0, 1.7, .55, .62); L.caja('tarima', 0, 0, .62, 1.86, .68, .05)
    for i in range(6): L.caja('laca', ((i+.5)/6-.5)*1.62, -.285, .08, .22, .02, .44)
    for x in (-.86, .86): L.caja('madera', x, -.3, 0, .055, .055, 1.62); L.caja('madera', x, .5, 0, .055, .055, 1.95)
    n = 10
    for i in range(n):
        x0, x1 = -1.0+2.0*i/n, -1.0+2.0*(i+1)/n; m = ('seda', 'papel') if k else ('azulp', 'papel'); q = m[i % 2]; F = 8; vs = [(x, .6-1.35*t, 2.02-.42*t-.10*math.sin(math.pi*t)) for t in [j/F for j in range(F+1)] for x in (x0, x1)]
        vs += [(x0+(x1-x0)*u, -.755, 1.60-.17*math.sqrt(max(0, 1-(2*u-1)**2))) for u in [j/8 for j in range(9)]]; b = 2*(F+1); L.malla(q, vs, [(2*j, 2*j+2, 2*j+3, 2*j+1) for j in range(F)]+[(2*F, *range(b, b+9), 2*F+1)], False)
    for i in range(9): x = -.72+.18*i; L.bola(R.choice(('rojop', 'oro', 'hoja:#ff8a24', 'jade')), x, R.uniform(-.12, .12), .74, R.uniform(.06, .095), n=10)
    for x in (-.55, 0, .55): farol(L, x, -.62, 1.28, .12, R.choice(('farol', 'farolb')), .12)
def guirnalda(L, a, b, cae, n, r=.17):
    a, b = Vector(a), Vector(b); f = lambda t: a.lerp(b, t)-Vector((0, 0, cae*4*t*(1-t))); L.tubo('madera', [tuple(f(i/24)) for i in range(25)], .014, 5)
    for i in range(n): p = f((i+.5)/n); farol(L, p.x, p.y, p.z-.3, r, ('farol', 'farolb', 'farolr')[i % 3], .16)
def puente_luna(L, y, w, zb, alza, fon=1.5):
    n = 48; T = [i/n for i in range(n+1)]; zt = lambda t: zb+alza*math.sin(math.pi*t)**1.15; X = lambda t: (t-.5)*2*w; ro = w*.50
    def za(t): x = X(t); return -.6 if abs(x) >= ro else (zb+alza-.42)*math.sqrt(1-(x/ro)**2)
    for s in (-1, 1):
        L.malla('marmol', [(X(t), y+s*fon/2, zt(t)) for t in T]+[(X(t), y+s*fon/2, za(t)) for t in T], [(i, i+1, n+2+i, n+1+i) for i in range(n)], False); L.tubo('marmol', [(X(t), y+s*fon*.53, zt(t)-.05) for t in T], .07, 6); L.tubo('losa', [(X(t), y+s*fon*.52, za(t)) for t in T if abs(X(t)) < ro], .07, 6)
        for i in range(0, n, 3): baranda(L, (X(T[i]), y+s*fon*.46, zt(T[i])), (X(T[i+3]), y+s*fon*.46, zt(T[i+3])), None, 1, .42)
        for i in range(2, n, 5): L.caja('madera', X(T[i]), y+s*fon*.46, zt(T[i]), .04, .04, 1.05); farol(L, X(T[i]), y+s*fon*.46, zt(T[i])+1.0, .16, 'farol', .02)
    L.malla('losa', [(X(t), y+s*fon/2, zt(t)) for s in (-1, 1) for t in T], [(i, n+1+i, n+2+i, i+1) for i in range(n)]); L.malla('marmol', [(X(t), y+s*fon/2, za(t)) for s in (-1, 1) for t in T], [(i, i+1, n+2+i, n+1+i) for i in range(n)])
def sampan(L, x, y, ang, e=1.):
    with L.en(x, y, 0, ang, e):
        nx, ns = 30, 10; vs = []
        for i in range(nx+1):
            t = -1+2*i/nx; an = (1-abs(t)**2.6)**.7*.42+.06; al = .30+.42*abs(t)**2.4; fo = -.1+.34*abs(t)**2.8; vs += [(t*1.75, -math.cos(math.pi*k/ns)*an, al+(fo-al)*math.sin(math.pi*k/ns)**.55) for k in range(ns+1)]
        L.malla('madera', vs, [(i*(ns+1)+k, i*(ns+1)+k+1, (i+1)*(ns+1)+k+1, (i+1)*(ns+1)+k) for i in range(nx) for k in range(ns)]); L.caja('tarima', 0, 0, .18, 2.6, .6, .03)
        for s in (0, ns): L.tubo('oro', [vs[i*(ns+1)+s] for i in range(nx+1)], .03, 6)
        L.malla('laca', [(-.55+1.15*i/12, -math.cos(math.pi*k/12)*.42, .3+math.sin(math.pi*k/12)*.55) for i in range(13) for k in range(13)], [(i*13+k, i*13+k+1, i*13+14+k, i*13+13+k) for i in range(12) for k in range(12)])
        for u in (-.55, .02, .6): L.tubo('oro', [(u, -math.cos(math.pi*k/12)*.44, .3+math.sin(math.pi*k/12)*.57) for k in range(13)], .022, 6)
        for u in (-1.35, 1.35): L.tubo('madera', [(u, 0, .4), (u, 0, 1.15)], .02, 6); farol(L, u, 0, 1.0, .15, 'farol', .02)
        for u in (-.3, .3): farol(L, u, -.42, .62, .1, 'farolb', .06)
def haz(q, P):
    if q.startswith('farol'):
        a, b = {'farol': ('#ffc45e', '#ff6420'), 'farolb': ('#ffe9a8', '#ffab3c'), 'farolr': ('#ff8a5a', '#e02a1c')}[q]; m = M(q); em = m.n('Emission', {0: m.rampa(m.n('LayerWeight', {0: .4}).outputs[1], [(.15, a), (.75, b)]), 1: 2.}); em.name = 'viva'; return niebla(m, em.outputs[0], P)
    if q == 'cal':
        m = M(q); r = m.ruido(m.n('NewGeometry').outputs['Position'], 1.6, 6); return niebla(m, bsdf(m, Base_Color=m.rampa(r, [(.3, '#a89a80'), (.7, '#d8ccb0')]), Roughness=.8), P)
    return hacer(q, 'A2', P, False)
def nivel(mm, focos, v):
    # v 0: algunas ventanas y los farolillos en brasas · v 1: toda la feria encendida
    for q, m in mm.items():
        if q.startswith(('luz:', 'farol')):
            on = q in ('luz:1', 'luz:4', 'luz:0'); f = (.55 if on else .05) if v == 0 else (1.5 if q.startswith('luz:') else 2.3)
            if q.startswith('farol') and v == 0: f = .16
            for n in m.node_tree.nodes:
                if n.type == 'EMISSION' and n.name.startswith('viva'): n.inputs[1].default_value = f
    for l, e in focos: l.energy = e*(.05 if v == 0 else 1)
def escena(cod):
    alto = cod == 'alto'; P = dict(P0); G = dict(isl=[], cam=(0, -17, 3.7), F=1150 if not alto else 1180, hor=.47 if not alto else .50, w=1600 if not alto else 900, h=900 if not alto else 1500); nueva(); random.seed(5); s = C.scene; s.render.film_transparent = False; cx, cy, cz = G['cam']
    cielo('A2', P, alto, G); sol('#8fd8e0', 1.1, (7, 9, 9)); sol('#ffc890', .75, (-5, -9, 7)); agua(P); mm = {}
    def mat(q):
        if q not in mm: mm[q] = haz(q, P)
        return mm[q]
    PM = dict(P, nie=('#2f7f80', 210)); Rk = roca(PM, False)
    for x, y, h, r_, p, an in MONTES:
        if y > 60: cerro(x*(.75 if alto else 1)+(6 if x > 0 else 0), y+20, h*(1.05 if x < 20 else .8), r_, p, an, Rk)
    L = Lote(); R = random.Random(11); B = 5.6 if not alto else 4.6; focos = []
    for s_ in (-1, 1):
        # muelle con pretil, escaleras y puestos
        L.caja('losa', s_*(B+12), 30, -1, 24, 96, 1.55); L.caja('marmol', s_*(B+.02), 30, .42, .5, 96, .16); [L.caja('marmol', s_*(B+.0), y, -.6, .14, .3, 1.05) for y in range(-14, 70, 2)]
        y = -13.5+(.8 if s_ > 0 else 0); i = 0
        while y < 58:
            w = R.uniform(3.6, 5.2); pis = R.choice((2, 2, 3) if i % 3 else (2, 3)); 
            with L.en(s_*(B+2.7+R.uniform(0, .5)), y+w/2, .55, -s_*math.pi/2): casa(L, R, w, pis)
            if y < 40:
                with L.en(s_*(B+1.15), y+w*.42, .57, -s_*math.pi/2, 1.05): puesto(L, R, i % 2)
            if y < 44:
                l = luz('POINT', (s_*(B+.7), y+w*.5, 2.5), 1, '#ffa24a', .5); l.visible_glossy = False; focos.append((l.data, 190 if y < 10 else 300))
            for q in range(max(1, int(w/1.8))): L.caja('madera', s_*(B+.1), y+.6+q*1.8, .58, .05, .05, 1.7); farol(L, s_*(B-.12), y+.6+q*1.8, 2.05, .15, R.choice(('farol', 'farolr')), .1)
            y += w+R.uniform(.5, 1.1); i += 1
    for j, (y, za, n) in enumerate(((-3.5, 5.9, 11), (2.5, 5.5, 11), (9, 5.6, 11), (17, 5.8, 11), (27, 6.2, 11), (38, 6.6, 11))): guirnalda(L, (-(B+2.4), y, za), (B+2.4, y+R.uniform(-1, 1), za-.2), 1.0, n, .19)
    puente_luna(L, 19, B+.3, .55, 2.5)
    with L.en(2.6 if not alto else 1.2, 62, 0, 0, 3.1): guia(L)
    sampan(L, 1.9 if not alto else 1.7, .5, .5, 1.0); sampan(L, -1.7, 9, 1.9, 1.); sampan(L, 2.2, 13.5, 1.2, .95); sampan(L, -.6, 27, .3, 1.)
    for i in range(54): x, y = R.uniform(-B+.5, B-.5), R.uniform(-13, 40); L.bola('farolb', x, y, .12, .10, (1, 1, .8), 10); L.giro('petalo', x, y, [(.09, .02), (.19, .03), (.22, .10)], 12)
    esquinas(L, 'A2', P, alto, G); L.saca(mat)
    for y, e in ((5, 380), (17, 480), (30, 650), (46, 1100)): l = luz('POINT', (0, y, 4.4), 1, '#ffb25e', 1.); l.visible_glossy = False; focos.append((l.data, e))
    cam = persp((cx, cy, cz), (cx, 0, cz), G['F']/max(G['w'], G['h'])*36, G['w'], G['h']); cam.data.clip_end = 900; cam.data.shift_y = -(.5-G['hor'])*G['h']/max(G['w'], G['h'])
    s.cycles.adaptive_threshold = .03; s.cycles.max_bounces = 4; s.render.use_persistent_data = True; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = .1
    s.render.resolution_percentage = int(OP.get('escala', 100)); s.cycles.samples = int(OP.get('muestras', 48)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'
    bw = [n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND']
    for v in (1, 0) if 'una' not in OP else (1,): nivel(mm, focos, v); s.view_settings.exposure = .1 if v else -.45; foto(f'feria-{cod}-{v}')
def foto(n): t = time.time(); C.scene.render.filepath = os.path.join(ARG[0], n+'.png'); O.render.render(write_still=True); print('LISTO', n, round(time.time()-t), 's', flush=True)
def estudio(w, h, ancho, loc, hacia, orto_=True):
    nueva(); s = C.scene; mundo(.55, '#0c3a40', '#ffd9a0'); s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.render.resolution_percentage = int(OP.get('escala', 100)); s.cycles.samples = int(OP.get('muestras', 64)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    luz('AREA', (-4, -6, 6), 420, '#ffd9a4', 3); luz('AREA', (5, 3, 5), 300, '#8fe4e4', 3)
    if orto_: orto(ancho, w, h, loc, hacia)
    else: persp(loc, hacia, ancho, w, h)
def suelto(q):
    m = M(q)
    def f(col, **a): return m.fin(Base_Color=col, **a)
    p = m.n('NewGeometry').outputs['Position']
    if q in ('tarima', 'madera'):
        r = m.ruido(m.n('Mapping', {0: p, 'Scale': (1.2, 9, 9)}).outputs[0], 2.4, 8, .6); return f(m.rampa(r, [(.28, '#4a2410'), (.5, '#8a4e24'), (.72, '#c2824a')] if q == 'tarima' else [(.3, '#3a1a0e'), (.7, '#7a4422')]), Roughness=.42, Coat_Weight=.35, Normal=m.bump(r, .5, .03))
    if q == 'oro': return oro()
    if q.startswith('farol'): return haz(q, dict(nie=('#000000', 1e6), cielof=0))
    H = dict(laca=('#b3201a', .25), seda=('#c8202a', .55), papel=('#fff0cf', .7), azulp=('#1f56a8', .3))[q]; return f(srgb(H[0]), Roughness=H[1])
def tarima():
    # embarcadero redondo donde se apoya la rueda, con postes y farolillos a los lados
    estudio(1500, 620, 9.4, (0, -11, 4.3), (0, 0, .35)); mm = {}; mat = lambda q: mm.setdefault(q, None) or mm.__setitem__(q, suelto(q)) or mm[q]; L = Lote(); R = random.Random(2); r = 3.55
    L.malla('madera', [(math.cos(2*math.pi*i/64)*r*.99, math.sin(2*math.pi*i/64)*r*.62, .09) for i in range(64)], [tuple(range(64))], False)
    for i in range(16):
        x0, x1 = -r+2*r*i/16, -r+2*r*(i+1)/16-.012; a, b = (math.sqrt(max(.02, r*r-min(abs(x0), abs(x1))**2))*.62 for _ in (0, 1)); z = R.uniform(-.012, .012); L.caja('tarima', (x0+x1)/2, 0, z, x1-x0, 2*a, .16)
    el = lambda k, z, e=1.: [(math.cos(t)*r*k, math.sin(t)*r*.63*k*e, z) for t in [2*math.pi*i/96 for i in range(97)]]
    L.tubo('oro', el(1.0, .17), .055, 8); L.tubo('madera', el(1.0, .02), .13, 8); L.tubo('oro', el(1.0, -.14), .04, 8); L.tubo('laca', el(.97, -.22), .10, 8); L.tubo('oro', el(.84, .165), .018, 6)
    for i in range(15): t = math.pi*(1+i/14); L.cil('madera', math.cos(t)*r*.93, math.sin(t)*r*.58, -1.25, .12, 1.2); L.cil('oro', math.cos(t)*r*.93, math.sin(t)*r*.58, -.42, .135, .06)
    for s in (-1, 1):
        x, y = s*r*.93, -.35; L.cil('laca', x, y, .1, .075, 1.55); L.bola('oro', x, y, 1.72, .12, n=20); L.giro('oro', x, y, [(.15, .16), (.15, .24), (.09, .30)], 20); L.tubo('oro', [(x, y, 1.5), (x+s*.28, y-.12, 1.56), (x+s*.42, y-.18, 1.45)], .028, 8); farol_grande(L, x+s*.42, y-.18, 1.08, .25); l = luz('POINT', (x+s*.3, y-.5, 1.0), 38, '#ffa040', .2)
    L.saca(mat); foto('tarima')
def farolito(k):
    # farolillo de papel de frente: 0 apagado, 1 encendido, 2 encendido con fallos (rosa)
    estudio(256, 300, 2.5, (0, -9, .9), (0, 0, .02)); L = Lote(); n = 14; vs, fs = [], []; na, nz = 112, 40
    for j in range(nz+1):
        t = .30+2.54*j/nz
        for i in range(na): a = 2*math.pi*i/na; g = 1-.055*abs(math.sin(a*n/2))**.5; q = math.sin(t)**.8; vs.append((q*g*math.cos(a), q*g*math.sin(a), .86*math.cos(t)))
    fs = [(j*na+i, (j+1)*na+i, (j+1)*na+(i+1) % na, j*na+(i+1) % na) for j in range(nz) for i in range(na)]
    m = M('papel'); g = m.n('NewGeometry').outputs['Position']; z = m.n('SeparateXYZ', {0: g}).outputs[2]; lw = m.n('LayerWeight', {0: .5}).outputs[1]; C_ = [('#d8463a', '#7a1a1a', .16), ('#fff2b8', '#ff7a22', 1.05), ('#ffe6e6', '#f0567a', 1.0)][k]; hot = m.mate('ADD', lw, m.mate('MULTIPLY', m.mate('ABSOLUTE', m.mate('ADD', z, .18), 0), .38))
    malla('p', vs, fs, m.fin(Base_Color=m.rampa(hot, [(.12, C_[0]), (.8, C_[1])]), Roughness=.65, Emission_Color=m.rampa(hot, [(.12, C_[0]), (.8, C_[1])]), Emission_Strength=C_[2]))
    for i in range(n): a = 2*math.pi*i/n; L.tubo('laca', [(math.sin(t)**.8*math.cos(a), math.sin(t)**.8*math.sin(a), .86*math.cos(t)) for t in [.32+2.5*q/20 for q in range(21)]], .009, 5)
    for s in (-1, 1): L.giro('oro', 0, 0, [(0, s*.80), (.36, s*.80), (.40, s*.86), (.36, s*.95), (.2, s*.97), (0, s*.97)][::s], 40)
    L.tubo('oro', [(.09*math.cos(t), 0, 1.06+.09*math.sin(t)) for t in [2*math.pi*i/20 for i in range(21)]], .02, 6)
    L.saca(suelto); foto(f'farol-{k}')
def toldo():
    # una raya roja y otra crema del toldo; se repite en horizontal sin junta
    estudio(256, 160, 2., (0, -8, 3.4), (0, 0, .02)); L = Lote()
    for i in range(-3, 5):
        x0, x1 = -1.5+i, -.5+i; q = ('seda', 'papel')[i % 2]; vs = [(x0+(x1-x0)*u/10, .75-1.1*t, .62-.55*t-.10*math.sin(math.pi*t)-.03*math.sin(math.pi*u/10)*t) for t in [j/10 for j in range(11)] for u in range(11)]; L.malla(q, vs, [(j*11+u, (j+1)*11+u, (j+1)*11+u+1, j*11+u+1) for j in range(10) for u in range(10)])
        vs = [(x0+(x1-x0)*u/20, -.355-.02*t, .07-.03*math.sin(math.pi*u/20)-t*(.10+.36*math.sqrt(1-(2*u/20-1)**2))) for t in (0, .5, 1) for u in range(21)]; L.malla(q, vs, [(j*21+u, (j+1)*21+u, (j+1)*21+u+1, j*21+u+1) for j in range(2) for u in range(20)]); L.tubo('oro', [vs[42+u] for u in range(21)], .016, 6)
    L.tubo('oro', [(-4, -.36, .07), (4, -.36, .07)], .02, 6); L.saca(suelto); foto('toldo')
def piezas(): tarima(); [farolito(k) for k in (0, 1, 2)]; toldo()
if __name__ == '__main__':
    os.makedirs(ARG[0], exist_ok=True)
    for p in ARG[1:]: piezas() if p == 'piezas' else escena(p)
