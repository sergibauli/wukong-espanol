# Ropa y calzado (unidad 17 y las que repiten sus palabras; la guía los cuelga en su perchero). Mismo taller que comida.py.
# Cada prenda es un cuerpo con volumen: tubos ovalados fundidos en una sola tela con pliegues; costuras, botones y solapas se pegan a su superficie.
from formas import *
import bmesh
R_ = math.radians
def algodon(h, h2=None, tipo='', e=5., rug=.78, vello=.35, trama=60):
    # tela mate de algodón o lana. tipo: '' liso · 'raya' (horizontal) · 'raya-v' · 'cuadro' · 'flor' · 'vaquero'
    m = M('algodon'); p = m.pos(); v = m.ruido(p, trama, 3); c = srgb(h); s = m.n('SeparateXYZ', {0: p}).outputs
    def banda(k, ancho=.5): return m.mate('GREATER_THAN', m.mate('FRACT', m.mate('MULTIPLY', s[k], e), 0), ancho)
    def mezcla(f, a, b):
        x = m.n('MixRGB', {0: f}); [m.t.links.new(z, x.inputs[i]) if isinstance(z, bpy.types.NodeSocket) else setattr(x.inputs[i], 'default_value', z) for i, z in ((1, a), (2, b))]; return x.outputs[0]
    if tipo == 'raya': c = mezcla(banda(2), c, srgb(h2))
    if tipo == 'raya-v': c = mezcla(banda(0, .8), c, srgb(h2))
    if tipo == 'cuadro': c = mezcla(m.mate('MULTIPLY', banda(2, .62), .55), mezcla(m.mate('MULTIPLY', banda(0, .62), .55), c, srgb(h2)), srgb(h2))
    if tipo == 'flor': c = mezcla(m.rampa(m.n('TexVoronoi', {'Vector': p, 'Scale': e}).outputs[0], [(.22, 1), (.27, 0)]), c, srgb(h2))
    if tipo == 'vaquero': c = m.rampa(m.mate('ADD', m.mate('MULTIPLY', m.ruido(p, 1.6, 5), .8), m.mate('MULTIPLY', m.ruido(m.pos((30, 30, 4)), 3, 3), .25)), [(.35, h), (.75, h2)])
    return m.fin(Base_Color=c, Roughness=rug, Sheen_Weight=vello, Sheen_Roughness=.4, Normal=m.bump(v, .16, .012))
def punto(h, e=9, h2=None):
    # punto de lana: canalé vertical con sus ochos
    m = M('punto'); p = m.pos(); s = m.n('SeparateXYZ', {0: p}).outputs; f = m.mate('SINE', m.mate('MULTIPLY', s[0], e*6.28), 0); g = m.mate('SINE', m.mate('MULTIPLY', s[2], e*9), 0); a = m.mate('ADD', m.mate('MULTIPLY', f, .5), m.mate('MULTIPLY', m.mate('MULTIPLY', f, g), .12)); c = m.rampa(m.mate('ADD', m.mate('MULTIPLY', a, .5), .5), [(.2, h2 or viva(h, 1.06, .82)), (.7, h)])
    return m.fin(Base_Color=c, Roughness=.9, Sheen_Weight=.5, Normal=m.bump(a, .5, .05))
def cuero(h, rug=.3): m = M('piel'); v = m.ruido(m.pos(), 26, 5); return m.fin(Base_Color=srgb(h), Roughness=rug, Coat_Weight=.5, Coat_Roughness=.2, Normal=m.bump(v, .18, .01))
def tubo(aros, mat, n=40):
    # aros: [(x, y, z, rx, ry, giro)] → tubo ovalado cerrado; «giro» inclina el aro en el plano de la prenda (0 = horizontal)
    vs = []
    for x, y, z, rx, ry, a in aros:
        for k in range(n): t = 2*math.pi*k/n; u = rx*math.copysign(abs(math.cos(t))**.85, math.cos(t)); vs.append((x+u*math.cos(a), y+ry*math.sin(t), z+u*math.sin(a)))
    fs = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(aros)-1) for k in range(n)]+[tuple(range(n)), tuple(range((len(aros)-1)*n, len(aros)*n))]
    o = malla('tubo', vs, fs, mat); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
def tramo(a, b, ra, rb, n=8, ry=.8):
    # manga o pierna de «a» a «b» (x, y, z): los aros van perpendiculares a la manga
    a, b = Vector(a), Vector(b); d = b-a; g = math.atan2(d.z, d.x)-math.pi/2; return [(*(a.lerp(b, i/n)), ra+(rb-ra)*i/n, (ra+(rb-ra)*i/n)*ry, g) for i in range(n+1)]
def cose(tubos, mat, vox=.034, pliegue=.035, alisa=12, esc=(2.6, 2.6, .9)):
    # funde los tubos en una prenda y le da pliegues que caen
    O.object.select_all(action='DESELECT'); [o.select_set(True) for o in tubos]; C.view_layer.objects.active = tubos[0]; O.object.join(); o = C.object; o.name = 'prenda'; o.data.materials.clear(); o.data.materials.append(mat)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; s = o.modifiers.new('l', 'SMOOTH'); s.factor = .6; s.iterations = alisa; O.object.modifier_apply(modifier='r'); O.object.modifier_apply(modifier='l')
    if pliegue:
        me = o.data; me.update(); mov = [(v.co+v.normal*pliegue*(N.noise(Vector((v.co.x*esc[0]+3, v.co.y*esc[1], v.co.z*esc[2])))+.5*N.noise(Vector((v.co.x*6, v.co.y*6+9, v.co.z*2.4))))) for v in me.vertices]
        for v, c in zip(me.vertices, mov): v.co = c
        me.update()
    s = o.modifiers.new('f', 'SMOOTH'); s.factor = .5; s.iterations = 2; O.object.modifier_apply(modifier='f'); me = o.data; me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); C.view_layer.update(); o['p'] = 1; return o
def pega(o, x, z, alza=0, lado=-1):
    # punto de la superficie de la prenda, visto de frente (lado -1) o por detrás (1)
    ok, p, n, _ = o.ray_cast(Vector((x, lado*5, z)), Vector((0, -lado, 0))); return (x, p.y+lado*alza, z) if ok else None
def costura(o, pts, r, mat, alza=.0, n=14, lado=-1, puntos=False, hueco=.075):
    ps = suave([(x, 0, z) for x, z in pts], n) if len(pts) > 2 else [(pts[0][0]+(pts[1][0]-pts[0][0])*i/n, 0, pts[0][1]+(pts[1][1]-pts[0][1])*i/n) for i in range(n+1)]; q = [p for p in (pega(o, a[0], a[2], alza, lado) for a in ps) if p]
    if len(q) > 1: (pespunte(q, mat, r) if puntos else curva(q, r, mat))
def parche(o, pts, mat, alza=.02, grueso=.03, lado=-1, corta=5):
    # trozo de tela (silueta x, z) pegado a la prenda y con su canto
    b = bmesh.new(); b.faces.new([b.verts.new((x, 0, z)) for x, z in pts]); bmesh.ops.triangulate(b, faces=b.faces)
    for _ in range(corta):
        l = [e for e in b.edges if e.calc_length() > .09]
        if not l: break
        bmesh.ops.subdivide_edges(b, edges=l, cuts=1); bmesh.ops.triangulate(b, faces=b.faces)
    ult = None
    for v in b.verts: q = pega(o, v.co.x, v.co.z, alza, lado); ult = q[1] if q else ult; v.co.y = q[1] if q else (ult if ult is not None else 0)
    me = D.meshes.new('parche'); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); p = D.objects.new('parche', me); C.collection.objects.link(p); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); s = p.modifiers.new('s', 'SOLIDIFY'); s.thickness = grueso; s.offset = 0; l = p.modifiers.new('l', 'SMOOTH'); l.iterations = 2; return p
def boton(o, x, z, mat, r=.055, alza=.03):
    q = pega(o, x, z, alza)
    if q: cil(q[0], q[1], q[2], r, .035, mat, 'Y', .012); [bola(q[0]+s*r*.3, q[1]-.018, q[2], r*.14, tinta()) for s in (-1, 1)]
def cuello_hueco(z=1.0, rx=.27, ry=.2, h='#2a1210', y=0): return bola(0, y, z, 1, liso(h, .9), (rx, ry, .035))
def anillo(z, rx, ry, r, mat, y=0, baja=.0, n=48): return curva([(rx*math.cos(2*math.pi*k/n), y+ry*math.sin(2*math.pi*k/n), z+baja*math.sin(2*math.pi*k/n)) for k in range(n+1)], r, mat)

def cuerpo(mat, bajo=-1.15, hombro=.8, pecho=.76, cintura=.72, falda=.78, fondo=.33, manga='larga', rm=(.27, .17), abre=.42, cuello=.27, **k):
    # torso con mangas, colgado: hombros en z = .95
    z = [1.03, .98, .88, .72, .3, -.25, bajo+.15, bajo]; w = [cuello, .55, hombro, pecho*1.02, pecho, cintura, falda, falda]; d = [.19, .24, .28, .31, fondo, fondo*.96, fondo, fondo*.98]
    T_ = [tubo([(0, 0, a, b, c, 0) for a, b, c in zip(z, w, d)], mat)]
    if manga:
        for s in (-1, 1): fin = {'larga': (hombro+abre, 0, -.62), 'corta': (hombro+abre*.72, 0, .28), 'ancha': (hombro+.62, 0, -.15)}[manga]; T_.append(tubo(tramo((s*(hombro-.2), 0, .7), (s*fin[0], fin[1], fin[2]), rm[0], rm[1]), mat))
    return cose(T_, mat, **k)
def puno(o, s, x, z, r, mat, a=0., alto=.12, ry=.8):
    # puño o remate de manga: aro grueso perpendicular a la manga y el hueco oscuro
    e = [(x+s*u*math.sin(a), 0, z-u*math.cos(a), r, r*ry, s*a) for u in (-alto, -alto*.5, 0, .03)]; q = tubo(e, mat); q.modifiers.new('b', 'BEVEL').width = .02; h = bola(x+s*.036*math.sin(a), 0, z-.036*math.cos(a), 1, liso('#24100e', .9), (r*.84, r*ry*.84, .01)); h.rotation_euler = (0, -s*a, 0); return q
AM = math.atan2(.58, 1.38)   # inclinación de la manga larga
def bajo_(z, rx, ry, mat, alto=.13): q = tubo([(0, 0, z+alto, rx, ry, 0), (0, 0, z+alto*.5, rx*1.01, ry*1.01, 0), (0, 0, z, rx, ry, 0)], mat); q.modifiers.new('b', 'BEVEL').width = .025; return q
def cuello_camisa(o, mat, h=1.02, e=1.):
    # cuello con dos picos
    anillo(h+.03, .28*e, .2, .055, mat)
    for s in (-1, 1): placa_plana([(s*.02, h-.02), (s*.27*e, h+.1), (s*.36*e, h-.06), (s*.24*e, h-.27)], .035, mat, -.3, .012).rotation_euler = (R_(-9), 0, 0)
def solapas(o, mat, abajo=.0, ancho=.3, borde_=None):
    for s in (-1, 1):
        p = [(s*.02, abajo), (s*.24, 1.0), (s*.34, .92), (s*(ancho+.12), .66), (s*(ancho+.02), .6), (s*(ancho+.06), .5)]; parche(o, p, mat, .045, .035)
        if borde_: costura(o, [(s*.02, abajo), (s*(ancho+.06), .5), (s*(ancho+.02), .6), (s*(ancho+.12), .66)], .012, borde_, .065)

def p_camiseta():
    a = algodon('#f7f1e2', '#d3202e', 'raya', 3.4); r = algodon('#c21a2a'); o = cuerpo(a, -1.05, manga='corta', rm=(.3, .25)); cuello_hueco(1.045, .25, .17); anillo(1.04, .27, .19, .045, r, baja=.03); bajo_(-1.09, .785, .335, r, .09)
    an = math.atan2(.46, .48); [puno(o, s, s*1.1, .3, .265, r, an, .07) for s in (-1, 1)]
def p_camisa():
    a = algodon('#dbeaf8', '#2f6fc0', 'cuadro', 3.2); w = algodon('#fbfdff'); o = cuerpo(a, -1.12); cuello_hueco(1.05, .24, .17); parche(o, [(-.075, .84), (.075, .84), (.075, -1.1), (-.075, -1.1)], w, .015, .03); cuello_camisa(o, w)
    [boton(o, 0, z, oro(), .05, .045) for z in (.62, .28, -.06, -.4, -.74)]; [puno(o, s, s*1.22, -.62, .185, w, AM*.9, .16) for s in (-1, 1)]; parche(o, [(.24, .5), (.56, .5), (.56, .16), (.4, .08), (.24, .16)], a, .03, .03); costura(o, [(.24, .5), (.56, .5)], .014, w, .05)
def p_blusa():
    a = algodon('#fbdde6', '#e0527e', 'flor', 6, .5, .5); c = seda('#e8446e'); o = cuerpo(a, -.95, pecho=.7, cintura=.6, falda=.84, rm=(.27, .3), abre=.36, pliegue=.055, esc=(5, 5, .6)); cuello_hueco(1.04, .3, .2); anillo(1.03, .31, .215, .04, c, baja=.05)
    [puno(o, s, s*1.16, -.62, .17, c, AM*.8, .1) for s in (-1, 1)]; bajo_(-.98, .845, .36, c, .05)
    for s in (-1, 1): g = nuevos(lambda: bola(s*.2, -.4, .78, .2, c, (1, .32, .58))); gira(g, s*-.35, 'Y', (0, -.4, .78)); costura(o, [(s*.03, .74), (s*.1, .5), (s*.17, .22)], .045, c, .04)
    bola(0, -.43, .78, .085, c)
def p_jersey():
    a = punto('#1f8a72', 8); r = punto('#f2c14a', 12); o = cuerpo(a, -.98, hombro=.84, pecho=.82, cintura=.8, falda=.76, fondo=.37, rm=(.3, .22), pliegue=.03); cuello_hueco(1.1, .23, .17); [anillo(1.02+.05*k, .28-.01*k, .2, .06, a) for k in range(3)]
    bajo_(-1.06, .74, .35, a, .2); [puno(o, s, s*1.26, -.66, .2, a, AM, .18) for s in (-1, 1)]
    for z, h in ((.42, '#f7f0dc'), (.24, '#d3202e'), (.06, '#f7f0dc')): m = algodon(h); [parche(o, [(x-.055, z), (x, z+.075), (x+.055, z), (x, z-.075)], m, .012, .02, corta=1) for x in [-.66+.132*k for k in range(11)]]
def cremallera(o, z0, z1, l, x=0): costura(o, [(x, z0), (x, z1)], .035, liso('#26262c', .5), .01, 24); q = [pega(o, x, z0+(z1-z0)*k/34, .04) for k in range(35)]; [caja(*p, .05, .02, .026, l, .004) for p in q if p]; p = pega(o, x, z0-.06, .07); p and caja(*p, .05, .03, .16, l, .012)
def p_chaqueta():
    a = cuero('#8a2a16', .34); b = punto('#3a1410', 12); l = oro(); o = cuerpo(a, -.8, hombro=.85, pecho=.82, cintura=.78, falda=.76, fondo=.36, rm=(.29, .22), pliegue=.045); cuello_hueco(1.05, .24, .17); [anillo(1.03+.05*k, .28, .2, .05, b) for k in range(2)]
    cremallera(o, .92, -.82, l); bajo_(-.92, .745, .35, b, .2); [puno(o, s, s*1.27, -.66, .205, b, AM, .17) for s in (-1, 1)]
    h = hilo('#e8a860')
    for s in (-1, 1): costura(o, [(s*.3, -.12), (s*.58, -.42)], .03, l, .02); costura(o, [(s*.74, .55), (s*.4, .42), (s*.1, .45)], .012, h, .015, puntos=True); costura(o, [(s*.16, .4), (s*.15, -.7)], .012, h, .015, puntos=True)
def p_abrigo():
    a = algodon('#c98a3e', vello=.6); b = algodon('#a86c28', vello=.6); l = oro(); o = cuerpo(a, -1.75, hombro=.86, pecho=.82, cintura=.74, falda=.98, fondo=.37, rm=(.3, .23), pliegue=.05); cuello_hueco(1.05, .24, .17); solapas(o, b, .1, .34); anillo(1.04, .3, .21, .07, b)
    costura(o, [(.05, .1), (.05, -1.72)], .022, b, .01, 30); [boton(o, s*.17, z, ebano(), .07, .035) for s in (-1, 1) for z in (.02, -.32, -.74)]
    q = tubo([(0, 0, -.4, .8, .415, 0), (0, 0, -.5, .815, .42, 0), (0, 0, -.6, .82, .415, 0)], b); q.modifiers.new('b', 'BEVEL').width = .02; [caja(x, -.45, -.5, .3 if z else .035, .05, .035 if z else .24, l, .012) for x, z in ((0, 0),)]; marco = nuevos(lambda: marco_oro(.24, .24, 0, .045, l)); mueve(marco, 0, -.45, -.5)
    [puno(o, s, s*1.27, -.64, .245, b, AM, .15) for s in (-1, 1)]; [parche(o, [(s*.36, -.78), (s*.7, -.74), (s*.7, -.84), (s*.36, -.88)], b, .03, .04) for s in (-1, 1)]
def p_americana():
    a = algodon('#22406e', vello=.4); b = algodon('#1a3258', vello=.4); w = algodon('#fbfbf6'); c = seda('#c8141c'); l = oro(); o = cuerpo(a, -1.15, hombro=.88, pecho=.82, cintura=.7, falda=.8, fondo=.35, rm=(.28, .2), pliegue=.03)
    parche(o, [(-.24, 1.0), (.24, 1.0), (.2, .6), (0, -.02), (-.2, .6)], w, .012, .02); parche(o, [(-.05, .82), (.05, .82), (.075, .3), (0, .08), (-.075, .3)], c, .04, .03); q = pega(o, 0, .87, .06); q and bola(*q, .075, c, (1, .6, .9)); solapas(o, b, -.08, .33, hilo('#5a7ab0')); cuello_hueco(1.05, .22, .16); anillo(1.05, .25, .18, .05, w); anillo(1.02, .31, .215, .055, b)
    costura(o, [(.02, -.08), (.04, -.7), (.16, -1.12)], .016, b, .008, 20); [boton(o, .02, z, l, .055, .03) for z in (-.14, -.44)]; [parche(o, [(s*.32, -.5), (s*.62, -.47), (s*.62, -.6), (s*.32, -.63)], b, .025, .035) for s in (-1, 1)]; parche(o, [(.36, .36), (.6, .39), (.6, .33), (.36, .3)], b, .02, .03); parche(o, [(.4, .37), (.47, .52), (.5, .41), (.55, .5), (.57, .38)], c, .03, .03)
    [puno(o, s, s*1.24, -.68, .185, w, AM, .06) for s in (-1, 1)]
def p_sudadera():
    a = algodon('#e8622a', vello=.6); b = algodon('#c74a18', vello=.6); w = algodon('#fff4e2'); o = cuerpo(a, -.98, hombro=.86, pecho=.84, cintura=.82, falda=.78, fondo=.39, rm=(.31, .23), pliegue=.045)
    g = tubo([(0, .1, .86, .5, .3, 0), (0, .15, 1.05, .47, .32, 0), (0, .2, 1.26, .4, .28, 0), (0, .24, 1.42, .24, .18, 0), (0, .25, 1.48, .08, .06, 0)], a); g.modifiers.new('s', 'SUBSURF').render_levels = 1; bola(0, -.03, 1.1, 1, liso('#3a1206', .95), (.3, .2, .24)); curva([(.33*math.cos(t), -.17-.03*math.sin(t), 1.1+.28*math.sin(t)) for t in [2*math.pi*k/48 for k in range(49)]], .055, b)
    parche(o, [(-.42, -.32), (.42, -.32), (.62, -.68), (.62, -.86), (-.62, -.86), (-.62, -.68)], b, .035, .05); bajo_(-1.06, .765, .37, b, .17); [puno(o, s, s*1.27, -.66, .21, b, AM, .17) for s in (-1, 1)]
    for s in (-1, 1): costura(o, [(s*.12, .82), (s*.15, .5), (s*.12, .2)], .026, w, .04); q = pega(o, s*.12, .17, .05); q and bola(*q, .045, oro())
def p_chaleco():
    a = algodon('#5a2c86', '#7a48ac', 'raya-v', 7, .5); b = seda('#d9a033'); l = oro(); o = cuerpo(a, -.95, hombro=.66, pecho=.72, cintura=.64, falda=.7, fondo=.33, manga=None, pliegue=.02); parche(o, [(-.26, 1.02), (.26, 1.02), (.2, .6), (0, .12), (-.2, .6)], algodon('#2a1240'), .008, .02); cuello_hueco(1.05, .24, .17, '#2a1240')
    for s in (-1, 1): costura(o, [(s*.27, 1.0), (s*.2, .6), (s*.0, .1)], .035, b, .02); [costura(o, [(s*.53, .96), (s*.55, .75), (s*.62, .5), (s*.69, .34)], .035, b, .0, 12, l_) for l_ in (-1, 1)]; parche(o, [(s*.28, -.3), (s*.56, -.27), (s*.56, -.37), (s*.28, -.4)], b, .02, .03)
    costura(o, [(0, .1), (0, -.92)], .016, b, .01, 20); [boton(o, 0, z, l, .055, .03) for z in (-.02, -.27, -.52, -.77)]; bajo_(-.98, .7, .325, b, .05)
def p_kimono():
    a = algodon('#23408a', '#f4c6d2', 'flor', 3.2, .5, .5); b = seda('#c8141c'); w = algodon('#fff8ec'); l = oro(); T_ = [tubo([(0, 0, z, x, y, 0) for z, x, y in ((1.02, .3, .19), (.92, .8, .25), (.6, .72, .3), (-.2, .68, .33), (-1.2, .76, .34), (-1.75, .8, .34))], a)]
    for s in (-1, 1): T_.append(tubo([(s*x, 0, z, h, .13, math.pi/2) for x, z, h in ((.5, .6, .3), (.9, .5, .4), (1.2, .4, .5), (1.52, .33, .56), (1.56, .33, .56))], a))
    o = cose(T_, a, pliegue=.03); parche(o, [(.26, 1.0), (.1, .98), (-.34, -.05), (-.12, -.05)], w, .02, .03); parche(o, [(-.26, 1.0), (-.08, 1.0), (.36, -.05), (.12, -.05)], b, .045, .035); cuello_hueco(1.04, .2, .14); anillo(1.03, .24, .17, .05, w)
    q = tubo([(0, 0, .02, .705, .36, 0), (0, 0, -.18, .7, .365, 0), (0, 0, -.4, .705, .365, 0)], b); q.modifiers.new('b', 'BEVEL').width = .03; tubo([(0, 0, -.15, .72, .38, 0), (0, 0, -.23, .72, .38, 0)], l); [bola(s*.14, -.42, -.19, .15, l, (1, .5, .7)) for s in (-1, 1)]; bola(0, -.45, -.19, .07, jade())
    costura(o, [(-.1, -.42), (-.14, -1.1), (-.2, -1.74)], .02, b, .01, 24); [costura(o, [(s*1.5, .84), (s*1.5, -.16)], .04, b, 0, 20) for s in (-1, 1)]; bajo_(-1.79, .805, .345, b, .06)

# ---- de cintura para abajo ----
def pantalon_(mat, largo=-1.6, r0=.36, r1=.27, abre=.1, cint=.6, tiro=.28, ry=.84, **k):
    T_ = [tubo([(0, 0, 1.0, cint, .3, 0), (0, 0, .8, cint*1.06, .33, 0), (0, 0, .5, cint*1.16, .36, 0), (0, 0, tiro, cint*1.18, .35, 0), (0, 0, tiro-.12, cint*1.0, .3, 0)], mat)]
    for s in (-1, 1): T_.append(tubo(tramo((s*.33, 0, .5), (s*(.36+abre), 0, largo), r0, r1, 10, ry), mat))
    return cose(T_, mat, **k)
def pretina(o, mat, cint=.6, z=.98, alto=.16, l=None):
    q = tubo([(0, 0, z-alto, cint*1.05, .325, 0), (0, 0, z-alto/2, cint*1.03, .32, 0), (0, 0, z+.03, cint*1.01, .31, 0)], mat); q.modifiers.new('b', 'BEVEL').width = .02; bola(0, 0, z+.03, 1, liso('#22100e', .9), (cint*.93, .26, .015))
    if l: cil(0, -.335, z-alto/2+.01, .06, .04, l, 'Y', .015)
def p_pantalon():
    a = algodon('#8a7a4e'); b = algodon('#6e6038'); o = pantalon_(a, pliegue=.03); pretina(o, b, l=oro()); costura(o, [(.02, .8), (.05, .45), (0, .22)], .014, b, .01)
    for s in (-1, 1): costura(o, [(s*.38, .8), (s*.62, .46)], .02, b, .01); costura(o, [(s*.36, .2), (s*.45, -1.5)], .014, b, .012, 26); caja(s*.4, -.325, .9, .05, .03, .2, b, .012); q = tubo(tramo((s*.448, 0, -1.48), (s*.46, 0, -1.63), .282, .28, 2, .84), b)
def p_vaqueros():
    a = algodon('#1f3f78', '#5c86c4', 'vaquero'); b = algodon('#1a3668', '#4a74b2', 'vaquero'); h = hilo('#f0a040'); l = laton(.2); o = pantalon_(a, r0=.35, r1=.24, pliegue=.045); pretina(o, b, l=l); costura(o, [(.1, .8), (.13, .5), (0, .3)], .011, h, .015, puntos=True)
    for s in (-1, 1):
        costura(o, [(s*.26, .8), (s*.36, .58), (s*.66, .52)], .012, h, .015, puntos=True); costura(o, [(s*.62, .3), (s*.66, -.5), (s*.6, -1.5)], .011, h, .015, 26, puntos=True); caja(s*.36, -.33, .9, .06, .03, .2, b, .012); [bola(*q, .03, l) for q in [pega(o, s*.28, .74, .01), pega(o, s*.6, .55, .01)] if q]
        q = tubo(tramo((s*.446, 0, -1.4), (s*.46, 0, -1.62), .27, .275, 2, .84), algodon('#8fb0dc'))
    parche(o, [(.25, -.25), (.5, -.22), (.48, -.5), (.27, -.52)], algodon('#6f98d0', '#9abce6', 'vaquero'), .015, .02); costura(o, [(.25, -.25), (.5, -.22), (.48, -.5), (.27, -.52), (.25, -.25)], .01, h, .035, 5, puntos=True)
def p_pantaloncorto():
    a = algodon('#e8a02c'); b = algodon('#c97e14'); o = pantalon_(a, -.35, .42, .42, .16, pliegue=.045); pretina(o, b); [costura(o, [(s*.06, .84), (s*.12, .62), (s*.08, .42)], .028, algodon('#fff4e2'), .03) for s in (-1, 1)]; costura(o, [(0, .8), (.02, .3)], .014, b, .01)
    for s in (-1, 1): costura(o, [(s*.4, .8), (s*.68, .42)], .02, b, .01); tubo(tramo((s*.505, 0, -.28), (s*.52, 0, -.38), .425, .425, 2, .84), b)
def p_falda():
    a = algodon('#c21a34', '#f0c050', 'cuadro', 2.6); o = tubo([(0, 0, .92, .5, .33, 0), (0, 0, .7, .6, .4, 0)]+[(0, 0, .7-1.55*u, .6+.55*u, .4+.42*u, 0) for u in [i/12 for i in range(1, 13)]], a, 160)
    for v in o.data.vertices:
        u = max(0, min(1, (.75-v.co.z)/1.5)); t = math.atan2(v.co.y, v.co.x); f = 1+.13*u*(abs(((t*22/(2*math.pi)) % 1)*2-1)-.5); v.co.x *= f; v.co.y *= f
    pretina(o, algodon('#8a0f22'), .5, .96, .18, oro()); curva([(1.15*math.cos(t)*1.0, .82*math.sin(t), -.84) for t in [2*math.pi*k/60 for k in range(61)]], .02, oro())
def p_vestido():
    a = algodon('#f3b522', '#fff6dc', 'flor', 4.6, .5, .5); b = seda('#e2442e'); o = cose([tubo([(0, 0, z, x, y, 0) for z, x, y in ((1.02, .34, .2), (.9, .6, .27), (.6, .62, .32), (.2, .52, .29), (0, .56, .32), (-.5, .82, .5), (-1.1, 1.05, .66), (-1.35, 1.12, .7))], a)]+[tubo(tramo((s*.5, 0, .76), (s*.86, 0, .5), .23, .22), a) for s in (-1, 1)], a, pliegue=.1, esc=(4, 4, .35)); cuello_hueco(1.03, .3, .18); anillo(1.02, .33, .205, .04, b, baja=.03)
    q = tubo([(0, 0, .2, .55, .32, 0), (0, 0, .1, .555, .325, 0), (0, 0, .0, .575, .34, 0)], b); [bola(s*.17, -.38, .1, .17, b, (1, .4, .62)) for s in (-1, 1)]; bola(0, -.42, .1, .075, oro()); [costura(o, [(s*.04, .02), (s*.12, -.2), (s*.2, -.5)], .05, b, .03) for s in (-1, 1)]
    [puno(o, s, s*.87, .49, .23, b, .95, .06) for s in (-1, 1)]
def p_mono():
    a = algodon('#2b5aa0', '#5f8fd0', 'vaquero'); w = algodon('#fff4e2', '#e2442e', 'raya', 3); l = oro(); h = hilo('#f0a040'); o = pantalon_(a, -1.5, .37, .3, .08, .62, .1, pliegue=.045, alisa=10); c = cuerpo(w, .35, hombro=.66, pecho=.62, cintura=.6, falda=.6, fondo=.3, manga='corta', rm=(.24, .22), abre=.36); mueve([c], 0, 0, .55); C.view_layer.update()
    placa_plana(rr(.78, .72, .08, 0, 1.12), .08, a, -.35, .03); placa_plana(rr(.42, .3, .05, 0, 1.12), .05, algodon('#224a88', '#4a7abc', 'vaquero'), -.41, .02); pespunte(rr3(.7, .64, .06, 0, 1.12, -.4), h); [curva(suave([(s*.33, -.39, 1.42), (s*.36, -.27, 1.52), (s*.3, 0, 1.6), (s*.3, .3, 1.2), (s*.3, .33, .9)], 8), .055, a) for s in (-1, 1)]; [cil(s*.33, -.42, 1.38, .07, .05, l, 'Y', .015) for s in (-1, 1)]; cuello_hueco(1.6, .2, .14); pretina(o, a, .64, .96, .14); [tubo(tramo((s*.43, 0, -1.35), (s*.44, 0, -1.52), .315, .315, 2, .84), algodon('#8fb0dc')) for s in (-1, 1)]
def p_leggins():
    a = M('malla').fin(Base_Color=srgb('#3c1e5e'), Roughness=.38, Sheen_Weight=.5, Coat_Weight=.2); b = liso('#ff5a8a', .4); o = pantalon_(a, -1.65, .3, .13, .0, .52, .3, .9, pliegue=.012); q = tubo([(0, 0, .74, .55, .325, 0), (0, 0, .9, .54, .32, 0), (0, 0, 1.06, .52, .31, 0)], a); bola(0, 0, 1.06, 1, liso('#160a22', .9), (.48, .27, .015))
    [costura(o, [(s*.48, .6), (s*.58, .1), (s*.44, -.6), (s*.42, -1.55)], .03, b, .0, 24) for s in (-1, 1)]
# ---- interior y de casa ----
def braga_(mat, orilla, alto=.46, w=.86, pierna=.36):
    a = tubo([(0, 0, alto, w*.9, .32, 0), (0, 0, alto-.2, w*.96, .36, 0), (0, 0, .12, w, .4, 0), (0, 0, -.1, w*.72, .36, 0), (0, 0, -.32, w*.36, .3, 0), (0, 0, -.44, .2, .22, 0)], mat); o = cose([a], mat, pliegue=.012, alisa=6); bola(0, 0, alto+.0, 1, liso('#3a1c1a', .9), (w*.84, .27, .015)); anillo(alto, w*.9, .325, .045, orilla)
    for s in (-1, 1): costura(o, [(s*w*.93, .06), (s*w*.62, -.14), (s*w*.34, -.38)], .035, orilla, 0)
    return o
def p_bragas(): r = seda('#e8446e'); o = braga_(algodon('#fbd9e2', '#e8446e', 'flor', 5), algodon('#ffffff')); [bola(s*.09, -.36, .4, .09, r, (1, .5, .6)) for s in (-1, 1)]; bola(0, -.39, .4, .045, r)
def p_calzoncillos():
    a = algodon('#2f6fc0', '#ffffff', 'raya-v', 3.6); w = algodon('#f6f8ff'); o = pantalon_(a, -.05, .4, .38, .1, .62, .2, pliegue=.02); q = tubo([(0, 0, .8, .67, .335, 0), (0, 0, .92, .65, .33, 0), (0, 0, 1.02, .63, .325, 0)], w); bola(0, 0, 1.02, 1, liso('#101c30', .9), (.58, .28, .015)); parche(o, [(-.14, .76), (.14, .76), (.1, .2), (0, .1), (-.1, .2)], a, .02, .03); [tubo(tramo((s*.448, 0, .04), (s*.46, 0, -.08), .39, .39, 2, .84), w) for s in (-1, 1)]; [bola(*q, .035, oro()) for q in [pega(o, 0, z, .045) for z in (.6, .4)] if q]
def p_sujetador():
    a = seda('#e8a0b8'); b = algodon('#fff4f2'); o = cose([fundido([(s*.4, -.08, 0, .36, (1.05, .72, 1)) for s in (-1, 1)]+[(x, .02, -.16, .16, (1, .8, 1)) for x in [-.8+.1*k for k in range(17)]], a, .035, 4)], a, pliegue=0)
    for s in (-1, 1): costura(o, [(s*.74, .1), (s*.5, .27), (s*.2, .18), (s*.06, -.08)], .035, b, .0); curva(suave([(s*.5, -.2, .32), (s*.54, -.12, .7), (s*.46, .1, .98), (s*.42, .32, .7), (s*.5, .42, -.1)], 8), .035, b)
    curva([(.92*math.cos(t), .1+.36*math.sin(t), -.17) for t in [math.pi*k/30 for k in range(31)]], .07, a); [bola(s*.08, -.2, -.05, .08, b, (1, .5, .6)) for s in (-1, 1)]; bola(0, -.23, -.05, .04, oro())
def p_interior():
    a = punto('#fbfbf4', 14, '#d8dcd4'); w = algodon('#c4d4e2'); o = cuerpo(a, -1.1, hombro=.5, pecho=.68, cintura=.64, falda=.68, manga=None, pliegue=.02); cuello_hueco(1.0, .3, .2); [costura(o, [(s*.42, .97), (s*.44, .76), (s*.54, .5), (s*.64, .32)], .035, w, .0, 12, l_) for s in (-1, 1) for l_ in (-1, 1)]; parche(o, [(-.3, .96), (.3, .96), (.24, .7), (0, .56), (-.24, .7)], liso('#8f8f8a', .9), .01, .02); costura(o, [(-.32, .97), (-.25, .7), (0, .54), (.25, .7), (.32, .97)], .035, w, .02); bajo_(-1.13, .68, .325, w, .05)
def p_pijama():
    a = algodon('#7fb6e8', '#fff2a8', 'flor', 3.4); w = algodon('#fffdf0'); o = cuerpo(a, -.25, hombro=.8, pecho=.76, cintura=.76, falda=.78); mueve([o], 0, 0, .55); C.view_layer.update(); p = pantalon_(a, -1.75, .33, .3, .06, .58, .0); mueve([p], 0, .02, -.45); C.view_layer.update(); O.object.select_all(action='DESELECT'); o.select_set(True); p.select_set(True); C.view_layer.objects.active = o; O.object.transform_apply(location=True)
    cuello_hueco(1.6, .23, .16); cuello_camisa(o, w, 1.57); costura(o, [(0, 1.3), (0, .32)], .02, w, .01, 20); [boton(o, 0, z, liso('#f0a030', .3), .055, .035) for z in (1.2, .9, .6)]; [puno(o, s, s*1.22, -.07, .185, w, AM*.9, .1) for s in (-1, 1)]; [tubo(tramo((s*.415, 0, -2.08), (s*.42, 0, -2.2), .31, .31, 2, .84), w) for s in (-1, 1)]; q = pega(o, .38, 1.0, .02); [bola(q[0]+dx, q[1], q[2]+dz, r, liso('#fff2a8', .5), (1, .3, 1)) for dx, dz, r in ((0, 0, .12),)]; bola(q[0]+.06, q[1]-.035, q[2]+.04, .1, a, (1, .3, 1))
def p_albornoz():
    a = algodon('#f4f8f6', vello=1., trama=22); b = algodon('#58b8b0', vello=1., trama=22); o = cuerpo(a, -1.8, hombro=.86, pecho=.84, cintura=.76, falda=.94, fondo=.38, rm=(.32, .27), pliegue=.05); cuello_hueco(1.06, .22, .16)
    for s in (-1, 1): parche(o, [(s*.12, 1.0), (s*.4, .98), (s*.38, .5), (s*.1, -.3), (s*-.08, -.3)], b, .05+.02*s, .06)
    anillo(1.06, .29, .21, .1, b); q = tubo([(0, 0, -.28, .815, .42, 0), (0, 0, -.38, .82, .43, 0), (0, 0, -.5, .83, .43, 0)], b); bola(.1, -.47, -.4, .13, b, (1, .6, .9)); [curva(suave([(.1, -.5, -.42), (.1+s*.14, -.56, -.75), (.1+s*.1, -.55, -1.15)], 8), .06, b) for s in (-1, 1)]; [puno(o, s, s*1.26, -.62, .29, b, AM, .18) for s in (-1, 1)]; [parche(o, [(s*.36, -.75), (s*.7, -.72), (s*.7, -1.12), (s*.36, -1.15)], a, .04, .05) for s in (-1, 1)]
# ---- calzado: la punta mira hacia -x; van de dos en dos ----
BASE_ = ((.8, .06, .09), (.76, .2, .19), (.6, .3, .245), (.35, .33, .245), (.05, .27, .23), (-.25, .21, .26), (-.55, .17, .3), (-.8, .14, .27), (-.96, .09, .18), (-1.02, .04, .08))
def cuerpo_zapato(mat, z=.1, cana=None, base=BASE_, **k):
    T_ = [tubo([(x, 0, z+h, h, w, math.pi/2) for x, h, w in base], mat)]
    if cana: T_.append(tubo([(x, 0, zz, rx, ry, 0) for x, zz, rx, ry in cana], mat))
    return cose(T_, mat, **{'vox': .026, 'pliegue': 0, 'alisa': 6, **k})
def suela(mat, z=.05, g=.05, e=1.1, base=BASE_):
    if base is BASE_: z += .045; g += .035
    q = tubo([(x*1.02+.0, 0, z, g, w*e, math.pi/2) for x, h, w in base], mat); return q
def par(f, sep=.4, ang=-.62):
    for s in (-1, 1): mueve(nuevos(f), s*.16, s*sep, 0)
    gira([o for o in C.collection.objects if o.type in ('MESH', 'CURVE', 'FONT')], ang, 'Z')
def cima(o, x, y, alza=.0): ok, p, n, _ = o.ray_cast(Vector((x, y, 5)), Vector((0, 0, -1))); return (x, y, p.z+alza) if ok else None
def cruza(o, x, w, r, mat, alza=.01, dx=0): q = [p for p in (cima(o, x+dx*t/6, w*t/6, alza) for t in range(-6, 7)) if p]; len(q) > 1 and curva(q, r, mat)
def boca(x, z, rx, ry, mat, h='#1c0d0a', r=.035): bola(x, 0, z, 1, liso(h, .9), (rx*.94, ry*.92, .02)); curva([(x+rx*math.cos(t), ry*math.sin(t), z) for t in [2*math.pi*k/40 for k in range(41)]], r, mat)
def p_zapatos():
    a = cuero('#a8551c'); b = cuero('#7a3a10'); s_ = liso('#e8c890', .6)
    def f(): o = cuerpo_zapato(a, cana=((.42, .4, .32, .22), (.44, .62, .33, .23), (.45, .74, .32, .22))); boca(.45, .75, .31, .21, b); suela(s_, .05, .05); caja(.52, 0, -.0, .5, .42, .14, b, .04); [cruza(o, x, .16, .026, algodon('#ffe9c0'), .012) for x in (.0, -.12, -.24)]; cruza(o, -.5, .28, .018, b, .004)
    par(f)
def p_deportivas():
    w = algodon('#f6f8fa'); r = liso('#e2242e', .35, Coat_Weight=.4); g = liso('#ffffff', .4); z = liso('#1f6fd0', .35)
    def f():
        o = cuerpo_zapato(w, .16, ((.42, .5, .33, .235), (.45, .72, .34, .24), (.47, .84, .32, .22))); boca(.47, .85, .31, .21, r, '#12305c', .05); suela(g, .09, .09, 1.14); suela(r, .0, .025, 1.12); [cruza(o, x, .17, .032, g, .02, (-1)**k*.1) for k, x in enumerate((.12, .0, -.12, -.24, -.36))]
        for s in (-1, 1):
            for dx in (0, .15, .3): curva([(-.28+dx+.22*t, s*(.262-.0*t), .3+.26*t) for t in (0, .5, 1)], .038, z)
        bola(-.84, 0, .2, .2, r, (.9, 1.2, .7))
    par(f, .42)
def p_botas():
    a = cuero('#6a3312', .36); b = cuero('#3c1a08'); l = oro()
    def f(): o = cuerpo_zapato(a, .12, ((.42, .45, .33, .235), (.45, .8, .27, .215), (.46, 1.2, .29, .24), (.46, 1.6, .32, .27)), pliegue=.03); boca(.46, 1.6, .31, .26, b, r=.05); suela(b, .05, .06, 1.12); caja(.54, 0, -.02, .46, .44, .2, b, .04); curva([(.45+.29*math.cos(t), .235*math.sin(t), .78+.05*math.cos(t)) for t in [2*math.pi*k/40 for k in range(41)]], .05, b); mueve(nuevos(lambda: marco_oro(.15, .15, 0, .035, l)), .3, -.25, .78)
    par(f, .42)
SUE = ((.8, .05, .12), (.72, .05, .21), (.4, .05, .22), (.0, .05, .2), (-.35, .05, .25), (-.7, .05, .27), (-.92, .05, .2), (-1.0, .05, .1))
def arco_pie(x, w, z, h, r, mat, dx=0, n=16, plano=1.): o = curva([(x+dx*math.sin(math.pi*i/n), w*math.cos(math.pi*i/n), z+h*math.sin(math.pi*i/n)) for i in range(n+1)], r, mat); return o
def p_sandalias():
    a = cuero('#c98a3a'); b = cuero('#8a4a1a'); l = oro()
    def f(): suela(b, .06, .06, 1.08, SUE); suela(a, .13, .03, 1.02, SUE); [[arco_pie(x+d, .27, .14, .3, .05, a) for d in (-.05, .02, .09)] for x in (-.55, -.12)]; curva([(-.5, 0, .44), (-.1, 0, .46), (.25, 0, .4)], .045, a); curva(suave([(.3, .24, .15), (.5, .25, .5), (.78, .1, .56), (.8, -.1, .56), (.5, -.25, .5), (.3, -.24, .15)], 8), .045, a); mueve(nuevos(lambda: marco_oro(.13, .13, 0, .03, l)), .48, -.29, .48); bola(-.3, 0, .46, .07, jade())
    par(f, .4)
def p_chanclas():
    a = liso('#18b0c0', .45); b = liso('#ffd23a', .4); w = liso('#ffffff', .4)
    def f(): suela(w, .05, .035, 1.12, SUE); suela(a, .13, .05, 1.12, SUE); [curva(suave([(-.55, 0, .16), (-.45, s*.08, .33), (-.2, s*.22, .34), (.1, s*.25, .17)], 8), .055, b) for s in (-1, 1)]; g = nuevos(lambda: [bola(.09*math.cos(t), .09*math.sin(t), 0, .06, liso('#ff5a7a', .4), (1, 1, .5)) for t in [2*math.pi*k/5 for k in range(5)]]); mueve(g, -.47, 0, .37); bola(-.47, 0, .4, .05, b)
    par(f, .38)
def p_tacones():
    a = liso('#d0142c', .1, Coat_Weight=1); b = liso('#1a0a0c', .4)
    def f():
        z = lambda x: .62*max(0, min(1, (x+.45)/1.1))**1.3
        o = cose([tubo([(x, 0, z(x)+h, h, w, math.pi/2+(.42 if x > -.4 else 0)) for x, h, w in ((.72, .06, .08), (.66, .17, .16), (.45, .2, .2), (.15, .14, .19), (-.2, .13, .2), (-.5, .15, .24), (-.75, .12, .2), (-1.0, .06, .09), (-1.12, .03, .03))], a)], a, vox=.024, pliegue=0, alisa=5)
        q = bola(.18, 0, z(.18)+.3, 1, b, (.62, .15, .035)); q.rotation_euler = (0, -R_(31), 0); giro([(0, -.0), (.05, 0), (.055, .06), (.05, .3), (.1, .55), (.17, .68), (0, .7)], a, (.6, 0, 0), 24); bola(-.52, 0, .36, .07, oro(), (.6, 1.4, .8)); [bola(-.52, s*.13, .35, .11, a, (.5, 1, .8)) for s in (-1, 1)]
    par(f, .36)
def p_zapatosvestir():
    a = liso('#17141a', .09, Coat_Weight=1); b = liso('#4a2a18', .5)
    def f(): o = cuerpo_zapato(a, cana=((.42, .38, .3, .21), (.45, .56, .31, .21), (.46, .64, .3, .2))); boca(.46, .65, .29, .19, a, '#6a3a1c'); suela(b, .05, .04, 1.08); caja(.54, 0, -.02, .46, .42, .16, a, .03); [cruza(o, x, .1, .02, liso('#3a3640', .5), .012) for x in (.02, -.07, -.16)]; cruza(o, -.55, .3, .016, liso('#3a3640', .3), .004); [bola(*q, .016, laton(.2)) for q in [cima(o, -.52, .05*t, .003) for t in range(-5, 6)] if q]
    par(f)
# ---- invierno y verano ----
def p_bufanda():
    a = punto('#c8202c', 7); b = punto('#f7ecd4', 7); o = [tubo([(.62*math.cos(t), .46*math.sin(t), .55+.08*math.sin(t*2+f), .2, .16, 0) for t in [2*math.pi*k/40 for k in range(41)]], a) for f in (0,)]
    curva([(.6*math.cos(t), .44*math.sin(t), .62+.05*math.sin(t*2)) for t in [2*math.pi*k/48 for k in range(49)]], .23, a); curva([(.55*math.cos(t), .4*math.sin(t), .32+.05*math.cos(t*2)) for t in [2*math.pi*k/48 for k in range(49)]], .2, a); [D.objects.remove(x) for x in o]
    for x0, x1, zf in ((-.12, -.32, -1.35), (.16, .3, -1.05)):
        n = 12
        for k in range(n):
            u, v = k/n, (k+1)/n; p = lambda t: (x0+(x1-x0)*t, -.55-.06*math.sin(t*3), .4+(zf-.4)*t, .27, .085, 0); q = [p(u+(v-u)*i/3) for i in range(4)]; tubo(q, b if k in (6, 8, 10) else a)
        [curva([(x1-.23+.066*k, -.56, zf+.02), (x1-.24+.069*k, -.56, zf-.22)], .025, b) for k in range(8)]
def p_guantes():
    a = punto('#1f7a78', 11); b = punto('#f2c14a', 11)
    def f(s):
        T_ = [tubo([(0, 0, z, x, y, 0) for z, x, y in ((-.75, .26, .16), (-.4, .27, .17), (0, .36, .19), (.3, .36, .18), (.42, .34, .15))], a)]
        for x, h, r in ((-.27, .88, .1), (-.09, 1.06, .105), (.09, 1.02, .105), (.27, .82, .095)): T_.append(tubo(tramo((x*.95, 0, .3), (x*1.15, 0, h), r*1.05, r, 6, 1), a)); T_.append(bolas([(x*1.15, 0, h, r, (1, 1, 1))], a))
        T_.append(tubo(tramo((s*.24, -.02, -.15), (s*.6, -.05, .32), .14, .11, 6, 1), a)); T_.append(bolas([(s*.6, -.05, .32, .11, (1, 1, 1))], a)); [m_.modifiers.clear() for m_ in T_]; o = cose(T_, a, vox=.028, pliegue=.012, alisa=4); tubo([(0, 0, -.98, .3, .19, 0), (0, 0, -.8, .31, .2, 0), (0, 0, -.58, .3, .19, 0)], b); bola(0, 0, -.98, 1, liso('#0c2a2a', .9), (.27, .16, .02)); q = nuevos(lambda: [bola(.1*math.cos(t), 0, .1*math.sin(t), .06, b, (1, .4, 1)) for t in [2*math.pi*k/6 for k in range(6)]]); mueve(q, 0, -.2, .08)
    for s in (-1, 1): g = nuevos(lambda: f(-s)); gira(g, s*.2, 'Y'); mueve(g, s*.62, -s*.12, 0)
def p_gorro():
    a = punto('#d3202e', 6); b = punto('#fbf4e4', 8); g = giro([(.98, -.3), (1.0, 0), (.95, .4), (.76, .8), (.42, 1.08), (0, 1.16)], a); q = giro([(.98, -.62), (1.08, -.6), (1.12, -.4), (1.1, -.16), (1.0, -.12)], b); bola(0, 0, -.6, 1, liso('#3a0a10', .9), (.98, .98, .02)); r = random.Random(3); bolas([(.3*math.sin(p)*math.cos(t), .3*math.sin(p)*math.sin(t), 1.38+.3*math.cos(p), .09, (1, 1, 1)) for p, t in [(math.acos(r.uniform(-1, 1)), r.uniform(0, 6.28)) for _ in range(170)]], algodon('#ffffff', vello=1))
    [bola(1.01*math.cos(t), 1.01*math.sin(t), .12, .09, b, (.6, .6, 1)) for t in [2*math.pi*k/14 for k in range(14)]]
def p_orejeras():
    a = algodon('#f07aa0', vello=1, trama=18); l = laca('B2'); curva([(.95*math.cos(t), 0, .15+1.0*math.sin(t)) for t in [math.pi*k/30 for k in range(31)]], .075, l); r = random.Random(5)
    for s in (-1, 1): cil(s*.93, 0, 0, .34, .2, l, 'X', .05); bolas([(s*(.84+.12*math.cos(p))-s*.02, .36*math.sin(p)*math.cos(t), -.02+.4*math.sin(p)*math.sin(t), .12, (1, 1, 1)) for p, t in [(math.acos(r.uniform(-1, 1)), r.uniform(0, 6.28)) for _ in range(260)]], a)
def p_chaqueton():
    a = M('plumas').fin(Base_Color=srgb('#1c7a58'), Roughness=.35, Coat_Weight=.3, Sheen_Weight=.3); l = oro(); pi = algodon('#e8d2a6', vello=1, trama=14); T_ = []
    zs = [(-1.2+.3*k) for k in range(8)]
    T_ = [tubo([(0, 0, z+dz, (.86 if z < .5 else .8 if z < .8 else .5)*e, .42*e*(1 if z < .8 else .75), 0) for dz, e in ((-.15, .9), (-.08, 1), (.0, 1.03), (.08, 1), (.15, .9))], a) for z in zs]
    for s in (-1, 1):
        A, B = Vector((s*.72, 0, .68)), Vector((s*1.3, 0, -.6))
        for k in range(5): c = A.lerp(B, k/4.6); d = A.lerp(B, (k+1)/4.6); T_.append(tubo([(*c.lerp(d, u), r, r*.86, math.atan2((B-A).z, (B-A).x)-math.pi/2) for u, r in ((0, .25), (.25, .3), (.5, .31), (.75, .3), (1, .25))], a))
    o = cose(T_, a, pliegue=.03, alisa=4); cremallera(o, .85, -1.3, l); r = random.Random(4); bolas([(.44*math.cos(t)*r.uniform(.8, 1.1), .3*math.sin(t)*r.uniform(.8, 1.1), 1.02+r.uniform(-.1, .16), r.uniform(.09, .14), (1, 1, 1)) for t in [2*math.pi*k/90 for k in range(90)]], pi); bola(0, 0, 1.1, 1, liso('#2a1a10', .9), (.32, .2, .03)); [puno(o, s, s*1.32, -.66, .24, algodon('#0f4a36'), .43, .12) for s in (-1, 1)]; [parche(o, [(s*.3, -.5), (s*.66, -.46), (s*.66, -.56), (s*.3, -.6)], algodon('#0f4a36'), .03, .04) for s in (-1, 1)]
def p_mangacorta():
    a = algodon('#18a0c8'); w = algodon('#fff6dc'); o = cuerpo(a, -1.05, manga='corta', rm=(.3, .25)); cuello_hueco(1.045, .25, .17); anillo(1.04, .27, .19, .045, w, baja=.03); an = math.atan2(.46, .48); [puno(o, s, s*1.1, .3, .265, w, an, .07) for s in (-1, 1)]
    n = 24; parche(o, [(.3*math.cos(2*math.pi*k/n), .15+.3*math.sin(2*math.pi*k/n)) for k in range(n)], algodon('#ffc42a'), .015, .03)
    for k in range(10): t = 2*math.pi*k/10; parche(o, [(.36*math.cos(t-.12), .15+.36*math.sin(t-.12)), (.52*math.cos(t), .15+.52*math.sin(t)), (.36*math.cos(t+.12), .15+.36*math.sin(t+.12))], algodon('#ffc42a'), .015, .025, corta=2)
def p_banador():
    a = M('lycra').fin(Base_Color=srgb('#e2242e'), Roughness=.3, Coat_Weight=.35, Sheen_Weight=.2); w = liso('#ffffff', .4); o = cose([tubo([(0, 0, z, x, y, 0) for z, x, y in ((.72, .5, .26), (.5, .62, .33), (.2, .56, .31), (-.1, .54, .31), (-.45, .68, .37), (-.7, .66, .37), (-.95, .38, .3), (-1.12, .17, .2))], a)], a, pliegue=.012); anillo(.74, .5, .26, .035, w, baja=.06); bola(0, 0, .72, 1, liso('#3a080c', .9), (.46, .22, .03))
    for s in (-1, 1): curva(suave([(s*.36, -.2, .74), (s*.4, -.1, 1.1), (s*.36, .06, 1.25), (s*.3, .2, 1.0), (s*.3, .24, .7)], 8), .05, a); costura(o, [(s*.62, -.62), (s*.42, -.76), (s*.22, -1.02)], .03, w, 0)
    for z in (.12, -.08): costura(o, [(-.6, z-.05), (0, z), (.6, z-.05)], .045, w, 0, 20)
def p_bikini():
    a = algodon('#ff7a3a', '#fff2c0', 'flor', 5, .4, .3); w = liso('#18b0c0', .4); mueve(nuevos(lambda: braga_(a, w, .3, .7)), 0, 0, -.75)
    o = cose([fundido([(s*.34, -.06, .62, .3, (1.05, .62, .95)) for s in (-1, 1)], a, .035, 3)], a, pliegue=0); curva([(.7*math.cos(t), .05+.34*math.sin(t), .5) for t in [math.pi*(-.05+1.1*k/30) for k in range(31)]], .035, w); [curva(suave([(s*.36, -.18, .88), (s*.3, -.05, 1.2), (s*.12, .2, 1.3), (0, .24, 1.28)], 8), .03, w) for s in (-1, 1)]; [bola(s*.07, -.2, .56, .08, w, (1, .5, .6)) for s in (-1, 1)]; [bola(s*.66, -.2, -.45, .08, w, (.7, .5, 1)) for s in (-1, 1)]
def p_gafassol():
    a = liso('#c8102e', .12, Coat_Weight=1); g = M('lente').fin(Base_Color=srgb('#1a1030'), Roughness=.05, Coat_Weight=1, Metallic=.4); l = oro()
    for s in (-1, 1): p = [(s*(.56+.46*math.copysign(abs(math.cos(t))**.8, math.cos(t))), .4*math.copysign(abs(math.sin(t))**.8, math.sin(t))+(.06*math.cos(t))) for t in [2*math.pi*k/40 for k in range(40)]]; placa_plana(p, .05, g, 0, .01); borde(p, 0, .075, a); curva(suave([(s*1.04, 0, .16), (s*1.1, .3, .16), (s*1.06, 1.3, .14), (s*1.0, 1.65, -.12)], 8), .055, a); bola(s*1.03, -.06, .18, .05, l); caja(s*.4, -.045, .16, .2, .005, .035, liso('#ffffff', .3, Emission_Color=srgb('#ffffff'), Emission_Strength=.4), 0).rotation_euler = (0, .7, 0)
    curva(suave([(-.14, 0, .1), (0, -.03, .2), (.14, 0, .1)], 6), .06, a)
def p_sombrero():
    m = M('paja'); p = m.pos(); v = m.mate('ADD', m.mate('SINE', m.mate('MULTIPLY', m.n('VectorMath', {0: p}, operation='LENGTH').outputs[1], 70), 0), m.ruido(p, 30, 3)); a = m.fin(Base_Color=m.rampa(m.mate('MULTIPLY', v, .5), [(.1, '#c08a34'), (.6, '#f2d488')]), Roughness=.75, Normal=m.bump(v, .3, .02)); r = seda('#c8141c')
    o = giro([(0, .72), (.42, .7), (.62, .6), (.68, .3), (.72, .0), (1.0, -.05), (1.4, -.04), (1.6, .04), (1.61, .0), (1.4, -.09), (1.0, -.1), (.66, -.08), (0, -.06)], a, n=96)
    for v_ in o.data.vertices: d = math.hypot(v_.co.x, v_.co.y); t = math.atan2(v_.co.y, v_.co.x); v_.co.z += max(0, d-.8)*.16*math.cos(2*t); v_.co.z -= .12*max(0, 1-d/.4) if v_.co.z > .5 else 0
    giro([(.715, .02), (.735, .03), (.72, .24), (.695, .24)], r); g = nuevos(lambda: [bola(s*.15, 0, 0, .15, r, (1, .5, .62)) for s in (-1, 1)]+[bola(0, -.05, 0, .07, oro())]); mueve(g, .3, -.72, .13)
