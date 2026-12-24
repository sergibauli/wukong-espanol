#!/usr/bin/env python3
"""Piezas de la sala de los exámenes oficiales: de los renders (piezas/ de la maqueta) a public/theme/sala/.

  python3 scripts/sala-piezas.py <carpeta de piezas>      (necesita Pillow y numpy)

Copia, recorta y prepara lo que el CSS estira en 9 trozos: jade sin medallón ni nube (el medallón va aparte), bandeja sin
huecos, panel sin botones, cordón en tramos, y viga y mesa teñidas para cada nivel. Las variables que las usan están en
src/styles/v34-dele-nueva-arte.css. Todo a doble resolución: px css = px del fichero / 2.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ENTRA = sys.argv[1]
SALE = os.path.join(os.path.dirname(__file__), "..", "public", "theme", "sala")
abre = lambda n: Image.open(os.path.join(ENTRA, n + ".webp")).convert("RGBA")


def guarda(m, nombre, q=80):
    ruta = os.path.join(SALE, nombre + ".webp")
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    m.save(ruta, quality=q, method=6, alpha_quality=85)
    print(f"{nombre:28} {m.size}  {os.path.getsize(ruta) / 1024:.0f} KB")


def mascara(tam, caja, forma="ellipse", difumina=5):
    m = Image.new("L", tam, 0)
    getattr(ImageDraw.Draw(m), forma)(caja, fill=255)
    return m.filter(ImageFilter.GaussianBlur(difumina))


def tapa(m, caja, desde, forma, difumina):
    """Cubre `caja` con el trozo de igual tamaño que empieza en x = desde, en espejo."""
    x0, y0, x1, y1 = caja
    capa = m.copy()
    capa.paste(m.crop((desde, 0, desde + x1 - x0, m.height)).transpose(Image.FLIP_LEFT_RIGHT), (x0, 0))
    alfa = m.getchannel("A")
    sal = Image.composite(capa, m, mascara(m.size, (x0 + 2 * difumina, y0, x1 - 2 * difumina, y1), forma, difumina))
    sal.putalpha(alfa)
    return sal


# Jade: cuerpo liso (864x156) y medallones
for n in ("jade", "jade-elegida"):
    m = abre(n)
    med = m.crop((60, 48, 176, 164))
    a = mascara((464, 464), (24, 24, 440, 440), "ellipse", 4).resize(med.size, Image.LANCZOS)
    med.putalpha(a)
    guarda(med, f"comun/medalla{n[4:]}")
    liso = tapa(m, (44, 34, 192, 178), 196, "ellipse", 5)
    for y in (38, 158):  # los dos filetes de oro, seguidos hasta la punta
        filete = m.crop((200, y, 330, y + 14))
        liso.paste(filete, (74, y), mascara((130, 14), (8, 0, 130, 14), "rectangle", 2))
    if n == "jade":
        liso = tapa(liso, (730, 62, 872, 150), 580, "rectangle", 6)
    guarda(liso.crop((33, 28, 895, 184)), f"comun/{n}")

# Bandeja sin huecos (la hoja de respuestas pone los suyos, para cualquier reparto)
b = abre("bandeja").crop((32, 45, 2640, 241))
centro = b.crop((60, 0, 180, 196))
lisa = Image.new("RGBA", (360, 196))
lisa.paste(b.crop((0, 0, 60, 196)), (0, 0))
lisa.paste(centro, (60, 0))
lisa.paste(centro.transpose(Image.FLIP_LEFT_RIGHT), (180, 0))
lisa.paste(b.crop((0, 0, 60, 196)).transpose(Image.FLIP_LEFT_RIGHT), (300, 0))
guarda(lisa, "comun/bandeja")

# Panel de mandos sin botones
p = abre("panel-mandos").crop((23, 94, 452, 448))
tira = p.crop((34, 58, 398, 104))
liso = p.copy()
y, espejo = 104, True
while y < 318:
    t = tira.transpose(Image.FLIP_TOP_BOTTOM) if espejo else tira
    t = t.crop((0, 0, 364, min(46, 318 - y)))
    liso.paste(t, (34, y))
    y, espejo = y + 46, not espejo
guarda(liso, "comun/panel")

# Tablero y botones, sin el aire de alrededor
guarda(abre("tablero").crop((23, 56, 885, 364)), "comun/tablero")
guarda(abre("boton-laton").crop((24, 18, 282, 96)), "comun/boton-laton")
guarda(abre("boton-anterior").crop((20, 14, 314, 138)), "comun/boton-madera")

# Cordón: un paso de cuerda para repetir, la cuenta y el remate con el nudo
c = abre("cordon")
col = np.asarray(c.crop((12, 80, 52, 240))).astype(float).mean(axis=1)
paso = min(range(20, 60), key=lambda k: np.abs(col[:-k] - col[k:]).mean())
guarda(c.crop((14, 90, 46, 90 + paso)), "comun/cuerda", 85)
guarda(c.crop((14, 44, 46, 78)), "comun/cuenta", 85)
guarda(c.crop((0, 600, 780, 944)), "comun/nudo")

for n in ("gong", "seda-9", "mono", "voz-h", "voz-m", "sello", "dragon-apagado", "dragon-encendido", "rodillo-arriba", "rodillo-abajo"):
    guarda(abre(n), f"comun/{n}", 76)
guarda(abre("ficha-marfil"), "comun/ficha")
luz = Image.open(os.path.join(ENTRA, "dragon-resplandor.webp")).convert("RGB")
guarda(luz.crop((200, 64, 1000, 796)), "comun/dragon-resplandor", 60)
guarda(abre("dragon-encendido").crop((1230, 20, 1570, 320)).resize((136, 120), Image.LANCZOS), "comun/dragon-cabeza")
pt = abre("paisaje-tinta").resize((826, 272), Image.LANCZOS)
pt.save(os.path.join(SALE, "comun", "paisaje.webp"), quality=40, method=6, alpha_quality=40)
print("comun/paisaje", os.path.getsize(os.path.join(SALE, "comun", "paisaje.webp")) // 1024, "KB")


# Viga y mesa: el rojo de la laca pasa al color del nivel; el oro de la greca y de los reflejos se queda
# (la greca se repite cada 34 px: los cortes son múltiplos, para que la viga pueda repetirse)
def tine(m, tono, sat, luz):
    hsv = np.asarray(m.convert("RGB").convert("HSV")).astype(float)
    h, v = hsv[..., 0], hsv[..., 2]
    oro = np.clip((v - 95) / 50, 0, 1) * np.clip((h - 9) / 6, 0, 1) * (h < 60)
    rojo = (1 - oro)[..., None]
    otro = hsv.copy()
    otro[..., 0], otro[..., 1], otro[..., 2] = tono, hsv[..., 1] * sat, np.clip(hsv[..., 2] * luz, 0, 255)
    rgb = np.asarray(Image.fromarray(otro.astype("uint8"), "HSV").convert("RGB")).astype(float)
    sal = Image.fromarray((np.asarray(m.convert("RGB")) * (1 - rojo) + rgb * rojo).astype("uint8")).convert("RGBA")
    sal.putalpha(m.getchannel("A"))
    return sal


viga = abre("viga").crop((0, 0, 2880, 171))
mesa = abre("mesa")
for nivel, t in {"a1": (72, 0.72, 0.85), "a2": None, "b1": (141, 0.75, 0.95), "b2": (243, 0.85, 0.95)}.items():
    v, s = (viga, mesa) if t is None else (tine(viga, *t), tine(mesa, *t))
    guarda(v.crop((0, 0, 2856, 171)).resize((2142, 128), Image.LANCZOS), f"{nivel}/viga", 62)
    guarda(v.crop((0, 0, 986, 171)), f"{nivel}/viga-movil", 55)
    guarda(s.resize((1440, 230), Image.LANCZOS), f"{nivel}/mesa", 60)

f = abre("fondo").convert("RGB")
guarda(f.resize((1920, round(1920 * f.height / f.width)), Image.LANCZOS), "a2/fondo", 60)
