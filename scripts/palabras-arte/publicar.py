# PNG de palabras.py y bloque.py → public/theme/palabras. Uso: python publicar.py CARPETA [nombre…]
#   pies.json (junto a Rueda.jsx): cuánto hay que bajar cada objeto para que apoye en su plato
#   NOMBRE.webp (560 px) · NOMBRE-mini.webp (128 px, recortada, para la lista) · NOMBRE-giro.webp (36 vistas de 240 px, 6 × 6) · bloque-*.webp
import sys, os, glob, json
from PIL import Image, ImageEnhance, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/theme/palabras'); os.makedirs(A, exist_ok=True); E = sys.argv[1]; pide = sys.argv[2:]; T = 240; total = 0; J = os.path.dirname(os.path.abspath(__file__))+'/../../src/components/unidad/palabras/pies.json'; PIES = json.load(open(J)) if os.path.exists(J) else {}
def aviva(im): r, g, b, a = im.split(); c = ImageEnhance.Contrast(ImageEnhance.Color(Image.merge('RGB', (r, g, b))).enhance(1.16)).enhance(1.05); return Image.merge('RGBA', (*c.split(), a))
CRISTAL = {'sed', 'agua', 'vino', 'zumo', 'cerveza', 'sangria'}  # el vidrio fino sale con grano en la transparencia: se alisa
def lee(p, n):
    im = aviva(Image.open(p).convert('RGBA'))
    if n in CRISTAL: r, g, b, a = im.split(); k = 5 if im.width > 400 else 3; im = Image.merge('RGBA', (*[c.filter(ImageFilter.MedianFilter(3)) for c in (r, g, b)], Image.composite(a, a.filter(ImageFilter.MedianFilter(k)).filter(ImageFilter.GaussianBlur(k/3)), a.point(lambda v: 255 if v > 235 or v == 0 else 0))))
    return im
def guarda(im, n, q): global total; f = f'{A}/{n}.webp'; im.save(f, quality=q, alpha_quality=80, method=6); total += os.path.getsize(f); return os.path.getsize(f)//1024
for f in sorted(glob.glob(E+'/*.png')):
    n = os.path.basename(f)[:-4]
    if pide and n not in pide: continue
    im = lee(f, n)
    if n.startswith('bloque-'):
        if n != 'bloque-placa' and n != 'bloque-tecla': im = Image.merge('RGBA', [c.point(lambda v: min(255, int(v*(1.0 if n == 'bloque-dorso' else 1.16)))) for c in im.split()[:3]]+[im.getchannel('A')])
        else: im = Image.merge('RGBA', [c.point(lambda v, k=k: min(255, int(v*k))) for c, k in zip(im.split()[:3], (1.13, 1.07, .93))]+[im.getchannel('A')])
        print(n, im.size, guarda(im, n, 82), 'KB'); continue
    PIES[n] = round((im.height-im.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox()[3])/im.height, 3); k = [guarda(im.resize((560, 560), Image.LANCZOS), n, 80)]; b = im.crop(im.getbbox()); L = max(b.size); q = Image.new('RGBA', (L, L)); q.paste(b, ((L-b.width)//2, (L-b.height)//2)); k.append(guarda(q.resize((128, 128), Image.LANCZOS), n+'-mini', 80))
    v = [f'{E}/giro/{n}/{i:02d}.png' for i in range(36)]
    if all(map(os.path.exists, v)):
        g = Image.new('RGBA', (T*6, T*6)); [g.paste(lee(p, n), (i % 6*T, i//6*T)) for i, p in enumerate(v)]; k.append(guarda(g, n+'-giro', 52))
    print(n, k, 'KB')
json.dump(dict(sorted(PIES.items())), open(J, 'w'), separators=(', ', ': ')); print('total', total//1024, 'KB')
