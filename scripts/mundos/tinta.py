#!/usr/bin/env python3
"""Versión en tinta china (水墨) de los mundos de la Ruta: el territorio que el alumno aún no ha recorrido.
Parte de los planos ya pintados (public/theme/ruta/mundo/*, src/components/ruta/mundos.json) y deja dos láminas por
nivel: tinta-<nivel>-fondo.webp (opaca) y tinta-<nivel>-cerca.webp (con alfa). Los rojos quedan en cinabrio (朱砂).
Uso: python3 scripts/mundos/tinta.py            (necesita Pillow y numpy)
"""
import json, pathlib
import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]
MUNDO = RAIZ / "public/theme/ruta/mundo"
W, H = 1100, 1540
PAPEL, TINTA, CINABRIO = np.array([246, 231, 199.0]), np.array([52, 36, 30.0]), np.array([190, 46, 30.0])
azar = np.random.default_rng(8)


def caja(a, n, eje):
    m = np.pad(a, [(n + 1, n) if e == eje else (0, 0) for e in (0, 1)], mode="edge").cumsum(axis=eje)
    k = 2 * n + 1
    return (np.take(m, range(k, m.shape[eje]), axis=eje) - np.take(m, range(0, m.shape[eje] - k), axis=eje)) / k


def suave(a, r):
    """Desenfoque ~gaussiano: tres pasadas de caja (mezcladas para radios menores de un píxel)."""
    n = max(1, round(r))
    b = np.asarray(a, dtype=float)
    for _ in range(3):
        b = caja(caja(b, n, 0), n, 1)
    return b if r >= 1.5 else a * (1 - r / 1.8) + b * (r / 1.8)


def ruido(r):
    n = suave(azar.standard_normal((H, W)), r)
    return n / (np.abs(n).max() + 1e-6)


GRANO, AGUA = ruido(1.1), ruido(26) * 0.6 + ruido(70) * 0.4
TEMBLOR = ruido(5) * 0.6 + ruido(14) * 0.4  # el borde de cada aguada no es limpio


def lienzo(capa):
    im = Image.open(MUNDO / capa["src"]).convert("RGBA")
    w, h = round(capa["w"] * W / 100), round(capa["h"] * H / 100)
    hoja = Image.new("RGBA", (W, H))
    hoja.paste(im.resize((w, h), Image.LANCZOS), (round(capa["x"] * W / 100), round(capa["y"] * H / 100)))
    return np.asarray(hoja, dtype=float)


def entintar(rgba, lejania, cielo=False):
    rgb, a = rgba[..., :3], rgba[..., 3] / 255
    lum = rgb @ np.array([0.3, 0.59, 0.11]) / 255
    if cielo:  # solo aguadas muy tenues sobre el papel
        v = np.clip((suave(lum, 60) - suave(lum, 6)) * 2.2, 0, 1) * 0.35 + np.clip(AGUA, 0, 1) * 0.16
        return PAPEL * (1 - v[..., None]) + TINTA * v[..., None], a
    visto = lum[a > 0.5]
    lo, hi = np.percentile(visto, [4, 92]) if visto.size else (0, 1)
    claro = np.clip((lum - lo) / (hi - lo + 1e-6), 0, 1)
    lleno = np.where(a > 0.05, claro, 0.75)
    # trazo: donde el dibujo es más oscuro que su entorno; aguada: tono general, que se desvanece hacia abajo (留白)
    trazo = np.clip((suave(lleno, 5) - suave(lleno, 0.7)) * 2.8, 0, 1)
    aguada = np.clip(1 - suave(lleno, 1.6), 0, 1) ** 1.35
    aguada = np.clip(aguada - 0.5 * suave(aguada, 34), 0, 1)  # las masas grandes (agua, orillas) quedan en aguada clara
    borde = np.clip((a - suave(a, 3)) * 2.2, 0, 1)
    # Pintada, no filtrada: cuatro aguadas superpuestas con el borde temblón y más cargado donde se seca el agua
    tono = np.clip(suave(aguada, 2.2) + TEMBLOR * 0.13, 0, 1)
    pintada = np.zeros_like(tono)
    for corte, carga in ((0.07, 0.13), (0.2, 0.17), (0.36, 0.2), (0.55, 0.24)):
        mancha = np.clip((tono - corte) * 26, 0, 1)
        orla = np.clip(mancha - suave(mancha, 3.2), 0, 1)
        pintada += carga * mancha * (0.82 + 0.5 * AGUA) + orla * 0.2
    seco = np.clip(0.72 + GRANO * 1.1 + AGUA * 0.5, 0.15, 1)  # pincel seco: el trazo se rompe
    v = pintada + np.clip(trazo * 1.15, 0, 1) * 0.72 * seco + borde * 0.55 * seco
    v = np.clip(np.minimum(v, 0.86) * (1 + AGUA * 0.7 + GRANO * 0.12), 0, 1) * (1 - 0.72 * lejania)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rojo = suave(np.clip((r - np.maximum(g, b) * 1.45) / 70, 0, 1) * (r > 85), 0.9) * (1 - lejania * 0.6) * np.clip(0.66 + AGUA * 0.75 + GRANO * 0.22, 0.25, 0.92)
    # Bermellón solo como acento: los muros y tejados grandes quedan en tinta
    rojo = rojo * np.clip(1.25 - suave(rojo, 16) * 4.2, 0, 1)
    color = PAPEL * (1 - v[..., None]) + TINTA * v[..., None]
    sello = CINABRIO * (1 - 0.45 * v[..., None])
    return color * (1 - rojo[..., None]) + sello * rojo[..., None], a


def lamina(capas):
    rgb, alfa = np.zeros((H, W, 3)), np.zeros((H, W))
    for capa in capas:
        z = capa["z"]
        c, a = entintar(lienzo(capa), float(np.clip(1 - z / 0.62, 0, 1)), capa["id"] == "cielo")
        n = a + alfa * (1 - a)
        rgb = np.where(n[..., None] > 0, (c * a[..., None] + rgb * (alfa * (1 - a))[..., None]) / np.maximum(n, 1e-6)[..., None], c)
        alfa = n
        if z > 0.05:  # bruma de papel al pie de cada plano
            filas = np.where((a > 0.3).any(axis=1))[0]
            if len(filas):
                y = np.arange(H)[:, None]
                pie = np.clip((y - (filas[0] + (filas[-1] - filas[0]) * 0.62)) / 210, 0, 1) * 0.42 * np.clip(0.75 + AGUA, 0, 1)
                rgb = rgb * (1 - pie[..., None]) + PAPEL * pie[..., None]
    return rgb, alfa


for nivel, mundo in json.loads((RAIZ / "src/components/ruta/mundos.json").read_text()).items():
    fondo = [c for c in mundo["capas"] if c["z"] < 0.55]
    cerca = [c for c in mundo["capas"] if c["z"] >= 0.55 and c["id"] != "marco"]
    rgb, _ = lamina(fondo)
    # Sol de bermellón en el cielo y fibras del papel de arroz
    yy, xx = np.mgrid[0:H, 0:W]
    sol = np.clip(74 + TEMBLOR * 5 - np.hypot(xx - W * mundo["luz"]["x"] / 100, yy - max(150, H * mundo["luz"]["y"] / 100)), 0, 1) * np.clip(0.74 + AGUA * 0.5 + GRANO * 0.35, 0.3, 0.95)
    claro_cielo = np.clip((rgb.mean(axis=2) - 176) / 40, 0, 1)
    rgb = rgb * (1 - (sol * claro_cielo)[..., None]) + CINABRIO * (sol * claro_cielo)[..., None]
    rgb = rgb * (1 - np.clip(GRANO, 0, 1) * 0.05)[..., None]
    Image.fromarray(rgb.clip(0, 255).astype("uint8")).save(MUNDO / f"tinta-{nivel}-fondo.webp", quality=74, method=6)
    rgb, a = lamina(cerca)
    Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype("uint8")).save(MUNDO / f"tinta-{nivel}-cerca.webp", quality=72, method=6, alpha_quality=80)
    print(nivel, *(round((MUNDO / f"tinta-{nivel}-{p}.webp").stat().st_size / 1024) for p in ("fondo", "cerca")), "KB")


# Miniaturas para «tu mapa en color» (panel y hoja del día): la misma vista en tinta y en color, 720 × 260
def mini(planos):
    hoja = Image.new("RGBA", (W, H))
    for im in planos:
        hoja.alpha_composite(im)
    return hoja.convert("RGB").crop((0, 560, W, 957)).resize((720, 260), Image.LANCZOS)


for nivel, mundo in json.loads((RAIZ / "src/components/ruta/mundos.json").read_text()).items():
    color = [Image.fromarray(lienzo(c).astype("uint8"), "RGBA") for c in mundo["capas"] if c["id"] != "marco"]
    mini(color).save(MUNDO / f"mini-{nivel}-color.webp", quality=76, method=6)
    tinta = [Image.open(MUNDO / f"tinta-{nivel}-{p}.webp").convert("RGBA") for p in ("fondo", "cerca")]
    mini(tinta).save(MUNDO / f"mini-{nivel}-tinta.webp", quality=72, method=6)

# Frente del pincel: brochazo seco que separa el color de la tinta, con cerdas sueltas por abajo, salpicaduras y un hilo
# de oro. Se pinta a 2× y se reduce a 2400 × 312 (en pantalla mide 1800 de ancho): el hilo sale limpio
azar = np.random.default_rng(21)
E, FW, FH = 2, 2000, 260
AN, AL = FW * E, FH * E
x, y = np.arange(AN) / E, (np.arange(AL) / E)[:, None]
onda = 17 * np.sin(x * 2 * np.pi * 2 / FW) + 9 * np.sin(x * 2 * np.pi * 5 / FW + 1)  # periodo exacto: se repite sin costura


def carga_de(ventana):  # carga de tinta que va y viene a lo largo del trazo, también periódica
    v = np.convolve(np.tile(azar.random(AN), 3), np.ones(ventana * E) / (ventana * E), "same")
    return np.convolve(v, np.ones(80 * E) / (80 * E), "same")[AN:2 * AN]


tinta_a, oro_a = np.zeros((AL, AN)), np.zeros((AL, AN))


def cerda(centro, grosor, contraste, base, fuerza):
    c = carga_de(160)
    c = np.clip((c - 0.5) / c.std() * contraste + base, 0, 1)
    np.maximum(tinta_a, np.clip((grosor + 0.5 - np.abs(y - centro)) * E, 0, 1) * c * fuerza, out=tinta_a)


def vaiven():
    return 7 * np.sin(x * 2 * np.pi * azar.integers(2, 9) / FW + azar.uniform(0, 6))


for k in range(70):
    cerda(112 + onda + azar.normal(0, 21) + vaiven(), azar.uniform(0.8, 4.4), azar.uniform(0.35, 0.8), azar.uniform(0.6, 1.1), azar.uniform(0.8, 1))
for k in range(46):  # borde de abajo deshilachado: cerdas finas, secas y cada vez más sueltas
    baja = azar.exponential(24)
    cerda(146 + onda + baja + vaiven(), azar.uniform(0.4, 1.8), 0.55, 0.42 - baja / 160, azar.uniform(0.5, 0.95))
for _ in range(70):  # salpicaduras
    cx, cy, r = azar.uniform(20, FW - 20), 118 + azar.normal(0, 46), azar.exponential(2.1) + 0.8
    d = np.hypot(x - cx, (y - cy) * azar.uniform(0.8, 1.3))
    np.maximum(tinta_a, np.clip((r - d) * E + 0.5, 0, 1) * 0.9, out=tinta_a)
filo = 84 + onda * 1.05
c = carga_de(60)
oro_a = np.clip((1.9 - np.abs(y - filo)) * E, 0, 1) * np.clip((c - 0.5) / c.std() * 0.6 + 0.95, 0, 1)
aguada = np.exp(-(((y - (124 + onda)) / 34.0) ** 2)) * 0.34
alfa = np.clip(np.maximum(np.maximum(tinta_a, aguada), oro_a), 0, 1) * np.clip(np.minimum(y, FH - 1 - y) / 24, 0, 1)
rgb = TINTA + (np.array([255, 208, 96.0]) - TINTA) * oro_a[..., None]
frente = Image.fromarray(np.dstack([rgb, alfa * 255]).clip(0, 255).astype("uint8")).resize((2400, 312), Image.LANCZOS)
frente.save(MUNDO / "tinta-frente.webp", quality=60, method=6, alpha_quality=50)
