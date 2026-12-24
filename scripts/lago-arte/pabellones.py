# Los seis pabellones de la unidad. Cada uno se levanta en el origen, de cara a -Y, sobre su isla de mármol (radio ≈ 1,9; suelo a z = ZI).
# Colores por clave: 'teja:#hex', 'luz:N' (luz de dentro del pabellón N, que se enciende aparte), y materiales fijos (ver lago.py).
from lote import *
ZI = .62
def baranda(L, a, b, hueco=None, paso=.40, h=.27, k='marmol'):
    # balaustrada de mármol entre dos puntos; hueco = (desde, hasta) en tanto por uno
    a, b = Vector(a), Vector(b); l = (b-a).length; n = max(1, round(l/paso)); ang = math.atan2(b.y-a.y, b.x-a.x); z0, z1 = (a.z, b.z) if len(a) > 2 else (ZI, ZI)
    P = [(a.x+(b.x-a.x)*i/n, a.y+(b.y-a.y)*i/n, z0+(z1-z0)*i/n, i/n) for i in range(n+1)]; ok = lambda t: not hueco or t <= hueco[0]+.01 or t >= hueco[1]-.01
    for x, y, z, t in P:
        if ok(t): L.caja(k, x, y, z, .075, .075, h, ang); L.bola(k, x, y, z+h+.045, .05, (1, 1, 1.25), 8)
    for p, q in zip(P, P[1:]):
        if ok(p[3]) and ok(q[3]):
            m = [(p[i]+q[i])/2 for i in range(3)]; w = l/n-.07
            L.tubo(k, [(p[0], p[1], p[2]+h*.82), (q[0], q[1], q[2]+h*.82)], .026, 6); L.caja(k, m[0], m[1], m[2]+.02, w, .035, h*.46, ang)
            for s in (-.25, 0, .25): L.caja(k, m[0]+math.cos(ang)*w*s, m[1]+math.sin(ang)*w*s, m[2]+h*.46, .035, .035, h*.34, ang)
def isla(L, poli, huecos, sem=1, escalera=.9):
    L.prisma('marmol', poli, [(.26, -.6), (.26, .06), (.20, .10), (.10, .13), (.06, .18), (.06, .40), (.12, .45), (.20, .48), (.20, .56), (.14, ZI), (.14, ZI)])
    L.prisma('losa', poli, [(.02, ZI), (.02, ZI+.012)]); n = len(poli)
    for i in range(n):  # tablero de la faja del zócalo
        a, b = Vector(poli[i]), Vector(poli[(i+1) % n]); l = (b-a).length; m = max(1, round(l/.34)); e = (b-a).normalized(); g = Vector((e.y, -e.x)); ang = math.atan2(e.y, e.x)
        for j in range(m): c = a+(b-a)*((j+.5)/m)+g*.065; L.caja('marmol', c.x, c.y, .20, l/m*.72, .03, .17, ang)
    for i in range(n): baranda(L, (*poli[i], ZI), (*poli[(i+1) % n], ZI), huecos.get(i))
    y = min(p[1] for p in poli)
    for j in range(5): L.caja('marmol', 0, y-.14-.13*j, -.3, escalera, .15, .3+ZI-.125*(j+1)+.02)
    for s in (1, -1): L.malla('marmol', [(s*(escalera/2+.05)+dx, y+dy, z) for dx in (-.045, .045) for dy, z in ((-.05, -.3), (-.05, ZI+.08), (-.72, .10), (-.72, -.3))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3)] if s else [], False)
    R = random.Random(sem)  # rocas con musgo al pie
    for k in range(9):
        i = R.randrange(n); a, b = Vector(poli[i]), Vector(poli[(i+1) % n]); t = R.uniform(.08, .92); c = a+(b-a)*t; e = (b-a).normalized(); c += Vector((e.y, -e.x))*.36
        if abs(c.x) < escalera*.75 and c.y < 0: continue
        r = R.uniform(.13, .3); vs, fs, na, nz = [], [], 14, 9
        for j in range(nz):
            for q in range(na): d = Vector((math.sin(math.pi*j/(nz-1))*math.cos(2*math.pi*q/na), math.sin(math.pi*j/(nz-1))*math.sin(2*math.pi*q/na), math.cos(math.pi*j/(nz-1)))); f = r*(1+.55*N.noise(d*1.7+Vector((k*3, sem*5, 0)))); vs.append((c.x+d.x*f*1.25, c.y+d.y*f, d.z*f*.95))
        L.malla('piedra', vs, [(j*na+q, (j+1)*na+q, (j+1)*na+(q+1) % na, j*na+(q+1) % na) for j in range(nz-1) for q in range(na)])
def celosia(L, x, y, z, w, h, ang, luz, dib=0, marco='laca'):
    # ventana o puerta: papel iluminado, marco y enrejado
    c, s = math.cos(ang), math.sin(ang); P = lambda u, v: (x+u*c-v*s, y+u*s+v*c)
    L.caja(luz, *P(0, .02), z, w, .02, h, ang); B = lambda u, zz, a, b, k=marco: L.caja(k, *P(u, -.012), zz, a, .035, b, ang)
    for u in (-1, 1): B(u*(w/2-.018), z, .036, h)
    B(0, z, w, .04); B(0, z+h-.036, w, .036)
    if dib == 0:  # puerta con zócalo de madera
        L.caja(marco, *P(0, 0), z, w, .04, h*.26, ang); L.caja('oro', *P(0, -.022), z+h*.06, w*.6, .02, h*.13, ang); n = max(2, round(w/.10))
        for i in range(1, n): B((i/n-.5)*w, z+h*.26, .013, h*.74)
        for q in (.42, .58, .74, .88): B(0, z+h*q, w, .013)
    elif dib == 1:
        n, m = max(2, round(w/.12)), max(2, round(h/.12))
        for i in range(1, n): B((i/n-.5)*w, z, .014, h)
        for i in range(1, m): B(0, z+h*i/m, w, .014)
    else:
        for q in (.3, .7): B(0, z+h*q, w, .016); B((q-.5)*w, z, .016, h)
def frisos(L, caras_, z, h):
    # viga pintada y ménsulas bajo el alero; caras_ = [(giro, medio ancho, distancia)]
    for a, w, d in caras_:
        c, s = math.cos(a), math.sin(a); P = lambda u, v: (u*c+v*s, u*s-v*c)
        L.caja('viga', *P(0, d), z, 2*w, .09, h*.5, a); L.caja('oro', *P(0, d+.05), z+.004, 2*w, .012, h*.07, a); L.caja('oro', *P(0, d+.05), z+h*.43, 2*w, .012, h*.07, a)
        n = max(2, round(2*w/.3))
        for i in range(n): u = ((i+.5)/n-.5)*2*w; L.caja('oro', *P(u, d+.048), z+h*.16, .11, .014, h*.18, a)
        for i in range(n+1):
            u = (i/n-.5)*2*w
            L.caja('mensula', *P(u, d+.05), z+h*.5, .07, .14, h*.18, a); L.caja('viga', *P(u, d+.09), z+h*.66, .17, .10, h*.16, a); L.caja('mensula', *P(u, d+.13), z+h*.8, .24, .16, h*.16, a)
def columnas(L, ps, z, h, r=.055, k='laca'):
    for x, y in ps: L.cil(k, x, y, z, r, h); L.giro('marmol', x, y, [(r*1.7, z), (r*1.7, z+.03), (r*1.2, z+.07), (r, z+.075)]); L.giro('oro', x, y, [(r*1.08, z+h-.1), (r*1.08, z+h-.04)])
def farol(L, x, y, z, r=.10, k='farol', largo=.12):
    L.caja('madera', x, y, z+r, .008, .008, largo); L.bola(k, x, y, z, r, (1, 1, .86), 16)
    for s in (-1, 1): L.cil('oro', x, y, z+s*r*.8-.012, r*.5, .024, 12)
    L.tubo('laca', [(x, y, z-r*.8, 1), (x, y, z-r*1.9, 1.6)], .012, 6)
def alero(ap, w): return [(0, w, ap)]
# ------------------------------------------------------------------ Guía: pagoda azul de tres pisos, ocho lados
def guia(L):
    p = ngono(8, 1.86); isla(L, p, {2: (0, 1), 6: (0, 1), 0: (.15, .85)}, 3, .85); t8 = math.tan(math.pi/8); z = ZI
    L.prisma('marmol', ngono(8, 1.32), [(0, z), (0, z+.07), (-.09, z+.075), (-.09, z+.14)]); z += .14
    for q, (a, h, al) in enumerate(((.98, .98, 1.42), (.76, .80, 1.15), (.56, .70, .92))):
        A = [2*math.pi*i/8 for i in range(8)]
        for i, g in enumerate(A):
            c, s = math.cos(g), math.sin(g); celosia(L, a*.86*s, -a*.86*c, z, 2*a*.86*t8*.86, h*.86, g, 'luz:1', 0 if q == 0 and i % 2 == 0 else 1)
        L.prisma('laca', ngono(8, a*.84/math.cos(math.pi/8)), [(0, z), (0, z+h)], False)
        columnas(L, [Vector(v)[:] for v in ngono(8, a/math.cos(math.pi/8))], z, h, .05)
        frisos(L, [(g, a*t8, a) for g in A], z+h*.80, h*.24)
        if q:  # balcón
            for i in range(8): v = ngono(8, (a+.13)/math.cos(math.pi/8)); baranda(L, (*v[i], z), (*v[(i+1) % 8], z), None, .2, .17, 'laca')
        z += h; L.cubierta(caras_n(8, al, a*.62), z-.02, .40, .20, 'teja:#1660c0'); 
        for v in ngono(8, al*1.09/math.cos(math.pi/8)): L.bola('campana', v[0], v[1], z+.06, .038, (1, 1, 1.3), 8)
        z += .30
        if q < 2: L.prisma('viga', ngono(8, a*.80), [(0, z-.1), (0, z+.03)]); L.prisma('laca', ngono(8, a*.80), [(.10, z+.03), (.10, z+.07)]); z += .07
    L.cubierta(caras_n(8, .62*.62, .03), z+.06, .42, 0, 'teja:#1660c0', filo=False, paso=.1, ex=1.4); z += .42
    L.giro('oro', 0, 0, [(.0, z), (.13, z), (.16, z+.06), (.07, z+.12), (.05, z+.2), (.13, z+.26), (.13, z+.32), (.04, z+.37), (.10, z+.44), (.09, z+.49), (.03, z+.54), (.07, z+.60), (.02, z+.68), (0, z+1.0)], 24)
# ------------------------------------------------------------------ Palabras: taller de tejado ámbar, abierto, con estantes de tarros
def palabras(L):
    isla(L, chaflan(3.5, 2.9, .42), {2: (.2, .8), 6: (.2, .8), 0: (.33, .67)}, 5, .9); z = ZI; W, Dp, h = 2.7, 1.5, 1.25; y0 = .25
    with L.en(0, y0):
        L.prisma('marmol', rect(W+.3, Dp+.3), [(0, z), (0, z+.10)]); z += .10
        L.caja('madera', 0, Dp/2-.04, z, W, .06, h); [L.caja('madera', s*W/2, 0, z, .06, Dp, h) for s in (1, -1)]; L.caja('luz:2', 0, Dp/2-.09, z+.02, W-.1, .02, h-.05); L.caja('tarima', 0, 0, z, W, Dp, .02)
        R = random.Random(4); y = Dp/2-.28
        for k in range(4): L.caja('madera', 0, y, z+.10+k*.27, W-.25, .26, .035)
        for x in range(8): L.caja('madera', (x/7-.5)*(W-.25), y, z, .035, .26, 1.15)
        for k in range(4):
            for x in range(7):
                for q in (-.085, .085):
                    r = R.uniform(.05, .075); c = R.choice(('jade', 'porce', 'azulp', 'rojop', 'oro')); xx = ((x+.5)/7-.5)*(W-.25)+q; zz = z+.135+k*.27; L.giro(c, xx, y-.04, [(r*.6, zz), (r, zz+.05), (r*.95, zz+.12), (r*.45, zz+.16), (r*.5, zz+.18), (0, zz+.19)], 12)
        # mostrador con cajoncitos
        yc = -.22; L.caja('madera', 0, yc, z, 1.75, .34, .46); L.caja('laca', 0, yc, z+.46, 1.9, .42, .045)
        for i in range(8):
            for j in range(3): x = ((i+.5)/8-.5)*1.7; L.caja('laca', x, yc-.175, z+.03+j*.142, .185, .02, .12); L.bola('oro', x, yc-.195, z+.09+j*.142, .017, n=6)
        for x, c in ((-.62, 'jade'), (.6, 'porce'), (.32, 'rojop')): L.giro(c, x, yc, [(.06, z+.5), (.10, z+.58), (.085, z+.68), (.04, z+.72), (.05, z+.75)], 14)
        col = [(x, yy) for yy in (-Dp/2, Dp/2) for x in (-W/2, -W/6, W/6, W/2)]; columnas(L, col, z, h, .06)
        frisos(L, [(0, W/2, Dp/2), (math.pi/2, Dp/2, W/2), (-math.pi/2, Dp/2, W/2)], z+h*.84, h*.22)
        L.caja('laca', 0, -Dp/2-.10, z+h*.80, 1.05, .05, .27); L.caja('oro', 0, -Dp/2-.105, z+h*.80+.03, .98, .05, .21); L.caja('laca', 0, -Dp/2-.115, z+h*.80+.05, .92, .05, .17)
        for i in range(3): L.caja('oro', -.26+.26*i, -Dp/2-.145, z+h*.80+.085, .13, .012, .09)
        for x in (-W/3, W/3): farol(L, x, -Dp/2-.14, z+h*.66, .115)
        z += h+.05; hx, hy = W/2+.36, Dp/2+.38
        L.cubierta(caras_rect(hx, hy, hx*.80, hy*.52), z, .34, .24, 'teja:#e0860c'); z += .32; dos_aguas(L, hx*.80, hy*.52, z, .52, 'teja:#e0860c')
        # chimenea con farolillo del horno
        L.caja('madera', .82, .28, z+.1, .26, .26, .58); L.caja('oro', .82, .28, z+.66, .32, .32, .05); L.cubierta([(a, w0+.02, .02, d0+.02, .02) for a, w0, _, d0, _ in caras_rect(.2, .2, 0, 0)], z+.76, .14, .05, 'teja:#e0860c', filo=False, paso=.08)
    # tinajas delante
    for x, y, r, c in ((-1.38, -1.12, .17, 'azulp'), (-1.08, -1.2, .12, 'jade'), (1.32, -1.14, .19, 'rojop')): L.giro(c, x, y, [(r*.6, ZI), (r, ZI+r*.9), (r*.9, ZI+r*1.6), (r*.5, ZI+r*1.9), (r*.62, ZI+r*2.05), (r*.5, ZI+r*2.02), (0, ZI+r*1.8)], 20)
def dos_aguas(L, w, d, z, h, k, paso=.13):
    L.cubierta([(0, w, w, d, .02), (math.pi, w, w, d, .02)], z, h, 0, k, paso=paso, ex=1.35, filo=False)
    for s in (1, -1):
        q = [(s*(w-.07), -d*.95*(1-t), z-.03+h*t**1.35) for t in [i/8 for i in range(9)]]; q += [(x, -y, zz) for x, y, zz in q[-2::-1]]; L.malla('laca', q, [tuple(range(len(q)))], False)
        for m in (1, -1): L.tubo('oro', [(s*w, m*d*(1-t), z+.05+h*t**1.35) for t in [i/8 for i in range(9)]], .038)
        L.bola('oro', s*(w-.05), 0, z+h*.42, .07, (.4, 1, 1), 10)
    L.cumbrera(0, 0, z+h+.02, 2*w-.02)
# ------------------------------------------------------------------ Lecciones: academia verde de doble cubierta
def lecciones(L):
    isla(L, chaflan(3.7, 2.9, .40), {2: (.2, .8), 6: (.2, .8), 0: (.33, .67)}, 8, 1.0); z = ZI; W, Dp, h = 2.8, 1.5, 1.0
    with L.en(0, .28):
        L.prisma('marmol', rect(W+.34, Dp+.34), [(0, z), (0, z+.09), (-.08, z+.10), (-.08, z+.19)]); [L.caja('marmol', 0, -Dp/2-.22-.09*j, z, 1.0, .1, .15-.05*j) for j in range(3)]; z += .19
        n = 7; w = W*.94/n; yd = -Dp/2+.24
        for i in range(n): celosia(L, ((i+.5)/n-.5)*W*.94, yd, z, w*.9, h*.84, 0, 'luz:3', 0)
        for s in (1, -1): [celosia(L, s*W*.47, y, z+.1, .42, h*.6, s*math.pi/2, 'luz:3', 1) for y in (-.18, .32)]
        L.caja('laca', 0, .12, z, W*.93, Dp*.66, h)
        columnas(L, [((i/n-.5)*W, -Dp/2) for i in range(n+1)]+[((i/n-.5)*W, Dp/2) for i in range(n+1)]+[(s*W/2, 0) for s in (1, -1)], z, h, .052)
        frisos(L, [(0, W/2, Dp/2), (math.pi/2, Dp/2, W/2), (-math.pi/2, Dp/2, W/2)], z+h*.82, h*.25)
        z += h+.05; hx, hy = W/2+.40, Dp/2+.40; L.cubierta(caras_rect(hx, hy, hx*.76, hy*.52), z, .30, .24, 'teja:#0c8a4a'); z += .26
        w2, d2 = hx*.72*2, hy*.46*2; L.caja('laca', 0, 0, z-.05, w2, d2, .42)
        for i in range(8): celosia(L, ((i+.5)/8-.5)*w2*.96, -d2/2-.01, z+.04, w2*.1, .24, 0, 'luz:3', 1)
        frisos(L, [(0, w2/2, d2/2), (math.pi/2, d2/2, w2/2), (-math.pi/2, d2/2, w2/2)], z+.27, .2); L.caja('laca', 0, -d2/2-.13, z+.08, .52, .05, .34); L.caja('oro', 0, -d2/2-.137, z+.105, .46, .05, .29); L.caja('azulp', 0, -d2/2-.145, z+.13, .40, .05, .24); [L.caja('oro', 0, -d2/2-.173, z+.16+.085*q, .10-.02*q, .01, .05) for q in range(2)]
        z += .45; a, b = w2/2+.30, d2/2+.30; L.cubierta(caras_rect(a, b, a*.80, b*.56), z, .26, .22, 'teja:#0c8a4a'); z += .24; dos_aguas(L, a*.80, b*.56, z, .46, 'teja:#0c8a4a')
    for s in (1, -1):  # atriles de piedra con libro
        L.caja('marmol', s*1.15, -1.12, ZI, .2, .16, .3); L.caja('laca', s*1.15, -1.13, ZI+.3, .32, .22, .03); L.malla('papel', [(s*1.15+x, -1.13+y, ZI+.34+abs(math.sin(x*18))*.018+(y+.1)*.25) for y in (-.09, .09) for x in [-.13+.026*i for i in range(11)]], [(i, i+1, i+12, i+11) for i in range(10)])
# ------------------------------------------------------------------ Diálogos: teatro rojo con telón y luna de oro
def dialogos(L):
    isla(L, chaflan(3.5, 2.9, .42), {2: (.2, .8), 6: (.2, .8), 0: (.33, .67)}, 11, .9); z = ZI; W, Dp, h = 2.5, 1.7, 1.42
    with L.en(0, .22):
        L.prisma('laca', rect(W+.36, Dp+.3), [(0, z), (0, z+.05), (-.05, z+.06), (-.05, z+.30), (0, z+.31), (0, z+.36)]); L.caja('tarima', 0, 0, z+.36, W+.3, Dp+.24, .015)
        for i in range(9): L.caja('oro', ((i+.5)/9-.5)*(W+.2), -Dp/2-.11, z+.10, .2, .02, .15); L.caja('laca', ((i+.5)/9-.5)*(W+.2), -Dp/2-.125, z+.125, .15, .02, .10)
        z += .37; L.caja('laca', 0, Dp/2-.06, z, W, .06, h); L.caja('luz:4', 0, Dp/2-.12, z+.03, W-.16, .02, h-.1); n = 48
        L.malla('oro', [(.52*math.cos(2*math.pi*i/n), Dp/2-.17, z+.72+.52*math.sin(2*math.pi*i/n)) for i in range(n)], [tuple(range(n))], False); L.tubo('laca', [(.55*math.cos(2*math.pi*i/n), Dp/2-.18, z+.72+.55*math.sin(2*math.pi*i/n)) for i in range(n+1)], .035)
        L.malla('luz:4', [(.40*math.cos(2*math.pi*i/n), Dp/2-.18, z+.72+.40*math.sin(2*math.pi*i/n)) for i in range(n)], [tuple(range(n))], False)
        # telón recogido
        for s in (1, -1):
            vs, fs, nu, nv = [], [], 46, 16
            for j in range(nv+1):
                t = j/nv; an = .30+.52*abs(t-.42)**1.3+(.12 if t > .42 else 0)
                for i in range(nu+1): u = i/nu; vs.append((s*(W/2-.05-u*an), -Dp/2+.16+.045*math.sin(u*34)*(1-.3*t), z+t*(h-.1)))
            for j in range(nv): fs += [(j*(nu+1)+i, j*(nu+1)+i+1, (j+1)*(nu+1)+i+1, (j+1)*(nu+1)+i) for i in range(nu)]
            L.malla('seda', vs, fs); L.tubo('oro', [(s*(W/2-.02-.40*u), -Dp/2+.09-.03*math.sin(math.pi*u), z+h*.40-.05*math.sin(math.pi*u)) for u in [i/10 for i in range(11)]], .03)
        vs, fs = [], []
        for j in range(7):
            for i in range(121): u = i/120; vs.append(((u-.5)*W, -Dp/2+.10+.03*math.sin(u*90), z+h-.05-j/6*(.20+.09*abs(math.sin(u*math.pi*5)))))
        for j in range(6): fs += [(j*121+i, j*121+i+1, (j+1)*121+i+1, (j+1)*121+i) for i in range(120)]
        L.malla('seda', vs, fs); L.tubo('oro', [vs[6*121+i] for i in range(121)], .018, 6)
        # dos taburetes y una mesita: dos que hablan
        for s in (1, -1): L.giro('azulp', s*.42, .0, [(.11, z), (.15, z+.10), (.15, z+.19), (.11, z+.28), (0, z+.285)], 18)
        L.giro('laca', 0, .0, [(.13, z), (.05, z+.05), (.05, z+.26), (.2, z+.28), (.2, z+.31), (0, z+.315)], 20); L.giro('porce', 0, 0, [(.05, z+.31), (.08, z+.37), (.05, z+.42), (0, z+.44)], 14)
        columnas(L, [(x, y) for x in (-W/2, W/2) for y in (-Dp/2, 0, Dp/2)], z, h, .075); frisos(L, [(0, W/2, Dp/2), (math.pi/2, Dp/2, W/2), (-math.pi/2, Dp/2, W/2)], z+h*.88, h*.2)
        for s in (1, -1): [farol(L, s*(W/2+.02), -Dp/2-.22, z+h*.74-q*.26, .115) for q in range(3)]
        z += h+.08; hx, hy = W/2+.48, Dp/2+.44; L.cubierta(caras_rect(hx, hy, hx*.74, hy*.52), z, .42, .42, 'teja:#c3201a'); z += .39; dos_aguas(L, hx*.74, hy*.52, z, .62, 'teja:#c3201a')
# ------------------------------------------------------------------ Práctica: patio turquesa con puerta de luna
def practica(L):
    isla(L, chaflan(3.6, 3.0, .40), {2: (.2, .8), 6: (.2, .8), 0: (.33, .67)}, 14, .9); z = ZI; W, Dp, h = 3.2, 2.3, 1.02; T = 'teja:#12a5a0'
    with L.en(0, .22):
        L.prisma('marmol', rect(W+.12, Dp+.12), [(0, z), (0, z+.08)]); z += .08; y = -Dp/2; R, zc, n = .50, z+.60, 40
        # muro delantero alzado en el centro, con el hueco redondo
        ca = 1.42; ext = lambda a: min((.80)/max(1e-6, abs(math.cos(a))), ((z+ca-zc) if math.sin(a) > 0 else (zc-z))/max(1e-6, abs(math.sin(a)))); ang = sorted([2*math.pi*i/96 for i in range(96)]+[math.atan2(b, a) % (2*math.pi) for a in (.8, -.8) for b in (z+ca-zc, z-zc)]); m = len(ang); vs = []
        for yy in (y-.07, y+.07): vs += [(R*math.cos(a), yy, zc+R*math.sin(a)) for a in ang]+[(ext(a)*math.cos(a), yy, zc+ext(a)*math.sin(a)) for a in ang]
        L.malla('cal', vs, [f for i in range(m) for j in [(i+1) % m] for f in ((i, m+i, m+j, j), (2*m+i, 2*m+j, 3*m+j, 3*m+i))], False); L.malla('jade', [vs[i] for i in range(m)]+[vs[2*m+i] for i in range(m)], [(i, (i+1) % m, m+(i+1) % m, m+i) for i in range(m)])
        L.tubo('oro', [(R*1.05*math.cos(2*math.pi*i/60), y-.085, zc+R*1.05*math.sin(2*math.pi*i/60)) for i in range(61)], .035); L.tubo('jade', [(R*1.17*math.cos(2*math.pi*i/60), y-.08, zc+R*1.17*math.sin(2*math.pi*i/60)) for i in range(61)], .035)
        for s in (1, -1):
            L.caja('cal', s*(W/2+.8)/2, y, z, W/2-.8, .13, h); celosia(L, s*1.18, y-.08, z+.36, .36, .36, 0, 'luz:5', 2, 'jade'); L.caja('cal', s*W/2, 0, z, .13, Dp, h); tapia(L, (s*.82, y), (s*(W/2+.08), y), z+h, T); tapia(L, (s*W/2, y), (s*W/2, Dp/2), z+h, T)
        L.caja('cal', 0, Dp/2, z, W, .13, h); tapia(L, (-W/2, Dp/2), (W/2, Dp/2), z+h, T)
        frisos(L, [(0, .82, -y+.05)], z+ca-.02, .2)
        with L.en(0, y): L.cubierta(caras_rect(1.12, .42, .86, .14), z+ca+.16, .20, .20, T); L.cubierta([(0, .86, .86, .16, .01), (math.pi, .86, .86, .16, .01)], z+ca+.34, .15, 0, T, filo=False); L.cumbrera(0, 0, z+ca+.50, 1.72)
        for s in (1, -1): farol(L, s*.66, y-.16, z+1.08, .10)
        # templete del fondo, que asoma sobre el muro
        yb, hb, r = .42, 1.62, .66; columnas(L, [(r*math.cos(a), yb+r*math.sin(a)) for a in [math.pi/6+math.pi/3*i for i in range(6)]], z, hb, .05); L.giro('luz:5', 0, yb, [(.42, z+.05), (.42, z+hb-.12)], 24)
        with L.en(0, yb):
            q = r*math.cos(math.pi/6); frisos(L, [(math.pi/3*i, q*math.tan(math.pi/6), q) for i in range(6)], z+hb-.2, .3); L.cubierta(caras_n(6, 1.12, .40), z+hb+.10, .34, .26, T); L.prisma('viga', ngono(6, .46), [(0, z+hb+.3), (0, z+hb+.62)]); L.cubierta(caras_n(6, .70, .03), z+hb+.60, .62, .20, T); L.giro('oro', 0, 0, [(.09, z+hb+1.2), (.12, z+hb+1.27), (.04, z+hb+1.33), (.10, z+hb+1.42), (.09, z+hb+1.49), (0, z+hb+1.62)], 18)
        # piedras de paso y diana de práctica a los lados
    for s in (1, -1): L.giro('jade', s*1.2, -1.24, [(.12, ZI), (.17, ZI+.08), (.12, ZI+.18), (.19, ZI+.26), (.15, ZI+.27), (0, ZI+.24)], 18)
def tapia(L, a, b, z, k):
    a, b = Vector(a), Vector(b); l = (b-a).length; c = (a+b)/2
    with L.en(c.x, c.y, 0, math.atan2(b.y-a.y, b.x-a.x)): L.cubierta([(0, l/2, l/2, .19, .02), (math.pi, l/2, l/2, .19, .02)], z, .16, 0, k, ex=1.2, paso=.12); L.tubo('oro', [(-l/2, 0, z+.18), (l/2, 0, z+.18)], .04)
# ------------------------------------------------------------------ Examen: torre de doble alero sobre muralla dorada
def examen(L):
    isla(L, chaflan(3.6, 3.0, .40), {2: (.2, .8), 6: (.2, .8), 0: (.33, .67)}, 17, .95); z = ZI; T = 'teja:#f0a808'
    with L.en(0, .22):
        w, d, h, m = 3.0, 2.1, 1.35, .13; y = -d/2; R, za = .36, z+.62; ta = lambda zz: m*(zz-z)/h
        # muralla en talud con arco
        P = lambda x, zz: (x*(1-ta(zz)/(w/2)), y+ta(zz), zz); arc = [(-R, z)]+[(-R*math.cos(math.pi*i/20), za+R*math.sin(math.pi*i/20)) for i in range(21)]+[(R, z)]; vs = [P(*q) for q in arc]; n = len(vs)
        ex = [(-w/2, z)]+[(-w/2+0*i, z+(za-z)) for i in (0, )]+[]; tops = [(-w/2 if i == 0 else -w/2+w*(i-1)/20 if i <= 21 else w/2, z if i in (0, n-1) else z+h) for i in range(n)]; vs += [P(*q) for q in tops]
        L.malla('muralla', vs, [(i, i+1, n+i+1, n+i) for i in range(n-1)], False); L.malla('muralla', [P(-R, z), P(-w/2, z), P(-w/2, z+h)], [(0, 1, 2)], False)
        L.malla('muralla', [(-w/2, y, z), (-w/2, d/2, z), (-w/2+m, d/2-m, z+h), (-w/2+m, y+m, z+h), (w/2, y, z), (w/2, d/2, z), (w/2-m, d/2-m, z+h), (w/2-m, y+m, z+h)], [(0, 3, 2, 1), (4, 5, 6, 7), (3, 7, 6, 2)], False)
        L.malla('muralla', [vs[i] for i in range(n)]+[(vs[i][0], y+.75, vs[i][2]) for i in range(n)], [(i, i+n, i+n+1, i+1) for i in range(n-1)]); L.caja('luz:6', 0, y+.7, z, .8, .02, 1.05)
        for s in (1, -1):  # portones abiertos con clavos
            with L.en(s*R, y+.12, 0, -s*1.05): L.caja('laca', -s*.15, 0, z, .30, .05, .72); [L.bola('oro', -s*(.06+.09*i), -.03, z+.12+.16*j, .02, n=6) for i in range(3) for j in range(4)]
        L.tubo('oro', [(p[0]*1.10, p[1]-.03, z+(p[2]-z)*1.04) for p in [P(*q) for q in arc]], .04); [L.caja('oro', 0, y+ta(z+q)-.0, z+q, w-2*ta(z+q)+.05, .06, .05) for q in (h-.16,)]; L.prisma('marmol', rect(w+.1, d+.1), [(0, z), (0, z+.07)], False)
        L.caja('azulp', 0, y+ta(z+1.12)-.03, z+1.02, .62, .05, .16); [L.caja('oro', -.18+.18*i, y+ta(z+1.12)-.06, z+1.06, .09, .012, .08) for i in range(3)]
        z += h; a, b = w/2-m, d/2-m; na = 13
        for i in range(na): u = (i/(na-1)-.5)*2*a; [L.caja('muralla', u, s*b, z, .135, .12, .19) for s in (1, -1)]
        for i in range(1, 9): [L.caja('muralla', s*a, (i/9-.5)*2*b, z, .12, .13, .19) for s in (1, -1)]
        for s in (1, -1): L.caja('muralla', 0, s*b, z, 2*a, .1, .06); L.cil('madera', s*(a-.12), -b+.12, z, .02, 1.15, 8); L.malla('seda', [(s*(a-.12)+s*.02+s*(.42*i/10)*(1-.35*j), -b+.12+.05*math.sin(i*.9), z+1.10-.34*j-.03*i/10) for j in (0, 1) for i in range(11)], [(i, i+1, i+12, i+11) for i in range(10)])
        W, Dp, h = 1.75, 1.02, .82; L.caja('laca', 0, 0, z, W*.86, Dp*.8, h)
        for i in range(5): celosia(L, ((i+.5)/5-.5)*W*.86, -Dp*.41, z, W*.155, h*.82, 0, 'luz:6', 0)
        for s in (1, -1): celosia(L, s*W*.435, 0, z, Dp*.5, h*.75, s*math.pi/2, 'luz:6', 1)
        columnas(L, [((i/5-.5)*W, s*Dp/2) for i in range(6) for s in (1, -1)], z, h, .045); lado = lambda W, Dp: [(0, W/2, Dp/2), (math.pi/2, Dp/2, W/2), (-math.pi/2, Dp/2, W/2)]; frisos(L, lado(W, Dp), z+h*.82, h*.27)
        z += h+.04; hx, hy = W/2+.36, Dp/2+.36; L.cubierta(caras_rect(hx, hy, hx*.66, hy*.46), z, .30, .24, T, 'verdeo'); z += .27; W, Dp = hx*1.26, hy*.86; L.caja('laca', 0, 0, z-.06, W*.9, Dp*.9, .55)
        for i in range(4): celosia(L, ((i+.5)/4-.5)*W*.9, -Dp*.455, z+.06, W*.19, .32, 0, 'luz:6', 1)
        columnas(L, [((i/4-.5)*W, s*Dp/2) for i in range(5) for s in (1, -1)], z-.04, .5, .035); frisos(L, lado(W, Dp), z+.38, .22); z += .58; hx, hy = W/2+.34, Dp/2+.34; L.cubierta(caras_rect(hx, hy, hx*.78, hy*.54), z, .27, .24, T, 'verdeo'); z += .25; dos_aguas(L, hx*.78, hy*.54, z, .46, T)
LISTA = [('guia', guia), ('palabras', palabras), ('lecciones', lecciones), ('dialogos', dialogos), ('practica', practica), ('examen', examen)]
