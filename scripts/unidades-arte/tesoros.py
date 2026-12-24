# Tesoros de las unidades: un objeto por unidad, de jade, bronce, laca, porcelana, papel y seda.
# Uso: python tesoros.py SALIDA nombre… [--lado=640] [--muestras=40] [--giro]   («A1», «A2», «B1», «B2» o «todas» = las del reparto de tesoros.json)
# Los 22 tesoros del diccionario se cargan de scripts/botica-arte/piezas.py (sin tocarlo); los demás están en tesoros_*.py como p_NOMBRE.
import sys, os, json, time, importlib
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from base import *
ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; OP = dict((a[2:].split('=')+['1'])[:2] for a in sys.argv[1:] if a.startswith('--'))
for _m in ('formas', 'tesoros_a1', 'tesoros_a2', 'tesoros_b1', 'tesoros_b2'):
    if os.path.exists(f'{AQUI}/{_m}.py'): globals().update({k: v for k, v in vars(importlib.import_module(_m)).items() if not k.startswith('__')})
def del_diccionario():
    # las piezas que ya existen, leídas del guion de la botica
    for r in (AQUI+'/../botica-arte/piezas.py', AQUI+'/../../../wt-m/scripts/botica-arte/piezas.py'):
        if os.path.exists(r):
            t = open(r).read(); t = t[t.index('def jade('):t.index('TODAS =')]; g = dict(globals()); exec(compile(t, r, 'exec'), g); g['peana'] = lambda *a, **k: None; return {k: v for k, v in g.items() if k.startswith('p_') and k not in globals()}
    return {}
VIEJOS = del_diccionario()
INCLINA = dict(paella=.5, colores=.42, cuenco=.10, carrito=.06)  # giro hacia quien mira, para piezas muy planas
GIRO0 = dict(autobus=-32, sillon=-24, casco=-28, regalo=-24, fuente=0, reloj=-10, meses=-10, cien=-16, dialogos=-10, cuenco=0, medalla=-8, hotel=-26, maleta=-20, megafono=14, calendario=-18, portatil=-24, television=-20, carrito=-28, maletin=-22, bolsa=-22, botiquin=-22, cubo=-26, dado=-30)
def monta(nombre, frente=True):
    nueva(); random.seed(2); mundo(.95, '#3a3a5e', '#ffe9c4'); luz('AREA', (-3.4, -5, 5), 420, '#fff0d6', 2.4); luz('AREA', (4.5, -3, 1.5), 190, '#a9bfff', 3); luz('AREA', (1, 4, 4), 260, '#ffc777', 2); luz('AREA', (0, -6, -3), 40, '#ffd9a0', 4); contra()
    (globals().get('p_'+nombre) or VIEJOS['p_'+nombre])(); [gira([o for o in C.collection.objects if o.type in ('MESH', 'CURVE', 'FONT')], INCLINA[nombre], 'X') for _ in [0] if nombre in INCLINA]; C.view_layer.update(); hornea(); eje = D.objects.new('eje', None); C.collection.objects.link(eje)
    dg = C.evaluated_depsgraph_get(); a0 = math.radians(GIRO0.get(nombre, -14)); R0 = Matrix.Rotation(a0, 4, 'Z'); inc = math.atan2(2.9, 10); ps = []
    for o in C.collection.objects:
        if o.type in ('MESH', 'CURVE', 'FONT'):
            ev = o.evaluated_get(dg); me = ev.to_mesh()
            ps += [o.matrix_world @ me.vertices[i].co for i in range(0, len(me.vertices), max(1, len(me.vertices)//900))]; ev.to_mesh_clear()
    if frente: q = [R0 @ p for p in ps]; U = [p.x for p in q]; V = [p.z*math.cos(inc)+p.y*math.sin(inc) for p in q]; k = 3.4*.93/max(max(U)-min(U), max(V)-min(V)); dx, dz = -(max(U)+min(U))/2, -(max(V)+min(V))/2/math.cos(inc)
    else: R = max(math.hypot(p.x, p.y) for p in ps); z0, z1 = min(p.z for p in ps), max(p.z for p in ps); k = min(1.62/R, 1.55/((z1-z0)/2)); dx, dz = 0, -(z0+z1)/2
    eje.scale = (k,)*3; eje.location = (k*dx, 0, k*dz)
    for o in list(C.collection.objects):
        if o.type in ('MESH', 'CURVE', 'FONT') and o.parent is None: o.parent = eje
    C.view_layer.update(); acaba(eje, k); return eje, a0
def rodar(nombre, giro_=False):
    t = time.time(); eje, a0 = monta(nombre, not giro_); s = C.scene; s.render.use_persistent_data = True; s.view_settings.exposure = .55; lado = int(OP.get('lado', 360 if giro_ else 640)); s.cycles.samples = int(OP.get('muestras', 20 if giro_ else 40)); s.cycles.adaptive_threshold = .04
    orto(3.4, lado, lado, (0, -10, 2.9), (0, 0, 0)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; d = ARG[0]+('/giro/'+nombre if giro_ else ''); os.makedirs(d, exist_ok=True)
    for k in (range(24) if giro_ else [0]):
        eje.rotation_euler = (0, 0, math.radians(-46+4*k) if giro_ else a0); s.render.filepath = f'{d}/{k:02d}.png' if giro_ else f'{d}/{nombre}.png'; O.render.render(write_still=True)
    print('LISTO', nombre, round(time.time()-t, 1), 's', flush=True)
if __name__ == '__main__':
    import traceback
    T = json.load(open(AQUI+'/tesoros.json')) if os.path.exists(AQUI+'/tesoros.json') else {}; L = []
    for a in ARG[1:]: L += [v['tesoro'] for v in T.values() if a in (v['nivel'], 'todas')] if a in ('A1', 'A2', 'B1', 'B2', 'todas') else [a]
    for p in dict.fromkeys(L):
        if 'falta' in OP and os.path.exists(f'{ARG[0]}/{p}.png'): continue
        try: rodar(p, 'giro' in OP)
        except Exception: print('FALLA', p); traceback.print_exc(limit=-2)
