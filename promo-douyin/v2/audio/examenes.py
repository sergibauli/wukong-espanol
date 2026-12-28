# Sonido de la sección de exámenes (film/examenes.js). Uso: python3 examenes.py CARPETA WEB SALIDA.wav
# CARPETA: musica.wav (musica.py), voz.wav (mezcla.py) y j/*.wav. WEB: la web, de donde sale la voz real del ejercicio de escuchar.
import sys, re, numpy as np
from scipy.io import wavfile
S, W, SAL = sys.argv[1:4]; pre = open(__file__.replace('examenes.py', 'mezcla-v4.py')).read()
B = .46875; X = 4 * B; R = 48000; rng = np.random.default_rng(5); FIN = 35 * X; N = int(FIN * R)
import subprocess as sp; from scipy.signal import butter, sosfilt
exec(pre[pre.index('def abre'):pre.index('stem, mus, voz')]); exec(pre[pre.index('T = lambda d'):pre.index('g = {}; ju')])
mus = abre(f'{S}/musica.wav'); m, fx, vz = (np.zeros((N, 2)) for _ in range(3)); ju = lambda n: abre(f'{S}/j/{n}.wav')
TI = [k * X for k in (2, 5, 11, 15.5, 23.5, 29, 32.5)]
t = 0
for a, n in [(22, 10), (43, 17), (60, 8)]: pon(m, corta(mus, a * X, (a + n) * X + .02, .004, .02), t * X); t += n
q = lambda x, t, v=1., p=0.: pon(fx, x, t, v, p); acorde = lambda k=1.: campana(tuple(f * k for f in (1046, 1318, 1568, 2093)), .06)
def tic(t, v=.7): q(campana((1568,), .01), t, v * .6); q(golpe(150, .12, .9), t, v * .5)
def vuelo(t, d=1.): q(soplo(d, 220, 4200, .6), t - d * .55, .8); q(golpe(46, .9), t + .28, .5)
# 0 · los pabellones caen a tiempo
q(soplo(.7, 300, 4200, .8), 0, .6)
for i in range(6): q(golpe(58 - 3 * i, 1.0), .62 + i * B / 2, .85); q(cristal(.5, 8), .64 + i * B / 2, .25, (-.4, .4)[i % 2])
a = TI[0]; q(sube(1.2, 180, 1300), a - 1.5, .4); q(golpe(40, 1.6, .9), a - .35, 1.); q(soplo(1.1, 90, 700, .4), a - .35, 1.1); q(acorde(), a + .1, .6); q(soplo(.5, 400, 3000), a + .75, .4); tic(a + 2.45, 1); q(acorde(1.12), a + 2.5, .6); tic(TI[1] - .95, 1)
# 1 · leer
a = TI[1]; vuelo(a - .1); tic(a + 3.225); tic(a + 3.925); q(golpe(70, .6), a + 3.975, .5); q(ju('jade-falla'), a + 3.975, .7); q(soplo(.5, 300, 4000), a + 4.575, .6); q(soplo(.25, 1800, 7000), a + 5.155, .8); q(cristal(.9, 24), a + 5.325, .8); q(golpe(52, .8), a + 5.325, .7); q(acorde(), a + 5.615, .8); q(soplo(.4, 400, 3600), a + 7.875, .5); tic(a + 8.125); q(campana((1318, 1568, 2093, 2637), .09), a + 8.525, .7)
# 2 · escuchar: gong y la voz del ejercicio (los tiempos van con los fotogramas grabados: ver marcos de «ex-oye»)
a = TI[2]; vuelo(a - .1); q(metal(3.4, 92), a + .35, 1.5); q(golpe(38, 1.9, .9), a + .35, 1.2)
VOZ = __import__('json').load(open(__file__.replace('audio/examenes.py', 'capturas/ex-oye/audio.json'))); V0 = a + 1.35
def habla(f, t, desde, hasta): x = abre(f'{W}/public/audio/dele/{f}'); x = fil(x, 85, 'high'); e = np.abs(x).mean(1); x = np.tanh(x * .19 / np.sqrt((x[e > e.max() * .06] ** 2).mean())); pon(vz, corta(x, desde, hasta, .02, .05), t)
D0 = int(sys.argv[4]) if len(sys.argv) > 4 else 66   # fotograma de audio.json por el que empieza el plano
orden = []
for i, x in enumerate(VOZ[D0:]):
    if x and (not orden or orden[-1][0] != x[0]): orden.append([x[0], i / 30, x[1], x[1]])
    if x: orden[-1][3] = x[1] + 1 / 30
LARGO = 4.2
for f, t0, d, h in orden:
    if t0 < LARGO: habla(f, V0 + t0, d, min(h, d + LARGO - t0))
tic(a + 6.05); tic(a + 6.55); q(ju('laca-acierta'), a + 6.6, .9); q(acorde(1.26), a + 6.62, .8); q(golpe(54, .8), a + 6.6, .6)
# 3 · escribir
a = TI[3]; vuelo(a - .1)
for i in range(32): t = a + .5 + i * .083 + rng.uniform(-.015, .015); x = soplo(.07, 1800, 6500, .4); q(x, t, .22 + .12 * rng.random(), rng.uniform(-.2, .2))
q(campana((2093, 2637), .06), a + 3.15, .7); tic(a + 3.95, 1); q(golpe(48, 1.2), a + 3.98, .8); q(sube(.9, 240, 1700), a + 4.1, .4)
def arreglo(t, c): q(soplo(.6, 250, 4200, .7), t - .1, .8); q(golpe(60, .6), t + .45, .4); q(soplo(.22, 1800, 7500), c - .17, .9); q(cristal(1., 28), c, .9); q(golpe(46, 1.1), c, .9); q(acorde(), c + .29, .9); q(metal(1.2, 392), c + .29, .25)
arreglo(a + 5.1, a + 5.9); arreglo(a + 8.6, a + 9.4); q(soplo(.6, 250, 4200, .7), a + 12.0, .8)
for i in range(5): q(campana((1318 * 2 ** (i * 2 / 12),), .01), a + 12.7 + i * B / 2, .8)
# 4 · hablar
a = TI[4]; vuelo(a - .1); tic(a + .75, 1); q(metal(1.8, 146), a + .75, .6)
for i in range(4): q(soplo(.8, 160, 900, .3), a + .8 + i * .8, .5)
tic(a + 4.05, 1); tic(a + 4.6, 1); q(sube(.8, 240, 1700), a + 4.6, .4); arreglo(a + 5.3, a + 6.15)
# 5 · resultado y subida
a = TI[5]; vuelo(a - .1); q(acorde(), a + 1.35, .7); q(golpe(50, 1.), a + 1.35, .7); q(soplo(.5, 300, 3600), a + 2.6, .5)
for i in range(8): q(ju('punto-%d' % (i % 4 * 2)), a + 1.4 + i * B / 2, .45, rng.uniform(-.4, .4))
a = TI[6]; q(soplo(1.8, 120, 3000, .6), a - .5, 1.); q(golpe(40, 1.8, .9), a + .95, 1.1); q(acorde(), a + .95, 1.); q(cristal(1.4, 40), a + 1., .7)
for i in range(6): q(campana((1046 * 2 ** ([0, 2, 4, 7, 9, 12][i] / 12),), .01), a + .7 + i * .12, .7)
# locución ya grabada (voz.wav sale de mezcla.py): (desde, hasta) en la película anterior → segundo de esta sección
loc = abre(f'{S}/voz.wav')
for d, h, t in [(111.80, 115.46, .5), (115.47, 117.60, TI[1] + 4.15), (120.98, 124.80, TI[3] + .5), (124.87, 128.40, TI[4] + .4)]: pon(vz, corta(loc, d, h, .02, .05), t)
# mezcla: la música se aparta de la voz
b = 480; e = np.array([np.sqrt((vz[i:i + b] ** 2).mean()) for i in range(0, N, b)]); on = (e > .02).astype(float); on = np.array([on[max(0, i - 14):i + 20].max() for i in range(len(on))]); gg = np.zeros_like(on); u = 0.
for i, x in enumerate(on): u += (x - u) * (.2 if x > u else .06); gg[i] = u
G = np.interp(np.arange(N), np.arange(len(gg)) * b, gg)[:, None]; y = m * .5 * (1 - .72 * G) + fx * .5 * (1 - .4 * G) + vz * .95; y *= 1.0
p = np.abs(y).max(1); L = np.minimum(1, .745 / np.maximum(p, 1e-6)); w = 96; mm = np.array([L[max(0, i - 240):i + 336].min() for i in range(0, N, w)]); y *= np.interp(np.arange(N), np.arange(len(mm)) * w, mm)[:, None]; y[-int(.25 * R):] *= np.linspace(1, 0, int(.25 * R))[:, None]
wavfile.write(SAL, R, (np.clip(y, -.8, .8) * 32767).astype('<i2')); print('voz', orden)
