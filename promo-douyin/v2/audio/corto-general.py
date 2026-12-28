# Música y efectos del corto general (37,75 s), con los instrumentos de musica.py y partitura propia. Uso: python3 audio/corto-general.py SALIDA.wav
import sys, os, re
SAL = sys.argv[1]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'musica.py')).read(); sys.argv = ['x', '.']
ini, resto = src.split('# ═════════ partitura ═════════'); defs = resto.split('# 0 · problema')[0]; mezc = resto.split('# ═════════ mezcla de la música ═════════')[1].split('# ═════════ escenas añadidas')[0]
exec(ini.replace('DUR = 53 * X + 1.6', 'DUR = 37.75')); exec(defs)
def redoble(fin, n=8, g=.5):
    for i in range(n): bat.pon(tanggu(180 + i * 14), c(fin) - (n - i) * B / 4, g * (.25 + .75 * i / n), .3 * (-1) ** i)
RIFF = [(0, 1, 81), (1, 1, 84), (2, 1, 86), (3, 1, 84), (4, 2, 88), (6, 2, 86), (8, 1, 81), (9, 1, 84), (10, 2, 86)]
# gancho: de golpe, sin preparación
ritmo(0, 1.5, 'epico'); ritmo(0, 1.25, 'juego'); bajos(0, 1.5, 'rueda'); acordes(0, 1.5, 1., corta=True); melodia(0, RIFF, suona, .55); redoble(1.5)
# torre
ritmo(1.5, 3.5, 'pleno'); bajos(1.5, 3.5, 'off'); acordes(1.5, 3.5, 1.05); melodia(1.5, [(0, 3, 76), (3, 1, 79), (4, 2, 81), (6, 2, 84), (8, 3, 86), (11, 1, 84), (12, 4, 88)], erhu, 1.); arpegio(1.5, 3.5, .3, 24); redoble(3.5)
# duelo
ritmo(3.5, 5.5, 'epico'); ritmo(3.5, 5.25, 'pleno'); bajos(3.5, 5.5, 'rueda'); acordes(3.5, 5.5, .95, corta=True); melodia(3.5, RIFF, suona, .5); melodia(5, [(0, 1, 88), (1, 1, 91), (2, 2, 93)], suona, .5); redoble(5.5, 12, .6)
# juegos: lo más rápido
ritmo(5.5, 9, 'juego'); bajos(5.5, 9, 'rueda'); acordes(5.5, 9, 1.05, corta=True); melodia(5.5, [(s, d, m) for s, d, m in M2], cuerda, .75, 0, 9); melodia(5.5, M2, dizi, .42, 0, 9); arpegio(7, 9, .26, 24); redoble(9)
# erre y diccionario: más aire, otra voz
ritmo(9, 10.5, 'pleno'); bajos(9, 10.5, 'off'); acordes(9, 10.5, 1.); melodia(9, [(0, 2, 81), (2, 2, 79), (4, 3, 84), (7, 1, 81), (8, 4, 76)], dizi, .6); melodia(9, [(0, 2, 81), (2, 2, 79), (4, 3, 84), (7, 1, 81), (8, 4, 76)], cuerda, .5, 12)
ritmo(10.5, 12, 'medio'); bajos(10.5, 12, 'off'); acordes(10.5, 12, .7, 3000); arpegio(10.5, 12, .42); redoble(12)
# exámenes: el farol gira, silencio de medio pulso y se abre el pergamino
ritmo(12, 13.25, 'juego'); bajos(12, 13.25, 'rueda'); acordes(12, 13.25, .7, corta=True); melodia(12, [(0, 2, 72), (2, 2, 74), (4, 2, 76), (6, 2, 79), (8, 2, 81)], cuerda, .8, 12)
ritmo(13.5, 15, 'epico'); ritmo(13.5, 15, 'pleno'); bajos(13.5, 15, 'off'); arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], X * .95, .02), c(13.45), .9); acordes(14, 15, 1.); melodia(13.5, [(0, 4, 81), (4, 2, 84), (6, 2, 86), (8, 2, 88), (10, 2, 86)], erhu, 1.05); redoble(15)
# serie y cierre: tema grande con todo
ritmo(15, 18, 'pleno'); ritmo(16.5, 18, 'epico'); bajos(15, 18, 'off'); acordes(15, 18, 1.1); melodia(15, [(0, 3, 76), (3, 1, 79), (4, 4, 81), (8, 2, 84), (10, 2, 83), (12, 3, 88), (15, 1, 86), (16, 2, 84), (18, 2, 86), (20, 4, 88)], erhu, 1.); melodia(16.5, [(0, 3, 88), (3, 1, 86), (4, 2, 84), (6, 2, 86), (8, 4, 88)], suona, .42); melodia(16.5, [(0, 3, 88), (3, 1, 86), (4, 2, 84), (6, 2, 86), (8, 4, 88)], cuerda, .4, 0, pan=.3); redoble(18, 12, .7)
# final: acorde que se queda, un latido suave y el tema en guzheng
F = c(18); arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], 2.0, .01), F, .95); arm.pon(cuerdas_orq([45, 57, 60, 64, 69, 72], 2.1, .1), F + X, .8); bat.pon(taiko(48, 1.5), F, 1.1); mel.pon(suona(81, .5, 79), F, .4)
for q in range(8): bat.pon(plato(.05, q % 2 == 1), F + q * B, .16); (q % 2 == 0) and bat.pon(taiko(56, .8), F + q * B, .4)
for i, m in enumerate((81, 84, 88, 86, 84, 88, 93)): cue.pon(cuerda(m, 1.5, .8), F + i * B, .6, .3 * (-1) ** i)
cue.pon(cuerda(69, 1.5, .8), F + 7 * B, .5)
# ───── efectos, cada uno en su corte ─────
P = lambda x, t, g=1., p=0.: fx.pon(x, t, g, p); b = lambda k, q: c(k) + q * B
for k, g in ((1.5, 1.), (3.5, .9), (5.5, 1.), (9, .9), (10.5, .7), (12, .8), (15, 1.), (18, 1.)): P(soplo(.6, .8, 250, 6500), c(k) - .48, .7); P(impacto(.9), c(k), .75 * g); P(crash(), c(k), .32 * g)
P(impacto(1.), 0, 1.); P(gong(68, 4), 0, .5); P(soplo(1.2, .15, 140, 2400), 0, 1.); P(soplo(.9, .4, 200, 1500), 0, .8)            # fuego
for q in (2, 4, 5): P(impacto(.9), b(0, q), .8); P(soplo(.35, .2, 900, 8000), b(0, q), .7, .4 * (-1) ** q)
rayo = lambda: fil(rng.normal(size=R), 1800, 'high') * np.exp(-T(1.) * 6) * (.4 + .6 * (np.repeat(rng.random(100), R // 100) > .45)) * .6
P(rayo(), b(0, 4), .8); P(rayo(), b(0, 5), .7, .3)
P(subida(1.6), c(1.5) + .1, .5); P(brillo(12, 79), b(1.5, 4.1), .6); P(gong(92, 3.), b(1.5, 4.1), .35); P(soplo(1.3, .4, 300, 4200), b(1.5, 4.7), .8, -.3); P(brillo(8, 86), b(1.5, 5), .4)
P(soplo(.5, .5, 180, 3000), c(3.5) - .3, 1.)                                                                                    # bastón que cruza
P(taiko(44, 1.4), c(3.5), 1.); P(gong(80, 3.), b(3.5, 1.4), .6); P(rayo(), b(3.5, 1.4), .5); P(impacto(1.), b(3.5, 2.5), .8); [P(cuerda(96 + 3 * (i % 4), .35, 1.), b(3.5, 2.5) + i * .05, .45, .5 * (-1) ** i) for i in range(9)]; P(impacto(.8), b(3.5, 4.5), .7); P(brillo(12, 81), b(3.5, 4.6), .6)
moneda = lambda: (np.sin(2 * np.pi * 2637 * T(.5)) + .6 * np.sin(2 * np.pi * 3951 * T(.5))) * np.exp(-T(.5) * 13) * .25
[P(moneda(), c(5.5) - .2 + i * .055, .5, .7 * (-1) ** i) for i in range(12)]
P(impacto(1.), b(5.5, .55), 1.); P(impacto(1.), b(5.5, 1.5), 1.); P(soplo(.9, .2, 200, 2600), b(5.5, 1.5), .6)
for q in (2.0, 2.6, 3.2, 3.8, 4.2, 4.5, 4.8): P(caja_madera(1500 + 90 * q), b(5.5, q), .9, .3); P(caja_madera(2100), b(5.5, q) + .05, .5, -.3)
[P(caja_madera(1900), b(5.5, 5) + .02 + 1.2 * (k / 16) ** 1.4, .5) for k in range(16)]; P(brillo(8, 84), b(5.5, 7.6), .4)
for q in (8, 9.5, 10.75): P(soplo(.3, .5, 700, 7000), b(5.5, q) - .15, .8); P(impacto(.6), b(5.5, q), .6)
P(soplo(1.6, .5, 500, 3000), b(5.5, 10.75), .5); P(brillo(12, 84), b(5.5, 13), .6)
f_ = T(1.); P(np.tanh(np.sin(2 * np.pi * 130 * f_) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 25 * f_))) * 2) * np.exp(-f_ * 3) * .35, b(9, .5), .7); P(impacto(.9), b(9, 2), .7); P(impacto(.7), b(9, 4), .7); [P(cuerda(76 + 3 * i, .8, .9), b(9, 4) + i * .09, .5) for i in range(5)]
[P(caja_madera(900 + 250 * k), b(10.5, .25) + k * .35, .9, .3 * (k - 1)) for k in range(3)]; P(impacto(.6), b(10.5, 2.5), .7); P(brillo(10, 81), b(10.5, 2.6), .6)
miau = (lambda t: fil(np.sin(2 * np.pi * np.cumsum(520 + 260 * np.sin(np.pi * np.clip(t / .5, 0, 1))) / R) + .5 * sierra(1, np.cumsum(520 + 260 * np.sin(np.pi * np.clip(t / .5, 0, 1))) / R), [500, 3200], 'band') * np.sin(np.pi * np.clip(t / .5, 0, 1)) ** .7 * .5)(T(.5)); P(miau, b(10.5, 4.2), .5)
[(P(soplo(.55, .55, 200, 2600), b(12, q) - .02, .9), [P(caja_madera(1200 + 60 * i), b(12, q) + .03 + i * .055, .45, .4 * (-1) ** i) for i in range(6)], P(taiko(84, .6), b(12, q) + .36, .7), P(brillo(6, 81 + 2 * j), b(12, q) + .38, .55)) for j, q in enumerate((1, 2.5, 4))]
P(subida(1.0), b(12, 5.75) - .98, .7); P(impacto(1.), b(12, 5.85), 1.); P(gong(74, 4.), b(12, 5.85), .55); P(crash(), b(12, 5.85), .35); P(soplo(.7, .3, 900, 7500), b(12, 5.8), .9); P(fil(rng.normal(size=int(.7 * R)), [1500, 6000], 'band') * np.linspace(0, 1, int(.7 * R)) * .1, b(12, 7.3), 1.); P(brillo(6, 88), b(12, 8.8), .35); P(soplo(1.2, .85, 500, 8000), b(12, 9.6), .9)
for q in (0, .5, 1): P(impacto(.7), b(15, q) + .12, .6); P(soplo(.4, .4, 300, 5000), b(15, q) - .05, .6, .6 * (-1) ** int(q * 2))
P(soplo(.7, .5, 200, 7000), b(15, 5.4), 1.); P(impacto(1.), b(15, 5.5) + .62, 1.); P(gong(68, 4), b(15, 5.5) + .62, .6)
rug = (lambda t: fil(rng.normal(size=len(t)) * (.6 + .4 * np.sin(2 * np.pi * 31 * t)), [90, 900], 'band') * np.sin(np.pi * t / 1.5) ** .6 * 1.3)(T(1.5)); P(rug, b(15, 7.2), .9); P(subida(1.4), c(18) - 1.4, .7)
P(impacto(.8), F + .45, .8); P(brillo(8, 84), F + .62, .5); P(brillo(12, 84), F + 1.5, .5); P(brillo(9, 88), F + 3., .35)
exec(mezc)
cal = np.ones(N); i0, i1 = int(b(12, 5.28) * R), int(b(12, 5.8) * R); cal[i0:i1] = .12; cal = np.convolve(cal, np.ones(900) / 900, 'same')   # el silencio antes del pergamino
y = mus * cal * .8 + Fx * .62; y = np.tanh(y * 1.1); wavfile.write(SAL, R, (y.T / np.abs(y).max() * .95 * 32767).astype(np.int16)); print('listo', y.shape[1] / R)
