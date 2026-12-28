# El Rey Mono en movimiento (public/mascota-reymono.mp4, fondo negro) recortado para ponerlo delante de otra escena.
# Los 211 PNG de entrada, a 30 por segundo: 0–36 = originales 70–99 interpolados (24→30) · 37–104 = originales 100–167 tal cual (el giro del bastón no se interpola: se rompe) · 105–210 = originales 168–240 interpolados (20→30).
#   interpolar: ffmpeg -framerate 24 -start_number 70 -i ORIG/m_%03d.png -vf minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1 PNG/m_%03d.png
# Uso: python mono-vivo.py PNG v2/capturas/mono-vivo desde hasta
# Cada imagen lleva a la izquierda el color y a la derecha la opacidad: el cuerpo tapa; las estelas y las chispas se suman como luz.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
E, S, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); os.makedirs(S, exist_ok=True)
import functools
@functools.lru_cache(64)
def brillo(g):
    x = np.asarray(Image.open(f'{E}/m_{g:03d}.png').convert('RGB')).astype(np.float32); m = x.max(2); m[:75, :175] = 0; m[765:, 300:] = 0; m[(x[..., 2] > x[..., 0]*1.15) & (x[..., 1] > x[..., 0]*1.1) & (m > 40)] = 0; return N.gaussian_filter(m, .8)
disco = lambda r: np.hypot(*np.mgrid[-r:r+1, -r:r+1]) <= r+.3
for f in range(a, b):
    x = np.asarray(Image.open(f'{E}/m_{f:03d}.png').convert('RGB')).astype(np.float32)
    x[:75, :175] = 0; x[765:, 300:] = 0  # esquinas con texto
    l = N.gaussian_filter(x.max(2), .8); nb = l > 17; R, G, B = x[..., 0], x[..., 1], x[..., 2]; nb &= ~((B > R*1.15) & (G > R*1.1) & (l > 40))  # sin la estela azul
    L, n = N.label(~nb); t = N.sum(~nb, L, range(1, n+1)); nb |= np.isin(L, 1+np.flatnonzero(t < 420))  # huecos pequeños dentro del traje
    P = np.pad(nb, 20); co = N.binary_opening(P, disco(12)); L, n = N.label(co)
    if n > 1: co = L == 1+np.argmax(N.sum(co, L, range(1, n+1)))
    co = (N.binary_dilation(co, disco(9)) & P)[20:-20, 20:-20]; co = N.binary_opening(co, disco(2))
    L, n = N.label(~co); t = N.sum(~co, L, range(1, n+1)); co |= np.isin(L, 1+np.flatnonzero(t < 1500))  # los ojos y otros brillos encerrados
    if f > 36:  # el aro y las estelas se mueven; el cuerpo se queda: solo tapa lo que sigue ahí en los fotogramas vecinos
        F = [brillo(g) for g in range(max(37, f-16), min(210, f+16)+1, 3)]; mayor = lambda m: (lambda L: L == 1+np.argmax(np.bincount(L.ravel())[1:]))(N.label(m)[0])
        fijo = mayor(N.binary_opening(np.percentile(F, 18, axis=0) > 24, disco(3)))   # lo que no se mueve nunca
        q = mayor(N.binary_opening((np.median(F, 0) > 24) & (l > 30), disco(4)) | fijo) | fijo  # más lo que casi siempre está y ahora no es negro
        q = N.binary_closing(np.pad(q, 20), disco(3))[20:-20, 20:-20]; L, n = N.label(~q); t = N.sum(~q, L, range(1, n+1)); co = q | np.isin(L, 1+np.flatnonzero(t < 500))
    al = N.gaussian_filter(N.binary_erosion(co).astype(np.float32), 1.); d = N.binary_erosion(N.binary_fill_holes(N.binary_closing(fijo, disco(9))) if f > 36 else co, disco(7)); al = np.where(d, al, al*np.clip((l-(22 if f > 36 else 13))/(40 if f > 36 else 16), 0, 1)); luz = np.clip((x.max(2)-12)/200, 0, 1); al = np.maximum(al, luz); c = np.clip(x-6*(1-al[..., None]), 0, 255)
    Image.fromarray(np.concatenate([c, np.repeat(al[..., None]*255, 3, 2)], 1).astype(np.uint8)).save(f'{S}/f_{f:03d}.jpg', quality=96, subsampling=0)
