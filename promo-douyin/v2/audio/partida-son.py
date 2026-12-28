# Efectos de la partida de duelo (tiempos de viaje60-partida.js). Se ejecuta con exec dentro de la mezcla o de son-partida.py: usa q, real, golpe, soplo… y U (segundo en que empieza la partida).
import re as _re
_f = open('/home/user/wukong-espanol/promo-douyin/v2/film/viaje60-ataque.js').read()
A_ = {k: float(v) for k, v in _re.findall(r'(\w+): ([\d.]+)', _re.search(r'export const A = \{(.*?)\}', _f).group(1))}
P2, P3, P4, P5, P6, P7 = (U + n * B for n in (5, 11, 16, 29, 39, 52)); SUELTA = []  # SUELTA: (contacto, estallido) de cada golpe, para callar la música justo antes
def impacto(dc, f0=30, v=1.7):
    da = dc + .133; SUELTA.append((dc, da)); q(golpe(64, .5, .8), dc, 1.); q(golpe(f0, 2.4, 1.), da, v); q(trueno(2.4), da, .85); [q(golpe(70 + 9 * i, .4, .5), da + x, .35, p) for i, (x, p) in enumerate(((.42, .3), (.6, -.4), (.83, .2)))]
# el escenario vacío: ruge el dragón, chasquea la grieta y arde el otro lado
real('ruge-1', U + .15, 1.4, -.3, .08); q(soplo(1.1, 240, 2600, .6), U + .5, .9, .2); q(cristal(.9, 20), U + .95, .5); q(fil(trueno(1.4), 1200), U + 1., .5); real('fuego-0', U + 1.4, 1.1, .1, .2); q(sube(.7, 140, 1900), P2 - .7, .6)
# tambor y VS
[q(golpe(44, 1.2, .7), P2 + k * B, v) for k, v in ((0, .6), (1, .8))]; q(golpe(34, 2.2, .9), P2 + 2 * B, 1.6); q(trueno(1.8), P2 + 2 * B, .6); q(soplo(.6, 300, 4200, .6), P2 + 2.6 * B, .9); q(golpe(36, 1.8, .9), P2 + 4 * B, 1.4); q(metal(2.2, 196), P2 + 4 * B, .7); q(cristal(1.2, 34), P2 + 4 * B + .03, .7)
# elegir bola
q(soplo(.4, 300, 3000), P3 - .1, .7); q(pisada(1), P3 + .3, .9); [q(campana((784 * 2 ** (n / 12),), 0), P3 + .4 + i * .09, .4) for i, n in enumerate((0, 4, 7, 12))]; q(campana((1046, 1568), .06), P3 + 1., .6); q(soplo(.35, 300, 4200, .8), P3 + 1.02, .8); q(golpe(46, 1.1, .7), P3 + 1.32, 1.1); q(metal(1.4, 294), P3 + 1.32, .7)
# el bastón
S0 = P4; dc = S0 + A_['da']; [real('choca-0', S0 + x, v, p, .08) for x, v, p in ((.1, .8, .2), (.27, 1., .3), (A_['cae'], 1.7, .1), (A_['cae'] + .16, .7, 0))]; q(golpe(56, .8, .4), S0 + A_['cae'], .7); q(campana((1046, 1318, 1568), .05), S0 + A_['cae'] + .1, .5)
n = A_['lanza'] - A_['carga']; q(sube(n, 90, 1500), S0 + A_['carga'], .9); real('grune', S0 + A_['carga'] + .1, 1.3); real('fuego-0', S0 + A_['carga'] + .35, .9, -.2, .1); q(fil(trueno(1.3), 700), S0 + A_['carga'] + .2, .35)
real('laca-golpe', S0 + A_['lanza'] - .02, 1.2, 0, .05); q(golpe(52, .9, .6), S0 + A_['lanza'], .9); q(soplo(.75, 260, 5200, .6), S0 + A_['lanza'] - .1, 1.); real('ruge-1', S0 + A_['cielo'] - .15, 1.2, -.3)
q(soplo(.42, 300, 3800, .5), S0 + A_['baja'] - .02, .9, .3); q(soplo(.3, 6500, 240, .9), dc - .26, 1.4); q(metal(1.2, 330), dc, .9); q(metal(.6, 392), S0 + A_['baja'], .35); impacto(dc); q(metal(2.6, 147), dc + .133, .9); q(cristal(1.8, 60), dc + .19, .9); real('choca-0', dc + .133, 1.4, 0, .08); q(cristal(.9, 34), S0 + A_['lento'] + .22, .8); q(campana((1568, 1175, 784), .09), S0 + A_['lento'] + .24, .5)
# la ventisca del rival
S0 = P5; dc = S0 + 5 * B; q(sube(1.05, 160, 2300), S0 + .7, .8); real('ruge-1', S0 + .75, 1.2, .3); q(cristal(1.1, 22), S0 + .9, .5); q(golpe(54, .8, .6), S0 + 1.85, .8); q(soplo(.6, 5200, 400, .8), dc - .5, 1.3, .2); impacto(dc, 38, 1.4); q(cristal(1.9, 80), dc + .14, 1.4); q(cristal(1.2, 40), dc + .8, .6); q(cristal(.9, 30), S0 + 5 * B + 1.32, .7); q(campana((784, 622, 523), .1), S0 + 5 * B + 1.34, .5)
# el rayo con un seis
S0 = P6; dc = S0 + 8 * B; q(soplo(.5, 300, 3600, .6), S0 + .1, .9); real('choca-0', S0 + .55, 1., .1, .08); real('choca-0', S0 + .98, 1.7, .1, .08); q(golpe(56, .8, .4), S0 + .98, .8); q(campana((1046, 1318, 1568, 2093), .06), S0 + 1.06, .8); q(sube(1.25, 90, 1700), S0 + 1.4, .95); real('grune', S0 + 1.5, 1.3); q(cristal(1.2, 20), S0 + 1.7, .4); real('laca-golpe', S0 + 2.62, 1.2, 0, .05); q(soplo(.8, 260, 5600, .6), S0 + 2.6, 1.); q(fil(trueno(1.), 900), S0 + 3.1, .5); impacto(dc, 28, 1.8); q(trueno(2.8), dc + .02, 1.3, .2); q(cristal(1.6, 60), dc + .5, .9); q(trueno(2.), dc + .45, .5, -.3); q(cristal(1., 44), dc + 1.41, .9); q(golpe(48, .9, .5), dc + 1.41, .7)
# victoria
S0 = P7; q(golpe(40, 1.6, .8), S0 + .3, 1.2); q(metal(2.4, 262), S0 + .3, .6); q(campana((1046, 1318, 1568, 2093, 2637), .07), S0 + .34, 1.1); real('laca-gana', S0 + .4, 1., 0, .1); q(golpe(44, 1.2, .8), S0 + 1.35, 1.1); q(cristal(1., 40), S0 + 1.35, .7); q(soplo(.45, 300, 5000, .8), S0 + 4 * B - .4, .9)
