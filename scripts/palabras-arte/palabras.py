# Objetos de la sala Palabras: uno por palabra, con su vuelta entera. Mismo taller que los tesoros de unidad (y los usa también: cualquier p_NOMBRE vale).
# Uso: python palabras.py SALIDA nombre…|modulo:MÓDULO|todas [--foto] [--falta] [--vistas=24] [--lado=176]   → SALIDA/NOMBRE.png (460) y SALIDA/giro/NOMBRE/00….png
#      luego: python publicar.py SALIDA            --foto: solo la foto, para mirar cómo queda · --muestras=N
import os, sys, time, math, random, traceback, importlib
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, AQ+'/../unidades-arte']
import tesoros as T
from base import *
import familias as F
MODS = {}
for m in ('comida', 'familias', 'gente', 'bichos', 'vestir', 'casa', 'calle', 'cosas', 'mundo', 'despensa', 'hogar', 'accesorios', 'ropa'):  # las cuatro últimas son de la guía y mandan si un nombre se repite
    if os.path.exists(f'{AQ}/{m}.py'): M_ = importlib.import_module(m); MODS[m] = {k: v for k, v in {**vars(M_), **getattr(M_, 'REG_'+m.upper(), {}), **(F.REG if m == 'familias' else {})}.items() if k.startswith('p_') and callable(v)}
MIAS = {k: v for m in MODS.values() for k, v in m.items()}; T.__dict__.update(MIAS); F.PIEZAS.update({**T.VIEJOS, **{k: v for k, v in vars(T).items() if k.startswith('p_')}})
FRENTE = dict(hambre=20, sed=0, desayuno=-6, pescado=-8, carne=-16, pollo=-28, sandia=-14, vino=0, zumo=0, agua=0, cafe=-24, cerveza=-8, sangria=-8, platano=-10, pan=-10, gafassol=8, orejeras=10, sombrero=0)
CERCA = dict(pasta=.12, pescado=.22, ensalada=.1, sopa=.12, pollo=.08, desayuno=.1, cena=.06)  # cuánto se inclina hacia quien mira
for m in MODS: FRENTE.update(getattr(sys.modules[m], 'FRENTE', {})); CERCA.update(getattr(sys.modules[m], 'CERCA', {}))
GUIA = {k[2:] for m in ('despensa', 'hogar', 'accesorios', 'ropa') for k in MODS.get(m, {}) if getattr(MIAS[k], '__module__', '') == m}
ENCOGE = dict(orejeras=.93, gorro=.94, bufanda=.93, leche=.92, cava=.84, vinotinto=.86, vinoblanco=.86, vinorosado=.86, cola=.86, refresco=.86, zumonaranja=.88, zumomanzana=.88, aguacongas=.88, aguasingas=.88, conejo=.94, pavo=.94, tenegro=.94, secadora=.88, horno=.9, lavavajillas=.92, panuelo=.92, espejo=.95, inodoro=.94, ropero=.86, equipomusica=.9, sofa=.9, chubasquero=.94, fregadero=.9, comoda=.95, nevera=.88, lavadora=.86, fogon=.9, bolso=.94, mesa=.94, alfombra=.94, microondas=.92, cama=.94, silla=.94, toalla=.94, anillo=.94, collar=.94)  # lo que roza el borde de la foto
def monta(n):
    if n in CERCA or n in GUIA: T.INCLINA[n] = CERCA.get(n, 0)
    eje, _ = T.monta(n, False); eje.scale *= ENCOGE.get(n, 1); return eje, math.radians(FRENTE.get(n, -14 if n in GUIA else T.GIRO0.get(n, -14)))
def rodar(n, foto):
    s0 = ARG[0]; V = int(OP.get('vistas', 24)); t = time.time()
    if 'falta' in OP and os.path.exists(f'{s0}/{n}.png') and (foto or os.path.exists(f'{s0}/giro/{n}/{V-1:02d}.png')): return
    eje, a0 = monta(n); s = C.scene; s.render.use_persistent_data = True; s.view_settings.exposure = .55; s.cycles.adaptive_threshold = .05; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    if 'HILOS' in os.environ: s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ['HILOS'])
    orto(3.4, 460, 460, (0, -10, 2.9), (0, 0, 0)); eje.rotation_euler = (0, 0, a0); s.cycles.samples = int(OP.get('muestras', 16)); s.render.filepath = f'{s0}/{n}.png'
    if 'mira' in OP: s.render.resolution_x = s.render.resolution_y = 260; s.cycles.samples = 8
    if 'falta' not in OP or not os.path.exists(s.render.filepath): O.render.render(write_still=True)
    if not foto:  # la vuelta va como animación, de una tirada: así Blender prepara la escena una vez y no 24 (de 2,7 a 1 s por vista)
        L = int(OP.get('lado', 176)); s.render.resolution_x = s.render.resolution_y = L; s.cycles.samples = 5; s.cycles.max_bounces = 3; s.cycles.denoising_quality = 'FAST'; s.cycles.denoising_input_passes = 'RGB'; os.makedirs(f'{s0}/giro/{n}', exist_ok=True)
        s.frame_start, s.frame_end = 0, V-1; s.render.use_overwrite = 'falta' not in OP; s.render.filepath = f'{s0}/giro/{n}/##'
        for k in range(V): eje.rotation_euler = (0, 0, a0+2*math.pi*k/V); eje.keyframe_insert('rotation_euler', frame=k)
        O.render.render(animation=True)
    print('LISTO', n, round(time.time()-t, 1), 's', flush=True)
if __name__ == '__main__':
    ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; OP = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[1:] if a.startswith('--')); os.makedirs(ARG[0], exist_ok=True); L = []
    for a in ARG[1:]: L += [k[2:] for k in MIAS] if a == 'todas' else [k[2:] for k in MODS[a[7:]]] if a.startswith('modulo:') else [a]
    if 'parte' in OP: i, n = map(int, OP['parte'].split('/')); L = L[i::n]
    for n in dict.fromkeys(L):
        try: rodar(n, 'foto' in OP or 'mira' in OP)
        except Exception: print('FALLA', n); traceback.print_exc(limit=-2)
