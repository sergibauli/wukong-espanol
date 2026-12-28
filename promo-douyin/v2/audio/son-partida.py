# son-partida.py → son/partida.wav : prueba con sonido de la partida entera (efectos de partida-son.py)
import re, numpy as np
src = open('/home/user/wukong-espanol/promo-douyin/v2/audio/mezcla-v3.py').read().split('\n')
pre = '\n'.join(l for l in src[:20] if not l.startswith('stem,'))
import sys; sys.argv = ['x', 'son', 'web2']; exec(pre[:pre.index('TV = ')] if 'TV = ' in pre else pre)
DUR = 28.125; N = int(DUR * R); J = 'j/'; V0 = 0; fx = np.zeros((N, 2)); mm = np.zeros((N, 2))
for l in src:
    if re.match(r'(T = lambda|def (est|golpe|soplo|sube|trueno|cristal|metal|campana|pisada|silba)|g = \{\}; ju)', l): 
        i = src.index(l); b = [l]
        for k in src[i + 1:]:
            if k.startswith('    '): b.append(k)
            else: break
        exec('\n'.join(b))
U = 0.; du = abre('web2/public/juegos/viaje/musica/duelo.mp3', 'atrim=start=0.5,rubberband=tempo=0.86486'); at = abre('web2/public/juegos/viaje/musica/duelo-ataque.mp3'); du = np.tile(du, (3, 1)); at = np.tile(at, (2, 1))
exec(open('/home/user/wukong-espanol/promo-douyin/v2/audio/partida-son.py').read()); nm = lambda x, r: x * r / max(1e-9, np.sqrt((x ** 2).mean()))
pon(mm, nm(du, .12)[:N], 0, 1.); [pon(mm, nm(at, .12)[:int(n * R)] * np.minimum(1, np.minimum(np.arange(int(n * R)), np.arange(int(n * R))[::-1]) / 2400)[:, None], t, .8) for t, n in ((P4 + A_['carga'], 4.), (P6 + 1.4, 4.4))]
T_ = np.arange(N) / R; h = np.ones(N)
for a, b in SUELTA: h *= 1 - .92 * np.interp(T_, [a - .16, a - .05, b - .01, b], [0, 1, 1, 0]); h *= 1 - .5 * np.interp(T_, [a - 1.3, a - .3, a, a + .01], [0, 1, 1, 0])
mm *= h[:, None]; x = mm * .30 + fx * .5; x[-1200:] *= np.linspace(1, 0, 1200)[:, None]; print('pico previo', np.abs(x).max()); x = np.tanh(x * 1.1); wavfile.write('son/partida.wav', R, (x / np.abs(x).max() * .82 * 32767).astype('<i2'))
