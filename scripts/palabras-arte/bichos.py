# Animales de barro esmaltado. «cuadrupedo» y «pajaro» son familias con parámetros; el agua y los insectos van sueltos.
from familias import *
REG_BICHOS = {}
def pelaje(a, b, e=5, rug=.42): m = M('pelaje'); r = m.ruido(m.pos(), e, 5, .5); return m.fin(Base_Color=m.rampa(r, [(.35, a), (.65, b)]), Roughness=rug, Coat_Weight=.35, Coat_Roughness=.15)
def rayas(a, b, e=3.2):
    m = M('rayas'); w = m.n('TexWave', {'Vector': m.pos(), 'Scale': e, 'Distortion': 3.4, 'Detail': 2.}, bands_direction='X').outputs[1]; return m.fin(Base_Color=m.rampa(w, [(.62, a), (.7, b)]), Roughness=.42, Coat_Weight=.35)
def manchas(a, b, e=1.7, c=.5, dur=.02):
    m = M('manchas'); r = m.ruido(m.pos(), e, 2, .2); return m.fin(Base_Color=m.rampa(r, [(c-dur, a), (c+dur, b)]), Roughness=.42, Coat_Weight=.35)
def celdas(a, b, e=3.4): m = M('celdas'); v = m.n('TexVoronoi', {'Vector': m.pos(), 'Scale': e}, feature='DISTANCE_TO_EDGE').outputs[0]; return m.fin(Base_Color=m.rampa(v, [(.05, a), (.09, b)]), Roughness=.42, Coat_Weight=.35)
def ojos(x, y, z, r, sep, blanco_=False):
    for k in (1, -1): [bola(x+k*sep, y+.0, z, r*1.35, papel_('#ffffff'), (1, .6, 1.1)) for _ in [0] if blanco_]; bola(x+k*sep, y-(r*.55 if blanco_ else 0), z, r, tinta(), (1, .6, 1.15)); bola(x+k*sep-r*.3, y-r*(1.05 if blanco_ else .5), z+r*.4, r*.3, papel_('#ffffff'))
def cuadrupedo(mat, barriga=None, largo=1.1, alto=.55, gordo=.62, cuello=.35, cabeza=.62, hocico=.3, hoc_mat=None, orejas='punta', ore_mat=None, cola='larga', patas=.19, pie=None, nariz='#2a1816', cy=None, extra=None, melena=None, cuernos=None, ojo=.075):
    # mira hacia delante (−y); el cuerpo va hacia atrás
    m = mat; hm = hoc_mat or papel_('#fff3e0'); z0 = -1.3; zc = z0+alto+gordo*.8; B = [(0, -.1+largo*(i/10)-.2, zc+.05*math.sin(math.pi*i/10), gordo*(1-.12*abs(i/5-1)), (1, 1, .95)) for i in range(11)]
    L = B[:]; hy, hz = -.3-gordo*.55-cuello*.35, zc+gordo*.55+cuello; L += hueso((0, -.25, zc+.1), (0, hy+.12, hz-.1), gordo*.66, cabeza*.62, 10)
    P = [(k*gordo*.55, y) for k in (1, -1) for y in (-.22, largo-.25)]
    for x, y in P: L += hueso((x, y, zc-.1), (x, y-.02, z0+patas*.9), patas*1.35, patas, 10)
    fundido(L, m, .045, 6); bola(0, hy, hz, cabeza, m, (1.05, .95, .95)); f = hy-cabeza*.9
    if barriga: bola(0, -.42, zc-.08, gordo*.72, barriga, (.8, .7, .95)); 
    for x, y in P: bola(x, y-.08, z0+patas*.55, patas*1.12, pie or m, (1, 1.25, .62))
    if hocico: bola(0, f+.06, hz-cabeza*.28, hocico, hm, (1.15, .85, .8)); bola(0, f+.06-hocico*.8, hz-cabeza*.16, hocico*.32, liso(nariz, .25, Coat_Weight=1), (1.2, .8, .8)); [curva([(0, f+.06-hocico*.86, hz-cabeza*.28), (k*.08, f+.06-hocico*.84, hz-cabeza*.38), (k*.17, f+.08-hocico*.72, hz-cabeza*.36)], .02, tinta()) for k in (1, -1)]
    ojos(0, hy-cabeza*.82, hz+cabeza*.12, ojo, cabeza*.42); om = ore_mat or m; dentro = liso('#f0a090', .6)
    for k in (1, -1):
        if orejas == 'punta': mete(lambda: (giro([(0, 0), (.24, 0), (.2, .18), (.06, .46), (0, .5)], om), giro([(0, .02), (.15, .04), (.11, .2), (0, .38)], dentro, (0, -.12, 0))), k*cabeza*.62, hy+.05, hz+cabeza*.62, cabeza/.62, ry=k*.38)
        if orejas == 'redonda': bola(k*cabeza*.8, hy+.08, hz+cabeza*.7, cabeza*.34, om, (1, .5, 1)); bola(k*cabeza*.8, hy-.06, hz+cabeza*.7, cabeza*.22, dentro, (1, .4, 1))
        if orejas == 'caida': fundido(hueso((k*cabeza*.8, hy, hz+cabeza*.55), (k*cabeza*1.18, hy-.05, hz-cabeza*.35), .15, .2, 8, (.6, 1, 1)), om, .035, 5)
        if orejas == 'larga': fundido(hueso((k*cabeza*.36, hy+.06, hz+cabeza*.7), (k*cabeza*.56, hy+.14, hz+cabeza*2.1), .16, .13, 9, (1, .6, 1)), om, .035, 5); fundido(hueso((k*cabeza*.37, hy-.05, hz+cabeza*.85), (k*cabeza*.55, hy+.03, hz+cabeza*2.0), .08, .07, 9, (1, .5, 1)), dentro, .025, 3)
        if orejas == 'lado': fundido(hueso((k*cabeza*.8, hy+.08, hz+cabeza*.4), (k*cabeza*1.5, hy+.05, hz+cabeza*.3), .14, .1, 8, (1, .6, 1)), om, .03, 4)
        if cuernos == 'vaca': curva(suave([(k*cabeza*.5, hy, hz+cabeza*.75), (k*cabeza*.85, hy, hz+cabeza*.95), (k*cabeza*.95, hy-.02, hz+cabeza*1.35)], 6), .075, papel_('#f0e0b8'))
        if cuernos == 'cabra': curva(suave([(k*cabeza*.3, hy, hz+cabeza*.8), (k*cabeza*.5, hy+.1, hz+cabeza*1.4), (k*cabeza*.75, hy+.45, hz+cabeza*1.5)], 8), .08, papel_('#c8a878'))
        if cuernos == 'jirafa': cil(k*cabeza*.32, hy, hz+cabeza*1.1, .05, .4, m, 'Z', .02); bola(k*cabeza*.32, hy, hz+cabeza*1.1+.22, .1, tinta())
    ye = largo-.2+gordo*.7
    if cola == 'larga': curva(suave([(0, ye-.1, zc+.1), (.12, ye+.35, zc+.2), (.3, ye+.45, zc+.7), (.2, ye+.35, zc+1.05)], 8), .095, m)
    if cola == 'corta': bola(0, ye, zc+.25, .2, papel_('#fff6e8'))
    if cola == 'tupida': fundido(hueso((0, ye-.1, zc), (.3, ye+.45, zc+.35), .14, .34, 8)+hueso((.3, ye+.45, zc+.35), (.42, ye+.5, zc+.95), .34, .1, 8), m, .04, 5); bola(.42, ye+.5, zc+.98, .17, papel_('#fff3e0'), (.8, .8, 1.3))
    if cola == 'fina': curva(suave([(0, ye-.12, zc+.2), (.08, ye+.15, zc), (.12, ye+.18, zc-.5)], 8), .05, m); bola(.12, ye+.18, zc-.6, .12, tinta(), (1, 1, 1.6))
    if cola == 'crin': fundido(hueso((0, ye-.1, zc+.25), (.1, ye+.3, zc-.1), .12, .18, 8)+hueso((.1, ye+.3, zc-.1), (.08, ye+.25, zc-.75), .18, .07, 8), liso('#2a1610', .5), .04, 5)
    if cola == 'rizo': curva([(.12*math.cos(t), ye-.05+.05*t/2, zc+.2+.12*math.sin(t)) for t in [.4*i for i in range(26)]], .045, m)
    if melena: bolas([(math.cos(a)*cabeza*r, hy+.12+.12*j, hz+math.sin(a)*cabeza*r*.98-.02, cabeza*.36, (1, .8, 1)) for j, r in enumerate((1.02, 1.25, 1.1)) for a in [2*math.pi*(i+.5*(j % 2))/13 for i in range(13)]], pelaje('#7a3408', '#b05a14'))
    if extra: extra(hy, hz, zc, cabeza)
def q(n, *a, **k): REG_BICHOS['p_'+n] = lambda: cuadrupedo(*(x() for x in a), **{c: (v() if callable(v) and c != 'extra' else v) for c, v in k.items()})
cl = lambda h, h2=None: (lambda: pelaje(h, h2 or h))
def lana(hy, hz, zc, c): random.seed(1); b = papel_('#fffaf0'); bolas([(.78*math.sin(t)*math.cos(p), .32+.95*math.sin(t)*math.sin(p), zc+.05+.72*math.cos(t), .25, (1, 1, 1)) for t, p in [(random.uniform(.0, 2.3), random.uniform(0, 6.28)) for _ in range(170)] if not (math.sin(p) < -.55 and .7 < t < 1.7)], b); bolas([(x*.22, hy+.08, hz+c*.85+.04*(x % 2), .2, (1, 1, .8)) for x in (-1, 0, 1)], b)
def trompa(hy, hz, zc, c):
    m = pelaje('#8a94a4', '#a8b2c0'); fundido(hueso((0, hy-c*.7, hz-.05), (0, hy-c*1.35, hz-.45), .24, .18, 10)+hueso((0, hy-c*1.35, hz-.45), (0, hy-c*1.3, hz-1.05), .18, .13, 10)+hueso((0, hy-c*1.3, hz-1.05), (0, hy-c*1.65, hz-1.18), .13, .12, 8), m, .04, 5)
    for k in (1, -1): bola(k*c*1.28, hy+.2, hz+.02, c*.78, m, (.95, .2, 1.1)); bola(k*c*1.28, hy+.09, hz+.0, c*.55, liso('#f0a8a0', .6), (.95, .15, 1.1)); curva(suave([(k*.27, hy-c*.8, hz-.38), (k*.34, hy-c*1.15, hz-.55), (k*.36, hy-c*1.35, hz-.42)], 6), .065, papel_('#fff6e0'))
def crines(hy, hz, zc, c): b = liso('#2a1610', .5); bolas([(0, hy+.1+.16*i, hz+c*.95-.02*i*i-.05*i, .2, (.7, 1, 1)) for i in range(-1, 6)], b); fundido(hueso((0, hy-c*.55, hz-.05), (0, hy-c*1.25, hz-.42), .4, .3, 8), pelaje('#8a4a1c', '#a8622a'), .045, 5); [bola(k*.13, hy-c*1.62, hz-.38, .045, tinta()) for k in (1, -1)]; curva([(-.16, hy-c*1.55, hz-.58), (0, hy-c*1.62, hz-.62), (.16, hy-c*1.55, hz-.58)], .02, tinta())
def bigotes(hy, hz, zc, c): [curva([(k*.2, hy-c*1.05, hz-c*.24+.05*j), (k*(.72), hy-c*.95, hz-c*.26+.14*j)], .013, papel_('#ffffff')) for k in (1, -1) for j in (-1, 0, 1)]
q('perro', cl('#c07a30', '#e0a050'), barriga=cl('#fff0d8'), orejas='caida', ore_mat=cl('#6a3414'), hocico=.34, extra=lambda hy, hz, zc, c: (toro(0, hy+.16, hz-c*.92, .46, .07, rojo(), (.35, 0, 0)), bola(0, hy-.32, hz-c*1.08, .11, oro()), bola(.0, hy-c*1.18, hz-c*.56, .1, liso('#ff6a7a', .35), (1, .5, 1.3))))
q('gato', lambda: rayas('#f09a3a', '#b8561a', 2.4), barriga=cl('#fff3e0'), hocico=.22, nariz='#e0607a', gordo=.52, cabeza=.66, patas=.16, extra=bigotes)
q('conejito', cl('#f4ece2', '#fffaf4'), orejas='larga', cola='corta', gordo=.6, largo=.75, alto=.3, hocico=.2, nariz='#e0607a', cabeza=.56)
q('hamster', cl('#e0983a', '#f4c070'), barriga=cl('#fffaf0'), orejas='redonda', cola='', gordo=.78, largo=.5, alto=.1, cabeza=.64, cuello=.0, hocico=.27, nariz='#e0607a', patas=.14)
q('tigre', lambda: rayas('#f08a1a', '#1a1210', 3.0), barriga=cl('#fff6e8'), orejas='redonda', cabeza=.7, hocico=.3, extra=bigotes); q('leon', cl('#d89a3a', '#eebc5c'), orejas='redonda', melena=True, cola='fina', cabeza=.64); q('leona', cl('#d89a3a', '#eebc5c'), orejas='redonda', cola='fina', cabeza=.66)
q('elefante', cl('#8a94a4', '#a8b2c0'), orejas='', hocico=0, gordo=.85, largo=1.2, alto=.55, patas=.27, cabeza=.72, cuello=.2, cola='fina', pie=cl('#7a8494'), extra=trompa); q('jirafa', lambda: celdas('#fff0c8', '#c06a1c', 2.6), orejas='lado', cuernos='jirafa', gordo=.5, largo=.85, alto=.95, cuello=1.7, cabeza=.42, hocico=.27, hoc_mat=cl('#f0d8a8'), cola='fina', patas=.14, ojo=.065)
q('oso', cl('#6a3a1c', '#8a5230'), orejas='redonda', gordo=.8, largo=.9, alto=.35, cabeza=.7, hocico=.32, hoc_mat=cl('#d8a878'), cola='corta' if 0 else '', patas=.24); q('lobo', cl('#6a7484', '#98a4b4'), barriga=cl('#f0f2f6'), hocico=.33, cola='tupida', hoc_mat=cl('#f0f2f6')); q('zorro', cl('#e0601a', '#f4802a'), barriga=cl('#fff6ec'), hocico=.27, cola='tupida', gordo=.5, patas=.14, pie=cl('#2a1610'), cabeza=.6)
q('vaca', lambda: manchas('#1c1a20', '#fffaf2', 1.5, .47), orejas='lado', cuernos='vaca', gordo=.76, largo=1.15, patas=.2, hocico=.38, hoc_mat=cl('#f4b0a0'), nariz='#c06a60', cola='fina', pie=cl('#3a2a24'), extra=lambda hy, hz, zc, c: (toro(0, hy+.2, hz-c*.95, .5, .06, rojo(), (.35, 0, 0)), giro([(0, .3), (.09, .3), (.12, .1), (.2, -.1), (0, -.1)], oro(), (0, hy-.4, hz-c*1.45)))); q('cerdito', cl('#f4a0a0', '#ffbcb4'), orejas='punta', gordo=.78, largo=.85, alto=.2, patas=.18, hocico=.0, cola='rizo', pie=cl('#a85a5a'), cabeza=.66, extra=lambda hy, hz, zc, c: (cil(0, hy-c*1.05, hz-c*.15, .25, .26, pelaje('#f08a90', '#f8a0a0'), bis=.07), [bola(k*.09, hy-c*1.05-.13, hz-c*.15, .05, liso('#8a3a44', .5), (1, .5, 1.4)) for k in (1, -1)], curva([(-.14, hy-c*.93, hz-c*.5), (0, hy-c*.95, hz-c*.56), (.14, hy-c*.93, hz-c*.5)], .025, tinta())))
q('caballo', cl('#8a4a1c', '#a8622a'), orejas='punta', gordo=.6, largo=1.2, alto=.8, cuello=.75, cabeza=.5, hocico=0, cola='crin', patas=.16, pie=cl('#2a1610'), extra=crines); q('oveja', cl('#f4e4d0'), orejas='lado', gordo=.55, largo=.8, alto=.4, patas=.13, cabeza=.5, hocico=.24, hoc_mat=cl('#ffe8d4'), cola='', pie=cl('#3a2a24'), extra=lana); q('cabra', cl('#e8e0d0', '#fffaf0'), orejas='lado', cuernos='cabra', gordo=.55, largo=.95, hocico=.27, cola='corta', patas=.14, pie=cl('#3a2a24'), cabeza=.5, extra=lambda hy, hz, zc, c: fundido(hueso((0, hy-c*.75, hz-c*.75), (0, hy-c*.85, hz-c*1.5), .13, .04, 8), papel_('#f4ead8'), .03, 4))
def p_monito(): m, c = pelaje('#6a3414', '#8a4a20'), pelaje('#f0c090', '#f8d0a4'); fundido([(0, 0, -.7, .62, (1, .85, 1.05))]+[q for k in (1, -1) for q in hueso((k*.45, 0, -.35), (k*.95, -.3, -.75), .17, .13)+hueso((k*.95, -.3, -.75), (k*.75, -.6, -.3), .13, .13)+hueso((k*.35, -.1, -1.05), (k*.75, -.7, -1.2), .22, .17)], m, .045, 5); bola(0, -.22, -.72, .46, c, (1, .85, 1.1)); bola(0, 0, .5, .76, m, (1.05, .95, .98)); [(bola(k*.8, .05, .5, .27, m, (.6, 1, 1)), bola(k*.86, -.03, .5, .18, c, (.6, 1, 1)), bola(k*.75, -.63, -.24, .16, c), bola(k*.26, -.52, .6, .34, c, (1, .6, 1.05))) for k in (1, -1)]; bola(0, -.55, .22, .44, c, (1.15, .7, .8)); ojos(0, -.73, .62, .09, .25); [bola(k*.07, -.86, .34, .035, tinta()) for k in (1, -1)]; curva([(.24*math.sin(a), -.86+.05*abs(math.sin(a)), .2-.1*math.cos(a)) for a in [-1.3+2.6*i/12 for i in range(13)]], .025, tinta()); curva(suave([(0, .5, -1.0), (.5, .8, -.9), (1.1, .6, -.3), (1.2, .5, .3), (.9, .5, .45), (.85, .5, .15)], 8), .085, m); mete('platano', .72, -.85, .05, .35)
def pajaro(cu, al, pi='#ffa010', cola=None, cresta=None, gordo=.85, patas=True, pico='corto', barriga=None, cabeza=.56, alto=0, extra=None):
    m, a, p = pelaje(cu, cu), pelaje(al, al), liso(pi, .3, Coat_Weight=.6); z = -.35; hy, hz = -.38, z+gordo*.9+alto; fundido([(0, .1*i-.2, z+.03*i, gordo*(1-.06*i), (.92, 1.05, .92)) for i in range(5)]+hueso((0, -.2, z+.2), (0, hy, hz), gordo*.6, cabeza*.9, 8), m, .05, 6); bola(0, hy, hz, cabeza, m); ojos(0, hy-cabeza*.8, hz+.1, .08, cabeza*.44)
    if barriga: bola(0, -.42, z-.05, gordo*.75, pelaje(barriga, barriga), (.88, .85, .95))
    for k in (1, -1): bola(k*gordo*.84, .15, z+.08, gordo*.62, a, (.28, 1.05, .72)); [fundido(hueso((k*gordo*.94, .45, z+.12-.14*j), (k*gordo*.86, 1.02-.1*j, z+.12-.2*j), .15, .07, 6, (.5, 1, 1)), a, .035, 3) for j in range(3)]
    if pico == 'corto': mete(lambda: giro([(0, 0), (.17, 0), (.1, .24), (0, .36)], p), 0, hy-cabeza*.86, hz-.06, 1, rx=math.pi/2+.1)
    if pico == 'loro': fundido(hueso((0, hy-cabeza*.8, hz+.05), (0, hy-cabeza*1.25, hz-.05), .19, .16, 8)+hueso((0, hy-cabeza*1.25, hz-.05), (0, hy-cabeza*1.22, hz-.32), .15, .05, 8), p, .03, 3)
    if pico == 'pato': o = bola(0, hy-cabeza*1.12, hz-.1, .3, p, (1, 1.15, .32)); bola(0, hy-cabeza*1.0, hz-.18, .24, p, (1, 1.1, .3))
    for i, c in enumerate(cola or []): mete(lambda: fundido(hueso((0, 0, 0), (0, .55, .5), .12, .16, 8, (1, .5, 1))+hueso((0, .55, .5), (0, .8, .2), .16, .06, 6, (1, .5, 1)) if len(cola) > 3 else hueso((0, 0, 0), (0, .75, .1), .15, .1, 8, (1, .5, 1)), pelaje(c, c), .035, 4), 0, gordo*.85, z+.2, 1.15, rz=(i-(len(cola)-1)/2)*.34)
    if cresta: r = esmalte('#e01818'); [bola(0, hy-.25+.18*i, hz+cabeza*.98+.08*math.sin(i*1.6), .15, r, (.55, 1, 1.4)) for i in range(4)]; [bola(k*.08, hy-cabeza*.95, hz-.36, .1, r, (.7, .8, 1.6)) for k in (1, -1)]
    if patas: [(cil(k*.3, 0, -1.25, .05, .5, p, 'Z', .01), [curva([(k*.3, 0, -1.48), (k*.3+.18*j, -.28, -1.5)], .045, p) for j in (-1, 0, 1)]) for k in (1, -1)]
    if extra: extra()
def pj(n, *a, **k): REG_BICHOS['p_'+n] = lambda: pajaro(*a, **k)
pj('pajaro', '#1c7ad8', '#0c4a9a', cola=['#0c4a9a']*2, barriga='#ffd890', gordo=.75); pj('loro', '#18a838', '#e02018', '#2a2420', pico='loro', cola=['#1c56d0', '#e02018', '#ffc010'], gordo=.72, barriga='#ffd020'); pj('gallina', '#fff6e8', '#f0d8b0', cresta=True, cola=['#f0d8b0']*3); pj('gallo', '#c8501a', '#7a2410', cresta=True, cola=['#0a5a4a', '#103a6a', '#0a7a5a', '#103a6a', '#0a5a4a'], barriga='#e89030', alto=.12); pj('pato', '#fffaf0', '#f0e6d0', '#ff9a10', pico='pato', cola=['#fffaf0']*2, extra=lambda: toro(0, -.35, .18, .5, .06, seda('#1c56b0'), (.3, 0, 0)))
def nadador(perfil, mat, barriga=None, ancho=.75, alto=1., aleta=None, dorsal=.6, cola='h', dientes=False, ojo_=(-1.0, .1)):
    # cuerpo a lo largo de x, cabeza a la izquierda; perfil: (x, radio)
    ps = suave([(x, r, 0) for x, r in perfil], 8); n = 32; vs = []
    for x, r, _ in ps: vs += [(x, ancho*max(.001, r)*math.cos(2*math.pi*i/n), .1*math.sin(x*1.2)+alto*max(.001, r)*math.sin(2*math.pi*i/n)) for i in range(n)]
    malla('cuerpo', vs, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(ps)-1) for i in range(n)], mat); am = aleta or mat; xe = perfil[-1][0]; ze = .1*math.sin(xe*1.2); Z = lambda x: .1*math.sin(x*1.2)
    A = [(0, .16), (.35, .3), (.72, .68), (.6, .1), (.6, -.1), (.72, -.68), (.35, -.3), (0, -.16)]
    if cola == 'v': placa_plana([(xe-.1+x, ze+z) for x, z in A], .12, am, 0, .04)
    else: mete(lambda: placa_plana(A, .12, am, 0, .04), xe-.12, 0, ze, 1, rx=math.pi/2)
    if dorsal: r = max(r for x, r in perfil)*alto; placa_plana([(-.15, r*.85), (.15, r+dorsal*.8), (.35, r+dorsal), (.38, r*.8)], .12, am, 0, .04)
    for k in (1, -1): mete(lambda: placa_plana([(0, 0), (.32, 0), (.72, -.52), (.5, -.55)], .1, am, 0, .03), -.45, k*ancho*.55, -.28, 1, rx=k*.8); bola(ojo_[0], k*ancho*np_(perfil, ojo_[0])*.93, ojo_[1]+Z(ojo_[0]), .085, tinta(), (1, .5, 1.1)); bola(ojo_[0]-.03, k*(ancho*np_(perfil, ojo_[0])*.93+.05), ojo_[1]+.04+Z(ojo_[0]), .028, papel_('#ffffff'))
def np_(p, x):
    for (a, r), (b, s) in zip(p, p[1:]):
        if a <= x <= b: return r+(s-r)*(x-a)/(b-a)
    return .3
def vientre(a, b, c=-.12): m = M('vientre'); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; f = m.mate('ADD', z, .5); return m.fin(Base_Color=m.rampa(f, [(.5+c-.03, b), (.5+c+.03, a)]), Roughness=.2, Coat_Weight=1)
def olas_(y=0, z=-1.0): a = agua_('#4ab8ea'); giro([(0, z-.1), (1.5, z-.1), (1.6, z), (0, z+.05)], a); [toro(0, 0, z+.05, r, .05, papel_('#ffffff'), (0, 0, 0)) for r in (1.15, 1.5)]
def p_delfin(): g = nuevos(lambda: nadador([(-1.75, .03), (-1.65, .09), (-1.35, .12), (-1.2, .3), (-.8, .45), (0, .52), (.7, .34), (1.3, .12), (1.5, .08)], vientre('#3a7ac0', '#eef6fc'), ojo_=(-1.05, .06), dorsal=.42)); gira(g, .38, 'Y'); mueve(g, 0, 0, .3); olas_()
def p_ballena(): nadador([(-1.5, .05), (-1.42, .4), (-1.1, .72), (-.4, .88), (.4, .66), (1.1, .26), (1.4, .13)], vientre('#1c5aa8', '#eef4fc', -.25), dorsal=0, ancho=.95, ojo_=(-1.05, -.05)); a = agua_('#5fc4ee'); [curva(suave([(-.55, 0, .85), (-.55+k*.1, 0, 1.3), (-.55+k*.45, 0, 1.45), (-.55+k*.6, 0, 1.15)], 8), .075, a) for k in (1, -1)]; curva([(-.55, 0, .8), (-.55, 0, 1.4)], .08, a)
def p_tiburon(): nadador([(-1.7, .02), (-1.5, .2), (-1.0, .42), (-.2, .55), (.6, .36), (1.2, .14), (1.45, .09)], vientre('#5a6e84', '#f4f8fc'), cola='v', dorsal=.62, ojo_=(-1.12, .12)); [mete(lambda: giro([(0, .13), (.05, 0), (0, -.01)], papel_('#ffffff')), -1.32+.1*i, k*(.2+.035*i), -.2-.02*i, 1, rx=math.pi) for i in range(5) for k in (1, -1)]
def p_pez(): nadador([(-1.2, .06), (-1.05, .3), (-.6, .6), (0, .72), (.6, .45), (.95, .2)], celdas('#ff7a10', '#ffb030', 4.6), ancho=.55, cola='v', aleta=esmalte('#e8401a'), dorsal=.5, ojo_=(-.82, .15)); [bola(-1.5-.1*i, 0, .3+.35*i, .09+.03*i, vidrio('#d8f2ff', .5)) for i in range(3)]
def p_tortuga(): c, p = celdas('#0a4a2a', '#2a9a4a', 2.0), pelaje('#8ab84a', '#a8d060'); giro([(0, .55), (.5, .48), (.95, .15), (1.15, -.35), (1.1, -.42), (0, -.42)], c); giro([(1.08, -.46), (1.24, -.44), (1.24, -.32), (1.1, -.28)], pelaje('#e0b040', '#f0cc60')); giro([(0, -.6), (.95, -.58), (1.05, -.44), (0, -.42)], papel_('#f4e0a0')); fundido(hueso((0, -.9, -.4), (0, -1.45, .1), .28, .3)+[(0, -1.55, .2, .42, (1, 1, .95))], p, .04, 5); ojos(0, -1.9, .3, .075, .2); curva([(-.15, -1.93, .06), (0, -1.96, .01), (.15, -1.93, .06)], .022, tinta()); [bola(k*.85, y, -.62, .33, p, (1, 1.15, .75)) for k in (1, -1) for y in (-.72, .72)]; giro([(0, .35), (.07, .2), (.1, 0), (0, 0)], p, (0, 0, 0)) if 0 else None
def p_abeja():
    m = M('abeja'); y = m.n('SeparateXYZ', {0: m.pos()}).outputs[0]; w = m.mate('FRACT', m.mate('ADD', m.mate('MULTIPLY', y, 1.7), .1), 0); a = m.fin(Base_Color=m.rampa(w, [(.5, '#ffc010'), (.52, '#1c1410'), (.98, '#1c1410'), (1., '#ffc010')]), Roughness=.3, Coat_Weight=.6)
    bola(.3, 0, 0, .8, a, (1.25, .9, .9)); bola(-.85, 0, .12, .55, pelaje('#ffc010', '#ffd040')); mete(lambda: giro([(0, .3), (.09, 0), (0, 0)], tinta()), 1.28, 0, 0, 1, ry=math.pi/2); al = vidrio('#dff4ff', .55)
    for k in (1, -1): o = bola(.25, k*.55, .95, .55, al, (.75, .12, 1.1)); o.rotation_euler = (-k*.55, .35, 0); o = bola(-.2, k*.5, .85, .4, al, (.7, .12, 1.0)); o.rotation_euler = (-k*.6, -.3, 0); curva(suave([(-1.05, k*.18, .55), (-1.25, k*.26, .95), (-1.45, k*.3, 1.0)], 6), .035, tinta()); bola(-1.47, k*.3, 1.0, .08, tinta()); bola(-1.28, k*.24, .22, .1, tinta(), (.6, 1, 1.2)); [curva([(-.2+.3*i, k*.4, -.6), (-.25+.3*i, k*.55, -.95)], .04, tinta()) for i in range(3)]
def p_mariposa():
    c = tinta(); fundido(hueso((0, 0, -.8), (0, 0, .5), .08, .13)+[(0, 0, .68, .18, (1, 1, 1))], c, .03, 3)
    for k in (1, -1):
        for P, a, b in (([(.05, .2), (.5, .95), (1.2, 1.35), (1.62, 1.1), (1.45, .45), (.8, .02)], '#ff7a10', '#ffd040'), ([(.05, 0), (.8, -.02), (1.25, -.4), (1.1, -1.05), (.55, -1.2), (.18, -.6)], '#e0208a', '#ff9ac0')): q = [(k*x, z) for x, z, _ in suave([(x, z, 0) for x, z in P+P[:1]], 6)][:-1]; cx, cz = sum(p[0] for p in q)/len(q), sum(p[1] for p in q)/len(q); mete(lambda: (placa_plana(q, .07, esmalte(a), 0, .02), borde(q, 0, .045, c), placa_plana([(cx+(x-cx)*.5, cz+(z-cz)*.5) for x, z in q], .1, esmalte(b), 0, .02)), 0, 0, 0, 1, rz=-k*.42)
        curva(suave([(0, -.05, .8), (k*.2, -.1, 1.15), (k*.42, -.1, 1.3)], 6), .025, c); bola(k*.43, -.1, 1.31, .055, c)
def p_arana():
    m = pelaje('#2a1a3a', '#4a3066'); bola(0, .45, .1, .78, m, (1, 1.05, .95)); bola(0, -.5, -.05, .5, m); ojos(0, -.93, .08, .1, .19, True); [bola(k*.33, -.85, .24, .05, tinta()) for k in (1, -1)]; placa_plana([(0, .3), (.18, .1), (0, -.1), (-.18, .1)], .06, esmalte('#e01828'), 0, .01).location = (0, .3, .82) if 0 else (0, 0, 0)
    for k in (1, -1):
        for i in range(4): a = -.9+.6*i; curva(suave([(k*.35, -.4+.1*i, -.05), (k*(1.0), -.4+math.sin(a)*.6, .62), (k*1.5, -.4+math.sin(a)*1.3, -.1), (k*1.62, -.4+math.sin(a)*1.5, -.85)], 7), .06, m)
FRENTE = {k[2:]: -32 for k in REG_BICHOS}; FRENTE.update(mono=-12, delfin=-14, ballena=-20, tiburon=-18, pez=-16, tortuga=-34, abeja=-24, mariposa=-10, arana=-20, jirafa=-34)
