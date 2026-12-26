"""Piezas 3D de la pregunta del Viaje del Rey Mono: marco (9 trozos), blasón y gemas de respuesta (9 trozos).
   python3 pregunta_viaje.py SALIDA marco,blason,gema0,gema1,gema2,gema3 [--muestras=64]     (necesita `pip install bpy`)
Salen en PNG con fondo transparente; luego: cwebp -q 90 -alpha_q 95 pieza.png -o public/juegos/viaje/pregunta/pieza.webp
"""
import bpy, sys, math
D, C, O = bpy.data, bpy.context, bpy.ops
SAL, PIEZAS = sys.argv[1], sys.argv[2].split(',')
MUE = next((int(a.split('=')[1]) for a in sys.argv if a.startswith('--muestras=')), 64)

def rgb(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)
def mat(n, color, metal=0, rug=.3, capa=0, emi=0):
    m = D.materials.new(n); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); p = b.inputs
    p['Base Color'].default_value = rgb(color); p['Metallic'].default_value = metal; p['Roughness'].default_value = rug; p['Coat Weight'].default_value = capa; p['Coat Roughness'].default_value = .06
    if emi: p['Emission Color'].default_value = rgb(color); p['Emission Strength'].default_value = emi
    return m
def limpia():
    O.wm.read_factory_settings(use_empty=True)
    s = C.scene; s.render.engine = 'CYCLES'; s.cycles.samples = MUE; s.cycles.use_denoising = True; s.cycles.device = 'CPU'; s.cycles.max_bounces = 6
    s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    # Estudio: cielo en franjas para que el oro tenga claros y oscuros
    w = D.worlds.new('w'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); N = t.nodes.new
    o, b, r, g, x = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground'), N('ShaderNodeValToRGB'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeTexCoord')
    L = t.links.new; L(x.outputs['Generated'], g.inputs[0]); L(g.outputs['Y'], r.inputs[0]); L(r.outputs[0], b.inputs[0]); L(b.outputs[0], o.inputs[0]); b.inputs[1].default_value = 1.15
    e = r.color_ramp.elements; e[0].position, e[0].color = 0, rgb('#2a1430'); e[1].position, e[1].color = 1, rgb('#fff4dc')
    for q, c in ((.35, '#6b3a34'), (.52, '#d99a58'), (.6, '#7a4a3c'), (.78, '#ffe3b0')): k = e.new(q); k.color = rgb(c)
    for (px, py, pz), pot, tam, col in (((-3, 4, 5), 260, 3, '#fff3dc'), ((4, 2, 4), 90, 2, '#ffd9a0'), ((0, -5, 3), 60, 4, '#9db4ff'), ((-5, 0, 2), 70, 3, '#ffcf8a'), ((5, -1, 2), 60, 3, '#ffcf8a')):
        l = D.lights.new('l', 'AREA'); l.energy = pot; l.size = tam; l.color = rgb(col)[:3]; q = D.objects.new('l', l); C.collection.objects.link(q); q.location = (px, py, pz); q.rotation_euler = (-q.location).to_track_quat('-Z', 'Y').to_euler()
def camara(an, al, ancho_px):
    c = D.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(an, al); q = D.objects.new('c', c); C.collection.objects.link(q); q.location = (0, 0, 10); s = C.scene; s.camera = q
    s.render.resolution_x = ancho_px; s.render.resolution_y = round(ancho_px * al / an)
def sale(n): C.scene.render.filepath = f'{SAL}/{n}.png'; O.render.render(write_still=True)

def recto(an, al, r, n=14):
    """Contorno de rectángulo redondeado, en sentido contrario al reloj."""
    p = []
    for cx, cy, a0 in ((an - r, al - r, 0), (r - an, al - r, 90), (r - an, r - al, 180), (an - r, r - al, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return p
def une(o, m, suave=True):
    o.data.materials.append(m); C.collection.objects.link(o) if o.name not in C.collection.objects else None
    if suave and o.type == 'MESH': [setattr(f, 'use_smooth', True) for f in o.data.polygons]
    return o
def riel(perfil, an, al, r, m, z=0):
    """Moldura: `perfil` = [(hacia dentro, altura)…] recorrido por el contorno. Sin cortes: los lados rectos se pueden estirar."""
    v, f, k = [], [], len(perfil); n = 0
    aros = [recto(an - d, al - d, max(.004, r - d)) for d, _ in perfil]; n = len(aros[0])
    for i in range(n):
        for j, (_, h) in enumerate(perfil): v.append((*aros[j][i], z + h))
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; f.append((a, a + 1, b + 1, b))
    me = D.meshes.new('r'); me.from_pydata(v, [], f); me.update(); return une(D.objects.new('r', me), m)
def media(a, d, alto, n=12, base=0): return [(a + d * (1 - math.cos(math.pi * i / n)) / 2, base + alto * math.sin(math.pi * i / n)) for i in range(n + 1)]
def tapa(an, al, r, alto, borde, m, z=0, n=16):
    """Cabujón: plano por dentro y curvo en el borde."""
    per = [(borde * (1 - math.cos(math.pi / 2 * i / n)), alto * math.sin(math.pi / 2 * i / n)) for i in range(n + 1)]
    o = riel(per, an, al, r, m, z); q = recto(an - borde, al - borde, max(.004, r - borde)); me = D.meshes.new('t'); me.from_pydata([(x, y, z + alto) for x, y in q], [], [tuple(range(len(q)))]); une(D.objects.new('t', me), m); return o
def hilo(pts, g, m, afila=True):
    c = D.curves.new('h', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, (x, y, z) in enumerate(pts): t = i / (len(pts) - 1); s.points[i].co = (x, y, z, 1); s.points[i].radius = g * ((.35 + .65 * math.sin(math.pi * min(1, .12 + t * .8))) if afila else 1)
    s.use_smooth = True; o = D.objects.new('h', c); c.materials.append(m); C.collection.objects.link(o); return o
def espiral(cx, cy, r, a0, vueltas, sentido, z, sal=()):
    """Voluta de nube: entra desde `sal` y se enrosca hacia el centro."""
    p = [(x, y, z) for x, y in sal]; n = 60
    for i in range(n + 1): t = i / n; a = a0 + sentido * vueltas * math.tau * t; q = r * (1 - t) ** .8 + r * .1; p.append((cx + q * math.cos(a), cy + q * math.sin(a), z + .02 * t))
    return p
def bola(x, y, z, r, m, achata=1):
    O.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=(x, y, z)); o = C.object; o.scale.z = achata; o.data.materials.append(m); O.object.shade_smooth(); return o

def oro(): return mat('oro', '#f5b942', 1, .2)
def marco():
    limpia(); g, laca, jade = oro(), mat('laca', '#8d0a1e', 0, .25, 1), mat('jade', '#1fa874', 0, .12, 1, .12)
    riel(media(0, .075, .06), .985, .985, .17, g); riel([(.06, .012), (.2, .012)], .985, .985, .17, laca); riel(media(.185, .035, .035), .985, .985, .17, g); riel(media(.1, .014, .018, base=.01), .985, .985, .17, g)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P = lambda L: [(sx * x, sy * y, z) for x, y, z in L]
            # Nube ruyi: dos volutas grandes que abrazan la piedra y dos pequeñas que corren por los lados
            for inv in (False, True):
                I = (lambda L: [(y, x, z) for x, y, z in L]) if inv else (lambda L: L)
                hilo(P(I(espiral(.74, .9, .062, math.radians(60), 1.35, 1, .06, [(.9, .83), (.86, .9), (.81, .945)]))), .02, g)
                hilo(P(I(espiral(.6, .862, .04, math.radians(75), 1.25, 1, .05, [(.72, .82), (.69, .87), (.645, .9)]))), .014, g)
                hilo(P(I([(.56, .85, .04), (.52, .868, .04), (.47, .875, .04), (.42, .872, .035)])), .009, g)
            bola(sx * .872, sy * .872, .05, .07, g, .5); bola(sx * .872, sy * .872, .075, .052, jade, .75)
    camara(2, 2, 1000); sale('marco')
def curva(pts, n=14):
    """Catmull-Rom: redondea una lista corta de puntos."""
    q = [pts[0], *pts, pts[-1]]; r = []
    for i in range(1, len(q) - 2):
        for k in range(n):
            t = k / n; r.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(*q[i - 1:i + 3])))
    return r + [pts[-1]]
def aro(R, g, z, m):
    O.mesh.primitive_torus_add(major_radius=R, minor_radius=g, major_segments=128, minor_segments=24, location=(0, 0, z)); o = C.object; o.data.materials.append(m); O.object.shade_smooth(); return o
def blason():
    limpia(); g, laca, jade = oro(), mat('laca', '#a50f26', 0, .16, 1), mat('jade', '#1fa874', 0, .12, 1, .12)
    n = 14
    for capa, (R, l, w, m) in enumerate(((.6, .2, .15, laca), (.555, .185, .135, g))): # corona de loto: dos vueltas de pétalos anchos que se pisan
        for i in range(n): a = math.tau * (i + .5 * capa) / n; O.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, radius=1, location=(R * math.cos(a), R * math.sin(a), capa * .04)); o = C.object; o.scale = (l, w, .07); o.rotation_euler.z = a; o.data.materials.append(m); O.object.shade_smooth()
    O.mesh.primitive_cylinder_add(vertices=128, radius=.52, depth=.2, location=(0, 0, .03)); C.object.data.materials.append(laca)
    aro(.52, .062, .13, g); aro(.43, .016, .13, g)
    for i in range(28): a = math.tau * i / 28; bola(.52 * math.cos(a), .52 * math.sin(a), .19, .017, g)
    for s in (-1, 1): # nubes a los lados: volutas gruesas sobre una estela
        P = lambda L: [(s * x, y, z) for x, y, z in L]
        hilo(P(espiral(1.02, .0, .17, math.radians(110), 1.45, -1, .08, curva([(.5, -.3), (.72, -.22), (.8, -.02), (.86, .12), (.945, .172)]))), .055, g)
        hilo(P(espiral(1.4, -.1, .115, math.radians(110), 1.35, -1, .05, curva([(.6, -.34), (.95, -.31), (1.17, -.24), (1.26, -.07), (1.345, .012)]))), .042, g)
        hilo(P([(x, y, .02) for x, y in curva([(.45, -.4), (.9, -.4), (1.35, -.33), (1.6, -.27), (1.78, -.3)])]), .034, g)
        bola(s * 1.02, .0, .11, .05, jade)
    camara(3.7, 1.75, 760); sale('blason')
GEMAS = ('#d3122f', '#0f5fc4', '#0a8f55', '#b8620a')
def gema(k):
    limpia(); g = oro(); m = mat('g', GEMAS[k], 0, .1, 1, .16)
    riel(media(0, .1, .075), .985, .485, .2, g); tapa(.91, .41, .135, .085, .11, m, -.005); riel(media(.13, .012, .012, base=.075), .985, .485, .2, g)
    camara(2, 1, 600); sale(f'gema{k}')
for p in PIEZAS: gema(int(p[4:])) if p.startswith('gema') else {'marco': marco, 'blason': blason}[p]()
