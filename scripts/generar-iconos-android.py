#!/usr/bin/env python3
"""Icono adaptable, icono de notificación y pantalla de bienvenida de la app Android con la cara del Rey Mono.

Uso: python3 scripts/generar-iconos-android.py   (necesita Pillow; reescribe los PNG de android/app/src/main/res)

- mipmap-*/ic_launcher_foreground.png  capa delantera del icono adaptable (108 dp, cara en la zona segura de 66 dp)
- mipmap-*/ic_launcher_monochrome.png  capa monocroma (iconos con tema de Android 13+)
- mipmap-*/ic_launcher(.png|_round.png) iconos clásicos para Android < 8
- drawable-*/ic_stat_wukong.png        icono blanco de las notificaciones (recordatorio de estudio)
- drawable-*/splash_icon.png           icono de la bienvenida de Android 12+ (SplashScreen API, 288 dp)
- drawable(-port|-land)-*/splash.png   bienvenida clásica (fondo #8f0c21 con el Rey Mono)
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
FUENTE = RAIZ / "promo-douyin/film/recursos/mono-grande.png"  # 541×626, fondo transparente
RES = RAIZ / "android/app/src/main/res"
ROJO = (0x8F, 0x0C, 0x21, 255)
DENSIDADES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def cabeza():
    """Recorta la cabeza (sin el bastón ni la mano) con una máscara elíptica suave."""
    im = Image.open(FUENTE).convert("RGBA")
    caja = (92, 0, 506, 286)
    im = im.crop(caja)
    mascara = Image.new("L", im.size, 0)
    ImageDraw.Draw(mascara).ellipse((14, -40, im.width - 2, im.height - 4), fill=255)
    mascara = mascara.filter(ImageFilter.GaussianBlur(4))
    im.putalpha(ImageChops.multiply(im.split()[3], mascara))
    return im.crop(im.getbbox())


def encajar(img, lado, fraccion, fondo=(0, 0, 0, 0), centro_y=0.5):
    """Lienzo cuadrado de `lado` px con img escalada a `fraccion` del lado (lado mayor)."""
    lienzo = Image.new("RGBA", (lado, lado), fondo)
    escala = lado * fraccion / max(img.size)
    pieza = img.resize((max(1, round(img.width * escala)), max(1, round(img.height * escala))), Image.LANCZOS)
    x = (lado - pieza.width) // 2
    y = round(lado * centro_y - pieza.height / 2)
    lienzo.alpha_composite(pieza, (x, y))
    return lienzo


def monocroma(img):
    """Silueta blanca con los rasgos (ojos, boca, contornos oscuros) vaciados: se lee como una cara."""
    gris = img.convert("L")
    claro = gris.point(lambda v: 255 if v > 92 else 0)
    alfa = ImageChops.multiply(img.split()[3].point(lambda v: 255 if v > 128 else 0), claro)
    alfa = alfa.filter(ImageFilter.MedianFilter(3))
    blanco = Image.new("RGBA", img.size, (255, 255, 255, 0))
    blanco.putalpha(alfa)
    return blanco


def guardar(img, ruta):
    ruta.parent.mkdir(parents=True, exist_ok=True)
    img.save(ruta, optimize=True)


def main():
    cara = cabeza()
    mono = monocroma(cara)
    for nombre, f in DENSIDADES.items():
        lado = round(108 * f)
        # Zona segura: círculo de 66 dp → la cara ocupa ~60 % del lienzo de 108 dp
        guardar(encajar(cara, lado, 0.62), RES / f"mipmap-{nombre}/ic_launcher_foreground.png")
        guardar(encajar(mono, lado, 0.58), RES / f"mipmap-{nombre}/ic_launcher_monochrome.png")
        # Iconos clásicos (48 dp): cuadrado redondeado y círculo rojos con la cara
        lado = round(48 * f)
        base = encajar(cara, lado, 0.80, centro_y=0.52)
        cuadro = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
        ImageDraw.Draw(cuadro).rounded_rectangle((0, 0, lado - 1, lado - 1), radius=round(lado * 0.2), fill=ROJO)
        cuadro.alpha_composite(base)
        guardar(cuadro, RES / f"mipmap-{nombre}/ic_launcher.png")
        circulo = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
        ImageDraw.Draw(circulo).ellipse((0, 0, lado - 1, lado - 1), fill=ROJO)
        circulo.alpha_composite(encajar(cara, lado, 0.74, centro_y=0.52))
        guardar(circulo, RES / f"mipmap-{nombre}/ic_launcher_round.png")
        # Notificaciones: 24 dp, blanco sobre transparente
        guardar(encajar(mono, round(24 * f), 0.96), RES / f"drawable-{nombre}/ic_stat_wukong.png")
        # Android 12+: 288 dp de lienzo, se ve un círculo de 192 dp (2/3) → la cara al 58 %
        if f <= 3:  # xxxhdpi usa el de xxhdpi (la fuente no da para 1152 px)
            guardar(encajar(cara, round(288 * f), 0.58), RES / f"drawable-{nombre}/splash_icon.png")
        # Bienvenida clásica (Android < 12 y respaldo): 320×480 dp en vertical y al revés en horizontal
        for orient, (w, h) in {"port": (320, 480), "land": (480, 320)}.items():
            W, H = round(w * f), round(h * f)
            fondo = Image.new("RGBA", (W, H), ROJO)
            lado = round(min(W, H) * 0.55)
            pieza = encajar(cara, lado, 1.0)
            fondo.alpha_composite(pieza, ((W - lado) // 2, (H - lado) // 2))
            guardar(fondo.convert("RGB"), RES / f"drawable-{orient}-{nombre}/splash.png")
    fondo = Image.new("RGBA", (480, 800), ROJO)
    pieza = encajar(cara, 260, 1.0)
    fondo.alpha_composite(pieza, ((480 - 260) // 2, (800 - 260) // 2))
    guardar(fondo.convert("RGB"), RES / "drawable/splash.png")
    print("Iconos y bienvenida generados en", RES)


if __name__ == "__main__":
    main()
