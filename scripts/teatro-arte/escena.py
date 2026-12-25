# Arte de Diálogos (el teatro) y Examen (la puerta imperial) de las unidades.
# Uso: python scripts/teatro-arte/escena.py SALIDA pieza [pieza…|todas] [--rapido]    luego: python scripts/teatro-arte/publicar.py SALIDA
# Piezas: teatro-ancho teatro-alto farolillo puerta hoja salon sello-clase sello-unidad incienso-corto incienso-largo tambor placa
# Vista de frente y cámara lejana: los huecos (el escenario, la puerta) son transparentes y se miden en % (HUECO en teatro.js).
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'botica-arte'))
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
import piezas as P
from piezas import *
SAL = ARG[0]; os.makedirs(SAL, exist_ok=True); PI = math.pi

# Las mismas formas del taller, pero hechas a mano: con bpy.ops cada pieza repasa la escena entera, y aquí hay cientos
import bmesh, botica as B
_molde = {}
def _de(clave, hace):
    if clave not in _molde:
        b = bmesh.new(); hace(b); me = D.meshes.new('m'); b.to_mesh(me); b.free(); [setattr(p, 'use_smooth', True) for p in me.polygons]; _molde[clave] = me
    return _molde[clave]
def _pon(me, mat, loc, rot=(0, 0, 0), sc=(1, 1, 1)):
    me = me.copy(); me.materials.append(mat); o = D.objects.new('o', me); C.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = sc; o.matrix_world = Matrix.LocRotScale(Vector(loc), o.rotation_euler, Vector(sc)); return o
def _canto(o, w, seg):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; k = o.modifiers.new('w', 'WEIGHTED_NORMAL'); k.keep_sharp = True
def caja(x, y, z, a, f, h, mat, bis=.02, seg=3):
    def hace(b): bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(a, f, h), verts=b.verts)
    b = bmesh.new(); hace(b); me = D.meshes.new('c'); b.to_mesh(me); b.free(); [setattr(p, 'use_smooth', bool(bis)) for p in me.polygons]
    o = _pon(me, mat, (x, y, z)); (bis and _canto(o, bis, seg)); return o
def cil(x, y, z, r, h, mat, eje='Y', bis=.01):
    b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=48, radius1=r, radius2=r, depth=h); me = D.meshes.new('c'); b.to_mesh(me); b.free(); [setattr(p, 'use_smooth', True) for p in me.polygons]
    o = _pon(me, mat, (x, y, z), {'Y': (PI/2, 0, 0), 'X': (0, PI/2, 0), 'Z': (0, 0, 0)}[eje]); _canto(o, bis or .003, 2); return o
def bola(x, y, z, r, mat, sc=(1, 1, 1)):
    return _pon(_de('bola', lambda b: bmesh.ops.create_uvsphere(b, u_segments=32, v_segments=16, radius=1)), mat, (x, y, z), sc=tuple(r*k for k in sc))
def toro(x, y, z, R, r, mat, rot=(PI/2, 0, 0)):
    n, a = 72, 16; me = D.meshes.new('t'); me.from_pydata([((R+r*math.cos(2*PI*j/a))*math.cos(2*PI*i/n), (R+r*math.cos(2*PI*j/a))*math.sin(2*PI*i/n), r*math.sin(2*PI*j/a)) for i in range(n) for j in range(a)], [], [(i*a+j, (i+1) % n*a+j, (i+1) % n*a+(j+1) % a, i*a+(j+1) % a) for i in range(n) for j in range(a)])
    [setattr(p, 'use_smooth', True) for p in me.polygons]; return _pon(me, mat, (x, y, z), rot)
for _m in (B, P): _m.caja, _m.cil, _m.bola, _m.toro = caja, cil, bola, toro

def fuente():
    # Ma Shan Zheng (OFL), la misma letra de pincel de las hojas impresas
    t = os.path.join(SAL, 'pincel.ttf')
    if not os.path.exists(t):
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(RAIZ, 'public/theme/impresion/pincel.woff2')); f.flavor = None; f.save(t)
    return D.fonts.load(t, check_existing=True)
def letra(t, x, y, z, tam, mat, fondo=.04):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = fuente(); c.size = tam; c.extrude = fondo; c.bevel_depth = .012; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = D.objects.new('t', c); C.collection.objects.link(o); c.materials.append(mat); o.location = (x, y, z); o.rotation_euler = (PI/2, 0, 0); return o
def pintura(a, b, rug=.35):
    m = M('pintura'); r = m.ruido(m.pos(), 1.2, 5, .8); c = m.rampa(r, [(.3, a), (.7, b)])
    return m.fin(Base_Color=c, Roughness=rug, Coat_Weight=.6, Coat_Roughness=.12, Normal=m.bump(m.ruido(m.pos((1, 1, 5)), 6, 4), .06, .02))
def carmin(): return pintura('#780a10', '#b01219', .26)
def jade_teja(): return jade('#0c5a3c', '#1f8a5c', '#5cc496')
def escena(ancho, alto, px, cz, elev=4, exp=.32, amb=.65):
    # 1 unidad = px píxeles; cámara ortográfica un poco alta
    nueva(); _molde.clear(); s = C.scene; s.render.threads = os.cpu_count(); mundo(amb, '#4a2a34', '#ffe6bd'); e = math.radians(elev)
    luz('AREA', (-7, -12, cz+9), 2300, '#fff0d4', 5, (0, 0, cz)); luz('AREA', (9, -9, cz+1), 900, '#ffbf85', 5, (0, 0, cz)); luz('AREA', (0, -13, cz-6), 170, '#ffd9a8', 8, (0, 0, cz)); luz('AREA', (0, 6, cz+8), 900, '#ffd08a', 6, (0, 0, cz))
    orto(ancho, round(ancho*px), round(alto*px), (0, -40*math.cos(e), cz+40*math.sin(e)), (0, 0, cz)); s.view_settings.exposure = exp; s.view_settings.look = 'AgX - Punchy'
def saca(n, muestras=36):
    s = C.scene; s.cycles.samples = 14 if RAPIDO else muestras; s.render.resolution_percentage = 50 if RAPIDO else 100
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = os.path.join(SAL, n+'.png'); O.render.render(write_still=True); print('LISTO', n, flush=True)

def alero(W, z, h, fondo, te, l, sube=.8, paso=.34):
    # Vertiente de tejas que baja hacia quien mira: canales, discos en el canto y puntas que suben
    al = lambda x: sube*abs(x/W)**5
    pt = lambda x, u: (x*(1-.10*u), -fondo+fondo*u, z+al(x)*(1-u)**1.5+h*u**1.35)
    n, a = 60, 12; vs = [pt(-W+2*W*i/n, j/a) for j in range(a+1) for i in range(n+1)]
    me = D.meshes.new('t'); me.from_pydata(vs, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(a) for i in range(n)]); o = D.objects.new('t', me); C.collection.objects.link(o); me.materials.append(te); o.modifiers.new('s', 'SOLIDIFY').thickness = .1
    k = int(W/paso)
    for i in range(-k, k+1):
        x = i*paso; curva([pt(x, u/10) for u in range(11)], .115, te); p = pt(x, 0); bola(p[0], p[1]-.05, p[2], .135, l, (1, .4, 1))
        if i < k: q = pt(x+paso/2, 0); bola(q[0], q[1], q[2]-.12, .1, te, (1, .4, 1.1))
    curva([(p[0], p[1]-.02, p[2]-.2) for p in (pt(-W+2*W*i/60, 0) for i in range(61))], .07, l)
    # cumbrera con sus dos remates
    top = [pt(-W+2*W*i/60, 1) for i in range(61)]; curva([(p[0], p[1], p[2]+.12) for p in top], .2, te); curva([(p[0], p[1]-.1, p[2]+.34) for p in top], .07, l)
    for s in (-1, 1):
        p = pt(s*W, 1); voluta(p[0]-s*.1, p[1]-.1, p[2]+.62, .42, -s, l, .2)
        curva([(pt(s*W, u/12)[0], pt(s*W, u/12)[1], pt(s*W, u/12)[2]+.1) for u in range(13)], .13, l)
        q = pt(s*W, 0); curva(suave([(q[0], q[1], q[2]), (q[0]+s*.28, q[1]-.1, q[2]+.2), (q[0]+s*.4, q[1]-.1, q[2]+.6), (q[0]+s*.22, q[1]-.1, q[2]+.85)], 8), .1, l); bola(q[0]+s*.2, q[1]-.1, q[2]+.9, .13, l)
def viga(W, z, h, y, l, a, b, n=9):
    # Viga pintada: paños de dos colores con nube de oro
    caja(0, y, z, W, .5, h, a, .04)
    for s in (1, -1): caja(0, y-.27, z+s*(h/2-.05), W, .06, .07, l, .02)
    p = W/n
    for i in range(n):
        x = -W/2+p*(i+.5); caja(x, y-.24, z, p*.8, .06, h-.26, b if i % 2 else a, .03); voluta(x-.14, y-.3, z+.02, h*.2, 1, l, .17); voluta(x+.16, y-.3, z-.02, h*.17, -1, l, .17)
        caja(x-p/2, y-.27, z, .06, .06, h-.1, l, .01)
def mensulas(W, z, y, l, n):
    # Ménsulas (斗拱) bajo el tejado
    v, a = pintura('#0f5a48', '#1c8a68'), pintura('#14407e', '#2466ae')
    for i in range(n):
        x = -W/2+W*(i+.5)/n; m = v if i % 2 else a
        for k, (w, dz) in enumerate(((.3, 0), (.52, .2), (.74, .4))): caja(x, y-.1-.12*k, z+dz, w, .3, .13, m, .03); caja(x, y-.27-.12*k, z+dz, w*.9, .03, .03, l, .005)
        bola(x, y-.4, z+.1, .07, l)
def dragon(x, y, z0, z1, R, l, s=1):
    # Dragón de oro enroscado a la columna
    n = 170; t = lambda u: 2*PI*2.15*u*s-PI/2-.5*s; pt = lambda u, r=0: (x+(R+.1+r)*math.cos(t(u)), y+(R+.1+r)*math.sin(t(u)), z0+(z1-z0)*u)
    curva([(*pt(i/n), .35+.75*math.sin(PI*min(1, i/n*1.12+.05))**.6) for i in range(n+1)], .15, l)
    for i in range(6, n-6, 3): p = pt(i/n, .12); bola(p[0], p[1], p[2]+.12, .062, l, (1, 1, 1.5))
    for u in (.24, .5, .74):
        p = pt(u, .05)
        for d in (-.16, 0, .16): curva([(p[0], p[1]-.04, p[2]-.05), (p[0]+d, p[1]-.16, p[2]-.26), (p[0]+d*1.5, p[1]-.12, p[2]-.36)], .035, l)
    h = (x, y-R-.28, z1+.1); bola(*h, .24, l, (1.05, 1, .85)); bola(h[0]-.17*s, h[1]-.14, h[2]-.08, .16, l, (1.3, 1, .7))
    for q in (-1, 1): curva([(h[0]+.1*s, h[1]+.05*q, h[2]+.12), (h[0]+.24*s, h[1]+.05*q, h[2]+.36), (h[0]+.42*s, h[1]+.05*q, h[2]+.42)], .045, l); bola(h[0]-.08*s, h[1]-.2, h[2]+.08, .05, rojo())
    for k in range(5): a = .5+k*.5; curva([(h[0]+.12*s, h[1], h[2]), (h[0]+s*(.12+.36*math.sin(a)), h[1]-.05, h[2]+.36*math.cos(a))], .04, l)
def columna(x, z0, z1, R, l, s=0, y=0):
    c = carmin(); cil(x, y, (z0+z1)/2, R, z1-z0, c, 'Z', .02)
    giro([(0, z0-.05), (R*1.6, z0-.05), (R*1.62, z0+.12), (R*1.3, z0+.32), (R*1.05, z0+.4), (0, z0+.4)], piedra(), (x, y, 0)); toro(x, y, z0+.42, R*1.06, .05, l, (0, 0, 0))
    for z in (z1-.12, z1-.5): toro(x, y, z, R*1.05, .055, l, (0, 0, 0))
    caja(x, y, z1-.31, R*2.02, R*2.02, .01, l, .0)
    if s: dragon(x, y, z0+.8, z1-1.25, R, l, s)
def piedra():
    m = M('piedra'); r = m.ruido(m.pos(), 2, 8, .6); return m.fin(Base_Color=m.rampa(r, [(.3, '#a79a86'), (.6, '#d8ccb4'), (.8, '#efe6d2')]), Roughness=.6, Normal=m.bump(r, .2, .02))
def greca(x0, x1, z0, z1, y, mat, e, g=.045):
    # Celosía 回纹
    n = max(1, round((x1-x0)/(z1-z0))); w = (x1-x0)/n; h = z1-z0
    for i in range(n):
        a = x0+i*w; ps = [(0, 0), (1, 0), (1, 1), (.18, 1), (.18, .28), (.78, .28), (.78, .72), (.42, .72), (.42, .52)]
        if i % 2: ps = [(1-p, q) for p, q in ps]
        for (p, q), (r, t) in zip(ps, ps[1:]): caja(a+w*(p+r)/2, y, z0+h*(q+t)/2, abs(p-r)*w+g, e, abs(q-t)*h+g, mat, .008, 1)

def celosia(x0, x1, z0, z1, y, mat, nx=4, nz=6):
    # Ventana de rombos y cruces
    w, h = (x1-x0)/nx, (z1-z0)/nz
    for i in range(1, nx): caja(x0+i*w, y, (z0+z1)/2, .05, .08, z1-z0, mat, .008, 1)
    for j in range(1, nz): caja((x0+x1)/2, y, z0+j*h, x1-x0, .08, .05, mat, .008, 1)
    for i in range(nx):
        for j in range(nz):
            c = (x0+(i+.5)*w, y, z0+(j+.5)*h); ps = [(c[0]+dx*w/2, y, c[2]+dz*h/2) for dx, dz in ((0, 1), (1, 0), (0, -1), (-1, 0), (0, 1))]
            if (i+j) % 2: curva(ps, .024, mat)
def teatro(W, H, alero_z, n):
    # W, H: media anchura entre columnas y alto de la boca. El suelo de la escena está en z = 0
    l = oro(); te = jade_teja(); R = .4; T = alero_z
    for s in (-1, 1): columna(s*W, -.1, T-1.0, R, l, s, -.2)
    viga(2*W+1.2, T-.72, .8, -.2, l, pintura('#0e4a3c', '#176a54'), pintura('#143c7a', '#1f5ca4'), n)
    mensulas(2*W+1.1, T-.16, -.3, l, n+2); caja(0, .1, T+.1, 2*W+1.3, .5, .9, pintura('#5a0a12', '#7c121c'), .02)
    alero(W+1.35, T+.42, 1.1, 1.9, te, l)
    # Celosía tallada bajo la viga y ménsulas de las esquinas
    greca(-W+R+.05, W-R-.05, T-1.72, T-1.24, -.25, l, .1); caja(0, -.2, T-1.78, 2*W-2*R, .12, .07, carmin(), .01); caja(0, -.2, T-1.17, 2*W-2*R, .12, .08, carmin(), .01)
    for s in (-1, 1):
        for k, (dx, dz, t) in enumerate(((.42, -.32, .34), (1.05, -.2, .24), (.3, -.95, .22))): voluta(s*(W-R-dx), -.28, T-1.82+dz, t, s, l, .2)
    # Cartel del teatro
    g = nuevos(lambda: (caja(0, 0, 0, 2.9, .22, 1.3, l, .07, 5), caja(0, -.06, 0, 2.62, .22, 1.02, pintura('#0b2a4e', '#123c6e', .2), .05), letra('对话', 0, -.2, -.02, .98, l, .03), [voluta(q*1.42, -.12, .62, .24, -q, l, .2) for q in (-1, 1)], [voluta(q*1.42, -.12, -.62, .2, q, l, .2) for q in (-1, 1)]))
    for o in g: o.location += Vector((0, -1.0, T-.62))
    gira(g, -.12, 'X', (0, -1.0, T-.62))
    # Barandilla baja de la escena: tapa la cintura del reparto
    for x in [(-W+R+.2)+(2*W-2*R-.4)*i/4 for i in range(5)]:
        caja(x, -1.05, .5, .22, .22, 1.2, carmin(), .03); giro([(0, 1.06), (.17, 1.08), (.2, 1.2), (.1, 1.3), (.16, 1.42), (.06, 1.56), (0, 1.62)], l, (x, -1.05, 0), 32)
    for z, h in ((.98, .12), (.12, .1)): caja(0, -1.05, z, 2*W-2*R, .16, h, carmin(), .03); caja(0, -1.15, z, 2*W-2*R, .03, .03, l, .006)
    pw = (2*W-2*R-.4)/4
    for i in range(4): x = -W+R+.2+pw*i; greca(x+.2, x+pw-.2, .26, .82, -1.05, l, .06, .04)
def proa(W, z0, z1, l):
    # Frente del escenario: tablero de laca donde la pantalla escribe el título, y candilejas
    c = (z0+z1)/2; h = z1-z0; A = 2*W+1.5
    caja(0, -1.1, z1+.05, A+.3, 1.2, .22, pintura('#6a2a12', '#9a4a20', .3), .05); caja(0, -1.72, z1+.05, A+.3, .05, .1, l, .02)
    caja(0, -1.0, c, A, 1.1, h, carmin(), .05); caja(0, -1.1, z0+.1, A+.3, 1.2, .24, l, .06)
    caja(0, -1.56, c+.06, A-.7, .08, h-.42, l, .05); caja(0, -1.6, c+.06, A-.88, .08, h-.58, pintura('#2c060c', '#42101a', .3), .03)
    for s in (-1, 1): voluta(s*(A/2-.75), -1.68, c+.1, .2, s, l, .16)
    f = emite('#ffcf7a', 7); n = 9
    for i in range(n):
        x = -W+.5+(2*W-1)*i/(n-1); giro([(0, 0), (.16, 0), (.2, .1), (.1, .16), (0, .16)], l, (x, -1.45, z1+.16), 32); bola(x, -1.45, z1+.4, .075, f, (.8, .8, 1.7)); luz('POINT', (x, -1.6, z1+.5), 9, '#ffb45a', .1)
def p_teatro_ancho(): escena(16.2, 11.6, 96, 3.72, 5); teatro(6.3, 0, 7.05, 9); proa(6.3, -1.75, -.12, oro()); saca('teatro-ancho')
def p_teatro_alto(): escena(11.0, 12.9, 84, 3.07, 5); teatro(3.85, 0, 7.05, 5); proa(3.85, -3.0, -.12, oro()); saca('teatro-alto')

def p_farolillo():
    escena(3, 4.4, 110, -.35, 3, .1); l = oro(); m = M('seda'); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; f = m.mate('ADD', m.mate('MULTIPLY', z, .5), .5); c = m.rampa(f, [(.05, '#d81c1c'), (.45, '#ff6a2e'), (.75, '#f0301e'), (1, '#b01016')])
    seda = m.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.42, Roughness=.5, Coat_Weight=.3)
    n = 72; vs = []; k = 24
    for j in range(k+1):
        t = PI*(.09+.82*j/k)
        for i in range(n): a = 2*PI*i/n; r = 1.22*math.sin(t)**.8*(1-.045*abs(math.sin(a*8))); vs.append((r*math.cos(a), r*math.sin(a), .98*math.cos(t)))
    me = D.meshes.new('f'); me.from_pydata(vs, [], [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k) for i in range(n)]); o = D.objects.new('f', me); C.collection.objects.link(o); me.materials.append(seda)
    for p in me.polygons: p.use_smooth = True
    for q in range(16): a = 2*PI*q/16; curva([(1.235*math.sin(t)**.8*math.cos(a), 1.235*math.sin(t)**.8*math.sin(a), .985*math.cos(t)) for t in [PI*(.09+.82*j/24) for j in range(25)]], .016, l)
    for s in (1, -1): cil(0, 0, s*.98, .5, .2, l, 'Z', .04); toro(0, 0, s*.9, .52, .04, l, (0, 0, 0))
    toro(0, 0, 1.25, .14, .04, l); curva([(0, 0, 1.38), (0, 0, 1.9)], .04, rojo()); bola(0, 0, -1.2, .14, jade())
    giro([(0, -1.32), (.16, -1.34), (.22, -1.5), (.26, -2.3), (0, -2.3)], pintura('#e02a20', '#ff8a3a', .7)); toro(0, 0, -1.42, .19, .05, l, (0, 0, 0)); saca('farolillo')

# ---- Examen ----
PW, PH = 2.55, 5.6   # media anchura y alto del hueco de la puerta
def p_puerta():
    escena(20, 11.6, 92, 3.75, 4); l = oro(); te = pintura('#b8780e', '#f0b43a', .16); c = carmin(); T = 7.05
    muro = pintura('#7a0e16', '#a01a22', .5)
    for s in (-1, 1):
        caja(s*(PW+3.9), .5, 2.9, 7.2, .4, 6.2, muro, .02)
        # Celosías encendidas a los lados
        for q in (0, 1):
            x = s*(PW+2.2+q*3.0); caja(x, .28, 3.5, 2.1, .1, 3.2, emite('#ff9a2e', .85), 0); celosia(x-1, x+1, 2.0, 5.0, .14, pintura('#4a0c0e', '#6e1216'))
            for dx in (-1.12, 1.12): caja(x+dx, .12, 3.5, .14, .2, 3.4, l, .03)
            for z in (1.85, 5.15): caja(x, .12, z, 2.38, .2, .14, l, .03)
            caja(x, .2, .95, 2.3, .2, 1.3, c, .03); voluta(x-.3, .05, .95, .26, 1, l, .18); voluta(x+.34, .05, .95, .24, -1, l, .18)
        columna(s*(PW+.62), 0, T-.9, .42, l, s, -.4); columna(s*(PW+3.7), 0, T-.9, .36, l, 0, -.3); columna(s*(PW+6.75), 0, T-.9, .36, l, 0, -.3)
        # Jambas
        caja(s*(PW+.12), .1, PH/2, .24, .7, PH, l, .05)
        # Leones de piedra
        g = leon(s); [setattr(o, 'location', o.location+Vector((s*(PW+2.15), -2.2, 0))) for o in g]
    caja(0, .1, PH+.13, 2*PW+.5, .7, .26, l, .05); caja(0, .3, PH+.55, 2*PW+.6, .3, .7, muro, .02)
    for k in range(4): cil(-1.65+1.1*k, -.35, PH+.13, .17, .3, l, 'Y', .04)
    viga(20, T-.6, .8, -.3, l, pintura('#0e4a3c', '#176a54'), pintura('#143c7a', '#1f5ca4'), 15); mensulas(20, T-.06, -.4, l, 19); caja(0, .1, T+.2, 20, .5, .9, pintura('#5a0a12', '#7c121c'), .02)
    alero(9.7, T+.5, 1.1, 1.9, te, l, .5)
    g = nuevos(lambda: (caja(0, 0, 0, 3.7, .24, 1.55, l, .08, 5), caja(0, -.07, 0, 3.38, .24, 1.22, pintura('#0b2a4e', '#123c6e', .2), .05), letra('考试', 0, -.22, -.03, 1.2, l, .03), [voluta(q*1.82, -.14, .74, .28, -q, l, .2) for q in (-1, 1)], [voluta(q*1.82, -.14, -.74, .24, q, l, .2) for q in (-1, 1)]))
    for o in g: o.location += Vector((0, -1.15, T-.5))
    gira(g, -.12, 'X', (0, -1.15, T-.5))
    # Escalinata
    p = piedra(); 
    for k in range(4): caja(0, -1.6-.5*k, -.14-.27*k, 20 if k == 3 else 2*PW+2.6+.5*k, 1.2+.6*k, .27, p, .03)
    caja(0, .6, -.6, 20, 2.6, 1.15, p, .03); saca('puerta')
def leon(s):
    p = piedra(); l = oro()
    def f():
        caja(0, 0, .3, 1.25, 1.2, .6, p, .05); caja(0, 0, .66, 1.1, 1.05, .14, l, .03)
        bola(0, 0, 1.25, .46, p, (.9, .9, 1.15)); bola(0, -.14, 1.95, .42, p)
        for k in range(12): a = 2*PI*k/12; bola(.4*math.cos(a), -.1, 1.98+.4*math.sin(a), .14, p)
        bola(0, -.5, 1.84, .19, p, (1.25, .9, .75))
        for q in (-1, 1): bola(q*.15, -.5, 2.06, .06, l); cil(q*.26, -.36, 1.02, .13, .75, p, 'Z', .05); bola(q*.26, -.48, .78, .16, p, (1, 1.3, .7)); bola(q*.36, .1, .95, .28, p)
        bola(s*-.26, -.52, .92, .19, l)
    return nuevos(f)
def p_hoja():
    # Hoja izquierda (bisagra a la izquierda): la derecha es su espejo
    w, h = PW, PH; escena(w, h, 150, h/2, 0, .3); l = oro(); caja(w/2-w/2, .1, h/2, w, .3, h, pintura('#8a0d16', '#bd1c26', .2), .03)
    for z in (.2, h-.2): caja(0, -.06, z, w, .12, .4, l, .03)
    for x in (-w/2+.1, w/2-.07): caja(x, -.06, h/2, .2 if x < 0 else .14, .12, h, l, .03)
    for z in (.2, h-.2):
        for q in (-1, 1): voluta(q*.5, -.15, z, .12, q, l, .22)
    for i in range(5):
        for j in range(9):
            x = -w/2+.42+i*(w-.76)/4; z = .72+j*(h-1.44)/8
            if j == 4 and i > 2: continue
            giro([(0, .2), (.06, .19), (.13, .12), (.165, .04), (.185, 0)], l, (0, 0, 0), 40).matrix_world = Matrix.Translation((x, -.05, z)) @ Matrix.Rotation(PI/2, 4, 'X')
    x, z = w/2-.56, h/2; cil(x, -.12, z, .38, .12, l, 'Y', .04); bola(x, -.24, z+.06, .24, l, (1, .7, .95))
    for q in (-1, 1): bola(x+q*.1, -.4, z+.13, .05, liso('#2a0808', .2)); bola(x+q*.22, -.2, z+.24, .1, l)
    bola(x, -.42, z-.02, .09, l, (1.4, 1, .8)); toro(x, -.36, z-.3, .24, .05, l, (PI/2-.15, 0, 0)); saca('hoja')
def p_salon():
    # Dentro: la nave de columnas y, al fondo, la luz del trono con el rollo de oro
    nueva(); _molde.clear(); s = C.scene; s.render.threads = os.cpu_count(); s.render.film_transparent = False; mundo(.16, '#3a1410', '#ffb868'); l = oro(); c = carmin()
    losa = M('losa'); r = losa.ruido(losa.pos(), .8, 6); suelo = losa.fin(Base_Color=losa.rampa(r, [(.3, '#3a1210'), (.7, '#6e2418')]), Roughness=.12, Coat_Weight=1)
    caja(0, 8, -.1, 12, 24, .2, suelo, 0); caja(0, 8, 6.6, 12, 24, .2, pintura('#0e4a3c', '#1a7a5e'), 0)
    for q in (-1, 1):
        caja(q*4.6, 8, 3.2, .2, 24, 6.6, pintura('#5a0c10', '#8a161c'), 0)
        for k in range(6): columna(q*2.7, 0, 6.5, .3, l, 0, -1+3*k); luz('POINT', (q*2.1, -1+3*k, 3.9), 60, '#ffae50', .25); bola(q*2.7, -1.45+3*k, 4.0, .34, emite('#ff5a14', 1.1), (1, 1, .85))
        for k in range(4): caja(q*1.35, 1.5+2.6*k, .55, .95, .6, .08, pintura('#5a2410', '#8a3e1c'), .02); [caja(q*1.35+d, 1.5+2.6*k, .27, .07, .5, .54, pintura('#5a2410', '#8a3e1c'), .01) for d in (-.42, .42)]; caja(q*1.35, 1.4+2.6*k, .61, .5, .36, .03, papel(), 0)
    for k in range(6): viga(8.6, 6.1, .6, .5+3*k, l, pintura('#0e4a3c', '#176a54'), pintura('#143c7a', '#1f5ca4'), 5)
    caja(0, 4, .02, 1.3, 21, .02, pintura('#a0141e', '#d02a30', .8), 0); caja(0, 19.5, 3.2, 12, .2, 7, pintura('#3a0a0c', '#7a1a14'), 0)
    for k in range(4): caja(0, 14.6+.5*k, .12+.24*k, 6-.7*k, 1.2, .24, l if k == 3 else piedra(), .03)
    cil(0, 17.6, 3.5, 2.05, .1, emite('#ffb63e', 1.5), 'Y', 0); toro(0, 17.4, 3.5, 2.1, .16, l)
    g = nuevos(lambda: (caja(0, 0, 0, 1.7, .08, 2.3, papel(), .01), [cil(0, 0, z, .12, 2.1, c, 'X', .02) for z in (1.2, -1.2)], letra('合格', 0, -.08, 0, .84, liso('#9a1018'), .01)))
    for o in g: o.location += Vector((0, 16.6, 3.1))
    luz('AREA', (0, 14, 5.8), 320, '#ffd58c', 3, (0, 12, 0)); luz('POINT', (0, 15.6, 3.6), 220, '#ffcf80', .8)
    persp((0, -7.5, 2.3), (0, 10, 2.72), 40, 640, 700); s.view_settings.exposure = .35; saca('salon', 60)
def sello(k0):
    escena(3.1, 3.7, 130, -.1, 14, .35); l = oro(); j, nom, ch = (jade(), 'sello-clase', '课') if k0 == 'jade' else (oro(), 'sello-unidad', '单')
    def f():
        caja(0, 0, -.82, 1.75, 1.75, .95, j, .07, 5); caja(0, 0, -1.36, 1.68, 1.68, .14, rojo(), .02)
        for z in (-.37, -1.26): caja(0, 0, z, 1.81, 1.81, .07, l, .015)
        caja(0, -.9, -.82, 1.15, .06, .66, l, .03); caja(0, -.93, -.82, 1.05, .05, .56, rojo(), .02); letra(ch, 0, -.98, -.83, .5, l, .02)
        # El león guardián del diccionario (p_sello), sentado de perfil
        def g():
            bola(.05, 0, .08, .42, j, (1.25, .85, .9)); bola(-.42, 0, .5, .36, j); bola(-.74, 0, .42, .2, j, (1, 1.1, .8))
            for k in range(11): a = -.4+k*.42; bola(-.3+.1*math.cos(a), .32*math.cos(a), .55+.34*math.sin(a), .13, l if k_ else ro)
            for y in (1, -1): bola(-.68, y*.17, .6, .07, l if k_ else ro); giro([(0, 0), (.08, .02), (.05, .2), (0, .24)], j, (-.36, y*.22, .78), 20); cil(-.4, y*.22, -.08, .13, .5, j, 'Z', .04); bola(-.5, y*.22, -.28, .15, j, (1.3, 1, .7)); bola(.4, y*.3, -.1, .24, j)
            curva(suave([(.5, 0, .15), (.82, 0, .38), (.86, 0, .72), (.62, 0, .98), (.40, 0, .86), (.44, 0, .66), (.58, 0, .70)], 9), .085, l); bola(.58, 0, .72, .12, l); bola(-.75, -.32, -.18, .15, l if k_ else ro)
        k_ = k0 == 'jade'; ro = rojo(); [setattr(o, 'location', o.location+Vector((0, 0, .08))) for o in gira(nuevos(g), .45)]
        curva(suave([(.7, -.6, -.3), (.95, -.9, -.4), (1.0, -1.0, -.7), (1.08, -1.0, -.9)], 9), .04, ro); bola(1.08, -1.0, -.98, .1, l); giro([(0, 0), (.1, -.02), (.13, -.5), (0, -.5)], ro, (1.08, -1.0, -1.05), 24)
    f(); saca(nom)
def p_sello_clase(): sello('jade')
def p_sello_unidad(): sello('oro')
def incienso(h, nom):
    escena(2.6, 4.4, 110, 1.0, 10, .4); b = laton(.24); l = oro()
    giro([(0, -.9), (.5, -.9), (.8, -.62), (.86, -.3), (.74, -.02), (.78, .1), (.9, .14), (.9, .22), (.7, .22), (.66, -.1), (0, -.14)], b); toro(0, 0, -.3, .87, .04, l, (0, 0, 0)); giro([(0, .06), (.68, .08)], liso('#cbb79a', .95))
    corona(3, lambda k: curva([(0, -.55, -.75), (0, -.72, -1.0), (0, -.62, -1.18)], .11, b)); corona(12, lambda k: bola(0, -.86, -.45, .055, l))
    for s in (-1, 1): curva(suave([(s*.84, 0, -.1), (s*1.12, 0, .1), (s*1.1, 0, .45), (s*.88, 0, .5), (s*.86, 0, .2)], 8), .06, b)
    voluta(-.18, -.88, -.18, .15, 1, l, .2); voluta(.2, -.88, -.2, .13, -1, l, .2)
    for x, y, d, a in ((-.28, 0, -.1, -.05), (0, -.1, 0, 0), (.28, .04, -.16, .05)):
        t = h+d; g = nuevos(lambda: (cil(x, y, t/2, .035, t, pintura('#8a2a12', '#b8481e', .8), 'Z', 0), bola(x, y, t+.03, .06, emite('#ff6a1e', 9)), cil(x, y, t-.05, .037, .12, liso('#d8cfc2', .9), 'Z', 0))); gira(g, a, 'Y', (x, y, 0))
    saca(nom)
def p_incienso_corto(): incienso(1.25, 'incienso-corto')
def p_incienso_largo(): incienso(2.75, 'incienso-largo')
def p_tambor():
    # Tambor de pie: el parche mira al frente
    escena(4.6, 4.7, 130, -.12, 5, .3); l = oro(); r = carmin(); m = M('parche'); q = m.ruido(m.pos(), 1.4, 6); parche = m.fin(Base_Color=m.rampa(q, [(.3, '#e2c79a'), (.7, '#fbeed0')]), Roughness=.6)
    pts = [(1.42, -.75), (1.66, -.4), (1.74, 0), (1.66, .4), (1.42, .75)]; giro(pts, r).rotation_euler = (PI/2, 0, 0)
    for y in (-.76,): cil(0, y, 0, 1.42, .06, parche, 'Y', .02); toro(0, y, 0, 1.44, .1, l)
    for k in range(28): a = 2*PI*k/28; bola(1.5*math.cos(a), -.7, 1.5*math.sin(a), .065, l)
    toro(0, -.8, 0, .98, .022, liso('#a01018')); [voluta(.36*math.cos(a), -.82, .36*math.sin(a), .2, 1, liso('#a01018', .4), .16) for a in (PI/2, PI*7/6, -PI/6)]
    for s in (-1, 1):
        caja(s*1.95, 0, -.75, .24, .34, 2.7, r, .05); bola(s*1.95, 0, .72, .17, l); caja(s*1.95, 0, -2.1, .4, 1.5, .24, r, .06); voluta(s*1.95, -.25, -1.75, .2, s, l, .2); cil(s*1.8, 0, 0, .13, .4, l, 'X', .03)
    for z in (-1.92,): caja(0, 0, z, 3.7, .24, .24, r, .05); caja(0, -.14, z, 3.4, .03, .05, l, .01)
    saca('tambor')
def p_placa():
    # 金榜: la placa de la nota, colgada de dos cadenas
    escena(9.4, 6, 110, .35, 3, .4); l = oro(); m = M('pan'); q = m.ruido(m.pos((.3, 1, 1)), .8, 4); pan = m.fin(Base_Color=m.rampa(q, [(.3, '#d68f1e'), (.6, '#f2bd45'), (.8, '#ffdc86')]), Metallic=.35, Roughness=.42, Normal=m.bump(m.ruido(m.pos(), 14, 4), .08, .02))
    caja(0, 0, 0, 8.6, .4, 4.2, carmin(), .14, 6); caja(0, -.1, 0, 8.3, .4, 3.9, l, .1, 5); caja(0, -.18, 0, 7.9, .4, 3.5, carmin(), .06); caja(0, -.24, 0, 7.55, .4, 3.15, pan, .04)
    for sx in (-1, 1):
        for sz in (-1, 1): voluta(sx*3.95, -.36, sz*1.8, .34, -sx, l, .2); voluta(sx*3.35, -.36, sz*1.86, .2, sx, l, .2)
        for k in range(7): toro(sx*3.1, 0, 2.2+.24*k, .12, .035, l, (PI/2, 0, PI/2 if k % 2 else 0))
    bola(0, -.3, 2.1, .3, jade()); [voluta(s*.6, -.3, 2.12, .32, s, l, .2) for s in (-1, 1)]
    for s in (-1, 1): curva([(s*4.3, 0, -1.9), (s*4.3, -.1, -2.3)], .04, rojo()); bola(s*4.3, -.1, -2.3, .11, l)
    saca('placa')
if __name__ == '__main__':
    import traceback
    T = [k[2:] for k in list(globals()) if k.startswith('p_') and k not in vars(P)]
    for p in (T if ARG[1:] in ([], ['todas']) else [a.replace('-', '_') for a in ARG[1:]]):
        try: globals()['p_'+p]()
        except Exception: print('FALLA', p); traceback.print_exc()
