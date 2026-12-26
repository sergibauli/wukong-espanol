# Montañas del mapa de los sonidos (una letra por montaña), con luz física. Uso: python cimas.py CARPETA MUESTRAS ESCALA(px por unidad) [0 1 2 3]
# Saca cima-N.png (color con transparencia) y mascara-N.png (rojo = follaje que se mece, verde = vetas y farol, azul = cascada).
# Encuadre fijo de 9 × 13 unidades con el centro de la losa a 4,4 del borde de arriba: es el que espera valle/cumbres.js.
import sys, os, math, random; aqui = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, aqui)
A = sys.argv[:]; dest, mues, esc = A[1], int(A[2]), float(A[3]); cuales = [int(x) for x in A[4:]] or [0, 1, 2, 3]
from comun import *
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
CAPAS = []  # nodos «Value» que cambian de foto a máscara
def doble(n, fn, masc=(0, 0, 0)):
    """Material con dos caras: la foto y el color plano de la máscara (que puede ser una función)."""
    def f(m):
        k = m.n('Value'); CAPAS.append(k); c = masc(m) if callable(masc) else (*masc, 1)
        return m.n('MixShader', i={0: k.outputs[0], 1: fn(m), 2: m.n('Emission', i={0: c, 1: 1}).outputs[0]}).outputs[0]
    return mate(n, f)
def vetas(m):
    w = m.ruido(.55, 3); p = m.n('VectorMath', operation='ADD', i={0: m.n('NewGeometry').outputs['Position'], 1: m.n('CombineXYZ', i={0: m.ma('MULTIPLY', w, 2.2), 2: m.ma('MULTIPLY', w, 1.6)}).outputs[0]}).outputs[0]
    q = m.ma('ABSOLUTE', m.ma('SUBTRACT', m.ruido(.62, 5, (1, 1, .8), v=p), .5)); return m.ma('MULTIPLY', m.mapa(q, .0065, .001), m.mapa(m.ruido(.42, 2), .47, .58))
def _roca(m):
    g = m.n('NewGeometry'); nz = m.n('SeparateXYZ', i={0: g.outputs['Normal']}).outputs[2]; z = m.n('SeparateXYZ', i={0: g.outputs['Position']}).outputs[2]
    a = m.ruido(.9, 10, (1, 1, .22), .5); b = m.ruido(5, 9, (1, 1, .5)); e = m.ruido(1.5, 6, (.12, .12, 2.6), .5); poro = m.ruido(19, 6)
    col = m.rampa(a, [(.28, '#3a3134'), (.45, '#6f625c'), (.58, '#9b8877'), (.74, '#c4ad92')]); col = m.mix(m.mapa(e, .50, .62, 0, .5), col, '#4c3f3c'); col = m.mix(m.mapa(b, .36, .56, .75, 0), col, '#231d22')
    col = m.mix(m.mapa(g.outputs['Pointiness'], .44, .50, .85, 0), col, '#17131a'); col = m.mix(m.mapa(g.outputs['Pointiness'], .515, .57, 0, .45), col, '#dcc6a6')
    alto = m.mapa(z, -3.4, -.1, 0, 1, True); mus = m.ma('MINIMUM', m.ma('ADD', m.ma('MULTIPLY', m.mapa(nz, .05, .5, suave=True), m.mapa(m.ruido(1.6, 6), .34, .54, suave=True)), m.ma('MULTIPLY', alto, m.mapa(m.ruido(2.3, 8), .44, .58, suave=True))), 1)
    col = m.mix(mus, col, m.rampa(m.ruido(9, 6), [(.3, '#1d2f14'), (.55, '#486526'), (.75, '#8b9a3c')])); v = vetas(m); col = m.mix(v, col, '#ffb648')
    n = m.bump(m.ma('ADD', m.ma('MULTIPLY_ADD', b, .5, a), m.ma('MULTIPLY', poro, .12)), .75, .16)
    return m.n('AddShader', i={0: pr(m, Base_Color=col, Roughness=m.mapa(b, .3, .7, .55, .95), Metallic=m.ma('MULTIPLY', v, .8), Normal=n), 1: m.n('Emission', i={0: srgb('#ff9a2a'), 1: m.ma('MULTIPLY', v, .35)}).outputs[0]}).outputs[0]
roca = doble('roca', _roca, lambda m: m.n('CombineXYZ', i={1: vetas(m)}).outputs[0])
piedra = doble('piedra', lambda m: pr(m, Base_Color=m.mix(m.mapa(m.ruido(4, 6), .5, .62), m.rampa(m.ruido(7, 8), [(.3, '#5a5150'), (.7, '#a3978a')]), '#5b6a34'), Roughness=.9, Normal=m.bump(m.ruido(22, 6), .5, .04)))
jade = doble('jade', lambda m: pr(m, Base_Color=m.rampa(m.ruido(1.3, 7, dist=1.2), [(.28, '#0a5c43'), (.5, '#1c9a70'), (.72, '#8fdcb4')]), Roughness=.34, Subsurface_Weight=.4, Subsurface_Radius=(.2, .5, .35), Subsurface_Scale=.25, Specular_IOR_Level=.35, Coat_Weight=.25, Coat_Roughness=.12))
oro = doble('oro', lambda m: pr(m, Base_Color=srgb('#f0b045'), Metallic=1, Roughness=m.mapa(m.ruido(14, 4), .3, .7, .16, .34)))
corteza = doble('corteza', lambda m: pr(m, Base_Color=m.rampa(m.ruido(7, 7, (1, 1, .3)), [(.35, '#1f1413'), (.65, '#5c4236')]), Roughness=.9, Normal=m.bump(m.ruido(14, 6, (1, 1, .25)), .9, .05)))
brasa = doble('brasa', lambda m: m.n('Emission', i={0: srgb('#ff8a2c'), 1: 3.2}).outputs[0], (0, 1, 0))
agua = doble('agua', lambda m: m.n('BsdfTransparent').outputs[0], (0, 0, 1))
def hoja_(n, cols, masc=(1, 0, 0), tras=.5):
    def f(m):
        c = m.rampa(m.n('NewGeometry').outputs['Random Per Island'], [(i / (len(cols) - 1), h) for i, h in enumerate(cols)])
        return m.n('MixShader', i={0: tras, 1: pr(m, Base_Color=c, Roughness=.55), 2: m.n('BsdfTranslucent', i={0: c}).outputs[0]}).outputs[0]
    return doble(n, f, masc)
FLOR = [hoja_('f0', ['#ffd3de', '#ff9dbb', '#f56f9b', '#ffe6ea']), hoja_('f1', ['#e2341c', '#b8141c', '#ff6a2a', '#8c0c18']), hoja_('f2', ['#fff4f2', '#ffd9e0', '#ffffff', '#ffc4d2']), hoja_('f3', ['#ff9dbb', '#ee5f92', '#ffc2d4', '#d94480'])]
hierba = hoja_('hierba', ['#2c4a18', '#5f8428', '#93a63c', '#3f6a24'], tras=.35); aguja_ = hoja_('aguja_', ['#0f2e1a', '#1f5230', '#357045'], tras=.2)

def nube(plantilla, caras, P, R, E, mt, n):
    """Muchas copias de una plantilla en una sola malla: P sitios, R matrices 3×3, E tamaños."""
    T = np.array(plantilla, float); k = len(T); V = (np.einsum('nij,kj->nki', R, T) * np.asarray(E)[:, None, None] + np.asarray(P)[:, None, :]).reshape(-1, 3); F = (np.array(caras)[None] + (np.arange(len(P)) * k)[:, None, None]).reshape(-1, len(caras[0]))
    return malla(n, V.tolist(), F.tolist(), mt, False)
def bases(N, g, giro):
    N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6); h = np.where(np.abs(N[:, 2:3]) < .95, [[0, 0, 1.]], [[1., 0, 0]]); X = np.cross(h, N); X /= np.linalg.norm(X, axis=1, keepdims=True); Y = np.cross(N, X); c, s = np.cos(giro)[:, None], np.sin(giro)[:, None]
    return np.stack([X * c + Y * s, Y * c - X * s, N], axis=2)
def petalos(lados, ancho, sube):
    V, F = [], []
    for i in range(lados):
        a = i / lados * math.tau; c, s = math.cos(a), math.sin(a); b = len(V)
        for x, y, z in ((0, .04, 0), (-ancho * .7, .42, sube * .45), (ancho * .7, .42, sube * .45), (-ancho, .78, sube), (ancho, .78, sube), (-ancho * .35, 1, sube * 1.15), (ancho * .35, 1, sube * 1.15)): V.append((x * c - y * s, x * s + y * c, z))
        F += [(b, b + 2, b + 1, b), (b + 1, b + 2, b + 4, b + 3), (b + 3, b + 4, b + 6, b + 5)]
    return V, [f if f[0] != f[3] else (f[0], f[1], f[2], f[2]) for f in F]
def tri(V, F): return V, [t for f in F for t in ([f[:3]] if f[2] == f[3] else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])]
def rama(p, q, r0, r1, mt=None):
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r0, radius2=r1, depth=(q - p).length * 1.06, location=(p + q) / 2, rotation=(q - p).to_track_quat('Z', 'Y').to_euler()); o = bpy.context.object; o.data.materials.append(mt or corteza); bpy.ops.object.shade_smooth()
def torno(perf, p, mt, n=96):
    V = [(p[0] + r * math.cos(i / n * math.tau), p[1] + r * math.sin(i / n * math.tau), p[2] + z) for r, z in perf for i in range(n)]
    o = malla('t', V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(perf) - 1) for i in range(n)], mt); mo = o.modifiers.new('b', 'BEVEL'); mo.width = .015; mo.segments = 3; mo.limit_method = 'ANGLE'; return o
def bola(p, r, mt): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=10, location=p); o = bpy.context.object; o.data.materials.append(mt); bpy.ops.object.shade_smooth()

def radio(a, z, s):  # contorno de la roca: columnas, bloques partidos y repisas
    d = Vector((math.cos(a), math.sin(a), 0)); off = Vector((s * 13.7, s * 5.1, s * 2.3)); q = -z / 11
    col = noise.fractal(Vector((d.x * 2.1, d.y * 2.1, z * .10)) + off, 1, 2.1, 5); tor = .35 * noise.noise(Vector((d.x, d.y, z * .55)) + off * 4); gri = abs(noise.noise(Vector((d.x * 2.8 + tor, d.y * 2.8 - tor, z * .16)) + off * 2)); blo = noise.voronoi(Vector((d.x * 3.1, d.y * 3.1, z * .75)) + off)[0]; b = min(1, (blo[1] - blo[0]) * 3)
    rep = noise.noise(Vector((d.x * .9, d.y * .9, z * .8)) + off * 3); fi = noise.fractal(Vector((d.x * 7, d.y * 7, z * 2.4)) + off, 1, 2, 5); ent = min(1, -z * 1.6 + .15)
    return 2.0 * (1 + .30 * q ** 1.3 + ent * (.13 * col - .24 * max(0, .17 - gri) * 2.2 + .07 * (b - .7) + .20 * rep ** 3 * 4) + .018 * fi) - .10 * math.exp(-((z + .25) / .35) ** 2) * (z < -.05)
def montana(v):
    lado = -1 if v % 2 else 1; s = v + 1; rnd = random.Random(40 + v); g = np.random.default_rng(40 + v); nu_, nv = 460, 900; V = []; F = []
    for j in range(nv + 1):
        z = -11.5 * (j / nv) ** 1.08
        for i in range(nu_): a = i / nu_ * math.tau; R = radio(a, z, s); V.append((R * math.cos(a), R * math.sin(a), z + .05 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * 2 + s)))))
    for j in range(nv):
        for i in range(nu_): F.append((j * nu_ + i, (j + 1) * nu_ + i, (j + 1) * nu_ + (i + 1) % nu_, j * nu_ + (i + 1) % nu_))
    b = len(V)
    for k in range(1, 12):
        for i in range(nu_): a = i / nu_ * math.tau; R = radio(a, 0, s) * (1 - k / 12); V.append((R * math.cos(a), R * math.sin(a), .03 + .03 * noise.noise(Vector((R * math.cos(a) * 3, R * math.sin(a) * 3, s)))))
    for k in range(11):
        for i in range(nu_): p0 = i if k == 0 else b + (k - 1) * nu_ + i; p1 = (i + 1) % nu_ if k == 0 else b + (k - 1) * nu_ + (i + 1) % nu_; F.append((p0, p1, b + k * nu_ + (i + 1) % nu_, b + k * nu_ + i))
    peña = malla('peña', V, F, roca)
    # hierba en la corona y en las repisas
    me = peña.data; N = np.empty(len(me.polygons) * 3); C = np.empty(len(me.polygons) * 3); me.polygons.foreach_get('normal', N); me.polygons.foreach_get('center', C); N = N.reshape(-1, 3); C = C.reshape(-1, 3); r = np.hypot(C[:, 0], C[:, 1])
    arriba = np.where((N[:, 2] > .4) & (C[:, 2] > -.4) & (r > 1.74))[0]; rep = np.where((N[:, 2] > .33) & (C[:, 2] < -.4) & (C[:, 2] > -7.5) & (C[:, 1] < .8))[0]
    I = np.concatenate([g.choice(arriba, 5200), g.choice(rep, 4200) if len(rep) else arriba[:0]]); P = C[I] + g.normal(0, .025, (len(I), 3)); D = N[I] * .4 + [[0, 0, 1]] + g.normal(0, .42, (len(I), 3)); E = g.uniform(.07, .24, len(I)) * np.where(C[I][:, 2] > -.4, 1.15, .8)
    nube([(-.07, 0, 0), (.07, 0, 0), (.045, .05, .55), (-.045, .05, .55), (0, .22, 1)], [(0, 1, 2), (0, 2, 3), (3, 2, 4)], P, bases(D, g, g.uniform(0, 6.28, len(I))), E, hierba, 'hierba')
    # enredaderas que cuelgan del borde
    P, D, E = [], [], []
    for k in range(17):
        a = -math.pi / 2 + rnd.uniform(-1.5, 1.5); L = rnd.uniform(.5, 2.1)
        for q in range(int(L * 62)): z = -.08 - q / 62; R = radio(a, z, s) + .05; P.append((R * math.cos(a) + rnd.gauss(0, .035), R * math.sin(a) - .02, z)); D.append((math.cos(a) + rnd.gauss(0, .5), math.sin(a) + rnd.gauss(0, .5), rnd.gauss(.1, .4))); E.append(rnd.uniform(.035, .075) * (1.2 - q / 62 / L * .6)); a += rnd.gauss(0, .006)
    nube([(0, 0, 0), (.5, .5, .1), (0, 1.3, 0), (-.5, .5, .1)], [(0, 1, 2), (0, 2, 3)], P, bases(np.array(D), g, g.uniform(0, 6.28, len(P))), E, hierba, 'vid')
    # piedras sueltas del borde
    for k in range(15):
        a = rnd.uniform(0, math.tau); e = rnd.uniform(.10, .27); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=(1.9 * math.cos(a), 1.9 * math.sin(a), e * .25)); o = bpy.context.object; o.scale = (e * 1.3, e, e * .8); o.rotation_euler = (0, 0, a)
        for q in o.data.vertices: q.co *= 1 + .34 * noise.fractal(q.co * 1.3 + Vector((k * 3, s, 0)), 1, 2, 4) + .12 * noise.noise(q.co * 5)
        o.data.materials.append(roca); bpy.ops.object.shade_smooth()
    # losa: piedra labrada, jade pulido y filetes de oro
    torno([(0, .02), (1.86, .02), (1.9, .06), (1.86, .11), (1.78, .13), (0, .13)], (0, 0, 0), piedra); torno([(1.70, .12), (1.735, .15), (1.72, .235), (1.66, .262), (0, .262)], (0, 0, 0), jade, 160)
    for R, z, e in ((1.735, .145, .022), (1.70, .247, .026), (1.40, .262, .012)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=e, major_segments=160, minor_segments=12, location=(0, 0, z)); bpy.context.object.data.materials.append(oro); bpy.ops.object.shade_smooth()
    for i in range(44): a = i / 44 * math.tau; bola((1.735 * math.cos(a), 1.735 * math.sin(a), .197), .021, oro)
    # árbol
    copas = []
    def crece(p, d, L, gr, niv):
        for i in range(4): q = p + d * (L / 4); rama(p, q, gr * (1 - .13 * i), gr * (.87 - .13 * i)); p = q; d = (d + Vector((rnd.gauss(0, .22), rnd.gauss(0, .18), .07))).normalized()
        if niv >= 2: copas.append(p); return
        for j in range(3): crece(p, (d + Vector((lado * rnd.uniform(-.1, .4) + (j - 1) * 1.15, rnd.uniform(-.5, .3), rnd.uniform(.0, .45)))).normalized(), L * rnd.uniform(.66, .84), gr * .56, niv + 1)
    crece(Vector((lado * 1.72, .75, -.05)), Vector((lado * .36, .05, 1)).normalized(), 1.12, .17, 0)
    P, D = [], []
    for c in copas:
        R = rnd.uniform(.56, .78)
        for q in range(760): d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.15, 1))).normalized(); f = R * rnd.uniform(.45, 1.08) * (1 + .35 * noise.noise(d * 2 + c)); P.append(c + Vector((d.x * f * 1.15, d.y * f, d.z * f * .72))); D.append(d + Vector((rnd.gauss(0, .4), rnd.gauss(0, .4) - .3, rnd.gauss(.2, .4))))
    pl = tri(*petalos(5, .36 if v != 1 else .16, .30 if v != 1 else .12)); nube(*pl, np.array(P), bases(np.array(D), g, g.uniform(0, 6.28, len(P))), g.uniform(.055, .095, len(P)) * (1 if v != 1 else 1.25), FLOR[v], 'flores')
    P = np.stack([g.normal(lado * 1.3, .55, 90), g.normal(-.2, .9, 90), np.full(90, .275)], 1); P = P[np.hypot(P[:, 0], P[:, 1]) < 1.66]; nube([(0, -1, 0), (.55, .1, .1), (0, 1, 0), (-.55, .1, .1)], [(0, 1, 2), (0, 2, 3)], P, bases(np.tile([[0, 0, 1.]], (len(P), 1)) + g.normal(0, .15, (len(P), 3)), g, g.uniform(0, 6.28, len(P))), np.full(len(P), .04), FLOR[v], 'caidas')
    # pino de montaña, con agujas de verdad
    p = Vector((-lado * 1.78, .55, -.08)); d = Vector((-lado * .32, 0, 1)); P, D = [], []
    for i in range(6):
        q = p + d.normalized() * .30; rama(p, q, .085 - i * .011, .078 - i * .011)
        if i > 1:
            e = q + Vector(((lado if i % 2 else -lado) * (.58 - i * .05), rnd.uniform(-.25, .15), .08)); rama(q, e, .03, .012)
            for w in range(520): a = rnd.uniform(0, 6.28); r_ = math.sqrt(rnd.random()) * (.50 - i * .035); P.append(e + Vector((math.cos(a) * r_, math.sin(a) * r_ * .8, .09 * (1 - (r_ / .5) ** 2) + rnd.gauss(0, .018)))); D.append((math.cos(a) * .6 + rnd.gauss(0, .3), math.sin(a) * .6 + rnd.gauss(0, .3), 1))
        p = q; d += Vector((lado * .20 * (1 if i % 2 else -.4), 0, 0))
    nube([(-.05, 0, 0), (.05, 0, 0), (0, .1, 1)], [(0, 1, 2)], np.array(P), bases(np.array(D), g, g.uniform(0, 6.28, len(P))), g.uniform(.07, .13, len(P)), aguja_, 'pino')
    # farol de piedra encendido
    x, y = lado * 1.88, -.62; k = .74; torno([(0, 0), (.30, 0), (.30, .06), (.24, .12), (.12, .16), (.10, .52), (.14, .60), (.28, .64), (.28, .71), (0, .71)], (x, y, .02), piedra, 6)
    for i in range(6): a = (i + .5) / 6 * math.tau; rama(Vector((x + .20 * math.cos(a), y + .20 * math.sin(a), .72)), Vector((x + .20 * math.cos(a), y + .20 * math.sin(a), 1.0)), .028, .028, piedra)
    torno([(0, .70), (.15, .70), (.15, .99), (0, .99)], (x, y, .02), brasa, 24); torno([(.12, 1.0), (.42, .985), (.45, 1.01), (.26, 1.14), (.08, 1.26), (.05, 1.30), (.075, 1.35), (0, 1.43)], (x, y, .02), piedra, 6)
    lu = bpy.data.lights.new('f', 'POINT'); lu.color = srgb('#ff9a45')[:3]; lu.energy = 26; lu.shadow_soft_size = .12; o = bpy.data.objects.new('f', lu); S.collection.objects.link(o); o.location = (x - lado * .1, y - .42, .8)
    # cascada: lámina que besa la roca (solo máscara; el agua la mueve la web)
    a0 = -math.pi / 2 + lado * -.74; V = []; F = []; nx, nz = 14, 220; M_ = [0] * (nx + 1)
    for j in range(nz + 1):
        z = .02 - 11 * j / nz
        for i in range(nx + 1): a = a0 + (i / nx - .5) * .40 * (1 + .5 * j / nz); M_[i] = max(M_[i] + .002, radio(a, min(z, 0), s) + .05); R = M_[i] if j > 3 else 1.86 + (M_[i] - 1.86) * j / 4; V.append((R * math.cos(a), R * math.sin(a), z))
    for j in range(nz):
        for i in range(nx): q = j * (nx + 1) + i; F.append((q, q + 1, q + nx + 2, q + nx + 1))
    malla('agua', V, F, agua)
# --- luz del ocaso: sol bajo detrás a la derecha, cielo rosa y violeta delante
def luces():
    S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; m = M(S.world.node_tree); q = m.n('SeparateXYZ', i={0: m.n('TexCoord').outputs['Generated']}).outputs
    c = m.rampa(m.mapa(q[2], -1, 1), [(0, '#5a3358'), (.46, '#f08a78'), (.54, '#ffb488'), (.72, '#a868a8'), (1, '#4a4aa0')]); m.fin(m.n('Background', i={0: c, 1: .95}).outputs[0], 'World')
    sol((.75, .62, .42), '#ff9a4a', 9, .04); sol((-.62, -.72, .62), '#ffe0c4', 3.4, .12)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = 13; cam.sensor_fit = 'VERTICAL'
T = .17; co.location = Vector((0, -60 * math.cos(T), 60 * math.sin(T))) + Vector((0, math.sin(T), math.cos(T))) * -2.1; co.rotation_euler = (math.pi / 2 - T, 0, 0)
fijos = {co}
for v in cuales:
    for o in [o for o in bpy.data.objects if o not in fijos]: bpy.data.objects.remove(o)
    luces(); montana(v); W, H = round(9 * esc), round(13 * esc); S.cycles.transparent_max_bounces = 16
    for k in CAPAS: k.outputs[0].default_value = 1
    w_ = S.world; S.world = None; render(f'{dest}/mascara-{v}.png', W, H, 24, exp=0, vista='Raw'); S.world = w_
    for k in CAPAS: k.outputs[0].default_value = 0
    render(f'{dest}/cima-{v}.png', W, H, mues, alfa=True, exp=.15, look='AgX - Medium High Contrast')
    print('CIMA', v, flush=True)
