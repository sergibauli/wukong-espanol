# Acabado fino que se añade a todos los tesoros después de modelarlos: grabados, cantos gastados, hollín en los rincones, trama de la seda y luz de contra.
import numpy as np
from base import *
def _suave(a, n=2):
    for _ in range(n): a = (a*2+np.roll(a, 1, 0)+np.roll(a, -1, 0)+np.roll(a, 1, 1)+np.roll(a, -1, 1))/6
    return a
def _imagen(nombre, a):
    im = D.images.new(nombre, a.shape[1], a.shape[0], alpha=False, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; px = np.ones((*a.shape, 4), 'f4'); px[..., :3] = np.clip(a, 0, 1)[..., None]; im.pixels.foreach_set(px.ravel()); im.pack(); return im
def olas(n=512):
    # olas en escama (seigaiha): cada abanico tapa a los de detrás
    y, x = np.mgrid[0:n, 0:n]/n*4; a = np.zeros((n, n)); R = 1.
    for f in range(9, -4, -1):
        cy = f*.5; d0 = (f % 2)*1.
        for c in range(-2, 7, 2):
            d = np.hypot(x-c-d0, y-cy); m = (d < R) & (y >= cy-.01); li = np.zeros_like(d)
            for r in (.97, .72, .47, .22): li = np.maximum(li, np.clip(1-np.abs(d-r)/.055, 0, 1))
            a = np.where(m, li, a)
    return _suave(a)
def greca(n=512):
    # meandro cuadrado: espiral de línea en cada casilla, alterna para que se enlace
    P = ["11111111", "10000000", "10111110", "10100010", "10101010", "10111010", "10000010", "11111110"]; b = np.array([[int(c) for c in f] for f in P], 'f4'); t = np.block([[b, b[:, ::-1]], [b[::-1], b[::-1, ::-1]]]); return _suave(np.kron(t, np.ones((n//16, n//16))), 5)
def damasco(n=512):
    # seda labrada: rosetas y rombos tono sobre tono, con la trama del hilo
    y, x = np.mgrid[0:n, 0:n]/n; a = np.zeros((n, n))
    for cx, cy in ((.5, .5), (0, 0), (1, 0), (0, 1), (1, 1)):
        dx, dy = x-cx, y-cy; d = np.hypot(dx, dy); t = np.arctan2(dy, dx); pe = np.minimum.reduce([np.hypot(dx-.098*np.sin(2*np.pi*i/5), dy-.098*np.cos(2*np.pi*i/5)) for i in range(5)]); a = np.maximum(a, ((pe < .060) & (np.abs(pe-.034) > .007) & (d > .045))*1.); a = np.maximum(a, (d < .022)*1.)
    r = np.abs(((x+y)*2) % 1-.5) < .02; q = np.abs(((x-y)*2) % 1-.5) < .02; a = np.maximum(a, (r | q)*.45*(a < .1)); return _suave(a.astype('f4'), 2)
CLASE = {'laca': 'laca', 'esmalte': 'esmalte', 'oro': 'metal', 'laton': 'metal', 'jade': 'jade', 'ebano': 'madera', 'madera': 'madera', 'seda': 'seda', 'ceramica': 'loza', 'cuero': 'cuero', 'papel': 'papel'}
def _uno(m, eje, k, im):
    clase = CLASE.get(''.join(c for c in m.name.split('.')[0] if c.isalpha()).replace('lacaA', 'laca').replace('lacaB', 'laca'))
    p = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None) if m.use_nodes else None
    if not clase or not p: return
    h = M.__new__(M); h.m, h.t = m, m.node_tree; L = h.t.links; col, nor, rug = p.inputs['Base Color'], p.inputs['Normal'], p.inputs['Roughness']
    def fuente(s): return s.links[0].from_socket if s.is_linked else tuple(s.default_value) if s.type == 'RGBA' else s.default_value
    def mez(f, a, b, modo='MIX'): return h.n('MixRGB', {0: f, 1: a, 2: b}, blend_type=modo).outputs[0]
    tc = h.n('TexCoord'); tc.object = eje; P = tc.outputs['Object']; c = fuente(col); alto = None
    def dibujo(nombre, tam): return h.n('TexImage', {0: h.n('Mapping', {0: P, 'Scale': (k/tam,)*3}).outputs[0]}, image=im[nombre], projection='BOX', projection_blend=.22).outputs[0]
    ao = h.n('AmbientOcclusion', {'Distance': .16}, samples=4).outputs['AO']; geo = h.n('NewGeometry').outputs['Normal']; bis = h.n('Bevel', {'Radius': .055}, samples=4).outputs[0]
    canto = h.mate('SUBTRACT', 1, h.n('VectorMath', {0: geo, 1: bis}, operation='DOT_PRODUCT').outputs['Value']); mancha = h.ruido(P, 5.5, 5)
    gasto = h.rampa(h.mate('MULTIPLY', canto, h.mate('ADD', mancha, .45)), [(.02, 0.), (.12, 1.)])
    if clase == 'laca': d = dibujo('olas', 1.15); alto = d; c = mez(h.mate('MULTIPLY', d, .34), c, srgb('#f0a848')); c = mez(h.mate('MULTIPLY', gasto, .62), c, srgb('#e09a4a'))
    if clase == 'esmalte': c = mez(h.mate('MULTIPLY', gasto, .42), c, srgb('#d8b070'))
    if clase == 'metal': d = dibujo('greca', .62); alto = d; c = mez(h.mate('MULTIPLY', h.mate('SUBTRACT', 1, d), .16), c, srgb('#5a300c')); c = mez(h.mate('MULTIPLY', gasto, .8), c, srgb('#fff0b8'))
    if clase == 'jade': c = mez(h.mate('MULTIPLY', gasto, .45), c, srgb('#e2f7e6'))
    if clase == 'loza': c = mez(h.mate('MULTIPLY', gasto, .5), c, srgb('#f6f8ff'))
    if clase in ('madera', 'cuero'): c = mez(h.mate('MULTIPLY', gasto, .6), c, srgb('#c58a4c'))
    if clase == 'seda': d = dibujo('damasco', .8); hilo = h.n('TexWave', {'Vector': P, 'Scale': 26*k, 'Distortion': .6}).outputs[1]; alto = h.mate('ADD', d, h.mate('MULTIPLY', hilo, .35)); c = mez(h.mate('MULTIPLY', d, .24), c, srgb('#ffc070'))
    # rincones más oscuros: separa las piezas entre sí
    c = mez(h.rampa(ao, [(.25, .62), (.85, 0.)]), c, srgb({'metal': '#2a1204', 'papel': '#8a6a3c'}.get(clase, '#0a0408')), 'MIX'); L.new(c, col)
    if alto is not None:
        b = h.n('Bump', {'Strength': {'laca': .16, 'metal': .30, 'seda': .22}[clase], 'Distance': .02, 'Height': alto})
        if nor.is_linked: L.new(nor.links[0].from_socket, b.inputs['Normal'])
        L.new(b.outputs[0], nor)
    if clase == 'laca': r0 = fuente(rug); L.new(h.mate('ADD', r0, h.mate('MULTIPLY', mancha, .12)), rug)
def hornea():
    # todo a malla con las medidas ya aplicadas: así los grabados se proyectan rectos aunque la pieza esté girada
    dg = C.evaluated_depsgraph_get(); L = [o for o in C.collection.objects if o.type in ('MESH', 'CURVE', 'FONT')]; N_ = []
    for o in L: me = D.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); me.transform(o.matrix_world); [me.flip_normals() for _ in [0] if o.matrix_world.determinant() < 0]; N_.append((o.name, me))
    for o in L: D.objects.remove(o)
    for n, me in N_: C.collection.objects.link(D.objects.new(n, me))
    C.view_layer.update()
def acaba(eje, k):
    im = {f.__name__: _imagen(f.__name__, f()) for f in (olas, greca, damasco)}
    for m in list(D.materials): _uno(m, eje, k, im)
def contra():
    luz('AREA', (3.6, 4.2, 1.6), 420, '#ffdca0', 1.3); luz('AREA', (-3.8, 4.0, .8), 380, '#8fd0ff', 1.3); luz('AREA', (0, 3.6, 5.2), 90, '#fff4dc', 1.2)
def pespunte(pts, mat, r=.011, paso=.078, lleno=.6):
    # puntadas a lo largo de un camino de puntos (x, y, z)
    P = [Vector(p[:3]) for p in pts]; c = D.curves.new('pes', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 2; c.use_fill_caps = True; acum = [0]
    for a, b in zip(P, P[1:]): acum.append(acum[-1]+(b-a).length)
    def en(s):
        i = max(0, min(len(P)-2, next((j for j in range(len(P)-1) if acum[j+1] >= s), len(P)-2))); g = max(1e-6, acum[i+1]-acum[i]); return P[i].lerp(P[i+1], min(1, (s-acum[i])/g))
    n = max(1, int(acum[-1]/paso))
    for i in range(n):
        s = c.splines.new('POLY'); s.points.add(1); w = acum[-1]/n
        for q, e in zip(s.points, ((i+.5-lleno/2)*w, (i+.5+lleno/2)*w)): q.co = (*en(e), 1)
    o = D.objects.new('pes', c); C.collection.objects.link(o); c.materials.append(mat); return o
