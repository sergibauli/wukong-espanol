# Quinta versión: exámenes nuevos y pausas de lectura. Se usa igual que monta-v4.py (fondos PIEZAS | lista | monta PIEZAS SONIDO SALIDA [kbps] [alto]).
# Carpetas nuevas en PIEZAS: examenes (examenes.js entero) y p-torre, p-tesoros, p-dicc, p-juegos, p-pregunta, p-bola: renders de render.cjs con
#   PAGINA='viaje.html?lista=pausas-guion.js&lento=1&pieza=torre&'  (torre, tesoros, dicc, juegos)  o  PAGINA='viaje.html?lista=pausas.js&lento=1&pieza=bola&'  (bola, pregunta)
# El sonido se hace con audio/mezcla-v5.py, que lee de aquí dónde cae cada cosa (pasa).
import importlib.util, os, subprocess as sp, sys, glob
s = importlib.util.spec_from_file_location('v4', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'monta-v4.py')); v4 = importlib.util.module_from_spec(s); s.loader.exec_module(v4)
G, R, VA, VIAJE = v4.G, v4.R, v4.VA, v4.VIAJE; P = lambda n, a, b, t: ('c', 'p-' + n, a, b - a, t); V = lambda c, a, b, t: ('c', c, a, b - a, t); EX = 1969
v4.EDL = [G(0, 212), ('f', 'v4-giro-*', 37), G(249, 1470), P('torre', 204, 337, 'pausa: una palabra cada dos pulsos'), G(1547, 1716), P('tesoros', 0, 265, 'pausa: un ejercicio cada dos pulsos'), R('dialogo'), G(2012, 3033), P('dicc', 192, 476, 'pausa: 猫 quieto de frente'), R('dicc'), ('c', 'examenes', 0, EX, 'exámenes'),
          ('c', 'tv', 3855, 179, 'cine'), ('f', 'v3-juegos-*', 281), G(4146, 4304), R('ruleta'), P('juegos', 241, 608, 'pausas: ruleta y carpas'), V('viaje-a', 0, 542, 'viaje, torre'), P('pregunta', 1, 190, 'pausa: la pregunta'), V('viaje-a', 675, VA, 'viaje, hasta el duelo'), V('viaje-b', VA, 1336, 'duelo'), P('bola', 0, 127, 'pausa: elegir bola'), V('viaje-b', 1406, VIAJE, 'viaje, duelo y cima'), *v4.EDL[-7:]]
# segundo del montaje v4 en que empieza cada trozo que sigue siendo el mismo → segundo del v5 (para mover el sonido ya hecho)
def pasa():
    viejo = []; p = 0
    for e in v4_edl: viejo.append((e, p)); p += v4.dura(e)
    out = []; q = 0
    for e in v4.EDL:
        n = v4.dura(e)
        for x, a in viejo:
            if e[0] == x[0] == 'c' and e[1] == x[1] and x[2] <= e[2] < x[2] + x[3]: out.append(((a + e[2] - x[2]) / 30, q / 30, n / 30)); break
            if e[0] == x[0] == 'f' and e[1] == x[1]: out.append((a / 30, q / 30, n / 30)); break
        else: out.append((None, q / 30, n / 30, e[1]))
        q += n
    return out
def fondos(pz):  # los remates que tocan un trozo nuevo cogen de él sus fotogramas: (nombre, carpeta, fotogramas en ella, desde qué número del remate)
    for n, c, fs, k in [('dialogo', 'p-tesoros', [265 + i * 4 // 15 for i in range(15)], 0), ('dicc', 'p-dicc', [476 + i for i in range(13)], 0), ('dicc', 'examenes', [i * 9 // 17 for i in range(17)], 13)]:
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
