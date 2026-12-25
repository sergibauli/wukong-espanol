# Los tres escenarios del vocabulario de la guía (en lugar del armario de cajones): comida = vaporera de bambú con tapa (蒸笼), ropa = perchero, casa = ventanas de celosía (花窗) y sus habitaciones.
# Uso: python scripts/guia-arte/escenarios.py SALIDA [pieza…] [--rapido] · luego: python scripts/guia-arte/publicar.py SALIDA
from escenas import *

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

TODO4 = {'vaporera': vaporera, 'vaporera-frente': lambda: vaporera(True), 'vaporera-tapa': tapa, 'percha': percha, 'barra': barra, 'etiqueta': etiqueta, 'celosia': celosia, 'alero': alero, **{'cuarto-'+k[2:]: v for k, v in list(globals().items()) if k.startswith('c_')}}
if __name__ == '__main__':
    for q in (arg[1:] or TODO4):
        try: TODO4[q]()
        except Exception:
            import traceback; print('FALLA', q); traceback.print_exc(limit=-2)
