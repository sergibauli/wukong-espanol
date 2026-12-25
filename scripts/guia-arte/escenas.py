# Objetos de las demás escenas de la guía: bastón, mueble de boticario, faroles de acertijos, puertas de luna, imprenta, reloj, rueda, pagoda y el melocotón.
# Uso: python scripts/guia-arte/escenas.py SALIDA [pieza…] [--rapido]   · Luego: python scripts/guia-arte/publicar.py SALIDA
from piezas import *
R = math.radians

def palo(a='#7a2a12', b='#a8481f', rug=.34):
    m = M('palisandro'); v = m.ruido(m.pos((.35, 6, 6)), 2.2, 8, .5)
    return m.fin(Base_Color=m.rampa(v, [(.3, a), (.7, b)]), Roughness=rug, Coat_Weight=.55, Coat_Roughness=.16, Normal=m.bump(v, .2, .01))
def clara():
    m = M('peral'); v = m.ruido(m.pos((.5, 5, 5)), 2, 8, .4); c = m.rampa(v, [(.3, '#e2b06a'), (.7, '#f6d79c')])
    return m.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.22, Roughness=.5, Normal=m.bump(v, .25, .012))
def aparte(ps, rot=(0, 0, 0), loc=(0, 0, 0)):
    O.object.empty_add(); e = C.object
    for o in ps: o.parent = e
    e.rotation_euler = rot; e.location = loc; return e

def baston():
    escena(9.6, .9, 0, px=100); oro = laton(.16); m = laca('#4d0710', '#9a0f1f', .14, .15)
    cil(0, 0, 0, .17, 6.6, m, 'X', .01)
    for s in (-1, 1):
        cil(s*3.85, 0, 0, .235, 1.7, oro, 'X', .05); cil(s*4.62, 0, 0, .28, .16, oro, 'X', .05)
        for x in (3.0, 3.2, 4.3): toro(s*x, 0, 0, .235, .045, oro, (0, math.pi/2, 0))
        for k in range(9): toro(s*(3.36+k*.09), 0, 0, .225, .028, oro, (0, math.pi/2+.3, 0))
    saca('baston')

def cajon():
    # Un cajón con su trozo de mueble: se repite en cuadrícula sin juntas
    escena(2.6, 2, 0, px=150); oro = laton(.2); marco = palo('#3d1208', '#5d1f0e', .3)
    caja(0, .5, 0, 3.2, .3, 2.6, liso('#120403', .8))
    for x in (-1.3, 1.3): caja(x, 0, 0, .2, .5, 2.8, marco, .03)
    for z in (-1, 1): caja(0, -.01, z, 3, .5, .2, marco, .03)
    caja(0, .12, 0, 2.34, .4, 1.74, palo('#8a3516', '#bd5c2a', .3), .06, 5)
    o = caja(0, -.085, 0, 2.12, .02, 1.52, palo('#5a1c0a', '#7a2c12'), .01); w = o.modifiers.new('w', 'WIREFRAME'); w.thickness = .035
    caja(0, -.1, .27, 1.86, .06, .72, oro, .05, 5); p = M('papel'); v = p.ruido(p.pos(), 3, 6); c = p.rampa(v, [(.3, '#f6e2b2'), (.7, '#fff3d2')])
    caja(0, -.125, .27, 1.74, .05, .6, p.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.4, Roughness=.8), .02)
    cil(0, -.13, -.34, .13, .06, oro, 'Y', .02); bola(0, -.2, -.34, .07, oro); toro(0, -.22, -.47, .16, .032, oro)
    saca('cajon')
def cajon_fuera():
    # El mismo, abierto y visto desde arriba: se ve el hueco
    escena(2.6, 2.9, R(38), (0, -.28, 0), px=150); oro = laton(.2); m = palo('#8a3516', '#bd5c2a', .3); den = palo('#46160a', '#6a2611', .6)
    caja(0, .3, -.42, 2.2, 2.2, .08, den); caja(0, 1.4, 0, 2.2, .08, .9, den)
    for s in (-1, 1): caja(s*1.09, .3, 0, .09, 2.2, .9, m, .02)
    caja(0, -.84, 0, 2.34, .16, 1.1, m, .05, 5); caja(0, -.94, .02, 1.8, .04, .5, oro, .04); caja(0, -.96, .02, 1.68, .04, .4, liso('#f8e6bb', .8), .02)
    bola(0, -1.02, -.36, .07, oro); toro(0, -1.03, -.46, .13, .03, oro); saca('cajon-fuera')
def cornisa():
    escena(12, 1.3, R(6), px=100); oro = laton(.2); m = palo('#3d1208', '#5d1f0e', .28); r = laca('#6e0c18', '#97142a', .16)
    caja(0, 0, .34, 11.8, 1.3, .22, m, .07, 5); caja(0, .08, .1, 11.3, 1.1, .3, r, .05, 4); caja(0, .14, -.2, 11, 1, .36, m, .04, 4)
    caja(0, -.5, .22, 11.4, .05, .04, oro, .01); caja(0, -.4, -.04, 11.2, .05, .04, oro, .01)
    for s in (-1, 1): caja(s*5.72, -.06, .34, .4, 1.32, .3, oro, .06, 5); ruyi(s*5.4, -.5, .06, .7, oro)
    saca('cornisa')

def farol_gran(on):
    # Farol de palacio de cuatro caras: la palabra va escrita en la seda de delante
    escena(4.9, 4.7, R(5), (0, 0, .12), px=100); oro = laton(.18); m = laca('#5a0a10', '#8a1020', .2, .1)
    s = M('seda'); g = s.n('TexGradient', {'Vector': s.pos((.62, .62, .82))}, gradient_type='SPHERICAL').outputs[1]; hilo = s.ruido(s.pos((40, 1, 40)), 3, 3)
    c = s.rampa(g, [(.05, '#f7a33c'), (.5, '#ffdf8e'), (.9, '#fff8dc')] if on else [(.1, '#a5805e'), (.9, '#cbae86')])
    seda = s.fin(Base_Color=c, Emission_Color=c, Emission_Strength=2.6 if on else .1, Roughness=.7, Normal=s.bump(hilo, .1, .01))
    caja(0, 0, 0, 3.05, 2, 1.9, seda, .04)
    for x in (-1, 1):
        for y in (-1, 1): caja(x*1.6, y*1.02, 0, .17, .17, 2.2, m, .04, 4)
        caja(x*1.6, -1.05, 1.02, .24, .24, .14, oro, .04); caja(x*1.6, -1.05, -1.02, .24, .24, .14, oro, .04)
        for z in (.72, -.72): ruyi(x*1.32, -1.06, z*1.05, .5, oro, R(-45*x if z > 0 else -135*x))
    for z in (1.02, -1.02): caja(0, 0, z, 3.2, 2.14, .15, m, .04, 4); caja(0, -1.09, z, 2.9, .03, .05, oro, .01)
    tejado(0, 0, 1.12, 2.0, 1.35, .5, .4, .7, laca('#0a4a38', '#12745a', .16, .1), .42)
    cil(0, 0, 1.92, .3, .16, oro, 'Z', .04); bola(0, 0, 2.06, .14, oro); toro(0, 0, 2.28, .14, .035, oro)
    for x in (-1.6, 0, 1.6): bola(x, -.9, -1.28, .1, laca('#0c5a3c', '#2aa078')); cil(x, -.9, -1.7, .085, .62, liso('#c8102e', .7, Emission_Color=srgb('#c8102e'), Emission_Strength=.15), 'Z', .03); cil(x, -.9, -1.42, .1, .1, oro, 'Z', .02)
    saca('farol-luz' if on else 'farol-noche')

def puerta(abierta):
    # Puerta de luna (月亮门): muro encalado, aro rojo y dos hojas con clavos de oro
    escena(4.4, 5, R(6), (0, 0, .28), px=110); oro = laton(.18); teja_ = laca('#0a4a38', '#17806a', .2, .1)
    cal = M('cal'); v = cal.ruido(cal.pos(), 1.6, 8); c = cal.rampa(v, [(.3, '#d9cdb4'), (.7, '#fbf3e0')]); cal = cal.fin(Base_Color=c, Roughness=.85, Normal=cal.bump(v, .15, .02))
    muro = caja(0, .2, -.35, 4, .5, 3.7, cal, .03)
    h = cil(0, 0, -.5, 1.42, 3, cal, 'Y'); b = muro.modifiers.new('b', 'BOOLEAN'); b.object = h; b.operation = 'DIFFERENCE'; muro.modifiers.move(1, 0); h.hide_render = True
    toro(0, -.04, -.5, 1.47, .12, laca('#7a0a16', '#b81528', .16, .1)); toro(0, -.13, -.5, 1.47, .035, oro); toro(0, -.1, -.5, 1.62, .03, oro)
    caja(0, .16, 1.6, 4.2, .7, .16, teja_, .05)
    for k in range(17): cil(-2+k*.25, 0, 1.76, .1, 1.1, teja_, 'Y', .02).rotation_euler = (R(90-26), 0, 0); cil(-2+k*.25, -.5, 1.53, .1, .05, oro, 'Y', .01)
    cil(0, .4, 2.03, .13, 4.3, teja_, 'X', .04)
    for s in (-1, 1): bola(s*2.14, .4, 2.05, .17, oro)
    caja(0, .1, -2.2, 4.3, .9, .2, liso('#8d8878', .8), .04)
    r = laca('#7a0a16', '#a81226', .2, .08)
    for s in (-1, 1):
        # media luna de madera, girada sobre su quicio si está abierta
        n = 24; pts = [(0, -1.4)] + [(s*1.4*math.cos(-math.pi/2+math.pi*k/n), 1.4*math.sin(-math.pi/2+math.pi*k/n)) for k in range(1, n)] + [(0, 1.4)]
        vs = [(x+s*.012, y, z) for y in (-.05, .05) for x, z in pts]; k = len(pts); fs = [tuple(range(k)), tuple(range(2*k-1, k-1, -1))] + [(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)]
        ps = [malla('hoja', vs, fs, r, False)]
        for x in (.32, .66, 1.0):
            for z in (-.8, -.4, 0, .4, .8):
                if math.hypot(x, z) < 1.22 and not (x < .4 and z == 0): ps.append(bola(s*x, -.06, z, .062, oro))
        ps += [cil(s*.2, -.07, 0, .13, .05, oro, 'Y', .02), toro(s*.2, -.14, -.12, .13, .028, oro)]
        e = aparte([], loc=(s*1.4, .22, -.5), rot=(0, 0, s*R(76) if abierta else 0))
        for o in ps: o.location.x -= s*1.4; o.parent = e
    saca('puerta-abierta' if abierta else 'puerta-cerrada')

def tipo():
    # Tipo móvil de madera (活字): bloque biselado
    escena(2.4, 1.9, R(6), px=100); m = clara(); caja(0, .1, 0, 2.2, .6, 1.62, palo('#7a3f16', '#a4652c', .5), .08, 5); caja(0, -.08, .02, 2.1, .5, 1.5, m, .1, 6)
    saca('tipo')
def bandeja():
    escena(6.2, 3.2, R(5), px=80); oro = laton(.2); m = palo('#4a160a', '#702811', .3); den = palo('#1c0906', '#2c100a', .7)
    caja(0, .4, 0, 5.8, .2, 2.8, den)
    for z in (-1.38, 1.38): caja(0, 0, z, 6, .8, .24, m, .06, 5)
    for x in (-2.88, 2.88): caja(x, 0, 0, .24, .8, 2.9, m, .06, 5)
    for x in (-2.86, 2.86):
        for z in (-1.36, 1.36): caja(x, -.06, z, .4, .84, .4, oro, .07, 5)
    saca('bandeja')
def rodillo():
    escena(3.6, 2.2, R(14), px=110); oro = laton(.18); cil(0, 0, .2, .5, 2.6, laca('#0e0606', '#260c0c', .1), 'X', .06)
    for s in (-1, 1): cil(s*1.38, 0, .2, .3, .14, oro, 'X', .04); caja(s*1.5, 0, -.1, .08, .16, .8, oro, .02)
    caja(0, 0, -.5, 3.08, .16, .1, oro, .02); cil(0, 0, -.8, .13, .6, laca('#7a0a16', '#a81226'), 'Z', .05); saca('rodillo')

def reloj():
    escena(5.4, 5.4, 0, px=110); oro = laton(.16)
    f = M('esfera'); v = f.ruido(f.pos(), 1.2, 8, 1.2); c = f.rampa(v, [(.3, '#f3e3bd'), (.7, '#fffaea')]); f = f.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.25, Roughness=.3, Coat_Weight=.6)
    cil(0, .2, 0, 2.5, .3, f, 'Y', .02); toro(0, 0, 0, 2.42, .2, laca('#6a0a14', '#a31226', .14, .1)); toro(0, -.1, 0, 2.23, .05, oro); toro(0, -.04, 0, 2.62, .06, oro)
    for k in range(60):
        a = math.pi*k/30; g = k % 5 == 0; o = caja(math.sin(a)*2.06, .03, math.cos(a)*2.06, .07 if g else .025, .04, .16 if g else .09, laca('#7a0a16', '#a81226') if g else oro, .005); o.rotation_euler = (0, a, 0)
    toro(0, .04, 0, 1.0, .018, oro)
    for k in range(8): a = math.pi*k/4; ruyi(math.sin(a)*.62, .03, math.cos(a)*.62, .62, oro, -a)
    saca('reloj')
def aguja(n, l, a):
    escena(.7, 5.4, 0, px=110); m = laca('#1c0608', '#4d0a12', .12) if n == 'h' else laca('#8c0b1b', '#d01a2e', .12, .1); oro = laton(.16)
    o = placa_plana([(-a, -.5), (-a*1.2, 0), (-a, .3), (-a*.55, l*.62), (0, l), (a*.55, l*.62), (a, .3), (a*1.2, 0), (a, -.5)], .06, m, -.1); toro(0, -.14, l*.66, a*1.05, .03, oro)
    cil(0, -.16, 0, .2, .1, oro, 'Y', .03); bola(0, -.2, 0, .09, oro); saca('aguja-'+n)

def rueda(n):
    escena(6, 6, 0, px=110); oro = laton(.18)
    cil(0, .3, 0, 2.86, .3, laca('#0a4a38', '#0f6b50', .18, .1), 'Y', .02); toro(0, .06, 0, 2.8, .17, oro); toro(0, .05, 0, 1.36, .07, oro)
    for k in range(n):
        a = 2*math.pi*(k+.5)/n; o = caja(math.sin(a)*2.05, .13, math.cos(a)*2.05, .045, .06, 1.36, oro, .01); o.rotation_euler = (0, a, 0); bola(math.sin(a)*2.8, -.1, math.cos(a)*2.8, .1, laca('#8c0b1b', '#d01a2e', .12, .2))
    cil(0, .15, 0, 1.3, .3, laca('#6a0a14', '#97142a', .16, .1), 'Y', .02)
    for k in range(8): a = math.pi*k/4; ruyi(math.sin(a)*.82, .0, math.cos(a)*.82, .9, oro, -a)
    cil(0, -.02, 0, .34, .2, oro, 'Y', .06); bola(0, -.14, 0, .2, laca('#0c5a3c', '#2aa078', .1, .2)); saca(f'rueda-{n}')

def torre():
    # Diez pisos de la misma altura: el piso que se toca se ilumina encima
    escena(6.4, 12.4, R(5), (0, 0, 5.75), px=72); oro = laton(.18); te = laca('#0a4a38', '#17806a', .18, .12); ro = laca('#7a0a16', '#a81226', .22, .1)
    luz_ = liso('#ffd98a', .6, Emission_Color=srgb('#ffc861'), Emission_Strength=.75)
    caja(0, 0, -.12, 6, 3.6, .3, liso('#a59d88', .8), .05); caja(0, 0, .08, 5.5, 3.2, .16, liso('#c4bca4', .8), .04)
    for k in range(10):
        w = 4.1-.21*k; z = .16+k; caja(0, 0, z+.36, w, w*.55, .72, liso('#f3e5c4', .7), .02)
        nv = 5 if k < 5 else 3
        for i in range(nv): x = (i-(nv-1)/2)*w/nv; caja(x, -w*.275, z+.34, w/nv*.62, .05, .46, luz_, .02)
        for i in range(nv+1): cil(-w/2+i*w/nv, -w*.285, z+.36, .075, .72, ro, 'Z', .01)
        caja(0, 0, z+.7, w+.2, w*.55+.2, .1, ro, .02); caja(0, 0, z+.03, w+.34, w*.55+.34, .07, oro, .02)
        tejado(0, 0, z+.72, w/2+.62, w*.275+.6, w/2-.12, w*.27-.1, .3, te, .2)
    cil(0, 0, 10.42, .3, .4, oro, 'Z', .05)
    for k in range(4): toro(0, 0, 10.7+k*.2, .26-.05*k, .05, oro, (0, 0, 0))
    bola(0, 0, 11.6, .15, oro); saca('torre')

def melocoton(e=1.):
    m = M('durazno'); g = m.n('SeparateXYZ', {0: m.pos((1, 1, 1), (0, 0, 0))}).outputs[2]; r = m.ruido(m.pos(), 1.4, 4)
    f = m.mate('ADD', m.mate('MULTIPLY', g, .55), m.mate('MULTIPLY', r, .5)); c = m.rampa(f, [(.1, '#ffd27a'), (.32, '#ffb48c'), (.62, '#ef4f6c')])
    piel = m.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.12, Roughness=.42, Subsurface_Weight=.15, Coat_Weight=.25)
    pts = [(max(.001, math.sin(math.pi*k/30)*(1-.0*k)), math.cos(math.pi*k/30)) for k in range(31)]
    pts = [(rr*.5*(1 if z < .2 else 1-.18*(z-.2)), z*.46+(.17*max(0, z-.72)/.28 if z > .72 else 0)) for rr, z in pts]
    ps = [giro(pts, piel)]
    for s in (-1, 1): h = bola(s*.3, -.12, -.36, .26, laca('#3f7a1e', '#7fbf3a', .35, .1), (1, .42, .16)); h.rotation_euler = (.2, s*.3, s*.5); ps.append(h)
    for o in ps: o.scale = [v*e for v in o.scale]; o.location = Vector(o.location)*e
    return ps
def mueblecito(x, y=0, rot=-24):
    m = laca('#5e0b14', '#8e1224', .16, .12); oro = laton(.18); den = liso('#2a0a08', .8); w, f, h, p = 1.8, 1.4, 1.3, 1.02
    ps = [caja(0, 0, p+h, w, f, .12, m, .04, 4), caja(0, 0, p, w, f, .12, m, .04, 4), caja(0, f/2-.05, p+h/2, w-.1, .08, h, den)]
    for s in (-1, 1): ps += [caja(s*(w/2-.05), 0, p+h/2, .1, f, h, m, .03, 4)]+[caja(s*(w/2-.1), t*(f/2-.1), p/2, .14, .14, p, m, .03, 4) for t in (-1, 1)]+[caja(s*(w/2-.1), -(f/2-.1), .06, .19, .19, .14, oro, .03), ruyi(0, 0, 0, .001, oro) or caja(s*(w/2-.05), -f/2-.01, p+h, .26, .06, .17, oro, .03)]
    ps += [caja(0, -f/2-.02, p+h, w-.5, .03, .04, oro, .01), caja(0, -f/2-.02, p, w-.3, .03, .04, oro, .01)]
    return aparte(ps, (0, 0, R(rot)), (x, y, 0))
SITIOS = {'encima': [(0, 0, 2.38)], 'debajo': [(.02, -.2, 0)], 'dentro': [(0, -.12, 1.08)], 'delante': [(.42, -1.75, 0)], 'detras': [(-.95, 1.75, 0)], 'izquierda': [(-1.75, -.1, 0)], 'derecha': [(1.75, -.1, 0)],
  'cerca': [(1.55, -1.1, 0)], 'lejos': [(2.5, 5.2, 0)], 'entre': [(0, -.2, 0)], 'alrededor': [(1.95*math.cos(a), 1.75*math.sin(a), 0) for a in [2*math.pi*k/8+.2 for k in range(8)]]}
E_ = {'debajo': .78, 'dentro': .95, 'alrededor': .7}
def lugar(n):
    escena(6.8, 4.5, R(20), (0, 0, 1.4), px=120)
    O.mesh.primitive_plane_add(size=40); s = C.object; s.is_shadow_catcher = True
    for x in ((-1.75, 1.75) if n == 'entre' else (0,)): mueblecito(x)
    for x, y, z in SITIOS[n]: aparte(melocoton(E_.get(n, .98)), (0, 0, 0), (x, y, z+.45*E_.get(n, 1)))
    saca('lugar-'+n)

TODO2 = {'baston': baston, 'cajon': cajon, 'cajon-fuera': cajon_fuera, 'cornisa': cornisa, 'farol-noche': lambda: farol_gran(0), 'farol-luz': lambda: farol_gran(1), 'puerta-cerrada': lambda: puerta(0), 'puerta-abierta': lambda: puerta(1),
  'tipo': tipo, 'bandeja': bandeja, 'rodillo': rodillo, 'reloj': reloj, 'aguja-h': lambda: aguja('h', 1.35, .13), 'aguja-m': lambda: aguja('m', 2.0, .09), 'rueda-7': lambda: rueda(7), 'rueda-12': lambda: rueda(12), 'torre': torre,
  **{'lugar-'+n: (lambda n=n: lugar(n)) for n in SITIOS}}
if __name__ == '__main__':
    for q in (TODO2 if arg[1:] in ([], ['todas']) else arg[1:]):
        try: TODO2[q]()
        except Exception as e: print('✗', q, type(e).__name__, e, flush=True)
