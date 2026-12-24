# Pasa a WebP lo que sale de mundos.py y las figuritas grandes de piezas.py --grande. Uso: python3 publicar-mundos.py CARPETA_MUNDOS [CARPETA_PIEZAS]
import os, sys
from PIL import Image, ImageEnhance, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/theme/botica'); M = A+'/mundos'; E = sys.argv[1]; os.makedirs(M, exist_ok=True)
for k in ('A1', 'A2', 'B1', 'B2'):
    for s in ('', '-alto'):
        f = f'{E}/mundo-{k}{s}.png'
        if not os.path.exists(f): print('falta', f); continue
        im = Image.open(f).convert('RGB'); im = ImageEnhance.Color(im).enhance(1.12); im = ImageEnhance.Contrast(im).enhance(1.05); im.save(f'{M}/{k}{s}.webp', quality=80, method=6)
        ma = Image.open(f'{E}/mapa-{k}{s}.png').convert('RGB'); r, g, b = ma.split(); r = r.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2.2))  # la profundidad, algo más ancha que el objeto: al moverse no se rasga el borde
        g = g.filter(ImageFilter.MinFilter(7))  # el agua pegada a un objeto no se mueve: así no arrastra su borde
        Image.merge('RGB', (r, g, b)).save(f'{M}/{k}{s}-mapa.webp', quality=62, method=6)
        if not s:
            w, h = im.size; im.crop((int(w*.02), int(h*.2), int(w*.98), int(h*.68))).resize((840, 236), Image.LANCZOS).save(f'{M}/{k}-tira.webp', quality=70, method=6)
            x = int(w*{'A1': .14, 'A2': .25, 'B1': .13, 'B2': .5}[k]); q = int(h*.3); y = int(h*.42); im.crop((max(0, x-q), y-q, max(0, x-q)+2*q, y+q)).resize((150, 150), Image.LANCZOS).save(f'{M}/{k}-mini.webp', quality=74, method=6)
        print(k+s, os.path.getsize(f'{M}/{k}{s}.webp')//1024, '+', os.path.getsize(f'{M}/{k}{s}-mapa.webp')//1024, 'KB')
if os.path.exists(E+'/peana.png'): Image.open(E+'/peana.png').convert('RGBA').save(A+'/peana.webp', quality=80, method=6)
for n in (sorted(os.listdir(sys.argv[2])) if len(sys.argv) > 2 else []):
    f = os.path.join(sys.argv[2], n, 'g.png')
    if os.path.exists(f): Image.open(f).convert('RGBA').save(f'{A}/piezas/{n}-g.webp', quality=80, alpha_quality=85, method=6)
