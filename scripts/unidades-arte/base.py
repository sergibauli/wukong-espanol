# Materiales, luces y formas comunes del arte de Unidades. Copiado de scripts/botica-arte (botica.py, mundos.py, piezas.py), que es de otra sección: aquí se puede tocar sin afectarla.
import bpy, sys, math, random, os
from mathutils import Vector, Matrix, noise as N
C, D, O = bpy.context, bpy.data, bpy.ops
HILOS = int(os.environ.get('HILOS', 2))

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
    s.render.threads_mode = 'FIXED'; s.render.threads = HILOS; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.cycles.max_bounces = 6; s.cycles.sample_clamp_indirect = 4; s.render.film_transparent = True; mundo()
def orto(ancho, w, h, loc=(0, -20, 0), hacia=(0, 0, 0)):
    c = D.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = ancho if w >= h else ancho*h/w; o = D.objects.new('c', c); C.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(hacia)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); C.scene.camera = o; C.scene.render.resolution_x = w; C.scene.render.resolution_y = h; return o
def persp(loc, hacia, lente, w, h, foco=None, f=1.4):
    o = orto(1, w, h, loc, hacia); c = o.data; c.type = 'PERSP'; c.lens = lente
    if foco: c.dof.use_dof = True; c.dof.focus_distance = foco; c.dof.aperture_fstop = f
    return o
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
def suave(ps, n=10):
    # Catmull-Rom por los puntos dados
    P = [Vector(p) for p in (ps[0], *ps, ps[-1])]; q = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]
        for j in range(n): t = j/n; q.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return q+[tuple(P[-1])]
# ---- paisaje (mundos.py) ----
NIV = {  # cielo del horizonte arriba · astro (color, dirección x, altura, tamaño) · sol (color, fuerza, desde) · niebla (color, distancia) · roca, verde · agua
    'A1': dict(cie=[(.5, '#fff0c4'), (.53, '#ffe0a0'), (.6, '#a9dcc0'), (.75, '#4fb0a6'), (1, '#1d7a86')], astro=('#fff6cc', -.17, .27, .06, 4), sol=('#ffe6a8', 5.5, (-9, 6, 7)), nie=('#ffe49a', 210), roca=('#3c4a3a', '#a09a78'), verde=('#0a5a30', '#6cc04a'), agua='#0c5a4c', cielof=1.),
    'A2': dict(cie=[(.5, '#f0a27e'), (.53, '#c9708e'), (.6, '#6c4a9c'), (.75, '#27307c'), (1, '#0a1040')], astro=('#ffeec2', .27, .24, .085, 2.4), sol=('#b9b6ff', 2.6, (9, 8, 9)), nie=('#b45f9e', 190), roca=('#2a2f5c', '#5a5c94'), verde=('#1b2c56', '#3e5a86'), agua='#0b1440', cielof=.85),
    'B1': dict(cie=[(.5, '#ffffff'), (.53, '#e3eef4'), (.6, '#a9cbe2'), (.75, '#4f86ba'), (1, '#17457f')], astro=('#ffffff', .26, .2, .05, 4), sol=('#ffffff', 4.2, (8, 3, 8)), nie=('#d2e6f6', 170), roca=('#2f4a68', '#6f8ca8'), verde=('#ffffff', '#dcebf6'), agua='#1b4a74', cielof=1.),
    'B2': dict(cie=[(.5, '#ffd46a'), (.53, '#ff9c3e'), (.58, '#e8503c'), (.68, '#9c2458'), (1, '#2a0a48')], astro=('#fff3b8', 0., .115, .12, 5), sol=('#ff9a58', 3.2, (-9, 7, 5)), nie=('#f0709a', 230), roca=('#3d1440', '#8a2f58'), verde=('#4a1a4a', '#c0503c'), agua='#4a1030', cielof=1.),
}
def nublar(m, sh, P):
    # aire: cuanto más lejos y más pegado al agua, más niebla
    c = m.n('CameraData').outputs['View Z Depth']; z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]
    d = m.mate('SUBTRACT', 1, m.n('Math', {0: m.mate('DIVIDE', c, -P['nie'][1])}, operation='EXPONENT').outputs[0])
    b = m.mate('MULTIPLY', m.n('Math', {0: m.mate('DIVIDE', z, -1.3)}, operation='EXPONENT').outputs[0], m.n('Clamp', {0: m.mate('DIVIDE', m.mate('SUBTRACT', c, 30), 60)}).outputs[0])
    f = m.n('Clamp', {0: m.mate('MAXIMUM', d, m.mate('MULTIPLY', b, .8))}).outputs[0]
    m.n('OutputMaterial', {0: m.n('MixShader', {0: f, 1: sh, 2: m.n('Emission', {0: srgb(P['nie'][0]), 1: P['cielof']}).outputs[0]}).outputs[0]}); return m.m
def bsdf(m, **i): return m.n('BsdfPrincipled', {k.replace('_', ' '): v for k, v in i.items()}).outputs[0]
def simple(h, P, rug=.6, luz_=0, **k):
    m = M('s'); return nublar(m, bsdf(m, Base_Color=srgb(h), Roughness=rug, Emission_Color=srgb(h), Emission_Strength=luz_*.27, **k), P)
def malla(nombre, vs, fs, mat, suav=True):
    me = D.meshes.new(nombre); me.from_pydata(vs, [], fs); o = D.objects.new(nombre, me); C.collection.objects.link(o); me.materials.append(mat)
    if suav: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def pico(x, y, h, r, s, mat):
    # un pico kárstico: ladera casi vertical y cima redonda, con grietas
    na, nz = 120, 90; vs, fs = [], []
    for j in range(nz+1):
        t = j/nz; perf = (1-t**1.9)**.62*(1+.5*(1-t)**6)
        for i in range(na):
            a = 2*math.pi*i/na; d = Vector((math.cos(a)*1.3+s*3.1, math.sin(a)*1.3+s*1.7, t*h/r*.75))
            k = 1+.45*N.noise(d*1.1)+.26*N.noise(d*2.6)+.10*N.noise(Vector((d.x*7, d.y*7, d.z*2.2)))+.05*N.noise(d*15)
            vs.append((x+math.cos(a)*r*perf*k, y+math.sin(a)*r*perf*k, -.5+t*h*(1+.1*N.noise(d*2))))
    for j in range(nz):
        for i in range(na): b = j*na; fs.append((b+i, b+(i+1) % na, b+na+(i+1) % na, b+na+i))
    malla('pico', vs, fs, mat)
def roca(P, nieve):
    m = M('roca'); g = m.n('NewGeometry'); nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; v = m.n('Mapping', {0: g.outputs['Position'], 'Scale': (1, 1, .35)}).outputs[0]
    r = m.ruido(v, 1.6, 9, .5, .65); u = m.ruido(g.outputs['Position'], 3.4, 8, .3, .7); base = m.rampa(r, [(.32, P['roca'][0]), (.68, P['roca'][1])]); ve = m.rampa(u, [(.35, P['verde'][0]), (.7, P['verde'][1])])
    f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .30 if nieve else .06), m.mate('MULTIPLY', m.mate('SUBTRACT', u, .5), 1.6)), 5)}).outputs[0]
    return nublar(m, bsdf(m, Base_Color=m.n('MixRGB', {0: f, 1: base, 2: ve}).outputs[0], Roughness=.9, Normal=m.bump(m.mate('ADD', r, u), .9, .16)), P)
def tejado(x, y, z, hx, hy, rx, ry, h, mat, alza=.22, n=24):
    # cubierta china: faldón cóncavo y esquinas que se levantan
    per = [(-1+2*i/n, -1) for i in range(n)]+[(1, -1+2*i/n) for i in range(n)]+[(1-2*i/n, 1) for i in range(n)]+[(-1, 1-2*i/n) for i in range(n)]; vs, fs, q = [], [], len(per)
    for j in range(13):
        t = j/12; e = t**.8
        for a, b in per: esq = (abs(a)*abs(b))**7; vs.append((x+a*(hx+(rx-hx)*e)*(1+.05*esq*(1-t)), y+b*(hy+(ry-hy)*e)*(1+.05*esq*(1-t)), z+h*(t**1.75)+alza*esq*(1-t)**2))
    for j in range(12):
        for i in range(q): fs.append((j*q+i, j*q+(i+1) % q, (j+1)*q+(i+1) % q, (j+1)*q+i))
    o = malla('tejado', vs, fs, mat); o.modifiers.new('s', 'SOLIDIFY').thickness = .05
def teja(c, P):
    m = M('teja'); p = m.n('NewGeometry').outputs['Position']; w = m.n('TexWave', {'Vector': p, 'Scale': 2.6}).outputs[1]
    return nublar(m, bsdf(m, Base_Color=srgb(c), Roughness=.3, Normal=m.bump(w, .5, .05)), P)
def pagoda(x, y, P, e=1., pisos=7):
    mu, co, te, lu, or_ = simple('#5a1a24', P), simple('#a8242a', P, .35), teja('#1c3a5e', P), simple('#ffb040', P, luz_=5), simple('#ffc860', P, .2, .5)
    caja(x, y, .15*e, 4.4*e, 4.4*e, .5*e, simple('#7c7490', P)); z = .4*e
    for k in range(pisos):
        w = (3.1-k*.3)*e; h = (1.05-k*.055)*e; caja(x, y, z+h/2, w*.62, w*.62, h, mu, 0)
        for s in (-1, 0, 1): caja(x+s*w*.19, y-w*.312, z+h*.48, w*.12, .03, h*.55, lu, 0); caja(x-w*.312, y+s*w*.19, z+h*.48, .03, w*.12, h*.55, lu, 0); caja(x+w*.312, y+s*w*.19, z+h*.48, .03, w*.12, h*.55, lu, 0)
        for a in (-1, -.36, .36, 1): cil(x+a*w*.33, y-w*.35, z+h/2, .035*e, h, co, 'Z', 0)
        z += h; tejado(x, y, z-.12*e, w*.62, w*.62, w*.27, w*.27, .42*e, te, .24*e); [bola(x+a*w*.63, y-w*.63, z-.02*e, .06*e, lu, (1, 1, 1.3)) for a in (-1, 1)]; z += .2*e
    cil(x, y, z+.6*e, .06*e, 1.4*e, or_, 'Z', 0); [toro(x, y, z+(.25+.2*i)*e, (.24-.035*i)*e, .03*e, or_, (0, 0, 0)) for i in range(5)]; bola(x, y, z+1.35*e, .11*e, or_)
def salon(x, y, z, w, P, doble=True):
    ro, te, lu, or_, ve = simple('#a8201c', P, .4), teja('#ffb01e', P), simple('#ffb648', P, luz_=4), simple('#ffcf6a', P, .25, .5), simple('#1d6a5c', P)
    p, h = w*.42, w*.17; caja(x, y, z+h/2, w*.86, p*.8, h, simple('#6a1418', P), 0); n = 9 if doble else 5
    for k in range(n+1): cil(x+(k/n-.5)*w*.94, y-p*.52, z+h/2, w*.011, h, ro, 'Z', 0)
    for k in range(n): caja(x+((k+.5)/n-.5)*w*.86, y-p*.405, z+h*.45, w*.86/n*.62, .03, h*.66, lu, 0)
    caja(x, y-p*.5, z+h*.97, w*.96, .1, h*.16, ve, 0); caja(x, y-p*.53, z+h*.97, w*.96, .06, h*.04, or_, 0); tejado(x, y, z+h, w*.6, p*.72, w*.44, p*.34, w*.075, te, w*.035); z2 = z+h+w*.075
    if doble: caja(x, y, z2+w*.02, w*.84, p*.64, w*.07, simple('#8a1a1c', P), 0); caja(x, y-p*.33, z2+w*.035, w*.8, .05, w*.02, lu, 0); z2 += w*.05; tejado(x, y, z2, w*.52, p*.55, w*.34, .06, w*.15, te, w*.04); z2 += w*.15
    else: tejado(x, y, z2-.02, w*.44, p*.34, w*.34, .05, w*.08, te, 0); z2 += w*.08
    caja(x, y, z2, w*.7, .14, w*.018, or_, 0); [bola(x+s*w*.35, y, z2+w*.018, w*.022, or_, (1, .7, 1.5)) for s in (-1, 1)]
def hojas(ps, mats):
    # cada hoja: rombo doblado
    por = [([], []) for _ in mats]
    for (x, y, z, L, a, inc) in ps:
        vs, fs = random.choice(por); d = Vector((math.cos(a)*math.cos(inc), math.sin(a)*math.cos(inc), math.sin(inc))); la = d.cross(Vector((0, 0, 1))).normalized()*L*.085; q = Vector((x, y, z)); b = len(vs)
        vs += [tuple(q), tuple(q+d*L*.35+la), tuple(q+d*L*.35-la), tuple(q+d*L*.4+Vector((0, 0, .02))), tuple(q+d*L+Vector((0, 0, -L*.18)))]; fs += [(b, b+1, b+3), (b, b+3, b+2), (b+1, b+4, b+3), (b+3, b+4, b+2)]
    for (vs, fs), m in zip(por, mats): malla('hojas', vs, fs, m, False)
def bambues(P, cerca):
    ca = [simple(c, P, .3, Coat_Weight=.5) for c in ('#2f8f3f', '#5aa83c', '#8cbf4a')]; ho = [simple(c, P, .5, .12, Subsurface_Weight=.4) for c in ('#2f9a3c', '#6fc248', '#b2dc5a', '#1c6e38')]; hs = []
    for i in range(34):
        s = 1 if i % 2 else -1; f = random.random(); y = -9.5+f*11; x = s*((y+14)*(.52*cerca)+random.uniform(0, 2.4)*(1 if cerca == 1 else .5)); r = random.uniform(.06, .12); inc = random.uniform(-.05, .02)*s; z = -.6; m = random.choice(ca)
        while z < 11:
            h = random.uniform(.6, .8); o = cil(x+inc*z, y, z+h/2, r, h-.02, m, 'Z', .012); z += h
            if z > 1.6 and random.random() < .75:
                a0 = random.uniform(0, 6.28); L = random.uniform(.5, 1.3); q = Vector((x+inc*z, y, z)); e = q+Vector((math.cos(a0)*L, math.sin(a0)*L, .35)); curva([tuple(q), tuple(e)], .012, m)
                for k in range(16): t = random.uniform(.25, 1); w = q.lerp(e, t); hs.append((w.x, w.y, w.z, random.uniform(.35, .65), a0+random.uniform(-1.3, 1.3), random.uniform(-.9, .15)))
    hojas(hs, ho)
def rama(pts, r0, r1, mat, nudos=.16, n=10):
    # tronco o rama: se afina hacia la punta y tiene nudos y vetas
    ps = [Vector(q) for q in suave(pts, 9)]; vs, fs = [], []; na = 18
    for i, q in enumerate(ps):
        t = i/(len(ps)-1); d = (ps[min(i+1, len(ps)-1)]-ps[max(i-1, 0)]).normalized(); u = d.cross(Vector((0, 1, .13))).normalized(); v = d.cross(u); r = (r0*(1-t)+r1*t)
        for k in range(na): a = 2*math.pi*k/na; w = u*math.cos(a)+v*math.sin(a); vs.append(tuple(q+w*r*(1+nudos*1.6*N.noise(q*2.3+w*1.4)+nudos*.6*math.sin(a*5+t*9))))
    for i in range(len(ps)-1):
        for k in range(na): b = i*na; fs.append((b+k, b+(k+1) % na, b+na+(k+1) % na, b+na+k))
    malla('rama', vs, fs, mat); return ps
def corteza(P):
    m = M('corteza'); g = m.n('NewGeometry'); q = m.n('Mapping', {0: g.outputs['Position'], 'Scale': (3, 3, 1)}).outputs[0]; r = m.ruido(q, 3.2, 8, .6, .8); nz = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]
    f = m.n('Clamp', {0: m.mate('MULTIPLY', m.mate('ADD', m.mate('SUBTRACT', nz, .55), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .5), 1.2)), 5)}).outputs[0]
    return nublar(m, bsdf(m, Base_Color=m.n('MixRGB', {0: f, 1: m.rampa(r, [(.35, '#2a1712'), (.65, '#7a4a34')]), 2: srgb('#f4f8ff')}).outputs[0], Roughness=.9, Normal=m.bump(r, .9, .08)), P)
def pino(x, y, z, s, P, nieve, giro_=1):
    # pino viejo de pintura china: tronco retorcido y copas en nubes con nieve encima
    co = corteza(P); g = giro_*s; tr = rama([(x-.1*g, y, z-1), (x+.25*g, y, z+.6*s), (x-.18*g, y, z+1.45*s), (x+.5*g, y, z+2.35*s), (x+1.0*g, y, z+3.0*s), (x+1.05*g, y, z+3.5*s)], .3*s, .06*s, co); hs, bl = [], simple('#ffffff', P, .55, .25, Subsurface_Weight=.3)
    v = [simple(c, P, .7) for c in ('#1f5a4a', '#123e38', '#3a8068')]
    for f, dx, h, w in ((.36, 1.7, 1.35, .95), (.46, -1.35, 1.75, .9), (.6, 2.15, 2.3, 1.0), (.72, -.55, 2.75, .8), (.84, 1.95, 3.15, .85), (1., 1.0, 3.6, .8)):
        a0 = tr[min(len(tr)-1, int(f*len(tr)))]; cx, cz = x+dx*g, z+h*s
        if f < 1: rama([tuple(a0), (a0.x*.62+cx*.38, y-.05*s, a0.z*.8+cz*.2-.16*s), (a0.x*.25+cx*.75, y+.04*s, a0.z*.25+cz*.75-.1*s), (cx+.25*w*g*(1 if dx > 0 else -1), y, cz)], .1*s, .02*s, co, .2)
        for _ in range(5):
            e = random.uniform(-.75, .75)*w*s; curva([(cx, y, cz-.05*s), (cx+e*.6, y+random.uniform(-.2, .2)*s, cz-.02*s), (cx+e, y+random.uniform(-.35, .35)*s, cz+.07*s)], .013*s, co)
        # cada copa, varias nubecillas de agujas
        for _ in range(11):
            q = random.uniform(-1, 1); ux, uy, ur = cx+q*w*.85*s, y+random.uniform(-.45, .45)*w*s, random.uniform(.2, .36)*s*(1.15-.45*abs(q)); uz = cz+random.uniform(0, .1)*s+(1-abs(q))*.12*s
            for _ in range(150):
                a, inc = random.uniform(0, 6.28), math.asin(random.uniform(-.15, 1)); l = ur*random.uniform(.55, .8); hs.append((ux+math.cos(a)*math.cos(inc)*ur*.5, uy+math.sin(a)*math.cos(inc)*ur*.5, uz+math.sin(inc)*ur*.35, l, a, inc*.8))
            if nieve: bolas([(ux+random.uniform(-.55, .55)*ur, uy+random.uniform(-.5, .5)*ur, uz+ur*random.uniform(.42, .56), ur*random.uniform(.22, .42), (1.45, 1.25, .55)) for _ in range(6)], bl)
    hojas(hs, v)
def barca(x, y, e, P):
    # sampán: casco curvo de tablas, toldo de bambú con nieve y farol en la proa
    m = M('tabla'); g = m.n('NewGeometry').outputs['Position']; r = m.ruido(m.n('Mapping', {0: g, 'Scale': (.8, 5, 9)}).outputs[0], 2.5, 6, .5); ma = nublar(m, bsdf(m, Base_Color=m.rampa(r, [(.3, '#3a1a10'), (.7, '#8a4a28')]), Roughness=.5, Normal=m.bump(r, .5, .03)), P)
    vs, fs, nx, ns = [], [], 40, 14
    for i in range(nx+1):
        t = -1+2*i/nx; an = (1-abs(t)**2.6)**.7*.42+.06; al = .30+.42*abs(t)**2.4*(1.25 if t > 0 else 1); fo = -.10+.34*abs(t)**2.8
        for k in range(ns+1): a = math.pi*k/ns; vs.append((x+t*1.75*e, y-math.cos(a)*an*e, (al+(fo-al)*math.sin(a)**.55)*e))
    for i in range(nx):
        for k in range(ns): b = i*(ns+1); fs.append((b+k, b+k+1, b+ns+2+k, b+ns+1+k))
    malla('casco', vs, fs, ma).modifiers.new('s', 'SOLIDIFY').thickness = .05*e
    for s_ in (0, ns): curva([vs[i*(ns+1)+s_] for i in range(nx+1)], .032*e, simple('#a8622e', P, .45))
    ca, ni = simple('#b88a4a', P, .7), simple('#ffffff', P, .55, .2); vs, fs = [], []
    for i in range(25):
        for k in range(17): a = math.pi*k/16; o = 1+.018*math.sin(i*2.1); vs.append((x+(-.55+1.15*i/24)*e, y-math.cos(a)*.40*e*o, (.30+math.sin(a)*.50*o)*e))
    for i in range(24):
        for k in range(16): b = i*17; fs.append((b+k, b+k+1, b+18+k, b+17+k))
    malla('toldo', vs, fs, ca).modifiers.new('s', 'SOLIDIFY').thickness = .03*e
    for i in (0, 6, 12, 18, 24): curva(vs[i*17:i*17+17], .02*e, simple('#6a3a1c', P, .6))
    bolas([(x+random.uniform(-.55, .6)*e, y+random.uniform(-.2, .2)*e, .80*e, random.uniform(.07, .13)*e, (1.6, 1.3, .5)) for _ in range(34)], ni)
    curva([(x-1.3*e, y, .45*e), (x-1.32*e, y, 1.05*e), (x-1.12*e, y, 1.16*e)], .02*e, ma); bola(x-1.1*e, y, .98*e, .10*e, simple('#ff8a28', P, luz_=6), (1, 1, 1.15)); cil(x-1.1*e, y, 1.10*e, .05*e, .03*e, ma, 'Z', .003)
    bola(x+.05*e, y-.36*e, .5*e, .05*e, simple('#ff9a38', P, luz_=5))
# ---- tesoros (piezas.py) ----
def jade(a='#0f6b4c', b='#2f9d74', c='#a7dcc0'):
    m = M('jade'); r = m.ruido(m.pos(), 1.3, 6, 1.4)
    return m.fin(Base_Color=m.rampa(r, [(.32, a), (.52, b), (.74, c)]), Roughness=.16, Subsurface_Weight=.25, Subsurface_Scale=.25, Coat_Weight=1, Coat_Roughness=.04)
def blanco(): return jade('#cfd8c8', '#e6ebdc', '#f8f8ee')
def rojo(): return laca('A2')
def azul(): return ceramica('#1d4a94', '#5b86cc', '#eef2f8')
def oro():
    m = M('oro'); r = m.ruido(m.pos(), 2.4, 6)
    return m.fin(Base_Color=m.rampa(r, [(.3, '#c07f22'), (.52, '#f2b942'), (.72, '#ffe093')]), Metallic=1, Roughness=m.rampa(r, [(.3, .3), (.7, .17)]))
def nuevos(f):
    n0 = set(D.objects); f(); return [o for o in D.objects if o not in n0]
def gira(os_, ang, eje='Z', c=(0, 0, 0)):
    R = Matrix.Translation(c) @ Matrix.Rotation(ang, 4, eje) @ Matrix.Translation([-x for x in c]); C.view_layer.update()
    for o in os_: o.matrix_world = R @ o.matrix_world
    return os_
def corona(n, f):
    for k in range(n): gira(nuevos(lambda: f(k)), 2*math.pi*k/n)
def placa_plana(pts, grueso, mat, y=0, bis=.03):
    # silueta (x, z) con canto
    n = len(pts); vs = [(x, y-grueso/2, z) for x, z in pts]+[(x, y+grueso/2, z) for x, z in pts]
    fs = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    me = D.meshes.new('p'); me.from_pydata(vs, [], fs); o = D.objects.new('p', me); C.collection.objects.link(o); me.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = .6
    for p in me.polygons: p.use_smooth = True
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; return o
def peana(z=-1.25, r=.95):
    giro([(0, z-.16), (r, z-.16), (r, z-.1), (r*.86, z-.05), (r*.84, z), (0, z)], ebano()); toro(0, 0, z-.09, r*.97, .022, oro(), (0, 0, 0))
def tejado4(w, z, h, mat, l, vuelo=.34):
    # tejado de cuatro aguas con aleros curvos
    n = 24; vs, fs = [], []; niv = 9
    for j in range(niv+1):
        u = j/niv; e = w*(1-u)**1.0+.02
        for k in range(4*n):
            q, t = divmod(k, n); t = t/n*2-1; a, b = [(t, -1), (1, t), (-t, 1), (-1, -t)][q]
            esq = abs(t)**4*(1-u)**3; vs.append((a*e*(1+.10*esq), b*e*(1+.10*esq), z+h*(u**1.7)+vuelo*.55*esq))
    m = 4*n
    for j in range(niv):
        for k in range(m): fs.append((j*m+k, j*m+(k+1) % m, (j+1)*m+(k+1) % m, (j+1)*m+k))
    me = D.meshes.new('t'); me.from_pydata(vs, [], fs); o = D.objects.new('t', me); C.collection.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    curva([(*vs[k % m][:2], vs[k % m][2]+.01) for k in range(m+1)], .03, l)
    for q in range(4): curva([(vs[j*m+q*n][0], vs[j*m+q*n][1], vs[j*m+q*n][2]+.03) for j in range(niv+1)], .032, l)

