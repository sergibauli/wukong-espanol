# Cierre sin la dirección web y con el rótulo «感兴趣？微信扫码联系»; el resto de la imagen es la pieza aprobada, sin tocar.
# Uso: python cierre-sin-web.py PIEZA.mp4 RENDER ROTULO SALIDA.mp4
#   RENDER: t_00120… de render.cjs con PAGINA='viaje.html?lista=resto-cierre.js&' (4–11,43 s). En capturas/cierre3d basta con que sea bueno el hueco de la placa:
#           líneas 1140–1320 del fondo 3D (blender/cine3d.py cierre --franja=1140,1320), fotogramas 151–342. De aquí solo se toman las líneas 1190–1270.
#   ROTULO: n00–n13/b00–b13 (rótulo sobre negro y blanco) y t0/t1 (título), líneas 440–600, sacados de film/cierre-rotulo.js
import sys, subprocess, numpy as np, cv2
P, RE, RO, SAL = sys.argv[1:5]; W, H, Y0, Y1 = 1080, 1920, 1187, 1274
lee = lambda f: cv2.imread(f).astype(np.float32)
def capa(n, b): return np.clip(1-(b-n).mean(2, keepdims=True)/255, 0, 1), n
ROT = [capa(lee(f'{RO}/n{i:02d}.png'), lee(f'{RO}/b{i:02d}.png')) for i in range(14)]; TIT = capa(lee(f'{RO}/t0.png'), lee(f'{RO}/t1.png'))[0]; T = TIT[30:, 190:822]
borde = np.interp(np.arange(Y0, Y1), [1187, 1190, 1270, 1273], [0, 1, 1, 0]).astype(np.float32)[:, None, None]
fot = lambda *a: subprocess.Popen(['ffmpeg', '-v', 'error', *a, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)

def nuevos():
    for k in (120, 180, 240, 300):
        q = fot('-i', f'{RE}/t_{k:05d}.mp4')
        while (b := q.stdout.read(W*H*3)): yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
N = nuevos(); [next(N) for _ in range(157-120)]
ent = fot('-i', P); sal = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '11', '-pix_fmt', 'yuv420p', '-threads', '4', SAL], stdin=subprocess.PIPE)
n = 0
while (b := ent.stdout.read(W*H*3)):
    im = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
    if n == 148: ANT = im[440:600].astype(np.float32)
    if n >= 157: im[Y0:Y1] = np.round(im[Y0:Y1]*(1-borde)+next(N)[Y0:Y1]*borde)
    if n >= 149:
        a, c = ROT[min(13, n-149)]; z = im[440:600].astype(np.float32)
        if n < 153: z[30:, 190:822] = z[30:, 190:822]*T+ANT[30:, 190:822]*(1-T)  # el rótulo viejo aún se transparenta: debajo, el último fotograma sin él
        im[440:600] = np.clip(np.round(z*TIT+(z*(1-a)+c)*(1-TIT)), 0, 255)
    sal.stdin.write(im.tobytes()); n += 1
sal.stdin.close(); sal.wait(); print('fotogramas', n)
