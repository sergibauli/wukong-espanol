# Puente del arcoíris del corto: acerca la cámara a la toma real (viaje60.cjs casillas, LISTA=arco:5:6 ESC=3) y la deja en capturas/corto/f_2489… a 1080×1920.
# Uso: python3 corto-puente.py TOMA SALIDA
import sys, cv2, numpy as np
T, S = sys.argv[1:3]
# fotograma de la toma: centro x, centro y, acercamiento. Un tramo por plano: entre tramos hay corte.
K = [[(0, .36, .60, 1.35), (24, .38, .60, 1.55)], [(36, .5, .58, 1.12), (62, .48, .55, 1.12), (72, .40, .56, 1.28), (86, .52, .50, 1.30), (104, .60, .42, 1.30)], [(108, .40, .60, 1.5), (120, .42, .60, 1.45), (140, .62, .54, 1.30), (160, .60, .57, 1.32), (180, .53, .62, 1.45)]]
for tr in K:
    x = [k[0] for k in tr]
    for n in range(x[0], (x[-1] if tr is not K[0] else 35) + 1):
        i = cv2.imread(f'{T}/f_{n:03d}.jpg'); h, w = i.shape[:2]; g = np.arange(-4, 5); b = np.exp(-g * g / 8.); b /= b.sum()  # camino suavizado
        cx, cy, z = (float((np.interp(n + g, x, [k[j] for k in tr]) * b).sum()) for j in (1, 2, 3)); m = .5 / z; cx, cy = np.clip(cx, m, 1 - m), np.clip(cy, m, 1 - m); s = 1080 * z / w
        o = cv2.warpAffine(i, np.float32([[s, 0, 540 - cx * w * s], [0, s, 960 - cy * h * s]]), (1080, 1920), flags=cv2.INTER_LANCZOS4 if s > 1 else cv2.INTER_AREA if s < .7 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        cv2.imwrite(f'{S}/f_{2489 + n}.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 96])
