# Los tres escenarios del vocabulario de la guía (en lugar del armario de cajones): comida = vaporera de bambú con tapa (蒸笼), ropa = perchero, casa = ventanas de celosía (花窗) y sus habitaciones.
# Uso: python scripts/guia-arte/escenarios.py SALIDA [pieza…] [--rapido] · luego: python scripts/guia-arte/publicar.py SALIDA
from escenas import *
from mathutils import Matrix

def bambu(a='#b9852f', b='#e9c274', rug=.42):
    m = M('bambu'); v = m.ruido(m.pos((5, 5, .6)), 3, 7, .5); c = m.rampa(v, [(.3, a), (.7, b)])
    return m.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.08, Roughness=rug, Coat_Weight=.35, Coat_Roughness=.2, Normal=m.bump(v, .2, .01))
def tubo(r0, r1, z0, z1, mat): return giro([(r0, z0), (r1, z0), (r1, z0+.02), (r1, z1-.02), (r1, z1), (r0, z1), (r0, z1-.02), (r0, z0+.02), (r0, z0)], mat)
def aro(z, r, mat, oro):
    tubo(r-.02, r+.05, z-.09, z+.09, mat)
    for a in (-90, 30, 150): x, y = (r+.06)*math.cos(R(a)), (r+.06)*math.sin(R(a)); o = caja(x, y, z, .3, .03, .2, laca('#8c0b1b', '#c21a2e', .16, .1), .02); o.rotation_euler = (0, 0, R(a+90)); q = bola(x*1.02, y*1.02, z, .045, oro)
CAM = R(24); ANCHO, ALTO = 3.0, 2.7
def vaporera(frente=False):
    escena(ANCHO, ALTO, CAM, (0, 0, .42), px=170); b = bambu(); osc = bambu('#8a5a1c', '#c08a3c'); oro = laton(.18)
    tubo(1.18, 1.26, -.42, .34, b); aro(-.3, 1.26, osc, oro); aro(.22, 1.26, osc, oro)
    if frente: C = bpy.context.scene.camera.data; C.clip_end = 30-.02   # solo lo que queda delante del centro: tapa el pie de la comida
    else:
        for k in range(17): x = -1.12+.14*k; l = 2*math.sqrt(max(.01, 1.18**2-x*x)); caja(x, 0, -.12, .11, l, .05, osc, .02)
        giro([(0, -.06), (.9, -.06), (1.0, -.02), (1.0, -.01), (.9, -.045), (0, -.045)], laca('#2f7a35', '#5fae4a', .4))   # hoja de loto
    saca('vaporera-frente' if frente else 'vaporera')
def tapa():
    # Tapa trenzada con su asa; delante, la tablilla de papel donde va el chino
    escena(ANCHO, ALTO, CAM, (0, 0, .42), px=170); b = bambu(); osc = bambu('#8a5a1c', '#c08a3c'); oro = laton(.18)
    tubo(1.24, 1.33, .3, .62, b); aro(.46, 1.33, osc, oro)
    giro([(0, .92), (.5, .89), (.95, .78), (1.26, .62), (1.26, .58), (0, .7)], b)
    m = bambu('#a5722a', '#f0cd84')
    for f in (0, math.pi/2):
        for k in range(-6, 7):
            u = k*.185; L = math.sqrt(max(0, 1.17**2-u*u)); ps = []
            for i in range(25): v = -L+2*L*i/24; r = math.hypot(u, v); z = .63+.31*(1-(r/1.27)**2)+.014*math.sin(v*17+(k % 2)*math.pi+(math.pi if f else 0)); x, y = (u, v) if not f else (v, u); ps.append((x, y, z))
            q = curva(ps, .045, m)
    curva([(-.34, 0, .9), (-.32, 0, 1.12), (-.2, 0, 1.25), (0, 0, 1.29), (.2, 0, 1.25), (.32, 0, 1.12), (.34, 0, .9)], .065, laca('#8c0b1b', '#c21a2e', .16, .12)); [bola(s*.34, 0, .94, .1, oro) for s in (-1, 1)]
    saca('vaporera-tapa')

def percha():
    # Percha de palo de rosa con su gancho de oro; de ella cuelga la prenda
    escena(2.4, 1.3, R(4), (0, 0, .1), px=170); oro = laton(.16); m = palo('#7a2a12', '#b8552a', .26)
    curva([(-1.0, 0, -.38, .7), (-.7, 0, -.2, 1), (-.3, 0, -.03, 1.15), (0, 0, .03, 1.25), (.3, 0, -.03, 1.15), (.7, 0, -.2, 1), (1.0, 0, -.38, .7)], .085, m)
    for s in (-1, 1): bola(s*1.0, 0, -.39, .095, oro); toro(s*.5, 0, -.115, .1, .02, oro, (0, R(90)-s*R(24), 0))
    cil(0, 0, .15, .07, .16, oro, 'Z', .02)
    curva([(0, 0, .15), (0, 0, .34), (.05, 0, .4), (.15, 0, .5), (.15, 0, .6), (.06, 0, .69), (-.06, 0, .69), (-.14, 0, .62)], .032, oro); saca('percha')
def barra():
    # La barra del perchero: laca, anillas de oro y cabezas de nube en las puntas (border-image: los extremos no se estiran)
    escena(12, 1.2, R(8), px=100); oro = laton(.16); m = laca('#7d0a18', '#bd1a30', .14, .12)
    cil(0, 0, 0, .15, 10.6, m, 'X', .01)
    for s in (-1, 1):
        cil(s*5.0, 0, 0, .21, .9, oro, 'X', .05); [toro(s*x, 0, 0, .21, .04, oro, (0, R(90), 0)) for x in (4.45, 4.62, 5.3)]
        voluta(s*5.55, -.05, .06, .36, s, oro, .17); ruyi(s*5.0, -.26, 0, .55, oro)
    saca('barra')
def etiqueta():
    # Etiqueta de laca con borde de oro y cordón
    escena(2.4, .86, 0, px=170); oro = laton(.2); caja(0, 0, 0, 2.3, .1, .76, oro, .1, 6); caja(0, -.05, 0, 2.2, .08, .66, liso('#fff0cf', .6, Emission_Color=srgb('#fff0cf'), Emission_Strength=.4), .08, 6); saca('etiqueta')

def celosia():
    # Hoja izquierda de una ventana de celosía: rombos y flor de ciruelo sobre papel encendido
    escena(1.5, 2.1, 0, px=170); m = laca('#7d0a18', '#b01528', .16, .1); oro = laton(.18); p = M('papel'); c = p.rampa(p.ruido(p.pos(), 1.6, 5), [(.3, '#ffc56a'), (.7, '#fff0c4')])
    caja(0, .06, 0, 1.4, .02, 2.0, p.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.75, Roughness=.8), 0)
    for s in (-1, 1): caja(s*.68, 0, 0, .14, .2, 2.1, m, .025); caja(0, 0, s*.98, 1.5, .2, .14, m, .025)
    caja(0, -.02, -.5, 1.24, .14, .09, m, .02); caja(0, -.02, -.74, 1.2, .1, .42, m, .03); ruyi(0, -.09, -.76, .8, oro)
    for k in range(-3, 4):
        for s in (-1, 1):
            a = [(x, .0, .24+s*(x-k*.36)) for x in (-.62, .62)]; u = [q for q in ((-.62 + 1.24*i/60, .24+s*(-.62+1.24*i/60-k*.36)) for i in range(61)) if -.44 < q[1] < .92]
            if len(u) > 1: curva([(u[0][0], 0, u[0][1]), (u[-1][0], 0, u[-1][1])], .03, m)
    toro(0, -.05, .24, .3, .045, oro)
    for k in range(5): t = R(90+72*k); bola(.145*math.cos(t), -.06, .24+.145*math.sin(t), .1, oro, (1, .5, 1))
    bola(0, -.11, .24, .065, laca('#0c5a3c', '#2aa078')); toro(.6, -.12, -.12, .08, .022, oro); saca('celosia')
def alero():
    # Tejado de teja verde con aleros que se levantan: corona la casa (border-image)
    escena(12.4, 2.6, R(14), (0, 0, .55), px=100); oro = laton(.18); t = laca('#0a4a38', '#17806a', .2, .12); m = laca('#7d0a18', '#b01528', .16, .1)
    def z(x, u): return .95*(1-u)**1.5+.5*(abs(x)/5.7)**6*u
    for k in range(58):
        x = -5.7+.2*k; curva([(x, -1.1*u, z(x, u)) for u in [i/14 for i in range(15)]], .105, t); bola(x, -1.12, z(x, 1), .1, oro if k % 2 else t, (1, .5, 1))
    vs = [(-5.8+11.6*i/60, -1.05*j/10, z(-5.8+11.6*i/60, j/10)-.05) for i in range(61) for j in range(11)]; me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], [(i*11+j, i*11+j+1, i*11+j+12, i*11+j+11) for i in range(60) for j in range(10)]); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); me.materials.append(t)
    curva([(-5.85+11.7*i/40, -.02, z(-5.85+11.7*i/40, 0)+.1) for i in range(41)], .13, t); caja(0, -.6, -.2, 11, .5, .3, m, .04); caja(0, -.87, -.18, 10.9, .04, .05, oro, .01)
    for s in (-1, 1): voluta(s*5.6, -.1, 1.3, .3, -s, oro, .18)
    bola(0, -.1, 1.28, .2, oro); toro(0, -.1, 1.28, .3, .05, oro); saca('alero')

# ---- habitaciones: un cuarto visto por la ventana, 4,4 × 3,3 y 3 de hondo ----
def cuarto(pared='#e8c58a', suelo='#8a4a22', noche=False):
    escena(4, 3, 0, px=130); s = bpy.context.scene; c = s.camera; c.data.type = 'PERSP'; c.data.lens = 47; c.location = (0, -6.6, .35); c.rotation_euler = (Vector((0, 1, -.12))-Vector(c.location)).to_track_quat('-Z', 'Y').to_euler(); s.render.film_transparent = False
    for l in list(s.objects):
        if l.type == 'LIGHT': bpy.data.objects.remove(l)
    def foco(loc, tam, w, col, mira):
        l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = w; l.color = col; q = bpy.data.objects.new('l', l); s.collection.objects.link(q); q.location = loc; q.rotation_euler = (Vector(mira)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    foco((-1.6, -4.5, 2.6), 1.6, 210, (1, .92, .78), (.3, 1, -.8)); foco((0, .4, 1.55), 1.6, 46, (1, .84, .58), (0, .4, -1)); foco((2, -3.6, .4), 1, 40, (.8, .9, 1), (0, 1, -.6))
    p = M('pared'); v = p.ruido(p.pos(), 1.4, 6); p = p.fin(Base_Color=srgb(pared), Roughness=.85, Normal=p.bump(v, .1, .01))
    caja(0, 1.6, 0, 4.6, .1, 3.4, p, 0); [caja(k*2.25, 0, 0, .1, 3.4, 3.4, p, 0) for k in (-1, 1)]; caja(0, 0, 1.68, 4.6, 3.4, .1, liso('#f6e7c8', .8), 0)
    f = palo(suelo, '#c98a50', .28)
    for k in range(9): caja(-2.0+.5*k, 0, -1.62, .485, 3.4, .1, f, .012)
    m = laca('#7d0a18', '#a81226', .2, .05); caja(0, 1.52, -1.5, 4.5, .06, .16, m, .02); caja(0, 1.5, 1.5, 4.5, .12, .16, m, .02); [caja(k*2.12, 1.46, 0, .16, .16, 3.3, m, .03) for k in (-1, 1)]
Z0 = -1.57
def tela(h, r=.8): m = M('tela'); v = m.ruido(m.pos(), 40, 3); return m.fin(Base_Color=srgb(h), Roughness=r, Sheen_Weight=.3, Normal=m.bump(v, .12, .01))
def ventana(x, z, w=.95, h=1.0):
    caja(x, 1.55, z, w, .06, h, liso('#bfe6ff', .3, Emission_Color=srgb('#cfeeff'), Emission_Strength=1.1), 0); [placa_plana([(x-w/2+w*k/20, z-h/2+(h*(a+b*math.sin(k*c_+d)) if 0 <= k <= 20 else 0)) for k in range(21)]+[(x+w/2, z-h/2), (x-w/2, z-h/2)], .03, liso(q, .8), y, 0) for a, b, c_, d, q, y in ((.42, .1, .3, 1, '#9ccfc0', 1.515), (.24, .07, .42, 3, '#3f9a5c', 1.495))]; m = laca('#7d0a18', '#b01528', .2, .06)
    for s in (-1, 1): caja(x+s*w/2, 1.46, z, .07, .1, h+.07, m, .01); caja(x, 1.46, z+s*h/2, w+.07, .1, .07, m, .01)
    caja(x, 1.46, z, .04, .06, h, m, .005); caja(x, 1.46, z, w, .06, .04, m, .005)
def planta(x, y, e=1.):
    giro([(0, 0), (.15, 0), (.24, .2), (.2, .38), (.22, .42), (.18, .42), (0, .36)], laca('#1d4a94', '#5b86cc', .1, .1), (x, y, Z0), 32); r = random.Random(4); v = liso('#2f9a48', .5)
    for k in range(11): a = r.uniform(0, 6.28); l = r.uniform(.4, .8)*e; o = bola(x+math.cos(a)*l*.35, y+math.sin(a)*l*.3, Z0+.42+l*.55, l*.5, v, (.18, .5, 1)); o.rotation_euler = (math.sin(a)*-.5, math.cos(a)*.6, a)
def lampara(x, y, z):
    cil(x, y, (z+1.6)/2+.1, .012, 1.6-z, laton(.2), 'Z'); bola(x, y, z, .26, liso('#ff5a3c', .5, Emission_Color=srgb('#ff7a3a'), Emission_Strength=1.6), (1, 1, .82)); [cil(x, y, z+s*.21, .12, .05, laton(.18), 'Z', .01) for s in (-1, 1)]; cil(x, y, z-.36, .03, .22, liso('#c8102e', .6), 'Z')
def cuadro_(x, z, w=.8, h=.6):
    caja(x, 1.52, z, w, .06, h, laton(.2), .02); caja(x, 1.48, z, w-.12, .04, h-.12, liso('#cfe8d8', .7), 0); bola(x, 1.46, z-.02, .09, liso('#e8503a', .6), (1, .2, 1)); [bola(x+a, 1.46, z-h*.3, b, liso('#3f8f6a', .8), (1.6, .1, 1)) for a, b in ((-.16, .13), (.15, .17))]
def pata(xs, ys, h, m, r=.04, z=Z0): [cil(x, y, z+h/2, r, h, m, 'Z', .01) for x in xs for y in ys]
def cojin(x, y, z, h, a=0): o = caja(x, y, z, .36, .16, .36, tela(h), .08, 5); o.rotation_euler = (-.25, a, 0); return o
def silla_(x, y, giro_=0, h='#c21a2e'):
    n0 = set(bpy.data.objects); m = palo('#7a2a12', '#b0562a', .3); pata((-.2, .2), (-.18, .18), .5, m, .035); caja(0, 0, Z0+.53, .52, .48, .07, tela(h), .03); [cil(s*.2, .2, Z0+.85, .03, .6, m, 'Z', .01) for s in (-1, 1)]; caja(0, .2, Z0+1.05, .5, .05, .2, m, .03)
    bpy.context.view_layer.update(); MM = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(giro_, 4, 'Z')
    for o in set(bpy.data.objects)-n0: o.matrix_world = MM @ o.matrix_world

def c_vacio():
    # sala de muestra: detrás de cada mueble
    cuarto('#f2d9a8', '#8a4a22'); caja(0, .3, Z0+.03, 3.0, 1.9, .05, liso('#a01c28', .9), .02); caja(0, .3, Z0+.045, 2.7, 1.62, .05, liso('#c23240', .9), .02); saca('cuarto-vacio')
def c_salon():
    cuarto('#eec98a'); r = tela('#1f7a78'); osc = tela('#176260')
    caja(-.35, .85, Z0+.3, 2.3, .85, .34, r, .1, 5); caja(-.35, 1.2, Z0+.72, 2.3, .26, .75, r, .12, 5); [caja(-.35+s*1.12, .82, Z0+.46, .26, .9, .6, r, .11, 5) for s in (-1, 1)]; [caja(-.35+s*.5, .74, Z0+.52, .98, .72, .16, osc, .07, 5) for s in (-1, 1)]
    cojin(-1.05, .85, Z0+.78, '#f0a92c', .2); cojin(.32, .85, Z0+.78, '#d23a2e', -.2)
    caja(0, -.3, Z0+.02, 2.7, 1.5, .03, tela('#b01c2c'), .01); caja(0, -.3, Z0+.03, 2.4, 1.2, .03, tela('#e8b455'), .01); caja(0, -.3, Z0+.04, 2.2, 1.0, .03, tela('#b01c2c'), .01)
    m = palo('#7a2a12', '#b0562a', .25); caja(-.1, -.35, Z0+.42, 1.25, .62, .07, m, .03); pata((-.62, .42), (-.58, -.12), .4, m); giro([(0, 0), (.1, 0), (.14, .08), (.12, .16), (0, .14)], laca('#1d4a94', '#5b86cc', .1, .1), (-.35, -.35, Z0+.46), 32); [bola(.15+dx, -.35, Z0+.53, .08, laca('#e06010', '#f79a2a', .4)) for dx in (0, .15)]
    ventana(1.35, .35); cuadro_(-.4, .55, 1.1, .7); planta(1.75, .95, 1.2); lampara(-1.55, .2, .75); saca('cuarto-salon')
def c_cocina():
    cuarto('#bfe0d2', '#9a5a2c'); m = laca('#0a5a50', '#1c8a78', .2, .08); oro = laton(.2); en = liso('#fff4dc', .25)
    caja(-.3, 1.15, Z0+.42, 3.7, .75, .84, m, .03); caja(-.3, 1.12, Z0+.88, 3.8, .84, .09, en, .02)
    for k in range(5):
        x = -1.75+.72*k
        if k != 2: caja(x, .76, Z0+.44, .62, .04, .66, laca('#0c6a5c', '#23998a', .2, .08), .03); bola(x+.2, .72, Z0+.6, .035, oro)
    caja(-.31, .75, Z0+.42, .68, .05, .7, liso('#2a2a30', .2), .03); caja(-.31, .71, Z0+.38, .5, .04, .34, liso('#ff9a3a', .3, Emission_Color=srgb('#ff8a2a'), Emission_Strength=1.2), .03); cil(-.31, .68, Z0+.66, .025, .5, oro, 'X')
    caja(-.31, 1.1, Z0+.94, .7, .6, .03, liso('#202024', .15), .02); giro([(0, 0), (.2, 0), (.26, .06), (.27, .3), (.24, .3), (0, .26)], laca('#b0121f', '#d8303a', .1, .1), (-.42, 1.05, Z0+.96), 40); [curva([(-.42+s*.27, 1.05, Z0+1.18), (-.42+s*.38, 1.05, Z0+1.2)], .03, oro) for s in (-1, 1)]; bola(-.42, 1.05, Z0+1.28, .05, oro)
    ventana(.75, .35, 1.0, .85); caja(-1.35, 1.35, .75, 1.3, .4, .6, m, .03); [caja(-1.35+s*.32, 1.13, .75, .58, .03, .5, laca('#0c6a5c', '#23998a', .2, .08), .03) for s in (-1, 1)]
    caja(-.31, 1.3, .8, .7, .5, .22, oro, .05); caja(-.31, 1.42, 1.2, .3, .3, .7, oro, .03)
    caja(1.85, 1.05, Z0+1.05, .72, .85, 2.1, liso('#e8f0ee', .18), .08, 5); caja(1.85, .61, Z0+1.35, .7, .02, .02, liso('#8a9a98', .4), 0); [cil(1.58, .56, Z0+z, .025, .42, oro, 'Z') for z in (1.65, 1.05)]
    caja(.1, -.6, Z0+.55, 1.5, .7, .08, palo('#8a4a1c', '#c98440', .3), .03); pata((-.55, .75), (-.85, -.35), .52, palo('#7a2a12', '#a8501f')); [bola(-.2+dx, -.6+dy, Z0+.68, .1, laca('#c01818', '#ee3a2a', .15, .1)) for dx, dy in ((0, 0), (.2, .05), (.1, -.12))]; bola(.5, -.6, Z0+.66, .13, liso('#4fa83a', .5), (1.3, 1, .8)); saca('cuarto-cocina')
def c_dormitorio():
    cuarto('#c9b8e6', '#8a4a22'); m = palo('#6a2210', '#a04a22', .26); b = tela('#fdf4e4'); r = tela('#b5182c'); oro = laton(.2)
    caja(0, 1.45, Z0+.75, 2.2, .1, 1.3, m, .06); caja(0, 1.38, Z0+.95, 1.9, .06, .7, laca('#7d0a18', '#b01528', .16, .08), .05); toro(0, 1.32, Z0+1.0, .2, .03, oro); ruyi(0, 1.32, Z0+.96, .5, oro)
    caja(0, .3, Z0+.28, 2.1, 2.3, .3, m, .05); caja(0, .3, Z0+.52, 2.0, 2.2, .28, b, .1, 5); caja(0, -.1, Z0+.6, 2.12, 1.5, .24, r, .1, 5); caja(0, .62, Z0+.66, 2.12, .32, .2, tela('#f0b844'), .08, 5)
    for s in (-1, 1): o = caja(s*.48, 1.0, Z0+.78, .8, .42, .22, b, .1, 6); o.rotation_euler = (.35, 0, 0)
    for s in (-1, 1): caja(s*1.62, 1.2, Z0+.3, .5, .5, .58, m, .03); bola(s*1.62, .92, Z0+.36, .035, oro)
    cil(1.62, 1.2, Z0+.72, .05, .26, oro, 'Z'); giro([(.2, 0), (.12, .26), (.1, .26), (.18, 0)], liso('#ffe2a0', .7, Emission_Color=srgb('#ffca70'), Emission_Strength=2.2), (1.62, 1.2, Z0+.84), 32); caja(-1.62, 1.15, Z0+.64, .3, .22, .07, laca('#1d4a94', '#3b66ac', .3), .01)
    ventana(-1.4, .4, .9, 1.0); cuadro_(.3, .75, .9, .55); caja(0, -1.2, Z0+.02, 2.2, .7, .03, tela('#e8a83a'), .01); saca('cuarto-dormitorio')
def c_bano():
    cuarto('#8fd0dc', '#7aa8b0'); w = liso('#fbfdfb', .1, Coat_Weight=1); oro = laton(.16); az = liso('#e2f4f4', .15, Coat_Weight=.8)
    for i in range(12):
        for j in range(4): caja(-2.05+.373*i, 1.53, Z0+.2+.36*j, .355, .04, .34, az if (i+j) % 2 else liso('#49aabb', .12, Coat_Weight=.8), .01)
    caja(-.75, .75, Z0+.34, 2.1, .95, .62, w, .22, 8); caja(-.75, .75, Z0+.63, 1.82, .7, .1, liso('#b8ecf4', .08), .16, 6); r = random.Random(2); s = liso('#ffffff', .3, Subsurface_Weight=.3)
    for _ in range(38): bola(-.75+r.uniform(-.8, .8), .75+r.uniform(-.28, .28), Z0+.69+r.uniform(0, .1), r.uniform(.06, .15), s)
    curva([(-1.55, 1.3, Z0+.6), (-1.55, 1.3, Z0+1.0), (-1.5, 1.2, Z0+1.1), (-1.4, 1.05, Z0+1.08), (-1.38, 1.0, Z0+.98)], .04, oro); bola(-.35, .5, Z0+.8, .1, liso('#ffcf2a', .3)); bola(-.35, .46, Z0+.93, .07, liso('#ffcf2a', .3)); bola(-.35, .38, Z0+.92, .025, liso('#f0701a', .3))
    caja(1.2, 1.2, Z0+.75, .95, .55, .16, w, .07, 6); cil(1.2, 1.25, Z0+.35, .13, .7, w, 'Z', .03); curva([(1.2, 1.4, Z0+.8), (1.2, 1.4, Z0+1.02), (1.2, 1.25, Z0+1.06), (1.2, 1.18, Z0+1.0)], .032, oro)
    toro(1.2, 1.46, .35, .42, .045, oro); cil(1.2, 1.48, .35, .4, .03, liso('#d8f0f6', .03, Metallic=.6), 'Y')
    cil(1.98, .5, Z0+1.35, .025, .9, oro, 'Y'); caja(1.98, .5, Z0+1.05, .06, .6, .62, tela('#f0a92c'), .03); caja(-.6, -.55, Z0+.02, 1.4, .7, .05, tela('#f7f0dc'), .02); ventana(-1.0, .7, 1.1, .7); planta(1.8, -.1, .8); saca('cuarto-bano')
def c_comedor():
    cuarto('#e6a45e', '#7a3a1a'); m = palo('#6a2210', '#a5522a', .22); oro = laton(.2); p = liso('#fbf6ec', .12, Coat_Weight=1)
    cil(0, .15, Z0+.82, 1.12, .09, m, 'Z', .03); cil(0, .15, Z0+.42, .16, .8, m, 'Z', .03); cil(0, .15, Z0+.05, .5, .08, m, 'Z', .03); cil(0, .15, Z0+.9, .5, .05, laca('#7d0a18', '#b01528', .14, .1), 'Z', .02); toro(0, .15, Z0+.92, .5, .02, oro, (0, 0, 0))
    silla_(-1.45, .1, R(90)); silla_(1.45, .1, R(-90)); silla_(-.6, 1.25, 0); silla_(.6, 1.25, 0)
    for a in (-155, -90, -25, 60, 120): x, y = .82*math.cos(R(a)), .15+.8*math.sin(R(a)); giro([(0, 0), (.1, 0), (.19, .03), (.17, .035), (0, .015)], p, (x, y, Z0+.87), 32)
    giro([(0, 0), (.13, 0), (.24, .17), (.22, .17), (0, .1)], laca('#1d4a94', '#5b86cc', .1, .1), (-.18, .1, Z0+.93), 36); bola(-.18, .1, Z0+1.06, .17, liso('#fff8e8', .6), (1, 1, .5)); giro([(0, 0), (.24, 0), (.3, .04), (.28, .045), (0, .02)], p, (.24, .2, Z0+.93), 36); bola(.24, .2, Z0+1.02, .16, laca('#b04a12', '#e2852a', .2), (1.4, .8, .65)); [bola(.24+dx, .02, Z0+.98, .05, liso('#3f9a3a', .5)) for dx in (-.15, 0, .15)]
    lampara(0, .15, .72); ventana(-1.35, .5, .95, .9); cuadro_(1.3, .55, .95, .75); saca('cuarto-comedor')
def c_estudio():
    cuarto('#b9cf9a', '#7a3a1a'); m = palo('#5a1c0c', '#984520', .24); oro = laton(.2); r = random.Random(7)
    caja(-1.35, 1.4, Z0+1.35, 1.5, .35, 2.7, m, .03)
    for j in range(5):
        caja(-1.35, 1.25, Z0+.38+.5*j, 1.36, .14, .44, liso('#2a0e08', .7), 0); x = -1.98
        while x < -.78:
            w = r.uniform(.07, .13); h = r.uniform(.28, .4); caja(x+w/2, 1.16, Z0+.17+.5*j+h/2, w*.92, .2, h, liso(r.choice(['#c21a2e', '#1f7a78', '#f0a92c', '#2f5fa8', '#efe2c4', '#6a3a8a']), .5), .01); x += w
    caja(.75, .75, Z0+.86, 2.0, .85, .08, m, .03); caja(1.45, .8, Z0+.42, .5, .75, .8, m, .03); [bola(1.45, .4, Z0+z, .035, oro) for z in (.25, .6)]; pata((-.15,), (.42, 1.1), .82, m)
    caja(.7, .95, Z0+1.18, .8, .04, .5, liso('#26262c', .3), .03); caja(.7, .92, Z0+1.18, .72, .02, .42, liso('#8fd8ff', .3, Emission_Color=srgb('#7ac8ff'), Emission_Strength=1.3), .01); caja(.7, .65, Z0+.92, .8, .4, .03, liso('#c8c8d0', .3), .01)
    cil(1.5, .95, Z0+.93, .13, .04, oro, 'Z'); curva([(1.5, .95, Z0+.93), (1.56, .95, Z0+1.3), (1.35, .85, Z0+1.5)], .025, oro); o = giro([(.2, 0), (.08, .2), (.06, .2), (.18, 0)], laca('#0c6a4a', '#23a078', .2, .2), (1.3, .82, Z0+1.36), 32); bola(1.3, .82, Z0+1.4, .08, emite('#ffe0a0', 6))
    silla_(.65, -.25, R(180), '#1f7a78'); ventana(1.1, .75, 1.3, .8); caja(.3, -.3, Z0+.02, 2.3, 1.4, .03, tela('#b01c2c'), .01); planta(-.45, 1.25, .8); saca('cuarto-estudio')

def fuera(cielo='#8fd0f4', suelo=None):
    # sin techo ni pared del fondo: cielo, montes y suelo al aire libre
    cuarto('#e8c58a', '#a8612e'); s = bpy.context.scene
    for o in list(s.objects):
        if o.type == 'MESH' and (o.location.y > 1.4 or o.location.z > 1.6 or (suelo and o.location.z < -1.55) or abs(o.location.x) > 2.2): bpy.data.objects.remove(o)
    caja(0, 4, 0, 14, .1, 9, liso(cielo, .9, Emission_Color=srgb(cielo), Emission_Strength=.75), 0); caja(0, 1, 5, 9, 9, .1, liso('#ffffff', .9, Emission_Color=srgb('#dff2ff'), Emission_Strength=.35), 0)
    for x, z, r, c in ((-2.4, -1.3, 1.5, '#8fc4b4'), (.6, -1.5, 1.7, '#9fd0c0'), (2.9, -1.4, 1.6, '#7ab8a6'), (-.8, -1.9, 1.4, '#4fa06a'), (2.0, -2.0, 1.5, '#469660')): bola(x, 3.7 if r > 1.45 else 3.4, z, r, liso(c, .9), (1.25, .1, .9))
    for x, z in ((-1.5, 1.15), (1.6, 1.35)): [bola(x+dx, 3.3, z+dz, r, liso('#ffffff', .9, Emission_Color=srgb('#ffffff'), Emission_Strength=.5), (1.3, .3, .8)) for dx, dz, r in ((0, 0, .26), (.3, -.03, .2), (-.3, -.04, .19))]
    if suelo: caja(0, 1, -1.62, 9, 6, .1, suelo(), 0)
def flor(x, y, z, h, c): cil(x, y, z+h/2, .018, h, liso('#2f8a3a', .6), 'Z', 0); [bola(x+.07*math.cos(t), y-.02, z+h+.07*math.sin(t), .055, liso(c, .5), (1, .5, 1)) for t in [2*math.pi*k/6 for k in range(6)]]; bola(x, y-.05, z+h, .045, liso('#ffd23a', .5))
def caja_carton(x, y, z, a, h, g=0): o = caja(x, y, z+h/2, a, a*.8, h, liso('#c08a50', .85), .015); o.rotation_euler = (0, 0, g); q = caja(x, y, z+h/2, .09, a*.81, h*1.005, liso('#e8cf9a', .6), 0); q.rotation_euler = (0, 0, g)
def puerta_(x, z=0, w=.95, h=2.1, c=('#0a5a50', '#1c8a78'), y=1.5): caja(x, y, Z0+h/2, w+.16, .08, h+.1, laca('#7d0a18', '#b01528', .2, .06), .02); caja(x, y-.05, Z0+h/2, w, .06, h, laca(*c, .2, .1), .02); [caja(x, y-.09, Z0+h*k, w*.7, .03, h*.34, laca(*c, .16, .2), .03) for k in (.28, .7)]; bola(x+w*.38, y-.12, Z0+h*.48, .05, laton(.18))

def c_terraza():
    fuera(); m = laca('#7d0a18', '#b81a2c', .2, .1); oro = laton(.2)
    caja(0, 1.3, Z0+1.02, 4.8, .14, .12, m, .03); caja(0, 1.3, Z0+.1, 4.8, .12, .1, m, .02); [caja(-2.2+.244*k, 1.3, Z0+.56, .06, .06, .86, m, .01) for k in range(19)]; [bola(x, 1.3, Z0+1.16, .1, oro) for x in (-2.0, 0, 2.0)]
    w = palo('#8a4a1c', '#c98440', .3); cil(.2, .1, Z0+.72, .55, .06, w, 'Z', .02); cil(.2, .1, Z0+.35, .05, .7, w, 'Z'); cil(.2, .1, Z0+.03, .3, .05, w, 'Z', .01); silla_(-.75, .15, R(75), '#f0a92c'); silla_(1.15, .15, R(-75), '#f0a92c'); [giro([(0, 0), (.06, 0), (.09, .1), (.08, .1), (0, .06)], laca('#1d4a94', '#5b86cc', .1, .1), (.2+dx, .02, Z0+.75), 24) for dx in (-.2, .2)]
    cil(.2, .1, Z0+1.45, .03, 1.5, oro, 'Z'); giro([(1.25, 0), (.85, .26), (.4, .44), (0, .54), (0, .5), (.4, .4), (.85, .22)], laca('#c2182c', '#e8384a', .5, .15), (.2, .1, Z0+1.95), 8); planta(-1.75, .7, 1.1); planta(1.9, .7, 1.0); saca('cuarto-terraza')
def cesped(): p = M('cesped'); v = p.ruido(p.pos(), 14, 6); return p.fin(Base_Color=p.rampa(v, [(.35, '#58b84a'), (.65, '#a4e06a')]), Roughness=.9, Normal=p.bump(v, .6, .05))
def c_jardin():
    fuera('#8fd0f4', cesped); r = random.Random(6)
    for k in range(7): o = cil(-.1+.12*math.sin(k*1.1), -1.2+.42*k, Z0+.05, .24-.012*k, .06, liso('#efe8d8', .8, Emission_Color=srgb('#efe8d8'), Emission_Strength=.15), 'Z', .02); o.scale = (1.25, .8, 1)
    cil(1.35, 1.2, Z0+.6, .13, 1.2, palo('#5a3018', '#8a5230', .7), 'Z', .02); [bola(1.35+dx, 1.2+dy, Z0+1.5+dz, q, liso(c, .7)) for dx, dy, dz, q, c in ((0, 0, .1, .55, '#f29ab8'), (-.45, -.1, -.12, .4, '#f7b4cb'), (.45, .05, -.08, .42, '#ee86aa'), (.1, -.3, .35, .4, '#fbc8d8'))]
    [caja(-2.3+.3*k, 1.75, Z0+.32, .2, .05, .66, liso('#fff6e4', .5), .02) for k in range(16)]; [caja(0, 1.8, Z0+z, 4.8, .04, .08, liso('#fff6e4', .5), .01) for z in (.2, .5)]
    for k in range(20): s = -1 if k % 2 else 1; flor(s*r.uniform(.75, 1.9), r.uniform(-.7, 1.3), Z0, r.uniform(.22, .45), r.choice(['#e8304a', '#ffb52e', '#a04ad0', '#ff7aa0', '#ffffff']))
    giro([(0, 0), (.42, 0), (.46, .1), (.16, .16), (.13, .5), (.5, .62), (.55, .74), (.48, .74), (.4, .66), (0, .64)], liso('#e8e2d2', .5), (-1.2, .9, Z0), 48); cil(-1.2, .9, Z0+.69, .45, .03, liso('#7ad4f0', .05, Emission_Color=srgb('#7ad4f0'), Emission_Strength=.3), 'Z', 0); [curva([(-1.2+.3*t*math.cos(a), .9+.3*t*math.sin(a), Z0+.7+1.1*t*(1.25-t)) for t in [i/12 for i in range(13)]], .022, liso('#dff6ff', .1, Emission_Color=srgb('#dff6ff'), Emission_Strength=.5)) for a in [2*math.pi*k/8 for k in range(8)]]; saca('cuarto-jardin')
def c_garaje():
    cuarto('#c4cdd4', '#6a6e74'); g = liso('#e8edf0', .35); oro = laton(.2)
    caja(-.1, 1.48, Z0+1.15, 3.1, .08, 2.3, liso('#8a949c', .4), .02); [caja(-.1, 1.42, Z0+.22+.36*k, 3.0, .06, .33, g, .03) for k in range(6)]
    r = liso('#d0142c', .1, Coat_Weight=1); v = liso('#bfe6f6', .05, Coat_Weight=1); n = liso('#17171c', .6); cr = liso('#d8dce0', .15, Metallic=.9)
    caja(-.1, .15, Z0+.52, 1.75, 2.1, .5, r, .2, 8); caja(-.1, .4, Z0+.95, 1.42, 1.25, .5, r, .2, 8); o = caja(-.1, -.2, Z0+.97, 1.22, .08, .36, v, .05); o.rotation_euler = (-.3, 0, 0); caja(-.1, -.93, Z0+.36, 1.8, .12, .14, cr, .05); caja(-.1, -.92, Z0+.56, .7, .06, .14, n, .03)
    for s in (-1, 1): cil(-.1+s*.66, -.9, Z0+.6, .15, .1, liso('#fff8d8', .1, Emission_Color=srgb('#fff2c0'), Emission_Strength=1.6), 'Y', .03); cil(-.1+s*.82, -.45, Z0+.26, .27, .24, n, 'X', .06); cil(-.1+s*.95, -.45, Z0+.26, .15, .03, cr, 'X', .01); bola(-.1+s*.95, -.15, Z0+.88, .1, r, (1, .5, .8))
    w = palo('#6a3a1c', '#a5683a', .4); [caja(1.95, .9, Z0+z, .5, .9, .05, w, .01) for z in (.7, 1.25, 1.8)]; [caja(1.95+dx, .8, Z0+z+.13, .16, .2, .2, liso(c, .5), .02) for dx, z, c in ((-.12, .72, '#2f6fc0'), (.12, .72, '#f0a92c'), (0, 1.27, '#2f9a48'), (-.1, 1.82, '#c21a2e'), (.12, 1.82, '#6a3a8a'))]; cil(-1.95, .6, Z0+.27, .27, .16, n, 'X', .06); cil(-1.95, .6, Z0+.27, .13, .18, cr, 'X', .01); cil(-1.95, .6, Z0+.68, .27, .16, n, 'X', .06); saca('cuarto-garaje')
def c_sotano():
    cuarto('#8f8478', '#5a5048'); p = [liso(c, .9) for c in ('#8a7e70', '#a09484', '#766a5e')]; r = random.Random(3)
    for j in range(8): [caja(-2.3+.6*i+(.3 if j % 2 else 0), 1.52, -1.45+.4*j, .57, .06, .37, r.choice(p), .04) for i in range(9)]
    w = palo('#5a2c14', '#96562c', .4); oro = laton(.2)
    for k in range(7): caja(-1.55+.0*k, 1.2-.0*k-.3*k+.2, Z0+1.75-.25*k, .95, .32, .07, w, .015)
    for s in (-1, 1): o = caja(-1.55+s*.5, .45, Z0+1.0, .07, 2.4, .16, w, .01); o.rotation_euler = (R(40), 0, 0)
    for x, z in ((.35, .4), (1.15, .4), (.75, 1.08)): cil(x, .95, Z0+z, .38, .95, w, 'Y', .04); [toro(x, y, Z0+z, .385, .03, liso('#4a4a50', .4, Metallic=.7)) for y in (.5, .72, 1.2)]; cil(x, .46, Z0+z, .33, .03, palo('#7a4420', '#b87842', .4), 'Y', .01); cil(x, .4, Z0+z-.16, .04, .1, oro, 'Y')
    for j in range(3): caja(1.85, .5, Z0+.3+.5*j, .5, 1.0, .05, w, .01); [cil(1.7, .15+.2*k, Z0+.42+.5*j, .07, .34, liso(['#1f5a34', '#5a1420'][k % 2], .1, Coat_Weight=1), 'X', .02) for k in range(5)]
    cil(-.3, .2, 1.2, .012, .8, liso('#222222', .5), 'Z'); bola(-.3, .2, .75, .13, emite('#ffd890', 9)); lz = bpy.data.lights.new('p', 'POINT'); lz.energy = 45; lz.color = (1, .8, .5); q = bpy.data.objects.new('p', lz); bpy.context.scene.collection.objects.link(q); q.location = (-.3, 0, .6); saca('cuarto-sotano')
def c_trastero():
    cuarto('#d8c8a8', '#7a5a3a'); w = palo('#6a3a1c', '#a5683a', .4); oro = laton(.2)
    for z in (.75, 1.45, 2.15): caja(-1.0, 1.25, Z0+z, 2.2, .5, .06, w, .01)
    [caja(x, 1.25, Z0+1.1, .07, .5, 2.2, w, .01) for x in (-2.08, .08)]
    [caja_carton(x, 1.2, Z0+z, a, h) for x, z, a, h in ((-1.7, .78, .5, .42), (-1.1, .78, .55, .5), (-.4, 1.48, .55, .42), (-1.75, 2.18, .5, .36))]; caja(-.35, 1.2, Z0+.93, .5, .4, .3, laca('#1d4a94', '#3b66ac', .3), .06); bola(-1.2, 1.15, Z0+1.72, .23, liso('#f0702a', .5)); cil(-1.75, 1.15, Z0+1.62, .16, .28, liso('#2f9a78', .3), 'Z', .03); [caja(-.9+.1*k, 1.15, Z0+2.35, .08, .28, .34, liso(c, .5), .01) for k, c in enumerate(('#c21a2e', '#f0a92c', '#2f5fa8', '#6a3a8a'))]
    caja_carton(.75, .7, Z0, .8, .62, .1); caja_carton(.8, .75, Z0+.62, .6, .45, -.15); caja_carton(1.65, .85, Z0, .7, .8, -.1)
    o = cil(1.85, .3, Z0+.95, .03, 1.9, w, 'Z'); o.rotation_euler = (.12, .12, 0); [curva([(1.72+.03*k, .2, Z0+.3), (1.62+.05*k, .1, Z0+.02)], .02, liso('#e8b840', .7)) for k in range(6)]
    t = liso('#c21a2e', .2, Coat_Weight=1); [toro(-1.35+dx, -.15, Z0+.36, .33, .04, liso('#1a1a1e', .6)) for dx in (0, 1.05)]; [curva([a, b], .035, t) for a, b in (((-1.35, -.15, Z0+.36), (-.95, -.15, Z0+.82)), ((-.95, -.15, Z0+.82), (-.38, -.15, Z0+.86)), ((-.38, -.15, Z0+.86), (-.8, -.15, Z0+.36)), ((-.8, -.15, Z0+.36), (-1.35, -.15, Z0+.36)), ((-.8, -.15, Z0+.36), (-1.0, -.15, Z0+.95)), ((-.3, -.15, Z0+.36), (-.42, -.15, Z0+1.05)))]; bola(-1.02, -.15, Z0+.98, .12, liso('#222226', .5), (1.4, .7, .4)); curva([(-.42, -.35, Z0+1.05), (-.42, .05, Z0+1.05)], .03, oro); saca('cuarto-trastero')
def c_recibidor():
    cuarto('#f0d08a', '#8a4a22'); m = palo('#6a2210', '#a04a22', .26); oro = laton(.2); puerta_(-1.1, 0, 1.15, 2.35, ('#8d0f1e', '#c8263a')); toro(-1.1, 1.36, Z0+1.55, .2, .035, oro); caja(-1.1, .55, Z0+.03, 1.2, .7, .05, tela('#1f7a58'), .02)
    caja(.75, 1.2, Z0+.82, 1.25, .45, .08, m, .03); pata((.22, 1.28), (1.05, 1.38), .8, m, .045); toro(.75, 1.48, .45, .4, .06, oro); cil(.75, 1.5, .45, .38, .03, liso('#dff2f8', .03, Metallic=.6), 'Y'); giro([(0, 0), (.09, 0), (.15, .16), (.06, .32), (.08, .36), (0, .34)], laca('#1d4a94', '#5b86cc', .1, .1), (.42, 1.15, Z0+.86), 32); [flor(.42+dx, 1.12, Z0+1.1, h, c) for dx, h, c in ((-.1, .3, '#e8304a'), (.02, .4, '#ffb52e'), (.12, .28, '#ff7aa0'))]; toro(1.05, 1.05, Z0+.9, .07, .015, oro, (0, 0, 0)); caja(1.2, 1.05, Z0+.88, .16, .04, .02, oro, .005)
    cil(1.8, .8, Z0+.95, .045, 1.9, m, 'Z'); giro([(0, 0), (.3, 0), (.3, .05), (0, .08)], m, (1.8, .8, Z0), 32); [curva([(1.8, .8, Z0+1.65), (1.8+s*.22, .7, Z0+1.78)], .03, oro) for s in (-1, 1)]; caja(1.6, .68, Z0+1.25, .4, .2, .9, tela('#2f5fa8'), .12, 5); bola(2.0, .66, Z0+1.8, .18, tela('#c98a3a'), (1.1, 1, .6)); [caja(x, .75, Z0+.06, .16, .36, .12, liso('#5a2c14', .3), .05) for x in (-.25, -.03)]; saca('cuarto-recibidor')
def c_pasillo():
    cuarto('#ecc99a', '#8a4a22'); s = bpy.context.scene; s.camera.location = (0, -5.2, .15); caja(0, -.1, Z0+.02, 1.5, 3.2, .03, tela('#b01c2c'), .01); caja(0, -.1, Z0+.03, 1.2, 3.2, .03, tela('#d8a040'), 0); caja(0, -.1, Z0+.04, 1.05, 3.2, .03, tela('#b01c2c'), 0)
    n0 = set(bpy.data.objects); puerta_(0, 0, 1.2, 2.4)
    for lado in (-1, 1):
        for y, c in ((-.65, ('#8d0f1e', '#c8263a')), (.75, ('#1d4a94', '#3b66ac'))):
            n1 = set(bpy.data.objects); puerta_(0, 0, .95, 2.2, c, 0); bpy.context.view_layer.update(); MM = Matrix.Translation((lado*2.14, y, 0)) @ Matrix.Rotation(R(-90*lado), 4, 'Z')
            for o in set(bpy.data.objects)-n1: o.matrix_world = MM @ o.matrix_world
    for y in (-.7, .8): bola(0, y, 1.25, .2, liso('#ff5a3c', .5, Emission_Color=srgb('#ff8a3a'), Emission_Strength=2), (1, 1, .82)); cil(0, y, 1.5, .012, .3, laton(.2), 'Z')
    planta(-1.3, 1.2, .9); planta(1.3, 1.2, .9); saca('cuarto-pasillo')
def c_lavadero():
    cuarto('#a8dce6', '#8fa8ac'); w = liso('#f6fafa', .15, Coat_Weight=.6); cr = liso('#c8d0d4', .15, Metallic=.9); oro = laton(.2)
    for x, c in ((-1.35, '#7ac8ee'), (-.3, '#f0b04a')): caja(x, 1.1, Z0+.52, .98, .85, 1.02, w, .06, 5); toro(x, .66, Z0+.48, .31, .05, cr); cil(x, .67, Z0+.48, .3, .04, liso(c, .1, Emission_Color=srgb(c), Emission_Strength=.4, Coat_Weight=1), 'Y'); caja(x, .67, Z0+.92, .86, .03, .13, liso('#dfe8ea', .3), .02); [cil(x+dx, .64, Z0+.92, .04, .04, oro, 'Y') for dx in (.2, .32)]; [bola(x+a, .62, Z0+.42+b, .09, tela(q)) for a, b, q in ((-.1, 0, '#e8304a'), (.08, -.05, '#2f6fc0'), (.02, .1, '#fff2c0'))]
    caja(-.8, 1.3, .55, 2.1, .4, .06, palo('#8a4a1c', '#c98440', .3), .01); [caja(-1.5+.3*k, 1.25, .75, .2, .16, .34, liso(c, .3), .04) for k, c in enumerate(('#2f9ad0', '#f0702a', '#7a4ac0'))]; [caja(-.3, 1.25, .62+.1*k, .5, .3, .09, tela(c), .04) for k, c in enumerate(('#ffffff', '#f7b4cb', '#8fd0c4'))]
    caja(.95, 1.15, Z0+.75, .95, .7, .3, w, .06, 5); caja(.95, 1.05, Z0+.91, .72, .48, .03, liso('#8fd8ee', .05), .04); [cil(.95+s*.35, 1.1, Z0+.32, .05, .62, w, 'Z') for s in (-1, 1)]; curva([(.95, 1.4, Z0+.9), (.95, 1.4, Z0+1.2), (.95, 1.2, Z0+1.24), (.95, 1.12, Z0+1.15)], .035, cr)
    giro([(0, 0), (.36, 0), (.46, .42), (.43, .42), (0, .3)], bambu(), (1.35, -.1, Z0), 40); [bola(1.35+a, -.1+b, Z0+.46+d, .2, tela(c), (1.2, 1, .7)) for a, b, d, c in ((-.15, 0, 0, '#e8304a'), (.18, .05, 0, '#ffd23a'), (0, -.1, .1, '#ffffff'))]
    curva([(-2.2, .2, 1.15), (0, .2, 1.02), (2.2, .2, 1.15)], .014, liso('#ffffff', .5)); [caja(x, .2, z-.24, a, .03, .46, tela(c), .02) for x, z, a, c in ((.7, 1.04, .4, '#e8304a'), (1.25, 1.07, .4, '#fff2c0'), (1.78, 1.1, .3, '#2f6fc0'))]; saca('cuarto-lavadero')
def desvan(pared, suelo):
    # cuarto bajo el tejado: dos paños inclinados con vigas
    cuarto(pared, suelo); m = palo('#5a2c14', '#96562c', .4); p = liso(pared, .85)
    for s in (-1, 1):
        o = caja(s*1.35, 0, 1.0, 2.6, 3.4, .08, p, 0); o.rotation_euler = (0, s*R(38), 0)
        for y in (-1.2, -.3, .6, 1.45): o = caja(s*1.3, y, .97, 2.6, .12, .14, m, .02); o.rotation_euler = (0, s*R(38), 0)
    caja(0, 0, 1.72, .2, 3.4, .2, m, .02)
def c_buhardilla():
    desvan('#f4dcae', '#8a4a22'); oro = laton(.2); b = tela('#fdf4e4'); m = palo('#6a2210', '#a04a22', .26)
    cil(0, 1.52, .62, .42, .05, liso('#bfe6ff', .3, Emission_Color=srgb('#cfeeff'), Emission_Strength=1.3), 'Y'); toro(0, 1.47, .62, .43, .055, laca('#7d0a18', '#b01528', .2, .06)); caja(0, 1.46, .62, .84, .04, .035, m, 0); caja(0, 1.46, .62, .035, .04, .84, m, 0)
    caja(-.9, .75, Z0+.22, 1.7, .95, .22, m, .04); caja(-.9, .75, Z0+.4, 1.62, .9, .2, b, .08, 5); caja(-.65, .72, Z0+.47, 1.15, .96, .2, tela('#2f7ac0'), .08, 5); caja(-1.5, .8, Z0+.56, .36, .6, .18, b, .08, 5); caja(1.2, 1.1, Z0+.4, .95, .5, .75, m, .03); [caja(1.2, .84, Z0+z, .85, .03, .3, palo('#8a4a1c', '#c98440', .3), .02) for z in (.22, .58)]; [bola(1.2, .81, Z0+z, .035, oro) for z in (.22, .58)]; [caja(.95+.1*k, 1.1, Z0+.93, .08, .24, .3, liso(c, .5), .01) for k, c in enumerate(('#c21a2e', '#f0a92c', '#2f9a78'))]; bola(1.45, 1.05, Z0+.98, .17, liso('#2f7ac0', .3)); toro(1.45, 1.05, Z0+.98, .2, .015, oro, (R(90), .4, 0)); caja(.2, -.4, Z0+.02, 1.6, .9, .03, tela('#e8a83a'), .01); planta(.35, 1.2, .8); saca('cuarto-buhardilla')
def c_atico():
    fuera('#f7a86a'); m = laca('#7d0a18', '#b81a2c', .2, .1); r = random.Random(8); g = liso('#dff4fa', .05)
    for k in range(11): x = -2.6+.52*k; h = r.uniform(.5, 1.5); caja(x, 2.7, Z0-.1+h/2, .44, .3, h, liso(r.choice(['#6a4a86', '#8a5a94', '#54407a']), .8), .01); [caja(x+a, 2.53, Z0+z, .07, .02, .09, emite('#ffe08a', 3), 0) for a in (-.1, .1) for z in [q*.2 for q in range(1, int(h/.2))] if r.random() < .7]
    bola(.9, 3.6, .25, .42, emite('#ffe2a0', 2.6)); caja(0, 1.35, Z0+.45, 4.8, .05, .85, liso('#e8fbff', .05, Emission_Color=srgb('#bfe8f4'), Emission_Strength=.12, Alpha=.35), .01); caja(0, 1.35, Z0+.92, 4.8, .1, .08, laton(.2), .02); [cil(x, 1.35, Z0+.45, .035, .9, laton(.2), 'Z') for x in (-2.0, -.67, .67, 2.0)]
    t = tela('#fff6e4'); w = palo('#8a4a1c', '#c98440', .3); caja(-.75, .4, Z0+.2, 1.7, .75, .22, w, .03); caja(-.75, .38, Z0+.36, 1.6, .7, .16, t, .07, 5); caja(-.75, .72, Z0+.58, 1.6, .16, .4, t, .07, 5); cojin(-1.25, .55, Z0+.6, '#e8304a', .1); cojin(-.3, .55, Z0+.6, '#2f9a9a', -.1); caja(-.6, -.45, Z0+.26, .9, .45, .05, w, .02); pata((-.95, -.25), (-.6, -.3), .24, w); [giro([(0, 0), (.05, 0), (.015, .03), (.015, .12), (.07, .2), (.06, .28), (.05, .28), (0, .16)], g, (-.6+d, -.45, Z0+.29), 24) for d in (-.12, .12)]
    planta(1.15, .7, 1.2); planta(1.75, .3, 1.0); curva([(-2.3+4.6*i/20, .9, 1.35-.35*math.sin(math.pi*((i/20*3) % 1))) for i in range(21)], .012, liso('#3a2a2a', .5)); [bola(-2.3+4.6*(i+.5)/14, .9, 1.3-.35*math.sin(math.pi*(((i+.5)/14*3) % 1)), .06, emite('#ffd070', 7)) for i in range(14)]; saca('cuarto-atico')

TODO4 = {'vaporera': vaporera, 'vaporera-frente': lambda: vaporera(True), 'vaporera-tapa': tapa, 'percha': percha, 'barra': barra, 'etiqueta': etiqueta, 'celosia': celosia, 'alero': alero, **{'cuarto-'+k[2:]: v for k, v in list(globals().items()) if k.startswith('c_')}}
if __name__ == '__main__':
    for q in (arg[1:] or TODO4):
        try: TODO4[q]()
        except Exception:
            import traceback; print('FALLA', q); traceback.print_exc(limit=-2)
