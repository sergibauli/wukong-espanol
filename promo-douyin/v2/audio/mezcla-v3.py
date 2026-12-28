# Sonido de la tercera versión. Uso: python3 mezcla-v3.py CARPETA WEB   → CARPETA/v3.wav, CARPETA/v3-sin-musica.wav
# CARPETA: stem.wav (voz y efectos de la versión anterior = salida/sonido-sin-musica-v2.m4a en git 95bfe952), musica.wav (musica.py), voz.wav (voz sola)
#          y j/*.wav (los sonidos de src/pages/juegos/viaje/voces.js grabados sin conexión). WEB: la web de main (música, frases y palabras del juego).
import sys, os, subprocess as sp, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
S, W = sys.argv[1:3]; R = 48000; B = .46875; X = 4 * B; F = 30; HI = 19.5; DI = HI + 1.5; DL = 13; CS_ = DI + DL; CM = CS_ + 3; NV = round((CM * X + 5 * X - B) * F); DV = (NV - 1448) / F; TOT = 7078 / F + DV; N = int(TOT * R); rng = np.random.default_rng(3)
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
V0 = (4641 - 282) / F; VF = V0 + NV / F; J = 'j/'
base, m, vz, fx = (np.zeros((N, 2)) for _ in range(4))
# ── lo que queda de la versión anterior: (segundo nuevo, desde, hasta) ──
for t, a, b in [(0, 0, 62.44), (66.545 - 113 / F, 66.545, 107.2), (111.42 - 226 / F, 111.42, 143.84), (145.70 - 282 / F, 145.70, 154.66), (190.66 + 84 / F + DV, 190.66, 195.12), (195.12 + 84 / F + DV, 196.987, 212.34), (213.273 + DV, 213.273, k / R)]:
    e = .02 if t else .0005; pon(base, corta(stem, a, b, e, .1 if 150 < b < 156 or b == 107.2 else .03), t); pon(vz, corta(voz, a, b, e, .03), t)
for t, a, b in [(0, 0, 62.8125), (62.8125, 66.5625, 107.34375), (103.59375, 111.09375, 143.90625), (136.40625, 145.78125, 154.6875 + .02), (VF, VF - DV - 2.8125, 195.0), (195.0 + 2.8125 + DV, 196.875, 212.34375), (212.34375 + .9375 + DV, 213.28125, k / R)]: pon(m, corta(mus, a, b, .008, .02), t)
# ── música del Viaje: la del tráiler hasta el duelo, la del duelo del propio juego a 128 y vuelta arriba para la cima ──
I = [V0 + q * X for q in (0, 2, 10, 12, 15, 17, HI, DI, CS_, CM)]
pon(m, corta(mus, 96 * X, 117.0 * X, .008, .02), V0); pon(m, corta(mus, 60 * X, 61.5 * X, .008, .05), I[6], .7)
du = abre(f'{W}/public/juegos/viaje/musica/duelo.mp3', f'atrim=start=0.5,rubberband=tempo={128 / 148:.5f}'); du = np.tile(du[:int(np.floor(len(du) / R / X) * X * R)], (2, 1))
pon(m, corta(du, 0, DL * X, .005, .06), I[7], 2.9); pon(m, corta(mus, 104 * X, 112 * X - B, .008, .06), I[8], 1.05)
# ── voz del Viaje ──
CI = CM * X
def linea(a, b, t, g=1.): x = corta(voz, a, b, .015, .05); pon(vz, x, V0 + t, g); pon(base, x, V0 + t, g)
def frase(f, t, rms=.17, g=1., filtro=None): x = abre(f, filtro); x = fil(x, 85, 'high'); a = np.abs(x).mean(1); x = np.tanh(x * rms / np.sqrt((x[a > a.max() * .06] ** 2).mean()) * 1.2) / 1.2; pon(vz, x, V0 + t, g); pon(base, x, V0 + t, g)
linea(168.17, 169.56, .3); linea(170.92, 172.06, 2 * X + 19.3 * B + .1); linea(173.55, 175.85, 10 * X + .12); linea(178.33, 181.27, 12 * X + .12); linea(186.95, 188.75, CI + 3 * X + 1.4)
PA = [.10 + .406 * (k + 1) for k in range(6)]; SALTA, CAE1, CAE2 = 2.63, 3.01, 7.18; J0 = 15 * X; A = f'{W}/public/audio/'; FR = f'{W}/public/juegos/viaje/frases/'
frase(A + 'f286ee6a.mp3', 9 * X + .72)
frase(FR + 'laca4.mp3', 9 * B + 10 * X + .4, .2); D = {k: v * B for k, v in dict(tambor=1, rompe=3, pisa1=7, pisa2=8.25, salta=11.25, vs=12.25, elige=15.25, dados=17.75, choca=19.25, posa=20.35, fuego=22.25, tira1=24.6, da1=26, hielo=28.25, tira2=30.6, da2=32, palo=34, baja=36.4, da3=37, rayo=39, da4=41, hunde=43.3, gana=44.5, pisa=45.9).items()}  # pulsos de DU en viaje60-duelo.js
frase(FR + 'laca1.mp3', DI * X + D['pisa'] + .12, .19)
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
q(soplo(.4), 10 * X - .2, .6); q(golpe(58), 10 * X, .7); real('laca-elige', 10 * X + 3 * B, .8, 0, .1); real('laca-acierta', 11 * X, 1.1, 0, .12); q(campana(), 11 * X, .8); q(golpe(55), 11 * X, .5); q(soplo(.4), 12 * X - .25, .6)
D6 = 12 * X; real('grune', D6 + .05, 1.4); real('laca-golpe', D6 + 1.17, 1.4, 0, .05); real('ruge-0', D6 + 1.6, 1.1); real('fuego-0', D6 + 2.32, 1., 0, .1); real('fuego-0', D6 + 2.95, .8, .2, .1); q(golpe(44, 1.4), D6 + 8 * B, 1.); real('dado', D6 + 4.2) if os.path.exists(f'{S}/{J}dado.wav') else q(ju('choca-0'), D6 + 3.95, 1.3); q(sube(.4, 300, 1800), D6 + 9 * B - .1, .5); q(golpe(46, 1.5), D6 + 9 * B + .38, 1.); q(campana((1046, 1568, 2093, 2637), .05), D6 + 9 * B + .4, .9); q(corta(ju('seis'), 1.95, 4.1), D6 + 9 * B + .12, .3)
def silba(d, i): t = T(d); p = t / d; f = (420 + 90 * i) * (3.2 ** p); w = np.cumsum(f) / R; return est((np.sin(2 * np.pi * w) * .3 + fil(rng.normal(size=len(t)), [900, 7000], 'band') * .5) * np.sin(np.pi * p ** .7) ** 1.5)
def pisada(i): t = T(.9); f = 74 - i * 2; return est(np.tanh(3 * np.sin(2 * np.pi * (f * t + 4 * (1 - np.exp(-38 * t)))) * np.exp(-t * 7)) * .95 + fil(rng.normal(size=len(t)), [200, 5000], 'band') * np.exp(-t * 34) * .9 + np.sin(2 * np.pi * 330 * t) * np.exp(-t * 40) * .5)
# los pasos del juego: un salto de aire y una caída suaves, todos iguales, sin contar
for k, c in enumerate(PA):
    q(soplo(.3, 500, 2600, .5), J0 + c - .36, .16); q(pisada(0), J0 + c - .02, .42 + .05 * (k % 2)); real(f'laca-paso-{k % 2}', J0 + c - .02, .8, 0, .04)
q(soplo(.45, 380, 3000, .5), J0 + SALTA, .55); q(pisada(2), J0 + CAE1, 1.2); q(golpe(44, 1.3, .6), J0 + CAE1, .8); q(campana((1175, 1568, 1976), .06), J0 + CAE1 + .02, .5)
N1 = J0 + 2.98; q(soplo(1.2, 260, 1500, .7), N1, .8); q(campana((784, 988, 1175, 1568, 1975), .09), N1 + .05, .8); real('estela', N1 + .5, 1.6); q(golpe(60, .8, .3), N1 + .5, .6)
q(fil(soplo(2.9, 260, 1500, .5), 2600), N1 + .6, 1.1); [q(soplo(.7, 300, 2400, .5), N1 + x, .5, p) for x, p in ((1.4, .5), (2.1, -.5), (2.9, .4))]; q(soplo(.9, 3000, 300, .6), J0 + 6.6, .6); q(pisada(3), J0 + CAE2, 1.1); q(golpe(46, 1.2, .6), J0 + CAE2, .7); q(campana((1175, 1568, 2349), .06), J0 + CAE2, .8); q(soplo(.6, 300, 4200, .6), J0 + 18 * B - .4, .6)
H = HI * X; q(golpe(50), H, .7); real('grune', H + .1, 1.2); real('ruge-1', H + .75, 1.2, .2, .1); q(sube(.7, 250, 1300), H + 3 * B - .7, .5); real('fuego-1', H + 3 * B, 1.1, 0, .12); q(cristal(1.4, 40), H + 3 * B, 1.); q(golpe(45, 1.4), H + 3 * B, .9); real('choca-0', H + 2.55, 1.2, 0, .08); q(soplo(.35), H + 1.5 * X - .22, .6)
U = DI * X; d_ = lambda k, x=0.: U + D[k] + x
real('tambor-0', d_('tambor'), 1.1, 0, .19); q(golpe(42, 1.6), d_('tambor'), .8); q(sube(.8, 90, 700), d_('rompe', -.8), .5); q(trueno(), d_('rompe'), .7); q(cristal(.8), d_('rompe'), .4)
q(soplo(3.4, 120, 900, .4), d_('rompe', .1), 1.1); real('ruge-1', d_('rompe', .9), .7, -.3)  # la vuelta panorámica a la arena
for k, p in (('pisa1', -.35), ('pisa2', .35)): q(soplo(.5, 300, 4200, .8), d_(k, -.42), .7, p); q(golpe(44, 1.4, .8), d_(k), 1., p); q(pisada(2), d_(k), .9, p)
q(cristal(.8, 20), d_('pisa2'), .7, .3); real('fuego-0', d_('pisa1', -.05), .7, -.3, .1)
q(soplo(.5, 380, 4200, .8), d_('salta'), .8); q(sube(.55, 200, 1800), d_('vs', -.55), .6); q(trueno(2.), d_('vs'), .9); q(golpe(38, 1.8, .9), d_('vs'), 1.2); q(metal(1.6, 220), d_('vs'), .4)
real('laca-elige', d_('elige', .1), .9, 0, .1); q(campana((1175, 1568), .05), d_('elige', .8), .4)
q(soplo(.6), d_('dados', .05), .7); real('choca-0', d_('choca'), 1.7, 0, .08); q(golpe(54, 1., .5), d_('choca'), .8); [real('choca-0', d_('posa', x), v, p, .08) for x, v, p in ((0, 1.3, -.2), (.09, 1.1, .3))]; q(golpe(60, .7, .4), d_('posa'), .5); q(campana((1046, 1568), .06), d_('posa', .1), .5)
# cada ataque: carga, sale, viaja y golpea
for c, t_, h_ in (('fuego', 'tira1', 'da1'), ('hielo', 'tira2', 'da2'), ('palo', 'baja', 'da3'), ('rayo', 'da4', 'da4')): n = D[t_] - D[c]; q(sube(n, 110, 1500), d_(c), .55); q(golpe(58, .6, .3), d_(c), .4)
real('fuego-0', d_('fuego', .2), .9, -.2, .1); q(soplo(D['da1'] - D['tira1'] + .1, 260, 3200, .85), d_('tira1'), 1.1); real('fuego-1', d_('da1'), 1.2, 0, .12); q(golpe(42, 1.7, .9), d_('da1'), 1.25); q(golpe(70, .5), d_('da1', .45), .4)
real('ruge-1', d_('hielo', .1), 1., .2); q(cristal(1.0, 16), d_('hielo', .3), .4); q(soplo(D['da2'] - D['tira2'] + .1, 900, 6200, .85), d_('tira2'), .9); q(cristal(1.7, 50), d_('da2'), 1.3); q(golpe(44, 1.4, .8), d_('da2'), 1.1); q(golpe(70, .5), d_('da2', .45), .4)
q(metal(1.4, 262), d_('palo', .15), .45); q(soplo(.5, 5200, 260, .8), d_('baja', -.12), 1.1); q(metal(2.4), d_('da3'), .9); q(golpe(33, 2.1, 1.), d_('da3'), 1.45); q(cristal(1.2, 34), d_('da3', .03), .7); q(golpe(70, .5), d_('da3', .45), .4)
q(fil(trueno(1.6), 900), d_('rayo'), .5); q(trueno(2.8), d_('da4'), 1.3); q(golpe(36, 1.8), d_('da4'), 1.1); q(trueno(1.4), d_('da4', .62 * B), .6); q(trueno(1.4), d_('da4', 1.3 * B), .6); q(soplo(.9, 2600, 200, .3), d_('hunde'), .6)
q(sube(.62, 160, 1800), d_('gana', -.62), .5); q(soplo(.6, 380, 3600, .6), d_('gana'), .7); q(golpe(40, 1.6, .8), d_('pisa'), 1.1); real('laca-gana', d_('pisa', .1), .7, 0, .1); q(campana((1046, 1318, 1568, 2093), .06), d_('pisa', .05), .9); real('fuego-0', d_('pisa', .05), .7, 0, .1)
C = CS_ * X
for i, n in enumerate(['laca-gana', 'fuego-0', 'fuego-1', 'agujero', 'jade-golpe', 'grune']): q(soplo(.3, 500, 6000, .6), C + 2 * i * B - .16, .75, .5 * (-1) ** i); q(golpe(56 + 3 * i, .7, .4), C + 2 * i * B, .7); real(n, C + 2 * i * B + .02, [.35, .6, .6, 1., .9, 1.8][i])
# la cima: dos pasos y el centro de la flor (fotogramas de vj-cima), la copa con los dragones y la fiesta del mono (cortes CA y CB de viaje60-fin.js)
Z = CI; CA, CB = 1.5 * X, 3 * X; CC = [.02, .62, 1.42, CA]
for i, c in enumerate(CC[:3]): q(soplo(.3, 500, 2600, .5), Z + max(0, c - .3), .3); q(campana((784 * 2 ** ([0, 4, 7][i] / 12), 1568 * 2 ** ([0, 4, 7][i] / 12)), 0), Z + c, .5); q(pisada(i + 1), Z + c, 1.); real(f'laca-paso-{i + 2}', Z + c, 1.6, 0, .04)
q(sube(1.3, 120, 1900), Z + CA - 1.3, .8); q(golpe(30, 2.6, .9), Z + CA, 1.7); q(trueno(2.), Z + CA, .6); q(metal(2.8, 262), Z + CA, .7); q(cristal(1.6, 50), Z + CA + .04, .9); q(campana((1046, 1318, 1568, 2093, 2637), .07), Z + CA + .06, 1.1); real('ruge-1', Z + CA + .8, .8, .2, .1)
q(soplo(.6, 380, 4200, .7), Z + CB - .3, .8); q(golpe(46), Z + CB, .9); real('laca-gana', Z + CB + 1.1, .9, 0, .1); q(golpe(40, 1.4, .8), Z + CB + 1.05, 1.1); q(campana((1318, 1568, 2093, 2637), .08), Z + CB + 1.1, .8); q(soplo(.5), Z + 5 * X - B - .4, .8)
# ── remates sobre lo anterior: (segundo del golpe, tipo) ──
for t, c in [(10.3125 + .1, 'golpe'), (10.3 + .85, 'rayo'),  (12.6 + .5, 'palo'), (34.2 + .5, 'viento'), (51.1 + .45, 'jade'), (62.3 + .5, 'palo'), (2208 / F - 113 / F + .5, 'palo'), ((3204 - 113) / F + .45, 'viento'), ((4034 - 226) / F + .55, 'dados'), ((4304 - 226) / F + .42, 'viento'), (VF, 'golpe')]:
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
for a, c in ((CI + CA - .4, CI + CA),): hueco *= 1 - .93 * np.interp(TT, [V0 + a, V0 + a + .1, V0 + c - .015, V0 + c], [0, 1, 1, 0])
for a, c in ((2 * X + 18.3 * B, 2 * X + 19.3 * B), (2 * X + 3.9 * B, 2 * X + 4.85 * B)): hueco *= 1 - .8 * np.interp(TT, [V0 + a, V0 + a + .12, V0 + c - .015, V0 + c], [0, 1, 1, 0])
m *= hueco[:, None]
def final(x):
    p = np.abs(x).max(1); L = np.minimum(1, .8 / np.maximum(p, 1e-6)); w = 96; mm = np.array([L[max(0, i - 240):i + 336].min() for i in range(0, N, w)]); mm = np.convolve(np.pad(mm, 4, 'edge'), np.ones(9) / 9, 'valid'); return np.clip(x * np.interp(np.arange(N), np.arange(len(mm)) * w, mm)[:, None], -.87, .87)
en = np.ones(N); en[-int(.05 * R):] = np.linspace(1, 0, int(.05 * R))
for n, q1 in (('v3', 1), ('v3-sin-musica', 0)): wavfile.write(f'{S}/{n}.wav', R, (final((base + m * q1 * .5 * (1 - .68 * G) + fx * .5 * (1 - .4 * G)) * en[:, None]) * 32767).astype('<i2'))
d = lambda x, a, c: 20 * np.log10(np.sqrt((x[int(a * R):int(c * R)] ** 2).mean()) + 1e-9)
for n, a, c in (('antes', 100, 140), ('Viaje', V0, VF), ('duelo', V0 + U, V0 + C), ('después', VF + 3, VF + 20)): print(n, 'música %.1f · efectos nuevos %.1f · base %.1f dB' % (d(m * .5, a, c), d(fx * .5, a, c), d(base, a, c)))
