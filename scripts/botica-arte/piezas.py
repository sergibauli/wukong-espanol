# Tesoros de los temas del diccionario: figuritas de jade, oro y porcelana que giran al abrir una palabra.
# Uso: python3 scripts/botica-arte/piezas.py SALIDA pieza [pieza…] [--rapido]   («todas» = la lista entera)
# Saca SALIDA/NOMBRE/00.png… (36 giros de 10°); publicar-piezas.py los monta en public/theme/botica/piezas/.
import sys, os, math, random
ARG = [a for a in sys.argv[1:] if not a.startswith('--')]; RAPIDO = '--rapido' in sys.argv; GRANDE = '--grande' in sys.argv  # --grande: solo la vista de frente, a 480 px, para el salón
sys.argv = [sys.argv[0], ARG[0]]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from botica import *
from mathutils import Matrix

def jade(a='#0f6b4c', b='#2f9d74', c='#a7dcc0'):
    m = M('jade'); r = m.ruido(m.pos(), 1.3, 6, 1.4)
    return m.fin(Base_Color=m.rampa(r, [(.32, a), (.52, b), (.74, c)]), Roughness=.16, Subsurface_Weight=.25, Subsurface_Scale=.25, Coat_Weight=1, Coat_Roughness=.04)
def blanco(): return jade('#cfd8c8', '#e6ebdc', '#f8f8ee')
def rojo(): return laca('A2')
def azul(): return ceramica('#1d4a94', '#5b86cc', '#eef2f8')
def oro():
    m = M('oro'); r = m.ruido(m.pos(), 2.4, 6)
    return m.fin(Base_Color=m.rampa(r, [(.3, '#c07f22'), (.52, '#f2b942'), (.72, '#ffe093')]), Metallic=1, Roughness=m.rampa(r, [(.3, .3), (.7, .17)]))
def nuevos(f):
    n0 = set(D.objects); f(); return [o for o in D.objects if o not in n0]
def gira(os_, ang, eje='Z', c=(0, 0, 0)):
    R = Matrix.Translation(c) @ Matrix.Rotation(ang, 4, eje) @ Matrix.Translation([-x for x in c]); C.view_layer.update()
    for o in os_: o.matrix_world = R @ o.matrix_world
    return os_
def corona(n, f):
    for k in range(n): gira(nuevos(lambda: f(k)), 2*math.pi*k/n)
def placa_plana(pts, grueso, mat, y=0, bis=.03):
    # silueta (x, z) con canto
    n = len(pts); vs = [(x, y-grueso/2, z) for x, z in pts]+[(x, y+grueso/2, z) for x, z in pts]
    fs = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    me = D.meshes.new('p'); me.from_pydata(vs, [], fs); o = D.objects.new('p', me); C.collection.objects.link(o); me.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = .6
    for p in me.polygons: p.use_smooth = True
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; return o
def peana(z=-1.25, r=.95):
    giro([(0, z-.16), (r, z-.16), (r, z-.1), (r*.86, z-.05), (r*.84, z), (0, z)], ebano()); toro(0, 0, z-.09, r*.97, .022, oro(), (0, 0, 0))
def tejado(w, z, h, mat, l, vuelo=.34):
    # tejado de cuatro aguas con aleros curvos
    n = 24; vs, fs = [], []; niv = 9
    for j in range(niv+1):
        u = j/niv; e = w*(1-u)**1.0+.02
        for k in range(4*n):
            q, t = divmod(k, n); t = t/n*2-1; a, b = [(t, -1), (1, t), (-t, 1), (-1, -t)][q]
            esq = abs(t)**4*(1-u)**3; vs.append((a*e*(1+.10*esq), b*e*(1+.10*esq), z+h*(u**1.7)+vuelo*.55*esq))
    m = 4*n
    for j in range(niv):
        for k in range(m): fs.append((j*m+k, j*m+(k+1) % m, (j+1)*m+(k+1) % m, (j+1)*m+k))
    me = D.meshes.new('t'); me.from_pydata(vs, [], fs); o = D.objects.new('t', me); C.collection.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    curva([(*vs[k % m][:2], vs[k % m][2]+.01) for k in range(m+1)], .03, l)
    for q in range(4): curva([(vs[j*m+q*n][0], vs[j*m+q*n][1], vs[j*m+q*n][2]+.03) for j in range(niv+1)], .032, l)

def p_abaco():
    l, e = oro(), ebano()
    for z in (.95, .42, -.95): caja(0, 0, z, 2.5, .22, .14, e, .03)
    for x in (1.2, -1.2): caja(x, 0, 0, .14, .24, 2.05, e, .03)
    for x in (1.2, -1.2):
        for z in (.95, -.95): caja(x, 0, z, .24, .28, .24, l, .04)
    for i in range(6):
        x = -.92+i*.37; cil(x, 0, 0, .02, 1.9, l, 'Z', 0); ab = (i*3+1) % 5; mt = jade() if i % 2 else rojo()
        for z in [.80 if i % 3 else .55]+[-.85+.17*k for k in range(ab)]+[.30-.17*k for k in range(5-ab)]: bola(x, 0, z, .17, mt, (1, 1, .48))
def p_casa():
    peana(-1.15, 1.1); l = oro(); caja(0, 0, -.72, 1.35, 1.35, .82, blanco(), .03); caja(0, 0, -1.1, 1.75, 1.75, .12, ebano(), .03)
    for a in (1, -1):
        for b in (1, -1): cil(a*.74, b*.74, -.7, .075, .86, rojo(), 'Z')
    lu = emite('#ffb84d', 1.6)
    corona(4, lambda k: (caja(0, -.69, -.76, .5, .03, .66, lu, 0), [caja(x, -.71, -.76, .03, .03, .66, l, 0) for x in (-.25, -.08, .08, .25)], [caja(0, -.71, z, .5, .03, .03, l, 0) for z in (-.45, -.62, -.8)]))
    tejado(1.32, -.28, .62, jade(), l); caja(0, 0, .42, .62, .62, .3, rojo(), .02); tejado(.72, .58, .52, jade(), l, .26); giro([(0, 1.05), (.1, 1.08), (.13, 1.18), (.05, 1.28), (.07, 1.33), (0, 1.45)], l)
def p_tetera():
    a, l = azul(), oro()
    giro([(0, -1), (.6, -1), (.66, -.93), (1.0, -.55), (1.12, -.1), (.98, .35), (.6, .6), (.55, .64), (0, .64)], a); giro([(0, .62), (.56, .62), (.58, .68), (.42, .8), (.13, .86), (.09, .93), (.17, 1.02), (.12, 1.12), (0, 1.14)], a)
    toro(0, 0, .63, .57, .035, l, (0, 0, 0)); toro(0, 0, -.97, .62, .035, l, (0, 0, 0)); toro(0, 0, -.1, 1.11, .02, l, (0, 0, 0))
    curva([(.95+.75*u, 0, -.4+1.05*u**1.5, 1.5-u*.8) for u in [i/20 for i in range(21)]], .15, a); toro(1.69, 0, .63, .1, .025, l, (0, .5, 0))
    curva([(-.92-.62*math.sin(math.pi*u), 0, .28-.85*u) for u in [i/30 for i in range(31)]], .09, a)
def p_corazon():
    pts = [(1.18*math.sin(t)**3, .075*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))+.12) for t in [2*math.pi*i/90 for i in range(90)]]
    vs, fs = [], []; K = 14
    for s in (1, -1):
        for j in range(K+1):
            q = math.cos(j/K*math.pi/2); y = -s*.52*math.sin(j/K*math.pi/2)
            vs += [(x*q, y, z*q+.12*(1-q)) for x, z in pts]
    n = len(pts)
    for s in (0, 1):
        for j in range(K):
            for i in range(n): a = (s*(K+1)+j)*n; f = (a+i, a+(i+1) % n, a+n+(i+1) % n, a+n+i); fs.append(f if s else f[::-1])
    me = D.meshes.new('c'); me.from_pydata(vs, [], fs); o = D.objects.new('c', me); C.collection.objects.link(o); me.materials.append(rojo())
    for p in me.polygons: p.use_smooth = True
    l = oro(); curva([(x*1.02, 0, z*1.02) for x, z in pts+pts[:1]], .06, l)
    for y in (-.56, .56): voluta(-.34, y, .38, .3, -1, l, .15); voluta(.34, y, .38, .3, 1, l, .15); bola(0, y*.98, -.28, .13, jade())
def p_calabaza():
    l = oro(); giro([(0, -1.25), (.45, -1.25), (.85, -1.0), (1.0, -.55), (.86, -.1), (.45, .14), (.34, .24), (.44, .38), (.6, .62), (.56, .9), (.3, 1.1), (.13, 1.18), (.1, 1.3), (0, 1.3)], jade())
    toro(0, 0, .22, .38, .06, rojo(), (0, 0, 0)); toro(0, 0, 1.2, .13, .04, l, (0, 0, 0)); giro([(0, 1.28), (.1, 1.28), (.12, 1.36), (.05, 1.45), (0, 1.46)], rojo())
    curva([(.4+.08*math.sin(u*5), -.1-.12*u, .2-u*.95) for u in [i/20 for i in range(21)]], .025, rojo()); bola(.36, -.24, -.8, .1, l)
    corona(3, lambda k: (voluta(-.13, -1.0, -.5, .28, -1, l, .15), voluta(.26, -.96, -.62, .2, 1, l, .15)))
def p_pagoda():
    peana(-1.28, .95); l = oro()
    for q in range(4):
        w = .62-q*.11; z = -1.2+q*.58; caja(0, 0, z+.18, w*1.5, w*1.5, .4, rojo(), .02)
        corona(4, lambda k, w=w, z=z: [caja(x*w, -w*.76, z+.16, w*.3, .03, .24, emite('#ffbe55', 1.7), 0) for x in (-.42, 0, .42)]); tejado(w*1.42, z+.37, .24, jade(), l, .2)
    giro([(0, 1.05), (.1, 1.08), (.06, 1.16), (.11, 1.22), (.05, 1.3), (.08, 1.36), (0, 1.6)], l)
def p_abanico():
    l = oro(); n = 17
    for i in range(n):
        a = math.radians(-68+136*i/(n-1)); s = nuevos(lambda: (placa_plana([(-.045, -1.0), (.045, -1.0), (.17, 1.2), (-.17, 1.2)], .03, rojo() if i % 2 else blanco(), (i-n/2)*.013, .008), caja(0, (i-n/2)*.013-.02, .72, .2, .02, .05, l, 0), caja(0, (i-n/2)*.013-.02, 1.1, .29, .02, .05, l, 0)))
        gira(s, a, 'Y', (0, 0, -.95))
    cil(0, 0, -.95, .09, .4, l); bola(0, 0, -1.2, .1, jade()); curva([(0, 0, -1.0), (0, 0, -1.55)], .05, rojo())
def p_globo():
    l = oro(); o = bola(0, 0, .15, .92, azul()); random.seed(5); m = M('mapa'); r = m.ruido(m.pos((1, 1, 1), (2, 5, 1)), 1.5, 7, .4)
    o.data.materials[0] = m.fin(Base_Color=m.rampa(r, [(.5, '#14467e'), (.515, '#e0ab45'), (.53, '#3c9168'), (.7, '#9fce9a')]), Roughness=.2, Coat_Weight=1, Coat_Roughness=.05)
    s = nuevos(lambda: (toro(0, 0, .15, 1.1, .05, l), cil(0, 0, .15, .03, 2.3, l, 'Z', 0))); gira(s, .41, 'Y', (0, 0, .15)); toro(0, 0, .15, .94, .018, l, (0, 0, 0))
    giro([(.0, -1.42), (.62, -1.42), (.64, -1.34), (.3, -1.24), (.12, -1.1), (.1, -.95), (0, -.95)], ebano()); toro(0, 0, -1.38, .62, .03, l, (0, 0, 0))
def p_junco():
    l, e = oro(), ebano(); vs, fs = [], []; n, a = 28, 9
    for i in range(n+1):
        u = i/n*2-1; w = .42*(1-abs(u)**3.2)+.05; alt = -.72+.42*abs(u)**2.6
        for j in range(a+1): t = math.pi*j/a; vs.append((u*1.3, w*math.cos(t), alt-math.sin(t)*.46*(1-.5*abs(u)**3)))
    for i in range(n):
        for j in range(a): p = i*(a+1)+j; fs.append((p, p+1, p+a+2, p+a+1))
    me = D.meshes.new('b'); me.from_pydata(vs, [], fs); o = D.objects.new('b', me); C.collection.objects.link(o); me.materials.append(rojo())
    for p in me.polygons: p.use_smooth = True
    o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    for s in (0, a): curva([vs[i*(a+1)+s] for i in range(n+1)], .04, l)
    caja(0, 0, -.76, 2.0, .7, .05, madera(2, 3), 0); caja(-.75, 0, -.55, .5, .5, .36, e, .03); caja(-.75, 0, -.35, .66, .64, .05, l, .02)
    for x, h, w in ((.05, 1.95, .98), (.85, 1.35, .62)):
        cil(x, 0, -.75+h/2, .04, h, e, 'Z', 0); k = 6
        for i in range(k):
            z0 = -.52+(h-.45)*i/k; z1 = -.52+(h-.45)*(i+1)/k; an = w*(1-.35*(i/k)**2)
            placa_plana([(x-an*.62, z0+.02), (x+an*.38, z0+.02), (x+an*.38*.97, z1), (x-an*.62*.97, z1+.05)], .03, blanco() if i % 2 else liso('#f1d9a3', .7), -.07, .005); caja(x-an*.12, -.09, z0, an, .05, .035, l, 0)
    placa_plana([(.05, 1.18), (.5, 1.1), (.05, 1.0)], .02, rojo(), 0, .003)
    for r in (1.45, 1.05): toro(0, 0, -1.2, r*.8, .05, jade(), (0, 0, 0))
def p_sol():
    l = oro(); bola(.18, .12, .3, .68, oro()); corona_ = [gira(nuevos(lambda: placa_plana([(-.12, .78), (.12, .78), (.02, 1.15 if k % 2 else 1.0)], .09, l, 0, .02)), k*math.pi/7, 'Y') for k in range(14)]
    for s in corona_:
        for o in s: o.location += Vector((.18, .12, .3))
    b = blanco(); bolas([(x, -.42, z, r, (1, .8, 1)) for x, z, r in ((-.75, -.72, .36), (-.35, -.5, .5), (.2, -.6, .44), (.66, -.76, .32), (-.05, -.82, .42), (-.95, -.9, .22), (.95, -.9, .2))], b)
    for x, s in ((-.45, -1), (.3, 1)): voluta(x, -.86, -.6, .22, s, l, .14)
    for x in (-.5, 0, .5): giro([(0, -1.5), (.07, -1.45), (.085, -1.38), (.03, -1.24), (0, -1.18)], jade('#1b5fa8', '#4b95d6', '#cfe8fa'), (x, -.42, 0), 24)
def p_carpa():
    l = oro(); mj = M('koi'); r = mj.ruido(mj.pos((1, 1, 1), (4, 2, 1)), 1.7, 3, .5); mj = mj.fin(Base_Color=mj.rampa(r, [(.46, '#fbf4e4'), (.5, '#e2421c'), (.7, '#c32a12')]), Roughness=.15, Coat_Weight=1, Subsurface_Weight=.15)
    eje = lambda u: Vector((1.15*math.cos(3.7*u+.15), .55*math.sin(3.7*u+.15)-.15, -.95+1.75*u)); vs, fs = [], []; n, a = 40, 20
    for i in range(n+1):
        u = i/n; p = eje(u); t = (eje(min(1, u+.01))-eje(max(0, u-.01))).normalized(); s = t.cross(Vector((0, 0, 1))).normalized(); q = s.cross(t); R = .44*(math.sin(math.pi*min(1, (1-u)*1.06+.03))**.62)*(1-.52*(1-u)**1.7)+.02
        vs += [tuple(p+s*R*.78*math.cos(2*math.pi*k/a)+q*R*math.sin(2*math.pi*k/a)) for k in range(a)]
    for i in range(n):
        for k in range(a): fs.append((i*a+k, i*a+(k+1) % a, (i+1)*a+(k+1) % a, (i+1)*a+k))
    me = D.meshes.new('k'); me.from_pydata(vs, [], fs); o = D.objects.new('k', me); C.collection.objects.link(o); me.materials.append(mj)
    for p in me.polygons: p.use_smooth = True
    def aleta(u, lado, largo, alto):
        p = eje(u); t = (eje(u+.01)-eje(u-.01)).normalized(); s = t.cross(Vector((0, 0, 1))).normalized(); q = s.cross(t); d = s*lado[0]+q*lado[1]
        for k in range(7): v = d*alto*(1-.1*k)-t*largo*(k/6.); curva([tuple(p-t*.09*k+d*.2), tuple(p-t*.09*k+d*.2+v*.6), tuple(p-t*.09*k+d*.2+v)], .05, l)
    aleta(.62, (0, 1), .4, .42); aleta(.72, (1, -.4), .5, .36); aleta(.72, (-1, -.4), .5, .36)
    p0 = eje(0); t0 = (eje(.02)-eje(0)).normalized()
    # cola de velo: dos lóbulos que se abren hacia el lado, de cara a quien mira
    for k in range(-9, 10):
        u = k/9; L = .62+.5*abs(u)**1.3; d = Vector((.95-.15*abs(u), -.22, .12+1.05*u)).normalized(); w = Vector((0, .05*math.sin(k*1.9), -.10*L))
        curva(suave([(*(p0+t0*.06), ), tuple(p0+d*L*.35), tuple(p0+d*L*.7+w*.4), tuple(p0+d*L+w)], 6), .062*(1-.25*abs(u)), mj if k % 3 else l)
    h = eje(.93); t = (eje(.95)-eje(.91)).normalized(); s = t.cross(Vector((0, 0, 1))).normalized()
    for z in (1, -1): q = h+s*.26*z+Vector((0, 0, .1)); bola(*q, .085, l); bola(*(q+s*.05*z), .055, liso('#0b0a10', .05))
    for r in (1.2, .8): toro(0, 0, -1.28, r, .06, jade('#14467e', '#3f7fc0', '#d5e6f5'), (0, 0, 0))
def p_libro():
    l = oro(); pa = papel(); t = azul()
    for s in (1, -1):
        g = nuevos(lambda: (caja(s*.62, 0, -.02, 1.22, .12, 1.7, laca('B1'), .03), caja(s*.6, -.14, -.02, 1.12, .2, 1.56, pa, .02), [caja(s*.62, -.25, .55-.2*k, .8, .01, .035, liso('#3a2415', .8), 0) for k in range(6)], [caja(s*1.2, 0, z, .1, .16, .12, l, .02) for z in (.78, -.82)])); gira(g, -s*.32, 'Z')
    curva([(0, -.1, .85), (0, -.16, -.6), (.08, -.22, -1.25)], .05, rojo())
    pi = nuevos(lambda: (cil(0, 0, .35, .06, 1.5, madera(2, 2), 'Z'), giro([(0, -.95), (.04, -.85), (.12, -.62), (.08, -.4), (0, -.4)], liso('#16121a', .4)), toro(0, 0, -.4, .07, .035, l, (0, 0, 0)), bola(0, 0, 1.13, .08, l))); gira(pi, .55, 'Y')
    for o in pi: o.location += Vector((.45, -.55, .3))
def moneda(x, y, z, r, mat):
    n0 = nuevos(lambda: (toro(0, 0, 0, r*.93, r*.09, mat), toro(0, 0, 0, r*.6, r*.03, mat)))
    pts = lambda R, q: [(R*math.cos(2*math.pi*(i+.5)/48), R*math.sin(2*math.pi*(i+.5)/48)) for i in range(48)]
    vs = []; fs = []; me = D.meshes.new('m'); ex = pts(r*.94, 0); c = r*.24; inn = []
    for i in range(48): a = 2*math.pi*(i+.5)/48; k = c/max(abs(math.cos(a)), abs(math.sin(a))); inn.append((k*math.cos(a), k*math.sin(a)))
    for yy in (-r*.05, r*.05): vs += [(a, yy, b) for a, b in ex]+[(a, yy, b) for a, b in inn]
    for i in range(48): j = (i+1) % 48; fs += [(i, j, 48+j, 48+i), (96+i, 144+i, 144+j, 96+j), (48+i, 48+j, 144+j, 144+i)]
    me.from_pydata(vs, [], fs); o = D.objects.new('m', me); C.collection.objects.link(o); me.materials.append(mat); n0.append(o)
    for s in (1, -1):
        for xx, zz in ((0, .42), (0, -.42), (.42, 0), (-.42, 0)): n0.append(caja(xx*r, s*r*.07, zz*r, r*.16, r*.05, r*.2, mat, r*.02))
    for o in n0: o.location += Vector((x, y, z))
    return n0
def p_monedas():
    l = oro(); moneda(0, 0, .42, .85, l); g = moneda(-.55, -.32, -.55, .62, laton(.22)); gira(g, .35, 'Z', (-.55, -.32, -.55)); g = moneda(.62, -.25, -.6, .58, laton(.2)); gira(g, -.5, 'Z', (.62, -.25, -.6))
    curva([(0, 0, 1.5), (.06, -.08, .42), (0, 0, -.4), (0, 0, -1.4)], .06, rojo()); bola(0, 0, 1.38, .13, jade())
def p_colores():
    l = oro(); cs = ['#d6281c', '#f08a1d', '#f4c92f', '#2f9d5a', '#2a6fc4', '#6a3bb0', '#e86a98']; giro([(0, -.28), (1.05, -.28), (1.2, -.18), (1.24, .0), (1.16, .03), (1.08, -.1), (0, -.12)], blanco()); toro(0, 0, .02, 1.2, .03, l, (0, 0, 0))
    for k, c in enumerate(cs):
        a = 2*math.pi*k/7; x, y = .78*math.cos(a), .78*math.sin(a); giro([(0, -.12), (.25, -.12), (.3, 0), (.28, .12), (.24, .02), (0, .0)], blanco(), (x, y, 0), 40); giro([(0, .09), (.18, .08), (.24, .04), (.24, .0)], liso(c, .08, Coat_Weight=1), (x, y, 0), 40)
    b = nuevos(lambda: (cil(0, 0, .75, .06, 1.5, madera(2, 2), 'Z'), giro([(0, -.62), (.03, -.5), (.13, -.25), (.09, 0), (0, 0)], liso('#d6281c', .3)), toro(0, 0, .02, .08, .035, l, (0, 0, 0)), bola(0, 0, 1.52, .08, l))); gira(b, .38, 'Y')
    for o in b: o.location += Vector((-.1, 0, .35))
def p_balon():
    # cuju, la pelota de cuero de la antigua China, con cinta
    phi = (1+5**.5)/2; l = oro(); O.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(0, 0, 0)); o = C.object
    m = o.modifiers.new('b', 'BEVEL'); m.affect = 'VERTICES'; m.offset_type = 'PERCENT'; m.width_pct = 33.3; O.object.modifier_apply(modifier='b'); me = o.data; me.materials.append(rojo()); me.materials.append(blanco())
    for p in me.polygons: p.material_index = 0 if len(p.vertices) == 5 else 1
    b = o.modifiers.new('s', 'SUBSURF'); b.subdivision_type = 'SIMPLE'; b.levels = b.render_levels = 4; c = o.modifiers.new('c', 'CAST'); c.factor = 1; c.radius = 1.0; c.size = 1.0
    for e in me.edges:
        p, q = [me.vertices[i].co.normalized()*1.01 for i in e.vertices]; curva([tuple((p.lerp(q, k/8)).normalized()*1.02) for k in range(9)], .028, l)
    O.object.select_all(action='DESELECT')
def p_campana():
    l = oro(); giro([(1.0, -1.0), (1.02, -.92), (.9, -.7), (.78, -.1), (.7, .4), (.52, .66), (.2, .76), (0, .77)], l); giro([(.94, -1.0), (.7, -.1), (.5, .5), (0, .6)], laton(.4, False))
    for z, r in ((-.95, 1.02), (-.55, .87), (-.12, .8), (.34, .73)): toro(0, 0, z, r, .035, oro(), (0, 0, 0))
    corona(12, lambda k: [bola(0, -r, z, .06, oro()) for z, r in ((.02, .79), (.18, .76))]); corona(6, lambda k: voluta(0, -.9, -.36, .13, 1, oro(), .2))
    toro(0, 0, .95, .22, .07, oro()); curva([(0, 0, 1.1), (0, 0, 1.5)], .05, rojo()); curva([(0, 0, .5), (0, 0, -1.05)], .03, l); bola(0, 0, -1.12, .16, l); curva([(0, 0, -1.2), (0, 0, -1.5)], .07, rojo())
def p_sello():
    j, l = jade(), oro(); caja(0, 0, -.72, 1.35, 1.35, .95, j, .06, 5); caja(0, 0, -1.24, 1.3, 1.3, .1, rojo(), .02); marco = [caja(0, 0, z, 1.4, 1.4, .05, l, .01) for z in (-.3, -1.14)]
    # león guardián encima
    bola(.05, 0, .08, .42, j, (1.25, .85, .9)); bola(-.42, 0, .5, .36, j); bola(-.74, 0, .42, .2, j, (1, 1.1, .8))
    for k in range(11): a = -.4+k*.42; bola(-.3+.1*math.cos(a), .32*math.cos(a), .55+.34*math.sin(a), .13, l)
    for y in (1, -1):
        bola(-.68, y*.17, .6, .07, l); giro([(0, 0), (.08, .02), (.05, .2), (0, .24)], j, (-.36, y*.22, .78), 20); cil(-.4, y*.22, -.08, .13, .5, j, 'Z', .04); bola(-.5, y*.22, -.28, .15, j, (1.3, 1, .7)); bola(.4, y*.3, -.1, .24, j)
    curva(suave([(.5, 0, .15), (.82, 0, .38), (.86, 0, .72), (.62, 0, .98), (.40, 0, .86), (.44, 0, .66), (.58, 0, .70)], 9), .085, l); bola(.58, 0, .72, .12, l); bola(-.75, -.32, -.18, .15, l)
def p_balanza():
    l = oro(); peana(-1.2, .75); giro([(0, -1.2), (.22, -1.2), (.1, -1.0), (.06, -.6), (.11, -.1), (.06, .3), (.05, .95), (.12, 1.05), (0, 1.25)], l); g = nuevos(lambda: (curva([(-1.15, 0, .82), (-.6, 0, .93), (0, 0, .86), (.6, 0, .93), (1.15, 0, .82)], .05, l), bola(1.15, 0, .82, .07, l), bola(-1.15, 0, .82, .07, l), bola(0, -.02, .9, .14, jade()))); gira(g, .09, 'Y', (0, 0, .88))
    for s, z in ((1, .72), (-1, .92)):
        x = s*1.14; giro([(0, z-1.12), (.2, z-1.1), (.42, z-.98), (.46, z-.94), (.38, z-.98), (0, z-1.06)], l, (x*.9, 0, 0), 48)
        for k in range(3): a = k*2.094+.5; curva([(x, 0, z), (x*.9+.42*math.cos(a), .42*math.sin(a), z-.96)], .014, l)
        bola(x*.9, 0, z-.85, .19, jade() if s > 0 else rojo())
def p_esfera():
    l = oro(); bola(0, 0, .2, .3, laton(.1))
    for r, t, y in ((1.12, 0, 0), (1.04, 1.2, .5), (.94, .6, 1.9), (.84, 1.0, 3.4)):
        s = nuevos(lambda: (toro(0, 0, .2, r, .035, l), toro(0, 0, .2, r, .06, l) if r > 1.1 else None, bola(r, 0, .2, .1 if r < 1.1 else .06, jade() if r < 1 else azul()))); gira(s, t, 'X', (0, 0, .2)); gira(s, y, 'Z', (0, 0, .2))
    cil(0, 0, .2, .022, 2.5, l, 'Z', 0); giro([(0, -1.42), (.72, -1.42), (.74, -1.34), (.36, -1.24), (.14, -1.1), (.1, -.92), (0, -.92)], ebano()); toro(0, 0, -1.38, .72, .03, l, (0, 0, 0))
    corona(4, lambda k: curva([(0, -.6, -1.3), (0, -.98, -.95), (0, -.86, -.5)], .05, l))
def p_loto():
    m = M('petalo'); z = m.n('SeparateXYZ', {0: m.n('TexCoord').outputs['Generated']}).outputs[2]; pet = m.fin(Base_Color=m.rampa(z, [(.1, '#fdf1ee'), (.55, '#f5b3c4'), (1, '#dd4f80')]), Roughness=.35, Subsurface_Weight=.4, Subsurface_Scale=.2, Coat_Weight=.5)
    def petalo(r0, alto, abre, an):
        vs, fs = [], []; n, a = 14, 8
        for i in range(n+1):
            u = i/n; w = an*math.sin(math.pi*min(1, u*.93+.05))**.75
            for j in range(a+1): v = j/a*2-1; vs.append((v*w, -(r0+abre*math.sin(u*1.35))-.0+.22*v*v*w*2, -.62+alto*(u**1.15)+.10*v*v))
        for i in range(n):
            for j in range(a): p = i*(a+1)+j; fs.append((p, p+1, p+a+2, p+a+1))
        me = D.meshes.new('l'); me.from_pydata(vs, [], fs); o = D.objects.new('l', me); C.collection.objects.link(o); me.materials.append(pet)
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('s', 'SOLIDIFY').thickness = .025; return [o]
    for n, r0, h, ab, an, f in ((10, .2, .62, 1.05, .36, 0), (9, .16, 1.0, .78, .36, .3), (7, .12, 1.25, .46, .34, .1)):
        for k in range(n): gira(petalo(r0, h, ab, an), 2*math.pi*k/n+f)
    l = oro(); giro([(0, -.6), (.2, -.5), (.32, -.05), (.3, .0), (0, .02)], jade('#7a9a2c', '#a8c044', '#dfe690')); corona(7, lambda k: bola(0, -.19, .03, .05, l)); corona(18, lambda k: curva([(0, -.33, -.3), (0, -.42, .12)], .018, l))
    j = jade('#0c4a34', '#1f7a55', '#5fb58c')
    for x, y, r in ((0, 0, 1.25), (.55, -.5, .6)): giro([(0, -.78), (r*.6, -.8), (r*.95, -.74), (r, -.68), (r*.94, -.78), (0, -.84)], j, (x*.6, y*.5, -.12 if r < 1 else 0))
def p_espejo():
    # espejo de bronce con el taijitu de jade
    l = oro(); cil(0, 0, .1, 1.12, .12, laton(.25, False)); toro(0, 0, .1, 1.12, .08, l); toro(0, 0, .1, .74, .035, l); jn, jb = liso('#101a22', .08, Coat_Weight=1), blanco(); R = .7
    arc = lambda cx, cz, r, a0, a1, n=30: [(cx+r*math.cos(a0+(a1-a0)*i/n), cz+r*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]; H = math.pi/2
    for s, mt in ((1, jb), (-1, jn)):
        pts = arc(0, 0, R, -H, H)+arc(0, R/2, R/2, H, 3*H)[1:]+arc(0, -R/2, R/2, H, -H)[1:-1]; pts = [(s*x, s*z+.1) for x, z in pts]; placa_plana(pts, .2, mt, 0, .02)
        for y in (-.11, .11): cil(0, y, .1+s*R/2, .1, .06, jn if s > 0 else jb)
    for y in (-.08, .08):
        for k in range(8): g = nuevos(lambda: voluta(0, y, 1.03, .1, 1 if k % 2 else -1, l, .2)); gira(g, k*math.pi/4, 'Y', (0, 0, .1))
    peana(-1.28, .7); caja(0, 0, -1.12, .5, .3, .26, l, .04)
def p_molinillo():
    # molinillo de viento de las ferias: los verbos mueven la frase
    l = oro(); cs = [laca('A2'), laca('B1'), laca('A1'), laton(.14), laca('B2'), liso('#ee7f95', .2, Coat_Weight=1)]
    for k in range(6):
        def aspa():
            vs, fs = [], []; n = 12
            for i in range(n+1): u = i/n; vs += [(0+.05*u, -.05, .12+1.0*u), (.62*math.sin(math.pi*u*.62)*1.0, -.05-.42*math.sin(math.pi*u), .06+.92*u)]
            for i in range(n): fs.append((2*i, 2*i+1, 2*i+3, 2*i+2))
            me = D.meshes.new('a'); me.from_pydata(vs, [], fs); o = D.objects.new('a', me); C.collection.objects.link(o); me.materials.append(cs[k])
            for p in me.polygons: p.use_smooth = True
            o.modifiers.new('s', 'SOLIDIFY').thickness = .03
        s = nuevos(aspa); gira(s, k*math.pi/3, 'Y')
        for o in s: o.location += Vector((0, 0, .3))
    cil(0, -.12, .3, .14, .2, l); bola(0, -.24, .3, .1, rojo()); cil(0, .1, -.6, .045, 1.9, madera(2, 2), 'Z', 0); curva([(0, 0, -.75), (.25, -.1, -1.0), (.2, 0, -1.4)], .04, rojo()); curva([(0, 0, -.75), (-.25, -.1, -1.0), (-.2, 0, -1.4)], .04, rojo())
TODAS = [k[2:] for k in list(globals()) if k.startswith('p_')]
N = 36
def rodar(nombre):
    nueva(); random.seed(2); mundo(.95, '#3a3a5e', '#ffe9c4'); luz('AREA', (-3.4, -5, 5), 420, '#fff0d6', 2.4); luz('AREA', (4.5, -3, 1.5), 190, '#a9bfff', 3); luz('AREA', (1, 4, 4), 260, '#ffc777', 2); luz('AREA', (0, -6, -3), 40, '#ffd9a0', 4)
    globals()['p_'+nombre](); C.view_layer.update(); eje = D.objects.new('eje', None); C.collection.objects.link(eje)
    # encuadre: que quepa entera en cualquier giro
    dg = C.evaluated_depsgraph_get(); ps = [o.matrix_world @ Vector(c) for o in C.collection.objects if o.type in ('MESH', 'CURVE') for c in o.evaluated_get(dg).bound_box]
    R = max(math.hypot(p.x, p.y) for p in ps); z0, z1 = min(p.z for p in ps), max(p.z for p in ps); k = min(1.62/R, 1.5/((z1-z0)/2)); eje.scale = (k,)*3; eje.location.z = -k*(z0+z1)/2
    for o in list(C.collection.objects):
        if o.type in ('MESH', 'CURVE') and o.parent is None: o.parent = eje
    s = C.scene; s.cycles.samples = 10 if RAPIDO else 48 if GRANDE else 22; s.render.use_persistent_data = True; s.view_settings.exposure = .55
    orto(3.4, *((480, 480) if GRANDE else (220, 220)), (0, -10, 2.9), (0, 0, -.02)); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; os.makedirs(os.path.join(ARG[0], nombre), exist_ok=True)
    for k in ([0] if GRANDE else [0, 4] if RAPIDO else range(N)):
        eje.rotation_euler = (0, 0, math.radians(-14)+2*math.pi*k/N); s.render.filepath = os.path.join(ARG[0], nombre, 'g.png' if GRANDE else f'{k:02d}.png'); O.render.render(write_still=True)
    print('LISTO', nombre, flush=True)
if __name__ == '__main__':
    import traceback
    for p in (TODAS if ARG[1:] == ['todas'] else ARG[1:]):
        try: rodar(p)
        except Exception: print('FALLA', p); traceback.print_exc()
