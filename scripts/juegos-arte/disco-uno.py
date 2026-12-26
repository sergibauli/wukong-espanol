# El plato de la mesa de UNO: dos dragones tallados persiguen la perla alrededor de un loto. Con la pintura propia de
# theme/ruta/dragon-piezas.webp → public/juegos/uno/disco.webp (color) y disco-relieve.webp (normales). Uso: python3 scripts/juegos-arte/disco-uno.py
import os
import numpy as np
from PIL import Image, ImageFilter
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/'); N = 1600; F = 1024
L = np.asarray(Image.open(P + 'theme/ruta/dragon-piezas.webp').convert('RGBA')).astype(float) / 255
yy, xx = np.mgrid[0:N, 0:N]; X = (xx + .5) / N * 2 - 1; Y = (yy + .5) / N * 2 - 1; R = np.hypot(X, Y); T = np.arctan2(X, Y) # T = 0 abajo, crece hacia la derecha
def sm(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def lee(u, v): # bilineal en la lámina
    x = np.clip(u, 0, 510.99); y = np.clip(v, 0, 510.99); i = x.astype(int); j = y.astype(int); a = (x - i)[..., None]; b = (y - j)[..., None]
    return (L[j, i] * (1 - a) + L[j, i + 1] * a) * (1 - b) + (L[j + 1, i] * (1 - a) + L[j + 1, i + 1] * a) * b
# fondo: laca honda con escamas de ola en bajorrelieve
col = np.zeros((N, N, 3)); base = sm(1, 0, R)[..., None]; col[:] = np.array([.13, .03, .10]) * (1 - base) + np.array([.36, .07, .17]) * base
alto = np.zeros((N, N))
def ola(X, Y, e):
    h = np.zeros_like(X); g = np.zeros_like(X)
    for fila in range(-1, 2): # de arriba abajo: cada fila tapa a la de atrás
        j = np.floor(Y / (e * .5)) + fila; cy = (j + .5) * e * .5 + e * .5; cx = (np.floor(X / e + (j % 2) * .5) + .5 - (j % 2) * .5) * e
        d = np.hypot(X - cx, Y - cy) / (e * .56); den = d < 1; an = .5 + .5 * np.cos(d * 6.283 * 3)
        h = np.where(den, .25 + .55 * an * sm(1, .9, d), h); g = np.where(den, an ** 4, g)
    return h, g
h, g = ola(X, Y, .17); zona = sm(.36, .40, R) * sm(.93, .90, R); alto += h * .22 * zona; col += (g * zona * .10)[..., None] * np.array([1, .55, .25])
oroC = lambda k: np.array([.34, .16, .03]) + (np.array([1, .80, .36]) - np.array([.34, .16, .03])) * k[..., None]
def pon(m, c, z): # m = máscara, c = color, z = altura
    global col, alto
    col = col * (1 - m[..., None]) + c * m[..., None]; alto = alto * (1 - m) + z * m
# loto del centro: tres coronas de pétalos
for n, r0, r1, giro, tinta, alza in ((12, .10, .37, 0, (.62, .06, .16), .35), (12, .06, .29, .5, (.80, .14, .24), .55), (8, .03, .20, 0, (.95, .36, .38), .75)):
    a = (np.arctan2(X, Y) / (2 * np.pi) * n + giro); k = a - np.round(a); s = (R - r0) / (r1 - r0); w = .60 * np.sin(np.clip(s, 0, 1) ** .72 * np.pi) ** .62 * (1 - .25 * s) + 1e-6
    d = np.abs(k) / w * (r0 + (r1 - r0) * .55) * n / (r0 + (r1 - r0) * .55) / n * 1.0; d = np.abs(k) / w; dentro = (s > 0) & (s < 1); m = dentro * sm(1, .94, d); filo = dentro * sm(.80, .88, d) * m
    z = alza + .30 * np.sqrt(np.clip(1 - d * d, 0, 1)) + .12 * s; c = np.array(tinta) * (.55 + .75 * s[..., None]) + .10 * (1 - d[..., None]) * (s[..., None] > 0)
    c = c * (1 - filo[..., None]) + oroC(np.full(R.shape, .85)) * filo[..., None]; pon(m, np.clip(c, 0, 1), z + filo * .12)
m = sm(.085, .078, R); an = .5 + .5 * np.cos(np.arctan2(X, Y) * 16); pon(m, oroC(.45 + .55 * an * sm(.03, .06, R)), .95 + .2 * np.sqrt(np.clip(1 - (R / .085) ** 2, 0, 1)) - .08 * an)
# dragones: el de la derecha sube por su lado y llega arriba mirando a la izquierda; el otro es su espejo
r0, largo = .655, 2.98; sal = .74 # cola (rad desde abajo) y dónde empieza el cuello
def dragon(X, Y):
    R = np.hypot(X, Y); T = np.arctan2(X, -Y); s = (T - sal) / (largo - sal); dentro = (s > -.02) & (s < 1)
    s1 = np.clip(s, 0, 1); onda = .035 * np.sin(s1 * 11 + .6) * sm(0, .2, s1); g = .245 * (.90 + .16 * np.sin(np.minimum(1, s1 * 2.4) * np.pi / 2)) * np.clip(1 - s1 ** 2.4, 0, 1) ** .75 + 1e-6
    v = ((r0 + onda + g * .55) - R) / g # cresta hacia fuera
    c = lee(((T - sal) * r0 / .62 * 512) % 511, 3 + np.clip(v, 0, 1) * 178); c[..., 3] *= dentro * (v > 0) * (v < 1); red = np.clip(np.sin(np.clip(v * 1.05 - .12, 0, 1) * np.pi), 0, 1) ** .6
    capas = [(c, .55 + .5 * red)]
    def pieza(u0, v0, tu, tv, ang, cx, cy, esc, alza, ancla): # recorte de la lámina girado
        ca, sa = np.cos(ang), np.sin(ang); dx = (X - cx) / esc; dy = (Y - cy) / esc; a = dx * ca + dy * sa + ancla[0]; b = (-dx * sa + dy * ca) + ancla[1]
        q = lee(u0 + a * tu, v0 + b * tv * (tu / tv)); q[..., 3] *= (a > .01) & (a < .99) & (b > .01) & (b < tv / tu - .01); return (q, alza)
    for t, atras in ((1.32, 0), (2.18, 1)): # garras
        cx, cy = np.sin(t) * (r0 - .05), -np.cos(t) * (r0 - .05); capas.insert(0 if atras else 1, pieza(300, 192, 200, 213, t - .15, cx, cy, .28, .5 + .25 * (1 - atras), (.36, .16)))
    cx, cy = np.sin(sal + .05) * (r0 - .01), -np.cos(sal + .05) * (r0 - .01); capas.append(pieza(0, 190, 280, 318, .12, cx, cy, .47, .92, (.84, .53))); return capas
Lm = lambda c: c[..., 0] * .36 + c[..., 1] * .52 + c[..., 2] * .12
for esp in (1, -1):
    for c, z in dragon(X * esp, Y):
        y = Lm(c); m = c[..., 3]; o = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float) / 255; col *= (1 - .55 * o * (1 - m))[..., None]
        pon(m, np.clip(oroC(np.clip(y * 1.25, 0, 1)) * .75 + c[..., :3] * .35, 0, 1), z + (y - .4) * .5)
# perla
d = np.hypot(X, Y + .62) / .085; m = sm(1, .95, d); llama = sm(1.9, 1.0, d) * (.5 + .5 * np.sin(np.arctan2(X, Y + .62) * 9 + d * 5)) * (1 - m); pon(llama * .8, oroC(np.full(R.shape, .95)), .7); pon(m, np.stack([1 - .12 * d ** 2, .97 - .25 * d ** 2, .85 - .35 * d ** 2], -1), .8 + .5 * np.sqrt(np.clip(1 - d * d, 0, 1)))
# filetes y cuentas del borde
for r, a in ((.985, .016), (.905, .008), (.385, .010)): d = np.abs(R - r) / a; m = sm(1, .85, d); pon(m, oroC(np.full(R.shape, .85)), .9 + .3 * np.sqrt(np.clip(1 - d * d, 0, 1)))
k = T / (2 * np.pi) * 96; d = np.hypot((k - np.round(k)) * 2 * np.pi * .945 / 96, R - .945) / .022; m = sm(1, .88, d); pon(m, oroC(1 - .5 * np.clip(d, 0, 1) ** 2), .8 + .5 * np.sqrt(np.clip(1 - d * d, 0, 1)))
# relieve → normales y sombra de contacto
A = Image.fromarray((np.clip(alto / 1.6, 0, 1) * 65535).astype('uint16')).convert('F'); sua = np.asarray(A.resize((F, F), Image.LANCZOS)) / 65535 * 1.6
hondo = np.asarray(Image.fromarray(sua.astype('float32')).filter(ImageFilter.GaussianBlur(14)) if False else Image.fromarray((np.clip(sua / 1.6, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(13))).astype(float) / 255 * 1.6
gy, gx = np.gradient(sua); n = np.stack([-gx * 7, gy * 7, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
C = np.asarray(Image.fromarray((np.clip(col, 0, 1) * 255).astype('uint8')).resize((F, F), Image.LANCZOS)).astype(float) * np.clip(1 - .9 * np.clip(hondo - sua, 0, 1), .3, 1)[..., None]
U = P + 'juegos/uno/'; Image.fromarray(C.astype('uint8')).save(U + 'disco.webp', quality=80, method=6); Image.fromarray(((n * .5 + .5) * 255).astype('uint8')).save(U + 'disco-relieve.webp', quality=82, method=6)
for q in ('disco', 'disco-relieve'): print(q, os.path.getsize(U + q + '.webp') // 1000, 'KB')
