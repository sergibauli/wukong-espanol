# Mapa del fondo para moverlo en 3D: rojo = cercanía (45 / distancia), verde = mar de nubes. Mismas agujas y cámara que valle.py.
# Uso: python profundidad.py salida.png ANCHO ALTO MUESTRAS pc|movil
import sys, os, runpy
runpy_g = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'valle.py'), run_name='valle')
globals().update(runpy_g)
out, W, H, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
for mt in bpy.data.materials:
    m = M(mt.node_tree); d = m.n('CameraData').outputs['View Distance']
    c = m.n('CombineXYZ', i={0: m.ma('MINIMUM', m.ma('DIVIDE', 45, d), 1), 1: 1 if mt.name.startswith('nube') else 0, 2: 0}).outputs[0]
    m.fin(m.n('Emission', i={0: c, 1: 1}).outputs[0])
w = M(S.world.node_tree); w.fin(w.n('Background', i={0: (0, 0, 0, 1), 1: 1}).outputs[0], 'World')
S.render.engine = 'CYCLES'; S.cycles.samples = N; S.cycles.max_bounces = 0; S.cycles.use_denoising = False
S.view_settings.view_transform = 'Raw'; S.view_settings.look = 'None'; S.render.resolution_x, S.render.resolution_y = W, H; S.render.resolution_percentage = 100
S.render.image_settings.file_format = 'PNG'; S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
