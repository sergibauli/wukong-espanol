# PNG de escena.py → public/theme/teatro/*.webp, a su tamaño. Uso: python scripts/teatro-arte/publicar.py CARPETA_PNG
import sys, os, glob
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'theme', 'teatro'); os.makedirs(D, exist_ok=True)
MAX = {'teatro-ancho': 1500, 'teatro-alto': 900, 'puerta': 1840, 'hoja': 360, 'salon': 560, 'farolillo': 220, 'sello-clase': 360, 'sello-unidad': 360, 'incienso-corto': 260, 'incienso-largo': 260, 'tambor': 460, 'placa': 900}
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f)
    if n not in MAX: continue
    if n == 'salon': im = im.convert('RGB')
    elif n.startswith('incienso'):  # las dos, a la misma escala y con el pie en el mismo sitio
        im = im.crop((int(im.width*.1), 0, int(im.width*.9), im.height))
    elif n not in ('teatro-ancho', 'teatro-alto', 'puerta', 'hoja'): im = im.crop(im.getbbox())
    im.thumbnail((MAX[n], 2000), Image.LANCZOS); s = f'{D}/{n}.webp'; im.save(s, quality=84, method=6); print(n, im.size, os.path.getsize(s)//1024, 'KB')
