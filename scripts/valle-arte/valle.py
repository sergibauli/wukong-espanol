# Fondo del Valle del eco: agujas de roca sobre un mar de nubes al amanecer.
# Uso: python valle.py salida.png ANCHO ALTO MUESTRAS [pc|movil]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
out, W, H, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); plano = sys.argv[5] if len(sys.argv) > 5 else 'pc'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
co.location = (0, 0, 13); cam.clip_end = 5000
cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(38)
co.rotation_euler = (Vector((0, 100, -3.5 if plano == 'pc' else -1))).to_track_quat('-Z', 'Y').to_euler()
SOL = Vector((.17 if plano == 'pc' else .1, 1, .125)).normalized()

def niebla(m, sh, f=1):
    p = m.n('NewGeometry').outputs['Position']; z = m.n('SeparateXYZ', i={0: p}).outputs[2]
    inc = m.n('NewGeometry').outputs['Incoming']; dist = m.n('CameraData').outputs['View Distance']
    baja = m.ma('EXPONENT', m.ma('MULTIPLY', m.ma('ADD', z, 6), -.13))
    d = m.ma('MULTIPLY', m.ma('MAXIMUM', m.ma('SUBTRACT', dist, 30), 0), m.ma('MULTIPLY_ADD', baja, .011 * f, .0027 * f))
    fa = m.ma('SUBTRACT', 1, m.ma('EXPONENT', m.ma('MULTIPLY', d, -1)))
    c = m.n('VectorMath', operation='DOT_PRODUCT', i={0: inc, 1: tuple(-SOL)}).outputs['Value']
    col = m.rampa(m.mapa(c, .80, 1.0), [(0, '#2b5a6b'), (.45, '#5f8b8d'), (.75, '#d2a184'), (1, '#ffd7a0')])
    e = m.n('Emission', i={0: col, 1: .8}).outputs[0]
    return m.n('MixShader', i={0: fa, 1: sh, 2: e}).outputs[0]

# --- cielo
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; m = M(w.node_tree)
v = m.n('TexCoord').outputs['Generated']; z = m.n('SeparateXYZ', i={0: v}).outputs[2]
c = m.rampa(z, [(0, '#ffd9a8'), (.06, '#f6c49a'), (.14, '#d6b49a'), (.25, '#7fa3a4'), (.42, '#2c6470'), (1, '#0d3040')])
dot = m.n('VectorMath', operation='DOT_PRODUCT', i={0: v, 1: tuple(SOL)}).outputs['Value']; ang = m.ma('ARCCOSINE', m.ma('MINIMUM', dot, 1))
nu = m.ruido(2.1, 9, (1.3, 1.3, 9), .5, .6, v); nu = m.mapa(nu, .47, .72, suave=True)
c = m.mix(m.ma('MULTIPLY', nu, .7), c, m.mix(m.ma('EXPONENT', m.ma('MULTIPLY', ang, -5)), '#5d7f8a', '#ffd9b0'))
c = m.mix(m.ma('MULTIPLY', m.ma('EXPONENT', m.ma('MULTIPLY', ang, -4.2)), .62), c, '#ffc890', 'ADD')
c = m.mix(m.ma('MULTIPLY', m.ma('EXPONENT', m.ma('MULTIPLY', ang, -30)), .8), c, '#ffdca0', 'ADD')
c = m.mix(m.mapa(ang, .043, .040), c, (3.2, 2.2, 1.2, 1))
m.fin(m.n('Background', i={0: c, 1: 1}).outputs[0], 'World')

# --- roca: vetas verticales, repisas con musgo
def _roca(m):
    g = m.n('NewGeometry'); nz = m.n('SeparateXYZ', i={0: g.outputs['Normal']}).outputs[2]
    a = m.ruido(.55, 9, (1, 1, .16), .6); b = m.ruido(2.2, 8, (1, 1, .3)); e = m.ruido(.8, 5, (.15, .15, 2.4), .4)
    col = m.rampa(a, [(.3, '#1c2b2c'), (.47, '#5b5f55'), (.6, '#8d8069'), (.75, '#b9a07c')])
    col = m.mix(m.mapa(b, .35, .6, .65, 0), col, '#16221f'); col = m.mix(m.mapa(e, .56, .64, 0, .4), col, '#2a2f2b')
    mus = m.ma('MULTIPLY', m.mapa(nz, .12, .55, suave=True), m.mapa(m.ruido(.9, 6), .36, .56, suave=True))
    col = m.mix(mus, col, m.rampa(m.ruido(3, 5), [(.3, '#16301f'), (.7, '#4c6b34')]))
    h = m.ma('MULTIPLY_ADD', b, .6, a)
    return niebla(m, pr(m, Base_Color=col, Roughness=.85, Normal=m.bump(h, .9, .5)))
roca = mate('roca', _roca)
hoja = mate('hoja', lambda m: niebla(m, pr(m, Base_Color=m.rampa(m.ruido(2.5, 4), [(.3, '#0c2117'), (.7, '#2f5230')]), Roughness=.8)))
tronco = mate('tronco', lambda m: niebla(m, pr(m, Base_Color=srgb('#2a1a14'), Roughness=.9)))

# --- pino de montaña: tronco torcido y pisos planos de aguja
def copa(r, s):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.object
    for q in o.data.vertices:
        d = 1 + .55 * noise.fractal(q.co * 2.4 + Vector((s, 0, 0)), 1, 2, 5); q.co = Vector((q.co.x * d * r, q.co.y * d * r, q.co.z * d * r * .3 + (r * .06 if q.co.z > 0 else 0)))
    return o
def pino(s):
    rnd = random.Random(s); partes = []; x = y = 0; pts = []
    for i in range(7): pts.append(Vector((x, y, i * .5))); x += rnd.uniform(-.16, .24); y += rnd.uniform(-.14, .14)
    for i in range(6):
        a, b = pts[i], pts[i + 1]; bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=.13 - i * .016, radius2=.12 - i * .017, depth=(b - a).length * 1.08, location=(a + b) / 2, rotation=(b - a).to_track_quat('Z', 'Y').to_euler())
        o = bpy.context.object; o.data.materials.append(tronco); partes.append(o)
    for i in range(5):
        o = copa(rnd.uniform(.55, .85) * (1.35 - i * .17), s * 9 + i); q = pts[2 + i]; o.location = q + Vector((rnd.uniform(-.55, .55) * (1 - i / 6), rnd.uniform(-.4, .4), .1)); o.data.materials.append(hoja); partes.append(o)
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in partes: o.select_set(True)
    bpy.context.view_layer.objects.active = partes[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.hide_render = True; return o.data
PINOS = [pino(s) for s in range(1, 6)]
def plantar(p, e):
    o = bpy.data.objects.new('p', random.choice(PINOS)); S.collection.objects.link(o); o.location = p; o.scale = (e * random.uniform(.8, 1.2), e * random.uniform(.8, 1.2), e * random.uniform(.8, 1.25)); o.rotation_euler = (random.uniform(-.12, .12), random.uniform(-.12, .12), random.uniform(0, 6.3))

# --- agujas de roca
def aguja(x, y, r, h, s, base=-22, det=1, arb=1):
    nu_, nv = int(150 * det), int(210 * det); V = []; F = []; off = Vector((s * 13.7, s * 5.1, 0)); alto = h - base
    for j in range(nv + 1):
        t = j / nv; zz = base + alto * t
        perfil = (1.18 - .30 * t) * (1 - max(0, (t - .80) / .20) ** 2.2 * .86)
        for i in range(nu_):
            a = i / nu_ * math.tau; d = Vector((math.cos(a), math.sin(a), 0))
            q = Vector((d.x * r, d.y * r, zz))
            k = noise.fractal((q + off) * (.55 / r ** .5) * Vector((1, 1, .22)) if 0 else Vector(((q.x + off.x) * .32, (q.y + off.y) * .32, (zz + off.x) * .07)), 1, 2.1, 6)
            gr = abs(noise.noise(Vector((q.x * .55 + off.x, q.y * .55 + off.y, zz * .05))))  # hendiduras verticales
            rep = noise.noise(Vector((d.x * 1.2 + off.x, d.y * 1.2, zz * .33)))  # repisas
            rep = .16 * (rep ** 3) * 6
            fi = noise.fractal(Vector((q.x * 1.3, q.y * 1.3, zz * .5)) + off, 1, 2, 4)
            R = r * perfil * (1 + .42 * k - .5 * max(0, .22 - gr) * 2 + rep * .5) + fi * .22
            lean = (t ** 2) * r * .5 * math.sin(s * 3)
            V.append((x + d.x * R + lean, y + d.y * R * .85, zz + (k * 2.2 + fi * .5) * max(0, t - .7)))
    for j in range(nv):
        for i in range(nu_): F.append((j * nu_ + i, j * nu_ + (i + 1) % nu_, (j + 1) * nu_ + (i + 1) % nu_, (j + 1) * nu_ + i))
    V.append((x + r * .5 * math.sin(s * 3), y, h + .1)); F += [(nv * nu_ + i, nv * nu_ + (i + 1) % nu_, len(V) - 1) for i in range(nu_)]
    o = malla('aguja', V, F, roca)
    if arb:
        ps = [p for p in o.data.polygons if p.normal.z > .42 and p.center.z > -6]
        esc = max(.38, min(1.0, r * .13)); n = int((90 if y < 100 else 60) * arb)
        for p in random.sample(ps, min(n, len(ps))): plantar(p.center - Vector((0, 0, .15 * esc)), esc * random.uniform(.6, 1.25))
if plano == 'pc':
    L = [(-19, 52, 5.5, 25, 1), (-31, 66, 8, 33, 2), (31, 62, 5.2, 27, 3), (40, 74, 7.5, 35, 4), (21, 92, 4.2, 16, 5), (-13, 118, 5.5, 17, 6), (2, 150, 6, 15, 7), (30, 140, 8, 25, 8), (-42, 130, 11, 34, 9), (12, 190, 7, 19, 10), (-22, 200, 11, 26, 11), (48, 190, 13, 36, 12), (62, 130, 10, 36, 13), (-6, 260, 12, 24, 14), (30, 280, 14, 27, 15), (80, 270, 20, 44, 16), (-70, 260, 22, 48, 17)]
else:
    L = [(-13, 50, 4.2, 27, 1), (14.5, 58, 4.4, 24, 3), (22, 74, 6, 36, 4), (9.5, 96, 3.6, 14, 5), (-9, 112, 4.8, 21, 6), (2, 150, 5, 15, 7), (17, 140, 6, 26, 8), (-24, 130, 8, 38, 9), (9, 190, 7, 21, 10), (-14, 200, 9, 30, 11), (30, 200, 11, 40, 12), (0, 270, 11, 26, 14)]
for q in L: aguja(*q, det=1 if q[1] < 100 else .7)

# --- pabellón en la aguja del fondo
rojo = mate('rojo', lambda m: niebla(m, pr(m, Base_Color=srgb('#8e1a14'), Roughness=.45)))
teja = mate('teja', lambda m: niebla(m, pr(m, Base_Color=srgb('#1d4a4a'), Roughness=.35)))
luz = mate('luz', lambda m: niebla(m, m.n('Emission', i={0: srgb('#ffb45a'), 1: 5}).outputs[0], .5))
def pabellon(x, y, z, e):
    def caja(l, d, mt): bpy.ops.mesh.primitive_cube_add(size=1, location=(x + l[0] * e, y + l[1] * e, z + l[2] * e)); o = bpy.context.object; o.scale = [q * e for q in d]; o.data.materials.append(mt)
    caja((0, 0, .15), (3.4, 3.4, .3), roca)
    for a in range(6): g = a / 6 * math.tau; caja((1.25 * math.cos(g), 1.25 * math.sin(g), 1.1), (.16, .16, 1.9), rojo)
    caja((0, 0, 1.0), (1.3, 1.3, 1.2), luz)
    for z0, r0, k in ((2.0, 2.25, 1.0), (3.05, 1.6, 1.2)):
        V = []; F = []; n = 72; f = 12
        for j in range(f + 1):
            t = j / f
            for i in range(n):
                g = i / n * math.tau; esq = abs(math.cos(g * 3)) ** 5; r = r0 * (1 - t) ** 1.0 * (1 + .12 * esq * (1 - t) ** 3) + .02
                V.append((x + e * r * math.cos(g), y + e * r * math.sin(g), z + e * (z0 + k * t ** 1.7 + .38 * esq * (1 - t) ** 4)))
        for j in range(f):
            for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        malla('techo', V, F, teja)
    caja((0, 0, 2.7), (1.6, 1.6, .7), rojo)
pabellon(*((22.1, 90.5, 15.6, 1.35) if plano == 'pc' else (10.6, 93, 13.3, 1.25)))

# --- mar de nubes: manto ondulado, blando, encendido por el sol
def _nube(m):
    lw = m.n('LayerWeight', i={0: .35}).outputs['Facing']; p = m.ruido(.10, 8, (1, 1, 2), .8)
    d = pr(m, Base_Color=srgb('#dfe6e2'), Roughness=1, Subsurface_Weight=1, Subsurface_Radius=(1, .8, .7), Subsurface_Scale=3)
    sh = m.n('MixShader', i={0: m.ma('MULTIPLY', m.ma('POWER', lw, 1.6), .85), 1: d, 2: m.n('BsdfTransparent').outputs[0]}).outputs[0]
    return niebla(m, sh, .75)
nube = mate('nube', _nube)
def manto(y0, y1, z0, amp, s, paso):
    V = []; F = []; ny = 620  # filas más juntas cerca de la cámara
    ancho = lambda y: y * .85 + 25
    nx = 520
    for j in range(ny + 1):
        y = y0 * (y1 / y0) ** (j / ny); sube = min(1, y / 90)
        for i in range(nx + 1):
            x = (i / nx * 2 - 1) * ancho(y); q = Vector((x * .045, y * .06, s))
            k = noise.noise(q * .8); b = 0; f = 1.5; a_ = 1
            for o_ in range(5):  # copos redondos sobre copos redondos, como una coliflor
                d = noise.voronoi(q * f + Vector((o_ * 7.3, s, 0)))[0][0]; b += a_ * math.sqrt(max(0, 1 - d * d * 1.25)); f *= 2.15; a_ *= .42
            V.append((x, y, z0 + sube * 1.6 + amp * (1 + .35 * sube) * (k * 1.0 + b * 1.05 - 1.25)))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1))
    malla('manto', V, F, nube)
manto(12, 460, -1.2, 3.4, 1.3, 1)

sol(SOL, '#ffb878', 6.5, .22); sol((-.55, -.5, .75), '#7fb4c8', 1.1, .7)
if __name__ == '__main__': render(out, W, H, N, exp=.2, look='AgX - High Contrast')
