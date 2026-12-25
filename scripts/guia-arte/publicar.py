# PNG de piezas.py → public/theme/guia/*.webp, a su tamaño. Uso: python scripts/guia-arte/publicar.py CARPETA_PNG [CARPETA_FOTOS_TESORO, si hay carpetas NOMBRE-accion]
import sys, os, glob, json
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
    if n in ('hoja', 'peldano'): im = ImageEnhance.Brightness(im.crop(im.getbbox()).convert('RGB')).enhance(1.22); im.thumbnail((300, 460) if n == 'hoja' else (440, 1200), Image.LANCZOS)
    if n.startswith('tesoro-'):  # recortado a lo que se ve y apoyado abajo
        im = im.crop(im.getbbox()); L = max(im.size); q = Image.new('RGBA', (L, L)); q.paste(im, ((L-im.width)//2, L-im.height)); im = q.resize((440, 440), Image.LANCZOS)
    if n.startswith('vaporera'):  # las tres comparten encuadre: se superponen en CSS
        r, g, b, a = im.split(); im = Image.merge('RGBA', (r.point(lambda v: min(255, v*1.2)), g.point(lambda v: min(255, v*1.1)), b.point(lambda v: v*.86), a)).resize((400, 360), Image.LANCZOS)
    if n == 'percha': im = im.crop(im.getbbox()); im.thumbnail((300, 300), Image.LANCZOS)
    if n == 'celosia': im = ImageEnhance.Brightness(im.convert('RGB')).enhance(1.18); im.thumbnail((240, 340), Image.LANCZOS)
    if n == 'alero': im = ImageEnhance.Brightness(im.crop(im.getbbox())).enhance(1.15)
    if n == 'barra': im = im.crop((0, im.getbbox()[1], im.width, im.getbbox()[3]))
    if n.startswith('cuarto-'): im = ImageEnhance.Color(ImageEnhance.Brightness(im.convert('RGB')).enhance(1.14)).enhance(1.12).resize((440, 330), Image.LANCZOS)
    if n in ('baston', 'cornisa'): im = im.crop(im.getbbox())
    if n == 'lugar-' or n.startswith('lugar-'):  # la sombra del suelo se apaga antes del borde
        w, h = im.size; import math
        def borde(v, t): return max(0, min(1, v/t))
        m = Image.new('L', (w, h)); m.putdata([round(255*min(borde(x, w*.14), borde(w-1-x, w*.14), borde(h-1-y, h*.09), borde(y, h*.05))) for y in range(h) for x in range(w)])
        from PIL import ImageChops; im.putalpha(ImageChops.multiply(im.getchannel('A'), m))
    s = f'{D}/{n}.webp'; im.save(s, quality=86, method=6); print(n, im.size, os.path.getsize(s)//1024, 'KB')

# Acciones de los tesoros: CARPETA/NOMBRE-accion/00.png… → una tira de 6×5 y, en tesoros-medidas.json, dónde cae el fotograma sobre la foto (en % de ella)
M = os.path.join(D, '..', '..', '..', 'src', 'components', 'unidad', 'tesoros-medidas.json'); med = json.load(open(M)) if os.path.exists(M) else {}
for c in sorted(glob.glob(sys.argv[1]+'/*-accion')):
    n = os.path.basename(c)[:-7]; fs = sorted(glob.glob(c+'/*.png')); foto = Image.open(f'{sys.argv[2]}/tesoro-{n}.png').convert('RGBA')
    if len(fs) != 30: print('incompleta', n, len(fs)); continue
    l, t, r, b = foto.getbbox(); L = max(r-l, b-t); x0, y0 = (l+r-L)/2, b-L; A = foto.width*1.28; e = (foto.width-A)/2
    med[n] = [round(100*A/L, 2), round(100*(e-x0)/L, 2), round(100*(e-y0)/L, 2)]
    w = Image.open(fs[0]).width; h = Image.new('RGBA', (w*6, w*5))
    for k, f in enumerate(fs): h.paste(Image.open(f).convert('RGBA'), (k % 6*w, k//6*w))
    s = f'{D}/accion-{n}.webp'; h.save(s, quality=72, method=6); print('accion', n, os.path.getsize(s)//1024, 'KB', med[n])
json.dump(med, open(M, 'w'), indent=1)
