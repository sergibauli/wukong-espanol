# Piezas sueltas del Valle del eco, con transparencia: pared de roca (para las montañas de voz), pinos y tambor del micrófono.
# Uso: python piezas.py roca|pino1|pino2|pino3|tambor|tabla|boton|laton salida.png ANCHO ALTO MUESTRAS
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
que, out, W, H, N = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; m = M(w.node_tree)
v = m.n('TexCoord').outputs['Generated']; q = m.n('SeparateXYZ', i={0: v}).outputs
amb = {'tambor': .75}.get(que, .55)
c = m.rampa(q[2], [(0, '#3a2a24'), (.35, '#b98a68'), (.62, '#e8c8a4'), (1, '#5f8a94')]); m.fin(m.n('Background', i={0: c, 1: amb}).outputs[0], 'World')
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; cam.type = 'ORTHO'

def _roca(m):
    nz = m.n('SeparateXYZ', i={0: m.n('NewGeometry').outputs['Normal']}).outputs[2]
    a = m.ruido(.7, 9, (1, 1, .16), .6); b = m.ruido(2.6, 8, (1, 1, .3)); e = m.ruido(.9, 5, (.15, .15, 2.4), .4)
    col = m.rampa(a, [(.3, '#4a6a62'), (.47, '#8d9a86'), (.6, '#c4b792'), (.75, '#f0dcb0')])
    col = m.mix(m.mapa(b, .35, .6, .4, 0), col, '#2f4a42'); col = m.mix(m.mapa(e, .56, .64, 0, .35), col, '#2e3a34')
    mus = m.ma('MULTIPLY', m.mapa(nz, .05, .42, suave=True), m.mapa(m.ruido(.9, 6), .34, .54, suave=True))
    col = m.mix(mus, col, m.rampa(m.ruido(3, 5), [(.3, '#2f6046'), (.7, '#8db568')]))
    return pr(m, Base_Color=col, Roughness=.8, Normal=m.bump(m.ma('MULTIPLY_ADD', b, .6, a), .9, .4))

if que == 'roca':
    # pared vertical con pliegues; sus lados casan al repetirla en espejo
    an, al = 16, 16 * H / W; nx, nv = 760, int(760 * H / W); V = []; F = []
    for j in range(nv + 1):
        for i in range(nx + 1):
            x = (i / nx - .5) * an * 1.02; z = (j / nv - .5) * al * 1.04
            k = noise.fractal(Vector((x * .55, 0, z * .10)), 1, 2.1, 6); g = abs(noise.noise(Vector((x * .8, 4, z * .06)))); r = noise.noise(Vector((x * .22, 9, z * .75)))
            V.append((x, -(k * 1.05 + min(g, .3) * 1.5 + max(0, r) ** 2 * 1.7), z))
    for j in range(nv):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1))
    malla('pared', V, F, mate('roca', _roca)); co.location = (0, -30, 0); co.rotation_euler = (math.pi / 2, 0, 0); cam.ortho_scale = an
    sol((.62, -.42, .66), '#ffd09a', 4.6, .04); sol((-.7, -.5, .3), '#a8d8e0', 2.2, .8)
elif que.startswith('pino'):
    s = int(que[4:]); rnd = random.Random(s * 5)
    hoja = mate('hoja', lambda m: pr(m, Base_Color=m.rampa(m.ruido(6, 4), [(.3, '#1f5238'), (.7, '#6fa058')]), Roughness=.8)); tronco = mate('t', lambda m: pr(m, Base_Color=m.rampa(m.ruido(9, 4, (1, 1, .3)), [(.3, '#2a1712'), (.7, '#5a3a28')]), Roughness=.9))
    pts = [Vector((0, 0, 0))]
    for i in range(8): pts.append(pts[-1] + Vector((rnd.uniform(-.12, .3), 0, .42)))
    for i in range(8):
        a, b = pts[i], pts[i + 1]; bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=.15 - i * .015, radius2=.137 - i * .015, depth=(b - a).length * 1.12, location=(a + b) / 2, rotation=(b - a).to_track_quat('Z', 'Y').to_euler()); bpy.context.object.data.materials.append(tronco)
    for i in range(7):
        c0 = pts[3 + min(i, 5)] + Vector((rnd.uniform(-1.0, .9) * (1 - i / 8), rnd.uniform(-.3, .3), rnd.uniform(-.1, .15))); R = rnd.uniform(.7, 1.0) * (1.25 - i * .11)
        for _ in range(420):  # manojos de aguja
            a = rnd.uniform(0, math.tau); d = R * rnd.random() ** .55; p = c0 + Vector((d * math.cos(a), d * .8 * math.sin(a), .24 * R * (1 - (d / R) ** 2) * rnd.random()))
            bpy_v = []; L_ = .17
            for k in range(7): g = rnd.uniform(0, math.tau); bpy_v.append(p + Vector((math.cos(g) * L_, math.sin(g) * L_, rnd.uniform(.02, .16))))
            malla_v.extend([]) if 0 else None
            base = len(todoV) if 'todoV' in globals() else 0
            if 'todoV' not in globals(): todoV, todoF = [], []; base = 0
            for k, e in enumerate(bpy_v):
                lado = Vector((-(e - p).y, (e - p).x, 0)).normalized() * .016; i0 = len(todoV); todoV += [tuple(p - lado), tuple(p + lado), tuple(e)]; todoF.append((i0, i0 + 1, i0 + 2))
    malla('aguja', todoV, todoF, hoja, False)
    co.location = (.6, -20, 2.05); co.rotation_euler = (math.pi / 2, 0, 0); cam.ortho_scale = 4.7
    sol((.62, -.42, .66), '#ffd09a', 5, .04)
elif que == 'tambor':
    # tambor rojo visto de frente: parche de cuero, tachuelas de oro y aro de laca
    laca = mate('laca', lambda m: pr(m, Base_Color=m.rampa(m.ruido(3, 6), [(.35, '#6a0a0c'), (.65, '#a01414')]), Roughness=.28, Coat_Weight=1., Coat_Roughness=.06))
    oro = mate('oro', lambda m: pr(m, Base_Color=m.rampa(m.ruido(5, 6), [(.35, '#b87828'), (.6, '#f0b850')]), Metallic=1., Roughness=.24))
    def _cuero(m):
        p = m.n('NewGeometry').outputs['Position']; r = m.n('VectorMath', operation='LENGTH', i={0: p}).outputs['Value']
        c = m.rampa(m.ruido(1.6, 8, dist=.6), [(.3, '#d9b071'), (.55, '#f1d49c'), (.75, '#fbe8bf')]); c = m.mix(m.mapa(r, .75, 1.32, 0, .6, True), c, '#8a4a1c')
        c = m.mix(m.ma('MULTIPLY', m.mapa(m.ma('ABSOLUTE', m.ma('SUBTRACT', r, 1.16)), .012, .02, 1, 0), .8), c, '#a01414')
        return pr(m, Base_Color=c, Roughness=.55, Normal=m.bump(m.ruido(14, 5), .12))
    def torno(perfil, mt, n=160):
        V = [(r * math.cos(i / n * math.tau), -y, r * math.sin(i / n * math.tau)) for r, y in perfil for i in range(n)]
        F = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(perfil) - 1) for i in range(n)]; return malla('t', V, F, mt)
    arco = lambda cx, cy, r, a, b, n=16: [(cx + r * math.cos(math.radians(a + (b - a) * i / n)), cy + r * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
    torno([(0.001, .05), (.6, .05), (1.2, .04), (1.34, .0)] + arco(1.34, -.08, .08, 90, 0), mate('cuero', _cuero))
    torno(arco(1.60, -.25, .24, 180, -20, 24), laca); torno(arco(1.60, -.02, .045, 180, 0, 10), oro); torno(arco(1.86, -.3, .07, 180, -10, 14), oro)
    for i in range(24):
        g = (i + .5) / 24 * math.tau; bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=.062, location=(1.385 * math.cos(g), .06, 1.385 * math.sin(g))); o = bpy.context.object; o.data.materials.append(oro); bpy.ops.object.shade_smooth()
    co.location = (0, -20, 0); co.rotation_euler = (math.pi / 2, 0, 0); cam.ortho_scale = 4.1
    sol((-.45, -.75, .75), '#fff0d8', 3.4, .15); sol((.8, -.3, .1), '#ff9a50', .9, .4)
elif que in ('tabla', 'boton', 'laton'):
    # tablero de laca verde tinta con marco de oro de esquinas entrantes, y placas para los botones (se cortan en nueve trozos)
    verde = mate('verde', lambda m: pr(m, Base_Color=m.rampa(m.ruido(2.4, 8, (1, 1, .5), 1.2), [(.32, '#0a2b30'), (.5, '#123f43'), (.7, '#0a2b30')]), Roughness=.34, Coat_Weight=.8, Coat_Roughness=.1, Normal=m.bump(m.ruido(9, 4), .05)))
    oro = mate('oro', lambda m: pr(m, Base_Color=m.rampa(m.ruido(4, 6), [(.35, '#b87828'), (.6, '#f0b850')]), Metallic=1., Roughness=.26))
    lat = mate('lat', lambda m: pr(m, Base_Color=m.rampa(m.ruido(18, 4, (.06, 1, 2)), [(.3, '#e2a844'), (.7, '#ffdf94')]), Metallic=.75, Roughness=.36, Emission_Color=srgb('#ffcc70'), Emission_Strength=.3, Normal=m.bump(m.ruido(22, 3, (.06, 1, 2)), .1)))
    A, B = 2.0, 2.0 * H / W
    def contorno(a, b, c):  # rectángulo con las esquinas mordidas hacia dentro
        P = []
        for sx, sz, g0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            arc = [(sx * a - c * sx * abs(math.cos(math.radians(g))), sz * b - c * sz * abs(math.sin(math.radians(g)))) for g in range(0, 91, 9)]
            # del lado vertical al horizontal, según el giro
            arc = [(sx * (a - c * math.sin(math.radians(g))), sz * (b - c * math.cos(math.radians(g)))) for g in range(0, 91, 9)]
            P += arc if sx * sz > 0 else arc[::-1]
        return P
    def placa(P, prof, bis, mt):
        cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
        for q, (x, z) in zip(sp.points, P): q.co = (x, z, 0, 1)
        sp.use_cyclic_u = True; cu.extrude = prof; cu.bevel_depth = bis; cu.bevel_resolution = 5; cu.materials.append(mt); o = bpy.data.objects.new('p', cu); S.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); return o
    def hilo(P, r, y, mt):
        cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
        for q, (x, z) in zip(sp.points, P): q.co = (x, y, z, 1)
        sp.use_cyclic_u = True; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.materials.append(mt); o = bpy.data.objects.new('h', cu); S.collection.objects.link(o)
    g = 1 if que == 'tabla' else .8
    placa(contorno(A * .93, B * .95 - .02, .2 * g), .10, .05, lat if que == 'laton' else verde)
    hilo(contorno(A * .93 + .0, B * .95 - .02, .2 * g), .045 * g, -.13, oro)
    if que == 'tabla': hilo(contorno(A * .93 - .13, B * .95 - .15, .2), .014, -.155, oro)
    co.location = (0, -20, 0); co.rotation_euler = (math.pi / 2, 0, 0); cam.ortho_scale = max(A, B) * 2
    sol((-.4, -.75, .8), '#fff0d8', 3.2, .2)
render(out, W, H, N, alfa=que != 'roca', exp=.15, look='AgX - Medium High Contrast')
