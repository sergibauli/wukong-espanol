# Pasa los símbolos de Blender a la web. Uso: python3 scripts/unidades-arte/publicar.py CARPETA
#   public/theme/islas/N.webp (800 px, portada de la unidad)
import pathlib, sys
from PIL import Image, ImageEnhance
RAIZ = pathlib.Path(__file__).resolve().parents[2]; SAL = RAIZ / 'public/theme/islas'; SAL.mkdir(parents=True, exist_ok=True)
for n in range(1, 91):
    f = pathlib.Path(sys.argv[1]) / f'{n}.png'
    if not f.exists(): print('falta', n); continue
    im = Image.open(f).convert('RGBA'); a = im.getchannel('A')
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(1.16)).enhance(1.06); im.putalpha(a)
    im.save(SAL / f'{n}.webp', quality=82, method=4)
print(sum(f.stat().st_size for f in SAL.iterdir()) // 1024, 'KB en total')
