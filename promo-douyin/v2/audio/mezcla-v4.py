# Sonido de la cuarta versión: el de la tercera, con el gong y las parejas nuevos. Uso: python3 mezcla-v4.py CARPETA WEB   → CARPETA/v4.wav, CARPETA/v4-sin-musica.wav
# CARPETA: stem.wav (voz y efectos de la versión anterior = salida/sonido-sin-musica-v2.m4a en git 95bfe952), musica.wav (musica.py), voz.wav (voz sola)
#          y j/*.wav (los sonidos de src/pages/juegos/viaje/voces.js grabados sin conexión). WEB: la web de main (música, frases y palabras del juego).
import sys, os, subprocess as sp, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
S, W = sys.argv[1:3]; R = 48000; B = .46875; X = 4 * B; F = 30; HI = 19.5; DI = HI + 1.5; DL = 14; CS_ = DI + DL; CM = CS_ + 4.5; NV = round((CM * X + 5 * X - B) * F); DV = (NV - 1448) / F; DJ = 169 / F; TOT = 7078 / F + DV + DJ; N = int(TOT * R); rng = np.random.default_rng(3)
def abre(f, t=None):
    if f.endswith('.wav') and not t: r, x = wavfile.read(f); assert r == R; x = x.astype(float) / 32768
    else: x = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', f, *(['-af', t] if t else []), '-ar', str(R), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, 2).astype(float)
    return np.stack([x, x], 1) if x.ndim == 1 else x
def fil(x, f, tipo='low', o=2): return sosfilt(butter(o, np.array(f) / (R / 2), tipo, output='sos'), x, axis=0)
def pon(P, x, t, g=1., pan=0.):
    i = int(round(t * R)); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), N - i)
    if n > 0: P[i:i + n] += x[:n] * g * np.array([min(1, 1 - pan), min(1, 1 + pan)])
def corta(x, a, b, e=.012, s=.03):  # trozo con fundidos cortos
    y = x[int(a * R):int(b * R)].copy(); n = int(e * R); m = int(s * R); y[:n] *= np.linspace(0, 1, n)[:, None]; y[-m:] *= np.linspace(1, 0, m)[:, None]; return y
stem, mus, voz = abre(f'{S}/stem.wav'), abre(f'{S}/musica.wav'), abre(f'{S}/voz.wav'); k = min(len(stem), len(mus), len(voz)); stem, mus, voz = stem[:k], mus[:k], voz[:k]
TV = np.arange(k) / R; aire = np.ones(k)
for d in (34.69, 42.19, 51.56, 74.06, 94.69, 111.56, 128.44, 135.0): aire *= 1 - .72 * np.interp(TV, [d - .75, d - .4, d - .06, d], [0, 1, 1, 0])
mus = mus * (aire * np.interp(TV, [137, 138.5, 215, 217], [1, .86, .86, 1]))[:, None]
V0 = (4641 - 282) / F + DJ; JU = (4034 - 226) / F; VF = V0 + NV / F; J = 'j/'
base, m, vz, fx = (np.zeros((N, 2)) for _ in range(4))
# ── lo que queda de la versión anterior: (segundo nuevo, desde, hasta) ──
for t, a, b in [(0, 0, 62.44), (66.545 - 113 / F, 66.545, 107.2), (111.42 - 226 / F, 111.42, 4034 / F), (JU + 281 / F, 4146 / F, 143.84), (145.70 - 282 / F + DJ, 145.70, 154.66), (195.12 + 84 / F + DV + DJ, 196.987, 204.93), (213.273 + DV + DJ, 213.273, k / R)]:
    e = .02 if t else .0005; pon(base, corta(stem, a, b, e, .1 if 150 < b < 156 or b == 107.2 else .03), t); pon(vz, corta(voz, a, b, e, .03), t)
# en el gong y en las parejas solo queda la locución: los golpes de aquellas imágenes ya no tienen nada debajo
for t, a, b in [(190.66 + 84 / F + DV + DJ, 190.66, 195.12), (195.12 + 84 / F + DV + DJ + 204.93 - 196.987, 204.93, 212.34)]: x = corta(voz, a, b, .02, .1); pon(vz, x, t); pon(base, x, t)
for t, a, b in [(0, 0, 62.8125), (62.8125, 66.5625, 107.34375), (103.59375, 111.09375, 138.75), (131.25, 133.125, 143.90625), (142.03125, 145.78125, 154.6875 + .02), (VF, VF - DV - DJ - 2.8125, 195.0), (195.0 + 2.8125 + DV + DJ, 196.875, 212.34375), (212.34375 + .9375 + DV + DJ, 213.28125, k / R)]: pon(m, corta(mus, a, b, .008, .02), t)
# ── música del Viaje: la del tráiler hasta el duelo, la del duelo del propio juego a 128 y vuelta arriba para la cima ──
I = [V0 + q * X for q in (0, 2, 10, 12, 15, 17, HI, DI, CS_, CM)]
pon(m, corta(mus, 96 * X, 117.0 * X, .008, .02), V0); pon(m, corta(mus, 60 * X, 61.5 * X, .008, .05), I[6], .7)
du = abre(f'{W}/public/juegos/viaje/musica/duelo.mp3', f'atrim=start=0.5,rubberband=tempo={128 / 148:.5f}'); du = np.tile(du[:int(np.floor(len(du) / R / X) * X * R)], (2, 1))
nm = lambda x, r: x * r / np.sqrt((x ** 2).mean()); at = np.tile(abre(f'{W}/public/juegos/viaje/musica/duelo-ataque.mp3'), (2, 1)); pon(m, corta(nm(du, .12), 0, DL * X, .005, .06), I[7], 1.1); [pon(m, corta(nm(at, .12), 0, n, .05, .05), I[7] + t, .85) for t, n in ((16 * B + 1.6, 4.), (39 * B + 1.4, 4.4))]; pon(m, corta(mus, 102.5 * X, 112 * X - B, .008, .06), I[8], 1.05)
# ── voz del Viaje ──
CI = CM * X
def linea(a, b, t, g=1.): x = corta(voz, a, b, .015, .05); pon(vz, x, V0 + t, g); pon(base, x, V0 + t, g)
def frase(f, t, rms=.17, g=1., filtro=None): x = abre(f, filtro); x = fil(x, 85, 'high'); a = np.abs(x).mean(1); x = np.tanh(x * rms / np.sqrt((x[a > a.max() * .06] ** 2).mean()) * 1.2) / 1.2; pon(vz, x, V0 + t, g); pon(base, x, V0 + t, g)
linea(168.17, 169.56, .3); linea(170.92, 172.06, 2 * X + 19.3 * B + .1); linea(173.55, 175.85, 10 * X - 1.5 * B + .12); linea(178.33, 181.27, 12 * X + .12); linea(186.95, 188.75, CI + 2.5 * X + 1.35)
PA = [.10 + .406 * (k + 1) for k in range(6)]; SALTA, CAE1, CAE2 = 2.63, 3.01, 7.18; J0 = 15 * X; A = f'{W}/public/audio/'; FR = f'{W}/public/juegos/viaje/frases/'
frase(A + 'f286ee6a.mp3', 9 * X + .72)
frase(FR + 'laca4.mp3', 9 * B + 10 * X + .4, .2)
frase(FR + 'laca1.mp3', DI * X + 52 * B + .45, .19)
# ── efectos hechos aquí ──
T = lambda d: np.arange(int(d * R)) / R
def est(x, a=.35): y = np.roll(x, int(.0007 * R)); return np.stack([x, x * (1 - a) + y * a], 1)
def golpe(f=52, d=1.1, r=.5): t = T(d); return est(np.tanh(2.4 * np.sin(2 * np.pi * (f * t + 5.2 * (1 - np.exp(-26 * t)))) * np.exp(-t * 4.2)) * .9 + fil(rng.normal(size=len(t)), [120, 2600], 'band') * np.exp(-t * 16) * r)
def soplo(d=.5, f0=400, f1=5200, pico=.7):  # paso rápido por delante
    t = T(d); n = rng.normal(size=len(t)); y = np.zeros(len(t)); K = 24
    for q in range(K): a, b = int(q * len(t) / K), int((q + 1) * len(t) / K); c = f0 * (f1 / f0) ** (np.sin(np.pi * min(1, (q + .5) / K / (2 * pico) if q / K < pico else .5 + (q / K - pico) / (2 * (1 - pico)))) if pico else 1); z = fil(n[max(0, a - 400):b], [c * .6, min(c * 1.7, 20000)], 'band'); y[a:b] = z[-(b - a):]
    e = np.interp(t / d, [0, pico, 1], [0, 1, 0]) ** 2; return est(y * e * .9)
def sube(d=1.4, f0=180, f1=1500): t = T(d); p = t / d; f = f0 * (f1 / f0) ** p; w = np.cumsum(f) / R; return est((np.sin(2 * np.pi * w) * .25 + np.sin(2 * np.pi * w * 1.5) * .12 + fil(rng.normal(size=len(t)), 2500, 'high') * .22) * p ** 2.4)
def trueno(d=2.4):
    t = T(d); c = fil(rng.normal(size=len(t)), 1800, 'high') * sum(np.exp(-np.maximum(0, t - a) * 55) * (t >= a) * g for a, g in ((0, 1), (.05, .7), (.11, .85), (.2, .4))); b = fil(rng.normal(size=len(t)), 130, 'low') * 7 * np.exp(-t * 1.9) * (1 + .5 * np.sin(2 * np.pi * 7 * t)); return est(np.tanh(c * 1.1 + b))
def cristal(d=1.1, n=26): t = T(d); y = np.zeros(len(t)); [y.__iadd__(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - a) * rng.uniform(9, 26)) * (t >= a) * rng.uniform(.04, .16)) for f, a in zip(rng.uniform(2200, 8800, n), rng.exponential(.12, n))]; return est(y + fil(rng.normal(size=len(t)), 5000, 'high') * np.exp(-t * 30) * .4)
def metal(d=2., f=196): t = T(d); return est(sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * q) * g for h, q, g in ((1, 1.6, .5), (2.76, 2.4, .4), (5.4, 3.6, .3), (8.9, 6, .2))) + fil(rng.normal(size=len(t)), 3000, 'high') * np.exp(-t * 60) * .5)
def campana(notas=(1318, 1568, 2093), sep=.07): t = T(1.1); return est(sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - i * sep) * 5.5) * (t >= i * sep) * .2 for i, f in enumerate(notas)))
g = {}; ju = lambda n: g.setdefault(n, abre(f'{S}/{J}{n}.wav')); q = lambda x, t, v=1., pan=0.: pon(fx, x, V0 + t, v, pan); real = lambda n, t, v=1., pan=0., pico=0.: q(ju(n), t - pico, v, pan)
q(golpe(), 0, .8); q(golpe(60), .2, .7); q(soplo(.6), 0, .5); real('laca-elige', .94, .7, 0, .1); real('laca-golpe', 2.34, 1.2, 0, .05); q(sube(1.3), 2.4, .6); q(golpe(48), 3.7, .9)
TO = 2 * X; q(golpe(44, 1.6), TO + .7 * B, .9); q(soplo(1.6, 160, 1400, .3), TO, .5); q(soplo(1.1, 200, 3600, .6), TO + 3.4 * B, .7)
for i, (a, n) in enumerate(((4.85, 'laca-acierta'), (8.3, 'agujero'), (12, 'fuego-0'), (15.7, 'laca-gana'))): q(golpe(56 - 3 * i, 1., .5), TO + a * B, .9); real(n, TO + a * B, [.5, .8, .8, .5][i], 0, .1); q(soplo(.9, 250, 4200, .6), TO + (a - .95) * B, .75, .4 * (-1) ** i); q(campana((784 * 2 ** (i * 3 / 12), 1175 * 2 ** (i * 3 / 12)), .06), TO + a * B, .5)
[q(campana((523 * 2 ** (i / 12),), 0), TO + (4.6 + i * .58) * B, .2) for i in range(25)]  # la luz sube casilla a casilla
q(sube(1.3, 160, 1800), TO + 19.3 * B - 1.3, .7); q(golpe(38, 2., .8), TO + 19.3 * B, 1.2); q(metal(2.6, 196), TO + 19.3 * B, .5); q(campana((1046, 1318, 1568, 2093, 2637), .06), TO + 19.3 * B, .9); q(soplo(1.3, 200, 2600, .4), TO + 20.8 * B, .6)
q(soplo(1.1, 5000, 300, .75), TO + 26.2 * B, 1.); q(golpe(42, 1.4, .8), TO + 30 * B, 1.); real('laca-paso-5', TO + 30 * B, 1.8, 0, .04)
q(soplo(.4), 10 * X - 1.5 * B - .2, .6); q(golpe(58), 10 * X - 1.5 * B, .7); real('laca-elige', 10 * X + 3 * B, .8, 0, .1); real('laca-acierta', 11 * X, 1.1, 0, .12); q(campana(), 11 * X, .8); q(golpe(55), 11 * X, .5); q(soplo(.4), 12 * X - .25, .6)
D6 = 12 * X; real('grune', D6 + .05, 1.4); real('laca-golpe', D6 + 1.17, 1.4, 0, .05); real('ruge-0', D6 + 1.6, 1.1); real('fuego-0', D6 + 2.32, 1., 0, .1); real('fuego-0', D6 + 2.95, .8, .2, .1); q(golpe(44, 1.4), D6 + 8 * B, 1.); real('dado', D6 + 4.2) if os.path.exists(f'{S}/{J}dado.wav') else q(ju('choca-0'), D6 + 3.95, 1.3); q(sube(.4, 300, 1800), D6 + 9 * B - .1, .5); q(golpe(46, 1.5), D6 + 9 * B + .38, 1.); q(campana((1046, 1568, 2093, 2637), .05), D6 + 9 * B + .4, .9); q(corta(ju('seis'), 1.95, 4.1), D6 + 9 * B + .12, .3)
def silba(d, i): t = T(d); p = t / d; f = (420 + 90 * i) * (3.2 ** p); w = np.cumsum(f) / R; return est((np.sin(2 * np.pi * w) * .3 + fil(rng.normal(size=len(t)), [900, 7000], 'band') * .5) * np.sin(np.pi * p ** .7) ** 1.5)
pon(fx, silba(20 / F, 0), 216 / F, .4)  # el bastón del giro del mono
def pisada(i): t = T(.9); f = 74 - i * 2; return est(np.tanh(3 * np.sin(2 * np.pi * (f * t + 4 * (1 - np.exp(-38 * t)))) * np.exp(-t * 7)) * .95 + fil(rng.normal(size=len(t)), [200, 5000], 'band') * np.exp(-t * 34) * .9 + np.sin(2 * np.pi * 330 * t) * np.exp(-t * 40) * .5)
# los pasos del juego: un salto de aire y una caída suaves, todos iguales, sin contar
for k, c in enumerate(PA):
    q(soplo(.3, 500, 2600, .5), J0 + c - .36, .16); q(pisada(0), J0 + c - .02, .42 + .05 * (k % 2)); real(f'laca-paso-{k % 2}', J0 + c - .02, .8, 0, .04)
q(soplo(.45, 380, 3000, .5), J0 + SALTA, .55); q(pisada(2), J0 + CAE1, 1.2); q(golpe(44, 1.3, .6), J0 + CAE1, .8); q(campana((1175, 1568, 1976), .06), J0 + CAE1 + .02, .5)
N1 = J0 + 2.98; q(soplo(1.2, 260, 1500, .7), N1, .8); q(campana((784, 988, 1175, 1568, 1975), .09), N1 + .05, .8); real('estela', N1 + .5, 1.6); q(golpe(60, .8, .3), N1 + .5, .6)
q(fil(soplo(2.9, 260, 1500, .5), 2600), N1 + .6, 1.1); [q(soplo(.7, 300, 2400, .5), N1 + x, .5, p) for x, p in ((1.4, .5), (2.1, -.5), (2.9, .4))]; q(soplo(.9, 3000, 300, .6), J0 + 6.6, .6); q(pisada(3), J0 + CAE2, 1.1); q(golpe(46, 1.2, .6), J0 + CAE2, .7); q(campana((1175, 1568, 2349), .06), J0 + CAE2, .8); q(soplo(.6, 300, 4200, .6), J0 + 18 * B - .4, .6)
H = HI * X; q(golpe(50), H, .7); real('grune', H + .1, 1.2); real('ruge-1', H + .75, 1.2, .2, .1); q(sube(.7, 250, 1300), H + 3 * B - .7, .5); real('fuego-1', H + 3 * B, 1.1, 0, .12); q(cristal(1.4, 40), H + 3 * B, 1.); q(golpe(45, 1.4), H + 3 * B, .9); real('choca-0', H + 2.55, 1.2, 0, .08); q(soplo(.35), H + 1.5 * X - .22, .6)
U = DI * X; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'partida-son.py')).read())  # el duelo entero: tiempos de viaje60-partida.js
C = CS_ * X
for i, n in enumerate(['laca-gana', 'fuego-0', 'fuego-1', 'agujero', 'jade-golpe', 'grune']): q(soplo(.3, 500, 6000, .6), C + 3 * i * B - .16, .75, .5 * (-1) ** i); q(golpe(56 + 3 * i, .7, .4), C + 3 * i * B, .7); real(n, C + 3 * i * B + .02, [.35, .6, .6, 1., .9, 1.8][i])
# la cima: últimos pasos y centro de la flor, la copa y la fiesta en el tablero (cortes CA y CB de viaje60-fin.js)
Z = CI; CA, CB = 1.5 * X, 2.5 * X; CC = [.12, .55, 1.03, CA]
for i, c in enumerate(CC[:3]): q(soplo(.3, 500, 2600, .5), Z + max(0, c - .3), .25); q(pisada(1), Z + c, .8 + .3 * (i == 2)); real('laca-paso-1', Z + c, 1., 0, .04)
q(campana((1175, 1568, 2349), .06), Z + CC[2], .7); q(sube(1.3, 120, 1900), Z + CA - 1.3, .8); q(golpe(30, 2.6, .9), Z + CA, 1.7); q(trueno(2.), Z + CA, .6); q(metal(2.8, 262), Z + CA, .7); q(cristal(1.6, 50), Z + CA + .04, .9); q(campana((1046, 1318, 1568, 2093, 2637), .07), Z + CA + .06, 1.1)
q(soplo(.6, 380, 4200, .7), Z + CB - .3, .8); q(golpe(42, 1.4, .8), Z + CB, 1.1); real('laca-gana', Z + CB + .1, .9, 0, .1); q(campana((1318, 1568, 2093, 2637), .08), Z + CB + 1.3, .8); [q(fil(trueno(1.2), 900), Z + CB + x, .3, p) for x, p in ((.9, -.4), (2.1, .4), (3.2, -.2))]; q(soplo(.5), Z + 5 * X - B - .4, .8)
# ── la pieza nueva de los juegos (281 fotogramas) y el cierre: golpes de REVISION-5.md, en fotogramas desde su principio ──
def ficha(i): return est(sum(np.sin(2 * np.pi * f * T(.35)) * np.exp(-T(.35) * a) * g for f, a, g in ((980 + 40 * i, 38, .5), (2140 + 60 * i, 55, .35), (210, 26, .6))) + fil(rng.normal(size=int(.35 * R)), [1200, 7000], 'band') * np.exp(-T(.35) * 70) * .5)
def agua(d=.9): t = T(d); return est(fil(rng.normal(size=len(t)), [500, 5200], 'band') * np.minimum(1, t * 60) * np.exp(-t * 6) * .8 + sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.clip(t - a, 0, 1) * 6)) / R) * np.exp(-np.maximum(0, t - a) * 22) * (t >= a) * .12 for f, a in zip(rng.uniform(420, 1100, 9), rng.uniform(.05, .5, 9))))
for a, b, c in ((135.265, 136.47, .845), (136.68, 138.32, 3.05)): x = corta(voz, a, b, .015, .05); pon(vz, x, JU + c); pon(base, x, JU + c)
def en(ini): return lambda x, f, v=1., p=0.: pon(fx, x, ini + f / F, v, p)
h = en(JU); h(golpe(46, 1.2), 16, 1.); h(agua(), 16, .7); h(golpe(38, 1.6, .8), 23, 1.3); h(agua(1.2), 23, .9); h(soplo(1.1, 160, 1800, .4), 28, .9); h(fil(trueno(1.2), 600), 30, .5)
for i, f in enumerate((58, 72, 86)): h(ficha(i), f, 1.3, (-.3, .3, 0)[i]); h(golpe(56 - 4 * i, .8), f, .9); h(agua(.7), f, .5)
[h(ficha(i), 109 + 2.1 * i, .75, .25 * (-1) ** i) for i in range(9)]; h(golpe(36, 1.8, .9), 128, 1.4); h(ficha(0), 128, 1.2); h(metal(1.6, 220), 128, .5)
[h(ficha(i % 5), 141 + 1.6 * i, .6, .5 * np.sin(i * 2.1)) for i in range(8)]; h(agua(1.3), 141, .9); h(golpe(44, 1.2), 141, .8); f = 143.; d_f = 1.3
while f < 184: h(ficha(3), f, .55); f += d_f; d_f *= 1.135
h(golpe(40, 1.6, .8), 185, 1.2); h(campana((1046, 1318, 1568, 2093), .07), 185, 1.); h(cristal(1.1, 30), 186, .6); h(ficha(0), 195, 1.1, -.2); h(ficha(2), 197, 1.1, .2); h(agua(1.2), 208, .9); h(soplo(.9, 220, 3600, .8), 206, .9)
[h(ficha(i % 6), 229 + 39 * i / 16, .4, .6 * np.sin(i * 1.7)) for i in range(17)]; h(soplo(.75, 300, 5200, .92), 260, 1.)
h = en(6735 / F + DV + DJ); h(golpe(44, 1.2), 18, .8); h(agua(1.), 18, .7); h(soplo(.35, 900, 5200), 21, .5); [h(metal(.9, 330 * 2 ** (i * 4 / 12)), 30 + 3 * i, .4) for i in range(3)]; [h(cristal(.4, 5), 49 + 5 * i, .22, .4 * (-1) ** i) for i in range(12)]; h(soplo(.4, 400, 5000, .85), 116, .7); h(agua(.9), 128, .4); h(cristal(1., 26), 128, .6); h(campana((1318, 1760, 2637), .06), 128, .6); h(soplo(.5, 300, 2400), 142, .5); h(metal(.8, 392), 147, .3); h(campana((1568, 2093), .06), 226, .35); h(fil(trueno(1.4), 500), 296, .3)
# ── todas las pantallas (142 fotogramas desde el 6593): el mono, los juegos que entran en el móvil, móvil, tableta, ordenador y los tres juntos ──
h = en(6593 / F + DV + DJ); h(golpe(50, .9), 2, .6); h(campana((1568, 2093), .05), 2, .35); [h(ficha(i % 6), 31 + 13 * i / 7, .5, .5 * np.sin(i * 1.9)) for i in range(8)]
for i, f in enumerate((44, 73, 101)): h(soplo(.45, 350, 4600, .8), f - 11, .55, (-.3, .3, 0)[i]); h(golpe(54 - 4 * i, 1.), f, .85); h(ficha(i), f, .8)
h(golpe(42, 1.5, .8), 115, 1.1); h(campana((1046, 1318, 1568, 2093), .06), 115, .8); h(metal(1.4, 262), 115, .35)
# ── gong y parejas nuevos (piezas v4-gong, 127 fotogramas, y v4-parejas, 220): golpes en fotogramas desde el principio de cada una ──
h = en(VF); h(soplo(.6, 260, 3800, .8), 24, .7); h(metal(3., 98), 40, 1.5); h(golpe(40, 1.8, .8), 40, 1.2); h(cristal(.9, 18), 41, .35); h(soplo(.6, 300, 4800, .85), 94, .7); h(ficha(1), 110, 1.1); h(golpe(50, 1.), 110, .9); h(campana((1046, 1318, 1568, 2093), .06), 111, .8)
h = en(VF + 127 / F); h(golpe(48, 1.1, .8), 0, .8); h(campana((1318, 1568, 2093), .05), 0, .6)  # la racha, al empezar la sopa
h = en(VF + (127 + 242) / F); h(golpe(48, 1.1, .8), 7, 1.); h(ficha(0), 7, 1.1); h(cristal(.9, 22), 8, .4); h(soplo(.7, 220, 3000, .5), 9, .5)
for i, f in enumerate((93, 121, 143)): h(soplo(.4, 400, 4200, .85), f - 11, .5, (-.3, .3, 0)[i]); h(ficha(i), f, 1.2); h(golpe(56 - 3 * i, .9), f, .85); h(campana((784 * 2 ** (i * 2 / 12), 1175 * 2 ** (i * 2 / 12), 1568 * 2 ** (i * 2 / 12)), .05), f + 1, .7)
h(sube(.9, 220, 1700), 150, .45); h(golpe(40, 1.7, .8), 177, 1.1); h(campana((1046, 1318, 1568, 2093, 2637), .07), 177, 1.); h(metal(2., 262), 177, .35)
# ── remates sobre lo anterior: (segundo del golpe, tipo) ──
for t, c in [(10.3125 + .1, 'golpe'), (10.3 + .85, 'rayo'),  (12.6 + .5, 'palo'), (34.2 + .5, 'viento'), (51.1 + .45, 'jade'), (62.3 + .5, 'palo'), (2208 / F - 113 / F + .5, 'palo'), ((3204 - 113) / F + .45, 'viento'), ((4304 - 226) / F + DJ + .42, 'viento'), (VF, 'golpe')]:
    p = lambda x, d=0., v=1.: pon(fx, x, t + d, v)
    if c in ('palo', 'viento', 'dados'): p(soplo(.6, 300, 5200, .6), -.4, .7)
    if c == 'palo': p(golpe(48, 1.1), 0, .7); p(metal(1.2, 233), 0, .28)
    elif c == 'rayo': p(trueno(1.2), 0, .4)
    elif c == 'jade': p(campana((1568, 2093, 2637), .05), 0, .6); p(golpe(60, .8), 0, .4)
    elif c == 'dados': [p(ju('choca-0'), -.15 + i * .09, .7) for i in range(4)]; p(golpe(50), 0, .6)
    else: p(golpe(54, .9), 0, .5)
# ── mezcla: la música y los efectos bajan con la voz ──
b = 480; e = np.array([np.sqrt((vz[i:i + b] ** 2).mean()) for i in range(0, N, b)]); on = (e > .02).astype(float); on = np.array([on[max(0, i - 12):i + 16].max() for i in range(len(on))]); gg = np.zeros_like(on); u = 0.
for i, x in enumerate(on): u += (x - u) * (.22 if x > u else .07); gg[i] = u
G = np.interp(np.arange(N), np.arange(len(gg)) * b, gg)[:, None]
# la música deja sitio: se aparta en cada caída y calla justo antes del seis y de la cima
hueco = np.ones(N); TT = np.arange(N) / R
for c in [V0 + J0 + x for x in (CAE1, CAE2)] + [V0 + CI + x for x in CC] + [V0 + 2 * X + x * B for x in (4.85, 8.3, 12, 15.7, 19.3, 30)]: z = TT - c; hueco *= 1 - .55 * np.where((z > -.02) & (z < .5), np.minimum(1, (z + .02) / .02) * np.exp(-np.maximum(0, z) * 6), 0)
for a, c in [(CI + CA - .4, CI + CA)] + SUELTA: hueco *= 1 - .93 * np.interp(TT, [V0 + a - .06, V0 + a + .04, V0 + c - .015, V0 + c], [0, 1, 1, 0])
for a, c in ((2 * X + 18.3 * B, 2 * X + 19.3 * B), (2 * X + 3.9 * B, 2 * X + 4.85 * B)): hueco *= 1 - .8 * np.interp(TT, [V0 + a, V0 + a + .12, V0 + c - .015, V0 + c], [0, 1, 1, 0])
m *= hueco[:, None]
def final(x):
    p = np.abs(x).max(1); L = np.minimum(1, .77 / np.maximum(p, 1e-6)); w = 96; mm = np.array([L[max(0, i - 240):i + 336].min() for i in range(0, N, w)]); mm = np.convolve(np.pad(mm, 2, 'edge'), np.ones(5) / 5, 'valid'); return np.clip(x * np.interp(np.arange(N), np.arange(len(mm)) * w, mm)[:, None], -.8, .8)
en = np.ones(N); en[-int(.05 * R):] = np.linspace(1, 0, int(.05 * R))
for n, q1 in (('v4', 1), ('v4-sin-musica', 0)): wavfile.write(f'{S}/{n}.wav', R, (final(.95 * (base + m * q1 * .5 * (1 - .68 * G) + fx * .5 * (1 - .4 * G)) * en[:, None]) * 32767).astype('<i2'))
d = lambda x, a, c: 20 * np.log10(np.sqrt((x[int(a * R):int(c * R)] ** 2).mean()) + 1e-9)
for n, a, c in (('antes', 80, 120), ('juegos', JU, JU + 9), ('Viaje', V0, V0 + U), ('duelo', V0 + U, V0 + C), ('cima', V0 + C, VF), ('después', VF + 3, VF + 20)): print(n, 'música %.1f · efectos nuevos %.1f · base %.1f dB' % (d(m * .5, a, c), d(fx * .5, a, c), d(base, a, c)))
