# Lleva a vertical 1080×1920 las secuencias de cine de la web (vuelo del Rey Mono con el dragón y kart). Uso: python3 v2/herramientas/film.py
import os, sys, subprocess, numpy as np
from PIL import Image, ImageFilter
from multiprocessing import Pool
A = os.path.dirname(os.path.abspath(__file__)); P = A + '/../../../public/'; C = A + '/../capturas/'
def saca(f, d): os.makedirs(d, exist_ok=True); (os.listdir(d) or subprocess.run(['ffmpeg', '-v', 'error', '-i', P + f, '-start_number', '0', '-q:v', '1', d + '/%04d.jpg'], check=True))
PAD = 700
NUBE = None
def extiende(im, t):  # arriba, el mismo cielo que se oscurece; abajo, un mar de nubes de la propia secuencia, más cerca y con deriva
    global NUBE
    if NUBE is None: q = Image.open(C + 'crudo-vuelo/0004.jpg').crop((0, 345, 1100, 715)); NUBE = q.resize((2200, 740), Image.LANCZOS)
    a = np.asarray(im).astype('f4'); h, w, _ = a.shape; o = np.zeros((h + 2 * PAD, w, 3), 'f4'); o[PAD:PAD + h] = a
    f = np.asarray(im.crop((0, 0, w, 14)).resize((w, 1), Image.BOX).filter(ImageFilter.GaussianBlur(1)).resize((9, 1), Image.BOX).resize((w, 1), Image.BICUBIC)).astype('f4'); med = np.median(a[:10].reshape(-1, 3), 0); y = np.arange(PAD)[:, None, None]; k = np.clip((PAD - y) / 260, 0, 1); alto = med * .62; cielo = (f * .35 + med * .65) * (1 - k) + alto * k; m = np.arange(60)[:, None, None] / 60; m = m * m * (3 - 2 * m)
    o[:PAD] = cielo; o[PAD:PAD + 60] = a[:60] * m + (f * .35 + med * .65) * (1 - m)
    x = int(min(915, 600 + 52 * t)); n = np.asarray(NUBE).astype('f4')[:, x:x + w]; Y0 = PAD + h - 150; H = min(740, o.shape[0] - Y0); al = np.clip((np.arange(H) - 10) / 140, 0, 1)[:, None, None]; al = al * al * (3 - 2 * al); lum = np.clip((n[:H].mean(2, keepdims=True) - 70) / 90, 0, 1); al = np.clip(al * (.55 + .9 * lum), 0, 1); al[150:] = 1; som = 1 - .45 * np.clip((np.arange(H) - 200) / 540, 0, 1)[:, None, None]
    base = np.concatenate([o[Y0:Y0 + 150], np.zeros((H - 150, w, 3), 'f4')]); o[Y0:Y0 + H] = base * (1 - al) + n[:H] * som * al; return Image.fromarray(np.clip(o, 0, 255).astype('u1'))
# (segundo de la fuente, escala, centro x, centro y, altura en pantalla de ese centro)
KA = [(0, 2.15, 800, 390, 1080), (1.0, 2.05, 790, 390, 1060), (1.6, 1.8, 730, 350, 1040), (2.05, 1.5, 510, 350, 1040), (2.6, 1.5, 520, 370, 1040)]
KB = [(10, 1.55, 700, 360, 1040), (11.2, 1.5, 640, 360, 1060), (12.0, 1.25, 650, 350, 1050), (12.7, 1.06, 655, 350, 1040), (13.8, 1.08, 615, 350, 1040), (13.82, 1.03, 612, 350, 1040), (15, 1.1, 612, 350, 1040)]
def en(K, s): return [float(np.interp(s, [k[0] for k in K], [k[i] for k in K])) for i in range(1, 5)]
CORTE = 1.40625; INI = -0.45
def fuente(t):
    s, K = fuente0(t); return (s if s < 13.8 else s + .34), K  # salta el fundido entre los dos planos del dragón
def fuente0(t): return (0.25 + (t - INI) * 1.25, KA) if t < CORTE else (10.15 + (t - CORTE) * 1.24, KB)
def pinta(a):
    n, t, W, dst = a; s, K = fuente(t); s = min(s, 14.9); im = extiende(Image.open(f'{C}crudo-vuelo/{min(359, int(round(s * 24))):04d}.jpg').convert('RGB'), t); e, cx, cy, py = en(K, s); H = 1920; x0 = cx - W / 2 / e; y0 = PAD + cy - py / e; im = im.resize((W, H), Image.LANCZOS, box=(max(0, x0), y0, min(1280, x0 + W / e), y0 + H / e)) if x0 >= 0 and x0 + W / e <= 1280 else (lambda b: b.resize((W, H), Image.LANCZOS, box=(x0 + 200, y0, x0 + 200 + W / e, y0 + H / e)))(lados(im))
    im.filter(ImageFilter.UnsharpMask(2.2, 70, 2)).save(f'{C}{dst}/f_{n:03d}.jpg', quality=92)
def lados(im): w, h = im.size; o = Image.new('RGB', (w + 400, h)); f = im.transpose(Image.FLIP_LEFT_RIGHT); o.paste(f.crop((w - 200, 0, w, h)), (0, 0)); o.paste(im, (200, 0)); o.paste(f.crop((0, 0, 200, h)), (w + 200, 0)); return o
def kart(a): n, s = a; Image.open(f'{C}crudo-kart/{int(round(s * 24)):04d}.jpg').resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.4, 80, 2)).save(f'{C}filmkart/f_{n:03d}.jpg', quality=92)
if __name__ == '__main__':
    saca('video/portada-vuelo.mp4', C + 'crudo-vuelo'); saca('turbo-kart/portada-video.mp4', C + 'crudo-kart'); [os.makedirs(C + d, exist_ok=True) for d in ('film', 'filmtab', 'filmkart')]
    F1 = 4 * 1.875 - 1.5 * 1.875; T1 = [(i, INI + i / 30, 1080, 'film') for i in range(156)]; T2 = [(i, F1 + i / 30, 1334, 'filmtab') for i in range(40)]
    TK = [(i, a) for i, a in enumerate([4.7 + k / 24 for k in range(24)] + [7.3 + k / 24 for k in range(24)] + [8.9 + k / 24 for k in range(27)] + [10.21 + k / 24 for k in range(35)])]  # persecución, dragón, arco, salto
    with Pool(4) as p: 'kart' in sys.argv or p.map(pinta, T1 + T2); p.map(kart, TK)
