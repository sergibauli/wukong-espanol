#!/usr/bin/env python3
"""Corta en piezas las figuras de frente del juego (mono-frente, yumimi-frente) y pinta lo que cada pieza tapaba.
Deja arte/viaje/rig/<figura>-<pieza>.webp (color, a 2x) y ...-p.webp (R = pelo). Las cajas van en rig/cajas.json.
Uso: recorta-figuras.py <carpeta de personajes del juego>"""
import sys, json, os
import numpy as np, cv2
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'arte', 'viaje', 'rig'); Z = 2
cajas = {}

def carga(n):
    a = Image.open(f'{SRC}/{n}.webp').convert('RGBA'); w, h = a.size
    pm = np.asarray(a).astype(np.float32); al = pm[..., 3:] / 255
    # color sangrado fuera de la silueta antes de ampliar
    c = pm[..., :3].astype(np.uint8); c = cv2.inpaint(c, ((al[..., 0] < .85) * 255).astype(np.uint8) & cv2.dilate((al[..., 0] >= .85).astype(np.uint8), np.ones((15, 15))) * 255, 3, cv2.INPAINT_TELEA)
    C = cv2.resize(c, (w * Z, h * Z), interpolation=cv2.INTER_LANCZOS4); A = cv2.resize(al[..., 0], (w * Z, h * Z), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    bl = cv2.GaussianBlur(C, (0, 0), 1.6); C = cv2.addWeighted(C, 1.7, bl, -.7, 0)
    return C, A

def poli(sh, pts, suave=1.0):
    m = np.zeros(sh, np.uint8); cv2.fillPoly(m, [np.round(np.array(pts, float) * Z * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), suave)

def suelta(fig, pieza, C, m, nuevo=None, radio=7, pelo=None, donante=None):
    """m: mascara final (0..1); nuevo: zona sin dibujo propio, que se pinta desde los bordes"""
    img = C.copy()
    # fuera hilos y motas: solo el trozo mayor, sin nada mas fino que 6 px
    b = (m > .4).astype(np.uint8); b = cv2.morphologyEx(b, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    m = m * cv2.GaussianBlur(cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5))).astype(np.float32), (0, 0), .8)
    if donante is not None and nuevo is not None:  # lo tapado se rellena con un trozo del mismo tejido, repetido en espejo
        x, y, w, h = [int(v * Z) for v in donante]; t = C[y:y + h, x:x + w]; t = np.vstack([np.hstack([t, t[:, ::-1]]), np.hstack([t[::-1], t[::-1, ::-1]])]); R = np.tile(t, (img.shape[0] // t.shape[0] + 1, img.shape[1] // t.shape[1] + 1, 1))[:img.shape[0], :img.shape[1]]
        k = cv2.GaussianBlur((nuevo > .5).astype(np.float32), (0, 0), 3)[..., None]; k = np.where(nuevo[..., None] > .5, np.clip(k * 1.6, 0, 1), 0); img = (img * (1 - k) + R * k).astype(np.uint8); nuevo = None
    ok = (m > .5) & (~(nuevo > .5) if nuevo is not None else True)
    amp = cv2.dilate((m > .02).astype(np.uint8), np.ones((9, 9))) > 0
    ys, xs = np.where(amp); y0, y1, x0, x1 = max(ys.min() - 2, 0), ys.max() + 3, max(xs.min() - 2, 0), xs.max() + 3
    q = slice(y0, y1), slice(x0, x1); hueco = (amp & ~cv2.erode(ok.astype(np.uint8), np.ones((3, 3))).astype(bool))[q]
    sub = cv2.inpaint(img[q], hueco.astype(np.uint8) * 255, radio, cv2.INPAINT_TELEA)
    if nuevo is not None:  # el pintado no debe verse liso: un poco de grano de pelo o tela
        r = np.random.default_rng(3).normal(0, 1, sub.shape[:2]).astype(np.float32); r = cv2.GaussianBlur(r, (0, 0), 1.1) * 14
        k = (nuevo[q] > .5)[..., None]; sub = np.where(k, np.clip(sub + r[..., None], 0, 255), sub).astype(np.uint8)
    out = np.dstack([sub, (m[q] * 255).clip(0, 255).astype(np.uint8)])
    Image.fromarray(out, 'RGBA').save(f'{OUT}/{fig}-{pieza}.webp', quality=94, method=6, exact=True)
    p = pelo(sub) if pelo else np.zeros(sub.shape[:2], np.float32); p = cv2.GaussianBlur(cv2.erode(p.astype(np.float32), np.ones((5, 5))), (0, 0), 2.5)
    Image.fromarray((np.dstack([p * 255] * 3)).clip(0, 255).astype(np.uint8)).save(f'{OUT}/{fig}-{pieza}-p.webp', quality=80)
    cajas.setdefault(fig, {})[pieza] = [x0 / Z, y0 / Z, (x1 - x0) / Z, (y1 - y0) / Z]

# ───── el Rey Mono ─────
C, A = carga('mono-frente'); sh = A.shape
def pardo(s):  # pelo: marron rojizo, ni oro, ni piel, ni tela roja, ni cuero casi negro
    h = cv2.cvtColor(s, cv2.COLOR_RGB2HSV).astype(np.float32); H, S, V = h[..., 0] * 2, h[..., 1] / 255, h[..., 2] / 255
    b = ((H > 8) & (H < 32) & (S > .54) & (S < .93) & (V > .14) & (V < .86)).astype(np.float32)
    return (cv2.GaussianBlur(b, (0, 0), 3) > .62).astype(np.float32)
cab = poli(sh, [(0, 0), (533, 0), (533, 396), (440, 392), (404, 402), (352, 418), (336, 415), (300, 414), (255, 417), (215, 414), (180, 417), (158, 418), (120, 408), (98, 396), (0, 396)], .7) * A
bI = [(149, 443), (171, 461), (172, 512), (167, 540), (165, 549), (152, 572), (136, 595), (131, 625), (119, 641), (112, 658), (50, 662), (50, 440)]
bD = [(334, 456), (334, 516), (342, 541), (356, 566), (369, 590), (369, 616), (374, 627.5), (386, 628.5), (391, 619), (393, 613), (400, 622), (399, 631), (388, 643), (390, 653), (405, 657), (426, 649), (438, 627), (442.5, 603), (437, 577), (437, 570), (429, 540), (421, 519), (396, 485), (394, 468), (381, 457), (361, 445)]
mI, mD = poli(sh, bI, .7) * A, poli(sh, bD, .7) * A
tor = poli(sh, [(160, 415), (346, 413), (367, 428), (371, 440), (363, 451), (334, 460), (334, 540), (341, 548), (345, 580), (363, 610), (375, 632), (360, 642), (352, 640), (285, 650), (272, 631), (242, 652), (210, 635), (200, 650), (150, 638), (141, 668), (120, 641), (140, 612), (159, 580), (163, 548), (171, 515), (171, 462), (147, 443), (139, 430)], .7) * A
pI = poli(sh, [(148, 640), (200, 648), (210, 636), (242, 648), (253, 646), (253, 684), (240, 819), (90, 819), (90, 700), (130, 690), (141, 668)], .7) * A
pD = poli(sh, [(253, 646), (272, 632), (285, 648), (352, 640), (358, 642), (372, 672), (380, 700), (380, 760), (420, 780), (420, 819), (270, 819), (253, 684)], .7) * A
cuello = poli(sh, [(205, 372), (305, 372), (318, 440), (192, 440)], 3); cuello_n = cuello * (1 - (tor > .5)); suelta('mono', 'torso', C, np.maximum(tor, cuello), cuello_n, donante=(225, 422, 60, 8))
suelta('mono', 'cabeza', C, cab, None, 5, pardo)
def disco(x, y, r): m = np.zeros(sh, np.uint8); cv2.circle(m, (int(x * Z), int(y * Z)), int(r * Z), 255, -1); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1)
hI, hD = disco(167, 476, 30), disco(339, 476, 30)
suelta('mono', 'brazoI', C, np.maximum(mI, hI), hI * (mI < .5), 9, pardo, (140, 466, 26, 22)); suelta('mono', 'brazoD', C, np.maximum(mD, hD), hD * (mD < .5), 9, pardo, (338, 466, 26, 22))
aI, aD = poli(sh, [(150, 610), (252, 610), (253, 690), (140, 690), (142, 640)], 2), poli(sh, [(254, 610), (354, 610), (368, 640), (374, 690), (253, 690)], 2)
aI = aI * (pI < .5) * (np.arange(sh[0])[:, None] < 672 * Z); aD = aD * (pD < .5) * (np.arange(sh[0])[:, None] < 672 * Z)
suelta('mono', 'piernaI', C, np.maximum(pI, aI), aI, 9, pardo, (165, 662, 60, 34)); suelta('mono', 'piernaD', C, np.maximum(pD, aD), aD, 9, pardo, (285, 662, 60, 34))
ban = np.zeros(sh, np.uint8); pts = np.array([(330, 652), (365, 654), (400, 648), (430, 636), (455, 618)], float) * Z
for i in range(len(pts) - 1): cv2.line(ban, tuple(np.int32(pts[i])), tuple(np.int32(pts[i + 1])), 255, int(45 * Z), cv2.LINE_AA)
ban = cv2.GaussianBlur(ban.astype(np.float32) / 255, (0, 0), 1); otros = np.maximum.reduce([mD, tor, pD])
col = A * poli(sh, [(356, 470), (533, 470), (533, 819), (385, 700), (356, 690)], 1) * (cv2.dilate((otros > .3).astype(np.uint8), np.ones((5, 5))) == 0); nuevo = ban * (col < .5)
suelta('mono', 'cola', C, np.maximum(col, ban), nuevo, 11, lambda s: np.ones(s.shape[:2], np.float32), (470, 590, 30, 22))

# ───── el rival ─────
C, A = carga('yumimi-frente'); sh = A.shape
f = C.astype(np.float32) / 255; lum = f @ np.array([.3, .59, .11], np.float32); sat = (f.max(2) - f.min(2)) / (f.max(2) + 1e-4); rosa = np.clip((f[..., 0] - f[..., 1] - .13) / .10, 0, 1); rosa[int(250 * Z):] *= 0; rosa[:int(125 * Z), int(200 * Z):int(440 * Z)] *= 0; osc = np.clip((.50 - lum) / .15, 0, 1); osc[int(500 * Z):] *= 0; k = cv2.GaussianBlur(np.clip(1 - rosa - osc, 0, 1), (0, 0), 1.2)
fondo = cv2.GaussianBlur(lum * k, (0, 0), 36) / (cv2.GaussianBlur(k, (0, 0), 36) + .02); g = np.clip(lum / np.maximum(fondo, .3) * .93, 0, 1)
blanco = g[..., None] * np.array([1.0, .985, .965], np.float32); C = (np.clip(f * (1 - k[..., None]) + (blanco * .88 + f * .12) * k[..., None], 0, 1) * 255).astype(np.uint8)
X, Y = np.meshgrid(np.arange(sh[1]) / Z, np.arange(sh[0]) / Z)
for cx, cy in ((203, 212), (436, 206)):  # dos coloretes iguales, suaves, sin borde ni brillo de bola
    d = np.hypot((X - cx) / 34, (Y - cy) / 26); d1 = np.clip(1.25 - d * .55, 0, 1)[..., None]; limpio = (np.hypot((X - 238) / 31, (Y - 166) / 36) > 1) & (np.hypot((X - 397) / 31, (Y - 164) / 36) > 1); base = np.array([246, 243, 238], np.float32); C = np.where((np.hypot((X - cx) / 40, (Y - cy) / 36) < 1)[..., None] & limpio[..., None], base, C.astype(np.float32)); a = (np.exp(-(d ** 2.6) * 1.1) * .62 * limpio)[..., None]; C = (C * (1 - a) + np.array([246, 128, 132], np.float32) * a).clip(0, 255).astype(np.uint8)
pelo = lambda s: (1 - np.clip(cv2.GaussianBlur(((s.astype(np.float32) @ np.array([.3, .59, .11], np.float32) < 150) | (s[..., 0].astype(int) - s[..., 1] > 62)).astype(np.float32), (0, 0), 3) * 4, 0, 1))
fI = [(247, 21), (220, 38), (195, 58), (175, 80), (163, 100), (150, 125), (138, 150), (127, 175), (118, 200), (116, 208)]; fD = [(391, 21), (420, 38), (445, 65), (462, 92), (480, 125), (495, 160), (510, 180), (519, 195)]
oI = poli(sh, fI + [(116, 240), (0, 240), (0, 0), (247, 0)], .7) * A; oD = poli(sh, fD + [(519, 230), (636, 230), (636, 0), (391, 0)], .7) * A
rI = [(101, 276), (112, 290), (117, 310), (114, 340), (109, 365), (108, 400), (106, 420), (103, 439)]; rD = [(540, 282), (518, 290), (510, 310), (511, 330), (517, 360), (517, 400), (521, 418), (529, 439)]
mI = poli(sh, rI + [(100, 460), (30, 460), (30, 276)], .7) * A; mD = poli(sh, rD + [(530, 460), (600, 460), (600, 282)], .7) * A
yI = poli(sh, [(160, 519), (200, 533), (240, 539), (270, 545), (300, 549), (305, 591), (150, 591)], .7) * A; yD = poli(sh, [(474, 519), (435, 533), (395, 539), (368, 545), (338, 549), (332, 591), (490, 591)], .7) * A
cu = A * np.clip(1 - oI - oD - mI - mD - yI - yD, 0, 1); cn = poli(sh, [(120, 200), (108, 250), (103, 290), (100, 340), (100, 400), (106, 445), (160, 440), (160, 200)], 1.5); cn = np.maximum(cn, poli(sh, [(516, 200), (530, 240), (536, 290), (538, 340), (536, 400), (530, 445), (470, 440), (470, 200)], 1.5))
suelta('rival', 'cuerpo', C, np.maximum(cu, cn), cn * (cu < .6), 9, pelo, (200, 330, 80, 60))
def tapa(m, cx, cy, r): d = np.zeros(sh, np.uint8); cv2.circle(d, (int(cx * Z), int(cy * Z)), int(r * Z), 255, -1); d = cv2.GaussianBlur(d.astype(np.float32) / 255, (0, 0), 1); return np.maximum(m, d), d * (m < .5)
m, n = tapa(oI, 205, 52, 32); suelta('rival', 'orejaI', C, m, n, 9, pelo, (200, 330, 80, 60)); m, n = tapa(oD, 432, 50, 32); suelta('rival', 'orejaD', C, m, n, 9, pelo, (200, 330, 80, 60))
m, n = tapa(mI, 103, 312, 30); suelta('rival', 'brazoI', C, m, n, 9, pelo, (200, 330, 80, 60)); m, n = tapa(mD, 527, 312, 30); suelta('rival', 'brazoD', C, m, n, 9, pelo, (200, 330, 80, 60))
for l, y, pts in (('I', yI, [(185, 470), (290, 470), (300, 552), (170, 540)]), ('D', yD, [(350, 470), (455, 470), (468, 540), (338, 552)])): a = poli(sh, pts, 2); suelta('rival', 'pie' + l, C, np.maximum(y, a), a * (y < .5), 9, pelo, (200, 330, 80, 60))
print(json.dumps(cajas))
