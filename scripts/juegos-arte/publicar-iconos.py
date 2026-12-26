# Pasa a la web lo que revela iconos.py: python scripts/juegos-arte/publicar-iconos.py SALIDA [pieza…]
#   piezas/ID.webp (640 px, escenario) · ID-s.webp (300 px, cartel) · ID-accion.webp (tira de 6×5 fotogramas de 384 px, solo se descarga al elegir el juego)
#   piezas/mundo-ID.webp (fondo del cartel, recorte del mundo del propio juego) · peana.webp · marco.webp
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); PUB = AQUI+'/../../public/'; SAL = PUB+'juegos/piezas/'; ENT = sys.argv[1]+'/'; os.makedirs(SAL, exist_ok=True)
# mundo de cada juego y punto del dibujo que se ve en el cartel (x, y, zoom); el escenario usa la imagen entera: ver src/components/juegos/mundos.js
MUNDOS = {
    'ruleta': ('juegos/ruleta/feria-ancho-1', .5, .4, 1.1), 'kahoot': ('juegos/kahoot/feria', .66, .5, 1.25), 'uno': ('juegos/uno/blue', .6, .4, 1.1), 'sopa': ('juegos/memory/bambu', .8, .5, 1.15),
    'memory': ('juegos/memory/nubes', .3, .4, 1.1), 'viaje-mono': ('juegos/viaje/horizonte', .45, .5, 1.2), 'ahorcado': ('juegos/memory/faroles', .7, .4, 1.1), 'scramble': ('juegos/desordenada/poza-ancho-0', .5, .3, 1.1),
    'tornillos': ('juegos/uno/green', .52, .5, 1.1), 'palacio-palabras': ('juegos/memory/palacio', .55, .4, 1.1), 'mapa-mental': ('juegos/memory/eco', .75, .4, 1.1), 'teatro': ('theme/mundos/a2-fondo', .6, .3, 1.15),
    'turbo-kart': ('turbo-kart/circuito-ciudad-dragon', .5, .5, 1.1), 'fichas-palacio': ('turbo-kart/circuito-templo-jade', .4, .2, 1.3), 'brisca': ('juegos/uno/yellow', .6, .3, 1.1), 'pincel-magico': ('juegos/memory/barca', .6, .4, 1.1),
    'pinball-dragon': ('juegos/uno/red', .6, .4, 1.1), 'azar': ('juegos/ruleta/feria-ancho-0', .6, .3, 1.1)}
def peso(f): return os.path.getsize(SAL+f)//1024
def guarda(im, f, q): im.save(SAL+f, quality=q, method=6, alpha_quality=85, exact=False)
for n in sys.argv[2:] or [*MUNDOS, 'peana', 'marco']:
    if n in ('peana', 'marco'):
        im = Image.open(ENT+n+'.png').convert('RGBA'); im = im.crop(im.getbbox())
        im = im.resize((640, round(im.height*640/im.width)), Image.LANCZOS) if n == 'peana' else im.resize((300, 300), Image.LANCZOS); guarda(im, n+'.webp', 82); print(n, im.size, peso(n+'.webp'), 'KB'); continue
    if os.path.exists(ENT+n+'.png'):
        im = Image.open(ENT+n+'.png').convert('RGBA'); guarda(im.resize((640, 640), Image.LANCZOS), n+'.webp', 80); guarda(im.resize((300, 300), Image.LANCZOS), n+'-s.webp', 80)
    if os.path.exists(f'{ENT}accion/{n}/29.png'):
        t = Image.new('RGBA', (384*6, 384*5))
        for k in range(30): t.paste(Image.open(f'{ENT}accion/{n}/{k:02d}.png').convert('RGBA'), (k % 6*384, k//6*384))
        t.save(SAL+n+'-accion.webp', quality=42, alpha_quality=50, method=6)
    f, x, y, z = MUNDOS[n]; im = Image.open(PUB+f+'.webp').convert('RGB'); w, h = im.size; a = h/z*(1.65 if n == 'azar' else .86); b = h/z
    im = im.crop((int((w-a)*x), int((h-b)*y), int((w-a)*x+a), int((h-b)*y+b))); guarda(im.resize((560 if n == 'azar' else 292, 340), Image.LANCZOS), f'mundo-{n}.webp', 60)
    print(n, *[peso(n+s+'.webp') if os.path.exists(SAL+n+s+'.webp') else '-' for s in ('', '-s', '-accion')], peso(f'mundo-{n}.webp'), 'KB')
