# Quinta versión: exámenes nuevos, la serie otra vez en la sala de cine y cierre sin dirección web. Se usa igual que monta-v4.py (fondos PIEZAS | lista | monta PIEZAS SONIDO SALIDA [kbps] [alto]).
# Carpetas nuevas en PIEZAS (renders de render.cjs): examenes, con PAGINA='viaje.html?lista=examenes.js&', y serie, con PAGINA='viaje.html?lista=pausas-serie.js&'.
# v5-juegos-20.mp4 es v3-juegos sin sus 20 primeros fotogramas: esos van ya dentro de «serie», bajo el telón que se abre.
# El sonido se hace con audio/mezcla-v5.py, que lee de aquí dónde cae cada cosa (pasa).
import importlib.util, os, subprocess as sp, sys, glob
s = importlib.util.spec_from_file_location('v4', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'monta-v4.py')); v4 = importlib.util.module_from_spec(s); s.loader.exec_module(v4)
G, R = v4.G, v4.R; EX = 1969
v4.EDL = [*v4.EDL[:6], ('c', 'examenes', 0, EX, 'exámenes'), ('c', 'serie', 0, 370, 'la serie'), ('f', 'v5-juegos-*', 261), *v4.EDL[9:]]
# segundo del montaje v4 en que empieza cada trozo que sigue siendo el mismo → segundo del v5 (para mover el sonido ya hecho)
def pasa():
    viejo = []; p = 0
    for e in v4_edl: viejo.append((e, p)); p += v4.dura(e)
    out = []; q = 0
    for e in v4.EDL:
        n = v4.dura(e)
        if e[1] == 'v5-juegos-*': a = next(a for x, a in viejo if x[1] == 'v3-juegos-*'); out.append(((a + 20) / 30, q / 30, n / 30)); q += n; continue
        for x, a in viejo:
            if e[0] == x[0] == 'c' and e[1] == x[1] and x[2] <= e[2] < x[2] + x[3]: out.append(((a + e[2] - x[2]) / 30, q / 30, n / 30)); break
            if e[0] == x[0] == 'f' and e[1] == x[1]: out.append((a / 30, q / 30, n / 30)); break
        else: out.append((None, q / 30, n / 30, e[1]))
        q += n
    return out
def fondos(pz):  # los remates que tocan un trozo nuevo cogen de él sus fotogramas: (nombre, carpeta, fotogramas en ella, desde qué número del remate)
    for n, c, fs, k in [('dicc', 'examenes', [i * 9 // 17 for i in range(17)], 13)]:
        for i, x in enumerate(fs): o = f'{v4.C}/pel-{n}/f_{k + i:03d}.jpg'; sp.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{pz}/{c}/t_{x // 60 * 60:05d}.mp4', '-vf', f"select='eq(n,{x % 60})'", '-frames:v', '1', '-q:v', '1', o + '.x.jpg'], check=True); os.replace(o + '.x.jpg', o)
        print(n, c, len(fs))
v4_edl = None
if True:
    m = importlib.util.module_from_spec(s); s.loader.exec_module(m); v4_edl = m.EDL
if __name__ == '__main__':
    q = sys.argv[1]
    if q == 'fondos': fondos(sys.argv[2])
    if q == 'lista':
        for e, p, n in v4.trozos(): print(f'{p / 30:8.3f}–{(p + n) / 30:8.3f} {p:5d} {n:4d}', *e)
        for x in pasa(): print(*x)
    if q == 'monta': v4.monta(*sys.argv[2:])
