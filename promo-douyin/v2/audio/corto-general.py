# Música y efectos del corto general (41,5 s), con los instrumentos de musica.py y partitura propia. Uso: python3 audio/corto-general.py SALIDA.wav
import sys, os, re
SAL = sys.argv[1]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'musica.py')).read(); sys.argv = ['x', '.']
ini, resto = src.split('# ═════════ partitura ═════════'); defs = resto.split('# 0 · problema')[0]; mezc = resto.split('# ═════════ mezcla de la música ═════════')[1].split('# ═════════ escenas añadidas')[0]
exec(ini.replace('DUR = 53 * X + 1.6', 'DUR = 41.5')); exec(defs)
def redoble(fin, n=8, g=.5):
    for i in range(n): bat.pon(tanggu(180 + i * 14), c(fin) - (n - i) * B / 4, g * (.25 + .75 * i / n), .3 * (-1) ** i)
RIFF = [(0, 1, 81), (1, 1, 84), (2, 1, 86), (3, 1, 84), (4, 2, 88), (6, 2, 86), (8, 1, 81), (9, 1, 84), (10, 2, 86)]
# gancho: de golpe, sin preparación
ritmo(0, 1, 'epico'); ritmo(0, 1, 'juego'); bajos(0, 1, 'rueda'); acordes(0, 1, 1., corta=True); melodia(0, RIFF, suona, .55, 0, 1); redoble(1)
# presentación: se abre, el nombre respira
ritmo(1, 2.75, 'medio'); bajos(1, 2.75, 'off'); acordes(1, 2.75, 1.15); melodia(1, [(0, 3, 76), (3, 1, 79), (4, 4, 81), (8, 3, 84), (11, 1, 86), (12, 2, 88)], erhu, 1.1); arpegio(1, 2.75, .34, 24); redoble(2.75)
# viaje: torre, puente (más aire), vuelo y duelo
ritmo(2.75, 3.875, 'pleno'); bajos(2.75, 3.875, 'off'); acordes(2.75, 5.125, 1.05); melodia(2.75, [(0, 2, 81), (2, 2, 84), (4, 3, 86), (7, 2, 84)], erhu, 1.)
ritmo(3.875, 5.125, 'medio'); bajos(3.875, 5.125, 'largo'); arpegio(3.875, 5.125, .5, 24); melodia(3.875, [(0, 2, 81), (2, 2, 84), (4, 2, 86), (6, 2, 88), (8, 2, 91)], dizi, .7); melodia(3.875, [(0, 2, 81), (2, 2, 84), (4, 2, 86), (6, 2, 88), (8, 2, 91)], cuerda, .5, 12); redoble(5.125)
ritmo(5.125, 6, 'pleno'); bajos(5.125, 6, 'off'); acordes(5.125, 6, 1.1); melodia(5.125, [(0, 2, 88), (2, 1, 86), (3, 1, 84), (4, 3, 88)], erhu, 1.05); redoble(6)
ritmo(6, 7.75, 'epico'); ritmo(6, 7.0, 'pleno'); ritmo(7.25, 7.75, 'pleno'); bajos(6, 7.75, 'rueda'); acordes(6, 7.75, .95, corta=True); melodia(6, RIFF, suona, .5, 0, 7.75); melodia(7.25, [(0, 1, 88), (1, 1, 91), (2, 2, 93)], suona, .5); redoble(7.25, 6, .7); redoble(7.75, 8, .6)
# juegos: lo más rápido
ritmo(7.75, 11, 'juego'); bajos(7.75, 11, 'rueda'); acordes(7.75, 11, 1.05, corta=True); melodia(7.75, M2, cuerda, .75, 0, 11); melodia(7.75, M2, dizi, .42, 0, 11); arpegio(9.5, 11, .26, 24); redoble(11)
# erre y diccionario: más aire, otra voz
ERR = [(0, 2, 81), (2, 2, 79), (4, 3, 84), (7, 1, 81), (8, 2, 76)]
ritmo(11, 12.25, 'pleno'); bajos(11, 12.25, 'off'); acordes(11, 12.25, 1.); melodia(11, ERR, dizi, .6); melodia(11, ERR, cuerda, .5, 12)
ritmo(12.25, 13.5, 'medio'); bajos(12.25, 13.5, 'off'); acordes(12.25, 13.5, .7, 3000); arpegio(12.25, 13.5, .42); redoble(13.5)
# exámenes: el farol gira, silencio de medio pulso y se abre el pergamino
ritmo(13.5, 14.75, 'juego'); bajos(13.5, 14.75, 'rueda'); acordes(13.5, 14.75, .7, corta=True); melodia(13.5, [(0, 2, 72), (2, 2, 74), (4, 2, 76), (6, 2, 79), (8, 2, 81)], cuerda, .8, 12)
ritmo(15, 16.5, 'epico'); ritmo(15, 16.5, 'pleno'); bajos(15, 16.5, 'off'); arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], X * .95, .02), c(14.95), .9); acordes(15.5, 16.5, 1.); melodia(15, [(0, 4, 81), (4, 2, 84), (6, 2, 86), (8, 2, 88), (10, 2, 86)], erhu, 1.05); redoble(16.5)
# serie, repaso y cierre: tema grande con todo
ritmo(16.5, 20, 'pleno'); ritmo(17.75, 20, 'epico'); bajos(16.5, 20, 'off'); acordes(16.5, 20, 1.1); melodia(16.5, [(0, 3, 76), (3, 1, 79), (4, 4, 81), (8, 2, 83), (10, 3, 84), (13, 1, 86), (14, 4, 88), (18, 3, 88), (21, 1, 86), (22, 2, 84), (24, 4, 88)], erhu, 1.); melodia(18.75, [(0, 3, 88), (3, 1, 86), (4, 2, 84), (6, 4, 88)], suona, .42); melodia(18.75, [(0, 3, 88), (3, 1, 86), (4, 2, 84), (6, 4, 88)], cuerda, .4, 0, pan=.3); redoble(17.75); redoble(20, 12, .7)
# final: acorde que se queda, un latido suave y el tema en guzheng
F = c(20); arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], 2.0, .01), F, .95); arm.pon(cuerdas_orq([45, 57, 60, 64, 69, 72], 2.1, .1), F + X, .8); bat.pon(taiko(48, 1.5), F, 1.1); mel.pon(suona(81, .5, 79), F, .4)
for q in range(8): bat.pon(plato(.05, q % 2 == 1), F + q * B, .16); (q % 2 == 0) and bat.pon(taiko(56, .8), F + q * B, .4)
for i, m in enumerate((81, 84, 88, 86, 84, 88, 93)): cue.pon(cuerda(m, 1.5, .8), F + i * B, .6, .3 * (-1) ** i)
cue.pon(cuerda(69, 1.5, .8), F + 7 * B, .5)
# ───── efectos, cada uno en su corte ─────
P = lambda x, t, g=1., p=0.: fx.pon(x, t, g, p); b = lambda k, q: c(k) + q * B
for k, g in ((1, 1.), (2.75, .9), (6, .9), (7.75, 1.), (11, .9), (12.25, .7), (13.5, .8), (16.5, 1.), (20, 1.)): P(soplo(.6, .8, 250, 6500), c(k) - .48, .7); P(impacto(.9), c(k), .75 * g); P(crash(), c(k), .32 * g)
P(impacto(1.), 0, 1.); P(gong(68, 4), 0, .5); P(soplo(1.2, .15, 140, 2400), 0, 1.); P(soplo(.9, .4, 200, 1500), 0, .8)            # fuego
rayo = lambda: fil(rng.normal(size=R), 1800, 'high') * np.exp(-T(1.) * 6) * (.4 + .6 * (np.repeat(rng.random(100), R // 100) > .45)) * .6
for q in (2, 3): P(impacto(.9), b(0, q), .8); P(rayo(), b(0, q), .8, .3 * (q - 2.5))
P(gong(74, 5.), c(1) + .3, .6); P(impacto(1.), c(1) + .35, .9); P(brillo(12, 81), c(1) + .5, .6); P(brillo(9, 88), c(1) + 1.15, .4)                      # el nombre
P(subida(1.6), c(2.75) + .1, .5); P(brillo(12, 79), b(2.75, 3.4), .5); P(gong(92, 3.), b(2.75, 3.4), .3)                        # torre
for i in range(14): P(cuerda(76 + [0, 3, 5, 8, 10, 12, 15][i % 7] + 12 * (i // 7), .9, 1.), b(2.75, 4.6) + i * .085, .42, -.6 + 1.2 * i / 14)                 # el puente se despliega, nota a nota
P(soplo(1.4, .5, 500, 7500), b(2.75, 4.5), .8, -.3); P(soplo(1., .5, 700, 9000), b(2.75, 7.2), .7, .3); P(brillo(14, 86), b(2.75, 7.6), .6); P(impacto(.5), b(2.75, 4.5), .5)
P(soplo(1.5, .5, 300, 5200), b(2.75, 9.6), 1., .2); P(brillo(12, 84), b(2.75, 9.8), .5); P(taiko(60, .9), b(2.75, 12.35), .8); P(brillo(8, 81), b(2.75, 12.4), .5)              # vuelo y aterrizaje
P(taiko(44, 1.4), c(6), 1.); P(gong(80, 3.), b(6, 1.), .6); P(rayo(), b(6, 1.4), .5); P(soplo(.5, .3, 180, 3000), b(6, 2.5) - .2, .9); P(impacto(.7), b(6, 2.5), .6); P(subida(.9), b(6, 4.9) - .92, .8)
H_ = b(6, 4.9); P(impacto(1.), H_, 1.3); P(impacto(1.), H_ + .07, .9); P(taiko(38, 2.), H_, 1.3); P(gong(62, 5.), H_, .8); P(crash(), H_, .6); P(rayo(), H_, 1.); P(soplo(1.1, .1, 90, 1400), H_, 1.2); [P(caja_madera(500 + 130 * (i * 7 % 9)), H_ + .25 + i * .07, .5, .6 * (-1) ** i) for i in range(11)]   # el bastón cae
moneda = lambda: (np.sin(2 * np.pi * 2637 * T(.5)) + .6 * np.sin(2 * np.pi * 3951 * T(.5))) * np.exp(-T(.5) * 13) * .25
[P(moneda(), c(7.75) - .2 + i * .055, .5, .7 * (-1) ** i) for i in range(12)]
P(impacto(1.), b(7.75, .55), 1.); P(impacto(1.), b(7.75, 1.5), 1.); P(soplo(.9, .2, 200, 2600), b(7.75, 1.5), .6)
for q in (2.0, 2.6, 3.2, 3.8, 4.2, 4.5, 4.8): P(caja_madera(1500 + 90 * q), b(7.75, q), .9, .3); P(caja_madera(2100), b(7.75, q) + .05, .5, -.3)
[P(caja_madera(1900), b(7.75, 5) + .02 + 1.2 * (k / 16) ** 1.4, .5) for k in range(16)]; P(brillo(8, 84), b(7.75, 6.7), .4)
for q in (7, 8.3): P(soplo(.3, .5, 700, 7000), b(7.75, q) - .15, .8); P(impacto(.6), b(7.75, q), .6)
P(soplo(.45, .4, 500, 5000), b(7.75, 10), .7); P(impacto(.7), b(7.75, 10.95), .8); P(fil(rng.normal(size=R), [500, 5000], "band") * np.exp(-T(1.) * 5) * .5, b(7.75, 10.95), 1.); [P(brillo(3, 90 - 4 * i), b(7.75, 11.1) + i * .13, .35) for i in range(4)]
f_ = T(1.); P(np.tanh(np.sin(2 * np.pi * 130 * f_) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 25 * f_))) * 2) * np.exp(-f_ * 3) * .35, b(11, .5), .7); P(impacto(.8), b(11, 3), .7); [P(cuerda(76 + 3 * i, .8, .9), b(11, 3) + i * .09, .5) for i in range(5)]
[P(caja_madera(900 + 250 * k), b(12.25, .2) + k * .28, .9, .3 * (k - 1)) for k in range(3)]; P(impacto(.6), b(12.25, 2), .7); P(brillo(10, 81), b(12.25, 2.1), .6)
miau = (lambda t: fil(np.sin(2 * np.pi * np.cumsum(520 + 260 * np.sin(np.pi * np.clip(t / .5, 0, 1))) / R) + .5 * sierra(1, np.cumsum(520 + 260 * np.sin(np.pi * np.clip(t / .5, 0, 1))) / R), [500, 3200], 'band') * np.sin(np.pi * np.clip(t / .5, 0, 1)) ** .7 * .5)(T(.5)); P(miau, b(12.25, 3.4), .5)
[(P(soplo(.55, .55, 200, 2600), b(13.5, q) - .02, .9), [P(caja_madera(1200 + 60 * i), b(13.5, q) + .03 + i * .055, .45, .4 * (-1) ** i) for i in range(6)], P(taiko(84, .6), b(13.5, q) + .36, .7), P(brillo(6, 81 + 2 * j), b(13.5, q) + .38, .55)) for j, q in enumerate((1, 2.5, 4))]
P(subida(1.0), b(13.5, 5.75) - .98, .7); P(impacto(1.), b(13.5, 5.85), 1.); P(gong(74, 4.), b(13.5, 5.85), .55); P(crash(), b(13.5, 5.85), .35); P(soplo(.7, .3, 900, 7500), b(13.5, 5.8), .9); P(fil(rng.normal(size=int(.7 * R)), [1500, 6000], 'band') * np.linspace(0, 1, int(.7 * R)) * .1, b(13.5, 7.3), 1.); P(brillo(6, 88), b(13.5, 8.8), .35); P(soplo(1.2, .85, 500, 8000), b(13.5, 9.6), .9)
for q in (0, .5, 1): P(impacto(.7), b(16.5, q) + .12, .6); P(soplo(.4, .4, 300, 5000), b(16.5, q) - .05, .6, .6 * (-1) ** int(q * 2))
for i in range(6): P(impacto(.5), b(16.5, 5) + .1 + i * .075, .6, .5 * (-1) ** i); P(cuerda(81 + [0, 3, 5, 7, 10, 12][i], .8, 1.), b(16.5, 5) + .1 + i * .075, .5)       # seis losas
P(soplo(.7, .5, 200, 7000), b(16.5, 9) - .3, 1.); P(impacto(1.), b(16.5, 9), 1.); P(gong(68, 4), b(16.5, 9), .6)
rug = (lambda t: fil(rng.normal(size=len(t)) * (.6 + .4 * np.sin(2 * np.pi * 31 * t)), [90, 900], 'band') * np.sin(np.pi * t / 1.5) ** .6 * 1.3)(T(1.5)); P(rug, b(16.5, 9.6), .7); P(rug, b(16.5, 12.4), 1.2); P(subida(1.), c(20) - 1., .7)
P(impacto(.8), F + .45, .8); P(brillo(8, 84), F + .62, .5); P(brillo(12, 84), F + 1.5, .5); P(brillo(9, 88), F + 3., .35)
exec(mezc)
cal = np.ones(N); i0, i1 = int(b(13.5, 5.28) * R), int(b(13.5, 5.8) * R); cal[i0:i1] = .12; cal = np.convolve(cal, np.ones(900) / 900, 'same')   # el silencio antes del pergamino
y = mus * cal * .8 + Fx * .62; y = np.tanh(y * 1.1); wavfile.write(SAL, R, (y.T / np.abs(y).max() * .95 * 32767).astype(np.int16)); print('listo', y.shape[1] / R)
