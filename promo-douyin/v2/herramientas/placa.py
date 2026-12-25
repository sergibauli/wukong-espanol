# Cambia los caracteres sin sentido de la placa del arco por «悟空西语», siguiéndola fotograma a fotograma.
# Uso: python3 herramientas/placa.py film2 film2p   (dentro de capturas/)
import sys, os, glob, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
a, b = sys.argv[1:3]; F = sorted(glob.glob(f"capturas/{a}/f_*.jpg")); os.makedirs(f"capturas/{b}", exist_ok=True)
fuente = os.environ["FUENTE"]
ref = cv2.imread("capturas/film/f_001.jpg"); H, W = ref.shape[:2]
x0, y0, x1, y1 = [int(v) for v in (W * .405, H * .306, W * .668, H * .356)]  # placa con su marco
T0 = cv2.cvtColor(ref[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY); s0 = None; n = 0
def busca(g, S):
    m = (-1,)
    for s in S:
        t = cv2.resize(T0, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); r = cv2.matchTemplate(g, t, cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(r)
        if v > m[0]: m = (v, s, p[0], p[1], t.shape[1], t.shape[0])
    return m
for i, f in enumerate(F):
    im = cv2.imread(f); k = im.shape[1] / W; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); g = g[: int(g.shape[0] * .62)]
    m = busca(g, np.arange(.5, 1.25, .02) * k if s0 is None else s0 * np.arange(.97, 1.031, .006))
    if i % 25 == 0: print(a, i, [round(float(v), 2) for v in m])
    if m[0] > .5:
        s0 = m[1]; n += 1; _, s, x, y, w, h = m; px, py = int(w * .10), int(h * .2); X0, Y0, X1, Y1 = x + px, y + py, x + w - px, y + h - py
        z = im[Y0:Y1, X0:X1].astype(np.float32); l = z.mean(2); osc = z[l <= np.percentile(l, 45)].mean(0); cla = z[l >= np.percentile(l, 93)].mean(0)
        hh, ww = z.shape[:2]; e = 4; M = Image.new("L", (ww * e, hh * e)); d = ImageDraw.Draw(M); fo = ImageFont.truetype(fuente, int(hh * e * .86))
        for j, c in enumerate("悟空西语"): d.text((ww * e * (j + .5) / 4, hh * e * .5), c, font=fo, fill=255, anchor="mm")
        t = cv2.GaussianBlur(cv2.resize(np.array(M), (ww, hh), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), .7)[..., None]
        fon = cv2.GaussianBlur(np.minimum(z, osc * 1.25), (0, 0), 5); nue = fon * (1 - t) + cla * t
        q = np.zeros((hh, ww), np.float32); q[2:-2, 2:-2] = 1; q = cv2.GaussianBlur(q, (0, 0), 1.2)[..., None]; im[Y0:Y1, X0:X1] = (nue * q + z * (1 - q)).clip(0, 255)
    cv2.imwrite(f"capturas/{b}/" + os.path.basename(f), im, [cv2.IMWRITE_JPEG_QUALITY, 95])
print(a, "→", b, n, "de", len(F))
