# El bloque de imprenta de la sala Palabras: marco, canto, dorso, placa del nombre y plato giratorio. Se montan en CSS 3D como una caja de verdad.
# Uso: python bloque.py SALIDA [marco canto dorso placa plato tecla]     luego: python publicar.py SALIDA
import os, sys
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, AQ+'/../unidades-arte']
from formas import *
from acabado import acaba, hornea, contra
def panel(w, h, r, y, g, mat): return placa_plana(rr(w, h, r), g, mat, y, .05)
def hueco(W, H, w, h, r, g, mat, y=0, bis=.05):
    # tabla con una ventana: anillo entre dos rectángulos de esquinas redondas
    a, b = rr(W, H, r), rr(w, h, r*.75); n = len(a); vs = [(x, y+s*g/2, z) for s in (-1, 1) for q in (a, b) for x, z in q]; f = []
    for i in range(n): j = (i+1) % n; f += [(i, j, n+j, n+i), (2*n+i, 3*n+i, 3*n+j, 2*n+j), (i, 2*n+i, 2*n+j, j), (n+i, n+j, 3*n+j, 3*n+i)]
    o = malla('hueco', vs, f, mat); m = o.modifiers.new('b', 'BEVEL'); m.width = bis; m.segments = 4; m.limit_method = 'ANGLE'; m.angle_limit = .6; w_ = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w_.keep_sharp = True; return o
def esquinas(W, H, y, l, e=1.):
    # cantonera de oro con su nube
    for sx in (1, -1):
        for sz in (1, -1):
            x, z = sx*W/2, sz*H/2; placa_plana([(x+sx*.05, z+sz*.05), (x-sx*.95*e, z+sz*.05), (x-sx*.80*e, z-sz*.13*e), (x-sx*.42*e, z-sz*.16*e), (x-sx*.16*e, z-sz*.42*e), (x-sx*.13*e, z-sz*.80*e), (x+sx*.05, z-sz*.95*e)][::sx*sz], .1, l, y, .03); bola(x-sx*.15*e, y-.07, z-sz*.15*e, .085*e, jade())
def b_marco():
    l = oro(); hueco(6, 6, 4.9, 4.9, .34, .5, rojo(), 0, .09); borde(rr(5.72, 5.72, .26), -.26, .035, l); hueco(5.16, 5.16, 4.86, 4.86, .26, .62, l, -.02, .05); esquinas(5.86, 5.86, -.3, l); return 6.06, 6.06
def b_canto():
    l = oro(); caja(0, 0, 0, 1.5, .5, 6, rojo(), .04); [caja(s*.68, -.24, 0, .1, .12, 6, l, .03) for s in (1, -1)]; [borde(rr(.86, 1.5, .2, 0, z), -.27, .03, l) for z in (-1.9, 0, 1.9)]; [voluta(.02, -.3, z, .19, 1, l, .16) for z in (-1.9, 0, 1.9)]; [caja(0, -.24, z, 1.5, .12, .1, l, .03) for z in (2.93, -2.93)]; return 1.5, 6
def b_dorso():
    l = oro(); panel(6, 6, .34, 0, .5, rojo()); borde(rr(5.72, 5.72, .26), -.26, .035, l); panel(5.0, 5.0, .26, -.06, .5, seda('#a50f1c')); borde(rr(5.0, 5.0, .26), -.3, .05, l); esquinas(5.86, 5.86, -.3, l); return 6.06, 6.06
def b_placa():
    # tablilla de barro cocido (las primeras letras sueltas, 活字) con filo de oro
    m = M('barro'); r = m.ruido(m.pos(), 1.3, 7, .5); f = m.ruido(m.pos(), 14, 4); b = m.fin(Base_Color=m.rampa(m.mate('ADD', m.mate('MULTIPLY', r, .8), m.mate('MULTIPLY', f, .2)), [(.3, '#f4dfb0'), (.6, '#fdf1d2'), (.8, '#fffaf0')]), Roughness=.5, Coat_Weight=.25, Normal=m.bump(f, .12, .02))
    l = oro(); panel(5, 2, .3, 0, .5, l); panel(4.78, 1.78, .22, -.08, .5, b); [bola(sx*2.28, -.32, sz*.78, .07, l) for sx in (1, -1) for sz in (1, -1)]; return 5.04, 2.04
def b_tecla():
    m = M('barro'); r = m.ruido(m.pos(), 1.3, 7, .5); b = m.fin(Base_Color=m.rampa(r, [(.3, '#f6e4bb'), (.6, '#fdf3d8'), (.8, '#fffaf0')]), Roughness=.45, Coat_Weight=.35)
    l = oro(); placa_plana(rr(5, 2, .34), .7, l, 0, .08); placa_plana(rr(4.8, 1.8, .26), .7, b, -.12, .12); return 5.04, 2.04
def b_plato():
    l = oro(); giro([(0, -.3), (2.5, -.3), (2.6, -.22), (2.6, -.06), (2.5, 0), (0, 0)], rojo()); [toro(0, 0, z, r, .045, l, (0, 0, 0)) for r, z in ((2.56, 0), (2.56, -.28), (2.0, .01))]; giro([(0, .03), (1.95, .03), (1.95, 0)], jade()); toro(0, 0, .03, 1.3, .025, l, (0, 0, 0)); corona(12, lambda k: bola(2.28, 0, 0, .09, jade('#cfd8c8', '#e6ebdc', '#f8f8ee'), (1, 1, .5))); corona(8, lambda k: placa_plana([(-.1, .55), (0, .95), (.1, .55), (0, .35)], .03, l) and None); return 5.3, 1.75
def saca(n, px=110):
    nueva(); random.seed(2); mundo(.95, '#3a3a5e', '#ffe9c4'); luz('AREA', (-5, -8, 8), 1050, '#fff0d6', 3.5); luz('AREA', (7, -6, 1), 420, '#ffd9b0', 4); luz('AREA', (0, -9, -6), 160, '#ffd9a0', 5); w, h = globals()['b_'+n](); C.view_layer.update(); hornea(); eje = D.objects.new('eje', None); C.collection.objects.link(eje); acaba(eje, 1)
    s = C.scene; s.view_settings.exposure = .5; s.cycles.samples = 40; s.cycles.adaptive_threshold = .04; W, H = round(w*px), round(h*px); loc = (0, -20, 0) if n != 'plato' else (0, -19, 6.2); c = orto(w, W, H, loc); c.data.ortho_scale = max(w, h); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = f'{sys.argv[1]}/bloque-{n}.png'; O.render.render(write_still=True); print('LISTO', n, W, H, flush=True)
os.makedirs(sys.argv[1], exist_ok=True)
for n in sys.argv[2:] or ('marco', 'canto', 'dorso', 'placa', 'plato', 'tecla'): saca(n)
