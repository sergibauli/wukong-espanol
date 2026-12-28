# La entrada a los juegos en 3D real: vuelo por la feria al anochecer. El 17 de oro cae al agua y se abre; los 17 juegos flanquean el canal; el coche pasa derrapando, las fichas caen y se apilan,
# la ruleta gira sobre su eje y se para, el telón se abre y entramos; al otro lado, los 17 juntos con fuegos. Coche, fichas, ruleta y teatro son objetos con volumen, copiados de su portada.
# Lo llama cine3d.py (PLANO = juegos). Fotograma 0 = 4034 de la película (134,467 s); golpes de la música: 0,06 0,53 1,00 1,47 1,94 2,41 2,88 3,34
import bpy, bmesh, math
from mathutils import Vector, Matrix, Quaternion
from base import M, srgb, liso, oro, luz
from cierre import enlaza, malla, tubo, letra, ttf, esfera, lim, tr, mez, suave, sal, golpe, io, reb, azar, PI
D = bpy.data
# los de READY_GAMES de la web, y el de cartas al final, que es el que viene después en la película
JUEGOS = ['turbo-kart', 'memory', 'ruleta', 'fichas-palacio', 'sopa', 'kahoot', 'ahorcado', 'viaje-mono', 'palacio-palabras', 'brisca', 'mapa-mental', 'pincel-magico', 'scramble', 'teatro', 'tornillos', 'pinball-dragon', 'uno']
H1, H7, AB, CO, FI, RU, TE, HB, FN, UN = .53, .77, .96, 2.41, 3.34, 4.28, 5.22, 6.63, 6.8, 8.9  # cae el 1, cae el 7, se abre, coche, fichas, ruleta, teatro, se abre el decorado y lo cruzamos, los 17 se encienden uno a uno, el de cartas viene
YP, YF, YR, YT, YC = -5., 10.8, 17., 24., 40.2  # sitios en el canal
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
def coche(G, O):  # el del juego: rojo, casco con visera, volante y parachoques de oro; mira hacia -Y
    RJ = liso('#d8101c', .18, Coat_Weight=1., Emission_Color=srgb('#c00810'), Emission_Strength=.12); NE = liso('#15161c', .55); AZ = liso('#1d2748', .5); VI = liso('#05070c', .05, Coat_Weight=1.); BL = liso('#e8fbff', .2, Emission_Color=srgb('#bdf6ff'), Emission_Strength=3.)
    c = vacio(G); redonda(1.25, 2.5, .3, RJ, .13, c, (0, 0, .46)); redonda(.95, 1.15, .36, RJ, .17, c, (0, -.85, .68)); redonda(.72, .22, .95, RJ, .1, c, (0, .72, 1.05)); redonda(1.9, .3, .1, O, .04, c, (0, -1.5, .3)); redonda(.16, .95, .04, O, .02, c, (0, -.86, .87))
    redonda(1.7, .42, .07, O, .03, c, (0, 1.35, 1.35)); [redonda(.07, .1, .75, O, .02, c, (s_*.45, 1.3, .98)) for s_ in (-1, 1)]; [redonda(.3, .06, .13, BL, .02, c, (s_*.36, -1.44, .66)) for s_ in (-1, 1)]
    pi_ = vacio(c, (0, .28, .8)); cu_ = vacio(pi_, (0, -.28, -.8)); bola(.36, AZ, cu_, (0, .28, 1.02), (1, .85, 1.25)); bola(.47, RJ, cu_, (0, .22, 1.78)); bola(.46, VI, cu_, (0, .15, 1.78), (.97, 1.0, .4)); t_ = tubo([(0, .22+.478*math.cos(a), 1.78+.478*math.sin(a)) for a in [PI*k/20 for k in range(4, 19)]], .025, O); t_.parent = cu_
    v_ = tubo([(.27*math.cos(2*PI*k/32), -.28+.1*math.sin(2*PI*k/32), 1.12+.25*math.sin(2*PI*k/32)) for k in range(32)], .035, O, True); v_.parent = c
    for s_ in (-1, 1): b_ = tubo([(s_*.3, .25, 1.2), (s_*.42, 0, 1.02), (s_*.25, -.26, 1.12)], .09, AZ); b_.parent = c
    RD = []
    for x, y, r in ((-.86, -.95, .4), (.86, -.95, .4), (-.9, .95, .47), (.9, .95, .47)):
        w = vacio(c, (x, y, r)); rodillo(r, .36, NE, w, (0, 0, 0), 'X', .07); s_ = 1 if x > 0 else -1; a_ = tubo([(s_*.19, r*.62*math.cos(2*PI*k/32), r*.62*math.sin(2*PI*k/32)) for k in range(32)], .035, O, True); a_.parent = w; rodillo(r*.16, .42, O, w, (0, 0, 0), 'X', .02)
        for k in range(5): q = tubo([(s_*.19, 0, 0), (s_*.19, r*.6*math.cos(2*PI*k/5), r*.6*math.sin(2*PI*k/5))], .03, O); q.parent = w
        RD.append((w, r))
    return c, RD, pi_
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
def teatro(G, raiz, O, RJ, JD, zh, es):  # caseta con tejado, columnas, telón de tela que se recoge y las máscaras de la portada al fondo
    redonda(5.4, 2.4, .9, RJ, .08, G, (0, .9, .45)); redonda(5.6, 2.6, .12, O, .04, G, (0, .9, .92)); [rodillo(.17, 3.5, RJ, G, (s_*2.45, y, 2.7), 'Z') for s_ in (-1, 1) for y in (-.15, 1.9)]; [rodillo(.23, .16, O, G, (s_*2.45, -.15, z), 'Z') for s_ in (-1, 1) for z in (1.06, 4.3)]
    redonda(5.5, .4, .62, RJ, .06, G, (0, -.1, 4.6)); redonda(5.6, .46, .08, O, .03, G, (0, -.1, 4.92)); redonda(5.6, .46, .08, O, .03, G, (0, -.1, 4.28)); [redonda(.1, 2.1, 3.5, liso('#7a0e1a', .5), .03, G, (s_*2.55, .95, 2.7)) for s_ in (-1, 1)]
    nx, ny = 40, 14; X = lambda u, v: (2*u-1)*(3.5-1.9*v**.75); Z = lambda u, v: 4.95+1.5*v+.55*(abs(2*u-1)**3)*(1-v); tj = malla([(X(i/nx, j/ny), .9+sg*(1.75*(1-j/ny)+.02), Z(i/nx, j/ny)+.05*abs(math.sin(i/nx*PI*20))) for sg in (-1, 1) for j in range(ny+1) for i in range(nx+1)], [(b*(ny+1)*(nx+1)+j*(nx+1)+i, b*(ny+1)*(nx+1)+j*(nx+1)+i+1, b*(ny+1)*(nx+1)+(j+1)*(nx+1)+i+1, b*(ny+1)*(nx+1)+(j+1)*(nx+1)+i) for b in (0, 1) for j in range(ny) for i in range(nx)], JD, .08); tj.parent = G
    for ps in ([(X(i/40, 0), -.87, Z(i/40, 0)-.03) for i in range(41)], [(X(i/20, 1), .9, 6.5) for i in range(21)]): t_ = tubo(ps, .08, O); t_.parent = G
    for s_ in (-1, 1): t_ = tubo([(s_*(3.55+.28*(1-k/34)*math.cos(k*.36+PI)+.28), -.87, 5.62+.3*(1-k/34)*math.sin(k*.36)) for k in range(32)], .07, O); t_.parent = G
    bola(.2, O, G, (0, .9, 6.72), (1, 1, 1.5)); m, em = imagen(f'{raiz}/v2/arte/portadas/teatro.webp', 1.1); HO = []; VI = liso('#3b1d52', .6, Emission_Color=srgb('#3b1d52'), Emission_Strength=.2); LU = liso('#ffd98a', .5, Emission_Color=srgb('#ffd070'), Emission_Strength=.7); VE = liso('#12553c', .6); BA_ = liso('#fff8ea', .4, Emission_Color=srgb('#fff4e0'), Emission_Strength=.35)
    for s_, cu, cv, tx, f_ in ((-1, 387, 540, '¡Hola!', es), (1, 768, 542, '你好', zh)):  # el decorado son dos hojas que se abren; cada máscara, con volumen, va en la suya
        h = vacio(G); a = 2.6; redonda(a, .1, 3.5, VI, .02, h, (s_*a/2, 2.0, 2.7)); q = malla([(0, 1.92, 3.0)]+[(s_*1.15*math.sin(PI*k/24), 1.92, 3.0+1.15*math.cos(PI*k/24)) for k in range(25)], [(0, k+1, k+2) for k in range(24)], LU); q.parent = h
        for y_, al, mt, fa_ in ((1.86, .85, JD, .4), (1.78, .5, VE, 1.7)): q = malla([(s_*2.6*k/30, y_, z) for k in range(31) for z in (.95, 1.35+al*(.5+.5*math.sin(k/30*PI*2+fa_*s_)))], [(2*k, 2*k+2, 2*k+3, 2*k+1) for k in range(30)], mt, .05); q.parent = h
        c = vacio(h, (s_*.98, .75, 2.08)); rx, ry, n, r_ = .64, .8, 48, 12; vs = [(0, -.42, 0)]+[(rx*j/r_*math.cos(2*PI*k/n), -.42*math.sqrt(max(0, 1-(j/r_)**2)), ry*j/r_*math.sin(2*PI*k/n)) for j in range(1, r_+1) for k in range(n)]
        d_ = malla(vs, [(0, k+1, (k+1) % n+1) for k in range(n)]+[((j-1)*n+k+1, j*n+k+1, j*n+(k+1) % n+1, (j-1)*n+(k+1) % n+1) for j in range(1, r_) for k in range(n)], m); uv = d_.data.uv_layers.new().data
        for l in d_.data.loops: v = d_.data.vertices[l.vertex_index].co; uv[l.index].uv = (.21+.56*(cu+v.x/rx*136)/1100, 1-(.38+.4*(cv-v.z/ry*172)/786))
        d_.parent = c; q = tubo([(rx*math.cos(2*PI*k/n), 0, ry*math.sin(2*PI*k/n)) for k in range(n)], .045, O, True); q.parent = c; q = tubo([(0, .05, -ry), (0, .05, -1.35)], .04, O); q.parent = c
        co_ = '#e02030' if s_ < 0 else '#2f6fe0'; mc = liso(co_, .3, Coat_Weight=.6, Emission_Color=srgb(co_), Emission_Strength=.2)
        for k in range(7): a_ = PI*(.2+.6*k/6); alt = .16+.12*math.sin(PI*k/6); q = tubo([(rx*1.02*math.cos(a_), -.05, ry*1.0*math.sin(a_)), (rx*1.1*math.cos(a_), -.05, ry*1.0*math.sin(a_)+alt)], .075, O); q.parent = c; bola(.075, mc if k % 2 else O, c, (rx*1.1*math.cos(a_), -.07, ry*math.sin(a_)+alt+.09))
        [bola(.09, mc, c, (s2*(rx+.1), 0, .05-.17*k), (1, 1, 1.2)) for s2 in (-1, 1) for k in range(3)]
        g = vacio(h, (s_*.93, .3, 3.05)); redonda(1.62, .12, .66, BA_, .06, g, (0, 0, .33)); q = malla([(-.14, 0, .04), (.14, 0, .04), (-s_*.02, 0, -.2)], [(0, 1, 2)], BA_, .1, .01, False); q.parent = g; e, o = letra(tx, f_, .34 if s_ < 0 else .46, liso('#a80f1e' if s_ < 0 else '#1b3f9c', .4), .02, .006); e.parent = g; e.location = (0, -.08, .33); HO.append((h, c, g, s_))
    TL = liso('#c40f1e', .6, Emission_Color=srgb('#b00a16'), Emission_Strength=.22); PA = []; nx = 60
    for s_ in (-1, 1): p = malla([(s_*(-2.35*i/nx), .09*math.sin(i/nx*PI*15), 1.0+3.3*j/6) for j in range(7) for i in range(nx+1)], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(6) for i in range(nx)], TL, .03); p.parent = G; p.location = (s_*2.35, .15, 0); b_ = tubo([(s_*(-2.35*i/nx), -.02+.09*math.sin(i/nx*PI*15), 1.1) for i in range(nx+1)], .04, O); b_.parent = p; PA.append((p, s_))
    ce = malla([((i/60-.5)*4.8, .02+.07*math.sin(i/60*PI*18), 4.35-j*(.35+.3*abs(math.sin(i/60*PI*5)))) for j in (0, 1) for i in range(61)], [(i, i+1, 62+i, 61+i) for i in range(60)], TL, .03); ce.parent = G; bb = M('luz_c'); bb.n('OutputMaterial', {0: bb.n('Emission', {0: srgb('#ffe2a0'), 1: 5.}).outputs[0]}); [bola(.075, bb.m, G, (-2.1+.6*k, -.28, 1.06)) for k in range(8)]
    l_ = luz('POINT', (0, .7, 3.6), 260, '#ffe0a8', .3); l_.parent = G; return PA, HO
def monta(cam, raiz, curva):
    fz = D.fonts.load(ttf(raiz, 'noto-sans-sc-latin-900-normal')); es = fuentes_(); zh = D.fonts.load(ttf(raiz, 'ma-shan-zheng-chinese-simplified-400-normal', 'ma-shan-zheng')); O = oro(); O2 = liso('#ffc23c', .16, Metallic=1., Emission_Color=srgb('#ff9a1c'), Emission_Strength=.24); RJ = liso('#b80e1c', .22, Coat_Weight=.8, Emission_Color=srgb('#b80e1c'), Emission_Strength=.1); JD = liso('#0b7a50', .2, Coat_Weight=.8, Emission_Color=srgb('#0b7a50'), Emission_Strength=.12)
    for o in list(D.objects):  # el canal, despejado: fuera barcas, flores y puente, que taparían los juegos
        if o.type != 'MESH' or o.name.startswith('agua') or o.parent: continue
        b = bmesh.new(); b.from_mesh(o.data); q = [v for v in b.verts if abs(v.co.x) < 4.2 and -8 < v.co.y < 46 and -.5 < v.co.z < 4.6 or abs(v.co.x) < 5.3 and 16.2 < v.co.y < 21.8 and .8 < v.co.z < 4.6 or abs(v.co.x) < 5.0 and (-5.5 < v.co.y < -1.5 or 25 < v.co.y < 29 or 36 < v.co.y < 46) and 3.7 < v.co.z < 7.6]
        if q: bmesh.ops.delete(b, geom=q, context='VERTS'); b.to_mesh(o.data)
        b.free()
    # cielo de anochecer: al cielo de la feria se le suma un horizonte rosa y naranja
    nt = bpy.context.scene.world.node_tree
    for f in [n for n in nt.nodes if n.type == 'BACKGROUND']:
        g = nt.nodes.new('ShaderNodeTexCoord'); x = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB'); mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'ADD'; mx.inputs[0].default_value = 1; nt.links.new(g.outputs['Generated'], x.inputs[0]); nt.links.new(x.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position = .0; e[0].color = (.95, .30, .12, 1); e[1].position = .75; e[1].color = (.035, .012, .11, 1); q = e.new(.16); q.color = (.55, .10, .20, 1); q = e.new(.38); q.color = (.18, .03, .20, 1)
        if f.inputs[0].is_linked: nt.links.new(f.inputs[0].links[0].from_socket, mx.inputs[1])
        else: mx.inputs[1].default_value = f.inputs[0].default_value
        nt.links.new(r.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], f.inputs[0])
    viva = lambda m: [n for n in m.node_tree.nodes if n.type == 'EMISSION' and n.name.startswith('viva')]
    L_ = [(o, o.data.energy, o.location.y) for o in D.objects if o.type == 'LIGHT' and o.data.type == 'POINT']; M_ = [(q, n) for q in D.materials if q.node_tree and q.name.startswith(('luz:', 'farol')) for n in viva(q)]
    C17 = []  # cada cifra cuelga de un eje en su borde de fuera, como una hoja de puerta
    for s, x, bo in (('1', -1.75, -1), ('7', 1.55, 1)): e, o = letra(s, fz, 5.6, O2, .55, .09); bpy.context.view_layer.update(); an = o.dimensions.x; ej = vacio(); e.parent = ej; e.location = (-bo*an/2, 0, 0); C17.append((ej, x+bo*an/2, bo))
    # los 17: primero en dos filas a los lados del canal; al final, juntos en cinco hileras 3-4-3-4-3, las de abajo más cerca
    JJ = []; SI = [(f, (k-(n-1)/2)*2.12, 2-f) for f, n in enumerate((3, 4, 3, 4, 3)) for k in range(n)]; ORD = [15, 9, 10, 16, 4, 5, 6, 7, 1, 3, 11, 12, 13, 14, 0, 2]; T = 2.35
    for i, n in enumerate(JUEGOS):
        g = vacio(); uno = n == 'uno'; k = i//2; s_ = -1 if i % 2 == 0 else 1; m, em = imagen(f'{raiz}/v2/arte/portadas/{n}.webp', 1.2); p = lamina(T, T, m, padre=g, loc=(0, 0, .2)); rodillo(.86, .16, RJ if k % 2 else JD, g, (0, 0, .08), 'Z', .03); t_ = tubo([(.86*math.cos(2*PI*q/64), .86*math.sin(2*PI*q/64), .15) for q in range(64)], .045, O2, True); t_.parent = g; ld = luz('POINT', (0, -1.1, 1.4), 30, '#ffd9a0', .3); ld.parent = g; ld.visible_glossy = False
        JJ.append((g, i, uno, s_*(1.95 if k % 2 == 0 else 3.0), -.4+2.6*k, (.1, 1.9)[k % 2], 1.12+.1*k, SI[8 if uno else ORD[i]]))
    HC, HF, HR, HT = vacio(), vacio(), vacio(), vacio(); co, RD, PI_ = coche(HC, O2); FI_ = fichas(HF, O, zh, fz); gi, BE, BB, FL = ruleta(HR, raiz, O2, RJ); PA, HO = teatro(HT, raiz, O2, RJ, JD, zh, fz); ba = vacio(HF); redonda(4.9, 1.9, .2, RJ, .06, ba, (0, .05, -.02)); redonda(5.0, 2.0, .08, O2, .03, ba, (0, .05, -.12)); HF.location = (0, YF, .25); HF.scale = (.92,)*3; HR.location = (0, YR, 0); HT.location = (0, YT, 0)
    HE = vacio(loc=(0, YC, 0)); FX = lambda f: 1+.055*(4-f)  # la gradería: cinco baldas de laca que suben hacia atrás
    BL_ = liso('#ffe9a8', .3, Emission_Color=srgb('#ffe0a0'), Emission_Strength=5.)
    for f, n in enumerate((3, 4, 3, 4, 3)):
        w = (n*2.12+.5)*FX(f); z = .3+1.95*(4-f); redonda(w, 1.5, .16, RJ, .05, HE, (0, .9*(4-f), z)); redonda(w+.12, .12, .1, O2, .03, HE, (0, .9*(4-f)-.75, z)); f and redonda(w-.1, .1, 1.95, liso('#5a0a1c', .55), .02, HE, (0, .9*(4-f)+.72, z+.95)); [bola(.05, BL_, HE, (-w/2+.3+(w-.6)*k/13, .9*(4-f)-.83, z)) for k in range(14)]; [bola(.13, O2, HE, (s_*w/2, .9*(4-f)-.72, z+.16)) for s_ in (-1, 1)]
    [rodillo(.16, 10.2, O2, HE, (s_*4.95, 4.4, 5), 'Z') for s_ in (-1, 1)]
    ag = liso('#d8f4fa', .0, Transmission_Weight=1., IOR=1.33, Specular_IOR_Level=1., Emission_Color=srgb('#ffe6d8'), Emission_Strength=.3); _g = malla(*esfera(), ag); bm = _g.data; D.objects.remove(_g); GO = [enlaza(D.objects.new('g', bm)) for _ in range(520)]
    na, nr = 96, 70; RM = 8.; mo = next(q for q in D.materials if q.name.startswith('agua')); vs = [(RM*(j/nr)*math.cos(2*PI*i/na), RM*(j/nr)*math.sin(2*PI*i/na), 0) for j in range(1, nr+1) for i in range(na)]; on = malla(vs, [(j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i) for j in range(nr-1) for i in range(na)], mo); on.location = (0, YP, .015)
    # farolillos que suben y fuegos artificiales de verdad, con su reflejo en el agua
    mf = M('vuela'); gz = mf.n('SeparateXYZ', {0: mf.n('TexCoord').outputs['Object']}).outputs[2]; mf.n('OutputMaterial', {0: mf.n('Emission', {0: mf.rampa(mf.mate('ADD', gz, .5), [(.0, '#fff0b0'), (.35, '#ffab3c'), (1, '#e2491c')]), 1: 1.9}).outputs[0]}); ns = 20; pf = [(.30, -.5), (.36, -.2), (.42, .15), (.40, .38), (.24, .5), (0, .54)]
    fa = malla([(r_*math.cos(2*PI*i/ns), r_*math.sin(2*PI*i/ns), z) for r_, z in pf for i in range(ns)], [(j*ns+i, j*ns+(i+1) % ns, (j+1)*ns+(i+1) % ns, (j+1)*ns+i) for j in range(len(pf)-1) for i in range(ns)], mf.m); mef = fa.data; D.objects.remove(fa); FA = [enlaza(D.objects.new('f', mef)) for _ in range(90)]
    LO = []  # farolillos de agua en primer plano
    for i in range(16): g = vacio(); q = enlaza(D.objects.new('f', mef)); q.parent = g; q.location = (0, 0, .42); q.scale = (.62, .62, .55); rodillo(.36, .07, RJ, g, (0, 0, .06), 'Z', .02, 24); LO.append((g, (-1 if i % 2 else 1)*(.55+1.9*azar(i+31)), -3.4+.62*i))
    CH = []
    for c_ in ('#ffc64a', '#ff5a6e', '#66d8ff', '#ff7ad0'): m = M('chispa'); m.n('OutputMaterial', {0: m.n('Emission', {0: srgb(c_), 1: 5.}).outputs[0]}); q = malla(*esfera(5, 7), m.m); CH.append(q.data); D.objects.remove(q)
    #      t0    x     y   z    r  color — los primeros sobre el canal, los últimos detrás de los 17
    FU = [(1.0, -7, 34, 19, 7, 0), (1.47, 8, 38, 23, 7, 1), (1.94, -3, 44, 27, 8, 2), (2.88, 7, 44, 21, 7, 3), (3.8, -14, 46, 22, 7, 0), (4.75, 8, 48, 24, 7, 1), (5.2, -8, 50, 24, 8, 2), (6.9, -11, 66, 22, 9, 0), (7.09, 12, 68, 25, 9, 1), (7.56, -3, 74, 33, 10, 3), (8.03, -14, 70, 27, 9, 2), (8.5, 13, 66, 19, 9, 0), (8.8, 3, 74, 34, 10, 1)]; CF = [[enlaza(D.objects.new('ch', CH[c_])) for _ in range(64)] for *_, c_ in FU]
    k1 = luz('AREA', (-4, YP-7, 8), 1100, '#ffe2b4', 3, (0, YP, 2.5)); k2 = luz('AREA', (4, YP-5, 2), 360, '#ffb06a', 2.4, (0, YP, 3.5)); k3 = luz('AREA', (0, YP+4, 8), 700, '#ff9ac8', 3, (0, YP, 3)); k3.visible_glossy = False
    KC = luz('AREA', (0, 0, 0), 0, '#fff0d8', 2.6); KC.visible_glossy = False; KR = luz('AREA', (0, 0, 0), 0, '#ff8ac0', 2.); KR.visible_glossy = False  # luces que viajan con la cámara: principal cálida y contra rosa
    K = [(-.1, .5, -17.2, 1.0, 0, -5, 6.6), (.45, .3, -15.0, 1.1, 0, -5, 3.7), (.95, -.2, -13.2, 1.2, 0, -5, 3.0), (1.25, 0, -9.0, 1.5, 0, 5, 2.8), (1.65, .1, -4.8, 1.9, 0, 9, 2.7), (2.2, -.2, -.6, 1.7, 0, 13, 2.6), (2.6, -.5, 1.4, 1.3, .1, 12, 2.5), (3.05, -.1, 3.2, 1.3, 0, 11, 2.7), (3.4, 1.3, 4.6, 1.9, 0, YF, 3.2), (4.0, -.9, 5.0, 2.6, 0, YF, 3.1), (4.45, -1.2, 9.2, 1.6, 0, YR, 3.6), (5.02, .7, 10.4, 2.4, 0, YR, 3.5), (5.35, .4, 13.4, 2.9, 0, YT, 4.0), (5.75, .1, 18.2, 2.7, 0, YT, 3.2), (6.2, -.2, 19.7, 2.5, 0, YT+1, 2.75), (6.63, 0, 20.9, 2.5, 0, YT+2, 2.8), (7.05, .2, 25.4, 3.1, .1, YC, 4.6), (7.6, 1.9, 28.0, 4.6, .4, YC, 5.6), (8.25, .6, 29.2, 5.6, .5, YC, 5.7), (8.9, -1.3, 29.4, 5.8, .5, YC, 5.7), (9.4, -1.7, 30.0, 5.6, .4, YC, 5.6)]
    CA = [(1.9, 2.0, 24, .3), (2.41, 1.3, 9.5, .45), (2.62, .8, 7.9, .9), (2.85, .1, 6.9, 1.3), (3.05, -1.5, 6.7, 1.25), (3.3, -6.8, 6.6, 1.35)]  # coche: x, y, giro
    cam.c.dof.use_dof = True
    def ve(o, si):
        for q in [o, *o.children_recursive]: q.hide_render = not si
    sube = lambda t, a, b: (reb(tr(t, a, a+.34)) if t > a else 0)*(1-tr(t, b, b+.2)**2)
    def anima(t):
        fin = t >= 6.5; x, y, z, hx, hy, hz = curva(K, t); te = golpe(t, H1, .35)*.12+golpe(t, H7, .35)*.12+sum(golpe(t, FI+.06*j, .1) for j in range(10))*.012+golpe(t, 2.95, .3)*.06
        cam((x+te*math.sin(t*71), y, z+te*math.sin(t*57+1)), (hx, hy, hz+te*math.sin(t*66)), (math.radians(7)*math.sin((t-1)*2.6)*tr(t, 1.1, 1.6)*(1-tr(t, 2.1, 2.5))+math.radians(6)*math.sin(PI*tr(t, 2.5, 3.2))) if not fin else 0); cam.c.lens = 20
        u_ = tr(t, H1-.05, 1.25); fr = -16+80*suave(u_)
        for o, e, yy in L_: o.data.energy = e*(.05+1.05*tr(fr, yy-3, yy+3))
        for q, n in M_: n.inputs[1].default_value = .16+(1.5 if q.name.startswith('luz:') else 2.2)*tr(t, H1-.05, 1.1)
        for (ej, xe, bo), h in zip(C17, (H1, H7)):
            c = tr(t, h-(.56 if h == H1 else .4), h); s = max(0, t-h); bob = -.7*math.exp(-3.4*s)*math.sin(s*9) if t > h else 0; ab = io(tr(t, AB, AB+.45)); ej.location = (xe+bo*ab*5, YP, mez(17, 2.5, c*c)+bob); ej.rotation_euler = (mez(.7, 0, c), 0, mez(bo*2.2, 0, sal(c))-bo*1.45*ab); q = golpe(t, h, .2); ej.scale = (1+.08*q, 1, 1-.12*q); ve(ej, not (c <= 0 or y > YP+.5))
        for g, i, uno, xx, yy, zz, a, (f, fx, fz_) in JJ:
            if fin:  # los 17 juntos, siempre de frente a la cámara; el de cartas viene hacia nosotros
                rg = .05*(3.4*(4-f)+fx/2.12+1.5); q = tr(t, FN+rg, FN+rg+.3); b = Vector((fx*FX(f), YC+.9*(4-f)-.1, .2+1.95*(4-f))); w = tr(t, UN, UN+.5)**2 if uno else 0; g.location = b.lerp(Vector((x, y+1.6, z-.9)), w); k = .86*FX(f)*reb(q)*(1+.07*golpe(t, 7.97+.03*f, .3)); g.scale = (k,)*3; si = q > 0
            else: q = tr(t, a, a+.36); g.location = (xx+math.copysign(1.5, xx)*io(tr(t, 2.2, 2.9)), yy, mez(-2.7, zz, reb(q))+.05*math.sin(t*2.6+i)); g.scale = (mez(.6, 1, sal(q)),)*3; si = q > 0 and yy > y+2.6 and not uno and not (i in (0, 2, 3, 13) and t > 1.95) and yy < 21
            g.rotation_euler = (0, 0, math.atan2(-(x-g.location.x), -(y-g.location.y))*-(.45 if fin else .8)); ve(g, si)
            if fin: [setattr(q, 'hide_render', True) for q in g.children if q.type != 'LIGHT' and len(q.data.materials) and not q.data.materials[0].name.startswith('po')]
        # el coche entra lejos, derrapa delante de la cámara y se va salpicando
        ve(HE, fin); cx, cy, cg = curva(CA, t); si = 1.9 < t < 3.3; ve(HC, si); PI_.rotation_euler = (0, -.32*math.sin(PI*tr(t, 2.4, 3.2)), 0); HC.location = (cx, cy, -.12+.05*math.sin(t*23)); HC.rotation_euler = (0, .09*math.sin(PI*tr(t, 2.45, 3.1)), -cg); HC.scale = (1.12,)*3
        for w, r in RD: w.rotation_euler = (t*26, 0, 0)
        # las fichas caen girando y se apilan de abajo arriba; al irse, se hunden
        ve(HF, 3.12 < t < 4.36); hu = -7*tr(t, 4.04, 4.3)**2; ba.location = (0, 0, mez(-1.6, 0, reb(tr(t, 3.12, 3.34)))+hu)
        for j, (g, fx, fz_) in enumerate(FI_):
            h = FI+.02+.06*j; c = tr(t, h-.34, h); s = max(0, t-h); q = golpe(t, h, .16); bo_ = .12*abs(math.sin(s*14))*math.exp(-9*s) if t > h else 0; la = 1 if (fx > 0 or fx == 0 and j % 2) else -1; g.location = (mez(la*5.2, fx, c), mez(-1.0, 0, c), .1+mez(-1.2, fz_, sal(c))+.9*math.sin(PI*c)*(1-.22*fz_/1.12)+bo_+hu); g.rotation_euler = (0, la*mez(2.6, 0, sal(c)), 0); g.scale = (1+.08*q, 1, 1-.12*q); ve(g, c > 0 and t < 4.36)
        # la ruleta sale del agua, gira sobre su eje y se para; las bombillas parpadean al parar
        si = 4.1 < t < 5.36; ve(HR, si); HR.location.z = mez(-6.5, 0, sube(t, 4.1, 5.1)); p = tr(t, 4.1, 5.04); gr = 13*(1-(1-p)**1.75); gi.rotation_euler = (0, gr, 0); FL.rotation_euler = (0, -.42*abs(math.sin(gr*6))**.6*(p < 1), 0); BE.inputs[1].default_value = 6+10*golpe(t, 5.04, .25)
        for k, o in enumerate(BB): o.scale = (.055*(.35 if t < 4.24+.016*k else 1+.5*golpe(t, 4.24+.016*k, .12)),)*3
        # el telón se recoge a los lados y la cámara entra
        si = 5.02 < t < 7.35 and y < YT+3.2; ve(HT, si); HT.location.z = mez(-8, 0, reb(tr(t, 5.02, 5.34))) if t > 5.02 else -8; ab = io(tr(t, 5.38, 5.8))
        for p, s_ in PA: p.scale = (mez(1, .16, ab), mez(1, 2.2, ab), 1); p.rotation_euler = (0, 0, s_*.12*math.sin(PI*ab))
        ho = io(tr(t, HB, HB+.38))
        for (h, c, g, s_), tb in zip(HO, (5.72, 6.16)): h.location = (s_*2.75*ho, 0, 0); hb = golpe(t, tb, .45); c.rotation_euler = (.1*math.sin((t-tb)*22)*hb, .05*math.sin(t*2.2+s_), -s_*.38*tr(t, 5.6, 5.9)); c.location.z = 2.08+.05*math.sin(t*3+s_)+.1*hb; k = reb(tr(t, tb, tb+.24)); g.scale = (max(k, .001),)*3; ve(g, si and t > tb)
        for i, (g, lx, ly) in enumerate(LO): g.location = (lx+.1*math.sin(t*.8+i), ly, .03*math.sin(t*2+i*2)); g.rotation_euler = (.05*math.sin(t*1.7+i), .05*math.cos(t*1.4+i), 0); ve(g, y+1.0 < ly and .8 < t < 4)
        for i, o in enumerate(GO):
            j = i-220
            if i < 220: h = (H1, H7)[i % 2]; cx_, cy_, r0, f_, k0 = (-1.75, 1.55)[i % 2], YP, 1.0, 1., 1.
            elif i < 400: h = 2.0+1.2*j/180; q = curva(CA, h); cx_, cy_, r0, f_, k0 = q[0]+(.8 if j % 2 else -.8), q[1]+.9, .1, .62, .8  # estela del coche
            else: j = (i-400) % 3; h = (3.2, 4.14, 5.06)[j]; cx_, cy_, r0, f_, k0 = 0, (YF, YR, YT)[j]-.8, 2.0, .7, .9
            u = t-h; an = i*2.39996; v = (.8+3.6*azar(i+1))*f_; vz = (4.0+8*azar(i+2))*f_; zz = vz*u-7.5*u*u; r_ = r0+v*u; yy = cy_+math.sin(an)*r_*.7; o.hide_render = not (0 < u and zz > -.05) or yy < y+2.4 or fin; o.location = (cx_+math.cos(an)*r_, yy, zz); k = (.016+.042*azar(i+3)**3)*k0; o.scale = (k*.8, k*.8, k*(1+.5*abs(vz-15*u)/2.5))
        for i, o in enumerate(FA):
            yy = -2+64*azar(i+7); xx = (azar(i+1)-.5)*22; xx += math.copysign(2.4, xx); zz = -4+(26*azar(i+2)+(t+1)*(1.1+.8*azar(i+4))) % 26; o.location = (xx+.25*math.sin(t*.7+i), yy, zz); k = (.55+.4*azar(i+5))*tr(zz, .8, 2.2)+.001; o.scale = (k,)*3; o.hide_render = zz < .9 or t < .9 or yy < y+(14 if fin else 2.5) or fin and abs(xx) < 6 and yy < YC+6; o.rotation_euler = (.08*math.sin(t+i), .08*math.cos(t*.8+i), i)
        for (h, fx, fy, fz_, fr_, _), cs in zip(FU, CF):
            u = t-h; r_ = fr_*(1-math.exp(-3.2*max(u, 0)))
            for i, o in enumerate(cs):
                o.hide_render = not 0 < u < 1.5
                if o.hide_render: continue
                cz = (1-2*(i+.5)/64)*(.12 if int(h*100) % 3 == 1 and i % 4 else 1); s_ = math.sqrt(1-cz*cz); d = Vector((s_*math.cos(i*2.39996), s_*math.sin(i*2.39996), cz)); o.location = Vector((fx, fy, fz_-1.6*u*u))+d*r_; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); k = .17*(1-tr(u, .5, 1.5))+.001; o.scale = (k, k, k*(1+7*math.exp(-3.5*u)))
        obj = mez(max(1.5, YT+.8-y), YC+1-y, tr(t, 6.6, 6.95)) if t > 5.9 else 12 if t < 2.2 else mez(12, max(1.5, cy-y), tr(t, 2.2, 2.45)) if t < 3.2 else YF-y if t < 4.2 else YR-y if t < 5.15 else max(1.5, YT+(1.5*tr(t, 5.5, 5.8))-y); cam.c.dof.focus_distance = obj; cam.c.dof.aperture_fstop = 8 if t > 6.9 or t < 2.2 else mez(1.6, 4, tr(t, 5.5, 5.9))
        li = tr(t, 2.1, 2.4); KC.location = (x-2.6, y+.2, z+3.2); KC.rotation_euler = (Vector((0, y+obj, 2.2))-Vector(KC.location)).to_track_quat('-Z', 'Y').to_euler(); KC.data.energy = li*mez(420, 1000, tr(t, 6.65, 7.0))*(1-.45*tr(t, 3.1, 3.3)*(1-tr(t, 4.1, 4.3))); KR.location = (3.4, y+obj+2.2, 6); KR.rotation_euler = (Vector((0, y+obj, 2))-Vector(KR.location)).to_track_quat('-Z', 'Y').to_euler(); KR.data.energy = li*380
        al = []
        for v in vs:
            r_ = math.hypot(v[0], v[1]); a_ = 0
            for h in (H1, H7):
                u = t-h
                if u > 0: fr_ = 5*u+1.; a_ += .24*math.exp(-1.2*u)*math.exp(-((r_-fr_)/1.4)**2)*math.sin((r_-fr_)*4.6)
            al += [v[0], v[1], a_*tr(r_, 8, 6.5)-.12*tr(r_, 7.2, 8)]
        on.data.vertices.foreach_set('co', al); on.data.update()
    return anima
def fuentes_():
    import os, sys
    r = sys.modules['__main__'].fuentes(); return D.fonts.load(r['es'])
