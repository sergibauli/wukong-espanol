# Constructor por lotes: junta miles de cajas, columnas, bolas y mallas en una sola pieza por material (con bpy.ops tardaría minutos).
from base import *
import contextlib

class Lote:
    def __init__(s): s.p = {}; s.T = Matrix(); s.mats = {}
    def _d(s, k): return s.p.setdefault(k, ([], [], []))
    @contextlib.contextmanager
    def en(s, x=0, y=0, z=0, ang=0, e=1):
        a = s.T; s.T = a @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Diagonal((e, e, e, 1))
        try: yield s
        finally: s.T = a
    def malla(s, k, vs, fs, suav=True):
        V, F, S = s._d(k); b = len(V); T = s.T; V += [tuple(T @ Vector(v)) for v in vs]; F += [tuple(b+i for i in f) for f in fs]
        S += suav if isinstance(suav, list) else [suav]*len(fs)
    def caja(s, k, x, y, z, a, f, h, ang=0):
        # z = base de la caja
        c, q = math.cos(ang), math.sin(ang); vs = []
        for dz in (0, h):
            for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): u, v = dx*a/2, dy*f/2; vs.append((x+u*c-v*q, y+u*q+v*c, z+dz))
        s.malla(k, vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], False)
    def giro(s, k, x, y, perf, n=20, cor=0):
        vs, fs = [], []
        for r, z in perf: vs += [(x+r*math.cos(2*math.pi*(i+cor)/n), y+r*math.sin(2*math.pi*(i+cor)/n), z) for i in range(n)]
        for j in range(len(perf)-1): fs += [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for i in range(n)]
        s.malla(k, vs, fs, n > 8)
    def cil(s, k, x, y, z, r, h, n=16):
        s.giro(k, x, y, [(r, z), (r, z+h)], n); s.malla(k, [(x+r*math.cos(2*math.pi*i/n), y+r*math.sin(2*math.pi*i/n), z+h) for i in range(n)], [tuple(range(n))], False)
    def bola(s, k, x, y, z, r, sc=(1, 1, 1), n=16):
        a = n//2; vs = [(x+r*sc[0]*math.sin(math.pi*j/a)*math.cos(2*math.pi*i/n), y+r*sc[1]*math.sin(math.pi*j/a)*math.sin(2*math.pi*i/n), z+r*sc[2]*math.cos(math.pi*j/a)) for j in range(a+1) for i in range(n)]
        s.malla(k, vs, [(j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n) for j in range(a) for i in range(n)])
    def tubo(s, k, pts, r, n=8):
        ps = [Vector(p[:3]) for p in pts]; R = [r*(p[3] if len(p) > 3 else 1) for p in pts]; vs, fs = [], []
        for i, p in enumerate(ps):
            d = (ps[min(i+1, len(ps)-1)]-ps[max(i-1, 0)]).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((0, 1, 0))).normalized(); v = d.cross(u)
            vs += [tuple(p+(u*math.cos(2*math.pi*j/n)+v*math.sin(2*math.pi*j/n))*R[i]) for j in range(n)]
        for i in range(len(ps)-1): fs += [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for j in range(n)]
        fs += [tuple(range(n))[::-1], tuple((len(ps)-1)*n+j for j in range(n))]; s.malla(k, vs, fs)
    def prisma(s, k, poli, perf, tapa=True):
        # molduras de un basamento: polígono convexo centrado y perfil [(vuelo, z)]
        n = len(poli); vs = []
        for v, z in perf:
            for i in range(n):
                p, a, b = Vector(poli[i]), Vector(poli[i-1]), Vector(poli[(i+1) % n]); e1, e2 = (p-a).normalized(), (b-p).normalized(); n1, n2 = Vector((e1.y, -e1.x)), Vector((e2.y, -e2.x)); m = (n1+n2).normalized(); q = p+m*(v/max(.3, m.dot(n1))); vs.append((q.x, q.y, z))
        fs = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(perf)-1) for i in range(n)]
        if tapa: fs.append(tuple((len(perf)-1)*n+i for i in range(n)))
        s.malla(k, vs, fs, False)
    def cubierta(s, caras, z, h, alza, k, oro='oro', paso=.13, ex=1.75, filo=True, canto='alero', tope=True):
        # tejado chino de teja vidriada: cada cara (giro, medio ancho abajo, arriba, distancia abajo, arriba), con canales de teja, remates redondos y limas
        def pt(c, q, t, dz=0):
            a, w0, w1, d0, d1 = c; w = w0+(w1-w0)*t; d = d0+(d1-d0)*t; f = min(1, abs(q)/max(w, 1e-4)); e = f**5*(1-t)**2 if w0-w1 > .01 else 0; u, v = q*(1+.06*e), -d*(1+.06*e)
            return (u*math.cos(a)-v*math.sin(a), u*math.sin(a)+v*math.cos(a), z+h*t**ex+alza*e+dz)
        for c in caras:
            a, w0, w1, d0, d1 = c; nt = max(3, round(2*w0/paso)); p = 2*w0/nt; sub = 6; cols = nt*sub+1; F = 14; vs, fs = [], []
            for i in range(cols):
                q = -w0+p*i/sub; tm = 1 if abs(q) <= w1 else max(0, w0-abs(q))/max(1e-4, w0-w1); fa = (i % sub)/sub; al = .30*p*math.sin(math.pi*fa)**.7 if fa else 0
                for j in range(F+1): t = tm*j/F; vs.append(pt(c, q, t, al-.02*(1 if fa == 0 else 0)))
            for i in range(cols-1): fs += [(i*(F+1)+j, (i+1)*(F+1)+j, (i+1)*(F+1)+j+1, i*(F+1)+j+1) for j in range(F)]
            s.malla(k, vs, fs)
            # canto del alero, cara de abajo y remates
            m = 25; bo = [pt(c, -w0+2*w0*i/(m-1), 0) for i in range(m)]; de = [pt((a, max(.02, w0*.72), max(.02, w0*.72), d0*.72, d0*.72), (-w0+2*w0*i/(m-1))*.72, 0, -.02) for i in range(m)]
            s.malla(canto, [(x, y, zz-.055) for x, y, zz in bo]+de, [(i+1, i, m+i, m+i+1) for i in range(m-1)])
            s.malla('filo', bo+[(x, y, zz-.06) for x, y, zz in bo], [(m+i, m+i+1, i+1, i) for i in range(m-1)])
            if filo:
                for i in range(nt): x, y, zz = pt(c, -w0+p*(i+.5), 0, .015); s.bola(oro, x-math.sin(-a)*0, y, zz, p*.36, n=8)
            if w0-w1 > .01:
                li = [pt(c, w0+(w1-w0)*t, t, .035) for t in [i/12 for i in range(13)]]; b, g = Vector(li[0]), Vector(li[1]); d = (b-g); d.z = 0; d = d.normalized()*alza
                pu = [tuple(b+d*.95+Vector((0, 0, alza*.62)))+(.45,), tuple(b+d*.5+Vector((0, 0, alza*.2)))+(.8,)]; s.tubo(oro, pu+li, .042); s.bola(oro, *pu[0][:3], .055, n=8)
    def cumbrera(s, x, y, z, w, k='oro', r=.05):
        s.caja(k, x, y, z-.05, w, r*1.5, .13); s.tubo(k, [(x-w/2, y, z+.09), (x+w/2, y, z+.09)], .042)
        for q in (1, -1): s.tubo(k, [(x+q*(w/2-.03), y, z-.03, 1.5), (x+q*(w/2+.05), y, z+.13, 1.35), (x+q*(w/2+.02), y, z+.26, 1), (x+q*(w/2-.09), y, z+.31, .7), (x+q*(w/2-.13), y, z+.24, .45)], .05)
    def saca(s, m):
        for k, (V, F, S) in s.p.items():
            me = D.meshes.new(str(k)); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', S); me.materials.append(m(k)); o = D.objects.new(str(k), me); C.collection.objects.link(o)

def rect(w, d): return [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]
def ngono(n, r, a0=None): a0 = -math.pi/2-math.pi/n if a0 is None else a0; return [(r*math.cos(a0+2*math.pi*i/n), r*math.sin(a0+2*math.pi*i/n)) for i in range(n)]
def chaflan(w, d, c): a, b = w/2, d/2; return [(-a+c, -b), (a-c, -b), (a, -b+c), (a, b-c), (a-c, b), (-a+c, b), (-a, b-c), (-a, -b+c)]
def caras_rect(hx, hy, rx, ry): return [(0, hx, rx, hy, ry), (math.pi, hx, rx, hy, ry), (math.pi/2, hy, ry, hx, rx), (-math.pi/2, hy, ry, hx, rx)]
def caras_n(n, a0, a1): t = math.tan(math.pi/n); return [(2*math.pi*i/n, a0*t, a1*t, a0, a1) for i in range(n)]
