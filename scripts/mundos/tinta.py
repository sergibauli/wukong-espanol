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
PAPEL, TINTA, CINABRIO = np.array([243, 233, 212.0]), np.array([38, 33, 36.0]), np.array([176, 42, 34.0])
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
    v = aguada * 0.62 + trazo * 0.75 + borde * 0.5
    v = np.clip(np.minimum(v, 0.86) * (1 + AGUA * 0.7 + GRANO * 0.12), 0, 1) * (1 - 0.72 * lejania)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rojo = suave(np.clip((r - np.maximum(g, b) * 1.45) / 70, 0, 1) * (r > 85), 0.9) * (1 - lejania * 0.6) * np.clip(0.66 + AGUA * 0.75 + GRANO * 0.22, 0.25, 0.92)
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

# Frente del pincel: brochazo seco que separa el color de la tinta, con salpicaduras y un hilo de oro (2000 × 260, alfa)
azar = np.random.default_rng(21)
FW, FH = 2000, 260
x = np.arange(FW)
onda = 17 * np.sin(x / 210) + 9 * np.sin(x / 83 + 1)
y = np.arange(FH)[:, None]
tinta_a, oro_a = np.zeros((FH, FW)), np.zeros((FH, FW))
for k in range(74):  # cerdas: cada una con su altura, grosor, carga de tinta y saltos en seco
    centro = 118 + onda + azar.normal(0, 25) + 7 * np.sin(x / azar.uniform(60, 240) + azar.uniform(0, 6))
    grosor = azar.uniform(0.8, 4.6)
    carga = np.convolve(azar.random(FW + 160), np.ones(161) / 161, "valid")[:FW]
    carga = np.convolve(np.pad(carga, 40, "edge"), np.ones(81) / 81, "valid")
    carga = np.clip((carga - 0.5) * azar.uniform(14, 30) + azar.uniform(0.25, 0.75), 0, 1)
    tinta_a = np.maximum(tinta_a, np.clip(grosor + 0.7 - np.abs(y - centro), 0, 1) * carga * azar.uniform(0.55, 1))
for _ in range(210):  # salpicaduras
    cx, cy, r = azar.uniform(0, FW), 118 + azar.normal(0, 52), azar.exponential(2.1) + 0.8
    d = np.hypot(x - cx, (y - cy) * azar.uniform(0.8, 1.3))
    tinta_a = np.maximum(tinta_a, np.clip(r + 0.6 - d, 0, 1) * 0.9)
filo = 90 + onda * 1.05
oro_a = np.clip(2.6 - np.abs(y - filo), 0, 1) * np.clip(np.convolve(azar.random(FW + 60), np.ones(61) / 61, "valid")[:FW] * 8 - 3.2, 0, 1)
aguada = np.exp(-(((y - (128 + onda)) / 34.0) ** 2)) * 0.34
alfa = np.clip(np.maximum(np.maximum(tinta_a, aguada), oro_a), 0, 1) * np.clip(np.minimum(y, FH - 1 - y) / 24, 0, 1)
rgb = np.where(oro_a[..., None] > 0.25, np.array([255, 208, 96.0]), TINTA)
Image.fromarray(np.dstack([np.broadcast_to(rgb, (FH, FW, 3)), alfa * 255]).clip(0, 255).astype("uint8")).save(MUNDO / "tinta-frente.webp", quality=80, method=6, alpha_quality=85)
