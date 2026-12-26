# Fondo del mapa de los sonidos: el valle de valle.py al atardecer. Uso: python ocaso.py CARPETA ANCHO ALTO MUESTRAS [pc|movil]
# Saca ocaso-pc|movil.png, hondo-….png (rojo = cercanía, verde = mar de nubes) y, con pc, entorno.png (panorámica para los reflejos de las letras).
import sys, os; aqui = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, aqui); A = sys.argv[:]; dest, W_, H_, N_ = A[1], int(A[2]), int(A[3]), int(A[4]); pl = A[5] if len(A) > 5 else 'pc'
g = open(f'{aqui}/valle.py').read().split("\nif __name__")[0]; sys.argv = [A[0], 'x', str(W_), str(H_), str(N_), pl]
for a, b in (
    ("SOL = Vector((.17 if plano == 'pc' else .1, 1, .125))", "SOL = Vector((.125 if plano == 'pc' else .05, 1, .085 if plano == 'pc' else .075))"),
    ("(0, 100, -3.5 if plano == 'pc' else -1)", "(0, 100, 5 if plano == 'pc' else 3)"),
    ("[(0, '#2b5a6b'), (.45, '#5f8b8d'), (.75, '#d2a184'), (1, '#ffd7a0')]", "[(0, '#5b4a94'), (.45, '#a0659c'), (.75, '#ef8a78'), (1, '#ffc98a')]"),
    ("[(0, '#ffd9a8'), (.06, '#f6c49a'), (.14, '#d6b49a'), (.25, '#7fa3a4'), (.42, '#2c6470'), (1, '#0d3040')]", "[(0, '#ffb676'), (.05, '#ff9468'), (.12, '#ea6c86'), (.21, '#a856a4'), (.34, '#5a439c'), (1, '#1a1c58')]"),
    ("'#5d7f8a', '#ffd9b0'", "'#7a3f8c', '#ffb07a'"), ("c, '#ffc890', 'ADD'", "c, '#ff8a4c', 'ADD'"), ("'#dfe6e2'", "'#f0dfe6'"), ("'#ffb878', 6.5, .22", "'#ff9a58', 8, .2"), ("'#7fb4c8', 1.1, .7", "'#9a86f0', 1.5, .7"),
    ("o.data.materials.append(hoja)", "o.data.materials.append(hoja if s % 2 else rosa)"),
    ("tronco = mate(", "rosa = mate('rosa', lambda m: niebla(m, pr(m, Base_Color=m.rampa(m.ruido(2.5, 4), [(.3, '#a83a5c'), (.7, '#f5a3b8')]), Roughness=.8)))\ntronco = mate("),
    ("x, y, z, e):\n    def caja", "x, y, z, e):\n    def caja")): assert a in g, a; g = g.replace(a, b)
exec(g)
if 'SOLO_ENTORNO' not in os.environ:
    render(f'{dest}/ocaso-{pl}.png', W_, H_, N_, exp=.3, look='AgX - Medium High Contrast')
    for mt in bpy.data.materials:
        m = M(mt.node_tree); m.fin(m.n('Emission', i={0: m.n('CombineXYZ', i={0: m.ma('MINIMUM', m.ma('DIVIDE', 38, m.n('CameraData').outputs['View Distance']), 1), 1: 1 if mt.name.startswith('nube') else 0}).outputs[0]}).outputs[0])
    S.world = None; render(f'{dest}/hondo-{pl}.png', W_ // 3, H_ // 3, 8, vista='Raw')
elif pl == 'pc':
    cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; co.rotation_euler = (math.pi / 2, 0, 0); render(f'{dest}/entorno.png', 512, 256, 48, exp=-.3, vista='Standard')
