# Muebles de Lecciones y Práctica: la hoja de puerta de las hornacinas, su marco y el bloque de la escalinata, con volumen de verdad.
# Uso: python scripts/guia-arte/sala.py SALIDA [hoja marco peldano] [--rapido] · luego: python scripts/guia-arte/publicar.py SALIDA
from escenas import *

def aldaba(x, z, oro, y=-.2):
    # Cabeza de león con argolla (铺首)
    cil(x, y, z, .34, .1, oro, 'Y', .04); bola(x, y-.08, z, .22, oro, (1, .7, .95))
    for s in (-1, 1): bola(x+s*.2, y-.05, z+.18, .1, oro); bola(x+s*.09, y-.22, z+.06, .035, liso('#220000', .3))
    for k in range(9): a = R(20+140*k/8); toro(x+.31*math.cos(a), y-.03, z+.31*math.sin(a), .06, .03, oro)
    toro(x, y-.13, z-.26, .2, .036, oro, (R(80), 0, 0))
def hoja():
    # Hoja izquierda: se refleja en CSS para la derecha
    escena(2.2, 3.4, 0, px=150); oro = laton(.18); rojo = laca('#7d0a18', '#b01528', .14, .1); osc = laca('#4d0710', '#6e0c18', .2)
    caja(0, 0, 0, 2.2, .24, 3.4, osc, .03); caja(0, -.05, 0, 1.98, .26, 3.18, rojo, .05, 5)
    o = caja(0, -.19, 0, 1.8, .02, 3.0, oro, .01); w = o.modifiers.new('w', 'WIREFRAME'); w.thickness = .05
    for i in range(4):
        for j in range(6):
            x, z = -.63+.42*i, -1.2+.48*j
            if i == 3 and 1 < j < 4: continue
            q = giro([(0, .13), (.05, .125), (.1, .09), (.125, .03), (.15, 0), (0, 0)], oro); q.rotation_euler = (R(90), 0, 0); q.location = (x, -.18, z)
    aldaba(.62, .02, oro)
    saca('hoja')
def peldano():
    # Bloque de laca con huella visible arriba, canto de oro, zócalo de ruyi y un panel con nube y perla en relieve. Se corta por abajo según la altura
    escena(4, 9, R(14), (0, 0, -3.9), px=130); oro = laton(.18); rojo = laca('#8c0b1b', '#bf1a2e', .16, .16); osc = laca('#4a0710', '#6a0b16', .24, .08)
    caja(0, 1.2, -.12, 4.02, 2.6, .24, laca('#a01226', '#d62a3c', .1, .2), .04, 4)          # huella
    caja(0, -.13, -.13, 4.02, .1, .26, oro, .04, 5)                                          # canto
    for k in range(9): x = -1.78+.445*k; toro(x, -.2, -.14, .06, .02, oro)
    caja(0, .02, -5, 4.02, .1, 9.4, osc, 0); caja(0, -.04, -.44, 4.02, .1, .2, rojo, .03)
    for k in range(7): ruyi(-1.68+.56*k, -.12, -.5, .62, oro)
    for s in (-1, 1): cil(s*1.86, -.05, -5.2, .1, 9.2, oro, 'Z', .01); caja(s*1.86, -.06, -.8, .34, .3, .2, oro, .05)
    caja(0, -.03, -5.1, 3.4, .12, 8.6, rojo, .04)
    o = caja(0, -.1, -5.1, 3.2, .02, 8.4, oro, .01); w = o.modifiers.new('w', 'WIREFRAME'); w.thickness = .045
    for z, e in ((-1.75, 1.0), (-4.1, 1.0), (-6.4, 1.0)):
        bola(0, -.18, z, .3, laca('#0d7a58', '#35b98a', .1, .1), (1, .6, 1)); toro(0, -.14, z, .36, .05, oro)
        for s in (-1, 1): voluta(s*.75, -.12, z-.08, .42*e, s, oro, .13); voluta(s*.62, -.12, z+.38, .24*e, -s, oro, .15)
    saca('peldano')
TODO3 = {'hoja': hoja, 'peldano': peldano}
if __name__ == '__main__':
    for q in (arg[1:] or TODO3): TODO3[q]()
