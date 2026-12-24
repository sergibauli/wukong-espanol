# Dos piezas sueltas de Unidades, con transparencia: `muelle` (la basa de la puerta de luna y sus puentes, para la lista)
# y `nube` (la nube que lleva el tesoro en la entrada). Uso: python muelle.py SALIDA muelle|nube [--rapido]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
RAPIDO = '--rapido' in sys.argv; sys.argv = [a for a in sys.argv if a != '--rapido']; ARG = sys.argv[1:]
from pabellones import *
import lago as LA
def base_(k='A1'):
    P = dict(LA.NIV[k]); nueva(); random.seed(4); mundo(.9, '#4a5a56', '#fff0d2'); mm = {}
    luz('AREA', (-6, -9, 9), 900, '#fff0d6', 4); luz('AREA', (7, -7, 4), 360, '#cfe0ff', 4); luz('AREA', (0, 8, 5), 900, '#ffd38a', 6)
    P['nie'] = (P['nie'][0], 1e6)
    def mat(q):
        if q not in mm: mm[q] = LA.hacer(q, k, P, False)
        return mm[q]
    return P, mat
def saca(n, w, h, m):
    s = C.scene; s.cycles.samples = 12 if RAPIDO else m; s.view_settings.exposure = .3; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.render.filepath = os.path.join(ARG[0], n+'.png'); O.render.render(write_still=True); print('LISTO', n, flush=True)
def muelle():
    # 1 unidad = medio lado de la puerta. El agua está en z=0
    P, mat = base_(); L = Lote(); al = .36
    with L.en(0, 0, 0, 0, .62):
        poli = chaflan(2.7, 1.5, .42); isla(L, poli, {0: (.12, .88), 2: (0, 1), 6: (0, 1), 4: (0, 1), 1: (0, 0), 3: (0, 0)}, 3, 1.15)
    for s in (1, -1):
        a = Vector((s*.2, .05)); x = s*.9
        for j in range(3): L_ = 2.3; puente_(L, Vector((x, .05)), Vector((x+s*L_, .05)), al); x += s*(L_+.34); torre(L, x-s*.17, .05, al)
    # aro de oro donde se posa la puerta
    o = oro(); L.saca(mat)
    caja(0, .06, al+.035, .86, .34, .07, laca('A2'), .02); _ = [caja(0, .06-.18, al+.035, .9, .02, .09, o, .008), caja(0, .06+.18, al+.035, .9, .02, .09, o, .008)]
    for x in (-.5, .5): bola(x, -.16, al+.10, .055, jade()); toro(x, -.16, al+.05, .05, .014, o, (0, 0, 0))
    m = M('hueco'); m.n('OutputMaterial', {0: m.n('Holdout').outputs[0]}); O.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); pon(m.m)  # lo que queda bajo el agua
    orto(8, 1920, 288, (0, -20, 4.4), (0, 0, .27)); saca('muelle', 1920, 288, 60)
def torre(L, x, y, al):
    L.caja('marmol', x, y, -.5, .36, .62, .5+al); L.caja('marmol', x, y, al, .42, .68, .05)
    for q in (-.27, .27): L.caja('marmol', x, y+q, al+.05, .13, .13, .26); L.bola('oro', x, y+q, al+.37, .07, (1, 1, 1.15), 14)
def puente_(L, a, b, al):
    n = 72; T = [i/n for i in range(n+1)]; l = (b-a).length; u = (b-a)/l; v = Vector((-u.y, u.x)); w = .24; oj = 3
    zt = lambda t: al+.12*math.sin(math.pi*t); P = lambda t, s, z: ((a+u*l*t+v*s).x, (a+u*l*t+v*s).y, z)
    def zb(t):
        f = (t*oj) % 1; m = abs(f-.5)/.41; return -.4 if m >= 1 else -.02+(zt(t)-.07)*math.sqrt(1-m*m)
    for s in (-w, w): L.malla('marmol', [P(t, s, zt(t)) for t in T]+[P(t, s, zb(min(t, .9999))) for t in T], [(i, i+1, n+2+i, n+1+i) for i in range(n)], False); L.tubo('marmol', [P(t, s*1.06, zt(t)-.02) for t in T], .028, 6)
    L.malla('losa', [P(t, s, zt(t)) for s in (-w, w) for t in T], [(i, n+1+i, n+2+i, i+1) for i in range(n)]); L.malla('marmol', [P(t, s, zb(min(t, .9999))) for s in (-w, w) for t in T], [(i, i+1, n+2+i, n+1+i) for i in range(n)])
    m = 8; h = .17
    for s in (-w*.92, w*.92):
        Q = [P(i/m, s, zt(i/m)) for i in range(m+1)]
        for x, y, z in Q[1:-1]: L.caja('marmol', x, y, z-.02, .062, .062, h+.02); L.bola('marmol', x, y, z+h+.035, .042, (1, 1, 1.25), 12)
        for p, q in zip(Q, Q[1:]):
            for f, r in ((.95, .022), (.55, .013), (.18, .016)): L.tubo('marmol', [(p[0], p[1], p[2]+h*f), (q[0], q[1], q[2]+h*f)], r, 8)
            for j in range(1, 4): t = j/4; L.tubo('marmol', [(p[0]+(q[0]-p[0])*t, p[1], p[2]+(q[2]-p[2])*t+h*g) for g in (.18, .95)], .010, 6)
def nube():
    # nube de la buena suerte: bola de algodón con volutas de oro, chata por arriba para que se apoye el tesoro
    base_(); m = M('nube'); r = m.ruido(m.pos(), .8, 4); z = m.n('SeparateXYZ', {0: m.n('NewGeometry').outputs['Position']}).outputs[2]
    col = m.rampa(m.mate('ADD', m.mate('ADD', m.mate('MULTIPLY', z, .55), .55), m.mate('MULTIPLY', m.mate('SUBTRACT', r, .5), .2)), [(.12, '#ff9f4a'), (.42, '#ffd58c'), (.72, '#fff8e6')])
    mt = m.fin(Base_Color=col, Roughness=.5, Subsurface_Weight=.6, Subsurface_Scale=.3, Emission_Color=col, Emission_Strength=.16, Coat_Weight=.3, Coat_Roughness=.3)
    R = random.Random(3)
    bs = [(0, 0, -.05, .78), (-.8, 0, -.08, .7), (.85, 0, -.06, .72), (-1.5, 0, -.2, .55), (1.58, 0, -.18, .56), (-2.12, 0, -.32, .4), (2.2, 0, -.3, .42), (-2.58, 0, -.42, .24), (2.68, 0, -.4, .26)]
    bs += [(-.42, -.55, -.16, .5), (.45, -.6, -.14, .54), (-1.12, -.45, -.22, .44), (1.2, -.45, -.2, .46), (-1.78, -.3, -.32, .34), (1.86, -.3, -.3, .35), (.02, -.75, -.32, .42), (-.4, .1, .42, .4), (.42, .1, .44, .42), (-1.15, .1, .26, .36), (1.2, .1, .3, .37), (0, .35, .42, .45), (-1.85, .05, .02, .28), (1.95, .05, .05, .29)]
    for x, y, zz, q in bs: bola(x, y, zz, q, mt)
    O.object.select_all(action='DESELECT'); os_ = [o for o in C.collection.objects if o.type == 'MESH']; [o.select_set(True) for o in os_]; C.view_layer.objects.active = os_[0]
    O.object.transform_apply(location=True, rotation=False, scale=True); O.object.join(); o = C.object; r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .035; r.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .5; q.iterations = 6
    l = oro()
    for x, y, zz, t, s in ((-.72, -1.06, -.12, .27, 1), (.95, -1.02, -.1, .25, -1), (.12, -1.2, -.3, .2, 1), (-1.62, -.72, -.2, .18, 1), (1.78, -.72, -.18, .19, -1)): voluta(x, y, zz, t, s, l, .13)
    orto(6.2, 840, 340, (0, -14, 3.0), (0, 0, 0)); saca('nube', 840, 340, 64)
if __name__ == '__main__':
    os.makedirs(ARG[0], exist_ok=True)
    for p in ARG[1:]: globals()[p]()
