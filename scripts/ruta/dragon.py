"""Piezas del dragón que cruza la Ruta: public/theme/dragon.webp y dragon-enroscado.webp → una sola lámina 512 × 512
(public/theme/ruta/dragon-piezas.webp). Arriba, el cuerpo desenrollado en una tira que se repite; abajo, cabeza y pata.
Uso: python3 scripts/ruta/dragon.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = "public/theme/"
A = Image.open(R + "dragon.webp").convert("RGBA").resize((832, 960), Image.LANCZOS)
B = Image.open(R + "dragon-enroscado.webp").convert("RGBA").resize((651, 960), Image.LANCZOS)

def recorte(im, poligono, difumina):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).polygon(poligono, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(difumina))
    a = np.asarray(im).astype(float)
    a[..., 3] *= np.asarray(m) / 255
    return Image.fromarray(a.astype("uint8"))

# Cuerpo: cortes vientre → punta de la cresta, a lo largo del cuello pintado
cortes = [((455, 300), (612, 92)), ((482, 318), (690, 190)), ((492, 345), (706, 320)), ((476, 382), (690, 440)), ((436, 412), (612, 528)), ((372, 436), (508, 576)), ((300, 458), (412, 606))]
v = np.array([c[0] for c in cortes], float); f = np.array([c[1] for c in cortes], float); c = v * .55 + f * .45
largo = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))])
def curva(p, s):  # Catmull-Rom sobre la longitud
    i = min(max(np.searchsorted(largo, s) - 1, 0), len(p) - 2); t = (s - largo[i]) / (largo[i + 1] - largo[i])
    a, b, d, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
    return .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3)
AN, AL, SOL = 512, 184, 90
src = np.asarray(A).astype(float); src[..., :3] *= src[..., 3:] / 255
tira = np.zeros((AL, AN + SOL, 4))
for x in range(AN + SOL):
    s = largo[-1] * x / (AN + SOL - 1); pv, pf = curva(v, s), curva(f, s)
    for y in range(AL):
        q = pf + (pv - pf) * (y / (AL - 1)); X, Y = q; i, j = int(X), int(Y); u, w = X - i, Y - j
        tira[y, x] = (src[j, i] * (1 - u) + src[j, i + 1] * u) * (1 - w) + (src[j + 1, i] * (1 - u) + src[j + 1, i + 1] * u) * w
r, g, b = tira[..., 0], tira[..., 1], tira[..., 2]
fondo = np.clip((r - 2.6 * g - 20) / 40, 0, 1) * (np.arange(AL)[:, None] < 42)  # rojo plano de detrás de la cresta
tira *= (1 - fondo)[..., None]
k = np.linspace(0, 1, SOL)[None, :, None]
tira[:, :SOL] = tira[:, :SOL] * k + tira[:, AN:] * (1 - k)
tira = tira[:, :AN]
al = np.maximum(tira[..., 3:], 1); tira[..., :3] = np.minimum(tira[..., :3] * 255 / al, 255)

hoja = Image.new("RGBA", (512, 512))
hoja.paste(Image.fromarray(tira.astype("uint8")), (0, 0))
cab = recorte(A, [(70, -20), (412, -20), (392, 72), (440, 118), (474, 128), (466, 170), (446, 225), (424, 285), (400, 335), (335, 365), (215, 460), (70, 460)], 5).crop((85, 0, 485, 455))
hoja.paste(cab.resize((280, 318), Image.LANCZOS), (0, 190))
pata = recorte(B, [(262, 495), (340, 488), (398, 535), (425, 575), (432, 605), (372, 640), (362, 705), (270, 716), (220, 700), (218, 640), (300, 622), (322, 590), (275, 575)], 3).crop((215, 480, 440, 720))
p = np.asarray(pata).astype(float); p[..., :3] = np.clip(p[..., :3] * [1.32, 1.3, 1.2] + 8, 0, 255)
hoja.paste(Image.fromarray(p.astype("uint8")).resize((200, 213), Image.LANCZOS), (300, 192))
# Cola: llamas de la melena, abiertas hacia atrás
mel = recorte(A, [(322, 150), (400, 108), (480, 118), (470, 165), (462, 205), (430, 240), (430, 290), (404, 330), (345, 330), (318, 250)], 4).crop((315, 100, 490, 340))
mel = np.asarray(mel.resize((146, 106), Image.LANCZOS)).astype(float)
vv, uu = np.mgrid[0:106, 0:146] / np.array([105, 145]).reshape(2, 1, 1)
mel[..., 3] *= np.clip((uu * 1.25 + .07 - np.abs(vv - .40)) * 7, 0, 1) * np.clip(uu * 9, 0, 1)  # nace fina, como la cola
hoja.paste(Image.fromarray(mel.astype("uint8")), (302, 406))
hoja.save(R + "ruta/dragon-piezas.webp", quality=86, method=6)
o = Image.new("RGBA", (512, 512), (90, 110, 150, 255)); o.alpha_composite(hoja); o.convert("RGB").save("/tmp/claude-0/s/599123442624/scratchpad/piezas.png") if __import__("os").path.isdir("/tmp/claude-0/s/599123442624/scratchpad") else None
