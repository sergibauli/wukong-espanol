# Arte de la botica de palabras (diccionario). Uso: python3 scripts/botica-arte/botica.py SALIDA pieza [pieza…] [--rapido]
# Piezas: cajon-A1…B2 cajon-ebano (frentes de laca, un color por nivel) · abierto-A1…B2 · etiqueta placa anilla armario papel laton
#         mortero tarro fondo · cielo aro rama farol (la puerta de luna, por capas) · pincel
#         tablilla-A1…B2 borla (cada palabra del diccionario)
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
def bolas(lista, mat):
    # muchas bolas en una sola malla: [(x, y, z, r, escala)]
    n, a = 14, 8; vs, fs = [], []
    for x, y, z, r, sc in lista:
        b = len(vs); vs += [(x+r*sc[0]*math.sin(math.pi*j/a)*math.cos(2*math.pi*i/n), y+r*sc[1]*math.sin(math.pi*j/a)*math.sin(2*math.pi*i/n), z+r*sc[2]*math.cos(math.pi*j/a)) for j in range(a+1) for i in range(n)]
        fs += [(b+j*n+i, b+j*n+(i+1) % n, b+(j+1)*n+(i+1) % n, b+(j+1)*n+i) for j in range(a) for i in range(n)]
    me = D.meshes.new('bs'); me.from_pydata(vs, [], fs); o = D.objects.new('bs', me); C.collection.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o.modifiers.new('s', 'SUBSURF').render_levels = 1; return o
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

LACA = {'A1': ('#063d2b', '#0d6446', '#1f8a62'), 'A2': ('#5a0c0a', '#8d1813', '#b5291c'), 'B1': ('#0a2850', '#154a83', '#2a6bad'), 'B2': ('#2b1050', '#4d2282', '#7040ab')}
def laca(k):
    # laca pulida en muchas capas: color hondo con nubes apenas visibles y polvo de oro
    a, b, c = LACA[k]; m = M('laca'+k); r = m.ruido(m.pos((.5, 1, 1.3)), 1.1, 5, 1.6); g = m.ruido(m.pos(), 46, 2)
    col = m.n('MixRGB', {0: m.rampa(g, [(.68, 0.), (.74, .55)]), 1: m.rampa(r, [(.3, a), (.52, b), (.74, c)]), 2: srgb('#e8b655')}).outputs[0]
    return m.fin(Base_Color=col, Roughness=.3, Coat_Weight=1, Coat_Roughness=.07, Normal=m.bump(r, .05, .02))
# ---- piezas (1 unidad = 100 px) ----
def ebano():
    m = M('ebano'); r = m.ruido(m.pos((.4, 1, 5)), 2, 7, 1.2)
    return m.fin(Base_Color=m.rampa(r, [(.3, '#1a0a0c'), (.7, '#3b1518')]), Roughness=.3, Coat_Weight=1, Coat_Roughness=.08, Normal=m.bump(r, .1, .02))
def marco_oro(w, h, y, g, l):
    for z in (1, -1): caja(0, y, z*h/2, w+g, g, g, l, g*.4)
    for x in (1, -1): caja(x*w/2, y, 0, g, g, h, l, g*.4)
def cajon(k):
    nueva(); luces(); m = ebano() if k == 'ebano' else laca(k)
    luz('AREA', (-1, -5, 5), 160, '#fff4e0', 6)                      # brillo largo de la laca
    caja(0, .3, 0, 5.56, .4, 1.76, m, .07, 5); caja(0, .02, 0, 5.12, .3, 1.32, m, .06, 5)
    marco_oro(5.3, 1.5, .1, .055, laton(.16))            # filete de oro embutido
    orto(5.6, 1120, 360); saca('cajon-'+k, 72, .35)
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
def abierto(k):
    nueva(); m = laca(k); d = madera(1, 3); l = laton(.18); random.seed(4)
    luz('AREA', (-4, -7, 8), 900, '#ffe3b8', 3); luz('AREA', (6, -5, 4), 260, '#bcd0ff', 4)
    W, F, H = 9.6, 3.6, 1.7
    caja(0, 0, 0, W, .34, H, m, .08, 5); caja(0, -.2, 0, W-.5, .2, H-.42, m, .06, 5); marco_oro(W-.28, H-.24, -.16, .07, l)
    for x in (1, -1): caja(x*(W/2-.3), F/2, -.05, .2, F, H-.3, d, .03)
    caja(0, F/2, -.75, W-.5, F, .12, d, 0); caja(0, F, -.05, W-.4, .2, H-.3, d, .03)
    for x in (-1.6, 1.6): caja(x, F/2, -.1, .1, F-.2, H-.5, d, .02)
    marco_oro(3.3, .84, -.36, .1, l); caja(0, -.31, 0, 3.2, .04, .76, papel(), 0)
    # nubes de oro en relieve a los lados de la etiqueta
    for s in (1, -1): voluta(s*2.32, -.33, -.05, .3, s, l)
    for x in (-3.25, 3.25): cil(x, -.34, .05, .36, .08, l, bis=.03); bola(x, -.44, .05, .12, l)
    flor = {'A1': '#f5dfe4', 'A2': '#f2c14e', 'B1': '#e9eefc', 'B2': '#f0b7d8'}[k]; cuenta = LACA[k][2]
    pet = liso(flor, .6, Subsurface_Weight=.3); cen = liso('#e3a92c', .6)
    ps, cs = [], []
    for i in range(46):
        x, y, z = random.uniform(-4.2, -1.95), random.uniform(.5, F-.4), random.uniform(.15, .5); f = random.uniform(.13, .2)
        for q in range(5): t = q*1.2566+i; ps.append((x+math.cos(t)*f, y+math.sin(t)*f, z, f*.72, (1, 1, .35)))
        cs.append((x, y, z+.05, f*.3, (1, 1, 1)))
    bolas(ps, pet); bolas(cs, cen)
    cu = liso(cuenta, .12, Coat_Weight=1); oro = laton(.15)
    js = [(random.uniform(1.85, 4.2), random.uniform(.45, F-.4), random.uniform(.05, .42), random.uniform(.11, .18), (1, 1, 1)) for i in range(130)]; bolas([j for i, j in enumerate(js) if i % 6], cu); bolas(js[::6], oro)
    for i in range(7): o = caja(random.uniform(-.8, .8), .6+i*.42, .25, 2.5, .05, 1.35, papel(), .01); o.rotation_euler = (-.12, 0, random.uniform(-.05, .05))
    luz('POINT', (0, 1.6, 1.3), 260, '#ffc45e', .5)                   # la luz que guarda dentro
    orto(10, 1200, 480, (0, -14, 9.2), (0, .85, .18)); saca('abierto-'+k, 80, .45)
def curva(pts, r, mat):
    c = D.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*p[:3], 1); q.radius = r*(p[3] if len(p) > 3 else 1)
    o = D.objects.new('c', c); C.collection.objects.link(o); c.materials.append(mat); s.use_smooth = True; return o
def voluta(x, y, z, t, s, mat, r=.13):
    # nube de la buena suerte (祥云): espiral que se abre en cola
    pts = [(x+s*math.cos(a)*t*(.16+.84*u), y, z+math.sin(a)*t*(.16+.84*u), .7+.5*math.sin(u*3.1)) for u in [i/60 for i in range(61)] for a in [u*8.6+.6]]
    fx, _, fz, _ = pts[-1]; pts += [(fx-s*t*1.5*u, y, fz-t*.5*math.sin(u*2.6)-t*.1*u, .9*(1-u)+.12) for u in [i/20 for i in range(1, 21)]]
    curva(pts, t*r, mat); bola(x, y, z, t*.2, mat)
def armario():
    nueva(); luz('AREA', (-3.5, -6, 6), 620, '#ffe6bf', 3); luz('AREA', (0, -9, -4), 60, '#ffc98a', 5); luz('AREA', (-1, -6, 9), 260, '#fff0d8', 5); m = ebano(); l = laton(.17)
    W, H = 12, 9
    caja(0, .5, H/2-.55, W-.1, 1, 1.0, m, .06); caja(0, .2, H/2-.12, W-.02, 1.4, .22, m, .07, 5); caja(0, .3, H/2-1.02, W-.3, 1.2, .14, m, .05, 4)
    caja(0, .5, -H/2+.36, W-.1, 1, .7, m, .06); caja(0, .2, -H/2+.68, W-.3, 1.3, .12, m, .05, 4)
    for z in (H/2-.26, H/2-.93, -H/2+.6, -H/2+.1): caja(0, -.2 if z > 0 else -.12, z, W-.12, .7, .05, l, .02)
    for x in (1, -1):
        caja(x*(W/2-.32), .5, 0, .56, 1, H-.2, m, .06); caja(x*(W/2-.1), -.03, -.3, .05, .1, H-2.1, l, .02); caja(x*(W/2-.55), -.03, -.3, .05, .1, H-2.1, l, .02)
        voluta(x*(W/2-.5), -.2, H/2-.6, .24, x, l, .16); voluta(x*(W/2-1.02), -.2, H/2-.52, .15, x, l, .17)
        voluta(x*(W/2-.5), -.2, -H/2+.36, .16, x, l, .17)
    orto(W, 1200, 900); saca('armario', 80, .45)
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
    orto(3.3, 360, 460, (0, -10, 4), (0, 0, 1.8)); saca('tarro')
def interior():
    """La botica de noche: pared de cajones de laca, estantes de porcelana y faroles rojos."""
    nueva(); C.scene.render.film_transparent = False; mundo(.16, '#070b1e', '#24305e'); random.seed(3)
    ms = [laca(k) for k in LACA]; osc = madera(0, 7); l = laton(.25); pa = papel()
    AW, AH = 1.5, .72; caja(0, 1.2, 0, 40, .3, 16, osc, 0)
    moldes = []                                                      # un cajón por color; los demás son copias de la misma malla
    for mt in ms:
        n0 = len(C.collection.objects); caja(0, .78, 0, AW-.09, .5, AH-.09, mt, .03); marco_oro(AW-.2, AH-.2, .53, .02, l); caja(0, .52, .1, .7, .03, .26, pa, 0); toro(0, .48, -.16, .1, .018, l)
        moldes.append(list(C.collection.objects)[n0:])
    for i in range(-10, 11):
        for j in range(6):
            for o in random.choice(moldes): c = o.copy(); C.collection.objects.link(c); c.location += Vector((i*AW, 0, -2.6+j*AH))
    for o in sum(moldes, []): D.objects.remove(o)
    jar = [ceramica('#5d8f78', '#8fbfa3', '#c2dcc4'), ceramica('#d9d3c2', '#efe9da', '#f8f4ea'), ceramica('#173a7e', '#3f6fc0', '#e7ecf5'), ceramica('#7e1a14', '#a82a1c', '#cf4a30')]
    for e in range(3):
        z = 1.25+e*1.75; caja(0, .3, z, 34, 1.7, .14, osc, .03); caja(0, -.56, z, 34, .04, .05, l, 0)
        for x in range(-16, 17, 4): caja(x+.5, .4, z+.8, .16, 1.4, 1.7, osc, .02)
        x = -15
        while x < 15:
            r = random.uniform(.34, .5); t = r*random.uniform(2.1, 2.7); g = random.choice(jar)
            if (x-.5) % 4 > r and (x-.5) % 4 < 4-r:
                giro([(0, 0), (.62*r, 0), (.8*r, .15*t), (r, .5*t), (.92*r, .74*t), (.55*r, .9*t), (.56*r, .96*t), (.68*r, .97*t), (.62*r, t), (.2*r, 1.08*t), (.14*r, 1.12*t), (0, 1.15*t)], g, (x, .1, z+.07), 40)
            x += r*2+random.uniform(.12, .4)
    caja(0, -4.4, -3.6, 40, 4.6, .3, madera(0, 3), .06)
    for x in (-8.5, -3.2, 2.6, 8.4): luz('POINT', (x, -2.4, 2.9), 520, '#ff9a4a', .8)
    luz('AREA', (10, -9, 5), 1500, '#7d9bff', 5, (3, 0, 0)); luz('AREA', (-10, -9, 6), 500, '#7d9bff', 5, (-3, 0, 0))
    persp((0, -15, 1.2), (0, 0, .75), 33, 1600, 900, 13, .7); C.scene.cycles.max_bounces = 4; saca('fondo', 26)
def degradado(cs, tinta=0):
    m = M('grad'); z = m.n('SeparateXYZ', {0: m.n('TexCoord').outputs['Generated']}).outputs[2]; col = m.rampa(z, cs)
    if tinta:   # aguada: vetas que bajan por la ladera y se pierden en la niebla
        v = m.mate('ADD', m.mate('MULTIPLY', m.ruido(m.pos((2.4, 1, .55)), 1.6, 9, 1.6, .68), .7), m.mate('MULTIPLY', m.ruido(m.pos(), .5, 4), .3))
        lad = m.mate('MULTIPLY', m.rampa(z, [(cs[0][0], 0.), (cs[1][0], 1.)]), tinta)
        col = m.n('MixRGB', {0: lad, 1: col, 2: m.n('MixRGB', {0: 1., 1: col, 2: m.rampa(v, [(.36, .3), (.5, .95), (.66, 1.9)])}, blend_type='MULTIPLY').outputs[0]}).outputs[0]
    m.n('OutputMaterial', {0: m.n('Emission', {0: col, 1: 1.}).outputs[0]}); return m.m
MUNDOS = {  # cielo de abajo arriba · astro (color, x, z, radio, halo) · montes (alto, niebla) · agua (oscura, clara, brillo)
    'A1': ([(0, '#ffe2a0'), (.34, '#ffc98a'), (.58, '#8fd2b4'), (1, '#1f7f86')], ('#fff3c4', -1.6, 1.5, 1.05, '#fff0b0'), [('#8cc7a4', '#ffe3ac'), ('#5cab86', '#e6e2a4'), ('#2f8465', '#a9d3a0'), ('#175a44', '#6fb48a'), ('#0a3529', '#2f7f5c')], ('#2c8a7c', '#9fdcc0', '#fff0b0')),
    'A2': ([(0, '#e8a07c'), (.36, '#a3629a'), (.6, '#3f3f8c'), (1, '#101a4a')], ('#ffe0a6', 2.5, 2.5, 1.4, '#ffe0a6'), [('#6f6aa3', '#d9a2a0'), ('#4b5490', '#b288a4'), ('#2f4274', '#80709c'), ('#1a2c56', '#4f5583'), ('#0c1834', '#27345e')], ('#1b2a55', '#3d4a80', '#ffd79a')),
    'B1': ([(0, '#eef3f2'), (.36, '#c2d9e6'), (.62, '#6f9fc6'), (1, '#1d4a86')], ('#ffffff', 2.2, 2.4, 1.15, '#f2fbff'), [('#a9c4d8', '#f4f8f8'), ('#7199ba', '#e4eef2'), ('#3f6c98', '#c4d9e4'), ('#1f4672', '#8fb2cc'), ('#0d2748', '#4d7ba3')], ('#5f8fb4', '#d9ebf2', '#ffffff')),
    'B2': ([(0, '#ffd070'), (.3, '#ff8a3c'), (.6, '#b4263a'), (1, '#3a0d3c')], ('#ffe9a0', .1, 1.5, 1.75, '#ffd060'), [('#c8553e', '#ffc06a'), ('#99303a', '#f58d4a'), ('#6b1c38', '#d0573c'), ('#431232', '#8f2c3a'), ('#220a22', '#5a1a34')], ('#5c1832', '#c4503a', '#ffdf80')),
}
def suave(ps, n=10):
    # Catmull-Rom por los puntos dados
    P = [Vector(p) for p in (ps[0], *ps, ps[-1])]; q = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]
        for j in range(n): t = j/n; q.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return q+[tuple(P[-1])]
def bambu():
    # bosque de cañas a los dos lados
    ca = [degradado([(0, a), (1, b)]) for a, b in (('#0b3d2a', '#1f7a4c'), ('#115238', '#3c9a5c'), ('#1d6b48', '#74bd72'))]; random.seed(4)
    for i in range(26):
        lado = 1 if i % 2 else -1; f = i/26; x = lado*random.uniform(2.4+.5*f, 4.9); y = 4-f*3; r = .05+.1*f; m = ca[min(2, int((1-f)*3))]; inc = random.uniform(-.018, .018); z = -5.2
        while z < 5.4:
            h = random.uniform(.75, .95); cil(x+inc*(z+5), y, z+h/2, r, h-.035, m, 'Z', .015); z += h
            if random.random() < .6 and z > -1.5:
                for k in range(5):
                    a = random.uniform(-.9, .5)-(1.57 if lado > 0 else 1.57)*0; L = random.uniform(.5, .95); d = -lado if random.random() < .7 else lado
                    q = Vector((x+inc*(z+5), y-.1, z)); e = q+Vector((d*L*math.cos(a), 0, L*math.sin(a)-.12)); n = Vector((-(e-q).z, 0, (e-q).x)).normalized()*.075; c = q.lerp(e, .4)
                    me = D.meshes.new('h'); me.from_pydata([tuple(q), tuple(c+n), tuple(e), tuple(c-n)], [], [(0, 1, 2, 3)]); o = D.objects.new('h', me); C.collection.objects.link(o); me.materials.append(m)
def tejadillo(px, y, z, w, h, mat, filo):
    pts = [(-w, .1), (-w*.9, 0), (w*.9, 0), (w, .1), (w*.8, h*.38), (w*.62, h), (-w*.62, h), (-w*.8, h*.38)]
    for esc, m, yy in ((1.0, filo, y), (.965, mat, y-.02)):
        me = D.meshes.new('t'); me.from_pydata([(px+a*esc, yy, z+b*esc+(.02 if esc < 1 else 0)) for a, b in pts], [], [tuple(range(8))]); o = D.objects.new('t', me); C.collection.objects.link(o); me.materials.append(m)
def palacio():
    # la Ciudad Prohibida a contraluz: salón central y dos alas
    m, c, fi, lu = degradado([(0, '#2a0a22'), (1, '#57142c')]), degradado([(0, '#4a1022'), (1, '#8a2430')]), emite('#ffc860', 1.), emite('#ffd27a', 1.5)
    for px, w, z, y in ((-3.5, 1.25, -2.9, 2.6), (3.5, 1.25, -2.9, 2.6), (0, 2.3, -2.75, 2.4)):
        alto = .75 if w > 2 else .5; caja(px, y+.1, z-.75, w*1.75, .05, .5, m, 0); caja(px, y, z, w*1.5, .05, alto+.3, c, 0); n = 9 if w > 2 else 5
        for k in range(n): caja(px+(k-(n-1)/2)*w*1.4/n, y-.05, z-.03, w*.085, .02, alto*.62, lu, 0)
        tejadillo(px, y-.1, z+alto*.5, w*1.08, .5, m, fi)
        if w > 2: caja(px, y, z+1.02, w*1.05, .05, .36, c, 0); [caja(px+(k-3)*.29, y-.05, z+1.0, .13, .02, .2, lu, 0) for k in range(7)]; tejadillo(px, y-.1, z+1.16, w*.82, .62, m, fi)
    for k in range(5): caja(0, 2.2-.02*k, -3.5-.1*k, 3+.5*k, .02, .05, fi if k % 2 == 0 else m, 0)
def pinar():
    # pino de tinta sobre un peñasco, barca y grullas
    t = degradado([(0, '#08192e'), (1, '#1d3f63')]); random.seed(9)
    for ps, g in (([(-5.2, 2, -4.4), (-4.1, 2, -2.9), (-3.9, 2, -1.3), (-3.0, 2, -.1), (-2.7, 2, 1.0), (-1.5, 2, 1.5)], .13), ([(-3.9, 2, -1.3), (-4.6, 2, -.2), (-4.8, 2, .8)], .08), ([(-3.4, 2, -.6), (-2.4, 2, -.7), (-1.7, 2, -.4)], .06), ([(-2.8, 2, .7), (-3.5, 2, 1.5), (-3.6, 2, 2.0)], .06)):
        q = suave(ps); bolas([(x, y, z, g*(1.25-.75*i/len(q)), (1, 1, 1.6)) for i, (x, y, z) in enumerate(q)], t); curva(q, g*.72, t)
    for x, z, w in ((-1.5, 1.6, 1.0), (-2.9, 1.3, .8), (-4.7, .9, .9), (-1.7, -.35, .9), (-3.7, 2.1, 1.0), (-2.5, 2.3, .6)):
        for k in range(130): a = random.uniform(.1, 3.04); L = random.uniform(.18, .36); u = random.uniform(-1, 1); x0 = x+u*w; z0 = z+random.uniform(-.08, .16)*(1-u*u); curva([(x0, 1.9, z0), (x0+L*math.cos(a), 1.9, z0+L*math.sin(a)*.75)], .014, t)
    for x, z, e in ((.7, 3.4, .6), (1.5, 2.9, .42), (-.1, 2.8, .34)):
        b = emite('#ffffff', 1.)
        for ps, g in (([(x-e*1.1, 1.8, z+e*.2), (x-e*.55, 1.8, z+e*.5), (x, 1.8, z)], .05), ([(x, 1.8, z), (x+e*.4, 1.8, z+e*.62), (x+e*1.1, 1.8, z+e*.5)], .05), ([(x-e*.75, 1.8, z-e*.28), (x-e*.3, 1.8, z-.02), (x+e*.2, 1.8, z), (x+e*.7, 1.8, z+e*.12)], .075)):
            q = suave(ps); bolas([(X_, Y_, Z_, g*e*2*math.sin(math.pi*(.12+.8*i/len(q)))+.004, (1.5, 1, 1)) for i, (X_, Y_, Z_) in enumerate(q)], b)
    curva([(1.2, 1.5, -4.15), (1.7, 1.5, -4.35), (2.6, 1.5, -4.35), (3.2, 1.5, -4.1)], .09, t); caja(2.2, 1.5, -4.12, .7, .05, .3, t, .02); bola(1.55, 1.5, -4.0, .1, emite('#ffce7a', 1.5))
def cielo(k='A2'):
    # 10 × 10. Noche tras la puerta: luna, cinco cordilleras con niebla, pagoda encendida y agua
    from mathutils import noise as N
    nueva(); C.scene.render.film_transparent = False; mundo(0); random.seed(7)
    cie, (ast, X, Z, R, hal), cs, (a0, a1, a2) = MUNDOS[k]
    caja(0, 9, 0, 12, .01, 12, degradado(cie), 0)
    for i in range(130 if k == 'A2' else 0): bola(random.uniform(-5, 5), 8.8, random.uniform(0, 5), random.uniform(.007, .022), emite('#fff2d8', 1.2))
    O.mesh.primitive_plane_add(size=9, location=(X, 8.4, Z), rotation=(math.pi/2, 0, 0)); m = M('halo')
    g = m.mate('POWER', m.n('TexGradient', {0: m.n('Mapping', {0: m.n('TexCoord').outputs['Object'], 'Scale': (.25, .25, .25)}).outputs[0]}, gradient_type='SPHERICAL').outputs[1], 2.2)
    m.n('OutputMaterial', {0: m.n('MixShader', {0: m.mate('MULTIPLY', g, .95), 1: m.n('BsdfTransparent').outputs[0], 2: m.n('Emission', {0: srgb(hal), 1: 1.}).outputs[0]}).outputs[0]}); pon(m.m)
    m = M('luna'); r = m.ruido(m.pos((1, 1, 1), (3, 1, 2)), .9, 7, .6); m.n('OutputMaterial', {0: m.n('Emission', {0: m.rampa(r, [(.38, '#e9c98c'), (.55, '#ffeec2'), (.7, '#fffaea')] if k == 'A2' else [(0, ast), (1, ast)]), 1: 1.05}).outputs[0]}); cil(X, 8.2, Z, R, .001, m.m, bis=0)
    for k_, (alto, niebla) in enumerate(cs):
        base = 1.0-k_*.95-(.5 if k == 'B2' else 0); vs, fs, n = [], [], 500
        for i in range(n+1):
            x = -6+12*i/n; h = base+(1.9-.22*k_)*abs(N.noise((x*.42+k_*7.7, k_*3.1, 0)))**.8*1.7+.22*N.noise((x*2.2, k_, 4))+.05*N.noise((x*9, k_, 2))-.12
            if k_ > 2: h += .06*max(0, math.sin(x*38+k_))*abs(N.noise((x*3, 1, k_)))*2
            vs += [(x, 7-k_, -5.5), (x, 7-k_, h)]
        for i in range(n): fs.append((2*i, 2*i+2, 2*i+3, 2*i+1))
        me = D.meshes.new('m'); me.from_pydata(vs, [], fs); o = D.objects.new('m', me); C.collection.objects.link(o)
        t = (base+5.5-1.0)/(max(v[2] for v in vs)+5.5); me.materials.append(degradado([(max(0, t-.10), niebla), (min(.99, t+.17), alto)], .85))
    # pagoda de cinco pisos sobre la cordillera cercana
    px, pz = -2.75, -1.35; tej = liso('#0d1430', .9); tej = degradado([(0, '#0d1532'), (1, '#1b2750')]); lu = emite('#ffb648', 1.5)
    if k == 'A1': bambu()
    if k == 'B1': pinar()
    if k == 'B2': palacio()
    for q in range(5 if k == 'A2' else 0):
        w = 1.25-q*.17; z = pz+q*.62; caja(px, 2.6, z, w*.62, .1, .4, tej, 0)
        for v in range(-1, 2): caja(px+v*w*.18, 2.5, z, w*.11, .02, .24, lu, 0)
        pts = [(px-w*.8, z+.27), (px-w*.5, z+.24), (px-w*.3, z+.38), (px+w*.3, z+.38), (px+w*.5, z+.24), (px+w*.8, z+.27), (px+w*.56, z+.17), (px-w*.56, z+.17)]
        me = D.meshes.new('t'); me.from_pydata([(a, 2.4, b) for a, b in pts], [], [tuple(range(8))]); o = D.objects.new('t', me); C.collection.objects.link(o); me.materials.append(tej)
    if k == 'A2': caja(px, 2.5, pz+5*.62-.05, .05, .02, .55, tej, 0)
    # el río recoge la luna y las luces de la orilla
    w = M('rio'); v = w.pos((.35, 1, 5)); n = w.ruido(v, 2.2, 5, .6); x = w.n('SeparateXYZ', {0: w.n('TexCoord').outputs['Object']}).outputs[0]
    br = w.mate('MULTIPLY', w.rampa(w.mate('ABSOLUTE', w.mate('SUBTRACT', x, X), 0), [(0, 1.), (.35, 0.)]), w.rampa(n, [(.5, 0.), (.62, 1.)]))
    w.n('OutputMaterial', {0: w.n('Emission', {0: w.n('MixRGB', {0: br, 1: w.rampa(n, [(.35, a0), (.7, a1)]), 2: srgb(a2)}).outputs[0], 1: 1.}).outputs[0]}); caja(0, 1.9, -5.0, 12, .01, 1.9, w.m, 0)
    for i in range(18 if k == 'A2' else 0): caja(random.uniform(-4.8, 1.0), 1.6, -4.02+random.uniform(0, .16), .07, .02, .07, lu, 0)
    orto(10, 1000, 1000); saca('cielo-'+k, 32, 0, 'Standard')
def aro():
    # la puerta de luna: aro de ébano con filetes de oro y ocho nubes
    nueva(); mundo(.4, '#151a3a', '#ffdfa8'); luz('AREA', (-5, -9, 8), 1300, '#ffdca0', 4); luz('AREA', (6, -8, -5), 420, '#8ea6ff', 5); l = laton(.16)
    m = liso('#571012', .22, Coat_Weight=1, Coat_Roughness=.06)
    toro(0, .2, 0, 4.62, .3, m); toro(0, 0, 0, 4.36, .06, l); toro(0, 0, 0, 4.88, .07, l); toro(0, -.06, 0, 4.5, .02, l); toro(0, -.06, 0, 4.74, .02, l)
    for k in range(16):
        a = math.pi*2*k/16; n0 = len(C.collection.objects); voluta(0, 0, 0, .15, 1 if k % 2 else -1, l, .2)
        for o in list(C.collection.objects)[n0:]: o.rotation_euler = (0, -a+math.pi/2, 0); o.location = (4.62*math.cos(a), -.18, 4.62*math.sin(a))
    orto(10, 1100, 1100); saca('aro', 64, .6)
def rama():
    # ciruelo en flor (梅): entra por la izquierda y cuelga
    nueva(); luz('AREA', (-3, -7, 6), 700, '#ffe9d0', 3); luz('AREA', (6, -4, 3), 320, '#9db4ff', 4); random.seed(12)
    m = M('corteza'); r = m.ruido(m.pos((1, 1, 1)), 5, 8, 1.); cor = m.fin(Base_Color=m.rampa(r, [(.35, '#1c0e0c'), (.65, '#5a3528')]), Roughness=.85, Normal=m.bump(r, .8, .06))
    pet = [liso(c, .55, Subsurface_Weight=.35) for c in ('#f7a8b8', '#fbd0d6', '#e8687e')]; cen = liso('#ffd45e', .5); fl = []
    def crece(x, z, a, r, n, y=0):
        pts = []
        for i in range(n):
            pts.append((x, y, z, r*(1-.75*i/n))); a += random.uniform(-.24, .22); x += math.cos(a)*.2; z += math.sin(a)*.2; y += random.uniform(-.03, .03)
            if i > 3 and random.random() < .3: fl.append((x, y, z))
            if r > .03 and i > 2 and random.random() < .19: crece(x, z, a+random.choice((-1, 1))*random.uniform(.5, .95), r*(1-.75*i/n)*.6, int(n*.55), y)
        curva(pts, 1, cor); fl.append((x, y, z))
    crece(-5.2, 1.6, .02, .16, 34); crece(-5.2, .9, -.45, .09, 15)
    ps, cs = [[], [], []], []
    for x, y, z in fl:
        f = random.uniform(.1, .17); t0 = random.uniform(0, 6); q = random.choice(ps); y -= .12
        for k in range(5): t = t0+k*1.2566; q.append((x+math.cos(t)*f, y, z+math.sin(t)*f, f*.7, (1, .38, 1)))
        cs.append((x, y-.05, z, f*.26, (1, 1, 1)))
    for q, mt in zip(ps, pet): bolas(q, mt)
    bolas(cs, cen)
    orto(10, 1000, 760); saca('rama', 48, .5)
def farol3():
    nueva(); luz('AREA', (-3, -6, 5), 160, '#ffe3b8', 3); l = laton(.16); m = M('seda'); z = m.n('SeparateXYZ', {0: m.n('TexCoord').outputs['Object']}).outputs[2]
    borde = m.n('LayerWeight', {0: .35}).outputs['Facing']; hot = m.rampa(m.mate('ADD', borde, m.mate('MULTIPLY', m.mate('ABSOLUTE', z, 0), .28)), [(.05, '#ffd58a'), (.3, '#ff7a2c'), (.62, '#d2200f'), (1, '#6b0a08')])
    m.n('OutputMaterial', {0: m.n('Emission', {0: hot, 1: 1.25}).outputs[0]}); perf = [(.42+.78*math.sin(math.pi*u)**.62, -.95+1.9*u) for u in [i/24 for i in range(25)]]; giro(perf, m.m)
    for k in range(18): a = math.pi*2*k/18; curva([((r+.012)*math.cos(a), (r+.012)*math.sin(a), h) for r, h in perf], .014, l)
    for q in (1, -1): cil(0, 0, q*.98, .5, .14, l, 'Z', .04); cil(0, 0, q*1.1, .3, .12, l, 'Z', .03)
    curva([(0, 0, 1.1), (0, 0, 2.6)], .025, l); rojo = liso('#c01a12', .6); bola(0, 0, -1.32, .13, liso('#1f8a62', .1, Coat_Weight=1)); bola(0, 0, -1.55, .15, rojo)
    for k in range(40): a = k*2.4; r = .13*math.sqrt(k/40); curva([(r*.5*math.cos(a), r*.5*math.sin(a), -1.55), (r*math.cos(a), r*math.sin(a), -2.55-.05*math.sin(k))], .012, rojo)
    orto(2.7, 300, 580, (0, -10, 0), (0, 0, 0)); saca('farol', 48, .1, 'Standard')
def pincel():
    # pincel de caligrafía inclinado; la punta queda abajo a la izquierda
    nueva(); luz('AREA', (-4, -6, 5), 520, '#fff0d8', 2.5); luz('AREA', (5, -4, -1), 160, '#a9bcff', 3); l = laton(.16)
    b = M('bambu'); r = b.ruido(b.pos((6, 6, .5)), 3, 6); b = b.fin(Base_Color=b.rampa(r, [(.3, '#7a3f12'), (.7, '#c98a3d')]), Roughness=.25, Coat_Weight=.8)
    h = M('pelo'); z = h.n('SeparateXYZ', {0: h.n('TexCoord').outputs['Object']}).outputs[2]; h = h.fin(Base_Color=h.rampa(h.mate('DIVIDE', z, 1.0), [(.42, '#0b0a10'), (.6, '#6a5a4a'), (.85, '#efe2c6')]), Roughness=.5, Normal=h.bump(h.ruido(h.pos((30, 30, 1)), 3, 4), .5, .03))
    os = [giro([(0, 0), (.02, .05), (.1, .3), (.19, .62), (.2, .85), (.16, 1.0)], h), giro([(.17, .95), (.19, 1.0), (.17, 1.32), (.15, 1.36)], l), giro([(.135, 1.3), (.14, 1.4), (.13, 4.6), (.12, 4.7)], b), giro([(.13, 4.62), (.15, 4.7), (.13, 4.95), (.05, 5.05), (0, 5.06)], l)]
    for o in os: o.rotation_euler = (0, .55, 0); o.location = (-1.35, 0, -2.15)
    orto(4.6, 420, 420); saca('pincel', 56, .5)

def puerta():
    # hoja izquierda de la puerta: laca bermellón, clavos de oro y aldaba de león; la derecha es su espejo
    nueva(); luz('AREA', (-4, -9, 8), 1500, '#ffe3b8', 4); luz('AREA', (5, -8, -4), 380, '#8ea6ff', 5); l = laton(.17); W, H = 5, 9
    caja(0, .3, 0, W, .5, H, laca('A2'), .04); marco_oro(W-.3, H-.3, -.02, .12, l)
    for z in range(8):
        for x in range(5): bola(-1.8+x*.86, .02, 3.55-z*1.01, .19, l, (1, .7, 1))
    for z in (4.1, -4.1): caja(0, -.02, z, W-.7, .06, .32, l, .04)
    for z in (0, ): cil(1.75, -.06, z, .62, .12, l, bis=.05); cil(1.75, -.14, z, .48, .1, laton(.3, False), bis=.05); bola(1.75, -.3, z+.05, .3, l, (1, .8, .9)); bola(1.75, -.5, z-.05, .13, l)
    for s in (1, -1): bola(1.75+s*.14, -.5, .16, .06, liso('#140a08', .1)); voluta(1.75+s*.3, -.22, .3, .16, s, l, .2)
    toro(1.75, -.5, -.42, .42, .065, l)
    orto(5, 700, 1260); saca('puerta', 64, .45)
PIEDRA = {'A1': ('#04422a', '#17875a', '#b4eccb'), 'A2': ('#5c060b', '#b5181d', '#ff9f7a'), 'B1': ('#081f5c', '#1d55b8', '#e9d08a'), 'B2': ('#260a52', '#6428b4', '#efd2ff')}
def piedra(k):
    # jade, ágata, lapislázuli o amatista: vetas claras, pulida y algo translúcida
    a, b, c = PIEDRA[k]; m = M('piedra'); r = m.ruido(m.pos((1, 1, 1.4)), 1.5, 8, 1.6, .6); v = m.ruido(m.pos((1, 1, 1), (3, 1, 7)), 3.2, 6, 2.2, .7)
    f = m.n('MixRGB', {0: m.rampa(v, [(.56, '#000000'), (.64, '#8a8a8a')]), 1: m.rampa(r, [(.32, a), (.62, b)]), 2: srgb(c)}).outputs[0]
    m.n('OutputMaterial', {0: m.n('BsdfPrincipled', {'Base Color': f, 'Roughness': .14, 'Coat Weight': 1., 'Coat Roughness': .03, 'Subsurface Weight': .12}).outputs[0]}); return m.m
def silueta(W, H, r, nube=0, n=10):
    # placa de esquinas hundidas (海棠) y, arriba, una cabeza de ruyi
    q = []
    for cx, cz, a0 in ((W, H, 270), (-W, H, 0), (-W, -H, 90), (W, -H, 180)):
        q += [(cx+r*math.cos(math.radians(a0-90*i/n)), cz+r*math.sin(math.radians(a0-90*i/n))) for i in range(n+1)]
        if cz > 0 and cx > 0 and nube: q += [(nube*(1-2*i/24), H+nube*.42*math.sin(math.pi*i/24)**.75) for i in range(25)]
    return q
def losa(ps, y, gr, mat, bis=.05):
    c = D.curves.new('losa', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = gr; c.bevel_depth = bis; c.bevel_resolution = 5; s = c.splines.new('POLY'); s.points.add(len(ps)-1); s.use_cyclic_u = True
    for q, (x, z) in zip(s.points, ps): q.co = (x, z, 0, 1)
    o = D.objects.new('losa', c); C.collection.objects.link(o); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, y, 0); c.materials.append(mat); return o
def tablilla(k):
    # tablilla de los deseos (许愿牌): cada palabra cuelga de una; el centro claro es para el texto
    nueva(); luces(); luz('AREA', (-2, -6, 6), 260, '#fff4e0', 3); l = laton(.16); W, H = 2.0, 1.0
    p = silueta(W, H, .30, .52); losa(p, 0, .10, piedra(k)); curva([(x, -.17, z) for x, z in p]+[(p[0][0], -.17, p[0][1])], .042, l)
    m = M('nacar'); r = m.ruido(m.pos((1, 1, 1)), 2.2, 6, .8); m.n('OutputMaterial', {0: m.n('BsdfPrincipled', {'Base Color': m.rampa(r, [(.3, '#fbeccb'), (.7, '#fffaec')]), 'Roughness': .34, 'Coat Weight': .35}).outputs[0]})
    i = [(x, z+.10) for x, z in silueta(W-.20, H-.27, .22)]; losa(i, -.10, .06, m.m, .03); curva([(x, -.21, z) for x, z in i]+[(i[0][0], -.21, i[0][1])], .026, l)
    for s in (1, -1): voluta(s*.28, -.2, -.845, .17, s, l, .13); voluta(s*.98, -.2, -.845, .13, -s, l, .13); bola(s*1.86, -.18, -.10, .05, l)
    bola(0, -.2, -.85, .085, l); toro(0, -.18, 1.06, .085, .032, l); orto(4.3, 640, 372, (0, -20, .08), (0, 0, .08)); saca('tablilla-'+k, 64, .2, 'Standard')
def borla():
    nueva(); luces(); l = laton(.16); random.seed(3); ro = [liso(c, .45) for c in ('#c3141c', '#e23a30', '#96101a')]
    curva([(0, 0, 3), (0, 0, 1.9)], .06, ro[0]); bola(0, 0, 1.72, .26, piedra('A1')); toro(0, 0, 1.44, .15, .06, l, (0, 0, 0)); bola(0, 0, 1.22, .27, ro[0], (1, 1, 1.1)); toro(0, 0, 1.0, .25, .06, l, (0, 0, 0))
    for i in range(150):
        a, q = random.uniform(0, 6.28), math.sqrt(random.random()); x, y = math.cos(a)*q, math.sin(a)*q; b = -2.7+random.uniform(-.1, .12); curva([(x*.22, y*.22, 1.0), (x*.36, y*.36, .3), (x*.42, y*.42, -1.2), (x*.5+.04*math.sin(i), y*.5, b)], .024, ro[i % 3])
    orto(1.5, 150, 600); saca('borla', 64, .5, 'Standard')
F = {**{'tablilla-'+k: (lambda k=k: tablilla(k)) for k in PIEDRA}, 'borla': borla, 'puerta': puerta, **{'cajon-'+k: (lambda k=k: cajon(k)) for k in (*LACA, 'ebano')}, **{'abierto-'+k: (lambda k=k: abierto(k)) for k in LACA}, 'etiqueta': etiqueta, 'placa': placa, 'anilla': anilla, 'armario': armario, 'papel': hojapapel, 'laton': placaBoton, 'mortero': mortero, 'tarro': tarro, 'fondo': interior, **{'cielo-'+k: (lambda k=k: cielo(k)) for k in MUNDOS}, 'aro': aro, 'rama': rama, 'farol': farol3, 'pincel': pincel}
for p in PIEZAS: F[p]()
