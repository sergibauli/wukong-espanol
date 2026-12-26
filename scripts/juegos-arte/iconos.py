# Piezas 3D del centro de juegos (#/juegos): una por juego, y cada una hace lo suyo (la rueda arde y gira, el gong suena, el cofre se abre…).
# Uso: python scripts/juegos-arte/iconos.py SALIDA pieza [pieza…|todas] [--accion] [--mira]
#   sin nada: SALIDA/ID.png (720 px) · --accion: SALIDA/accion/ID/00…29.png (384 px) · --mira: prueba pequeña y rápida (y fotograma de en medio)
# Luego: python scripts/juegos-arte/publicar-iconos.py SALIDA → public/juegos/piezas/    Taller: scripts/unidades-arte (laca, oro, jade, luces)
import sys, os, math, random, time
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI+'/../../public/'
ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; OP = {a[2:] for a in sys.argv[1:] if a.startswith('--')}
sys.argv = sys.argv[:1]; sys.path.insert(0, AQUI+'/../unidades-arte')
from formas import *
from mathutils import Matrix, Vector
TAU = 2*math.pi; CHINO = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'; FOTOS = 30

# ---------- acción: cada grupo de piezas se mueve con f(u) → Matrix, u de 0 a 1; en 0 y en 1, en reposo ----------
MUEVE, LUCES = [], []
def anima(os_, f): MUEVE.append(([o.name for o in os_], f)); return os_
def T(x=0, y=0, z=0): return Matrix.Translation((x, y, z))
def E(e, x=0, y=0, z=0):
    e = e if isinstance(e, tuple) else (e,)*3
    return T(x, y, z) @ Matrix.Diagonal((*[max(k, .001) for k in e], 1)) @ T(-x, -y, -z)
def G(a, eje='Y', x=0, y=0, z=0): return T(x, y, z) @ Matrix.Rotation(a, 4, eje) @ T(-x, -y, -z)
def s_(u, a=0, b=1): u = max(0, min(1, (u-a)/(b-a))); return u*u*(3-2*u)
def ida(u, a, b, c, d): return s_(u, a, b)-s_(u, c, d)
def bota(u, a, b): u = (u-a)/(b-a); return 4*u*(1-u) if 0 < u < 1 else 0
def onda(u, n=1, f=0): return math.sin(TAU*(n*u+f))
def tiembla(u, a, b, n): v = (u-a)/(b-a); return math.sin(TAU*n*v)*(1-v) if 0 < v < 1 else 0
def pon_en(f, x=0, y=0, z=0, e=1., rx=0, ry=0, rz=0):
    g = nuevos(f); C.view_layer.update(); R = T(x, y, z) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(e, 4)
    for o in g: o.matrix_world = R @ o.matrix_world
    n = {o.name for o in g}; Ri = R.inverted()   # lo que ya se movía dentro sigue moviéndose igual, en su nuevo sitio
    for i, (L, h) in enumerate(MUEVE):
        if set(L) <= n: MUEVE[i] = (L, lambda u, h=h: R @ h(u) @ Ri)
    C.view_layer.update(); return g

# ---------- materiales y piezas propias ----------
def han(t, x, y, z, tam, mat, hondo=.03):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = D.fonts.load(CHINO, check_existing=True); c.size = tam; c.extrude = hondo; c.bevel_depth = tam*.018; c.align_x = c.align_y = 'CENTER'
    o = D.objects.new('t', c); C.collection.objects.link(o); c.materials.append(mat); o.rotation_euler = (math.pi/2, 0, 0); o.location = (x, y, z); return o
def fulgor(h, f, vivo=None):
    f = min(1.5, .55+f*.16)
    # luz propia; «vivo(u)» cambia su fuerza durante la acción
    m = M('fulgor'); e = m.n('Emission', {0: srgb(h), 1: f}); m.n('OutputMaterial', {0: e.outputs[0]})
    if vivo: LUCES.append((e.inputs[1], lambda u: f*vivo(u))); e.inputs[1].default_value = f*vivo(0)
    return m.m
def marfil(): return M('marfil').fin(Base_Color=srgb('#fff3d6'), Roughness=.2, Subsurface_Weight=.2, Subsurface_Scale=.1, Coat_Weight=1, Coat_Roughness=.05)
def gema(h, f=.5): return M('gema').fin(Base_Color=srgb(h), Roughness=.06, Coat_Weight=1, Emission_Color=srgb(h), Emission_Strength=f*.3, Subsurface_Weight=.2, Subsurface_Scale=.1)
def vitral(h, a=.72): return M('vitral').fin(Base_Color=srgb(h), Roughness=.08, Coat_Weight=1, Alpha=a, Emission_Color=srgb(h), Emission_Strength=.18)
FUEGO = [(.0, '#fff2a0'), (.25, '#ffb61c'), (.55, '#ff5a08'), (.9, '#c81206')]; AZUL = [(.0, '#ffffff'), (.25, '#8fe8ff'), (.55, '#1f8cff'), (.9, '#1230c8')]
def ardor(ps=FUEGO, f=1.25):
    m = M('llama'); h = m.n('Attribute', attribute_name='alto').outputs['Fac']; q = m.n('LayerWeight', {0: .35}).outputs['Facing']
    a = m.mate('MULTIPLY', m.rampa(h, [(.45, 1.), (1., .25)]), m.rampa(q, [(.35, 1.), (.95, .0)]))
    m.n('OutputMaterial', {0: m.n('MixShader', {0: a, 1: m.n('BsdfTransparent').outputs[0], 2: m.n('Emission', {0: m.rampa(h, ps), 1: f}).outputs[0]}).outputs[0]}); return m.m
def llama(x, y, z, h, w, mat, ang=0, fase=0, tuerce=.25, brio=.28):
    # lengua de fuego: lágrima que se afila y ondea; su base queda quieta
    n, a = 26, 14; vs, fs, al = [], [], []
    for i in range(n+1):
        u = i/n; r = w*(math.sin(math.pi*min(1, u*.86+.1))**1.1)*(1-u)**.55; dx = tuerce*w*2.4*math.sin(u*3.6+fase*6)*u
        for k in range(a): t = TAU*k/a; vs.append((dx+r*math.cos(t), r*.7*math.sin(t), h*u)); al.append(u)
    for i in range(n):
        for k in range(a): fs.append((i*a+k, i*a+(k+1) % a, (i+1)*a+(k+1) % a, (i+1)*a+k))
    o = malla('llama', vs, fs, mat); at = o.data.attributes.new('alto', 'FLOAT', 'POINT'); at.data.foreach_set('value', al)
    o.matrix_world = T(x, y, z) @ Matrix.Rotation(ang, 4, 'Y'); C.view_layer.update(); B = o.matrix_world.copy()
    def f(u): S = Matrix.Identity(4); S[0][2] = .22*(onda(u, 2, fase)-onda(0, 2, fase)); return B @ S @ Matrix.Diagonal((1, 1, 1+brio*(onda(u, 3, fase*1.7)-onda(0, 3, fase*1.7)), 1)) @ B.inverted()
    return anima([o], f)
def con(g, f):
    # suma un movimiento por encima de los que ya tuvieran las piezas del grupo
    n = {o.name for o in g}; suyos = set()
    for i, (L, h) in enumerate(MUEVE):
        if set(L) <= n: MUEVE[i] = (L, lambda u, h=h: f(u) @ h(u)); suyos |= set(L)
    MUEVE.append((list(n-suyos), f)); return g
def lamina(img, w, h, r=.08, grueso=.05, canto=None, dorso=None):
    # tarjeta con su dibujo delante (mira a −y)
    p = rr(w, h, r); placa_plana(p, grueso, canto or marfil(), 0, .012); n = len(p); me = D.meshes.new('cara'); me.from_pydata([(x, -grueso/2-.004, z) for x, z in p], [], [tuple(range(n))])
    uv = me.uv_layers.new(name='uv')
    for l in me.loops: x, z = p[l.vertex_index]; uv.data[l.index].uv = (x/w+.5, z/h+.5)
    m = M('lamina'); t = m.n('TexImage', {0: m.n('UVMap', uv_map='uv').outputs[0]}, image=D.images.load(img, check_existing=True)); m.fin(Base_Color=t.outputs[0], Roughness=.25, Coat_Weight=.8, Coat_Roughness=.06, Emission_Color=t.outputs[0], Emission_Strength=.22)
    o = D.objects.new('cara', me); C.collection.objects.link(o); me.materials.append(m.m)
    if me.polygons[0].normal.y > 0: me.flip_normals()
    if dorso: q = placa_plana(rr(w*.94, h*.95, r), .012, dorso, grueso/2+.004, .003)
    return o
def recorte(img, x, y, z, alto, brillo=.95):
    # ilustración de la app puesta de pie
    im = D.images.load(img, check_existing=True); w = alto*im.size[0]/im.size[1]; me = D.meshes.new('r'); me.from_pydata([(x-w/2, y, z), (x+w/2, y, z), (x+w/2, y, z+alto), (x-w/2, y, z+alto)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='uv')
    for l, q in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = q
    m = M('recorte'); t = m.n('TexImage', {0: m.n('UVMap', uv_map='uv').outputs[0]}, image=im); e = m.n('Emission', {0: t.outputs[0], 1: brillo}); m.n('OutputMaterial', {0: m.n('MixShader', {0: t.outputs[1], 1: m.n('BsdfTransparent').outputs[0], 2: e.outputs[0]}).outputs[0]})
    o = D.objects.new('r', me); C.collection.objects.link(o); me.materials.append(m.m); return o
def difumina(img):
    # los bordes se deshacen: las nubes del retrato llegan cortadas al filo
    from PIL import Image, ImageChops; import numpy as np
    f = f'{ARG[0]}/tmp/'+os.path.basename(img)[:-5]+'.png'; os.makedirs(ARG[0]+'/tmp', exist_ok=True); im = Image.open(img).convert('RGBA'); w, h = im.size
    x = np.minimum(np.arange(w), np.arange(w)[::-1])/(w*.16); y = np.minimum((np.arange(h)[::-1]+1)/(h*.1), np.arange(h)/(h*.04)); s = lambda v: np.clip(v, 0, 1)**2*(3-2*np.clip(v, 0, 1))
    im.putalpha(ImageChops.multiply(im.getchannel('A'), Image.fromarray((s(y)[:, None]*s(x)[None]*255).astype('uint8')))); im.save(f); return f
def nube(x, y, z, e, mat, d=1): voluta(x, y, z, .3*e, d, mat, .2); voluta(x+d*.42*e, y+.03, z-.1*e, .2*e, d, mat, .2); voluta(x-d*.34*e, y+.03, z-.12*e, .17*e, -d, mat, .2)
def ficha_letra(t, x, y, z, w=.62, col=None, chino=False):
    # ficha de marfil con lomo de jade
    def f(): caja(0, .1, 0, w, w*.3, w*1.12, jade(), .05, 5); caja(0, -.05, 0, w, w*.3, w*1.12, marfil(), .05, 5); m = col or esmalte('#b3122a'); (han if chino else texto)(t, 0, -.05-w*.16, 0, w*(.62 if chino else .82), m, .012, *([] if chino else [.004, w*.8]))
    return pon_en(f, x, y, z)
def dado(L, mat, pip):
    o = caja(0, 0, 0, L, L, L, mat, L*.13, 6); P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
    for n, eje, s in ((5, 1, -1), (6, 2, 1), (3, 0, 1), (2, 1, 1), (1, 2, -1), (4, 0, -1)):
        for a, b in P[n]:
            c = [a*L*.25, b*L*.25]; c.insert(eje, s*L*.5); k = [1, 1, 1]; k[eje] = .35; bola(*c, L*(.1 if n > 1 else .16), pip, tuple(k))

# ---------- las dieciocho piezas ----------
def p_ruleta():
    # la rueda de fuego
    l, l2 = oro(), oro_vivo(); cs = [laca('A2'), esmalte('#0f5a3c'), esmalte('#e59a12'), esmalte('#16306e')]; c = han
    caja(0, .12, -1.42, 2.3, .8, .2, laca('A2'), .05); caja(0, .12, -1.3, 2.1, .7, .06, l, .02)
    for s in (1, -1): voluta(s*.72, -.22, -1.05, .3, s, l, .2); voluta(s*.3, -.24, -1.12, .2, -s, l, .2); curva(suave([(s*.95, .2, -1.3), (s*.75, .22, -.7), (s*.2, .24, 0)], 9), .09, l)
    def r():
        for k in range(12):
            a0, a1 = TAU*k/12, TAU*(k+1)/12; p = [(0, 0)]+arco(0, 0, 1.0, a0, a1, 8); placa_plana(p, .14, cs[k % 4], 0, .015)
            curva([(0, -.09, 0), (1.0*math.cos(a0), -.09, 1.0*math.sin(a0))], .022, l); am = (a0+a1)/2
            t = c('花水月火山日人木心口天龙'[k], 0, 0, 0, .27, l2, .012); C.view_layer.update(); t.matrix_world = T(.74*math.cos(am), -.1, .74*math.sin(am)) @ Matrix.Rotation(math.pi/2-am, 4, 'Y') @ Matrix.Rotation(math.pi/2, 4, 'X')
        toro(0, 0, 0, 1.08, .13, l); toro(0, -.09, 0, .98, .035, l); toro(0, -.08, 0, .42, .03, l)
        [bola(1.08*math.cos(TAU*k/24), -.13, 1.08*math.sin(TAU*k/24), .05, fulgor('#ffe08a' if k % 2 else '#ff6a3a', 5)) for k in range(24)]
        giro_ = [cil(0, -.12, 0, .3, .16, l, bis=.05), cil(0, -.2, 0, .2, .1, laca('A2'), bis=.03)]; han('转', 0, -.27, 0, .27, l2)
    g = nuevos(r); anima(g, lambda u: G(TAU*s_(u, 0, .92)))
    f, f2 = ardor(), ardor([(.0, '#ffe98a'), (.4, '#ff9a10'), (.9, '#ff3a04')], 1.1); random.seed(4)
    for k in range(34):
        a = TAU*k/34; q = random.random(); alza = max(0, math.sin(a)); llama(1.12*math.cos(a), .06, 1.12*math.sin(a), (.34+.5*alza+.2*q), .16+.05*q, f if k % 2 else f2, math.pi/2-a+.45, q, .3)
    placa_plana([(-.13, 1.48), (.13, 1.48), (0, 1.1)], .1, gema('#ff2a3a', .8), -.18, .03); toro(0, -.18, 1.48, .1, .03, l)

def p_kahoot():
    # el gong del concurso y las cuatro respuestas
    l, r = oro(), laca('A2')
    for s in (1, -1):
        cil(s*1.22, 0, 0, .11, 2.5, r, 'Z', .03); [cil(s*1.22, 0, z, .15, .09, l, 'Z', .03) for z in (-1.18, -.9, .95, 1.2)]; caja(s*1.22, 0, -1.32, .44, .74, .16, r, .05); caja(s*1.22, 0, -1.22, .36, .6, .05, l, .02)
        curva(suave([(s*1.2, 0, 1.28), (s*1.5, 0, 1.3), (s*1.74, 0, 1.46), (s*1.7, 0, 1.7), (s*1.52, 0, 1.66)], 9), .085, l); curva(suave([(s*1.2, 0, .78), (s*.98, -.02, .86), (s*.8, 0, 1.12)], 8), .05, l)
        curva([(s*1.68, 0, 1.42), (s*1.68, 0, 1.12)], .02, rojo()); bola(s*1.68, 0, 1.08, .07, jade()); giro([(0, 0), (.06, -.02), (.09, -.34), (0, -.34)], seda('#d8182a'), (s*1.68, 0, 1.02))
    cil(0, 0, 1.28, .12, 2.6, r, 'X', .03); [cil(x, 0, 1.28, .15, .12, l, 'X', .03) for x in (-.62, 0, .62)]; caja(0, 0, -1.32, 2.5, .3, .14, r, .04)
    giro([(0, .22), (.13, .1), (.16, 0), (0, -.02)], gema('#ff2a3a', .7), (0, 0, 1.44)); toro(0, 0, 1.42, .17, .04, l, (0, 0, 0))
    def go():
        o = giro([(0, .17), (.2, .17), (.27, .1), (.34, .05), (.62, .03), (.66, .06), (.7, .03), (.84, .02), (.9, .0), (.95, -.1), (.93, -.2)], l); o.rotation_euler = (math.pi/2, 0, 0); toro(0, .06, 0, .93, .055, l)
        [toro(0, -.045, 0, R, .012, laton(.3, False)) for R in (.42, .5, .78)]; [curva([(s*.42, .03, .84), (s*.42, .02, 1.2)], .035, seda('#d8182a')) for s in (1, -1)]
        for k in range(8): a = TAU*(k+.5)/8; voluta(.63*math.cos(a), -.05, .63*math.sin(a), .07, 1 if k % 2 else -1, l, .2)
    g = pon_en(go, 0, 0, .1); anima(g, lambda u: G(.34*tiembla(u, .3, 1, 2.5), 'X', 0, 0, 1.28))
    for k, (x, col, n) in enumerate(((-.84, '#ff2238', 3), (-.28, '#1c78ff', 4), (.28, '#ffb400', 40), (.84, '#12b04c', 5))):
        z = -1.03; p = [(x+.27*math.cos(a), z+.27*math.sin(a)) for a in [math.pi/2+TAU*i/n for i in range(n)]] if n != 5 else rr(.44, .44, .05, x, z)
        q = nuevos(lambda: (placa_plana(p, .2, gema(col, .75), -.42, .05), borde(p, -.51, .025, l))); anima(q, lambda u, x=x, k=k: T(0, 0, .3*bota(u, .32+.07*k, .62+.07*k)))
    def mazo(): curva([(0, 0, 0), (1.15, 0, -.55)], .05, ebano()); o = bola(0, 0, 0, .24, seda('#e8202e'), (1, 1, .9)); toro(0, 0, 0, .235, .03, l, (0, .3, 0)); bola(1.17, 0, -.56, .07, l)
    g = pon_en(mazo, .46, -.72, .28); anima(g, lambda u: G(-.5*ida(u, 0, .16, .18, .28)+.12*bota(u, .3, .55), 'Z', 1.6, -.72, -.3) @ T(0, .42*bota(u, .2, .42), 0))

def carta(palo, n, x, y, z, rot, e=1.): return pon_en(lambda: lamina(f'{ARG[0]}/tmp/uno-{palo}.png', 1.12, 1.68, .13, .05), x, y, z, e, ry=rot)
def p_uno():
    # cuatro cartas y cuatro mundos que se salen de ellas
    random.seed(3); L = []
    def grupo(k, f): L.append((k, nuevos(f)))
    f = ardor(); ag, ag2 = agua_('#58c8ff'), agua_('#d8f6ff'); l = oro()
    def roja():
        lamina(f'{ARG[0]}/tmp/uno-red.png', 1.12, 1.68, .13, .05)
        for i in range(7): llama(-.5+.17*i, 0, .72+.05*(i % 2), .42+.3*random.random(), .11, f, -.15+.05*i, random.random())
    def verde():
        lamina(f'{ARG[0]}/tmp/uno-green.png', 1.12, 1.68, .13, .05); ca = esmalte('#3f9a3a'); ho = [esmalte('#58c23c'), esmalte('#2c8a34')]
        for i, x in enumerate((-.42, -.24, .3)):
            for j in range(4): cil(x+.03*j*(i-1), -.06, .35+.27*j, .05, .25, ca, 'Z', .02)
            for a in (-.9, .2, 1.1, 2.4): placa_plana([(x+math.cos(a)*q*.34-math.sin(a)*w, 1.18+math.sin(a)*q*.34+math.cos(a)*w-.12*i) for q, w in ((0, 0), (.4, .05), (1, 0), (.4, -.05))], .02, ho[i % 2], -.1, .003)
    def azul_():
        lamina(f'{ARG[0]}/tmp/uno-blue.png', 1.12, 1.68, .13, .05)
        for i, (x, z, e) in enumerate(((-.56, .82, .7), (-.2, .84, .95), (.24, .8, .62))):
            for j in range(7):
                q = j/6; d = -.2+.05*j; curva([(p[0], p[1], p[2], .35+.65*(1-k/27)) for k, p in enumerate(suave([(x-.1*e, d, z-.3), (x-.02*e, d-.03, z+.2*e), (x+.2*e, d-.06, z+.46*e-.03*abs(j-3)), (x+.46*e, d-.07, z+.36*e), (x+.44*e, d-.07, z+.16*e), (x+.32*e, d-.07, z+.2*e)], 5))], .075*e, ag if j % 3 else ag2)
            [bola(x+(.3+.05*j)*e, -.3+.05*j, z+(.44-.04*abs(j-2)+.06*random.random())*e, .05*e, ag2) for j in range(6)]
        for i in range(16): bola(random.uniform(-.7, .85), random.uniform(-.4, -.1), random.uniform(.95, 1.4), random.uniform(.02, .06), ag2 if i % 2 else ag)
    def amarilla():
        lamina(f'{ARG[0]}/tmp/uno-yellow.png', 1.12, 1.68, .13, .05); [voluta(x, -.12, z, t, d, l, .2) for x, z, t, d in ((.42, .86, .2, 1), (.02, .94, .16, -1), (.56, -.5, .17, 1), (.6, .3, .12, 1))]
    for k, (fn, x, y, z, a) in enumerate(((verde, -.72, .3, -.16, -.36), (roja, -.26, .1, .04, -.12), (azul_, .24, -.1, .04, .12), (amarilla, .7, -.3, -.2, .36))):
        g = pon_en(fn, x, y, z, 1.1, ry=a); con(g, lambda u, k=k, x=x, a=a: G((a*-.8)*ida(u, 0, .25, .3, .55), 'Y', x*.2, 0, -1.4) @ T(0, 0, .2*bota(u, .42+.06*k, .74+.06*k)))

def p_sopa():
    # el cofre de las letras: se abre y salen de su pozo de luz
    l, r = oro(), laca('A2'); v = lambda u: .75+1.1*ida(u, .05, .35, .7, 1)
    def cuerpo(): caja(0, 0, -.82, 2.5, 1.5, .92, r, .06); [caja(0, 0, z, 2.6, 1.6, .1, l, .03) for z in (-1.26, -.4)]; [caja(sx*1.24, sy*.74, -.83, .16, .16, .9, l, .04) for sx in (1, -1) for sy in (1, -1)]; [voluta(s*.62, -.78, -.86, .2, s, l, .16) for s in (1, -1)]; cil(0, -.8, -.6, .24, .1, l, bis=.03); bola(0, -.86, -.6, .1, gema('#1fc48a', .8)); [cil(s*.95, -.55, -1.36, .13, .14, l, 'Z', .03) for s in (1, -1)]
    cuerpo(); caja(0, 0, -.38, 2.24, 1.28, .04, fulgor('#ffd25a', 5, v), 0); [bola(random.uniform(-1, 1), random.uniform(-.5, .3), random.uniform(-.2, 1.5), random.uniform(.018, .04), fulgor('#ffe28a', 5)) for _ in range(18)]; luz('POINT', (0, 0, -.1), 60, '#ffc44a', .3)
    def tapa():
        o = giro([(.7, -1.22), (.76, -1.22), (.76, 1.22), (.7, 1.22)], r, n=48); o.rotation_euler = (0, math.pi/2, 0); C.view_layer.update(); O.object.select_all(action='DESELECT'); me = o.data
        import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_outer=True); b.to_mesh(me); b.free()
        for x in (-1.2, -.42, .42, 1.2): curva([(x, .78*math.cos(a), .78*math.sin(a)) for a in [math.pi*i/20 for i in range(21)]], .055, l)
        for s in (1, -1): curva([(-1.24, s*.76, 0), (1.24, s*.76, 0)], .05, l); placa_plana([(q*.74, w*.74) for q, w in arco(0, 0, 1, 0, math.pi)], .05, r, 0, .01).matrix_world = T(s*1.22, 0, 0) @ Matrix.Rotation(math.pi/2, 4, 'Z')
        caja(0, -.8, .02, .4, .06, .3, l, .04)
    g = pon_en(tapa, 0, 0, -.36); [setattr(o, 'matrix_world', G(-1.75, 'X', 0, .74, -.36) @ o.matrix_world) for o in g]; C.view_layer.update(); anima(g, lambda u: G(.42*ida(u, 0, .2, .22, .4)-.1*bota(u, .3, .55), 'X', 0, .74, -.36))
    for k, (t, x, y, z, w, ang, c) in enumerate((('Ñ', 0, -.2, .52, .72, -.06, None), ('S', -.78, 0, .28, .56, .22, None), ('O', .76, .02, .34, .56, -.2, None), ('P', -.46, .1, 1.05, .46, -.18, None), ('A', .46, .12, 1.1, .46, .2, None))):
        g = nuevos(lambda: ficha_letra(t, x, y, z, w)); gira(g, ang, 'Y', (x, y, z)); anima(g, lambda u, x=x, z=z, k=k, y=y: T(-x*.35*ida(u, .02, .22, .28, .55), 0, -(z+.62)*ida(u, .02, .22, .26+.03*k, .52+.05*k)+.12*bota(u, .6, .95)) @ E(1-.35*ida(u, .02, .22, .26, .5), x, y, z) @ G(TAU*s_(u, .26+.03*k, .66+.05*k), 'Z', x, y))

def losa_memoria(cara):
    l = oro()
    def f():
        placa_plana(rr(1.3, 1.62, .16), .26, l, 0, .07)
        for s in (-1, 1):
            r = (cara == 'dorso') == (s < 0)
            if r:
                placa_plana(rr(1.12, 1.44, .1), .02, laca('A2'), s*.135, .004); [borde(rr(w, h, .08), s*.15, .014, l) for w, h in ((1.0, 1.32), (.5, .5))]; pagodita(0, s*.15, -.12, .78, s)
            else:
                placa_plana(rr(1.12, 1.44, .1), .02, marfil(), s*.135, .004); borde(rr(1.0, 1.32, .08), s*.15, .012, l)
    return f
def pagodita(x, y, z, e, s):
    # templo en relieve
    l, v = oro_vivo(), esmalte('#0f8a62')
    for k, (w, zz) in enumerate(((.92, .2), (.62, .52))): placa_plana([(x+e*a*w/2, z+e*(zz+b)) for a, b in ((-1.12, .06), (-.95, -.02), (.95, -.02), (1.12, .06), (.7, .1), (.45, .22), (-.45, .22), (-.7, .1))], .06, v, y, .012); curva([(x-e*w*.56, y+s*.03, z+e*(zz+.05)), (x-e*w*.47, y+s*.035, z+e*(zz-.02)), (x+e*w*.47, y+s*.035, z+e*(zz-.02)), (x+e*w*.56, y+s*.03, z+e*(zz+.05))], .016, l)
    placa_plana([(x+e*a, z+e*b) for a, b in ((-.34, -.3), (.34, -.3), (.34, .18), (-.34, .18))], .04, l, y, .005); [caja(x+e*k*.2, y+s*.03, z-e*.06, e*.1, .03, e*.4, rojo(), .01) for k in (-1.4, -.5, .5, 1.4)]; [caja(x, y+s*.02, z-e*(.34+.08*i), e*(.86+.16*i), .05, e*.07, l, .01) for i in range(2)]; bola(x, y+s*.02, z+e*.82, e*.07, l); caja(x, y, z+e*.4, e*.4, .04, e*.16, rojo(), .01)
def p_memory():
    # dos fichas que se buscan
    l = oro(); random.seed(1)
    def b(): losa_memoria('cara')(); han('猫', 0, -.16, .2, .74, esmalte('#b3122a'), .015); texto('gato', 0, -.16, -.4, .34, tinta(), .01, .003)
    def a_(): losa_memoria('dorso')(); o = nuevos(lambda: (han('猫', 0, -.16, .2, .74, esmalte('#b3122a'), .015), texto('gato', 0, -.16, -.4, .34, tinta(), .01, .003))); gira(o, math.pi)
    g = pon_en(a_, -.74, .12, .14, 1, ry=-.12, rz=.24); anima(g, lambda u: T(0, 0, .16*bota(u, .05, .6)) @ G(TAU*s_(u, .05, .62), 'Z', -.74, .12))
    g = pon_en(b, .72, -.12, -.04, 1, ry=.1, rz=-.2); anima(g, lambda u: T(0, 0, .16*bota(u, .3, .9)) @ G(-TAU*s_(u, .3, .92), 'Z', .72, -.12))
    v = lambda u: .8+1.4*bota(u, .5, 1); [curva(suave([(-1.45, -.3+q, -.9+.2*k), (-.7, -.55+q, -1.12+.05*k), (.2, -.6, -1.02-.05*k), (1.0, -.5, -1.12+.1*k), (1.6, -.2, -.72-.1*k)], 12), .028, fulgor(c, 3, v)) for k, (q, c) in enumerate(((0, '#ffd45a'), (.05, '#ff8a3a')))]
    nube(-1.05, -.25, -1.02, .95, l, -1); nube(1.0, -.4, -1.05, .95, l, 1); [bola(random.uniform(-1.6, 1.6), -.4, random.uniform(-.9, 1.4), random.uniform(.015, .035), fulgor('#ffe9a0', 5)) for _ in range(14)]

def loto(x, y, z, e, abre=None):
    for c, (n, R, h, inc) in enumerate(((10, .62, .5, .25), (8, .44, .62, .6), (6, .24, .62, 1.))):
        mt = M('petalo'); g = mt.n('SeparateXYZ', {0: mt.pos()}).outputs[2]; mt = mt.fin(Base_Color=mt.rampa(mt.mate('ADD', mt.mate('MULTIPLY', mt.mate('SUBTRACT', g, z), 1/e), .1), [(.1, '#ffd9e4'), (.45, '#ff8fb4'), (.8, '#f0387c')]), Roughness=.3, Coat_Weight=.6, Subsurface_Weight=.3, Subsurface_Scale=.1, Emission_Color=srgb('#ff6a9c'), Emission_Strength=.25)
        for k in range(n):
            a = TAU*(k+.5*(c % 2))/n; vs, fs = [], []; m = 8
            for i in range(m+1):
                u = i/m; an = .17*math.sin(math.pi*min(1, u*.9+.06))**.8*(1.25-.15*c)
                for j in range(5): t = j/2-1; r = R*(.25+.75*u**.9); vs.append((t*an, r+.05*(1-t*t)*u, h*(u**(1.2+inc*.1))*(.45+.55*inc)+.05*t*t))
            for i in range(m):
                for j in range(4): fs.append((i*5+j, i*5+j+1, (i+1)*5+j+1, (i+1)*5+j))
            o = malla('p', vs, fs, mt); o.modifiers.new('s', 'SOLIDIFY').thickness = .012; o.matrix_world = T(x, y, z) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(e, 4); C.view_layer.update()
            if abre: anima([o], lambda u, a=a, c=c: T(x, y, z) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-(.38-.08*c)*abre(u), 4, 'X') @ Matrix.Rotation(-a, 4, 'Z') @ T(-x, -y, -z))
def p_viaje():
    # la montaña de los pasos, con el loto en la cima
    # el retrato de la montaña del propio juego, y delante, en 3D, lo que se mueve
    l = oro(); recorte(difumina(RAIZ+'juegos/viaje/montana.webp'), .1, .6, -1.62, 3.3, .82); random.seed(5)
    g = nuevos(lambda: [bola(random.uniform(-.4, 1.1), .2, random.uniform(.5, 1.7), random.uniform(.015, .035), fulgor('#ffe690', 5)) for _ in range(16)]); anima(g, lambda u: T(0, 0, .12*onda(u)))
    [nube(x, y, z, e, l, d) for x, y, z, e, d in ((-1.25, -.9, -1.42, 1.0, -1), (1.5, -.9, -1.4, 1.0, 1))]
    g = nuevos(lambda: recorte(RAIZ+'mono/poder.webp', -.62, -1.75, -1.5, 1.5)); anima(g, lambda u: T(.05*onda(u), 0, .3*bota(u, .1, .4)+.22*bota(u, .45, .72)))
    g = pon_en(lambda: dado(.66, laca('A2'), oro_vivo()), .62, -1.75, -1.06, 1, rx=.1, rz=.55); anima(g, lambda u: T(0, 0, .75*bota(u, .02, .55)+.12*bota(u, .55, .72)) @ G(TAU*s_(u, .02, .56), 'X', .62, -1.75, -1.06) @ G(-TAU*s_(u, .02, .56), 'Z', .62, -1.75))

def farol3(x, y, z, r, t, k, on):
    # farol rojo de costillas con su carácter: se enciende
    l = oro(); m = M('farol'); an = m.n('LayerWeight', {0: .5}).outputs['Facing']; e = m.n('BsdfPrincipled', {'Base Color': srgb('#d8101c'), 'Roughness': .45, 'Emission Color': m.rampa(an, [(.0, '#ffc23a'), (.45, '#ff5a1c'), (.95, '#c80c18')]), 'Emission Strength': 1.}); m.n('OutputMaterial', {0: e.outputs[0]}); LUCES.append((e.inputs['Emission Strength'], lambda u: 1.7*on(u))); e.inputs['Emission Strength'].default_value = 1.7*on(0)
    def f():
        vs, fs = [], []; n, a = 20, 96
        for i in range(n+1):
            t_ = -1.12+2.24*i/n
            for q in range(a): b = TAU*q/a; R = r*math.cos(t_)**.6*(1-.05*abs(math.cos(b*8))**.5); vs.append((R*math.cos(b), R*math.sin(b), r*.86*math.sin(t_)/math.sin(1.12)))
        fs = [(i*a+q, i*a+(q+1) % a, (i+1)*a+(q+1) % a, (i+1)*a+q) for i in range(n) for q in range(a)]; malla('globo', vs, fs, m.m)
        for s in (1, -1): cil(0, 0, s*r*.92, r*.5, r*.2, l, 'Z', .03); toro(0, 0, s*r*.84, r*.52, r*.05, l, (0, 0, 0))
        curva([(0, 0, r), (0, 0, r*1.5)], .02, l); han(t, 0, -r*1.0, 0, r*.95, oro_vivo(), .02); curva([(0, 0, -r), (0, 0, -r*1.3)], .018, l); bola(0, 0, -r*1.32, r*.11, jade()); giro([(0, 0), (r*.1, -.02), (r*.17, -r*.75), (0, -r*.76)], seda('#e8202e'), (0, 0, -r*1.4))
    g = pon_en(f, x, y, z); anima(g, lambda u: G(.16*onda(u, 1, k*.21)-.16*onda(0, 1, k*.21), 'Y', x, y, z+r*1.5)); return g
def p_ahorcado():
    # la puerta de los faroles
    l, r, v = oro(), laca('A2'), esmalte('#0f8a62')
    for s in (1, -1): cil(s*1.32, .1, -.15, .13, 2.5, r, 'Z', .03); [cil(s*1.32, .1, z, .18, .1, l, 'Z', .03) for z in (-1.1, .82)]; caja(s*1.32, .1, -1.34, .5, .6, .22, blanco(), .05)
    caja(0, .1, .78, 3.1, .22, .2, r, .04); caja(0, .1, 1.02, 3.3, .26, .1, l, .03); caja(0, .1, .56, 2.6, .16, .08, l, .02)
    tejado(0, .1, 1.08, 1.86, .62, 1.3, .06, .42, v, .3); [curva([(x, -.56+.0*x, 1.1), (x*.72, .06, 1.48)], .035, v) for x in [-1.6+.32*i for i in range(11)]]; caja(0, .1, 1.52, 2.6, .16, .1, l, .03); [curva(suave([(s*1.25, .1, 1.52), (s*1.42, .1, 1.66), (s*1.36, .1, 1.84), (s*1.2, .1, 1.8)], 8), .05, l) for s in (1, -1)]
    curva([(-1.9, -.5, 1.42), (-1.5, -.52, 1.13), (1.5, -.52, 1.13), (1.9, -.5, 1.42)], .035, l)
    enc = lambda k: (lambda u: 1-.93*s_(u, 0, .08)+.93*s_(u, .16+.16*k, .28+.16*k)+.8*bota(u, .16+.16*k, .4+.16*k)); farol3(-.8, -.1, -.18, .36, '加', 0, enc(0)); farol3(.0, -.3, -.42, .5, '猜', 1, enc(1)); farol3(.8, -.1, -.18, .36, '油', 2, enc(2))

def koi(x, y, z, a, e, manchas, orden):
    # carpa saltando, de perfil
    m = M('koi'); r = m.ruido(m.pos((1, 1, 1), (orden*3, 2, 1)), 1.9, 3, .5); mj = m.fin(Base_Color=m.rampa(r, manchas), Roughness=.12, Coat_Weight=1, Subsurface_Weight=.15, Subsurface_Scale=.1); al = M('aleta').fin(Base_Color=srgb(manchas[-1][1]), Roughness=.25, Coat_Weight=.6, Alpha=.86, Subsurface_Weight=.2, Emission_Color=srgb(manchas[-1][1]), Emission_Strength=.15)
    esp = suave([(1.2, 0, -.12), (.85, 0, .1), (.3, 0, .2), (-.3, 0, .12), (-.85, 0, -.14), (-1.15, 0, -.4)], 9); gr = suave([(.07, 0, 0), (.25, 0, 0), (.34, 0, 0), (.27, 0, 0), (.13, 0, 0), (.07, 0, 0)], 9)
    def f():
        vs, n, k_ = [], len(esp), 24
        for (px, _, pz), (R, _, _) in zip(esp, gr): vs += [(px, R*.72*math.cos(TAU*k/k_), pz+R*math.sin(TAU*k/k_)) for k in range(k_)]
        malla('koi', vs, [(i*k_+k, i*k_+(k+1) % k_, (i+1)*k_+(k+1) % k_, (i+1)*k_+k) for i in range(n-1) for k in range(k_)]+[tuple(range(k_))], mj); bola(1.17, 0, -.1, .1, mj, (.9, .8, .9))
        def abanico(px, py, pz, largo, ang, ab, incl=0, q=9):
            v = [(px, py, pz)]; [v.append((px+largo*(.82+.18*abs(math.sin(j*1.57)))*math.cos(ang+ab*(j/q-.5)), py+incl*largo*math.sin(math.pi*j/q), pz+largo*(.82+.18*abs(math.sin(j*1.57)))*math.sin(ang+ab*(j/q-.5)))) for j in range(q+1)]; o = malla('al', v, [(0, j, j+1) for j in range(1, q+1)], al); o.modifiers.new('s', 'SOLIDIFY').thickness = .02
            [curva([v[0], v[j]], .011, al) for j in range(1, q+2)]
        abanico(-1.1, 0, -.36, .74, math.pi+.85, .95); abanico(-1.1, 0, -.36, .7, math.pi-.35, .8); abanico(.15, 0, .44, .5, math.pi*.72, 1.0); [abanico(.5, s*.2, -.06, .5, -2.2, .8, s*.8) for s in (1, -1)]; abanico(-.45, 0, -.16, .32, -2.1, .7)
        [(bola(.95, s*.17, .04, .07, papel_('#ffffff'), (1, .5, 1)), bola(.965, s*.2, .04, .045, tinta(), (1, .5, 1))) for s in (1, -1)]; [curva(suave([(1.15, s*.06, -.16), (1.3, s*.1, -.26), (1.28, s*.12, -.38)], 6), .015, al) for s in (1, -1)]
    return pon_en(f, x, y, z, e, ry=a)
def perla(t, x, y, z, r):
    def f(): bola(0, 0, 0, r, marfil()); toro(0, -r*.3, 0, r*.93, r*.1, oro()); texto(t, 0, -r*.99, 0, r*1.25, esmalte('#c01028'), .03, .006)
    return pon_en(f, x, y, z)
def salpica(x, y, z, e, m1, m2, n=24):
    # corona de agua
    toro(x, y, z, .86*e, .1*e, m1, (0, 0, 0)); toro(x, y, z-.03, 1.22*e, .055*e, m1, (0, 0, 0)); toro(x, y, z-.05, 1.52*e, .03*e, m2, (0, 0, 0))
    for k in range(n):
        a = TAU*k/n; h = random.uniform(.3, .75)*e; c, s = math.cos(a), math.sin(a); g = nuevos(lambda: (curva([(*p, 1.9-1.45*i/14) for i, p in enumerate(suave([(x+.84*e*c, y+.84*e*s, z-.02), (x+.93*e*c, y+.93*e*s, z+h*.6), (x+1.15*e*c, y+1.15*e*s, z+h)], 7))], .07*e, m1), bola(x+1.18*e*c, y+1.18*e*s, z+h*1.06, .07*e, m1), bola(x+1.32*e*c, y+1.32*e*s, z+h*1.35, .035*e, m2)))
        anima(g, lambda u, k=k: E((1, 1, 1+.55*(onda(u, 1, k*.37)-onda(0, 1, k*.37))), x, y, z))
def p_scramble():
    # las carpas saltan la Puerta del Dragón con las letras
    random.seed(8); a1, a2 = agua_('#3fc4d8'), agua_('#e2fbff'); salpica(0, .1, -1.2, 1., a1, a2)
    g = koi(-.36, 0, .1, -.95, 1.02, [(.44, '#fff6ea'), (.5, '#f0400f'), (.75, '#e22a08')], 1); anima(g, lambda u: G(.38*onda(u), 'Y', .4, 0, -1.) @ T(0, 0, .2*bota(u, 0, .5)-.16*bota(u, .5, 1)))
    g = koi(.62, .4, -.28, -2.2, .74, [(.3, '#ffcf3a'), (.5, '#ff9a10'), (.75, '#e8700a')], 2); anima(g, lambda u: G(-.36*onda(u), 'Y', -.2, 0, -1.) @ T(0, 0, .2*bota(u, .4, .95)))
    for k, (t, x, y, z, r) in enumerate((('Ñ', .98, -.5, .98, .36), ('A', 1.4, -.3, .22, .25), ('O', -1.16, -.4, .92, .27), ('L', -1.22, -.5, -.3, .23))): p = perla(t, x, y, z, r); anima(p, lambda u, k=k, x=x, y=y, z=z: T(0, 0, .14*(onda(u, 1, k*.27)-onda(0, 1, k*.27))) @ G(TAU*s_(u, .1+.12*k, .5+.12*k), 'Z', x, y))

def tornillo(col, t, r=.34):
    # cabeza de esmalte con su sílaba y rosca de oro
    l = oro(); giro([(0, .16), (r*.5, .15), (r*.86, .09), (r, 0), (r*.96, -.06), (0, -.06)], esmalte(col)).rotation_euler = (math.pi/2, 0, 0); toro(0, .02, 0, r*1.0, .045, l); toro(0, -.12, 0, r*.66, .016, l)
    texto(t, 0, -.16, .0, r*1.0, marfil(), .02, .006, r*1.25); cil(0, .5, 0, r*.34, .9, l, bis=.02); [toro(0, .14+.09*i, 0, r*.36, .035, l) for i in range(10)]
def p_tornillos():
    l, r = oro(), laca('A2'); placa_plana(rr(2.7, 2.9, .26), .3, r, .5, .08); borde(rr(2.72, 2.92, .27), .36, .05, l); placa_plana(rr(2.26, 2.46, .12), .1, laca('A1'), .34, .03); caja(0, .27, 0, .05, .06, 2.4, l, .01); [borde(rr(.9, 2.1, .08, s*.56, 0), .29, .018, l) for s in (1, -1)]
    [bola(s*1.22, .32, z, .075, l, (1, .7, 1)) for s in (1, -1) for z in (-1.3, -.65, 0, .65, 1.3)]
    def placa(col, pts, y): p = [q[::2] for q in suave([(a, 0, b) for a, b in pts+pts[:3]], 9)][9:-10]; placa_plana(p, .16, vitral(col), y, .05); borde(p, y-.09, .035, l)
    g = nuevos(lambda: placa('#8a4af0', [(-.95, .85), (-.3, 1.0), (.1, .5), (.75, -.1), (.85, -.75), (.3, -.95), (-.2, -.4), (-.85, .1)], .1)); anima(g, lambda u: G(.2*tiembla(u, .3, 1, 2), 'Y', -.55, 0, .62))
    g = nuevos(lambda: placa('#ff9a1c', [(.95, 1.0), (.3, .95), (.05, .3), (-.75, .05), (-1.0, -.6), (-.55, -1.0), (.15, -.75), (.75, -.1), (1.1, .5)], -.16)); anima(g, lambda u: G(-.24*tiembla(u, .34, 1, 2.5), 'Y', -.6, 0, -.6))
    pon_en(lambda: tornillo('#1c78ff', 'la'), -.55, .0, .62); pon_en(lambda: tornillo('#12a05a', 'ma', .3), .5, .02, -.62); pon_en(lambda: tornillo('#e81c34', 'pa'), -.58, -.3, -.6)
    g = pon_en(lambda: tornillo('#ffb400', 'ña', .46), .66, -1.05, .62, 1.1, rz=-.62, rx=-.25); anima(g, lambda u: T(-.0*u, .55*ida(u, 0, .3, .4, .85), 0) @ T(.66, -1.05, .62) @ Matrix.Rotation(-.62, 4, 'Z') @ Matrix.Rotation(-.25, 4, 'X') @ Matrix.Rotation(-TAU*s_(u, .05, .95), 4, 'Y') @ Matrix.Rotation(.25, 4, 'X') @ Matrix.Rotation(.62, 4, 'Z') @ T(-.66, 1.05, -.62))

def p_palacio():
    # el palacio de tejas de oro y su palabra de marfil
    l, r, te = oro(), laca('A2'), M('teja').fin(Base_Color=srgb('#f59a0a'), Roughness=.16, Coat_Weight=1, Coat_Roughness=.05); bl = blanco(); vi = esmalte('#0f7a6a'); v = lambda k: (lambda u: 1-.85*s_(u, 0, .1)+.85*s_(u, .14+.1*k, .24+.1*k)+.9*bota(u, .14+.1*k, .4+.1*k))
    [caja(0, 0, -1.02+.14*k, 3.3-.24*k, 1.9-.2*k, .15, bl, .03) for k in range(2)]; [caja(0, -1.0-.06*k, -.9-.07*k, .8, .12, .06, bl, .01) for k in range(3)]
    caja(0, 0, -.36, 2.4, 1.0, 1.0, laca('A2'), .02); [cil(x, -.62, -.36, .075, 1.02, r, 'Z', .02) for x in (-1.25, -.75, -.25, .25, .75, 1.25)]; [caja(x, -.51, -.42, .36, .04, .72, fulgor('#ffb43a', 2.6, v(k)), 0) for k, x in enumerate((-1., -.5, 0, .5, 1.))]; [caja(x+d, -.54, -.42, .025, .03, .72, r, 0) for x in (-1., -.5, 0, .5, 1.) for d in (-.08, .08)]; [caja(x, -.54, z, .36, .03, .03, r, 0) for x in (-1., -.5, 0, .5, 1.) for z in (-.25, -.5)]
    caja(0, -.56, .1, 2.8, .16, .14, vi, .02); caja(0, -.6, .1, 2.8, .12, .035, l, .01)
    def cubierta(z, hx, hy, rx, ry, h, al):
        tejado(0, 0, z, hx, hy, rx, ry, h, te, al); n = int(hx*2/.13)
        for i in range(n+1): x = -hx+2*hx*i/n; a = abs(x/hx); curva([(x*(1+(rx/hx-1)*t**.8), -(hy+(ry-hy)*t**.8), z+.03+h*t**1.75+al*a**7*(1-t)**2) for t in [j/8 for j in range(9)]], .032, te)
        curva([(hx*(-1+2*i/30)*(1+.05*abs(-1+i/15)**7), -hy*(1+.05*abs(-1+i/15)**7), z+al*abs(-1+i/15)**7) for i in range(31)], .045, l); [curva([(s*(hx+(rx-hx)*t**.8), -(hy+(ry-hy)*t**.8), z+.05+h*t**1.75+al*(1-t)**2) for t in [j/10 for j in range(11)]], .05, l) for s in (1, -1)]
    cubierta(.18, 1.72, .98, 1.12, .52, .34, .24); caja(0, 0, .6, 2.0, .8, .28, r, .02); [caja(x, -.42, .6, .3, .04, .18, fulgor('#ffb43a', 2.6, v(2)), 0) for x in (-.8, -.4, 0, .4, .8)]; cubierta(.72, 1.36, .78, .86, .05, .52, .24); caja(0, 0, 1.28, 1.8, .16, .13, l, .04); [curva(suave([(s*.86, 0, 1.28), (s*1.04, 0, 1.4), (s*1.0, 0, 1.62), (s*.82, 0, 1.58)], 8), .055, l) for s in (1, -1)]; caja(0, -.5, .62, .34, .08, .34, esmalte('#1c3f8a'), .03); han('字', 0, -.55, .62, .24, oro_vivo(), .01)
    for k, t in enumerate('SEÑOR'): x = (k-2)*.6; g = ficha_letra(t, x, -1.42, -1.0, .54); anima(g, lambda u, k=k, x=x: T(0, 0, .46*bota(u, .1+.09*k, .42+.09*k)) @ G(TAU*s_(u, .1+.09*k, .42+.09*k), 'Z', x, -1.42))

def p_mapa():
    # el bonsái de las palabras
    random.seed(6); l = oro(); cil(0, .7, .25, 1.32, .06, M('luna').fin(Base_Color=srgb('#ffe9a8'), Roughness=.6, Emission_Color=srgb('#ffd98a'), Emission_Strength=.55), bis=.02); toro(0, .68, .25, 1.33, .05, l)
    caja(0, 0, -1.2, 2.1, .95, .42, ceramica('#0f3f9a', '#2f6ad0', '#8fb8f0'), .12, 5); caja(0, 0, -.98, 2.26, 1.1, .1, l, .04); [caja(s*.8, 0, -1.46, .22, .7, .12, l, .04) for s in (1, -1)]; [voluta(x, -.49, -1.22, .13, s, l, .2) for x, s in ((-.55, -1), (0, 1), (.55, 1))]
    mu = M('musgo'); r = mu.ruido(mu.pos(), 8, 6); mu = mu.fin(Base_Color=mu.rampa(r, [(.3, '#1f6a2a'), (.7, '#7ac23e')]), Roughness=.9, Normal=mu.bump(r, .8, .05)); bola(0, 0, -.98, .95, mu, (1, .46, .16)); bola(.6, -.2, -.86, .17, blanco(), (1.2, .8, .9))
    m = M('tronco'); r = m.ruido(m.pos((3, 3, 1)), 3, 8, .6, .7); co = m.fin(Base_Color=m.rampa(r, [(.32, '#3a1c10'), (.55, '#7c452a'), (.72, '#b87850')]), Roughness=.75, Normal=m.bump(r, .9, .06))
    rama([(-.3, 0, -1.0), (-.12, 0, -.62), (-.34, .02, -.2), (.06, 0, .14), (.28, 0, .5), (.12, 0, .95)], .23, .07, co); rama([(-.25, 0, -.16), (-.62, -.05, .04), (-1.05, -.1, .16)], .1, .04, co); rama([(.15, 0, .3), (.6, -.05, .3), (1.1, -.1, .44)], .1, .04, co)
    v = []
    for a, b, c in (('#0d5a34', '#2f9a44', '#a6e05a'),): h = M('copa'); q = h.ruido(h.pos(), 9, 4); z = h.n('SeparateXYZ', {0: h.n('NewGeometry').outputs['Normal']}).outputs[2]; v.append(h.fin(Base_Color=h.rampa(h.mate('ADD', h.mate('MULTIPLY', z, .45), h.mate('MULTIPLY', q, .6)), [(.1, a), (.4, b), (.72, c)]), Roughness=.6, Normal=h.bump(q, .7, .05), Emission_Color=srgb('#3f9a3a'), Emission_Strength=.08))
    for k, (x, y, z, w) in enumerate(((-1.12, -.1, .3, .62), (1.14, -.1, .58, .6), (.1, 0, 1.12, .82), (-.5, .15, .8, .5), (.62, .15, 1.0, .46))):
        g = nuevos(lambda: bolas([(x+random.gauss(0, .42)*w, y+random.gauss(0, .24)*w, z+random.uniform(0, .26)*w, random.uniform(.07, .14)*w*1.3, (1.2, 1, .7)) for _ in range(190)], v[0])); anima(g, lambda u, k=k, x=x, z=z: G(.09*(onda(u, 1, k*.2)-onda(0, 1, k*.2)), 'Y', x*.3, 0, z-.5))
    for k, (x, z, t, c) in enumerate(((-1.2, -.42, '名', '#d81c30'), (.62, -.14, '动', '#1c5cd8'), (1.36, -.06, '形', '#0f9a5a'))):
        g = nuevos(lambda: (curva([(x, -.32, z+.62), (x, -.32, z+.27)], .015, l), placa_plana(rr(.5, .5, .08, x, z), .1, esmalte(c), -.32, .03), borde(rr(.5, .5, .08, x, z), -.37, .025, l), han(t, x, -.38, z, .34, oro_vivo(), .015), giro([(0, 0), (.04, -.01), (.07, -.24), (0, -.24)], seda('#e8202e'), (x, -.32, z-.27)))); anima(g, lambda u, k=k, x=x, z=z: T(0, 0, .0) @ G(.42*(onda(u, 1, k*.3)-onda(0, 1, k*.3)), 'Y', x, 0, z+.62))

def opera(col, x, y, z, e, triste=False):
    # máscara de ópera
    l, tin = oro(), esmalte('#17101a', .2); a_ = -1 if triste else 1
    def f():
        vs, fs = [], []; n, a = 22, 48
        for i in range(n+1):
            v = i/n
            for k in range(a): t = TAU*k/a; X, Z = v*.66*math.cos(t), v*(.86 if math.sin(t) > 0 else .96)*math.sin(t); X *= 1-.18*max(0, -Z); vs.append((X, -.4*(1-v*v)**.6, Z))
        fs = [(i*a+k, i*a+(k+1) % a, (i+1)*a+(k+1) % a, (i+1)*a+k) for i in range(n) for k in range(a)]; o = malla('cara', vs, fs, esmalte(col)); o.modifiers.new('s', 'SOLIDIFY').thickness = .06
        Y = lambda X, Z: -.4*max(0, 1-(X/.66)**2-(Z/.9)**2)**.6-.03; sob = lambda pts, r, m: curva([(q, Y(q, w)-.01, w) for q, w in [(p[0], p[2]) for p in suave([(p[0], 0, p[1]) for p in pts], 8)]], r, m)
        for s in (1, -1):
            sob([(s*.12, .16), (s*.28, .26), (s*.5, .2 if not triste else .06)], .07, tin); sob([(s*.14, .14), (s*.3, .13), (s*.46, .16)], .05, papel_('#ffffff')); bola(s*.29, Y(.29, .15)-.04, .16, .055, tin)
            sob([(s*.1, .38), (s*.26, .5), (s*.5, .58 if not triste else .34)], .055, tin); sob([(s*.16, -.12), (s*.34, -.2), (s*.4, -.06), (s*.3, -.0)], .035, l); sob([(s*.5, .0), (s*.46, -.3), (s*.28, -.56)], .03, l)
        sob([(-.26, -.42+.1*a_), (0, -.42-.08*a_), (.26, -.42+.1*a_)], .06, esmalte('#e01028')); sob([(0, .62), (0, .3)], .05, l); bola(0, Y(0, .66)-.02, .66, .08, gema('#ffb400')); bola(0, Y(0, -.05)-.02, -.05, .1, esmalte(col), (.8, .8, 1.2)); toro(0, .0, .03, .7, .05, l).scale = (.98, 1.32, 1)
        for k in range(7): a = math.pi*(.14+.12*k); bola(.78*math.cos(a), .02, .98*math.sin(a), .085, gema(('#1cc48a', '#ff3a50')[k % 2], .4)); toro(.78*math.cos(a), .0, .98*math.sin(a), .09, .022, l)
    return pon_en(f, x, y, z, e)
def p_teatro():
    l, r, se = oro(), laca('A2'), seda('#d01226'); v = esmalte('#0f8a62')
    caja(0, .2, -1.32, 3.3, 1.5, .26, r, .05); caja(0, .2, -1.18, 3.36, 1.56, .06, l, .02); [bola(x, -.6, -1.32, .06, fulgor('#ffe08a', 5)) for x in [-1.4+.4*i for i in range(8)]]; [cil(s*1.5, -.2, -.15, .1, 2.1, r, 'Z', .03) for s in (1, -1)]; [cil(s*1.5, -.2, z, .15, .09, l, 'Z', .03) for s in (1, -1) for z in (-1.05, .85)]
    caja(0, .85, -.2, 2.9, .06, 2.0, laca('B2'), .01); caja(0, -.2, .98, 3.3, .24, .22, r, .03); caja(0, -.33, .98, 2.9, .03, .1, l, .01); tejado(0, .1, 1.1, 2.0, .9, 1.3, .06, .5, v, .32); [curva([(x*(1+(.65-1)*t**.8), .1-(.9+(.06-.9)*t**.8), 1.13+.5*t**1.75+.32*abs(x/2)**7*(1-t)**2) for t in [j/8 for j in range(9)]], .035, v) for x in [-1.9+.19*i for i in range(21)]]
    curva([(2.0*(-1+2*i/30), -.82, 1.1+.32*abs(-1+i/15)**7) for i in range(31)], .05, l); caja(0, .1, 1.62, 2.7, .16, .12, l, .04)
    def telon(s):
        vs = []; n, m_ = 40, 14
        for i in range(n+1):
            for j in range(m_+1): t, h = i/n, j/m_; w = .82-.4*math.sin(math.pi*min(1, h*.75))**2; vs.append((s*(1.44-w*t), -.02+.07*math.sin(t*26)*(1-.3*h), .88-1.98*h))
        malla('telon', vs, [(i*(m_+1)+j, i*(m_+1)+j+1, (i+1)*(m_+1)+j+1, (i+1)*(m_+1)+j) for i in range(n) for j in range(m_)], se).modifiers.new('s', 'SOLIDIFY').thickness = .03; curva([(s*1.44, -.14, -.28), (s*1.24, -.2, -.36), (s*1.08, -.14, -.28)], .06, l)
    for s in (1, -1): g = nuevos(lambda: telon(s)); anima(g, lambda u, s=s: E((1+.78*ida(u, 0, .2, .3, .62), 1, 1), s*1.46, 0, 0))
    vs = [(-1.45+2.9*i/60, -.12+.05*math.sin(i*1.3), z) for i in range(61) for z in (.9, .62+.12*abs(math.cos(i/60*math.pi*4)))]; malla('bamba', vs, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(60)], se).modifiers.new('s', 'SOLIDIFY').thickness = .04; curva([(q[0], q[1]-.03, q[2]) for q in vs[1::2]], .03, l)
    g = nuevos(lambda: opera('#e01a2c', -.52, -.62, -.28, .84)); gira(g, -.16, 'Y', (-.52, 0, -.28)); anima(g, lambda u: T(0, .4*ida(u, 0, .2, .4, .7), .2*bota(u, .45, .85)) @ G(.3*tiembla(u, .5, 1, 1.5), 'Y', -.5, 0, -.3)); g = nuevos(lambda: opera('#f4f2ff', .56, -.5, -.3, .8, True)); gira(g, .16, 'Y', (.56, 0, -.3)); anima(g, lambda u: T(0, .4*ida(u, 0, .2, .4, .7), .2*bota(u, .55, .95)) @ G(-.3*tiembla(u, .55, 1, 1.5), 'Y', .5, 0, -.3))

def p_kart():
    # el kart del dragón
    l, r, ne = oro(), M('chapa').fin(Base_Color=srgb('#e0101e'), Metallic=.35, Roughness=.2, Coat_Weight=1, Coat_Roughness=.03), liso('#15131a', .5); f = ardor(AZUL, 1.3)
    def todo():
        # morro hacia −x: se ve de tres cuartos
        def casco(ps, mat):
            vs, k_ = [], 28
            for x, w, a, z in ps: vs += [(x, w*(abs(math.cos(t))**.6)*(1 if math.cos(t) > 0 else -1), z+a*(abs(math.sin(t))**.6)*(1 if math.sin(t) > 0 else -1)) for t in [TAU*k/k_ for k in range(k_)]]
            o = malla('casco', vs, [(i*k_+k, i*k_+(k+1) % k_, (i+1)*k_+(k+1) % k_, (i+1)*k_+k) for i in range(len(ps)-1) for k in range(k_)]+[tuple(range(k_)), tuple(range((len(ps)-1)*k_, len(ps)*k_))], mat); o.modifiers.new('s', 'SUBSURF').render_levels = 2; return o
        casco([(-1.62, .22, .14, -.5), (-1.45, .38, .22, -.46), (-1.0, .46, .26, -.42), (-.5, .48, .26, -.42), (-.3, .46, .2, -.46)], r); casco([(-.4, .5, .14, -.6), (.3, .56, .16, -.6), (1.0, .5, .16, -.56)], r); casco([(.62, .4, .3, -.3), (1.0, .42, .34, -.24), (1.3, .3, .22, -.26)], r)
        for s in (1, -1): q = casco([(-.55, .1, .1, -.5), (-.1, .19, .19, -.46), (.55, .18, .19, -.44), (.72, .1, .1, -.46)], r); q.location = (0, s*.62, 0); curva(suave([(-.55, s*.66, -.36), (0, s*.82, -.28), (.66, s*.8, -.28)], 8), .03, l)
        [curva(suave([(-1.7, s*.12, -.4), (-1.2, s*.26, -.22), (-.5, s*.3, -.18)], 8), .035, l) for s in (1, -1)]; bola(-1.72, 0, -.44, .13, l); [curva(suave([(-1.66, s*.12, -.36), (-1.5, s*.26, -.12), (-1.2, s*.38, -.0), (-1.05, s*.34, .1)], 8), .045, l) for s in (1, -1)]; [bola(-1.6, s*.2, -.36, .06, fulgor('#7ae8ff', 6)) for s in (1, -1)]
        caja(1.38, 0, .42, .44, 1.7, .07, r, .03); caja(1.38, 0, .47, .3, 1.5, .03, l, .01); [caja(1.38, s*.84, .4, .5, .07, .34, l, .03) for s in (1, -1)]; [caja(1.34, s*.36, .1, .12, .06, .6, ne, .02) for s in (1, -1)]
        for s in (1, -1): cil(1.4, s*.24, -.36, .13, .4, l, 'X', .03); cil(1.6, s*.24, -.36, .09, .04, fulgor('#8fe8ff', 6), 'X', 0)
        for s in (1, -1):
            for k, (h, w, z) in enumerate(((.72, .2, 0), (.45, .12, .03))): llama(1.58, s*.24, -.36+z, h, w, f, math.pi/2, .3*k+.2*s, .16, .4)
        # piloto: el Rey Mono con casco
        def piloto():
            pe, ca = papel_('#f2c08e'), M('casco').fin(Base_Color=srgb('#ffb81c'), Metallic=.6, Roughness=.2, Coat_Weight=1); bola(.32, 0, -.12, .34, esmalte('#1c4ab0'), (.9, 1, 1.1)); [bola(-.08, s*.32, -.08, .1, ne) for s in (1, -1)]; [curva(suave([(.3, s*.3, .05), (.08, s*.4, -.06), (-.08, s*.32, -.08)], 7), .09, esmalte('#1c4ab0')) for s in (1, -1)]; cil(-.2, 0, -.08, .24, .05, ne, 'X', .02).rotation_euler = (0, math.pi/2-.4, 0)
            bola(.3, 0, .5, .4, ca, (1, .95, 1)); bola(.1, 0, .44, .27, pe, (.9, 1.05, .95)); bola(-.1, 0, .36, .12, pe, (.8, 1.3, .8)); [(bola(-.12, s*.11, .52, .06, tinta(), (.6, 1, 1.4)), bola(-.165, s*.1, .55, .02, papel_('#ffffff')), bola(.34, s*.42, .46, .15, pe, (1, .4, 1.1))) for s in (1, -1)]; toro(.1, 0, .66, .3, .035, r, (0, .5, 0)); [curva(suave([(.2, s*.1, .84), (.42, s*.22, 1.16), (.8, s*.34, 1.34), (1.05, s*.4, 1.2)], 9), .035, gema('#ff2a3a', .5)) for s in (1, -1)]
        pon_en(piloto, -.08, 0, .06, 1.36)
        curva(suave([(.95, .1, -.1), (1.2, .3, .3), (1.1, .4, .75), (1.36, .4, .95)], 10), .07, l)
        for x, R, an, y in ((-1.12, .32, .28, .66), (.95, .42, .38, .74)):
            for s in (1, -1):
                g = nuevos(lambda: (cil(x, s*y, -.84+R*.98-.02, R, an, ne, bis=.08), cil(x, s*(y+an*.46), -.84+R*.98-.02, R*.66, .06, l, bis=.02), [caja(x+R*.36*math.cos(a), s*(y+an*.5), -.86+R*.98+R*.36*math.sin(a), R*.5, .05, R*.14, r, .01).__setattr__('rotation_euler', (0, -a, 0)) for a in [TAU*i/5 for i in range(5)]], cil(x, s*(y+an*.52), -.86+R*.98, R*.16, .08, r, bis=.02), [caja(x+R*.98*math.cos(a), s*y, -.86+R*.98+R*.98*math.sin(a), .05, an*.8, .07, ne, .01).__setattr__('rotation_euler', (0, -a, 0)) for a in [TAU*i/16 for i in range(16)]])); anima(g, lambda u, x=x, R=R: G(-TAU*3*s_(u, 0, 1), 'Y', x, 0, -.86+R*.98))
    g = pon_en(todo, 0, 0, 0, 1., rz=.72); D_ = Matrix.Rotation(.72, 4, 'Z'); d = (D_ @ Vector((-1, 0, 0))); con(g, lambda u: T(*(d*(.28*bota(u, .15, .95)-.1*bota(u, 0, .2)))) @ T(0, 0, .22*bota(u, .15, .6)) @ D_ @ G(.24*ida(u, .08, .24, .36, .62), 'Y', .95, 0, -.8) @ D_.inverted())

def p_fichas():
    # fichas de jade sobre el estanque
    l = oro(); random.seed(2); a1, a2 = agua_('#2fae9a'), agua_('#d8fff2')
    def f(t, ch, w=1., col='#0f7a4c'):
        def g(): caja(0, .16, 0, w, .3, w*1.28, jade('#0a6a48', '#1f9a6c', '#7fdcb0'), .09, 6); caja(0, -.08, 0, w, .3, w*1.28, marfil(), .09, 6); borde(rr(w*.8, w*1.06, .08), -.235, .012, l); (han if ch else texto)(t, 0, -.24, .02, w*(.66 if ch else .5), esmalte(col), .012, *([] if ch else [.004, w*.72]))
        return g
    toro(0, 0, -1.36, 1.5, .04, a2, (0, 0, 0)); cil(0, 0, -1.4, 1.62, .06, a1, 'Z', .02)
    pon_en(f('茶', True, .92, '#b3122a'), -.98, .2, -.74, 1, rz=.2); pon_en(f('té', False, .92), 1.0, .18, -.74, 1, rz=-.2); pon_en(f('家', True, .92, '#1c4ab0'), .02, .05, -.74)
    g = pon_en(f('龙', True, 1.0, '#c01028'), -.6, -.12, .54, 1, ry=-.1, rz=.14); anima(g, lambda u: T(.13*ida(u, .15, .4, .55, .9), 0, .26*ida(u, .0, .3, .6, .95)) @ G(TAU*s_(u, .1, .55), 'Z', -.6, -.12)); g = pon_en(f('dragón', False, 1.0, '#0f7a4c'), .6, -.12, .54, 1, ry=.1, rz=-.14); anima(g, lambda u: T(-.13*ida(u, .15, .4, .55, .9), 0, .26*ida(u, .0, .3, .6, .95)) @ G(-TAU*s_(u, .1, .55), 'Z', .6, -.12))
    loto(-1.25, -.85, -1.34, .62, lambda u: .6*ida(u, 0, .3, .5, 1)); loto(1.32, -.8, -1.34, .5); [cil(x, y, -1.34, r, .03, esmalte('#1f8a3c'), 'Z', .01) for x, y, r in ((-.6, -1.15, .3), (.85, -1.2, .34), (.2, -1.3, .22))]
    g = koi(.05, -1.0, -1.02, .1, .4, [(.42, '#ffcf3a'), (.5, '#ff9a10'), (.75, '#e8700a')], 3); anima(g, lambda u: T(0, 0, .3*bota(u, .2, .8)) @ G(-.5*onda(u), 'Y', .05, 0, -1.02))

def p_brisca():
    # la baraja española y sus cuatro palos
    l = oro(); r = laca('B1')
    for k, (n, x, y, z, a) in enumerate((('bastos-11', -.7, .3, .1, -.36), ('copas-12', -.25, .14, .26, -.12), ('espadas-1', .22, -.02, .26, .12), ('oros-12', .66, -.18, .1, .36))):
        g = pon_en(lambda: lamina(f'{ARG[0]}/tmp/{n}.png', 1.24, 1.95, .1, .04), x, y, z, 1, ry=a); anima(g, lambda u, a=a, x=x, k=k: G(-.85*a*ida(u, 0, .25, .32, .6), 'Y', x*.1, 0, -1.5) @ T(0, 0, .16*bota(u, .5+.06*k, .8+.05*k)))
    def moneda(): cil(0, 0, 0, .5, .12, l, bis=.03); [(toro(0, s*.06, 0, .43, .03, l), toro(0, s*.06, 0, .24, .02, l), bola(0, s*.05, 0, .13, l, (1, .4, 1)), [curva([(.17*math.cos(a), s*.065, .17*math.sin(a)), (.38*math.cos(a), s*.065, .38*math.sin(a))], .022, l) for a in [TAU*i/12 for i in range(12)]]) for s in (-1, 1)]
    g = pon_en(moneda, .8, -.85, -.86, 1.15, rz=-.3, rx=-.12); anima(g, lambda u: T(0, 0, .7*bota(u, .1, .75)) @ G(TAU*2*s_(u, .1, .78), 'Z', .86, -.85))
    def copa(): giro([(0, -.52), (.32, -.52), (.3, -.45), (.1, -.38), (.07, -.2), (.13, -.12), (.07, -.05), (.2, .04), (.36, .22), (.4, .52), (.35, .52), (.3, .26), (0, .12)], l); toro(0, 0, .5, .38, .035, l, (0, 0, 0)); [bola(.35*math.cos(a), .35*math.sin(a), .27, .07, gema(c, .6)) for a, c in ((-1.57, '#ff2038'), (-.8, '#1c78ff'), (-2.35, '#12b05a'))]; cil(0, 0, .4, .34, .02, M('vino').fin(Base_Color=srgb('#8a0c28'), Roughness=.05, Coat_Weight=1), 'Z', 0)
    g = pon_en(copa, -.74, -.85, -.92, 1.12); anima(g, lambda u: G(.22*tiembla(u, .55, 1, 2), 'Y', -.78, 0, -1.48))
    nube(.0, -.75, -1.32, .8, l, 1)

def p_pincel():
    # el pincel que pinta solo
    l, r = oro(), laca('A2'); pap = papel_('#fff6e0'); n = 40
    vs = [(x, .3-.06*math.sin(t*math.pi), z) for t in [i/n for i in range(n+1)] for x, z in ((-1.25, 1.0-2.1*t), (1.25, 1.0-2.1*t))]; malla('hoja', vs, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], pap).modifiers.new('s', 'SOLIDIFY').thickness = .03
    for s in (1, -1): w = [(s*(1.2+d), y-.02, z) for (_, y, z) in vs[::2] for d in (0, .16)]; malla('orla', w, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], seda('#c8142a')).modifiers.new('s', 'SOLIDIFY').thickness = .04; curva([(s*1.2, y-.04, z) for _, y, z in vs[::2]], .018, l)
    for z in (1.06, -1.16): cil(0, .22, z, .15, 2.7, r, 'X', .03); [cil(s*1.42, .22, z, .19, .2, l, 'X', .05) for s in (1, -1)]
    # 永 de tinta y oro, trazo a trazo
    tz = [[(-.12, .78), (.08, .64)], [(-.42, .42), (.04, .46), (.04, -.1), (.04, -.7), (-.16, -.56)], [(-.72, .02), (-.2, .06), (-.4, -.3), (-.78, -.56)], [(.62, .42), (.34, .2), (.12, .06)], [(.1, .1), (.4, -.28), (.84, -.6)]]; ti, br = M('tinta').fin(Base_Color=srgb('#140c12'), Roughness=.12, Coat_Weight=1), fulgor('#ffb52a', 3.2); tot = []
    for t in tz: q = suave([(a, 0, b) for a, b in t], 22 if len(t) > 2 else 34); tot += [(p, min(1, .55+.55*math.sin(math.pi*(i+2)/(len(q)+3)))) for i, p in enumerate(q)]
    N_ = len(tot)
    for i, ((x, _, z), g) in enumerate(tot):
        e = .62+.3*i/N_; o = nuevos(lambda: (bola(x, .16, z, .12*g, ti, (1, .3, 1)), bola(x, .185, z, .145*g, br, (1, .2, 1)))); a = .08+.74*i/N_; anima(o, lambda u, a=a, x=x, z=z: E(1-s_(u, 0, .05)+s_(u, a, a+.03), x, .16, z))
    def pin():
        giro([(0, -.0), (.05, .1), (.14, .32), (.17, .5), (.13, .66), (0, .68)], M('pelo').fin(Base_Color=srgb('#2a1a18'), Roughness=.35, Coat_Weight=.6)); giro([(0, -.02), (.03, .02), (.075, .14), (0, .15)], fulgor('#ffc23a', 6)); giro([(.13, .62), (.17, .66), (.15, .92), (.1, .98)], l); cil(0, 0, 1.72, .085, 1.5, jade('#0a6a48', '#1f9a6c', '#7fdcb0'), 'Z', .02); [cil(0, 0, z, .105, .06, l, 'Z', .02) for z in (1.05, 1.9, 2.42)]; bola(0, 0, 2.52, .1, gema('#ff2038', .6)); toro(0, 0, 2.66, .07, .018, l)
    x0, _, z0 = tot[-1][0]; g = pon_en(pin, x0, -.02, z0, .92, ry=.5, rx=.42)
    def ruta(u):
        k = max(0, min(N_-1, (u-.08)/.74*N_)); i = int(k); p = Vector(tot[i][0]).lerp(Vector(tot[min(N_-1, i+1)][0]), k-i); q = Vector((x0, 0, z0)); d = p-q; w = s_(u, 0, .08); return T(d.x*w, -.16*bota(u, 0, .1)-.2*bota(u, .84, 1), d.z*w) @ G(.12*onda(u, 3), 'Y', x0, 0, z0)
    anima(g, ruta); random.seed(4); [bola(random.uniform(-1.2, 1.4), -.1, random.uniform(-.9, 1.2), random.uniform(.015, .035), br) for _ in range(12)]

def p_pinball():
    # la máquina del dragón, inclinada hacia quien juega
    l, r = oro(), laca('A2'); v = lambda k: (lambda u: .7+2.2*bota(u, k, k+.22)); random.seed(2)
    def todo():
        ar = [(-.98, -1.5), (.98, -1.5), (.98, .62)]+arco(0, .62, .98, 0, math.pi, 30)[1:]; placa_plana(ar, .36, r, .2, .06); borde(ar, 0, .085, l); placa_plana([(x*.9, z*.93) for x, z in ar], .04, M('pano').fin(Base_Color=srgb('#8e0a1c'), Roughness=.35, Coat_Weight=1), .0, .01)
        # dragón de oro que serpentea por el tablero
        esp = suave([(-.5, -.03, 1.0), (.25, -.03, 1.12), (.55, -.03, .72), (.05, -.03, .46), (-.5, -.03, .3), (-.42, -.03, -.12), (.15, -.03, -.2), (.42, -.03, -.5), (.12, -.03, -.84)], 12); n = len(esp); curva([(*p, .25+.95*math.sin(math.pi*min(1, .12+.86*i/n))) for i, p in enumerate(esp)], .13, l)
        for i in range(4, n-4, 2): p, q = Vector(esp[i]), Vector(esp[i+1]); d = (q-p).normalized(); w = Vector((-d.z, 0, d.x)); placa_plana([((p+a*d*.07+b*w*.2).x, (p+a*d*.07+b*w*.2).z) for a, b in ((-1, .4), (1, .4), (-1.6, 1.15))], .05, gema('#ff5a1c', .5), -.1, .008)
        x, _, z = esp[-1]; bola(x-.06, -.1, z-.08, .2, l, (1.15, .8, 1)); bola(x-.2, -.14, z-.2, .13, l, (1.3, .8, .7)); [(curva(suave([(x+s*.1, -.12, z+.02), (x+s*.24+.05, -.14, z+.2), (x+s*.2+.1, -.14, z+.38)], 7), .035, l), bola(x-.06+s*.1, -.27, z-.02, .045, fulgor('#8fffd0', 5))) for s in (1, -1)]; [curva(suave([(x-.3, -.16, z-.16), (x-.3+s*.2, -.2, z-.3), (x-.24+s*.34, -.2, z-.24)], 7), .018, gema('#ff5a1c', .5)) for s in (1, -1)]
        for k, (x, z, c) in enumerate(((-.36, .78, '#ff3a4c'), (.12, .86, '#ffb400'), (-.12, .12, '#1cc48a'), (.58, .1, '#3a8cff'))): cil(x, -.12, z, .19, .16, l, bis=.03); cil(x, -.2, z, .15, .08, fulgor(c, 2.6, v(.1+.17*k)), bis=.02); cil(x, -.25, z, .09, .04, marfil(), bis=.01)
        for s in (1, -1):
            g = nuevos(lambda: (placa_plana([(s*.66, -1.08), (s*.7, -1.22), (s*.2, -1.36), (s*.17, -1.29)], .16, jade('#0a7a50', '#1fae78', '#8fe8c0'), -.12, .03), bola(s*.68, -.2, -1.15, .09, l))); FL.append((s, g))
            [bola(s*.93, -.1, -1.2+.3*i, .045, fulgor('#ffe08a', 5, v(.1*i))) for i in range(7)]
        curva([(.8, -.06, -1.35), (.8, -.06, .6)], .02, l)
        BOLA.extend(nuevos(lambda: bola(.05, -.18, -1.02, .13, M('bola').fin(Base_Color=srgb('#f4f8ff'), Metallic=1, Roughness=.04))))
    FL, BOLA = [], []; g = pon_en(todo, 0, 0, 0, 1, rx=-.42, rz=.28); R = Matrix.Rotation(.28, 4, 'Z') @ Matrix.Rotation(-.42, 4, 'X'); Ri = R.inverted(); ruta = suave([(.05, 0, -1.02), (-.2, 0, -.4), (-.36, 0, .5), (.05, 0, .62), (.5, 0, .3), (.2, 0, -.1), (-.6, 0, -.3), (-.4, 0, -.9), (.05, 0, -1.02)], 10)
    for s, h in FL: anima(h, lambda u, s=s: R @ G(s*-.75*(bota(u, 0, .16)+bota(u, .86, 1)), 'Y', s*.68, 0, -1.15) @ Ri)
    def rod(u): k = min(len(ruta)-1.001, u*(len(ruta)-1)); i = int(k); p = Vector(ruta[i]).lerp(Vector(ruta[i+1]), k-i)-Vector(ruta[0]); return R @ T(p.x, -.02, p.z) @ Ri if 0 < u < 1 else Matrix.Identity(4)
    anima(BOLA, rod)

def p_azar():
    # los dados de laca
    l = oro(); g = pon_en(lambda: dado(1.42, laca('A2'), oro_vivo()), -.55, .1, .1, 1, rx=.28, ry=-.2, rz=.6); anima(g, lambda u: T(0, 0, .5*bota(u, .02, .7)) @ G(TAU*s_(u, .02, .72), 'X', 0, .1, .1) @ G(-TAU*s_(u, .02, .72), 'Z', -.55, .1))
    g = pon_en(lambda: dado(1.02, marfil(), esmalte('#c01028')), .82, -.75, -.52, 1, rx=.2, ry=.24, rz=-.5); anima(g, lambda u: T(0, 0, .75*bota(u, .12, .8)) @ G(-TAU*s_(u, .12, .82), 'X', 0, -.75, -.52) @ G(TAU*s_(u, .12, .82), 'Z', .82, -.75))
    nube(-1.0, -.7, -1.08, 1.05, l, -1); nube(.55, -1.1, -1.2, .9, l, 1); nube(1.42, .2, -.9, .7, l, 1); random.seed(3); [bola(random.uniform(-1.5, 1.6), -.6, random.uniform(-.6, 1.4), random.uniform(.018, .04), fulgor('#ffe08a', 5)) for _ in range(12)]

def p_peana():
    # el pedestal del escenario: laca con grecas de oro, nubes y una corona de luces
    l, r = oro(), laca('A2')
    giro([(0, .3), (1.3, .3), (1.36, .26), (1.38, .2)], ebano()); giro([(1.38, .24), (1.46, .22), (1.5, .14), (1.44, .06), (1.38, .04)], l); giro([(1.38, .05), (1.34, -.06), (1.4, -.24)], r); giro([(1.4, -.22), (1.58, -.25), (1.64, -.33), (1.58, -.42), (1.5, -.44)], l); giro([(1.52, -.43), (1.6, -.56), (1.74, -.62)], r); giro([(1.7, -.6), (1.84, -.63), (1.88, -.71), (1.8, -.78), (0, -.78)], l)
    toro(0, 0, .305, 1.12, .022, l, (0, 0, 0)); toro(0, 0, .305, .74, .016, l, (0, 0, 0)); toro(0, 0, .3, 1.24, .035, fulgor('#ffd76a', 6), (0, 0, 0))
    for k in range(36): a = TAU*k/36; bola(1.61*math.cos(a), 1.61*math.sin(a), -.33, .034, fulgor('#ffe9a0', 6))
    for k in range(-5, 6):
        a = -math.pi/2+k*.3; g = pon_en(lambda: voluta(0, 0, 0, .1, 1 if k % 2 else -1, l, .2), 1.4*math.cos(a), 1.4*math.sin(a), -.1, 1, rz=a+math.pi/2)
def p_marco():
    # marco de relieve para los carteles: se estira por los lados y conserva las esquinas (border-image)
    l = oro(); p = rr(3, 3, .34, n=10); curva([(x, 0, z) for x, z in p+p[:2]], .075, l); q = rr(2.72, 2.72, .24, n=10); curva([(x, .03, z) for x, z in q+q[:2]], .022, l)
    for s in (1, -1):
        for z in (1, -1):
            for ej in (0, 1):
                g = nuevos(lambda: voluta(0, 0, 0, .15, -1, l, .24)); C.view_layer.update(); m = T(s*1.36, -.06, z*1.36) @ Matrix.Diagonal((s, 1, z, 1)) @ (Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1))) if ej else Matrix.Identity(4)) @ T(-.3, 0, .06)
                for o in g: o.matrix_world = m @ o.matrix_world
            bola(s*1.36, -.12, z*1.36, .13, gema('#ff2a3a', .8)); toro(s*1.36, -.08, z*1.36, .14, .035, l)
PIEZAS = {'ruleta': p_ruleta, 'kahoot': p_kahoot, 'uno': p_uno, 'sopa': p_sopa, 'memory': p_memory, 'viaje-mono': p_viaje, 'ahorcado': p_ahorcado, 'scramble': p_scramble, 'tornillos': p_tornillos, 'palacio-palabras': p_palacio, 'mapa-mental': p_mapa, 'teatro': p_teatro, 'turbo-kart': p_kart, 'fichas-palacio': p_fichas, 'brisca': p_brisca, 'pincel-magico': p_pincel, 'pinball-dragon': p_pinball, 'azar': p_azar}
ADORNOS = {'peana': p_peana, 'marco': p_marco}; INCLINA = {'peana': .3, 'marco': 0}
GIRO = {'peana': 0, 'marco': 0, 'uno': 0, 'brisca': 0, 'turbo-kart': 0, 'memory': 0, 'pinball-dragon': 0, 'viaje-mono': 0, 'azar': 0, 'pincel-magico': -.1, 'palacio-palabras': -.28, 'ruleta': -.3, 'kahoot': .3, 'sopa': -.24, 'teatro': .2, 'tornillos': -.3, 'ahorcado': .24}

def cartas():
    # caras de UNO y de la baraja, desde el arte de los juegos
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    t = ARG[0]+'/tmp'; os.makedirs(t, exist_ok=True); W, H = 448, 672
    for palo, n, c, fx in (('red', '7', '#b5121c', .3), ('green', '2', '#147a3a', .55), ('blue', '5', '#1450b4', .52), ('yellow', '8', '#e09a10', .52)):
        im = Image.new('RGB', (W, H), '#fff6e2'); a = Image.open(RAIZ+f'juegos/uno/{palo}-alto.webp').convert('RGB'); k = (H-44)/a.height*1.15; a = a.resize((int(a.width*k), int(a.height*k))); x = int((a.width-W+44)*fx); y = int((a.height-H+44)*.35); a = a.crop((x, y, x+W-44, y+H-44)); m = Image.new('L', a.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, a.width-1, a.height-1), 34, 255); im.paste(a, (22, 22), m); d = ImageDraw.Draw(im); d.rounded_rectangle((22, 22, W-23, H-23), 34, outline='#e8b84a', width=8)
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 330); s = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(s).text((W/2+6, H/2+12), n, font=f, anchor='mm', fill=(0, 0, 0, 170), stroke_width=22, stroke_fill=(0, 0, 0, 170)); im.paste(s.filter(ImageFilter.GaussianBlur(9)), (0, 0), s.filter(ImageFilter.GaussianBlur(9))); d.text((W/2, H/2), n, font=f, anchor='mm', fill='#fffdf4', stroke_width=20, stroke_fill=c)
        f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 88); d.text((72, 84), n, font=f2, anchor='mm', fill='#fffdf4', stroke_width=9, stroke_fill=c); d.text((W-72, H-88), n, font=f2, anchor='mm', fill='#fffdf4', stroke_width=9, stroke_fill=c); im.save(f'{t}/uno-{palo}.png')
    for n in ('bastos-11', 'copas-12', 'espadas-1', 'oros-12'): a = Image.open(RAIZ+f'baraja/{n}.webp').convert('RGBA'); f = Image.new('RGBA', a.size, '#fffaf0'); f.alpha_composite(a); f.convert('RGB').save(f'{t}/{n}.png')

def monta(n, lado):
    MUEVE.clear(); LUCES.clear(); nueva(); random.seed(2); mundo(1.15, '#4a4064', '#fff0d0'); s = C.scene
    luz('AREA', (-3.4, -5, 5), 430, '#fff0d6', 2.2); luz('AREA', (4.5, -3, 1.5), 170, '#a9bfff', 3); luz('AREA', (1, 4, 4), 280, '#ffc777', 2); luz('AREA', (0, -6, -3), 40, '#ffd9a0', 4); contra(); {**PIEZAS, **ADORNOS}[n](); C.view_layer.update()
    hornea(); dg = C.evaluated_depsgraph_get(); a0 = GIRO.get(n, -.2); R0 = Matrix.Rotation(a0, 4, 'Z'); inc = INCLINA.get(n, .24); U, V = [], []
    for o in C.collection.objects:
        if o.type == 'MESH':
            for i in range(0, len(o.data.vertices), max(1, len(o.data.vertices)//700)): p = R0 @ o.data.vertices[i].co; U.append(p.x); V.append(p.z*math.cos(inc)+p.y*math.sin(inc))
    k = 3.4*.86/max(max(U)-min(U), max(V)-min(V)); eje = D.objects.new('eje', None); C.collection.objects.link(eje); eje.scale = (k,)*3; eje.location = (-k*(max(U)+min(U))/2, 0, -k*(max(V)+min(V))/2/math.cos(inc)); eje.rotation_euler = (0, 0, a0)
    for o in C.collection.objects:
        if o.type == 'MESH': o.parent = eje
    C.view_layer.update(); acaba(eje, k)
    for m in D.materials:   # el grabado viaja con cada pieza, no se queda quieto cuando esta se mueve
        for q in (m.node_tree.nodes if m.node_tree else []):
            if q.type == 'TEX_COORD': q.object = None
    orto(3.4, lado, lado, (0, -10, 10*math.tan(inc)), (0, 0, 0)); s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'; s.view_settings.exposure = .3; s.cycles.adaptive_threshold = .05; s.render.use_persistent_data = True; s.cycles.transparent_max_bounces = 24; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
def fase(u):
    for L, f in MUEVE:
        m = f(u)
        for x in L: D.objects[x].matrix_local = m
    for z, f in LUCES: z.default_value = f(u)
def foto(r, muestras): C.scene.cycles.samples = muestras; C.scene.render.filepath = os.path.abspath(r); O.render.render(write_still=True)

if __name__ == '__main__':
    os.makedirs(ARG[0], exist_ok=True)
    if not os.path.exists(ARG[0]+'/tmp/oros-12.png'): cartas()
    for n in (PIEZAS if ARG[1:] == ['todas'] else ARG[1:]):
        t = time.time()
        try:
            if 'mira' in OP:
                monta(n, 300)
                for u in (0, .3, .55): fase(u); foto(f'{ARG[0]}/mira/{n}-{int(u*100):02d}.png', 8)
            elif 'accion' in OP:
                monta(n, 384); C.scene.cycles.max_bounces = 4
                for k in range(FOTOS): fase(k/FOTOS); foto(f'{ARG[0]}/accion/{n}/{k:02d}.png', 10)
            else: monta(n, 720); fase(0); foto(f'{ARG[0]}/{n}.png', 48)
            print('LISTO', n, round(time.time()-t, 1), 's', flush=True)
        except Exception:
            import traceback; print('FALLA', n); traceback.print_exc(limit=-3)
