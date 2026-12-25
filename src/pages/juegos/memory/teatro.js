// v37 · Memory: lo que se levanta en 3D sobre la bandeja. `placa`: figura recortada con canto grueso, como tallada en madera
// (la figura de cada palabra). `teatro`: el cuadro despierto se despliega como un libro de solapas: pabellón, árboles, barca…
import { CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TorusGeometry } from "three";
import { muelle } from "../../../components/tres/motor.js";

const CAPAS = 7;
const gPlano = () => new PlaneGeometry(1, 1);

/** Figura con grosor: capas de canto detrás del dibujo. `poner(textura)` cambia el dibujo (la textura es de quien la trae); mide 1 de alto. */
export function placa(grueso = 0.09, sombra = false) {
  const g = new Group(), geo = gPlano(), m4 = new Matrix4();
  const cara = new MeshBasicMaterial({ transparent: true, alphaTest: 0.02, depthWrite: false, toneMapped: false });
  const lado = new MeshBasicMaterial({ color: "#8a4a16", alphaTest: 0.55, toneMapped: false });
  const canto = new InstancedMesh(geo, lado, CAPAS), f = new Mesh(geo, cara);
  for (let i = 0; i < CAPAS; i++) canto.setMatrixAt(i, m4.makeTranslation(0, 0, (-(CAPAS - i) / CAPAS) * grueso));
  canto.frustumCulled = false; canto.castShadow = sombra;
  canto.renderOrder = sombra ? 1 : 12; f.renderOrder = sombra ? 2 : 13; g.add(canto, f);
  g.visible = false;
  return {
    g,
    poner(t) { if (cara.map === t) return; cara.map = lado.map = t; cara.needsUpdate = lado.needsUpdate = true; },
    fuera() { canto.dispose(); geo.dispose(); cara.dispose(); lado.dispose(); },
  };
}

/** Las figuras de las palabras encontradas: caen con peso y se quedan de pie en el hueco de su pareja. Sin figura, brota un loto. */
export function crearFiguras(escena, texturas, repintar, { laca, oro }) {
  let lista = [], loto = null;
  // peana de laca roja con dos filos de oro (mide 1 de radio)
  const gTambor = new CylinderGeometry(0.84, 1, 0.46, 36).translate(0, 0.23, 0), gFilo = new TorusGeometry(0.84, 0.06, 8, 40).rotateX(Math.PI / 2).translate(0, 0.45, 0), gPie = new TorusGeometry(1, 0.07, 8, 40).rotateX(Math.PI / 2).translate(0, 0.04, 0);
  const peana = () => { const g = new Group(); for (const [a, b] of [[gTambor, laca], [gFilo, oro], [gPie, oro]]) { const m = new Mesh(a, b); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
  const quitar = (f) => { escena.remove(f.p.g, f.base); f.p.fuera(); if (f.t !== loto) f.t.dispose(); };
  const elLoto = () => loto || (loto = texturas.load("./juegos/memory/pieza-loto.webp", (t) => { t.colorSpace = SRGBColorSpace; repintar(); }));
  return {
    vaciar() { lista.forEach(quitar); lista = []; },
    /** desde: {x,y,z,alto} donde estaba en el aire (o null: ya colocada) */
    posar({ pareja, i, textura, desde, casa }) {
      const p = placa(0.12, true); p.poner(textura || elLoto()); const base = peana(); escena.add(p.g, base);
      const f = { pareja, i, t: textura || loto, p, base, casa, desde, edad: desde ? 0 : 9, golpe: !!desde, se: 0, pres: { x: 0, v: 0 } };
      lista.push(f); return f;
    },
    /** otra disposición de la mesa (giro del teléfono): cada figura a su nuevo hueco */
    recolocar(casa) { for (const f of lista) { f.casa = casa(f.i); f.edad = 9; f.golpe = false; } },
    irse() { lista.forEach((f, k) => { f.se = 0.0001; f.tarda = k * 0.05; }); },
    /** alza: picado de la cámara. alCaer(x, z) cuando toca la bandeja */
    paso(dt, t, { alza, suelo, quieto, alCaer }) {
      if (!lista.length) return false;
      let vivo = false;
      const ech = alza * 0.55; // echadas atrás: de frente a quien juega, sin tapar la fila de detrás
      for (const f of lista) {
        const { x, z, alto } = f.casa, CAE = 0.52;
        f.edad += dt;
        const k = quieto ? 1 : Math.min(1, f.edad / CAE), h0 = f.desde?.alto || alto, h = (h0 + (alto - h0) * k) * (f.se > f.tarda ? Math.max(0, 1 - (f.se - f.tarda) * 4) : 1);
        if (f.se) { f.se += quieto ? 9 : dt; vivo = true; }
        const r = alto * 0.37 * (f.edad > 8 ? 1 : 1 - (1 - Math.min(1, f.edad / 0.3)) ** 3) * (h0 && f.se > f.tarda ? Math.max(0, 1 - (f.se - f.tarda) * 4) : 1);
        f.base.position.set(x, suelo, z - alto * 0.16); f.base.scale.setScalar(Math.max(0.001, r)); f.base.visible = r > 0.01;
        const px = x, py = suelo + (alto / 2) * Math.cos(ech) + alto * 0.15, pz = z - alto * 0.02 - (alto / 2) * Math.sin(ech);
        if (k < 1 && f.desde) {
          const c = k * k; // cae: despacio arriba, deprisa abajo
          f.p.g.position.set(f.desde.x + (px - f.desde.x) * k, f.desde.y + (py - f.desde.y) * c + Math.sin(k * Math.PI) * 0.35, f.desde.z + (pz - f.desde.z) * k);
          f.p.g.rotation.set(-ech - (alza - ech) * (1 - k), (1 - k) * 6.283, 0); vivo = true;
        } else {
          if (f.golpe) { f.golpe = false; f.pres.x = quieto ? 0 : -0.34; alCaer(px, z); }
          if (!quieto) vivo = muelle(f.pres, 0, dt, 210, 9) || vivo;
          f.p.g.position.set(px, py + (alto / 2) * f.pres.x * Math.cos(ech), pz);
          f.p.g.rotation.set(-ech, quieto ? 0 : Math.sin(t * 1.1 + f.i * 1.7) * 0.22 + (f.se ? f.se * 9 : 0), 0);
        }
        f.p.g.scale.set(h * (1 - f.pres.x * 0.6), h * (1 + f.pres.x), h);
        f.p.g.visible = h > 0.01;
      }
      if (lista[0].se > 1.6) this.vaciar();
      return vivo;
    },
    fuera() { this.vaciar(); loto?.dispose(); loto = null; for (const g of [gTambor, gFilo, gPie]) g.dispose(); },
  };
}

/** escena, cargador de texturas y aviso para repintar */
export function crearTeatro(escena, texturas, repintar) {
  const g = new Group(), geo = gPlano().translate(0, 0.5, 0);
  g.visible = false; escena.add(g);
  let piezas = [], lista = null;
  const vaciar = () => { for (const p of piezas) { g.remove(p.g); p.muerta = true; p.mapa?.dispose(); p.mats?.forEach((m) => m.dispose()); } piezas = []; g.visible = false; };
  return {
    /** Se pide con la primera pareja, para que esté a punto al terminar. l: [nombre, x, z, alto]; x y z de -0,5 a 0,5 de la bandeja */
    preparar(l) {
      if (lista === l) return;
      vaciar(); lista = l;
      piezas = l.map(([nombre, x, z, alto, vuela = 0]) => {
        const p = { g: new Group(), x, z, alto, vuela, giro: { x: 0, v: 0 }, t: 0, muerta: false };
        g.add(p.g);
        texturas.load(`./juegos/memory/pieza-${nombre}.webp`, (t) => {
          if (p.muerta) return t.dispose();
          t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
          p.mapa = t; p.ancho = t.image.width / t.image.height;
          const cara = new MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.25, toneMapped: false }), lado = new MeshBasicMaterial({ map: t, alphaTest: 0.5, color: "#7a4a22", toneMapped: false });
          p.mats = [cara, lado];
          for (let i = 0; i < 5; i++) { const m = new Mesh(geo, i ? lado : cara); m.position.z = -i * 0.016; m.castShadow = i === 0 && !vuela; p.g.add(m); }
          repintar();
        });
        return p;
      });
    },
    vaciar() { vaciar(); lista = null; },
    /** medidas de la bandeja; las piezas empiezan tumbadas sobre el cuadro */
    abrir({ bw, bd, suelo, quieto }) {
      const u = Math.min(bw, bd * 1.15);
      g.visible = true;
      piezas.forEach((p, i) => { p.esc = p.alto * u; p.t = quieto ? 1 : -0.25 - i * 0.13; p.giro.x = quieto ? 1 : 0; p.giro.v = 0; p.g.position.set(p.x * bw, suelo + 0.01 + p.vuela * u, p.z * bd); });
    },
    paso(dt, t, quieto) {
      if (!g.visible) return false;
      let salta = null;
      for (const p of piezas) {
        const antes = p.t; p.t += dt;
        if (antes < 0 && p.t >= 0) salta = p.g.position;
        if (p.t >= 0 && !quieto) muelle(p.giro, 1, dt, 70, 8.5);
        const k = p.giro.x, m = quieto ? 0 : Math.sin(t * 0.9 + p.x * 9);
        p.g.visible = p.t >= 0;
        p.g.rotation.x = (-Math.PI / 2) * (1 - k) - 0.2; // un poco echadas atrás: se ven enteras desde arriba
        p.g.rotation.z = p.vuela ? 0 : m * 0.008;
        if (p.vuela) p.g.position.x += Math.cos(t * 0.5 + p.z * 7) * dt * 0.12;
        const s = p.esc * Math.min(1, 0.35 + 0.65 * k);
        p.g.scale.set(s * (p.ancho || 1), s, p.esc);
      }
      return { salta };
    },
    /** alto de la pieza más alta, para encuadrar */
    techo: (bw, bd) => Math.max(0.2, ...piezas.map((p) => (p.alto + p.vuela * 0.6) * Math.min(bw, bd * 1.15) * 0.98)),
    fuera() { vaciar(); geo.dispose(); },
  };
}
