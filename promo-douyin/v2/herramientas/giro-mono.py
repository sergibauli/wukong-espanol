# Giro del Rey Mono en el arranque (fotogramas 212-248 de la película): quita al mono de la toma y pone el del juego (v2/capturas/mono-vivo) con el mismo movimiento, velo de luz y nube delante.
# De paso convierte el salto de tamaño del 224 al 225 en un acercamiento suave. Uso: python giro-mono.py PNG_ORIGINALES T.json MASCARA_REF.png SALIDA [mono=0 deja solo el arreglo de cámara]
import sys, json, os, numpy as np, cv2
O, TJ, MK, S = sys.argv[1:5]; MONO = len(sys.argv) < 6; os.makedirs(S, exist_ok=True)
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../capturas/mono-vivo'); A, B, REF = 212, 248, 226
W, H = 1080, 1920; PIE = np.array([520., 1580.]); rd = lambda n: cv2.imread(f'{O}/{n}.png').astype(np.float32)
T = {int(k): np.array(v) for k, v in json.load(open(TJ)).items()}
def par(n): h = T[n]; return np.array([np.log(np.hypot(h[0, 0], h[1, 0])), *(h @ [*PIE, 1])])
P = {n: par(n) for n in range(218, 246)}
ns = np.arange(236, 246); Q = np.array([P[n] for n in ns]); c = [np.polyfit(ns-240, Q[:, i], 4) for i in range(3)]  # al final la pista tiembla: curva suave
for n in range(240, 246): P[n] = np.array([np.polyval(k, n-240) for k in c])
v = P[245]-P[244]
for n in range(246, B+1): v = v*.72; P[n] = P[n-1]+v
for n in range(A, 218): P[n] = P[218].copy()
sim = lambda p: np.array([[np.exp(p[0]), 0, p[1]-np.exp(p[0])*PIE[0]], [0, np.exp(p[0]), p[2]-np.exp(p[0])*PIE[1]], [0, 0, 1]])
# acercamiento: de 214 a 224 el cuadro crece hasta casar con el 225
dif = P[225]-P[224]
def empuje(n):
    if n < 214 or n > 224: return np.eye(3)
    u = (n-214)/10; u = u*u*(3-2*u) if u < 1 else 1.; e = dif*u; a = P[n]; q = a+e; return sim(q) @ np.linalg.inv(sim(a))
ref = rd(REF); m = (cv2.imread(MK, 0) > 110).astype(np.uint8); m[1600:] = 0; m[1560:, :440] = 0; m[1560:, 680:] = 0
nucleo = cv2.erode(m, np.ones((9, 9))); quita = m.copy(); cv2.line(quita, (345, 1597), (785, 1283), 1, 46)
cola = np.zeros_like(m); cola[1400:1550, 640:790] = ((ref[1400:1550, 640:790, 2] < 225) & (ref[1400:1550, 640:790, 1] < .62*ref[1400:1550, 640:790, 2])); quita |= cv2.morphologyEx(cola, cv2.MORPH_CLOSE, np.ones((15, 15))); quita = cv2.dilate(quita, cv2.getStructuringElement(2, (35, 35)))
gris = lambda s, f=.0: cv2.GaussianBlur(s, (0, 0), f)
rng = np.random.default_rng(4); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
for n in range(A, B+1):
    a = rd(n); Z = empuje(n)
    if MONO and n >= 214:
        M = sim(P[n]); w = lambda im, i=cv2.INTER_LINEAR: cv2.warpAffine(im, M[:2], (W, H), flags=i)
        k = w(nucleo, cv2.INTER_NEAREST) > 0; r = w(ref); lum = r[k].mean(1); med = [np.polyfit(r[..., i][k], a[..., i][k], 1) for i in range(3)]; g = np.clip(np.mean([x[0] for x in med]), 0, 1.02)
        o = np.array([np.median(a[..., i][k]-g*r[..., i][k]) for i in range(3)])  # velo de luz de ese fotograma
        z = w(quita, cv2.INTER_NEAREST); ys, xs = np.nonzero(z); y0, y1, x0, x1 = max(ys.min()-30, 0), min(ys.max()+30, H), max(xs.min()-30, 0), min(xs.max()+30, W)
        q = a[y0:y1, x0:x1]; e = 4; zz = cv2.resize(z[y0:y1, x0:x1], None, fx=1/e, fy=1/e, interpolation=cv2.INTER_AREA); peq = cv2.inpaint(cv2.resize(q, (zz.shape[1], zz.shape[0]), interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8), (zz > 0).astype(np.uint8), 5, cv2.INPAINT_TELEA)
        rel = cv2.GaussianBlur(cv2.resize(peq, (q.shape[1], q.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32), (0, 0), 5); s = cv2.GaussianBlur(z[y0:y1, x0:x1].astype(np.float32), (0, 0), 4)[..., None]
        limpio = a.copy(); limpio[y0:y1, x0:x1] = q*(1-s)+rel*s
        f = min(74+(n-214), 208); im = cv2.imread(f'{V}/f_{f:03d}.jpg').astype(np.float32); col, al = im[:, :480], im[:, 480:]/255
        cuerpo = cv2.dilate(cv2.morphologyEx((al[..., 0] > .6).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(2, (57, 57))), cv2.getStructuringElement(2, (47, 47)))  # fuera del cuerpo, lo oscuro no tapa: el aro es solo luz
        fuera = (cuerpo == 0) & (col.max(2) < 95); al = al*(1-cv2.GaussianBlur(fuera.astype(np.float32), (0, 0), 1.2))[..., None]
        gx = np.clip(np.minimum(np.arange(480), 479-np.arange(480))/70, 0, 1); gx = (gx*gx*(3-2*gx))[None, :, None]; lib = (cuerpo == 0)[..., None]; col = np.where(lib, col*gx, col); al = np.where(lib, al*gx*min(1, .25+.75*max(0, (n-215)/6)), al)
        pie = np.clip((728-np.arange(854))/8, 0, 1)[:, None, None]; col = col*pie; al = al*pie; col, al = col.astype(np.float32), al.astype(np.float32)
        es = np.exp(P[n][0])*ESC if (ESC := .88) else 1; K = np.array([[es, 0, P[n][1]-es*262], [0, es, P[n][2]+8*np.exp(P[n][0])-es*712]])
        fl = cv2.INTER_AREA if es < .6 else cv2.INTER_LINEAR; red = 1.
        if es < .6: red = .5; col = cv2.resize(col, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); al = cv2.resize(al, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); K = K @ np.array([[2, 0, 0.5], [0, 2, .5], [0, 0, 1]])
        col = cv2.warpAffine(col, K, (W, H), flags=cv2.INTER_LINEAR); al = cv2.warpAffine(al, K, (W, H), flags=cv2.INTER_LINEAR)
        cu = al[..., :1]; ca = col*np.array([.80, .93, 1.02])  # luz cálida de la puerta
        borde = np.clip(cu-cv2.GaussianBlur(cu, (0, 0), 7*np.exp(P[n][0]))[..., None], 0, 1)*(1-np.clip((yy-P[n][2]+120)/200, 0, 1))[..., None]; ca = ca+borde*np.array([70, 165, 235])*1.1
        sx, sy = 175*np.exp(P[n][0]), 24*np.exp(P[n][0]); som = .42*np.exp(-(((xx-P[n][1])/sx)**2+((yy-P[n][2]-2)/sy)**2))[..., None]; limpio = limpio*(1-som*g)
        out = limpio*(1-cu)+(g*ca+o*cu)
        # nube delante de los pies: la de la propia toma, que ya está quieta en ese sitio
        nb = np.clip((yy-(P[n][2]+6*np.exp(P[n][0])))/(34*np.exp(P[n][0])), 0, 1)[..., None]; out = out*(1-nb)+a*nb
    else: out = a
    if not np.allclose(Z, np.eye(3)): out = cv2.warpAffine(out, Z[:2], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    cv2.imwrite(f'{S}/{n}.png', out.clip(0, 255).astype(np.uint8)); print(n, round(float(np.exp(P[n][0])), 3), 'velo' if MONO and n >= 214 else '', round(float(g), 2) if MONO and n >= 214 else '')
