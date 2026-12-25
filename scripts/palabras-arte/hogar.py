# Muebles y aparatos de la guía de la unidad 15 que no tenía casa.py (sesión de Palabras).
from comida import *
def MA(): return madera(1, 2)
def acero(): return liso('#ccd3d8', .22, Metallic=.85)
def blanco_(): return liso('#eef1f4', .25, Coat_Weight=.6)
def negro(): return liso('#15171c', .12, Coat_Weight=1)
def cristal_(h='#7fb8d4'): return liso(h, .08, Coat_Weight=1)
def patas(ax, ay, z0, z1, m, r=.07): [cil(x, y, (z0+z1)/2, r, z1-z0, m, 'Z', .02) for x in (-ax, ax) for y in (-ay, ay)]
def tirador(x, y, z, L, eje='Z'): cil(x, y, z, .035, L, oro(), eje, .01)
def cojin_(x, y, z, a, f, h, c, inc=0): o = caja(x, y, z, a, f, h, tejido(c), min(a, f, h)*.42, 6); o.rotation_euler = (inc, 0, 0); return o
def tejido(c): m = M('tej'); v = m.ruido(m.pos(), 40, 3); return m.fin(Base_Color=srgb(c), Roughness=.85, Sheen_Weight=.4, Normal=m.bump(v, .3, .01))
def p_sofa():
    v = '#1c8a78'; caja(0, .1, -.55, 2.7, 1.15, .42, tejido(v), .12, 5); [cojin_(s*.62, -.02, -.22, 1.2, 1.05, .34, '#239c88') for s in (-1, 1)]; [cojin_(s*.62, .56, .3, 1.2, .36, .95, '#239c88', -.12) for s in (-1, 1)]; caja(0, .74, .12, 2.7, .26, 1.3, tejido(v), .12, 5); [cojin_(s*1.42, .08, -.2, .36, 1.25, .86, v) for s in (-1, 1)]; patas(1.3, .45, -1.02, -.72, oro(), .06)
    for x, c, q in ((-.85, '#f2b84a', .2), (.85, '#d8283a', -.2)): o = cojin_(x, .2, .22, .6, .22, .6, c, -.25); o.rotation_euler.y = q
def p_mesacentro():
    m = MA(); caja(0, 0, -.12, 2.7, 1.5, .14, m, .05, 4); caja(0, 0, -.72, 2.3, 1.1, .09, m, .03); patas(1.18, .58, -1.05, -.18, m, .09); caja(-.6, -.1, 0, .8, .55, .12, esmalte('#c8102e'), .02); caja(-.57, -.1, .11, .72, .5, .1, esmalte('#1f6fd0'), .02)
    mueve(nuevos(lambda: (giro([(0, 0), (.2, 0), (.42, .22), (.47, .36), (.42, .36), (.36, .22), (0, .08)], blanco()), [bola(.17*math.cos(a), .17*math.sin(a), .34, .15, piel([(.2, '#ffa02a'), (.8, '#f0780c')], .35)) for a in (0, 2.1, 4.2)])), .6, 0, -.05)
def p_cuadro():
    o = oro(); caja(0, .03, 0, 2.7, .1, 2.0, MA(), .02); [caja(0, -.03, s*.95, 2.75, .2, .2, o, .07, 4) for s in (-1, 1)]; [caja(s*1.3, -.03, 0, .2, .2, 2.05, o, .07, 4) for s in (-1, 1)]; caja(0, -.04, 0, 2.45, .04, 1.75, liso('#bfe4f4', .8), 0)
    bola(.5, -.06, .42, .24, liso('#ffcf4a', .6, Emission_Color=srgb('#ffcf4a'), Emission_Strength=.4), (1, .12, 1))
    for pts, c, y in (([(-1.2, -.85), (-1.2, -.1), (-.65, .5), (-.1, -.05), (.25, -.35), (.25, -.85)], '#3f78b0', -.075), ([(-.4, -.85), (-.4, -.4), (.35, .22), (1.2, -.35), (1.2, -.85)], '#4a9a8a', -.09), ([(-1.2, -.85), (-1.2, -.5), (-.4, -.42), (.4, -.6), (1.2, -.52), (1.2, -.85)], '#7ac04a', -.11)): placa_plana(pts, .03, liso(c, .8), y, .005)
    curva([(-.8, .05, 1.0), (0, .05, 1.38), (.8, .05, 1.0)], .025, liso('#8a6a3a', .8)); bola(0, .03, 1.4, .07, o)
def p_equipomusica():
    n = laca('B1'); caja(0, 0, -.15, 1.3, .9, 1.7, negro(), .08, 4); caja(0, -.47, .45, 1.1, .04, .3, liso('#4ad0f0', .3, Emission_Color=srgb('#4ad0f0'), Emission_Strength=.6), .02); [caja(-.4+.13*k, -.5, .37+.06*h, .08, .03, .12*h, liso('#ffffff', .4, Emission_Color=srgb('#ffffff'), Emission_Strength=.6), 0) for k, h in enumerate((1, 1.8, 1.2, 2, .9, 1.6, 1.1))]; [cil(x, -.49, -.02, .17, .12, oro(), 'Y', .03) for x in (-.32, .32)]; caja(0, -.46, -.5, 1.0, .05, .1, acero(), .02); [cil(-.36+.24*k, -.48, -.8, .07, .07, acero(), 'Y', .02) for k in range(4)]
    for s in (-1, 1):
        caja(s*1.12, 0, -.1, .78, .85, 1.9, MA(), .06, 4)
        for z, r in ((.42, .2), (-.35, .32)): toro(s*1.12, -.43, z, r, .045, oro()); cil(s*1.12, -.42, z, r, .04, negro(), 'Y', .01); bola(s*1.12, -.43, z, r*.4, liso('#3a3f48', .4), (1, .5, 1))
    for x, z, h in ((-.5, 1.1, 0), (.55, 1.25, 1)): e = esmalte('#c8102e' if h else '#f2b81c'); bola(x, 0, z, .14, e, (1.25, .5, 1)); cil(x+.14, 0, z+.28, .025, .56, e, 'Z', .005); caja(x+.22, 0, z+.5, .2, .06, .12, e, .02)
def p_congelador():
    # arcón abierto, con su hielo
    b = blanco_(); caja(0, 0, -.55, 2.5, 1.4, 1.1, b, .1, 5); caja(0, 0, .0, 2.3, 1.2, .08, liso('#bfe6f6', .3), .03); g = nuevos(lambda: (caja(0, 0, 0, 2.5, 1.42, .2, b, .08, 5), caja(0, -.02, -.1, 2.2, 1.15, .04, liso('#d4eef8', .3), .02))); gira(g, 1.15, 'X'); mueve(g, 0, 1.0, .72); R = random.Random(3); [cubo_hielo(-.95+.3*k, -.35+.3*(k % 3), .24, .42, k*.7) for k in range(5)]
    caja(.65, -.1, .22, .62, .42, .34, esmalte('#ff8a3a'), .04).rotation_euler = (.2, .1, .3); cil(.55, -.73, -.5, .1, .05, oro(), 'Y', .02)
    a = liso('#2f8ae0', .3); [caja(-.6, -.72, -.5, .07, .04, .7, a, .02).__setattr__('rotation_euler', (0, k*math.pi/3, 0)) for k in range(3)]; [caja(-.6+.25*math.sin(k*math.pi/3), -.72, -.5+.25*math.cos(k*math.pi/3), .2, .04, .06, a, .02).__setattr__('rotation_euler', (0, k*math.pi/3, 0)) for k in range(6)]
def p_horno():
    caja(0, .1, 0, 2.3, 1.4, 2.1, acero(), .08, 4); caja(0, -.61, .78, 2.15, .06, .42, negro(), .03); [cil(x, -.67, .78, .13, .12, acero(), 'Y', .03) for x in (-.8, -.45, .45, .8)]; caja(0, -.65, .78, .5, .03, .22, liso('#ff8a3a', .3, Emission_Color=srgb('#ff8a3a'), Emission_Strength=1), .02); caja(0, -.63, -.28, 2.1, .1, 1.45, negro(), .06, 4); caja(0, -.69, -.34, 1.7, .03, 1.0, liso('#ff9a4a', .3, Emission_Color=srgb('#ff8a2a'), Emission_Strength=.55), .04); cil(0, -.82, .32, .055, 1.8, oro(), 'X', .02); [cil(x, -.75, .32, .035, .16, oro(), 'Y') for x in (-.8, .8)]
    cil(0, -.73, -.55, .02, 1.6, acero(), 'X'); fundido([(-.35, -.76, -.38, .26, (1, .35, .8)), (0, -.76, -.33, .3, (1, .35, .85)), (.35, -.76, -.38, .26, (1, .35, .8))], mota('#a2571b', '#dd9a48', 3, .6, .5))
def p_lavavajillas():
    b = blanco_(); caja(0, .15, 0, 2.0, 1.3, 2.2, b, .08, 4); caja(0, -.48, -.05, 1.75, .08, 1.7, liso('#7f8a94', .3, Metallic=.5), .03); caja(0, -.51, .95, 1.9, .06, .26, negro(), .02); [cil(-.75+.18*k, -.55, .95, .05, .05, oro(), 'Y', .01) for k in range(3)]
    g = nuevos(lambda: (caja(0, -.5, 0, 1.95, 1.0, .12, b, .05, 4), caja(0, -.5, .07, 1.7, .8, .03, acero(), .02))); mueve(g, 0, -.45, -.95); ac = acero(); [cil(0, -.9+.0*k, z, .025, 1.6, ac, 'X') for k, z in enumerate((-.62, -.3))]; [cil(x, -.62, -.45, .02, .5, ac, 'Y') for x in (-.8, .8)]
    for k in range(6): o = nuevos(lambda: giro([(0, 0), (.3, .0), (.44, .07), (.44, .1), (.3, .04), (0, .04)], [blanco, azul, rojo][k % 3]())); gira(o, 1.35, 'Y'); mueve(o, -.68+.27*k, -.72, -.2)
    for k in range(4): mueve(nuevos(lambda: giro([(0, 0), (.13, 0), (.17, .38), (.14, .38), (.11, .04), (0, .04)], vidrio('#d8f0fa', .7))), -.6+.4*k, -.6, .3)
def p_secadora():
    b = blanco_(); caja(0, .1, 0, 2.0, 1.5, 2.2, b, .1, 5); caja(0, -.66, .88, 1.85, .05, .3, liso('#2a3038', .2), .03); cil(.6, -.7, .88, .12, .1, oro(), 'Y', .02); toro(0, -.68, -.18, .7, .1, acero()); cil(0, -.66, -.18, .66, .06, liso('#ffb86a', .15, Coat_Weight=1, Emission_Color=srgb('#ff9a3a'), Emission_Strength=.35), 'Y', .02); [cojin_(x, -.72, z, .5, .12, .36, c).__setattr__('rotation_euler', (0, q, 0)) for x, z, c, q in ((-.22, -.4, '#d8283a', .4), (.24, -.42, '#1c56b0', -.3), (.02, -.1, '#ffffff', .1))]
    w = liso('#ff8a3a', .4); [curva(suave([(-.55+.22*k, -.69, .76), (-.48+.22*k, -.69, .84), (-.58+.22*k, -.69, .92), (-.5+.22*k, -.69, 1.0)], 6), .025, w) for k in range(3)]; [caja(0, .05, 1.18+.13*k, 1.0-.05*k, .7, .13, tejido(c), .05, 4) for k, c in enumerate(('#f2b84a', '#ffffff', '#239c88'))]
def grifo(x, y, z, e=1.): a = acero(); cil(x, y, z+.06*e, .13*e, .12*e, a, 'Z', .02); curva(suave([(x, y, z), (x, y, z+.55*e), (x, y-.18*e, z+.78*e), (x, y-.42*e, z+.7*e), (x, y-.46*e, z+.5*e)], 8), .06*e, a); [(cil(x+s*.24*e, y, z+.1*e, .05*e, .2*e, a, 'Z', .01), bola(x+s*.24*e, y, z+.22*e, .085*e, liso(c, .2))) for s, c in ((-1, '#d8283a'), (1, '#2f7ae0'))]
def hueco(x, y, z, a, f, h, m): # pila hundida: fondo y cuatro paredes
    caja(x, y, z-h, a, f, .05, m, .02); [caja(x+s*a/2, y, z-h/2, .06, f, h, m, .02) for s in (-1, 1)]; [caja(x, y+s*f/2, z-h/2, a, .06, h, m, .02) for s in (-1, 1)]
def p_fregadero():
    v = esmalte('#0f6a5a'); p = liso('#efe6d4', .3, Coat_Weight=.5); caja(0, .55, -.62, 2.6, .1, 1.1, v, .02); caja(0, -.62, -.62, 2.6, .1, 1.1, v, .02); [caja(s*1.27, 0, -.62, .1, 1.3, 1.1, v, .02) for s in (-1, 1)]; [(caja(s*.63, -.69, -.62, 1.16, .06, .94, v, .04), bola(s*.16, -.76, -.4, .06, oro())) for s in (-1, 1)]
    [caja(s*1.06, 0, 0, .66, 1.5, .14, p, .04) for s in (-1, 1)]; [caja(0, s*.62, 0, 1.6, .28, .14, p, .04) for s in (-1, 1)]; hueco(0, 0, .08, 1.45, .95, .5, acero()); toro(0, 0, -.4, .1, .02, negro(), (0, 0, 0)); g = nuevos(lambda: giro([(0, 0), (.69, 0), (.69, .02), (0, .02)], agua_('#7fd4f2'), n=4)); [setattr(o, 'rotation_euler', (0, 0, math.pi/4)) for o in g]; mueve(g, 0, 0, -.18); grifo(0, .55, .07, 1.15); bolas([(random.Random(k).uniform(-.5, .5), random.Random(k+50).uniform(-.35, .3), -.12, random.Random(k+9).uniform(.08, .15), (1, 1, .8)) for k in range(16)], liso('#ffffff', .15, Coat_Weight=1))
    o = nuevos(lambda: giro([(0, 0), (.3, .0), (.44, .07), (.44, .1), (.3, .04), (0, .04)], azul())); gira(o, 1.3, 'Y'); mueve(o, 1.0, .2, .45); giro([(0, 0), (.13, 0), (.13, .3), (.05, .4), (.05, .5), (0, .5)], esmalte('#ffc21e'), (-1.05, .3, .07))
def cajones(w, f, zs, h, m): [(caja(0, -f/2-.02, z, w, .07, h, m, .03), [toro(s*w*.25, -f/2-.09, z-.03, .08, .02, oro()) for s in ((-1, 1) if w > 1.2 else (0,))]) for z in zs]
def p_mesilla():
    m = MA(); caja(0, 0, -.55, 1.4, 1.2, 1.1, m, .05, 4); caja(0, 0, .04, 1.6, 1.35, .1, m, .04, 4); cajones(1.2, 1.2, (-.28, -.78), .42, madera(0, 1)); patas(.58, .45, -1.4, -1.08, m, .07)
    g = nuevos(lambda: (giro([(0, 0), (.24, 0), (.26, .06), (.1, .12), (.17, .3), (.07, .5), (0, .5)], azul()), cil(0, 0, .6, .02, .3, oro(), 'Z'), giro([(.36, .5), (.22, .98), (.2, .98), (.34, .5)], liso('#ffe9b8', .8, Emission_Color=srgb('#ffd890'), Emission_Strength=.5)))); mueve(g, -.32, .15, .09)
    g = nuevos(lambda: (cil(0, 0, .3, .24, .1, esmalte('#c8102e'), 'Y', .02), cil(0, -.06, .3, .2, .02, papel_(), 'Y'), curva([(0, -.08, .3), (0, -.08, .43)], .015, tinta()), curva([(0, -.08, .3), (.09, -.08, .33)], .015, tinta()), [bola(s*.14, 0, .56, .09, oro()) for s in (-1, 1)], [cil(s*.13, 0, .06, .03, .12, oro(), 'Z') for s in (-1, 1)])); mueve(g, .4, -.15, .09)
def p_comoda():
    m = MA(); caja(0, 0, -.3, 2.5, 1.1, 1.7, m, .06, 4); caja(0, 0, .6, 2.7, 1.25, .12, m, .05, 4); cajones(2.25, 1.1, (.2, -.3, -.8), .44, madera(0, 1)); patas(1.05, .4, -1.45, -1.12, m, .09); o = tejido('#d8283a'); caja(-.75, 0, .74, .8, .6, .14, o, .05, 4); caja(-.75, 0, .87, .74, .56, .12, tejido('#f2b84a'), .05, 4); mueve(nuevos(lambda: (giro([(0, 0), (.14, 0), (.26, .22), (.12, .48), (.15, .58), (.1, .58), (0, .3)], azul()), [(curva([(0, 0, .4), (.16*math.cos(a), .16*math.sin(a), .85)], .015, verde()), bola(.18*math.cos(a), .18*math.sin(a), .9, .11, liso(c, .5))) for a, c in ((0, '#ff7aa0'), (2, '#ffffff'), (4, '#ff7aa0'))])), .75, 0, .66)
def p_espejo():
    # espejo de cuerpo entero sobre su pie
    o = oro(); q = [(.72*math.cos(t), 1.25*math.sin(t)) for t in [2*math.pi*k/64 for k in range(64)]]; g = nuevos(lambda: (placa_plana([(x*1.02, z*1.02) for x, z in q], .1, MA(), .03, .02), placa_plana([(x*.96, z*.97) for x, z in q], .03, liso('#cfe8f4', .04, Metallic=.75), -.05, .005), curva([(x*1.02, -.03, z*1.02) for x, z in q+q[:2]], .085, o), [curva([(-.4+.2*k, -.075, -.1), (-.05+.2*k, -.075, .55)], .025, liso('#ffffff', .3, Emission_Color=srgb('#ffffff'), Emission_Strength=.4)) for k in range(2)])); gira(g, -.1, 'X'); mueve(g, 0, 0, .1)
    m = MA(); [(cil(s*.92, .05, -.3, .06, 2.0, m, 'Z', .02), bola(s*.92, .05, .76, .1, o), curva(suave([(s*.92, .05, -1.05), (s*.92, -.4, -1.25), (s*.92, -.6, -1.4)], 5), .06, m), curva(suave([(s*.92, .05, -1.05), (s*.92, .5, -1.25), (s*.92, .7, -1.4)], 5), .06, m), cil(s*.84, .05, .1, .05, .2, o, 'X')) for s in (-1, 1)]; cil(0, .05, -1.2, .05, 1.84, m, 'X', .01); bola(0, -.1, 1.45, .12, o)
def p_ropero():
    m = MA(); caja(0, .55, .05, 2.3, .08, 2.6, m, .02); [caja(s*1.15, .05, .05, .1, 1.05, 2.6, m, .03) for s in (-1, 1)]; [caja(0, .05, z, 2.4, 1.1, .12, m, .04) for z in (1.36, -1.26)]; cil(0, 0, 1.0, .035, 2.2, oro(), 'X')
    for k, (c, L) in enumerate((('#d8283a', 1.0), ('#1c56b0', 1.2), ('#f2b84a', .95), ('#239c88', 1.3), ('#a86ad0', 1.05), ('#ffffff', 1.15))):
        x = -.86+.34*k; curva([(x, 0, 1.04), (x, 0, .9)], .015, oro()); caja(x, 0, .86-L/2, .16, .72, L, tejido(c), .07, 5)
    for s in (-1, 1): g = nuevos(lambda: (caja(s*-.55, 0, 0, 1.1, .08, 2.45, m, .03), caja(s*-.55, -.05, .5, .8, .04, 1.1, madera(0, 1), .02), caja(s*-.55, -.05, -.7, .8, .04, .8, madera(0, 1), .02), bola(s*-.98, -.09, -.1, .06, oro()))); gira(g, s*1.85, 'Z'); mueve(g, s*1.17, -.5, .05)
    [caja(-.6+.6*k, -.05, -1.1, .45, .6, .2, esmalte(c), .03) for k, c in enumerate(('#c8102e', '#f2b84a', '#2f8ae0'))]
def p_lavabo():
    c = blanco_(); giro([(0, -1.4), (.5, -1.4), (.52, -1.3), (.3, -1.1), (.26, -.4), (.42, -.1), (0, -.1)], c); o = giro([(.3, -.3), (.75, -.05), (1.12, .3), (1.16, .38), (1.1, .42), (1.0, .34), (.6, .05), (0, -.05)], c, n=60); o.scale = (1.05, .82, 1); caja(0, .72, .38, 2.0, .42, .16, c, .07, 5); grifo(0, .68, .45, 1.0); d = giro([(0, .2), (.83, .2)], agua_('#8fdcf6'), n=48); d.scale = (1.02, .8, 1); toro(0, 0, .215, .08, .015, acero(), (0, 0, 0)); caja(-.72, .72, .52, .34, .24, .13, liso('#ff9ac0', .3, Coat_Weight=.5), .05, 5); mueve(nuevos(lambda: (giro([(0, 0), (.14, 0), (.16, .35), (.12, .35), (0, .1)], azul()), [curva([(0, 0, .1), (q*.12, 0, .72)], .025, esmalte(k)) for q, k in ((-1, '#d8283a'), (1, '#2f8ae0'))])), .72, .72, .46)
def p_inodoro():
    c = blanco_(); o = giro([(0, -1.35), (.5, -1.35), (.52, -1.25), (.38, -.95), (.5, -.6), (.82, -.2), (.86, -.08), (.6, -.08), (.45, -.3), (0, -.5)], c, n=56); o.scale = (.92, 1.12, 1); o.location.y = -.2; d = giro([(0, -.28), (.5, -.28)], agua_('#8fdcf6')); d.location.y = -.2; a = toro(0, -.2, -.04, .67, .13, liso('#ffffff', .15, Coat_Weight=1), (0, 0, 0)); a.scale = (.95, 1.14, .5); caja(0, .85, .4, 1.5, .5, 1.1, c, .12, 5); caja(0, .85, 1.0, 1.62, .6, .14, c, .06, 5); cil(0, .85, 1.1, .12, .08, oro(), 'Z', .02); g = nuevos(lambda: (bola(0, 0, .0, .72, liso('#f4f6f8', .15, Coat_Weight=1), (.95, .07, 1.05)),)); gira(g, -.12, 'X'); mueve(g, 0, .5, .72); cil(1.05, .2, -.75, .2, .32, liso('#ffffff', .9), 'X', .03); cil(1.05, .2, -.75, .07, .34, liso('#c8a06a', .8), 'X'); caja(1.05, .02, -.98, .28, .02, .4, liso('#ffffff', .9), .005)
