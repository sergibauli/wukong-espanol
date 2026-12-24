# Tesoros a WebP. Uso: python3 publicar-tesoros.py CARPETA_TESOROS CARPETA_MEDALLONES [A1|N …]
#   tesoros/N.webp (640 px, transparente) · tesoros/med/N-{pendiente,curso,hecha}.webp (240 px, con el aro) · tesoros/N-giro.webp si están las 24 vistas en CARPETA_TESOROS/giro/NOMBRE
import io, os, sys, json
from PIL import Image, ImageEnhance, ImageFilter, ImageChops
AQ = os.path.dirname(os.path.abspath(__file__)); A = AQ+'/../../public/theme/unidades/tesoros'; os.makedirs(A+'/med', exist_ok=True); E, ME = sys.argv[1:3]; T = json.load(open(AQ+'/tesoros.json')); pide = sys.argv[3:]
def guarda(im, f, tope, q=84):
    while True:
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=6)
        if b.tell() <= tope*1000 or q < 36: open(f, 'wb').write(b.getvalue()); return b.tell()
        q -= 4
def apaga(im, sat, luz_): r, g, b, a = im.split(); c = ImageEnhance.Brightness(ImageEnhance.Color(Image.merge('RGB', (r, g, b))).enhance(sat)).enhance(luz_); return Image.merge('RGBA', (*c.split(), a))
def medalla(ob, k, est):
    # sobre el cuenco: sombra suave detrás y el objeto al 78 %
    f = Image.open(f'{ME}/med-{k}-{est}.png').convert('RGBA'); L = 374; o = ob.resize((L, L), Image.LANCZOS); bx = o.getbbox(); o = {'pendiente': lambda: apaga(o, .62, .66), 'curso': lambda: apaga(o, 1.08, 1.04), 'hecha': lambda: apaga(o, 1.08, 1.06)}[est]()
    p = (240-(bx[0]+bx[2])//2, 240-(bx[1]+bx[3])//2); s = Image.new('L', (480, 480)); s.paste(o.split()[3], (p[0]+6, p[1]+16)); s = s.filter(ImageFilter.GaussianBlur(13)).point(lambda v: int(v*.62)); disco = f.split()[3]; s = ImageChops.multiply(s, disco)
    f = Image.composite(Image.new('RGBA', (480, 480), (4, 4, 10, 255)), f, s); f.putalpha(disco); c = Image.new('RGBA', (480, 480)); c.paste(o, p); f.alpha_composite(c); return f.resize((240, 240), Image.LANCZOS)
tot = 0
for n, v in T.items():
    if pide and n not in pide and v['nivel'] not in pide: continue
    f = f"{E}/{v['tesoro']}.png"
    if not os.path.exists(f): print('falta', n, v['tesoro']); continue
    ob = Image.open(f).convert('RGBA'); w = guarda(ob if ob.size == (640, 640) else ob.resize((640, 640), Image.LANCZOS), f'{A}/{n}.webp', 40)
    m = [guarda(medalla(ob, v['nivel'], e), f'{A}/med/{n}-{e}.webp', 14) for e in ('pendiente', 'curso', 'hecha')]; tot += w+sum(m); g = f"{E}/giro/{v['tesoro']}"; x = ''
    if os.path.exists(g+'/23.png'):
        h = Image.new('RGBA', (360*6, 360*4)); [h.paste(Image.open(f'{g}/{i:02d}.png').convert('RGBA').resize((360, 360), Image.LANCZOS), (i % 6*360, i//6*360)) for i in range(24)]; x = f" giro {guarda(h, f'{A}/{n}-giro.webp', 250, 72)//1000}"
    print(n, v['tesoro'], w//1000, [q//1000 for q in m], x)
json.dump({n: v['tesoro'] for n, v in T.items()}, open(A+'/nombres.json', 'w'), ensure_ascii=False); print('total', tot//1000, 'KB')
