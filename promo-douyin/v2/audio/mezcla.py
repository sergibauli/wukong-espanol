# Junta voz, frases en español, música y efectos. Uso: python3 v2/audio/mezcla.py CARPETA → CARPETA/completa.wav y CARPETA/sin-musica.wav
import sys, os, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
R = 48000; X = 1.875; S = sys.argv[1]; A = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: wavfile.read(f)[1].astype(float) / 32768
ini = dict(problema=0, mono=1.5, revela=4, ruta=7, unidades=9.5, lago=18.5, dialogo=22.5, pron=26.5, pron2=30.5, dicc=34.5, dicc2=39.5, examen=43.5, examen2=48.5, tv=52.5, juegos=56, todo=102, cierre=104)
ini = {k: v + (13 if k == 'dialogo' else 16 if v > 22 else 0) for k, v in ini.items()}; ini.update(torre=22.5, guiaviva=27.5, tesoros=30.5, teatro=33.5, sala=39.5)  # salas nuevas
V = [('problema', .15, 'gancho1'), ('mono', .22, 'gancho2'), ('revela', .4, 'revela1'), ('revela', 3.0, 'revela2'), ('ruta', .25, 'ruta1'), ('unidades', .5, 'unidades1'), ('unidades', 5.0, 'unidades2'), ('unidades', 11.3, 'unidades3'), ('lago', .0, 'lago1'), ('lago', 2.07, 'lago2'), ('torre', .35, 'torre1'), ('torre', 6.6, 'torre2'), ('guiaviva', .35, 'guia1'), ('tesoros', .2, 'tesoro1'), ('teatro', .3, 'teatro1'), ('dialogo', .15, 'dialogo1'), ('sala', .9, 'sala1'), ('pron', .25, 'pron1'), ('pron', 2.5, 'pron2'), ('dicc', .4, 'dicc1'), ('dicc', 3.95, 'dicc2'), ('examen', .3, 'examen1'), ('examen', 3.85, 'examen2'), ('examen', 6.2, 'examen3'), ('tv', .3, 'tv1'), ('juegos', .15, 'juegos1'), ('juegos', 33.40, 'viaje1'), ('juegos', 38.60, 'viaje2'), ('juegos', 43.30, 'viaje3'), ('juegos', 52.20, 'viaje4'), ('juegos', 55.95, 'estelar1'), ('juegos', 63.45, 'estelar2'), ('juegos', 70.95, 'estelar3'), ('juegos', 80.90, 'juegos2'), ('pron2', .3, 'pron3'), ('pron2', 4.1, 'pron4'), ('dicc2', .25, 'dicc3'), ('dicc2', 3.9, 'dicc4'), ('examen2', .08, 'examen4'), ('examen2', 3.95, 'examen5'), ('juegos', 3.45, 'juegos3'), ('juegos', 10.9, 'juegos4'), ('juegos', 14.65, 'nuevo1'), ('juegos', 20.3, 'nuevo2'), ('juegos', 25.95, 'nuevo3'), ('todo', .3, 'todo1'), ('cierre', .4, 'cierre1'), ('cierre', 3.9, 'cierre2')]
# corte = segundos que se usan del audio (la frase se apaga ahí)
ES = [('dialogo', 2.95, 'marta', 2.42), ('dialogo', 5.42, 'javier', 1.95), ('pron', 5.68, 'rra', .57), ('pron', 6.45, 'perro', .63), ('dicc', 6.74, 'gato', .71), ('dicc', 7.6, 'sofa', 2.25)]
mus, fx = rd(f'{S}/musica.wav').T, rd(f'{S}/efectos.wav').T; N = mus.shape[1]; voz = np.zeros(N)
def hp(x, f): return sosfilt(butter(2, f / (R / 2), 'high', output='sos'), x)
def mete(x, t, nivel):
    x = x if x.ndim == 1 else x.mean(1); x = hp(x, 85); a = np.abs(x); act = x[a > a.max() * .06]; x = x * nivel / np.sqrt((act ** 2).mean()); x = np.tanh(x * 1.25) / 1.25; i = int(t * R); n = min(len(x), N - i); voz[i:i + n] += x[:n]
for e, t, f in V: mete(rd(f'{A}/voz/{f}.wav'), ini[e] * X + t, .2)
for e, t, f, c in ES: x = rd(f'{A}/es/{f}.wav')[:int(c * R)].copy(); k = 1500; x[-k:] *= np.linspace(1, 0, k); mete(x, ini[e] * X + t, .2)
b = 480; e = np.array([np.sqrt((voz[i:i + b] ** 2).mean()) for i in range(0, N, b)]); on = (e > .012).astype(float); on = np.array([on[max(0, i - 12):i + 16].max() for i in range(len(on))]); g = np.zeros_like(on); q = 0.
for i, x in enumerate(on): q += (x - q) * (.22 if x > q else .07); g[i] = q
g = np.interp(np.arange(N), np.arange(len(g)) * b, g); brillo = voz + .28 * hp(voz, 3200)
T = np.arange(N) / R; aire = np.ones(N)  # la música respira justo antes de cada puerta
for d in (34.69, 42.19, 51.56, 62.81, 74.06, 94.69, 111.56, 128.44, 135.0): aire *= 1 - .72 * np.interp(T, [d - .75, d - .4, d - .06, d], [0, 1, 1, 0])
mus = mus * aire * np.interp(T, [137, 138.5, 215, 217], [1, .86, .86, 1])
def final(x):
    p = np.abs(x).max(0); L = np.minimum(1, .8 / np.maximum(p, 1e-6)); w = 96; m = np.array([L[max(0, i - 240):i + 336].min() for i in range(0, N, w)]); k = np.ones(9) / 9; m = np.interp(np.arange(N), np.arange(len(m)) * w, np.convolve(np.pad(m, 4, 'edge'), k, 'valid')); return np.clip(x * m, -.87, .87)
for n, m in (('completa', 1), ('sin-musica', 0)): y = final(brillo * 1.0 + mus * m * .5 * (1 - .68 * g) + fx * (.8 if m else .7) * (1 - .45 * g)); wavfile.write(f'{S}/{n}.wav', R, (y.T * 32767).astype('<i2'))
print('voz ocupa', round(on.mean() * 100), '%')
