"""Arte del estanque de «Fichas del palacio», todo visto desde arriba y sin fondo.
   python3 estanque.py SALIDA pieza[,pieza…] [--muestras=48] [--escala=100]      (necesita `pip install bpy`)
   Piezas: fondo · hoja0..2 · loto0..2 · roca0..2 · carpa0..5.  Luego `python3 estanque_laminas.py SALIDA`."""
import bpy, sys, math, os
import numpy as np
D, C, O = bpy.data, bpy.context, bpy.ops
SAL, PIEZAS = sys.argv[1], sys.argv[2].split(',')
op = dict(a[2:].split('=') for a in sys.argv[3:])
MUE, ESC = int(op.get('muestras', 48)), int(op.get('escala', 100))
os.makedirs(SAL, exist_ok=True)

def lin(h):
    c = np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)]); return np.where(c > .04045, ((c+.055)/1.055)**2.4, c/12.92)
def mezcla(a, b, k): k = np.asarray(k)[..., None]; return a*(1-k)+b*k
def paso(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
class Ruido:
    """Ruido suave 2D con semilla (suma de tres escalas), 0..1."""
    def __init__(s, sem): s.g = np.random.default_rng(sem).random((64, 64))
    def uno(s, x, y):
        i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, g = x-i, y-j; f, g = f*f*(3-2*f), g*g*(3-2*g); G = s.g
        return (G[i%64, j%64]*(1-f)+G[(i+1)%64, j%64]*f)*(1-g)+(G[i%64, (j+1)%64]*(1-f)+G[(i+1)%64, (j+1)%64]*f)*g
    def __call__(s, x, y): return s.uno(x, y)*.55+s.uno(x*2.1+9, y*2.1+4)*.3+s.uno(x*4.7+3, y*4.7+7)*.15

def escena(ancho, alto, px):
    O.wm.read_factory_settings(use_empty=True); s = C.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = MUE; s.cycles.use_denoising = True; s.cycles.device = 'CPU'; s.cycles.max_bounces = 6; s.cycles.transparent_max_bounces = 12
    s.render.film_transparent = True; s.render.resolution_x = px; s.render.resolution_y = round(px*alto/ancho); s.render.resolution_percentage = ESC
    s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = D.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (.72, .86, 1, 1); b.inputs[1].default_value = .62
    cam = D.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(ancho, alto); cam.clip_end = 100; o = D.objects.new('c', cam); o.location = (0, 0, 20); C.collection.objects.link(o); s.camera = o
    l = D.lights.new('s', 'SUN'); l.energy = 3.1; l.angle = .12; l.color = (1, .95, .86); o = D.objects.new('s', l); o.rotation_euler = (math.radians(-38), math.radians(-30), 0); C.collection.objects.link(o)

def material(rug=.5, sub=0, alfa=False, capa=0, trans=0, bump=None):
    m = D.materials.new('m'); m.use_nodes = True; t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'col'; t.links.new(a.outputs[0], p.inputs['Base Color'])
    if alfa: t.links.new(a.outputs[1], p.inputs['Alpha'])
    p.inputs['Roughness'].default_value = rug; p.inputs['Coat Weight'].default_value = capa; p.inputs['Coat Roughness'].default_value = .12
    if sub: p.inputs['Subsurface Weight'].default_value = sub; p.inputs['Subsurface Radius'].default_value = (.2, .12, .08); p.inputs['Subsurface Scale'].default_value = .3
    if bump:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump[0]; n.inputs['Detail'].default_value = 8; c = t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Object'], n.inputs['Vector'])
        b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump[1]; b.inputs['Distance'].default_value = .05; t.links.new(n.outputs[0], b.inputs['Height']); t.links.new(b.outputs[0], p.inputs['Normal'])
    return m
def rejilla(P, col, mat, cerrar=False):
    """P: (n, m, 3) puntos · col: (n, m, 3|4) lineal."""
    n, m = P.shape[:2]; me = D.meshes.new('r'); i = np.arange(n-1)[:, None]*m; j = np.arange(m if cerrar else m-1)[None]; k = (j+1) % m
    f = np.stack([i+j, i+k, i+m+k, i+m+j], -1).reshape(-1, 4); me.from_pydata(P.reshape(-1, 3).tolist(), [], f.tolist())
    c = np.ones((n*m, 4)); c[:, :col.shape[-1]] = col.reshape(n*m, -1); a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c.ravel())
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(mat); o = D.objects.new('r', me); C.collection.objects.link(o); return o

# ---------- Fondo de cantos (se repite sin costura) ----------
def fondo():
    L = 8.; escena(L, L, 1024); r = np.random.default_rng(4); C.scene.render.film_transparent = False
    ma = material(.7, bump=(5, .3)); tonos = [lin(h) for h in ('#6f8579', '#8c9a86', '#a9ab93', '#576f69', '#c0b799', '#7d8f94', '#94a58d', '#4c6460')]
    O.mesh.primitive_plane_add(size=30, location=(0, 0, -.25)); me = C.object.data; a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [*lin('#44584f'), 1]*4); me.materials.append(ma)
    th, ph = np.meshgrid(np.linspace(0, math.pi/2+.25, 12), np.linspace(0, 2*math.pi, 28, endpoint=False), indexing='ij')
    puestos = []
    for i in range(5200):
        R = (.62 if i < 60 else .4 if i < 400 else .22 if i < 1600 else .12)*r.uniform(.75, 1.2); x, y = r.uniform(0, L, 2)
        if any(((x-a+L/2) % L-L/2)**2+((y-b+L/2) % L-L/2)**2 < ((R+q)*.86)**2 for a, b, q in puestos): continue
        puestos.append((x, y, R)); g, e = r.uniform(0, math.pi), r.uniform(.68, .95); s1, s2 = r.uniform(0, 6, 2)
        rad = R*(1+.09*np.sin(2*ph+s1)*np.sin(th)+.05*np.sin(3*ph+s2)*np.sin(th))
        X, Y, Z = rad*np.sin(th)*np.cos(ph), e*rad*np.sin(th)*np.sin(ph), .42*rad*np.cos(th)
        P = np.stack([X*math.cos(g)-Y*math.sin(g), X*math.sin(g)+Y*math.cos(g), Z-.2+r.uniform(0, .05)], -1)
        t = tonos[r.integers(len(tonos))]*r.uniform(.72, 1.12); ve = .5+.5*np.sin(X*9/R*.35+s1+2*np.sin(Y*3/R)); col = mezcla(t, t*1.35, paso(.8, 1, ve)*.6)
        for dx in (-L, 0, L):
            for dy in (-L, 0, L):
                if abs(x+dx-L/2) < L/2+.8 and abs(y+dy-L/2) < L/2+.8: rejilla(P+[x+dx-L/2, y+dy-L/2, 0], col, ma, True)

# ---------- Hojas de nenúfar ----------
def hoja(k):
    escena(2.2, 2.2, 420); q = Ruido(30+k); n, m = 90, 361; corte = [.16, .22, .1][k]
    u = np.linspace(0.001, 1, n)[:, None]; a = np.linspace(corte, 2*math.pi-corte, m)[None]*np.ones((n, 1)); u = u*np.ones((1, m))
    borde = 1+.035*np.sin(5*a+k)+.02*np.sin(9*a+2*k); cerca = np.minimum(a-corte, 2*math.pi-corte-a); R = borde*(1-.2*np.exp(-cerca*5))
    nerv = 15+2*k; f = np.abs(((a/(2*math.pi)*nerv) % 1)-.5)*2; ner = paso(.86, 1, f)*(1-u**3*.8)+paso(.9, 1, np.abs((((a/(2*math.pi)*nerv) % 1)*2 % 1)-.5)*2)*paso(.5, .9, u)*.6
    z = .10*u**5+.05*u**2*np.sin(5*a+k)+.03*ner+.02*q(u*7*np.cos(a)+20, u*7*np.sin(a)+20)
    P = np.stack([u*R*np.cos(a), u*R*np.sin(a), z], -1)
    base = [('#1c5a30', '#4f9a3e', '#9cc45a'), ('#1f6338', '#5fa845', '#b5cc62'), ('#2a5a2c', '#6c9a38', '#c7a94e')][k]
    man = q(P[..., 0]*2.4+20, P[..., 1]*2.4+20); col = mezcla(lin(base[0]), lin(base[1]), paso(.25, .75, man*.7+u*.35)); col = mezcla(col, lin(base[2]), ner*.75); col = mezcla(col, lin('#8d4a3a'), paso(.965, 1, u)*.75)
    rejilla(P, col, material(.36, .12, capa=.35, bump=(26, .12)))
    r = np.random.default_rng(k)                                     # gotas de agua
    for _ in range(9):
        a0, u0 = r.uniform(.5, 5.8), r.uniform(.2, .85); O.mesh.primitive_uv_sphere_add(radius=r.uniform(.014, .04), location=(u0*math.cos(a0), u0*math.sin(a0), .09)); o = C.object; o.scale.z = .5
        mt = D.materials.new('g'); mt.use_nodes = True; p = next(x for x in mt.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); p.inputs['Transmission Weight'].default_value = 1; p.inputs['Roughness'].default_value = .02; p.inputs['IOR'].default_value = 1.33; o.data.materials.append(mt); O.object.shade_smooth()

# ---------- Flores de loto ----------
def loto(k):
    escena(2.2, 2.2, 420); r = np.random.default_rng(8+k); cp, cm, cb = [('#ff6f9f', '#ffc3d6', '#fff3e4'), ('#fff0f4', '#ffffff', '#fdf3cf'), ('#e2457f', '#ff9dbb', '#ffe3e0')][k]
    ma = material(.45, .35, capa=.1); abre = [1, 1.02, .62][k]
    v, w = np.meshgrid(np.linspace(0, 1, 34), np.linspace(-1, 1, 21), indexing='ij')
    for an, (num, lar, inc, anc) in enumerate([(9, 1.0, .12, .30), (9, .9, .42, .29), (8, .74, .75, .26), (6, .5, 1.08, .2)]):
        for i in range(num):
            g = 2*math.pi*(i+.5*(an % 2))/num+r.uniform(-.07, .07); L = lar*abre*r.uniform(.94, 1.05); forma = np.sin(math.pi*np.clip(v, 0, 1)**.72)**.75*(1-.28*v**6)
            x = L*(.1+v*.9); y = w*anc*abre*forma; cup = .22*anc*(w**2)*4*forma; e = inc+(.5*(1-v) if an < 3 else 0)-.25*v
            rad = x*math.cos(inc)+cup*-math.sin(inc)*.2; z = .12*an+x*math.sin(inc)*(1.15-.35*v)+cup*math.cos(inc)*.6+.10*v**4*(1 if an < 2 else 0)
            P = np.stack([rad*math.cos(g)-y*math.sin(g), rad*math.sin(g)+y*math.cos(g), z], -1)
            col = mezcla(lin(cb), lin(cm), paso(.05, .5, v)); col = mezcla(col, lin(cp), paso(.55, 1, v+.12*np.abs(w))*.9); col = col*(1-.10*paso(.6, 1, np.abs(np.sin(w*13)))[..., None]*(1-v[..., None]*.4)); rejilla(P, col, ma)
    if k < 2:
        th, ph = np.meshgrid(np.linspace(0, 1, 14), np.linspace(0, 2*math.pi, 40, endpoint=False), indexing='ij'); R = .15*th; mot = paso(.5, .9, np.sin(ph*6)*np.sin(th*9))
        rejilla(np.stack([R*np.cos(ph), R*np.sin(ph), .62-.05*th**4], -1), mezcla(lin('#d9c93e'), lin('#7f8f1f'), mot), ma, True)
        for i in range(54):
            a, L = r.uniform(0, 6.28), r.uniform(.17, .29); O.mesh.primitive_uv_sphere_add(radius=.021, segments=10, ring_count=6, location=(L*math.cos(a), L*math.sin(a), .6+r.uniform(-.05, .03))); o = C.object; o.scale = (1.7, .8, .8); o.rotation_euler.z = a
            me = o.data; ca = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', [*lin('#ffc21e'), 1]*len(me.vertices)); me.materials.append(ma)

# ---------- Rocas de la orilla, con musgo ----------
def roca(k):
    from mathutils import noise as N, Vector
    escena(3, 3, 560); r = np.random.default_rng(50+k); ma = material(.82, bump=(9, .55))
    for (x, y, R) in [[(-.25, .1, .95), (.72, -.4, .55), (.35, .75, .42), (-.85, -.75, .36)], [(.2, 0, 1.0), (-.8, .45, .5), (-.55, -.7, .42)], [(0, .15, .72), (.75, .1, .5), (-.7, -.2, .55), (.1, -.72, .4)]][k]:
        O.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); o = C.object; me = o.data; n = len(me.vertices); co = np.empty(n*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); s = r.uniform(0, 50, 3)
        h = np.array([N.fractal(Vector(c*1.1+s), 1, 2, 5) for c in co]); cel = np.array([N.voronoi(Vector(c*1.5+s))[0][0] for c in co]); co = co*(1+.20*h+.24*(cel-.35))[:, None]*[R, R*r.uniform(.75, .95), R*.62]
        g = r.uniform(0, 3); c0, s0 = math.cos(g), math.sin(g); co = co@np.array([[c0, s0, 0], [-s0, c0, 0], [0, 0, 1]])+[x, y, 0]; me.vertices.foreach_set('co', co.ravel()); me.update()
        no = np.empty(n*3); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); q = np.array([N.fractal(Vector(c*2.6+s), 1, 2, 4) for c in co])
        col = mezcla(lin('#59646a'), lin('#a3a69d'), paso(-.4, .5, h)); mu = paso(.45, .8, no[:, 2]+q*.75); col = mezcla(col, mezcla(lin('#2f5a22'), lin('#6f9438'), paso(-.3, .5, q)), mu*.93); col = mezcla(col, lin('#20302e'), paso(.12, -.05, co[:, 2]))
        a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[col, np.ones(n)].ravel()); O.object.shade_smooth(); me.materials.append(ma)

# ---------- Carpas: rectas, cabeza a la derecha; el juego las curva al nadar ----------
def carpa(k):
    escena(4, 2, 512); q, q2 = Ruido(70+k), Ruido(90+k)
    s = np.array([0, .03, .09, .18, .3, .42, .56, .7, .82, .92, 1]); an = np.array([.02, .13, .215, .275, .315, .32, .285, .215, .135, .08, .06])
    n, m = 240, 96; t = np.linspace(0, 1, n)[:, None]*np.ones((1, m)); a = np.linspace(0, 2*math.pi, m, endpoint=False)[None]*np.ones((n, 1))
    suav = np.interp(np.linspace(0, 1, n), s, an); suav = np.convolve(np.pad(suav, 9, 'edge'), np.ones(19)/19, 'valid'); suav[0] = .012; W = suav[:, None]*np.ones((1, m)); x = 1.62-t*2.75
    y, z = W*np.cos(a), W*.92*np.sin(a); P = np.stack([x, y, z], -1); u, v = (1.62-x), y
    # escamas en rombos + dibujo de la piel
    eu, ev = u*11, y/np.maximum(W, .05)*3.4*np.sqrt(W/.32); f1, f2 = (eu+ev) % 1-.5, (eu-ev) % 1-.5; esc = paso(.36, .5, np.maximum(np.abs(f1), np.abs(f2)))*paso(.5, .75, u)*paso(2.75, 2.4, u)
    N1, N2 = q(u*1.7+5, v*2.0+9), q2(u*2.8+3, v*3.6+5); blanco, rojo, negro = lin('#fff8ec'), lin('#e8330f'), lin('#17181d')
    if k == 0: col = mezcla(blanco, rojo, paso(.47, .52, N1))
    if k == 1: col = mezcla(mezcla(blanco, rojo, paso(.50, .55, N1)), negro, paso(.63, .67, N2))
    if k == 2: col = mezcla(mezcla(negro, lin('#f04a12'), paso(.47, .52, N1)), blanco, paso(.62, .66, N2))
    if k == 3: col = mezcla(lin('#e8860a'), lin('#ffc22e'), paso(.3, .7, N1+.3*(1-np.abs(v)/.32)))
    if k == 4: col = mezcla(lin('#7fa6c4'), lin('#33587e'), esc*.9); col = mezcla(col, lin('#f06a2a'), paso(.62, .95, np.abs(np.cos(a)))*.85); col = mezcla(col, lin('#dfe9ee'), paso(.55, .3, u))
    if k == 5: col = mezcla(lin('#ff7a18'), lin('#ffb347'), paso(.35, .7, N1))
    col = col*(1-.26*esc[..., None])
    for sg in (-1, 1): col = mezcla(col, lin('#0c0c10'), paso(.055, .035, np.hypot(u-.29, y-sg*.19))*(z > 0))                      # ojos
    col = mezcla(col, col*.72, paso(.03, .0, np.abs(u-.62+.35*np.abs(y)))*(z > 0)*.8)                                               # agalla
    rejilla(P, col, material(.24, .12, capa=.65), True)
    cola = {0: '#fff1e2', 1: '#fdeee0', 2: '#e9d9cf', 3: '#ffd766', 4: '#f5c7a4', 5: '#ffae55'}[k]; raiz = {0: '#ff8a68', 1: '#ff9a7c', 2: '#3a3336', 3: '#f2a21c', 4: '#ee7a3c', 5: '#ff7414'}[k]; mf = material(.4, .2, alfa=True)
    def aleta(px, py, z0, largo, ang, ab, sg=1, pun=.0, n=40, m=61):
        v, w = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij'); L = largo*(1-pun*(1-np.abs(w)))*(1-.22*np.abs(w)**3); th = ang+w*ab*(.55+.45*v); X, Y = L*v*np.cos(th), L*v*np.sin(th)
        ray = .5+.5*np.sin(w*30); al = (.95-.50*v)*(.72+.28*ray)*paso(1.02, .9, np.abs(w)); c = mezcla(lin(raiz), lin(cola), paso(0, .55, v)); rejilla(np.stack([px+X, py+sg*Y, z0+.03*np.sin(w*5)*v], -1), np.concatenate([c, al[..., None]], -1), mf)
    aleta(-.96, 0, .03, 1.0, math.pi, .60, pun=.40)
    for sg in (-1, 1): aleta(.86, sg*.24, -.06, .62, math.radians(128), .42, sg); aleta(-.12, sg*.22, -.08, .36, math.radians(142), .36, sg)
    v, w = np.meshgrid(np.linspace(0, 1, 60), np.linspace(-1, 1, 5), indexing='ij'); al = .9*np.sin(math.pi*v)**.4                    # dorsal: un filo
    rejilla(np.stack([.55-v*1.15, w*.035*np.sin(math.pi*v)**.5+.02*np.sin(v*9), .33+0*v], -1), np.concatenate([mezcla(lin(raiz), lin(cola), .5+.5*np.sin(v*60))*.9, al[..., None]], -1), mf)
    for sg in (-1, 1): aleta(1.52, sg*.08, .0, .17, math.radians(40), .10, sg)                                                      # barbillones

for p in PIEZAS:
    nombre, num = p.rstrip('0123456789'), p[len(p.rstrip('0123456789')):]
    globals()[nombre](*([int(num)] if num else [])); C.scene.render.filepath = os.path.abspath(f'{SAL}/{p}.png'); O.render.render(write_still=True); print('HECHA', p, flush=True)
