# Pasa a WebP lo que saca lago.py. Uso: python3 publicar-lago.py CARPETA [A1 A1-alto …]
#   K.webp la escena · K-mapa.webp (R profundidad, G agua, B cielo) · K-luces.webp la luz que se suma al encender (sobre negro: mezclar con plus-lighter) · sitios.json
import io, os, sys, json
from PIL import Image, ImageEnhance, ImageFilter, ImageChops
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/theme/unidades/lago'); E = sys.argv[1]; os.makedirs(A, exist_ok=True)
def realza(im): return ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.12)).enhance(1.05)
def guarda(im, f, tope, q=84):
    while True:
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= tope*1000 or q < 40: open(f, 'wb').write(b.getvalue()); return f'{os.path.basename(f)} {b.tell()//1000} KB q{q}'
        q -= 3
def rayos(im, luz, k):
    # haces suaves que salen del astro; solo se notan sobre lo oscuro
    import numpy as np
    a = np.asarray(im).astype('f4')/255; h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype('f4'); dx, dy = (x/w-luz[0])*w/h, y/h-luz[1]; d = np.hypot(dx, dy); an = np.arctan2(dy, dx)
    r = sum(m*np.sin(an*f+q) for f, q, m in ((9, .4, .5), (17, 2.1, .35), (29, 4.2, .25), (5, 1.1, .4))); r = np.clip(r*.6+.15, 0, 1)**1.3*np.clip(1-np.exp(-(d/.10)**2), 0, 1)*np.exp(-d*2.1); c = np.array({'A1': (1, .93, .66), 'A2': (.8, .72, 1), 'B1': (1, 1, 1), 'B2': (1, .74, .4)}[k[:2]], 'f4'); f = {'A1': .30, 'A2': .14, 'B1': .22, 'B2': .30}[k[:2]]
    g = r[..., None]*c*f; return Image.fromarray((np.clip(1-(1-a)*(1-g), 0, 1)*255+.5).astype('u1'))
J = json.load(open(A+'/sitios.json')) if os.path.exists(A+'/sitios.json') else {}
for k in sys.argv[2:] or [n+s for n in ('A1', 'A2', 'B1', 'B2') for s in ('', '-alto')]:
    f = f'{E}/lago-{k}.png'
    if not os.path.exists(f): print('falta', f); continue
    T = (840, 1400) if 'alto' in k else (1600, 900); b0 = Image.open(f).convert('RGB').resize(T, Image.LANCZOS); P = json.load(open(f'{E}/pos-{k}.json')); limpio = realza(b0); im = rayos(limpio, P['luz'], k); print(guarda(im, f'{A}/{k}.webp', 128))
    if os.path.exists(f'{E}/luces-{k}.png'):
        lu = realza(Image.open(f'{E}/luces-{k}.png').convert('RGB').resize(T, Image.LANCZOS)); d = ImageChops.subtract(lu, limpio).point(lambda v: max(0, (v-4)*255//251)); print(guarda(d, f'{A}/{k}-luces.webp', 45, 74))
    r, g, b = Image.open(f'{E}/mapa-{k}.png').convert('RGB').resize(T, Image.LANCZOS).split(); r = r.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2.2)); g = g.filter(ImageFilter.MinFilter(7)); print(guarda(Image.merge('RGB', (r, g, b)), f'{A}/{k}-mapa.webp', 40, 62)); J[k] = P
json.dump(J, open(A+'/sitios.json', 'w'), ensure_ascii=False, indent=1)
