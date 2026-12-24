# Paisajes de la mesa de modelos (#/oficial/:level), sacados de los fondos de la sala: python3 scripts/sala-arte/paisajes.py
# Salen <nivel>/paisaje.webp y, donde hay agua, <nivel>/agua.webp: solo el agua, con el borde difuminado, para que ondee encima.
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

SALA = Path(__file__).resolve().parents[2] / "public/theme/sala"
W = 1440
CORTE = {"a1": (0, 1), "a2": (0, .745), "b1": (0, 1), "b2": (.02, 1)}  # del alto original
LUZ = {"a2": (1.28, 1.1)}  # brillo y color: el del A2 es muy oscuro porque lleva la mesa delante
# Contornos en tanto por uno del original: dónde hay agua y qué se queda quieto (barca, rocas)
AGUA = {
    "b1": ([[(0, .635), (1, .635), (1, 1), (0, 1)]], [[(.585, .60), (.90, .60), (.90, .80), (.62, .80)], [(.82, .55), (1, .5), (1, 1), (.82, 1), (.84, .84)], [(0, .75), (.12, .75), (.18, 1), (0, 1)]]),
    "a2": ([[(.21, .565), (.80, .565), (.80, .665), (.21, .665)]], [[(.53, .52), (.77, .52), (.77, .655), (.56, .655)]]),
    "a1": ([[(.60, .84), (.80, .70), (.92, .74), (.93, 1), (.62, 1)]], [[(.66, .60), (.79, .60), (.79, .93), (.70, .93)], [(.80, .70), (.91, .70), (.91, .88), (.82, .88)]]),
}
for n, (a, b) in CORTE.items():
    im = Image.open(SALA / n / "fondo.webp").convert("RGB")
    w, h = im.size
    caja = (0, round(h * a), w, round(h * b))
    H = round(W * (caja[3] - caja[1]) / w)
    if n in LUZ:
        im = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(LUZ[n][0])).enhance(LUZ[n][1])
    final = im.crop(caja).resize((W, H), Image.LANCZOS)
    final.save(SALA / n / "paisaje.webp", quality=76, method=6)
    if n in AGUA:
        m = Image.new("L", (w, h), 0)
        d = ImageDraw.Draw(m)
        for tono, zonas in zip((255, 0), AGUA[n]):
            for z in zonas:
                d.polygon([(x * w, y * h) for x, y in z], fill=tono)
        m = m.filter(ImageFilter.GaussianBlur(w * .008)).crop(caja).resize((W, H))
        agua = final.copy()
        agua.putalpha(m)
        agua.resize((960, round(960 * H / W)), Image.LANCZOS).save(SALA / n / "agua.webp", quality=70, method=6)

# Lo que se ve tras las cuatro puertas (tres/biombo.js): los cuatro mundos en un solo fichero, A1 A2 / B1 B2
VENTANA = {"a1": ("fondo", .40, .06, .86), "a2": ("fondo-movil", 0, .09, 1), "b1": ("fondo", .475, .10, .93), "b2": ("fondo-movil", .02, .30, .98)}  # x0, y0, x1
PW, PH = 640, 754
hoja = Image.new("RGB", (PW * 2, PH * 2))
for i, (n, (f, x0, y0, x1)) in enumerate(VENTANA.items()):
    im = Image.open(SALA / n / f"{f}.webp").convert("RGB")
    w, h = im.size
    an = (x1 - x0) * w
    alto = an * PH / PW
    y = min(y0 * h, h - alto)
    hoja.paste(im.crop((round(x0 * w), round(y), round(x1 * w), round(y + alto))).resize((PW, PH), Image.LANCZOS), (i % 2 * PW, i // 2 * PH))
hoja.save(SALA / "comun/puertas.webp", quality=74, method=6)
