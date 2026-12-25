# Arranque: el Rey Mono llega a la puerta, se abre y sale UN dragón. Lleva a vertical dos vídeos de la web.
# Antes: ffmpeg … minterpolate=fps=48 → capturas/crudo-pv (portada-puerta-vertical desde 1,4 s) y capturas/crudo-p (portada-puerta desde 4 s)
import os, sys, numpy as np
from PIL import Image, ImageFilter
from multiprocessing import Pool
C = os.path.dirname(os.path.abspath(__file__)) + '/../capturas/'; PAD = 620
NP, NV = len(os.listdir(C + 'crudo-p')), len(os.listdir(C + 'crudo-pv'))
sua = lambda x: x * x * (3 - 2 * x)
def alarga(im, t):
    a = np.asarray(im).astype('f4'); h, w, _ = a.shape; o = np.zeros((h + 2 * PAD, w, 3), 'f4'); o[PAD:PAD + h] = a
    # arriba: el cielo de la escena, que se oscurece, con el resplandor de la puerta en el centro
    f = np.asarray(im.crop((0, 0, w, 40)).resize((7, 1), Image.BOX).resize((w, 1), Image.BICUBIC)).astype('f4'); y = np.arange(PAD)[:, None, None]; k = sua(np.clip((PAD - y) / 520, 0, 1)); osc = np.array([16, 26, 32.]); o[:PAD] = f * (1 - k) + osc * k
    m = sua(np.clip(np.arange(150) / 150, 0, 1))[:, None, None]; o[PAD:PAD + 150] = a[:150] * m + f * (1 - m)
    # nubes de la propia película tapando la unión de arriba y el suelo
    n = NUBE; x = int(200 + 40 * t); H = 300; tira = n[:H, x:x + w]; al = np.clip((tira.mean(2, keepdims=True) - 95) / 90, 0, 1) * np.sin(np.linspace(0, np.pi, H))[:, None, None] ** 1.3 * .55; Y = PAD - 170; o[Y:Y + H] = o[Y:Y + H] * (1 - al) + tira * .8 * al
    Y0 = PAD + h - 70; H = min(700, o.shape[0] - Y0); x = int(500 + 45 * t); q = n[:H, x:x + w]; al = sua(np.clip(np.arange(H) / 130, 0, 1))[:, None, None]; al = np.clip(al * (.5 + np.clip((q.mean(2, keepdims=True) - 70) / 90, 0, 1)), 0, 1); al[140:] = 1; s = 1 - .5 * np.clip((np.arange(H) - 160) / 480, 0, 1)[:, None, None]
    b = np.zeros((H, w, 3), 'f4'); r = o[Y0:PAD + h]; b[:len(r)] = r; b[len(r):] = r[-1:]; o[Y0:Y0 + H] = b * (1 - al) + q * s * al; return Image.fromarray(np.clip(o, 0, 255).astype('u1'))
# (segundo desde el corte, segundo de la película, aumento, centro x)
G = [(-.5, 4.15, 2.0, 640), (0, 4.5, 1.9, 640), (1.4, 5.7, 1.62, 640), (2.85, 6.75, 1.36, 640), (4.7, 8.25, 1.3, 610), (6.3, 9.4, 1.3, 600)]
V = [(0, 1.6), (2.05, 3.05), (2.85, 4.7), (3.3, 5.1)]
ip = lambda K, t, i: float(np.interp(t, [k[0] for k in K], [k[i] for k in K]))
def mezcla(d, x, N): x = max(0, min(N - 1.001, x)); i = int(round(x)); return Image.open(f'{C}{d}/{min(N - 1, i):04d}.jpg').convert('RGB')
def pinta(a):
    n, t, W, dst = a; s, e, cx = [ip(G, t, i) for i in (1, 2, 3)]; im = alarga(mezcla('crudo-p', (s - 4) * 48, NP), t); py = 1130; x0 = min(max(0, cx - W / 2 / e), 1280 - W / e); y0 = PAD + 400 - py / e; y0 = max(0, y0)
    im.resize((W, 1920), Image.LANCZOS, box=(x0, y0, x0 + W / e, min(im.height, y0 + 1920 / e))).filter(ImageFilter.UnsharpMask(2.2, 75, 2)).save(f'{C}{dst}/f_{n:03d}.jpg', quality=92)
def pv(n): t = n / 30; mezcla('crudo-pv', (ip(V, t, 1) - 1.4) * 48, NV).resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.4, 80, 2)).save(f'{C}puertav/f_{n:03d}.jpg', quality=92)
_q = Image.open(C + 'crudo-vuelo/0004.jpg').crop((0, 345, 1100, 715)).resize((2400, 740), Image.LANCZOS); NUBE = np.asarray(_q).astype('f4')
if __name__ == '__main__':
    [os.makedirs(C + d, exist_ok=True) for d in ('film', 'filmtab', 'puertav')]; T = [(i, -.45 + i / 30, 1080, 'film') for i in range(156)] + [(i, 2.5 * 1.875 + i / 30, 1334, 'filmtab') for i in range(40)]
    if 'prueba' in sys.argv: T = [T[i] for i in (14, 40, 56, 80, 99, 120, 150, 180)]
    with Pool(3) as p: p.map(pinta, T); p.map(pv, range(96) if 'prueba' not in sys.argv else [0, 60, 80])
