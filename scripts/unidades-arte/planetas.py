# Los cuatro planetas de las unidades, uno por nivel: cada unidad es un país rodeado de mar.
# Uso: python3 scripts/unidades-arte/planetas.py SALIDA A1 A2 B1 B2      (numpy, scipy y pillow)
#   SALIDA/A1.webp y A1-mini.webp  color y relieve · A1-costa.webp  distancia a la orilla · A1-paises.png  unidad de cada punto
#   SALIDA/A1.json  centro de cada país (publicar.py los junta en src/components/unidades/paises.js)
import json, sys, pathlib
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

SAL = pathlib.Path(sys.argv[1]); SAL.mkdir(parents=True, exist_ok=True)
RAIZ = pathlib.Path(__file__).resolve().parents[2]
W, H = 2048, 1024
cat = json.load(open(RAIZ / 'src/data/modulos/catalog.json'))
rad = np.radians
def vec(lon, lat):
    lon, lat = rad(np.asarray(lon, float)), rad(np.asarray(lat, float))
    return np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)], -1)
LON, LAT = np.meshgrid((np.arange(W) + .5) / W * 360 - 180, 90 - (np.arange(H) + .5) / H * 180)
P = vec(LON, LAT); area = np.cos(rad(LAT))
hexa = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2
def mezcla(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + b * t

MUNDOS = {  # suelo: base, claro, variante, roca · siembra: cantidad, radio en grados, colores, altura, forma
    'A1': dict(semilla=5, suelo=('#5fa52f', '#a9d94f', '#86c43c', '#8a7350'), monte=.0, siembra=[
        (900, 2.1, ['#3f8f2a', '#58ab34', '#77c043', '#2f7a2b'], 1.0, 2), (240, .8, ['#f7b9cb', '#ffe08a', '#ffffff'], .7, 2), (60, 1.6, ['#a8a18f', '#c2bba6'], .5, 2)]),
    'A2': dict(semilla=11, suelo=('#3a3f8f', '#5aa0a8', '#6a55b4', '#3f2a5c'), monte=.0, siembra=[
        (700, 2.0, ['#43309a', '#5a46b8', '#2c6488', '#7d4cc0'], 1.0, 2), (330, .9, ['#ffb648', '#ff7a3c', '#ffd98a'], .9, 2), (50, 1.6, ['#8a7bc4', '#6c5fa8'], .5, 2)]),
    'B1': dict(semilla=21, suelo=('#d3e0ef', '#ffffff', '#b9cde6', '#4a6a94'), monte=2.6, siembra=[
        (620, 1.9, ['#1f6b5a', '#2d8069', '#f2f8ff', '#ffffff', '#3b8d78'], 1.5, 1.1), (90, 1.5, ['#7f9cc0', '#9db5d2'], .6, 2)]),
    'B2': dict(semilla=34, suelo=('#dc9250', '#f8d59c', '#eeb06a', '#9b4a36'), monte=.0, siembra=[
        (800, 2.1, ['#e06a1f', '#f0962c', '#d8432a', '#f6bb45', '#4a934f'], 1.0, 2), (130, .9, ['#fff0dc', '#f2c14e'], .8, 2)]),
}

def camino(c, ini):  # recorrido corto que pasa por todos: las unidades seguidas son vecinas
    n = len(c); D = np.degrees(np.arccos(np.clip(c @ c.T, -1, 1))) ** 1.6; r = [ini]
    while len(r) < n: r.append(min((j for j in range(n) if j not in r), key=lambda j: D[r[-1], j]))
    largo = lambda q: D[q[:-1], q[1:]].sum()
    r = np.array(r); cambia = True
    while cambia:
        cambia = False
        for i in range(1, n - 1):
            for j in range(i + 1, n):
                q = np.concatenate([r[:i], r[i:j + 1][::-1], r[j + 1:]])
                if largo(q) < largo(r) - 1e-9: r = q; cambia = True
    return r

def mundo(lv):
    M = MUNDOS[lv]; rng = np.random.default_rng(M['semilla']); tabla = rng.random((32, 32, 32))
    def ruido(p):
        i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    r = r + (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2]) * tabla[(i[..., 0] + a) % 32, (i[..., 1] + b) % 32, (i[..., 2] + c) % 32]
        return r
    def fbm(esc, oct, des):
        r = t = 0; a = 1
        for o in range(oct): r = r + a * ruido(P * esc * 2 ** o + des + 7.3 * o); t += a; a *= .5
        return r / t * 2 - 1
    nums = [m['numero'] for m in cat if m['nivel'] == lv]; n = len(nums)
    # países: Voronoi relajado con dos casquetes en los polos que no son de nadie
    polos = np.array([[0, 1, 0], [0, -1, 0.]]); q = P[::4, ::4].reshape(-1, 3); w = area[::4, ::4].ravel()
    k = np.arange(n) + .5; y = (1 - 2 * k / n) * .86; g = k * 2.39996; c = np.stack([np.sin(g) * np.sqrt(1 - y * y), y, np.cos(g) * np.sqrt(1 - y * y)], -1)
    for _ in range(50):
        i = cKDTree(np.concatenate([c, polos])).query(q)[1]
        c = np.stack([np.bincount(i, w * q[:, e], n + 2)[:n] for e in range(3)], -1); c /= np.linalg.norm(c, axis=1, keepdims=True)
    orden = camino(c, int(np.argmax(c[:, 1] + .4 * c[:, 2]))); c = c[orden]
    todos = np.concatenate([c, polos]); ids = np.array(nums + [0, 0])
    d, i = cKDTree(todos).query(P, 2)
    front = np.degrees((d[..., 1] ** 2 - d[..., 0] ** 2) / (2 * np.linalg.norm(todos[i[..., 0]] - todos[i[..., 1]], axis=-1)))
    campo = front - 3.4 + 5.2 * fbm(3.2, 5, 11) + 1.2 * fbm(14, 3, 23); campo = np.maximum(campo, 9 - np.degrees(d[..., 0]))  # bajo el símbolo siempre hay tierra
    tierra = campo > 0; pais = ids[i[..., 0]].astype(np.uint8)  # también en el mar: así el canto lo da la costa, que es suave
    # orilla con decimales de píxel: dónde cruza el campo por cero
    pts = []
    for eje in (1, 0):
        o = np.roll(campo, -1, eje); s = (campo > 0) != (o > 0); 
        if eje == 0: s[-1] = False
        yy, xx = np.nonzero(s); f = campo[s] / (campo[s] - o[s])
        pts.append(vec((xx + .5 + (f if eje == 1 else 0)) / W * 360 - 180, 90 - (yy + .5 + (f if eje == 0 else 0)) / H * 180))
    costa = np.degrees(cKDTree(np.concatenate(pts)).query(P, workers=2)[0]) * np.where(tierra, 1, -1)
    # suelo y relieve
    r1 = fbm(5, 5, 71); a, b, var, roca = map(hexa, M['suelo']); tono = (.5 + .5 * np.sin(np.arange(n + 2) * 2.4))[i[..., 0]]
    col = mezcla(mezcla(a, b, .5 + r1 * 1.2), var, tono * .7)
    alto = (1.1 * np.clip(costa / 2.5, 0, 1) ** .5 + .5 * r1) * tierra
    if M['monte']: alto += np.clip(1 - np.abs(fbm(3.4, 5, 12.5)) * 3, 0, 1) ** 2 * M['monte'] * np.clip(costa / 5, 0, 1) * tierra
    centro = np.degrees(d[..., 0]); bosque = fbm(3, 3, 140)
    for j, (cuantos, radio, colores, h, forma) in enumerate(M['siembra']):
        m = tierra & (costa > radio * .9) & ((centro > 8.5) | (i[..., 0] >= n))
        if j == 0: m &= bosque > -.12
        ys, xs = np.nonzero(m); w2 = area[ys, xs]
        for s in rng.choice(len(ys), min(cuantos, len(ys)), replace=False, p=w2 / w2.sum()):
            y, x = ys[s], xs[s]; R = radio * rng.uniform(.65, 1.3); ry = R / 180 * H; rx = ry / max(.12, area[y, x])
            Y = np.arange(int(y - ry - 1), int(y + ry + 2)); Y = Y[(Y >= 0) & (Y < H)]; X = np.arange(int(x - rx - 1), int(x + rx + 2))
            yy, xx = np.meshgrid(Y, X, indexing='ij'); q = np.hypot((yy - y) / ry, (xx - x) / rx); xx %= W
            z = np.clip(1 - q ** forma, 0, 1) ** .55 * h * R + alto[y, x] * .6; g = (q < 1) & (z > alto[yy, xx] - .03)
            alto[yy[g], xx[g]] = np.maximum(alto[yy[g], xx[g]], z[g]); col[yy[g], xx[g]] = hexa(colores[rng.integers(len(colores))]) * rng.uniform(.85, 1.15)
    # luz del noroeste, sombra corta y oclusión: parece una maqueta de barro pintado
    z = alto * H / 180; gy, gx = np.gradient(gaussian_filter(z, .7)); gx = gx * area
    lam = (gx * .60 + gy * .60 + .72) / np.sqrt(1 + gx ** 2 + gy ** 2)
    ocl = np.clip((gaussian_filter(z, 9, mode=('nearest', 'wrap')) - z) / 7, 0, 1); somb = np.zeros((H, W))
    for s in range(2, 17, 2): somb = np.maximum(somb, np.roll(np.roll(z, s, 0), s, 1) - z - s * .8)
    luz = np.clip(.40 + .84 * lam, .22, 1.5) * (1 - .45 * ocl) * (1 - .34 * np.clip(somb / 3, 0, 1))
    canto = np.clip(1 - (costa - .35) / 1.1, 0, 1) * tierra
    col = mezcla(col, roca, .8 * canto) * luz[..., None]
    fuera = ~tierra & (costa > -4); col[~tierra] = roca * .8  # el mar de la orilla, del color de la roca: al ampliar no asoma una raya
    img = Image.fromarray((np.clip(col, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
    img.save(SAL / f'{lv}.webp', quality=84, method=4); img.resize((1024, 512), Image.LANCZOS).save(SAL / f'{lv}-mini.webp', quality=80, method=4)
    gris = Image.fromarray((np.clip(.5 + costa / 16, 0, 1) * 255).round().astype(np.uint8)); gris.save(SAL / f'{lv}-costa.webp', quality=95, method=4)
    Image.fromarray(pais[::2, ::2]).save(SAL / f'{lv}-paises.png', optimize=True)
    json.dump({num: [round(float(np.degrees(np.arctan2(v[0], v[2]))), 1), round(float(np.degrees(np.arcsin(v[1]))), 1)] for num, v in zip(nums, c)}, open(SAL / f'{lv}.json', 'w'))
for lv in sys.argv[2:]: mundo(lv); print(lv, [f'{f.name} {f.stat().st_size // 1024} KB' for f in sorted(SAL.glob(lv + '*'))])
