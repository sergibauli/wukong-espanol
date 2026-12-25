"""Fichas del Viaje del Rey Mono: los personajes de los diálogos (public/dialogo), recortados a 640 px de alto.
La ficha de oro es el Rey Mono (public/mono) y la de jade, Yumimi, personaje original del dueño de la app (public/juegos/viaje/ficha-jade.webp).
python scripts/juegos-arte/caminantes.py"""
import pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2] / "public"
for color, pj in {"laca": "senor", "lapis": "senora"}.items():
    im = Image.open(R / f"dialogo/pj-{pj}.webp").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 120 else 0).getbbox())
    im = im.resize((round(im.width * 640 / im.height), 640), Image.LANCZOS)
    im.save(R / f"juegos/viaje/ficha-{color}.webp", quality=88, method=6)
    print(color, im.size)
