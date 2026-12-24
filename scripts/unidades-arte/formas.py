# Formas que se repiten entre tesoros.
from base import *
from acabado import pespunte, acaba, contra, hornea
import subprocess
LETRA = [None]
def letra():
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/fuentes/source-serif-4.woff2')
    for r in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', f):
        try: return D.fonts.load(r, check_existing=True)
        except Exception: pass
def texto(t, x, y, z, alto, mat, hondo=.05, bis=.012, ancho=None):
    # letras en relieve, de cara a quien mira; alto = cuerpo; ancho = máximo que puede ocupar
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = letra(); c.size = alto; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = hondo; c.bevel_depth = bis; c.bevel_resolution = 2; o = D.objects.new('t', c); C.collection.objects.link(o); c.materials.append(mat); C.view_layer.update()
    if ancho and o.dimensions.x > ancho: c.size *= ancho/o.dimensions.x
    o.rotation_euler = (math.pi/2, 0, 0); o.location = (x, y, z); return o
def rr(w, h, r, x=0, z=0, n=8):
    # rectángulo de esquinas redondas
    q = []
    for cx, cz, a in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 1), (-w/2+r, -h/2+r, 2), (w/2-r, -h/2+r, 3)): q += [(x+cx+r*math.cos(math.pi/2*(a+i/n)), z+cz+r*math.sin(math.pi/2*(a+i/n))) for i in range(n+1)]
    return q
def rr3(w, h, r, x, z, y): p = rr(w, h, r, x, z); return [(a, y, b) for a, b in p+p[:1]]
def arco(x, z, r, a0, a1, n=24, rz=None): return [(x+r*math.cos(a0+(a1-a0)*i/n), z+(rz or r)*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
def borde(pts, y, r, mat): return curva([(x, y, z) for x, z in list(pts)+[pts[0], pts[1]]], r, mat)
def cinta(pts, ancho, mat, eje=(0, 1, 0), grueso=.025):
    # banda de seda: sigue los puntos y se extiende a lo largo de «eje»
    e = Vector(eje).normalized()*ancho/2; vs = []
    for p in pts: vs += [tuple(Vector(p[:3])-e), tuple(Vector(p[:3])+e)]
    o = malla('cinta', vs, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(pts)-1)], mat); o.modifiers.new('s', 'SOLIDIFY').thickness = grueso; return o
def fundido(lista, mat, vox=.035, vueltas=10):
    # une bolas y huesos en un solo cuerpo liso (manos, bustos)
    o = bolas(lista, mat); o.modifiers.clear(); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; s = o.modifiers.new('l', 'SMOOTH'); s.factor = .6; s.iterations = vueltas; return o
def hueso(a, b, r0, r1, n=14, sc=(1, 1, 1)): a, b = Vector(a), Vector(b); return [(*(a.lerp(b, i/n)), r0+(r1-r0)*i/n, sc) for i in range(n+1)]
def mueve(os_, x=0, y=0, z=0):
    for o in os_: o.location += Vector((x, y, z))
    return os_
def seda(h='#c8141c'):
    m = M('seda'); r = m.ruido(m.pos((1, 1, 1)), 60, 2); return m.fin(Base_Color=srgb(viva(h)), Roughness=.42, Sheen_Weight=.25, Sheen_Roughness=.35, Normal=m.bump(r, .08, .01))
def viva(h, s=1.35, v=.86):
    import colorsys; h = h.lstrip('#'); r, g, b = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]; H, S, V = colorsys.rgb_to_hsv(r, g, b); return '#%02x%02x%02x' % tuple(round(255*c) for c in colorsys.hsv_to_rgb(H, min(1, S*s), V*v))
def hilo(h='#f3d38a'): return M('hilo').fin(Base_Color=srgb(h), Roughness=.6)
def esmalte(h, rug=.12): return M('esmalte').fin(Base_Color=srgb(viva(h)), Roughness=rug, Coat_Weight=1, Coat_Roughness=.04)
def oro_vivo():
    # oro de las letras: brilla un poco por sí solo para que se lea en pequeño
    m = M('orov'); return m.fin(Base_Color=srgb('#ffcf5a'), Metallic=.75, Roughness=.28, Emission_Color=srgb('#ffb52e'), Emission_Strength=.38)
def bronce(): return laton(.2, False)
def cristal(h='#0d2a44'): return M('cristal').fin(Base_Color=srgb(h), Roughness=.04, Coat_Weight=1, Metallic=.3)
def agua_(h='#8fd8ee'): return M('agua').fin(Base_Color=srgb(h), Roughness=.05, Transmission_Weight=.55, IOR=1.2, Emission_Color=srgb(h), Emission_Strength=.18, Coat_Weight=1)
def papel_(h='#fbf3df'): return M('papel').fin(Base_Color=srgb(h), Roughness=.75)
def tinta(): return liso('#241812', .5)
def basa(z, r, l): pass  # sin peana: el tesoro viaja en una nube que pone la app
def esfera_reloj(x, y, z, r, l, h=10, m=9, agujas='#14365e'):
    cil(x, y+.02, z, r, .06, esmalte('#fbf6e8')); ag = liso(agujas, .2, Coat_Weight=1)
    for k in range(12):
        a = math.pi/6*k; o = caja(x+math.sin(a)*r*.82, y-.03, z+math.cos(a)*r*.82, r*(.07 if k % 3 else .11), .03, r*(.16 if k % 3 else .24), l, .005); o.rotation_euler = (0, a, 0)
    for a, w, c in ((2*math.pi*(h+m/60)/12, .09, .52), (2*math.pi*m/60, .06, .74)):
        g = nuevos(lambda: placa_plana([(-w*r, -.12*r), (w*r, -.12*r), (w*r*.9, c*r*.7), (0, c*r), (-w*r*.9, c*r*.7)], .03, ag, 0, .004)); gira(g, a, 'Y'); mueve(g, x, y-.06, z)
    cil(x, y-.08, z, r*.08, .05, l)
def rueda(x, y, z, r, ancho, l, goma=None): cil(x, y, z, r, ancho, goma or liso('#17151a', .55), bis=.05); cil(x, y-ancho*.5, z, r*.58, .05, l, bis=.02); bola(x, y-ancho*.55, z, r*.2, l, (1, .6, 1))
def cara(x, y, z, r, pelo='#241812', e=.55):
    # cara grande y sencilla: pelo, ojos, mofletes y sonrisa
    pi = papel_('#efbd8c'); bola(x, y, z, r, pi, (1, e, 1.1)); bola(x, y+r*.22, z+r*.28, r*1.10, liso(pelo, .35), (1.02, e*1.0, 1.0)); f = y-r*e
    [bola(x+k*r*.36, f+.02*r, z-r*.02, r*.11, tinta(), (1, .5, 1.3)) for k in (1, -1)]; [bola(x+k*r*.56, f+.12*r, z-r*.32, r*.15, liso('#e0705a', .6), (1, .3, .7)) for k in (1, -1)]; curva([(x+r*.30*math.sin(a), f+.03*r, z-r*.30-r*.20*math.cos(a)) for a in [-1.1+2.2*i/12 for i in range(13)]], r*.05, liso('#a02c20', .4))
