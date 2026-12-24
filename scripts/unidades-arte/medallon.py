# Cuencos de los medallones: laca oscura, aro y luz propia de cada nivel, en tres estados. Uso: python medallon.py SALIDA [A1-pendiente …] [--muestras=N] → med-A1-pendiente.png… (480 px, con transparencia)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from formas import *
ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; OP = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[1:] if a.startswith('--'))
# fondo hondo, fondo claro, luz de la corona
NIV_ = {'A1': ('#03261c', '#0b6a48', '#4dffa8'), 'A2': ('#1c0a34', '#5a1f8c', '#ff7ad0'), 'B1': ('#06203e', '#1a5fa8', '#7fd4ff'), 'B2': ('#360a12', '#a01c2c', '#ff8a3c')}
def cuenco(k, est):
    nueva(); a, b, c = NIV_[k]; hecho, curso = est == 'hecha', est == 'curso'; f = {'pendiente': .62, 'curso': 1., 'hecha': 1.05}[est]; mundo(.7*f, '#24263e', '#ffe9c4'); luz('AREA', (-4, -6, 6), 520*f, '#fff0d6', 2.6); luz('AREA', (5, -4, 0), 150*f, '#a9bfff', 3)
    m = M('laca'); r = m.ruido(m.pos(), 1.1, 5, 1.6); d = m.n('VectorMath', {0: m.pos((1, 0, 1))}, operation='LENGTH').outputs['Value']; q = m.mate('ADD', m.mate('DIVIDE', d, 1.35), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .5), .35)); g = m.ruido(m.pos(), 46, 2)
    base_ = m.rampa(q, [(.10, b if not hecho else '#8a5410'), (.95, a if not hecho else '#3a1a04')]); col = m.n('MixRGB', {0: m.rampa(g, [(.66, 0.), (.74, .5)]), 1: base_, 2: srgb('#e8b655')}).outputs[0]
    la = m.fin(Base_Color=col, Roughness=.3, Coat_Weight=1, Coat_Roughness=.08, Emission_Color=srgb(b if not hecho else '#e08a18'), Emission_Strength=m.mate('MULTIPLY', m.n('Clamp', {0: m.mate('SUBTRACT', 1, m.mate('DIVIDE', d, 1.25))}).outputs[0], {'pendiente': .05, 'curso': .9, 'hecha': .75}[est]))
    n0 = nuevos(lambda: giro([(0, .42), (.5, .39), (.9, .27), (1.18, .06), (1.30, -.10)], la, n=96)); gira(n0, math.pi/2, 'X')
    ar = {'pendiente': laton(.34, False), 'curso': laton(.16), 'hecha': oro()}[est]; toro(0, 0, 0, 1.44, .155, ar); toro(0, -.10, 0, 1.31, .035, ar); toro(0, -.05, 0, 1.60, .03, ar); cil(0, .2, 0, 1.46, .2, ebano())
    eb = laca('A2') if hecho else liso('#1a0c0c', .25, Coat_Weight=1); toro(0, -.115, 0, 1.44, .062, eb)
    for i in range(24): z = 2*math.pi*i/24; bola(1.44*math.cos(z), -.165, 1.44*math.sin(z), .034 if i % 6 else .001, ar)
    for i in range(4): z = math.pi/2*i; bola(1.44*math.cos(z), -.16, 1.44*math.sin(z), .085, jade() if est != 'pendiente' else liso('#2c4a40', .4), (1, .6, 1))
    if curso: toro(0, -.12, 0, 1.27, .024, emite(c, 5)); luz('POINT', (0, -.5, -.9), 28, c, .4); luz('POINT', (0, -.6, .8), 22, c, .4)
    if hecho: toro(0, -.12, 0, 1.27, .022, emite('#ffd470', 3.2)); luz('POINT', (0, -.8, .3), 26, '#ffc040', .5)
    s = C.scene; s.cycles.samples = int(OP.get('muestras', 48)); s.view_settings.exposure = .4; orto(3.32, 480, 480, (0, -10, .9), (0, 0, 0)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = f'{ARG[0]}/med-{k}-{est}.png'; O.render.render(write_still=True); print('LISTO', k, est, flush=True)
if __name__ == '__main__':
    os.makedirs(ARG[0], exist_ok=True)
    for x in ARG[1:] or [f'{k}-{e}' for k in NIV_ for e in ('pendiente', 'curso', 'hecha')]: cuenco(*x.split('-'))
