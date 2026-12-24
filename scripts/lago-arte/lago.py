# El lago de los seis pabellones: una sola escena por nivel, vista desde dentro de la unidad.
# Uso: python lago.py SALIDA A1 [A1-alto …] [--rapido] [--escala=50] [--muestras=N] [--sin-luces] [--solo-mapa]
# Saca lago-K.png (todo con luz tenue), mapa-K.png, luces-K.png (solo la luz de dentro de los seis, sobre negro) y pos-K.json. publicar-lago.py hace los WebP.
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pabellones import *
from bpy_extras.object_utils import world_to_camera_view as wcv
ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; OP = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[1:] if a.startswith('--'))
# posición de cada isla (x, y, escala) · cámara (punto, lente en px/unidad a 1 de distancia, horizonte 0…1) · tamaño
def encuadre(F, h, hor, w, H, sitios):
    # se dice dónde cae el pie de cada isla en la imagen (x, y de 0 a 1) y su escala; de ahí sale su sitio en el lago
    I = []
    for x, pie, es in sitios: d = F*h/((pie-hor)*H); dc = d+2.1*es; I.append(((x-.5)*w*d/F, dc-30, es))
    return dict(isl=I, cam=(0, -30, h), F=F, hor=hor, w=w, h=H)
ANCHO = encuadre(1600, 8., .42, 1600, 900, [(.105, .865, 1.05), (.265, .785, 1.15), (.425, .725, 1.3), (.585, .79, 1.17), (.745, .87, 1.05), (.895, .765, 1.24)])
# móvil: dos columnas por tres filas en zigzag
ALTO = encuadre(1100, 10., .22, 840, 1400, [(.19, .94, .58), (.76, .85, .66), (.30, .742, .68), (.77, .665, .74), (.24, .572, .82), (.70, .50, .90)])
DIA = {'A1': .9, 'A2': 1.5, 'B1': 1., 'B2': 1.2}   # luz tenue de dentro
def lago(cod):
    k, alto = cod[:2], cod.endswith('alto'); P = dict(NIV[k]); G = ALTO if alto else ANCHO; nueva(); random.seed(5); s = C.scene; s.render.film_transparent = False; cx, cy, cz = G['cam']
    cielo(k, P, alto, G); nieve = k == 'B1'; mm = {}
    # luces: sol del nivel por detrás, que perfila los tejados, y una clave cálida de frente a la izquierda
    c, f, desde = P['sol']; sol(c, f*.95, desde); sol(*{'A1': ('#fff1cf', 2.7, (-9, -6, 8)), 'A2': ('#aeb4ff', 1.5, (5, -9, 8)), 'B1': ('#fff6ea', 2.3, (-6, -9, 8)), 'B2': ('#ffb489', 2.3, (-7, -9, 7))}[k])
    agua(P); ax, az = P['ax_'], P['astro'][2]; b = sol(P['astro'][0], {'A1': 1.3, 'A2': .8, 'B1': 1., 'B2': 1.4}[k], (ax, 1, az), .09); b.diffuse_factor = 0; b.specular_factor = 1; b.use_shadow = False; col = D.collections.new('solo_agua'); col.objects.link(D.objects['agua_lago']); D.objects[b.name].light_linking.receiver_collection = col
    R = roca(P, nieve); e = .55 if alto else 1.
    for x, y, h, r_, p, an in MONTES: cerro(x*e, y+(14 if alto else 0), h*(1.35 if alto else 1.), r_*(.62 if alto else 1), p, an, R)
    def mat(q):
        if q in mm: return mm[q]
        m = hacer(q, k, P, nieve); mm[q] = m; return m
    L = Lote(); PO = []
    for i, ((x, y, es), (n, f_)) in enumerate(zip(G['isl'], LISTA)):
        with L.en(x, y, 0, giro_isla(x, y, G)*.45, es): f_(L)
        PO.append((x, y, es))
        lz = luz('POINT', (x, y-1.55*es, 1.35*es), 1, '#ffb860', .5); lz.name = f'foco{i+1}'; lz.visible_glossy = False
        verde(L, i, x, y, es, k, P)
    I = [Vector((x, y)) for x, y, _ in PO]; pares = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)]
    for a, b in pares: puente(L, I[a], I[b], PO[a][2], PO[b][2], alto)
    adornos(L, k, P, alto, G); 
    if k == 'A1': canas(P, alto, G)
    else: esquinas(L, k, P, alto, G)
    L.saca(mat)
    cam = persp((cx, cy, cz), (cx, 0, cz), G['F']/max(G['w'], G['h'])*36, G['w'], G['h']); cam.data.sensor_fit = 'AUTO'; cam.data.clip_end = 900; cam.data.shift_y = -(.5-G['hor'])*G['h']/max(G['w'], G['h'])
    s.cycles.adaptive_threshold = .03; s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 4; s.render.use_persistent_data = True; C.view_layer.update(); s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = .06
    s.render.resolution_percentage = int(OP.get('escala', 100)); s.cycles.samples = int(OP.get('muestras', 40)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'
    def tenue(i, v):
        m = mm[f'luz:{i}']; [setattr(n.inputs[1], 'default_value', DIA[k]*v) for n in m.node_tree.nodes if n.type == 'EMISSION' and n.name.startswith('viva')]; D.objects[f'foco{i}'].data.energy = {'A1': 14, 'A2': 34, 'B1': 22, 'B2': 26}[k]*(1 if v == 1 else 3.2)*PO[i-1][2]**2
    def foto(n, caja_=None):
        t = time.time(); s.render.use_border = bool(caja_); s.render.use_crop_to_border = False
        if caja_: s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = caja_[0], caja_[2], 1-caja_[3], 1-caja_[1]
        s.render.filepath = os.path.join(ARG[0], n+'.png'); O.render.render(write_still=True); print('LISTO', n, round(time.time()-t), 's', flush=True)
    pr = lambda *p: (lambda q: (q.x, 1-q.y))(wcv(s, cam, Vector(p))); J = dict(ancho=G['w'], alto=G['h'], orilla=G['hor'], luz=[0, 0], pabellones=[])
    ax, az = P['ax_'], P['astro'][2]; J['luz'] = [round(v, 3) for v in pr(cx+900*ax, cy+900, cz+900*az)]; v2 = lambda t: [round(100*t[0], 2), round(100*t[1], 2)]
    ALT = [6.0, 3.75, 4.2, 4.4, 4.5, 4.9]; PU = [(-.86, .76, .76, .92), (-1.0, .72, 1.6, 1.1), (-.52, .84, .8, .84), (-.8, 1.0, 1.6, 1.3), (-.93, .8, 1.0, 1.0), (-.83, .62, .72, 1.0)]  # puerta: y, base, ancho y alto
    for i, (x, y, es) in enumerate(PO):
        su = v2(pr(x, y-2.1*es, 0)); t = v2(pr(x, y, ALT[i]*es)); l, r = v2(pr(x-2.3*es, y-.6*es, 0)), v2(pr(x+2.3*es, y-.6*es, 0)); py, pz, pw, ph = PU[i]; a, b = v2(pr(x-pw/2*es, y+py*es, (pz+ph)*es)), v2(pr(x+pw/2*es, y+py*es, pz*es))
        J['pabellones'].append(dict(id=LISTA[i][0], caja=[l[0], t[1], round(r[0]-l[0], 2), round(su[1]-t[1], 2)], puerta=[*a, round(b[0]-a[0], 2), round(b[1]-a[1], 2)], suelo=su, nombre=[su[0], round(su[1]+(2.6 if not alto else 1.4), 2)]))
    for i in range(1, 7): tenue(i, 1)
    json.dump(J, open(os.path.join(ARG[0], f'pos-{cod}.json'), 'w'), indent=1)
    if 'solo-mapa' not in OP: foto('lago-'+cod)
    if 'sin-luces' not in OP and 'solo-mapa' not in OP:
        # solo la luz de dentro: sin cielo, sin sol y sin niebla; se suma a la escena al publicar
        [tenue(i, .8) for i in range(1, 7)]
        for q in D.lights:
            if q.type != 'POINT': q.energy = 0
        for q in D.materials:
            for n in q.node_tree.nodes:
                if n.name.startswith('bruma'): n.inputs[1].default_value = 0
        tw = s.world.node_tree; so = [n for n in tw.nodes if n.type == 'OUTPUT_WORLD'][0]; tw.links.remove(so.inputs[0].links[0]); ex, n0 = s.view_settings.exposure, s.cycles.samples; s.view_settings.exposure = 0; s.cycles.samples = max(8, n0*2//3); s.render.resolution_percentage = s.render.resolution_percentage*6//10
        foto('luces-'+cod); s.render.resolution_percentage = int(OP.get('escala', 100)); s.view_settings.exposure = ex; s.cycles.samples = n0
    # mapa de Mundo.jsx: R profundidad · G agua · B cielo
    s.render.use_border = False; m = M('mapa'); dz = m.n('CameraData').outputs['View Z Depth']; alt_ = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]
    prf = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', dz, -24 if not alto else -15)}, operation='EXPONENT').outputs[0]); ag = m.mate('LESS_THAN', m.mate('ABSOLUTE', alt_, 0), .012)
    m.n('OutputMaterial', {0: m.n('Emission', {0: m.n('CombineColor', {0: prf, 1: ag, 2: 0.}).outputs[0], 1: 1.}).outputs[0]}); C.view_layer.material_override = m.m
    t = s.world.node_tree; t.nodes.clear(); bg = t.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 0, 1, 1); t.links.new(bg.outputs[0], t.nodes.new('ShaderNodeOutputWorld').inputs[0])
    s.cycles.use_denoising = False; s.render.dither_intensity = 0; s.view_settings.view_transform = 'Raw'; s.view_settings.exposure = 0; s.cycles.samples = 8; foto('mapa-'+cod)
# montes: x, y, alto, radio, forma (2 = cono suave, 4 = cúpula ancha), anchura; a la izquierda, bajos y lejanos, para dejar cielo al texto
MONTES = [(-34, 34, 9.5, 4.6, 3.2, 1.2), (-25.5, 44, 7.0, 3.6, 2.8, 1.25), (-15, 50, 8.6, 3.4, 2.6, 1.), (-5.5, 46, 5.2, 2.9, 3.2, 1.2), (24, 32, 12.5, 4.0, 2.8, 1.), (31, 40, 18, 5.6, 2.5, 1.1), (13.2, 48, 8.8, 3.6, 3., 1.1), (40, 30, 11, 5, 3., 1.2),
          (-47, 70, 17, 7, 2.6, 1.2), (-33, 78, 12, 5.2, 3., 1.1), (-22, 84, 9, 5, 2.6, 1.3), (-7, 72, 8.4, 4.4, 2.8, 1.3), (4.5, 84, 13.5, 4.6, 2.5, 1.), (27, 76, 21, 5.6, 2.7, 1.), (47, 72, 24, 8, 2.5, 1.1), (18, 95, 13, 6, 3., 1.2),
          (-24, 118, 17, 7.5, 2.7, 1.2), (-54, 125, 25, 10, 2.5, 1.2), (-4, 130, 16, 7.5, 2.8, 1.1), (35, 125, 29, 9, 2.8, 1.), (60, 130, 34, 11, 2.6, 1.1), (13, 140, 19, 9, 3., 1.2)]
def cerro(x, y, h, r, p, an, mat):
    # monte kárstico: cuerpo principal y un hombro, con paredes verticales, grietas y cima redonda
    R = random.Random(int(x*7+y*3)); k0 = R.uniform(0, 90)
    for q, (dx, hh, rr_) in enumerate(((0, 1, 1), (R.choice((-1, 1))*R.uniform(.75, 1.15), R.uniform(.42, .7), R.uniform(.55, .8)))):
        na, nz = 120, 80; vs, fs = [], []; H, W = h*hh, r*rr_
        for j in range(nz+1):
            t = j/nz; perf = (1-t**p)**.6*(1+.45*(1-t)**5)
            for i in range(na):
                a = 2*math.pi*i/na; d = Vector((math.cos(a)*1.2+k0+q*9, math.sin(a)*1.2+k0*.5, t*H/W*.8)); k = 1+.42*N.noise(d*.9)+.24*N.noise(d*2.3)+.10*N.noise(Vector((d.x*6, d.y*6, d.z*1.6)))+.05*N.noise(d*13)
                vs.append((x+dx*r*an+math.cos(a)*W*an*perf*k+H*.10*N.noise(Vector((k0+q, t*1.4, 0))), y+math.sin(a)*W*perf*k, -.5+t*H*(1+.14*N.noise(d*1.3)*(1-t**6))))
        for j in range(nz): fs += [(j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i) for i in range(na)]
        malla('cerro', vs, fs, mat)
def giro_isla(x, y, G): return -math.atan2(x-G['cam'][0], y-G['cam'][1])  # un poco de cara a quien mira
def sol(c, f, desde, a=.05):
    l = D.lights.new('sol', 'SUN'); l.color = srgb(c)[:3]; l.energy = f; l.angle = a; o = D.objects.new(l.name, l); C.collection.objects.link(o); o.rotation_euler = (-Vector(desde)).to_track_quat('-Z', 'Y').to_euler(); return l
def cielo(k, P, alto, G):
    s = C.scene; w = D.worlds.new('c'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); m = M.__new__(M); m.m, m.t = w, t
    d = m.n('TexCoord').outputs['Generated']; z = m.n('SeparateXYZ', {0: d}).outputs[2]; ast, ax, az, ar, af = P['astro']
    ax, az = {'A1': (.13, .165), 'A2': (.25, .165), 'B1': (.24, .17), 'B2': (.1, .1)}[k]
    if alto: ax *= .55; az = az*.8
    P['ax_'] = ax; P['astro'] = (ast, ax, az, ar, af); v = Vector((ax, 1, az)).normalized(); ar *= .72
    ang = m.n('Math', {0: m.n('VectorMath', {0: d, 1: tuple(v)}, operation='DOT_PRODUCT').outputs['Value']}, operation='ARCCOSINE').outputs[0]
    nub = m.ruido(m.n('Mapping', {0: d, 'Scale': (1.6, 1.6, 9)}).outputs[0], 2.6, 8, .6, .6); col = m.rampa(m.mate('ADD', m.mate('MULTIPLY', z, .95), .5), P['cie'])
    fn = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', nub, .5), 2.6)}).outputs[0]; col = m.n('MixRGB', {0: m.mate('MULTIPLY', fn, .62), 1: col, 2: srgb(P['nie'][0])}).outputs[0]
    hal = m.mate('POWER', m.n('Clamp', {0: m.mate('SUBTRACT', 1, m.mate('DIVIDE', ang, ar*{'A1': 8, 'A2': 4.2, 'B1': 8, 'B2': 4.5}[k]))}).outputs[0], 2.4); col = m.n('MixRGB', {0: m.mate('MULTIPLY', hal, .85 if k in ('A1', 'B1') else .6), 1: col, 2: srgb(ast)}).outputs[0]
    dis = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', ar, ang), 260)}).outputs[0]
    if k == 'A2': lunar = m.ruido(d, 16, 6, .4); tint = m.rampa(lunar, [(.38, '#e6bf86'), (.55, '#ffeec2'), (.7, '#fffbe8')]); est = m.n('TexVoronoi', {'Vector': d, 'Scale': 95}).outputs[0]; col = m.n('MixRGB', {0: m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('SUBTRACT', .085, est), 14)}).outputs[0], 1: col, 2: (1, .95, .85, 1)}).outputs[0]
    else: tint = srgb(ast)
    m.n('OutputWorld', {0: m.n('MixShader', {0: dis, 1: m.n('Background', {0: col, 1: m.mate('MULTIPLY', P['cielof'], m.mate('SUBTRACT', 1, m.mate('MULTIPLY', m.n('LightPath').outputs['Is Diffuse Ray'], .38)))}).outputs[0], 2: m.n('Background', {0: tint, 1: af*.6 if k != 'A2' else 1.5}).outputs[0]}).outputs[0]})
def niebla(m, sh, P):
    c = m.n('CameraData').outputs['View Z Depth']; z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]; cc = m.mate('MAXIMUM', m.mate('SUBTRACT', c, 46), 0)
    d = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', cc, -P['nie'][1]*.42)}, operation='EXPONENT').outputs[0]); b = m.mate('MULTIPLY', m.n('Math', {0: m.mate('DIVIDE', z, -1.6)}, operation='EXPONENT').outputs[0], m.n('Clamp', {0: m.mate('DIVIDE', m.mate('SUBTRACT', c, 50), 50)}).outputs[0])
    f = m.n('Clamp', {0: m.mate('MAXIMUM', d, m.mate('MULTIPLY', b, .85))}).outputs[0]
    m.n('OutputMaterial', {0: m.n('MixShader', {0: f, 1: sh, 2: bruma(m, P)}).outputs[0]}); return m.m
def bruma(m, P): e = m.n('Emission', {0: srgb(P['nie'][0]), 1: P['cielof']}); e.name = 'bruma'; return e.outputs[0]
import base; base.nublar = niebla
def agua(P):
    m = M('agua'); g = m.n('NewGeometry').outputs['Position']; r = m.ruido(m.n('Mapping', {0: g, 'Scale': (.7, 2.2, 1)}).outputs[0], 1.7, 5, .4, .5); q = m.ruido(g, .16, 3)
    sh = bsdf(m, Base_Color=srgb(P['agua']), Roughness=.03, Metallic=.45, IOR=1.33, Specular_IOR_Level=1., Normal=m.bump(m.mate('MULTIPLY', r, q), .16, .09)); O.mesh.primitive_plane_add(size=500, location=(0, 180, 0)); C.object.name = 'agua_lago'; pon(niebla(m, sh, P))
def hacer(q, k, P, nieve):
    # el material de cada clave; en B1 la nieve se posa en lo que mira hacia arriba
    m = M(q); g = m.n('NewGeometry'); p = g.outputs['Position']; cont = {'BLEND': 1}
    def sale(col, posa=True, **a):
        if nieve and posa:
            nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; r = m.ruido(p, 2.6, 6); f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .72), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .5), .7)), 7)}).outputs[0]
            col = m.n('MixRGB', {0: f, 1: col, 2: srgb('#f3f8ff')}).outputs[0]
            if 'Metallic' in a: a['Metallic'] = m.mate('MULTIPLY', m.mate('SUBTRACT', 1, f), a['Metallic'])
        return niebla(m, bsdf(m, Base_Color=col, **a), P)
    if q.startswith('luz:'):
        # papel de ventana: más claro abajo y al centro, con manchas suaves
        r = m.ruido(p, 1.6, 3); col = m.rampa(r, [(.3, '#ff9a3c'), (.55, '#ffc068'), (.75, '#ffe0a4')]); em = m.n('Emission', {0: col, 1: 1.}); em.name = 'viva'; return niebla(m, em.outputs[0], P)
    if q.startswith('teja:'):
        c = q[5:]; r = m.ruido(m.n('Mapping', {0: p, 'Scale': (6, 6, 6)}).outputs[0], 1.4, 3); h = m.n('HueSaturation', {'Value': m.rampa(r, [(.3, .72), (.7, 1.25)]), 'Color': srgb(c)}).outputs[0]
        return sale(h, Roughness=.24, Coat_Weight=.7, Coat_Roughness=.06)
    if q in ('marmol', 'losa', 'cal'):
        r = m.ruido(m.n('Mapping', {0: p, 'Scale': (1, 1, 2)}).outputs[0], 2.2, 8, 1.6, .6); z = m.n('SeparateXYZ', {0: p}).outputs[2]; ve = m.rampa(r, [(.30, '#c9c2b4'), (.45, '#efe9dc'), (.7, '#fbf8f0')] if q != 'losa' else [(.3, '#b5aa98'), (.7, '#d9d0be')])
        hu = m.n('Clamp', {0: m.mate('ADD', m.mate('DIVIDE', z, .32), m.mate('MULTIPLY', r, .6))}).outputs[0]  # línea de humedad y musgo junto al agua
        return sale(m.n('MixRGB', {0: hu, 1: srgb('#6f7a5c' if k != 'B1' else '#7c8a96'), 2: ve}).outputs[0], Roughness=.42, Coat_Weight=.2, Subsurface_Weight=.08, Subsurface_Scale=.1)
    if q == 'oro': return sale(m.rampa(m.ruido(p, 5, 4), [(.3, '#c98a24'), (.55, '#f6c04a'), (.75, '#ffe39a')]), Metallic=.9, Roughness=.26)
    if q == 'verdeo': return sale(srgb('#12805a'), Roughness=.25, Coat_Weight=.6)
    if q == 'filo': return sale(srgb('#c88a2a'), Metallic=.7, Roughness=.35)
    if q == 'alero': return sale(srgb('#7a1c16'), False, Roughness=.6)
    if q == 'piedra':
        nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; r = m.ruido(p, 5, 7); f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .35), m.mate('SUBTRACT', r, .5)), 4)}).outputs[0]; return sale(m.n('MixRGB', {0: f, 1: m.rampa(r, [(.3, '#3f4238'), (.7, '#8d8a78')]), 2: srgb({'A1': '#5f9a3a', 'A2': '#31507a', 'B1': '#f2f7ff', 'B2': '#7c4a3a'}[k])}).outputs[0], Roughness=.85, Normal=m.bump(r, .6, .05))
    if q == 'farol': m2 = m.n('Emission', {0: m.rampa(m.n('LayerWeight', {0: .35}).outputs[1], [(.2, '#ffb04a'), (.7, '#ff5a22')]), 1: 1.5 if k in ('A1', 'B1') else 2.4}); return niebla(m, m2.outputs[0], P)
    if q == 'muralla':
        w = m.n('TexBrick', {'Vector': m.n('Mapping', {0: m.n('CombineXYZ', {0: m.mate('ADD', m.n('SeparateXYZ', {0: p}).outputs[0], m.n('SeparateXYZ', {0: p}).outputs[1]), 1: m.n('SeparateXYZ', {0: p}).outputs[2]}).outputs[0], 'Scale': (1, 1, 1)}).outputs[0], 'Color1': srgb('#e0a640'), 'Color2': srgb('#cf8e2c'), 'Mortar': srgb('#8a5a1c'), 'Scale': 3.4, 'Mortar Size': .018}); return sale(w.outputs[0], Roughness=.55, Normal=m.bump(w.outputs[0], .25, .02))
    if q == 'madera': return sale(m.rampa(m.ruido(m.n('Mapping', {0: p, 'Scale': (2, 2, 14)}).outputs[0], 2, 6), [(.3, '#4a2412'), (.7, '#8a5026')]), Roughness=.45, Coat_Weight=.4)
    if q == 'tarima': return sale(m.rampa(m.ruido(m.n('Mapping', {0: p, 'Scale': (9, 1, 1)}).outputs[0], 2, 6), [(.3, '#7a4420'), (.7, '#b87a3e')]), False, Roughness=.3, Coat_Weight=.5)
    if q.startswith('hoja:'): return sale(srgb(q[5:]), Roughness=.5, Subsurface_Weight=.3, Subsurface_Scale=.05, Emission_Color=srgb(q[5:]), Emission_Strength=.05)
    H = dict(laca=('#b51d18', .25, 1), viga=('#14716e', .4, .3), mensula=('#1c4f9c', .45, .2), campana=('#f0b840', .3, 0), jade=('#2f9d74', .15, 1), porce=('#f4f2ea', .15, 1), azulp=('#1f56a8', .15, 1), rojop=('#c32a1c', .15, 1), seda=('#c8141c', .42, .2), papel=('#fff4d8', .8, 0), tronco=('#5a3422', .85, 0), nenufar=('#2f8a4a', .35, .4), petalo=('#ffb0c8', .4, .2))[q]
    return sale(srgb(H[0]), q not in ('seda',), Roughness=H[1], Coat_Weight=H[2], Coat_Roughness=.08)
def puente(L, a, b, ea, eb, alto):
    # puente bajo de mármol de tres ojos, de isla a isla
    d = (b-a); l = d.length; u = d/l; lat = abs(u.x) > .5
    ra, rb = (1.95*ea, 1.95*eb) if lat else (1.65*ea, 1.65*eb); p, q = a+u*ra, b-u*rb; l = (q-p).length; v = Vector((-u.y, u.x)); w = .36; n = 48; e = (ea+eb)/2; Z = ZI*e; ojos = max(1, round(l/1.5)); al = .16+.05*l
    zt = lambda t: Z+al*math.sin(math.pi*t); pt = lambda t, s, z: ((p+(q-p)*t+v*s).x, (p+(q-p)*t+v*s).y, z)
    def zb(t):
        f = (t*ojos) % 1; m = abs(f-.5)/.40
        return -.4 if m >= 1 else (zt((math.floor(min(t*ojos, ojos-.001))+.5)/ojos)-.20)*math.sqrt(1-m*m)
    n = ojos*24; T = [i/n for i in range(n+1)]
    for s in (-w, w): L.malla('marmol', [pt(t, s, zt(t)) for t in T]+[pt(t, s, zb(min(t, .99999))) for t in T], [(i, i+1, n+2+i, n+1+i) for i in range(n)], False); L.tubo('marmol', [pt(t, s*1.06, zt(t)-.03) for t in T], .045, 6)
    L.malla('losa', [pt(t, s, zt(t)) for s in (-w, w) for t in T], [(i, n+1+i, n+2+i, i+1) for i in range(n)]); L.malla('marmol', [pt(t, s, zb(min(t, .99999))) for s in (-w, w) for t in T], [(i, i+1, n+2+i, n+1+i) for i in range(n)])
    m = max(2, round(l/.42))
    for s in (-w*.92, w*.92):
        for i in range(m): baranda(L, pt(i/m, s, zt(i/m)), pt((i+1)/m, s, zt((i+1)/m)), None, 1, .24*e)
def hojitas(L, cs, ps, R):
    por = {c: ([], []) for c in cs}
    for x, y, z, l, a, inc in ps:
        vs, fs = por[R.choice(cs)]; d = Vector((math.cos(a)*math.cos(inc), math.sin(a)*math.cos(inc), math.sin(inc))); la = d.cross(Vector((0, 0, 1))).normalized()*l*.22; q = Vector((x, y, z)); b = len(vs); vs += [tuple(q), tuple(q+d*l*.45+la), tuple(q+d*l), tuple(q+d*l*.45-la)]; fs.append((b, b+1, b+2, b+3))
    for c, (v, f) in por.items(): L.malla(c, v, f, False)
COPA = {'A1': ['hoja:#3f9a34', 'hoja:#79c048', 'hoja:#a9d85e', 'hoja:#256e30'], 'A2': ['hoja:#e87aa6', 'hoja:#ffb0cc', 'hoja:#c04a86', 'hoja:#ffd6e2'], 'B1': ['hoja:#1f5a4a', 'hoja:#eef6ff', 'hoja:#ffffff', 'hoja:#3a8068'], 'B2': ['hoja:#e8461c', 'hoja:#ff8a24', 'hoja:#c02818', 'hoja:#ffb63a']}
def arbolito(L, x, y, z, h, k, R):
    # árbol de jardín: tronco retorcido y copas en nubes
    g = R.choice((-1, 1)); tr = suave([(x, y, z-.05), (x+.10*g*h, y, z+.3*h), (x-.05*g*h, y+.03, z+.6*h), (x+.08*g*h, y, z+.95*h)], 6); L.tubo('tronco', [(*p, 1.2-.8*i/len(tr)) for i, p in enumerate(tr)], .045*h, 8); ps = []
    for dx, dz, r in ((0, 1.02, .34), (-.30*g, .78, .27), (.33*g, .70, .27), (.12*g, .52, .2), (-.14*g, 1.2, .2)):
        c = Vector((x+dx*h, y+R.uniform(-.08, .08)*h, z+dz*h)); L.tubo('tronco', [(x+.02*g*h, y, z+.45*h, 1), (*(c*.6+Vector((x, y, z+.5*h))*.4), .8), (*c, .4)], .02*h, 6)
        for _ in range(int(1500*r)): a, i = R.uniform(0, 6.28), math.asin(R.uniform(-.35, 1)); rr = r*h*R.uniform(.7, 1); ps.append((c.x+math.cos(a)*math.cos(i)*rr, c.y+math.sin(a)*math.cos(i)*rr, c.z+math.sin(i)*rr*.62, R.uniform(.09, .17)*h**.5, a+R.uniform(-.8, .8), i*.6+R.uniform(-.5, .3)))
    hojitas(L, COPA[k], ps, R)
def verde(L, i, x, y, es, k, P):
    R = random.Random(20+i); gi = giro_isla(x, y, ANCHO if C.scene and 0 else dict(cam=(0, -30, 0)))*.45
    with L.en(x, y, 0, gi, es):
        for dx, dy, h in {0: ((-1.42, .7, 1.25), (1.4, .85, 1.05)), 1: ((-1.62, 1.12, 1.5),), 2: ((1.72, 1.05, 1.45), (-1.7, 1.15, 1.3)), 3: ((-1.6, 1.15, 1.35), (1.62, 1.1, 1.5)), 4: ((-1.02, .15, 1.45), (1.1, .5, 1.3)), 5: ((1.62, 1.2, 1.4),)}[i]: arbolito(L, dx, dy, ZI, h, k, R)
        ps = []
        for s in (1, -1):  # matas en las esquinas de delante
            c = Vector((s*1.52, -.98 if i else -.75, ZI+.05))
            if i == 0: c.x = s*1.38
            for _ in range(130): a, q = R.uniform(0, 6.28), R.uniform(.1, 1.4); ps.append((c.x+R.gauss(0, .07), c.y+R.gauss(0, .07), c.z, R.uniform(.08, .2), a, q))
        hojitas(L, COPA['A1' if k == 'A1' else k], ps, R)
def adornos(L, k, P, alto, G):
    R = random.Random(9); cx, cy, cz = G['cam']
    libre = lambda x, y: all((x-a)**2+(y-b)**2 > (2.9*e)**2 for a, b, e in G['isl'])
    if k == 'A1':  # nenúfares y lotos, en corros
        for c in range(26 if not alto else 20):
            bx, by = (R.uniform(-17, 17), R.uniform(-8.5, 5)) if not alto else (R.uniform(-5.5, 5.5), R.uniform(-15, 14))
            if not libre(bx, by): continue
            for j in range(R.randint(3, 6)):
                x, y, r = bx+R.gauss(0, .5), by+R.gauss(0, .5), R.uniform(.12, .27); a0 = R.uniform(0, 6.28); n = 22; L.malla('nenufar', [(x, y, .03)]+[(x+r*math.cos(a0+.25+5.8*i/n), y+r*math.sin(a0+.25+5.8*i/n), .035+.012*math.sin(i*2)) for i in range(n+1)], [(0, i+1, i+2) for i in range(n)])
            if R.random() < .7:
                for q, (m, inc) in enumerate(((9, .35), (8, .8), (5, 1.25))):
                    for j in range(m):
                        a = 2*math.pi*j/m+q*.3; d = Vector((math.cos(a)*math.cos(inc), math.sin(a)*math.cos(inc), math.sin(inc))); la = Vector((-math.sin(a), math.cos(a), 0))*.045; o = Vector((bx, by, .06)); l = .19; L.malla('petalo', [tuple(o), tuple(o+d*l*.5+la), tuple(o+d*l+Vector((0, 0, .02))), tuple(o+d*l*.5-la)], [(0, 1, 2, 3)])
    if k in ('A2', 'B2'):
        for i in range(60 if not alto else 44):
            x, y = (R.uniform(-19, 19), R.uniform(-9, 26)) if not alto else (R.uniform(-7, 7), R.uniform(-16, 26))
            if libre(x, y): t = R.uniform(.10, .15); L.bola('farol', x, y, .13, t, (1, 1, .9)); L.giro('petalo', x, y, [(t*.8, .02), (t*1.7, .03), (t*1.9, .09)], 14)
def canas(P, alto, G):
    # bambú en primer plano a los lados, con hojas que cuelgan por arriba
    ca = [simple(c, P, .3, Coat_Weight=.5) for c in ('#2f8f3f', '#5aa83c', '#8cbf4a')]; ho = [simple(c, P, .5, .12, Subsurface_Weight=.4) for c in ('#2f9a3c', '#6fc248', '#b2dc5a', '#1c6e38')]; hs = []; cx, cy, cz = G['cam']; Rn = random.Random(12)
    for i in range(5 if not alto else 6):
        s = 1 if (i % 3 if alto else i) else -1; d = Rn.uniform(9, 13) if not alto else Rn.uniform(10.5, 14); bord = G['w']/2/G['F']; x = s*d*bord*Rn.uniform(.975, 1.05); r = Rn.uniform(.05, .085); inc = Rn.uniform(-.045, .0)*s; z = -.6; m = Rn.choice(ca); y = cy+d
        while z < cz+d*.4+1:
            h = Rn.uniform(.6, .8); cil(x+inc*z, y, z+h/2, r, h-.02, m, 'Z', .012); z += h
            if z > cz+.2 and Rn.random() < .8:
                a0 = Rn.uniform(0, 6.28); l = Rn.uniform(.5, 1.2); q = Vector((x+inc*z, y, z)); e = q+Vector((math.cos(a0)*l, math.sin(a0)*l, .3)); curva([tuple(q), tuple(e)], .011, m)
                for _ in range(15): t = Rn.uniform(.25, 1); w = q.lerp(e, t); hs.append((w.x, w.y, w.z, Rn.uniform(.3, .55), a0+Rn.uniform(-1.3, 1.3), Rn.uniform(-.9, .1)))
    random.seed(3); hojas(hs, ho)
def esquinas(L, k, P, alto, G):
    # rama en primer plano en las esquinas de arriba: ciruelo con farolillos (A2), pino nevado (B1), arce (B2)
    R = random.Random(31); cx, cy, cz = G['cam']; d = 11.; e = d/G['F']; X = lambda u: (u-.5)*G['w']*e; Zz = lambda v: cz-(v-G['hor'])*G['h']*e
    for lado, u0, v0, u1, v1, g in ((1, 1.04, .02, .80, .13, 1.), (-1, -.05, .10, .10, .055, .7)):
        if alto: u1, v1 = (.66, .075) if lado > 0 else (.16, .05); g *= .8
        a, b = Vector((X(u0), cy+d, Zz(v0))), Vector((X(u1), cy+d-.6, Zz(v1))); pts = suave([tuple(a), tuple(a.lerp(b, .35)+Vector((0, .1, .16))), tuple(a.lerp(b, .7)+Vector((0, 0, -.06))), tuple(b)], 8); L.tubo('tronco', [(*p, 1.3-1.0*i/len(pts)) for i, p in enumerate(pts)], .075*g, 10); ps = []; H = []
        for i in range(3, len(pts), 2):
            p = Vector(pts[i]); q = p+Vector((-lado*R.uniform(.1, .45), R.uniform(-.3, .3), R.uniform(-.38, .30)))*g; L.tubo('tronco', [(*p, 1), (*(p.lerp(q, .5)+Vector((0, 0, .05))), .7), (*q, .3)], .024*g, 6)
            for t in range(16 if k == 'A2' else 34):
                w = p.lerp(q, R.uniform(.2, 1.1))+Vector((R.gauss(0, .07), R.gauss(0, .07), R.gauss(0, .05)))*g
                if k == 'A2':
                    a0 = R.uniform(0, 6.28); nr = Vector((R.uniform(-.6, .6), -1, R.uniform(-.5, .6))).normalized(); t1 = nr.cross(Vector((0, 0, 1))).normalized(); t2 = nr.cross(t1); f = R.uniform(.035, .055); c = R.choice(COPA['A2'])
                    for j in range(5): an = a0+j*1.2566; dd = t1*math.cos(an)+t2*math.sin(an); la = t1*math.cos(an+1.57)+t2*math.sin(an+1.57); L.malla(c, [tuple(w), tuple(w+dd*f*.7+la*f*.5), tuple(w+dd*f*1.25+nr*f*.2), tuple(w+dd*f*.7-la*f*.5)], [(0, 1, 2, 3)], False)
                    L.bola('oro', *(w+nr*.012), .011, n=6)
                elif k == 'B1': [ps.append((*w, R.uniform(.10, .19), R.uniform(0, 6.28), R.uniform(-.2, 1.2))) for _ in range(9)]
                else: [ps.append((*w, R.uniform(.09, .17), R.uniform(0, 6.28), R.uniform(-1.3, .3))) for _ in range(3)]
            if k == 'B1': [H.append((q.x+R.uniform(-.15, .15), q.y, q.z+R.uniform(.05, .10), R.uniform(.05, .11), (1.6, 1.3, .5))) for _ in range(5)]
        if ps: hojitas(L, COPA[k] if k == 'B2' else ['hoja:#1f5a4a', 'hoja:#3a8068', 'hoja:#123e38'], ps, R)
        for x, y, z, r_, sc in H: L.bola('hoja:#ffffff', x, y, z, r_, sc, 10)
        if k == 'A2' and lado > 0:
            for i, lar in ((9, .5), (17, .28)): p = pts[i]; L.caja('madera', p[0], p[1], p[2]-lar, .008, .008, lar); farol_grande(L, p[0], p[1], p[2]-lar-.17, .19)
def farol_grande(L, x, y, z, r):
    L.bola('farol', x, y, z, r, (1, 1, .84), 32)
    for j in range(14): a = 2*math.pi*j/14; L.tubo('laca', [(x+r*1.01*math.sin(t)*math.cos(a), y+r*1.01*math.sin(t)*math.sin(a), z+r*.85*math.cos(t)) for t in [.35+2.44*i/12 for i in range(13)]], .004, 5)
    for s_ in (-1, 1): L.cil('oro', x, y, z+s_*r*.8-.016, r*.48, .032, 20)
    L.tubo('laca', [(x, y, z-r*.85, 1), (x, y, z-r*1.15, 1.6), (x, y, z-r*2.0, 2.2)], .016, 8)
if __name__ == '__main__':
    os.makedirs(ARG[0], exist_ok=True)
    for p in ARG[1:]: lago(p)
