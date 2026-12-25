# Junta voz, frases en español, música y efectos. Uso: python3 v2/audio/mezcla.py CARPETA → CARPETA/completa.wav y CARPETA/sin-musica.wav
import sys, os, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
R = 48000; X = 1.875; S = sys.argv[1]; A = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: wavfile.read(f)[1].astype(float) / 32768
ini = dict(problema=0, mono=1.5, revela=4, ruta=7, unidades=9.5, lago=14.5, dialogo=18.5, pron=22.5, dicc=26.5, examen=31.5, tv=36.5, juegos=40, todo=46, cierre=48)
V = [('problema', .15, 'gancho1'), ('mono', .22, 'gancho2'), ('revela', .4, 'revela1'), ('revela', 3.0, 'revela2'), ('ruta', .25, 'ruta1'), ('unidades', .5, 'unidades1'), ('unidades', 4.0, 'unidades2'), ('lago', .25, 'lago1'), ('lago', 2.35, 'lago2'), ('dialogo', .15, 'dialogo1'), ('pron', .25, 'pron1'), ('pron', 2.5, 'pron2'), ('dicc', .4, 'dicc1'), ('dicc', 3.95, 'dicc2'), ('examen', .3, 'examen1'), ('examen', 3.85, 'examen2'), ('examen', 6.2, 'examen3'), ('tv', .3, 'tv1'), ('juegos', .15, 'juegos1'), ('juegos', 5.9, 'juegos2'), ('todo', .3, 'todo1'), ('cierre', .4, 'cierre1'), ('cierre', 3.9, 'cierre2')]
# corte = segundos que se usan del audio (la frase se apaga ahí)
ES = [('dialogo', 3.85, 'a', 2.28), ('dialogo', 6.0, 'b', 1.0), ('pron', 5.68, 'rra', .57), ('pron', 6.45, 'perro', .63), ('dicc', 6.15, 'gato', .71), ('dicc', 6.95, 'sofa', 2.25)]
mus, fx = rd(f'{S}/musica.wav').T, rd(f'{S}/efectos.wav').T; N = mus.shape[1]; voz = np.zeros(N)
def hp(x, f): return sosfilt(butter(2, f / (R / 2), 'high', output='sos'), x)
def mete(x, t, nivel):
    x = x if x.ndim == 1 else x.mean(1); x = hp(x, 85); a = np.abs(x); act = x[a > a.max() * .06]; x = x * nivel / np.sqrt((act ** 2).mean()); x = np.tanh(x * 1.25) / 1.25; i = int(t * R); n = min(len(x), N - i); voz[i:i + n] += x[:n]
for e, t, f in V: mete(rd(f'{A}/voz/{f}.wav'), ini[e] * X + t, .2)
for e, t, f, c in ES: x = rd(f'{A}/es/{f}.wav')[:int(c * R)].copy(); k = 1500; x[-k:] *= np.linspace(1, 0, k); mete(x, ini[e] * X + t, .2)
b = 480; e = np.array([np.sqrt((voz[i:i + b] ** 2).mean()) for i in range(0, N, b)]); on = (e > .012).astype(float); on = np.array([on[max(0, i - 12):i + 16].max() for i in range(len(on))]); g = np.zeros_like(on); q = 0.
for i, x in enumerate(on): q += (x - q) * (.22 if x > q else .07); g[i] = q
g = np.interp(np.arange(N), np.arange(len(g)) * b, g); brillo = voz + .28 * hp(voz, 3200)
def final(x):
    p = np.abs(x).max(0); L = np.minimum(1, .84 / np.maximum(p, 1e-6)); w = 96; m = np.array([L[max(0, i - 240):i + 336].min() for i in range(0, N, w)]); k = np.ones(9) / 9; m = np.interp(np.arange(N), np.arange(len(m)) * w, np.convolve(np.pad(m, 4, 'edge'), k, 'valid')); return np.clip(x * m, -.87, .87)
for n, m in (('completa', 1), ('sin-musica', 0)): y = final(brillo * 1.0 + mus * m * .5 * (1 - .68 * g) + fx * (.8 if m else .7) * (1 - .45 * g)); wavfile.write(f'{S}/{n}.wav', R, (y.T * 32767).astype('<i2'))
# corte corto: trozos de la película (segundos) cosidos en el compás; la música sigue seguida hasta el cierre
C = [(0, 6.5625), (7.5, 10.3125), (80.625, 85.3125), (93.75, 99.375)]; q = lambda a, b: slice(int(a * R), int(b * R)); une = lambda x, L: np.concatenate([(lambda y: (y.__setitem__((..., slice(0, 240)), y[..., :240] * np.linspace(0, 1, 240)), y.__setitem__((..., slice(-240, None)), y[..., -240:] * np.linspace(1, 0, 240)), y)[2])(x[..., q(a, b)].copy()) for a, b in L], -1)
bc, fc, gc = une(brillo, C), une(fx, C), une(g, C); mc = une(mus, [(0, 14.0625), (93.75, 99.375)]); n = min(bc.shape[-1], mc.shape[-1]); N = n; y = final(bc[:n] + mc[:, :n] * .5 * (1 - .68 * gc[:n]) + fc[:, :n] * .8 * (1 - .45 * gc[:n])); wavfile.write(f'{S}/corto.wav', R, (y.T * 32767).astype('<i2')); print('corto', round(n / R, 2), 's')
print('voz ocupa', round(on.mean() * 100), '%')
