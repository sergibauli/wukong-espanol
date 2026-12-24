# Pasa los símbolos de Blender a la web. Uso: python3 scripts/unidades-arte/publicar.py CARPETA [CARPETA_PLANETAS]
#   public/theme/islas/N.webp (800 px, portada de la unidad) · N-mini.webp (208 px, planeta y listas) · mapas del planeta
import json, pathlib, shutil, sys
from PIL import Image, ImageEnhance
RAIZ = pathlib.Path(__file__).resolve().parents[2]; SAL = RAIZ / 'public/theme/islas'; SAL.mkdir(parents=True, exist_ok=True)
for n in range(1, 91):
    f = pathlib.Path(sys.argv[1]) / f'{n}.png'
    if not f.exists(): print('falta', n); continue
    im = Image.open(f).convert('RGBA'); a = im.getchannel('A')
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(1.16)).enhance(1.06); im.putalpha(a)
    im.save(SAL / f'{n}.webp', quality=82, method=4)
    im.resize((208, 208), Image.LANCZOS).save(SAL / f'{n}-mini.webp', quality=82, method=4)
if len(sys.argv) > 2:
    pla = pathlib.Path(sys.argv[2]); sitios = {}
    for lv in ('A1', 'A2', 'B1', 'B2'):
        sitios.update({int(k): v for k, v in json.load(open(pla / f'{lv}.json')).items()})
        for f in (f'{lv}.webp', f'{lv}-mini.webp', f'{lv}-costa.webp', f'{lv}-paises.png'): shutil.copy(pla / f, SAL / f)
    filas = list(sorted(sitios.items())); js = ',\n'.join('  ' + ', '.join(f'{n}: [{a}, {b}]' for n, (a, b) in filas[i:i + 6]) for i in range(0, len(filas), 6))
    (RAIZ / 'src/components/unidades/paises.js').write_text(f'// Generado por scripts/unidades-arte/publicar.py: centro del país de cada unidad en su planeta (longitud, latitud)\nexport const PAISES = {{\n{js},\n}};\n')
print(sum(f.stat().st_size for f in SAL.glob('*-mini.webp')) // 1024, 'KB mini;', sum(f.stat().st_size for f in SAL.iterdir()) // 1024, 'KB en total')
