# La entrada a los juegos en 3D real: vuelo por el canal de la feria; el 17 de oro cae al agua, se abre como una puerta y los 17 juegos de la web salen del río.
# Lo llama cine3d.py (PLANO = juegos). Fotograma 0 = 4034 de la película (134,467 s); golpes de la música: 0,06 0,53 1,00 1,47 1,94 2,41 2,88 3,34
import bpy, bmesh, math
from mathutils import Vector, Matrix, Quaternion
from base import M, srgb, liso, oro, luz
from cierre import enlaza, malla, tubo, letra, ttf, esfera, lim, tr, mez, suave, sal, golpe, io, reb, azar, PI
D = bpy.data
# los de READY_GAMES de la web, y el de cartas al final, que es el que viene después en la película
JUEGOS = ['turbo-kart', 'memory', 'ruleta', 'fichas-palacio', 'sopa', 'kahoot', 'ahorcado', 'viaje-mono', 'palacio-palabras', 'brisca', 'mapa-mental', 'pincel-magico', 'scramble', 'teatro', 'tornillos', 'pinball-dragon', 'uno']
def monta(cam, raiz, curva):
    fz = D.fonts.load(ttf(raiz, 'noto-sans-sc-latin-900-normal')); O = oro(); O2 = liso('#ffc23c', .16, Metallic=1., Emission_Color=srgb('#ff9a1c'), Emission_Strength=.2); RJ = liso('#a80c18', .22, Coat_Weight=.8); JD = liso('#0b6a48', .2, Coat_Weight=.8)
    for o in list(D.objects):  # el canal, despejado de barcas y flores donde van los juegos
        if o.type != 'MESH' or o.name.startswith('agua') or o.parent: continue
        b = bmesh.new(); b.from_mesh(o.data); q = [v for v in b.verts if abs(v.co.x) < 4.1 and -8 < v.co.y < 17.6 and -.5 < v.co.z < 2.2 or abs(v.co.x) < 4.7 and (-5.5 < v.co.y < -1.5 or 1.2 < v.co.y < 3.9 or 7.6 < v.co.y < 10.4) and 3.7 < v.co.z < 6.6]
        if q: bmesh.ops.delete(b, geom=q, context='VERTS'); b.to_mesh(o.data)
        b.free()
    viva = lambda m: [n for n in m.node_tree.nodes if n.type == 'EMISSION' and n.name.startswith('viva')]
    L_ = [(o, o.data.energy, o.location.y) for o in D.objects if o.type == 'LIGHT' and o.data.type == 'POINT']; M_ = [(q, n) for q in D.materials if q.node_tree and q.name.startswith(('luz:', 'farol')) for n in viva(q)]
    # 17: cada cifra cuelga de un eje en su borde de fuera, como una hoja de puerta
    YP = -5.; C17 = []
    for s, x, bo in (('1', -1.75, -1), ('7', 1.55, 1)):
        e, o = letra(s, fz, 5.6, O2, .55, .09); bpy.context.view_layer.update(); an = o.dimensions.x; ej = enlaza(D.objects.new('ej', None)); e.parent = ej; e.location = (-bo*an/2, 0, 0); C17.append((ej, x+bo*an/2, bo))
    # peanas y portadas
    JJ = []; EM = []
    for i, n in enumerate(JUEGOS):
        g = enlaza(D.objects.new('j', None)); par = i//2; bo = -1 if i % 2 == 0 else 1; uno = n == 'uno'
        # gradas sobre el agua: 5 delante, 6 en medio, 5 detrás y el de cartas arriba, en el centro
        gr = 0 if i < 5 else 1 if i < 11 else 2 if i < 16 else 3; x = ((i-2)*1.72 if gr == 0 else (i-7.5)*1.62 if gr == 1 else (i-13)*1.8 if gr == 2 else 0); y = 7+2.2*gr; z = (.3, 2.75, 5.25, 7.75)[gr]; bo = 1 if x > 0 else -1
        r = .74
        for r_, z0, h, mt in ((r, 0, .16, RJ if i % 4 < 2 else JD), (r*.82, .16, .14, O), (r*.76, .30, .05, RJ if i % 4 < 2 else JD)):
            c = malla([(r_*math.cos(2*PI*k/48), r_*math.sin(2*PI*k/48), z0+q*h) for q in (0, 1) for k in range(48)], [tuple(range(48, 96))]+[(k, (k+1) % 48, 48+(k+1) % 48, 48+k) for k in range(48)], mt, 0, .02, False); c.parent = g
        for z0 in (.02, .155): t_ = tubo([(r*math.cos(2*PI*k/64), r*math.sin(2*PI*k/64), z0) for k in range(64)], .03, O, True); t_.parent = g
        co = malla([(r_*math.cos(2*PI*k/24), r_*math.sin(2*PI*k/24), z_) for z_, r_ in ((0, r*.7), (-.4, r*.42), (-9, r*.42)) for k in range(24)], [(j*24+k, j*24+(k+1) % 24, (j+1)*24+(k+1) % 24, (j+1)*24+k) for j in range(2) for k in range(24)], O); co.parent = g
        m = M('po'); im = m.n('TexImage'); im.image = D.images.load(f'{raiz}/v2/arte/portadas/{n}.webp'); im.extension = 'CLIP'; em = m.n('Emission', {0: im.outputs[0], 1: 1.05}); EM.append(em); mx = m.n('MixShader', {0: im.outputs[1], 1: m.n('BsdfTransparent').outputs[0], 2: em.outputs[0]}); m.n('OutputMaterial', {0: mx.outputs[0]})
        T = 2.3; p = malla([(-T/2, 0, 0), (T/2, 0, 0), (T/2, 0, T), (-T/2, 0, T)], [(0, 1, 2, 3)], m.m); uv = p.data.uv_layers.new().data; [setattr(uv[k], 'uv', q) for k, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; p.parent = g; p.location = (0, 0, .22)
        ld = luz('POINT', (0, -.9, 1.6), 1, '#ffd9a0', .3); ld.parent = g; ld.visible_glossy = False; JJ.append((g, p, ld, x, y, z, bo, par, uno, 1.16+.235*gr+abs(x)*.035))
    ag = liso('#d8f4fa', .0, Transmission_Weight=1., IOR=1.33, Specular_IOR_Level=1., Emission_Color=srgb('#8fd4e4'), Emission_Strength=.06); _g = malla(*esfera(), ag); bm = _g.data; D.objects.remove(_g); GO = [enlaza(D.objects.new('g', bm)) for _ in range(400)]
    na, nr = 96, 70; RM = 8.; mo = next(q for q in D.materials if q.name.startswith('agua')); vs = [(RM*(j/nr)*math.cos(2*PI*i/na), RM*(j/nr)*math.sin(2*PI*i/na), 0) for j in range(1, nr+1) for i in range(na)]; on = malla(vs, [(j*na+i, j*na+(i+1) % na, (j+1)*na+(i+1) % na, (j+1)*na+i) for j in range(nr-1) for i in range(na)], mo); on.location = (0, YP, .015)
    k1 = luz('AREA', (-4, YP-7, 8), 900, '#ffe2b4', 3, (0, YP, 2.5)); k2 = luz('AREA', (4, YP-5, 2), 300, '#ffb06a', 2.4, (0, YP, 3.5)); k3 = luz('AREA', (0, YP+4, 8), 700, '#66c8ff', 3, (0, YP, 3)); k3.visible_glossy = False
    FO = luz('POINT', (0, 0, 0), 0, '#fff0d8', .5); FO.visible_glossy = False
    H1, H7, AB = .53, .77, .96  # cae el 1, cae el 7, se abre
    K = [(-.1, .5, -17.2, 1.0, 0, -5, 6.6), (.45, .3, -15.0, 1.1, 0, -5, 3.7), (.95, -.2, -13.2, 1.2, 0, -5, 3.0), (1.22, 0, -9.0, 1.7, 0, 8, 3.2), (1.65, .1, -4.2, 3.4, 0, 9, 4.6), (2.3, -.5, -3.2, 4.8, 0, 9, 5.5), (2.6, -1.9, -1.2, 3.6, -1.2, 9, 4.4), (3.2, -1.5, -1.0, 3.6, -1.0, 9, 4.4), (3.55, 1.9, -1.0, 3.8, 1.2, 9, 4.6), (4.15, 1.5, -.8, 3.8, 1.0, 9, 4.6), (4.5, -.9, -.4, 4.4, -.5, 9, 5.2), (5.1, -.6, -.2, 4.4, -.3, 9, 5.2), (5.45, .9, 0, 5.6, .4, 9, 6.3), (6.0, .7, .1, 5.6, .3, 9, 6.3), (6.45, 0, -4.4, 5.2, 0, 9, 5.7), (6.95, 0, -4.7, 5.3, 0, 9, 5.8), (7.5, 0, -4.2, 5.5, 0, 9, 6.0)]
    # cuatro juegos saltan a cámara al ritmo (dos pulsos cada uno) y cada uno hace lo suyo: el coche derrapa, el mahjong bota, la ruleta gira, el teatro saluda
    ES = {0: 2.41, 3: 3.34, 2: 4.28, 13: 5.22}; DU = .9; cam.c.dof.use_dof = True; UN = 6.92
    def anima(t):
        x, y, z, hx, hy, hz = curva(K, t); te = golpe(t, H1, .35)*.12+golpe(t, H7, .35)*.12; cam((x+te*math.sin(t*71), y, z+te*math.sin(t*57+1)), (hx, hy, hz+te*math.sin(t*66)), math.radians(7)*math.sin((t-1)*2.6)*tr(t, 1.1, 1.6)*(1-tr(t, 2.0, 2.4))); cam.c.lens = 20
        u_ = tr(t, H1-.05, 1.25); fr = -16+80*suave(u_)  # la feria se enciende con el golpe
        OSC = (1-.35*tr(t, 1.4, 1.9))*(1-.72*tr(t, 2.3, 2.5)*(1-tr(t, 6.1, 6.35)))
        for o, e, yy in L_: o.data.energy = e*(.05+.95*tr(fr, yy-3, yy+3))*OSC
        for q, n in M_: n.inputs[1].default_value = .16+(1.3 if q.name.startswith('luz:') else 2.0)*tr(t, H1-.05, 1.1)*OSC
        for (ej, xe, bo), h in zip(C17, (H1, H7)):
            c = tr(t, h-(.56 if h == H1 else .4), h); s = max(0, t-h); bob = -.7*math.exp(-3.4*s)*math.sin(s*9) if t > h else 0; ab = io(tr(t, AB, AB+.45)); ej.location = (xe+bo*ab*.5, YP, mez(17, 2.5, c*c)+bob); ej.rotation_euler = (mez(.7, 0, c), 0, mez(bo*2.2, 0, sal(c))+bo*1.45*ab*-1); q = golpe(t, h, .2); ej.scale = (1+.08*q, 1, 1-.12*q); esc = c <= 0 or y > YP+.5
            for o in [ej, *ej.children_recursive]: o.hide_render = esc
        OS = tr(t, 2.3, 2.5)*(1-tr(t, 6.1, 6.35)); HE = []
        for i, (g, p, ld, xx, yy, zz, bo, par, uno, a) in enumerate(JJ):  # salen del agua en oleada, del primero al último
            q = tr(t, a, a+.42); e = reb(q); no = q <= 0 or (yy < y+.6 and not uno); g.location = (xx, yy, mez(-2.6, zz, e)+.05*math.sin(t*2.6+i)); k = 1.
            C = Vector((x, y, z)); F = (Vector((hx, hy, hz))-C).normalized(); R = F.cross(Vector((0, 0, 1))).normalized(); U = R.cross(F); base = g.location+Vector((0, 0, .22)); de = 5 if bo > 0 else -5
            giro = Quaternion((0, 0, 1), math.atan2(-(x-xx), -(y-yy))*-.75+.12*math.sin(t*2.2+i*1.3)+(1-sal(q))*de); s = mez(.5, 1, sal(q)); w = 0; ex = ey = 0.; alza = 1+.14*golpe(t, a+.2, .3); ac = Quaternion()
            if i in ES or uno:
                t0 = UN if uno else ES[i]; u = t-t0; w = tr(t, t0-.2, t0+.08); w = w*w*(3-2*w)
                if uno: w = tr(t, UN, UN+.5)**2
                else: w *= 1-suave(tr(t, t0+DU-.2, t0+DU+.12))
                gg = golpe(t, t0+.06, .3); alza *= 1+.16*gg
                if i == 0: ex = mez(-.55, .16, sal(tr(u, -.1, .5)))+.05*math.sin(u*50)*math.exp(-3*max(u, 0)); ac = Quaternion((0, 1, 0), mez(-.42, .05, sal(tr(u, 0, .55))))
                if i == 3: h_ = abs(math.sin(max(0, u)*2*PI/.94))*math.exp(-1.2*max(u, 0)); ey = .34*h_; alza *= 1+.12*(h_-.4)*tr(u, 0, .1); ac = Quaternion((0, 1, 0), .1*math.sin(u*2*PI/.94))
                if i == 2: ac = Quaternion((0, 0, 1), 4*PI*(1-sal(tr(u, -.15, .62))))
                if i == 13: ac = Quaternion((1, 0, 0), -.45*math.sin(PI*tr(u, .28, .72)))
                di = 1.25 if uno else 2.75; f = C+F*di+R*((ex-.12)*di*.36)+U*(ey*di*.36-(.0 if uno else .2)*di*.36-1.15); an_ = 4*w*(1-w); base = base.lerp(f, w)+Vector((0, -.6, .9))*an_*.8; giro = giro.slerp((Matrix((R, F, U)).transposed()).to_quaternion() @ ac, w)
            brillo = mez(1.05*(1-.68*OS), 1.12, w); (getattr(EM[i], 'node', EM[i]) if hasattr(getattr(EM[i], 'node', EM[i]), 'inputs') else EM[i]).inputs[1].default_value = brillo; p.rotation_mode = 'QUATERNION'; p.location = base-g.location; p.rotation_quaternion = giro; p.scale = (s*(2-alza) if alza < 1 else s, s, s*alza); ld.data.energy = 26*q*(1-.8*OS); HE.append((w, base, C, F))
            for o in [g, *g.children_recursive]: o.hide_render = no
        for i, o in enumerate(GO):
            if i < 220: h = (H1, H7)[i % 2]; cx, cy, r0, f_, k0 = (-1.75, 1.55)[i % 2], YP, 1.0, 1., 1.
            else: j = i % 16; g_ = JJ[j]; h = g_[9]+.05; cx, cy, r0, f_, k0 = g_[3], g_[4], .8, .55, .8
            u = t-h; an = i*2.39996; v = (.8+3.6*azar(i+1))*f_; vz = (4.0+8*azar(i+2))*f_; zz = vz*u-7.5*u*u; o.hide_render = not (0 < u and zz > -.05) or cy < y+.8; r_ = r0+v*u; o.location = (cx+math.cos(an)*r_, cy+math.sin(an)*r_*.7, zz); k = (.02+.08*azar(i+3)**3)*k0; o.scale = (k, k, k*(1+.22*abs(vz-15*u)/4))
        w, b, C, F = max(HE, key=lambda q: q[0]); cam.c.dof.focus_distance = mez(12, max(1., (b-C).dot(F)), w); cam.c.dof.aperture_fstop = mez(12, .55, OS); FO.location = C+F*.6+Vector((-.9, 0, 1.3)); FO.data.energy = 60*OS*w
        al = []
        for v in vs:
            r_ = math.hypot(v[0], v[1]); a_ = 0
            for h in (H1, H7):
                u = t-h
                if u > 0: fr_ = 5*u+1.; a_ += .24*math.exp(-1.2*u)*math.exp(-((r_-fr_)/1.4)**2)*math.sin((r_-fr_)*4.6)
            al += [v[0], v[1], a_*tr(r_, 8, 6.5)-.12*tr(r_, 7.2, 8)]
        on.data.vertices.foreach_set('co', al); on.data.update()
    return anima
