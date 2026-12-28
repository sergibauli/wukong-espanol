# El cierre del tráiler en 3D real: el sobre rojo cae en el canal de la feria, se abre, saltan ¥, 3 y 9, llueven monedas y suben farolillos.
# Lo llama cine3d.py (PLANO = cierre): monta(cam, curva) devuelve anima(t). Reloj de la escena: t = 0 en el segundo 225,0 de la película; el fotograma 0 es t = -0,5.
import bpy, math, random, os
from mathutils import Vector, Matrix
import base as B
from base import M, srgb, liso, oro, luz
D = bpy.data; PI = math.pi; Y0 = 36.5; ANCHO, ALTO, HUNDE = 3.4, 4.7, -1.2
A = 3.75; GOLPES = [.5, .6, .7]
lim = lambda x, a=0., b=1.: min(b, max(a, x)); tr = lambda t, a, b: lim((t-a)/(b-a)); mez = lambda a, b, k: a+(b-a)*k; suave = lambda x: x*x*(3-2*x)
sal = lambda x: 1-(1-lim(x))**4; golpe = lambda t, a, d: max(0, 1-(t-a)/d)**2 if t >= a else 0
def io(x): x = lim(x); return 4*x**3 if x < .5 else 1-(-2*x+2)**3/2
def reb(x): x = lim(x); c = 1.9; return 1+(c+1)*(x-1)**3+c*(x-1)**2
azar = lambda n: (math.sin(n*127.1+311.7)*43758.5453) % 1
def enlaza(o, mat=None):
    bpy.context.scene.collection.objects.link(o)
    if mat: o.data.materials.append(mat)
    return o
def malla(vs, fs, mat, grosor=0, bisel=0, suav=True):
    me = D.meshes.new('m'); me.from_pydata(vs, [], fs); o = enlaza(D.objects.new('m', me), mat)
    for p in me.polygons: p.use_smooth = suav
    if grosor: q = o.modifiers.new('g', 'SOLIDIFY'); q.thickness = grosor; q.offset = 0
    if bisel: q = o.modifiers.new('b', 'BEVEL'); q.width = bisel; q.segments = 3
    return o
def tubo(ps, r, mat, cierra=False):
    c = D.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new('POLY'); s.points.add(len(ps)-1); s.use_cyclic_u = cierra
    for i, p in enumerate(ps): s.points[i].co = (*p, 1)
    return enlaza(D.objects.new('t', c), mat)
def letra(s, fuente, alto, mat, hondo=.16, bisel=.035):
    c = D.curves.new('l', 'FONT'); c.body = s; c.font = fuente; c.size = 1; c.align_x = 'CENTER'; c.extrude = 0; o = enlaza(D.objects.new('l', c), mat); bpy.context.view_layer.update(); b = [Vector(p) for p in o.bound_box]; h = max(p.y for p in b)-min(p.y for p in b); k = alto/h
    c.size = k; c.extrude = hondo; c.bevel_depth = bisel; c.bevel_resolution = 4; c.resolution_u = 16; bpy.context.view_layer.update(); b = [Vector(p) for p in o.bound_box]; cx, cy = (max(p.x for p in b)+min(p.x for p in b))/2, (max(p.y for p in b)+min(p.y for p in b))/2; c.offset_x -= cx; c.offset_y -= cy
    e = D.objects.new('e', None); enlaza(e); o.parent = e; o.rotation_euler = (PI/2, 0, 0); return e, o
def moneda(mat, r=.3):
    c = D.curves.new('mon', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .03; c.bevel_depth = .022; c.bevel_resolution = 2
    for ps in ([(r*math.cos(2*PI*i/40), r*math.sin(2*PI*i/40)) for i in range(40)], [(x*r*.3, y*r*.3) for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))]):
        s = c.splines.new('POLY'); s.points.add(len(ps)-1); s.use_cyclic_u = True
        for i, p in enumerate(ps): s.points[i].co = (*p, 0, 1)
    o = enlaza(D.objects.new('mon', c), mat); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); me = o.data
    D.objects.remove(o); return me
def emite(col, f): m = M('luz'); return m.m if m.t.links.new(m.n('Emission', {0: srgb(col), 1: f}).outputs[0], m.n('OutputMaterial').inputs[0]) else None
def monta(cam, raiz, curva):
    fz = D.fonts.load(ttf(raiz, 'noto-sans-sc-latin-900-normal')); ff = D.fonts.load(ttf(raiz, 'ma-shan-zheng-116-400-normal', 'ma-shan-zheng'))
    O = oro(); O2 = liso('#ffc23c', .16, Metallic=1., Emission_Color=srgb('#ff9a1c'), Emission_Strength=.16)
    # papel rojo con un dibujo en relieve de nubes
    m = M('papel'); g = m.n('TexCoord').outputs['Object']; r = m.ruido(g, 3.2, 3, 1.6); fil = m.rampa(r, [(.44, '#000000'), (.47, '#ffffff'), (.50, '#ffffff'), (.53, '#000000')])
    R = m.fin(Base_Color=m.n('MixRGB', {0: m.mate('MULTIPLY', fil, .55), 1: srgb('#d00d18'), 2: srgb('#ff5a2a')}).outputs[0], Roughness=.33, Coat_Weight=.5, Coat_Roughness=.12, Normal=m.bump(fil, .35, .02), Emission_Color=srgb('#c00a14'), Emission_Strength=.16)
    dentro = liso('#8c1410', .6, Emission_Color=srgb('#c8401a'), Emission_Strength=.35)
    S = enlaza(D.objects.new('sobre', None)); hijos = []
    W, H = ANCHO, ALTO; NX, NZ = 36, 30; alto_ = lambda u: H-.12-.85*(1-(2*u-1)**2)  # borde de la boca, en curva
    pz = lambda u, v: ((u-.5)*W, -.06-.42*(1-(2*u-1)**4)*math.sin(PI*min(1, v*.86+.05))**.7, v*alto_(u))
    fr = malla([pz(i/NX, j/NZ) for j in range(NZ+1) for i in range(NX+1)], [(j*(NX+1)+i, j*(NX+1)+i+1, (j+1)*(NX+1)+i+1, (j+1)*(NX+1)+i) for j in range(NZ) for i in range(NX)], R, .05); hijos.append(fr)
    at = malla([((i/NX-.5)*W, .06+.22*(1-(2*i/NX-1)**4)*math.sin(PI*min(1, j/NZ*.9)), j/NZ*H) for j in range(NZ+1) for i in range(NX+1)], [(j*(NX+1)+i, j*(NX+1)+i+1, (j+1)*(NX+1)+i+1, (j+1)*(NX+1)+i) for j in range(NZ) for i in range(NX)], R, .05); hijos.append(at)
    fo = malla([((i/12-.5)*W*.94, .03, .4+j/8*(H-.75)) for j in range(9) for i in range(13)], [(j*13+i, j*13+i+1, (j+1)*13+i+1, (j+1)*13+i) for j in range(8) for i in range(12)], dentro); hijos.append(fo)
    p = lambda u, v, d=.045: (lambda q: (q[0], q[1]-d, q[2]))(pz(u, v))
    hijos.append(tubo([p(i/60, 1, .0) for i in range(61)], .05, O)); hijos.append(tubo([p(.035+.93*i/60, .955, .03) for i in range(61)], .018, O))
    for s in (0, 1): hijos.append(tubo([p(s, j/40, .0) for j in range(41)], .045, O)); hijos.append(tubo([p(.05+.9*s, .02+.93*j/40, .03) for j in range(41)], .018, O))
    # medallón con 福, sobre la panza
    zc = 2.05; yc = pz(.5, zc/alto_(.5))[1]
    for r_, w in ((1.02, .055), (.88, .022)): hijos.append(tubo([(r_*math.cos(2*PI*i/80), yc-.05, zc+r_*math.sin(2*PI*i/80)) for i in range(80)], w, O, True))
    d_ = malla([(0, yc-.02, zc)]+[(1.0*math.cos(2*PI*i/64), yc-.02, zc+1.0*math.sin(2*PI*i/64)) for i in range(64)], [(0, i+1, (i+1) % 64+1) for i in range(64)], liso('#8f0612', .3, Coat_Weight=.6)); hijos.append(d_)
    e, _ = letra('福', ff, 1.25, O2, .05, .02); e.location = (0, yc-.1, zc); hijos.append(e)
    # solapa: gira por el borde de atrás
    TA = enlaza(D.objects.new('tapa', None)); TA.location = (0, .0, H); hijos.append(TA); n = 40
    bor = [((i/n-.5)*W, -1.85*(1-abs(2*i/n-1)**1.45)) for i in range(n+1)]
    fy = lambda x, z: -.10-.50*min(1, -z/1.75)**.7*(1-abs(2*x/W)**4)-.03; F_ = 12  # la solapa sigue la panza del sobre
    ta = malla([(x, fy(x, z*k/F_), z*k/F_) for k in range(F_+1) for x, z in bor], [(k*(n+1)+i, k*(n+1)+i+1, (k+1)*(n+1)+i+1, (k+1)*(n+1)+i) for k in range(F_) for i in range(n)], R, .05); ta.parent = TA
    q = tubo([(x, fy(x, z)-.02, z) for x, z in bor], .05, O); q.parent = TA
    FI = liso('#7a0a14', .55, Emission_Color=srgb('#7a0a14'), Emission_Strength=.1); ti = malla([(x*.985, fy(x, z*k/F_)+.1, z*.975*k/F_) for k in range(F_+1) for x, z in bor], [(k*(n+1)+i, k*(n+1)+i+1, (k+1)*(n+1)+i+1, (k+1)*(n+1)+i) for k in range(F_) for i in range(n)], FI); ti.parent = TA  # cara de dentro, más oscura
    q = tubo([(x*.84, fy(x, z)+.12, z*.84-.05) for x, z in bor], .018, O); q.parent = TA
    sello = D.objects.new('se', moneda(O2, .34)); enlaza(sello); sello.parent = TA; sello.rotation_euler = (PI/2, 0, 0); sello.location = (0, -.68, -1.45)
    for h in hijos: h.parent = S
    lc = luz('POINT', (0, -.1, H-.6), 1, '#ffb347', .5); lc.parent = S
    # columna de luz que sale de la boca
    mc = M('haz'); gc = mc.n('TexCoord').outputs['Object']; sp = mc.n('SeparateXYZ', {0: gc}).outputs; alt = mc.mate('POWER', mc.n('Clamp', {0: mc.mate('SUBTRACT', 1, mc.mate('DIVIDE', sp[2], 7))}).outputs[0], 2.2); lw = mc.n('LayerWeight', {0: .35}).outputs[1]; fu = mc.mate('MULTIPLY', alt, mc.mate('POWER', mc.mate('SUBTRACT', 1, lw), 1.6)); em = mc.n('Emission', {0: srgb('#ffc054'), 1: 1.}); em.name = 'haz'; mu = mc.n('MixShader', {0: mc.mate('MULTIPLY', fu, .0), 1: mc.n('BsdfTransparent').outputs[0], 2: em.outputs[0]}); mc.n('OutputMaterial', {0: mu.outputs[0]}); fza = mu.inputs[0].links[0].from_node.inputs[1]
    nn = 64; co = malla([(math.cos(2*PI*i/nn)*(1.45+z*.16), math.sin(2*PI*i/nn)*(.16+z*.2), z) for z in (0, 1, 2, 3.5, 5, 7) for i in range(nn)], [(j*nn+i, j*nn+(i+1) % nn, (j+1)*nn+(i+1) % nn, (j+1)*nn+i) for j in range(5) for i in range(nn)], mc.m); co.parent = S; co.location = (0, .02, H-.75); co.visible_shadow = False; co.visible_glossy = True
    # cifras de oro
    OC = liso('#ffcf4a', .36, Metallic=.7, Emission_Color=srgb('#ffa81e'), Emission_Strength=.3); PR = [letra(s, fz, 1.66, OC, .30, .05)[0] for s in '¥39']; X0 = [-1.34, -.08, 1.10]  # oro con luz propia: se leen desde que aparecen
    # monedas: lluvia hacia la boca y salpicadura de la apertura
    me = moneda(O2, .3); LL = [enlaza(D.objects.new('c', me)) for _ in range(30)]; ES = [enlaza(D.objects.new('c', me)) for _ in range(46)]
    MT = []  # montón que asoma por la boca
    for i in range(22): o = enlaza(D.objects.new('c', me)); o.parent = S; u = (i % 11)/10; o.location = (mez(-1.32, 1.32, u), .0-.10*(i//11)+.05*azar(i), alto_(u*.8+.1)-.02+.17*azar(i+4)+(.12 if i < 11 else -.06)); o.rotation_euler = (PI/2+(azar(i+1)-.5)*1.3, azar(i+2)*3, (azar(i+3)-.5)*1.4); MT.append(o)
    # fuera las flores de agua que quedarían atravesando el sobre
    import bmesh
    for o in list(D.objects):
        if o.type != 'MESH' or o.name.startswith(('m', 'c', 'agua')) or o.parent: continue
        b = bmesh.new(); b.from_mesh(o.data); q = [v for v in b.verts if abs(v.co.x) < 2.6 and abs(v.co.y-Y0) < 2.0 and v.co.z < 1.2 and v.co.z > -.5 or abs(v.co.x) < 3.2 and Y0-11 < v.co.y < Y0-3 and -.5 < v.co.z < 1.3]
        if q: bmesh.ops.delete(b, geom=q, context='VERTS'); b.to_mesh(o.data); print('QUITA', o.name, len(q))
        b.free()
    for o in list(D.objects):  # las guirnaldas que la cámara cruzaría
        if o.type != 'MESH' or o.name.startswith('agua') or o.parent or o in LL or o in ES: continue
        b = bmesh.new(); b.from_mesh(o.data); q = [v for v in b.verts if abs(v.co.x) < 4.7 and 36 < v.co.y < 40 and 4.4 < v.co.z < 7.4]
        if q: bmesh.ops.delete(b, geom=q, context='VERTS'); b.to_mesh(o.data)
        b.free()
    # corona de agua y ondas
    ag = liso('#d8f4fa', .0, Transmission_Weight=1., IOR=1.33, Specular_IOR_Level=1., Emission_Color=srgb('#8fd4e4'), Emission_Strength=.06); _g = malla(*esfera(), ag); bm = _g.data; D.objects.remove(_g)
    GO = [enlaza(D.objects.new('g', bm)) for _ in range(300)]
    na, nr = 128, 90; RM = 9.; mo = D.materials.get('agua') or next(q for q in D.materials if q.name.startswith('agua')); vs = [(RM*(j/nr)*math.cos(2*PI*i/na), RM*(j/nr)*math.sin(2*PI*i/na), 0) for j in range(1, nr+1) for i in range(na)]; on = malla(vs, [(j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i) for j in range(nr-1) for i in range(na)], mo); on.location = (0, Y0, .015)
    # farolillos que suben
    mf = M('vuela'); gz = mf.n('SeparateXYZ', {0: mf.n('TexCoord').outputs['Object']}).outputs[2]; mf.n('OutputMaterial', {0: mf.n('Emission', {0: mf.rampa(mf.mate('ADD', gz, .5), [(.0, '#fff0b0'), (.35, '#ffab3c'), (1, '#e2491c')]), 1: 1.7}).outputs[0]})
    ns = 20; pf = [(.30, -.5), (.36, -.2), (.42, .15), (.40, .38), (.24, .5), (0, .54)]; fa = malla([(r_*math.cos(2*PI*i/ns), r_*math.sin(2*PI*i/ns), z) for r_, z in pf for i in range(ns)], [(j*ns+i, j*ns+(i+1) % ns, (j+1)*ns+(i+1) % ns, (j+1)*ns+i) for j in range(len(pf)-1) for i in range(ns)], mf.m); mef = fa.data; D.objects.remove(fa); FA = [enlaza(D.objects.new('f', mef)) for _ in range(46)]
    # detalles del canal mientras se ve el código: barcas de toldo con farol, pétalos y farolillos que pasan junto a la cámara
    MA, TO, BL = liso('#5a2412', .45, Coat_Weight=.3), liso('#b3202a', .5), O; BA = []
    for bx, by, vy, giro in ((-2.7, Y0+17, .12, .12), (2.8, Y0+21, -.12, PI-.15), (-2.2, Y0+26, -.1, PI+.1)):
        e = enlaza(D.objects.new('ba', None)); n = 24; an = lambda u: .62*math.sin(PI*min(1, max(0, .06+.88*u)))**.6; al = lambda u: .34+.42*abs(2*u-1)**2.6
        cas = malla([(math.sin(a)*an(i/n), (i/n-.5)*3.6, al(i/n)-(al(i/n)+.12)*math.cos(a)**.8) for i in range(n+1) for a in [(-PI/2+PI*j/10)*.999 for j in range(11)]], [(i*11+j, i*11+j+1, (i+1)*11+j+1, (i+1)*11+j) for i in range(n) for j in range(10)], MA, .05)
        tol = malla([(.6*math.cos(PI*j/14), y, .36+.72*math.sin(PI*j/14)) for y in (-.75, -.25, .25, .75) for j in range(15)], [(k*15+j, k*15+j+1, (k+1)*15+j+1, (k+1)*15+j) for k in range(3) for j in range(14)], TO, .05); cub = malla([(sx*an(i/n)*.97, (i/n-.5)*3.6, al(i/n)*.86) for i in range(n+1) for sx in (-1, 1)], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], liso('#a8642c', .6), .03); hs = [cas, tol, cub]
        for y in (-.75, .75): hs.append(tubo([(.6*math.cos(PI*j/20), y, .36+.72*math.sin(PI*j/20)) for j in range(21)], .04, BL))
        for sx in (-1, 1): hs.append(tubo([(sx*an(i/n), (i/n-.5)*3.6, al(i/n)) for i in range(n+1)], .035, BL))
        for y in (-1.25, 1.25): hs.append(tubo([(0, y, .3), (0, y, 1.5)], .025, MA)); f_ = enlaza(D.objects.new('bf', mef)); f_.scale = (.45,)*3; f_.location = (0, y, 1.45); hs.append(f_)
        l_ = luz('POINT', (0, 0, .75), 45, '#ffb050', .25); hs.append(l_)
        for h in hs: h.parent = e
        BA.append((e, bx, by, vy, giro))
    mp = M('petalo'); mp.n('OutputMaterial', {0: mp.n('Emission', {0: srgb('#ff8fb8'), 1: .85}).outputs[0]}); pe = malla([(-.5, 0, 0), (-.3, .3, .1), (0, .42, .16), (.3, .3, .1), (.5, 0, 0), (.3, -.3, .1), (0, -.42, .16), (-.3, -.3, .1), (0, 0, -.05)], [(i, (i+1) % 8, 8) for i in range(8)], mp.m); mep = pe.data; D.objects.remove(pe); PE = [enlaza(D.objects.new('pe', mep)) for _ in range(130)]
    FC = [enlaza(D.objects.new('fc', mef)) for _ in range(8)]
    # luces de estudio que acompañan al sobre: principal cálida, contra azul y brillo para el oro
    k1 = luz('AREA', (-3.4, Y0-6.5, 7.5), 620, '#ffe2b4', 2.6, (0, Y0, 3)); k2 = luz('AREA', (5, Y0+2.5, 6), 700, '#66c8ff', 2.4, (0, Y0, 3)); k3 = luz('AREA', (3.6, Y0-6, 3), 220, '#ffb06a', 2.6, (0, Y0, 4)); k1.visible_glossy = k2.visible_glossy = False; k4 = luz('AREA', (-1.5, Y0-15, 10), 300, '#ffdca0', 9, (0, Y0, 5.5))  # panel que se refleja en la cara de las cifras
    k5 = luz('AREA', (-7, Y0-5.5, 6.6), 1, '#fff2cc', 1.3, (0, Y0, 5.6))
    esconde = lambda o, no: (setattr(o, 'hide_render', no), [setattr(c, 'hide_render', no) for c in o.children])
    #      t     x    y          z    hx  hz   lente
    K = [(-5.24, -.5, Y0-28.5, 2.0, 0, 3.6, 23), (-3.75, .3, Y0-20.5, 1.35, 0, 3.6, 22), (-2.4, -.3, Y0-15.5, 2.6, 0, 4.6, 22), (-1.2, .5, Y0-11.2, 2.8, 0, 5.0, 21), (-.5, 1.0, Y0-8.4, 1.3, 0, 8.2, 21), (-.2, .8, Y0-8.0, 1.2, 0, 8.6, 21.5), (.1, .55, Y0-7.6, 1.5, 0, 1.9, 23), (.5, .3, Y0-7.6, 2.6, 0, 3.0, 25), (.95, -1.5, Y0-7.9, 2.9, 0, 3.75, 25), (2.2, .1, Y0-7.5, 3.6, 0, 3.8, 25), (3.3, 1.5, Y0-6.9, 4.2, 0, 3.8, 25), (3.8, .7, Y0-7.4, 4.0, 0, 4.0, 23.5), (4.7, 0, Y0-8.7, 5.2, 0, 5.1, 20), (6.2, .5, Y0-5.6, 4.7, 0, 4.9, 20), (8.4, -.6, Y0+.6, 5.2, 0, 5.2, 20), (11.6, .7, Y0+5.4, 5.9, 0, 5.7, 20)]  # con el código quieto, la cámara avanza sin parar por el canal
    def anima(t):
        x, y, z, hx, hz, le = curva(K, t); te = golpe(t, .1, .5)*.16+golpe(t, A, .3)*.05; cam((x+te*math.sin(t*71), y, z+te*math.sin(t*57+1)), (hx+te*.5*math.sin(t*63), Y0+max(0, y-Y0+8.7)*suave(tr(t, 4.2, 5.2)), hz)); cam.c.lens = le; cam.c.dof.use_dof = True; cam.c.dof.focus_distance = max(2, Y0-.7-y) if -.5 <= t < A else 14; cam.c.dof.aperture_fstop = 1.6 if -.5 <= t < A else 11
        q5 = (t-1.5)/.85 if t < 2.6 else (t-2.75)/.8; k5.location = (mez(-7, 7, lim(q5)), Y0-5.5, 6.6); k5.rotation_euler = (Vector((0, Y0, 5.6))-Vector(k5.location)).to_track_quat('-Z', 'Y').to_euler(); k5.data.energy = 650*math.sin(PI*lim(q5))+.01  # barrido de luz por el oro
        # el sobre cae con peso, se hunde, rebota en el agua y flota
        c = tr(t, -.42, .1); bob = .0
        if t > .1: s = t-.1; bob = -.75*math.exp(-3.2*s)*math.sin(s*7.5)+.05*math.sin(t*1.7)
        S.location = (0, Y0, mez(17, HUNDE, c*c)+45*max(0, -.42-t)+bob-8*tr(t, A-.04, A+.36)**1.5); S.rotation_euler = (mez(.5, 0, c)-(.10*math.exp(-3*(t-.1))*math.sin((t-.1)*9) if t > .1 else 0), mez(.9, 0, c)+.025*math.sin(t*1.3)*(t > .1), mez(-2.6, 0, sal(c))+.10*math.sin(t*1.1)*tr(t, .3, 1))
        ap = tr(t, .22, .52); lat = sum(golpe(t, h, .16) for h in GOLPES); q = golpe(t, .1, .22); caen = sum(golpe(t, 1.84+.15*i, .14) for i in range(17) if i < 11); S.scale = (1+.10*q+.03*lat+.012*caen, 1+.06*q+.06*lat+.05*caen, 1-.13*q+.03*lat-.014*caen)
        TA.rotation_euler = (-mez(0, 3.72, sal(ap))+(.25*math.exp(-6*(t-.5))*math.sin((t-.5)*22) if t > .5 else 0), 0, 0)
        ce = 1-suave(tr(t, A+.55, A+1.6))*.55; lc.data.energy = (120*sal(ap)+160*lat+420*golpe(t, A, .5))*ce+.01; fza.default_value = (.10*lat+.12*golpe(t, .5, .5)+.3*golpe(t, A-.1, .2))*(1-tr(t, A-.1, A+.08)); co.hide_render = True;  # sin haz: volvía transparente la solapa
        ve_ = t > A+.37; [setattr(o, 'hide_render', ve_) for o in S.children_recursive if o is not co and o not in MT]
        for i, P in enumerate(PR):  # salen girando hacia la cámara y se plantan en el golpe; al final vuelven al sobre
            h = GOLPES[i]; q = tr(t, h-.2, h); me_ = tr(t, A-.32+i*.03, A-.06+i*.03); me_ *= me_; b = reb(tr(t, h-.02, h+.3)) if t > h-.02 else 0; ver = q > 0 and me_ < 1; esconde(P, not ver)
            if not ver: continue
            e = suave(q); zz = HUNDE+ALTO-2.1; fu_ = suave(tr(q, .74, 1)); ar = math.sin(PI*q)
            P.location = (mez(X0[i]*.7, X0[i], e), Y0+.3-1.05*fu_, mez(zz, 5.6, e)-.35*math.sin(PI*tr(t, A-.46, A-.22))+10*me_); k = mez(.5, 1, e)*(1+.14*golpe(t, h, .3)); P.scale = (k, k, k); P.rotation_euler = (0, 0, math.atan2(x, Y0-y)*.8)
        for o in MT: o.hide_render = t < .2 or t > A+.37
        for i, o in enumerate(LL):  # lluvia: las once primeras entran por la boca; las demás caen al agua alrededor
            if i >= 17:  # en primer plano, junto a la cámara y desenfocadas
                j = i-17; h = 1.0+.19*j; q = (t-h)/.8; o.hide_render = not 0 < q < 1; bo = -1 if j % 2 else 1; o.location = (x*.55+bo*(1.0+.35*azar(j+3)), y+mez(3.3, 2.7, azar(j)), z+mez(3.6, -3.6, q*(.6+.4*q))); o.rotation_euler = (q*7+j, j, q*5); o.scale = (.62,)*3; continue
            h = 1.12+.15*i; q = (t-h)/.72; o.hide_render = not 0 < q < 1
            if o.hide_render: continue
            bo = i % 3 != 2; x0, x1 = (azar(i*3+1)-.5)*5, (azar(i*5+2)-.5)*(1.9 if bo else 1)+(0 if bo else math.copysign(2.6, azar(i)-.5)); x0 = x0 if bo else math.copysign(3.4, x1); o.location = (mez(x0, x1, q), Y0+mez(1.3 if bo else -1.6, -.08 if bo else -1.4, q), mez(10.5, HUNDE+ALTO-.5 if bo else -.1, q*q*.75+q*.25)); o.rotation_euler = (q*9+i, i, q*6); o.scale = (1.15,)*3
        for i, o in enumerate(ES):  # las que saltan con el 9 y con el código
            for h, n0, n1 in ((.7, 0, 15), (A-.02, 28, 46)):
                if not n0 <= i < n1: continue
                u = t-h; an = i*2.39996; v = 2.8+3.4*azar(i+5); vz = 5.2+4.2*azar(i+9); zz = HUNDE+ALTO-.3+vz*u-6.2*u*u; o.hide_render = not (0 < u < 2 and zz > -.3); ca_ = math.copysign(.5+.5*abs(math.cos(an)), math.cos(an)) if n0 == 0 else math.cos(an); o.location = (ca_*(.7+v*u), Y0+.15+abs(math.sin(an))*(.05+v*.9*u) if n0 == 0 else Y0-.1+math.sin(an)*(.05+v*.9*u), zz); o.rotation_euler = (u*(5+6*azar(i))+i, u*7*azar(i+3)+i, 0); o.scale = (.95,)*3
        for i, o in enumerate(GO):  # corona de gotas del golpe
            u = t-.08 if t < 2.8 else t-A-.2-.32*azar(i+7); an = i*2.39996; v = .8+3.8*azar(i+1); vz = 4.2+8.5*azar(i+2); zz = vz*u-7.5*u*u; o.hide_render = not (0 < u and zz > -.05 and t < 2.8); r_ = (1.5 if t < 2.8 else .3+1.5*azar(i+4)**.5)+v*u; o.location = (math.cos(an)*r_, Y0+math.sin(an)*(r_*.75), zz); k = (.016+.045*azar(i+3)**3)*max(.2, 1-.3*u)*(1.5 if t < 2.8 and i % 3 == 0 else 1); o.scale = (k*.8, k*.8, k*(1+.5*abs(vz-15*u)/2.5))
        cc = on.data.vertices; al = []
        for v in vs:
            r_ = math.hypot(v[0], v[1]); u = t-.1; fr_ = 4.2*u+1.2; a_ = 0
            if u > 0: a_ = .2*math.exp(-1.2*u)*math.exp(-((r_-fr_)/1.9)**2)*math.sin((r_-fr_)*3.1)+.035*math.exp(-r_*.35)*math.sin(r_*5-t*7)*tr(t, .5, 1.2)
            al += [v[0], v[1], a_*tr(r_, 9, 7.5)]
        cc.foreach_set('co', al); on.data.update()
        for i, o in enumerate(FA):  # suben desde detrás de las casas, cada uno a su ritmo
            cap = i % 3; yy = Y0+[2.5, 9, 20][cap]+4*azar(i+7); xx = (azar(i+1)-.5)*[9, 17, 30][cap]; xx += math.copysign([2.6, 2, 0][cap], xx); zz = -3-9*azar(i+2)+(t+1.2)*(.75+.5*azar(i+4))*1.35; zz = zz if zz < 24 else -5; o.hide_render = zz < .9 or t < .6; k = [.62, .85, 1.25][cap]*tr(zz, .8, 2.2)+.001; o.location = (xx+.25*math.sin(t*.7+i), yy, zz); o.rotation_euler = (.08*math.sin(t+i), .08*math.cos(t*.8+i), i); o.scale = (k, k, k)
        for e, bx, by, vy, gi in BA: e.location = (bx+.08*math.sin(t*.6+by), by-vy*(t-4), .02+.035*math.sin(t*1.5+by)); e.rotation_euler = (.02*math.sin(t*1.2+by), .045*math.sin(t*1.1+bx), gi+.04*math.sin(t*.5)); esconde(e, True)
        for i, o in enumerate(PE): zz = 9.5-((t*(.55+.4*azar(i+3))+10*azar(i+1)) % 9.6); o.location = ((azar(i*2+5)-.5)*11+.5*math.sin(t*.9+i), Y0-5+20*azar(i*3+2)+.3*math.sin(t*.7+i*2), zz); o.rotation_euler = (t*(.8+azar(i))+i, t*(.6+azar(i+6))+i*2, i); k = .075+.06*azar(i+8); o.scale = (k*tr(zz, .05, .4)+.0005,)*3; o.hide_render = t < A+.2
        for i, o in enumerate(FC): h = 4.9+.78*i; bo = -1 if i % 2 else 1; o.location = (bo*(3.5+.6*azar(i+3))+.15*math.sin(t+i), Y0+1.5+2.1*i+.4*azar(i), 1.2+(t-h)*1.15); o.hide_render = not 0 < t-h < 6; k = .62*tr(t, h, h+.8)+.001; o.scale = (k, k, k); o.rotation_euler = (.07*math.sin(t+i), .07*math.cos(t+i), i)
    return anima
def esfera(a=8, n=12): return [(math.sin(PI*j/a)*math.cos(2*PI*i/n), math.sin(PI*j/a)*math.sin(2*PI*i/n), math.cos(PI*j/a)) for j in range(a+1) for i in range(n)], [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(a) for i in range(n)]
def ttf(raiz, n, pk='noto-sans-sc'):
    from fontTools.ttLib import TTFont
    s = f'/tmp/{n}.ttf'
    if not os.path.exists(s): f = TTFont(f'{raiz}/node_modules/@fontsource/{pk}/files/{n}.woff2'); f.flavor = None; f.save(s)
    return s
