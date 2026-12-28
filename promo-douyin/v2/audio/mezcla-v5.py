# Sonido de la quinta versión. Uso: python3 mezcla-v5.py CARPETA WEB [SONIDOS] → CARPETA/v5.wav y v5-sin-musica.wav. CARPETA y WEB, como en mezcla-v4.py.
# No repite tiempos a mano: rehace en memoria las pistas de mezcla-v4.py y de examenes.py y las coloca donde diga la lista de monta-v5.py.
#   efectos: por trozos, con los cortes de PAUSAS · voz: por frases enteras, nunca partidas · música: en las pausas repite un compás justo, sin perder el pulso.
# SONIDOS (opcional): carpeta con NOMBRE.wav (voz y efectos, sin música) para un trozo nuevo que no esté en la v4; la música sigue sola por debajo.
import sys, os, importlib.util, numpy as np
from scipy.io import wavfile
D = os.path.dirname(os.path.abspath(__file__)); S, W = sys.argv[1:3]; NUE = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-v' else None; R = 48000; B = .46875; F = 30
sp = importlib.util.spec_from_file_location('v5', D + '/../herramientas/monta-v5.py'); M5 = importlib.util.module_from_spec(sp); sp.loader.exec_module(M5)
def corre(f, *a): ns = {'__file__': f'{D}/{f}', '__name__': 'x'}; v = sys.argv; sys.argv = [f, *a]; exec(compile(open(f'{D}/{f}').read(), f, 'exec'), ns); sys.argv = v; return ns
V4 = corre('mezcla-v4.py', S, W, ); EX = corre('examenes.py', S, W, f'{S}/examenes-v5.wav')
mu, vo, ef = V4['m'] * .5, V4['vz'] * .95, (V4['base'] - V4['vz']) * .95 + V4['fx'] * .5
# pausas: carpeta → (fotograma de la v4 donde empieza su escena, fotograma de la v4 en que entra el trozo, en que sale, cortes [pulso de antes, pulso de ahora])
PAUSAS = {'serie': (3627.1, 3627.1, 3828, [(0, 0), (2.71, 6), (5.91, 10), (8.256, 14), (11.243, 18.5), (13, 25)])}
AÑADE = {'serie': lambda p: (p('soplo', (.75, 500, 3400, .7), 10.9, .7), p('golpe', (52, .9), 11.6, .5), p('soplo', (.6, 700, 5200, .5), 11.6, .8))}  # telón que se cierra y se abre
TOT = sum(M5.v4.dura(e) for e in M5.v4.EDL) / F; N = int(TOT * R); m, vz, fx = (np.zeros((N, 2)) for _ in range(3))
def pon(P, x, t):
    i = int(round(t * R)); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), N - i)
    if n > 0: P[i:i + n] += x[:n]
def corta(x, a, b, e=.006, s=.02):
    y = x[max(0, int(a * R)):int(b * R)].copy(); n, k = min(int(e * R), len(y)), min(int(s * R), len(y))
    if len(y): y[:n] *= np.linspace(0, 1, n)[:, None]; y[-k:] *= np.linspace(1, 0, k)[:, None]
    return y
mapa = []  # (desde, hasta en la v4, segundo nuevo, duración nueva)
q = 0
for e, (viejo, nuevo, n, *_) in zip(M5.v4.EDL, M5.pasa()):
    if viejo is not None: mapa.append((viejo, viejo + n, nuevo, n)); pon(m, corta(mu, viejo, viejo + n + .02), nuevo); continue
    if e[1] == 'examenes':
        pon(m, EX['m'] * .5, nuevo); pon(fx, EX['fx'] * .5, nuevo); pon(vz, EX['vz'] * .95, nuevo); continue
    if e[1] not in PAUSAS:
        f = f'{NUE}/{e[1].strip("*-")}.wav'; print('trozo nuevo', e[1], round(nuevo, 2), n, 'con' if NUE and os.path.exists(f) else 'SIN', 'sonido')
        if NUE and os.path.exists(f): pon(fx, V4['abre'](f), nuevo)
        continue
    o, a, b, C = PAUSAS[e[1]]; k0 = (a - o) / F; o /= F; a /= F; b /= F
    C = C + [(1e9, 0)]
    for (x, y), (x2, _) in zip(C, C[1:]):
        u, w = max(a, o + x * B), min(b, o + x2 * B)
        if w > u: ini = nuevo + (u - o - x * B) + y * B - k0; mapa.append((u, w, ini, w - u))
    AÑADE.get(e[1], lambda p: 0)(lambda g, z, t, v: pon(fx, V4[g](*z) * v * .5, nuevo + t))
    ex = round((n - (b - a)) / B) * B; j = a + round((b - a) * .5 / (2 * B)) * 2 * B  # música: hasta j, y otra vez desde j − ex
    pon(m, corta(mu, a, j + .01), nuevo); t = nuevo + j - a; pon(m, corta(mu, j - ex, b + .02), t)
mapa.sort()
for i, (a, b, t, d) in enumerate(mapa):  # si después hay pausa, el golpe termina de sonar
    s = [z for z in mapa if abs(z[0] - b) < .05]; seguido = s and abs(s[0][2] - t - d) < .05; pon(fx, corta(ef, a, b + (.02 if seguido else .5), .006, .02 if seguido else .45), t)
def donde(x):
    for a, b, t, d in mapa:
        if a <= x < b: return t + x - a
TE = np.arange(len(vo)) / R; hay = np.zeros(len(vo), bool)
for a, b, *_ in mapa: hay[int(a * R):int(b * R) + 1] = True
hay[int(120.5 * R):int(121.12 * R)] = False  # cola de la última frase de los exámenes antiguos
vo = vo * hay[:, None]  # lo que se decía sobre trozos que ya no están, fuera
SEPARA = [100.66]  # v4: aquí empieza otra frase casi pegada a la anterior
b = 480; e = np.array([np.sqrt((vo[i:i + b] ** 2).mean()) for i in range(0, len(vo) - b, b)]) > .012; i = 0; frases = []
for c in SEPARA: e[int(c * R / b) - 1:int(c * R / b) + 20] &= np.arange(21) > 2
while i < len(e):
    if not e[i]: i += 1; continue
    j = i
    while e[j:j + 20].any() and not (j > i and any(int(c * R / b) == j for c in SEPARA)): j += 1
    frases.append((i * b / R - .03, j * b / R + .08)); i = j
sal = 0
for x, y in frases:
    t = donde(max(0, x + .05))
    if t is None: print('frase fuera', round(x, 2), round(y, 2)); continue
    if t < sal - .12: print('AVISO: se pisan', round(x, 2), round(t, 2), round(sal, 2))
    if abs(t - x - .05) > .01 and '-v' in sys.argv: print(round(x, 2), round(y, 2), '→', round(t, 2))
    pon(vz, corta(vo, max(0, x), y, .01, .04), t - .05 if x > 0 else t); sal = t + y - x
# mezcla como en la v4
e = np.array([np.sqrt((vz[i:i + b] ** 2).mean()) for i in range(0, N, b)]); on = (e > .02).astype(float); on = np.array([on[max(0, i - 12):i + 16].max() for i in range(len(on))]); gg = np.zeros_like(on); u = 0.
for i, x in enumerate(on): u += (x - u) * (.22 if x > u else .07); gg[i] = u
G = np.interp(np.arange(N), np.arange(len(gg)) * b, gg)[:, None]
def final(x):
    p = np.abs(x).max(1); L = np.minimum(1, .77 / np.maximum(p, 1e-6)); w = 96; mm = np.array([L[max(0, i - 240):i + 336].min() for i in range(0, N, w)]); mm = np.convolve(np.pad(mm, 2, 'edge'), np.ones(5) / 5, 'valid'); return np.clip(x * np.interp(np.arange(N), np.arange(len(mm)) * w, mm)[:, None], -.8, .8)
en = np.ones(N); en[-int(.05 * R):] = np.linspace(1, 0, int(.05 * R))
for n, k in (('v5', 1), ('v5-sin-musica', 0)): wavfile.write(f'{S}/{n}.wav', R, (final((vz + m * k * (1 - .68 * G) + fx * (1 - .4 * G)) * en[:, None]) * 32767).astype('<i2'))
print('total', round(TOT, 3)); hu = np.abs(m).reshape(-1)[:len(m) * 2 // 9600 * 9600].reshape(-1, 9600).max(1) < 1e-4; print('música callada en', [round(i * .1, 1) for i in np.where(hu)[0]])
