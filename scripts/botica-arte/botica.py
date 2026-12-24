# Arte de la botica de palabras (diccionario). Uso: python3 scripts/botica-arte/botica.py SALIDA pieza [pieza…] [--rapido]
# Piezas: cajon1 cajon2 cajon3 etiqueta placa anilla abierto armario papel laton mortero tarro balanza fondo fondo-movil
# Necesita `pip install bpy`. Salen en PNG; scripts/botica-arte/publicar.sh los pasa a WebP en public/theme/botica/.
import bpy, sys, math, random, os
from mathutils import Vector
arg = sys.argv[1:]; RAP = '--rapido' in arg; arg = [a for a in arg if a != '--rapido']
SAL = arg[0]; PIEZAS = arg[1:]
C, D, O = bpy.context, bpy.data, bpy.ops

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((x+.055)/1.055)**2.4 if x > .04045 else x/12.92 for x in c) + (1,)
class M:
    def __init__(s, nombre):
        s.m = D.materials.new(nombre); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
    def n(s, k, i=None, **a):
        x = s.t.nodes.new('ShaderNode'+k)
        for q, v in a.items(): setattr(x, q, v)
        for q, v in (i or {}).items():
            z = x.inputs[q]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, z)
            else: z.default_value = v
        return x
    def pos(s, sc=(1, 1, 1), loc=(0, 0, 0)):
        return s.n('Mapping', {0: s.n('TexCoord').outputs['Object'], 'Scale': sc, 'Location': loc}).outputs[0]
    def ruido(s, v, e, det=6, dist=0, r=.55): return s.n('TexNoise', {'Vector': v, 'Scale': e, 'Detail': det, 'Distortion': dist, 'Roughness': r}).outputs[0]
    def rampa(s, f, ps):
        r = s.n('ValToRGB', {0: f}); e = r.color_ramp.elements
        while len(e) < len(ps): e.new(.5)
        for q, (p, c) in zip(e, ps): q.position = p; q.color = srgb(c) if isinstance(c, str) else (c, c, c, 1)
        return r.outputs[0]
    def mate(s, op, a, b): return s.n('Math', {0: a, 1: b}, operation=op).outputs[0]
    def bump(s, h, f=.3, d=.02): return s.n('Bump', {'Strength': f, 'Distance': d, 'Height': h}).outputs[0]
    def fin(s, **i):
        p = s.n('BsdfPrincipled', {k.replace('_', ' '): v for k, v in i.items()})
        s.n('OutputMaterial', {0: p.outputs[0]}); return s.m

def madera(tono=0, semilla=0):
    a, b, c = [('#4d2710', '#7c4520', '#a0632f'), ('#432010', '#6e3a1b', '#8f5528'), ('#572e13', '#874f26', '#ab6f38')][tono]
    m = M(f'madera{tono}{semilla}'); L = (semilla*7.3, semilla*3.1, semilla*5.7)
    veta = m.ruido(m.pos((.32, 1.4, 5.5), L), 1.6, 9, 1.5, .62); fino = m.ruido(m.pos((1.4, 8, 46), L), 3, 5)
    f = m.mate('ADD', m.mate('MULTIPLY', veta, .78), m.mate('MULTIPLY', fino, .24))
    col = m.rampa(f, [(.30, a), (.5, b), (.68, c)])
    h = m.mate('ADD', m.mate('MULTIPLY', veta, .5), m.mate('MULTIPLY', fino, .9))
    return m.fin(Base_Color=col, Roughness=m.rampa(veta, [(.3, .5), (.7, .32)]), Coat_Weight=.35, Coat_Roughness=.22, Normal=m.bump(h, .28, .02))
def laton(rug=.26, vivo=True):
    m = M('laton'); r = m.ruido(m.pos(), 2.4, 6); g = m.ruido(m.pos(), 30, 3)
    col = m.rampa(r, [(.32, '#7a4f1c'), (.52, '#c8923a' if vivo else '#9c6d2a'), (.72, '#f0c76a' if vivo else '#c4933f')])
    return m.fin(Base_Color=col, Metallic=1, Roughness=m.rampa(r, [(.3, rug+.18), (.7, rug)]), Normal=m.bump(m.mate('ADD', r, m.mate('MULTIPLY', g, .2)), .16, .03))
def papel(viejo=1):
    m = M('papel'); g = m.ruido(m.pos(), .5, 5); f = m.ruido(m.pos((1, 1, 6)), 9, 8, .6); x = m.ruido(m.pos((7, 1, 1)), 11, 6)
    col = m.rampa(m.mate('ADD', m.mate('MULTIPLY', g, .7), m.mate('MULTIPLY', f, .3)), [(.3, '#e6cf9c'), (.5, '#f1e0b8'), (.7, '#f8ecce')])
    return m.fin(Base_Color=col, Roughness=.92, Normal=m.bump(m.mate('ADD', f, x), .22, .015))
def liso(h, rug=.5, **k): return M('liso').fin(Base_Color=srgb(h), Roughness=rug, **k)
def ceramica(a, b, c):
    m = M('ceramica'); r = m.ruido(m.pos(), 1.1, 5, .8)
    return m.fin(Base_Color=m.rampa(r, [(.3, a), (.52, b), (.72, c)]), Roughness=.18, Coat_Weight=.7, Coat_Roughness=.05)
def emite(h, f):
    m = M('luz'); m.n('OutputMaterial', {0: m.n('Emission', {0: srgb(h), 1: f}).outputs[0]}); return m.m

def farol():
    # papel iluminado por dentro: claro en el centro, naranja hondo en el borde, con las costillas marcadas
    m = M('farol'); z = m.n('SeparateXYZ', {0: m.n('TexCoord').outputs['Object']}).outputs[2]
    borde = m.n('LayerWeight', {0: .42}).outputs['Facing']; costilla = m.mate('POWER', m.mate('ABSOLUTE', m.mate('SINE', m.mate('MULTIPLY', z, 21), 0), 0), .35)
    col = m.rampa(borde, [(0, '#ffcf7d'), (.4, '#ff9638'), (.95, '#a02c08')]); f = m.mate('MULTIPLY', costilla, 1.25)
    m.n('OutputMaterial', {0: m.n('Emission', {0: col, 1: f}).outputs[0]}); return m.m
def pon(mat):
    o = C.object; o.data.materials.clear(); o.data.materials.append(mat); return o
def caja(x, y, z, a, f, h, mat, bis=.02, seg=3):
    O.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = C.object; o.scale = (a, f, h); O.object.transform_apply(location=False, scale=True)
    if bis:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = seg; b.limit_method = 'ANGLE'; O.object.shade_smooth(); w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    return pon(mat)
def giro(perfil, mat, loc=(0, 0, 0), n=72):
    vs, fs = [], []
    for r, z in perfil:
        for k in range(n): t = 2*math.pi*k/n; vs.append((r*math.cos(t), r*math.sin(t), z))
    for i in range(len(perfil)-1):
        for k in range(n): j = (k+1) % n; fs.append((i*n+k, i*n+j, (i+1)*n+j, (i+1)*n+k))
    me = D.meshes.new('giro'); me.from_pydata(vs, [], fs); o = D.objects.new('giro', me); C.collection.objects.link(o); o.location = loc
    for p in me.polygons: p.use_smooth = True
    me.materials.append(mat); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return o
def cil(x, y, z, r, h, mat, eje='Y', bis=.01):
    O.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=64, location=(x, y, z), rotation={'Y': (math.pi/2, 0, 0), 'X': (0, math.pi/2, 0), 'Z': (0, 0, 0)}[eje])
    o = C.object; b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = 3; b.limit_method = 'ANGLE'; O.object.shade_smooth(); return pon(mat)
def toro(x, y, z, R, r, mat, rot=(math.pi/2, 0, 0)):
    O.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=24, location=(x, y, z), rotation=rot); O.object.shade_smooth(); return pon(mat)
def bola(x, y, z, r, mat, sc=(1, 1, 1)):
    O.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=(x, y, z)); o = C.object; o.scale = sc; O.object.shade_smooth(); return pon(mat)
def luz(tipo, loc, fuerza, col='#ffffff', tam=2, hacia=(0, 0, 0)):
    l = D.lights.new('l', tipo); l.energy = fuerza; l.color = srgb(col)[:3]
    if tipo == 'AREA': l.size = tam
    if tipo == 'SUN': l.angle = tam
    if tipo == 'POINT': l.shadow_soft_size = tam
    o = D.objects.new('l', l); C.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(hacia)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def mundo(f=.5, a='#3a2415', b='#ffe2b0'):
    w = D.worlds.new('w'); C.scene.world = w; w.use_nodes = True; t = w.node_tree; n = t.nodes; n.clear()
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); bg = n.new('ShaderNodeBackground'); o = n.new('ShaderNodeOutputWorld')
    t.links.new(tc.outputs['Generated'], sep.inputs[0]); t.links.new(sep.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], bg.inputs[0]); t.links.new(bg.outputs[0], o.inputs[0])
    r.color_ramp.elements[0].position = .25; r.color_ramp.elements[0].color = srgb(a); r.color_ramp.elements[1].position = .85; r.color_ramp.elements[1].color = srgb(b); bg.inputs[1].default_value = f
def nueva():
    O.wm.read_factory_settings(use_empty=True); s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.render.threads_mode = 'FIXED'; s.render.threads = 2; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.cycles.max_bounces = 6; s.cycles.sample_clamp_indirect = 4; s.render.film_transparent = True; mundo()
def orto(ancho, w, h, loc=(0, -20, 0), hacia=(0, 0, 0)):
    c = D.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = ancho if w >= h else ancho*h/w; o = D.objects.new('c', c); C.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(hacia)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); C.scene.camera = o; C.scene.render.resolution_x = w; C.scene.render.resolution_y = h; return o
def persp(loc, hacia, lente, w, h, foco=None, f=1.4):
    o = orto(1, w, h, loc, hacia); c = o.data; c.type = 'PERSP'; c.lens = lente
    if foco: c.dof.use_dof = True; c.dof.focus_distance = foco; c.dof.aperture_fstop = f
    return o
def saca(nombre, muestras=64, luzmas=0, vista='AgX'):
    s = C.scene; s.view_settings.exposure = luzmas
    if vista != 'AgX': s.view_settings.look = 'None'; s.view_settings.view_transform = vista
    s.cycles.samples = 12 if RAP else muestras; s.render.resolution_percentage = 50 if RAP else 100
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if s.render.film_transparent else 'RGB'
    s.render.filepath = os.path.join(SAL, nombre+'.png'); O.render.render(write_still=True); print('LISTO', nombre, flush=True)
def luces():
    luz('AREA', (-3.5, -6, 6), 620, '#ffe6bf', 3); luz('AREA', (5, -7, 1), 120, '#cfe0ff', 4); luz('AREA', (0, -9, -4), 60, '#ffc98a', 5)

# ---- piezas (1 unidad = 100 px) ----
def cajon(k):
    nueva(); luces(); m = madera(k, k+1)
    caja(0, .3, 0, 5.56, .4, 1.76, m, .07, 5)                       # frente
    caja(0, .02, 0, 5.16, .3, 1.36, madera(k, k+4), .05, 5)         # tablero en relieve
    orto(5.6, 1120, 360); C.scene.render.resolution_y = 360; saca(f'cajon{k+1}', 72, .3)
def etiqueta():
    nueva(); luces(); l = laton(.24)
    for z in (.78, -.78): caja(0, 0, z, 3.94, .16, .16, l, .05, 4)
    for x in (1.89, -1.89): caja(x, 0, 0, .16, .16, 1.72, l, .05, 4)
    for x in (1.89, -1.89):
        for z in (.78, -.78): cil(x, -.1, z, .085, .1, l, bis=.03); caja(x, -.16, z, .11, .03, .018, liso('#3a220c'), 0)
    caja(0, .1, 0, 3.7, .06, 1.5, papel(), 0); orto(4.0, 800, 352); saca('etiqueta', 72, .15, 'Standard')
def placa():
    nueva(); luces(); l = laton(.3, False)
    cil(0, .1, 0, .92, .12, l, bis=.05); cil(0, .02, 0, .72, .1, laton(.24), bis=.05); bola(0, -.08, .3, .2, laton(.2)); orto(2, 200, 200); saca('placa', 64, .7)
def anilla():
    nueva(); luces(); toro(0, -.1, -.1, .78, .115, laton(.18)); orto(2, 200, 200); saca('anilla', 64, .9)
def hoja_seca(x, y, z, t, col, r):
    me = D.meshes.new('h'); vs, fs = [], []; n = 9
    for i in range(n):
        u = i/(n-1); a = math.sin(u*math.pi)**.8*.32*t; q = .16*t*math.sin(u*3+r)
        vs += [((u-.5)*t, -a, q), ((u-.5)*t, 0, q-.07*t), ((u-.5)*t, a, q+.02)]
    for i in range(n-1):
        for j in (0, 1): fs.append((i*3+j, i*3+j+1, (i+1)*3+j+1, (i+1)*3+j))
    me.from_pydata(vs, [], fs); o = D.objects.new('h', me); C.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (r*.7, r*.4, r*2.7)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(col); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .015; return o
def abierto():
    nueva(); m = madera(0, 2); d = madera(1, 3); l = laton(.22); random.seed(4)
    luz('AREA', (-4, -7, 8), 900, '#ffe3b8', 3); luz('AREA', (6, -5, 4), 220, '#d6e4ff', 4)
    W, F, H = 9.6, 3.6, 1.7
    caja(0, 0, 0, W, .34, H, m, .08, 5); caja(0, -.2, 0, W-.5, .2, H-.42, madera(0, 5), .06, 5)
    for x in (1, -1): caja(x*(W/2-.3), F/2, -.05, .2, F, H-.3, d, .03)
    caja(0, F/2, -.75, W-.5, F, .12, d, 0); caja(0, F, -.05, W-.4, .2, H-.3, d, .03)
    for x in (-1.6, 1.6): caja(x, F/2, -.1, .1, F-.2, H-.5, d, .02)
    for z in (.4, -.4): caja(0, -.36, z, 3.3, .1, .1, l, .03)
    for x in (1.6, -1.6): caja(x, -.36, 0, .1, .1, .9, l, .03)
    caja(0, -.31, 0, 3.2, .04, .76, papel(), 0)
    for x in (-3.2, 3.2): cil(x, -.34, .12, .3, .08, l, bis=.03); bola(x, -.42, .2, .09, l); toro(x, -.42, -.02, .27, .045, l)
    cols = [liso('#7d6a2a', .8), liso('#9a4a1c', .75), liso('#5f7a35', .8), liso('#b98a3a', .8)]
    for i in range(150): hoja_seca(random.uniform(-4.2, -1.9), random.uniform(.5, F-.4), random.uniform(.0, .5), random.uniform(.35, .7), cols[i % 2], random.uniform(0, 6))
    for i in range(110): bola(random.uniform(1.85, 4.2), random.uniform(.45, F-.4), random.uniform(.05, .42), random.uniform(.1, .17), liso(random.choice(['#a3201c', '#8c1a18', '#b83226']), .35, Coat_Weight=.4), (1.15, 1, .9))
    for i in range(7): o = caja(random.uniform(-.8, .8), .6+i*.42, .25, 2.5, .05, 1.35, papel(), .01); o.rotation_euler = (-.12, 0, random.uniform(-.05, .05))
    orto(10, 1200, 480, (0, -14, 9.2), (0, .85, .18)); saca('abierto', 90, .55)
def armario():
    nueva(); luces(); m = madera(1, 1); n = madera(0, 6); l = laton(.24)
    W, H = 12, 9
    caja(0, .5, H/2-.55, W-.1, 1, 1.0, m, .06); caja(0, .2, H/2-.12, W-.02, 1.4, .22, n, .07, 5); caja(0, .3, H/2-1.02, W-.3, 1.2, .14, n, .05, 4)
    caja(0, .5, -H/2+.36, W-.1, 1, .7, m, .06); caja(0, .2, -H/2+.68, W-.3, 1.3, .12, n, .05, 4)
    for x in (1, -1):
        caja(x*(W/2-.32), .5, 0, .56, 1, H-.2, m, .06); caja(x*(W/2-.32), .0, 0, .26, .2, H-2.6, n, .05, 4)
        for z in (H/2-1.35, -H/2+1.0): caja(x*(W/2-.32), -.08, z, .5, .1, .34, l, .04)
        # cantoneras de latón con filete
        caja(x*(W/2-.62), -.12, H/2-.56, 1.1, .08, .62, l, .04); caja(x*(W/2-.62), -.17, H/2-.56, .9, .06, .42, n, .03)
        cil(x*(W/2-.62), -.22, H/2-.56, .13, .1, l, bis=.04)
        caja(x*(W/2-.62), -.12, -H/2+.34, 1.1, .08, .42, l, .04)
    # greca tallada en la cornisa: se repite sin costura al estirar por el centro
    orto(W, 1200, 900); saca('armario', 80, .35)
def hojapapel():
    nueva(); mundo(.75, '#7a6a55', '#fff2dc'); luz('AREA', (-5, -8, 8), 700, '#fff0d8', 4); luz('AREA', (6, -8, -2), 160, '#ffe2bb', 5)
    random.seed(9); W, H, nx, nz = 8.8, 10.8, 176, 216; vs, fs = [], []
    from mathutils import noise as N
    for j in range(nz+1):
        for i in range(nx+1):
            u, v = i/nx, j/nz; x, z = (u-.5)*W, (v-.5)*H; bx = min(u, 1-u); bz = min(v, 1-v)
            dx = (N.noise((z*1.7, 3, 0))*.05+N.noise((z*7, 9, 0))*.03)*(1 if bx < .02 else 0); dz = (N.noise((x*1.7, 13, 0))*.05+N.noise((x*7, 19, 0))*.03)*(1 if bz < .02 else 0)
            y = -.05*N.noise((x*.5, z*.4, 2))-.30*max(0, 1-bx/.05)**2*.35-.2*max(0, 1-bz/.04)**2*.4
            y += .035*math.exp(-((z-1.9)/.05)**2)+.035*math.exp(-((z+1.9)/.05)**2)
            vs.append((x+dx, y, z+dz))
    for j in range(nz):
        for i in range(nx): a = j*(nx+1)+i; fs.append((a, a+1, a+nx+2, a+nx+1))
    me = D.meshes.new('p'); me.from_pydata(vs, [], fs); o = D.objects.new('p', me); C.collection.objects.link(o); me.materials.append(papel())
    for p in me.polygons: p.use_smooth = True
    orto(9, 900, 1100); saca('papel', 64, .1, 'Standard')
def placaBoton():
    nueva(); luces(); m = M('pulido'); v = m.ruido(m.pos((.6, 1, 14)), 5, 6)
    l = m.fin(Base_Color=m.rampa(v, [(.3, '#d9a03f'), (.7, '#f3cd78')]), Metallic=1, Roughness=.36, Normal=m.bump(v, .1, .01))
    caja(0, .1, 0, 3.9, .3, 1.1, l, .1, 6); caja(0, -.06, 0, 3.66, .1, .86, l, .05, 4); orto(4, 480, 144); saca('laton', 64, 1.5)
def mortero():
    nueva(); luz('AREA', (-4, -5, 7), 700, '#ffe3b8', 2.5); luz('AREA', (5, -4, 2), 200, '#cfe0ff', 3); b = laton(.3, False)
    giro([(0, 0), (.9, 0), (1, .08), (.95, .2), (.62, .36), (.6, .5), (.95, .8), (1.2, 1.3), (1.28, 1.8), (1.42, 2), (1.44, 2.08), (1.36, 2.1), (1.2, 1.9), (1.05, 1.2), (.6, .7), (0, .6)], b)
    for z in (1.15, 1.55): toro(0, 0, z, 1.15 if z < 1.3 else 1.25, .035, laton(.2), (0, 0, 0))
    o = giro([(0, 0), (.3, .05), (.34, .3), (.2, .6), (.14, 1.4), (.14, 2.4), (.24, 2.7), (.2, 2.95), (0, 3)], laton(.2)); o.location = (-.1, 0, .9); o.rotation_euler = (.1, .5, 0)
    orto(3.8, 420, 460, (0, -10, 4.5), (.25, 0, 1.75)); saca('mortero', 64, .8)
def tarro():
    nueva(); luz('AREA', (-4, -5, 7), 650, '#ffe3b8', 2.5); luz('AREA', (5, -4, 2), 220, '#cfe0ff', 3)
    giro([(0, 0), (.8, 0), (.86, .1), (1.1, .6), (1.32, 1.3), (1.3, 1.9), (1.0, 2.4), (.72, 2.6), (.7, 2.78), (.78, 2.84), (.7, 2.86), (0, 2.86)], ceramica('#5d8f78', '#8fbfa3', '#c2dcc4'))
    giro([(0, 2.84), (.86, 2.84), (.9, 2.92), (.8, 3.05), (.4, 3.22), (.16, 3.28), (.12, 3.36), (.2, 3.48), (.14, 3.6), (0, 3.62)], ceramica('#5d8f78', '#8fbfa3', '#c2dcc4'))
    o = caja(0, -1.36, 1.45, .8, .04, 1.05, liso('#a8201c', .8), .01); o.rotation_euler = (-.03, 0, 0)
    orto(3.3, 360, 460, (0, -10, 4), (0, 0, 1.8)); saca('tarro')
def interior(movil):
    """La botica: pared de cajones, estantes con tarros, ventana de celosía y mostrador."""
    nueva(); C.scene.render.film_transparent = False; mundo(.10, '#140a05', '#5a3a20'); random.seed(3)
    ms = [madera(1, i) for i in range(4)]; osc = madera(1, 7); l = laton(.3); pa = papel()
    AW, AH = 1.5, .72
    caja(0, 1.2, 0, 40, .3, 16, osc, 0)
    for i in range(-10, 11):
        for j in range(6):
            x, z = i*AW, -2.6+j*AH; caja(x, .78, z, AW-.09, .5, AH-.09, random.choice(ms), .03)
            caja(x, .52, z+.1, .7, .03, .26, pa, 0); toro(x, .48, z-.16, .1, .018, l)
    jar = [ceramica('#5d8f78', '#8fbfa3', '#c2dcc4'), ceramica('#d9d3c2', '#efe9da', '#f8f4ea'), ceramica('#23406e', '#3f64a0', '#d7deea'), ceramica('#5a2a18', '#7e3d20', '#a25a30')]
    for e in range(3):
        z = 1.25+e*1.75; caja(0, .3, z, 34, 1.7, .14, osc, .03)
        for x in range(-16, 17, 4): caja(x+.5, .4, z+.8, .16, 1.4, 1.7, osc, .02)
        x = -15
        while x < 15:
            r = random.uniform(.34, .5); t = r*random.uniform(2.1, 2.7); g = random.choice(jar)
            if (x-.5) % 4 > r and (x-.5) % 4 < 4-r:
                giro([(0, 0), (.62*r, 0), (.8*r, .15*t), (r, .5*t), (.92*r, .74*t), (.55*r, .9*t), (.56*r, .96*t), (.68*r, .97*t), (.62*r, t), (.2*r, 1.08*t), (.14*r, 1.12*t), (0, 1.15*t)], g, (x, .1, z+.07), 40)
                if random.random() < .5: caja(x, .1-r*1.0, z+.07+.5*t, .34*r*2, .02, .3*t, liso('#a8201c', .8), 0)
            x += r*2+random.uniform(.12, .4)
    # mostrador
    caja(0, -4.4, -3.6, 40, 4.6, .3, madera(2, 3), .06); caja(0, -6.6, -5, 40, .3, 2.6, osc, .04)
    # faroles de papel
    for x, y, z, k in ((-6.6, -2.2, 3.2, 1), (6.8, -1.6, 3.7, .85), (0.6, -1.2, 4.6, .7)):
        giro([(0, -.9*k), (.4*k, -.88*k), (.8*k, -.5*k), (.95*k, 0), (.8*k, .5*k), (.4*k, .88*k), (0, .9*k)], farol(), (x, y, z))
        for q in (.88, -.88): cil(x, y, z+q*k, .42*k, .12, l, 'Z')
        luz('POINT', (x, y-.4, z-.2), 420*k, '#ffb765', .8)
    luz('AREA', (-13, -7, 6), 1500, '#dfeaff', 4, (2, 0, -1)); luz('AREA', (3, -9, 7), 420, '#ffd9a0', 5, (0, 0, 0))
    if movil: persp((.4, -17, 1.3), (.4, 0, .75), 34, 720, 1440, 15, .5)
    else: persp((0, -15, 1.2), (0, 0, .75), 33, 1600, 900, 13, .5)
    C.scene.cycles.max_bounces = 4; saca('fondo-movil' if movil else 'fondo', 30)

F = {'cajon1': lambda: cajon(0), 'cajon2': lambda: cajon(1), 'cajon3': lambda: cajon(2), 'etiqueta': etiqueta, 'placa': placa, 'anilla': anilla, 'abierto': abierto, 'armario': armario, 'papel': hojapapel, 'laton': placaBoton, 'mortero': mortero, 'tarro': tarro, 'fondo': lambda: interior(0), 'fondo-movil': lambda: interior(1)}
for p in PIEZAS: F[p]()
