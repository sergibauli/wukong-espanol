# Islas flotantes del mapa de los sonidos: una por sala. Uso: python islas.py CARPETA LADO MUESTRAS [sala…]
import sys, os; aqui = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, aqui)
A = sys.argv[:]; sys.argv = [A[0], 'x', '10', '10', '1', 'pc']
exec(open(f'{aqui}/valle.py').read().split('\nif plano ==')[0])  # materiales, roca y pinos del valle
sys.argv = A; dest, lado, mues = A[1], int(A[2]), int(A[3]); salas = A[4:] or ['vocales', 'labios', 'bambu', 'trueno', 'campana', 'montana', 'linterna']
S.world = bpy.data.worlds.new('w2'); S.world.use_nodes = True; m = M(S.world.node_tree); z = m.n('SeparateXYZ', i={0: m.n('TexCoord').outputs['Generated']}).outputs[2]
m.fin(m.n('Background', i={0: m.rampa(m.mapa(z, -1, 1), [(0, '#3a5560'), (.5, '#ffd9b0'), (1, '#6f9aa5')]), 1: .75}).outputs[0], 'World')
sol((.75, -.5, .75), '#ffd9a0', 5.2, .05); sol((-.8, .5, .35), '#ffb070', 3.2, .1)
roj = mate('roj', lambda m: pr(m, Base_Color=srgb('#a3121c'), Roughness=.35, Coat_Weight=.5)); oro = mate('oro', lambda m: pr(m, Base_Color=srgb('#e0a63a'), Metallic=1, Roughness=.27))
jade = mate('jade', lambda m: pr(m, Base_Color=m.rampa(m.ruido(1.5, 5), [(.3, '#0f5a4c'), (.7, '#4fa88f')]), Roughness=.22, Coat_Weight=.6)); piel = mate('piel', lambda m: pr(m, Base_Color=srgb('#efdcb4'), Roughness=.6))
cana = mate('cana', lambda m: pr(m, Base_Color=m.rampa(m.ruido(.8, 3), [(.3, '#3f7a34'), (.7, '#8fb552')]), Roughness=.4)); hb = mate('hb', lambda m: pr(m, Base_Color=srgb('#4c8a35'), Roughness=.6)); tej = mate('tej', lambda m: pr(m, Base_Color=srgb('#17565a'), Roughness=.3))
brasa = mate('brasa', lambda m: m.n('Emission', i={0: srgb('#ff7a2e'), 1: 3.2}).outputs[0]); nube_ = mate('nube_', lambda m: pr(m, Base_Color=srgb('#fff4e4'), Roughness=1, Subsurface_Weight=.4))
def pon(mt, suave=True):
    o = bpy.context.object; o.data.materials.append(mt)
    if suave: bpy.ops.object.shade_smooth()
    return o
def cil(p, r, h, mt, rot=(0, 0, 0), r2=None): bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot); o = pon(mt); mo = o.modifiers.new('b', 'BEVEL'); mo.width = .04; mo.segments = 3; mo.limit_method = 'ANGLE'; return o
def cubo(p, d, mt, rot=(0, 0, 0)): bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = d; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(mt); mo = o.modifiers.new('b', 'BEVEL'); mo.width = .05; mo.segments = 3; return o
def toro(p, R, r, mt, rot=(math.pi / 2, 0, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=24, location=p, rotation=rot); return pon(mt)
def bola(p, r, mt, e=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=32, location=p); o = pon(mt); o.scale = e; return o
def giro(perf, p, mt):
    V = [(p[0] + r * math.cos(i / 64 * math.tau), p[1] + r * math.sin(i / 64 * math.tau), p[2] + z) for r, z in perf for i in range(64)]
    return malla('g', V, [(j * 64 + i, j * 64 + (i + 1) % 64, (j + 1) * 64 + (i + 1) % 64, (j + 1) * 64 + i) for j in range(len(perf) - 1) for i in range(64)], mt)
def tejado(z, L, a, h):
    V = []; F = []; n = 48; k = 12
    for s in (-1, 1):
        b0 = len(V)
        for i in range(n + 1):
            x = -1 + 2 * i / n
            for j in range(k + 1): t = j / k; V.append((x * L * (1 - .12 * (1 - t)) , s * a * t, z + h * (1 - t) ** 1.6 + .42 * abs(x) ** 4 * t ** 2 + .1 * abs(x) ** 3))
        for i in range(n):
            for j in range(k): q = b0 + i * (k + 1) + j; F.append((q, q + 1, q + k + 2, q + k + 1))
    o = malla('t', V, F, tej); mo = o.modifiers.new('s', 'SOLIDIFY'); mo.thickness = .12; cil((0, 0, z + h + .03), .09, L * 1.8, oro, (0, math.pi / 2, 0))
def isla(s, r=3.1):
    nu_, nv = 220, 130; V = []; F = []; off = Vector((s * 11.3, s * 4.7, s * 2.1))
    for j in range(nv + 1):
        t = j / nv
        for i in range(nu_):
            a = i / nu_ * math.tau; d = Vector((math.cos(a), math.sin(a), 0)); bor = 1 + .16 * noise.noise(d * 1.6 + off)
            if t < .25: q = t / .25; R = r * bor * q; zz = .32 * (1 - q ** 3) + .12 * noise.fractal(Vector((d.x * R, d.y * R, 0)) * .7 + off, 1, 2, 4) * (1 - q * .5)
            else:
                q = (t - .25) / .75; gr = abs(noise.noise(Vector((d.x * 2.6, d.y * 2.6, q * .5)) + off)); f = noise.fractal(Vector((d.x * 1.7, d.y * 1.7, q * 1.1)) + off, 1, 2, 6)
                R = r * bor * (1 - q) ** .62 * (1 + .3 * f * min(1, q * 5) - .35 * max(0, .2 - gr) * 3 * min(1, q * 5)) + .06 * math.sin(min(1, q * 9) * math.pi); zz = -q * r * 1.35 + .35 * f * q
            V.append((d.x * R, d.y * R * .9, zz))
    for j in range(nv):
        for i in range(nu_): F.append((j * nu_ + i, (j + 1) * nu_ + i, (j + 1) * nu_ + (i + 1) % nu_, j * nu_ + (i + 1) % nu_))
    malla('isla', V, F, roca)
    rnd = random.Random(s)
    for i in range(9):
        a = rnd.uniform(0, math.tau); R = r * rnd.uniform(.78, .95)
        if math.sin(a) < -.25: continue
        o = bpy.data.objects.new('p', PINOS[i % 5]); S.collection.objects.link(o); e = rnd.uniform(.26, .5); o.location = (R * math.cos(a), R * math.sin(a) * .9, .05); o.scale = (e, e, e); o.rotation_euler = (0, 0, rnd.uniform(0, 6))
def objeto(k):
    if k == 'vocales':
        toro((0, 0, 2.35), 1.95, .24, jade); toro((0, 0, 2.35), 1.68, .07, oro); toro((0, 0, 2.35), 2.2, .06, oro); bola((0, .1, 2.35), .95, oro); toro((0, .1, 2.35), 1.12, .05, oro); cubo((0, 0, .32), (2.6, 1, .42), roca); cubo((0, 0, .56), (2.0, .8, .16), oro)
    if k == 'labios':
        for x in (-1.55, 1.55): cil((x, 0, 1.6), .2, 3.2, roj); cil((x, 0, .25), .34, .35, jade); cil((x, 0, 2.75), .23, .16, oro)
        cubo((0, 0, 2.6), (4.1, .26, .3), roj); cubo((0, 0, 3.15), (3.6, .22, .22), roj); cubo((0, -.05, 2.88), (1.1, .3, .62), jade); tejado(3.3, 2.65, .95, .75)
    if k == 'bambu':
        rnd = random.Random(4)
        for i in range(13):
            x, y, h = rnd.uniform(-1.6, 1.6), rnd.uniform(-.7, .9), rnd.uniform(2.8, 4.5); ix, iy = rnd.uniform(-.1, .1), rnd.uniform(-.08, .08); n = 8
            for q in range(n):
                z0 = h * q / n; cil((x + ix * z0, y + iy * z0, z0 + h / n / 2 + .1), .125, h / n * .97, cana, (0, ix, 0)); toro((x + ix * z0, y + iy * z0, z0 + .1), .125, .028, cana, (0, 0, 0))
                if q > 3:
                    for w in range(5):
                        a = rnd.uniform(0, 6.3); L = rnd.uniform(.5, .85); o = bola((x + ix * z0 + math.cos(a) * L * .6, y + iy * z0 + math.sin(a) * L * .6, z0 + .15), L * .55, hb, (1, .17, .05)); o.rotation_euler = (0, rnd.uniform(.15, .6), a)
    if k == 'trueno':
        cil((0, 0, 2.15), 1.45, 1.35, roj, (math.pi / 2, 0, 0)); cil((0, -.70, 2.15), 1.34, .08, piel, (math.pi / 2, 0, 0)); toro((0, -.66, 2.15), 1.42, .1, oro); toro((0, .66, 2.15), 1.42, .1, oro); toro((0, -.75, 2.15), .55, .045, roj)
        for i in range(24): a = i / 24 * math.tau; bola((1.42 * math.cos(a), -.42, 2.15 + 1.42 * math.sin(a)), .075, oro)
        for x in (-1, 1): cubo((x * 1.05, 0, .68), (.26, 1.5, 1.3), roj, (0, -x * .32, 0))
        cubo((0, 0, .3), (3.3, 1.5, .22), roj)
    if k == 'campana':
        for x in (-1.75, 1.75): cil((x, 0, 1.9), .16, 3.8, roj); cil((x, 0, .25), .3, .3, jade)
        cubo((0, 0, 3.75), (4.4, .3, .28), roj); toro((0, 0, 3.42), .2, .06, oro); giro([(0, 3.22), (.5, 3.15), (.82, 2.9), (.92, 2.4), (.98, 1.7), (1.12, 1.15), (1.28, .92), (1.2, .88), (1.0, 1.1)], (0, 0, 0), jade)
        for z, R in ((2.75, .9), (1.55, 1.03), (1.05, 1.2)): toro((0, 0, z), R, .045, oro, (0, 0, 0))
        tejado(3.85, 2.6, .8, .55)
    if k == 'montana':
        for x, y, r, h, s in ((0, .3, 1.05, 4.0, 3), (-1.35, .2, .75, 3.1, 5), (1.3, .1, .8, 2.5, 8)): aguja(x, y, r, h, s, base=-.6, det=.8, arb=0)
    if k == 'linterna':
        cil((1.2, .3, 2.1), .13, 4.2, roj); cubo((.35, .3, 4.0), (2.2, .16, .16), roj); cil((-.45, .3, 3.75), .02, .5, oro)
        giro([(.02, 3.5), (.42, 3.45), (.95, 3.1), (1.2, 2.45), (.95, 1.8), (.42, 1.45), (.02, 1.4)], (-.45, .3, 0), mate('papel', lambda m: m.n('AddShader', i={0: pr(m, Base_Color=srgb('#c81a1a'), Roughness=.5), 1: m.n('Emission', i={0: srgb('#ff4a1e'), 1: .55}).outputs[0]}).outputs[0]))
        for i in range(12):
            a = i / 12 * math.tau; pts = [(.42, 3.45), (.8, 3.25), (1.1, 2.9), (1.21, 2.45), (1.1, 2.0), (.8, 1.65), (.42, 1.45)]
            for (r0, z0), (r1, z1) in zip(pts, pts[1:]): p, q = Vector((r0 * math.cos(a) - .45, r0 * math.sin(a) + .3, z0)), Vector((r1 * math.cos(a) - .45, r1 * math.sin(a) + .3, z1)); cil((p + q) / 2, .022, (q - p).length, oro, (q - p).to_track_quat('Z', 'Y').to_euler())
        cil((-.45, .3, 3.5), .45, .16, oro); cil((-.45, .3, 1.4), .45, .16, oro); cil((-.45, .3, .98), .13, .7, roj, r2=.05)
base = set(bpy.data.objects); co.location = (0, -17, 4.2); cam.angle_y = math.radians(29.5); co.rotation_euler = (Vector((0, 0, .75)) - Vector(co.location)).to_track_quat('-Z', 'Y').to_euler()
for i, k in enumerate(['vocales', 'labios', 'bambu', 'trueno', 'campana', 'montana', 'linterna']):
    if k not in salas: continue
    for o in [o for o in bpy.data.objects if o not in base]: bpy.data.objects.remove(o)
    isla(i + 2); objeto(k); render(f'{dest}/i-{k}.png', lado, lado, mues, alfa=True, look='AgX - Medium High Contrast')
