# Planos de cine en 3D real (Blender/Cycles) con los modelos de la propia web: la torre de palabras, el telón del teatro y la puerta imperial.
# Uso: WEB=/ruta/web/al/día python cine3d.py PLANO SALIDA [--de=0] [--a=N] [--paso=1] [--px=1080] [--m=12]     PLANO = torre | teatro | puerta | letras | islas | lago | feria | mundos (--mundo=red|green|blue|yellow)   (30 fps)
# Necesita: pip install bpy fonttools brotli numpy pillow. WEB = copia de origin/main (usa sus scripts/*-arte y public/).
import sys, os, math, random, json, time
WEB = os.environ['WEB']; PLANO, FOTOS = sys.argv[1:3]; OP = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[3:]); PI = math.pi
os.makedirs(FOTOS, exist_ok=True); TMP = os.path.join(FOTOS, '..', 'piezas'); os.makedirs(TMP, exist_ok=True); sys.argv = [sys.argv[0], TMP]
PX = int(OP.get('px', 1080)); MU = int(OP.get('m', 12)); DUR = dict(torre=210, teatro=105, puerta=165, lago=192, feria=112, mundos=18, islas=116, letras=116)[PLANO]
lim = lambda x, a=0., b=1.: min(b, max(a, x)); mezcla = lambda a, b, k: a+(b-a)*k; tr = lambda t, a, b: lim((t-a)/(b-a)); suave = lambda x: x*x*(3-2*x)
def io(x): x = lim(x); return 4*x**3 if x < .5 else 1-(-2*x+2)**3/2
def curva(K, t):  # puntos (segundo, valor…) unidos con Hermite: la cámara nunca se para en seco
    n = len(K); i = max(0, min(n-2, sum(1 for k in K if k[0] <= t)-1)); a, b = K[i], K[i+1]; h = b[0]-a[0]; u = lim((t-a[0])/h); out = []
    for c in range(1, len(a)):
        m = lambda j: 0 if j in (0, n-1) else (K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0])
        out.append((2*u**3-3*u*u+1)*a[c]+(u**3-2*u*u+u)*h*m(i)+(-2*u**3+3*u*u)*b[c]+(u**3-u*u)*h*m(i+1))
    return out
import bpy
from mathutils import Vector, Matrix
def fuentes():
    from fontTools.ttLib import TTFont
    r = {}
    for k, p in dict(es='fuentes', zh='theme/impresion/pincel.woff2').items():
        s = f'{TMP}/{k}.ttf'; q = f'{WEB}/public/{p}'
        if k == 'es': q = next(os.path.join(q, f) for f in sorted(os.listdir(q)) if 'inzel' in f and f.endswith('.woff2'))
        if not os.path.exists(s): f = TTFont(q); f.flavor = None; f.save(s)
        r[k] = s
    return r
def camara(lente, f=None):
    s = bpy.context.scene; c = bpy.data.cameras.new('cine'); c.lens = lente; c.clip_end = 400; o = bpy.data.objects.new('cine', c); s.collection.objects.link(o); s.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f
    def pon(loc, hacia, rueda=0, foco=None):
        o.location = loc; o.rotation_euler = ((Vector(hacia)-Vector(loc)).to_track_quat('-Z', 'Y') @ Matrix.Rotation(rueda, 3, 'Z').to_quaternion()).to_euler()
        if f: c.dof.focus_distance = foco or (Vector(hacia)-Vector(loc)).length
    pon.c = c; return pon
def cielo(abajo, medio, arriba, fuerza=1.):
    w = bpy.data.worlds.new('cielo'); bpy.context.scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; n.clear(); g = n.new('ShaderNodeTexCoord'); x = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); b = n.new('ShaderNodeBackground'); o = n.new('ShaderNodeOutputWorld')
    l.new(g.outputs['Generated'], x.inputs[0]); h = n.new('ShaderNodeMath'); h.operation = 'MULTIPLY_ADD'; h.inputs[1].default_value = .5; h.inputs[2].default_value = .5; l.new(x.outputs[2], h.inputs[0]); l.new(h.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs[0]); l.new(b.outputs[0], o.inputs[0]); e = r.color_ramp.elements
    lin = lambda h: tuple((int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5))+(1,)
    e[0].position = .34; e[0].color = lin(abajo); e[1].position = .72; e[1].color = lin(arriba); m = e.new(.50); m.color = lin(medio); b.inputs[1].default_value = fuerza
def rueda(anima, exp=.4, look='AgX - Punchy'):
    s = bpy.context.scene; s.render.resolution_x = PX; s.render.resolution_y = PX*16//9; s.render.resolution_percentage = 100; s.render.film_transparent = False; s.cycles.samples = MU; s.cycles.max_bounces = 4; s.cycles.adaptive_threshold = .06; s.cycles.denoising_quality = 'BALANCED'; s.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    s.render.threads_mode = 'FIXED'; s.render.threads = int(OP.get('hilos', os.cpu_count())); s.render.use_persistent_data = True; s.view_settings.look = look; s.view_settings.exposure = exp; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95; s.render.image_settings.color_mode = 'RGB'; s.render.use_motion_blur = False
    for f in range(int(OP.get('de', 0)), int(OP.get('a', DUR)), int(OP.get('paso', 1))):
        d = f'{FOTOS}/f_{f:03d}.jpg'
        if os.path.exists(d): continue
        t0 = time.time(); anima(f/30); s.render.filepath = d; bpy.ops.render.render(write_still=True); print('FOTO', f, round(time.time()-t0, 1), flush=True)

MIO = {k: v for k, v in globals().items() if callable(v) and k in 'lim tr mezcla suave io curva camara cielo rueda fuentes'.split()}  # los módulos de arte traen funciones con el mismo nombre
if PLANO == 'torre':
    LISTA = [('gato', 'gato', '猫'), ('guitarra', 'guitarra', '吉他'), ('paella', 'paella', '海鲜饭'), ('avion', 'avión', '飞机'), ('elefante', 'elefante', '大象'), ('camara', 'cámara', '相机'), ('manzana', 'manzana', '苹果'), ('reloj', 'reloj', '钟'), ('regalo', 'regalo', '礼物'), ('coche', 'coche', '汽车'), ('loro', 'loro', '鹦鹉'), ('libro', 'libro', '书'), ('abuela', 'abuela', '奶奶'), ('piano', 'piano', '钢琴'), ('sandia', 'sandía', '西瓜'), ('mariposa', 'mariposa', '蝴蝶')]
    sys.path[:0] = [f'{WEB}/scripts/palabras-arte', f'{WEB}/scripts/unidades-arte']
    import palabras as W, base as B, tesoros as T_
    from base import *; globals().update(MIO)
    for n, *_ in LISTA:
        p = f'{TMP}/{n}.blend'
        if os.path.exists(p): continue
        W.ARG = [TMP]; W.OP = {}; eje, a0 = W.monta(n); eje.rotation_euler = (0, 0, 0); eje.name = 'EJE_'+n
        bpy.data.libraries.write(p, {eje, *[o for o in bpy.data.objects if o.parent]}, fake_user=False); print('PIEZA', n, flush=True)
    nueva(); s = bpy.context.scene; ft = fuentes(); fe, fz = bpy.data.fonts.load(ft['es']), bpy.data.fonts.load(os.environ.get('LETRA_ZH', '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'))
    l = oro(); laca = liso('#7d0b14', .16); tinta = liso('#0c1420', .1)
    def letrero(t, f, tam, mat, x, y, z, padre):
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.font = f; c.size = tam; c.extrude = .03 if f == fe else .008; c.bevel_depth = .008 if f == fe else 0; c.align_x = 'CENTER'; c.align_y = 'CENTER'; o = bpy.data.objects.new('t', c); s.collection.objects.link(o); c.materials.append(mat); o.location = (x, y, z); o.rotation_euler = (PI/2, 0, 0); o.parent = padre; return o
    N, PASO, ALTO, RAD = len(LISTA), math.radians(47), 1.62, 4.3; EJES = []
    def malla(f):
        a = set(bpy.data.objects); f(); return [o for o in bpy.data.objects if o not in a]
    for i, (n, es, zh) in enumerate(LISTA):
        with bpy.data.libraries.load(f'{TMP}/{n}.blend') as (de, a): a.objects = list(de.objects)
        ps = [o for o in a.objects if o]; [s.collection.objects.link(o) for o in ps]; eje = next(o for o in ps if o.name.startswith('EJE_'))
        nudo = bpy.data.objects.new('nudo', None); s.collection.objects.link(nudo); an = i*PASO; z = i*ALTO
        g = malla(lambda: (cil(0, 0, -.18, 1.5, .3, laca, 'Z', .06), toro(0, 0, -.04, 1.5, .07, l, (0, 0, 0)), toro(0, 0, -.32, 1.44, .05, l, (0, 0, 0)), cil(0, 0, -.02, 1.36, .05, jade('#0c5a3c', '#1f8a5c', '#5cc496'), 'Z', .02), caja(0, -1.56, -.52, 2.7, .12, 1.0, l, .06), caja(0, -1.62, -.52, 2.52, .08, .84, tinta, .03)))
        for o in g: o.parent = nudo
        letrero(es, fe, .54 if len(es) < 7 else .42, l, 0, -1.68, -.32, nudo); letrero(zh, fz, .38, emite('#fff0cf', 1.1), 0, -1.69, -.77, nudo)
        gi = bpy.data.objects.new('gi', None); s.collection.objects.link(gi); gi.parent = nudo; gi.location = (0, 0, 1.12); k = .74; gi.scale = (k,)*3; eje.parent = gi
        nudo.location = (RAD*math.sin(an), -RAD*math.cos(an), z); nudo.rotation_euler = (0, 0, an); EJES.append((gi, i, math.radians(W.FRENTE.get(n, T_.GIRO0.get(n, -14)))))
    moldes = {}
    def bola(x, y, z, k, mat, sc=(1, 1, 1)):  # todas las bolas comparten malla: con bpy.ops tardaba minutos
        if mat.name not in moldes:
            import bmesh; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=1); me = bpy.data.meshes.new('bola'); bm.to_mesh(me); bm.free(); [setattr(q, 'use_smooth', True) for q in me.polygons]; me.materials.append(mat); moldes[mat.name] = me
        o = bpy.data.objects.new('bola', moldes[mat.name]); s.collection.objects.link(o); o.location = (x, y, z); o.scale = tuple(k*q for q in sc); return o
    H = N*ALTO; cil(0, 0, H/2-1, .56, H+3, laca, 'Z', .05)  # el bastón del Rey Mono hace de eje
    for z0, z1 in ((H-.6, H+3.2), (-5.4, -2.2)): cil(0, 0, (z0+z1)/2, .70, z1-z0, l, 'Z', .12); [toro(0, 0, z, .74, .13, l, (0, 0, 0)) for z in (z0+.1, z0+.5, z1-.5, z1-.15)]
    for i in range(int(H/1.62)+5): toro(0, 0, -5+i*1.62, .57, .06, l, (0, 0, 0)) if -5+i*1.62 < H-1 else None
    for i in range(110):  # la barandilla de oro que sube con la escalera
        a = i*PASO/4.4; z = i*ALTO/4.4-.3; bola(2.55*math.sin(a), -2.55*math.cos(a), z-.1, .085, l)
    random.seed(4); nube = liso('#fff0dc', .9)
    for i in range(64):
        a = random.random()*2*PI; al = i > 42; r = (17+random.random()*10) if al else 6+random.random()*18; z = (random.random()*30) if al else -5.6+random.random()*1.2
        for j in range(7): k = (1.5-.17*j)*(.8+random.random()*.5); bola(r*math.sin(a)+(random.random()-.5)*5.5, -r*math.cos(a)+(random.random()-.5)*2.5, z+random.random()*.7, k, nube, (1.25, 1.1, .72))
    cielo('#e8895a', '#ffc36a', '#2f63c4', 1.25)
    luz('SUN', (6, -8, 12), 4.2, '#ffd9a0', .06, (0, 0, 0)); luz('SUN', (-9, 5, 6), 1.5, '#7aa4ff', .1, (0, 0, 0))
    lam = luz('AREA', (0, -10, 5), 700, '#fff0d6', 5, (0, 0, 0)); cam = camara(30, 1.1)
    VIS, T0, T1 = 7, .45, 4.75  # la cámara se detiene un instante ante cada una de las siete primeras palabras y luego se aleja para enseñar la torre entera
    def anima(t):
        v = VIS*tr(t, T0, T1); f = v-math.floor(v); v = math.floor(v)+mezcla(f, f*f*f*(f*(6*f-15)+10), .8); q = io(tr(t, 4.55, 6.75)); q0 = io(tr(t, -.5, .6))
        d = 10.9+16.5*q+3*(1-q0); z = mezcla(v*ALTO+1.5, 15.5, q); a = (v+2.1*suave(tr(t, 4.4, 7.2)))*PASO; zh = mezcla(v*ALTO+.62, 11.9, q); r = RAD*(1-q)*.75
        c = Vector((d*math.sin(a), -d*math.cos(a), z)); m = Vector((r*math.sin(a), -r*math.cos(a), zh)); cam(c, m, math.radians(4)*math.sin(t*1.1)*(1-q), mezcla(d-RAD-.1, d-RAD*.6, q))
        cam.c.dof.aperture_fstop = 1.5+q*14; cam.c.lens = 27; lam.location = c+Vector((1.5*math.cos(a)-1, 0, 4)); lam.rotation_euler = (m-lam.location).to_track_quat('-Z', 'Y').to_euler(); lam.data.energy = 700+2600*q
        for g, i, a0 in EJES: g.rotation_euler = (0, 0, a0+.95*(t-(T0+(i+.0)*(T1-T0)/VIS))); g.location.z = 1.12+.10*math.sin(t*3+i)
    rueda(anima, .55)
elif PLANO == 'letras':  # el valle del eco al amanecer: letras colosales de jade y oro sobre picos de roca; la cámara vuela entre ellas hasta la X, que se enciende y suelta sus sílabas
    f_ = f'{WEB}/scripts/valle-arte/valle.py'; sys.argv = [f_, 'x', '9', '16', '1', 'movil']; N_ = {'__file__': f_, '__name__': 'valle'}; src = open(f_).read()
    for a, b in (('#ffd9a8', '#ffb03a'), ('#f6c49a', '#ff6f4a'), ('#d6b49a', '#e0468c'), ('#7fa3a4', '#7a3fc4'), ('#2c6470', '#2440b0'), ('#0d3040', '#0a1258'), ('#5d7f8a', '#8a3fb0'), ('#ffd9b0', '#ff9a5a'), ('#2b5a6b', '#33339a'), ('#5f8b8d', '#8a45b4'), ('#d2a184', '#ff7060'), ('#ffd7a0', '#ffb648'), ('#0c2117', '#c01f66'), ('#2f5230', '#ff8fc0'), ('#4c6b34', '#4fa032'), ('#16301f', '#1c5a2a')): src = src.replace(a, b)  # atardecer de fantasía y cerezos en flor
    exec(compile(src, f_, 'exec'), N_); s = bpy.context.scene
    from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
    D_, M_, srgb, pr_, nieb = bpy.data, N_['mate'], N_['srgb'], N_['pr'], N_['niebla']; FU = {}
    for n, w in (('cinzel', 900), ('source-serif-4', 800)):
        F = TTFont(f'{WEB}/public/fuentes/{n}.woff2'); F.flavor = None
        if 'fvar' in F: F = instancer.instantiateVariableFont(F, {a.axisTag: (min(w, a.maxValue) if a.axisTag == 'wght' else a.defaultValue) for a in F['fvar'].axes}, overlap=instancer.OverlapMode.REMOVE)  # sin esto las letras de varios trazos salen rotas (pip install skia-pathops)
        F.save(f'{TMP}/{n}.ttf'); FU[n] = D_.fonts.load(f'{TMP}/{n}.ttf')
    oro = M_('oroC', lambda m: nieb(m, pr_(m, Base_Color=srgb('#f5b13a'), Metallic=1, Roughness=m.mapa(m.ruido(1.2, 5), .3, .7, .16, .34), Emission_Color=srgb('#ffa01a'), Emission_Strength=.34), .35))
    piedra = M_('piedra', lambda m: nieb(m, pr_(m, Base_Color=m.rampa(m.ruido(.9, 7), [(.3, '#0a3b33'), (.7, '#1f6e5c')]), Roughness=.3, Coat_Weight=.5), .5))
    def cara(n, a, b, luz_):  # laca o jade con vetas de oro (kintsugi) que se encienden con la letra
        def f(m):
            q = m.n('TexCoord').outputs['Object']; ru = m.n('TexNoise', i={0: q, 'Scale': 1.1, 'Detail': 6}).outputs[1]; q2 = m.n('VectorMath', operation='ADD', i={0: q, 1: m.n('VectorMath', operation='SCALE', i={0: ru, 'Scale': .9}).outputs[0]}).outputs[0]
            d = m.n('TexVoronoi', feature='DISTANCE_TO_EDGE', i={'Vector': q2, 'Scale': .62}).outputs['Distance']; ve = m.mapa(d, .012, .03, 1, 0, True); ha = m.mapa(d, .0, .22, 1, 0, True)
            base = pr_(m, Base_Color=m.mix(m.mapa(m.ruido(1.1, 8, (1, 1, .5), 1.2), .42, .66), a, b), Roughness=.12, Coat_Weight=1, Emission_Color=m.mix(m.ma('POWER', ha, 2.5), srgb(luz_), '#ffb030'), Emission_Strength=.2); base_n = next(x for x in m.t.nodes if x.type == 'BSDF_PRINCIPLED'); base_n.name = 'cuerpo'
            g = m.n('BsdfPrincipled', i={'Base Color': srgb('#ffc040'), 'Metallic': 1, 'Roughness': .18, 'Emission Color': srgb('#ffa51a'), 'Emission Strength': 1.1}).outputs[0]
            return nieb(m, m.n('MixShader', i={0: ve, 1: base, 2: g}).outputs[0], .3)
        return M_(n, f)
    pba = lambda mt: mt.node_tree.nodes['cuerpo'].inputs['Emission Strength']
    def nudo(p): o = D_.objects.new('nudo', None); s.collection.objects.link(o); o.location = p; return o
    def letra(c, fu, tam, padre, mt, base='BOTTOM_BASELINE'):
        for q, (off, ext, bis, m_) in enumerate(((.012, .10, .02, oro), (-.012, .122, .01, mt))):
            t = D_.curves.new('t', 'FONT'); t.body = c; t.font = FU[fu]; t.size = tam; t.offset = off*tam; t.extrude = ext*tam; t.bevel_depth = bis*tam; t.bevel_resolution = 4; t.resolution_u = 24; t.align_x = 'CENTER'; t.align_y = base; t.materials.append(m_); o = D_.objects.new('t', t); s.collection.objects.link(o); o.parent = padre; o.rotation_euler = (PI/2, 0, 0)
    def pico(x, y, r, h, sd):  # aguja del valle con la cima cortada y un pedestal de jade y oro
        a = set(D_.objects); N_['aguja'](x-r*.5*math.sin(sd*3), y, r, h+6, sd, det=.8, arb=.45); nv = [o for o in D_.objects if o not in a]
        for o in nv:
            if o.data in N_['PINOS']:
                if o.location.z > h-1.2: D_.objects.remove(o)
            else:
                for v in o.data.vertices:
                    if v.co.z > h: v.co.z = h
        R = r*.86
        for z, rr, al, mt in ((h+.12, R, .5, piedra), (h+.5, R*.86, .42, piedra)): bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=rr, depth=al, location=(x, y, z)); o = bpy.context.object; o.data.materials.append(mt); b = o.modifiers.new('b', 'BEVEL'); b.width = .08; b.segments = 3
        for z, rr in ((h+.36, R), (h+.7, R*.86)): bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=.075, major_segments=128, minor_segments=16, location=(x, y, z)); o = bpy.context.object; o.data.materials.append(oro); bpy.ops.object.shade_smooth()
        return h+.72
    ROJ, JAD = ('#a00614', '#5a020a', '#ff1408'), ('#04604a', '#02352c', '#0affa0'); LE = []
    for c, x, y, r, h, al, sd, col, T0 in (('R', -4.1, 14, 3., 8.6, 6.2, 21, ROJ, .05), ('E', 4.3, 25, 3.1, 9.4, 6.2, 22, JAD, .55), ('V', -4.4, 36, 3.2, 10, 6.4, 23, JAD, 1.0), ('W', 4.9, 47.5, 3.6, 10.2, 6.2, 24, ROJ, 1.45), ('X', .3, 101, 5.2, 14.5, 9., 25, ROJ, 2.3)):
        z = pico(x, y, r, h, sd); mt = cara('cara'+c, *col); nu = nudo((x, y, z)); letra(c, 'source-serif-4', al/.67, nu, mt); LE.append((nu, z, al, T0, pba(mt)))
    X = Vector((.3, 101, LE[-1][1]+4.5)); AR = []
    for R, g in ((7.3, .26), (6.75, .09)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=g, major_segments=200, minor_segments=24, location=X+Vector((0, 1.6, 0)), rotation=(PI/2, 0, 0)); o = bpy.context.object; o.data.materials.append(oro); bpy.ops.object.shade_smooth(); AR.append(o)
    for i in range(24):  # cuentas de jade entre los dos aros de la puerta de luna
        a = i/24*2*PI; bpy.ops.mesh.primitive_uv_sphere_add(radius=.2, segments=20, ring_count=12, location=X+Vector((7.02*math.cos(a), 1.35, 7.02*math.sin(a)))); o = bpy.context.object; o.data.materials.append(piedra); bpy.ops.object.shade_smooth()
    def energia(m):  # remolino de oro líquido: ruido en coordenadas polares que gira
        q = m.n('SeparateXYZ', i={0: m.n('TexCoord').outputs['Object']}); x_, y_ = q.outputs[0], q.outputs[1]; ra = m.ma('SQRT', m.ma('ADD', m.ma('MULTIPLY', x_, x_), m.ma('MULTIPLY', y_, y_)))
        gi = m.n('Value'); gi.name = 'giro'; al_ = m.n('Value'); al_.name = 'alfa'; an_ = m.ma('ADD', m.ma('MULTIPLY', m.ma('LOGARITHM', m.ma('ADD', ra, .25), 2.718), 2.1), gi.outputs[0])
        cx = m.ma('SUBTRACT', m.ma('MULTIPLY', x_, m.ma('COSINE', an_)), m.ma('MULTIPLY', y_, m.ma('SINE', an_))); cy = m.ma('ADD', m.ma('MULTIPLY', x_, m.ma('SINE', an_)), m.ma('MULTIPLY', y_, m.ma('COSINE', an_)))
        f = m.ruido(.62, 8, (1, 1, 1), .9, .6, m.n('CombineXYZ', i={0: cx, 1: cy, 2: 0}).outputs[0]); hu = m.mapa(f, .40, .68, suave=True); bo = m.mapa(ra, 4.6, 6.6, 0, 1, True); ce = m.mapa(ra, 0, 3.2, 1, 0, True); k = m.ma('MINIMUM', m.ma('ADD', m.ma('ADD', hu, m.ma('MULTIPLY', bo, .7)), m.ma('MULTIPLY', ce, .55)), 1.4)
        col = m.rampa(k, [(0, '#2a0504'), (.35, '#a3260a'), (.75, '#ff8a10'), (1, '#ffc850')]); em = m.n('Emission', i={0: col, 1: m.ma('ADD', .4, m.ma('MULTIPLY', k, 1.5))}).outputs[0]
        return m.n('MixShader', i={0: m.ma('MULTIPLY', al_.outputs[0], m.mapa(k, 0, .35, .72, 1)), 1: m.n('BsdfTransparent').outputs[0], 2: em}).outputs[0]
    me_ = M_('energia', energia); bpy.ops.mesh.primitive_circle_add(vertices=160, radius=6.72, fill_type='NGON', location=X+Vector((0, 1.7, 0)), rotation=(PI/2, 0, 0)); po = bpy.context.object; po.data.materials.append(me_); GI, AL = me_.node_tree.nodes['giro'].outputs[0], me_.node_tree.nodes['alfa'].outputs[0]
    cor = nudo(X+Vector((0, 1.2, 0)))  # corona de rayos de oro que gira alrededor de la puerta
    for i in range(16):
        a = i/16*2*PI; L_ = 1.5 if i % 2 else .85; o = N_['malla']('rayo', [(-.2, 0, 0), (.2, 0, 0), (0, 0, L_), (0, -.16, .1)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], oro, False); o.parent = cor; o.location = (7.62*math.sin(a), 0, 7.62*math.cos(a)); o.rotation_euler = (0, a, 0)
    SI = []; vocal = cara('vocal', '#00a06a', '#006a48', '#00ff98'); solo = M_('oroM', lambda m: nieb(m, pr_(m, Base_Color=srgb('#ffb52e'), Metallic=1, Roughness=.2, Emission_Color=srgb('#ff9a10'), Emission_Strength=.6), .2))
    for j, c in enumerate(('xa', 'xe', 'xi', 'xo', 'xu')):
        nu = nudo((0, 0, 0)); par = []
        for h_, (q, mt) in enumerate(zip(c, (solo, vocal))): a = set(D_.objects); letra(q, 'source-serif-4', 3.35, nu, mt, 'CENTER'); par.append([o for o in D_.objects if o not in a])
        bpy.context.view_layer.update(); w0, w1 = [max(o.dimensions.x for o in g) for g in par]
        for o in par[0]: o.location.x = -w1/2-.03
        for o in par[1]: o.location.x = w0/2+.03
        f = j if j < 3 else j-3; SI.append((nu, Vector((.3+(f-1)*4.2 if j < 3 else .3+(f-.5)*4.4, 90, 12.0-(.35 if j == 1 else 0) if j < 3 else 8.9)), 2.5+j*.12, pba(vocal)))
    def agua(m):
        q = m.n('SeparateXYZ', i={0: m.n('NewGeometry').outputs['Position']}); d = m.n('Value'); d.name = 'cae'; v = m.n('CombineXYZ', i={0: m.ma('MULTIPLY', q.outputs[0], 3.2), 1: 0, 2: m.ma('ADD', m.ma('MULTIPLY', q.outputs[2], .22), d.outputs[0])}).outputs[0]
        k = m.mapa(m.ruido(1.3, 6, (1, 1, 1), .3, .6, v), .36, .62, suave=True); u = m.n('SeparateXYZ', i={0: m.n('TexCoord').outputs['UV']}).outputs[0]; bo = m.ma('MULTIPLY', m.mapa(u, 0, .22, 0, 1, True), m.mapa(u, .78, 1, 1, 0, True))
        sh = m.n('MixShader', i={0: .45, 1: pr_(m, Base_Color=srgb('#eaf6ff'), Roughness=.25), 2: m.n('Emission', i={0: srgb('#9fd8ff'), 1: .9}).outputs[0]}).outputs[0]
        return nieb(m, m.n('MixShader', i={0: m.ma('MULTIPLY', bo, m.ma('ADD', .25, m.ma('MULTIPLY', k, .75))), 1: m.n('BsdfTransparent').outputs[0], 2: sh}).outputs[0], .5)
    ag = M_('agua', agua); CAE = ag.node_tree.nodes['cae'].outputs[0]
    def cascada(x, y, z, an, fondo=1.6):
        V, FA = [], []; n = 40
        for j in range(n+1):
            t = j/n; sal_ = fondo*(1-math.exp(-t*7)); zz = z-(z+3)*t**1.25
            for i in range(9): u = i/8-.5; V.append((x+u*an*(1+.5*t), y-sal_-.35*math.cos(u*PI), zz))
        FA = [(j*9+i, j*9+i+1, (j+1)*9+i+1, (j+1)*9+i) for j in range(n) for i in range(8)]; o = N_['malla']('agua', V, FA, ag); uv = o.data.uv_layers.new(name='uv')
        for lo_ in o.data.loops: uv.data[lo_.index].uv = ((lo_.vertex_index % 9)/8, 0)
    for x, y, r_, h in ((-4.1, 14, 3., 8.6), (4.3, 25, 3.1, 9.4), (-4.4, 36, 3.2, 10), (4.9, 47.5, 3.6, 10.2)): cascada(x-.9, y-r_*.8, h+.1, 1.5)
    cascada(-4.6, 97.6, 14.4, 1.9); cascada(5.2, 97.6, 14.4, 1.9)
    random.seed(12); fa_ = M_('farol', lambda m: nieb(m, m.n('MixShader', i={0: .8, 1: pr_(m, Base_Color=srgb('#ff5a14'), Roughness=.6), 2: m.n('Emission', i={0: m.rampa(m.n('SeparateXYZ', i={0: m.n('TexCoord').outputs['Generated']}).outputs[2], [(0, '#ffd060'), (.5, '#ff7a18'), (1, '#d8320c')]), 1: 2.6}).outputs[0]}).outputs[0], .25))
    me_f = N_['giro_'] if 'giro_' in N_ else None; P_ = [(.02, -.55), (.34, -.5), (.44, -.1), (.5, .3), (.38, .62), (.02, .72)]; V = [(a*math.cos(i/20*2*PI), a*math.sin(i/20*2*PI), z) for a, z in P_ for i in range(20)]; of_ = N_['malla']('farol', V, [(j*20+i, j*20+(i+1) % 20, (j+1)*20+(i+1) % 20, (j+1)*20+i) for j in range(5) for i in range(20)], fa_); of_.hide_render = True; FR = []
    for i in range(130):
        y = random.uniform(8, 135); x = random.choice((-1, 1))*(random.uniform(8, 9+y*.2) if y < 58 else random.uniform(9.5, 12+y*.14)); o = D_.objects.new('farol', of_.data); s.collection.objects.link(o); FR.append((o, Vector((x, y, random.uniform(5, 15+y*.16))), random.uniform(.55, 1.25), random.uniform(0, 6)))
    pe_ = M_('petalo', lambda m: m.n('MixShader', i={0: .45, 1: pr_(m, Base_Color=srgb('#ff7ab4'), Roughness=.6), 2: m.n('Emission', i={0: srgb('#ff8cc0'), 1: .9}).outputs[0]}).outputs[0]); op_ = N_['malla']('petalo', [(0, -.5, 0), (.3, -.1, .08), (.2, .4, 0), (0, .28, -.05), (-.2, .4, 0), (-.3, -.1, .08)], [(0, 1, 3), (1, 2, 3), (0, 3, 5), (5, 3, 4)], pe_); op_.hide_render = True; PE = []
    for i in range(700): o = D_.objects.new('petalo', op_.data); s.collection.objects.link(o); PE.append((o, Vector((random.uniform(-9, 9), random.uniform(-6, 92), random.uniform(7, 30))), random.uniform(.16, .36), random.uniform(0, 6)))
    AN = []
    for (nu, z0, al, T0, em) in LE[:4]:  # dos anillos de oro con cuentas giran alrededor de cada letra
        for q, (R, inc) in enumerate(((al*.62, .42), (al*.68, -.5))):
            e_ = nudo((nu.location.x, nu.location.y, z0+al*.5)); bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=.045, major_segments=128, minor_segments=12); o = bpy.context.object; o.data.materials.append(oro); o.parent = e_; bpy.ops.object.shade_smooth()
            for b in range(3): bpy.ops.mesh.primitive_uv_sphere_add(radius=.17, segments=20, ring_count=12, location=(R*math.cos(b*2.094), R*math.sin(b*2.094), 0)); w = bpy.context.object; w.data.materials.append(solo if q else piedra); w.parent = e_; bpy.ops.object.shade_smooth()
            AN.append((e_, inc, 1 if q else -1, T0))
    chi = M_('chi', lambda m: m.n('Emission', i={0: srgb('#ffc45a'), 1: 9.}).outputs[0]); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); me = bpy.context.object.data; me.materials.append(chi); bpy.context.object.hide_render = True; random.seed(3); CH = []
    for i in range(420): o = D_.objects.new('chi', me); s.collection.objects.link(o); d = Vector((random.gauss(0, 1), -abs(random.gauss(0, 1.1)), random.gauss(.15, 1))).normalized(); CH.append((o, d, random.uniform(5, 19), random.uniform(.025, .085), random.uniform(0, .9)))
    N_['sol']((-.45, -.85, .5), '#ffd09a', 2.0, .15); l = D_.lights.new('l', 'POINT'); l.color = (1, .55, .2); l.shadow_soft_size = 1.2; lo = D_.objects.new('l', l); s.collection.objects.link(lo); lo.location = X+Vector((0, -5, -1))
    cam = N_['co']; cam.data.dof.use_dof = False
    K = [(0, .9, -14, 12.8, -1.6, 16, 12.2, 60), (.5, 1.3, 5, 13.8, 2.6, 27, 12.9, 60), (.95, -.6, 16.5, 14.4, -2.6, 38, 13.5, 60), (1.4, .7, 28.5, 15, 2.8, 50, 13.9, 58), (1.9, -.3, 41, 16.4, .3, 101, 15.4, 50), (2.5, .3, 50.5, 16.2, .3, 101, 14.9, 39), (3.95, .3, 53, 15.8, .3, 101, 14.7, 38.5)]
    def anima(t):
        x, y, z, hx, hy, hz, fv = curva(K, t); cam.data.angle_y = math.radians(fv); cam.location = (x, y, z); q = (Vector((hx, hy, hz))-cam.location).to_track_quat('-Z', 'Y').to_euler(); q.rotate_axis('Z', math.radians(5)*math.sin(t*2.6)*(1-tr(t, 1.7, 2.4))); cam.rotation_euler = q
        for i, (nu, z0, al, T0, em) in enumerate(LE): k = lim((t-T0)/.5); u_ = suave(tr(t, T0-.25, T0+.3)); nu.rotation_euler = (0, 0, .14*math.sin(t*1.3+i*1.4)); nu.location.z = z0+.7*math.sin(PI*u_)*(i < 4); nu.scale = (1+.1*math.sin(PI*u_),)*3; em.default_value = .03+.07*suave(k)+(2.6 if i == 4 else .5)*math.exp(-max(0, t-T0-.12)*2.6)*k
        CAE.default_value = t*1.5
        for o, p, e, f in FR: o.location = p+Vector((.5*math.sin(t*.8+f), 0, t*1.1)); o.scale = (e,)*3; o.rotation_euler = (.12*math.sin(t+f), .12*math.cos(t*1.2+f), f)
        for o, p, e, f in PE: o.location = p+Vector((1.6*t+.6*math.sin(t*1.7+f), -2.2*t, -1.5*t+.4*math.sin(t*2.3+f*2))); o.scale = (e,)*3; o.rotation_euler = (t*2.6+f, t*1.9+f*2, f)
        for e_, inc, sg, T0 in AN: k = suave(tr(t, T0-.2, T0+.35)); e_.rotation_euler = (inc+.1*math.sin(t*1.5), .3*sg, sg*(t*1.8+4*k)); e_.scale = (.75+.25*k+.12*math.sin(PI*k),)*3
        GI.default_value = t*2.2+2.5*suave(tr(t, 2.1, 3.2)); ab = tr(t, 2.0, 2.5); AL.default_value = ab*.96; po.scale = (max(.001, 1-(1-ab)**3),)*2+(1,); cor.rotation_euler = (0, t*.5+1.6*suave(tr(t, 2.0, 3.)), 0); LE[4][0].rotation_euler = (0, 0, 2*PI*suave(tr(t, 1.95, 2.75)))
        l.energy = 9000*math.exp(-max(0, t-2.4)*3.2)*tr(t, 2.25, 2.4)+0*tr(t, 2.2, 2.6)
        for j, (nu, p, T0, em) in enumerate(SI): u = lim((t-T0)/.62); m = 0 if u <= 0 else 1+2.4*(u-1)**3+1.4*(u-1)**2; nu.location = X.lerp(p, m)+Vector((0, -3.5*math.sin(PI*u), 1.6*math.sin(PI*u)+.12*math.sin(t*2.4+j)*u)); c = max(.001, .12+.88*m if u > 0 else 0); nu.scale = (c,)*3; nu.rotation_euler = (0, 0, (1-u)**2*7+.2*math.sin(t*1.9+j*1.1)); em.default_value = .22+1.2*math.exp(-max(0, t-T0-.3)*4)*(u > 0)
        for o, d, v, e, r0 in CH: u = t-2.33-r0; k = lim(u/1.5); w = v*(1-(1-k)**3); g = 2.6*k+r0*4; o.location = X+Vector((w*(d.x*math.cos(g)-d.z*math.sin(g)), w*d.y*.9, w*(d.x*math.sin(g)+d.z*math.cos(g))-1.2*k*k)); o.scale = (max(.0001, e*(1-k) if u > 0 else 0),)*3
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.view_settings.view_transform = 'AgX'; s.cycles.sample_clamp_indirect = 5; rueda(anima, .45, 'AgX - Punchy'); sys.stdout.flush(); os._exit(0)
elif PLANO == 'islas':  # las siete islas del mapa de sonidos en un mar de nubes: la cámara retrocede entre ellas y de cada una brotan sus sílabas en oro
    f_ = f'{WEB}/scripts/valle-arte/islas.py'; sys.argv = [f_, TMP, '64', '4']; N_ = {'__file__': f_, '__name__': 'islas'}; exec(open(f_).read().split('\nbase = set(')[0], N_); s = bpy.context.scene
    from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
    q = next(f'{WEB}/public/fuentes/{f}' for f in sorted(os.listdir(f'{WEB}/public/fuentes')) if 'nbounded' in f and f.endswith('.woff2') and 'ext' not in f); tf = f'{TMP}/silabas.ttf'; F = TTFont(q); F.flavor = None
    if 'fvar' in F: F = instancer.instantiateVariableFont(F, {'wght': 800})
    F.save(tf); fu = bpy.data.fonts.load(tf); D_, M_ = bpy.data, N_['mate']; srgb = N_['srgb']
    def joya(n, col):  # frente de esmalte y canto de oro: decide la cara según su normal
        def f(m):
            z = m.n('SeparateXYZ', i={0: m.n('TexCoord').outputs['Normal']}).outputs[2]; k = m.n('MapRange', i={0: z, 1: .93, 2: .97, 3: 0, 4: 1}).outputs[0]
            return m.n('MixShader', i={0: k, 1: N_['pr'](m, Base_Color=srgb('#ffbe3a'), Metallic=1, Roughness=.2, Emission_Color=srgb('#ff9a10'), Emission_Strength=.18), 2: N_['pr'](m, Base_Color=srgb(col), Roughness=.22, Coat_Weight=1, Emission_Color=srgb(col), Emission_Strength=.35)}).outputs[0]
        return M_(n, f)
    oroL = joya('jadeL', '#00795a'); rojL = joya('rojL', '#d8071a'); onda = M_('onda', lambda m: m.n('Emission', i={0: srgb('#ffd27a'), 1: 5.}).outputs[0])
    ISLAS = [('vocales', 'a e i o u', (0, 24, 15.4), 1.6, .1), ('labios', 'ba', (-9, 14, 6.6), 1.35, 2.68), ('bambu', 'ta', (9, 13, 6.8), 1.35, 2.76), ('trueno', 'ra rre rri rro', (-6.6, 4, -.2), 1.15, 1.6), ('campana', 'ño', (6.6, 3, 0), 1.15, 2.7), ('montana', 'ca', (-4.5, -7, -6.6), .9, 2.8), ('linterna', 'lla', (4.5, -7.6, -6.6), .9, 2.9)]; LT = []
    def vacio(p, e=1): o = D_.objects.new('nudo', None); s.collection.objects.link(o); o.location = p; o.scale = (e,)*3; return o
    for k, (n, L, p, e, T0) in enumerate(ISLAS):
        a = set(D_.objects); N_['isla'](k+2); N_['objeto'](n); nu = vacio(p, e)
        for o in [o for o in D_.objects if o not in a and o is not nu]: o.parent = nu
        L = L.split(); FI = []
        for j, c in enumerate(L):
            t = D_.curves.new('t', 'FONT'); t.body = c; t.font = fu; t.size = 2.7 if len(c) < 3 else 2.05; t.extrude = .3; t.bevel_depth = .1; t.bevel_resolution = 3; t.align_x = t.align_y = 'CENTER'; t.materials.append(oroL if (j+k) % 2 else rojL); o = D_.objects.new('t', t); s.collection.objects.link(o); FI.append(o)
        an = N_['toro']((0, 0, 0), 1, .008, onda, (0, 0, 0)); l = D_.lights.new('l', 'POINT'); l.color = (1, .62, .25); l.shadow_soft_size = .6; lo = D_.objects.new('l', l); s.collection.objects.link(lo); lo.location = Vector(p)+Vector((0, -2.6*e, 2.6*e)); LT.append((nu, Vector(p), e, T0, FI, an, l, k))
    MB = []; no = N_['noise']; random.seed(6)  # nubes de algodón: esferas con relieve de ruido, no bolas lisas
    for q in range(6):
        V, FA, nu_, nv = [], [], 64, 40
        for a in range(nv+1):
            for b in range(nu_): d = Vector((math.sin(a/nv*PI)*math.cos(b/nu_*2*PI), math.sin(a/nv*PI)*math.sin(b/nu_*2*PI), math.cos(a/nv*PI))); e = d*1.5+Vector((q*9.1, 3, 7)); V.append(d*(1+.34*abs(no.noise(e*1.3))+.2*abs(no.noise(e*2.9))+.1*abs(no.noise(e*6))))
        FA = [(a*nu_+b, (a+1)*nu_+b, (a+1)*nu_+(b+1) % nu_, a*nu_+(b+1) % nu_) for a in range(nv) for b in range(nu_)]; m_ = D_.meshes.new('nube'); m_.from_pydata(V, [], FA); [setattr(f, 'use_smooth', True) for f in m_.polygons]; m_.materials.append(N_['nube_']); MB.append(m_)
    for i in range(260):
        x, y, z = random.uniform(-42, 42), random.uniform(-24, 80), random.uniform(-19, -16)
        for j in range(4): o = D_.objects.new('nube', random.choice(MB)); s.collection.objects.link(o); k = random.uniform(1.5, 3.4); o.location = (x+random.uniform(-4, 4), y+random.uniform(-2, 2), z+random.uniform(0, 1.6)); o.scale = (k*1.5, k*1.1, k*.75); o.rotation_euler = (0, 0, random.uniform(0, 6))
    antes = set(D_.objects)
    for x, y, r_, h, sd in ((-34, 70, 6, 34, 3), (30, 84, 7, 42, 5), (-16, 104, 7, 40, 8), (52, 78, 7, 34, 11), (-58, 92, 8, 44, 14)): N_['aguja'](x, y, r_, h, sd, base=-20, det=.8, arb=0)
    leja = M_('leja', lambda m: m.n('MixShader', i={0: .62, 1: N_['pr'](m, Base_Color=srgb('#5f8f7a'), Roughness=.9), 2: m.n('Emission', i={0: srgb('#a9d3ee'), 1: .9}).outputs[0]}).outputs[0])
    for o in D_.objects:
        if o not in antes and o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(leja)
    cielo('#ffe9c4', '#bfe4fb', '#2a86e0', 1.15); [D_.objects.remove(o) for o in list(D_.objects) if o.type == 'CAMERA']; cam = camara(24); cam.c.clip_end = 900; cam.c.lens *= .97
    K = [(0, 2.2, 3, 17.5, 0, 24, 17.6), (.6, .8, -2.5, 18, 0, 24, 18.2), (1.15, -.4, -4.5, 17.4, -.4, 22, 17.4), (1.65, 2.4, -13.6, 4.6, -7, 4, 3.4), (2.45, 1.6, -15.6, 4.2, -7, 4, 3.4), (3.2, -.4, -34, 9, 0, 3, 6), (3.9, 0, -36, 9.4, 0, 3, 6.2)]
    def anima(t):
        x, y, z, hx, hy, hz = curva(K, t); cam((x, y, z), (hx, hy, hz), math.radians(6)*math.sin(t*1.7)*(1-tr(t, 2.2, 3.1))*.5); R_ = s.camera.rotation_euler.copy()
        for nu, p, e, T0, FI, an, l, k in LT:
            u = t-T0; sube = 1 if k == 0 else 1+1.6*(lim((t-(1.1 if k == 3 else T0-.42))/.62)-1)**3+.6*(lim((t-(1.1 if k == 3 else T0-.42))/.62)-1)**2; nu.location = p+Vector((0, 0, .16*math.sin(t*1.4+k*1.3)-50*(1-sube))); nu.rotation_euler = (0, 0, .10*math.sin(t*.9+k)); w = tr(u, 0, .55); an.location = p+Vector((0, 0, .7*e)); an.scale = (max(.001, e*(1+4*suave(w))) if 0 < u < .55 else .001,)*2+(max(.001, e*3*(1-w)) if 0 < u < .55 else .001,); l.energy = 300*e*e*(.4*lim(u*5)+3.5*max(0, 1-u/.5)*(u > 0))
            for j, o in enumerate(FI):  # brotan del centro, se pasan de largo y quedan girando en corona
                q = lim((u-j*.07)/.55); m = 0 if q <= 0 else 1+2.7*(q-1)**3+1.7*(q-1)**2; n_ = len(FI); a = PI*(.5+(.74 if n_ > 4 else .66)*(.5-j/(n_-1))) if n_ > 1 else PI/2; m *= 1-suave(tr(t, 1.2, 1.45))*(1-suave(tr(t, 2.6, 2.95))) if k == 0 else 1; m *= 1 if k != 3 or j == 3 else 1-suave(tr(t, 2.5, 2.85)); a = mezcla(a, PI/2, suave(tr(t, 2.55, 2.95))) if k == 3 and j == 3 else a; gr = 1.25 if n_ == 1 else 1; Rr = 4.6*e*m; o.location = p+Vector((Rr*math.cos(a), -1.5*e*m, e*(1.7+.12*math.sin(t*2.2+j*1.1+k))+Rr*math.sin(a))); c = max(.001, e*m*gr if q > 0 else 0); o.scale = (c,)*3; o.rotation_euler = R_; o.rotation_euler.rotate_axis('Y', (1-q)**2*7+.22*math.sin(t*1.8+j+k))
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.view_settings.view_transform = 'Standard'; rueda(anima, -.45, 'None'); sys.stdout.flush(); os._exit(0)
elif PLANO in ('lago', 'feria', 'mundos'):  # los escenarios de la unidad y de la ruleta, por dentro: se montan con su propio código y aquí solo se mueve la cámara
    sys.path[:0] = [f'{WEB}/scripts/juegos-arte', f'{WEB}/scripts/lago-arte']; sys.argv = [sys.argv[0], TMP, 'A1-alto']
    D_ = bpy.data; vivas = lambda m: [n for n in m.node_tree.nodes if n.type == 'EMISSION' and n.name.startswith('viva')]
    def filma(*a, **k):  # sustituye a la foto del original: la escena ya está entera
        s = bpy.context.scene; C0 = s.camera.location.copy(); print('CAMARA', tuple(C0), s.camera.data.lens, flush=True); [D_.objects.remove(o) for o in list(D_.objects) if o.type == 'CAMERA']; cam = camara(24); cam.c.clip_end = 900; cam.c.clip_start = .05
        if PLANO == 'lago':
            LUZ = [(vivas(D_.materials[f'luz:{i}']), D_.objects[f'foco{i}']) for i in range(1, 7)]; P0_ = [(o.location.x, o.location.y) for _, o in LUZ]; print('SITIOS', [(round(x, 1), round(y, 1)) for x, y in P0_], flush=True)
            E0 = [o.data.energy for _, o in LUZ]
            # a ras de agua entre los pabellones, subiendo; al final el lago entero con los seis encendidos
            K = [(0, .9, -26.5, .5, -.6, -14, 2.2), (.8, .4, -21.6, .8, -.3, -10, 1.9), (1.4, .3, -19.9, 3.0, 0, -9, 1.2), (2.1, .2, -21.8, 6.4, .1, -8.6, .6), (3.4, .7, -24.6, 8.8, .1, -8.6, .2), (6.4, -.5, -27.2, 10.6, 0, -8.4, 0)]
            A = [1.95, 2.55, 3.2, 3.85, 4.45, 5.05]; from bpy_extras.object_utils import world_to_camera_view as wcv; PS = {}
            def anima(t):
                x, y, z, hx, hy, hz = curva(K, t); cam((x, y, z), (hx, hy, hz), math.radians(7)*math.sin(t*1.5)*(1-tr(t, 1.4, 2.6))); cam.c.lens = mezcla(19, 24, suave(tr(t, 1.6, 4)))
                bpy.context.view_layer.update(); PS[round(t*30)] = [[round(v, 4) for v in wcv(s, s.camera, Vector((x_, y_-.4, .55)))[:2]] for x_, y_ in P0_]
                for i, (n, o) in enumerate(LUZ):
                    e = tr(t, A[i], A[i]+.22); g = e*(1+1.6*max(0, 1-(t-A[i])/.6)*(t > A[i])); [setattr(q.inputs[1], 'default_value', .12+2.6*g) for q in n]; o.data.energy = E0[i]*(.05+4.2*g)
        elif PLANO == 'mundos':
            q = dict(red=1, green=-1, blue=-1, yellow=1)[OP['mundo']]
            def anima(t):  # empujón de cámara que arranca rápido y frena, con un leve giro
                k = 1-(1-lim(t/.6))**2; cam((C0.x+q*(1.6-1.6*k), C0.y+1+5.5*k, C0.z*(.62+.38*k)), (C0.x-q*.5*(1-k), C0.y+30, C0.z*1.15), math.radians(8*q)*(1-k)); cam.c.lens = 17+3*k
        else:
            L_ = [(o, o.data.energy, o.location.y) for o in D_.objects if o.type == 'LIGHT' and o.data.type == 'POINT']; M_ = [(q, n) for q in D_.materials if q.node_tree and q.name.startswith(('luz:', 'farol')) for n in vivas(q)]
            K = [(0, .3, -16.5, .75, 0, -4, 2.2), (.9, -.5, -9.5, 1.0, .2, 4, 2.2), (1.8, .4, 1.5, 1.3, 0, 14, 1.9), (2.7, 0, 12.5, 1.35, 0, 24, 1.9), (3.2, 0, 18.5, 1.45, 0, 32, 2.4), (3.75, 0, 25, 2.6, 0, 40, 4)]
            def anima(t):
                x, y, z, hx, hy, hz = curva(K, t); cam((x, y, z), (hx, hy, hz), math.radians(9)*math.sin(t*2.1)*(1-tr(t, 2.2, 3))); cam.c.lens = 20
                on = tr(t, .15, 1.0); fr = -14+70*io(on)
                for o, e, yy in L_: o.data.energy = e*(.05+.95*tr(fr, yy-3, yy+3))
                for q, n in M_: n.inputs[1].default_value = .16+(1.4 if q.name.startswith('luz:') else 2.2)*on
        if 'pos' in OP: [anima(f/30) for f in range(DUR)]; open(OP['pos'], 'w').write('// sitio de cada pabellón en la imagen, por fotograma (lo saca blender/cine3d.py lago --pos=…)\nexport default '+json.dumps([PS[f] for f in range(DUR)], separators=(',', ':'))+';\n')
        rueda(anima, dict(lago=.4, feria=.2).get(PLANO, .05), 'None'); sys.stdout.flush(); os._exit(0)
    if PLANO == 'lago':
        import lago as Q
        class Corta: dump = staticmethod(filma)
        Q.json = Corta; Q.lago(OP.get('nivel', 'A2')+'-alto')
    else:
        import feria, cuatro_mundos; Q = feria if PLANO == 'feria' else cuatro_mundos
        Q.foto = filma; Q.OP['una'] = '1'; Q.escena('alto' if PLANO == 'feria' else OP['mundo']+'-alto')
else:
    sys.path[:0] = [f'{WEB}/scripts/teatro-arte']; import escena as T
    from escena import *; globals().update(MIO)
    nueva(); s = bpy.context.scene; nada = lambda *a, **k: None
    for m in ('escena', 'saca', 'nueva', 'mundo', 'persp'): setattr(T, m, nada)
    def noche(y, z, R):  # luna enorme, montañas de papel y mar de nubes
        bola(0, y, z, R, emite('#ffe9bd', 1.25)); random.seed(7)
        for k, (d, h, c) in enumerate(((y-8, 17, '#4a3a78'), (y-18, 12, '#33285c'))):
            n = 60; pts = [(-70+140*i/n, 0, -6+h*(.35+.65*abs(math.sin(i*.55+k*1.7))*abs(math.cos(i*.21+k)))) for i in range(n+1)]; me = bpy.data.meshes.new('m'); me.from_pydata(pts+[(x, 0, -12) for x, _, _ in pts], [], [(i, i+1, n+2+i, n+1+i) for i in range(n)]); m = emite(c, .5); me.materials.append(m); o = bpy.data.objects.new('m', me); C.collection.objects.link(o); o.location = (0, d, 0)
        nb = liso('#b9a4d8', .9)
        for i in range(34):
            q = random.choice((-1, 1)); x = q*(11+random.random()*22); yy = 4+random.random()*(y-26)
            for j in range(6): bola(x+(random.random()-.5)*6, yy+random.random()*2, -1.6+random.random()*1.6, 1.1+random.random()*1.3, nb, (1.5, 1, .7))
    def ocultas():  # los paneles de luz iluminan pero no se ven ni se reflejan
        for o in C.collection.objects:
            if o.type == 'LIGHT' and o.data.type == 'AREA': o.visible_camera = False; o.visible_glossy = o.location.y < 3 and o.location.z > 3
    if PLANO == 'puerta':
        T.p_puerta(); piso = M('piso'); r = piso.ruido(piso.pos(), .5, 6); caja(0, -22, -1.42, 90, 42, .3, piso.fin(Base_Color=piso.rampa(r, [(.3, '#1a1626'), (.7, '#3a3048')]), Roughness=.13, Coat_Weight=1), 0)
        sal_ = nuevos(T.p_salon); s.render.film_transparent = False
        for o in sal_: o.location += Vector((0, 5.0, .02))
        BIS = []
        for q in (-1, 1):  # las dos hojas, cada una en su bisagra
            h = nuevos(T.p_hoja); b = bpy.data.objects.new('bis', None); C.collection.objects.link(b); C.view_layer.update()
            for o in h: o.matrix_world = Matrix.Translation((PW/2, 0, 0)) @ o.matrix_world; o.parent = b
            b.scale = (-q, 1, 1); b.location = (q*PW, .3, 0); BIS.append((b, q))
        g = liso('#ffb050', .5)
        for q in (-1, 1):
            for k in range(6):  # avenida de faroles de piedra que lleva a la puerta
                x, y = q*4.4, -7-4.6*k; caja(x, y, -1.0, 1, 1, .5, piedra(), .06); caja(x, y, -.1, .34, .34, 1.4, piedra(), .04); caja(x, y, .95, .66, .66, .62, emite('#ff9a3c', 5), .05); caja(x, y, 1.38, 1.15, 1.15, .18, carmin(), .05); bola(x, y, 1.58, .16, oro()); luz('POINT', (x-q*.7, y-.6, 1.0), 70, '#ff9a48', .3)
        cielo('#2a1c48', '#b0567a', '#141c5a', .8); luz('SUN', (-12, -20, 22), 1.5, '#a9c0ff', .05, (0, 0, 3)); luz('AREA', (-9, -13, 11), 1900, '#ffd9a0', 5, (0, 0, 4)); luz('AREA', (10, -11, 5), 800, '#ff8f5a', 5, (0, 0, 4)); den = luz('AREA', (0, 5.5, 3.2), 10, '#ffc873', 3.6, (0, -8, .5)); luz('AREA', (0, 10, 6.0), 500, '#ffcf80', 5, (0, 12, 0))
        noche(70, 27, 11); ocultas(); cam = camara(25)
        K = [(0, -2.6, -29, .2, 0, 4.6), (1.5, -.7, -18.5, .9, 0, 4.0), (2.7, 0, -10.5, 1.9, 0, 3.1), (3.7, 0, -1.6, 2.4, 0, 3.0), (4.7, 0, 10, 2.9, 0, 3.3), (5.5, 0, 15.6, 3.1, 0, 3.15)]
        def anima(t):
            x, y, z, hx, hz = curva(K, t); cam((x, y, z), (hx, max(4, y+9) if y > -6 else 4, hz), math.radians(-5)*(1-tr(t, 0, 2.6)))
            a = io(tr(t, 1.5, 3.25))*1.75-.06*suave(tr(t, 1.1, 1.5))*(1-tr(t, 1.5, 1.6)); den.data.energy = 30+5200*tr(t, 1.5, 2.6)*(1-.85*tr(t, 3.1, 3.7))
            for b, q in BIS: b.rotation_euler = (0, 0, -q*max(0, a))
        rueda(anima, .75)
    if PLANO == 'teatro':
        T.teatro(3.85, 0, 7.05, 5); T.proa(3.85, -3.0, -.12, oro()); l = oro()
        caja(0, 2.4, -.1, 8.4, 5.4, .16, pintura('#5a2410', '#8a3e1c', .2), 0); caja(0, 5.0, 3, 9, .2, 8, pintura('#3a0a12', '#7a1a1e', .6), 0); cil(0, 4.8, 3.5, 2.1, .1, emite('#ffb85a', 1.5), 'Y', 0); toro(0, 4.7, 3.5, 2.15, .12, l)
        for q in (-1, 1): caja(q*4.1, 2.4, 3, .2, 5.4, 8, carmin(), 0); [(cil(q*3.1, 2.9, 5.0-k*.0, .34, .5, emite('#ff5a1e', 2.2), 'Z', .1)) for k in range(1)]
        def actor(f, x, y, alto):
            im = bpy.data.images.load(f); a = im.size[0]/im.size[1]; me = bpy.data.meshes.new('a'); w = alto*a/2; me.from_pydata([(-w, 0, 0), (w, 0, 0), (w, 0, alto), (-w, 0, alto)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
            m = bpy.data.materials.new('a'); m.use_nodes = True; n, k = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tx = n.new('ShaderNodeTexImage'); tx.image = im; k.new(tx.outputs[0], b.inputs['Base Color']); k.new(tx.outputs[1], b.inputs['Alpha']); k.new(tx.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .55; b.inputs['Roughness'].default_value = .8
            me.materials.append(m); o = bpy.data.objects.new('a', me); C.collection.objects.link(o); o.location = (x, y, .0); return o
        A = [actor(f'{WEB}/public/dialogo/pj-rosa.webp', -1.5, 1.4, 4.9), actor(f'{WEB}/public/dialogo/{OP.get("el", "pj-maestro.webp")}', 1.5, 1.45, 5.2)]
        tela = M('tela'); tm = tela.fin(Base_Color=tela.rampa(tela.ruido(tela.pos(), 3, 4), [(.3, '#8a0a14'), (.7, '#c01422')]), Roughness=.42, Sheen_Weight=.8)
        def telon(q):  # paño con pliegues de verdad; al abrirse se recoge y los pliegues se aprietan
            NX, NZ = 160, 24; me = bpy.data.meshes.new('telon'); me.from_pydata([(0, 0, 0)]*((NX+1)*(NZ+1)), [], [(i+j*(NX+1), i+1+j*(NX+1), i+1+(j+1)*(NX+1), i+(j+1)*(NX+1)) for j in range(NZ) for i in range(NX)]); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(tm); o = bpy.data.objects.new('telon', me); C.collection.objects.link(o)
            def vive(a, t):
                W_ = 3.55; w = W_*(1-.80*a); co = []
                for j in range(NZ+1):
                    v = j/NZ; ret = 1+.10*math.sin(v*PI)*a
                    for i in range(NX+1):
                        u = i/NX; x = W_-u*w*ret+(1-v)*.35*math.sin(PI*a)*(1 if u > .3 else u/.3); y = .55+(.14+.17*a)*math.sin(u*PI*2*8.5+.6*math.sin(t*2+v*3))+.05*math.sin(t*3+v*4+u*5); co += [q*x, y, .02+v*5.6]
                me.vertices.foreach_set('co', co); me.update()
            return vive
        TE = [telon(-1), telon(1)]
        piso = M('piso'); r_ = piso.ruido(piso.pos(), .5, 6); caja(0, -14, -3.3, 90, 60, .3, piso.fin(Base_Color=piso.rampa(r_, [(.3, '#1a1626'), (.7, '#3a3048')]), Roughness=.1, Coat_Weight=1), 0); vivo = emite('#ffd27a', 1.6); setattr(letra('¡Hola!', -1.15, -1.70, -1.42, 1.02, vivo, .05).data, 'font', bpy.data.fonts.load(fuentes()['es'])); letra('你好', 1.6, -1.70, -1.44, 1.15, vivo, .05); noche(60, 19, 11); cielo('#2a1c48', '#b0567a', '#141c5a', .8)
        for i in range(26): q = random.choice((-1, 1)); bola(q*(4.6+random.random()*9), 3+random.random()*22, 1+random.random()*15, .34+random.random()*.2, emite('#ff8a34', 3.2), (1, 1, 1.25))
        luz('AREA', (-5, -11, 11), 2300, '#ffe0b0', 4, (0, 0, 3)); luz('AREA', (7, -9, 4), 500, '#ff9a6a', 4, (0, 0, 3)); foco = luz('AREA', (0, 1.2, 6.2), 0, '#ffe6b8', 1.6, (0, 2, 1.5)); fr = luz('AREA', (0, -8, 2), 0, '#fff0d8', 3, (0, 1.6, 2.4)); ocultas(); cam = camara(30)
        K = [(0, 2.4, -21, .2, 0, 3.4), (1.2, .9, -17, 1.2, 0, 3.2), (2.4, 0, -13.4, 2.3, 0, 3.0), (3.5, 0, -11.8, 2.6, 0, 2.95)]
        def anima(t):
            x, y, z, hx, hz = curva(K, t); cam((x, y, z), (hx, 0, hz), math.radians(3)*(1-tr(t, 0, 2.4))); a = io(tr(t, .75, 2.3)); [v(a, t) for v in TE]; foco.data.energy = 900*tr(t, .9, 1.7); fr.data.energy = 420*tr(t, 1.0, 2.0)
            for k, o in enumerate(A): o.scale = (1+.006*math.sin(t*3+k*2),)*2+(1+.012*math.sin(t*3+k*2),); o.location.z = 0
        rueda(anima, .75)
