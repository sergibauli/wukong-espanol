# Los símbolos de las unidades: una maqueta 3D por unidad, con su tema encima y el suelo del planeta de su nivel.
# Uso: python3 scripts/unidades-arte/islas.py SALIDA 1 12 44 … | todas [--rapido]     (necesita `pip install bpy fonttools brotli`)
# Saca SALIDA/N.png (800 × 800, fondo transparente) y SALIDA/N-mapa.png (hondura, para el relieve). publicar.py los pasa a public/theme/islas/.
# Los temas (qué hay en cada una) están en temas.py. Medidas: suelo en z = 0, el objeto cabe en |x| < 1.2 y mide unos 2 de alto.
import sys, os, math, random, json
_a = sys.argv[1:]
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI))
sys.argv = [sys.argv[0], _a[0]]; sys.path[:0] = [os.path.join(RAIZ, 'scripts/botica-arte'), AQUI]
import piezas as Z
from piezas import *
from mathutils import noise as N, Matrix
ARG = [a for a in _a if not a.startswith('--')]; RAPIDO = '--rapido' in _a; SAL = ARG[0]; TAU = 2*math.pi

# ---------- materiales ----------
_mats = {}
def limpia(): _mats.clear()
def mt(nombre, f):
    if nombre not in _mats: _mats[nombre] = f()
    return _mats[nombre]
def pl(h, rug=.38, capa=.35, **k):
    # esmalte: color vivo con un matiz que no lo deja plano
    def f():
        m = M('pl'+h); r = m.ruido(m.pos(), 1.7, 4, .4); c = srgb(h); osc = tuple(x*.78 for x in c[:3])+(1,); cla = tuple(min(1, x*1.12+.012) for x in c[:3])+(1,)
        n = m.n('ValToRGB', {0: r}); e = n.color_ramp.elements; e[0].position = .3; e[0].color = osc; e[1].position = .68; e[1].color = cla
        return m.fin(Base_Color=n.outputs[0], Roughness=rug, Coat_Weight=capa, Coat_Roughness=.12, Subsurface_Weight=.08, Subsurface_Scale=.1, **k)
    return mt(('pl', h, rug, capa, str(k)), f)
def oro_(): return mt('oro', lambda: Z.oro())
def metal(h='#c9d2dc', rug=.22): return mt(('met', h, rug), lambda: M('met').fin(Base_Color=srgb(h), Metallic=1, Roughness=rug))
def brilla(h, f=3): return mt(('luz', h, f), lambda: emite(h, f))
def cristal(h='#cfeaf5', a=.35): return mt(('cri', h, a), lambda: M('cri').fin(Base_Color=srgb(h), Roughness=.04, Coat_Weight=1, Alpha=a*.55))
def tela(h): return pl(h, .8, 0)
def tabla(t=0, s=0): return mt(('tab', t, s), lambda: madera(t, s))
BL, NE, RO, AZ, VE, AM, NA, MO, RS, CR, MA = '#f7f1e3', '#23212c', '#d42a2f', '#2563b8', '#2c9a5b', '#f6bf34', '#f08226', '#7a46c4', '#ee7fa2', '#fbe6c0', '#8a5230'
PIEL = ['#f3c79d', '#e2a878', '#b97a4e', '#f7d6b4']

# ---------- piezas ----------
def grupo(f, loc=(0, 0, 0), rz=0, esc=1, rx=0, ry=0):
    """Hace f() y mueve todo lo que cree: escala, gira y coloca (origen = suelo)."""
    os_ = nuevos(f); C.view_layer.update()
    T = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Scale(esc, 4)
    for o in os_: o.matrix_world = T @ o.matrix_world
    C.view_layer.update(); return os_
def usa(f, loc=(0, 0, 0), alto=2, rz=0, **k):
    """Una figurita del diccionario, apoyada en el suelo con la altura pedida."""
    os_ = nuevos(f); C.view_layer.update(); dg = C.evaluated_depsgraph_get()
    ps = [o.matrix_world @ Vector(c) for o in os_ if o.type in ('MESH', 'CURVE') for c in o.evaluated_get(dg).bound_box]
    z0, z1 = min(p.z for p in ps), max(p.z for p in ps); e = alto/(z1-z0)
    T = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Scale(e, 4) @ Matrix.Translation((0, 0, -z0))
    for o in os_: o.matrix_world = T @ o.matrix_world
    C.view_layer.update(); return os_
def bq(x, y, z, a, f, h, m, bis=.04): return caja(x, y, z+h/2, a, f, h, m, bis, 4)          # caja apoyada en z
def col(x, y, z, r, h, m, bis=.02): return cil(x, y, z+h/2, r, h, m, 'Z', bis)               # cilindro apoyado en z
def rr(w, h, r=.12, x=0, z=0, n=7):
    r = min(r, w/2-.001, h/2-.001); p = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        p += [(x+cx+r*math.cos(math.radians(a0+90*i/n)), z+cz+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return p
def lam(pts, g, m, x=0, y=0, z=0, bis=.03):
    o = placa_plana(pts, g, m, 0, bis); o.location = (x, y, z); return o
def astro_(n, R, r, a0=90): return [((R if i % 2 == 0 else r)*math.cos(math.radians(a0)+math.pi*i/n), (R if i % 2 == 0 else r)*math.sin(math.radians(a0)+math.pi*i/n)) for i in range(2*n)]
def corazon2(t=1): return [(t*.0625*16*math.sin(a)**3, t*.0625*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))) for a in [TAU*i/60 for i in range(60)]]
_fuente = {}
def fuente():
    # Unbounded 800 de la propia app, en TTF para Blender
    p = os.path.join(SAL, 'unbounded.ttf')
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
        f = instancer.instantiateVariableFont(TTFont(os.path.join(RAIZ, 'public/fuentes/unbounded.woff2')), {'wght': 750}); f.flavor = None; f.save(p)
    return D.fonts.load(p, check_existing=True)
def texto(s, x, y, z, t, m, g=.05, rx=90, rz=0):
    c = D.curves.new('t', 'FONT'); c.body = s; c.font = fuente(); c.size = t; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = g; c.bevel_depth = min(.012, t*.018); c.bevel_resolution = 3
    o = D.objects.new('t', c); C.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); c.materials.append(m)
    C.view_layer.update(); me = D.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); n = D.objects.new('tm', me); n.matrix_world = o.matrix_world.copy(); C.collection.objects.link(n); D.objects.remove(o); return n
def bocadillo(x, y, z, w, h, c, lado=1, g=.2, letra=None, cl=None, tl=.5):
    # globo de diálogo con su pico
    p = rr(w, h, min(w, h)*.36); i = min(range(len(p)), key=lambda k: abs(p[k][0]-lado*w*.18)+abs(p[k][1]+h/2)*9)
    j = len(p); base = [(lado*w*.02, -h/2+.02), (lado*w*.30, -h/2-h*.32), (lado*w*.30, -h/2+.02)]
    lam(p, g, pl(c), x, y, z, .06); lam(base if lado < 0 else base[::-1], g*.9, pl(c), x, y, z, .03)
    if letra: texto(letra, x, y-g/2-.02, z, tl, pl(cl or BL), .03)
def puntos(x, y, z, c, r=.07, sep=.24): [bola(x+k*sep, y, z, r, pl(c)) for k in (-1, 0, 1)]
def muneco(x, y, h=1.3, ropa=RO, pelo=NE, piel=0, tipo='corto', rz=0, brazos=None):
    """Muñeco de madera torneada: cuerpo, cabeza, pelo y cara."""
    def f():
        k = PIEL[piel] if isinstance(piel, int) else piel; giro([(0, 0), (.36, 0), (.40, .05), (.38, .30), (.29, .62), (.17, .80), (.10, .86), (0, .86)], pl(ropa)); toro(0, 0, .83, .13, .035, oro_(), (0, 0, 0)); bola(0, 0, 1.13, .31, pl(k, .5))
        if tipo != 'calvo': bola(0, .05, 1.19, .325, pl(pelo, .5), (1, .95, .93)); bola(0, -.075, 1.08, .29, pl(k, .5), (.95, .9, .86))
        if tipo == 'largo': bola(0, .16, .98, .27, pl(pelo, .5), (1.05, .7, 1.3))
        if tipo == 'mono': bola(0, .08, 1.52, .14, pl(pelo, .5))
        if tipo == 'coletas': [bola(s*.35, .08, 1.12, .12, pl(pelo, .5), (.9, .9, 1.4)) for s in (1, -1)]
        for s in (1, -1): bola(s*.105, -.325, 1.13, .036, pl(NE, .1)); bola(s*.17, -.28, 1.03, .05, pl(RS, .7), (1, .5, .7))
        curva([(.075*u, -.345+.02*abs(u), 1.0+.03*u*u) for u in (-1, -.5, 0, .5, 1)], .013, pl('#8a2a22'))
        for s, (dx, dz) in (brazos or {}).items(): curva(suave([(s*.24, 0, .66), (s*.42, -.08, .62+dz*.35), (s*(.42+dx), -.12, .62+dz)], 6), .075, pl(ropa)); bola(s*(.42+dx), -.12, .62+dz, .095, pl(k, .5))
    return grupo(f, (x, y, 0), rz, h/1.5)
def arbol(x, y, h=1.2, c=VE, r=.45, s=1):
    random.seed(s); col(x, y, 0, .07*h, h*.55, tabla(1, 1)); bolas([(x+random.uniform(-.5, .5)*r, y+random.uniform(-.5, .5)*r, h*.62+random.uniform(0, .75)*r*1.3, r*random.uniform(.42, .7), (1, 1, .9)) for _ in range(12)], pl(c, .7, 0))
def casita(x, y, w=1, h=.8, pared=CR, techo=RO, rz=0, prof=None):
    d = prof or w*.85
    def f():
        bq(0, 0, 0, w, d, h, pl(pared, .6)); t = [(-w*.62, 0), (w*.62, 0), (0, w*.55)]
        o = lam(t[::-1], d*1.14, pl(techo, .5), 0, 0, h, .04); bq(0, -d/2-.01, 0, w*.24, .05, h*.62, tabla(0, 2), .02); bola(w*.07, -d/2-.06, h*.3, .025, oro_())
        for s in (1, -1): bq(s*w*.32, -d/2-.01, h*.42, w*.2, .04, h*.32, brilla('#ffd98a', 1.6), .01); [bq(s*w*.32+a, -d/2-.03, h*.42+b, c_, .03, e, pl(BL), .005) for a, b, c_, e in ((0, 0, .025, h*.32), (0, h*.145, w*.2, .025))]
    return grupo(f, (x, y, 0), rz)
def libro3(x, y, z, a, f, h, c, rz=0):
    def g(): bq(0, 0, 0, a, f, h, pl(c), .02); bq(.02, -.015, h*.14, a, f, h*.72, pl('#f7ecd2', .8, 0), .005); bq(-a/2+.01, 0, 0, .04, f, h, pl(c), .015)
    grupo(g, (x, y, z), rz)
def flecha(c, L=1.4, w=.3, g=.18, pie=None):
    # flecha a la derecha, centrada
    a = w*1.05; p = [(-L/2, -w/2), (L/2-a, -w/2), (L/2-a, -a), (L/2, 0), (L/2-a, a), (L/2-a, w/2), (-L/2, w/2)]; return lam(p, g, pl(c), 0, 0, 0, .04)
def bocina(m, R=.75, L=1.3, r0=.12):
    # trompa que mira a -y desde el origen
    def f(): giro([(r0+(R-r0)*(i/18)**2.6, L*i/18) for i in range(19)]+[(R*1.03, L*1.0), (R*.97, L*.985)]+[(max(.02, (r0+(R-r0)*(i/18)**2.6)*.93), L*i/18+.02) for i in range(17, -1, -1)], m)
    return grupo(f, rx=90)
def calendario(x, y, z, w, h, c, dentro=None, rz=0):
    def f():
        lam(rr(w, h, .1), .16, pl(BL, .7), 0, 0, h/2, .03); lam(rr(w, h*.26, .1), .2, pl(c), 0, 0, h*.87, .03); [cil(s*w*.26, -.02, h, .035, .3, metal(), 'Z') for s in (1, -1)]
        if dentro: dentro(w, h)
    return grupo(f, (x, y, z), rz)
def hoja_papel(x, y, z, w, h, lineas=5, rx=0, rz=0, c=BL, tinta='#8a7a66', m=.14):
    def f():
        lam(rr(w, h, .04), .05, pl(c, .8, 0), 0, 0, h/2, .01)
        for k in range(lineas): bq((-.08 if k == lineas-1 else 0)*w, -.035, h*(.84-k*.68/max(1, lineas-1))-.02, w*(.74 if k < lineas-1 else .56), .02, .045, pl(tinta, .8, 0), .005)
    return grupo(f, (x, y, z), rz, rx=rx)
def pantalla(x, y, z, w, h, marco=NE, c='#2f7fd6', rz=0, rx=0, dentro=None):
    def f():
        lam(rr(w, h, .09), .12, pl(marco, .3), 0, 0, h/2, .03); lam(rr(w*.9, h*.86, .05), .04, brilla(c, 1.1), 0, -.055, h/2, .005)
        if dentro: dentro(w, h)
    return grupo(f, (x, y, z), rz, rx=rx)
def cristales(): pass
def cruz(x, y, z, t, m, g=.08): lam([(t*a, t*b) for a, b in ((-.17, -.5), (.17, -.5), (.17, -.17), (.5, -.17), (.5, .17), (.17, .17), (.17, .5), (-.17, .5), (-.17, .17), (-.5, .17), (-.5, -.17), (-.17, -.17))], g, m, x, y, z, .015)
def mano(c=PIEL[0], manga=RO):
    # mano abierta de frente, palma hacia quien mira
    p = pl(c, .5); bolas([(0, 0, .62, .34, (1, .5, 1.05)), (0, 0, .42, .27, (1, .55, 1))], p)
    for x, l, a in ((-.24, .46, -13), (-.085, .56, -4), (.075, .53, 4), (.225, .40, 13)): s = math.sin(math.radians(a)); curva([(x+s*l*t, 0, .80+l*t, 1-.12*t) for t in (0, .5, 1)], .092, p); bola(x+s*l, 0, .80+l, .083, p)
    curva(suave([(.2, 0, .48), (.42, -.03, .62), (.56, -.05, .84)], 6), .098, p); bola(.56, -.05, .84, .096, p); giro([(0, -.02), (.29, -.02), (.31, .05), (.27, .26), (0, .26)], pl(manga)); toro(0, 0, .25, .27, .04, oro_(), (0, 0, 0))
def moneditas(x, y, z, n, r=.2, s=1):
    random.seed(s)
    for k in range(n): col(x+random.uniform(-.02, .02), y+random.uniform(-.02, .02), z+k*.065, r, .058, oro_(), .015)
def farolillo(x, y, z, r, c=RO):
    bola(x, y, z, r, brilla({RO: '#ff3a14', AM: '#ffa51a', RS: '#ff5a90'}.get(c, '#ff7a1a'), 1.25), (1, 1, .86)); [toro(x, y, z+s*r*.78, r*.42, r*.09, oro_(), (0, 0, 0)) for s in (1, -1)]; curva([(x, y, z-r*.8), (x, y, z-r*1.5)], r*.09, pl(AM))

# ---------- el suelo de cada mundo ----------
R_ISLA = 1.62
def contorno(a, s): return 1+.09*N.noise(Vector((math.cos(a)*1.4+s*5.1, math.sin(a)*1.4, s*1.7)))+.03*N.noise(Vector((math.cos(a)*5+s, math.sin(a)*5, 3)))
def tierra(s, mat_top, mat_roca, R=R_ISLA, hondo=.62, alto=.16):
    na = 120; vs, fs, cap = [], [], []
    prf = [(0, 0, 0), (.5, 0, 0), (.86, -.005, 0), (.955, -.03, 0), (1, -.09, 0), (1.0, -.17, 1), (.97, -.26, 1), (.99, -.36, 1), (.93, -.48, 1), (.90, -hondo, 1)]
    for r, z, t in prf:
        for i in range(na):
            a = TAU*i/na; k = contorno(a, s)*(1+(.10*N.noise(Vector((math.cos(a)*4, math.sin(a)*4, z*6+s))) if t else 0)); vs.append((R*r*k*math.cos(a), R*r*k*math.sin(a), z+(.025*N.noise(Vector((r*3*math.cos(a), r*3*math.sin(a), s))) if not t and r else 0)))
    for j in range(len(prf)-1):
        for i in range(na): b = j*na; fs.append((b+i, b+na+i, b+na+(i+1) % na, b+(i+1) % na)); cap.append(prf[j+1][2])
    me = D.meshes.new('isla'); me.from_pydata(vs, [], fs); o = D.objects.new('isla', me); C.collection.objects.link(o); me.materials.append(mat_top); me.materials.append(mat_roca)
    for p, q in zip(me.polygons, cap): p.use_smooth = True; p.material_index = q
    return o
def mroca(a, b):
    m = M('roca'); r = m.ruido(m.pos((1, 1, 2.4)), 2.2, 9, .6, .65); return m.fin(Base_Color=m.rampa(r, [(.32, a), (.68, b)]), Roughness=.85, Normal=m.bump(r, .9, .09))
def mhierba(a, b, c):
    m = M('hierba'); r = m.ruido(m.pos(), 2.0, 5); g = m.ruido(m.pos(), 26, 5); return m.fin(Base_Color=m.rampa(m.mate('ADD', m.mate('MULTIPLY', r, .7), m.mate('MULTIPLY', g, .3)), [(.36, a), (.52, b), (.66, c)]), Roughness=.85, Normal=m.bump(g, .6, .035))
def orilla(n, s, a0=0, a1=TAU, r=.86):
    random.seed(s*13+7)
    for _ in range(n): a = random.uniform(a0, a1); k = contorno(a, s)*R_ISLA*random.uniform(r-.05, r+.05); yield k*math.cos(a), k*math.sin(a)
def canas(x, y, s, n=4, h=1.9):
    random.seed(s); hs = []; mv = [pl(c, .35) for c in ('#4fae4a', '#7cc552', '#2f8f45')]
    for i in range(n):
        x0, y0 = x+random.uniform(-.16, .16), y+random.uniform(-.13, .13); inc = random.uniform(-.09, .09); r = random.uniform(.035, .055); z = 0; H = h*random.uniform(.7, 1.05); m = random.choice(mv)
        while z < H:
            l = random.uniform(.2, .27); cil(x0+inc*z, y0, z+l/2, r, l-.015, m, 'Z', .006); z += l
            if z > .5: hs += [(x0+inc*z, y0, z, random.uniform(.24, .42), random.uniform(0, TAU), random.uniform(-.5, .5)) for _ in range(3)]
    for (hx, hy, hz, L, a, inc) in hs:
        d = Vector((math.cos(a)*math.cos(inc), math.sin(a)*math.cos(inc), math.sin(inc))); la = d.cross(Vector((0, 0, 1))).normalized()*L*.13; q = Vector((hx, hy, hz)); me = D.meshes.new('h'); me.from_pydata([tuple(q), tuple(q+d*L*.4+la), tuple(q+d*L*.4-la), tuple(q+d*L+Vector((0, 0, -L*.22)))], [], [(0, 1, 3), (0, 3, 2)]); o = D.objects.new('h', me); C.collection.objects.link(o); me.materials.append(pl(random.choice(('#3fa34a', '#79c94e', '#a9d957')), .5, .1))
def piedras(n, s, c, r0=.07, r1=.15, a0=0, a1=TAU):
    bolas([(x, y, .02, random.uniform(r0, r1), (1.25, 1, .7)) for x, y in orilla(n, s, a0, a1)], pl(c, .8, 0))
def suelo(niv, s):
    if niv == 'A1':
        tierra(s, mhierba('#3d8f3a', '#69b544', '#9cd45a'), mroca('#6a5a45', '#b59f78')); lado = 1 if s % 2 else -1
        canas(lado*1.12, .72, s); canas(-lado*1.22, .42, s+50, 2, 1.1); piedras(9, s, '#b9b39c')
        bolas([(x, y, .05, .045, (1, 1, .8)) for x, y in orilla(14, s+3, math.pi, TAU, .8)], pl('#ffffff', .6)); bolas([(x, y, .05, .05, (1, 1, .8)) for x, y in orilla(8, s+5, math.pi, TAU, .82)], pl(RS, .6))
    if niv == 'A2':
        tierra(s, mhierba('#27596e', '#3b7f80', '#6aa88a'), mroca('#4a3a6a', '#8d78a8')); lado = 1 if s % 2 else -1
        x, y = lado*1.16, .62; curva(suave([(x, y, 0), (x+.04*lado, y, .9), (x, y, 1.75), (x-.2*lado, y-.05, 1.98), (x-.46*lado, y-.1, 1.88)], 7), .04, pl('#7a2030')); farolillo(x-.46*lado, y-.1, 1.55, .2)
        curva(suave([(-x, y-.1, 0), (-x, y-.1, .62), (-x+.12*lado, y-.12, .78), (-x+.28*lado, y-.15, .7)], 6), .03, pl('#7a2030')); farolillo(-x+.28*lado, y-.15, .5, .12, AM); piedras(8, s, '#8f86ac')
        for x, y in orilla(5, s+9, math.pi*1.05, TAU*.98, .84): col(x, y, 0, .06, .05, pl(RS)); bola(x, y, .1, .05, brilla('#ffb040', 5))
    if niv == 'B1':
        tierra(s, mt('nieve', lambda: mhierba('#dfeaf6', '#f6faff', '#ffffff')), mroca('#4a5f7c', '#93a9c2')); lado = 1 if s % 2 else -1
        for x, y, h in ((lado*1.14, .66, 1.75), (-lado*1.22, .5, 1.05)):
            col(x, y, 0, .06, h*.4, tabla(0, 1))
            for k in range(4): z = h*(.18+k*.2); r = h*.27*(1-k*.21); giro([(0, z), (r, z), (r*.94, z+.03), (r*.42, z+h*.17), (0, z+h*.27)], pl('#2a7a68', .7, 0), (x, y, 0), 28); giro([(r*.62, z+h*.085), (r*.5, z+h*.145), (r*.34, z+h*.2), (0, z+h*.3), (0, z+h*.27)], pl('#ffffff', .6, 0), (x, y, .012), 28)
        piedras(9, s, '#8fa4bd'); bolas([(x, y, .03, random.uniform(.1, .2), (1.4, 1, .5)) for x, y in orilla(10, s+4, 0, TAU, .84)], pl('#ffffff', .6, 0))
    if niv == 'B2':
        ma = mt('marmol', lambda: M('mar').fin(Base_Color=srgb('#f3e2cc'), Roughness=.4, Coat_Weight=.3)); lad = mt('ladrillo', lambda: pl('#e9d3ae', .6))
        cil(0, 0, -.34, R_ISLA*.97, .56, ma, 'Z', .05); cil(0, 0, -.05, R_ISLA*1.02, .1, ma, 'Z', .035); cil(0, 0, -.2, R_ISLA*.985, .13, pl(RO), 'Z', .01); [toro(0, 0, z, R_ISLA*.985, .02, oro_(), (0, 0, 0)) for z in (-.13, -.27)]; cil(0, 0, -.005, R_ISLA*.9, .03, lad, 'Z', .01); toro(0, 0, .012, R_ISLA*.82, .018, oro_(), (0, 0, 0))
        for k in range(26):
            a = TAU*k/26+.12
            if math.sin(a) < -.45: continue
            x, y = R_ISLA*.95*math.cos(a), R_ISLA*.95*math.sin(a); col(x, y, 0, .045, .34, ma, .01); bola(x, y, .38, .06, oro_())
        curva([(R_ISLA*.95*math.cos(a), R_ISLA*.95*math.sin(a), .25) for a in [math.radians(-25+230*i/60) for i in range(61)]], .032, pl(RO))
        for q in range(2): a = math.radians(-90); bq(0, -R_ISLA*(1.0+.07*q), -.2-.13*q, .9, .16, .13, ma, .02)
        lado = 1 if s % 2 else -1; x, y = lado*1.1, .62; col(x, y, 0, .2, .2, pl('#2a5fa8')); random.seed(s); curva(suave([(x, y, .2), (x+.06, y, .7), (x-.05, y, 1.2)], 6), .045, tabla(0, 1)); bolas([(x+random.uniform(-.34, .34), y+random.uniform(-.25, .25), 1.15+random.uniform(-.2, .5), random.uniform(.13, .23), (1, 1, .85)) for _ in range(16)], pl(random.choice(('#f2b52c', '#ef8a2a', '#e25a34')), .7, 0))

LUZ = {'A1': ('#fff0cc', '#bfe6ff', '#fff2a8', '#7fb28a', '#fff6da'), 'A2': ('#ffe2c0', '#9a86ff', '#ff8fd0', '#4a3f86', '#ffd9c4'), 'B1': ('#fffaf0', '#9cc4ff', '#dff0ff', '#6f93c0', '#ffffff'), 'B2': ('#fff0d6', '#c8b4ff', '#ffc08a', '#94708a', '#fff0dc')}
def rodar(n, niv, tema):
    limpia(); nueva(); random.seed(n); s = C.scene; s.render.threads = int(os.environ.get('HILOS', 1)); a, b, c, m0, m1 = LUZ[niv]; mundo(.85, m0, m1)
    luz('AREA', (-4, -5.5, 6.5), 720, a, 2.2); luz('AREA', (5, -3, 2.5), 230, b, 3); luz('AREA', (1.5, 5, 5), 420, c, 2.5)
    suelo(niv, n); tema(); C.view_layer.update()
    cam = orto(4.05, 800, 800, (0, -20, 9.6), (0, 0, .66)); s.view_settings.look = 'AgX - Punchy'; s.view_settings.exposure = .62; s.cycles.samples = 14 if RAPIDO else 44; s.cycles.adaptive_threshold = .03; s.render.resolution_percentage = 40 if RAPIDO else 100
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = os.path.join(SAL, f'{n}.png'); O.render.render(write_still=True)
    if not RAPIDO:
        m = M('mapa'); d = m.mate('DIVIDE', m.mate('SUBTRACT', m.n('CameraData').outputs['View Z Depth'], 19.6), 5.2); m.n('OutputMaterial', {0: m.n('Emission', {0: m.mate('SUBTRACT', 1, d), 1: 1.}).outputs[0]}); C.view_layer.material_override = m.m
        s.cycles.use_denoising = False; s.cycles.samples = 4; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.render.resolution_percentage = 40; s.render.filepath = os.path.join(SAL, f'{n}-mapa.png'); O.render.render(write_still=True)
    print('LISTO', n, flush=True)
if __name__ == '__main__':
    import traceback
    sys.modules['islas'] = sys.modules['__main__']; from temas import TEMAS
    os.makedirs(SAL, exist_ok=True); NIV = {m['numero']: m['nivel'] for m in json.load(open(os.path.join(RAIZ, 'src/data/modulos/catalog.json')))}
    for n in (sorted(NIV) if ARG[1:] == ['todas'] else map(int, ARG[1:])):
        try: rodar(n, NIV[n], TEMAS[n])
        except Exception: print('FALLA', n); traceback.print_exc()
