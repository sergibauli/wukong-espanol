# Tesoros del «Viaje al Oeste» para Lecciones y Práctica: cada tipo de ejercicio tiene el suyo, y el objeto hace lo que hace el ejercicio.
# Uso: python scripts/guia-arte/tesoros.py SALIDA pieza [pieza…|todas] [--rapido]   (480 px, de frente)
#      luego: python scripts/guia-arte/publicar.py SALIDA/listo      Taller: scripts/botica-arte/piezas.py (jade, oro, lacas, luces)
import sys, os, math, random, shutil
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'botica-arte'))
sys.argv.append('--grande')
import piezas as P
from piezas import *
R_ = math.radians
LETRA = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'

def letra(t, x, y, z, tam, mat, fondo=.03, rot=(math.pi/2, 0, 0)):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = D.fonts.load(LETRA, check_existing=True); c.size = tam; c.extrude = fondo; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = D.objects.new('t', c); C.collection.objects.link(o); c.materials.append(mat); o.location = (x, y, z); o.rotation_euler = rot
    C.view_layer.update(); O.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o; O.object.convert(target='MESH'); return C.object
def pone(os_, x=0, y=0, z=0):
    for o in os_: o.location += Vector((x, y, z))
    return os_
def bambu_():
    m = M('bambu'); v = m.ruido(m.pos((6, 6, .5)), 2.2, 6, .4)
    return m.fin(Base_Color=m.rampa(v, [(.3, '#c8923f'), (.7, '#efcf86')]), Roughness=.42, Coat_Weight=.3, Normal=m.bump(v, .15, .01))
def morado():
    m = M('morado'); r = m.ruido(m.pos(), 1.5, 6, 1.2)
    return m.fin(Base_Color=m.rampa(r, [(.32, '#4a1458'), (.52, '#8a2a96'), (.74, '#c86ac0')]), Roughness=.14, Coat_Weight=1, Coat_Roughness=.04, Subsurface_Weight=.12)

# 紫金葫芦 · la calabaza que atrapa a quien nombras: las palabras clave se van dentro
def p_calabaza_magica():
    l = oro(); c = morado()
    g = nuevos(lambda: (giro([(0, -1.2), (.45, -1.2), (.86, -.98), (1.02, -.52), (.88, -.06), (.46, .18), (.34, .28), (.44, .42), (.6, .66), (.55, .92), (.32, 1.08), (.2, 1.12)], c),
        toro(0, 0, .26, .4, .075, l, (0, 0, 0)), toro(0, 0, 1.12, .2, .06, l, (0, 0, 0)), giro([(0, 1.06), (.17, 1.1)], emite('#ffd97a', 4)), toro(0, 0, -1.2, .46, .05, l, (0, 0, 0)),
        [voluta(-.2, -1.0, -.5, .34, -1, l, .15), voluta(.26, -.99, -.6, .26, 1, l, .15), voluta(.02, -.6, .72, .15, 1, l, .16)],
        curva(suave([(.38, -.14, .26), (.62, -.3, .1), (.7, -.62, -.25), (.86, -.66, -.62)], 9), .035, rojo()), bola(.88, -.68, -.7, .11, jade()), curva([(.88, -.68, -.76), (.9, -.7, -1.16)], .06, rojo())))
    gira(g, .2, 'Y')
    # el viento de oro que entra por la boca, con tablillas de palabra
    for k, (r, s) in enumerate(((.5, 0), (.72, 2.1), (.6, 4.2))):
        curva([(.24+(.05+r*u)*math.cos(s+3.4*u), (.05+r*u)*math.sin(s+3.4*u)*.5, 1.12+.62*u, 1.2-u) for u in [i/24 for i in range(25)]], .055, l)
    for x, z, a, m, t in ((-.42, 1.62, .4, blanco(), '字'), (.86, 1.56, -.35, rojo(), '词')):
        gira(nuevos(lambda: (caja(x, -.2, z, .46, .1, .46, l, .05), caja(x, -.22, z, .38, .1, .38, m, .04), letra(t, x, -.28, z, .3, liso('#7c1010') if m.name.startswith('jade') else l))), a, 'Y', (x, 0, z))
# 蟠桃 · los melocotones de la inmortalidad: más palabras, más fruta
def p_melocotones():
    l = oro(); giro([(0, -1.2), (.55, -1.2), (.5, -1.1), (.2, -.95), (.18, -.78), (.5, -.68), (1.2, -.5), (1.28, -.42), (1.2, -.42), (0, -.6)], blanco()); toro(0, 0, -.43, 1.25, .035, l, (0, 0, 0)); toro(0, 0, -1.18, .54, .035, l, (0, 0, 0)); toro(0, 0, -.86, .19, .04, l, (0, 0, 0))
    corona(10, lambda k: voluta(0, -.98, -.55, .1, 1 if k % 2 else -1, azul(), .2))
    m = M('piel'); g = m.n('TexGradient', {'Vector': m.pos((1, 1, 1), (0, 0, 0))}); z = m.n('SeparateXYZ', {0: m.pos()}).outputs[2]; f = m.mate('ADD', m.mate('MULTIPLY', z, .42), m.mate('MULTIPLY', m.ruido(m.pos(), 1.6, 4), .55))
    piel = m.fin(Base_Color=m.rampa(f, [(.05, '#ffd98a'), (.3, '#ff8f7a'), (.52, '#dd1f48')]), Roughness=.4, Subsurface_Weight=.05, Coat_Weight=.25)
    pts = [(max(.001, math.sin(math.pi*k/30))*.56*(1 if k > 10 else .82+.018*k), math.cos(math.pi*k/30)*.52+(.2*max(0, 1-k/6)**1.5)) for k in range(31)]; ho = jade('#1d5c22', '#4c9a34', '#a6d46a')
    for x, y, z, a in ((-.6, .1, -.02, .16), (.6, .1, -.02, -.16), (0, .45, 0, 0), (0, -.42, -.02, .05), (-.02, .05, .78, -.08)):
        def fruta():
            o = giro(pts, piel); curva([(.02+.03*math.sin(u*3), -.565*math.sin(math.pi*(.12+u*.6)), .6*math.cos(math.pi*(.12+u*.6))) for u in [i/14 for i in range(15)]], .014, liso('#c22848'))
            for s in (-1, 1): h = bola(s*.36, -.12, -.36, .3, ho, (1, .45, .14)); h.rotation_euler = (.25, s*.35, s*.5)
        gira(pone(nuevos(fruta), x, y, z), a, 'Y', (x, y, z))
# 夜明珠 · la perla que da luz: la idea clave
def p_perla():
    l = oro(); ros = jade('#c8416e', '#ef8fac', '#ffe3ea'); P.peana(-1.28, .8)
    giro([(0, -1.28), (.4, -1.28), (.16, -1.05), (.14, -.9), (.3, -.8), (.5, -.7), (0, -.6)], l)
    def petalo(R, h, w, col, y0):
        vs, fs = [], []; n, a = 12, 8
        for i in range(n+1):
            u = i/n; an = w*math.sin(math.pi*min(1, u*.94+.05))**.75
            for j in range(a+1): t = j/a*2-1; th = an*t; r = R*(.3+.8*u**.8)*(1-.08*t*t); vs.append((r*math.sin(th), -r*math.cos(th), y0+h*u**1.5+.05*t*t))
        for i in range(n):
            for j in range(a): fs.append((i*(a+1)+j, i*(a+1)+j+1, (i+1)*(a+1)+j+1, (i+1)*(a+1)+j))
        me = D.meshes.new('p'); me.from_pydata(vs, [], fs); o = D.objects.new('p', me); C.collection.objects.link(o); me.materials.append(col)
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('s', 'SOLIDIFY').thickness = .045; o.modifiers.new('b', 'SUBSURF').render_levels = 1
    corona(9, lambda k: petalo(1.18, .42, .42, ros, -.78)); gira(nuevos(lambda: corona(8, lambda k: petalo(.92, .72, .44, ros, -.76))), .35)
    p = M('perla'); r = p.ruido(p.pos(), 1.6, 5, 1); c = p.rampa(r, [(.34, '#f7a93a'), (.58, '#ffdf8c'), (.8, '#fff3c4')])
    bola(0, 0, .28, .66, p.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.55, Roughness=.12, Coat_Weight=1)); luz('POINT', (0, -.2, .3), 60, '#ffd98a', .7)
    for k in range(11):
        a = math.pi*(k-5)/11*1.15; r1 = 1.12 if k % 2 else 1.26
        curva([(.84*math.sin(a), 0, .28+.84*math.cos(a), 1), (r1*math.sin(a), 0, .28+r1*math.cos(a), .25)], .045, l)
# 芭蕉扇 · el abanico de hoja de plátano: un soplo y las frases vuelan
def p_abanico_hoja():
    l = oro(); g = jade('#0c5a34', '#2f9a4e', '#a5dc86')
    def hoja():
        n = 60; pts = []
        for i in range(n):
            t = 2*math.pi*i/n; x = 1.02*math.sin(t)*(1-.12*math.cos(t)); z = .38+1.02*math.cos(t)
            if z > 1.3: z += .16*(1-abs(x)/.5) if abs(x) < .5 else 0
            pts.append((x*(1+.02*(i % 2)), z))
        placa_plana(pts, .09, g, 0, .035); curva([(x*1.01, 0, z) for x, z in pts+pts[:1]], .045, l)
        curva([(0, -.07, -.6), (0, -.07, 1.42)], .05, l)
        for s in (1, -1):
            for k in range(6):
                z0 = -.35+.27*k; L = [.62, .86, .92, .86, .7, .42][k]
                curva([(s*L*u, -.065, z0+.42*u**1.4*(.6+.1*k), 1-.55*u) for u in [i/10 for i in range(11)]], .026, l)
        cil(0, 0, -.98, .085, .86, rojo(), 'Z', .02)
        for z in (-.58, -1.38): toro(0, 0, z, .1, .05, l, (0, 0, 0))
        ruyi_(0, -.12, -.52, .8, l); bola(0, -.17, -.44, .1, rojo())
        curva([(0, 0, -1.42), (.07, -.05, -1.56), (.03, 0, -1.75)], .035, rojo())
    gira(nuevos(hoja), -.28, 'Y')
    for k, (x, z, e) in enumerate(((-1.12, -.5, .3), (-1.28, .02, .2), (1.2, -.75, .26))):
        voluta(x, -.3, z, e, 1 if x < 0 else -1, blanco(), .2)
def ruyi_(x, y, z, e, mat):
    for dx, dz, r in ((0, .16, .17), (-.19, 0, .14), (.19, 0, .14)): toro(x+dx*e, y, z+dz*e, r*e, .052*e, mat); bola(x+dx*e, y, z+dz*e, .06*e, mat)
# 凤翅紫金冠 · la corona de Wukong, con sus dos plumas de faisán: el repaso final
def p_corona():
    l = oro(); ro = rojo()
    toro(0, 0, -.72, .78, .11, l, (0, 0, 0)); giro([(.76, -.7), (.8, -.45), (.74, -.2), (.6, .02), (.4, .14), (0, .18)], ro); toro(0, 0, -.44, .81, .04, l, (0, 0, 0))
    corona(10, lambda k: bola(0, -.8, -.58, .07, jade()))
    pts = [(0, .95), (.13, .58), (.34, .62), (.3, .3), (.62, .3), (.5, -.02), (.86, -.08), (.66, -.44), (-.66, -.44), (-.86, -.08), (-.5, -.02), (-.62, .3), (-.3, .3), (-.34, .62), (-.13, .58)]
    placa_plana(pts, .1, l, -.8, .04); placa_plana([(0, .44), (.2, .1), (0, -.26), (-.2, .1)], .16, ro, -.86, .05); bola(0, -.96, .1, .14, emite('#ff5a3a', .5)); toro(0, -.92, .1, .17, .03, l)
    for s in (1, -1): voluta(s*.42, -.88, -.12, .2, s, l, .16)
    # alas de fénix
    for s in (1, -1):
        for k in range(5): curva([(s*(.72+.55*u*(1-.1*k)), -.35, -.5+.1*k+(.62-.1*k)*u**1.6*1.25, 1.15-.95*u) for u in [i/14 for i in range(15)]], .1, l if k % 2 == 0 else ro)
        # plumas de faisán: largas, a franjas
        q = lambda u: (s*(.22+1.15*math.sin(u*2.1)), .1, .3+1.75*math.sin(min(u*1.75, 1.95))-.25*u)
        for k in range(26): a, b = k/26, (k+1)/26; curva([(*q(a), 1-.55*a), (*q(b), 1-.55*b)], .085, (l, ro, liso('#2a0d0a', .5))[k % 3 if k % 6 > 3 else k % 2])
    P.peana(-1.2, .98); caja(0, 0, -1.0, 1.7, 1.2, .3, jade('#0a3f33', '#136b52', '#2f9d74'), .12, 6)
# 签筒 · el bote de varillas de la suerte: sale una, la elegida
def p_varillas():
    l = oro(); b = bambu_(); giro([(0, -1.2), (.66, -1.2), (.7, -1.12), (.62, -1.0), (.6, .1), (.66, .2), (.56, .2), (.54, -.9), (0, -.95)], rojo())
    for z, r in ((-1.1, .7), (-.86, .625), (.0, .615), (.18, .63)): toro(0, 0, z, r, .045, l, (0, 0, 0))
    random.seed(4)
    for k in range(13):
        a = 2*math.pi*k/13; h = random.uniform(-.08, .16)
        g = nuevos(lambda: (caja(0, 0, .1+h, .14, .05, 1.5, b, .02), caja(0, 0, .8+h, .145, .055, .16, rojo(), .02))); gira(g, .3*math.cos(a), 'Y'); pone(g, math.cos(a)*.3, math.sin(a)*.32, 0)
    g = nuevos(lambda: (caja(0, 0, .55, .3, .07, 2, l, .03), caja(0, -.02, 1.2, .22, .07, .56, rojo(), .02), letra('选', 0, -.075, 1.3, .24, liso('#ffe9b0', .3), .012), cil(0, 0, 1.6, .15, .07, l, 'Y', .02))); gira(g, .1, 'Y'); pone(g, 0, -.32, .2)
    caja(0, -.6, -.45, .56, .1, .6, l, .05); caja(0, -.64, -.45, .46, .08, .5, blanco(), .04); letra('签', 0, -.7, -.45, .38, liso('#8c1220'), .012)
# 照妖镜 · el espejo que descubre al demonio: verdadero o falso
def p_espejo_demonio():
    l = oro(); m = M('luna'); x = m.n('SeparateXYZ', {0: m.pos()}).outputs[0]; r = m.ruido(m.pos(), 2.2, 5, 1); f = m.mate('ADD', m.mate('MULTIPLY', x, .5), .5)
    c = m.rampa(f, [(.485, '#1f8f63'), (.515, '#a01226')]); cil(0, 0, .25, 1.0, .14, m.fin(Base_Color=c, Emission_Color=c, Emission_Strength=.35, Roughness=.05, Coat_Weight=1, Metallic=.35))
    toro(0, 0, .25, 1.05, .13, l); toro(0, -.06, .25, .86, .03, l); curva([(0, -.09, 1.1), (.07, -.09, .7), (-.06, -.09, .3), (.07, -.09, -.15), (0, -.09, -.6)], .035, emite('#ffe29a', 2.5))
    corona_y = lambda n, f: [gira(nuevos(f), 2*math.pi*k/n, 'Y', (0, 0, .25)) for k in range(n)]
    corona_y(12, lambda: bola(0, -.13, 1.3, .055, jade())); corona_y(4, lambda: ruyi_(0, -.05, 1.42, .75, l))
    g = blanco(); curva([(-.68, -.13, .28), (-.5, -.13, .04), (-.18, -.13, .55)], .075, g)
    for a in (1, -1): curva([(.43-.2, -.13, .28+a*.2), (.43+.2, -.13, .28-a*.2)], .075, g)
    giro([(0, -1.25), (.62, -1.25), (.55, -1.12), (.2, -1.02), (.16, -.88), (0, -.86)], l); P.peana(-1.26, .82); bola(0, -.12, -.93, .12, rojo())
# 金镶玉 · el jade roto que se remienda con oro: completar el hueco
def p_jade_oro():
    l = oro(); j = jade(); a0, a1 = R_(22), R_(74); H = math.pi/2
    def sector(a, b, r0, r1, g, mat, y=0): n = max(6, int(abs(b-a)*16)); placa_plana([(r1*math.cos(a+(b-a)*i/n), r1*math.sin(a+(b-a)*i/n)) for i in range(n+1)]+[(r0*math.cos(b-(b-a)*i/n), r0*math.sin(b-(b-a)*i/n)) for i in range(n+1)], g, mat, y, .05)
    N_ = 6; paso = (2*math.pi-(a1-a0))/N_
    for k in range(N_): sector(a1+k*paso, a1+(k+1)*paso+.004, .42, 1.12, .3, j)
    for r in (.5, 1.04): curva([(r*math.cos(t), -.17, r*math.sin(t)) for t in [a1+.03+(2*math.pi-(a1-a0)-.06)*i/70 for i in range(71)]], .022, l)
    for k in range(9): t = a1+.3+k*.6; voluta(.78*math.cos(t), -.17, .78*math.sin(t), .11, 1 if k % 2 else -1, jade('#2f9d74', '#7cc9a4', '#d8f3e2'), .22)
    g = nuevos(lambda: (sector(a0+.03, a1-.03, .43, 1.12, .34, l), [voluta(.8*math.cos((a0+a1)/2), -.2, .8*math.sin((a0+a1)/2), .17, 1, l, .2)])); pone(g, .2, -.14, .2)
    for t in (a0, a1): curva([(r*math.cos(t), -.1, r*math.sin(t)) for r in (.43, .77, 1.12)], .04, emite('#ffd460', 3))
    curva(suave([(0, 0, .4), (-.04, -.1, .9), (0, -.02, 1.2), (0, 0, 1.55)], 8), .05, rojo()); toro(0, 0, 1.55, .1, .04, l)
    bola(0, 0, -1.26, .12, l); curva([(0, 0, -1.1), (0, 0, -1.3)], .04, rojo()); giro([(0, -1.3), (.12, -1.34), (.17, -1.85), (0, -1.85)], rojo())
# 竹简 · las tiras de bambú que se atan en orden
def p_bambu():
    l = oro(); b = bambu_(); xs = [-1.15+.33*k for k in range(8)]; dz = [0, 0, 0, 0, .34, -.05, 0, 0]
    for k, (x, d) in enumerate(zip(xs, dz)):
        def tira():
            caja(x, 0, d, .29, .1, 1.95, b, .035); ti = liso('#4a1410', .7)
            for q in range(4): curva([(x-.07+.03*((q+k) % 3), -.06, d+.52-.28*q), (x+.08-.03*((q*k) % 2), -.06, d+.5-.28*q+.05*((q+k) % 2))], .022, ti)
        g = nuevos(tira); y = .22*math.cos((k-3.5)/3.5*1.4)-.2; pone(g, 0, -y if k != 4 else -y-.3, 0); gira(g, (k-3.5)*.05, 'Z', (x, -y, 0))
    for z in (.72, -.72): curva([(-1.4+2.7*i/40, -(.22*math.cos((-1.4+2.7*i/40)/1.35*1.35)-.2)-.09, z+.02*math.sin(i*1.3)) for i in range(41)], .035, rojo())
    curva(suave([(1.3, -.1, .72), (1.5, -.3, .5), (1.42, -.4, .1), (1.52, -.4, -.25)], 8), .035, rojo()); bola(1.52, -.4, -.3, .09, jade()); curva([(1.52, -.4, -.38), (1.52, -.4, -.7)], .06, rojo())
    x = xs[4]; bola(x, -.42, 1.18, .12, l); [curva([(x+.2*math.cos(a), -.42, 1.18+.2*math.sin(a), 1), (x+.36*math.cos(a), -.42, 1.18+.36*math.sin(a), .3)], .03, l) for a in [math.pi*k/4 for k in range(5)]]
# 通关文牒 · el salvoconducto de los reinos: la misma palabra en dos escrituras
def p_pasaporte():
    l = oro(); p = papel(); ti = liso('#2a0d10', .7)
    pts = [(-1.2+2.4*i/40, .12*math.sin(i/40*2*math.pi)) for i in range(41)]
    vs = [(x, y, z) for z in (-.78, .78) for x, y in pts]; me = D.meshes.new('h'); me.from_pydata(vs, [], [(i, i+1, 42+i, 41+i) for i in range(40)]); o = D.objects.new('h', me); C.collection.objects.link(o); me.materials.append(p); o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    for z in (-.8, .8): curva([(x, y-.03, z) for x, y in pts], .05, rojo())
    for z in (-.68, .68): curva([(x, y-.05, z) for x, y in pts], .014, l)
    for s in (-1, 1):
        cil(s*1.24, 0, 0, .15, 1.9, rojo(), 'Z', .02)
        for z in (-1, 1): cil(s*1.24, 0, z*1.0, .2, .14, l, 'Z', .03); bola(s*1.24, 0, z*1.13, .12, l)
    letra('A', -.62, .03, .14, .82, liso('#8c1220', .4), .04); letra('文', .6, -.2, .14, .74, liso('#0f5a40', .4), .04)
    for z in (-.36, -.52): curva([(-.95, .0, z), (-.62, .05, z), (-.3, .05, z)], .024, ti); curva([(.3, -.17, z), (.6, -.19, z), (.92, -.15, z)], .024, ti)
    for s in (1, -1): curva([(s*.2*-1, -.2, .1+s*.13), (s*.2, -.2, .1+s*.13)], .035, l); curva([(s*.1, -.2, .1+s*.13+.09), (s*.22, -.2, .1+s*.13), (s*.1, -.2, .1+s*.13-.09)], .035, l)
    g = nuevos(lambda: (caja(0, 0, .12, .4, .4, .3, rojo(), .03), caja(0, 0, .3, .46, .46, .1, l, .03), P.bola(0, 0, .5, .19, jade()))); gira(g, .3, 'Z'); pone(g, .1, -.55, -1.12)
# 乾坤圈 · dos aros que encajan, uno de oro y otro de jade, atados con un nudo rojo
def p_aros():
    l = oro(); j = jade()
    a = toro(-.42, 0, .1, .8, .15, l, (math.pi/2, .0, .35)); b = toro(.42, 0, .1, .8, .15, j, (math.pi/2, 0, -.45))
    for o, x, r, mt in ((a, -.42, .35, rojo()), (b, .42, -.45, l)):
        for k in range(8):
            t = 2*math.pi*k/8+.2; q = Matrix.Translation((x, 0, .1)) @ Matrix.Rotation(r, 4, 'Z')
            w = q @ Vector((.8*math.cos(t), 0, .8*math.sin(t))); tr = toro(*w, .155, .035, mt, (0, 0, 0)); tr.rotation_euler = (Matrix.Rotation(r, 4, 'Z') @ Matrix.Rotation(-t, 4, 'Y')).to_euler()
    ro = rojo()
    for s in (1, -1):
        curva(suave([(0, -.32, -.62), (s*.34, -.34, -.42), (s*.42, -.34, -.68), (s*.2, -.34, -.82), (0, -.32, -.66)], 8), .05, ro)
        curva([(s*.05, -.34, -.75), (s*.14, -.34, -1.05), (s*.12, -.34, -1.2)], .035, ro); giro([(0, 0), (.08, -.03), (.12, -.4), (0, -.4)], ro, (s*.12, -.34, -1.2), 24); toro(s*.12, -.34, -1.2, .08, .03, l, (0, 0, 0))
    bola(0, -.4, -.66, .14, l)

NOMBRES = {'calabaza_magica': 'calabaza', 'melocotones': 'melocotones', 'perla': 'perla', 'abanico_hoja': 'abanico', 'corona': 'corona', 'varillas': 'varillas', 'espejo_demonio': 'espejo', 'jade_oro': 'jade', 'bambu': 'bambu', 'pasaporte': 'pasaporte', 'aros': 'aros'}
for k in NOMBRES: setattr(P, 'p_'+k, globals()['p_'+k])
if __name__ == '__main__':
    import traceback
    al = {v: k for k, v in NOMBRES.items()}; L = f'{ARG[0]}/listo'; os.makedirs(L, exist_ok=True)
    for p in (NOMBRES.values() if ARG[1:] in ([], ['todas']) else ARG[1:]):
        try: P.rodar(al[p]); shutil.move(f'{ARG[0]}/{al[p]}/g.png', f'{L}/tesoro-{p}.png')
        except Exception: print('FALLA', p); traceback.print_exc()
