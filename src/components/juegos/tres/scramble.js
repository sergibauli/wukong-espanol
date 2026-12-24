// v34 · Scramble: imprenta de tipos móviles (活字印刷). Los tipos de una palabra revuelta saltan, se cruzan en el aire y caen ordenados en la regleta; la palabra queda impresa en rojo.
import { CanvasTexture, Group, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, SRGBColorSpace, LatheGeometry, Vector2 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import { colocar, contacto, cotas, dado, encuadre, fuentes, letraMaciza, luzMesa, madera, mezcla, moldura, relojes, siluetas, tallar } from "./taller.js";

const TA = 0.8, TH = 0.92, REL = 0.11; // tipo grande: lado, alto del cuerpo y relieve
const TC = 0.42, PC = 0.5; // tipos del abecedario
const ANCHO = 9 * PC + 0.1, HUECO = 0.87;
// [palabra, orden en que aparece revuelta (índice de la letra en cada casilla)]
const PALABRAS = [["HOLA", [3, 1, 0, 2]], ["GATO", [2, 0, 3, 1]], ["LIBRO", [3, 1, 4, 0, 2]], ["CASA", [1, 2, 0, 3]], ["LUNA", [2, 3, 0, 1]]];
const ADORNO = "*", ABC = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
const Z_CAJA = -1.75, Z_FILA = -0.16, Z_REGLA = 1.12, Z_PAPEL = 2.62, FONDO_CAJA = 3 * PC + 0.1;
const Y_FILA = 0.1, Y_REGLA = 0.2, PW = 4.5, PH = 1.5;

const EspejoU = (g, e = 1) => { // proyecta la veta según la cara: a lo largo de la pieza
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay > ax && ay > az) u.setXY(i, p.getX(i) * e, p.getZ(i) * e); else if (ax > az) u.setXY(i, p.getZ(i) * e, p.getY(i) * e); else u.setXY(i, p.getX(i) * e, p.getY(i) * e);
  }
  return g;
};
const caja = (w, h, d, x, y, z, r = 0.02, s = 2) => new RoundedBoxGeometry(w, h, d, s, r).translate(x, y, z);

function xuan(W, H) {
  const c = lienzo(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), n = ruido(W, H, 7, 5, 6), az = dado(8);
  for (let i = 0; i < n.length; i++) { const v = (n[i] - 0.5) * 24 + (az() - 0.5) * 7; d.data.set([251 + v, 240 + v, 214 + v * 1.2, 255], i * 4); }
  x.putImageData(d, 0, 0);
  for (let i = 0; i < 110; i++) { x.strokeStyle = `rgba(150,110,60,${0.07 + az() * 0.13})`; x.lineWidth = 0.6 + az(); const px = az() * W, py = az() * H, q = az() * 6.3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(q) * 14, py + Math.sin(q) * 14, px + Math.cos(q + 0.9) * 26, py + Math.sin(q + 0.9) * 26); x.stroke(); }
  // filetes de página antigua: marco doble y «cola de pez» en los lados
  const u = W / PW; x.strokeStyle = "rgba(150,26,34,.7)"; x.lineWidth = u * 0.022; x.strokeRect(u * 0.13, u * 0.13, W - u * 0.26, H - u * 0.26); x.lineWidth = u * 0.008; x.strokeRect(u * 0.18, u * 0.18, W - u * 0.36, H - u * 0.36);
  x.fillStyle = "rgba(150,26,34,.75)";
  for (const s of [0, 1]) { x.save(); x.translate(s ? W : 0, H / 2); x.scale(s ? -1 : 1, 1); x.beginPath(); x.moveTo(u * 0.18, -u * 0.16); x.lineTo(u * 0.42, -u * 0.16); x.lineTo(u * 0.31, 0); x.lineTo(u * 0.42, u * 0.16); x.lineTo(u * 0.18, u * 0.16); x.fill(); x.restore(); }
  return c;
}

export default async function crear(vista) {
  const quieto = vista.quieto, chico = (vista.px || 500) < 500;
  await fuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 4, 60);
  escena.environmentIntensity = 0.8;
  escena.environmentRotation.set(0.2, 0.6, 0);
  escena.add(luzMesa({ x: -3.4, y: 5.4, z: 1.5, r: 4.2, fuerza: 2.6 }));
  const mesa = new Group();
  escena.add(mesa);
  const S = chico ? 256 : 512;
  const vClara = madera(S, { osc: [112, 62, 28], med: [184, 122, 66], cla: [222, 170, 106], semilla: 3, vetas: 5, rug: 0.46, onda: 1.8, poro: 0.35 });
  const mClara = new MeshPhysicalMaterial({ ...vClara, roughness: 1, clearcoat: 0.22, clearcoatRoughness: 0.35 });
  const mTipo = new MeshPhysicalMaterial({ ...vClara, color: "#fff2dc", roughness: 1, clearcoat: 0.3, clearcoatRoughness: 0.3 });
  const mOscura = new MeshStandardMaterial({ ...vClara, color: "#8a5a35", roughness: 1 });
  const mBronce = new MeshPhysicalMaterial({ color: "#eab75f", metalness: 0.88, roughness: 0.36, envMapIntensity: 1.35 });
  const mTinta = new MeshPhysicalMaterial({ color: "#b3101f", roughness: 0.24, clearcoat: 0.9, clearcoatRoughness: 0.12, emissive: "#5a0008", emissiveIntensity: 0 });
  const mNegra = new MeshPhysicalMaterial({ color: "#3a1512", roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  await respiro();

  // --- cajetín con el abecedario y la fila de la palabra revuelta ---
  const zC = (Z_CAJA + Z_FILA) / 2 - 0.02, fondoZ0 = Z_CAJA - FONDO_CAJA / 2, fondoZ1 = Z_FILA + 0.5, DC = fondoZ1 - fondoZ0, cz = (fondoZ0 + fondoZ1) / 2;
  const cuerpo = moldura([[0.2, -0.2], [0.22, -0.17], [0.22, 0.4], [0.2, 0.43], [0.03, 0.43], [0, 0.4], [0, 0]], ANCHO, DC, 0.03, { u: 1, seg: 3, liso: 0.5 }).translate(0, 0, cz);
  const tabiques = [new PlaneGeometry(ANCHO, DC).rotateX(-Math.PI / 2).translate(0, 0.03, cz).toNonIndexed(), caja(ANCHO, 0.4, 0.06, 0, 0.2, Z_CAJA + FONDO_CAJA / 2 + 0.02).toNonIndexed()];
  for (let i = 1; i < 9; i++) tabiques.push(caja(0.03, 0.3, FONDO_CAJA, (i - 4.5) * PC, 0.15, Z_CAJA, 0.008, 1).toNonIndexed());
  for (let i = 1; i < 3; i++) tabiques.push(caja(ANCHO, 0.3, 0.03, 0, 0.15, Z_CAJA + (i - 1.5) * PC, 0.008, 1).toNonIndexed());
  const marco = new Mesh(EspejoU(cuerpo, 0.32), mClara), dentro = new Mesh(EspejoU(mergeGeometries(tabiques), 0.4), mOscura);
  // cantoneras de bronce del cajetín
  const cantos = moldura([[0.232, -0.1], [0.232, 0.41], [0.205, 0.442], [0.02, 0.442], [-0.008, 0.41]], ANCHO, DC, 0.03, { esquina: 0.34, seg: 3, liso: 0.5 }).translate(0, 0, cz), clavos = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [a, b] of [[0, 0], [0.24, 0], [0, 0.24]]) clavos.push(new SphereGeometry(0.03, 10, 6).scale(1, 0.6, 1).translate(sx * (ANCHO / 2 + 0.11 - a), 0.445, cz + sz * (DC / 2 + 0.11 - b)).toNonIndexed());
  // --- regleta: zócalo de madera con cantos de bronce y tope ---
  const LR = ANCHO + 0.3, regla = new Mesh(EspejoU(caja(LR, 0.3, 1.2, 0, 0, Z_REGLA, 0.05, 3), 0.32), mClara);
  const bronces = new Mesh(mergeGeometries([cantos, ...clavos, ...[
    caja(LR + 0.04, 0.5, 0.09, 0, 0.32, Z_REGLA - 0.51, 0.025, 2), caja(LR + 0.04, 0.16, 0.08, 0, 0.17, Z_REGLA + 0.55, 0.025, 2), caja(0.1, 0.44, 1.04, -LR / 2 + 0.03, 0.3, Z_REGLA, 0.025, 2), caja(0.1, 0.44, 1.04, LR / 2 - 0.03, 0.3, Z_REGLA, 0.025, 2),
  ].map((g) => g.toNonIndexed())]), mBronce);
  const cama = new Mesh(caja(LR - 0.1, 0.03, 0.98, 0, 0.16, Z_REGLA, 0.01, 1), new MeshPhysicalMaterial({ color: "#5e0714", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 })); // lecho entintado
  cama.receiveShadow = true; mesa.add(cama);
  for (const o of [marco, bronces, regla]) o.castShadow = true;
  for (const o of [marco, dentro, bronces, regla]) { o.receiveShadow = true; mesa.add(o); }
  // topes que aprietan la palabra a los lados
  const tope = new InstancedMesh(EspejoU(new RoundedBoxGeometry(1, 0.62, 0.8, 2, 0.03), 0.28), mOscura, 2);
  tope.castShadow = tope.receiveShadow = true; tope.frustumCulled = false;
  mesa.add(tope);
  await respiro();

  // --- abecedario fijo ---
  const gTC = new RoundedBoxGeometry(TC, 0.46, TC, 2, 0.022), letras = {}, tomar = (l) => (letras[l] ||= letraMaciza(l, TA * 0.86, REL)), az = dado(6), chicos = [], grabadas = [];
  EspejoU(gTC, 0.9);
  for (let i = 0; i < 27; i++) {
    const x = ((i % 9) - 4) * PC, z = Z_CAJA + (Math.floor(i / 9) - 1) * PC, y = 0.27 + az() * 0.07, a = (az() - 0.5) * 0.09, b = (az() - 0.5) * 0.06, g = gTC.clone(), u = g.attributes.uv, du = az() * 3, dv = az() * 3;
    for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) + du, u.getY(k) + dv);
    chicos.push(g.rotateY(a).rotateX(b).translate(x, y, z));
    const e = (TC * 0.8) / (TA * 0.86);
    grabadas.push(tomar(ABC[i]).clone().scale(e, e * 0.8, e).translate(0, 0.229, 0).rotateY(a).rotateX(b).translate(x, y, z));
    if (i % 9 === 8) await respiro();
  }
  const abc = new Mesh(mergeGeometries(chicos), mTipo), abcL = new Mesh(mergeGeometries(grabadas), mNegra);
  abc.castShadow = true; abc.receiveShadow = abcL.receiveShadow = true;
  mesa.add(abc, abcL);

  // --- tipos grandes: cuerpo con muesca de bronce y letra entintada en relieve ---
  const cuerpoTipo = EspejoU(new RoundedBoxGeometry(TA, TH, TA, 3, 0.04).translate(0, TH / 2, 0), 0.55), anillo = moldura([[-0.005, 0.2], [0.012, 0.21], [0.012, 0.29], [-0.005, 0.3]], TA, TA, 0.045, { seg: 3 });
  const cuerpos = new InstancedMesh(cuerpoTipo, mTipo, 5), aros = new InstancedMesh(anillo, mBronce, 5);
  cuerpos.castShadow = cuerpos.receiveShadow = true; cuerpos.frustumCulled = aros.frustumCulled = false;
  mesa.add(cuerpos, aros);
  const tipos = Array.from({ length: 5 }, (_, i) => {
    const g = new Group(), m = new Mesh(tomar("O"), mTinta);
    m.position.y = TH - 0.004; m.castShadow = true; g.add(m); mesa.add(g);
    return { g, m, i, letra: "", de: null, a: null, t: 1, dur: 1, alto: 1, vueltas: 0, cambio: "", hecho: true, giro: 0, lado: i % 2 ? 1 : -1, aplasta: { x: 0, v: 0 } };
  });

  // la pieza de reserva es un adorno de imprenta: flor de ciruelo
  letras[ADORNO] = tallar(siluetas((x, q) => {
    for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; x.beginPath(); x.arc(q / 2 + Math.cos(a) * q * 0.25, q / 2 + Math.sin(a) * q * 0.25, q * 0.165, 0, 7); x.fill(); }
    x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(q / 2, q / 2, q * 0.135, 0, 7); x.fill();
    x.globalCompositeOperation = "source-over"; x.beginPath(); x.arc(q / 2, q / 2, q * 0.075, 0, 7); x.fill();
  }), TA * 0.86, REL);

  // --- papel xuan ---
  const W = chico ? 640 : 1024, H = Math.round((W * PH) / PW), grano = xuan(W, H), cp = lienzo(W, H), xp = cp.getContext("2d"), tp = new CanvasTexture(cp), mancha = ruido(256, 256, 24, 12, 4), cm = lienzo(256), xm = cm.getContext("2d");
  tp.colorSpace = SRGBColorSpace; tp.anisotropy = 8;
  { const d = xm.createImageData(256, 256); for (let i = 0; i < mancha.length; i++) d.data[i * 4 + 3] = 255 * cotas((0.4 - mancha[i]) * 3.2, 0, 0.55); xm.putImageData(d, 0, 0); }
  const gp = new PlaneGeometry(PW, PH, 44, 16).rotateX(-Math.PI / 2), pp = gp.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) / (PW / 2), z = pp.getZ(i) / (PH / 2); pp.setY(i, 0.012 + 0.2 * Math.max(0, x + z * 0.3 - 0.86) ** 2 * 4 + 0.14 * Math.max(0, -x + z * 0.35 - 0.95) ** 2 * 4 + 0.008 * Math.sin(x * 6 + z * 2)); }
  gp.computeVertexNormals();
  const papel = new Mesh(gp, new MeshStandardMaterial({ map: tp, roughness: 0.92, envMapIntensity: 0.7, side: 2 })), hoja = new Group();
  papel.castShadow = papel.receiveShadow = true;
  hoja.add(papel); mesa.add(hoja);
  // tampón de cinabrio en su tarro de porcelana
  const tarro = new Group(), v2 = (l) => l.map((p) => new Vector2(...p));
  const loza = new Mesh(new LatheGeometry(v2([[0, 0], [0.3, 0], [0.34, 0.03], [0.44, 0.14], [0.46, 0.25], [0.45, 0.29], [0.42, 0.3], [0.39, 0.28], [0.385, 0.2]]), 40), new MeshPhysicalMaterial({ color: "#eef0ea", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }));
  const pasta = new Mesh(new LatheGeometry(v2([[0.4, 0.2], [0.36, 0.25], [0.25, 0.275], [0.1, 0.262], [0, 0.27]]), 32), mTinta), fileteT = new Mesh(new LatheGeometry(v2([[0.44, 0.135], [0.452, 0.15], [0.458, 0.17], [0.455, 0.19]]), 40), new MeshStandardMaterial({ color: "#1c4a8c", roughness: 0.3 }));
  loza.castShadow = loza.receiveShadow = pasta.receiveShadow = true;
  tarro.add(loza, pasta, fileteT); mesa.add(tarro);
  const sombras = [contacto(ANCHO + 0.44, DC + 0.44, -0.2, 0.55, 0.6), contacto(LR, 1.25, -0.15, 0.5, 0.5), contacto(PW * 0.96, PH * 0.94, -0.16, 0.42, 0.35), contacto(0.7, 0.7, -0.19, 0.5, 0.25)];
  sombras[0].position.z = cz; sombras[1].position.z = Z_REGLA;
  mesa.add(...sombras);

  // --- guion ---
  const reloj = relojes(vista), orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 }, brillo = { x: 0, v: 0 }, hunde = { x: 0, v: 0 }, impresas = [];
  let cam = null, giro = -0.3, alza = 0.85, n = 0, fase = "", ix = 0, iy = 0, cogida = false, hojaNueva = false, sucio = true;
  const xDe = (k, total) => (k - (total - 1) / 2) * HUECO;
  // sin usar, el quinto tipo espera de reserva a la derecha de la fila
  const enFila = (k) => ({ x: xDe(k, 5), y: Y_FILA, z: Z_FILA, giro: ((k * 37) % 7 - 3) * 0.022 });
  const enRegla = (k, total) => ({ x: xDe(k, total) * 0.955, y: Y_REGLA, z: Z_REGLA, giro: 0 });
  const poner = (q, l) => { q.letra = l; q.m.geometry = tomar(l); };
  const lanzar = (q, a, dur, espera, alto, vueltas, cambio) => { q.de = { x: q.g.position.x, y: q.g.position.y, z: q.g.position.z, giro: q.giro }; q.a = a; q.t = -espera; q.dur = dur; q.alto = alto; q.vueltas = vueltas; q.cambio = cambio || ""; q.hecho = false; };
  let orden = [];
  // reparte los cinco tipos: cada uno sabe qué letra es y en qué casilla de la fila está
  const repartir = () => {
    const [p, rev] = PALABRAS[n % PALABRAS.length];
    orden = rev.map((k, casilla) => ({ casilla, k, letra: p[k] }));
    return p;
  };
  const revolver = () => {
    const p = repartir();
    fase = "revuelve";
    hojaNueva = true; // la palabra anterior sigue en el papel hasta que se imprime la primera letra de la nueva
    tipos.forEach((q, i) => {
      const o = orden[i], casilla = o ? o.casilla : 4, l = o ? o.letra : ADORNO;
      q.k = o ? o.k : -1;
      lanzar(q, enFila(casilla), 0.82, i * 0.1, 0.9 + (i % 3) * 0.28, 1, l);
    });
  };
  const ordenar = () => {
    const p = PALABRAS[n % PALABRAS.length][0];
    fase = "ordena";
    tipos.forEach((q) => { if (q.k >= 0) lanzar(q, enRegla(q.k, p.length), 0.95, q.k * 0.3, 1.12 + (q.k % 2) * 0.34, q.k % 2 ? 1 : 0, ""); });
    vista.alPasar({ tipo: "ordena", palabra: p });
  };
  const cae = (q) => {
    q.aplasta.v = -2.2;
    if (fase === "ordena") {
      if (hojaNueva) { hojaNueva = false; impresas.length = 0; }
      impresas.push({ k: q.k, l: q.letra, t: 0, total: PALABRAS[n % PALABRAS.length][0].length }); hunde.v = -0.5;
      const p = PALABRAS[n % PALABRAS.length][0];
      if (impresas.length === p.length) { fase = "impresa"; brillo.v = 9; vista.alPasar({ tipo: "impresa", palabra: p }); reloj.en(2.6, () => { n++; revolver(); }); }
    } else if (tipos.every((t) => t.hecho)) { fase = "revuelta"; reloj.en(0.9, ordenar); }
  };
  const imprimir = () => {
    xp.globalAlpha = 1; xp.globalCompositeOperation = "source-over"; xp.drawImage(grano, 0, 0);
    const u = W / PW, t = u * 0.98;
    for (const q of impresas) {
      const { total } = q, v = suave(q.t), c = lienzo(Math.ceil(u * 0.92), Math.ceil(u * 1.1)), y = c.getContext("2d");
      y.fillStyle = "#c0121f"; y.textAlign = "center"; y.font = `800 ${t}px Cinzel, "Times New Roman", serif`;
      const w = y.measureText(q.l).width, e = Math.min(1, (c.width * 0.92) / w);
      y.setTransform(e, 0, 0, 1, c.width / 2, c.height / 2 + t * 0.35); y.fillText(q.l, 0, 0); y.setTransform(1, 0, 0, 1, 0, 0);
      y.globalCompositeOperation = "destination-out"; y.drawImage(cm, q.k * 23, q.k * 11, 180, 200, 0, 0, c.width, c.height);
      // la tinta sube desde el centro de la letra
      if (v < 1) { y.globalCompositeOperation = "destination-in"; const g = y.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, c.height * 0.75); g.addColorStop(cotas(v * 0.9, 0, 0.98), "#000"); g.addColorStop(cotas(v * 0.9 + 0.2, 0.01, 1), "transparent"); y.fillStyle = g; y.fillRect(0, 0, c.width, c.height); }
      xp.save(); xp.globalCompositeOperation = "multiply"; xp.translate(W / 2 + (q.k - (total - 1) / 2) * u * (total > 4 ? 0.71 : 0.84), H / 2); xp.rotate(((q.k * 29) % 5 - 2) * 0.006); xp.drawImage(c, -c.width / 2, -c.height / 2); xp.restore();
    }
    tp.needsUpdate = true;
  };
  const posar = () => {
    for (const q of tipos) {
      const s = cotas(q.t / q.dur, 0, 1), a = q.a, d = q.de;
      if (a) {
        // parábola: el avance horizontal es uniforme y la altura, balística
        const h = s, y = mezcla(d.y, a.y, h) + q.alto * 4 * h * (1 - h), rueda = q.vueltas * Math.PI * 2 * suave(tramo(s, 0.06, 0.94));
        q.giro = mezcla(d.giro, a.giro, suave(s));
        q.g.position.set(mezcla(d.x, a.x, h), y, mezcla(d.z, a.z, h) + Math.sin(h * Math.PI) * 0.42 * q.lado);
        // gira sobre su centro, no sobre la base
        q.g.rotation.set(rueda + Math.sin(s * Math.PI) * 0.22 * (q.vueltas ? 0 : -1), q.giro, Math.sin(s * Math.PI) * 0.2 * Math.sign(d.x - a.x || 1), "XYZ");
        const c = TH / 2; q.g.updateMatrix();
        q.g.position.y += c - Math.cos(q.g.rotation.x) * Math.cos(q.g.rotation.z) * c; q.g.position.z -= Math.sin(q.g.rotation.x) * c;
        if (s > 0.5 && q.cambio) { poner(q, q.cambio); q.cambio = ""; }
      }
      const e = 1 + q.aplasta.x * 0.4; q.g.scale.set(1 + (1 - e) * 0.3, e, 1 + (1 - e) * 0.3);
      
      q.g.updateMatrix();
      cuerpos.setMatrixAt(q.i, q.g.matrix); aros.setMatrixAt(q.i, q.g.matrix);
    }
    cuerpos.instanceMatrix.needsUpdate = aros.instanceMatrix.needsUpdate = true;
    // los topes se ajustan a lo larga que sea la palabra
    const m = ajuste.x, x0 = LR / 2 - 0.1, ancho = x0 - m;
    for (const s of [-1, 1]) { o3.position.set(s * (m + ancho / 2), Y_REGLA + 0.28, Z_REGLA); o3.scale.set(Math.max(0.02, ancho), 1, 1); o3.updateMatrix(); tope.setMatrixAt(s < 0 ? 0 : 1, o3.matrix); }
    tope.instanceMatrix.needsUpdate = true;
    mTinta.emissiveIntensity = Math.max(0, brillo.x);
    papel.position.y = Math.min(0, hunde.x * 0.1);
  };
  const o3 = new Group(), ajuste = { x: 0, v: 0 }, metaAjuste = () => (PALABRAS[n % PALABRAS.length][0].length / 2) * HUECO * 0.955 + 0.01;
  const fija = () => {
    const p = repartir();
    impresas.length = 0;
    tipos.forEach((q, i) => { const o = orden[i], a = o ? enRegla(o.k, p.length) : enFila(4); q.k = o ? o.k : -1; q.de = q.a = a; q.t = q.dur = 1; q.hecho = true; q.cambio = ""; poner(q, o ? o.letra : ADORNO); if (o) impresas.push({ k: o.k, l: o.letra, t: 1, total: p.length }); });
    ajuste.x = metaAjuste(); fase = "impresa"; sucio = true;
  };
  const inicio = () => { repartir(); tipos.forEach((q, i) => { const o = orden[i], a = enFila(o ? o.casilla : 4); q.k = o ? o.k : -1; q.de = q.a = a; q.t = q.dur = 1; poner(q, o ? o.letra : ADORNO); }); ajuste.x = metaAjuste(); fase = "revuelta"; };

  return {
    escena, camara,
    redim(w, h) {
      const as = w / h, ancho = as > 1.3, ps = [];
      alza = cotas(0.98 - (as - 0.85) * 0.22, 0.78, 1); giro = ancho ? 0.3 : 0.24;
      // el papel va delante; en apaisado, a la derecha de la regleta y girado
      if (ancho) { hoja.position.set(0.35, -0.16, Z_PAPEL); hoja.rotation.y = -0.05; tarro.position.set(LR / 2 + 0.62, -0.19, Z_REGLA + 0.62); }
      else { hoja.position.set(-0.3, -0.16, Z_PAPEL); hoja.rotation.y = -0.05; tarro.position.set(LR / 2 - 0.02, -0.19, Z_PAPEL + 0.1); }
      sombras[2].position.set(hoja.position.x, -0.17, hoja.position.z); sombras[2].rotation.z = hoja.rotation.y;
      sombras[3].position.set(tarro.position.x, -0.18, tarro.position.z);
      const X = ANCHO / 2 + 0.23;
      for (const x of [-X, X]) ps.push([x, 0.44, fondoZ0 - 0.22], [x, -0.2, fondoZ0 - 0.22], [x, -0.15, Z_REGLA + 0.6], [x * 0.8, 2.3, 0.2]);
      for (const x of [-PW / 2, PW / 2]) ps.push([hoja.position.x + x, -0.1, Z_PAPEL + PH / 2 + 0.1]);
      ps.push([tarro.position.x + 0.46, 0.1, tarro.position.z]);
      cam = encuadre(camara, ps, as, { giro, alza, lleno: 0.92 });
    },
    actualizar(v, primera) { if (!primera) return; if (quieto) fija(); else { inicio(); reloj.en(0.8, ordenar); } },
    puntero(x, y) { ix = cotas(x, -1, 1) * 0.12; iy = cotas(y, -1, 1) * -0.06; },
    arrastre(f, dx, dy, dt, ancho) {
      if (f === "inicio") { cogida = true; ix = iy = 0; } else if (f === "mueve") { orb.x = cotas(orb.x - (dx / (ancho || 300)) * 1.1, -0.34, 0.3); alz.x = cotas(alz.x + (dy / (ancho || 300)) * 0.6, -0.14, 0.14); orb.v = alz.v = 0; } else cogida = false;
    },
    pulsar() {
      if (quieto) { n++; fija(); vista.repintar(); return; }
      if (fase === "revuelve") return;
      if (fase === "ordena") { impresas.length = 0; sucio = true; } // a medio imprimir: hoja limpia
      reloj.parar(); n++; revolver();
    },
    paso(dt) {
      let vivo = false;
      if (!quieto) {
        if (!cogida) { vivo = muelle(orb, ix, dt, 40, 10) || vivo; vivo = muelle(alz, iy, dt, 40, 10) || vivo; } else vivo = true;
        for (const q of tipos) {
          if (!q.hecho) { q.t += dt; vivo = true; if (q.t >= q.dur) { q.t = q.dur; q.hecho = true; cae(q); } }
          vivo = muelle(q.aplasta, 0, dt, 420, 20) || vivo;
        }
        for (const q of impresas) if (q.t < 1) { q.t = Math.min(1, q.t + dt * 3); sucio = vivo = true; }
        vivo = muelle(brillo, 0, dt, 26, 7) || vivo; vivo = muelle(hunde, 0, dt, 160, 14) || vivo; vivo = muelle(ajuste, metaAjuste(), dt, 60, 13) || vivo;
      }
      if (sucio) { sucio = false; imprimir(); }
      posar();
      if (cam) colocar(camara, cam.obj, cam.dist, giro + orb.x, alza + alz.x);
      return vivo;
    },
    fuera() { reloj.parar(); Object.values(letras).forEach((g) => g.dispose()); },
  };
}
