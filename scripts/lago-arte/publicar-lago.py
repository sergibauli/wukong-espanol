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
def horizonte(im, mapa, hor):
    # donde el agua lejana toca el cielo, una franja de bruma tapa la raya
    import numpy as np
    a = np.asarray(im).astype('f4'); h, w = a.shape[:2]; m = np.asarray(mapa.resize((w, h), Image.LANCZOS)).astype('f4')/255; libre = np.clip(np.maximum(m[..., 2], m[..., 1]), 0, 1); libre = np.asarray(Image.fromarray((libre*255).astype('u1')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype('f4')/255
    y0 = int(hor*h)+(24 if h > w else 28); f = lambda q: np.median(a[q][libre[q] > .9], axis=0) if (libre[q] > .9).sum() > 6 else None; c1, c2 = f(y0-26), f(y0+26)
    if c1 is None or c2 is None: return im
    y = np.arange(h)[:, None]; g = np.exp(-((y-y0)/20.)**2)*.96; g = g*libre; c = (c1+c2)/2; return Image.fromarray(np.clip(a*(1-g[..., None])+c*g[..., None], 0, 255).astype('u1'))
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sitios.json'); J = json.load(open(S)) if os.path.exists(S) else {}
for k in sys.argv[2:] or [n+s for n in ('A1', 'A2', 'B1', 'B2') for s in ('', '-alto')]:
    f = f'{E}/lago-{k}.png'
    if not os.path.exists(f): print('falta', f); continue
    T = (840, 1400) if 'alto' in k else (1600, 900); P = json.load(open(f'{E}/pos-{k}.json')); b0 = horizonte(Image.open(f).convert('RGB').resize(T, Image.LANCZOS), Image.open(f'{E}/mapa-{k}.png').convert('RGB'), P['orilla']); limpio = realza(b0); im = rayos(limpio, P['luz'], k); print(guarda(im, f'{A}/{k}.webp', 128))
    if os.path.exists(f'{E}/luces-{k}.png'):
        import numpy as np
        L = lambda i: np.asarray(i).astype('f4')/255; a_, b_ = L(b0)**2.2, L(Image.open(f'{E}/luces-{k}.png').convert('RGB').resize(T, Image.BICUBIC))**2.2; lu = realza(Image.fromarray((np.clip(a_+b_, 0, 1)**(1/2.2)*255+.5).astype('u1'))); d = ImageChops.subtract(lu, limpio).point(lambda v: max(0, (v-3)*255//252)); print(guarda(d, f'{A}/{k}-luces.webp', 45, 74))
        ImageChops.add(im, d).save(f'{E}/encendido-{k}.jpg', quality=88)
    r, g, b = Image.open(f'{E}/mapa-{k}.png').convert('RGB').resize(T, Image.LANCZOS).split(); r = r.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2.2)); g = g.filter(ImageFilter.MinFilter(7)); print(guarda(Image.merge('RGB', (r, g, b)), f'{A}/{k}-mapa.webp', 40, 62)); J[k] = P
json.dump(J, open(S, 'w'), ensure_ascii=False, indent=1)
