"""Arte del mundo del Viaje del Rey Mono, todo a partir de ilustraciones de la app: una lámina con los templos, pinos, cerezos
y bambúes (estampas.webp + estampasMapa.js), la roca y el horizonte en bucle.  python scripts/juegos-arte/viaje_mundo.py"""
import json, pathlib
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
R = pathlib.Path(__file__).resolve().parents[2]; T = R / "public/theme"; D = R / "public/juegos/viaje"
abre = lambda p: Image.open(T / p).convert("RGBA")
def recorta(im, corte=40):
    return im.crop(im.getchannel("A").point(lambda a: 255 if a > corte else 0).getbbox())
def color(im, luz=1, sat=1, tinte=(1, 1, 1)):
    a = im.getchannel("A"); c = ImageEnhance.Color(ImageEnhance.Brightness(im.convert("RGB")).enhance(luz)).enhance(sat)
    n = np.clip(np.asarray(c, float) * np.array(tinte), 0, 255).astype("uint8"); o = Image.fromarray(n).convert("RGBA"); o.putalpha(a); return o
def duro(im):  # fuera los velos medio transparentes: en 3D se recortan por alfa
    a = np.asarray(im.getchannel("A"), float); im = im.copy(); im.putalpha(Image.fromarray(np.clip((a - 90) * 1.75, 0, 255).astype("uint8"))); return im
def arbol(n, luz=1.15):
    rama = abre(f"ruta/arboles/{n}-rama.webp"); b = Image.new("RGBA", (rama.width + 80, rama.height + 60)); b.paste(rama, (40, 30))
    for k in (1, 2, 3):
        f = abre(f"ruta/arboles/{n}-flor{k}.webp"); b.alpha_composite(f, (40, 30))
        for dx, dy in ((14, -12), (-16, 9), (6, 18), (-9, -20)):  # copa tupida
            g = Image.new("RGBA", b.size); g.paste(f, (40 + dx, 30 + dy)); b.alpha_composite(g)
    return color(b, luz, 1.1)
bambu = abre("valle/isla-bambu.webp").crop((116, 26, 226, 222))
piezas = {
    "oeste": (duro(abre("templos/labios.webp")), 640), "pagoda": (duro(abre("templos/bambu.webp")).crop((100, 0, 634, 554)), 420), "cueva": (duro(abre("templos/trueno.webp")), 440),
    "cerezo": (arbol("A1"), 400), "cerezo2": (arbol("B1"), 400), "naranjo": (arbol("A2"), 400),
    "pino1": (color(abre("valle/pino1.webp"), 2.1, 1.35, (.92, 1.12, .95)), 300), "pino2": (color(abre("valle/pino2.webp"), 2.1, 1.35, (.92, 1.12, .95)), 300), "pino3": (color(abre("valle/pino3.webp"), 2.1, 1.35, (.92, 1.12, .95)), 300),
    "nube": (abre("unidades/nube.webp"), 130),
    "bambu": (color(bambu, 1.35, 1.15), 340),
}
W = 1600; x = y = fila = 0; hoja = Image.new("RGBA", (W, 2400)); mapa = {}
for n, (im, alto) in piezas.items():
    im = recorta(im); im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
    if x + im.width + 8 > W: x, y, fila = 0, y + fila + 8, 0
    hoja.paste(im, (x + 4, y + 4)); mapa[n] = [x + 4, y + 4, im.width, im.height]; x += im.width + 8; fila = max(fila, im.height)
H = y + fila + 8; hoja = hoja.crop((0, 0, W, H))
# El color se extiende bajo el borde transparente: sin cercos oscuros al reducir
n = np.asarray(hoja).copy(); borr = hoja
base = Image.new("RGBA", hoja.size)
for r in (12, 5, 2): base.alpha_composite(hoja.filter(ImageFilter.GaussianBlur(r)))
b = np.asarray(base).astype(float); m = n[..., 3] < 30; n[m, :3] = b[m, :3].astype("uint8")
Image.fromarray(n).save(D / "estampas.webp", quality=80, method=6, exact=True)
(R / "src/pages/juegos/viaje/estampasMapa.js").write_text("// Generado por scripts/juegos-arte/viaje_mundo.py: sitio de cada estampa en public/juegos/viaje/estampas.webp [x, y, ancho, alto].\nexport const HOJA = [%d, %d];\nexport const ESTAMPAS = %s;\n" % (W, H, json.dumps(mapa)))
def bucle(im, o):  # funde el final con el principio: se repite sin costura
    f = np.asarray(im, float); k = np.linspace(0, 1, o)[None, :, None]; k = k * k * (3 - 2 * k)
    h = f[:, :-o].copy(); h[:, :o] = f[:, :o] * k + f[:, -o:] * (1 - k); return Image.fromarray(h.astype("uint8"))
# Roca: piedra gris azulada con musgo; menos amarilla que la original y con las sombras abiertas
f = np.asarray(ImageEnhance.Color(abre("valle/roca.webp").convert("RGB")).enhance(.62), float) / 255
f = np.clip(f ** .68 * np.array([1.0, 1.05, 1.1]) * 1.02, 0, 1) * 255
bucle(Image.fromarray(f.astype("uint8")), 180).resize((1024, 470), Image.LANCZOS).save(D / "roca.webp", quality=84, method=6)
# Horizonte: el valle sin los riscos del primer plano
f = abre("valle/fondo.webp").convert("RGB").crop((560, 0, 1660, 1200)); f = ImageEnhance.Color(ImageEnhance.Brightness(f).enhance(1.12)).enhance(1.4)
p = bucle(f, 190)
# Dos vueltas seguidas y el sol solo en la primera: en pantallas anchas no se ven dos soles
n = np.asarray(p, float); sol = (n.min(2) > 243); ys, xs = np.nonzero(sol[:700]); cx, cy = np.median(xs), np.median(ys); rad = max(np.percentile(np.abs(xs - cx), 97), 40) * 1.55
yy, xx = np.mgrid[0:n.shape[0], 0:n.shape[1]]; izq = int(max(0, cx - rad * 1.25))
cielo = np.repeat(n[:, izq:izq + 8].mean(1, keepdims=True), n.shape[1], 1)
claro = np.asarray(Image.fromarray(((n.mean(2) > 205) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(3)), float) / 255
m = (np.clip((rad * 1.2 - np.hypot(xx - cx, yy - cy)) / (rad * .3), 0, 1) * claro)[..., None]; sin = Image.fromarray((n * (1 - m) + cielo * m).astype("uint8"))
q = Image.new("RGB", (p.width * 2, p.height)); q.paste(p, (0, 0)); q.paste(sin, (p.width, 0)); p = q
p.save(D / "horizonte.webp", quality=82, method=6)
print(H, mapa, p.size)
