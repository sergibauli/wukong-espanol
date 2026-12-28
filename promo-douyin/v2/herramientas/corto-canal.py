# Fondo del final común de los cortos: salida/tramos/cine-feria.mp4 (Blender) con otro ritmo: pasa volando bajo el puente en 0,6 s y luego flota despacio ante la pagoda.
#   ffmpeg -i cine-feria.mp4 -vf "trim=start_frame=14,setpts=PTS-STARTPTS,minterpolate=fps=240:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=start_frame=296,scale=1080:1920:flags=lanczos,unsharp=5:5:.6" -q:v 2 -start_number 0 SIN/f_%04d.jpg
# Uso: python corto-canal.py SIN v2/capturas/corto-canal
import cv2, os, sys
E, D = sys.argv[1:3]; os.makedirs(D, exist_ok=True); N = len(os.listdir(E))-1
for n in range(124):
    t = n/30; x = min(1, t/.62); s = min(N-1.001, (4+43*(1-(1-x)**2.4)+0.9*t)*8); i = int(s) if t > .62 else round(s/8)*8; k = s-i if t > .62 else 0
    a, b = (cv2.imread(f'{E}/f_{j:04d}.jpg') for j in (i, i+1)); cv2.imwrite(f'{D}/f_{n:03d}.jpg', cv2.addWeighted(a, 1-k, b, k, 0), [1, 95])
