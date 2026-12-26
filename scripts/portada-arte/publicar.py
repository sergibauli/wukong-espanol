# De los PNG de reino.py a public/theme/reino/: la pintura, la de detrás, los cuatro mapas apilados (profundidad · agua y nubes · luces ·
# profundidad de lo de detrás) y la viñeta de cada mundo. Uso: python3 publicar.py SALIDA
import sys, pathlib
from PIL import Image, ImageFilter
D = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parents[2]/'public/theme/reino'; R.mkdir(exist_ok=True); peso = 0
def pon(im, n, q):
    global peso; im.save(R/n, quality=q, method=6); peso += (R/n).stat().st_size; print(n, im.size, (R/n).stat().st_size//1024, 'KB')
for k in ('aprende', 'escucha', 'habla', 'juega'):
    for v in ('', '-m'):
        n = k+v
        if not (D/f'{n}-tras.png').exists(): continue
        im = Image.open(D/f'{n}.png').convert('RGB'); w, h = im.size; pon(im.filter(ImageFilter.UnsharpMask(1.2, 60, 2)), n+'.webp', 80)
        pon(Image.open(D/f'{n}-tras.png').convert('RGB'), n+'-tras.webp', 66)
        t = (w//2, h//2) if not v else (w*3//4//2*2, h*3//4//2*2); r, g, b = Image.open(D/f'{n}-mapa.png').convert('RGB').split(); f = Image.open(D/f'{n}-mapa-tras.png').convert('RGB').split()[0]
        p = Image.new('L', (t[0], t[1]*4)); p.paste(r.resize(t, Image.NEAREST), (0, 0))
        for i, c in ((1, g), (2, b), (3, f)): p.paste(c.resize(t, Image.BOX), (0, t[1]*i))
        pon(p.convert('RGB'), n+'-mapa.webp', 84)
        if not v: x, y, m = int(w*.65), int(h*.46), int(h*.33); pon(im.crop((x-m, y-m, x+m, y+m)).resize((192, 192), Image.LANCZOS), k+'-mini.webp', 82)
print(round(peso/1024), 'KB')
