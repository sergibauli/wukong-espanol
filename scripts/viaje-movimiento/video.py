"""Convierte un vídeo de Doubao (personaje sobre fondo liso verde o azul, cámara quieta) en una hoja de fotogramas del Viaje, con el fondo quitado.
  python3 video.py andar  VIDEO QUIEN [--salida CARPETA]                      → <quien>-anda.webp: busca solo un ciclo de pasos y sustituye al de andares.py
  python3 video.py ataque VIDEO QUIEN [--de s] [--a s] [--n 24] [--salida C]  → <quien>-v-<acción>.webp + .json (columnas, filas, suelo, escala): para el duelo
QUIEN: yumimi, mono, luz, hoja, nube. La acción puede ser cualquiera (ataque, defensa, golpe, victoria). Sin --salida, las escribe en la web. Necesita numpy, opencv y pillow."""
import argparse, json, pathlib, numpy as np, cv2
from PIL import Image
from andares import AQUI, AIRE, N, hoja
PIES = {"yumimi": .487, "mono": .484, "luz": .433, "hoja": .606, "nube": .552} # como en mono.js

def lee(ruta, de=0, a=None):
    v = cv2.VideoCapture(str(ruta)); fps = v.get(cv2.CAP_PROP_FPS) or 24; fotos = []; i = 0
    while True:
        ok, f = v.read()
        if not ok: break
        if i / fps >= de and (a is None or i / fps <= a): fotos.append(f[..., ::-1].astype(np.float32) / 255)
        i += 1
    if len(fotos) < 8: raise SystemExit("El vídeo no se abre o es demasiado corto")
    return fotos, fps

def fondo(f):
    h, w = f.shape[:2]; k = max(4, h // 30); c = np.concatenate([f[:k].reshape(-1, 3), f[:, :k].reshape(-1, 3), f[:, -k:].reshape(-1, 3)]); m = np.median(c, 0)
    if np.abs(c - m).mean() > .07: print("AVISO: el fondo no es liso; el recorte puede salir sucio")
    o = np.sort(m)
    if o[2] - o[1] < .15: raise SystemExit("El fondo no es ni verde ni azul: repite el vídeo con el fondo de la imagen de partida")
    return m

def recorta(f, c):
    """RGBA premultiplicado. El canal del fondo que le sobra a cada píxel dice cuánto fondo hay en él; ese sobrante se quita también del color (sin reflejo verde en el pelo)."""
    k = int(np.argmax(c)); otros = [i for i in range(3) if i != k]; sobra = f[..., k] - f[..., otros].max(-1); total = c[k] - c[otros].max()
    a = 1 - np.clip((sobra / total - .07) / .80, 0, 1); rgb = f - (1 - a)[..., None] * c; rgb[..., k] = np.minimum(rgb[..., k], rgb[..., otros].max(-1) + .02 * a)
    n, et, st, _ = cv2.connectedComponentsWithStats(np.uint8(a > .35)); lim = .004 * st[1:, 4].max() if n > 1 else 0 # fuera motas sueltas
    for i in range(1, n):
        if st[i, 4] < lim: a[cv2.dilate(np.uint8(et == i), np.ones((5, 5))) > 0] = 0
    return np.dstack([np.clip(rgb, 0, 1) * (a > 0)[..., None], a]).clip(0, 1).astype(np.float32)

def caja(a): y, x = np.nonzero(a > .5); return x.min(), y.min(), x.max() + 1, y.max() + 1

def ciclo(fotos, fps):
    """Dos pasos completos que empalman: el tramo de 0,4 a 2,2 s cuyo final más se parece a su principio (y que se mueve por medio)."""
    m = np.stack([cv2.resize(f[..., 3] + f[..., :3].mean(-1), (96, 54), interpolation=cv2.INTER_AREA) for f in fotos]); L = len(m); D = np.array([[np.abs(m[i] - m[j]).mean() for j in range(L)] for i in range(L)]); mejor = None
    for p in range(max(6, int(.4 * fps)), min(L - 3, int(2.2 * fps)) + 1):
        for i in range(0, L - p - 2):
            d = np.mean([D[i + k, i + k + p] for k in range(3)]); mueve = D[i, i:i + p].max(); nota = d / max(mueve, 1e-4) + .02 * p / fps
            if mejor is None or nota < mejor[0]: mejor = (nota, i, p)
    print(f"ciclo: desde {mejor[1] / fps:.2f} s, dura {mejor[2] / fps:.2f} s (error de empalme {mejor[0]:.2f}; por encima de 0,45 se notará un salto)"); return mejor[1], mejor[2]

def main():
    p = argparse.ArgumentParser(); p.add_argument("accion"); p.add_argument("video"); p.add_argument("quien", choices=PIES); p.add_argument("--de", type=float, default=0); p.add_argument("--a", type=float); p.add_argument("--n", type=int, default=24); p.add_argument("--salida", default=str(AQUI)); o = p.parse_args()
    sal = pathlib.Path(o.salida); sal.mkdir(parents=True, exist_ok=True); fotos, fps = lee(o.video, o.de, o.a); c = fondo(fotos[0]); fotos = [recorta(f, c) for f in fotos]; cajas = np.array([caja(f[..., 3]) for f in fotos])
    if o.accion == "andar":
        i0, P = ciclo(fotos, fps); ids = [i0 + int(round(k * P / N)) for k in range(N)]; w0, h0 = Image.open(AQUI / f"{o.quien}-paso1.webp").size; m = int(h0 * AIRE); W, H = w0 + 2 * m, h0 + 2 * m
        alto = np.median(cajas[ids, 3] - cajas[ids, 1]); e = h0 / alto; suelo = np.percentile(cajas[ids, 3], 80); salen = []
        for i in ids: # centrado por la mitad de abajo (las caderas), y el suelo fijo
            x0, y0, x1, y1 = cajas[i]; b = fotos[i][int(y0 + .55 * (y1 - y0)):int(y0 + .8 * (y1 - y0)), :, 3]; cx = (b.sum(0) * np.arange(b.shape[1])).sum() / b.sum(); salen.append(cx)
        xs = np.polyval(np.polyfit(range(N), salen, 1), range(N)) # por si avanza en pantalla
        hoja([cv2.warpAffine(fotos[i], np.float32([[e, 0, PIES[o.quien] * W - e * x], [0, e, m + h0 - e * suelo]]), (W, H), flags=cv2.INTER_AREA) for i, x in zip(ids, xs)], sal / f"{o.quien}-anda.webp"); print("hecho:", sal / f"{o.quien}-anda.webp"); return
    ids = np.linspace(0, len(fotos) - 1, o.n).round().astype(int); x0, y0 = cajas[:, :2].min(0); x1, y1 = cajas[:, 2:].max(0); g = 6; H0, W0 = fotos[0].shape[:2]; x0, y0, x1, y1 = max(0, x0 - g), max(0, y0 - g), min(W0, x1 + g), min(H0, y1 + g)
    if x0 == 0 or y0 == 0 or x1 == W0: print("AVISO: el personaje toca el borde del vídeo")
    u = cajas[0, 3] - cajas[0, 1]; e = min(1, 360 / u); cw, ch = [int(round(v * e)) for v in (x1 - x0, y1 - y0)]; col = max(1, min(o.n, 4096 // cw)); fil = -(-o.n // col); lienzo = np.zeros((fil * ch, col * cw, 4), np.float32)
    for k, i in enumerate(ids): y, x = k // col * ch, k % col * cw; lienzo[y:y + ch, x:x + cw] = cv2.resize(fotos[i][y0:y1, x0:x1], (cw, ch), interpolation=cv2.INTER_AREA)
    a = lienzo[..., 3:]; rgb = np.where(a > .003, lienzo[..., :3] / np.maximum(a, .003), 0); n = sal / f"{o.quien}-v-{o.accion}"; Image.fromarray(np.uint8(np.dstack([rgb, a]).clip(0, 1) * 255 + .5)).save(f"{n}.webp", quality=86, method=4)
    json.dump(dict(n=o.n, col=col, fil=fil, ancho=cw, alto=ch, dura=round(len(fotos) / fps, 3), suelo=round(float((cajas[0, 3] - y0) * e / ch), 4), x=round(float(((cajas[0, 0] + cajas[0, 2]) / 2 - x0) * e / cw), 4), u=round(float(u * e), 1)), open(f"{n}.json", "w")); print(f"hecho: {n}.webp", lienzo.shape[1::-1])
if __name__ == "__main__": main()
