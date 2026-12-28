# Reencuadres sobre la película aprobada para que no asome otro mono (un único Rey Mono): python3 reencuadra.py PELI SALIDA_DIR
# Cada tramo: nombre, fotograma inicial y final (sin incluir), y claves (fotograma, x, y, ancho) del recorte en tanto por uno; entre claves, curva suave.
import sys, subprocess as sp, numpy as np
from PIL import Image
T = [('parejas1', 6148, 6180, [(6148, 0, 0, 1), (6152, .38, .02, .58), (6166, .40, 0, .58), (6176, 0, 0, 1)]),
     ('parejas2', 6300, 6344, [(6300, 0, 0, 1), (6306, 0, 0, 1), (6307, .18, .365, .63), (6334, .20, .39, .60), (6343, 0, 0, 1)])]
def clave(K, f):
    for a, b in zip(K, K[1:]):
        if f <= b[0]: k = (f - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k); return [p + (q - p) * k for p, q in zip(a[1:], b[1:])]
    return K[-1][1:]
W, H = 1080, 1920
for n, a, b, K in T:
    e = sp.Popen(['ffmpeg', '-v', 'error', '-ss', f'{(a - .4) / 30:.4f}', '-i', sys.argv[1], '-frames:v', str(b - a), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=sp.PIPE)
    s = sp.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', f'{sys.argv[2]}/re-{n}-{a}-{b - 1}.mp4'], stdin=sp.PIPE)
    for f in range(a, b):
        im = Image.frombytes('RGB', (W, H), e.stdout.read(W * H * 3)); x, y, w = clave(K, f)
        s.stdin.write((im if w > .999 else im.resize((W, H), Image.LANCZOS, box=(x * W, y * H, (x + w) * W, (y + w) * H))).tobytes())
    s.stdin.close(); s.wait(); e.wait()
