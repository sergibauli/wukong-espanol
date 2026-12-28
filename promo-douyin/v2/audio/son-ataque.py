# son-ataque.py → son/ataque.wav  (tiempos de A en viaje60-ataque.js)
import re, numpy as np
src = open('/home/user/wukong-espanol/promo-douyin/v2/audio/mezcla-v3.py').read().split('\n')
pre = '\n'.join(l for l in src[:20] if not l.startswith('stem,'))
import sys; sys.argv = ['x', 'son', 'web2']; exec(pre[:pre.index('TV = ')] if 'TV = ' in pre else pre)
DUR = 6.0; N = int(DUR * R); J = 'j/'; V0 = 0; fx = np.zeros((N, 2)); mm = np.zeros((N, 2))
for l in src:
    if re.match(r'(T = lambda|def (est|golpe|soplo|sube|trueno|cristal|metal|campana|pisada|silba)|g = \{\}; ju)', l): 
        i = src.index(l); b = [l]
        for k in src[i + 1:]:
            if k.startswith('    '): b.append(k)
            else: break
        exec('\n'.join(b))
A = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(r'export const A = \{(.*?)\}', open('/home/user/wukong-espanol/promo-douyin/v2/film/viaje60-ataque.js').read()).group(1))}
du = abre('web2/public/juegos/viaje/musica/duelo-ataque.mp3'); pon(mm, du[:N], 0, 1.0); dc = A['da']; da = dc + .133
[real('choca-0', x, v, p, .08) for x, v, p in ((.12, .8, .2), (.33, 1., .3), (A['cae'], 1.7, .1), (A['cae'] + .16, .7, 0))]; q(golpe(56, .8, .4), A['cae'], .7); q(campana((1046, 1318, 1568), .05), A['cae'] + .1, .5)
n = A['lanza'] - A['carga']; q(sube(n, 90, 1500), A['carga'], .9); real('grune', A['carga'] + .1, 1.3); real('fuego-0', A['carga'] + .35, .9, -.2, .1); q(fil(trueno(1.3), 700), A['carga'] + .2, .35)
real('laca-golpe', A['lanza'] - .02, 1.2, 0, .05); q(golpe(52, .9, .6), A['lanza'], .9); q(soplo(.75, 260, 5200, .6), A['lanza'] - .1, 1.); real('ruge-1', A['cielo'] - .15, 1.2, -.3)
q(soplo(.42, 300, 3800, .5), A['baja'] - .02, .9, .3); q(soplo(.3, 6500, 240, .9), dc - .26, 1.4); q(metal(1.2, 330), dc, .9); q(golpe(64, .5, .8), dc, 1.); q(metal(.6, 392), A['baja'], .35)
q(golpe(30, 2.4, 1.), da, 1.7); q(trueno(2.4), da, .85); q(metal(2.6, 147), da, .9); q(cristal(1.8, 60), da + .06, .9); real('choca-0', da, 1.4, 0, .08); [q(golpe(70 + 9 * i, .4, .5), da + x, .35, p) for i, (x, p) in enumerate(((.42, .3), (.6, -.4), (.83, .2)))]
q(cristal(.9, 34), A['lento'] + .22, .8); q(campana((1568, 1175, 784), .09), A['lento'] + .24, .5)
T_ = np.arange(N) / R; h = 1 - .9 * np.interp(T_, [dc - .12, dc - .05, da - .01, da], [0, 1, 1, 0]); mm *= h[:, None]
x = mm * .30 / max(1e-9, np.sqrt((mm ** 2).mean()) / .12) + fx * .5; x[-2400:] *= np.linspace(1, 0, 2400)[:, None]; p = np.abs(x).max(); x = np.tanh(x * 1.1); wavfile.write('son/ataque.wav', R, (x / np.abs(x).max() * .84 * 32767).astype('<i2')); print('pico previo', p)
