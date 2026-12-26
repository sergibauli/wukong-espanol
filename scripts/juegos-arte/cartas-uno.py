# Láminas de las cartas 3D de UNO → public/juegos/uno/cartas-mundos.webp (los cuatro mundos, 2 × 2), cartas-hondo.webp
# (su profundidad, para el efecto de ventana) y carta-dragon.webp (el dragón de +2 y +4). Uso: python3 scripts/juegos-arte/cartas-uno.py
import os
import numpy as np
from PIL import Image, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public'); U = A + '/juegos/uno/'
CARTA = dict(red=(.655, .06, .40), green=(.52, .16, .40), blue=(.60, .06, .42), yellow=(.60, .05, .42)) # como en publicar-uno.py
LAD, W, H = ('red', 'green', 'blue', 'yellow'), 512, 410
mundos, hondo = Image.new('RGB', (W * 2, H * 2)), Image.new('L', (W, H))
for i, k in enumerate(LAD):
    cx, y, w = CARTA[k]
    def trozo(im, tam): X, Y = im.size; a = w * X; return im.crop((int(cx * X - a / 2), int(y * Y), int(cx * X + a / 2), int(y * Y + a * .8))).resize(tam, Image.LANCZOS)
    mundos.paste(trozo(Image.open(U + k + '.webp').convert('RGB'), (W, H)), (i % 2 * W, i // 2 * H))
    d = np.asarray(trozo(Image.open(U + 'mapa-' + k + '.webp').convert('RGB').getchannel('R'), (W // 2, H // 2)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)
    a, b = np.percentile(d, 1), np.percentile(d, 99); d = np.clip((d - a) / (b - a), 0, 1) ** 1.1 * 255
    hondo.paste(Image.fromarray(d.astype('uint8')), (i % 2 * W // 2, i // 2 * H // 2))
mundos.save(U + 'cartas-mundos.webp', quality=84, method=6); hondo.save(U + 'cartas-hondo.webp', quality=80, method=6)
g = Image.open(A + '/theme/dragon.webp').convert('RGBA'); g = g.crop((0, 0, 416, 372)); p = np.asarray(g).astype(float)
yy = np.arange(p.shape[0])[:, None]; xx = np.arange(p.shape[1])[None]
p[..., 3] *= np.clip((372 - yy) / 40, 0, 1) * np.clip(xx / 26, 0, 1)
Image.fromarray(p.astype('uint8')).save(U + 'carta-dragon.webp', quality=86, method=6)
for n in ('cartas-mundos', 'cartas-hondo', 'carta-dragon'): print(n, os.path.getsize(U + n + '.webp') // 1000, 'KB')
