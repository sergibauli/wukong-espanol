# Piezas de la guía de las unidades: el ábaco (marcos y cuentas), la mesa, las tablillas de las palabras y los objetos que se cuentan.
# Uso: python scripts/guia-arte/piezas.py SALIDA [abaco-2 abaco-3 cuenta-roja … | todas] [--rapido]   (pip install bpy)
# Cámara ortográfica: 130 px por unidad en el ábaco y sus cuentas; así las cuentas se mueven en CSS y siempre encajan.
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lago-arte'))
arg = [a for a in sys.argv[1:] if not a.startswith('--')]; RAPIDO = '--rapido' in sys.argv
sys.argv = sys.argv[:1]
from base import *
SALIDA = arg[0]; os.makedirs(SALIDA, exist_ok=True)
PX = 130; ELEV = math.radians(9)

def escena(ancho, alto, elev=ELEV, centro=(0, 0, 0), px=PX):
    O.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 24 if RAPIDO else 110
    s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'
    s.view_settings.exposure = .55
    s.render.resolution_x = round(ancho*px); s.render.resolution_y = round(alto*px); s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear()
    # Cielo degradado: claro arriba y cálido al fondo, para que laca y oro tengan qué reflejar
    tc = t.nodes.new('ShaderNodeTexCoord'); sep = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); b = t.nodes.new('ShaderNodeBackground'); o = t.nodes.new('ShaderNodeOutputWorld')
    t.links.new(tc.outputs['Generated'], sep.inputs[0]); t.links.new(sep.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], b.inputs[0]); t.links.new(b.outputs[0], o.inputs[0])
    e = r.color_ramp.elements; e[0].position = .25; e[0].color = (.12, .07, .04, 1); e[1].position = .8; e[1].color = (1, .9, .72, 1); x = e.new(.52); x.color = (.62, .45, .28, 1); b.inputs[1].default_value = .75
    def foco(loc, tam, w, col, mira=(0, 0, 0)):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = tam; l.energy = w; l.color = col
        q = bpy.data.objects.new('l', l); s.collection.objects.link(q); q.location = loc; q.rotation_euler = (Vector(mira)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    foco((-6, -8, 8), (4, 4), 1100, (1, .93, .8)); foco((7, -5, 3), (1.4, 7), 380, (1, .78, .5)); foco((0, 6, 7), (8, 2), 500, (.75, 1, .85)); foco((-2, -9, 1.5), (7, .7), 130, (1, 1, 1))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(ancho, alto); q = bpy.data.objects.new('c', c); s.collection.objects.link(q); s.camera = q
    d = Vector((0, -math.cos(elev), math.sin(elev))); q.location = Vector(centro)+d*30; q.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
def saca(nombre):
    bpy.context.scene.render.filepath = f'{SALIDA}/{nombre}.png'; O.render.render(write_still=True); print('✓', nombre, flush=True)

def laca(a, b, rug=.16, brillo=0):
    m = M('laca'); r = m.ruido(m.pos(), .9, 5, .6)
    c = m.rampa(r, [(.3, a), (.7, b)])
    return m.fin(Base_Color=c, Emission_Color=c, Emission_Strength=brillo, Roughness=rug, Coat_Weight=1, Coat_Roughness=.04, Normal=m.bump(m.ruido(m.pos(), 5, 3), .05, .02))
def salpicado():
    # Laca negra con polvo de oro (洒金)
    m = M('salpicado'); v = m.n('TexVoronoi', {'Vector': m.pos((1, 1, 1)), 'Scale': 9}).outputs[0]; n = m.ruido(m.pos(), .8, 4)
    f = m.mate('MULTIPLY', m.rampa(v, [(.1, 1), (.17, 0)]), m.rampa(n, [(.46, 0), (.62, 1)]))
    col = m.n('Mix', {0: f}, data_type='RGBA'); col.inputs[6].default_value = srgb('#3a0b12'); col.inputs[7].default_value = srgb('#f0c060')
    return m.fin(Base_Color=col.outputs[2], Metallic=f, Roughness=.62)
def ruyi(x, y, z, e, mat, rot=0):
    # Cabeza de ruyi: tres volutas de oro
    for dx, dz, r in ((0, .16, .17), (-.19, 0, .14), (.19, 0, .14)):
        c, s = math.cos(rot), math.sin(rot); X, Z = dx*c-dz*s, dx*s+dz*c
        toro(x+X*e, y, z+Z*e, r*e, .052*e, mat); bola(x+X*e, y, z+Z*e, .06*e, mat)

PASO, CTA, ALTO_CTA = 1.74, 1.56, .5
def medidas(n, W, alto, PIE, HT, HC, VIGA):
    # Dónde cae cada cosa, en % de la imagen: pásalo a MEDIDAS en components/unidad/guia/Abaco.jsx si cambia el marco
    A, H, c, s = W+.5, alto+1.5, math.cos(ELEV), math.sin(ELEV); v = lambda z, y=.02: round(100*(.5-((z-alto/2-.42)*c+y*s)/H), 2)
    print('MEDIDAS', n, dict(proporcion=round(A/H, 4), x=[round(50+100*(i-(n-1)/2)*PASO/A, 2) for i in range(n)], suelo=v(PIE), viga=[v(PIE+HT), v(PIE+HT+VIGA)], techo=v(PIE+HT+VIGA+HC), placa=v(PIE/2+.01, -.4), cuenta=[round(100*(CTA+.14)/A, 2), round(100*ALTO_CTA*c/H, 2), round(100*(ALTO_CTA+.24)/H, 2)]), flush=True)
def abaco(n):
    W = n*PASO+.86; # hueco interior: n varillas
    H_TIERRA, H_CIELO, VIGA, PIE, TECHO = 6*ALTO_CTA, 3*ALTO_CTA, .24, .98, .4
    alto = PIE+H_TIERRA+VIGA+H_CIELO+TECHO; escena(W+.5, alto+1.5, centro=(0, 0, alto/2+.42)); medidas(n, W, alto, PIE, H_TIERRA, H_CIELO, VIGA)
    ne = laca('#3a0d0e', '#571616', .2); oro = laton(.2); rojo = laca('#7d0a18', '#a81226'); int = W-.5
    caja(0, .32, PIE+(alto-PIE-TECHO)/2, int, .12, alto-PIE-TECHO+.1, salpicado(), .01)
    for s in (-1, 1):
        caja(s*(W/2-.17), 0, alto/2, .34, .62, alto, ne, .07, 5); caja(s*(W/2-.36), -.2, PIE+(alto-PIE-TECHO)/2, .035, .1, alto-PIE-TECHO, oro, .012)
    caja(0, 0, alto-TECHO/2, W, .66, TECHO, ne, .07, 5); caja(0, 0, PIE/2, W, .7, PIE, ne, .07, 5)
    caja(0, -.02, PIE+H_TIERRA+VIGA/2, int, .5, VIGA, rojo, .05, 4)
    for z, g in ((alto-TECHO+.01, .035), (PIE-.01, .035)): caja(0, -.33, z, int, .06, g, oro, .012)
    for s in (-1, 1): caja(0, -.255, PIE+H_TIERRA+VIGA/2+s*.1, int, .03, .022, oro, .006)
    # Cantoneras y remate de ruyi
    for sx in (-1, 1):
        for z, h in ((alto-.24, .56), (.24, .56)):
            caja(sx*(W/2-.25), -.02, z, .58, .74, h, oro, .06, 5)
            ruyi(sx*(W/2-.25), -.41, z-.03, .9, oro)
        caja(sx*(W/2-.17), -.02, PIE+H_TIERRA+VIGA/2, .4, .7, .34, oro, .05, 4)
        caja(sx*(W/2-.42), 0, -.07, .7, .8, .16, oro, .05, 4)
    # Remate: nubes de oro a los lados de una perla de jade
    caja(0, 0, alto+.05, 1.7, .5, .12, oro, .05, 4); ruyi(0, -.05, alto+.4, 1.9, oro); bola(0, -.16, alto+.42, .2, laca('#0d7a58', '#35b98a', .1))
    for s in (-1, 1): voluta(s*.95, -.02, alto+.3, .24, s, oro, .2)
    for i in range(n):
        x = (i-(n-1)/2)*PASO
        cil(x, .02, PIE+(alto-PIE-TECHO)/2, .055, alto-PIE-TECHO, oro, 'Z', .004)
        # Placa de la cifra (el número lo pone la pantalla)
        caja(x, -.35, PIE/2+.01, 1.16, .07, .66, oro, .035, 4); caja(x, -.375, PIE/2+.01, 1.04, .05, .54, laca('#22070a', '#3a0b10', .3), .02)
        cil(x, -.27, PIE+H_TIERRA+VIGA/2, .055, .05, oro, 'Y', .01)
    saca(f'abaco-{n}')
def cuenta(nombre, a, b):
    escena(CTA+.14, ALTO_CTA+.24)
    R, h = CTA/2, ALTO_CTA/2
    perfil = [(.11, h*.97), (.3*R, h*.99), (.52*R, h*.86), (.74*R, h*.6), (.91*R, h*.3), (.985*R, h*.1), (.985*R, -h*.1), (.91*R, -h*.3), (.74*R, -h*.6), (.52*R, -h*.86), (.3*R, -h*.99), (.11, -h*.97)]
    giro(perfil, laca(a, b, .12)); saca(nombre)
def mesa():
    # Se estira por el centro: los extremos llevan la cantonera
    escena(13, 3.1, centro=(0, -1.9, -.62)); oro = laton(.22)
    caja(0, 0, -.18, 12.7, 4.6, .36, laca('#5e0b14', '#7e101e', .1), .08, 5)
    caja(0, -2.31, -.18, 12.5, .05, .05, oro, .015)
    caja(0, .1, -.86, 12.2, 4.1, 1, laca('#43080f', '#5d0c18', .22), .05, 4)
    for z in (-.44, -1.3): caja(0, -1.97, z, 12.2, .06, .045, oro, .012)
    for s in (-1, 1): caja(s*6.1, -2.1, -.18, .8, .52, .44, oro, .07, 5); ruyi(s*6.08, -2.38, -.2, .75, oro)
    saca('mesa')
def tablilla(nombre, a, b, brillo=.12):
    escena(4.2, 1.9, math.radians(4), px=100); oro = laton(.2)
    caja(0, .02, 0, 4, .4, 1.68, oro, .17, 7); caja(0, -.05, 0, 3.8, .4, 1.48, laca(a, b, .2, brillo), .13, 6)
    o = caja(0, -.255, 0, 3.6, .02, 1.28, oro, .008); m = o.modifiers.new('w', 'WIREFRAME'); m.thickness = .03; m.use_replace = True
    saca(nombre)
def manzana():
    escena(2.2, 2.3, math.radians(16), (0, 0, .05), 110)
    m = M('piel'); g = m.n('TexGradient', {'Vector': m.pos((1, 1, .55), (0, 0, .5))}); r = m.ruido(m.pos((5, 5, .6)), 2.2, 6)
    piel = m.fin(Base_Color=m.rampa(r, [(.32, '#8d0a14'), (.56, '#cf1a22'), (.76, '#ee7a3a')]), Roughness=.2, Coat_Weight=.8, Coat_Roughness=.08, Subsurface_Weight=.08)
    pts = []
    for k in range(25):
        t = math.pi*k/24; rr = math.sin(t)*(1+.12*math.cos(t)); z = math.cos(t)*.86
        z -= .34*math.exp(-(rr/.34)**2)*(1 if t < 1.2 else 0); z += .16*math.exp(-(rr/.3)**2)*(1 if t > 2 else 0); pts.append((max(rr*.96, .001), z))
    giro(pts, piel); cil(.05, 0, .8, .045, .5, madera(0), 'Z').rotation_euler = (0, .28, 0)
    h = bola(.42, -.05, .98, .36, laca('#3f7a1e', '#6fae33', .35), (1, .5, .16)); h.rotation_euler = (.3, -.35, .2); saca('manzana')
def libro():
    escena(2.3, 2.3, math.radians(24), (0, 0, 0), 110); az = laca('#123f86', '#1e5fb8', .35); oro = laton(.22)
    O.object.empty_add(); e = C.object
    ps = [caja(0, 0, .2, 1.25, 1.7, .09, az, .03), caja(0, 0, -.2, 1.25, 1.7, .09, az, .03), caja(.05, 0, 0, 1.12, 1.58, .33, papel(), .015), caja(-.6, 0, 0, .1, 1.7, .46, az, .045), caja(.12, 0, .25, .62, .9, .02, papel(), .005), caja(.12, 0, .257, .44, .66, .02, laca('#8f0c21', '#b3122b'), .005)]
    ps += [caja(.6, s*.82, .2, .14, .14, .12, oro, .02) for s in (-1, 1)]
    for o in ps: o.parent = e
    e.rotation_euler = (math.radians(38), math.radians(-8), math.radians(24)); saca('libro')
def silla():
    escena(2.0, 2.9, math.radians(17), (0, 0, 1.18), 110); m = laca('#6e2410', '#97391a', .28); oro = laton(.2)
    O.object.empty_add(); e = C.object; ps = [caja(0, 0, .95, 1.1, 1, .1, m, .03), caja(0, 0, 1.01, .92, .82, .06, laca('#0c5a3c', '#14805a', .5), .03)]
    for x in (-1, 1):
        ps += [caja(x*.49, -.44, .47, .1, .1, .94, m, .02), caja(x*.49, .44, 1.2, .1, .1, 2.4, m, .02), caja(x*.49, 0, .28, .06, .84, .06, m, .01)]
    ps += [caja(0, .44, 2.3, 1.36, .12, .16, m, .05), caja(0, .44, 1.62, .34, .05, 1.25, m, .02), toro(0, .4, 1.8, .11, .03, oro), caja(0, -.44, .28, .9, .06, .06, m, .01)]
    for o in ps: o.parent = e
    e.rotation_euler = (0, 0, math.radians(-30)); saca('silla')
def farol():
    escena(2.0, 3.0, math.radians(8), (0, 0, -.22), 110); oro = laton(.2)
    m = M('seda'); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; f = m.rampa(m.mate('ADD', m.mate('MULTIPLY', z, .5), .5), [(.1, '#8f0c12'), (.45, '#f0481c'), (.9, '#a80f16')])
    seda = m.fin(Base_Color=f, Roughness=.5, Emission_Color=f, Emission_Strength=.8)
    bola(0, 0, 0, .86, seda, (1, 1, .82))
    for k in range(14):
        t = toro(0, 0, 0, .868, .012, oro, (math.pi/2, 0, math.pi*k/14)); t.scale = (1, .82, 1)
    for s in (-1, 1): cil(0, 0, s*.7, .4, .14, oro, 'Z', .03)
    toro(0, 0, .92, .13, .025, oro); cil(0, 0, -.88, .03, .3, oro, 'Z'); bola(0, 0, -1.02, .09, laca('#0c5a3c', '#2aa078')); cil(0, 0, -1.3, .09, .5, liso('#c8102e', .7), 'Z', .03); saca('farol')

TODO = {'abaco-2': lambda: abaco(2), 'abaco-3': lambda: abaco(3), 'cuenta-roja': lambda: cuenta('cuenta-roja', '#a10d1c', '#dc2a2c'), 'cuenta-jade': lambda: cuenta('cuenta-jade', '#0d7a58', '#35b98a'), 'cuenta-oro': lambda: cuenta('cuenta-oro', '#c9851a', '#f5bf4a'),
  'mesa': mesa, 'tablilla-roja': lambda: tablilla('tablilla-roja', '#8c0b1b', '#b81528'), 'tablilla-jade': lambda: tablilla('tablilla-jade', '#0a5840', '#12795a'), 'tablilla-oro': lambda: tablilla('tablilla-oro', '#f7d68a', '#ffe9b0', .75), 'tablilla-azul': lambda: tablilla('tablilla-azul', '#123f86', '#1c58ad'),
  'tablilla-rosa': lambda: tablilla('tablilla-rosa', '#8f1650', '#c2357a'),
  'manzana': manzana, 'libro': libro, 'silla': silla, 'farol': farol}
if __name__ == '__main__':
    for q in (TODO if arg[1:] in ([], ['todas']) else arg[1:]): TODO[q]()
