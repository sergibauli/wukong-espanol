#!/usr/bin/env python3
"""Árbol de cada clase en la Ruta: rama desnuda mientras no se hace la clase y en flor al completarla.
Cuatro especies: ciruelo de invierno (A1), granado (A2), melocotonero (B1) y flamboyán (B2).
Deja en public/theme/ruta/arboles/ <nivel>-rama.webp y <nivel>-flor{1,2,3}.webp (tres floradas que brotan por turnos).
Uso: python3 scripts/mundos/arboles.py            (necesita Pillow y numpy)
"""
import math, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SALIDA = pathlib.Path(__file__).resolve().parents[2] / "public/theme/ruta/arboles"
SALIDA.mkdir(parents=True, exist_ok=True)
W, H, E = 420, 440, 3  # E = sobremuestreo
ESPECIES = {
    "A1": dict(semilla=5, corteza=(74, 47, 42), luz=(176, 128, 100), flor=[(255, 226, 232), (246, 150, 176), (214, 62, 104)], centro=(250, 206, 92), hoja=None, abre=0.52),
    "A2": dict(alto=94, ladeo=-0.02, semilla=11, corteza=(98, 58, 34), luz=(206, 146, 92), flor=[(255, 196, 120), (244, 112, 52), (206, 48, 28)], centro=(255, 226, 120), hoja=(110, 140, 60), abre=0.6),
    "B1": dict(semilla=23, corteza=(58, 44, 52), luz=(150, 126, 138), flor=[(255, 240, 244), (252, 184, 204), (232, 112, 152)], centro=(255, 214, 120), hoja=(126, 168, 112), abre=0.56),
    "B2": dict(alto=92, ladeo=0.0, semilla=37, corteza=(66, 52, 40), luz=(164, 140, 104), flor=[(255, 190, 110), (246, 96, 44), (196, 32, 36)], centro=(255, 220, 96), hoja=(70, 128, 70), abre=0.64),
}


def mezcla(a, b, t):
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))


for nivel, p in ESPECIES.items():
    azar = np.random.default_rng(p["semilla"])
    rama = Image.new("RGBA", (W * E, H * E))
    d = ImageDraw.Draw(rama)
    yemas = []

    def crecer(x, y, ang, grosor, largo, nivel_r):
        pasos = max(6, int(largo / 5))
        for i in range(pasos):
            ang += azar.normal(0, 0.075) + (0.012 if nivel_r else 0) * math.copysign(1, math.cos(ang))
            nx, ny = x + math.cos(ang) * largo / pasos, y - math.sin(ang) * largo / pasos
            g = grosor * (1 - 0.45 * i / pasos)
            for k, (corr, tono) in enumerate([(0, 0), (-0.22, 0.45), (-0.36, 0.9)]):  # sombra, medio tono y filo de luz
                r = g * [1, 0.62, 0.22][k] / 2
                cx, cy = nx + corr * g, ny + corr * g * 0.5
                d.ellipse([(cx - r) * E, (cy - r) * E, (cx + r) * E, (cy + r) * E], fill=mezcla(p["corteza"], p["luz"], tono) + (255,))
            if nivel_r == 0 and i % 5 == 2:  # nudos del tronco viejo
                d.arc([(nx - g * 0.35) * E, (ny - g * 0.3) * E, (nx + g * 0.35) * E, (ny + g * 0.3) * E], 200, 350, fill=mezcla(p["corteza"], (10, 6, 6), 0.4) + (255,), width=E)
            if nivel_r >= 2 and azar.random() < 0.5:
                yemas.append((nx + azar.normal(0, 7), ny + azar.normal(0, 7)))
            x, y = nx, ny
        if nivel_r < 4:
            n = 3 if nivel_r < 2 else 2
            for k in range(n):
                giro = p["abre"] * (k - (n - 1) / 2) * 1.5 + azar.normal(0, 0.16)
                crecer(x, y, ang + giro, grosor * 0.6, largo * azar.uniform(0.62, 0.82), nivel_r + 1)

    crecer(W / 2, H - 14, math.pi / 2 + p.get("ladeo", 0.1), 25, p.get("alto", 112), 0)
    for raiz in (-1, 1):  # raíces
        d.polygon([((W / 2 + raiz * 5) * E, (H - 44) * E), ((W / 2 + raiz * 34) * E, (H - 6) * E), ((W / 2 - raiz * 4) * E, (H - 8) * E)], fill=p["corteza"] + (255,))
    for (x, y) in yemas[::5]:  # yemas cerradas: el árbol sin florecer ya promete
        d.ellipse([(x - 2.2) * E, (y - 2.6) * E, (x + 2.2) * E, (y + 2.6) * E], fill=mezcla(p["flor"][2], p["corteza"], 0.35) + (255,))
    rama.resize((W, H), Image.LANCZOS).save(SALIDA / f"{nivel}-rama.webp", quality=82, method=6)

    orden = azar.permutation(len(yemas))
    peso = 0
    for tanda in range(3):
        capa = Image.new("RGBA", (W * E, H * E))
        q = ImageDraw.Draw(capa)
        suyas = [yemas[i] for i in orden[tanda::3]][:150]
        suyas.sort(key=lambda v: v[1])
        for x, y in suyas:  # masa en sombra detrás de las flores
            r = azar.uniform(9, 15)
            q.ellipse([(x - r) * E, (y - r * 0.8 + 3) * E, (x + r) * E, (y + r * 0.8 + 3) * E], fill=p["flor"][2] + (120,))
        capa = capa.filter(ImageFilter.GaussianBlur(3 * E))
        q = ImageDraw.Draw(capa)
        for x, y in suyas:
            if p["hoja"] and azar.random() < 0.4:
                a = azar.uniform(0, 6.3)
                q.polygon([(x * E, y * E), ((x + 12 * math.cos(a) + 4 * math.sin(a)) * E, (y + 12 * math.sin(a) - 4 * math.cos(a)) * E), ((x + 20 * math.cos(a)) * E, (y + 20 * math.sin(a)) * E), ((x + 12 * math.cos(a) - 4 * math.sin(a)) * E, (y + 12 * math.sin(a) + 4 * math.cos(a)) * E)], fill=p["hoja"] + (255,))
            r, giro = azar.uniform(5, 9.5), azar.uniform(0, 6.3)
            alto = max(0, min(1, 1 - (y - 40) / 260))  # arriba reciben más luz
            base = mezcla(p["flor"][1], p["flor"][0], alto * azar.uniform(0.4, 1))
            for capa_p, (escala, tono) in enumerate([(1, mezcla(base, p["flor"][2], 0.45)), (0.84, base)]):
                for k in range(5):
                    a = giro + k * math.tau / 5
                    cx, cy, s = x + math.cos(a) * r * 0.6, y + math.sin(a) * r * 0.5, r * 0.56 * escala
                    q.ellipse([(cx - s) * E, (cy - s) * E, (cx + s) * E, (cy + s) * E], fill=tono + (255,))
            s = r * 0.24
            q.ellipse([(x - s) * E, (y - s) * E, (x + s) * E, (y + s) * E], fill=p["centro"] + (255,))
        ruta = SALIDA / f"{nivel}-flor{tanda + 1}.webp"
        capa.resize((W, H), Image.LANCZOS).save(ruta, quality=80, method=6)
        peso += ruta.stat().st_size
    print(nivel, len(yemas), "yemas", round(peso / 1024), "KB")
