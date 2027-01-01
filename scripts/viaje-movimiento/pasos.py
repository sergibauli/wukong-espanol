"""Duelo del Viaje: de un dibujo a otro sin corte. Para cada pareja de posturas calcula, punto a punto, adónde va a parar cada trozo del dibujo
(articulaciones de cuerpo.js + flujo óptico) y lo guarda en `<quien>-pasos.bin`. cuerpo.js lo usa para convertir una postura en la siguiente fotograma a fotograma.
Hay que repetirlo si cambia una lámina del duelo o sus articulaciones:  python3 pasos.py [personaje…] [--ver carpeta]   Necesita node, numpy, opencv y pillow.
Fichero: uint32 con lo que mide el índice, índice JSON [[de, a, error], …] relleno con espacios a múltiplo de 4, y por pareja 37×37×2 int16 de ida y otros tantos de vuelta (diezmilésimas de cuerpo)."""
import json, sys, subprocess, pathlib, struct, numpy as np, cv2
from PIL import Image
RAIZ = pathlib.Path(__file__).resolve().parents[2]; B = RAIZ / "public/juegos/viaje/personajes"
JS = r"""const s=require('fs').readFileSync(process.argv[1],'utf8'),a=s.indexOf('const V = '),b=s.indexOf('/** El cometa del dibujo 7');process.stdout.write(JSON.stringify(eval(s.slice(a,b)+';({DIBUJOS,HOJAS,VUELOS})')))"""
DAT = json.loads(subprocess.run(["node", "-e", JS, str(RAIZ / "src/pages/juegos/viaje/cuerpo.js")], capture_output=True, text=True, check=True).stdout); DIB = DAT["DIBUJOS"]
COMUN = "a1>a2 a2>a3 a3>a4 a4>a5 a5>a6 a1>a3 a1>a4 a1>triunfo a1>golpe a1>triste golpe>triste a1>rie triunfo>rie triunfo>triste "
OCHO = COMUN + "a6>a7 a7>a8 a1>a8 a8>triunfo a8>rie a1>cubre v1>v2 v2>v3 v3>v4 v4>v5 v5>a1 v5>golpe v5>triste v3>golpe v3>triste golpe>v4"
SEIS = COMUN + "a1>a6"
S = 300; W, H = 720, 560; CX, GY = W // 2, int(H * .9); N = 36; MARGEN = .09
def trae(n):
    q, p = n.split("-"); d = DIB[n]
    if p[0] in "av" and p[1:].isdigit(): im = Image.open(B / f"{q}-{'ataque' if p[0] == 'a' else 'vuelo'}.webp").convert("RGBA"); x, y, w, h = DAT["HOJAS" if p[0] == "a" else "VUELOS"][q][int(p[1]) - 1]; im = im.crop((x, y, x + w, y + h))
    else: f = B / f"{q}-duelo-{p}.webp"; im = Image.open(f if f.exists() else B / f"{n}.webp").convert("RGBA")
    assert not d.get("vuelta")
    w, h = im.size; x0 = (d["x"] if d.get("x") is not None else (d["pies"][0][0] + d["pies"][1][0]) / 2) * w; gy = max(d["pies"][0][1], d["pies"][1][1]) * h; k = S / d["u"]
    a = np.asarray(im).astype(np.float32) / 255; a[..., :3] *= a[..., 3:]; a[..., :3] = np.minimum(a[..., :3] * np.array(d.get("tono") or [1, 1, 1], np.float32), a[..., 3:])
    # la talla de la guardia, como `horma` en cuerpo.js
    c0 = ((d["tronco"][0][0] * w - x0) / d["u"], (gy - d["tronco"][0][1] * h) / d["u"]); c1 = ((d["cara"][0] * w - x0) / d["u"], (gy - d["cara"][1] * h) / d["u"])
    al = d.get("alto"); assert not d.get("ancho")
    def P(p, px=False):
        x, y = np.asarray(p[0], float) * (1 if px else w), np.asarray(p[1], float) * (1 if px else h); X, Y = (x - x0) / d["u"], (gy - y) / d["u"]
        if al: ys, vs = al[::2], al[1::2]; Y = np.where(Y > ys[-1], vs[-1] + (Y - ys[-1]) * (vs[-1] - vs[-2]) / (ys[-1] - ys[-2]), np.where(Y < ys[0], vs[0] + (Y - ys[0]) * (vs[1] - vs[0]) / (ys[1] - ys[0]), np.interp(Y, ys, vs)))
        return CX + X * S, GY - Y * S
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float64); Y = (GY - yy) / S
    if al: ys, vs = al[::2], al[1::2]; Y = np.where(Y > vs[-1], ys[-1] + (Y - vs[-1]) * (ys[-1] - ys[-2]) / (vs[-1] - vs[-2]), np.where(Y < vs[0], ys[0] + (Y - vs[0]) * (ys[1] - ys[0]) / (vs[1] - vs[0]), np.interp(Y, vs, ys)))
    a = cv2.GaussianBlur(a, (0, 0), max(.01, .45 / k)) if k < .9 else a
    img = cv2.remap(a, np.float32(x0 + (xx - CX) / S * d["u"]), np.float32(gy - Y * d["u"]), cv2.INTER_LINEAR, borderValue=0)
    L = {f"pie{i}": P(p) for i, p in enumerate(d["pies"])}; L["cad"], L["cue"] = P(d["tronco"][0]), P(d["tronco"][1]); c = d["cara"]
    for i, (e, f) in enumerate([(0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)]): L[f"cara{i}"] = P([c[0] + e * c[2], c[1] + f * c[3]])
    for z in ["a", "b", "oi", "od", "cola", "ala", "pelo"]:
        if z == "b" and d.get("planta"): continue
        for i, p in enumerate(d.get(z) or []): L[f"{z}{i}"] = P(p)
    for i, o in enumerate(d.get("ojos") or []): L[f"ojo{i}"] = P(o)
    for o in d.get("boca") or []: L["boca"] = P(o)
    if d.get("bola") and not d["bola"][0] < 0: L["bola"] = P(d["bola"])
    m = int(max(w, h) * MARGEN + .5); gx, gyy = np.meshgrid(np.arange(N + 1) / N * (w + 2 * m) - m, np.arange(N + 1) / N * (h + 2 * m) - m); mx, my = P([gx, gyy], True)
    return img, {k: np.array(v, float) for k, v in L.items()}, np.stack([mx, my], -1)
U = lambda r2: r2 * np.log(r2 + 1e-9) * .5
def tps(s, d, pts):
    n = len(s); K = U(((s[:, None] - s[None]) ** 2).sum(-1) / S / S) + np.eye(n) * .012; P = np.c_[np.ones(n), s / S]; A = np.zeros((n + 3, n + 3)); A[:n, :n] = K; A[:n, n:] = P; A[n:, :n] = P.T
    w = np.linalg.solve(A, np.r_[d - s, np.zeros((3, 2))]); return U(((pts[:, None] - s[None]) ** 2).sum(-1) / S / S) @ w[:n] + np.c_[np.ones(len(pts)), pts / S] @ w[n:]
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32); G = np.stack([XX, YY], -1)
rm = lambda im, F: cv2.remap(im, G[..., 0] + np.float32(F[..., 0]), G[..., 1] + np.float32(F[..., 1]), cv2.INTER_LINEAR)
gris = lambda im: np.uint8(np.clip(im[..., :3].mean(-1) * .75 + im[..., 3] * .25, 0, 1) * 255)
def corr(A, LA, C, LC):
    """F: el punto x de A está en x+F(x) de C."""
    ks = [k for k in LA if k in LC]; s, d = (np.array([L[k] for k in ks]) for L in (LA, LC)); g = G[::8, ::8]; F = cv2.resize(np.float32(tps(s, d, g.reshape(-1, 2).astype(float)).reshape(g.shape)), (W, H), interpolation=cv2.INTER_CUBIC)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1); dis.setVariationalRefinementAlpha(40); dentro = cv2.GaussianBlur(A[..., 3], (0, 0), 2)
    for sg in (15, 10, 7):
        r = dis.calc(gris(A), gris(rm(C, F)), None); m = np.hypot(r[..., 0], r[..., 1]); r *= (np.minimum(m, S * .09) / np.maximum(m, 1e-3))[..., None]
        r = cv2.GaussianBlur(r * dentro[..., None], (0, 0), sg) / (cv2.GaussianBlur(dentro, (0, 0), sg) + .04)[..., None]; F = F + r
    return F
def malla(im, M, D, t):
    """Como lo hará la tarjeta: la malla de 36×36 se desplaza t·D. Devuelve la imagen."""
    k = 1; P = M + D * t; mapa = np.full((H, W, 2), -9e3, np.float32)
    for y in range(N):
        for x in range(N):
            src = np.float32([M[y, x], M[y, x + 1], M[y + 1, x + 1], M[y + 1, x]]); dst = np.float32([P[y, x], P[y, x + 1], P[y + 1, x + 1], P[y + 1, x]])
            x0, y0 = np.floor(dst.min(0)).astype(int) ; x1, y1 = np.ceil(dst.max(0)).astype(int) + 1; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(W, x1), min(H, y1)
            if x1 <= x0 or y1 <= y0 or im[int(max(0, src[:, 1].min())):int(max(0, src[:, 1].max())) + 2, int(max(0, src[:, 0].min())):int(max(0, src[:, 0].max())) + 2, 3].max(initial=0) < .02: continue
            for tri in ((0, 1, 3), (1, 2, 3)):
                try: A = cv2.getAffineTransform(dst[list(tri)], src[list(tri)])
                except cv2.error: continue
                g = G[y0:y1, x0:x1]; z = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillConvexPoly(z, np.int32((dst[list(tri)] - [x0, y0]) * 16), 1, shift=4); o = g @ A[:, :2].T + A[:, 2]; q = mapa[y0:y1, x0:x1]; q[z > 0] = o[z > 0]
    return cv2.remap(im, mapa[..., 0], mapa[..., 1], cv2.INTER_LINEAR, borderValue=0)
if __name__ == "__main__":
    ver = pathlib.Path(sys.argv[sys.argv.index("--ver") + 1]) if "--ver" in sys.argv else None
    for quien in [a for a in sys.argv[1:] if a in ("yumimi", "mono", "luz", "nube", "hoja")] or ("yumimi", "mono", "luz", "nube", "hoja"):
        cache, ind, cuerpo, filas = {}, [], b"", []
        for par in (OCHO if quien in ("yumimi", "mono") else SEIS).split():
            de, a = par.split(">");
            if f"{quien}-{de}" not in DIB or f"{quien}-{a}" not in DIB: continue
            (A, LA, MA), (C, LC, MC) = (cache.setdefault(n, trae(f"{quien}-{n}")) if n not in cache else cache[n] for n in (de, a))
            ab, ba = corr(A, LA, C, LC), corr(C, LC, A, LA); en = lambda F, M: np.stack([cv2.remap(np.float32(F[..., i]), np.float32(M[..., 0]), np.float32(M[..., 1]), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for i in (0, 1)], -1)
            DA, DC = en(ab, MA), en(ba, MC); x, y = malla(A, MA, DA, .5), malla(C, MC, DC, .5); un = np.maximum(x[..., 3], y[..., 3]); er = float(np.abs(x - y).mean(-1).sum() / un.sum()); ind.append([de, a, round(er, 3)])
            for D in (DA, DC): cuerpo += np.int16(np.clip(D * [1, -1] / S * 1e4, -32767, 32767)).tobytes()
            if ver is not None:
                fila = []
                for t in (0, .2, .4, .5, .6, .8, 1): s = np.clip((t - .3) / .4, 0, 1); im = malla(A, MA, DA, t) * (1 - s) + malla(C, MC, DC, 1 - t) * s; fila.append(np.uint8(np.clip(im[..., :3] + (1 - im[..., 3:]) * np.array([.25, .32, .3]), 0, 1) * 255)[60:, 130:-130])
                f = np.hstack(fila)[::2, ::2].copy(); cv2.putText(f, f"{par} {er:.3f}", (8, 24), 0, .7, (255, 255, 0), 2); filas.append(f)
        j = json.dumps(ind, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); (B / f"{quien}-pasos.bin").write_bytes(struct.pack("<I", len(j)) + j + cuerpo); print(quien, len(ind), "parejas", (len(cuerpo) + len(j)) // 1024, "KB", sorted(((e, f"{a}>{b}") for a, b, e in ind), reverse=True)[:8], flush=True)
        if ver is not None:
            for i in range(0, len(filas), 10): Image.fromarray(np.vstack(filas[i:i + 10])).save(ver / f"{quien}-{i // 10}.jpg", quality=85)
