# Familias de objetos de la sala Palabras: cifras, calendarios, relojes, banderas, botes de pintura, flechas, lugares, símbolos, gente y caras.
# Cada familia es una función con parámetros; al final se registran las variantes como p_NOMBRE.
from formas import *
from comida import plato, vidrio, liquido, lleno
R_ = math.radians
PIEZAS = {}  # nombre -> función, también de los otros módulos y de los tesoros (lo llena palabras.py)
REG = {}
def reg(n, f, *a, **k): REG['p_'+n] = lambda: f(*a, **k)
def mete(f, x=0, y=0, z=0, e=1., rz=0, rx=0, ry=0):
    # pone dentro de la escena otra pieza (función o nombre) a escala «e», girada y centrada donde se diga
    g = nuevos(f if callable(f) else PIEZAS['p_'+f]); C.view_layer.update(); R = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(e, 4)
    for o in g: o.matrix_world = R @ o.matrix_world
    C.view_layer.update(); return g
def disco(pts, r, h, mat): return [cil(x, 0, z, r, h, mat) for x, z in pts]
def estrella(r, r2, n=5, x=0, z=0, a0=math.pi/2): return [(x+(r if k % 2 == 0 else r2)*math.cos(a0+math.pi*k/n), z+(r if k % 2 == 0 else r2)*math.sin(a0+math.pi*k/n)) for k in range(2*n)]
def peanita(w, z=-1.2, f=.95): l = oro(); caja(0, 0, z, w, f, .24, ebano(), .05, 5); caja(0, 0, z+.13, w-.14, f-.14, .06, l, .02); [bola(x*w*.38, -f*.51, z, .07, jade()) for x in (-1, 0, 1)]
# ---- cifras: oro macizo sobre su peana, con el frente de esmalte
def cifra(t, col='#c4201a'):
    n = len(t); al = 2.5 if n < 3 else 2.1 if n < 4 else 1.35; w = {1: 1.9, 2: 2.7}.get(n, 3.3); l = oro(); a = texto(t, 0, 0, .1, al, l, .28, .05, w); b = texto(t, 0, -.42, .1, al, esmalte(col), .012, .004, w); b.data.offset = -.04; b.data.size = a.data.size; C.view_layer.update(); peanita((a.dimensions.x or w)+.5, .1+min(c[1] for c in a.bound_box)-.13)
def ordinal(t, col='A2'):
    # medalla con cinta y su número
    l = oro(); s = [seda(c) for c in ('#c8141c', '#1c56b0')]
    for k in (1, -1): cinta([(k*.75, .06, 1.5), (k*.12, .02, .35)], .52, s[0 if k > 0 else 1], (.8, 0, .3*k), .05)
    cil(0, 0, -.45, 1.02, .2, l, bis=.05); toro(0, -.1, -.45, .92, .06, l); cil(0, -.09, -.45, .86, .06, laca(col), bis=.02); texto(t, 0, -.15, -.45, .95, oro_vivo(), .05, .02, 1.35); [bola(1.02*math.cos(a), 0, -.45+1.02*math.sin(a), .07, l) for a in [math.pi/8*k for k in range(16)]]
for n in [*range(0, 11), 11, 12, 13, 14, 20, 21, 30, 31, 40, 42, 50, 53, 60, 64, 70, 75, 80, 86, 90, 97, 108, 120]: reg(f'n{n}', cifra, str(n), ('#c4201a', '#0f7a5a', '#1c56b0', '#6a3aa8')[n % 4])
reg('n11a15', cifra, '11·15'); reg('n16a19', cifra, '16·19', '#1c56b0'); reg('cifras', cifra, '123', '#0f7a5a'); reg('letras', cifra, 'ABC'); reg('ene', cifra, 'Ñ', '#1c56b0')
for n in [*range(1, 15), 20]: reg(f'o{n}', ordinal, f'{n}º', ('A2', 'B1')[n % 2])
# ---- calendario de taco con su cabecera
def taco(cab, num, col='A2', extra=None):
    l = oro(); r = {'A2': rojo, 'B1': lambda: laca('B1'), 'j': jade}[col](); caja(0, .1, 0, 2.3, .3, 2.3, ebano(), .05); caja(0, -.1, -.2, 2.08, .2, 1.78, papel_(), .03); caja(0, -.12, .88, 2.34, .3, .6, r, .06, 5); texto(cab, 0, -.29, .87, .46, oro_vivo(), .02, .006, 2.0); texto(num, 0, -.22, -.22, 1.3 if len(num) < 3 else .8, laca('A2'), .02, .01, 1.75)
    [(toro(x, -.12, 1.2, .13, .035, l, (0, math.pi/2, 0))) for x in (-.7, 0, .7)]; caja(0, .5, -1.1, 2.0, .9, .1, ebano(), .03)
    if extra: extra()
for k, (a, b) in enumerate(zip(('LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'), 'LMXJVSD')): reg('d'+b.lower(), taco, a, b, 'j' if k > 4 else 'A2')
for k, m in enumerate('ENERO FEBRERO MARZO ABRIL MAYO JUNIO JULIO AGOSTO SEPTIEMBRE OCTUBRE NOVIEMBRE DICIEMBRE'.split()): reg(f'm{k+1}', taco, m, str(k+1), ('B1', 'j', 'A2', 'A2')[(k+1) % 12//3])
def flecha_pts(w=1.9, h=.5, c=.95): return [(-w/2, -h/2), (w/2-c*.6, -h/2), (w/2-c*.6, -c/2-.08), (w/2, 0), (w/2-c*.6, c/2+.08), (w/2-c*.6, h/2), (-w/2, h/2)]
def flecha(ang=0, mat=None, e=1., y=0, x=0, z=0):
    def f(): p = flecha_pts(); placa_plana(p, .42, mat or esmalte('#c4201a'), 0, .09); borde(p, -.2, .05, oro())
    return mete(f, x, y, z, e, ry=-ang)
FL = lambda a, x=.0, e=.42: (lambda: flecha(a, jade(), e, -.32, x, -.66))
reg('hoy', taco, 'HOY', '●', 'A2'); reg('manana_dia', taco, 'MAÑANA', '+1', 'j', FL(0)); reg('ayer', taco, 'AYER', '−1', 'B1', FL(math.pi)); reg('semana', taco, 'SEMANA', '1–7', 'B1'); reg('finde', taco, 'SÁB · DOM', '☼' if 0 else 'S D', 'j'); reg('festivo', taco, 'FIESTA', '★' if 0 else '25', 'A2'); reg('mes_sig', taco, 'MES', '+1', 'A2', FL(0)); reg('mes_ant', taco, 'MES', '−1', 'B1', FL(math.pi)); reg('ano_ant', taco, 'AÑO', '−1', 'B1', FL(math.pi)); reg('ano_sig', taco, 'AÑO', '+1', 'j', FL(0)); reg('mes_ini', taco, 'MES', '1', 'j'); reg('mes_fin', taco, 'MES', '31', 'A2'); reg('siempre_cal', taco, 'CADA DÍA', '365', 'j')
def luna_(x, y, z, r, mat=None):
    # media luna de verdad: arco de fuera menos el de dentro
    a = R_(62); q = [(x-r*.1+r*math.cos(t), z+r*math.sin(t)) for t in [a+(2*math.pi-2*a)*i/36 for i in range(37)]]; d = r*.52; R2 = math.hypot(math.cos(a)*r-d, math.sin(a)*r); b = math.atan2(math.sin(a)*r, math.cos(a)*r-d); q += [(x-r*.1+d+R2*math.cos(t), z+R2*math.sin(t)) for t in [2*math.pi-b-(2*math.pi-2*b)*i/36 for i in range(1, 36)]]
    placa_plana(q, r*.5, mat or esmalte('#ffd860', .15), y, r*.08)
# ---- reloj de mesa con la hora pedida
def reloj_(h, m, astro=None):
    l = oro(); r = rojo(); cil(0, .06, 0, 1.3, .36, r, bis=.1); toro(0, -.12, 0, 1.2, .11, l); esfera_reloj(0, -.14, 0, 1.08, l, h, m, '#8f1020'); [caja(k*.62, .06, -1.36, .24, .4, .34, l, .06) for k in (1, -1)]
    if astro == 'sol': cil(0, .05, 1.5, .34, .2, esmalte('#ffb010'), bis=.05); [mete(lambda: cil(0, 0, .58, .06, .22, l, 'Z', .02), 0, .05, 1.5, 1, ry=math.pi/4*k) for k in range(8)]
    if astro == 'luna': luna_(0, .05, 1.6, .42)
for n, a in dict(h1=(1, 0), h3=(3, 0), hcuarto=(3, 15), hmedia=(3, 30), hmenos=(3, 45), h12d=(12, 0, 'sol'), h12n=(12, 0, 'luna'), htarde=(5, 10), hpronto=(8, 58)).items(): reg(n, reloj_, *a)
# ---- banderas de seda en su asta
def bandera(tiras=None, vert=False, deco=None, fondo=None):
    l = oro(); cil(-1.35, 0, -.15, .06, 3.1, l, 'Z', .02); bola(-1.35, 0, 1.46, .13, rojo()); giro([(0, -1.75), (.42, -1.75), (.4, -1.66), (.12, -1.55), (.08, -1.45), (0, -1.45)], ebano(), (-1.35, 0, 0)); W, H, N = 2.6, 1.7, 40; onda = lambda u: .16*math.sin(u*7.2)*(.25+.75*u)
    def pano(a0, a1, b0, b1, mat, y=0):
        vs = []; n = max(4, int(N*(a1-a0)))
        for i in range(n+1):
            u = a0+(a1-a0)*i/n; [vs.append((-1.3+W*u, onda(u)+y, 1.32-H*v-.08*u*math.sin(u*3))) for v in (b0, b1)]
        o = malla('pano', vs, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], mat); o.modifiers.new('s', 'SOLIDIFY').thickness = .035
    t = 0; capa = [0]
    for c, g in tiras or [(fondo, 1)]: s = seda(c); pano(*((t, t+g, 0, 1) if vert else (0, 1, t, t+g)), s); t += g
    def pega(pts, col, mat=None):
        # figura plana (u, v en 0..1) que sigue la onda por las dos caras
        m = mat or seda(col); n = len(pts); capa[0] += 1
        cu = sum(p[0] for p in pts)/n; cv = sum(p[1] for p in pts)/n; K = 6; Q = [(a[0]+(b[0]-a[0])*j/5, a[1]+(b[1]-a[1])*j/5) for a, b in zip(pts, pts[1:]+pts[:1]) for j in range(5)] if n < 9 else pts; N2 = len(Q)
        for lado in (-1, 1): vs = [(-1.3+W*u, onda(u)+lado*(.026+.012*min(3, capa[0])), 1.32-H*v-.08*u*math.sin(u*3)) for k in range(K, -1, -1) for u, v in [(cu+(a-cu)*k/K, cv+(b-cv)*k/K) for a, b in Q]]; malla('pega', vs, [(k*N2+i, k*N2+(i+1) % N2, (k+1)*N2+(i+1) % N2, (k+1)*N2+i) for k in range(K) for i in range(N2)], m)
    if deco: deco(pega)
def _circ(p, u, v, r, c, n=28): p([(u+r*math.cos(2*math.pi*k/n)*.654, v+r*math.sin(2*math.pi*k/n)) for k in range(n)], c)
def _est(p, u, v, r, c, a=0): p([(u+x*.654, v-z) for x, z in estrella(r, r*.4, 5, 0, 0, math.pi/2+a)], c)
def _cn(p): _est(p, .17, .27, .17, '#ffd21e'); [_est(p, u, v, .06, '#ffd21e', .4*k) for k, (u, v) in enumerate(((.33, .1), (.4, .2), (.4, .35), (.33, .46)))]
def _us(p): p([(0, 0), (.4, 0), (.4, .54), (0, .54)], '#23306e'); [_est(p, .05+.075*i, .08+.095*j, .035, '#ffffff') for i in range(5) for j in range(5)]
def _cl(p): p([(0, 0), (.33, 0), (.33, .5), (0, .5)], '#1c3f9e'); _est(p, .165, .25, .13, '#ffffff')
def _br(p): p([(.5, .1), (.92, .5), (.5, .9), (.08, .5)], '#ffd21e'); _circ(p, .5, .5, .2, '#1c3f9e')
def _ca(p): p([(.5+x*.5, .5-z) for x, z in ((0, .36), (.09, .2), (.17, .24), (.14, .05), (.3, .14), (.36, .06), (.32, .0), (.18, -.14), (.03, -.12), (.03, -.32), (-.03, -.32), (-.03, -.12), (-.18, -.14), (-.32, .0), (-.36, .06), (-.3, .14), (-.14, .05), (-.17, .24), (-.09, .2))], '#d8141c')
def _kr(p): p([(.5+.26*math.cos(a)*.654, .5+.26*math.sin(a)) for a in [math.pi*k/14+math.pi for k in range(15)]], '#d8141c'); p([(.5+.26*math.cos(a)*.654, .5+.26*math.sin(a)) for a in [math.pi*k/14 for k in range(15)]], '#1c3f9e'); _circ(p, .5-.13*.654, .5, .13, '#d8141c'); _circ(p, .5+.13*.654, .5, .13, '#1c3f9e'); [p([(u-.06, v-.05), (u+.06, v-.05), (u+.06, v+.05), (u-.06, v+.05)], '#1a1a20') for u in (.17, .83) for v in (.2, .8)]
T3 = lambda a, b, c: [(a, 1/3), (b, 1/3), (c, 1/3)]
for n, k in dict(china=dict(fondo='#e01020', deco=_cn), espana=dict(tiras=[('#c8141c', .25), ('#ffc41e', .5), ('#c8141c', .25)], deco=lambda p: (p([(.27, .36), (.4, .36), (.4, .56), (.335, .66), (.27, .56)], '#b01020'), p([(.29, .3), (.38, .3), (.37, .35), (.3, .35)], '#e8a010'))), mexico=dict(tiras=T3('#0a7a4a', '#fbf8f0', '#d0142c'), vert=True, deco=lambda p: _circ(p, .5, .5, .14, '#9a6a2a')),
    argentina=dict(tiras=T3('#6cb4ee', '#fbfbf8', '#6cb4ee'), deco=lambda p: _circ(p, .5, .5, .11, '#f6b02c')), colombia=dict(tiras=[('#ffd21e', .5), ('#1c3f9e', .25), ('#d0142c', .25)]), peru=dict(tiras=T3('#d8141c', '#fbf8f0', '#d8141c'), vert=True), chile=dict(tiras=[('#fbf8f0', .5), ('#d8141c', .5)], deco=_cl),
    eeuu=dict(tiras=[('#d0142c' if k % 2 == 0 else '#fbf8f0', 1/13) for k in range(13)], deco=_us), canada=dict(tiras=[('#d8141c', .25), ('#fbf8f0', .5), ('#d8141c', .25)], vert=True, deco=_ca), francia=dict(tiras=T3('#1c3f9e', '#fbf8f0', '#d8141c'), vert=True), italia=dict(tiras=T3('#0a8a4a', '#fbf8f0', '#d0142c'), vert=True), alemania=dict(tiras=T3('#1a1a20', '#d8141c', '#ffcc1e')),
    japon=dict(fondo='#fbf8f0', deco=lambda p: _circ(p, .5, .5, .28, '#d0102c')), corea=dict(fondo='#fbf8f0', deco=_kr), brasil=dict(fondo='#0a9a4a', deco=_br)).items(): reg('b_'+n, bandera, **k)
# ---- bote de pintura con su brochazo
def bote(c, brocha=True):
    l = oro(); p = esmalte(c, .1); giro([(0, -1.2), (.86, -1.2), (.9, -1.12), (.9, .32), (.95, .38), (.86, .4), (.84, .3), (0, .3)], blanco()); giro([(.905, -.85), (.915, -.85), (.915, .0), (.905, .0)], p); toro(0, 0, .38, .9, .05, l, (0, 0, 0)); toro(0, 0, -1.15, .88, .05, l, (0, 0, 0)); giro([(0, .33), (.84, .33), (.84, .28)], p)
    for a, L in ((-1.9, .75), (-1.35, .5), (-1.62, 1.0), (-1.1, .3)): x, y = .93*math.cos(a), .93*math.sin(a); curva([(x*.92, y*.92, .42, .8), (x*1.02, y*1.02, .36, 1.1), (x*1.02, y*1.02, .1-L*.4, .9), (x*1.0, y*1.0, .3-L, 1.5)], .085, p)
    curva([(.92*math.cos(a), .0, .32+.9*math.sin(a)) for a in [math.pi*i/20 for i in range(21)]], .03, l)
    if brocha: mete(lambda: (cil(0, 0, .75, .1, 1.1, rojo(), 'Z', .04), cil(0, 0, .18, .17, .3, l, 'Z', .03), giro([(0, -.45), (.05, -.42), (.17, -.15), (.18, .05), (0, .05)], p)), .25, .1, .62, 1, ry=.38)
for n, c in dict(rojo='#e01020', azul='#1c56d0', verde='#12a04a', amarillo='#ffd010', negro='#1c1c24', blanco='#fffdf4', gris='#8a909a', marron='#7a4420', naranja='#ff8410', rosa='#ff7ab0', morado='#7a34c0', violeta='#a060f0', celeste='#6cc8ff', claro='#fff0b0', oscuro='#141a3a').items(): reg('c_'+n, bote, c)
# ---- flechas
reg('f_der', flecha, 0); reg('f_izq', flecha, math.pi); reg('f_arriba', flecha, math.pi/2, None, 1.); reg('f_abajo', flecha, -math.pi/2)
def ida_vuelta(): flecha(0, esmalte('#c4201a'), .95, 0, .15, .55); flecha(math.pi, jade(), .95, 0, -.15, -.55)
def gira_a(s):
    # señal de tráfico con la flecha que dobla
    l = oro(); cil(0, .1, -1.1, .08, 1.9, l, 'Z', .02); cil(0, 0, .55, 1.12, .18, esmalte('#1c56b0'), bis=.04); toro(0, -.05, .55, 1.08, .07, l); b = papel_('#ffffff'); curva([(-s*.35, -.13, -.1), (-s*.35, -.13, .55), (-s*.25, -.13, .78), (0, -.13, .86), (s*.2, -.13, .86)], .13, b); placa_plana([(s*.18, .48), (s*.68, .86), (s*.18, 1.24)][::s], .12, b, -.13, .03)
reg('ida_vuelta', ida_vuelta); reg('gira_der', gira_a, 1); reg('gira_izq', gira_a, -1)
def curva_vuelta(col=None):
    m = col or jade(); p = [(math.cos(a)*.95, 0, math.sin(a)*.95) for a in [math.pi*(-.2+1.55*i/40) for i in range(41)]]; curva(p, .2, m); q = p[-1]; mete(lambda: placa_plana([(-.5, 0), (.5, 0), (0, .7)], .42, m, 0, .08), q[0], 0, q[2], 1, ry=R_(132))
reg('vuelta', curva_vuelta)
def dos_vueltas():
    for k in (0, 1): mete(lambda: curva_vuelta(jade() if k else esmalte('#c4201a')) if 0 else (curva([(math.cos(a)*1.05, 0, math.sin(a)*1.05) for a in [R_(20+120*i/24) for i in range(25)]], .17, [esmalte('#c4201a'), jade()][k]), mete(lambda: placa_plana([(-.42, 0), (.42, 0), (0, .62)], .36, [esmalte('#c4201a'), jade()][k], 0, .07), math.cos(R_(140))*1.05, 0, math.sin(R_(140))*1.05, 1, ry=R_(-140))), 0, 0, 0, 1, ry=math.pi*k)
reg('ciclo', dos_vueltas)
# ---- lugares: una caja de laca y la perla que dice dónde
def lugar(d):
    l = oro(); perla = lambda x, y, z, r=.36: (bola(x, y, z, r, esmalte('#ffb81c', .1)), toro(x, y, z, r+.09, .03, l, (0, 0, 0)))
    def cofre(x=0, y=0, abierto=False, e=1.):
        r = rojo(); h = 1.3*e
        if abierto: [caja(x+a*.6*e, y, -.35, .1, 1.3*e, h, r, .03) for a in (1, -1)]; [caja(x, y+a*.6*e, -.35 if a > 0 else -.62, 1.3*e, .1, h if a > 0 else h*.6, r, .03) for a in (1, -1)]; caja(x, y, -.95, 1.3*e, 1.3*e, .1, r, .02)
        else: caja(x, y, -.35, 1.3*e, 1.3*e, h, r, .08, 5)
        [caja(x+a*.62*e, y+b*.62*e, -.35 if (not abierto or b > 0) else -.62, .12, .12, h if (not abierto or b > 0) else h*.6, l, .03) for a in (1, -1) for b in (1, -1)]
    if d == 'dentro': cofre(abierto=True); perla(0, 0, -.35, .42)
    if d == 'fuera': cofre(-.5, .1, True); perla(.95, -.7, -.62)
    if d == 'encima': cofre(); perla(0, 0, .72, .38)
    if d == 'debajo': r = rojo(); caja(0, 0, .45, 2.3, 1.4, .2, r, .06, 5); [caja(a*.98, b*.52, -.35, .16, .16, 1.45, r, .04) for a in (1, -1) for b in (1, -1)]; caja(0, 0, .33, 2.36, 1.46, .06, l, .02); perla(0, 0, -.62, .4)
    if d == 'delante': cofre(0, .5); perla(-.15, -1.0, -.6, .38)
    if d == 'detras': cofre(0, -.4); perla(.35, .75, .42, .4)
    if d == 'lado': cofre(-.6); perla(.75, 0, -.6, .4)
    if d == 'entre': cofre(-1.05, 0, False, .85); cofre(1.05, 0, False, .85); perla(0, -.1, -.5, .36)
    if d == 'alrededor': cofre(0, 0, False, .8); toro(0, 0, -.5, 1.25, .04, l, (0, 0, 0)); [bola(1.25*math.cos(a), 1.25*math.sin(a), -.5, .2, esmalte('#ffb81c', .1)) for a in [math.pi/3*k for k in range(6)]]
    if d == 'cerca': cofre(-.35); perla(.62, -.25, -.65, .34)
    if d == 'lejos': cofre(-1.4, .4, False, .8); [bola(-.55+.38*k, -.05-.1*k, -.88, .07, l) for k in range(5)]; perla(1.55, -.6, -.66, .32)
    if d == 'enfrente': cofre(-1.1, 0, False, .8); cofre(1.1, 0, False, .8); mete(lambda: flecha(0, jade(), .36), .0, -.2, -.1); mete(lambda: flecha(math.pi, jade(), .36), 0, -.2, -.62)
    if d == 'aqui': cil(0, 0, -.95, 1.2, .14, rojo(), 'Z', .05); toro(0, 0, -.88, 1.15, .04, l, (0, 0, 0)); mete(lambda: chincheta(), 0, 0, 0)
def chincheta():
    m = esmalte('#e01020'); giro([(0, -.85), (.06, -.72), (.3, -.2), (.62, .3), (.7, .68), (.6, 1.05), (.35, 1.3), (0, 1.38)], m); cil(0, -.52, .68, .34, .35, papel_('#ffffff'), bis=.05); toro(0, 0, -.8, .3, .03, oro(), (0, 0, 0))
for d in 'dentro fuera encima debajo delante detras lado entre alrededor cerca lejos enfrente aqui'.split(): reg('l_'+d, lugar, d)
# ---- símbolos macizos con filo de oro
def simbolo(partes, col='#c4201a', g=.5, mat=None): m = mat() if mat else esmalte(col); l = oro(); [(placa_plana(p, g, m, 0, .1), borde(p, -g*.42, .055, l)) for p in partes]
CR = lambda a, b: [(-b, -a), (b, -a), (b, -b), (a, -b), (a, b), (b, b), (b, a), (-b, a), (-b, b), (-a, b), (-a, -b), (-b, -b)]
rot = lambda p, a: [(x*math.cos(a)-z*math.sin(a), x*math.sin(a)+z*math.cos(a)) for x, z in p]
reg('mas', simbolo, [CR(1.2, .38)], '#0f8a4a'); reg('menos', simbolo, [rr(2.4, .74, .12)], '#c4201a'); reg('por', simbolo, [rot(CR(1.3, .36), math.pi/4)], '#1c56b0'); reg('entre_div', simbolo, [rr(2.4, .56, .12), arco(0, .85, .36, 0, 2*math.pi*.98, 24), arco(0, -.85, .36, 0, 2*math.pi*.98, 24)], '#7a34c0'); reg('igual', simbolo, [rr(2.3, .6, .12, 0, .5), rr(2.3, .6, .12, 0, -.5)], '#0f8a7a')
reg('aspa', simbolo, [rot(CR(1.3, .34), math.pi/4)], '#d01020'); reg('visto', simbolo, [[(-1.25, .1), (-.8, .5), (-.35, 0), (.8, 1.2), (1.25, .75), (-.35, -.95)]], '#0f9a4a')
reg('prohibido', lambda: (toro(0, 0, 0, 1.1, .22, esmalte('#d01020')), mete(lambda: caja(0, 0, 0, 2.1, .3, .36, esmalte('#d01020'), .08), ry=math.pi/4), cil(0, .06, 0, 1.0, .12, papel_('#ffffff')), toro(0, -.12, 0, 1.3, .04, oro())))
reg('stop', lambda: (cil(0, .1, -1.2, .08, 1.5, oro(), 'Z', .02), placa_plana([(1.1*math.cos(a), .45+1.1*math.sin(a)) for a in [R_(22.5+45*k) for k in range(8)]], .2, esmalte('#d01020'), 0, .04), borde([(1.0*math.cos(a), .45+1.0*math.sin(a)) for a in [R_(22.5+45*k) for k in range(8)]], -.11, .04, papel_('#ffffff')), texto('STOP', 0, -.13, .45, .62, papel_('#ffffff'), .02, .01, 1.6)))
reg('exclama', simbolo, [[(-.3, -.35), (.3, -.35), (.48, 1.4), (-.48, 1.4)], arco(0, -.95, .36, 0, 2*math.pi*.98, 24)]); reg('porcentaje', lambda: (cifra('%', '#0f7a5a'))); reg('arroba', cifra, '@', '#1c56b0'); reg('almohadilla', cifra, '#', '#7a34c0'); reg('comillas', cifra, '«»', '#c4201a'); reg('puntos', cifra, '...', '#1c56b0')
reg('infinito', lambda: (curva([(1.35*math.sin(t)/(1+math.cos(t)**2)*1.1, .22*math.sin(t*1), 1.5*math.sin(t)*math.cos(t)/(1+math.cos(t)**2)) for t in [2*math.pi*i/90 for i in range(91)]], .24, jade()), [bola(k*1.48, 0, 0, .1, oro()) for k in (1, -1)]))
reg('rayo', simbolo, [[(.25, 1.5), (-.85, -.1), (-.1, -.1), (-.35, -1.5), (.9, .35), (.12, .35), (.75, 1.5)]], '#ffb810'); reg('estrella', simbolo, [estrella(1.45, .66)], '#ffb810', .55)
def corazon_(col='#d8102c', roto=False):
    q = [(16*math.sin(t)**3/12.5, (13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/12.5) for t in [2*math.pi*i/60 for i in range(60)]]
    if not roto: return simbolo([q], col, .6)
    gr = [(0, 1.0), (.18, .55), (-.2, .15), (.15, -.3), (-.1, -.75), (0, -1.36)]
    for s in (1, -1): p = [(x, z) for x, z in q if x*s >= 0.02]; p = sorted(p, key=lambda c: 0) if 0 else p; p = [c for c in q[0:31] if c[0] >= .02] if s > 0 else [c for c in q[30:] if c[0] <= -.02]; p = p+(gr[::-1] if s > 0 else gr); mete(lambda: simbolo([p], col, .6), s*.2, 0, 0, 1, ry=s*.12)
reg('amor', corazon_); reg('roto', corazon_, '#d8102c', True)
def bocadillo(t, col='A2', col2=None, t2=None):
    from tesoros_a1 import globo_texto
    m = {'A2': rojo, 'B1': lambda: laca('B1'), 'j': jade}[col](); l = oro()
    if t2: globo_texto(t2, .38, .42, .66, 2.35, 1.2, {'A2': rojo, 'B1': lambda: laca('B1'), 'j': jade}[col2](), l, 1); globo_texto(t, -.38, -.25, -.55, 2.35, 1.25, m, l, -1)
    else: globo_texto(t, 0, 0, .15, 2.7, 1.75, m, l, -1)
for n, a in dict(hola=('¡Hola!', 'j'), adios=('¡Adiós!', 'A2'), gracias=('¡Gracias!', 'A2'), denada=('De nada', 'j'), perdon=('Perdón', 'B1'), pregunta=('¿?', 'B1'), exclam=('¡!', 'A2'), habla=('...', 'j'), si_=('¡Sí!', 'j'), no_=('¡No!', 'A2'), pf=('Por favor', 'B1'), quien=('¿Quién?', 'B1'), donde=('¿Dónde?', 'B1'), cuanto=('¿Cuánto?', 'B1'), cuando=('¿Cuándo?', 'B1'), tu=('¿Tú?', 'B1'), yo=('Yo', 'j'), vale=('¡Vale!', 'j'), diga=('¿Diga?', 'B1'), abc=('ABC', 'B1'), genial=('¡Genial!', 'A2')).items(): reg('g_'+n, bocadillo, *a)
reg('charla', bocadillo, '¿...?', 'B1', 'A2', '¡...!'); reg('tututu', bocadillo, 'Tú', 'j', 'A2', 'Usted'); reg('debate', bocadillo, 'No', 'A2', 'j', 'Sí')
