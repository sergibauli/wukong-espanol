# Pasa a WebP los renders de un juego. Uso: python3 publicar.py CARPETA ruleta  → public/juegos/ruleta/
import io, os, sys
from PIL import Image, ImageEnhance
E, J = sys.argv[1:3]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/juegos', J); os.makedirs(A, exist_ok=True)
def guarda(im, n, tope, q=86):
    while True:
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= tope*1000 or q < 45: open(f'{A}/{n}.webp', 'wb').write(b.getvalue()); print(n, im.size, b.tell()//1000, 'KB q', q); return
        q -= 4
for f in sorted(os.listdir(E)):
    if not f.endswith('.png'): continue
    im, n = Image.open(f'{E}/{f}'), f[:-4]
    if im.mode == 'RGB': guarda(ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.1)).enhance(1.04), n, 190)
    elif n == 'toldo': guarda(im, n, 20)
    else: guarda(im.crop(im.getbbox()) if n.startswith('farol') else im, n, 90)
