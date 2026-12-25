# PNG de palabras.py y bloque.py → public/theme/palabras. Uso: python publicar.py CARPETA [nombre…] [--nuevos]
#   pies.json (junto a Rueda.jsx): cuánto hay que bajar el objeto para que apoye en su plato · giros24.json: los que llevan la vuelta en 24 vistas y no en 36
#   --nuevos: solo lo que falta; no pisa lo ya publicado (la ropa, los alimentos y los muebles son los de la guía)
#   NOMBRE.webp (460-512 px) · NOMBRE-mini.webp (128 px, recortada, para la lista) · NOMBRE-giro.webp (las vistas que haya: 24 → 6 × 4 de 176 px; las 36 primeras de comida, 6 × 6 de 240) · bloque-*.webp
import sys, os, glob, json
from PIL import Image, ImageEnhance, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/theme/palabras'); os.makedirs(A, exist_ok=True); E = sys.argv[1]; pide = [x for x in sys.argv[2:] if x != '--nuevos']; T = 176; total = 0; J = os.path.dirname(os.path.abspath(__file__))+'/../../src/components/unidad/palabras/pies.json'; PIES = json.load(open(J)); J24 = J.replace('pies', 'giros24'); V24 = set(json.load(open(J24)))
def aviva(im): r, g, b, a = im.split(); c = ImageEnhance.Contrast(ImageEnhance.Color(Image.merge('RGB', (r, g, b))).enhance(1.16)).enhance(1.05); return Image.merge('RGBA', (*c.split(), a))
CRISTAL = {'sed', 'agua', 'vino', 'zumo', 'cerveza', 'sangria'}  # el vidrio fino sale con grano en la transparencia: se alisa
def lee(p, n):
    im = aviva(Image.open(p).convert('RGBA'))
    if n in CRISTAL: r, g, b, a = im.split(); k = 5 if im.width > 400 else 3; im = Image.merge('RGBA', (*[c.filter(ImageFilter.MedianFilter(3)) for c in (r, g, b)], Image.composite(a, a.filter(ImageFilter.MedianFilter(k)).filter(ImageFilter.GaussianBlur(k/3)), a.point(lambda v: 255 if v > 235 or v == 0 else 0))))
    return im
def guarda(im, n, q): global total; f = f'{A}/{n}.webp'; im.save(f, quality=q, alpha_quality=80 if q > 50 else 45, method=6); total += os.path.getsize(f); return os.path.getsize(f)//1024
for f in sorted(glob.glob(E+'/*.png')):
    n = os.path.basename(f)[:-4]
    if pide and n not in pide: continue
    if not n.startswith('bloque-') and os.path.isdir(f'{E}/giro/{n}') and len(glob.glob(f'{E}/giro/{n}/*.png')) not in (24, 36): continue  # aún se está pintando
    if '--nuevos' in sys.argv and n in PIES and os.path.exists(f'{A}/{n}-giro.webp'): continue
    im = lee(f, n)
    if n.startswith('bloque-'):
        if n != 'bloque-placa' and n != 'bloque-tecla': im = Image.merge('RGBA', [c.point(lambda v: min(255, int(v*(1.0 if n == 'bloque-dorso' else 1.16)))) for c in im.split()[:3]]+[im.getchannel('A')])
        else: im = Image.merge('RGBA', [c.point(lambda v, k=k: min(255, int(v*k))) for c, k in zip(im.split()[:3], (1.13, 1.07, .93))]+[im.getchannel('A')])
        print(n, im.size, guarda(im, n, 82), 'KB'); continue
    PIES[n] = round((im.height-im.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox()[3])/im.height, 3); k = [guarda(im.resize((512, 512), Image.LANCZOS) if im.width > 512 else im, n, 70)]; b = im.crop(im.getbbox()); L = max(b.size); q = Image.new('RGBA', (L, L)); q.paste(b, ((L-b.width)//2, (L-b.height)//2)); k.append(guarda(q.resize((128, 128), Image.LANCZOS), n+'-mini', 80))
    v = sorted(glob.glob(f'{E}/giro/{n}/*.png')); (V24.add if len(v) == 24 else V24.discard)(n)
    if len(v) in (24, 36): g = Image.new('RGBA', (T*6, T*(len(v)//6))); [g.paste(lee(p, n).resize((T, T), Image.LANCZOS), (i % 6*T, i//6*T)) for i, p in enumerate(v)]; k.append(guarda(g, n+'-giro', 33))
    print(n, k, 'KB')
json.dump(dict(sorted(PIES.items())), open(J, 'w'), separators=(', ', ': ')); json.dump(sorted(V24), open(J24, 'w')); print('total', total//1024, 'KB')
