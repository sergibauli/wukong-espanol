# PNG de piezas.py → public/theme/guia/*.webp, a su tamaño. Uso: python scripts/guia-arte/publicar.py CARPETA_PNG
import sys, os, glob
from PIL import Image, ImageEnhance
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'theme', 'guia'); os.makedirs(D, exist_ok=True)
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
    if n in ('manzana', 'libro', 'silla', 'farol'): im = im.crop(im.getbbox()); im.thumbnail((200, 200), Image.LANCZOS)
    if n == 'mesa': im = ImageEnhance.Brightness(im.crop((0, 36, im.width, 183))).enhance(1.35)  # el tablero y su canto; el frente es de la pantalla
    if n == 'tablilla-oro':  # AgX apaga los cremas: se les devuelve el calor
        r, g, b, a = im.split(); im = Image.merge('RGBA', (r.point(lambda v: min(255, v*1.24)), g.point(lambda v: min(255, v*1.16)), b.point(lambda v: v*.86), a))
    s = f'{D}/{n}.webp'; im.save(s, quality=86, method=6); print(n, im.size, os.path.getsize(s)//1024, 'KB')
