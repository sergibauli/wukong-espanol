# Cifras del precio (cierre): cambia el amarillo quemado del fondo de Blender por oro con bisel y un reflejo que se mueve.
# Uso: python oro-precio.py ENTRADA SALIDA desde hasta   (carpetas f_NNN.jpg; la salida puede ser v2/capturas/cierre3d)
import cv2, numpy as np, sys
def relleno(k):
    e = cv2.getStructuringElement(2, (23, 23)); d = cv2.copyMakeBorder(cv2.morphologyEx(k, cv2.MORPH_CLOSE, e), 2, 2, 2, 2, cv2.BORDER_CONSTANT); c, _ = cv2.findContours(d, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return cv2.drawContours(np.zeros_like(d), c, -1, 1, -1)[2:-2, 2:-2]
def oro(i, n):
    h = cv2.cvtColor(i, cv2.COLOR_BGR2HSV).astype(int); H, W = i.shape[:2]; y = np.arange(H)[:, None]
    m = ((h[..., 0] >= 22) & (h[..., 0] <= 36) & (h[..., 1] > 110) & (h[..., 2] > 205) & (y < H*.62)).astype(np.uint8)
    ancho = ((h[..., 0] >= 17) & (h[..., 0] <= 38) & (h[..., 1] > 125) & (h[..., 2] > 222) & (y < H*.62)).astype(np.uint8); ancho = cv2.morphologyEx(ancho, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) | m
    q, l, st, _ = cv2.connectedComponentsWithStats(ancho); nu = np.bincount(l[m > 0], minlength=q); k = np.isin(l, [a for a in range(1, q) if nu[a] > 2500 or (n > 118 and st[a, 4] > 5000)]).astype(np.uint8)  # basta con que una parte sea amarillo limon
    if not k.any(): return i, 0
    k |= ancho & relleno(k)  # el canto de dentro del 9, aunque quede suelto
    c = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); claro = ((i.min(2) > 120) & (i[..., 1] > 215)).astype(np.uint8) & relleno(k)  # dentro de las cifras: la luna no
    q, l = cv2.connectedComponents(claro | c); ids = np.unique(l[c > 0]); g = cv2.morphologyEx(np.isin(l, ids[ids > 0]).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))  # el blanco quemado cuenta si toca las cifras
    f = i.astype(np.float32); a = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.1)[..., None]; xs = np.nonzero(g.any(0))[0]; ys = np.nonzero(k.any(1))[0]; al = max(1, ys[-1]-ys[0])
    L = cv2.GaussianBlur(f[..., 1], (0, 0), 2.2)/255; cara = np.clip((L-.60)/.26, 0, 1)  # 1 en la cara, 0 en el canto
    s = cv2.GaussianBlur((g*cara).astype(np.float32), (0, 0), al/38); nx = cv2.Sobel(s, 5, 1, 0)*al/38*2.2; ny = cv2.Sobel(s, 5, 0, 1)*al/38*2.2  # bisel
    luz = np.clip(.5+.62*(nx*.55+ny*.85), 0, 1.25); v = np.clip((np.arange(H)-ys[0])/al, 0, 1)[:, None]; u = (np.arange(W)-xs[0])/max(1, xs[-1]-xs[0])
    env = .5+.5*np.cos(6.283*(v*.95+.06+ny*.3)); barr = np.exp(-((u[None, :]+v*.35-((n*.021) % 1.9)+.25)/.085)**2)  # cielo arriba, horizonte oscuro, suelo claro; barrido lento
    t = np.clip(.30+.36*env+.62*(luz-.5)+.42*barr, 0, 1)*(.35+.65*cara)
    P = np.array([0, .25, .5, .75, 1.]); C = np.array([[6, 52, 128], [10, 108, 206], [28, 168, 246], [96, 214, 255], [205, 246, 255]], float)
    col = np.stack([np.interp(t, P, C[:, j]) for j in range(3)], -1)
    return (f*(1-a)+col*a).clip(0, 255).astype(np.uint8), int(g.sum())
if __name__ == '__main__':
    A, B, d, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); R = []
    for n in range(d, h+1):
        r, q = oro(cv2.imread(f'{A}/f_{n:03d}.jpg'), n); R.append(q); cv2.imwrite(f'{B}/f_{n:03d}.jpg', r, [1, 96])
    print(R)
