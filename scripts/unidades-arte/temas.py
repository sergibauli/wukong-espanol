# Qué hay en la isla de cada unidad. Una función por unidad: se reconoce el tema de un vistazo, también a 90 px. Piezas y medidas: islas.py.
from islas import *

# ================= A1 =================
def u1():  # saludos: una mano que saluda y su globo
    grupo(lambda: mano(manga=RO), (-.32, -.1, .02), 6, 1.36, ry=-10); bocadillo(.72, .12, 1.62, .92, .62, BL, -1); puntos(.72, 0, 1.62, RO, .06, .22)
def u2():  # por favor y gracias: un regalo con lazo
    bq(0, 0, 0, 1.45, 1.15, .95, pl(RO)); bq(0, 0, .9, 1.58, 1.28, .26, pl('#e8464a')); l = pl(AM, .3)
    bq(0, 0, .0, .24, 1.17, .97, l, .01); bq(0, 0, .9, .25, 1.3, .275, l, .01); bq(0, 0, .0, 1.47, .24, .97, l, .01); bq(0, 0, .9, 1.6, .25, .275, l, .01)
    for s in (1, -1): grupo(lambda: toro(0, 0, 0, .27, .085, l), (s*.3, 0, 1.38), 0, 1, ry=s*28)
    bola(0, -.02, 1.24, .14, l); lam(corazon2(.42), .14, pl(RS), .78, -.74, .3, .05)
def u3():  # presentaciones: una tarjeta con nombre y cara
    def f(w, h): pass
    grupo(lambda: (lam(rr(1.9, 1.32, .16), .14, pl(BL), 0, 0, .75, .04), lam(rr(1.9, .36, .14), .17, pl(AZ), 0, 0, 1.24, .04), texto('YO', 0, -.1, 1.24, .22, pl(BL), .02),
        lam(rr(.62, .66, .08), .04, pl('#bfe0f2'), -.52, -.08, .64, .01), bola(-.52, -.13, .76, .17, pl(PIEL[0], .5), (1, .5, 1)), bola(-.52, -.1, .84, .18, pl(NE), (1, .45, .8)), lam([(-.26, -.3), (.26, -.3), (.2, -.1), (0, -.02), (-.2, -.1)], .1, pl(RO), -.52, -.11, .64, .03),
        [bq(.36, -.09, z, w, .03, .09, pl(c), .02) for z, w, c in ((.78, .82, NE), (.56, .66, '#9aa7b8'), (.36, .74, '#9aa7b8'))]), (0, 0, .1), -6, 1.08, rx=-10)
    grupo(lambda: curva(suave([(-.5, .1, 0), (-.62, .2, .45), (-.1, .25, .72), (.45, .2, .5), (.42, .1, 0)], 9), .045, pl(RO)), (0, .1, 1.45)); muneco(1.12, -.5, .82, AM, MA, 1)
def u4():  # números 0-20: cubos 1 2 3
    for (x, y, z, s, c, r) in ((-.66, 0, 0, '1', RO, 8), (.42, .05, 0, '2', AZ, -7), (-.1, .06, .86, '3', AM, 4)): grupo(lambda: (bq(0, 0, 0, .84, .84, .84, pl(c), .09), texto(s, 0, -.44, .42, .62, pl(BL), .03)), (x, y, z), r)
    [bola(x, -.95, .12, .12, pl(c)) for x, c in ((.85, VE), (1.12, NA))]
def u5():  # números 20-100: ábaco
    usa(p_abaco, (0, .12, 0), 1.55, -8); grupo(lambda: texto('100', 0, 0, 0, .46, oro_(), .09), (.25, -.92, .25), -6)
def u6():  # ¿de dónde eres?: globo terráqueo con chincheta
    usa(p_globo, (0, .05, 0), 2.1); grupo(lambda: (giro([(0, 0), (.05, .1), (.22, .44), (.24, .58), (.17, .72), (0, .78)], pl(RO)), bola(0, -.14, .56, .1, pl(BL))), (.92, -.7, 0), 0, 1)
def u7():  # ¿dónde vives?: casa con marcador
    casita(-.22, 0, 1.5, .85, CR, RO); bq(-.72, .2, 1.1, .2, .2, .62, pl('#b5563a')); grupo(lambda: (giro([(0, 0), (.06, .12), (.27, .52), (.3, .7), (.21, .88), (0, .95)], pl(AM)), bola(0, -.18, .68, .13, pl(BL))), (.98, -.35, .1)); arbol(-1.1, .42, 1., VE, .3); [bq(-.22+.0*k, -.95-.16*k, 0, .4, .12, .03, pl('#d8c7a4', .8), .01) for k in range(3)]
def u8():  # profesiones: maletín, casco y gorro de cocina
    bq(0, .1, 0, 1.5, .5, .98, pl(MA), .1); toro(0, .1, 1.05, .24, .055, pl('#5e3820')); bq(0, .1, .52, 1.53, .53, .07, pl('#5e3820'), .01); [bq(s*.4, -.18, .46, .16, .05, .2, oro_(), .02) for s in (1, -1)]
    grupo(lambda: (giro([(0, .42), (.2, .4), (.36, .24), (.4, 0), (.4, -.02), (.55, -.03), (.55, .02), (.42, .05)], pl(AM)), bq(0, 0, .3, .12, .5, .16, pl(AM), .04)), (.72, -.72, .02), -14); grupo(lambda: (giro([(0, 0), (.27, 0), (.27, .3), (0, .3)], pl(BL)), bolas([(.2*math.cos(a), .2*math.sin(a), .42, .19, (1, 1, .9)) for a in [k*1.05 for k in range(6)]]+[(0, 0, .52, .22, (1, 1, .9))], pl(BL))), (-.75, -.7, .0))
def u9():  # días de la semana: siete fichas en arco
    cs = [RO, NA, AM, VE, '#22a0b8', AZ, MO]
    for k, (l, c) in enumerate(zip('LMXJVSD', cs)): a = math.radians(168-26*k); x = 1.12*math.cos(a); grupo(lambda: (lam(rr(.46, .54, .1), .2, pl(c), 0, 0, .27, .05), texto(l, 0, -.12, .27, .28, pl(BL), .02)), (x, .2+.0*k-.12*abs(k-3)*.3, .12+1.12*math.sin(a)), 0, 1, ry=(k-3)*11)
    usa(p_sol, (0, .0, .0), .95)
def u10():  # meses: calendario con las cuatro estaciones
    def d(w, h):
        for k, (c, x, z) in enumerate((('#f4a6bd', -.36, .92), (AM, .36, .92), ('#e2742b', -.36, .36), ('#9fd0f0', .36, .36))): lam(rr(.62, .48, .07), .05, pl(c), x, -.1, z, .02)
        [bola(-.36+.11*math.cos(a), -.17, .92+.11*math.sin(a), .07, pl('#fff0f4')) for a in [k*TAU/5 for k in range(5)]]; bola(-.36, -.2, .92, .05, pl(AM)); bola(.36, -.17, .92, .13, pl(NA)); lam(astro_(8, .22, .16), .03, pl(NA), .36, -.14, .92, .005)
        grupo(lambda: lam([(0, -.18), (.13, -.02), (.05, .18), (-.05, .18), (-.13, -.02)], .05, pl('#8c2f16')), (-.36, -.16, .36), 0, 1, ry=30); [grupo(lambda: bq(0, 0, -.16, .035, .05, .32, pl(BL), .01), (.36, -.16, .36), 0, 1, ry=a) for a in (0, 60, 120)]
    calendario(0, .1, .08, 1.7, 1.72, RO, d, -6); bq(0, .12, 0, 1.2, .5, .1, tabla(0, 1))
def reloj(R=.86, c=RO, h=10, mi=2, m2=None):
    cil(0, 0, 0, R, .26, pl(c), 'Y', .06); cil(0, -.1, 0, R*.86, .1, pl(BL, .5), 'Y', .01); toro(0, -.13, 0, R*.93, R*.07, m2 or oro_())
    for k in range(12): a = TAU*k/12; bola(R*.7*math.sin(a), -.16, R*.7*math.cos(a), R*(.065 if k % 3 == 0 else .035), pl(NE))
    for a, l, w in ((TAU*(h+mi/12)/12, .42, .075), (TAU*mi/12, .62, .05)): curva([(0, -.19, 0), (R*l*math.sin(a), -.19, R*l*math.cos(a))], R*w, pl(NE))
    bola(0, -.2, 0, R*.09, pl(c))
def u11():  # la hora: un reloj grande
    grupo(lambda: reloj(.98), (0, .1, 1.12), -7); bq(0, .1, 0, 1.1, .5, .2, tabla(0, 1), .06); [bola(s*.78, .1, .12, .12, oro_()) for s in (1, -1)]
def u12():  # ordinales: el podio
    for x, h, s, c in ((0, .98, '1', AM), (-.74, .68, '2', '#c9d2dc'), (.74, .46, '3', '#c9834a')): bq(x, 0, 0, .72, .78, h, pl(RO if x == 0 else '#b01f2c'), .04); bq(x, 0, h-.05, .76, .82, .09, pl(BL), .02); texto(s, x, -.42, h*.48, .42, pl(c), .04)
    copa(0, 0, 1.02, .95); [grupo(lambda: (cil(0, 0, .2, .2, .07, metal(m, .25), 'Y', .02), lam(astro_(5, .12, .055), .1, pl(BL), 0, 0, .2, .01)), (x, -.02, z), 0, 1) for x, z, m in ((-.74, .74, '#d5dde6'), (.74, .52, '#d08a50'))]
def copa(x, y, z, h, m=None):
    m = m or oro_()
    def f(): bq(0, 0, 0, .42, .42, .14, tabla(0, 2), .02); giro([(0, .14), (.17, .14), (.12, .2), (.05, .28), (.05, .4), (.12, .46), (.25, .58), (.31, .78), (.33, 1), (.29, 1), (.25, .78), (0, .56)], m); [grupo(lambda: toro(0, 0, 0, .16, .035, m), (s*.36, 0, .8)) for s in (1, -1)]
    grupo(f, (x, y, z), 0, h)
def u13():  # colores: paleta y pincel, con botes de pintura
    usa(p_colores, (0, .1, .02), 1.45, 10)
    for x, y, c in ((-.98, -.62, AZ), (.0, -1.02, VE), (.98, -.6, RO)): col(x, y, 0, .21, .34, metal()); col(x, y, .32, .19, .045, pl(c, .1)); lam([(-.1, .1), (.1, .1), (.1, -.05), (.03, -.05), (.02, -.17), (-.03, -.17), (-.05, 0), (-.1, 0)], .04, pl(c, .1), x, y-.21, .25, .01)
def u14():  # la familia
    muneco(-.5, .18, 1.75, AZ, NE, 0, 'corto', 6); muneco(.45, .2, 1.62, RO, MA, 3, 'largo', -6); muneco(-.98, -.55, 1.0, AM, NE, 0, 'corto', 14); muneco(0, -.68, .84, RS, MA, 3, 'coletas'); muneco(1.02, -.5, 1.28, MO, '#d8d8de', 0, 'mono', -14); lam(corazon2(.36), .13, pl(RO), -.02, .2, 2.0, .05)
def u15():  # mi casa: una habitación abierta con sofá, lámpara y cuadro
    bq(0, .72, 0, 2.2, .1, 1.7, pl('#f3d9a6', .7), .02); bq(-1.08, .1, 0, .1, 1.3, 1.7, pl('#e9c78c', .7), .02); bq(0, .08, 0, 2.2, 1.36, .07, tabla(2, 3), .01); cil(.1, -.18, .085, .62, .02, pl('#2a9b98', .9), 'Z')
    bq(.05, .4, .1, 1.15, .5, .3, pl(RO), .1); bq(.05, .6, .3, 1.15, .2, .46, pl(RO), .09); [bq(s*.58+.05, .38, .1, .18, .52, .48, pl('#b8202a'), .08) for s in (1, -1)]; bq(-.22, .42, .4, .3, .12, .28, pl(AM), .06)
    col(.92, .5, .07, .14, .04, oro_()); col(.92, .5, .07, .022, 1.0, oro_(), 0); giro([(.13, 1.36), (.26, 1.02), (.24, 1.02), (.12, 1.35)], brilla('#ffd27a', 1.8), (.92, .5, 0)); lam(rr(.6, .42, .03), .05, oro_(), .02, .65, 1.28); lam(rr(.5, .32, .02), .03, pl('#3b8ad0'), .02, .62, 1.28); bola(.12, .6, 1.32, .06, pl(AM))
    bq(-.1, -.3, .07, .5, .34, .2, tabla(1, 1), .03); col(-.1, -.3, .27, .07, .1, pl(BL)); lam(rr(.05, .5, .02), .55, pl('#a9dcf5'), -1.02, .1, 1.05)
def u16():  # comida y bebida: cuenco de fideos, palillos y zumo
    giro([(0, 0), (.32, 0), (.36, .08), (.62, .3), (.78, .62), (.8, .74), (.74, .74), (.58, .36), (0, .2)], pl(RO)); toro(-.0, 0, .73, .775, .035, oro_(), (0, 0, 0)); random.seed(3)
    for k in range(26): a, r = random.uniform(0, TAU), random.uniform(.08, .42); curva([(r*math.cos(a)+.2*math.cos(a+t*4), r*math.sin(a)+.2*math.sin(a+t*4), .66+.12*math.sin(t*3+k)) for t in [i/12 for i in range(13)]], .035, pl('#f6d27c'))
    bola(-.28, -.18, .76, .2, pl(BL), (1.1, 1, .5)); bola(-.28, -.2, .84, .1, pl(NA), (1, 1, .6)); [bola(.2+.13*k, -.36+.12*k, .78, .1, pl(VE), (1, 1, .5)) for k in range(3)]; [curva([(.1+.12*k, .1, .8), (1.0+.1*k, .5+.06*k, 1.72)], .034, tabla(0, 2)) for k in (0, 1)]
    col(1.05, -.55, 0, .22, .6, cristal('#ffe0b0', .5)); col(1.05, -.55, .02, .2, .46, pl(NA, .1)); curva([(1.05, -.55, .3), (1.16, -.55, .92)], .025, pl(RO)); bola(-1.02, -.58, .2, .22, pl('#d63030')); curva([(-1.02, -.58, .38), (-.99, -.58, .52)], .02, tabla(0, 1))
def u17():  # ropa: camiseta en su percha, gorro y zapatillas
    p = [(-.42, -.7), (.42, -.7), (.42, .2), (.62, .02), (.86, .3), (.44, .66), (.2, .72), (.1, .62), (-.1, .62), (-.2, .72), (-.44, .66), (-.86, .3), (-.62, .02), (-.42, .2)]
    lam(p, .3, pl(AZ, .75, 0), 0, .1, 1.1, .1); lam(astro_(5, .24, .11), .34, pl(AM), 0, .08, 1.02, .02); curva(suave([(-.5, .1, 1.72), (0, .1, 1.98), (.5, .1, 1.72)], 8), .03, tabla(0, 1)); curva(suave([(0, .1, 1.96), (.02, .1, 2.12), (.12, .1, 2.18), (.14, .1, 2.08)], 8), .022, metal())
    [col(s*1.0, .12, 0, .035, 1.95, tabla(0, 1)) for s in (1, -1)]; curva([(-1.05, .12, 1.94), (1.05, .12, 1.94)], .035, tabla(0, 1))
    for x in (-.72, -.4): grupo(lambda: (bq(0, 0, 0, .22, .5, .08, pl(BL), .03), bq(0, .08, .06, .2, .34, .2, pl(RO), .08), bola(0, -.12, .12, .11, pl(RO), (1, 1.2, .8))), (x, -.72, 0), 12)
    grupo(lambda: (giro([(0, .3), (.2, .26), (.28, .1), (.28, 0), (0, 0)], pl(AM)), bola(0, -.24, .03, .24, pl(NA), (1, .9, .14))), (.7, -.72, 0), 20)
def u18():  # el cuerpo: figura de dibujo con las articulaciones marcadas
    k = pl('#e9b884', .4, .6); j = pl(RO); bola(0, 0, 1.92, .23, k, (.9, .9, 1.1)); col(0, 0, 1.6, .06, .14, k); bolas([(0, 0, 1.38, .27, (1.1, .7, .95)), (0, 0, 1.04, .22, (1.05, .7, .8))], k)
    for s in (1, -1):
        curva([(s*.3, 0, 1.48, 1), (s*.62, 0, 1.36+.18*(s > 0), .85)], .085, k); curva([(s*.62, 0, 1.36+.18*(s > 0), .85), (s*(.78 if s > 0 else .86), -.04, 1.92 if s > 0 else 1.02, .7)], .08, k); bola(s*(.79 if s > 0 else .89), -.04, 1.98 if s > 0 else .95, .1, k); curva([(s*.14, 0, .94, 1.1), (s*.24, 0, .52, .9)], .1, k); curva([(s*.24, 0, .52, .9), (s*.28, .02, .1, .7)], .095, k); bola(s*.3, -.08, .06, .11, k, (.9, 1.6, .6))
        for x, z in ((.3, 1.49), (.62, 1.36+.18*(s > 0)), (.14, .95), (.24, .52)): bola(s*x, -.02, z, .1, j)
    lam(corazon2(.17), .08, pl(RO), .08, -.2, 1.42, .02); [bola(s*.08, -.2, 1.95, .025, pl(NE)) for s in (1, -1)]
def u19():  # deportes: balón, raqueta y canasta
    usa(p_balon, (-.42, -.28, .0), 1.12)
    grupo(lambda: (grupo(lambda: toro(0, 0, 0, .46, .05, pl(AZ)), (0, 0, 1.3), 0, 1), [curva([(x, 0, 1.3-math.sqrt(max(0, .19-x*x))), (x, 0, 1.3+math.sqrt(max(0, .19-x*x)))], .009, pl(BL)) for x in [-.36+.09*i for i in range(9)]], [curva([(-math.sqrt(max(0, .19-z*z)), 0, 1.3+z), (math.sqrt(max(0, .19-z*z)), 0, 1.3+z)], .009, pl(BL)) for z in [-.36+.09*i for i in range(9)]], curva([(0, 0, .85), (0, 0, .5)], .045, pl(AZ)), curva([(0, 0, .52), (0, 0, .02)], .07, tabla(0, 1))), (.72, .25, 0), -10, 1.12, ry=12)
    bola(.72, -.66, .17, .17, pl('#d3ec3a', .9)); toro(.72, -.66, .17, .165, .012, pl(BL), (.9, .4, 0))
def coche(c=RO):
    p = [(-1, .22), (1, .22), (1.02, .5), (.92, .62), (.55, .68), (.3, 1.04), (-.52, 1.04), (-.78, .68), (-1, .62)]; lam(p, .92, pl(c, .15, 1), 0, 0, 0, .09); lam([(-.66, .68), (.42, .68), (.22, .97), (-.46, .97)], .95, pl('#20344e', .05, 1), 0, 0, 0, .03); bq(-.12, 0, .66, .07, .97, .34, pl(c), .01)
    for x in (-.58, .6):
        for y in (-.42, .42): cil(x, y, .24, .24, .2, pl(NE, .6), 'Y', .04); cil(x, y+(.1 if y > 0 else -.1), .24, .12, .04, metal(), 'Y', .01)
    [bola(1.0, y, .48, .09, brilla('#fff0b8', 3), (.5, 1, 1)) for y in (-.3, .3)]; curva([(-.45, 0, 1.08), (.2, 0, 1.08)], .03, metal())
def u20():  # transportes: coche, semáforo y avión
    lam(rr(2.7, .1, .04), .95, pl('#4a4c5a', .8), 0, -.35, .02, .01); [bq(x, -.35, .06, .3, .07, .02, pl(BL), 0) for x in (-1, -.4, .2, .8)]; grupo(coche, (-.1, -.35, .05), -8, .88)
    col(1.05, .42, 0, .05, 1.1, pl(NE)); bq(1.05, .42, 1.0, .34, .28, .86, pl(NE), .06); [bola(1.05, .28, z, .1, brilla(c, 2)) for z, c in ((1.7, '#ff3a30'), (1.43, '#ffc02a'), (1.16, '#3ae06a'))]; grupo(avion, (-.42, .4, 1.55), 14, .42, ry=-10)
def avion():
    a = pl(BL, .2, 1); r = pl(RO); curva([(-1.15, 0, .16, .25), (-.95, 0, .1, .7), (-.6, 0, 0, 1), (.6, 0, 0, 1), (.95, 0, -.03, .75), (1.12, 0, -.05, .3)], .24, a)
    for s in (1, -1): v = [(.35, 0), (-.25, 0), (-.72, s*1.25), (-.45, s*1.25)]; o = lam(v if s < 0 else v[::-1], .06, r, 0, 0, 0, .02); o.rotation_euler = (math.radians(-90), 0, 0); o.scale = (1, -1, 1); w = [(-.82, 0), (-1.08, 0), (-1.26, s*.46), (-1.08, s*.46)]; o = lam(w if s < 0 else w[::-1], .05, r, 0, 0, .12, .02); o.rotation_euler = (math.radians(-90), 0, 0); cil(.05, s*.55, -.14, .1, .34, metal(), 'X', .03)
    lam([(-.72, .1), (-1.12, .12), (-1.32, .66), (-1.1, .66)][::-1], .06, r, 0, 0, 0, .02); [bola(x, -.215, .06, .04, pl(AZ, .1)) for x in [-.6+.16*k for k in range(8)]]; bola(.98, 0, .06, .12, pl('#20344e', .05), (1, 1.2, .7))
# ================= A2 =================
def u21(): usa(p_sol, (-.05, .05, .3), 1.75); [bola(x, y, .03, .16, pl('#4b95d6', .05, 1), (1.4, 1, .14)) for x, y in ((-.5, -.5), (.15, -.72), (.6, -.4))]; paraguas(.92, -.4, 1.05)
def paraguas(x, y, h, c=RO):
    def f(): giro([(0, 1), (.1, .98), (.38, .82), (.56, .58), (.53, .6), (.36, .78), (0, .94)], pl(c), n=8*6); col(0, 0, .1, .025, .95, tabla(0, 1)); curva(suave([(0, 0, .14), (.02, 0, .03), (.12, 0, .02), (.14, 0, .1)], 7), .03, tabla(0, 1)); bola(0, 0, 1.02, .04, oro_())
    grupo(f, (x, y, 0), 10, h, ry=8)
def torre(x, y, w, d, h, c, s=0, pl_=None):
    bq(x, y, 0, w, d, h, pl(c), .03); bq(x, y, h, w*.7, d*.7, .1, pl(BL), .02); random.seed(s+int(h*50)); n = max(2, int(w/.15)); f = max(3, int(h/.2))
    for i in range(n):
        for j in range(f):
            if random.random() < .85: bq(x+((i+.5)/n-.5)*w*.86, y-d/2-.005, .1+j*(h-.14)/f, w*.86/n*.56, .03, (h-.14)/f*.55, brilla(random.choice(('#ffd982', '#ffe9b4', '#9fe0ff')), 1.6), 0)
def u22():  # la ciudad
    torre(-.62, .35, .5, .5, 1.5, AZ, 1); torre(0, .42, .52, .5, 2.05, '#c9434a', 2); torre(.62, .3, .5, .5, 1.25, '#e9a53a', 3); torre(-.98, -.12, .44, .42, .8, '#37a08c', 4); torre(1.02, -.12, .42, .42, .72, MO, 5); col(0, .42, 2.05, .025, .38, metal())
    lam(rr(2.5, .06, .02), .5, pl('#4a4c5a', .8), 0, -.62, .03, .01); [bq(x, -.62, .05, .22, .05, .02, pl(BL), 0) for x in (-.8, -.4, 0, .4, .8)]; grupo(coche, (-.35, -.66, .06), 0, .27); arbol(.55, -.2, .55, VE, .18, 3); arbol(-.42, -.2, .5, VE, .16, 5); bq(0, -.2, 0, .3, .2, .2, pl(BL))
def panda(x, y, h, rz=0):
    def f():
        b, n = pl('#fbf7ee', .8, 0), pl('#1e1c24', .8, 0); bola(0, 0, .52, .52, b, (1, .92, 1)); bola(0, -.05, 1.18, .44, b, (1.12, .95, .95)); [bola(s*.36, .03, 1.52, .15, n) for s in (1, -1)]; [bola(s*.18, -.42, 1.2, .115, n, (.85, .5, 1.15)) for s in (1, -1)]; [bola(s*.17, -.475, 1.22, .035, pl(BL, .05)) for s in (1, -1)]; bola(0, -.47, 1.07, .06, n, (1.3, .8, .8)); curva([(.08*u, -.47, 1.0-.03*(1-u*u)) for u in (-1, -.5, 0, .5, 1)], .012, n)
        [bola(s*.46, -.22, .66, .17, n, (.8, 1.3, 1.3)) for s in (1, -1)]; [bola(s*.34, -.42, .16, .2, n, (1, 1.1, 1)) for s in (1, -1)]; [bola(s*.34, -.6, .17, .1, pl(RS), (1, .4, 1)) for s in (1, -1)]; curva([(.0, -.5, .5), (.5, -.52, 1.0)], .04, pl('#7cc552')); [grupo(lambda: bola(0, 0, .12, .1, pl('#5aa83c'), (.4, .16, 1.3)), (.44, -.52, .94), 0, 1, ry=a) for a in (-50, 10, 60)]
    grupo(f, (x, y, 0), rz, h/1.65)
def u23(): panda(-.22, .1, 1.95, 4); conejo(.9, -.45, .92)
def conejo(x, y, h):
    def f(): b = pl('#f0c9a0', .8, 0); bola(0, 0, .3, .3, b, (1, 1.1, 1)); bola(0, -.12, .68, .24, b); [curva([(s*.1, -.08, .84, .8), (s*.16, -.02, 1.08, 1.1), (s*.17, 0, 1.26, .6)], .075, b) for s in (1, -1)]; [bola(s*.1, -.33, .72, .032, pl(NE, .05)) for s in (1, -1)]; bola(0, -.35, .65, .035, pl(RS)); bola(0, .3, .28, .1, pl(BL, .9, 0)); [bola(s*.14, -.26, .08, .1, b, (1, 1.3, .8)) for s in (1, -1)]
    grupo(f, (x, y, 0), -12, h/1.28)
def nota(x, y, z, e, c, doble=False):
    def f(): bola(0, 0, 0, .13, pl(c), (1.25, .7, .95)); curva([(.13, 0, .02), (.13, 0, .62)], .03, pl(c)); (bola(.5, 0, .06, .13, pl(c), (1.25, .7, .95)), curva([(.63, 0, .08), (.63, 0, .68)], .03, pl(c)), curva([(.13, 0, .6), (.63, 0, .66)], .06, pl(c))) if doble else curva(suave([(.13, 0, .62), (.3, 0, .48), (.27, 0, .3)], 6), .035, pl(c))
    grupo(f, (x, y, z), 0, e)
def u24():  # música: guitarra española y notas
    def g():
        s = [(v[0], v[1]) for v in suave([Vector(q) for q in ((0, 0, 0), (.34, .05, 0), (.47, .3, 0), (.38, .58, 0), (.29, .74, 0), (.35, .95, 0), (.3, 1.16, 0), (.1, 1.24, 0))], 6)]
        q = s+[(-a, b) for a, b in s[::-1]]; lam(q, .26, pl('#d98436', .2, 1), 0, 0, 0, .04); cil(0, -.135, .74, .16, .02, pl('#2a130a'), 'Y', 0); toro(0, -.14, .74, .18, .025, oro_()); bq(0, -.15, .34, .36, .05, .07, pl('#3a1a0c'), .02); bq(0, -.12, .9, .13, .08, 1.05, pl('#3a1a0c'), .02); bq(0, -.1, 1.92, .2, .09, .3, tabla(0, 2), .03); [bola(s_*.14, -.08, z, .035, oro_()) for s_ in (1, -1) for z in (1.98, 2.07, 2.16)]; [curva([(x, -.18, .38), (x, -.18, 1.95)], .006, oro_()) for x in (-.045, -.015, .015, .045)]
    grupo(g, (-.1, .12, .05), -6, .98, ry=10); nota(.62, -.1, .95, .95, RO, True); nota(-.95, -.05, .9, .85, AM); nota(.95, -.55, .3, .7, '#54b8e8')
def u25():  # tecnología: portátil y móvil
    bq(-.18, -.2, .02, 1.7, 1.02, .1, metal('#b9c4d4', .35), .04); [bq(-.18+(i-5)*.14, -.36+j*.14, .115, .11, .11, .02, pl(NE), .01) for i in range(11) for j in range(4)]; bq(-.18, -.58, .115, .46, .2, .012, metal('#9aa6b8'), .01)
    pantalla(-.18, .36, .1, 1.7, 1.12, '#aab6c8', '#2f7fd6', 0, -12, lambda w, h: ([bq(-.45, -.09, .3+.2*k, .5-.1*k, .02, .08, brilla('#ffffff', 1.4), .01) for k in range(3)], lam([(-.12, -.16), (.18, 0), (-.12, .16)], .03, brilla('#ffd24a', 2), .4, -.09, .56, .005)))
    pantalla(1.02, -.55, .06, .46, .86, NE, '#ff7aa8', -14, -14, lambda w, h: [lam(rr(.13, .13, .03), .03, brilla(c, 1.6), x, -.09, z, .005) for x, z, c in ((-.1, .6, '#ffffff'), (.1, .6, '#ffd24a'), (-.1, .4, '#63e0a0'), (.1, .4, '#6ac2ff'))]); [toro(-.98, .3, .9+.0*k, .12+.14*k, .03, brilla('#9fe0ff', 2.2), (math.pi/2, 0, 0)) for k in ()]
def u26():  # aficiones: tienda de campaña, hoguera y cometa
    def t():
        for s in (1, -1): v = [(0, 1.15), (s*.86, 0), (s*.78, 0), (0, 1.03)]; lam(v if s < 0 else v[::-1], 1.25, pl(NA if s > 0 else '#e06a1a', .8, 0), 0, 0, 0, .01)
        lam([(-.74, 0), (.74, 0), (0, 1.0)], .04, pl('#ffd68a', .8, 0), 0, .5, 0, .01); [lam(v, .04, pl('#c9560f', .8, 0), 0, -.62, 0, .01) for v in ([(-.78, 0), (-.34, 0), (0, 1.02)], [(.34, 0), (.78, 0), (0, 1.02)])]
    grupo(t, (-.35, .1, 0), -12); hoguera(.72, -.62, .55); grupo(lambda: (lam([(0, -.42), (.28, .08), (0, .4), (-.28, .08)], .04, pl(RO)), lam([(0, -.42), (0, .4), (-.28, .08)], .05, pl(AM)), curva(suave([(0, 0, -.42), (.12, 0, -.62), (-.06, 0, -.8), (.1, 0, -1.0)], 8), .015, pl(AZ))), (.86, .3, 1.85), 0, 1, ry=18)
def hoguera(x, y, e):
    def f():
        for k in range(6): a = TAU*k/6; curva([(.42*math.cos(a), .42*math.sin(a), .04), (.05*math.cos(a), .05*math.sin(a), .5)], .075, tabla(0, k))
        for (r, h, c, i) in ((.3, 1.0, '#ff6a1a', 2.4), (.2, .74, '#ffb02a', 3.2), (.11, .5, '#fff0a0', 4)): giro([(0, .1), (r*.8, .16), (r, .3), (r*.62, h*.6), (r*.2, h*.86), (0, h+.05)], brilla(c, i), (0, -.05*(1.0-h)*4, 0), 24)
        bolas([(.55*math.cos(a), .55*math.sin(a), .06, .13, (1, 1, .8)) for a in [TAU*k/9 for k in range(9)]], pl('#8d8794', .8, 0))
    grupo(f, (x, y, 0), 0, e)
def maleta(x, y, w, h, c, rz=0):
    def f():
        bq(0, 0, .06, w, w*.42, h, pl(c), .1); [bq(s*w*.28, 0, .06, w*.07, w*.44, h+.005, pl('#5e3820'), .01) for s in (1, -1)]; curva(suave([(-w*.16, 0, h+.05), (-w*.15, 0, h+.24), (w*.15, 0, h+.24), (w*.16, 0, h+.05)], 6), .035, pl('#5e3820')); [bola(s*w*.36, sy*w*.12, .05, .06, pl(NE)) for s in (1, -1) for sy in (1, -1)]
        cil(w*.02, -w*.22, h*.62, w*.12, .02, pl(AM), 'Y', .005); lam(astro_(5, w*.08, w*.04), .03, pl(RO), w*.02, -w*.225, h*.62, .004)
    grupo(f, (x, y, 0), rz)
def palmera(x, y, h):
    pts = suave([(x, y, 0), (x+.12*h, y, .4*h), (x+.1*h, y, .75*h), (x+.02*h, y, h)], 10); curva([(*p, 1-.4*i/len(pts)) for i, p in enumerate(pts)], .085, tabla(1, 3))
    for k in range(8):
        a = TAU*k/8+.2; L = .62*h/1.6; vs = []; me = D.meshes.new('p'); fs = []
        for i in range(9): t = i/8; w = .16*math.sin(math.pi*min(1, t*.92+.06)); px, py, pz = x+.02*h+math.cos(a)*L*t*1.25, y+math.sin(a)*L*t*1.25, h+.24*math.sin(t*2.4)-.42*t*t; vs += [(px-math.sin(a)*w, py+math.cos(a)*w, pz-.06), (px, py, pz), (px+math.sin(a)*w, py-math.cos(a)*w, pz-.06)]
        for i in range(8): fs += [(i*3+j, i*3+j+1, i*3+j+4, i*3+j+3) for j in (0, 1)]
        me.from_pydata(vs, [], fs); o = D.objects.new('p', me); C.collection.objects.link(o); me.materials.append(pl('#3fae5a', .5)); o.modifiers.new('s', 'SOLIDIFY').thickness = .02
    [bola(x+.02*h+.09*math.cos(a), y+.09*math.sin(a), h-.06, .07, pl('#7a4a22')) for a in (0, 2.1, 4.2)]
def u27():  # vacaciones: maleta, palmera y flotador
    cil(0, -.05, .005, 1.3, .04, pl('#f3d9a0', .9, 0), 'Z', .02); palmera(-.62, .35, 1.8); maleta(.2, -.05, 1.05, .82, AZ, -8); grupo(lambda: [toro(0, 0, 0, .3, .12, pl(BL)), [bola(.3*math.cos(a), 0, .3*math.sin(a), .125, pl(RO), (1, 1.02, 1)) for a in [TAU*k/6 for k in range(6)]]], (-.62, -.72, .36), 12, .85, rx=-18); bola(.92, -.75, .19, .19, pl(AM))
def u28():  # rutina: despertador, taza y cepillo
    grupo(lambda: (reloj(.72, '#22a0b8', 7, 0), [grupo(lambda: giro([(0, .16), (.14, .13), (.22, 0), (.18, 0), (0, .08)], oro_()), (s*.42, 0, .74), 0, 1.15, ry=s*28) for s in (1, -1)], curva([(0, 0, .72), (0, 0, .96)], .03, metal()), bola(0, 0, .98, .07, oro_()), [curva([(s*.4, 0, -.6), (s*.56, 0, -.9)], .07, oro_()) for s in (1, -1)]), (-.25, .05, .94), -5, 1.08)
    col(.98, -.42, 0, .2, .46, pl(BL)); toro(.98, -.42, .3, .205, .025, pl(AZ), (0, 0, 0)); curva([(.98, -.4, .1), (1.12, -.4, 1.05)], .035, pl(RO)); bq(1.06, -.4, .92, .12, .1, .16, pl(BL), .02); curva([(.95, -.45, .1), (.78, -.45, .98)], .035, pl(VE)); bq(.84, -.45, .84, .12, .1, .16, pl(BL), .02)
def u29():  # restaurante: campana de plata, copa y cubiertos
    cil(0, 0, .3, 1.12, .1, pl(RO, .8, 0), 'Z', .03); giro([(1.12, .32), (1.16, .1), (1.2, 0), (1.17, 0), (1.1, .3)], pl('#b01f2c', .8, 0)); cil(-.12, 0, .39, .72, .05, pl(BL), 'Z', .02); toro(-.12, 0, .41, .7, .025, oro_(), (0, 0, 0)); giro([(0, .62), (.24, .59), (.45, .42), (.55, .16), (.56, 0), (.54, 0)], metal('#e4ebf2', .1), (-.12, 0, .43)); bola(-.12, 0, 1.1, .085, oro_())
    giro([(0, 0), (.17, 0), (.17, .02), (.03, .05), (.025, .34), (.12, .42), (.2, .58), (.17, .82), (.155, .82), (.18, .58), (0, .4)], cristal('#ffffff', .5), (.82, .15, .35)); giro([(0, .4), (.11, .44), (.175, .56), (.17, .64), (0, .64)], pl('#a01030', .05, 1), (.82, .15, .35)); curva([(.72, -.45, .39), (.78, -.05, .39)], .03, metal()); curva([(-.98, -.42, .39), (-.98, .0, .39)], .03, metal()); [curva([(-.98+d, .0, .39), (-.98+d, .14, .39)], .012, metal()) for d in (-.04, 0, .04)]
def cubo(x, y, z, t, c, s, rz=0, tl=.3): grupo(lambda: (bq(0, 0, 0, t, t, t, pl(c), t*.1), texto(s, 0, -t/2-.01, t*.5, tl, pl(BL), .025)), (x, y, z), rz)
def u30():  # los verbos: bloques -ar, -er, -ir
    cubo(-.68, .05, 0, .98, RO, '-ar', 7, .4); cubo(.5, .0, 0, .98, AZ, '-er', -7, .4); cubo(-.1, .05, .99, .98, VE, '-ir', 3, .4)
def u31():  # descripción física: alto y bajo junto a la regla
    muneco(-.45, .05, 1.95, VE, '#c9742a', 3, 'corto', 5); [toro(-.45+s*.13-.03, -.47, 1.5, .1, .018, pl(NE)) for s in (1, -1)]; muneco(.42, -.25, 1.25, RO, NE, 1, 'largo', -5); bq(1.05, .2, 0, .3, .12, 2.1, pl(AM), .02); [bq(1.05-.06*(k % 2), .13, .15+k*.19, .28-.12*(k % 2), .03, .03, pl(NE), 0) for k in range(10)]
def u32():  # el cine: claqueta, bobina y palomitas
    def cl(): lam(rr(1.5, .92, .06), .12, pl(NE), 0, 0, .46, .02); [bq(0, -.07, z, 1.24, .02, .025, pl(BL), 0) for z in (.26, .5)]; bq(-.2, -.07, .0+.08, .025, .02, .18, pl(BL), 0); grupo(lambda: (lam(rr(1.5, .22, .03), .13, pl(BL), .75, 0, 0, .02), [lam([(x, -.11), (x+.16, -.11), (x+.28, .11), (x+.12, .11)], .14, pl(NE), 0, 0, 0, .005) for x in (.12, .5, .88, 1.18)]), (-.75, 0, 1.03), 0, 1, ry=-16)
    grupo(cl, (-.2, .2, .08), -6, 1.1); lam([(-.24, 0), (.24, 0), (.33, .62), (-.33, .62)], .5, pl(BL), .82, -.5, 0, .03); [lam([(x, 0), (x+.08, 0), (x+.1+x*.3, .62), (x+x*.3, .62)], .52, pl(RO), .82, -.5, 0, .005) for x in (-.2, -.03, .14)]; random.seed(2); bolas([(.82+random.uniform(-.27, .27), -.5+random.uniform(-.2, .2), .66+random.uniform(0, .16), random.uniform(.07, .11), (1, 1, 1)) for _ in range(34)], pl('#fdf0c0', .8, 0))
    grupo(lambda: (cil(0, 0, 0, .4, .1, metal('#aab4c4', .3), 'Y', .02), [cil(.22*math.cos(a), -.03, .22*math.sin(a), .09, .1, pl(NE), 'Y', .005) for a in [TAU*k/5 for k in range(5)]], bola(0, -.05, 0, .06, oro_())), (-.86, -.62, .4), 14)
def u33():  # comparar: la balanza, grande y pequeño
    usa(p_balanza, (0, .05, 0), 2.1); bola(-.95, -.62, .14, .14, pl(AZ)); bola(.92, -.62, .28, .28, pl(AZ))
def u34():  # futuro próximo: cohete que despega
    def f():
        giro([(0, .32), (.24, .32), (.34, .5), (.38, .85), (.32, 1.25), (.16, 1.58), (0, 1.74)], pl(BL)); giro([(.302, 1.3), (.16, 1.585), (0, 1.75), (0, 1.76), (.17, 1.59), (.318, 1.3)], pl(RO)); toro(0, 0, .52, .345, .035, pl(RO), (0, 0, 0)); cil(0, -.35, 1.0, .15, .1, pl('#2fa6e0', .05, 1), 'Y'); toro(0, -.4, 1.0, .15, .035, oro_())
        for k in range(3): grupo(lambda: lam([(0, .78), (.0, .4), (.34, .1), (.36, .34)][::-1], .09, pl(RO), .3, 0, 0, .03), (0, 0, 0), k*120-90)
        for r, h, c, i in ((.2, .52, '#ff7a1a', 3), (.12, .36, '#ffe08a', 4)): giro([(0, .32), (r, .32), (r*.7, .32-h*.5), (0, .32-h)], brilla(c, i), n=24)
    grupo(f, (0, .1, .42), 0, .98, ry=7); random.seed(3); bolas([(random.uniform(-.85, .75), random.uniform(-.55, .5), random.uniform(.05, .2), random.uniform(.15, .3), (1, 1, .8)) for _ in range(26)], pl('#f4f0fa', .9, 0)); [lam(astro_(5, .13, .06), .05, brilla('#ffd95a', 2), x, 0, z, .01) for x, z in ((-.75, 1.5), (.85, 1.15), (-.6, .95))]
def u35():  # preposiciones: bola encima, dentro, debajo, al lado de la caja
    c = tabla(2, 2); [bq(s*.52, 0, .42, .07, .8, .8, c, .01) for s in (1, -1)]; bq(0, .38, .42, 1.1, .07, .8, c, .01); [bq(0, 0, z, 1.12, .84, .07, c, .01) for z in (.42, 1.2)]; [col(a*.45, b*.3, 0, .06, .42, c) for a in (1, -1) for b in (1, -1)]
    bola(0, -.0, 1.55, .27, pl(RO)); bola(0, -.05, .73, .24, pl(AM)); bola(0, -.2, .2, .2, pl(VE)); bola(1.02, -.25, .27, .27, pl(AZ)); grupo(lambda: flecha(RO, .5, .12, .08), (.45, -.1, 1.72), 0, 1, ry=155)
def u36():  # pronombres de objeto: diana y flecha
    grupo(lambda: ([cil(0, -.02*k, 0, r, .14, pl(c), 'Y', .02) for k, (r, c) in enumerate(((.95, RO), (.75, BL), (.55, RO), (.35, BL), (.17, AM)))]), (0, .15, 1.12), -12); [curva([(s*.35, .25, 1.0), (s*.72, .3, 0)], .055, tabla(0, 1)) for s in (1, -1)]
    grupo(lambda: (curva([(0, 0, 0), (0, -1.25, 0)], .035, tabla(1, 1)), [lam([(0, -.02), (.16, .06), (.16, .1), (0, .1)], .3, pl(AZ), 0, -1.1, 0, .005) if s else lam([(0, -.02), (0, .1), (-.16, .1), (-.16, .06)], .3, pl(AZ), 0, -1.1, 0, .005) for s in (0, 1)]), (.0, .02, 1.12), 32, 1, rx=16)
def u37():  # presente regular: cuaderno y lápiz
    grupo(lambda: (bq(0, 0, 0, 1.35, .14, 1.62, pl(VE), .05), bq(.04, -.05, .05, 1.25, .1, 1.52, pl(BL, .8, 0), .02), [bq(.1, -.11, .25+.2*k, .92, .02, .03, pl('#8fb8d8', .8, 0), 0) for k in range(6)], [toro(-.62, -.03, .18+.21*k, .09, .022, metal(), (0, 0, 0)) for k in range(7)], texto('-o', .12, -.12, 1.22, .3, pl(RO), .02)), (-.1, .2, .06), -5, 1.08, rx=-10); lapiz(.72, -.55, 1.55)
def lapiz(x, y, L, c=AM, ry=24):
    grupo(lambda: (giro([(0, 0), (.02, .05), (.11, .3), (0, .3)], pl('#f0c890'), n=24), giro([(0, 0), (.02, .05), (.045, .12), (0, .13)], pl(NE), n=24), col(0, 0, .3, .11, .95, pl(c)), col(0, 0, 1.25, .115, .1, metal()), col(0, 0, 1.35, .105, .15, pl(RS), .04)), (x-.35, y, .02), 0, L/1.5, ry=ry)
def u38():  # verbos irregulares: el rayo
    p = [(.12, 1), (-.52, -.08), (-.08, -.08), (-.3, -1), (.52, .2), (.06, .2), (.42, 1)]; grupo(lambda: lam(p[::-1] if 0 else p, .3, pl(AM, .2, .8), 0, 0, 1.05, .05), (.05, 0, .06), -8, 1.02); bolas([(x, .15, z, r, (1, .8, .8)) for x, z, r in ((-.75, 1.75, .3), (-.4, 1.95, .36), (.05, 1.98, .34), (.5, 1.95, .36), (.86, 1.75, .28))], pl('#7a70b8', .9, 0)); [lam(astro_(4, .16, .05), .05, brilla('#fff0a0', 3), x, -.4, z, .005) for x, z in ((-.78, .8), (.85, .95), (.62, .35))]
def u39():  # pretérito perfecto: lista hecha
    def f():
        lam(rr(1.35, 1.8, .1), .12, tabla(2, 1), 0, 0, .9, .03); lam(rr(1.14, 1.5, .04), .04, pl(BL, .8, 0), 0, -.08, .84, .01); bq(0, -.08, 1.62, .5, .12, .2, metal(), .04)
        for k in range(3): z = 1.28-.42*k; lam(rr(.26, .26, .05), .04, pl(VE), -.36, -.11, z, .01); curva([(-.45, -.15, z), (-.38, -.15, z-.07), (-.25, -.15, z+.09)], .028, pl(BL)); bq(.16, -.11, z-.035, .58, .03, .07, pl('#8a7a66', .8, 0), .02)
    grupo(f, (0, .1, .06), -6, 1.06, rx=-8); [bola(x, -.72, .13, .13, pl(c)) for x, c in ((-.95, RO), (.98, AM))]
def u40():  # indicaciones: mapa con ruta y brújula
    def f():
        for k in range(4): grupo(lambda: bq(.24, 0, 0, .5, 1.25, .03, pl('#bfe3b0' if k % 2 else '#d8f0c0', .7, 0), .005), (-1+.48*k, 0, .02 if k % 2 else .2), 0, 1, ry=-20 if k % 2 else 20)
        curva(suave([(-.85, -.35, .22), (-.4, -.05, .15), (-.1, -.3, .28), (.3, .1, .12), (.62, .25, .24)], 9), .035, pl(RO))
    grupo(f, (0, -.2, .1), -4, 1.12, rx=18); grupo(lambda: (giro([(0, 0), (.06, .12), (.27, .52), (.3, .7), (.21, .88), (0, .95)], pl(RO)), bola(0, -.18, .68, .13, pl(BL))), (.62, .15, .4), 0, 1.15); grupo(lambda: (cil(0, 0, 0, .34, .14, oro_(), 'Y'), cil(0, -.06, 0, .28, .05, pl(BL), 'Y'), lam([(0, .22), (.06, 0), (-.06, 0)], .04, pl(RO), 0, -.1, 0, .005), lam([(0, -.22), (-.06, 0), (.06, 0)], .04, pl(AZ), 0, -.1, 0, .005)), (-.9, -.8, .36), 10, 1, rx=-16)
# ================= B1 =================
def foto(x, z, c, ry=0, y=0):
    def f(): lam(rr(.62, .74, .03), .04, pl(BL, .5), 0, 0, 0, .01); lam(rr(.5, .5, .02), .03, pl(c), 0, -.02, .07, .005); lam([(-.25, -.18), (.25, -.18), (.25, -.02), (.08, .12), (-.06, -.04), (-.16, .04), (-.25, -.05)], .03, pl('#2f6f68'), 0, -.03, .02, .005); bola(.12, -.04, .22, .055, pl(AM), (1, .4, 1))
    grupo(f, (x, y, z), 0, 1, ry=ry)
def u41():  # indefinido: cámara y fotos ya hechas
    [col(s*1.12, .3, 0, .04, 1.95, tabla(0, 1)) for s in (1, -1)]; curva(suave([(-1.12, .3, 1.9), (0, .3, 1.72), (1.12, .3, 1.9)], 9), .016, pl(NE)); [foto(x, z, c, r, .28) for x, z, c, r in ((-.68, 1.38, '#f2a15a', 5), (.02, 1.32, '#7ec4ea', -3), (.7, 1.4, '#e98aa4', 4))]
    grupo(lambda: (bq(0, 0, 0, 1.0, .42, .6, pl(NE), .06), bq(0, 0, .42, 1.02, .43, .15, metal(), .02), bq(0, 0, .58, .34, .3, .12, metal(), .03), cil(0, -.28, .28, .24, .22, pl('#3a3a46'), 'Y', .03), toro(0, -.38, .28, .22, .03, metal()), cil(0, -.36, .28, .17, .06, pl('#1f4f8a', .03, 1), 'Y'), col(-.36, 0, .57, .07, .08, pl(RO)), bq(.36, -.2, .45, .16, .05, .1, brilla('#fff4d0', 2), .01)), (0, -.55, 0), -8, 1.12)
def u42():  # imperfecto: el gramófono de antes
    bq(-.05, .05, 0, 1.15, .95, .48, tabla(0, 3), .06); bq(-.05, .05, .0, 1.25, 1.05, .1, tabla(0, 1), .03); cil(-.05, .05, .52, .46, .05, pl(NE, .15), 'Z'); [toro(-.05, .05, .545, r, .006, pl('#4a4a58'), (0, 0, 0)) for r in (.4, .33, .26)]; cil(-.05, .05, .55, .14, .02, pl(RO), 'Z'); curva([(.62, .05, .25), (.82, .05, .25), (.82, -.1, .25)], .03, metal())
    curva(suave([(-.28, .1, .58), (-.1, .42, .62), (.25, .5, .85), (.22, .45, 1.2)], 9), .06, oro_()); grupo(lambda: bocina(oro_(), .72, 1.0, .07), (.22, .5, 1.12), -14, 1, rx=-24); nota(-.95, -.35, .85, .8, RO); nota(.95, -.55, .55, .7, AZ)
def bola_cristal(x, y, z, r, c='#8a5ae0'):
    m = mt('orbe', lambda: (lambda q: q.fin(Base_Color=q.rampa(q.ruido(q.pos(), 1.8, 5, 1.6), [(.3, '#3b1c9a'), (.5, c), (.66, '#8fe3ff'), (.8, '#ffffff')]), Roughness=.03, Coat_Weight=1, Emission_Color=srgb(c), Emission_Strength=.35))(M('orbe'))); return bola(x, y, z, r, m)
def u43():  # futuro simple: la bola de cristal
    giro([(0, 0), (.78, 0), (.8, .1), (.62, .2), (.5, .3), (.56, .42), (.5, .46), (0, .4)], tabla(0, 1)); toro(0, 0, .44, .53, .05, oro_(), (0, 0, 0)); toro(0, 0, .08, .8, .035, oro_(), (0, 0, 0)); bola_cristal(0, 0, 1.18, .82); [lam(astro_(4, t, t*.3), .04, brilla('#fff3b0', 4), x, y, z, .005) for x, y, z, t in ((-.98, -.3, 1.7, .2), (1.0, -.3, 1.45, .17), (.85, -.4, .62, .13), (-.95, -.5, .75, .12))]; lam(astro_(5, .2, .09), .05, brilla('#ffe28a', 3), -.1, -.82, 1.25, .01)
def u44():  # imperativo: el megáfono
    def f(): bocina(pl(RO), .78, 1.25, .2); grupo(lambda: toro(0, 0, 0, .8, .05, oro_()), (0, -1.25, 0)); cil(0, .14, 0, .24, .32, pl(BL), 'Y', .05); cil(0, .32, 0, .17, .1, pl(NE), 'Y', .03); curva([(0, -.1, -.2), (0, .02, -.72)], .085, pl(NE)); bola(0, -.95, 0, .22, pl(BL))
    grupo(f, (-.42, .25, 1.12), 48, .98, rx=-8); [grupo(lambda: bq(0, 0, 0, .1, .1, l, pl(AM), .04), (x, -.5, z), 0, 1, ry=a) for x, z, a, l in ((.92, 1.55, 40, .42), (1.02, 1.22, 78, .4), (.94, .82, 112, .36))]
def u45():  # subjuntivo: el deseo a la estrella
    grupo(lambda: lam(astro_(5, .72, .34), .3, pl(AM, .2, .8), 0, 0, 0, .1), (.32, 0, 1.42), 0, 1, ry=-12); [curva(suave([(.02-.05*k, .1, 1.2-.16*k), (-.55, .1, .9-.2*k), (-1.12, .1, .45-.13*k)], 8), .06-.012*k, brilla(c, 2)) for k, c in enumerate(('#ffd24a', '#ff8ab0', '#7ac8ff'))]; [bola(.32+s*.16, -.17, 1.46, .045, pl(NE)) for s in (1, -1)]; curva([(.32+.1*u, -.18, 1.32-.05*(1-u*u)) for u in (-1, -.5, 0, .5, 1)], .018, pl(NE)); muneco(.72, -.55, .85, AZ, NE, 0, 'coletas', -10, {1: (.05, .35), -1: (.05, .35)})
def mascara(c, c2, feliz, x, y, z, ry=0, rz=0, e=1):
    def f():
        p = [(.5*math.cos(a)*(1-.12*(math.sin(a) < 0)*abs(math.sin(a))), .62*math.sin(a)*(1.12 if math.sin(a) < 0 else .86)) for a in [TAU*k/48 for k in range(48)]]; lam(p, .2, pl(c), 0, 0, 0, .09); s = 1 if feliz else -1
        for k in (1, -1): curva([(k*.2+.1*u, -.12, .1+s*.06*(1-u*u)) for u in (-1, -.5, 0, .5, 1)], .035, pl(NE)); curva([(k*.2+.13*u, -.12, .28+.05*(1-u*u)-s*.02*u*k) for u in (-1, 0, 1)], .022, pl(c2)); bola(k*.3, -.1, -.1, .08, pl(c2), (1, .3, .8))
        curva([(.22*u, -.13, -.26-s*.13*(1-u*u)+(.0 if feliz else -.08)) for u in [i/6-1 for i in range(13)]], .045, pl(c2))
    grupo(f, (x, y, z), rz, e, ry=ry)
def u46():  # condicional: las dos máscaras del teatro
    mascara(BL, RO, True, -.42, -.12, 1.12, -10, 6, 1.18); mascara('#3a78c9', '#14264a', False, .52, .16, 1.24, 12, -8, 1.1); curva(suave([(-.85, 0, 1.6), (-1.1, 0, 1.0), (-.95, 0, .3)], 8), .05, pl(RO)); curva(suave([(.95, .16, 1.7), (1.18, .16, 1.1), (1.02, .16, .35)], 8), .05, pl(AM)); bq(0, .1, 0, 1.7, .7, .2, tabla(0, 1), .05); bq(0, .1, .17, 1.76, .76, .05, oro_(), .01)
def u47():  # si…: el camino que se divide
    for s, c in ((1, AZ), (-1, RO)): curva([(*p[:2], .02) for p in suave([(0, -1.35, 0), (0, -.7, 0), (s*.35, -.1, 0), (s*.95, .55, 0)], 9)], .17, pl('#d9c39a', .9, 0))
    col(0, .15, 0, .065, 2.0, tabla(1, 2)); grupo(lambda: flecha(AZ, 1.12, .34, .12), (.5, .06, 1.68), -8); grupo(lambda: flecha(RO, 1.12, .34, .12), (-.5, .06, 1.22), 8, 1, ry=180); texto('SI', .4, -.03, 1.68, .24, pl(BL), .02, 90, -8); texto('NO', -.4, -.03, 1.22, .24, pl(BL), .02, 90, 8); bola(0, .15, 2.03, .1, oro_())
def u48():  # pluscuamperfecto: el pasado dentro del pasado, muñecas encajadas
    def m(h, c, c2):
        giro([(0, 0), (.36, 0), (.45, .2), (.46, .5), (.36, .82), (.31, .95), (.35, 1.15), (.29, 1.38), (0, 1.5)], pl(c, .15, .9)); bola(0, -.13, 1.16, .235, pl(PIEL[3], .4)); bola(0, -.02, 1.28, .29, pl(NE), (1, .92, .66)); [bola(s*.085, -.345, 1.17, .03, pl(NE)) for s in (1, -1)]; curva([(.05*u, -.36, 1.05+.02*u*u) for u in (-1, 0, 1)], .013, pl(RO)); [bola(.1*math.cos(a), -.45, .5+.1*math.sin(a), .065, pl(c2)) for a in [TAU*k/5 for k in range(5)]]; bola(0, -.48, .5, .05, pl(AM)); toro(0, 0, .04, .37, .03, oro_(), (0, 0, 0))
    for x, y, h, c, c2 in ((-.68, .15, 1.95, RO, BL), (.2, -.02, 1.4, AZ, BL), (.82, -.25, .98, VE, BL), (1.18, -.62, .62, AM, RO)): grupo(lambda: m(h, c, c2), (x, y, 0), 0, h/1.5)
def u49():  # imperfecto de subjuntivo: reloj de arena
    [cil(0, 0, z, .7, .16, tabla(0, 1), 'Z', .04) for z in (.08, 1.98)]; [toro(0, 0, z, .7, .035, oro_(), (0, 0, 0)) for z in (.12, 1.94)]; [col(.58*math.cos(a), .58*math.sin(a), .12, .04, 1.8, oro_()) for a in (.5, 2.6, 4.71)]
    giro([(.0, .16), (.42, .17), (.48, .35), (.4, .7), (.09, .98), (.075, 1.03), (.09, 1.08), (.4, 1.36), (.48, 1.71), (.42, 1.89), (0, 1.9)], cristal('#dff2fa', .12)); giro([(0, .19), (.4, .2), (.41, .34), (.2, .56), (0, .66)], pl(NA, .8, 0)); giro([(0, 1.08), (.1, 1.1), (.34, 1.35), (.38, 1.5), (0, 1.46)], pl(NA, .8, 0)); col(0, 0, .5, .018, .6, pl(NA), 0); [lam(astro_(4, .15, .05), .04, brilla('#fff3b0', 3), x, -.3, z, .005) for x, z in ((-.95, 1.5), (.98, .8))]
def u50():  # estilo indirecto: lo que uno dice, otro lo cuenta
    muneco(-.78, -.1, 1.15, RO, NE, 0, 'corto', 25); muneco(.78, -.1, 1.15, AZ, MA, 1, 'largo', -25); bocadillo(-.42, .15, 1.72, 1.0, .62, BL, -1); texto('«»', -.42, .02, 1.72, .5, pl(RO), .03); bocadillo(.62, .3, 1.66, .8, .56, AM, 1); puntos(.62, .18, 1.66, NE, .05, .19)
# ================= B2 =================
def u51():  # medio ambiente: molino de viento, árbol y brote
    giro([(0, 0), (.12, 0), (.06, 1.55), (0, 1.55)], pl(BL), (-.42, .3, 0)); bola(-.42, .24, 1.6, .1, pl(BL)); [grupo(lambda: lam([(-.03, .05), (.07, .12), (.05, .55), (0, .82), (-.03, .5)], .05, pl(BL), 0, 0, 0, .01), (-.42, .1, 1.6), 0, 1, ry=k*120+18) for k in range(3)]; bola(-.42, .06, 1.6, .06, pl(RO)); arbol(.62, .2, 1.4, VE, .5, 4); arbol(.05, .45, .9, '#7cc552', .3, 2)
    grupo(lambda: (giro([(0, 0), (.24, 0), (.32, .3), (.35, .3), (.35, .38), (0, .34)], pl('#c9683a')), curva([(0, 0, .34), (0, 0, .7)], .03, pl(VE)), [grupo(lambda: bola(.18, 0, 0, .17, pl('#6fd05a'), (1.1, .5, .25)), (0, 0, .68), r, 1, ry=-25) for r in (0, 180)]), (-.25, -.7, 0), 0, 1.05)
def u52():  # modismos: el loro que habla como un nativo
    curva([(-1.05, .1, .42), (.75, .1, .5)], .07, tabla(0, 1)); [col(x, .1, 0, .06, .45, tabla(0, 1)) for x in (-.95, .65)]
    def l():
        r, a, v = pl(RO), pl(AM), pl(AZ); bola(0, 0, .55, .36, r, (.9, .9, 1.35)); bola(0, -.05, 1.12, .29, r); bola(.0, -.24, 1.14, .16, pl(BL), (1.2, .5, .9)); grupo(lambda: giro([(0, .26), (.05, .2), (.11, .08), (.12, 0), (0, 0)], pl(NE), n=24), (0, -.3, 1.16), 0, 1, rx=145)
        [bola(s*.14, -.28, 1.2, .05, pl(BL)) for s in (1, -1)]; [bola(s*.145, -.32, 1.2, .028, pl(NE, .05)) for s in (1, -1)]; [grupo(lambda: (bola(0, 0, .55, .2, v, (.4, 1, 1.9)), bola(s*.03, -.02, .72, .15, a, (.45, 1, 1.4))), (s*.32, .05, 0)) for s in (1, -1)]; [curva([(x, .15, .3, 1), (x*1.6, .3, -.35, .5)], .07, m) for x, m in ((-.1, r), (0, v), (.1, a))]; [curva([(.02*k, 0, 1.36), (.06*k, .08, 1.58)], .035, m) for k, m in ((-1, r), (0, a), (1, r))]
    grupo(l, (-.3, .05, .48), 16); bocadillo(.68, .2, 1.72, .86, .6, BL, -1); texto('¡olé!', .68, .07, 1.72, .19, pl(RO), .02)
def u53():  # falsos amigos: señal de atención
    t = [(-.98, -.6), (.98, -.6), (0, 1.08)]
    def red(p, r=.16):
        q = [];
        for i in range(3):
            a, b, c = Vector(p[i-1]), Vector(p[i]), Vector(p[(i+1) % 3]); u, v = b+(a-b).normalized()*r*1.7, b+(c-b).normalized()*r*1.7
            q += [tuple(u*(1-s)**2+b*2*s*(1-s)+v*s*s) for s in [k/8 for k in range(9)]]
        return q
    grupo(lambda: (lam(red(t), .18, pl(RO), 0, 0, 0, .04), lam([(x*.8, z*.8+.02) for x, z in red(t)], .2, pl(AM), 0, 0, 0, .02), giro([(0, -.02), (.055, -.02), (.11, .5), (0, .53)], pl(NE), (0, -.12, .06)), bola(0, -.12, -.16, .1, pl(NE))), (0, .15, 1.0), -5, 1.02); col(0, .25, 0, .06, .6, metal()); mascara(BL, MO, True, -.88, -.62, .42, -8, 10, .6); mascara(BL, MO, False, .88, -.62, .42, 8, -10, .6)
def u54():  # expresiones de tiempo: cronómetro
    grupo(lambda: (reloj(.9, AZ, 0, 9, metal()), cil(0, 0, 1.02, .11, .26, metal(), 'Z', .03), cil(0, 0, 1.18, .17, .13, pl(RO), 'Z', .03), grupo(lambda: cil(0, 0, .98, .08, .22, metal(), 'Z', .02), (0, 0, 0), 0, 1, ry=36), lam([(0, 0)]+[(.55*math.sin(a), .55*math.cos(a)) for a in [-.0-1.57*k/12 for k in range(13)]], .03, pl('#ffb0a0'), 0, -.15, 0, .003)), (0, .05, .98), -8, 1); bq(0, .1, 0, .9, .42, .1, tabla(0, 1))
def toldo(x, y, z, w, c, d=.45, n=7):
    for k in range(n):
        m = pl(c if k % 2 == 0 else BL, .7, 0); xx = x+(k+.5-n/2)*w/n; grupo(lambda: (bq(0, 0, 0, w/n, d, .05, m, .005)), (xx, y, z), 0, 1, rx=28); cil(xx, y-d*.46, z-.21, w/n/2, .05, m, 'Y', .005)
def u55():  # tiendas: tienda con toldo
    bq(0, .25, 0, 1.9, .9, 1.45, pl(CR, .6), .03); bq(0, .25, 1.45, 2.0, 1.0, .12, pl(RO), .03); toldo(0, -.32, 1.08, 1.9, RO); bq(-.36, -.21, .3, .95, .05, .58, brilla('#ffe3a0', 1.5), .01); [bola(-.68+.21*k, -.28, .38, .09, pl(c)) for k, c in enumerate((RO, AM, VE, MO))]; bq(.6, -.21, 0, .4, .06, .88, pl(AZ), .02); bola(.72, -.26, .42, .035, oro_()); grupo(lambda: (lam(rr(1.0, .32, .1), .1, pl(AZ), 0, 0, 0, .03), texto('TIENDA', 0, -.07, 0, .15, pl(BL), .015)), (0, -.2, 1.74))
    grupo(lambda: (bq(0, 0, 0, .42, .24, .46, pl(RS), .02), toro(0, -.0, .5, .11, .02, pl(NE))), (.98, -.72, 0), -10)
def u56():  # el banco: columnas y monedas
    [bq(0, .15, .1*k, 2.1-.16*k, 1.2-.12*k, .1, pl('#e8dcc6', .5), .02) for k in range(3)]; bq(0, .3, .3, 1.35, .62, .82, pl('#d9c8a8', .6), .02); [(col(x, -.12, .3, .085, .8, pl(BL, .4)), bq(x, -.12, 1.07, .24, .24, .06, pl(BL), .01)) for x in (-.66, -.22, .22, .66)]; bq(0, .12, 1.13, 1.75, .86, .13, pl(BL), .02); lam([(-.92, 0), (.92, 0), (0, .48)], .82, pl(BL), 0, .12, 1.26, .03); lam([(-.66, .06), (.66, .06), (0, .38)], .84, pl(VE), 0, .1, 1.26, .01); cil(0, -.34, 1.42, .12, .05, oro_(), 'Y'); bq(0, -.02, .3, .3, .05, .6, tabla(0, 1), .01)
    moneditas(-.85, -.85, 0, 5, .19, 1); moneditas(-.42, -.95, 0, 3, .19, 2); moneditas(.85, -.85, 0, 7, .19, 3)
def u57():  # el hotel: timbre de recepción y llave
    bq(0, .1, 0, 1.9, 1.0, .22, tabla(0, 3), .05); cil(-.28, .05, .27, .66, .1, pl(NE, .2, 1), 'Z', .03); giro([(0, .58), (.22, .55), (.44, .38), (.56, .1), (.58, 0), (.55, 0)], oro_(), (-.28, .05, .34)); col(-.28, .05, .9, .05, .1, metal()); cil(-.28, .05, 1.03, .1, .07, metal(), 'Z', .03)
    grupo(lambda: llave(.95), (.92, -.42, .06), -8, 1); lam(rr(1.3, .36, .1), .1, pl(RO), 0, .5, 1.62, .03); texto('HOTEL', 0, .42, 1.62, .22, pl(AM), .02); [col(s*.5, .52, .2, .03, 1.28, oro_()) for s in (1, -1)]; [lam(astro_(5, .09, .04), .04, pl(AM), x, .5, 1.96, .005) for x in (-.4, -.2, 0, .2, .4)]
def llave(h=1.2, c=None):
    m = c or oro_()
    def f(): toro(0, 0, 1.2, .26, .075, m); curva([(0, 0, .95), (0, 0, .05)], .07, m); [bq(.15, 0, z, .24, .12, .11, m, .02) for z in (.06, .27)]; toro(0, 0, .92, .08, .035, m, (0, 0, 0))
    return grupo(f, (0, 0, 0), 0, h/1.5)
def u58():  # el aeropuerto: avión y torre de control
    lam(rr(2.7, .08, .03), .6, pl('#4a4c5a', .8), 0, -.62, .02, .01); [bq(x, -.62, .05, .26, .06, .02, pl(BL), 0) for x in (-1, -.5, 0, .5, 1)]; grupo(avion, (.02, -.35, 1.18), 12, .92, ry=-12, rx=8); giro([(0, 0), (.2, 0), (.13, .9), (.3, 1.05), (0, 1.05)], pl(BL), (-.72, .52, 0)); giro([(0, 1.05), (.34, 1.05), (.4, 1.32), (0, 1.32)], pl('#20405e', .05, 1), (-.72, .52, 0), 8*4); cil(-.72, .52, 1.37, .42, .09, pl(RO), 'Z'); col(-.72, .52, 1.4, .02, .35, metal())
def u59():  # la salud: botiquín y fonendoscopio
    bq(-.1, .2, 0, 1.6, .7, 1.12, pl(BL), .12); curva(suave([(-.42, .2, 1.1), (-.38, .2, 1.36), (.18, .2, 1.36), (.22, .2, 1.1)], 7), .055, pl(RO)); cruz(-.1, -.17, .58, .72, pl(RO), .08); m = pl('#22405e', .3)
    curva(suave([(.35, -.35, 1.35), (.42, -.5, .8), (.68, -.62, .52), (.95, -.5, .8), (.98, -.35, 1.35)], 9), .04, m); curva(suave([(.68, -.62, .52), (.6, -.75, .25), (.2, -.85, .1), (-.2, -.88, .08)], 9), .04, m); cil(-.32, -.88, .08, .19, .1, metal(), 'Z', .02); cil(-.32, -.88, .14, .13, .03, pl(BL), 'Z', .01); [bola(x, -.35, 1.38, .06, pl(NE)) for x in (.35, .98)]
def u60():  # la educación: pizarra y libros
    [col(s*.72, .35, 0, .05, 1.9, tabla(1, 1)) for s in (1, -1)]; lam(rr(1.95, 1.22, .06), .12, tabla(1, 2), 0, .28, 1.2, .03); lam(rr(1.72, 1.0, .03), .05, pl('#1f5a48', .9, 0), 0, .2, 1.2, .01); texto('A B C', 0, .16, 1.36, .28, pl(BL, .9, 0), .01); curva([(-.6+1.2*u, .16, 1.0+.05*math.sin(u*18)) for u in [i/40 for i in range(41)]], .015, pl(AM, .9, 0)); libro3(-.55, -.55, 0, .85, .5, .15, RO, 5); libro3(-.52, -.55, .15, .78, .46, .14, AZ, -7); libro3(-.55, -.55, .29, .7, .44, .13, AM, 3); bola(-.5, -.55, .58, .17, pl('#d63030')); curva([(-.5, -.55, .72), (-.47, -.55, .86)], .02, tabla(0, 1)); lapiz(.85, -.6, .95)
def u61():  # la entrevista: dos sillas y la mesa con el CV
    bq(0, .05, .62, 1.15, .72, .08, tabla(0, 1), .03); [col(a*.5, .05+b*.28, 0, .04, .62, metal()) for a in (1, -1) for b in (1, -1)]; muneco(-.95, .1, 1.4, AZ, NE, 0, 'corto', 55); muneco(.95, .1, 1.4, '#3a3a4a', MA, 1, 'mono', -55); lam([(-.05, .05), (.05, .05), (.07, -.2), (0, -.28), (-.07, -.2)], .05, pl(RO), -.72, -.12, .68, .005); hoja_papel(0, .1, .72, .56, .72, 4, -14); bola(0, .06, 1.24, .07, pl('#88aaaa')); bq(-.1, -.7, 0, .62, .26, .42, pl(MA), .06); toro(-.1, -.7, .46, .1, .025, pl('#5e3820'))
def u62():  # cartas formales: sobre lacrado y pluma
    def f(): lam(rr(1.75, 1.15, .06), .14, pl('#f6e2b8', .7), 0, 0, .6, .03); curva([(-.84, -.09, 1.14), (0, -.1, .52), (.84, -.09, 1.14)], .022, pl('#b8965a')); curva([(-.84, -.09, .06), (-.2, -.09, .66)], .016, pl('#b8965a')); curva([(.84, -.09, .06), (.2, -.09, .66)], .016, pl('#b8965a')); cil(0, -.12, .54, .22, .09, pl(RO, .2, .8), 'Y', .03); toro(0, -.17, .54, .14, .02, pl('#e85a5a'))
    grupo(f, (-.1, .1, .1), -6, 1.12, rx=-10); col(.88, -.62, 0, .2, .3, pl('#1f3a6a', .1, 1)); toro(.88, -.62, .3, .14, .03, oro_(), (0, 0, 0)); grupo(lambda: (curva([(0, 0, 0), (.06, 0, .6), (.24, 0, 1.4)], .018, pl(BL)), lam([(.04, .42), (.2, .5), (.36, .95), (.34, 1.42), (.24, 1.46), (.08, 1.05), (-.02, .7)], .03, pl('#4f9be8'), 0, 0, 0, .005)), (.88, -.62, .15), 0, 1.02)
def u63():  # opinar y debatir: dos atriles frente a frente
    def a(c, rz, x):
        def f(): lam([(-.34, 0), (.34, 0), (.42, .82), (-.42, .82)], .42, pl(c), 0, 0, 0, .04); bq(0, .0, .8, .95, .52, .08, pl(BL), .03); curva(suave([(.1, -.1, .88), (.1, -.14, 1.05), (.0, -.2, 1.12)], 6), .02, pl(NE)); bola(0, -.2, 1.13, .055, pl(NE)); lam(astro_(5, .17, .08), .05, pl(AM), 0, -.22, .42, .01)
        grupo(f, (x, -.22, 0), rz); muneco(x*1.0, .35, 1.62, c, NE if x < 0 else MA, 0 if x < 0 else 2, 'corto' if x < 0 else 'largo', rz)
    a(AZ, 22, -.72); a(RO, -22, .72); bocadillo(-.62, .4, 1.98, .72, .42, '#cfe4ff', -1); bocadillo(.62, .4, 1.98, .72, .42, '#ffd0c8', 1); texto('SÍ', -.62, .28, 1.98, .2, pl(AZ), .02); texto('NO', .62, .28, 1.98, .2, pl(RO), .02)
def u64():  # medios: televisor y periódico
    bq(-.12, .2, .22, 1.65, .7, 1.18, tabla(1, 2), .12); lam(rr(1.1, .85, .16), .06, pl(NE), -.3, -.16, .82, .02); lam(rr(1.0, .75, .14), .05, brilla('#59b6ea', 1.2), -.3, -.19, .82, .01); muneco_tv = grupo(lambda: (bola(0, 0, .22, .16, pl(PIEL[0]), (1, .3, 1)), bola(0, .01, .28, .17, pl(NE), (1, .28, .8)), lam([(-.24, -.18), (.24, -.18), (.18, .04), (-.18, .04)], .06, pl(RO), 0, 0, 0, .02)), (-.3, -.24, .68)); [cil(.5, -.16, z, .085, .08, oro_(), 'Y', .02) for z in (1.12, .88)]; [bq(.5, -.16, .4+.08*k, .24, .04, .03, pl(NE), 0) for k in range(4)]; [curva([(-.12, .2, 1.4), (-.12+s*.4, .2, 1.95)], .022, metal()) for s in (1, -1)]; [bola(-.12+s*.4, .2, 1.95, .05, pl(RO)) for s in (1, -1)]; [curva([(-.12+a*.6, .2+b*.2, .25), (-.12+a*.72, .2+b*.25, 0)], .045, tabla(0, 1)) for a in (1, -1) for b in (1, -1)]
    grupo(lambda: (bq(0, 0, 0, .95, .7, .12, pl('#efe8d8', .9, 0), .03), grupo(lambda: (texto('NOTICIAS', 0, 0, 0, .125, pl(NE), .005, 0), [bq(-.22, -.1-.07*k, 0, .4, .025, .01, pl('#777777'), 0) for k in range(5)], bq(.22, -.24, 0, .36, .28, .012, pl('#6a9ac0'), 0)), (0, .2, .125))), (.62, -.82, .0), -14, .98, rx=14)
def u65():  # gastronomía: la paella
    cil(0, 0, .12, 1.12, .16, metal('#4a4a52', .35), 'Z', .05); toro(0, 0, .2, 1.12, .045, metal('#6a6a74', .3), (0, 0, 0)); [grupo(lambda: toro(0, 0, 0, .2, .05, pl(RO)), (s*1.22, 0, .22), 90) for s in (1, -1)]; random.seed(6); cil(0, 0, .2, 1.04, .06, pl('#f0b428', .8, 0), 'Z', .02); bolas([(r*math.cos(a), r*math.sin(a), .24, random.uniform(.03, .05), (1.5, 1, .8)) for r, a in [(1.0*math.sqrt(random.random()), random.uniform(0, TAU)) for _ in range(520)]], pl('#f7c640', .7, 0))
    for k in range(6): a = TAU*k/6+.3; grupo(lambda: (curva([(.17*math.cos(t), .17*math.sin(t), 0, 1.15-.75*t/4.4) for t in [4.4*i/16 for i in range(17)]], .078, pl('#f2684a', .3, .8)), [curva([(.17, 0, .02), (.3, -.14*s, .08)], .01, pl('#c83a2a')) for s in (1, .4)]), (.62*math.cos(a), .62*math.sin(a), .34), k*60)
    for k in range(5): a = TAU*k/5+.75; grupo(lambda: (bola(0, 0, 0, .13, pl('#20242e', .15, 1), (1.5, .8, .5)), bola(0, .02, .05, .09, pl('#f7a25a'), (1.4, .7, .4))), (.36*math.cos(a), .36*math.sin(a), .33), k*70)
    for k in range(4): a = TAU*k/4+.1; grupo(lambda: (cil(0, 0, 0, .19, .06, pl('#ffe23a'), 'Y', .01), cil(0, -.01, 0, .155, .062, pl('#fff6b0'), 'Y', .005)), (.92*math.cos(a), .92*math.sin(a), .32), 90+math.degrees(a), 1, rx=20)
    bolas([(r*math.cos(a), r*math.sin(a), .28, .05, (1, 1, 1)) for r, a in [(.95*math.sqrt(random.random()), random.uniform(0, TAU)) for _ in range(38)]], pl(VE)); [curva([(x, .1, .5), (x+.05, .12, .72), (x-.03, .14, .95), (x+.04, .16, 1.15)], .02, pl('#ffffff', .9, 0)) for x in (-.3, .05, .4)]
def u66():  # fiestas: piñata de estrella, guirnalda y maracas
    [col(s*1.08, .35, 0, .045, 2.1, pl(AM)) for s in (1, -1)]; g = suave([(-1.08, .35, 2.05), (0, .35, 1.72), (1.08, .35, 2.05)], 10); curva(g, .015, pl(NE)); [lam([(-.11, 0), (.11, 0), (0, -.24)][::-1], .03, pl([RO, AM, VE, AZ, RS, NA, MO][i]), g[2+i*2+i//2][0], .33, g[2+i*2+i//2][2], .005) for i in range(7)]
    bola(0, 0, 1.02, .32, pl(RS)); cs = [RO, AM, VE, AZ, MO, NA, '#22a0b8']
    for k in range(7): grupo(lambda: (giro([(0, .8), (.08, .62), (.21, .2), (0, .2)], pl(cs[k])), [toro(0, 0, z, r, .025, pl(BL), (0, 0, 0)) for z, r in ((.38, .155), (.55, .1))], bola(0, 0, .82, .055, pl(AM))), (0, 0, 1.02), 0, 1, ry=k*360/7)
    [grupo(lambda: (bola(0, 0, .55, .2, pl(c), (1, 1, 1.15)), toro(0, 0, .55, .2, .02, pl(AM), (0, 0, 0)), curva([(0, 0, .4), (0, 0, 0)], .045, tabla(1, 1))), (x, -.7, .08), 0, 1, ry=r) for x, r, c in ((-.72, -28, RO), (.72, 28, VE))]; random.seed(1); [bola(random.uniform(-1, 1), random.uniform(-1, .2), .02, .035, pl(random.choice(cs))) for _ in range(26)]
def carrito(c=RO):
    m = metal('#d5dde6', .2); w = lambda z: (.42+.16*z, .3+.08*z)
    for k in range(5): z = k/4; a, b = w(z); curva([(-a, -b, .5+.55*z), (a, -b, .5+.55*z), (a, b, .5+.55*z), (-a, b, .5+.55*z), (-a, -b, .5+.55*z)], .02 if k < 4 else .035, m if k < 4 else pl(c))
    for i in range(7): u = i/6*2-1; [curva([(u*w(0)[0], s*w(0)[1], .5), (u*w(1)[0], s*w(1)[1], 1.05)], .014, m) for s in (1, -1)]
    bq(0, 0, .48, .84, .6, .03, m, 0); curva(suave([(-.58, 0, 1.05), (-.78, 0, 1.2), (-.86, 0, 1.22)], 5), .035, pl(c)); curva([(-.86, -.3, 1.22), (-.86, .3, 1.22)], .045, pl(c)); [curva([(-.4, y, .5), (-.45, y, .2), (.4, y, .2)], .025, m) for y in (-.26, .26)]; [(cil(x, y, .11, .11, .07, pl(NE), 'Y'), cil(x, y, .11, .05, .08, pl(c), 'Y')) for x in (-.4, .38) for y in (-.26, .26)]
def paquete(x, y, z, t, rz=0): grupo(lambda: (bq(0, 0, 0, t, t*.85, t*.72, pl('#cf9a5c', .8, 0), .02), bq(0, 0, 0, t*.2, t*.86, t*.725, pl('#f0dcb0'), .003), lam([(-.1*t, 0), (.1*t, 0), (0, .16*t)], .01, pl(RO), t*.3, -t*.43, t*.3, .001)), (x, y, z), rz)
def u67():  # compras online: el carrito sale de la pantalla
    pantalla(0, .42, .12, 2.0, 1.45, '#3a4256', '#4aa3ec', 0, -6, lambda w, h: ([bq(-.66+.44*k, -.09, 1.08, .36, .02, .2, brilla(c, 1.5), .01) for k, c in enumerate(('#ffffff', '#ffe08a', '#ffc0cf', '#c6f0d0'))])); bq(0, .5, 0, .8, .5, .12, metal('#aab6c8')); grupo(lambda: (carrito(), paquete(-.12, 0, .62, .42, 8), paquete(.2, .05, .72, .34, -14)), (-.05, -.42, 0), -16, 1.02); grupo(lambda: (lam(rr(.5, .3, .06), .06, pl(AM), 0, 0, 0, .01), texto('€', 0, -.04, 0, .2, pl(NE), .01)), (.92, -.6, .3), -10, 1, ry=12)
def u68():  # alquilar un piso: llave grande con llavero de casa
    grupo(lambda: llave(1.95), (-.42, .1, .08), 0, 1, ry=-14); toro(-.86, .05, 1.82, .16, .03, metal()); casita(.62, -.12, 1.02, .66, CR, RO, -8); hoja_papel(-.25, -.72, .03, .62, .55, 3, -62, 8)
def carita(x, y, z, r, c, tipo, rz=0):
    def f():
        bola(0, 0, 0, r, pl(c, .25, .8)); Y = lambda a, b: -math.sqrt(max(0, r*r-a*a-b*b))-.005
        for s in (1, -1): a, b = s*r*.34, r*.22; bola(a, Y(a, b), b, r*.105, pl(NE, .1), (1, .5, 1.4)); (curva([(s*r*(.18+.34*t), Y(s*r*(.18+.34*t), r*(.42+.16*t)), r*(.42+.16*t)) for t in (0, .5, 1)], r*.05, pl(NE)) if tipo == 'enfado' else None)
        q = {'risa': -1, 'pena': 1, 'enfado': .7}[tipo]; curva([(r*.42*u, Y(r*.42*u, -r*.34+q*r*.2*(1-u*u)-q*r*.08), -r*.34+q*r*.2*(1-u*u)-q*r*.08) for u in [i/8-1 for i in range(17)]], r*.055, pl(NE))
        if tipo == 'pena': bola(r*.42, Y(r*.42, -r*.05), -r*.05, r*.1, pl('#4fb4f0', .05, 1), (1, .6, 1.4))
        if tipo == 'risa': [bola(s*r*.6, Y(s*r*.6, -r*.08), -r*.08, r*.13, pl(NA), (1, .4, .7)) for s in (1, -1)]
    grupo(f, (x, y, z), rz)
def u69(): carita(0, .15, 1.38, .66, AM, 'risa'); carita(-.72, -.25, .54, .54, '#4a90e0', 'pena', 14); carita(.72, -.25, .54, .54, RO, 'enfado', -14)
def u70():  # personalidad: un perfil con lo que lleva dentro
    p = suave([(-.3, .0), (-.28, .3), (-.52, .55), (-.72, .95), (-.66, 1.4), (-.3, 1.75), (.18, 1.8), (.55, 1.58), (.66, 1.2), (.84, .9), (.7, .8), (.72, .64), (.62, .56), (.62, .4), (.44, .3), (.3, .28), (.3, 0)], 1) if 0 else None
    q = [Vector((a, b, 0)) for a, b in ((-.34, 0), (-.3, .3), (-.52, .55), (-.72, .95), (-.66, 1.4), (-.3, 1.75), (.18, 1.8), (.55, 1.58), (.66, 1.2), (.86, .88), (.7, .8), (.73, .64), (.62, .55), (.62, .38), (.42, .28), (.32, .22), (.32, 0))]; s = [(v[0], v[1]) for v in suave(q, 6)]
    lam(s[::-1], .36, pl('#2aa39a'), -.05, .1, .12, .08); lam([(a*.0+.0, b) for a, b in []] or [(.52*math.cos(t)-.05, .5*math.sin(t)+1.2) for t in [TAU*k/40 for k in range(40)]], .06, pl('#d8f4ee'), -.05, -.1, .12, .02)
    def eng(x, z, r, c, n=8): cil(x, -.17, z, r, .12, pl(c), 'Y', .01); [grupo(lambda: bq(0, 0, r*.85, r*.42, .12, r*.42, pl(c), .01), (x, -.17, z), 0, 1, ry=360*k/n) for k in range(n)]; cil(x, -.22, z, r*.4, .08, pl(BL), 'Y', .005)
    eng(-.28, 1.45, .19, AM); eng(.16, 1.56, .13, NA, 7); lam(corazon2(.34), .12, pl(RO), .12, -.18, 1.16, .04); bq(-.05, .1, 0, 1.0, .6, .14, tabla(0, 1), .04)
def u71():  # negocios: buque de contenedores entre las dos orillas
    cil(0, -.02, .02, 1.34, .05, pl('#2a78b8', .08, 1), 'Z', .02); p = [(-1.12, .62), (-1.0, .1), (.86, .1), (1.22, .68)]; lam(p, .66, pl(AZ), 0, 0, 0, .06); lam([(-1.03, .24), (-1.0, .1), (.86, .1), (.94, .24)], .68, pl(RO), 0, 0, 0, .03); cs = [RO, AM, VE, NA, BL, MO]
    [bq(-.42+.4*i, y, .62+.25*j, .37, .27, .235, pl(cs[(i*2+j*3+(y > 0)*2) % 6], .6), .02) for i in range(4) for j in range(3 if i < 3 else 2) for y in (-.15, .15)]; bq(-.85, 0, .6, .36, .56, .7, pl(BL), .03); bq(-.8, 0, 1.12, .4, .6, .1, pl('#20405e', .05, 1), .01); col(-.9, 0, 1.3, .08, .3, pl(RO)); bandera(-.98, -.3, .62, .9, 'cn'); bandera(1.05, 0, .66, 1.05, 'es'); [curva([(x, -.55, .06), (x+.25, -.58, .08), (x+.5, -.55, .06)], .02, pl(BL)) for x in (-.9, -.1, .6)]
def bandera(x, y, z, h, q):
    col(x, y, z, .02, h, metal()); w, a = .5, .32
    if q == 'cn': lam([(0, 0), (w, 0), (w, a), (0, a)], .02, pl(RO), x, y, z+h-a, .003); lam(astro_(5, .09, .04), .03, pl('#ffe04a'), x+.12, y-.01, z+h-.12, .003)
    else: [lam([(0, b), (w, b), (w, b+c), (0, b+c)], .02, pl(k), x, y, z+h-a, .003) for b, c, k in ((0, .08, RO), (.08, .16, '#ffcb1f'), (.24, .08, RO))]
def u72():  # ciencia: matraz, átomo y tubos
    giro([(0, 0), (.5, 0), (.56, .07), (.5, .2), (.17, .78), (.15, 1.12), (.2, 1.16), (.16, 1.17), (.12, 1.12)], cristal('#dff4ff', .22), (-.45, -.1, 0)); giro([(0, .03), (.48, .03), (.52, .08), (.32, .46), (0, .46)], pl('#25c4a0', .08, 1), (-.45, -.1, 0)); [bola(-.45+x, -.35, z, r, pl('#a0ffe0', .05, 1)) for x, z, r in ((.05, .3, .05), (-.12, .24, .035), (.14, .2, .03))]; [bola(-.45+x, -.1, z, r, brilla('#8affdc', 1.2)) for x, z, r in ((0, 1.36, .07), (.08, 1.58, .05), (-.05, 1.76, .035))]
    for k in range(3): grupo(lambda: toro(0, 0, 0, .58, .025, oro_(), (0, 0, 0)), (.55, .2, 1.32), 0, 1, rx=68, ry=60*k)
    bola(.55, .2, 1.32, .17, pl(RO)); [bola(.55+.56*math.cos(a), .0, 1.32+.5*math.sin(a), .075, pl(AZ)) for a in (.5, 2.6, 4.7)]; bq(.55, -.45, 0, .9, .3, .1, tabla(1, 1)); bq(.55, -.45, .34, .9, .26, .05, tabla(1, 1), .01); [(col(.25+.3*k, -.45, .08, .075, .62, cristal('#eef8ff', .3)), col(.25+.3*k, -.45, .1, .06, .3+.08*k, pl(c, .08, 1))) for k, c in enumerate((RO, AM, MO))]; [col(.55+s*.43, -.45, 0, .03, .38, tabla(1, 1)) for s in (1, -1)]
def u73():  # arte y literatura: caballete y libro
    [curva([(s*.62, .0, 0), (s*.16, .28, 2.1)], .045, tabla(1, 1)) for s in (1, -1)]; curva([(0, .85, 0), (0, .3, 1.95)], .045, tabla(1, 1)); grupo(lambda: (lam(rr(1.42, 1.1, .03), .08, pl(BL), 0, 0, 0, .01), lam(rr(1.42, 1.1, .03), .05, oro_(), 0, .03, 0, .01), lam(rr(1.3, .98, .02), .03, pl('#f2a14a'), 0, -.04, 0, .003), bola(.25, -.05, .18, .17, pl('#ffe88a'), (1, .15, 1)), lam([(-.65, -.49), (.65, -.49), (.65, -.12), (.3, .06), (.05, -.14), (-.25, .12), (-.65, -.1)], .03, pl('#7a3f9a'), 0, -.05, 0, .003), lam([(-.65, -.49), (.65, -.49), (.65, -.3), (0, -.22), (-.65, -.3)], .03, pl('#2a5fa8'), 0, -.06, 0, .003)), (-.05, .02, 1.28), -4, 1, rx=-8); bq(-.05, -.05, .66, 1.3, .18, .06, tabla(1, 1), .01); usa(p_libro, (.72, -.68, 0), .85, -8); bola(-.75, -.75, .1, .1, pl(RO)); bola(-.52, -.85, .1, .1, pl(AZ))
def u74():  # conectores: eslabones de cadena
    def es(c, x, z, r, rx): grupo(lambda: curva([(.42*math.copysign(1, math.cos(a))*min(1, abs(math.cos(a))*1.0)+.2*math.copysign(1, math.cos(a)), 0, .3*math.sin(a)) for a in [TAU*k/64+.001 for k in range(65)]], .115, c), (x, 0, z), 0, 1, rx=rx, ry=r)
    es(pl(RO, .2, .9), -.7, .72, -28, 0); es(oro_(), 0, 1.1, -28, 90); es(pl(AZ, .2, .9), .7, 1.5, -28, 0); bq(-1.0, -.1, 0, .5, .5, .42, pl(CR), .05); texto('y', -1.0, -.36, .23, .3, pl(RO), .02); bq(.55, -.35, 0, .95, .5, .42, pl(CR), .05); texto('pero', .55, -.61, .21, .22, pl(AZ), .02)
def u75():  # ser y estar: dos mitades que se completan
    usa(p_espejo, (0, .1, 0), 1.95); texto('SER', -.92, -.62, .22, .24, pl(RO), .06, 90, 8); texto('ESTAR', .78, -.72, .22, .22, pl(AZ), .06, 90, -8)
def u76():  # por y para: la causa y la meta
    grupo(lambda: (flecha(RO, 1.75, .5, .24), texto('POR', .12, -.14, 0, .26, pl(BL), .02)), (-.12, .15, 1.42), 0, 1, ry=180) if 0 else None
    grupo(lambda: flecha(RO, 1.8, .46, .24), (-.1, .2, 1.45), 0, 1, ry=180); texto('POR', .05, .06, 1.45, .28, pl(BL), .02); grupo(lambda: flecha(AZ, 1.8, .46, .24), (.1, .05, .82), 0, 1); texto('PARA', -.08, -.09, .82, .26, pl(BL), .02); [col(x, .22, 0, .05, 1.7, tabla(0, 1)) for x in (-.35, .4)]
    grupo(lambda: (col(0, 0, 0, .025, .8, metal()), lam([(0, .5), (.38, .64), (0, .8)], .03, pl(AM), 0, 0, 0, .005)), (1.05, -.55, 0)); bola(-1.0, -.6, .15, .15, pl(RO))
def u77():  # la pasiva: la cadena de montaje, nadie dice quién lo hace
    bq(0, -.1, .34, 2.4, .72, .14, pl(NE, .6), .06); [cil(-1.05+.35*k, -.1, .41, .1, .74, metal(), 'Y') for k in (0, 6)]; [bq(s*.8, -.1, 0, .16, .6, .36, pl(AM), .02) for s in (1, -1)]; [paquete(-.78+.72*k, -.1, .48, .44) for k in range(3)]
    bq(0, .5, 0, .5, .4, 1.55, pl(RO), .05); curva([(0, .5, 1.5), (0, -.05, 1.62)], .1, pl(AM)); curva([(0, -.08, 1.62), (-.04, -.1, 1.15)], .07, metal()); bola(0, -.06, 1.62, .13, pl(NE)); [curva([(-.04, -.1, 1.16), (-.04+s*.14, -.1, 1.05), (-.04+s*.1, -.1, .92)], .03, metal()) for s in (1, -1)]; grupo(lambda: ([grupo(lambda: bq(0, 0, .22, .12, .1, .12, pl(AZ), .01), (0, 0, 0), 0, 1, ry=45*k) for k in range(8)], cil(0, 0, 0, .25, .1, pl(AZ), 'Y'), cil(0, -.03, 0, .1, .1, pl(BL), 'Y')), (.85, .5, 1.25), 0, 1.15); [bola(.0+.12*(k-1), .29, 1.2, .045, brilla(c, 3)) for k, c in enumerate(('#ff5a4a', '#ffd04a', '#5af08a'))]
def birrete(x, y, z, e=1):
    def f(): giro([(0, 0), (.42, 0), (.44, .3), (0, .34)], pl('#23315e')); grupo(lambda: bq(0, 0, 0, 1.25, 1.25, .08, pl('#2a3c74'), .02), (0, 0, .34), 45); bola(0, 0, .45, .06, oro_()); curva(suave([(0, 0, .45), (.5, -.35, .47), (.62, -.42, .25), (.62, -.42, .0)], 8), .025, oro_()); giro([(0, 0), (.09, 0), (.05, .22), (0, .24)], oro_(), (.62, -.42, -.2), 20)
    grupo(f, (x, y, z), 0, e, rx=8)
def u78():  # estudiar en España: birrete, diploma y pasaporte
    libro3(0, .15, 0, 1.45, .95, .24, RO, 4); libro3(.03, .15, .24, 1.35, .9, .22, AM, -5); birrete(0, .15, .52, 1.05); grupo(lambda: (cil(0, 0, .13, .13, 1.0, pl('#f8ecd0', .7), 'X', .02), cil(0, 0, .13, .14, .1, pl(RO), 'X', .01)), (-.55, -.78, 0), 10); bandera(1.12, .15, 0, 1.5, 'es'); grupo(lambda: (bq(0, 0, 0, .5, .68, .07, pl('#7a1830'), .03), grupo(lambda: toro(0, 0, 0, .12, .018, oro_(), (0, 0, 0)), (0, .05, .075)), bq(0, -.2, .07, .26, .04, .01, oro_(), 0)), (.75, -.82, .03), -14, 1, rx=18)
def u79():  # redes sociales: móvil con corazones y mensajes
    pantalla(-.1, .1, .08, 1.12, 1.9, NE, '#5a6df0', -8, -6, lambda w, h: (lam(rr(.8, .62, .05), .03, brilla('#ffd9a0', 1.3), 0, -.09, 1.2, .003), lam([(-.4, -.3), (.4, -.3), (.4, -.1), (.12, .08), (-.08, -.12), (-.4, .02)], .03, pl('#2f9a78'), 0, -.1, 1.2, .003), [bq(-.08, -.09, .62-.16*k, .62-.14*k, .02, .06, brilla('#ffffff', 1.4), .01) for k in range(2)]))
    lam(corazon2(.52), .18, pl(RO, .2, .8), .82, -.3, 1.66, .06); bocadillo(-.98, -.28, 1.4, .62, .44, VE, 1, .16); puntos(-.98, -.38, 1.4, BL, .04, .14); grupo(lambda: (cil(0, 0, 0, .27, .14, pl(AZ), 'Y', .04), texto('@', 0, -.09, .01, .28, pl(BL), .02)), (.92, -.5, .82), -8); bola(-.88, -.62, .16, .16, pl(AM))
def u80():  # DELE: la copa con laurel
    copa(0, .05, 0, 2.05); [([grupo(lambda: bola(0, 0, .12, .13, pl(VE), (.5, .28, 1.05)), (s*(.62+.36*math.sin(t*2.6)), 0, .22+1.3*t), 0, 1, ry=s*(60-100*t)) for t in [k/9 for k in range(10)]], curva([(s*(.62+.36*math.sin(t*2.6)), .02, .22+1.3*t) for t in [k/20 for k in range(21)]], .025, tabla(0, 1))) for s in (1, -1)]; lam(astro_(5, .26, .12), .08, pl(RO), 0, -.58, 1.52, .02); texto('B2', 0, -.42, .15, .2, pl(AM), .02)
# ================= ampliación =================
def u81(): usa(p_corazon, (-.1, .1, .08), 1.95, -5); carita(.92, -.55, .34, .34, AM, 'risa', -12)
def u82():  # mi barrio: calle de casas de colores
    casita(-.82, .3, .72, .95, '#f6b0a0', RO, 0, .7); casita(0, .36, .78, 1.25, '#a8d8ea', AZ, 0, .7); casita(.84, .3, .72, .85, '#f7dc8a', VE, 0, .7); lam(rr(2.5, .06, .02), .42, pl('#c9b48a', .9, 0), 0, -.5, .02, .01); arbol(-.42, -.28, .75, VE, .22, 2); farola(.42, -.3, 1.0); arbol(1.08, -.42, .5, VE, .17, 6); bq(-.95, -.78, .12, .5, .16, .05, tabla(1, 1), .01); [bq(-.95+s*.18, -.78, 0, .05, .14, .13, pl(NE), 0) for s in (1, -1)]; bq(-.95, -.7, .2, .5, .04, .16, tabla(1, 1), .01)
def farola(x, y, h): col(x, y, 0, .035, h, pl(NE)); col(x, y, 0, .08, .08, pl(NE)); bola(x, y, h+.1, .12, brilla('#ffe0a0', 3)); cil(x, y, h+.23, .12, .04, pl(NE), 'Z')
def caja_fruta(x, y, z, c, f, rz=0):
    def g(): [bq(0, s*.2, 0, .62, .03, .2, tabla(2, 1), .005) for s in (1, -1)]; [bq(s*.3, 0, 0, .03, .42, .2, tabla(2, 1), .005) for s in (1, -1)]; bq(0, 0, 0, .6, .4, .1, tabla(2, 1), 0); bolas([(-.2+.2*i, -.1+.2*j, .2, .11, f) for i in range(3) for j in range(2)]+[(-.1+.2*i, 0, .32, .1, f) for i in range(2)], pl(c))
    grupo(g, (x, y, z), rz, 1, rx=12)
def u83():  # el mercado: puesto de fruta y báscula
    [col(s*.98, .5, 0, .045, 1.75, tabla(1, 1)) for s in (1, -1)]; [col(s*.98, -.32, 0, .045, 1.45, tabla(1, 1)) for s in (1, -1)]; toldo(0, .05, 1.62, 2.15, VE, 1.05, 9) if 0 else None
    n = 9
    for k in range(n): m = pl(VE if k % 2 == 0 else BL, .7, 0); xx = (k-4)*2.2/n; grupo(lambda: bq(0, 0, 0, 2.2/n, 1.15, .05, m, .005), (xx, .08, 1.6), 0, 1, rx=17); cil(xx, -.47, 1.43, 1.1/n, .05, m, 'Y', .005)
    bq(0, .1, .0, 2.0, .85, .48, tabla(1, 2), .02); [caja_fruta(x, y, z, c, f) for x, y, z, c, f in ((-.66, -.1, .5, '#d63030', (1, 1, .95)), (0, -.1, .5, NA, (1, 1, 1)), (.66, -.1, .5, '#7cc552', (1, 1, 1)))]; [caja_fruta(x, .34, .72, c, f) for x, c, f in ((-.35, AM, (1.4, .8, .8)), (.38, MO, (.85, .85, .9)))]
    grupo(lambda: (bq(0, 0, 0, .5, .4, .1, pl(RO), .03), col(0, 0, .1, .04, .3, metal()), cil(0, 0, .42, .28, .05, metal(), 'Z', .02), cil(0, -.12, .22, .15, .08, pl(BL), 'Y'), curva([(0, -.17, .22), (.07, -.17, .3)], .015, pl(RO))), (.0, -.85, 0), 0, .9)
def u84():  # al teléfono: teléfono rojo de disco
    lam([(-.72, 0), (.72, 0), (.62, .32), (.36, .72), (-.36, .72), (-.62, .32)], .95, pl(RO, .15, 1), 0, .05, .04, .12); grupo(lambda: (cil(0, 0, 0, .42, .08, pl(BL), 'Y', .02), cil(0, -.05, 0, .16, .06, oro_(), 'Y'), [cil(.29*math.cos(a), -.045, .29*math.sin(a), .068, .04, pl(NE), 'Y', .005) for a in [math.radians(60+30*k) for k in range(10)]]), (0, -.5, .42), 0, 1, rx=-24)
    def au(): curva(suave([(-.78, 0, 0), (-.5, 0, .2), (0, 0, .26), (.5, 0, .2), (.78, 0, 0)], 8), .11, pl(RO, .15, 1)); [giro([(0, 0), (.24, 0), (.27, .06), (.2, .2), (0, .22)], pl(RO, .15, 1), (s*.78, 0, -.14)) for s in (1, -1)]
    grupo(au, (0, .05, 1.12), 0, 1, ry=-6); [bq(s*.34, .05, .74, .12, .4, .2, metal(), .03) for s in (1, -1)]; curva(suave([(-.6, -.3, .12), (-.85, -.55, .05), (-.55, -.72, .05), (-.95, -.85, .05), (-1.15, -.45, .05)], 9), .03, pl(NE)); [curva([(s*(1.0+.14*k), .05, 1.35-.16*k*0+.18*u*(1+.4*k)) for u in (-1, -.5, 0, .5, 1)], .03, pl(AM)) for s in (1, -1) for k in (0, 1)]
def u85():  # me duele: termómetro y tiritas
    muneco(-.42, .1, 1.75, '#7ab8d8', MA, 0, 'corto', 6); grupo(lambda: (toro(0, 0, 1.37, .335, .055, pl(BL), (0, 0, 0)), cruz(.0, -.37, 1.4, .16, pl(RO), .05)), (-.42, .1, .0), 6, 1.1667*1.0, rx=0) if 0 else None
    toro(-.42, .1, 1.44, .35, .06, pl(BL, .9, 0), (.1, 0, 0)); cruz(-.38, -.32, 1.47, .19, pl(RO), .05)
    grupo(lambda: (giro([(0, 0), (.2, .02), (.24, .18), (.15, .36), (.13, .42), (.13, 1.45), (.08, 1.55), (0, 1.57)], pl(BL, .1, 1)), bola(0, -.06, .19, .19, pl(RO, .1, 1)), curva([(0, -.115, .25), (0, -.115, 1.05)], .035, pl(RO)), [bq(.06, -.125, .5+.12*k, .08 if k % 2 else .05, .02, .02, pl(NE), 0) for k in range(8)]), (.62, .0, .04), 0, 1.15, ry=10); grupo(lambda: (lam(rr(.8, .28, .14), .06, pl('#eeb98a', .7), 0, 0, 0, .02), lam(rr(.26, .24, .03), .07, pl('#f8dcc0', .8), 0, 0, 0, .01), [bola(a, -.04, b, .015, pl(MA)) for a in (-.06, .06) for b in (-.05, .05)]), (.35, -.85, .12), 12, 1, rx=-55, ry=0); [grupo(lambda: (bola(-.07, 0, 0, .085, pl(RO)), cil(0, 0, 0, .083, .14, pl(BL), 'X', 0), bola(.07, 0, 0, .085, pl(BL))), (x, y, .09), r) for x, y, r in ((-.7, -.82, 20), (-.35, -.95, -30))]
def u86():  # contar anécdotas: libro del que sale la historia
    for s in (1, -1): grupo(lambda: (bq(s*.6, 0, 0, 1.2, 1.35, .07, pl(RO), .02), bq(s*.57, 0, .06, 1.1, 1.24, .15, pl('#f8ecd0', .8, 0), .04), [bq(s*.6, -.12-.12*k, .2, .75, .035, .015, pl('#a08a66'), 0) for k in range(4)]), (0, -.1, .1), 0, 1, ry=-s*9)
    bq(0, .15, .3, .52, .3, .62, pl('#f3d9a6'), .02); [(col(s*.38, .15, .28, .14, .92, pl('#f3d9a6'), .01), giro([(0, .42), (.2, 0), (0, 0)], pl(AZ), (s*.38, .15, 1.2), 24), bq(s*.38, .0, .72, .07, .04, .16, pl(NE), .01)) for s in (1, -1)]; bq(0, .15, .92, .2, .2, .4, pl('#f3d9a6'), .01); giro([(0, .4), (.2, 0), (0, 0)], pl(RO), (0, .15, 1.32), 24); bq(0, -.01, .3, .18, .04, .32, tabla(0, 1), .02); [lam(astro_(5, t, t*.45), .05, brilla('#ffd95a', 2.2), x, 0, z, .008) for x, z, t in ((-.85, 1.25, .13), (.85, 1.4, .15), (-.62, 1.75, .1), (.55, 1.9, .1))]; arbol(-.82, .1, .6, VE, .16, 2); arbol(.82, .05, .5, VE, .14, 3)
def u87():  # favores y disculpas: un ramo de flores
    giro([(0, 0), (.36, 0), (.42, .12), (.3, .5), (.26, .7), (.34, .86), (.3, .86), (.22, .7), (0, .6)], pl(AZ, .15, 1)); toro(0, 0, .85, .32, .035, oro_(), (0, 0, 0)); random.seed(8)
    for k, (x, y, z, c) in enumerate(((0, -.1, 1.62, RO), (-.42, -.05, 1.42, RS), (.42, -.05, 1.45, AM), (-.2, .2, 1.85, AM), (.24, .2, 1.84, RS), (-.62, .15, 1.15, BL), (.64, .12, 1.18, BL), (0, -.32, 1.22, NA))):
        curva([(x*.2, y*.2, .8), (x, y, z-.05)], .02, pl(VE)); bolas([(x+.13*math.cos(a), y+.0+.04*math.sin(a*2)-.02, z+.13*math.sin(a), .105, (1, .5, 1)) for a in [TAU*j/6 for j in range(6)]], pl(c, .6)); bola(x, y-.08, z, .075, pl(AM if c != AM else MA))
    [grupo(lambda: bola(0, 0, .18, .2, pl(VE), (.5, .2, 1)), (s*.2, 0, .85), 0, 1, ry=s*55) for s in (1, -1)]; grupo(lambda: (lam(rr(.66, .44, .05), .05, pl(BL), 0, 0, 0, .01), lam(corazon2(.24), .05, pl(RO), 0, -.03, 0, .01)), (.72, -.68, .26), -12, 1, rx=-14)
def u88():  # hipótesis: la gran interrogación
    p = suave([(-.42, 0, 1.5), (-.36, 0, 1.86), (0, 0, 2.02), (.4, 0, 1.84), (.4, 0, 1.45), (.06, 0, 1.16), (0, 0, .78)], 10); curva(p, .17, pl(MO, .2, .9)); bola(0, 0, .3, .2, pl(MO, .2, .9)); [grupo(lambda: (bq(0, 0, 0, .52, .52, .52, pl(BL), .08), [bola(a, -.265, b+.26, .05, pl(c)) for a, b in q]), (x, y, 0), r) for x, y, r, c, q in ((-.82, -.45, 16, RO, ((0, 0), (-.13, .13), (.13, -.13))), (.82, -.45, -20, NE, ((-.12, .12), (.12, .12), (-.12, -.12), (.12, -.12), (0, 0))))]; [texto('?', x, .1, z, t, pl(c), .04) for x, z, t, c in ((-.9, 1.2, .36, AM), (.92, 1.5, .42, NA))]
def u89():  # tú o usted: gorra o sombrero de copa
    muneco(-.62, .1, 1.35, AZ, NE, 0, 'corto', 8, {1: (.08, .5)}); grupo(lambda: (giro([(0, .3), (.2, .26), (.31, .1), (.32, 0), (0, 0)], pl(RO)), bola(0, -.3, .02, .27, pl(RO), (1, .95, .12)), bola(0, 0, .31, .04, pl(BL))), (-.62, .1, 1.16), 14)
    muneco(.6, .1, 1.62, '#3a3a4a', '#8a8a96', 1, 'corto', -8); grupo(lambda: (giro([(0, 0), (.5, 0), (.52, .04), (.32, .05), (.29, .25), (.33, .52), (0, .54)], pl(NE, .3, .6)), giro([(.318, .05), (.302, .17), (.29, .17), (.29, .05)], pl(RO))), (.6, .1, 1.42), 0, 1, ry=4); lam([(-.12, .07), (0, .01), (.12, .07), (.12, -.07), (0, -.01), (-.12, -.07)][::-1], .06, pl(RO), .56, -.2, .86, .01)
    grupo(lambda: (lam(rr(.5, .34, .08), .09, pl(BL), 0, 0, 0, .02), texto('TÚ', 0, -.06, 0, .2, pl(AZ), .015)), (-.72, -.72, .22), 8, 1.1); grupo(lambda: (lam(rr(.84, .34, .08), .09, pl(BL), 0, 0, 0, .02), texto('USTED', 0, -.06, 0, .15, pl(RO), .015)), (.6, -.72, .22), -8, 1.1)
def u90():  # gráficos y tendencias
    bq(0, .1, 0, 2.05, .8, .1, pl(BL), .03); [bq(-.75+.5*k, .1, .1, .36, .42, h, pl(c), .04) for k, (h, c) in enumerate(((.5, RO), (.82, AM), (1.1, VE), (1.55, AZ)))]; q = [(-.75, .82), (-.25, 1.2), (.25, 1.42), (.75, 1.95)]; curva([(x, -.15, z) for x, z in q], .035, oro_()); [bola(x, -.15, z, .085, pl(BL)) for x, z in q]; grupo(lambda: (cil(0, 0, 0, .36, .14, pl(NA), 'Y', .03), lam([(0, 0)]+[(.38*math.cos(a), .38*math.sin(a)) for a in [math.radians(90-110*k/14) for k in range(15)]][::1], .2, pl(MO), 0, -.02, 0, .02)), (-.72, -.78, .38), 10, 1, rx=-12)
TEMAS = {int(k[1:]): v for k, v in list(globals().items()) if k[0] == 'u' and k[1:].isdigit()}
