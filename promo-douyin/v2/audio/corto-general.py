# Música y efectos del corto general (49,94 s), con los instrumentos de musica.py y partitura propia. Uso: python3 audio/corto-general.py SALIDA.wav [CARPETA]  (con CARPETA, además musica.wav y efectos.wav: sumadas dan la mezcla)
import sys, os, re
SAL = sys.argv[1]; PISTAS = sys.argv[2] if len(sys.argv) > 2 else None; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'musica.py')).read(); sys.argv = ['x', '.']
ini, resto = src.split('# ═════════ partitura ═════════'); defs = resto.split('# 0 · problema')[0]; mezc = resto.split('# ═════════ mezcla de la música ═════════')[1].split('# ═════════ escenas añadidas')[0]
exec(ini.replace('DUR = 53 * X + 1.6', 'DUR = 49.9375')); exec(defs)
def redoble(fin, n=8, g=.5):
    for i in range(n): bat.pon(tanggu(180 + i * 14), c(fin) - (n - i) * B / 4, g * (.25 + .75 * i / n), .3 * (-1) ** i)
RIFF = [(0, 1, 81), (1, 1, 84), (2, 1, 86), (3, 1, 84), (4, 2, 88), (6, 2, 86), (8, 1, 81), (9, 1, 84), (10, 2, 86)]
# pregunta: un golpe por letra y todo empuja hacia la respuesta
ritmo(0, 1, 'epico'); bajos(0, 2, 'rueda'); acordes(0, 2, 1., corta=True); ritmo(1, 1.75, 'epico'); ritmo(1, 1.75, 'juego'); melodia(0, [(2, 1, 81), (3, 1, 84), (4, 2, 86)], suona, .55); melodia(1, [(2, 1, 86), (3, 1, 88), (4, 2, 91)], suona, .6); redoble(1, 6, .5); redoble(2, 12, .7)
# presentación: se abre, el nombre respira
ritmo(2, 3.5, 'medio'); bajos(2, 3.5, 'off'); acordes(2, 3.5, 1.15); melodia(2, [(0, 3, 76), (3, 1, 79), (4, 4, 81), (8, 2, 84), (10, 2, 86)], erhu, 1.1); arpegio(2, 3.5, .34, 24); redoble(3.5)
# torre: sube un escalón por mundo hasta el loto
ritmo(3.5, 5.125, 'pleno'); ritmo(4.5, 5.125, 'epico'); ritmo(5.25, 6, 'epico'); ritmo(5.25, 6, 'pleno'); bajos(3.5, 6, 'off'); acordes(3.5, 6, 1.1); melodia(3.5, [(0, 2, 76), (2, 3, 79), (5, 3, 81), (8, 3, 84), (11, 2, 86), (14, 4, 93), (18, 2, 91)], erhu, 1.15); melodia(3.5, [(2, 3, 79), (5, 3, 81), (8, 3, 84), (11, 2, 86), (14, 4, 93)], suona, .4); arpegio(3.5, 6, .4, 24); redoble(5.25, 8, .7)
# puente y vuelo: más aire, y se apaga antes del tambor
ritmo(6, 7.75, 'medio'); bajos(6, 7.75, 'off'); acordes(6, 7.9, 1.05); arpegio(6, 7.9, .5, 24); PU = [(0, 2, 81), (2, 2, 84), (4, 2, 86), (6, 2, 88), (8, 2, 91), (10, 1, 88), (11, 1, 91), (12, 3, 93)]; melodia(6, PU, dizi, .7); melodia(6, PU, cuerda, .5, 12)
# duelo: respiro, tres golpes que van a más, silencio y el trueno
ritmo(8.75, 10.25, 'epico'); ritmo(8.75, 10.25, 'pleno'); bajos(8.75, 10.25, 'rueda'); acordes(8.75, 10.25, .95, corta=True); melodia(8.75, [(0, 1, 81), (1, 1, 84), (2, 2, 86), (4, 1, 88), (5, 1, 86), (6, 1, 84), (7, 1, 86), (8, 3, 88)], suona, .5); redoble(9.25, 6, .7); redoble(10, 6, .8)
arm.pon(cuerdas_orq([45, 57, 64, 69], 1.2, .5), c(10.3), .55); [bat.pon(taiko(44, .7), c(10.3) + q * B * .75, .5) for q in range(3)]
ritmo(11, 11.75, 'epico'); ritmo(11, 11.75, 'pleno'); bajos(11, 11.75, 'rueda'); acordes(11, 11.75, 1.15); melodia(11, [(0, 2, 88), (2, 1, 91), (3, 3, 93)], suona, .6); melodia(11, [(0, 2, 88), (2, 1, 91), (3, 3, 93)], erhu, .8); redoble(11.75, 6, .6)
# juegos: lo más rápido
ritmo(11.75, 15, 'juego'); bajos(11.75, 15, 'rueda'); acordes(11.75, 15, 1.05, corta=True); melodia(11.75, M2, cuerda, .75, 0, 15); melodia(11.75, M2, dizi, .42, 0, 15); arpegio(13.5, 15, .26, 24); redoble(15)
# erre y diccionario: más aire, otra voz
ERR = [(0, 2, 81), (2, 2, 79), (4, 3, 84), (7, 1, 81), (8, 2, 76)]
ritmo(15, 16.25, 'pleno'); bajos(15, 16.25, 'off'); acordes(15, 16.25, 1.); melodia(15, ERR, dizi, .6); melodia(15, ERR, cuerda, .5, 12)
ritmo(16.25, 18.25, 'medio'); bajos(16.25, 18.25, 'off'); acordes(16.25, 18.25, .7, 3000); arpegio(16.25, 18.25, .42); melodia(16.75, [(2, 2, 81), (4, 2, 84), (6, 4, 86)], dizi, .45); redoble(18.25)
# exámenes: el farol gira, silencio de medio pulso y se abre el pergamino
ritmo(18.25, 19.5, 'juego'); bajos(18.25, 19.5, 'rueda'); acordes(18.25, 19.5, .7, corta=True); melodia(18.25, [(0, 2, 72), (2, 2, 74), (4, 2, 76), (6, 2, 79), (8, 2, 81)], cuerda, .8, 12)
ritmo(19.75, 21.25, 'epico'); ritmo(19.75, 21.25, 'pleno'); bajos(19.75, 21.25, 'off'); arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], X * .95, .02), c(19.7), .9); acordes(20.25, 21.25, 1.); melodia(19.75, [(0, 4, 81), (4, 2, 84), (6, 2, 86), (8, 2, 88), (10, 2, 86)], erhu, 1.05); redoble(21.25)
# serie, repaso y dragón: tema grande con todo; medio pulso de silencio antes del código
ritmo(21.25, 24.25, 'pleno'); ritmo(22.25, 24.25, 'epico'); bajos(21.25, 24.25, 'off'); acordes(21.25, 24.25, 1.1); TG = [(0, 3, 76), (3, 1, 79), (4, 4, 81), (8, 2, 83), (10, 3, 84), (13, 1, 86), (14, 2, 84), (16, 3, 88), (19, 1, 86), (20, 4, 91)]; melodia(21.25, TG, erhu, 1.); melodia(21.25, TG[7:], suona, .45); melodia(21.25, TG[7:], cuerda, .4, 0, pan=.3); redoble(22.25); redoble(24.25, 12, .8)
# final: acorde que se queda, un latido suave y el tema en guzheng
F = c(24.5); arm.pon(cuerdas_orq([41, 53, 57, 60, 65, 69], 2.0, .01), F, .95); arm.pon(cuerdas_orq([45, 57, 60, 64, 69, 72], 2.1, .1), F + X, .8); bat.pon(taiko(48, 1.5), F, 1.1); mel.pon(suona(81, .5, 79), F, .4)
for q in range(8): bat.pon(plato(.05, q % 2 == 1), F + q * B, .16); (q % 2 == 0) and bat.pon(taiko(56, .8), F + q * B, .4)
for i, m in enumerate((81, 84, 88, 86, 84, 88, 93)): cue.pon(cuerda(m, 1.5, .8), F + i * B, .6, .3 * (-1) ** i)
cue.pon(cuerda(69, 1.5, .8), F + 7 * B, .5)
# ───── efectos, cada uno en su corte ─────
P = lambda x, t, g=1., p=0.: fx.pon(x, t, g, p); b = lambda k, q: c(k) + q * B
for k, g in ((2, 1.), (3.5, .9), (6, .8), (11.75, 1.), (15, .9), (16.25, .7), (18.25, .8), (21.25, 1.), (24.5, 1.)): P(soplo(.6, .8, 250, 6500), c(k) - .48, .7 * (k < 24)); P(impacto(.9), c(k), .75 * g); P(crash(), c(k), .32 * g)
rayo = lambda: fil(rng.normal(size=R), 1800, 'high') * np.exp(-T(1.) * 6) * (.4 + .6 * (np.repeat(rng.random(100), R // 100) > .45)) * .6
P(gong(68, 4), 0, .45); P(soplo(1.2, .15, 140, 2400), 0, 1.); P(soplo(.9, .4, 200, 1500), 0, .8)                                     # fuego
for i, q in enumerate((.28, .62, .95, 1.08, 1.21, 1.34, 1.6, 4.3, 4.62, 4.85, 4.98, 5.11, 5.24, 5.55)):                              # las letras de la pregunta
    G = i % 7 < 2; P(impacto(1.), b(0, q), 1.1 if G else .45); P(taiko(46 if G else 80, 1.2), b(0, q), 1. if G else .5); G and P(gong(96 + 8 * (i % 7), 2.), b(0, q), .3); P(cuerda(69 + [0, 3, 7, 10, 12, 15, 19][i % 7], .7, 1.), b(0, q), .5); P(soplo(.2, .15, 500, 7000), b(0, q) - .12, .5, .4 * (-1) ** i)
P(rayo(), b(0, 4.3), .9, -.3); P(rayo(), b(0, 4.62), .9, .3); P(rayo(), b(0, 6.9), .5); P(subida(1.), c(2) - 1., .7)
P(gong(74, 5.), c(2) + .3, .6); P(impacto(1.), c(2) + .35, .9); P(brillo(12, 81), c(2) + .5, .6); P(brillo(9, 88), c(2) + 1.15, .4)                      # el nombre
for i, q in enumerate((1, 2.5, 4, 5.5)): P(taiko(52, 1.2), b(3.5, q), .8 + .1 * i); P(impacto(.7), b(3.5, q), .6); P(gong(84 + 6 * i, 3.), b(3.5, q), .32); P(brillo(9, 76 + 4 * i), b(3.5, q) + .03, .55); P(soplo(.4, .5, 300 + 200 * i, 6000), b(3.5, q) - .2, .5, .5 * (-1) ** i)      # cada mundo se enciende
P(subida(1.4), b(3.5, 7) - 1.42, .9); P(impacto(1.), b(3.5, 7), 1.3); P(taiko(40, 2.), b(3.5, 7), 1.1); P(gong(64, 5.), b(3.5, 7), .8); P(crash(), b(3.5, 7), .55); P(brillo(16, 84), b(3.5, 7) + .05, .8); P(brillo(12, 91), b(3.5, 7) + .4, .5); P(soplo(.9, .3, 200, 5000), b(3.5, 9), .8)      # el loto
for i in range(12): P(cuerda(76 + [0, 3, 5, 8, 10, 12, 15][i % 7] + 12 * (i // 7), .9, 1.), c(6) + .03 + i * .05, .4, -.6 + 1.2 * i / 12)                 # el puente se despliega, nota a nota
P(impacto(.6), b(6, 1.35), .7); P(taiko(78, .6), b(6, 1.35), .7); [P(caja_madera(1000 + 90 * i), b(6, 1.35) + .118 * (i + 1), .5, -.4 + .8 * i / 12) for i in range(12)]; P(brillo(10, 84), b(6, 2.6), .45); P(soplo(.6, .5, 600, 9000), b(6, 4.4), .8, .3)      # aterriza, corre, salta
P(soplo(1.3, .5, 300, 5200), b(6, 5), 1., .2); P(brillo(12, 84), b(6, 5.1), .5); P(taiko(60, .9), b(6, 8.5), .7); P(brillo(8, 81), b(6, 8.5), .4)              # vuelo
P(taiko(38, 1.8), b(8.25, .15), 1.2); P(gong(58, 5.), b(8.25, .15), .7); P(taiko(38, 1.8), b(8.25, .7), 1.1); P(rayo(), b(8.25, 1.4), .7); P(impacto(.9), b(8.25, 1.4), .7); P(subida(.9), b(8.25, 4) - .92, .8)
GOLPE = lambda H, g: (P(impacto(1.), H, 1.2 * g), P(impacto(1.), H + .07, .8 * g), P(taiko(38, 2.), H, 1.2 * g), P(crash(), H, .5 * g), P(soplo(1.1, .1, 90, 1400), H, 1.1 * g))
H_ = b(8.25, 4); GOLPE(H_, 1.); P(gong(70, 4.), H_, .6); [P(caja_madera(500 + 130 * (i * 7 % 9)), H_ + .2 + i * .06, .5, .6 * (-1) ** i) for i in range(8)]          # el bastón cae
P(soplo(.6, .3, 700, 9000), b(8.25, 5.5), .8); H_ = b(8.25, 7); GOLPE(H_, .9); [P(cuerda(96 + 3 * (i * 5 % 7), .3, 1.), H_ + i * .035, .5, .7 * (-1) ** i) for i in range(14)]; P(fil(rng.normal(size=R), 3500, 'high') * np.exp(-T(1.) * 5) * .4, H_, 1.)      # la ventisca
P(fil(rng.normal(size=int(1.3 * R)), [60, 240], 'band') * np.linspace(.2, 1, int(1.3 * R)) * .8, b(8.25, 8.4), .9); P(subida(1.2), b(8.25, 11) - 1.22, .9); P(soplo(.25, .6, 900, 9000), b(8.25, 10.45), .8)      # la calma
H_ = b(8.25, 11); GOLPE(H_, 1.4); P(gong(56, 6.), H_, 1.); [P(rayo(), H_ + d, 1.2, p) for d, p in ((0, 0), (.09, -.5), (.2, .5))]; P(fil(rng.normal(size=int(1.8 * R)), 180, 'low') * np.exp(-T(1.8) * 2) * 1.6, H_ + .05, 1.); [P(caja_madera(420 + 110 * (i * 7 % 9)), H_ + .3 + i * .06, .5, .6 * (-1) ** i) for i in range(10)]      # el trueno
P(brillo(14, 84), b(8.25, 12.65), .8); P(impacto(.8), b(8.25, 12.75), .7)                                                                 # victoria
moneda = lambda: (np.sin(2 * np.pi * 2637 * T(.5)) + .6 * np.sin(2 * np.pi * 3951 * T(.5))) * np.exp(-T(.5) * 13) * .25
[P(moneda(), c(11.75) - .2 + i * .055, .5, .7 * (-1) ** i) for i in range(12)]
P(impacto(1.), b(11.75, .55), 1.); P(impacto(1.), b(11.75, 1.5), 1.); P(soplo(.9, .2, 200, 2600), b(11.75, 1.5), .6)
for q in (2.0, 2.6, 3.2, 3.8, 4.2, 4.5, 4.8): P(caja_madera(1500 + 90 * q), b(11.75, q), .9, .3); P(caja_madera(2100), b(11.75, q) + .05, .5, -.3)
[P(caja_madera(1900), b(11.75, 5) + .02 + 1.2 * (k / 16) ** 1.4, .5) for k in range(16)]; P(brillo(8, 84), b(11.75, 6.7), .4)
for q in (7, 8.3): P(soplo(.3, .5, 700, 7000), b(11.75, q) - .15, .8); P(impacto(.6), b(11.75, q), .6)
P(soplo(.45, .4, 500, 5000), b(11.75, 10), .7); P(impacto(.7), b(11.75, 10.95), .8); P(fil(rng.normal(size=R), [500, 5000], "band") * np.exp(-T(1.) * 5) * .5, b(11.75, 10.95), 1.); [P(brillo(3, 90 - 4 * i), b(11.75, 11.1) + i * .13, .35) for i in range(4)]
f_ = T(1.); P(np.tanh(np.sin(2 * np.pi * 130 * f_) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 25 * f_))) * 2) * np.exp(-f_ * 3) * .35, b(15, .5), .7); P(impacto(.8), b(15, 3), .7); [P(cuerda(76 + 3 * i, .8, .9), b(15, 3) + i * .09, .5) for i in range(5)]
[P(caja_madera(900 + 250 * k), b(16.25, .2) + k * .35, .9, .3 * (k - 1)) for k in range(3)]; P(impacto(.6), b(16.25, 2.5), .7); P(brillo(10, 81), b(16.25, 2.6), .6)
miau = (lambda t: fil(np.sin(2 * np.pi * np.cumsum(520 + 260 * np.sin(np.pi * np.clip(t / .5, 0, 1))) / R) + .5 * sierra(1, np.cumsum(520 + 260 * np.sin(np.pi * np.clip(t / .5, 0, 1))) / R), [500, 3200], 'band') * np.sin(np.pi * np.clip(t / .5, 0, 1)) ** .7 * .5)(T(.5)); P(miau, b(16.25, 4.6), .5)
[(P(soplo(.55, .55, 200, 2600), b(18.25, q) - .02, .9), [P(caja_madera(1200 + 60 * i), b(18.25, q) + .03 + i * .055, .45, .4 * (-1) ** i) for i in range(6)], P(taiko(84, .6), b(18.25, q) + .36, .7), P(brillo(6, 81 + 2 * j), b(18.25, q) + .38, .55)) for j, q in enumerate((1, 2.5, 4))]
P(subida(1.0), b(18.25, 5.75) - .98, .7); P(impacto(1.), b(18.25, 5.85), 1.); P(gong(74, 4.), b(18.25, 5.85), .55); P(crash(), b(18.25, 5.85), .35); P(soplo(.7, .3, 900, 7500), b(18.25, 5.8), .9); P(fil(rng.normal(size=int(.7 * R)), [1500, 6000], 'band') * np.linspace(0, 1, int(.7 * R)) * .1, b(18.25, 7.3), 1.); P(brillo(6, 88), b(18.25, 8.8), .35); P(soplo(1.2, .85, 500, 8000), b(18.25, 9.6), .9)
for q in (0, .5, 1): P(impacto(.7), b(21.25, q) + .12, .6); P(soplo(.4, .4, 300, 5000), b(21.25, q) - .05, .6, .6 * (-1) ** int(q * 2))
for i in range(6): P(impacto(.5), b(21.25, 4.5) + .1 + i * .075, .6, .5 * (-1) ** i); P(cuerda(81 + [0, 3, 5, 7, 10, 12][i], .8, 1.), b(21.25, 4.5) + .1 + i * .075, .5)       # seis losas
P(soplo(.7, .5, 200, 7000), b(21.25, 8) - .3, 1.); P(impacto(1.), b(21.25, 8), 1.); P(gong(68, 4), b(21.25, 8), .6)
rug = lambda d, f: fil(rng.normal(size=int(d * R)) * (.6 + .4 * np.sin(2 * np.pi * f * T(d)[:int(d * R)])), [80, 1000], 'band') * np.sin(np.pi * np.linspace(0, 1, int(d * R))) ** .5 * 1.4
P(rug(1.4, 31), b(21.25, 8.5), .7); P(impacto(1.), b(21.25, 10.8), 1.); P(rug(1.1, 24), b(21.25, 10.8), 1.8); P(rug(1., 43), b(21.25, 10.9), 1.1); P(subida(.95), b(21.25, 12.75) - .95, .7)
P(impacto(.8), F + .45, .8); P(brillo(8, 84), F + .62, .5); P(brillo(12, 84), F + 1.5, .5); P(brillo(9, 88), F + 3., .35)
exec(mezc)
cal = np.ones(N)
for q0, q1, g in ((b(18.25, 5.28), b(18.25, 5.8), .12), (b(6, 7.6), b(8.25, 0), .25), (b(8.25, 0), b(8.25, 1.9), .45), (b(8.25, 8.3), b(8.25, 10.9), .4), (b(21.25, 12.4), c(24.5) - .01, .06)): cal[int(q0 * R):int(q1 * R)] = g   # respiros: antes del pergamino, del duelo, del trueno y del código
cal = np.convolve(cal, np.ones(2400) / 2400, 'same'); fxc = np.ones(N); fxc[int(b(21.25, 12.55) * R):int((c(24.5) - .01) * R)] = .15; fxc = np.convolve(fxc, np.ones(1800) / 1800, 'same')
m = mus * cal * .8; f = Fx * fxc * .62; y = np.tanh((m + f) * 1.1); k = .95 / np.abs(y).max(); wavfile.write(SAL, R, (y.T * k * 32767).astype(np.int16)); print('listo', y.shape[1] / R)
if PISTAS:   # la misma ganancia, muestra a muestra, para las dos pistas: musica + efectos = mezcla
    s_ = m + f; g = np.where(np.abs(s_) > 1e-5, y / np.where(np.abs(s_) > 1e-5, s_, 1), 1.1) * k; G = float(os.environ.get('GANA', 1))
    for n, v in (('musica', m), ('efectos', f)): wavfile.write(f'{PISTAS}/{n}.wav', R, np.clip(v * g * G, -1, 1).T.astype(np.float32))
