# Música original del tráiler (128 pulsaciones/min), sintetizada nota a nota. Nada de muestras ni canciones ajenas.
# Uso: python3 v2/audio/musica.py SALIDA  → SALIDA/musica.wav y SALIDA/efectos.wav (48 kHz, estéreo)
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
R = 48000; B = 60 / 128; X = 4 * B; DUR = 53 * X + 1.6; N = int(DUR * R); rng = np.random.default_rng(8)
S = sys.argv[1] if len(sys.argv) > 1 else '.'
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * R)) / R
def fil(x, f, tipo='low', o=2): return sosfilt(butter(o, np.clip(np.array(f) / (R / 2), 1e-4, .98), tipo, output='sos'), x)
def env(n, a, d, s=0., r=.02):
    t = np.arange(n) / R; e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d)); k = int(r * R); k = min(k, n); e[n - k:] *= np.linspace(1, 0, k); return e
class Pista:
    def __init__(s): s.l = np.zeros(N + R * 6); s.r = np.zeros(N + R * 6)
    def pon(s, x, t, g=1., pan=0.):
        i = int(t * R); x = np.asarray(x)
        if i < 0: x = x[..., -i:]; i = 0
        L, D = (x, x) if x.ndim == 1 else x; n = min(len(L), len(s.l) - i)
        if n > 0: s.l[i:i + n] += L[:n] * g * np.cos((pan + 1) * np.pi / 4) * 1.414; s.r[i:i + n] += D[:n] * g * np.sin((pan + 1) * np.pi / 4) * 1.414
    def a(s): return np.array([s.l, s.r])
# ── percusión ──
def bombo(f=1.):
    t = T(.42); return np.tanh(2.2 * np.sin(2 * np.pi * (47 * t + 150 / 32 * (1 - np.exp(-32 * t)))) * np.exp(-t * 8.5)) * .95 + fil(rng.normal(size=len(t)), 3500, 'high') * np.exp(-t * 260) * .25
def palma():
    t = T(.34); n = fil(rng.normal(size=len(t)), [900, 7500], 'band'); e = sum(np.exp(-np.maximum(0, t - d) * 90) * (t >= d) for d in (0, .011, .023)) * .4 + np.exp(-np.maximum(0, t - .03) * 17) * (t > .03); return n * e * .75 + np.sin(2 * np.pi * 195 * t) * np.exp(-t * 30) * .3
def plato(d=.05, ab=False): t = T(.35 if ab else .09); return fil(rng.normal(size=len(t)), 7500, 'high') * np.exp(-t / (d * (3 if ab else .6))) * .5
def taiko(f=62, d=1.):
    t = T(1.6); x = np.sin(2 * np.pi * (f * t + 55 / 22 * (1 - np.exp(-22 * t)))) * np.exp(-t * 3.6 / d) + .45 * np.sin(2 * np.pi * f * 1.58 * t) * np.exp(-t * 7) + fil(rng.normal(size=len(t)), [200, 2400], 'band') * np.exp(-t * 32) * .55; return np.tanh(x * 1.9) * .8
def tanggu(f=210): t = T(.3); return (np.sin(2 * np.pi * (f * t + 40 / 40 * (1 - np.exp(-40 * t)))) * np.exp(-t * 17) + fil(rng.normal(size=len(t)), [600, 4000], 'band') * np.exp(-t * 75) * .5) * .8
def caja_madera(f=1150): t = T(.12); return np.sin(2 * np.pi * f * t) * np.exp(-t * 60) * .5
def crash(d=2.6): t = T(d); return fil(rng.normal(size=len(t)), 3800, 'high') * np.exp(-t * 2.1) * .5
def gong(f=74, d=6.):
    t = T(d); x = sum(a * np.sin(2 * np.pi * f * k * t * (1 - .012 * np.exp(-t * 3)) + p) * np.exp(-t * q) for k, a, q, p in [(1, 1, .5, 0), (1.48, .7, .7, 1), (2.03, .6, .9, 2), (2.71, .5, 1.2, .5), (3.6, .45, 1.6, 1.4), (4.9, .35, 2.1, .3), (6.3, .3, 2.8, 2.2), (8.1, .22, 3.6, 1.1)]); return x * (1 - np.exp(-t * 60)) * .4 + fil(rng.normal(size=len(t)), [1500, 6000], 'band') * np.exp(-t * 2.4) * .1 * (1 - np.exp(-t * 6))
# ── cuerdas y vientos ──
def cuerda(m, d=1.4, br=.5, dobla=0., am=.996):  # guzheng / pipa: cuerda pulsada
    f = hz(m); p = R / f - .5; n = int(d * R); L = int(p); fr = p - L; H = L + 2; b = rng.uniform(-1, 1, H); b = b * br + (1 - br) * np.convolve(b, np.ones(5) / 5, 'same'); y = np.zeros(n + H + 1); y[:H] = b; i = H
    while i < n + H: k = min(L, n + H - i); y[i:i + k] = am * .5 * ((1 - fr) * y[i - L:i - L + k] + y[i - L - 1:i - L - 1 + k] + fr * y[i - L - 2:i - L - 2 + k]); i += k   # por bloques de un periodo
    y = y[:n]
    if dobla: t = np.arange(n) / R; pos = np.arange(n) + dobla * R * .0009 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t * 4); y = np.interp(pos, np.arange(n), y)
    y = y + .35 * fil(y, [2200, 5200], 'band'); return y * env(n, .001, d * .8, 0, .06)
def sierra(f, t, ph=0.): return 2 * ((f * t + ph) % 1) - 1
def erhu(m, d, m0=None, g=1.):
    n = int((d + .12) * R); t = np.arange(n) / R; f = hz(m) * np.ones(n)
    if m0: f = hz(m0 + (m - m0) * np.clip(t / .09, 0, 1))
    f = f * 2 ** (np.sin(2 * np.pi * 5.9 * t) * np.clip((t - .14) * 5, 0, 1) * .32 / 12); ph = np.cumsum(f) / R; x = 2 * (ph % 1) - 1 + .4 * (2 * ((ph * 1.003) % 1) - 1); x = fil(x, [350, 5200], 'band'); x = x + 1.1 * fil(x, [900, 1500], 'band') + .7 * fil(x, [2600, 3400], 'band'); return x * env(n, .035, 9, .8, .11) * .32 * g + fil(rng.normal(size=n), [2500, 6000], 'band') * .012
def suona(m, d, m0=None):
    n = int((d + .06) * R); t = np.arange(n) / R; f = hz(m) * 2 ** (((m0 or m) - m) / 12 * np.exp(-t * 34)); f = f * 2 ** (np.sin(2 * np.pi * 6.4 * t) * np.clip((t - .1) * 6, 0, 1) * .26 / 12); ph = np.cumsum(f) / R; x = np.sign(np.sin(2 * np.pi * ph) + .55) * .6 + (2 * (ph % 1) - 1) * .7; x = fil(x, [650, 6500], 'band'); x = x + 1.5 * fil(x, [1300, 2300], 'band') + .8 * fil(x, [3200, 4300], 'band'); return np.tanh(x * 1.1) * env(n, .012, 9, .85, .05) * .4
def dizi(m, d):
    n = int((d + .1) * R); t = np.arange(n) / R; f = hz(m) * 2 ** (np.sin(2 * np.pi * 5 * t) * np.clip((t - .2) * 4, 0, 1) * .25 / 12); ph = 2 * np.pi * np.cumsum(f) / R; return (np.sin(ph) + .35 * np.sin(2 * ph) + .22 * np.sin(3 * ph) + fil(rng.normal(size=n), [1800, 5000], 'band') * .16) * env(n, .05, 9, .85, .1) * .4
def super_(notas, d, corte=5200, a=.01):
    n = int(d * R); t = np.arange(n) / R; L = np.zeros(n); D = np.zeros(n)
    for m in notas:
        for j, de in enumerate((-.13, -.07, -.02, .03, .08, .14)): x = sierra(hz(m + de), t, rng.random()); (L if j % 2 else D)[:] += x
    e = env(n, a, 9, .9, .03); return np.array([fil(L, corte), fil(D, corte)]) * e * .06
def bajo(m, d, sucio=1.): n = int(d * R); t = np.arange(n) / R; f = hz(m); x = np.sin(2 * np.pi * f * t) + sucio * .55 * fil(sierra(f, t) + sierra(f * 1.007, t), 850); return np.tanh(x * 1.3) * env(n, .006, 3, .7, .025) * .62
def cuerdas_orq(notas, d, a=.25): x = super_(notas, d + .3, 2600, a); return x * 1.1
def corto(notas): x = super_(notas, .2, 4200, .004); n = x.shape[1]; return x * np.exp(-np.arange(n) / R * 13) * 1.9
# ── efectos ──
def soplo(d=.7, pico=.6, f0=400, f1=5200):
    n = int(d * R); t = np.linspace(0, 1, n); x = rng.normal(size=(2, n)); y = np.zeros((2, n)); K = 24; e = np.where(t < pico, (t / pico) ** 2.2, np.maximum(0, 1 - (t - pico) / (1 - pico)) ** 1.6)
    for k in range(K): a, b = k * n // K, (k + 1) * n // K; c = f0 * (f1 / f0) ** (1 - abs((k + .5) / K - pico) / max(pico, 1 - pico)); a0 = max(0, a - 2000); y[:, a:b] = np.array([fil(q[a0:b], [c * .55, min(c * 1.8, 20000)], 'band')[a - a0:] for q in x])
    p = np.linspace(-.8, .8, n); return y * e * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * .9
def impacto(g=1.): t = T(2.6); x = np.sin(2 * np.pi * (34 * t + 105 / 9 * (1 - np.exp(-9 * t)))) * np.exp(-t * 2.5) + fil(rng.normal(size=len(t)), 900) * np.exp(-t * 7) * 1.4 + fil(rng.normal(size=len(t)), 2500, 'high') * np.exp(-t * 20) * .4; return np.tanh(x * 1.7) * g * .85
def subida(d): n = int(d * R); t = np.linspace(0, 1, n); x = soplo(d, .97, 300, 9000) * .8; f = 180 * 2 ** (t * 2.6); return x + fil(sierra(1, np.cumsum(f) / R), 3800) * t ** 2 * .12
def brillo(n=9, base=84): 
    o = np.zeros(int(1.7 * R)); pe = [0, 3, 5, 7, 10]
    for i in range(n): m = base + pe[i % 5] + 12 * (i // 5); t = T(.9); x = (np.sin(2 * np.pi * hz(m) * t) + .4 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * 6.5) * .17; j = int(i * .045 * R); o[j:j + len(x)] += x[:len(o) - j]
    return o
def toque(): t = T(.16); return np.sin(2 * np.pi * (1250 * t + 9 * (1 - np.exp(-60 * t)))) * np.exp(-t * 34) * .5
def sello(): return taiko(88, .5)[:R // 2] * 1. + np.pad(caja_madera(700), (0, R // 2 - len(caja_madera(700))))
def motor(d): n = int(d * R); t = np.linspace(0, 1, n); f = 62 + 95 * ((t * 3.3) % 1) ** .7 + 30 * t; ph = np.cumsum(f) / R; x = 2 * (ph % 1) - 1 + .7 * np.sign(np.sin(4 * np.pi * ph)); x = fil(x, [90, 2300], 'band') + fil(rng.normal(size=n), [500, 3000], 'band') * .18; return np.tanh(x * 1.6) * np.minimum(1, np.minimum(t * 8, (1 - t) * 6)) * .5
# ═════════ partitura ═════════
bat, baj, arm, mel, cue, fx = (Pista() for _ in range(6)); K = []
AC = [([53, 57, 60, 64], 41), ([55, 59, 62, 67], 43), ([52, 55, 59, 64], 40), ([57, 60, 64, 67], 45)]  # F G Em Am
M1 = [(0, 3, 76), (3, 1, 74), (4, 2, 72), (6, 2, 69), (8, 3, 74), (11, 1, 76), (12, 4, 79), (16, 2, 76), (18, 1, 79), (19, 1, 76), (20, 2, 74), (22, 2, 72), (24, 3, 69), (27, 1, 72), (28, 4, 69)]
M2 = [(0, 3, 81), (3, 1, 79), (4, 2, 76), (6, 2, 74), (8, 3, 76), (11, 1, 79), (12, 4, 74), (16, 2, 72), (18, 1, 74), (19, 1, 76), (20, 2, 79), (22, 2, 76), (24, 7, 81)]
c = lambda compas: compas * X
def ac(k): return AC[int(np.floor(k)) % 4]
def ritmo(a, b, tipo):
    for q in range(int(round(a * 4)), int(round(b * 4))):
        t = q * B; f = q % 4; k = 1
        if tipo in ('pleno', 'medio', 'juego'):
            bat.pon(bombo(), t, .95); K.append(t)
            if f in (1, 3): bat.pon(palma(), t, .62 if tipo != 'medio' else .4)
            for h in range(4): bat.pon(plato(.05, h == 2), t + h * B / 4, (.34 if h == 2 else .16) * (1 if tipo != 'medio' else .7), .25 * (-1) ** h)
            if tipo != 'medio':
                for h, m in ((0, 1), (3, .5), (6, .8)) if f % 2 == 0 else ((2, .7), (5, .5)): bat.pon(tanggu(200 + 40 * (h % 3)), t + h * B / 8 * 1.0, .28 * m, -.35)
            if tipo == 'juego':
                for h in range(4): bat.pon(caja_madera(1000 + 300 * (h % 2)), t + h * B / 4, .16 * (h != 0), .5)
        if tipo == 'lento':
            if f == 0: bat.pon(taiko(58), t, .55)
            if f == 2: bat.pon(palma(), t, .3)
            bat.pon(plato(), t + B / 2, .13, .3); bat.pon(caja_madera(900), t + .75 * B, .12, -.4)
        if tipo == 'epico':
            bat.pon(taiko(52 if f % 2 == 0 else 66), t, .85); K.append(t)
            for h, m in ((2, .5), (3, .65)): bat.pon(taiko(84), t + h * B / 4, .34 * m, .3 if h == 2 else -.3)
            if f in (1, 3): bat.pon(palma(), t, .5)
            for h in range(4): bat.pon(plato(), t + h * B / 4, .13)
def bajos(a, b, tipo):
    for q in range(int(round(a * 8)), int(round(b * 8))):
        r = ac(q / 8)[1]; t = q * B / 2
        if tipo == 'off': (q % 2 == 1) and baj.pon(bajo(r, B * .46), t, .72)
        elif tipo == 'rueda': baj.pon(bajo(r + (12 if q % 4 == 3 else 0), B * .42), t, .6)
        elif tipo == 'largo' and q % 8 == 0: baj.pon(bajo(r, X * .97, .35), t, .55)
def acordes(a, b, g=1., corte=5200, corta=False):
    k = a
    while k < b - 1e-6:
        fin = min(np.floor(k + 1e-6) + 1, b); n = ac(k + 1e-6)[0]
        if corta:
            for s in (0, 3, 6, 10, 12, 14):
                t = np.floor(k + 1e-6) + s / 16
                if t >= k - 1e-6 and t < fin: arm.pon(corto([x + 12 for x in n]), c(t), .95 * g)
            arm.pon(super_(n, (fin - k) * X, corte * .45), c(k), .42 * g)
        else: arm.pon(super_(n + [n[0] - 12], (fin - k) * X, corte), c(k), .8 * g)
        k = fin
def melodia(a, lista, ins, g=1., tr=0, hasta=99, desde=0, pan=0.):
    ant = None
    for s, d, m in lista:
        t = a + s / 8
        if t >= hasta or s < desde: ant = m; continue
        x = ins(m + tr, d * B / 2, (ant + tr) if ant and abs(ant - m) < 6 else None) if ins in (erhu, suona) else ins(m + tr, d * B / 2) if ins is dizi else ins(m + tr, max(.9, d * B / 2 + .6), .75, .8)
        mel.pon(x, c(t), g, pan); ant = m
def arpegio(a, b, g=.3, oct=12, paso=16, br=.6):
    P = [0, 2, 4, 1, 3, 5, 2, 4] 
    for q in range(int(round(a * paso)), int(round(b * paso))): n = ac(q / paso)[0]; e = n + [x + 12 for x in n]; cue.pon(cuerda(e[P[q % 8]] + oct, .9, br), c(q / paso), g * (1. if q % 4 == 0 else .7), .45 * np.sin(q * .9))
def gliss(t, sube=True, g=.35, n=15):
    e = [57, 60, 62, 64, 67]; L = [e[i % 5] + 12 * (i // 5) for i in range(n)]; L = L if sube else L[::-1]
    for i, m in enumerate(L): cue.pon(cuerda(m, 1.2, .7), t + i * .028, g * (.5 + .5 * i / n), -.6 + 1.2 * i / n)
# 0 · problema: reloj, latidos y tensión
for q in range(6): bat.pon(taiko(46, .6), q * B, .5 + .07 * q); bat.pon(caja_madera(1700), q * B + B / 2, .28, .4); bat.pon(caja_madera(1400), q * B, .28, -.4)
arm.pon(cuerdas_orq([45, 52, 57, 58], 2.7, .5), 0, .9); mel.pon(erhu(69, 1.2), .15, .35); mel.pon(erhu(70, 1.2, 69), 1.35, .4)
for i in range(16): bat.pon(tanggu(180 + i * 9), 1.5 * X - (16 - i) * B / 8, .1 + .035 * i, .3 * (-1) ** i)
# 1 · entra el mono: golpe grande con suona
ritmo(1.5, 4, 'pleno'); bajos(1.5, 4, 'off'); acordes(1.5, 4, 1.05); melodia(1.5, [(0, 3, 81), (3, 1, 79), (4, 2, 76), (6, 2, 79), (8, 3, 81), (11, 1, 84), (12, 3, 86), (15, 1, 84), (16, 4, 81)], suona, .62)
# 2 · revelación
ritmo(4, 7, 'pleno'); bajos(4, 7, 'off'); acordes(4, 7, 1.); melodia(4, M1, erhu, .95, hasta=7); melodia(4, M1, cuerda, .3, 12, 7, pan=.3)
# 3 · ruta
ritmo(7, 9, 'medio'); bajos(7, 9.25, 'rueda'); arpegio(7, 9.5, .36); acordes(7, 9.5, .45, 2600); melodia(7, [(2, 2, 76), (4, 2, 79), (6, 2, 81), (10, 2, 79), (12, 4, 76)], dizi, .4)
for i in range(16): bat.pon(tanggu(190 + i * 10), c(9.5) - (16 - i) * B / 8, .1 + .03 * i, .3 * (-1) ** i)
# 4 · unidades
ritmo(9.5, 14.25, 'pleno'); bajos(9.5, 14.5, 'off'); acordes(9.5, 14.5, .95, corta=True); melodia(10, M2, cuerda, .62, 0, 14.4); melodia(10, M2, dizi, .3, 0, 14.4); arpegio(12, 14.5, .22, 24)
# 5 · lago: respira
acordes(14.5, 18.5, .5, 1700); arpegio(14.5, 18.5, .5, 12, 8, .5); melodia(14.5, [(0, 6, 76), (6, 2, 79), (8, 7, 81), (16, 4, 79), (20, 4, 76), (24, 7, 74)], dizi, .5); bajos(15, 18.5, 'largo'); ritmo(16.5, 18.5, 'lento')
# 6 · diálogos
ritmo(18.5, 22.5, 'lento'); bajos(18.5, 22.5, 'rueda'); arpegio(18.5, 22.5, .3, 12, 16); acordes(18.5, 22.5, .42, 2000); melodia(20, [(0, 3, 72), (3, 1, 74), (4, 4, 76), (8, 3, 79), (11, 1, 76), (12, 4, 74)], cuerda, .5)
# 7 · eco: tensión y golpe con la erre
acordes(22.5, 25.4, .4, 1500); arpegio(22.5, 25.4, .3, 12, 8, .4); bajos(22.5, 25.25, 'largo'); ritmo(22.5, 24.5, 'lento')
for i in range(28): bat.pon(tanggu(150 + i * 9), c(25.5) - (28 - i) * B / 8, .05 + .02 * i, .3 * (-1) ** i)
ritmo(25.5, 26.5, 'pleno'); acordes(25.5, 26.5, 1.); bajos(25.5, 26.5, 'off')
# 8 · diccionario
ritmo(26.5, 31.25, 'medio'); bajos(26.5, 31.5, 'off'); acordes(26.5, 31.5, .75, corta=True); melodia(27, M1, cuerda, .7, 0, 31.3); melodia(27, M1, cuerda, .3, 12, 31.3, pan=-.4); arpegio(29, 31.5, .22, 24)
# 9 · exámenes: tambores de palacio
ritmo(31.5, 36.5, 'epico'); bajos(31.5, 36.5, 'rueda'); acordes(31.5, 36.5, .85, 3600); melodia(32, [(a, b, m - 12) for a, b, m in M2], suona, .4, 0, 36.3); melodia(32, M2, erhu, .5, -12, 36.3)
# 10 · la tele: orquesta de cine
for k in range(7):
    a = 36.5 + k / 2; arm.pon(cuerdas_orq([x for x in ac(k // 2)[0]] + [ac(k // 2)[1], ac(k // 2)[0][0] + 12], X / 2, .06), c(a), 1.25)
ritmo(36.5, 40, 'epico'); melodia(36.5, [(0, 4, 69), (4, 2, 72), (6, 2, 74), (8, 6, 76), (14, 2, 79), (16, 6, 81), (22, 2, 79), (24, 4, 76)], erhu, 1.05)
# 11 · juegos: lo más rápido
ritmo(40, 46, 'juego'); bajos(40, 46, 'rueda'); acordes(40, 46, 1.05, corta=True); melodia(40, M1, suona, .42, 0, 44); melodia(44, M2, suona, .45, 0, 45.9); melodia(40, M1, cuerda, .5, 12, 44, pan=.35); arpegio(41.7, 43.5, .28, 24)
# 12 · aparatos y cierre
ritmo(46, 47.75, 'medio'); bajos(46, 48, 'off'); acordes(46, 48, .7, 3000); arpegio(46, 48, .34)
ritmo(48, 52, 'pleno'); bajos(48, 52, 'off'); acordes(48, 52, 1.05); melodia(48, M1, erhu, .95, 0, 52); melodia(48, M1, suona, .22, 0, 52); melodia(48, M1, cuerda, .35, 12, 52, pan=.35)
arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], 2.6, .01), c(52), 1.1); bat.pon(taiko(48, 1.5), c(52), 1.1); mel.pon(suona(81, .4, 79), c(52), .4)
# ═════════ efectos ═════════
P = lambda x, t, g=1., p=0.: fx.pon(x, t, g, p)
cortes = [1.5, 4, 7, 9.5, 14.5, 18.5, 22.5, 26.5, 31.5, 36.5, 40, 46, 48]
for k in cortes: P(soplo(.75), c(k) - .55, .5); P(impacto(.55 if k not in (1.5, 40, 48) else 1.), c(k) + (.0 if k != 1.5 else -.03), .75); P(crash(), c(k), .3)
P(subida(1.7), c(1.5) - 1.72, .9); P(gong(), c(1.5), .85); P(gong(92), c(4.5), .5); P(gong(80), c(36.5), .6); P(gong(68), c(48), .6); P(gong(74, 5), c(52), .8); P(subida(1.8), c(9.5) - 1.8, .35); P(subida(2.6), c(25.5) - 2.6, .55); P(subida(1.8), c(40) - 1.8, .7); P(subida(1.8), c(48) - 1.8, .5)
for i in range(9): P(soplo(.28, .5, 900, 6000), .1 + i * .27, .22, (-1) ** i * .7)                    # hojas de papel
P(impacto(.5), .05, .8); P(impacto(.6), .74, .8)
for i, d in enumerate((.25, .72, 1.18)): P(soplo(.45, .5, 300, 3600), c(1.5) + d - .1, .6, .5 * (-1) ** i)   # aros
P(impacto(1.), c(1.5) + 2.85, .8); P(soplo(1.5, .3, 120, 1500), c(1.5) + 2.6, .9); P(brillo(12), c(1.5) + 1.45, .5); P(impacto(.7), c(1.5) + 1.33, .7)
P(brillo(10), c(4) + .9, .6); P(brillo(8, 88), c(4) + 2.5, .4)
for i in range(4): P(brillo(4, 79 + 2 * i), c(7) + .75 + i * .85, .6); P(toque(), c(7) + .75 + i * .85, .4)
u = c(9.5); P(soplo(1.1, .8, 200, 2600), u + .1, .6); P(brillo(8), u + .95, .6); P(taiko(70, .5), u + 2.45, .35); P(brillo(9, 81), u + 3.5, .4)
for i, d in enumerate((4.67, 5.22, 5.77)): P(impacto(.75), u + d, .75); P(soplo(.4, .7), u + d - .27, .5, .4 * (-1) ** i); P(brillo(5, 79 + 3 * i), u + d + .05, .5)
l = c(14.5)
for i, d in enumerate((1.95, 2.55, 3.2, 3.85, 4.45, 5.05)): P(cuerda([69, 72, 74, 76, 79, 81][i], 1.6, .8), l + d, .8, .4 * (-1) ** i); P(brillo(4, 81 + i), l + d, .3)
P(soplo(.8), l + 5.4, .5); P(impacto(.5), l + 5.95, .5)
d_ = c(18.5); P(toque(), d_ + 4.6, .7); P(toque(), d_ + 6.0, .7); P(soplo(.4), d_ + .7, .35, -.6); P(soplo(.4), d_ + 1., .35, .6)
r = c(22.5); P(impacto(1.), c(25.5), .9)
for i in range(3): P(brillo(5, 72), c(25.5) + .05 + i * .36, .4 / (i + 1))
w = c(26.5); P(brillo(12), w + .9, .6); [P(toque(), w + 3.72 + i * .2, .3) for i in range(4)]; P(brillo(6, 84), w + 4.7, .4); P(toque(), w + 6.0, .7); P(toque(), w + 7.0, .7)
e = c(31.5); P(gong(86, 4), e, .6); [P(taiko(90, .5), e + 1.7 + i * .3, .6, .4 * (-1) ** i) for i in range(4)]; P(soplo(.5), e + 3.7, .5); P(sello(), e + 4.9, 1.3); P(brillo(9), e + 4.95, .5); P(soplo(.5), e + 6.05, .5); [P(cuerda(76 + [0, 3, 5, 7][i], 1., .8), e + 6.9 + i * .5, .4) for i in range(4)]
v = c(36.5); [P(impacto(.7), v + d, .7) for d in (1.27, 2.77, 3.87, 5.27)]; P(soplo(1.3, .3, 150, 2200), v + .1, .8); P(soplo(1.2, .4, 200, 1800), v + 2.8, .5)
j = c(40); P(brillo(12, 79), j + .1, .5); P(impacto(1.), j + 3.2, .9); P(motor(3.2), j + 3.25, .55); P(soplo(.9, .5, 200, 3500), j + 4.6, .7); [P(caja_madera(1500 + 200 * i), j + 6.7 + i * .09, .7, .3) for i in range(5)]; [P(cuerda(88 + 3 * (i % 3), .4, 1.), j + 7.45 + i * .1, .5, .5 * (-1) ** i) for i in range(5)]; [P(caja_madera(600 + 90 * i), j + 8.1 + i * .11, .9, -.3) for i in range(5)]; [P(impacto(.7), j + d, .6) for d in (6.65, 7.4, 8.05, 8.9)]; P(brillo(14, 76), j + 8.95, .5)
o = c(46); [P(soplo(.4), o + d - .1, .45, p) for d, p in ((.1, 0), (.3, -.6), (.5, .6))]; P(brillo(8), o + .9, .4)
z = c(48); [P(impacto(.7), z + .5 + i * .1, .45) for i in range(3)]; P(brillo(14, 79), z + .75, .7); P(soplo(.7), z + 3.4, .6); P(impacto(.7), z + 3.75, .7); P(brillo(9), z + 4.4, .5)
# ═════════ mezcla de la música ═════════
def reverb(x, d, corte, semilla):
    g = np.random.default_rng(semilla); n = int(d * R); t = np.arange(n) / R; ir = g.normal(size=(2, n)) * np.exp(-t * 6.2 / d); ir = np.array([fil(fil(q, corte), 220, 'high') for q in ir]); ir[:, :int(.012 * R)] = 0; ir /= np.sqrt((ir ** 2).sum(1, keepdims=True)); return np.array([fftconvolve(x[i], ir[i])[:x.shape[1]] for i in (0, 1)])
bom = np.ones(N + R * 6); fo = int(.3 * R); cu = 1 - .72 * np.exp(-np.arange(fo) / R * 11)
for t in K: i = int(t * R); n = min(fo, len(bom) - i); bom[i:i + n] = np.minimum(bom[i:i + n], cu[:n])
Ba, Bj, Ar, Me, Cu, Fx = (p.a() for p in (bat, baj, arm, mel, cue, fx))
eco = np.zeros_like(Me); q = int(.75 * B * R); eco[0, q:] += Me[1, :-q] * .3; eco[1, 2 * q:] += Me[0, :-2 * q] * .2
Ar = np.array([fil(x, 170, 'high') for x in Ar])
mus = Ba * .8 + Bj * bom * .85 + Ar * (.25 + .75 * bom) * 1.15 + (Me * .9 + eco) * (.6 + .4 * bom) + Cu * .95 + reverb(Me * .5 + Cu * .6 + Ar * .22 + Ba * .05, 2.3, 6500, 1) * .5
def maestro(x, techo=.92, imp=1.5):
    x = x[:, :N]; x = np.tanh(x / np.percentile(np.abs(x), 99.7) * imp * .8) ; x *= techo / np.abs(x).max(); k = int(.7 * R); x[:, -k:] *= np.linspace(1, 0, k) ** 1.5; return x
mus = maestro(mus); Fx = Fx + reverb(Fx, 2.6, 5000, 2) * .4; Fx = Fx[:, :N]; Fx = np.tanh(Fx * .8); k = int(.7 * R); Fx[:, -k:] *= np.linspace(1, 0, k)
# ═════════ escenas añadidas ═════════  la música repite compases enteros (múltiplos de 4 = una vuelta de acordes) y los efectos son propios
nx = Pista(); nx.l, nx.r = np.zeros(int(66 * X * R)), np.zeros(int(66 * X * R)); Q = lambda x, t, g=1., p=0.: nx.pon(x, t, g, p); e0 = lambda k: k * X
def entra(t, g=.6): Q(soplo(.5, .5, 260, 3600), t - .05, .6); Q(impacto(.7), t + .03, g)
entra(0); Q(brillo(9, 81), .9, .5); [Q(cuerda(84 + k * 3, .5), 1.5 + k * .3, .35, .4 * (-1) ** k) for k in range(5)]; entra(3.75); [Q(cuerda([76, 79, 81, 84, 88, 91, 93, 96][k], .5), 3.97 + k * .13, .5, .5 * (-1) ** k) for k in range(8)]
q = e0(4); entra(q); [Q(caja_madera(900 + 250 * k), q + .47 + k * .27, .9, .2 * (k - 1)) for k in range(3)]; Q(brillo(12, 84), q + 1.75, .6); Q(impacto(.6), q + 1.8, .5); entra(q + 3.75); Q(brillo(12, 79), q + 3.95, .5)
q = e0(8); entra(q); [Q(caja_madera(1700 + 120 * (k % 4)), q + .9 + k * .115, .22, .3 * (-1) ** k) for k in range(24)]; Q(brillo(8), q + 2.6, .5); entra(q + 3.75); Q(gong(92, 3.), q + 3.75 + 1.2, .7); [Q(soplo(.35, .4, 500, 2600), q + 3.75 + 1.05 + k * .5, .35, .5 * (-1) ** k) for k in range(4)]
q = e0(16)  # los cinco juegos nuevos: cartas, ruleta, carpas, faroles y tornillos
for d in (0, 7.5, 11.25, 16.875, 22.5): entra(q + d, .9); Q(soplo(.7, .7, 200, 6000), q + d + .1, .8); Q(impacto(.9), q + d + .06, .7); [Q(caja_madera(1300 + 110 * k), q + d + .12 + k * .06, .45, .4 * (-1) ** k) for k in range(6)]; Q(soplo(.35, .5, 300, 6000), q + d - .32, .6)
for d in (2.6, 4.6, 6.3): Q(soplo(.25, .5, 900, 5200), q + d - .22, .6); Q(caja_madera(1900), q + d, .9); Q(impacto(.8), q + d, .6); Q(brillo(9, 84), q + d + .05, .6)  # cartas sobre la mesa
[Q(caja_madera(1900), q + 7.5 + .3 + 1.5 * (k / 22) ** 1.5, .5) for k in range(22)]; Q(gong(84, 3.), q + 9.7, .7); Q(brillo(12, 84), q + 9.75, .7)
[Q(cuerda([72, 74, 76, 79, 81, 84][k], .8), q + 11.25 + 1.75 + k * .32, .6, .15 * (k - 2)) for k in range(6)]; Q(soplo(1.3, .8, 200, 7500), q + 15., .9); Q(impacto(1.), q + 15., .9); Q(brillo(16, 84), q + 15.05, .8); Q(gong(92, 3.), q + 15.3, .5)  # las carpas saltan la cascada
[Q(cuerda([74, 76, 79, 81, 86, 88][k], .9), q + 16.875 + 1.85 + k * .3, .6, .15 * (2 - k)) for k in range(6)]; Q(gong(74, 4.), q + 20.625, .7); Q(brillo(18, 86), q + 20.65, .8); Q(soplo(1.6, .5, 200, 3200), q + 20.7, .6)  # los faroles suben
[Q(caja_madera(700 + 60 * (k % 5)), q + 22.5 + 1.95 + k * .1, .5) for k in range(8)]; [Q(caja_madera(2300), q + 22.5 + h - .12 + j * .05, .6) or Q(impacto(.9), q + 22.5 + h, .7) for h in (2.8, 4.7, 5.9) for j in range(3)]; Q(gong(84, 4.), q + 28.4, .8); Q(brillo(16, 81), q + 28.45, .8)
q = e0(32); entra(q, .8); Q(brillo(9, 84), q + .35, .5); Q(caja_madera(1500), q + 2.95, 1.); Q(soplo(.8, .7, 180, 6000), q + 2.95, .9); Q(impacto(1.), q + 3.5, .9)  # la montaña: se pulsa y se entra
Q(caja_madera(1500), q + 7.7, .9); Q(brillo(12, 88), q + 7.75, .7); [Q(cuerda([79, 84, 88, 91][j], .8), q + 7.8 + j * .1, .6) for j in range(4)]; Q(caja_madera(1500), q + 9.6, .9); Q(soplo(.5, .5, 300, 5000), q + 9.6, .7)
[Q(caja_madera(700 + 90 * j), q + d, .9, .3) for j, d in enumerate((10.95, 11.2, 11.38, 11.5))]; SALTOS = [13.29, 13.69, 14.04, 14.43, 14.83]  # segundos de cada salto del mono dentro de la escena
for j, d in enumerate(SALTOS): Q(taiko(80 + 8 * j, .7), q + d, .5); Q(cuerda([72, 76, 79, 84, 88, 91][j % 6], 1.), q + d, .6, .3 * (-1) ** j)
Q(soplo(.8, .7, 240, 7000), q + 18.1, .9); Q(impacto(1.1), q + 18.6, .9); Q(gong(74, 4.), q + 18.6, .7); Q(brillo(14, 81), q + 18.7, .7); Q(soplo(1.2, .6, 200, 5200), q + 18.8, .6); Q(impacto(1.1), q + 19.9, 1.); Q(gong(84, 3.), q + 19.9, .7); Q(soplo(.5, .5, 260, 3600), q + 20.6, .5); Q(impacto(1.), q + 20.95, 1.); Q(brillo(12, 84), q + 20.95, .8); Q(gong(84, 3.), q + 20.95, .6); Q(brillo(12, 84), q + 15.25, .6); Q(soplo(.9, .5, 300, 4200), q + 16.2, .6)
q = e0(44); entra(q + 2.75, .8); Q(brillo(9, 84), q + 2.9, .5); entra(q + 5.9, .8); Q(gong(84, 3.), q + 6., .5)  # unidades: nieve y palacio
for n, H in enumerate(((1.875, 3.75, 4.6875, 5.625), (2.344, 3.75, 5.156, 6.1), (2.344, 3.28, 5.156, 5.9))):  # los tres juegos estrella
    q = e0(48 + 4 * n); entra(q, .8); Q(soplo(.6, .7, 200, 6000), q + .4, .8); Q(impacto(.9), q + .86, .7); Q(soplo(.7, .6, 260, 5200), q + 6.75, .7)
    if n == 0: [Q(gong(g, 3.2), q + h, v) or Q(impacto(.8), q + h, .6) for h, g, v in zip(H, (92, 84, 88, 74), (.6, .9, .9, 1.))]; Q(caja_madera(1500), q + 3.05, 1.); Q(brillo(14, 84), q + 5.7, .7); [Q(brillo(8, 86), q + h + .1, .5) for h in H[1:3]]
    if n == 1:
        [Q(cuerda(76 + 2 * j, .7), q + 1.05 + j * .12, .6, .1 * j) for j in range(5)]; [Q(cuerda(74 + 2 * j, .7), q + 2.85 + j * .09, .6, -.1 * j) for j in range(6)]
        for h, k in ((H[0], 5), (H[1], 6)): [Q(caja_madera(1100 + 90 * j), q + h - .2 + j * .05, .8, .15 * (j - 2)) for j in range(k)]; Q(impacto(.8), q + h, .6); Q(brillo(9, 84), q + h, .6)
        [Q(cuerda([76, 79, 81, 84, 88, 91][j], .6), q + 4.15 + j * .15, .6) for j in range(6)]; Q(impacto(1.), q + H[2], .8); [Q(caja_madera(900 + 137 * (j % 7)), q + 5.35 + j * .045, .35, .4 * (-1) ** j) for j in range(22)]; Q(soplo(.9, .5, 300, 4000), q + H[3], .7); Q(brillo(14, 81), q + 5.2, .7)
    if n == 2:
        for d in (1.0, 1.7, 2.8): Q(caja_madera(1900), q + d, .8); Q(soplo(.2, .4, 900, 4200), q + d, .4)
        for h in H[:2]: Q(impacto(.8), q + h, .6); [Q(cuerda([79, 84, 88][j], 1.), q + h + j * .07, .7) for j in range(3)]; Q(brillo(9, 86), q + h, .6)
        [Q(cuerda([72, 76, 79, 84, 88, 91][j], .7), q + 3.6 + j * .2, .6, .1 * j) for j in range(6)]; Q(impacto(1.1), q + H[2], .9); [Q(soplo(.35, .4, 700, 5200), q + d, .5, p) or Q(impacto(.5), q + d + .3, .5, p) for d, p in ((5.3, -.5), (5.75, .5), (6.2, -.2), (6.6, .4))]; Q(gong(74, 4.), q + H[2], .7); Q(brillo(16, 83), q + 5.3, .8)
nx = nx.a(); nx = np.tanh((nx + reverb(nx, 2.2, 5000, 5) * .35) * .8)
INS = [(9.5 * X + 5.1, 4, 44, 'antes'), (26.5 * X, 4, 0, 'antes'), (31.5 * X, 4, 4, 'antes'), (36.5 * X, 4, 8, 'antes'), (40 * X + 3.2, 28, 16, 'sigue'), (40 * X + 3.2, 12, 48, 'climax')]  # (segundo original, compases, sitio en nx, qué trozo se repite)
def cose(tr):
    z = 480; o = tr[0].copy()
    for b in tr[1:]: k = np.linspace(0, 1, z); o[:, -z:] = o[:, -z:] * (1 - k) + b[:, :z] * k; o = np.concatenate([o, b[:, z:]], 1)
    return o
def inserta(x, nuevo):
    tr, u = [], 0; z = 480
    for t, n, k, modo in INS:
        i = int(t * R); L = int(n * X * R); tr.append(x[:, u:i + z])
        if nuevo is not None: tr.append(nuevo[:, int(k * X * R):int(k * X * R) + L + z])
        elif modo == 'antes': tr.append(x[:, i - L:i + z])
        elif modo == 'climax': a = int((48 * X + 3.2) * R); tr += [x[:, a:int(52 * X * R) + z], x[:, int(48 * X * R):a + z]] * (n // 4)
        else: tr += [x[:, i:i + int(4 * X * R) + z]] * (n // 4)
        u = i
    return cose(tr + [x[:, u:]])
mus = inserta(mus, None); Fx[:, int((9.5 * X + 5.15) * R):int((9.5 * X + 6.3) * R)] *= .12; Fx = inserta(Fx, nx)
def suma(x, t, g): x = np.asarray(x); x = np.array([x, x]) if x.ndim == 1 else x; i = int(t * R); n = min(x.shape[1], Fx.shape[1] - i); Fx[:, i:i + n] += x[:, :n] * g
for k in (26.5, 34.5, 43.5, 56): [suma(caja_madera(520), k * X + d, 1.) or suma(taiko(74, .6), k * X + d, .45) for d in (.12, .4)]; suma(soplo(.8, .4, 120, 2600), k * X + .65, .6); suma(impacto(.8), k * X + .75, .45); suma(brillo(10, 81), k * X + .85, .45)  # puertas
for j, d in enumerate((.9, 1.4, 1.9, 2.4)): suma(impacto(.6), 7 * X + d, .5); suma(brillo(10, 79 + 4 * j), 7 * X + d, .6)  # aros que se encienden al cruzarlos
for d in (5.3, 7.55): suma(soplo(.5, .5, 260, 3600), 96 * X + d - .05, .5); suma(impacto(.7), 96 * X + d + .03, .5)  # fichas y pinball
# salas nuevas: 13 compases tras el lago (22,5) y 3 tras los diálogos (26,5). La música se toma de compases con fuerza ya montados; los efectos, a medida
def abre(x, t, n, de):
    z = 480; i = int(t * X * R); L = int(n * X * R); m = np.zeros((2, L + z)) if de is None else x[:, int(de * X * R):int(de * X * R) + L + z].copy(); return cose([x[:, :i + z], m, x[:, i:]])
mus0 = mus; mus = abre(abre(mus, 26.5, 3, 61), 22.5, 13, 72); Fx = abre(abre(Fx, 26.5, 3, None), 22.5, 13, None); q = 22.5 * X
suma(soplo(.9, .5, 200, 4200), q - .3, .6); suma(impacto(.9), q + .1, .6)
for i in range(7): suma(taiko(70 + 3 * i, .5), q + .5 + i * .614, .45); suma(brillo(10, 76 + 2 * i), q + .52 + i * .614, .7); suma(soplo(.35, .4, 500, 3600), q + .24 + i * .614, .35)
suma(soplo(1.6, .5, 200, 5200), q + 4.6, .6); suma(impacto(1.), q + 6.6, .7); suma(brillo(18, 80), q + 6.7, .8)
g = 27.5 * X; suma(soplo(.6, .4, 260, 3600), g - .2, .5)
for i in range(5): [suma(caja_madera(1500 + 180 * i + 90 * j), g + .55 + i * .4 + j * .045, .9) for j in range(3)]; suma(brillo(6, 80 + i), g + .57 + i * .4, .4)
suma(soplo(.5, .5, 300, 4200), g + 2.5, .6)
for i in range(4): suma(caja_madera(520 + 60 * i), g + 3.3 + i * .42, .9); suma(brillo(9, 78 + 3 * i), g + 3.36 + i * .42, .7); suma(impacto(.4), g + 3.32 + i * .42, .35)
g = 30.5 * X
for i in range(6): suma(soplo(.3, .4, 700, 5200), g + .08 + i * .52, .5); suma(impacto(.6), g + .16 + i * .52, .5); suma(cuerda([72, 76, 79, 84, 88, 91][i], 1.), g + .2 + i * .52, .7); suma(brillo(12, 78 + 2 * i), g + .2 + i * .52, .6)
suma(impacto(1.), g + 3.4, .7); [suma(caja_madera(420), g + 3.6 + j * .23, .8) or suma(brillo(8, 80 + j), g + 3.66 + j * .23, .6) for j in range(6)]
g = 33.5 * X; suma(gong(62, 4.), g + .12, .9); suma(impacto(.8), g + .12, .6); suma(soplo(1.5, .5, 160, 2600), g + .75, .8); suma(brillo(18, 81), g + 1.6, .8)
g = 39.5 * X; suma(soplo(1.6, .6, 120, 1800), g + .1, .6); [suma(taiko(56, .7), g + d, .8) for d in (.5, .95, 1.4)]; suma(caja_madera(300), g + 1.5, 1.); suma(soplo(1.7, .5, 90, 1500), g + 1.55, .9); suma(gong(55, 4.5), g + 1.62, .9); suma(soplo(.9, .4, 300, 5200), g + 3.0, .8); suma(impacto(1.2), g + 3.6, .8); suma(brillo(20, 82), g + 4.2, .9)
Fx = np.tanh(Fx); print('dura', mus.shape[1] / R, Fx.shape[1] / R)
for n, x in (('musica', mus), ('efectos', Fx)): wavfile.write(f'{S}/{n}.wav', R, (x.T * 32767 * .98).astype('<i2')); print(n, round(np.sqrt((x ** 2).mean()), 3), round(np.abs(x).max(), 3))
