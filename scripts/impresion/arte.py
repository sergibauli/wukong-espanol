"""Arte de la impresión (cuadernos, exámenes y deberes): public/theme/impresion/.

    python3 scripts/impresion/arte.py FONDO_A2 [DRAGON]

Sale de los fondos de la sala de examen (public/theme/sala/<nivel>/fondo.webp). El del A2 lleva ahí la mesa negra,
así que se le pasa aparte el fondo limpio (misma escena que scripts/sala-arte/referencia-A2.jpg).
JPEG a propósito: el PDF los incrusta tal cual; un WebP se vuelve a guardar sin pérdida y pesa diez veces más.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw

TEMA = "public/theme/"
SAL = TEMA + "impresion/"
FONDOS = {"a1": TEMA + "sala/a1/fondo.webp", "a2": sys.argv[1], "b1": TEMA + "sala/b1/fondo.webp", "b2": TEMA + "sala/b2/fondo.webp"}
# Recortes en fracción del fondo: portada (x centro) y franja (y de arriba)
PORTADA_X = {"a1": 0.68, "a2": 0.55, "b1": 0.70, "b2": 0.53}
FRANJA_Y = {"a1": 0.24, "a2": 0.16, "b1": 0.17, "b2": 0.22}
MM_PORTADA = (182, 178)
MM_FRANJA = (194, 46)


def tinta(im, claro=0.0):
    """Dibujo a pincel con poca tinta: contorno a lápiz más una aguada muy ligera."""
    g = ImageOps.autocontrast(im.convert("L"), cutoff=1)
    a = np.asarray(g, float)
    inv = Image.fromarray((255 - a).astype("uint8"))
    r = im.width / 220
    difuso = np.asarray(inv.filter(ImageFilter.GaussianBlur(r)), float)
    linea = np.clip(a * 255 / np.maximum(256 - difuso, 1), 0, 255)
    linea = 255 * (linea / 255) ** 1.9
    aguada = 255 - (255 - np.asarray(g.filter(ImageFilter.GaussianBlur(r / 2)), float)) * 0.20
    sal = np.minimum(linea, 255) * aguada / 255
    return sal + (255 - sal) * claro


def difuminar(a, lados):
    """Bordes que se pierden en el papel, como una aguada."""
    h, w = a.shape
    y = np.arange(h)[:, None] / h
    x = np.arange(w)[None, :] / w
    m = np.ones_like(a)
    for lado, ancho in lados.items():
        d = {"izq": x, "der": 1 - x, "arr": y, "aba": 1 - y}[lado]
        m = m * np.clip(d / ancho, 0, 1) ** 0.8
    return Image.fromarray((255 - (255 - a) * m).astype("uint8"))


for n, ruta in FONDOS.items():
    im = Image.open(ruta).convert("RGB")
    W, H = im.size
    aw = round(H * MM_PORTADA[0] / MM_PORTADA[1])
    x0 = min(max(0, round(W * PORTADA_X[n] - aw / 2)), W - aw)
    p = im.crop((x0, 0, x0 + aw, H)).resize((1640, round(1640 * MM_PORTADA[1] / MM_PORTADA[0])), Image.LANCZOS)
    p.save(f"{SAL}{n}-portada.jpg", quality=80, subsampling=0, optimize=True)
    difuminar(tinta(p, 0.12), {"aba": 0.18, "izq": 0.05, "der": 0.05, "arr": 0.05}).save(f"{SAL}{n}-portada-tinta.jpg", quality=72, optimize=True)
    fh = round(W * MM_FRANJA[1] / MM_FRANJA[0])
    y0 = round(H * FRANJA_Y[n])
    f = im.crop((0, y0, W, y0 + fh)).resize((1940, 460), Image.LANCZOS)
    f.save(f"{SAL}{n}-franja.jpg", quality=80, subsampling=0, optimize=True)
    difuminar(tinta(f), {"aba": 0.3, "izq": 0.08, "der": 0.08, "arr": 0.12}).save(f"{SAL}{n}-franja-tinta.jpg", quality=72, optimize=True)
    # Aguada: el mismo dibujo teñido con los colores del fondo, muy diluidos (relleno de las páginas en color)
    linea = np.asarray(tinta(f, 0.35), float)[..., None] / 255
    color = np.asarray(ImageOps.autocontrast(f, cutoff=1).filter(ImageFilter.GaussianBlur(3)), float)
    agua = np.clip((255 - (255 - color) * 0.42) * linea, 0, 255)
    canal = [np.asarray(difuminar(agua[..., c], {"aba": 0.3, "izq": 0.08, "der": 0.08, "arr": 0.3})) for c in range(3)]
    Image.fromarray(np.stack(canal, -1)).save(f"{SAL}{n}-aguada.jpg", quality=78, optimize=True)
    v = Image.open(f"{TEMA}sala/{n}/viga.webp").convert("RGB")
    v.save(f"{SAL}{n}-viga.jpg", quality=88, subsampling=0, optimize=True)

# Laca de la mesa y del panel: la veta de la viga del A2, desenfocada lo justo para no competir con las hojas
v = Image.open(TEMA + "sala/a2/viga.webp").convert("RGB").crop((0, 6, 1100, 62)).resize((1600, 1000), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
a = np.asarray(v, float)
yy, xx = np.mgrid[-1:1:1000j, -1:1:1600j]
a = a * (1.0 - 0.42 * np.clip(xx**2 * 0.8 + yy**2, 0, 1))[..., None] * np.array([0.86, 0.72, 0.72])
Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(SAL + "laca.jpg", quality=72, optimize=True)

# Sello en blanco: borde comido y calvas, como un sello de piedra sobre papel
rng = np.random.default_rng(8)


def ruido(n, esc):
    b = Image.fromarray((rng.random((n // esc + 2, n // esc + 2)) * 255).astype("uint8")).resize((n, n), Image.BICUBIC)
    return np.asarray(b, float) / 255


N = 480
m = Image.new("L", (N, N), 0)
ImageDraw.Draw(m).rounded_rectangle((22, 22, N - 22, N - 22), 52, fill=255)
borde = np.asarray(m.filter(ImageFilter.GaussianBlur(9)), float) / 255
marca = np.clip((borde + (ruido(N, 20) - 0.5) * 0.3 + (ruido(N, 6) - 0.5) * 0.14 - 0.5) * 9, 0, 1)
calvas = np.clip((ruido(N, 6) * 0.5 + ruido(N, 3) * 0.5 - 0.17) * 12, 0, 1)
alfa = marca * calvas
filo = Image.new("L", (N, N), 0)
ImageDraw.Draw(filo).rounded_rectangle((50, 50, N - 50, N - 50), 34, outline=255, width=7)
alfa *= 1 - np.asarray(filo.filter(ImageFilter.GaussianBlur(1.2)), float) / 255 * 0.92
for nombre, color in (("sello", (178, 24, 28)), ("sello-tinta", (40, 40, 40))):
    s = np.zeros((N, N, 4), "uint8")
    s[..., :3] = color
    s[..., 3] = (alfa * 255).astype("uint8")
    Image.fromarray(s).resize((300, 300), Image.LANCZOS).save(f"{SAL}{nombre}.webp", quality=88)

if len(sys.argv) > 2:
    d = Image.open(sys.argv[2]).convert("RGBA")
    d = d.crop(d.getbbox())
    d.save(f"{SAL}dragon.webp", quality=86)
    g = np.asarray(d.convert("LA"), float)
    g[..., 0] = 255 - (255 - g[..., 0]) * 0.55
    Image.fromarray(g.astype("uint8"), "LA").convert("RGBA").save(f"{SAL}dragon-tinta.webp", quality=80)
