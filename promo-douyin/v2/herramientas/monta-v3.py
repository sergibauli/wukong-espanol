# Tercera versión: junta la película aprobada (commit 95bfe952), los remates 3D, los tramos nuevos y el Viaje.
# python3 monta-v3.py fondos PELI            saca de la película los fotogramas de fondo de remates.js (capturas/pel-*)
# python3 monta-v3.py lista                  enseña el montaje: de qué segundo a qué segundo va cada trozo
# python3 monta-v3.py monta PELI PIEZAS SONIDO SALIDA [kbps] [alto=1920]
#   PIEZAS: carpeta con los renders de render.cjs (rem, tv, kart, viaje-a, viaje-b; pueden ser enlaces), los reencuadres (re-*.mp4) y los tramos de la otra sesión (v3-*.mp4)
import sys, os, subprocess as sp, glob
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas'); F = 30; X = 1.875; B = X / 4
VA = round(21 * X * F); VIAJE = 2489  # fotogramas del Viaje: hasta el duelo y entero
r = lambda a, n: [a + i for i in range(n)]
# fondos de los remates, en el orden de remates.js: nombre, fotogramas, fotograma antiguo de cada uno
REM = [('avance', 56, r(309, 56)), ('mapa', 30, r(378, 30)), ('lago', 30, r(1026, 30)), ('guia', 30, r(1533, 30)), ('dialogo', 30, [1869 + i * 4 // 15 for i in range(15)] + r(1997, 15)), ('sala', 30, r(2208, 30)),
       ('dicc', 30, r(3204, 13) + r(3330, 17)), ('juegos', 36, r(4034, 36)), ('ruleta', 27, r(4304, 13) + r(4373, 14)), ('gong', 27, r(5723, 27))]
ini = {}; k = 0
for n, d, _ in REM: ini[n] = round(k * F); k += {'avance': 56 / F, 'juegos': 1.2, 'ruleta': .9, 'gong': .9}.get(n, 1.0)
R = lambda n: ('c', 'rem', ini[n], dict((a, b) for a, b, _ in REM)[n], n)
# ('p', desde, hasta) = película antigua · ('c', carpeta, fotograma, cuántos, nombre) = render de render.cjs · ('f', patrón, cuántos[, desde, hasta]) = tramo suelto (con desde y hasta, si aún no está se usa la película)
EDL = [('p', 0, 212), ('f', 'v3-giro-*', 37, 212, 249), ('p', 249, 1869), R('dialogo'), ('c', 'dial', 2012, 200, 'diálogo'), ('p', 2212, 3204), R('dicc'), ('c', 'ex', 3347, 508, 'exámenes'), ('c', 'tv', 3855, 179, 'cine'), ('f', 'v3-juegos-*', 281), ('p', 4146, 4304), R('ruleta'), ('p', 4387, 4641),
       ('c', 'viaje-a', 0, VA, 'viaje, hasta el duelo'), ('c', 'viaje-b', VA, VIAJE - VA, 'viaje, duelo y cima'), R('gong'), ('p', 5750, 5850), ('p', 5906, 6148), ('f', 're-parejas1-*', 32), ('p', 6180, 6300), ('f', 're-parejas2-*', 63), ('p', 6391, 6396),
       ('c', 'kart', 6396, 63, 'karts'), ('p', 6459, 6593), ('f', 'v3-pantallas-*', 142, 6593, 6735), ('f', 'v3-cierre-*', 343)]
dura = lambda e: e[2] - e[1] if e[0] == 'p' else e[3] if e[0] == 'c' else e[2]
def trozos():
    pos = 0
    for e in EDL: yield e, pos, dura(e); pos += dura(e)
cuenta = lambda f: int(sp.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().strip(','))
def fondos(peli, solo):
    for n, _, fs in REM:
        if solo and n not in solo: continue
        d = f'{C}/pel-{n}'; os.makedirs(d, exist_ok=True); [os.remove(x) for x in glob.glob(d + '/*.jpg')]; a = min(fs); b = max(fs); u = sorted(set(fs)); t = f'{d}/x'; os.makedirs(t, exist_ok=True); sel = '+'.join(f'eq(n,{x - a})' for x in u)
        sp.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{(a - .4) / F:.4f}', '-i', peli, '-t', str((b - a + 2) / F), '-vf', f"select='{sel}'", '-vsync', '0', '-q:v', '1', '-start_number', '0', t + '/%04d.jpg'], check=True)
        for i, x in enumerate(fs): os.link(f'{t}/{u.index(x):04d}.jpg', f'{d}/f_{i:03d}.jpg')
        sp.run(['rm', '-r', t]); print(n, len(fs))
def monta(peli, pz, son, sal, kbps='1300', alto='1920'):
    A = int(alto); T = list(trozos()); tot = sum(n for _, _, n in T); madre = sal + '.madre.mkv'; ps = []
    for j, (e, p, n) in enumerate(T):  # cada trozo, por su lado, al mismo tamaño y sin apenas pérdida; se reutilizan los que no han cambiado
        if e[0] == 'f':
            g = glob.glob(f'{pz}/{e[1]}.mp4')
            if g: assert len(g) == 1 and cuenta(g[0]) == n, (g, cuenta(g[0]), n); e = ('s', g[0])
            elif len(e) > 3: print('falta', e[1], '- va la película antigua'); e = ('p', e[3], e[4])
            else: raise SystemExit(f'falta {e[1]}')
        o = f'{sal}.t{j:02d}-{n}-{A}.mkv'; ps.append(o); f = e[1] if e[0] == 's' else None; src = f or (f'{pz}/{e[1]}' if e[0] == 'c' else peli)
        nuevo = max(os.path.getmtime(x) for x in (glob.glob(src + '/t_*.mp4') if e[0] == 'c' else [src])); marca = f'{e}{nuevo}'
        if os.path.exists(o) and os.path.exists(o + '.de') and open(o + '.de').read() == marca: continue
        if e[0] == 'p': ent = ['-ss', f'{max(0, e[1] - .4) / F:.5f}', '-i', peli]
        elif e[0] == 's': ent = ['-i', e[1]]
        else:
            L = sorted(x for x in glob.glob(f'{pz}/{e[1]}/t_*.mp4') if int(x[-9:-4]) + 60 > e[2] and int(x[-9:-4]) < e[2] + n); a = int(L[0][-9:-4]); open(o + '.txt', 'w').write(''.join(f"file '{os.path.realpath(x)}'\n" for x in L)); ent = ['-f', 'concat', '-safe', '0', '-i', o + '.txt']
        v = (f'trim=start_frame={e[2] - a},setpts=PTS-STARTPTS,' if e[0] == 'c' else '') + f'scale={A * 9 // 16}:{A}:flags=lanczos,setsar=1,fps=30,format=yuv420p'
        sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-an', '-vf', v, '-frames:v', str(n), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', o], check=True); c = cuenta(o); assert c == n, (e, c, n); open(o + '.de', 'w').write(marca)
    open(sal + '.txt', 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in ps)); sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', sal + '.txt', '-c', 'copy', madre], check=True); c = cuenta(madre); print('fotogramas', c, 'esperados', tot); assert c == tot
    # kbps admite varios separados por comas: el primero va a SALIDA y los demás a SALIDA-alta.mp4 (copia de más calidad)
    for i, k in enumerate(kbps.split(',')):
        o = sal if not i else sal[:-4] + '-alta.mp4'; tope = max(6000, int(k) * 4)
        x = ['-vf', 'setpts=N/30/TB', '-r', '30', '-c:v', 'libx264', '-preset', 'slow' if A > 1000 else 'fast', '-b:v', k + 'k', '-maxrate', f'{tope}k', '-bufsize', f'{2 * tope}k', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-passlogfile', sal + '.log']
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', madre, *x, '-pass', '1', '-an', '-f', 'null', '/dev/null'], check=True)
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', madre, '-i', son, '-map', '0:v', '-map', '1:a', *x, '-pass', '2', '-af', 'aresample=192000,alimiter=limit=0.76:level=0:attack=1:release=60,aresample=48000', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-t', f'{tot / F:.6f}', o], check=True); print(o, os.path.getsize(o) / 1e6, 'MB')
if __name__ == '__main__':
    q = sys.argv[1]
    if q == 'fondos': fondos(sys.argv[2], sys.argv[3:])
    if q == 'lista':
        for e, p, n in trozos(): print(f'{p / F:8.3f}–{(p + n) / F:8.3f} {p:5d} {n:4d}', *e)
    if q == 'monta': monta(*sys.argv[2:])
