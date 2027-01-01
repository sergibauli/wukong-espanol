"""Ciclo de andar de las fichas del Viaje, a partir de su lámina `<quien>-paso1.webp`: recorta las dos piernas, las mueve con cadera y rodilla
y monta `<quien>-anda.webp`, 16 fotogramas en 4×4. Uso: python3 andares.py [carpeta de salida] (sin carpeta, las escribe en la web).
Si el dueño trae un vídeo mejor (Doubao), `video.py` hace la misma hoja a partir de él.  Necesita numpy, opencv y pillow."""
import sys, pathlib, numpy as np, cv2
from PIL import Image
AQUI = pathlib.Path(__file__).resolve().parents[2] / "public/juegos/viaje/personajes"
N, CELDA, AIRE = 16, 352, 0.09          # fotogramas · alto de la celda · margen, en altos de la lámina
# T: pierna de atrás en la lámina · D: la de delante. Cada una: contorno, cadera, rodilla; `amp`: grados del muslo; `dobla`: grados de la rodilla al pasar
Q = {
 "yumimi": dict(lima=45, amp=19, dobla=8, r=(12, 48), T=[(84,378),(105,376),(135,402),(170,418),(192,423),(182,440),(168,468),(80,468),(76,400)], cT=(140,380), kT=(135,425),
    D=[(238,426),(262,408),(290,394),(320,385),(345,389),(366,385),(366,470),(250,470)], cD=(285,380), kD=(290,425)),
 "mono": dict(amp=25, dobla=38, r=(10, 42), T=[(150,474),(160,467),(200,468),(240,476),(250,490),(235,503),(215,530),(186,545),(182,598),(92,598),(92,514),(132,498),(145,482)], cT=(200,466), kT=(152,520),
    D=[(240,476),(282,484),(302,480),(318,468),(336,480),(338,500),(404,520),(404,598),(278,598),(268,545),(250,520),(235,503)], cD=(288,472), kD=(305,525)),
 "luz": dict(amp=19, dobla=20, r=(18, 78), cerca="D", T=[(98,490),(118,482),(135,503),(150,521),(172,532),(165,565),(98,565)], cT=(150,478), kT=(135,515),
    D=[(104,476),(125,462),(150,457),(190,456),(222,474),(238,499),(246,513),(274,508),(292,530),(272,562),(215,582),(190,562),(163,535),(140,508),(118,487)], cD=(172,468), kD=(200,520),
    tripa=[(0,0),(396,0),(396,440),(276,472),(250,501),(225,514),(190,516),(150,506),(112,480),(0,480)]),
 "hoja": dict(amp=25, dobla=34, r=(8, 36), T=[(203,370),(215,361),(240,380),(262,388),(279,390),(274,401),(262,414),(236,421),(226,430),(246,442),(246,466),(168,466),(168,404),(198,398)], cT=(245,372), kT=(205,408),
    D=[(277,392),(300,364),(335,358),(355,372),(360,398),(346,406),(350,420),(408,408),(408,466),(308,466),(306,436),(300,416),(287,407)], cD=(322,372), kD=(335,412),
    encima=[(338,340),(353,340),(354,372),(323,438),(306,437),(310,424)]),
 "nube": dict(lima=21, amp=25, dobla=34, r=(8, 40), T=[(138,531),(165,517),(200,525),(234,537),(216,562),(198,573),(200,612),(122,612),(104,560),(106,535)], cT=(200,512), kT=(150,552),
    D=[(236,538),(265,527),(300,531),(315,524),(345,538),(378,540),(378,584),(276,614)], cD=(282,514), kD=(298,562)),
}
def mascara(p, w, h, suave=1.1):
    m = np.zeros((h * 4, w * 4), np.uint8); cv2.fillPoly(m, [np.int32(np.array(p) * 4)], 255); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), suave)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def rellena(im, m):
    """Lo que había debajo de la zona `m`, inventado con lo de alrededor (sobre color, no sobre aire)."""
    a = im[..., 3:]; rgb = np.uint8(np.clip(im[..., :3] / np.maximum(a, 1e-3), 0, 1) * 255); mal = np.uint8(((m > .02) | (a[..., 0] < .95)) * 255); r = cv2.inpaint(rgb, mal, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
    return cv2.GaussianBlur(r, (0, 0), 1.2)
def pierna(im, cad, rod, r, th, ro, G):
    """Gira la pierna `th` en la cadera y `ro` en la rodilla. Pegada a la cadera no se mueve: así no se abre hueco con el cuerpo."""
    d = G - cad; R = np.hypot(d[..., 0], d[..., 1]); an = -th * ss(*r, R); c, s = np.cos(an), np.sin(an); p = np.stack([d[..., 0] * c - d[..., 1] * s, d[..., 0] * s + d[..., 1] * c], -1) + cad
    eje = np.array(rod) - cad; L = np.hypot(*eje); eje = eje / L; q = p.copy()
    e = p - rod; lo, hi = np.zeros(p.shape[:2]), np.ones(p.shape[:2]) # cuánto gira cada punto: bisección, que siempre da una sola solución (iterando se soltaban trozos)
    for _ in range(11):
        w = (lo + hi) / 2; a2 = -ro * w; c, s = np.cos(a2), np.sin(a2); q = np.stack([e[..., 0] * c - e[..., 1] * s, e[..., 0] * s + e[..., 1] * c], -1); baja = w > ss(-.28 * L, .3 * L, q @ eje); hi = np.where(baja, w, hi); lo = np.where(baja, lo, w)
    q = q + rod
    return cv2.remap(im, np.float32(q[..., 0]), np.float32(q[..., 1]), cv2.INTER_CUBIC, borderValue=0).clip(0, 1)
over = lambda a, b: a + b * (1 - a[..., 3:])
def ciclo(quien):
    k = Q[quien]; im = np.asarray(Image.open(AQUI / f"{quien}-paso1.webp").convert("RGBA")).astype(np.float32) / 255; im[..., :3] *= im[..., 3:]; h0, w0 = im.shape[:2]; m = int(h0 * AIRE)
    im = cv2.copyMakeBorder(im, m, m, m, m, cv2.BORDER_CONSTANT, value=0); h, w = im.shape[:2]; mv = lambda p: [(x + m, y + m) for x, y in p]
    mT, mD = (mascara(mv(k[z]), w, h) for z in "TD"); fuera = np.maximum(mT, mD); cuerpo = im * (1 - fuera)[..., None]
    if k.get("lima"): # las esquinas que deja el corte, redondeadas
        r = k["lima"]; n = cv2.morphologyEx(cuerpo[..., 3], cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))); n = cv2.GaussianBlur(n, (0, 0), 1.2); cerca_corte = cv2.GaussianBlur(cv2.dilate(fuera, np.ones((45, 45))), (0, 0), 6); cuerpo = cuerpo * (1 - cerca_corte * (1 - np.minimum(1, n / np.maximum(cuerpo[..., 3], .02))))[..., None]
    encima = None; base = {"T": im, "D": im}
    if "tripa" in k: # la pierna tapaba la tripa: se rehace debajo
        t = mascara(mv(k["tripa"]), w, h) * ss(.3, .9, cv2.GaussianBlur(im[..., 3], (0, 0), 1)); f = rellena(im, fuera); t *= mD; cuerpo = over(cuerpo, np.dstack([f * t[..., None], t]))
    if "encima" in k: # el bastón no es de la pierna
        e = mascara(mv(k["encima"]), w, h, .8); encima = im * e[..., None]; f = rellena(im, cv2.dilate(e, np.ones((5, 5)))); b = im.copy(); z = (e * mD)[..., None]; b[..., :3] = b[..., :3] * (1 - z) + f * b[..., 3:] * z; base["D"] = b
    G = np.stack(np.meshgrid(np.arange(w), np.arange(h)), -1).astype(np.float64); cerca = k.get("cerca", "T"); capas = {}
    for z, mm in (("T", mT), ("D", mD)):
        ancha = np.maximum(mm, cv2.dilate(mm, np.ones((9, 9))) * (G[..., 1] < mv([k["c" + z]])[0][1] + 26)) if cerca != z or "tripa" not in k else mm # un poco más por arriba, escondido tras el cuerpo
        capas[z] = base[z] * ancha[..., None]
        if k.get("lima"): r = int(k["lima"] * .75) | 1; n = cv2.GaussianBlur(cv2.morphologyEx(capas[z][..., 3], cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))), (0, 0), 1.2); capas[z] *= np.minimum(1, n / np.maximum(capas[z][..., 3], .02))[..., None]
    A, B, salen = np.radians(k["amp"]), np.radians(k["dobla"]), []; gir = lambda g: np.radians(g)
    suelo0 = np.nonzero(im[..., 3].max(1) > .5)[0].max(); fotos = []
    for i in range(N):
        fi = 2 * np.pi * i / N; f = {}
        for z, o in (("D", 0), ("T", np.pi)):
            s, c = np.sin(fi + o), np.cos(fi + o); nac = 1 if z == "D" else -1                     # en la lámina, D va delante (s=1) y T detrás (s=−1)
            th = -A * (s - nac); ro = B * max(0, c) ** 1.3 * (1 - .25 * s)                         # y hacia abajo: girar negativo lleva el pie a la derecha
            f[z] = pierna(capas[z], np.array(mv([k["c" + z]])[0], float), np.array(mv([k["k" + z]])[0], float), k["r"], th, ro, G)
        lejos = "D" if cerca == "T" else "T"; fl = f[lejos].copy(); fl[..., :3] *= .84 + .08 * np.sin(fi)**2
        if "tripa" in k: todo = over(f[cerca], over(cuerpo, fl))
        else: todo = over(cuerpo, over(f[cerca], fl))
        if encima is not None: todo = over(encima, todo)
        bajo = np.nonzero((np.maximum(f["T"], f["D"])[..., 3]).max(1) > .5)[0].max(); M = cv2.getRotationMatrix2D((w / 2, h * .8), 1.3 * np.sin(fi), 1); M[1, 2] += suelo0 - bajo
        fotos.append(cv2.warpAffine(todo, M, (w, h), flags=cv2.INTER_CUBIC).clip(0, 1))
    return fotos, w / h
def hoja(fotos, ruta, q=86):
    """16 fotogramas RGBA premultiplicados → hoja de 4×4."""
    h, w = fotos[0].shape[:2]; cw = int(round(CELDA * w / h / 4) * 4); o = np.zeros((CELDA * 4, cw * 4, 4), np.float32)
    for i, f in enumerate(fotos): o[i // 4 * CELDA:(i // 4 + 1) * CELDA, i % 4 * cw:(i % 4 + 1) * cw] = cv2.resize(f, (cw, CELDA), interpolation=cv2.INTER_AREA)
    a = o[..., 3:]; rgb = np.where(a > .003, o[..., :3] / np.maximum(a, .003), 0); Image.fromarray(np.uint8(np.dstack([rgb, a]).clip(0, 1) * 255 + .5)).save(ruta, quality=q, method=6, alpha_quality=92)
if __name__ == "__main__":
    sal = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI
    for quien in Q: fotos, _ = ciclo(quien); hoja(fotos, sal / f"{quien}-anda.webp"); print(quien, (sal / f"{quien}-anda.webp").stat().st_size // 1024, "KB")
