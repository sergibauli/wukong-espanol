"""Fichas del Viaje del Rey Mono: los personajes de los diálogos (public/dialogo), recortados a 640 px de alto.
El chico cambia la túnica naranja por la de jade, que es el color de su ficha.  python scripts/juegos-arte/caminantes.py"""
import colorsys, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2] / "public"
for color, pj in {"jade": "chico", "oro": "maestro", "laca": "senor", "lapis": "senora"}.items():
    im = Image.open(R / f"dialogo/pj-{pj}.webp").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 120 else 0).getbbox())
    im = im.resize((round(im.width * 640 / im.height), 640), Image.LANCZOS)
    if color == "jade":
        W, H = im.size; px = im.load()
        for y in range(int(H * .19), int(H * .9)):  # de la cara y el pelo no se toca nada
            for x in range(W):
                r, g, b, a = px[x, y]
                if not a or (.2 < x / W < .475 and .52 < y / H < .628): continue  # el zurrón sigue marrón
                h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                k = min(1, max(0, (s - .6) / .06)) * (1 if h < .125 or h > .97 else 0) * min(1, max(0, (v - .25) / .1))
                if k:
                    q = colorsys.hsv_to_rgb(.42, s * .84, v * .72)
                    px[x, y] = tuple(round(c * (1 - k) + d * 255 * k) for c, d in zip((r, g, b), q)) + (a,)
    im.save(R / f"juegos/viaje/ficha-{color}.webp", quality=88, method=6)
    print(color, im.size)
