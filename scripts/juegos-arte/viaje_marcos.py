"""Viaje del Rey Mono · marcos, botones, placas, retratos, iconos, islas y valle a partir de las láminas del dueño (fondo magenta).
Uso: python3 scripts/juegos-arte/viaje_marcos.py CARPETA   (CARPETA/01.webp … 11s.webp, en el orden de las láminas)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from clave_magenta import clave
A = sys.argv[1]; V = 'public/juegos/viaje/'; P = V + 'pregunta/'; K = 1.024  # las medidas están en la lámina de 2000 px
img = lambda x: Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype('uint8'), 'RGBA')
def guarda(im, f, q=86): im.save(f, quality=q, method=6, alpha_quality=90); print(f, im.size, os.path.getsize(f) // 1024, 'KB')

def hueco(x):
    """Vacía el azul noche del centro (con sus olas y rayos): todo lo que toca el centro y no es oro, laca ni jade."""
    r, g, b, a = [x[..., i] for i in range(4)]; pieza = ((r - b > .13) & (r > .30)) | ((g - b > .06) & (g > .22)) | (r > .55); q = (x.shape[1] // 2, x.shape[0] // 2)
    m = Image.fromarray((pieza * 255).astype('uint8')).resize(q, Image.BOX).point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MaxFilter(3))
    ImageDraw.floodfill(m, (m.width // 2, int(m.height * .6)), 128); d = m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)).resize((x.shape[1], x.shape[0]), Image.BICUBIC)
    x = x.copy(); x[..., 3] = a * (1 - np.asarray(d).astype(np.float32) / 255); return x

def nueve(x, fuera, corte, lados, escala, f):
    """Marco de nueve piezas: esquinas tal cual; cada lado, la mediana de un tramo limpio."""
    x0, y0, x1, y1 = [int(v * K) for v in fuera]; x = x[y0:y1, x0:x1]; T, R, B, L = [int(v * K) for v in corte]; h, w = x.shape[:2]; C = 24
    (ta, tb), (la, lb), (ba, bb) = [[int((v) * K) for v in s] for s in lados]
    o = np.zeros((T + C + B, L + C + R, 4), np.float32)
    o[:T, :L] = x[:T, :L]; o[:T, -R:] = x[:T, -R:]; o[-B:, :L] = x[-B:, :L]; o[-B:, -R:] = x[-B:, -R:]
    o[:T, L:L + C] = np.median(x[:T, ta - x0:tb - x0], 1)[:, None]; o[-B:, L:L + C] = np.median(x[-B:, ba - x0:bb - x0], 1)[:, None]
    izq = np.median(x[la - y0:lb - y0, :L], 0); der = np.median(x[la - y0:lb - y0, -R:], 0); o[T:T + C, :L] = izq[None]; o[T:T + C, -R:] = der[None]
    im = img(o).resize((round(o.shape[1] * escala), round(o.shape[0] * escala)), Image.LANCZOS)
    print('  cortes', [round(v * escala) for v in (T, R, B, L)]); guarda(im, f)

os.makedirs(P, exist_ok=True)
m1, _ = clave(A + '/01.webp'); m2, _ = clave(A + '/02.webp'); h1, h2 = hueco(m1), hueco(m2)
nueve(h2, (104, 140, 1396, 1900), (465, 392, 445, 392), ((493, 498), (640, 1420), (620, 900)), .62, P + 'marco-alto.webp')
nueve(h1, (110, 210, 1890, 1440), (190, 200, 200, 200), ((330, 420), (1168, 1200), (830, 1170)), .8, P + 'marco-ancho.webp')
c = [int(v * K) for v in (48, 470, 322, 1168)]; d = h1[c[1]:c[3], c[0]:c[2]].copy()
n = d.shape[0]; d[..., 3] *= np.clip(np.minimum(np.arange(n), n - 1 - np.arange(n)) / 26, 0, 1)[:, None]  # la laca de detrás se funde con la del marco
guarda(img(d).resize((200, round(200 * d.shape[0] / d.shape[1])), Image.LANCZOS), P + 'dragon.webp')
b, _ = clave(A + '/04.webp'); f = b.shape[1] / 2000; b = b[int(135 * f):int(975 * f), int(38 * f):int(1964 * f)]; guarda(img(b).resize((800, round(800 * b.shape[0] / b.shape[1])), Image.LANCZOS), P + 'blason.webp')
g, _ = clave(A + '/03.webp')
for n, (x, y) in {'normal': (68, 90), 'elige': (1039, 88), 'bien': (68, 802), 'mal': (1039, 801)}.items():
    q = g[int(y * K):int((y + 624) * K), int(x * K):int((x + 893) * K)]; guarda(img(q).resize((446, 312), Image.LANCZOS), P + f'boton-{n}.webp')
pl, _ = clave(A + '/05.webp'); f = pl.shape[1] / 1500
for n, y in zip(('jade', 'oro', 'laca', 'hoja', 'lapis'), (30, 427, 825, 1222, 1615)):
    guarda(img(pl[int(y * f):int((y + 350) * f), int(50 * f):int(1450 * f)]).resize((720, 180), Image.LANCZOS), P + f'placa-{n}.webp')
r, _ = clave(A + '/06.webp'); f = r.shape[1] / 2000
for n, (x, y, l) in {'jade': (30, 432, 384), 'oro': (417, 325, 392), 'laca': (816, 440, 368), 'hoja': (1190, 368, 382), 'lapis': (1579, 372, 418)}.items():
    guarda(img(r[int(y * f):int((y + l) * f), int(x * f):int((x + l) * f)]).resize((192, 192), Image.LANCZOS), V + f'personajes/cara-{n}.webp')
i, _ = clave(A + '/07.webp'); f = i.shape[1] / 1932
for n, (x, y, X, Y) in {'racha': (180, 125, 782, 875), 'pista': (1262, 132, 1650, 940), 'turno': (140, 1155, 815, 1760), 'lider': (1138, 1185, 1770, 1715)}.items():
    q = img(i[int(y * f):int(Y * f), int(x * f):int(X * f)]); q.thumbnail((128, 128), Image.LANCZOS); guarda(q, P + f'icono-{n}.webp')
# Islas: la bruma translúcida pierde el rosa del fondo
s, _ = clave(A + '/10.webp', .06); claro = s[..., 3] < .985
for n, e in ((0, .02), (2, .05)): s[..., n] = np.where(claro, np.minimum(s[..., n], s[..., 1] + e), s[..., n])
guarda(img(s).resize((1280, 1280), Image.LANCZOS), V + 'islas.webp', 84)
# Valle: el cielo tenía un salto de luz en la unión; se iguala a lo ancho
v = np.asarray(Image.open(A + '/11s.webp').convert('RGB').resize((1924, 1200), Image.LANCZOS)).astype(np.float32); H, W = v.shape[:2]
fx = np.fft.rfftfreq(W)[None, :, None]; suave = np.fft.irfft(np.fft.rfft(v, axis=1) * np.exp(-2 * (np.pi * fx * 46) ** 2), W, axis=1)
k = np.ones(81) / 81; suave = np.apply_along_axis(lambda z: np.convolve(np.pad(z, 40, 'edge'), k, 'valid'), 0, suave)
peso = np.interp(np.arange(H) / H, [0, .40, .50, .62, 1], [.92, .92, .7, .45, .45])[:, None, None]; v = v - (suave - suave.mean(1, keepdims=True)) * peso
im = Image.fromarray(np.clip(v, 0, 255).astype('uint8')); guarda(im, V + 'horizonte.webp', 82)
for a, b, t in (('08', 'portada', (1600, 900)), ('09', 'portada-movil', (900, 1600))): guarda(Image.open(A + f'/{a}.webp').convert('RGB').resize(t, Image.LANCZOS), V + b + '.webp', 80)
for n in range(4):
    try: os.remove(P + f'gema{n}.webp')
    except FileNotFoundError: pass
try: os.remove(P + 'marco.webp')
except FileNotFoundError: pass
