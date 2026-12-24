// v30 · Diccionario encuadernado a la china (线装书): tapa de seda, cosido a la vista y hojas que pasan de verdad.
// Página izquierda: los caracteres en cuadrícula de caligrafía (米字格); derecha: la palabra en español.
import {
  BackSide, BufferGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, FrontSide,
  Group, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, ShadowMaterial, SRGBColorSpace,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "./motor.js";
import { lienzo, normales, respiro, ruido, textura } from "./relieve.js";

const W = 1.5, H = 2.08, G = 0.17, T = 0.035; // hoja, grueso de cada bloque de hojas y tapa
const NX = 30, NY = 6, HOJAS = 3;
const KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","SimSun",serif', SERIF = '"Source Serif 4",Georgia,serif', SANS = '"Plus Jakarta Sans",system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
const ROJO = "rgba(176,38,44,", TINTA = "#33201a";
const HAN = /[\u3400-\u9fff]/;

// Lomo hundido: la hoja sube desde el cosido y luego se tiende
const perfil = (u, abre) => 1 - abre * 0.62 * Math.pow(1 - Math.min(1, u / 0.42), 2.4) - abre * 0.1 * u * u;

function ajustar(x, texto, fuente, tam, max, min) {
  x.font = fuente(tam);
  const w = x.measureText(texto).width;
  if (w > max) { tam = Math.max(min, (tam * max) / w); x.font = fuente(tam); }
  return tam;
}
function parrafo(x, texto, px, py, max, alto, lineas) {
  const trozos = HAN.test(texto) ? texto.match(/.[，。！？；：、）”》…]*/gu) : texto.split(/(?<= )/);
  let l = "", n = 0;
  for (let i = 0; i < trozos.length; i++) {
    if (x.measureText(l + trozos[i]).width > max && l) {
      if (n === lineas - 1) { while (x.measureText(l + "…").width > max) l = l.slice(0, -1); x.fillText(l.trimEnd() + "…", px, py); return py + alto; }
      x.fillText(l, px, py); py += alto; n++; l = "";
    }
    l += trozos[i];
  }
  x.fillText(l, px, py);
  return py + alto;
}

function fondoHoja(A, B) {
  const c = lienzo(A, B), x = c.getContext("2d"), d = x.createImageData(A, B), r = ruido(A, B, 5, 8, 6);
  for (let i = 0; i < r.length; i++) {
    const v = (r[i] - 0.5) * 20;
    d.data[i * 4] = 250 + v * 0.7; d.data[i * 4 + 1] = 240 + v; d.data[i * 4 + 2] = 214 + v * 1.4; d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}
// marco rojo impreso (版框)
function marco(x, A, B) {
  const m = A * 0.085;
  x.strokeStyle = ROJO + ".72)"; x.lineWidth = A * 0.009; x.strokeRect(m, m, A - 2 * m, B - 2 * m);
  x.strokeStyle = ROJO + ".5)"; x.lineWidth = A * 0.003; x.strokeRect(m + A * 0.016, m + A * 0.016, A - 2 * m - A * 0.032, B - 2 * m - A * 0.032);
}

function medianil(x, A, B, dch) {
  const g = x.createLinearGradient(dch ? A : 0, 0, dch ? A * 0.62 : A * 0.38, 0);
  g.addColorStop(0, "rgba(96,52,24,.5)"); g.addColorStop(0.18, "rgba(120,70,34,.2)"); g.addColorStop(1, "rgba(120,70,34,0)");
  x.fillStyle = g; x.fillRect(0, 0, A, B);
}

function hojaZh(x, A, B, p) {
  medianil(x, A, B, true);
  marco(x, A, B);
  const zh = (p?.zh || "").split(/[;；,，/、(（]/)[0].trim(), cars = [...zh];
  x.textAlign = "center";
  if (cars.length && cars.length <= 6 && cars.every((c) => HAN.test(c))) {
    const n = cars.length, cols = n > 3 ? 2 : 1, fil = Math.ceil(n / cols);
    const l = Math.min((B * 0.74) / fil, (A * 0.74) / cols, A * (n === 1 ? 0.66 : 0.52)), x0 = A / 2 - (l * cols) / 2, y0 = B / 2 - (l * fil) / 2;
    cars.forEach((c, i) => {
      const cx = x0 + (i % cols) * l, cy = y0 + Math.floor(i / cols) * l;
      x.strokeStyle = ROJO + ".8)"; x.lineWidth = A * 0.006; x.strokeRect(cx, cy, l, l);
      x.strokeStyle = ROJO + ".42)"; x.lineWidth = A * 0.003; x.setLineDash([A * 0.014, A * 0.011]);
      x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + l, cy + l); x.moveTo(cx + l, cy); x.lineTo(cx, cy + l); x.moveTo(cx + l / 2, cy); x.lineTo(cx + l / 2, cy + l); x.moveTo(cx, cy + l / 2); x.lineTo(cx + l, cy + l / 2); x.stroke(); x.setLineDash([]);
      x.fillStyle = TINTA; x.font = `${l * 0.8}px ${KAI}`;
      const m = x.measureText(c);
      x.fillText(c, cx + l / 2, cy + l / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    });
  } else if (p?.zh) {
    x.fillStyle = TINTA;
    const t = HAN.test(p.zh) ? A * 0.13 : A * 0.1;
    x.font = `600 ${t}px ${HAN.test(p.zh) ? KAI : SERIF}`;
    parrafo(x, p.zh, A / 2, B * 0.42, A * 0.72, t * 1.35, 5);
  }
}
function hojaEs(x, A, B, p) {
  medianil(x, A, B, false);
  marco(x, A, B);
  if (!p?.es) return;
  x.textAlign = "left";
  const mx = A * 0.15, ancho = A * 0.71;
  x.fillStyle = TINTA;
  // si la palabra es larga se parte por espacios antes que encogerla demasiado
  let lineas = [p.es];
  const f = (t) => `700 ${t}px ${SERIF}`;
  x.font = f(A * 0.17);
  if (x.measureText(p.es).width > ancho * 1.35 && p.es.includes(" ")) {
    const w = p.es.split(" "); let k = 1, mejor = 1e9;
    for (let i = 1; i < w.length; i++) { const q = Math.max(w.slice(0, i).join(" ").length, w.slice(i).join(" ").length); if (q < mejor) { mejor = q; k = i; } }
    lineas = [w.slice(0, k).join(" "), w.slice(k).join(" ")];
  }
  const larga = lineas.reduce((a, b) => (a.length > b.length ? a : b));
  const t = ajustar(x, larga, f, A * 0.17, ancho, A * 0.07);
  let y = B * 0.2 + t * 0.4;
  for (const l of lineas) { x.fillText(l, mx, y); y += t * 1.05; }
  y += A * 0.015;
  if (p.tipo) { x.fillStyle = "#8f0c21"; ajustar(x, p.tipo, (q) => `600 ${q}px ${SANS}`, A * 0.052, ancho, A * 0.036); x.fillText(p.tipo, mx, y); y += A * 0.03; }
  y += A * 0.03;
  x.strokeStyle = ROJO + ".55)"; x.lineWidth = A * 0.004; x.beginPath(); x.moveTo(mx, y); x.lineTo(mx + ancho, y); x.stroke();
  y += A * 0.12;
  if (p.ejemplo) { x.fillStyle = "#3b2416"; x.font = `500 ${A * 0.066}px ${SERIF}`; y = parrafo(x, p.ejemplo, mx, y, ancho, A * 0.092, 5) + A * 0.03; }
  if (p.ejemploZh && y < B * 0.86) { x.fillStyle = "#54382a"; x.font = `${A * 0.066}px ${HAN.test(p.ejemploZh) ? KAI : SERIF}`; parrafo(x, p.ejemploZh, mx, y, ancho, A * 0.094, Math.max(1, Math.floor((B * 0.9 - y) / (A * 0.094)))); }
}
// hojas de paso cuando se salta de tomo o muy lejos: columnas de entradas sin leer
function hojaRelleno(x, A, B) {
  marco(x, A, B);
  let s = 7;
  const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = B * 0.14; y < B * 0.88; y += A * 0.05) { x.fillStyle = `rgba(60,38,28,${0.3 + az() * 0.2})`; x.fillRect(A * 0.15, y, A * (0.3 + az() * 0.38), A * 0.012); }
}

export default async function crearLibro(vista, ini) {
  const quieto = vista.quieto, A = (vista.px || 500) > 420 ? 768 : 512, B = Math.round((A * H) / W);
  if (document.fonts) await Promise.all([`700 60px ${SERIF}`, `500 60px ${SERIF}`, `600 60px ${SANS}`, "700 60px Cinzel"].map((f) => document.fonts.load(f).catch(() => {})));
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1.5, 0.1, 40);
  escena.environmentIntensity = 0.55;
  const luz = new DirectionalLight("#fff0d8", 2.5);
  luz.position.set(-2.6, 5.2, 0.6);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -2.9, right: 2.9, top: 2.6, bottom: -2.6, near: 1, far: 11 });
  luz.shadow.radius = 5; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.02;
  escena.add(luz);
  const mesa = new Group(), libro = new Group();
  libro.rotation.x = -Math.PI / 2; // se construye de pie (z = grueso) y se tumba
  mesa.add(libro);
  escena.add(mesa);
  const suelo = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.36 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.002; suelo.receiveShadow = true;
  mesa.add(suelo);

  const aniso = Math.min(8, vista.motor.renderer.capabilities.getMaxAnisotropy());
  const lona = (a, b) => { const c = lienzo(a, b), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return { c, x: c.getContext("2d"), t }; };
  const fondo = fondoHoja(A, B);
  await respiro();
  const papel = (l) => new MeshStandardMaterial({ map: l.t, roughness: 0.88, envMapIntensity: 0.9 });

  // --- materiales ---
  const n = 128, alt = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) alt[y * n + x] = (((x >> 2) + (y >> 2)) & 1 ? Math.abs(Math.sin((x * Math.PI) / 4)) : Math.abs(Math.sin((y * Math.PI) / 4))) * 0.9;
  const trama = textura(normales(alt, n, n), n, n, { repetir: true, aniso });
  trama.repeat.set(9, 12);
  // brocado tono sobre tono con hilo de oro: círculos enlazados (连钱纹)
  const bro = lona(256, 256);
  bro.t.wrapS = bro.t.wrapT = RepeatWrapping;
  bro.t.repeat.set(4, 5.5);
  const tejer = (color) => {
    const x = bro.x;
    x.fillStyle = color; x.fillRect(0, 0, 256, 256);
    for (const [w, c] of [[17, "rgba(8,8,24,.3)"], [3.5, "rgba(222,172,84,.62)"]]) {
      x.lineWidth = w; x.strokeStyle = c;
      for (let i = -1; i < 4; i++) for (let j = -1; j < 4; j++) for (const [d, r] of [[0, 90.5], [64, 7]]) { x.beginPath(); x.arc(i * 128 + d, j * 128 + d, r, 0, Math.PI * 2); x.stroke(); }
    }
    bro.t.needsUpdate = true;
  };
  const mTapa = new MeshStandardMaterial({ map: bro.t, roughness: 0.46, metalness: 0.2, normalMap: trama, envMapIntensity: 1.1 });
  const mHilo = new MeshStandardMaterial({ color: "#f3dfae", roughness: 0.55 });
  const cCanto = lienzo(8, 128), xc = cCanto.getContext("2d");
  for (let i = 0; i < 128; i++) { const v = 200 + ((i * 7919) % 53); xc.fillStyle = `rgb(${v},${v - 16},${v - 54})`; xc.fillRect(0, i, 8, 1); }
  const tCanto = new CanvasTexture(cCanto);
  tCanto.colorSpace = SRGBColorSpace; tCanto.wrapS = tCanto.wrapT = RepeatWrapping;
  const mCanto = new MeshStandardMaterial({ map: tCanto, roughness: 0.95 });

  // --- bloques de hojas ---
  function bloque() {
    const cara = new PlaneGeometry(W, H, NX, 1), lado = new BufferGeometry(), idx = [], uv = [];
    // canto: abajo, frente y arriba, siguiendo el perfil
    const cols = 2 * (NX + 1) + 2;
    for (let i = 0; i < cols; i++) uv.push(i, 0, i, 1);
    for (let i = 0; i < cols - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    lado.setAttribute("position", new Float32BufferAttribute(new Float32Array(cols * 6), 3));
    lado.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    lado.setIndex(idx);
    return { cara, lado };
  }
  function formar(b, signo, abre, grueso) {
    const p = b.cara.attributes.position, q = b.lado.attributes.position;
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, z = grueso * perfil(u, abre), x = u * W;
      for (let j = 0; j < 2; j++) { const k = j * (NX + 1) + (signo > 0 ? i : NX - i); p.setXYZ(k, signo * x, (j ? -1 : 1) * (H / 2), z); }
      q.setXYZ(i * 2, signo * x, -H / 2, 0); q.setXYZ(i * 2 + 1, signo * x, -H / 2, z);
      const r = 2 * NX + 1 - i;
      q.setXYZ((r + 1) * 2 - 2, signo * x, H / 2, 0); q.setXYZ((r + 1) * 2 - 1, signo * x, H / 2, z);
    }
    for (let i = (2 * NX + 2) * 2; i < q.count; i++) q.setXYZ(i, 0, H / 2, 0);
    p.needsUpdate = q.needsUpdate = true;
    b.cara.computeVertexNormals(); b.lado.computeVertexNormals();
    b.cara.computeBoundingSphere(); b.lado.computeBoundingSphere();
  }
  mCanto.side = DoubleSide;
  const izq = lona(A, B), der = lona(A, B), bI = bloque(), bD = bloque();
  const mI = new Mesh(bI.cara, papel(izq)), mD = new Mesh(bD.cara, papel(der));
  const grupoD = new Group(), grupoI = new Group();
  grupoD.position.z = T;
  grupoD.add(mD, new Mesh(bD.lado, mCanto));
  grupoI.add(mI, new Mesh(bI.lado, mCanto));

  // --- tapas ---
  const V = 0.045;
  const gTapa = new RoundedBoxGeometry(W + V, H + 2 * V, T, 3, 0.014);
  const trasera = new Mesh(gTapa, mTapa);
  trasera.position.set((W + V) / 2, 0, T / 2);
  const delantera = new Group();
  const tapa = new Mesh(gTapa, mTapa);
  tapa.position.set((W + V) / 2, 0, 0);
  delantera.add(tapa);
  // etiqueta (签条)
  const etq = lona(256, 832), mEtq = new Mesh(new PlaneGeometry(0.36, 1.17), new MeshStandardMaterial({ map: etq.t, roughness: 0.85 }));
  mEtq.position.set(W - 0.3, 0.32, T / 2 + 0.004);
  delantera.add(mEtq);
  // cosido de cuatro ojos: hilo doble con vueltas al lomo y a las cabezas
  const hilos = [], hz = T / 2 + 0.006, hx = 0.17, barra = (x0, y0, x1, y1, d) => {
    const l = Math.hypot(x1 - x0, y1 - y0), g = new CylinderGeometry(0.0095, 0.0095, l, 8, 1);
    g.rotateZ(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, hz);
    hilos.push(g);
  };
  for (const d of [-0.011, 0.011]) {
    barra(hx + d, -H / 2 - V, hx + d, H / 2 + V);
    for (const y of [-0.8, -0.27, 0.27, 0.8]) barra(0, y + d, hx, y + d);
  }
  const cosido = new Mesh(mergeGeometries(hilos), mHilo);
  hilos.forEach((g) => g.dispose());
  delantera.add(cosido);
  const lomo = new Mesh(new RoundedBoxGeometry(0.05, H + 2 * V, 1, 2, 0.02), mTapa);
  // las hojas de la izquierda van pegadas al revés de la tapa y giran con ella
  grupoI.rotation.y = Math.PI;
  grupoI.position.z = -T / 2;
  delantera.add(grupoI);
  libro.add(trasera, grupoD, delantera, lomo);

  // --- hojas que pasan ---
  const gHoja = () => new PlaneGeometry(W, H, NX, NY);
  const hojas = Array.from({ length: HOJAS }, () => {
    const f = lona(A, B), d = lona(A, B), g = gHoja(), m = new Group();
    d.t.wrapS = RepeatWrapping; d.t.repeat.x = -1; d.t.offset.x = 1;
    const mf = papel(f), md = papel(d);
    mf.side = FrontSide; md.side = BackSide;
    mf.shadowSide = md.shadowSide = DoubleSide;
    const a = new Mesh(g, mf), b = new Mesh(g, md);
    a.castShadow = true; a.receiveShadow = b.receiveShadow = true;
    m.add(a, b); m.visible = false; m.position.z = T;
    libro.add(m);
    return { f, d, g, m };
  });
  for (const m of [mI, mD, tapa, trasera, mEtq, cosido, lomo, grupoD.children[1], grupoI.children[1]]) m.castShadow = m.receiveShadow = true;
  mI.castShadow = mD.castShadow = false;

  function curvar(h, t) {
    // la hoja se levanta por el borde, se arquea y cae; al llegar se amolda al perfil del bloque
    const p = h.g.attributes.position, fi = suave(t) * Math.PI, arco = Math.sin(fi);
    let x = 0, z = 0;
    const px = [0], pz = [0], ds = W / NX;
    for (let i = 1; i <= NX; i++) {
      const s = i / NX, a = fi + arco * (0.95 * (0.5 - s) + 0.35 * Math.sin(s * Math.PI)) * (t < 0.5 ? -1 : 1) * (0.35 + 0.65 * Math.abs(Math.cos(fi)));
      x += Math.cos(a) * ds; z += Math.sin(a) * ds; px.push(x); pz.push(z);
    }
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, rep = G * perfil(u, 1) + 0.004, zf = Math.max(rep, G * 0.38 + pz[i] * 0.98 + (rep - G * 0.38) * (1 - arco));
      for (let j = 0; j <= NY; j++) p.setXYZ(j * (NX + 1) + i, px[i], H / 2 - (j / NY) * H, zf);
    }
    p.needsUpdate = true;
    h.g.computeVertexNormals();
    h.g.computeBoundingSphere();
  }

  // --- estado ---
  let actual = null, tomo = null, abierto = null, abre = { x: 0, v: 0 }, paso = null, cola = null, ix = 0, iy = 0;
  const ox = { x: 0, v: 0 }, oy = { x: 0, v: 0 };
  let cogido = 0;
  const dibujar = (l, f, p) => { l.x.setTransform(1, 0, 0, 1, 0, 0); l.x.drawImage(fondo, 0, 0); f(l.x, A, B, p); l.t.needsUpdate = true; };
  const copiar = (a, de) => { a.x.setTransform(1, 0, 0, 1, 0, 0); a.x.drawImage(de.c, 0, 0); a.t.needsUpdate = true; };

  function rotular(v) {
    const { x, c, t } = etq, a = c.width, b = c.height;
    x.drawImage(fondo, 0, 0, a, b);
    x.strokeStyle = TINTA; x.lineWidth = 7; x.strokeRect(15, 15, a - 30, b - 30); x.lineWidth = 2; x.strokeRect(27, 27, a - 54, b - 54);
    x.fillStyle = TINTA; x.textAlign = "center";
    const zh = [...(v.zh || "词典")].slice(0, 6), q = Math.min(150, (b - 130) / zh.length);
    x.font = `700 ${q * 0.86}px ${KAI}`;
    const y0 = b / 2 - (q * zh.length) / 2;
    if (zh.every((k) => HAN.test(k))) zh.forEach((k, i) => x.fillText(k, a / 2, y0 + q * (i + 0.8)));
    else { x.save(); x.translate(a / 2, b / 2); x.rotate(Math.PI / 2); ajustar(x, v.zh, (k) => `700 ${k}px ${SERIF}`, 110, b - 120, 30); x.fillText(v.zh, 0, 34); x.restore(); }
    t.needsUpdate = true;
    tejer(v.color || "#16305e");
  }
  function colocar() {
    const o = suave(Math.min(1, Math.max(0, abre.x))), th = -o * Math.PI;
    const gi = G * (0.3 + 0.7 * o), gd = G * (1.1 - 0.1 * o);
    formar(bD, 1, o, gd);
    formar(bI, -1, o, gi);
    delantera.position.z = (1 - o) * (T + gd + gi) + T / 2 + Math.sin(o * Math.PI) * 0.06;
    delantera.rotation.y = th;
    cosido.visible = o < 0.9;
    lomo.scale.z = mezcla(T * 2 + gd + gi, T * 1.2, o);
    lomo.position.set(-0.012 * (1 - o), 0, lomo.scale.z / 2);
    libro.position.x = -(W / 2) * (1 - o);
  }
  const mezcla = (a, b, t) => a + (b - a) * t;

  function terminar() {
    if (!paso) return;
    dibujar(izq, hojaZh, paso.a); dibujar(der, hojaEs, paso.a);
    hojas.forEach((h) => (h.m.visible = false));
    paso = null;
  }
  function pasar(de, a, dir, cuantas) {
    paso = { t: 0, a, dir, n: cuantas };
    for (let i = 0; i < cuantas; i++) {
      const h = hojas[i], prim = i === 0, ult = i === cuantas - 1;
      if (dir > 0) {
        prim ? copiar(h.f, der) : dibujar(h.f, hojaRelleno);
        dibujar(h.d, ult ? hojaZh : hojaRelleno, a);
      } else {
        prim ? copiar(h.d, izq) : dibujar(h.d, hojaRelleno);
        dibujar(h.f, ult ? hojaEs : hojaRelleno, a);
      }
    }
    // la página que queda debajo ya es la nueva
    if (dir > 0) dibujar(der, hojaEs, a); else dibujar(izq, hojaZh, a);
  }
  const clave = (p) => (p ? `${p.es}|${p.zh}` : "");
  function mostrar(v) {
    const nueva = v.palabra || null, kt = JSON.stringify(v.tomo);
    const otroTomo = tomo !== null && kt !== tomo, primera = tomo === null;
    if (primera || otroTomo) { tomo = kt; rotular(v.tomo || {}); }
    const quiere = v.abierto ?? !!nueva;
    if (clave(nueva) !== clave(actual) || otroTomo) {
      const antes = actual;
      actual = nueva;
      terminar();
      if (primera || quieto || abre.x < 0.6 || !quiere) { dibujar(izq, hojaZh, nueva); dibujar(der, hojaEs, nueva); }
      else {
        const dir = (nueva?.es || "").localeCompare(antes?.es || "", "es") >= 0 ? 1 : -1;
        const lejos = otroTomo || (nueva?.es || "")[0]?.toLowerCase() !== (antes?.es || "")[0]?.toLowerCase();
        pasar(antes, nueva, dir, lejos ? HOJAS : 1);
      }
    } else if (primera) { dibujar(izq, hojaZh, null); dibujar(der, hojaEs, null); }
    abierto = quiere;
    if (quieto || (primera && v.entrada === false)) abre.x = abierto ? 1 : 0;
  }

  return {
    escena, camara,
    // el lienzo sobresale por arriba (ver CSS) para que la hoja no se corte al levantarse
    redim(w, h) { const b = Math.min(h, Math.round(w / 1.5)); camara.aspect = w / b; camara.setViewOffset(w, b, 0, b - h, w, h); },
    actualizar(v) { mostrar(v); colocar(); vista.repintar(); },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.09; iy = Math.max(-1, Math.min(1, y)) * -0.05; },
    arrastre(fase, dx) {
      if (fase === "inicio") { cogido = 0; ix = iy = 0; }
      else if (fase === "mueve") cogido += dx;
      else if (Math.abs(cogido) > 36) vista.alPasar?.(cogido < 0 ? 1 : -1);
    },
    pulsar() { if (ini.libre) { abierto = !abierto; if (quieto) { abre.x = abierto ? 1 : 0; colocar(); vista.repintar(); } } },
    paso(dt) {
      let vivo = false;
      if (!quieto) {
        vivo = muelle(ox, ix, dt, 50, 11) || vivo;
        vivo = muelle(oy, iy, dt, 50, 11) || vivo;
      }
      const meta = abierto ? 1 : 0;
      if (abre.x !== meta) {
        abre.x = meta > abre.x ? Math.min(1, abre.x + dt / 0.95) : Math.max(0, abre.x - dt / 0.8);
        colocar();
        vivo = true;
      }
      if (paso) {
        paso.t += dt;
        let queda = false;
        for (let i = 0; i < paso.n; i++) {
          const q = tramo(paso.t, i * 0.13, i * 0.13 + 0.72), h = hojas[i];
          h.m.visible = q < 1 || i === paso.n - 1;
          // la última en salir queda encima
          h.m.position.z = T + (paso.dir > 0 ? (q < 0.5 ? paso.n - i : i) : q < 0.5 ? paso.n - i : i) * 0.004;
          curvar(h, paso.dir > 0 ? q : 1 - q);
          if (q < 1) queda = true;
        }
        if (!queda) terminar();
        vivo = true;
      }
      mesa.rotation.y = ox.x;
      const o = suave(abre.x), e = 1.02 + oy.x, r = 5.7 + 0.25 * o;
      camara.position.set(0, Math.sin(e) * r, Math.cos(e) * r - 0.12);
      camara.lookAt(0, 0.05, -0.12);
      return vivo;
    },
    fuera() { hojas.forEach((h) => (h.m.visible = true)); },
  };
}
