# Tercera versión: junta trozos de la película aprobada (commit 95bfe952), los remates 3D y el Viaje nuevo.
# python3 monta-v3.py fondos PELI            saca de la película los fotogramas de fondo de remates.js (capturas/pel-*)
# python3 monta-v3.py lista                  enseña el montaje: de qué segundo a qué segundo va cada trozo
# python3 monta-v3.py monta PELI REMATES VIAJE SONIDO SALIDA [kbps]   (REMATES y VIAJE, carpetas de render.cjs)
import sys, os, subprocess as sp, glob
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas')
F = 30; VIAJE = 1645  # fotogramas del Viaje: 29,5 compases menos un pulso
# remates en el orden de remates.js: nombre, fotogramas, fotograma antiguo de cada uno
r = lambda a, n: [a + i for i in range(n)]
REM = [('avance', 56, r(309, 56)), ('mapa', 30, r(378, 30)), ('lago', 30, r(1026, 30)), ('guia', 30, r(1533, 30)),
       ('dialogo', 30, [1869 + i * 4 // 15 for i in range(15)] + r(1997, 15)), ('sala', 30, r(2208, 30)), ('dicc', 30, r(3204, 13) + r(3330, 17)), ('juegos', 36, r(4034, 36)),
       ('ruleta', 27, r(4304, 13) + r(4373, 14)), ('gong', 27, r(5723, 27))]
# montaje: ('p', desde, hasta) = película antigua en fotogramas · ('r', nombre) · ('v',)
EDL = [('p', 0, 309), ('r', 'avance'), ('p', 365, 378), ('r', 'mapa'), ('p', 408, 1026), ('r', 'lago'), ('p', 1056, 1533), ('r', 'guia'), ('p', 1563, 1869), ('r', 'dialogo'),
       ('p', 2012, 2208), ('r', 'sala'), ('p', 2238, 3204), ('r', 'dicc'), ('p', 3347, 4034), ('r', 'juegos'), ('p', 4070, 4304), ('r', 'ruleta'), ('p', 4387, 4641), ('v',), ('r', 'gong'), ('p', 5750, 5850), ('p', 5906, 6363), ('p', 6391, 7078)]
def trozos():
    pos = 0; ini = {}; k = 0
    for n, d, _ in REM: ini[n] = (round(k * F), d); k += {'avance': 56 / F, 'juegos': 1.2, 'ruleta': .9, 'gong': .9}.get(n, 1.0)
    for e in EDL:
        n = e[2] - e[1] if e[0] == 'p' else VIAJE if e[0] == 'v' else ini[e[1]][1]; yield e, pos, n, ini.get(e[1]) if e[0] == 'r' else None; pos += n
if __name__ == '__main__':
    q = sys.argv[1]
    if q == 'fondos':
        for n, _, fs in REM:
            if sys.argv[3:] and n not in sys.argv[3:]: continue
            d = f'{C}/pel-{n}'; os.makedirs(d, exist_ok=True); [os.remove(x) for x in glob.glob(d + '/*.jpg')]; a = min(fs); b = max(fs); u = sorted(set(fs)); t = f'{d}/x'; os.makedirs(t, exist_ok=True)
            sel = '+'.join(f'eq(n,{x - a})' for x in u); sp.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{(a - .4) / F:.4f}', '-i', sys.argv[2], '-t', str((b - a + 2) / F), '-vf', f"select='{sel}'", '-vsync', '0', '-q:v', '1', '-start_number', '0', t + '/%04d.jpg'], check=True)
            for i, x in enumerate(fs): os.link(f'{t}/{u.index(x):04d}.jpg', f'{d}/f_{i:03d}.jpg')
            sp.run(['rm', '-r', t]); print(n, len(fs))
    if q == 'lista':
        for e, p, n, _ in trozos(): print(f'{p / F:8.3f}–{(p + n) / F:8.3f}', e, *(f'(antes {e[1] / F:.3f}–{e[2] / F:.3f})',) if e[0] == 'p' else '')
    if q == 'monta':
        _, _, peli, rem, via, son, sal = sys.argv[:7]; k = sys.argv[7] if len(sys.argv) > 7 else '1500'
        for n, d in (('rem', rem), ('via', via)): open(f'{d}/lista.txt', 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in sorted(glob.glob(d + '/t_*.mp4'))))
        T = list(trozos()); g = []; m = {'p': 0, 'r': 1, 'v': 2}; cu = {x: sum(1 for t in T if t[0][0] == x) for x in 'prv'}
        for x in 'prv': g.append(f"[{m[x]}:v]fps=30,setsar=1,format=yuv420p,split={cu[x]}" + ''.join(f'[{x}{i}]' for i in range(cu[x])))
        c = dict(p=0, r=0, v=0); L = ''
        for j, (e, p, n, i) in enumerate(T): x = e[0]; a = e[1] if x == 'p' else 0 if x == 'v' else i[0]; g.append(f'[{x}{c[x]}]trim=start_frame={a}:end_frame={a + n},setpts=PTS-STARTPTS[o{j}]'); L += f'[o{j}]'; c[x] += 1
        g.append(f'{L}concat=n={len(T)}:v=1:a=0[v]'); ent = ['-i', peli, '-f', 'concat', '-safe', '0', '-i', rem + '/lista.txt', '-f', 'concat', '-safe', '0', '-i', via + '/lista.txt']
        madre = sal + '.madre.mp4'
        if not os.path.exists(madre): sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', ';'.join(g), '-map', '[v]', '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', madre + '.tmp.mp4'], check=True); os.rename(madre + '.tmp.mp4', madre)
        x = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', k + 'k', '-maxrate', '6000k', '-bufsize', '12000k', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-passlogfile', sal + '.log']
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', madre, *x, '-pass', '1', '-an', '-f', 'null', '/dev/null'], check=True)
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', madre, '-i', son, '-map', '0:v', '-map', '1:a', *x, '-pass', '2', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', sal], check=True); print(sal, os.path.getsize(sal) / 1e6)
