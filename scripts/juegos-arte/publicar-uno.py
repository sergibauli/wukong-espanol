# Pasa a WebP los renders de cuatro_mundos.py → public/juegos/uno/. Uso: python3 publicar-uno.py CARPETA
#   K.webp y K-alto.webp (pintura) · mapa-K….webp (profundidad y máscaras) · carta-K.webp (la ventana de las cartas)
import os, sys
from PIL import Image, ImageEnhance
E = sys.argv[1]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/juegos/uno'); os.makedirs(A, exist_ok=True)
# trozo de la pintura ancha que se ve en la carta: centro x, borde de arriba y ancho, de 0 a 1 (proporción 1:0,8)
CARTA = dict(red=(.655, .06, .40), green=(.52, .16, .40), blue=(.60, .06, .42), yellow=(.60, .05, .42))
def guarda(im, n, q): im.save(f'{A}/{n}.webp', 'WEBP', quality=q, method=6); print(n, im.size, os.path.getsize(f'{A}/{n}.webp')//1000, 'KB')
for k in ('red', 'green', 'blue', 'yellow'):
    for c in (k, k+'-alto'):
        if not os.path.exists(f'{E}/{c}.png'): continue
        im = Image.open(f'{E}/{c}.png').convert('RGB'); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.12)).enhance(1.05); guarda(im, c, 80)
        if os.path.exists(f'{E}/mapa-{c}.png'): guarda(Image.open(f'{E}/mapa-{c}.png').convert('RGB'), 'mapa-'+c, 60)
        if c == k: cx, y, w = CARTA[k]; W, H = im.size; w *= W; guarda(im.crop((int(cx*W-w/2), int(y*H), int(cx*W+w/2), int(y*H+w*.8))).resize((480, 384), Image.LANCZOS), 'carta-'+k, 82)
