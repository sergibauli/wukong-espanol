# La entrada a los juegos en 3D real, una sola toma por la feria al anochecer. El 17 de oro cae al agua y se abre; fichas de mahjong gigantes saltan del canal por parejas chino-español y las cruzamos;
# se apilan de golpe; la ruleta sale del agua, la rodeamos, frena y estalla en fuegos; la gradería de los 17 se eleva y se enciende juego a juego. Coche y teatro son solo dos más del grupo.
# Lo llama cine3d.py (PLANO = juegos). Fotograma 0 = 4034 de la película (134,467 s); golpes de la música: 0,06 0,53 1,00 1,47 1,94 2,41 2,88 3,34
import bpy, bmesh, math
from mathutils import Vector, Matrix, Quaternion
from base import M, srgb, liso, oro, luz
from cierre import enlaza, malla, tubo, letra, ttf, esfera, lim, tr, mez, suave, sal, golpe, io, reb, azar, PI
D = bpy.data
# los de READY_GAMES de la web, y el de cartas al final, que es el que viene después en la película
JUEGOS = ['turbo-kart', 'memory', 'ruleta', 'fichas-palacio', 'sopa', 'kahoot', 'ahorcado', 'viaje-mono', 'palacio-palabras', 'brisca', 'mapa-mental', 'pincel-magico', 'scramble', 'teatro', 'tornillos', 'pinball-dragon', 'uno']
H1, H7, AB = .53, .77, .96  # cae el 1, cae el 7, se abre
PU = [(1.94, 3.5, 0, 1), (2.41, 8.5, 2, 3), (2.88, 13.5, 7, 8)]  # las tres parejas gigantes: cuándo saltan, dónde y qué fichas son (水 AGUA, 猫 GATO, 家 CASA)
AP = [3.64+.07*j for j in range(9)]+[4.28]  # las diez se apilan; 龙 cierra
SA, RU, PA_, GR, FN, UN = 4.69, 4.75, 6.16, 6.95, 6.93, 8.72  # se abren las fichas, sale la ruleta, se para, se eleva la gradería, se encienden los 17, el de cartas viene
pt_ = lambda y, yy: suave(tr(y, yy-5.2, yy-1.6))
YP, YF, YR, YC = -5., 21., 29., 42.2  # sitios en el canal
def redonda(w, d, h, mat, r=.12, padre=None, loc=(0, 0, 0), suav=False):
    o = malla([(x*w/2, y*d/2, z*h/2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, 0, r, True); o.modifiers[0].segments = 5; o.parent = padre; o.location = loc; return o
def rodillo(r, l, mat, padre, loc, eje='X', bisel=.03, n=48):
    p = [(math.cos(2*PI*k/n)*r, math.sin(2*PI*k/n)*r) for k in range(n)]; f = {'X': lambda a, b, c: (c, a, b), 'Y': lambda a, b, c: (a, c, b), 'Z': lambda a, b, c: (a, b, c)}[eje]
    o = malla([f(a, b, c) for c in (-l/2, l/2) for a, b in p], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(k, (k+1) % n, n+(k+1) % n, n+k) for k in range(n)], mat, 0, bisel); o.parent = padre; o.location = loc
    [setattr(q, 'use_smooth', len(q.vertices) == 4) for q in o.data.polygons]; return o
def bola(r, mat, padre, loc, sc=(1, 1, 1)): o = malla(*esfera(16, 28), mat); o.scale = [r*q for q in sc]; o.parent = padre; o.location = loc; return o
def vacio(padre=None, loc=(0, 0, 0)): o = enlaza(D.objects.new('v', None)); o.parent = padre; o.location = loc; return o
def imagen(ruta, fuerza=1.): m = M('po'); im = m.n('TexImage'); im.image = D.images.load(ruta, check_existing=True); im.extension = 'CLIP'; em = m.n('Emission', {0: im.outputs[0], 1: fuerza}); em.name = 'cara'; mx = m.n('MixShader', {0: im.outputs[1], 1: m.n('BsdfTransparent').outputs[0], 2: em.outputs[0]}); m.n('OutputMaterial', {0: mx.outputs[0]}); return m.m, em
def lamina(w, h, mat, u0=0, v0=0, u1=1, v1=1, padre=None, loc=(0, 0, 0)):
    p = malla([(-w/2, 0, 0), (w/2, 0, 0), (w/2, 0, h), (-w/2, 0, h)], [(0, 1, 2, 3)], mat); uv = p.data.uv_layers.new().data; [setattr(uv[k], 'uv', q) for k, q in enumerate(((u0, v0), (u1, v0), (u1, v1), (u0, v1)))]; p.parent = padre; p.location = loc; return p
def fichas(G, O, zh, es):  # diez fichas de hueso y jade: 水 AGUA 猫 GATO / SOL 日 TÉ / 家 CASA / 龙
    HU = liso('#eadbbd', .25, Coat_Weight=.7); JA = liso('#0c8a52', .25, Coat_Weight=.8); W, H, R = 1.02, 1.12, []
    for f, fila in enumerate((('水', 'AGUA', '猫', 'GATO'), ('SOL', '日', 'TÉ'), ('家', 'CASA'), ('龙',))):
        for k, tx in enumerate(fila):
            g = vacio(G); redonda(W*.97, .42, H*.98, HU, .09, g, (0, -.12, H/2)); redonda(W*.97, .3, H*.98, JA, .09, g, (0, .2, H/2)); ch = len(tx) == 1; col = {'水': '#1f62d8', 'AGUA': '#1f62d8', '猫': '#d8142a', 'GATO': '#d8142a', 'SOL': '#e87412', '日': '#e87412', 'TÉ': '#0c7a40', '家': '#0c7a40', 'CASA': '#0c7a40', '龙': '#d8142a'}[tx]
            e, o = letra(tx, zh if ch else es, .72 if ch else .195 if len(tx) == 4 else .34 if tx == 'SOL' else .46, liso(col, .4, Emission_Color=srgb(col), Emission_Strength=.15), .012, .006); e.parent = g; e.location = (0, -.35, H/2)
            R.append((g, (k-(len(fila)-1)/2)*W, f*H))
    return R
def ruleta(G, raiz, O, RJ):  # disco grueso que gira sobre su eje dentro de un aro fijo con bombillas
    r = 1.95; C_ = vacio(G, (0, 0, 2.75)); gi = vacio(C_); m, em = imagen(f'{raiz}/v2/arte/portadas/ruleta.webp', 1.15); n = 96; k_ = .268; cu, cv = .506, 1-.427  # la cara del disco es la de la portada
    d_ = malla([(0, -.2, 0)]+[(r*.93*math.cos(2*PI*k/n), -.2, r*.93*math.sin(2*PI*k/n)) for k in range(n)], [(0, k+1, (k+1) % n+1) for k in range(n)], m); uv = d_.data.uv_layers.new().data; [setattr(uv[l.index], 'uv', (cu+d_.data.vertices[l.vertex_index].co.x/(r*.93)*k_, cv+d_.data.vertices[l.vertex_index].co.z/(r*.93)*k_)) for l in d_.data.loops]; d_.parent = gi
    rodillo(r*.94, .34, RJ, gi, (0, 0, 0), 'Y', .02, 96); rodillo(.34, .62, O, gi, (0, -.02, 0), 'Y', .08); bola(.2, liso('#c01020', .1, Coat_Weight=1.), gi, (0, -.32, 0), (1, .6, 1))
    for k in range(12): a = 2*PI*k/12+PI/12; bola(.075, O, gi, (r*.88*math.cos(a), -.26, r*.88*math.sin(a)))
    for q, w in ((1.0, .1), (1.13, .06)): t_ = tubo([(r*q*math.cos(2*PI*k/n), -.12, r*q*math.sin(2*PI*k/n)) for k in range(n)], w, O, True); t_.parent = C_
    an = malla([(r*q*math.cos(2*PI*k/n), y, r*q*math.sin(2*PI*k/n)) for q, y in ((.98, -.1), (1.15, -.1), (1.15, .3), (.98, .3)) for k in range(n)], [(j*n+k, j*n+(k+1) % n, ((j+1) % 4)*n+(k+1) % n, ((j+1) % 4)*n+k) for j in range(4) for k in range(n)], RJ); an.parent = C_
    BO = M('luz_b'); BE = BO.n('Emission', {0: srgb('#ffe9a8'), 1: 6.}); BO.n('OutputMaterial', {0: BE.outputs[0]}); BB = [bola(.055, BO.m, C_, (r*1.065*math.cos(PI/2-2*PI*k/28), -.18, r*1.065*math.sin(PI/2-2*PI*k/28))) for k in range(28)]
    fl = vacio(C_, (0, -.42, r*1.2)); q = malla([(-.2, 0, 0), (.2, 0, 0), (0, 0, -.62)], [(0, 1, 2)], O, .16, .05, False); q.parent = fl; rodillo(.27, .26, O, fl, (0, 0, .02), 'Y', .05); bola(.15, liso('#12a060', .08, Coat_Weight=1., Emission_Color=srgb('#12b070'), Emission_Strength=.4), fl, (0, -.16, .02), (1, .6, 1))
    for s_ in (-1, 1): p_ = malla([(s_*.55, .3, .4), (s_*1.0, .3, .4), (s_*2.15, .3, -2.35), (s_*1.35, .3, -2.35)], [(0, 1, 2, 3)], RJ, .35, .05, False); p_.parent = C_; [setattr(q, 'parent', C_) for q in (tubo([(s_*(1.75+.42*(1-k/40)*math.cos(k*.38)), -.02, -1.95+.42*(1-k/40)*math.sin(k*.38)) for k in range(38)], .06, O),)]
    redonda(4.7, 1.3, .28, RJ, .06, C_, (0, .1, -2.4)); redonda(4.9, 1.45, .1, O, .03, C_, (0, .1, -2.57)); return gi, BE, BB, fl
def monta(cam, raiz, curva):
    fz = D.fonts.load(ttf(raiz, 'noto-sans-sc-latin-900-normal')); es = fuentes_(); zh = D.fonts.load(ttf(raiz, 'ma-shan-zheng-chinese-simplified-400-normal', 'ma-shan-zheng')); O = oro(); O2 = liso('#ffc23c', .16, Metallic=1., Emission_Color=srgb('#ff9a1c'), Emission_Strength=.24); RJ = liso('#b80e1c', .22, Coat_Weight=.8, Emission_Color=srgb('#b80e1c'), Emission_Strength=.1); JD = liso('#0b7a50', .2, Coat_Weight=.8, Emission_Color=srgb('#0b7a50'), Emission_Strength=.12)
    for o in list(D.objects):  # el canal, despejado: fuera barcas, flores y puente, que taparían los juegos
        if o.type != 'MESH' or o.name.startswith('agua') or o.parent: continue
        b = bmesh.new(); b.from_mesh(o.data); q = [v for v in b.verts if abs(v.co.x) < 4.2 and -8 < v.co.y < 46 and -.5 < v.co.z < 4.6 or abs(v.co.x) < 5.3 and 16.2 < v.co.y < 21.8 and .8 < v.co.z < 4.6 or abs(v.co.x) < 5.0 and (-5.5 < v.co.y < -1.5 or 15 < v.co.y < 19 or 25 < v.co.y < 29 or 36 < v.co.y < 46) and 3.7 < v.co.z < 7.6]
        if q: bmesh.ops.delete(b, geom=q, context='VERTS'); b.to_mesh(o.data)
        b.free()
    # cielo de anochecer: al cielo de la feria se le suma un horizonte rosa y naranja
    nt = bpy.context.scene.world.node_tree; CI = []
    for f in [n for n in nt.nodes if n.type == 'BACKGROUND']:
        g = nt.nodes.new('ShaderNodeTexCoord'); x = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB'); mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'ADD'; mx.inputs[0].default_value = 1; nt.links.new(g.outputs['Generated'], x.inputs[0]); nt.links.new(x.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position = .0; e[0].color = (.95, .30, .12, 1); e[1].position = .75; e[1].color = (.035, .012, .11, 1); q = e.new(.16); q.color = (.55, .10, .20, 1); q = e.new(.38); q.color = (.18, .03, .20, 1)
        if f.inputs[0].is_linked: nt.links.new(f.inputs[0].links[0].from_socket, mx.inputs[1])
        else: mx.inputs[1].default_value = f.inputs[0].default_value
        nt.links.new(r.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], f.inputs[0]); CI.append((f, f.inputs[1].default_value) if not f.inputs[1].is_linked else (f, None))
    viva = lambda m: [n for n in m.node_tree.nodes if n.type == 'EMISSION' and n.name.startswith('viva')]
    L_ = [(o, o.data.energy, o.location.y) for o in D.objects if o.type == 'LIGHT' and o.data.type == 'POINT']; M_ = [(q, n) for q in D.materials if q.node_tree and q.name.startswith(('luz:', 'farol')) for n in viva(q)]
    C17 = []  # cada cifra cuelga de un eje en su borde de fuera, como una hoja de puerta
    for s, x, bo in (('1', -1.75, -1), ('7', 1.55, 1)): e, o = letra(s, fz, 5.6, O2, .55, .09); bpy.context.view_layer.update(); an = o.dimensions.x; ej = vacio(); e.parent = ej; e.location = (-bo*an/2, 0, 0); C17.append((ej, x+bo*an/2, bo))
    # los 17: primero en dos filas a los lados del canal; al final, juntos en cinco hileras 3-4-3-4-3, las de abajo más cerca
    JJ = []; SI = [(f, (k-(n-1)/2)*1.95, 2-f) for f, n in enumerate((3, 4, 3, 4, 3)) for k in range(n)]; ORD = [15, 9, 10, 16, 4, 5, 6, 7, 1, 3, 11, 12, 13, 14, 0, 2]; T = 2.35
    for i, n in enumerate(JUEGOS):
        g = vacio(); uno = n == 'uno'; k = i//2;  s_ = -1 if i % 2 == 0 else 1; m, em = imagen(f'{raiz}/v2/arte/{"resto/uno-cartas" if uno else "portadas/"+n}.webp', 1.2); p = lamina(T, T, m, padre=g, loc=(0, 0, .2)); rodillo(.86, .16, RJ if k % 2 else JD, g, (0, 0, .08), 'Z', .03); t_ = tubo([(.86*math.cos(2*PI*q/64), .86*math.sin(2*PI*q/64), .15) for q in range(64)], .045, O2, True); t_.parent = g; ld = luz('POINT', (0, -1.1, 1.4), 30, '#ffd9a0', .3); ld.parent = g; ld.visible_glossy = False
        JJ.append((g, i, uno, s_*(1.95 if k % 2 == 0 else 3.0), -.4+2.6*k, (.1, 1.9)[k % 2], 1.12+.1*k, SI[8 if uno else ORD[i]]))
    HF, HR = vacio(), vacio(); FI_ = fichas(HF, O, zh, fz); gi, BE, BB, FL = ruleta(HR, raiz, O2, RJ); ba = vacio(HF); redonda(4.9, 1.9, .2, RJ, .06, ba, (0, .05, -.02)); redonda(5.0, 2.0, .08, O2, .03, ba, (0, .05, -.12)); ba.scale = (1.3,)*3; HR.location = (0, YR, 0); HR.scale = (1.5,)*3
    SC = [(-.26+.52*k/16) for k in range(17)]; SE = tubo([(.5*math.sin(a), 0, .5*math.cos(a)) for a in SC]+[(1.84*math.sin(a), 0, 1.84*math.cos(a)) for a in SC[::-1]], .05, O2, True); SE.parent = HR; SE.location = (0, -.3, 2.75)  # la casilla premiada, en relieve
    KP = [luz('AREA', (s_*5, yy-4.5, 3.4), 1, c_, 2.4, (0, yy, 1.4)) for (_, yy, *_r), c_, s_ in zip(PU, ('#58a8ff', '#ff5a6a', '#5af0a0'), (1, -1, 1))]; KQ = luz('AREA', (-5, YR-6, 7), 1, '#ff9adf', 3, (0, YR, 4))
    HE = vacio(loc=(0, YC, 0)); FX = lambda f: 1+.055*(4-f)  # la gradería: cinco baldas de laca que suben hacia atrás
    PE_ = lamina(T, T, imagen(f'{raiz}/v2/arte/resto/uno-peana.webp', 1.2)[0])  # la peana de las cartas, aparte, para que no vuele con ellas
    BL_ = liso('#ffe9a8', .3, Emission_Color=srgb('#ffe0a0'), Emission_Strength=5.)
    for f, n in enumerate((3, 4, 3, 4, 3)):
        w = (n*1.95+.5)*FX(f); z = .3+1.72*(4-f); redonda(w, 1.5, .16, RJ, .05, HE, (0, .9*(4-f), z)); redonda(w+.12, .12, .1, O2, .03, HE, (0, .9*(4-f)-.75, z)); f and redonda(w-.1, .1, 1.72, liso('#2c0710', .6), .02, HE, (0, .9*(4-f)+.72, z+.86)); [bola(.05, BL_, HE, (-w/2+.3+(w-.6)*k/13, .9*(4-f)-.83, z)) for k in range(14)]; [bola(.13, O2, HE, (s_*w/2, .9*(4-f)-.72, z+.16)) for s_ in (-1, 1)]
    [rodillo(.16, 10.2, O2, HE, (s_*4.95, 4.4, 5), 'Z') for s_ in (-1, 1)]
    ag = liso('#d8f4fa', .0, Transmission_Weight=1., IOR=1.33, Specular_IOR_Level=1., Emission_Color=srgb('#ffe6d8'), Emission_Strength=.3); _g = malla(*esfera(), ag); bm = _g.data; D.objects.remove(_g); GO = [enlaza(D.objects.new('g', bm)) for _ in range(520)]
    na, nr = 96, 70; RM = 8.; mo = next(q for q in D.materials if q.name.startswith('agua')); vs = [(RM*(j/nr)*math.cos(2*PI*i/na), RM*(j/nr)*math.sin(2*PI*i/na), 0) for j in range(1, nr+1) for i in range(na)]; on = malla(vs, [(j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i) for j in range(nr-1) for i in range(na)], mo); on.location = (0, YP, .015)
    # farolillos que suben y fuegos artificiales de verdad, con su reflejo en el agua
    mf = M('vuela'); gz = mf.n('SeparateXYZ', {0: mf.n('TexCoord').outputs['Object']}).outputs[2]; mf.n('OutputMaterial', {0: mf.n('Emission', {0: mf.rampa(mf.mate('ADD', gz, .5), [(.0, '#fff0b0'), (.35, '#ffab3c'), (1, '#e2491c')]), 1: 1.9}).outputs[0]}); ns = 20; pf = [(.30, -.5), (.36, -.2), (.42, .15), (.40, .38), (.24, .5), (0, .54)]
    fa = malla([(r_*math.cos(2*PI*i/ns), r_*math.sin(2*PI*i/ns), z) for r_, z in pf for i in range(ns)], [(j*ns+i, j*ns+(i+1) % ns, (j+1)*ns+(i+1) % ns, (j+1)*ns+i) for j in range(len(pf)-1) for i in range(ns)], mf.m); mef = fa.data; D.objects.remove(fa); FA = [enlaza(D.objects.new('f', mef)) for _ in range(90)]
    LO = []  # farolillos de agua en primer plano
    for i in range(16): g = vacio(); q = enlaza(D.objects.new('f', mef)); q.parent = g; q.location = (0, 0, .42); q.scale = (.62, .62, .55); rodillo(.36, .07, RJ, g, (0, 0, .06), 'Z', .02, 24); g.scale = (.6+.75*azar(i+17),)*3; LO.append((g, (-1 if azar(i+77) < .5 else 1)*(1.4+3.2*azar(i+31)), -3.7+.36*i+1.1*azar(i+5)))
    CH = []
    for c_ in ('#ffc64a', '#ff5a6e', '#66d8ff', '#ff7ad0'): m = M('chispa'); m.n('OutputMaterial', {0: m.n('Emission', {0: srgb(c_), 1: 5.}).outputs[0]}); q = malla(*esfera(5, 7), m.m); CH.append(q.data); D.objects.remove(q)
    #      t0    x     y   z    r  color — los primeros sobre el canal, los últimos detrás de los 17
    FU = [(1.0, -7, 34, 19, 7, 0), (1.47, 8, 38, 23, 7, 1), (2.88, 12, 44, 21, 7, 3), (4.28, -13, 50, 22, 8, 2), (4.4, 13, 52, 20, 8, 0), (PA_, -11, 50, 19, 9, 0), (PA_+.03, 12, 52, 21, 9, 1), (PA_+.12, 0, 60, 34, 11, 0), (7.09, -12, 66, 24, 9, 3), (7.56, 12, 68, 25, 9, 1), (8.03, -4, 74, 34, 11, 0), (8.5, -14, 70, 26, 10, 2), (8.62, 14, 66, 22, 9, 0), (8.97, 3, 74, 34, 11, 1)]; CF = [[enlaza(D.objects.new('ch', CH[c_])) for _ in range(64)] for *_, c_ in FU]
    k1 = luz('AREA', (-4, YP-7, 8), 720, '#ffe2b4', 3, (0, YP, 2.5)); k2 = luz('AREA', (4, YP-5, 2), 360, '#ffb06a', 2.4, (0, YP, 3.5)); k3 = luz('AREA', (0, YP+4, 8), 700, '#ff9ac8', 3, (0, YP, 3)); k3.visible_glossy = False
    KC = luz('AREA', (0, 0, 0), 0, '#fff0d8', 2.6); KC.visible_glossy = False; KR = luz('AREA', (0, 0, 0), 0, '#ff8ac0', 2.); KR.visible_glossy = False  # luces que viajan con la cámara: principal cálida y contra rosa
    K = [(-.1, .5, -17.2, 1.0, 0, -5, 6.6), (.45, .3, -15.0, 1.1, 0, -5, 3.7), (.95, -.2, -13.2, 1.2, 0, -5, 3.0), (1.25, 0, -9.0, 1.5, 0, 5, 2.8), (1.6, .1, -5.2, 1.7, 0, 6, 2.5), (1.94, .15, -3.3, 1.5, 0, 4, 2.6), (2.25, .0, -2.6, 1.45, 0, 6, 2.5), (2.5, 0, .9, 1.45, 0, 10, 2.5), (2.78, 0, 2.5, 1.45, 0, 12, 2.5), (2.95, 0, 3.3, 1.45, 0, 14, 2.5), (3.18, 0, 6.6, 1.45, 0, 17, 2.6), (3.45, 0, 7.8, 1.5, 0, YF, 2.9), (3.85, .2, 12.2, 1.8, 0, YF, 4.0), (4.28, .5, 13.4, 2.1, 0, YF, 4.6), (4.72, .1, 14.4, 2.0, 0, YF+2, 4.5), (5.1, -4.4, 19.4, 1.5, 0, YR, 5.3), (5.6, -2.2, 20.4, 1.8, 0, YR, 5.3), (PA_, 2.6, 21.0, 2.5, 0, YR, 5.2), (6.5, 4.0, 21.3, 3.0, 0, YR, 5.0), (6.95, 3.6, 21.6, 3.8, 0, YR+2, 5.2), (7.22, 2.2, 26.0, 5.2, 0, YC, 5.4), (7.6, .4, 29.6, 5.4, -.1, YC, 5.3), (8.05, -3.0, 31.0, 4.6, -.45, YC, 5.38), (8.72, -.6, 33.1, 5.1, -.1, YC, 5.5), (9.4, 1.6, 31.6, 5.8, .3, YC, 5.6)]
    cam.c.dof.use_dof = True
    def ve(o, si):
        for q in [o, *o.children_recursive]: q.hide_render = not si
    sube = lambda t, a, b: (reb(tr(t, a, a+.34)) if t > a else 0)*(1-tr(t, b, b+.2)**2)
    def anima(t):
        fin = t >= GR; x, y, z, hx, hy, hz = curva(K, t); te = golpe(t, H1, .35)*.12+golpe(t, H7, .35)*.12+sum(golpe(t, h, .25)*.03 for h, *_ in PU)+golpe(t, 4.28, .35)*.09+golpe(t, PA_, .3)*.05
        cam((x+te*math.sin(t*71), y, z+te*math.sin(t*57+1)), (hx, hy, hz+te*math.sin(t*66)), (math.radians(7)*math.sin((t-1)*2.6)*tr(t, 1.1, 1.6)*(1-tr(t, 2.1, 2.5))) if not fin else 0); cam.c.lens = 20
        u_ = tr(t, H1-.05, 1.25); fr = -16+80*suave(u_)
        for o, e, yy in L_: o.data.energy = e*(.05+1.05*tr(fr, yy-3, yy+3))
        for f_, e_ in CI:
            if e_ is not None: f_.inputs[1].default_value = e_*mez(1.2, .55, suave(tr(t, 2.2, 5.4)))
        for (h, yy, *_), o in zip(PU, KP): o.data.energy = 900*tr(t, h-.15, h+.05)*(1-tr(y, yy-3, yy))+.01  # cada pareja trae su color
        KQ.data.energy = 1400*tr(t, PA_, PA_+.08)*(1-.5*tr(t, PA_+.1, PA_+.6))*(t < GR+.2)+.01; se = reb(tr(t, PA_+.02, PA_+.3)); SE.scale = (max(.01, se),)*3; SE.location.y = -.3-.35*se; ve(SE, PA_ < t < GR+.36)
        for q, n in M_: n.inputs[1].default_value = (.16+(1.5 if q.name.startswith('luz:') else 2.2)*tr(t, H1-.05, 1.1))*(1-.35*tr(t, 3.3, 3.7)*(1-tr(t, GR, GR+.3)))
        for (ej, xe, bo), h in zip(C17, (H1, H7)):
            c = tr(t, h-(.56 if h == H1 else .4), h); s = max(0, t-h); bob = -.7*math.exp(-3.4*s)*math.sin(s*9) if t > h else 0; ab = io(tr(t, AB, AB+.45)); ej.location = (xe+bo*ab*5, YP, mez(17, 2.5, c*c)+bob); ej.rotation_euler = (mez(.7, 0, c), 0, mez(bo*2.2, 0, sal(c))-bo*1.45*ab); q = golpe(t, h, .2); ej.scale = (1+.08*q, 1, 1-.12*q); ve(ej, not (c <= 0 or y > YP+.5))
        for g, i, uno, xx, yy, zz, a, (f, fx, fz_) in JJ:
            if fin:  # los 17 juntos, siempre de frente a la cámara; el de cartas viene hacia nosotros
                su = mez(-12, 0, sal(tr(t, GR, GR+.6))); no_ = 3.4*(4-f)+fx/1.95+1.5; rg = .02*no_; q = tr(t, FN, FN+.05); av = math.sin(PI*tr(t, 7.62+.055*no_, 7.98+.055*no_)); b = Vector((fx*FX(f), YC+.9*(4-f)-.1-.7*av, .2+1.72*(4-f)+su+.3*av)); w = tr(t, UN, UN+.68)**2 if uno else 0; g.location = b.lerp(Vector((x, y+1.6, z-.9)), w); k = .88*FX(f)*reb(q)*(1+.26*av); g.scale = (k,)*3; si = q > 0
            else: q = tr(t, a, a+.36); g.location = (xx+math.copysign(2.3, xx)*io(tr(t, 1.55, 2.0)), yy, mez(-2.7, zz, reb(q))+.05*math.sin(t*2.6+i)); g.scale = (mez(.6, 1, sal(q)),)*3; si = q > 0 and yy > y+2.6 and not uno and not i in (0, 1, 2, 3) and t < 4.7
            g.rotation_euler = (0, 0, math.atan2(-(x-g.location.x), -(y-g.location.y))*-(.45 if fin else .8)); ve(g, si)
            if uno: PE_.hide_render = not (fin and si); PE_.location = b if fin else (0, 0, -9); PE_.location.z += .2*k if fin else 0; PE_.location.y += .06; PE_.scale = (k if fin else 1,)*3; PE_.rotation_euler = (0, 0, math.atan2(-(x-PE_.location.x), -(y-PE_.location.y))*-.45)
            if fin: [setattr(q, 'hide_render', True) for q in g.children if q.type != 'LIGHT' and len(q.data.materials) and not q.data.materials[0].name.startswith('po')]
        ve(HE, fin); HE.location.z = mez(-12, 0, sal(tr(t, GR, GR+.6)))
        # fichas: primero gigantes, por parejas, a los lados del paso; cuando quedan atrás, saltan de nuevo y se apilan; al final se abren a los lados
        ab = tr(t, SA, SA+.34)**1.6; ba.location = (0, YF, mez(-2.4, .25, reb(tr(t, 3.2, 3.5)))-1.6*tr(t, SA, SA+.34)**1.3); ve(ba, 3.2 < t < SA+.34)
        for j, (g, fx, fz_) in enumerate(FI_):
            h = AP[j]; pu = next((q for q in PU if j in q[2:]), None)
            if t < h-.36:
                if not pu or not pu[0]-(.8 if pu[0] < 2 else .4) < t or y > pu[1]-.4: ve(g, False); continue
                h, yy, a_, _ = pu; s_ = -1 if j == a_ else 1; c = tr(t, h-(.8 if h < 2 else .4), h); u = max(0, t-h); q = golpe(t, h, .2); k = 1.8; n_ = 0 if h < 2 else 1 if h < 2.6 else 2; gi_ = (.3, -.34, .26)[n_]*(1-pt_(y, yy)); al_ = (0, .75 if s_ < 0 else 0, .6 if s_ > 0 else 0)[n_]*sal(c); pt = suave(tr(y, yy-5.2, yy-1.6)); g.location = (s_*(mez(3.6, 1.42, sal(c))+3.0*pt), yy, mez(-3.2, .05, sal(c))+al_+1.5*math.sin(PI*c)+.1*math.sin(u*9)*math.exp(-3*u)); g.rotation_euler = (mez(-1.0, 0, sal(c)), 0, gi_-s_*(.14+.9*pt+mez(2.4, 0, sal(c)))+.03*math.sin(t*3+j)); g.scale = (k*(1+.06*q), k, k*(1-.1*q)); ve(g, True)
            else:
                c = tr(t, h-.36, h); u = max(0, t-h); q = golpe(t, h, .16); la = 1 if (fx > 0 or fx == 0 and j % 2) else -1; k = 1.3; bo_ = .14*abs(math.sin(u*14))*math.exp(-9*u)+.16*(fz_/1.12+.3)*golpe(t, 4.28, .3)*(j < 9); m_ = 1.0 if j < 9 else 1.7
                g.location = (mez(la*6.2, fx*k, c)+la*7*ab, YF+mez(-1.4-1.3*(j % 2), 0, c)-1.5*ab, .4+mez(-1.4, fz_*k, sal(c))+m_*math.sin(PI*c)*(1-.2*fz_/1.12)+bo_+1.2*math.sin(PI*ab)); g.rotation_euler = (0, la*(mez(2.6, 0, sal(c))+1.6*ab), 0); g.scale = (k*(1+.08*q), k, k*(1-.12*q)); ve(g, t < SA+.34)
                if j in (2, 3) and t > PA_+.04:  # el premio: 猫 = GATO salta de la ruleta
                    w = tr(t, PA_+.04, PA_+.34); s_ = -1 if j == 2 else 1; k = mez(.3, 1.12, reb(w)); di = Vector((x, y-YR, 0)); di.normalize(); la = Vector((-di.y, di.x, 0)); c0 = Vector((0, YR, mez(6.0, 1.75, w)+.7*math.sin(PI*w)-20*tr(t, GR, GR+.38)**1.9))+di*mez(.7, 3.3, sal(w)); g.location = c0+la*(s_*mez(.35, 1.12, sal(w))); g.rotation_euler = (0, s_*.05, math.atan2(di.x, -di.y)-s_*.14+.5*(1-w)); g.scale = (k,)*3; ve(g, t < GR+.34)
        # la ruleta sale del canal, gira mientras la rodeamos, frena con suspense y se para; las bombillas corren y al parar brillan todas
        si = RU-.1 < t < GR+.36; ve(HR, si); HR.location.z = mez(-9, 0, sal(tr(t, RU-.1, RU+.4)))-20*tr(t, GR, GR+.38)**1.9; HR.rotation_euler = (0, 0, mez(-.42, .42, suave(tr(t, 4.9, 6.6)))); p = tr(t, RU-.1, PA_); gr = 17*(1-(1-p)**2.1); gi.rotation_euler = (0, gr+.05*math.sin((t-PA_)*30)*math.exp(-10*max(0, t-PA_))*(t > PA_), 0); FL.rotation_euler = (0, -.42*abs(math.sin(gr*6))**.6*(p < 1), 0); es_ = golpe(t, PA_, .5); BE.inputs[1].default_value = 6+16*es_
        for k, o in enumerate(BB): co_ = ((k/28*3-gr*.6) % 1); o.scale = (.055*(1.5+.6*es_ if t > PA_ else .6+1.0*(1-co_)**3),)*3
        for i, (g, lx, ly) in enumerate(LO): g.location = (lx+.1*math.sin(t*.8+i), ly, .03*math.sin(t*2+i*2)); g.rotation_euler = (.05*math.sin(t*1.7+i), .05*math.cos(t*1.4+i), 0); ve(g, y+1.0 < ly and .8 < t < 3)
        for i, o in enumerate(GO):
            j = i-220
            if i < 220: h = (H1, H7)[i % 2]; cx_, cy_, r0, f_, k0 = (-1.75, 1.55)[i % 2], YP, 1.0, 1., 1.
            elif i < 400: q = PU[j % 3]; h = q[0]-(.3 if j % 2 else .02); cx_, cy_, r0, f_, k0 = (2.05 if j//3 % 2 else -2.05), q[1], .9, .6, 1.  # cada ficha gigante salpica al salir y al posarse
            else: j = (i-400) % 3; h = (4.28, RU, GR+.04)[j]; cx_, cy_, r0, f_, k0 = 0, (YF, YR, YR)[j]-.8, 2.6, .8, 1.
            u = t-h; an = i*2.39996; v = (.8+3.6*azar(i+1))*f_; vz = (4.0+8*azar(i+2))*f_; zz = vz*u-7.5*u*u; r_ = r0+v*u; yy = cy_+math.sin(an)*r_*.7 if not 220 <= i < 400 else cy_+.5+abs(math.sin(an))*r_*.7; o.hide_render = not (0 < u and zz > -.05) or yy < y+2.4 or i < 220 and t > 1.36; o.location = (cx_+math.cos(an)*r_, yy, zz); k = (.016+.042*azar(i+3)**3)*k0; o.scale = (k*.8, k*.8, k*(1+.5*abs(vz-15*u)/2.5))
        for i, o in enumerate(FA):
            yy = -2+64*azar(i+7); xx = (azar(i+1)-.5)*22; xx += math.copysign(2.4, xx); zz = -4+(26*azar(i+2)+(t+1)*(1.1+.8*azar(i+4))) % 26; o.location = (xx+.25*math.sin(t*.7+i), yy, zz); k = (.55+.4*azar(i+5))*tr(zz, .8, 2.2)+.001; o.scale = (k,)*3; o.hide_render = zz < .9 or t < .9 or yy < y+(14 if fin else 2.5) or fin and abs(xx) < 6 and yy < YC+6; o.rotation_euler = (.08*math.sin(t+i), .08*math.cos(t*.8+i), i)
        for (h, fx, fy, fz_, fr_, _), cs in zip(FU, CF):
            u = t-h; r_ = fr_*(1-math.exp(-3.2*max(u, 0)))
            for i, o in enumerate(cs):
                o.hide_render = not 0 < u < 1.5 or t > GR and fy < 45 and u > .4
                if o.hide_render: continue
                cz = (1-2*(i+.5)/64)*(.12 if int(h*100) % 3 == 1 and i % 4 else 1); s_ = math.sqrt(1-cz*cz); d = Vector((s_*math.cos(i*2.39996), s_*math.sin(i*2.39996), cz)); o.location = Vector((fx, fy, fz_-1.6*u*u))+d*r_; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); k = .17*(1-tr(u, .5, 1.5))+.001; o.scale = (k, k, k*(1+7*math.exp(-3.5*u)))
        obj = 12 if t < 3.3 else mez(12, YF-y, tr(t, 3.3, 3.7)) if t < 4.7 else mez(max(2, YF-y), YR-y, tr(t, 4.7, 5.1)) if t < GR else mez(max(2, YR-y), YC+1-y, tr(t, GR, GR+.35)); cam.c.dof.focus_distance = obj; cam.c.dof.aperture_fstop = mez(8, 3.2, tr(t, 3.4, 3.9))+5*tr(t, GR, GR+.3)
        li = tr(t, 1.7, 2.0); KC.location = (x-2.6, y+.2, z+3.2); KC.rotation_euler = (Vector((0, y+obj, 2.2))-Vector(KC.location)).to_track_quat('-Z', 'Y').to_euler(); KC.data.energy = (1-.45*tr(t, 3.3, 3.7)*(1-tr(t, 4.7, 5)))*li*mez(420, 1000, tr(t, GR, GR+.4))*mez(.55, 1.2, tr(t, 4.7, 5.0)); KR.location = (3.4, y+obj+2.2, 6); KR.rotation_euler = (Vector((0, y+obj, 2))-Vector(KR.location)).to_track_quat('-Z', 'Y').to_euler(); KR.data.energy = li*380
        yo, hs = (YP, (H1, H7)) if t < 3 else (YF, (3.52, 4.28)) if t < RU-.05 else (YR, (RU, PA_, GR, GR+.12)) if t < GR+.32 else (YC-2, (GR+.1, GR+.35)); on.location.y = yo; al = []
        for v in vs:
            r_ = math.hypot(v[0], v[1]); a_ = 0
            for h in hs:
                u = t-h
                if u > 0: fr_ = 5*u+1.; a_ += (.22 if t < 3 else .1)*math.exp(-1.5*u)*math.exp(-((r_-fr_)/1.8)**2)*math.sin((r_-fr_)*3.4)
            al += [v[0], v[1], a_*tr(r_, 8, 6.5)-.12*tr(r_, 7.2, 8)]
        on.data.vertices.foreach_set('co', al); on.data.update()
    return anima
def fuentes_():
    import os, sys
    r = sys.modules['__main__'].fuentes(); return D.fonts.load(r['es'])
