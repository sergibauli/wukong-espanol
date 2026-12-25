# Objetos de la sala Palabras: uno por palabra, con su vuelta entera. Mismo taller que los tesoros de unidad.
# Uso: python palabras.py SALIDA nombre…|todas [--foto] [--falta] [--vistas=36] [--lado=240]     → SALIDA/NOMBRE.png (640) y SALIDA/giro/NOMBRE/00…35.png
#      luego: python publicar.py SALIDA                                             --foto: solo la foto, para mirar cómo queda
import os, sys, time, math, random, traceback
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, AQ+'/../unidades-arte']
import tesoros as T
from base import *
import comida, ropa, despensa, hogar, accesorios
MIAS = {k: v for m in (comida, despensa, hogar, accesorios, ropa) for k, v in vars(m).items() if k.startswith('p_')}; T.__dict__.update(MIAS)
FRENTE = dict(hambre=20, sed=0, desayuno=-6, pescado=-8, carne=-16, pollo=-28, sandia=-14, vino=0, zumo=0, agua=0, cafe=-24, cerveza=-8, sangria=-8, platano=-10, pan=-10, gafassol=8, orejeras=10, sombrero=0)
CERCA = dict(pasta=.12, pescado=.22, ensalada=.1, sopa=.12, pollo=.08, desayuno=.1, cena=.06)  # cuánto se inclina hacia quien mira
ENCOGE = dict(orejeras=.93, gorro=.94, bufanda=.93, leche=.92, cava=.84, vinotinto=.86, vinoblanco=.86, vinorosado=.86, cola=.86, refresco=.86, zumonaranja=.88, zumomanzana=.88, aguacongas=.88, aguasingas=.88, conejo=.94, pavo=.94, tenegro=.94, secadora=.88, horno=.9, lavavajillas=.92, panuelo=.92, espejo=.95, inodoro=.94, ropero=.86, equipomusica=.9, sofa=.9, chubasquero=.94, fregadero=.9, comoda=.95)  # lo que roza el borde de la foto
def monta(n):
    T.INCLINA[n] = CERCA.get(n, 0); eje, _ = T.monta(n, False); eje.scale *= ENCOGE.get(n, 1); return eje, math.radians(FRENTE.get(n, -14))
def rodar(n, foto):
    t = time.time(); s0 = ARG[0]; eje, a0 = monta(n); s = C.scene; s.render.use_persistent_data = True; s.view_settings.exposure = .55; s.cycles.adaptive_threshold = .05; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    orto(3.4, 640, 640, (0, -10, 2.9), (0, 0, 0)); eje.rotation_euler = (0, 0, a0); s.cycles.samples = int(OP.get('muestras', 32)); s.render.filepath = f'{s0}/{n}.png'
    if 'falta' not in OP or not os.path.exists(s.render.filepath): O.render.render(write_still=True)
    if not foto:
        L, V = int(OP.get('lado', 240)), int(OP.get('vistas', 36)); s.render.resolution_x = s.render.resolution_y = L; s.cycles.samples = 14; os.makedirs(f'{s0}/giro/{n}', exist_ok=True)
        for k in range(V):
            s.render.filepath = f'{s0}/giro/{n}/{k:02d}.png'
            if 'falta' in OP and os.path.exists(s.render.filepath): continue
            eje.rotation_euler = (0, 0, a0+2*math.pi*k/V); O.render.render(write_still=True)
    print('LISTO', n, round(time.time()-t, 1), 's', flush=True)
if __name__ == '__main__':
    ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; OP = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[1:] if a.startswith('--')); os.makedirs(ARG[0], exist_ok=True)
    for n in ([k[2:] for k in MIAS] if ARG[1:] == ['todas'] else ARG[1:]):
        try: rodar(n, 'foto' in OP)
        except Exception: print('FALLA', n); traceback.print_exc(limit=-2)
