"""Junta los renders de estanque.py en láminas WebP → public/juegos/fichas/. Uso: python3 estanque_laminas.py CARPETA"""
import os, sys
import numpy as np
from PIL import Image
E = sys.argv[1]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/juegos/fichas'); os.makedirs(A, exist_ok=True)
def guarda(im, n, q): im.save(f'{A}/{n}.webp', 'WEBP', quality=q, method=6, alpha_quality=88); print(n, im.size, os.path.getsize(f'{A}/{n}.webp')//1000, 'KB')
def lamina(nombres, cols, cw, ch, n, q):
    W = Image.new('RGBA', (cols*cw, -(-len(nombres)//cols)*ch))
    for i, f in enumerate(nombres): W.paste(Image.open(f'{E}/{f}.png').convert('RGBA').resize((cw, ch), Image.LANCZOS), (i % cols*cw, i//cols*ch))
    guarda(W, n, q)
lamina([f'{t}{k}' for t in ('hoja', 'loto', 'roca') for k in range(3)], 3, 340, 340, 'flora', 82)
lamina([f'carpa{k}' for k in range(6)], 2, 448, 224, 'carpas', 86)
guarda(Image.open(f'{E}/fondo.png').convert('RGB').resize((768, 768), Image.LANCZOS), 'fondo', 72)
# Rojo: red de luz del sol en el fondo (se repite) · verde: nubes suaves para el reflejo del cielo
L = 256; r = np.random.default_rng(3); x, y = np.meshgrid(np.arange(L)/L, np.arange(L)/L)
x2, y2 = x+.03*np.sin(2*np.pi*(y*2+.2)), y+.03*np.sin(2*np.pi*(x*2+.6)); d = np.full((3, L, L), 9.)
for a, b in r.random((26, 2)):
    q = np.hypot((x2-a+.5) % 1-.5, (y2-b+.5) % 1-.5); d = np.sort(np.concatenate([d, q[None]]), 0)[:3]
red = np.clip(1-(d[1]-d[0])/.085, 0, 1)**2.2; f = np.fft.fft2(r.standard_normal((L, L))); k = np.hypot(np.fft.fftfreq(L)*L, (np.fft.fftfreq(L)*L)[:, None])
nub = np.real(np.fft.ifft2(f*np.where(k > 0, 1/np.maximum(k, 1)**1.9, 0)*(k < 40))); nub = (nub-nub.min())/np.ptp(nub)
guarda(Image.fromarray((np.stack([red, nub, 0*red], -1)*255).astype('uint8')), 'luz', 82)
