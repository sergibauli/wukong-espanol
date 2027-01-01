"""Viaje del Rey Mono: las escenas de cine del duelo (Escena.jsx). De cada ilustración del dueño (16:9) saca la imagen a 1600×900 y una máscara pequeña:
rojo, el personaje (se despega del fondo); verde, el fuego o el hielo del dragón (fluye).   python3 escenas.py CARPETA [--ver carpeta]
CARPETA tiene las ilustraciones originales con sus nombres (<quien>-ataque-ff.jpg, <quien>-victoria-ff.jpg; las de Mono y Yumimi atacando se llaman prueba-nivel-ff y yumimi-contraataque-ff)."""
import sys, pathlib, numpy as np, cv2
SAL = pathlib.Path(__file__).resolve().parents[2] / "public/juegos/viaje/escenas"; SAL.mkdir(exist_ok=True)
# fichero, caja del personaje (x0, y0, x1, y1, en una imagen de 2000 de ancho), colores del dragón (matiz de OpenCV, 0–180)
ESC = {
  "mono-ataque": ("prueba-nivel-ff", (150, 125, 950, 910), (0, 32)), "mono-victoria": ("mono-victoria-ff", (270, 225, 1300, 1030), (0, 32)),
  "yumimi-ataque": ("yumimi-contraataque-ff", (255, 105, 765, 765), (85, 125)), "yumimi-victoria": ("yumimi-victoria-ff", (735, 175, 1390, 860), (85, 125)),
  "luz-ataque": ("luz-ataque-ff", (1050, 285, 1530, 875), (8, 36)), "luz-victoria": ("luz-victoria-ff", (495, 180, 960, 820), (8, 36)),
  "nube-ataque": ("nube-ataque-ff", (345, 225, 965, 875), (130, 172)), "nube-victoria": ("nube-victoria-ff", (480, 230, 950, 905), (130, 172)),
  "hoja-ataque": ("hoja-ataque-ff", (210, 145, 950, 825), (38, 85)), "hoja-victoria": ("hoja-victoria-ff", (435, 220, 1005, 865), (35, 85)),
  "mono-defensa": ("mono-defensa-ff", (285, 150, 1030, 1010), (85, 125)), "mono-golpe": ("mono-golpe-ff", (635, 180, 1420, 870), (85, 125)),
  "yumimi-defensa": ("yumimi-defensa-ff", (845, 210, 1530, 1000), (0, 32)), "yumimi-golpe": ("yumimi-golpe-ff", (1035, 370, 1790, 920), (0, 32)),
  "luz-defensa": ("luz-defensa-ff", (590, 160, 1070, 980), (5, 36)), "luz-golpe": ("luz-golpe-ff", (1105, 360, 1795, 905), (5, 36)),
  "nube-defensa": ("nube-defensa-ff", (460, 305, 940, 965), (130, 172)), "nube-golpe": ("nube-golpe-ff", (965, 330, 1475, 885), (130, 172)),
  "hoja-defensa": ("hoja-defensa-ff", (405, 225, 1080, 1015), (38, 85)), "hoja-golpe": ("hoja-golpe-ff", (890, 305, 1625, 855), (25, 85)),
}
# El rival que sale en dos de ellas no siempre es el que toca: se tapa con el mismo suelo de otra ilustración. (de cuál, caja que se tapa)
TAPA = {"mono-ataque": ("mono-victoria-ff", (1235, 420, 1930, 1000)), "yumimi-ataque": ("yumimi-andar-ff", (1180, 300, 1970, 1010))}
# Siluetas a mano donde el recorte automático se confunde con el dragón
MANO = {"yumimi-defensa": [(938,313),(1125,217),(1333,217),(1354,313),(1500,438),(1508,542),(1396,592),(1250,500),(1217,625),(1325,958),(875,979),(883,833),(854,667),(833,604),(867,500),(967,354)],
  "mono-victoria": [(292,396),(520,450),(645,312),(750,237),(875,300),(867,437),(980,520),(1020,367),(1146,367),(1258,967),(1187,980),(1062,992),(520,1020),(520,896),(354,708),(562,667),(333,492)],
  "nube-ataque": [(396,375),(490,258),(625,250),(812,229),(854,333),(833,541),(950,479),(937,562),(812,646),(792,792),(646,867),(458,783),(458,646),(583,541),(396,458)]}
de, ver = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[sys.argv.index("--ver") + 1]) if "--ver" in sys.argv else None
lee = lambda n: cv2.resize(cv2.imread(str(next(de.rglob(n + ".jpg")))), (1600, 900), interpolation=cv2.INTER_AREA)
K = 0.8; hoja = []
for n, (f, c, (h0, h1)) in ESC.items():
    i = lee(f); x0, y0, x1, y1 = [int(v * K) for v in c]
    if n in TAPA:
        g, t = TAPA[n]; o = lee(g).astype(np.float32); a, b, d, e = [int(v * K) for v in t]; m = np.zeros((900, 1600), np.float32); cv2.ellipse(m, ((a + d) // 2, (b + e) // 2), ((d - a) // 2, (e - b) // 2), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 22)[..., None]
        borde = (m[..., 0] > .05) & (m[..., 0] < .5); o *= (i[borde].mean(0) / o[borde].mean(0)).clip(.6, 1.6); i = np.uint8((i * (1 - m) + o * m).clip(0, 255))
    p = cv2.resize(i, (800, 450), interpolation=cv2.INTER_AREA); gc = np.full((450, 800), cv2.GC_BGD, np.uint8); X0, Y0, X1, Y1 = [v // 2 for v in (x0, y0, x1, y1)]; gc[Y0:Y1, X0:X1] = cv2.GC_PR_BGD
    cv2.ellipse(gc, ((X0 + X1) // 2, (Y0 + Y1) // 2), (int((X1 - X0) * .33), int((Y1 - Y0) * .42)), 0, 0, 360, cv2.GC_PR_FGD, -1); cv2.ellipse(gc, ((X0 + X1) // 2, (Y0 + Y1) // 2), ((X1 - X0) // 8, (Y1 - Y0) // 5), 0, 0, 360, cv2.GC_FGD, -1)
    cv2.grabCut(p, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); q = np.uint8((gc == 1) | (gc == 3)); q = cv2.morphologyEx(q, cv2.MORPH_OPEN, np.ones((5, 5))); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((15, 15)))
    _, et, st, _ = cv2.connectedComponentsWithStats(q); q = np.float32(et == 1 + st[1:, 4].argmax())
    if n in MANO: q = np.zeros_like(q); cv2.fillPoly(q, [np.int32(np.array(MANO[n]) * K / 2)], 1)
    h = cv2.cvtColor(p, cv2.COLOR_BGR2HSV); luz = ((h[..., 0] >= h0) & (h[..., 0] <= h1) | (h[..., 1] < 70)) & (h[..., 2] > 175); luz = cv2.GaussianBlur(np.float32(luz), (0, 0), 5) * (1 - cv2.dilate(q, np.ones((9, 9)))); luz[390:] = 0; luna = h[:92, 400:530, 1] < 110; luz[:92, 400:530][cv2.dilate(np.uint8(luna), np.ones((7, 7))) > 0] = 0
    nn, et, st, _ = cv2.connectedComponentsWithStats(np.uint8(luz > .3)); luz *= cv2.dilate(np.float32(np.isin(et, [k for k in range(1, nn) if st[k, 4] > 2500])), np.ones((15, 15))); luz = cv2.GaussianBlur((luz * 1.8).clip(0, 1), (0, 0), 6)
    mas = np.uint8(np.dstack([luz * 0, luz, cv2.GaussianBlur(q, (0, 0), 4)]).clip(0, 1) * 255); mas = cv2.resize(mas, (400, 225), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(SAL / f"{n}.webp"), i, [cv2.IMWRITE_WEBP_QUALITY, 74]); cv2.imwrite(str(SAL / f"{n}-m.png"), mas)
    print(n, (SAL / f"{n}.webp").stat().st_size // 1024, "KB"); hoja += [np.hstack([cv2.resize(i, (480, 270)), cv2.addWeighted(cv2.resize(i, (480, 270)), .35, cv2.resize(mas, (480, 270)), .8, 0)])]
if ver: cv2.imwrite(str(ver / "escenas.jpg"), np.vstack([np.hstack(hoja[k:k + 2]) for k in range(0, len(hoja), 2)]))
