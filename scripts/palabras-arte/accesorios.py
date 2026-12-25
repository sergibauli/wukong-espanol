# Accesorios de la guía de la unidad 17 que no tenía la sala Palabras.
from comida import *
from hogar import tejido
def rayado(a, b, f=6, ang=.7):
    m = M('ray'); s = m.n('SeparateXYZ', {0: m.pos()}).outputs; q = m.mate('FRACT', m.mate('MULTIPLY', m.mate('ADD', m.mate('MULTIPLY', s[0], ang), s[2]), f), 0); return m.fin(Base_Color=m.rampa(q, [(.0, a), (.48, a), (.5, b), (.7, b), (.72, a)]), Roughness=.45, Sheen_Weight=.4)
def p_corbata():
    a = rayado('#b3122a', '#f2c14e', 2.6, 1.); placa_plana([(-.16, .95), (.16, .95), (.42, -1.05), (0, -1.5), (-.42, -1.05)], .12, a, -.03, .05); placa_plana([(-.12, .95), (.12, .95), (.26, -.75), (0, -1.02), (-.26, -.75)], .09, a, .1, .04); placa_plana([(-.3, 1.3), (.3, 1.3), (.17, .88), (-.17, .88)], .26, a, -.02, .09); [curva(suave([(s*.2, .02, 1.22), (s*.55, .12, 1.42), (s*.5, .5, 1.5), (0, .72, 1.5)], 8), .085, a) for s in (-1, 1)]; caja(0, -.13, -.05, .5, .05, .09, oro(), .02)
def p_pajarita():
    a = tejido('#1c3f8a'); l = liso('#ffd45a', .4)
    for s in (-1, 1): placa_plana([(s*x, z) for x, z in ((.12, .16), (.7, .55), (1.25, .62), (1.32, .0), (1.25, -.62), (.7, -.55), (.12, -.16))][::s], .3, a, 0, .13); [bola(s*x, -.17, z, .085, l, (1, .3, 1)) for x, z in ((.5, .12), (.72, -.22), (.85, .22), (1.08, -.02), (1.1, .4), (1.08, -.42))]; curva([(s*.2, -.13, .02), (s*.6, -.18, .1)], .02, tejido('#122c66'))
    caja(0, -.05, 0, .36, .42, .46, tejido('#c8102e'), .12, 5); curva([(1.45*math.sin(t)*.72, .15+.95*(1-math.cos(t))*.5, .1) for t in [2*math.pi*k/40 for k in range(41)]], .035, tejido('#122c66'))
def p_panuelo():
    # pañuelo de cuello anudado, con lunares
    a = M('pan'); v = a.n('TexVoronoi', {'Vector': a.pos(), 'Scale': 5.2}).outputs[0]; a = a.fin(Base_Color=a.rampa(v, [(.24, '#fff6e4'), (.28, '#d8283a')]), Roughness=.55, Sheen_Weight=.5); n = 48; pts = []; car = []
    for j in range(9):
        for i in range(n+1): t = -1.15+2.3*i/n; u = j/8; w = (1-abs(t)/1.15); pts.append((t*(1-.12*u), -.22-.16*math.cos(t*9)*u*w*.6-.1*w, .72-.25*w*.4-u*(w**.8)*2.0))
    car = [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(8) for i in range(n)]; o = malla('pan', pts, car, a); o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    curva([(1.12*math.cos(t), .12+.55*math.sin(t), .76+.05*math.sin(3*t)) for t in [2*math.pi*k/48 for k in range(49)]], .17, a); mueve(nuevos(lambda: (bola(0, 0, 0, .24, a, (1, .8, 1)), [gira(nuevos(lambda: placa_plana([(-.08, 0), (.08, 0), (.3, -.75), (-.05, -.62), (-.3, -.8)], .06, a, 0, .02)), s*.5, 'Y') for s in (-1, 1)])), .55, -.5, .7)
def p_relojpulsera():
    c = piel([(.2, '#8a4a22'), (.8, '#5a2c12')], .4); n = 40; T_ = [math.pi*.5+.42+(2*math.pi-.84)*k/n for k in range(n+1)]; g = nuevos(lambda: (malla('cor', [(x, .95*math.cos(t), .95*math.sin(t)*1.0) for t in [math.pi*.5+2*math.pi*k/n for k in range(n)] for x in (-.3, .3)], [(2*i, 2*i+1, (2*i+3) % (2*n), (2*i+2) % (2*n)) for i in range(n)], c).modifiers.new('s', 'SOLIDIFY').__setattr__('thickness', .1), None)); [setattr(o, 'location', Vector((0, 0, 0))) for o in g if o]
    q = nuevos(lambda: (cil(0, 0, 0, .74, .24, oro(), 'Y', .06), cil(0, -.12, 0, .64, .04, papel_(), 'Y'), toro(0, -.13, 0, .68, .06, oro()), [caja(.52*math.sin(a), -.155, .52*math.cos(a), .045, .03, .13 if k % 3 == 0 else .07, tinta(), .005).__setattr__('rotation_euler', (0, a, 0)) for k, a in enumerate([2*math.pi*k/12 for k in range(12)])], curva([(0, -.17, 0), (-.2, -.17, .26)], .035, tinta()), curva([(0, -.18, 0), (.26, -.18, .32)], .028, tinta()), curva([(0, -.19, .1), (0, -.19, -.44)], .014, liso('#d8283a', .3)), bola(0, -.18, 0, .05, oro()), cil(.8, 0, 0, .09, .14, oro(), 'X', .02))); gira(q, -.12, 'X'); mueve(q, 0, -1.08, .02)
def p_monedero():
    a = tejido('#d8286a'); o = bola(0, 0, -.3, 1.0, a, (1.15, .55, .85)); toro(0, 0, .3, .82, .07, oro(), (0, 0, 0)).scale = (1.12, .5, 1); [bola(s*.13, 0, .52, .15, oro()) for s in (-1, 1)]; [curva([(s*.1, 0, .36), (s*.13, 0, .5)], .04, oro()) for s in (-1, 1)]; [bola(x, -.5+.12*abs(x)+.05*(z+.3)**2, z, .1, liso('#ffd45a', .4), (1, .4, 1)) for x, z in ((-.5, -.1), (0, -.3), (.5, -.1), (-.3, -.65), (.32, -.65))]
    for x, y, z, r in ((.95, -.75, -1.08, 0), (1.05, -.7, -.99, 0), (-.95, -.75, -1.08, 0)): cil(x, y, z, .3, .08, oro(), 'Z', .02)
    g = nuevos(lambda: (cil(0, 0, 0, .32, .08, oro(), 'Y', .02), toro(0, -.04, 0, .24, .02, oro()))); gira(g, -.2, 'X'); mueve(g, .45, -.9, -.8)
def p_chubasquero():
    # impermeable amarillo con capucha, con gotas
    a = liso('#ffc81e', .16, Coat_Weight=1); b = liso('#e8a800', .2, Coat_Weight=.8)
    o = giro([(0, -1.2), (.95, -1.2), (.98, -1.12), (.82, -.3), (.7, .35), (.5, .62), (.3, .72), (0, .74)], a, n=60); o.scale = (1, .6, 1); fundido(hueso((-.55, 0, .42), (-1.12, -.05, -.45), .24, .22)+hueso((.55, 0, .42), (1.12, -.05, -.45), .24, .22), a, .04, 5); [toro(s*1.12, -.05, -.5, .19, .05, b, (0, s*.55, 0)) for s in (-1, 1)]
    bola(0, .06, .98, .5, a, (1, .92, 1.05)); bola(0, -.24, .95, .38, liso('#5a3a10', .7), (.95, .62, 1.05)); g = nuevos(lambda: toro(0, -.36, .95, .37, .075, b)); [setattr(q, 'scale', (.98, 1.08, 1)) for q in g]; curva([(0, -.36, .55), (0, -.5, 0), (0, -.585, -.6), (0, -.6, -1.15)], .03, b); [cil(.09, -.4-.055*k-.03, .3-.36*k, .075, .05, esmalte('#1f6fd0'), 'Y', .015) for k in range(4)]; [caja(s*.45, -.5, -.6, .4, .1, .36, b, .05, 4) for s in (-1, 1)]; [curva([(s*.12, -.42, .58), (s*.16, -.52, .22)], .022, liso('#ffffff', .5)) for s in (-1, 1)]
    gt = liso('#6cc4f4', .05, Coat_Weight=1); [giro([(0, .2), (.03, .12), (.09, .0), (.1, -.06), (.06, -.13), (0, -.15)], gt, (x, y, z), 20) for x, y, z in ((-1.15, -.2, .95), (-.85, -.3, 1.35), (1.05, -.2, 1.15), (1.3, -.1, .55), (-1.35, -.1, .3), (.65, -.3, 1.45))]
