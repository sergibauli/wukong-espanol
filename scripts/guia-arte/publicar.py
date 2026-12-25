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
    CREMA = {'farol-luz': (1.3, 1.24, 1.02), 'reloj': (1.12, 1.08, .95), 'tipo': (1.18, 1.1, .92), 'cajon': (1.14, 1.08, 1), 'cajon-fuera': (1.1, 1.05, 1), 'puerta-abierta': (1.12, 1.07, .98), 'puerta-cerrada': (1.12, 1.07, .98), 'torre': (1.1, 1.05, .95)}
    if n in CREMA: im = Image.merge('RGBA', [c.point(lambda v, k=k: min(255, v*k)) for c, k in zip(im.split(), CREMA[n])]+[im.getchannel('A')])
    if n.startswith('tesoro-'):  # recortado a lo que se ve y apoyado abajo
        im = im.crop(im.getbbox()); L = max(im.size); q = Image.new('RGBA', (L, L)); q.paste(im, ((L-im.width)//2, L-im.height)); im = q.resize((440, 440), Image.LANCZOS)
    if n in ('baston', 'cornisa'): im = im.crop(im.getbbox())
    if n == 'lugar-' or n.startswith('lugar-'):  # la sombra del suelo se apaga antes del borde
        w, h = im.size; import math
        def borde(v, t): return max(0, min(1, v/t))
        m = Image.new('L', (w, h)); m.putdata([round(255*min(borde(x, w*.14), borde(w-1-x, w*.14), borde(h-1-y, h*.09), borde(y, h*.05))) for y in range(h) for x in range(w)])
        from PIL import ImageChops; im.putalpha(ImageChops.multiply(im.getchannel('A'), m))
    s = f'{D}/{n}.webp'; im.save(s, quality=86, method=6); print(n, im.size, os.path.getsize(s)//1024, 'KB')
