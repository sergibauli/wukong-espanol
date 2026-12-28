# Sonido del vídeo corto del Viaje. Uso: python3 corto-son.py CARPETA WEB → CARPETA/corto.wav
# CARPETA: mus/musica.wav (musica.py) y j/*.wav (voces.js del juego grabado con OfflineAudioContext, herramientas/corto-voces.cjs). WEB: ficheros de la web (música del duelo, frases y «mono»).
import sys, os, re, subprocess as sp, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
D = os.path.dirname(os.path.abspath(__file__)); S, W = sys.argv[1:3]; R = 48000; B = .46875; X = 4 * B; FIN = 87; TOT = round((FIN * B + 4) * 30) / 30; N = int(TOT * R); rng = np.random.default_rng(3); V0 = 0
src = open(D + '/mezcla-v3.py').read().split('\n')  # las mismas herramientas de sonido de la película
for i, l in enumerate(src):
    if re.match(r'(T = lambda|def (abre|fil|pon|corta|est|golpe|soplo|sube|trueno|cristal|metal|campana|pisada|silba)\()', l):
        b = [l]
        for k in src[i + 1:]:
            if not k.startswith('    '): break
            b.append(k)
        exec('\n'.join(b))
g = {}; ju = lambda n: g.setdefault(n, abre(f'{S}/j/{n}.wav')); fx, m, vz = (np.zeros((N, 2)) for _ in range(3))
qq = lambda x, p, v=1., pan=0., d=0.: pon(fx, x, p * B + d, v, pan)  # p en pulsos, d en segundos
q = lambda x, p, v=1., pan=0., d=0.: qq(x, p - 2 * (29 <= p < 77.5), v, pan, d)  # la pregunta se acortó 2 pulsos y el rayo final se alargó 2: lo de en medio va 2 antes
def real(n, p, v=1., pan=0., d=0., f=None): x = ju(n); (f or q)(x / max(.25, np.abs(x).max()) * .7, p, v, pan, d - .05)
nm = lambda x, r: x * r / np.sqrt((x ** 2).mean())
# ── música: duelo del juego en el arranque y en el duelo (a 128); la del tráiler en la torre, la pregunta, el dado, los saltos y la cima ──
mus = abre(f'{S}/mus/musica.wav'); tr = lambda a, n, p, v=1.: pon(m, nm(corta(mus, a * X, a * X + n * B, .004, .03), .12), p * B, v)
du = abre(f'{W}/public/juegos/viaje/musica/duelo.mp3', f'atrim=start=0.5,rubberband=tempo={128 / 148:.5f}'); du = np.tile(du[:int(np.floor(len(du) / R / X) * X * R)], (3, 1)); at = np.tile(abre(f'{W}/public/juegos/viaje/musica/duelo-ataque.mp3'), (2, 1))
pon(m, nm(corta(du, 0, 6 * B, .002, .03), .12), 0, 1.1); tr(98, 16, 6); tr(106, 6, 22, .8); tr(108, 20, 28, 1.); pon(m, nm(corta(du, 0, 32 * B, .004, .05), .125), 48 * B, 1.1); pon(m, nm(corta(at, 0, 10 * B, .05, .3), .1), 55 * B, .6); pon(m, nm(corta(at, 0, 10 * B, .05, .3), .1), 68 * B, .7)
tr(107, 16, 80, 1.05)
def impacto(p, f0=30, v=1.6): q(golpe(64, .5, .8), p, 1., 0, -.06); q(golpe(f0, 2.4, 1.), p, v); q(trueno(2.4), p, .8); [q(golpe(70 + 9 * i, .4, .5), p, .35, x, d) for i, (d, x) in enumerate(((.42, .3), (.6, -.4), (.83, .2)))]
# ── arranque ──
real('oro-golpe', 0, 1.2, 0, .3); q(sube(.8, 200, 1900), 0, .5); q(soplo(.6, 260, 5200, .6), 1.4, .9); q(soplo(.5, 5200, 400, .8), 3, 1.1); real('jade-golpe', 2.1, .8); impacto(4, 34, 1.4); q(cristal(1.4, 60), 4, 1.1); q(trueno(1.1), 4.4, .6); q(sube(.75, 160, 2600), 4.4, .8); impacto(6, 28, 1.7)
# ── torre: un golpe y una campana por mundo, y el aire de cada viaje ──
q(campana((1046, 1318, 1568, 2093), .06), 6.4, .7); q(soplo(1.1, 200, 3600, .6), 8.2, .7)
for i, p in enumerate((10.1, 13.1, 16.1, 19.4)): q(soplo(.9, 250, 4200, .6), p - 1.5, .7, .4 * (-1) ** i); q(golpe(56 - 3 * i, 1., .5), p, .9); q(campana(tuple(f * 2 ** (i * 3 / 12) for f in (784, 1175)), .06), p, .6)
real('fuego-0', 16.1, .5); q(fil(soplo(1.4, 300, 1400, .4), 2600), 13.1, .7)
# ── pregunta ──
q(soplo(.5), 21.5, .7); q(golpe(58), 22.3, .7); [q(campana((784 * 2 ** (n / 12),), 0), 22.6 + i * .25, .35) for i, n in enumerate((0, 4, 7, 12))]; q(campana((1175, 1568, 2093), .06), 26, 1.1); q(golpe(52, .8), 26, .8); real('oro-acierta', 26.3, .8)
# ── dragón y dado ──
q(soplo(.6, 260, 3000, .6), 29.4, .8); real('grune', 30, 1.); real('choca-0', 31.4, .6); real('ruge-0', 32, 1.2); q(sube(1., 120, 1500), 32.2, .6); real('fuego-0', 33.4, 1.4); real('fuego-0', 35, .8, .2); real('choca-0', 36.5, 1.2); q(sube(.5, 300, 1900), 36.9, .6); q(golpe(40, 1.8, .9), 38, 1.6); q(campana((1046, 1568, 2093, 2637), .05), 38, 1.); q(metal(2., 262), 38, .5)
# ── puente del arcoíris (pulsos ya definitivos: qq) ──
qq(soplo(.4), 37.8, .6); qq(pisada(0), 38.7, .8); real('oro-paso-0', 38.7, .6, 0, 0, qq)
qq(soplo(.9, 260, 3800, .6), 39.4, .8); [qq(campana((784 * 2 ** (n / 12),), .0), 39.8 + i * .22, .4, -.4 + .1 * i) for i, n in enumerate((0, 2, 4, 7, 9, 12, 14, 16))]; qq(cristal(1.2, 40), 40.1, .35)
qq(soplo(.5, 400, 3600, .5), 41.1, .7); qq(golpe(50, 1.2, .7), 42.1, .9); qq(campana((1046, 1318, 1568, 2093, 2637), .06), 42.1, 1.); real('estela', 42.3, 1., 0, 0, qq)
qq(soplo(.5, 300, 4200, .6), 43.3, .9); real('oro-elige', 43.6, .7, 0, 0, qq); qq(fil(soplo(2.1, 260, 2200, .6), 3200), 43.7, 1.1); [qq(campana((1046 * 2 ** (n / 12),), .0), 43.9 + i * .3, .3, -.5 + .1 * i) for i, n in enumerate((0, 2, 4, 7, 9, 12, 14, 16, 19, 21))]; qq(campana((784, 988, 1175, 1568, 1975), .09), 43.8, .8); qq(sube(.55, 200, 2400), 46.8, .8)
# ── duelo ──
q(sube(.6, 200, 2400), 48.7, .7); real('duelo', 50, .7); impacto(51, 38, 1.1); q(metal(2.2, 196), 51, .6); q(soplo(.4, 300, 3000), 52.7, .7)
[q(campana((784 * 2 ** (n / 12),), 0), 53.3 + i * .19, .4) for i, n in enumerate((0, 4, 7, 12))]; q(campana((1046, 1568), .06), 54.6, .6); q(golpe(46, 1.1, .7), 54.9, 1.2); q(metal(1.4, 294), 54.9, .7)
q(sube(.62, 90, 1700), 56.9, .9); real('grune', 57, 1.); real('oro-golpe', 57.9, 1.2); q(golpe(52, .9, .6), 58, .9); q(soplo(.75, 260, 5200, .6), 58, 1.); real('ruge-1', 58.8, .9, -.3); q(soplo(.5, 6500, 240, .9), 60, 1.5); q(metal(.6, 392), 59.6, .4); impacto(61, 28, 1.9); q(metal(2.6, 147), 61, 1.); q(cristal(1.8, 60), 61.1, .9); real('jade-golpe', 61.2, .8, .3); q(cristal(.9, 34), 62.8, .7)
real('jade-acierta', 64, .7, .3); q(soplo(.6, 5200, 400, .8), 64.8, 1.3); impacto(66, 36, 1.6); q(cristal(1.9, 80), 66, 1.5); q(cristal(1.2, 40), 67.4, .6); q(campana((784, 622, 523), .1), 68, .5)
q(sube(1.25, 90, 1700), 69, .9); real('grune', 69.4, 1.); real('oro-golpe', 71, 1.3); q(soplo(.8, 260, 5600, .6), 71, 1.); q(fil(trueno(1.), 900), 72.2, .7); q(trueno(.8), 73, .5, -.3); impacto(74, 26, 2.1); q(trueno(2.8), 74, 1.4, .2); q(cristal(1.6, 60), 74.8, .9); q(trueno(2.), 75, .6, -.3); real('jade-falla', 75.6, .9, .3); q(cristal(1., 44), 76.6, .9)
q(golpe(40, 1.6, .8), 78.1, 1.2); q(campana((1046, 1318, 1568, 2093, 2637), .07), 78.1, 1.1); real('oro-gana', 78.3, .7)
# réplicas del rayo final y la barra que se vacía
for p, v, x in ((73, .9, -.3), (74, 1.3, .3)): qq(golpe(34, 1.8, .9), p, v); qq(trueno(1.8), p, v, x); qq(cristal(1.1, 40), p, .6 * v, -x)
qq(fil(trueno(3.), 500), 74.4, 1.); real('jade-falla', 75.6, 1., .3, 0, qq); qq(sube(.7, 200, 1900), 76.5, .6)
# ── cima ──
q(soplo(.45, 300, 5000, .8), 79.3, .8); [q(pisada(1), 80 + x, .8) for x in (.6, 1.5)]; q(sube(.9, 120, 1900), 81, .7); q(golpe(34, 2.2, .9), 83, 1.4); q(campana((1046, 1318, 1568, 2093, 2637), .07), 83, 1.1); [q(fil(trueno(1.2), 900), p, .3, x) for p, x in ((84.4, -.4), (85.6, .4))]; q(soplo(.6), 86.2, .8); q(golpe(44, 1.4, .8), 87, 1.); q(metal(2.6, 262), 87, .5); q(campana((1046, 1318, 1568, 2093), .08), 87.1, .8)
# ── final común con el QR (corto-final-qr.mp4 entra en el fotograma 1223): clavado del código .45, mono .62, brillos 1.5 y 3 ──
c = lambda t: (1223 / 30 + t) / B
q(golpe(50, 1., .7), c(.45), 1.); q(metal(1.2, 330), c(.45), .5); q(pisada(1), c(.62), .8); [q(campana((1568, 2093, 2637), .06), c(t), .6) for t in (1.5, 3.)]
# ── voces del juego ──
def frase(f, p, rms=.17): x = fil(abre(f), 85, 'high'); a = np.abs(x).mean(1); pon(vz, np.tanh(x * rms / np.sqrt((x[a > a.max() * .06] ** 2).mean()) * 1.2) / 1.2, p * B)
FR = f'{W}/public/juegos/viaje/frases/'; frase(f'{W}/public/audio/f286ee6a.mp3', 26.7); frase(FR + 'oro4.mp3', 36.2, .19); frase(FR + 'oro0.mp3', 78.5, .17)
# ── mezcla: silencio justo antes de los golpes grandes, la música baja con la voz y cae al final ──
TT = np.arange(N) / R; h = np.ones(N)
for p, a in ((4, .25), (6, .3), (36, .3), (59, .45), (64, .35), (72, .6), (83, .25)): h *= 1 - .9 * np.interp(TT, [p * B - a, p * B - a + .07, p * B - .02, p * B], [0, 1, 1, 0])
m *= (h * np.interp(TT, [0, TOT - 1.6, TOT - .05], [1, 1, 0]))[:, None]
b = 480; e = np.array([np.sqrt((vz[i:i + b] ** 2).mean()) for i in range(0, N, b)]); on = (e > .02).astype(float); on = np.array([on[max(0, i - 12):i + 16].max() for i in range(len(on))]); G = np.interp(np.arange(N), np.arange(len(on)) * b, np.convolve(np.pad(on, 8, 'edge'), np.ones(17) / 17, 'valid'))[:, None]
x = vz * .95 + m * (1 - .6 * G) + fx * .42 * (1 - .35 * G); x[-2400:] *= np.linspace(1, 0, 2400)[:, None]
wavfile.write(f'{S}/corto-crudo.wav', R, (x / max(1, np.abs(x).max()) * 32000).astype('<i2')); print('crudo: pico', round(np.abs(x).max(), 2), '· música', round(np.sqrt((m ** 2).mean()), 3), '· efectos', round(np.sqrt((fx ** 2).mean()) * .42, 3))
for a, c in ((0, 6), (6, 22), (22, 30), (30, 40), (40, 50), (50, 80), (80, 87), (87, 95)): z = lambda y: round(20 * np.log10(np.sqrt((y[int(a * B * R):int(c * B * R)] ** 2).mean()) + 1e-6), 1); print(a, c, 'música', z(m), 'efectos', z(fx * .42), 'voz', z(vz))
# −14 LUFS y pico real por debajo de −1,2 dB: ganancia medida, freno suave a 192 kHz y otra medida
def lufs(f): o = sp.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1])
ga = -14 - lufs(f'{S}/corto-crudo.wav')[0]
for _ in range(4):
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{S}/corto-crudo.wav', '-af', f'volume={ga:.2f}dB,aresample=192000,alimiter=limit=0.83:attack=4:release=80:level=0,aresample=48000', '-c:a', 'pcm_s16le', f'{S}/corto.wav'], check=True); L = lufs(f'{S}/corto.wav'); ga += -14 - L[0]
    if abs(L[0] + 14) < .15: break
print('final', L)
