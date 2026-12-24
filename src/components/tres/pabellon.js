// v34 · Pabellón del examen imperial (贡院): terraza de mármol, cuatro columnas de laca (una por prueba, altura = nota)
// y un tejado de teja vidriada que descansa donde las notas lo dejan. Reglas en progreso/pabellonReglas.js.
import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry,
  DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  Path, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "./relieve.js";
import { pintarTalla } from "./trazos.js";
import { EJES, MARCA, PIE, altura, tejado } from "../progreso/pabellonReglas.js";

const TH = 0.74, TW = 3.98, TZ0 = -1.25, TZ1 = 1.05; // terraza (su suelo es y = 0)
const RX = 2.75, W = 4.35, D = 1.5, EV = 1.06, H = 1.1, LEVA = 0.5; // tejado: cumbrera, medio ancho, medio fondo, alero, alto, punta
const R = 0.205; // radio de columna
const TIEMPO = 1.55; // lo que tarda en levantarse
const KAITI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","STSong",serif';

/* ---------- geometría ---------- */
const sinIndice = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const k in q.attributes) if (!["position", "normal", "uv", "color"].includes(k)) q.deleteAttribute(k); return q; };
const pon = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const tinte = (g, c) => {
  const q = sinIndice(g), k = new Color(c), n = q.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; }
  q.setAttribute("color", new BufferAttribute(a, 3));
  return q;
};
const une = (l) => { const g = mergeGeometries(l.map(sinIndice)); l.forEach((x) => x.dispose()); return g; };
const caja = (w, h, d, r = 0.02, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const torno = (p, n = 24) => new LatheGeometry(p.map((v) => new Vector2(...v)), n);
const barra = (l, r = 0.035) => { // caña de bambú con sus nudos, de y = 0 a y = l
  const p = [[0.001, 0], [r, 0]], n = Math.max(1, Math.round(l / 0.44));
  for (let i = 1; i <= n; i++) { const y = (l * i) / n; p.push([r * 0.96, y - 0.03], [r * 1.24, y - 0.01], [r, y]); }
  p.push([0.001, l]);
  return torno(p, r > 0.04 ? 7 : 6);
};
// UV por posición en el mundo: el mármol no se estira de una pieza a otra
const uvMundo = (g, e = 0.32) => {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay > ax && ay > az) u.setXY(i, p.getX(i) * e, p.getZ(i) * e); else if (ax > az) u.setXY(i, p.getZ(i) * e, p.getY(i) * e); else u.setXY(i, p.getX(i) * e, p.getY(i) * e);
  }
  return g;
};

// Superficie del tejado de cuatro aguas: cóncava, tendida en el alero y con las puntas levantadas
const lado = (x) => Math.max(0, Math.min(1, (Math.abs(x) - RX) / (W - RX)));
function techo(x, z) {
  const c = lado(x), t = Math.min(1, Math.abs(z) / D), m = Math.max(c, t);
  return EV + H * (0.42 * (1 - m) + 0.58 * Math.pow(1 - m, 2.3)) + LEVA * Math.pow(c * t, 2.6);
}
const VERDE = new Color("#0a4a41"), VERDE2 = new Color("#13705f"), AMBAR = new Color("#e09a1e");
function tejas() {
  const pos = [], nor = [], col = [], ix = [], NS = 4, r = 0.07, c = new Color(), extremos = [];
  const n = new Vector3(), t = new Vector3(), b = new Vector3(), q = new Vector3();
  const fila = (punto, largo, lateral, sem) => {
    const N = Math.max(2, Math.round(largo / 0.27)), ini = pos.length / 3;
    const anillos = [];
    for (let i = 0; i < N; i++) anillos.push([i / N, 0.9, i], [(i + 1) / N - 0.004, 1.12, i]);
    anillos.forEach(([s, e, teja]) => {
      const a = punto(s), z = punto(Math.min(1, s + 0.01)), y = punto(Math.max(0, s - 0.01));
      t.subVectors(z, y).normalize();
      b.copy(lateral);
      n.crossVectors(t, b).normalize();
      if (n.y < 0) n.negate();
      const oro = teja >= N - 1;
      c.copy(oro ? AMBAR : VERDE).lerp(oro ? AMBAR : VERDE2, 0.5 + 0.5 * Math.sin(sem * 7.3 + teja * 3.1)).multiplyScalar(e > 1 ? 1.08 : 0.8);
      for (let k = 0; k <= NS; k++) {
        const f = (k / NS) * Math.PI;
        q.copy(b).multiplyScalar(Math.cos(f)).addScaledVector(n, Math.sin(f));
        pos.push(a.x + q.x * r * e, a.y + q.y * r * e, a.z + q.z * r * e);
        nor.push(q.x + t.x * (e > 1 ? 0.35 : -0.1), q.y + t.y * (e > 1 ? 0.35 : -0.1), q.z + t.z * (e > 1 ? 0.35 : -0.1));
        col.push(c.r, c.g, c.b);
      }
    });
    const F = NS + 1;
    // sentido de los triángulos según la mano de (lateral, normal, avance)
    q.crossVectors(b, n); const dir = q.dot(t) > 0;
    for (let i = 0; i < anillos.length - 1; i++) for (let k = 0; k < NS; k++) {
      const a = ini + i * F + k, d = a + F;
      if (dir) ix.push(a, a + 1, d, a + 1, d + 1, d); else ix.push(a, d, a + 1, a + 1, d, d + 1);
    }
    extremos.push([punto(1), t.clone()]);
  };
  const nx = 54, vx = new Vector3(1, 0, 0), vz = new Vector3(0, 0, 1);
  for (let i = 0; i < nx; i++) { const x = -W + ((i + 0.5) * 2 * W) / nx, z0 = lado(x) * D; if (D - z0 > 0.06) fila((s) => { const z = z0 + (D - z0) * s; return new Vector3(x, techo(x, z), z); }, (D - z0) * 1.25, vx, i); }
  const nz = 18;
  for (const m of [-1, 1]) for (let i = 0; i < nz; i++) {
    const z = -D + ((i + 0.5) * 2 * D) / nz, x0 = RX + (Math.abs(z) / D) * (W - RX);
    if (W - x0 > 0.06) fila((s) => { const x = x0 + (W - x0) * s; return new Vector3(m * x, techo(x, z), z); }, (W - x0) * 1.25, vz, i + 90);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(ix);
  g.normalizeNormals();
  return { g, extremos };
}
function manto(baja, nx, nz) { // la tabla del tejado (cama de tejas) y, más abajo, su cara inferior
  const g = new PlaneGeometry(2 * W, 2 * D, nx, nz);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, techo(p.getX(i), p.getZ(i)) - baja);
  g.computeVertexNormals();
  return g;
}

/* ---------- materiales pintados ---------- */
/** Relieve dorado sobre un fondo pintado: `fondo(ctx)` a color y `oro(ctx)` en blanco. Devuelve mapas para PBR. */
function dorado(w, h, fondo, oro, { alto = 5, repetir = false, rug = 0.3 } = {}) {
  const cf = lienzo(w, h), xf = cf.getContext("2d", { willReadFrequently: true }), co = lienzo(w, h), xo = co.getContext("2d", { willReadFrequently: true });
  fondo(xf);
  xo.fillStyle = xo.strokeStyle = "#fff"; xo.lineCap = xo.lineJoin = "round";
  oro(xo);
  const f = xf.getImageData(0, 0, w, h).data, a = alfaDe(co), d = desenfocar(distancia(a, w, h), w, h, 1);
  const alt = new Float32Array(w * h), c = new Uint8Array(w * h * 4), o = new Uint8Array(w * h * 4);
  for (let i = 0; i < alt.length; i++) {
    const p = Math.min(1, d[i] / alto), q = i * 4, m = a[i];
    alt[i] = alto * 0.8 * Math.sin((p * Math.PI) / 2);
    const s = 0.62 + 0.38 * p;
    c[q] = 255 * s * m + f[q] * (1 - m); c[q + 1] = 196 * s * m + f[q + 1] * (1 - m); c[q + 2] = 92 * s * m + f[q + 2] * (1 - m); c[q + 3] = 255;
    o[q] = o[q + 3] = 255; o[q + 1] = 255 * (rug + (0.27 - rug) * m); o[q + 2] = 255 * m;
  }
  const op = { repetir }, orm = textura(o, w, h, op);
  return { map: textura(c, w, h, { srgb: true, repetir }), roughnessMap: orm, metalnessMap: orm, normalMap: textura(normales(alt, w, h), w, h, op), roughness: 1, metalness: 1 };
}
const nube = (x, px, py, e, giro = 0) => { // nube ruyi (祥云) de tres volutas con cola
  x.save(); x.translate(px, py); x.rotate(giro); x.scale(e, e); x.lineWidth = 3.4;
  for (const [a, b, r, m] of [[-13, 0, 8, 1], [0, -8, 10, 1], [13, 0, 8, -1]]) {
    x.beginPath();
    for (let i = 0; i <= 20; i++) { const q = i / 20, an = 2.4 + q * 7.6, k = r * (1 - 0.75 * q); x[i ? "lineTo" : "moveTo"](a + m * Math.cos(an) * k, b + Math.sin(an) * k); }
    x.stroke();
  }
  x.beginPath(); x.moveTo(-18, 9); x.bezierCurveTo(-6, 15, 8, 15, 17, 8); x.stroke();
  x.beginPath(); x.moveTo(8, 14); x.bezierCurveTo(22, 20, 32, 13, 40, 18); x.stroke();
  x.restore();
};
function pintarDragon(x, w, h) { // cuerpo de dragón enroscado que sube por la columna, entre nubes
  const eje = (s) => [w * (0.1 + s * 2.1) + Math.sin(s * 17) * w * 0.05, h * (1.03 - s * 1.08)];
  const N = 240, cada = (f) => { for (const dx of [0, -w, -2 * w, -3 * w]) for (let i = 0; i <= N; i++) { const s = i / N, [a, b] = eje(s), [a2, b2] = eje(s + 0.002); f(dx + a, b, Math.atan2(b2 - b, a2 - a), w * 0.098 * (0.86 + 0.14 * Math.sin(s * 23)), i); } };
  cada((a, b, an, g, i) => { // aletas del lomo y cuerpo
    const q = an - Math.PI / 2, P = (d, l) => [a + Math.cos(q) * g * d + Math.cos(an) * l, b + Math.sin(q) * g * d + Math.sin(an) * l];
    if (i % 5 === 0) { x.beginPath(); x.moveTo(...P(0.9, -13)); x.quadraticCurveTo(...P(1.2, -2), ...P(1.62, 9)); x.quadraticCurveTo(...P(1.15, 8), ...P(0.9, 11)); x.fill(); }
    x.beginPath(); x.arc(a, b, g, 0, 7); x.fill();
  });
  for (const dx of [0, -w, -2 * w, -3 * w]) for (const s of [0.11, 0.29, 0.46, 0.63, 0.8]) { // patas con garras
    const [a, b] = eje(s), X = dx + a, Y = b + w * 0.07;
    x.lineWidth = 19; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 44, Y + 14, X + 30, Y + 48); x.stroke();
    x.lineWidth = 7; for (const k of [-1, -0.35, 0.35, 1]) { x.beginPath(); x.moveTo(X + 30, Y + 46); x.quadraticCurveTo(X + 30 + k * 26, Y + 56, X + 30 + k * 21, Y + 80); x.stroke(); }
  }
  for (let i = 0; i < 9; i++) { const s = (i + 0.4) / 9, [a, b] = eje(s); for (const dx of [0, -w, -2 * w, -3 * w]) nube(x, dx + a + w * 0.52, b, 1.9, i % 2 ? 0.2 : -0.2); }
  x.globalCompositeOperation = "destination-out"; // escamas y vientre, a buril
  cada((a, b, an, g, i) => {
    const q = an + Math.PI / 2, P = (d) => [a + Math.cos(q) * g * d, b + Math.sin(q) * g * d];
    x.beginPath(); x.arc(...P(0.5), 1.9, 0, 7); x.fill();
    if (i % 4 === 0) { x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.56)); x.lineTo(...P(0.98)); x.stroke(); x.lineWidth = 3.4; for (const k of i % 8 ? [-0.62, -0.1] : [-0.88, -0.36, 0.2]) { x.beginPath(); x.arc(...P(k), g * 0.27, an - 1.4, an + 1.4); x.stroke(); } }
  });
  x.globalCompositeOperation = "source-over";
}
const greca = (x, y, w, u, g) => { // greca de meandros
  x.lineWidth = g; x.lineCap = "butt"; x.lineJoin = "miter";
  for (let a = 0; a < w; a += u * 5) { x.beginPath(); [[0, 4], [0, 0], [4, 0], [4, 3], [2, 3], [2, 1.6]].forEach(([i, j], k) => x[k ? "lineTo" : "moveTo"](a + (i + 0.5) * u, y + j * u)); x.stroke(); }
  x.lineCap = x.lineJoin = "round";
};
function pintarViga(x, w, h) { // 和玺彩画: paños de azul y verde separados por orlas quebradas
  const g = (c1, c2) => { const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, c1); l.addColorStop(0.5, c2); l.addColorStop(1, c1); return l; };
  const az = g("#0b2c63", "#17509a"), ve = g("#07463b", "#0f7a62");
  x.fillStyle = az; x.fillRect(0, 0, w, h);
  const p = [0, 0.13, 0.33, 0.67, 0.87, 1];
  for (let i = 0; i < 5; i++) { if (i % 2) { x.fillStyle = ve; x.beginPath(); const a = p[i] * w, b = p[i + 1] * w, q = h * 0.42; x.moveTo(a - q, h / 2); x.lineTo(a, 0); x.lineTo(b, 0); x.lineTo(b + q, h / 2); x.lineTo(b, h); x.lineTo(a, h); x.fill(); } }
  x.fillStyle = "#8f1218"; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.13, h * 0.32, 0, 0, 7); x.fill();
}
function orlasViga(x, w, h) {
  x.lineWidth = 4;
  x.strokeRect(-9, 7, w + 18, h - 14);
  for (const [q, m] of [[0.13, 1], [0.33, -1], [0.67, 1], [0.87, -1]]) for (const d of [0, 13]) { const a = q * w + m * d; x.beginPath(); x.moveTo(a, 7); x.lineTo(a - m * h * 0.4, h / 2); x.lineTo(a, h - 7); x.stroke(); }
  x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.13, h * 0.32, 0, 0, 7); x.stroke();
  for (const q of [0.045, 0.21, 0.25, 0.42, 0.46, 0.5, 0.54, 0.58, 0.75, 0.79, 0.94]) nube(x, q * w, h / 2 - 2, h / 74, 0);
}

const TALLA = { // 贡院 en letra de sello, con el mismo buril que 合格
  贡: [[[18, 5], [82, 5]], [[50, 5], [50, 29]], [[5, 29], [95, 29]], [[24, 76], [24, 44], [76, 44], [76, 76]], [[50, 54], [50, 68], [34, 86], [8, 97]], [[62, 78], [92, 97]]],
  院: [[[8, 5], [8, 97]], [[8, 5], [35, 5], [24, 32], [37, 50], [31, 68], [16, 68]], [[70, 1], [70, 13]], [[46, 30], [46, 14], [96, 14], [96, 30]], [[56, 34], [86, 34]], [[44, 53], [98, 53]], [[62, 53], [60, 76], [42, 97]], [[79, 53], [79, 93], [97, 93], [97, 80]]],
};
function pintarCartel(apto) {
  const w = 512, h = 256; // proporción del cartel
  let letras;
  const o = dorado(w, h, (x) => {
    const l = x.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, apto ? "#c01722" : "#0c1f45"); l.addColorStop(1, apto ? "#7d0912" : "#071228");
    x.fillStyle = l; x.fillRect(0, 0, w, h);
  }, (x) => {
    x.lineWidth = 5; x.strokeRect(20, 20, w - 40, h - 40);
    const g = 13;
    if (apto) { pintarTalla(x, "合", 82, 58, 138, 140 , g); pintarTalla(x, "格", 292, 58, 138, 140, g); }
    else { x.lineWidth = g; x.lineCap = "square"; x.lineJoin = "miter"; [["贡", 82], ["院", 292]].forEach(([c, a]) => TALLA[c].forEach((t) => { x.beginPath(); t.forEach(([i, j], k) => x[k ? "lineTo" : "moveTo"](a + i * 1.38, 58 + j * 1.4)); x.stroke(); })); }
      letras = alfaDe(x.canvas);
  }, { alto: 4, rug: 0.22 });
  const l = new Uint8Array(w * h * 4), v = desenfocar(letras, w, h, 7, 2);
  for (let i = 0; i < letras.length; i++) { const k = Math.min(1, letras[i] + v[i] * 0.2); l[i * 4] = 255 * k; l[i * 4 + 1] = 176 * k * k; l[i * 4 + 2] = 70 * k * k * k; l[i * 4 + 3] = 255; }
  o.emissiveMap = textura(l, w, h, { srgb: true });
  return o;
}
function marmol(S) {
  const a = ruido(S, S, 3, 8, 5), b = ruido(S, S, 5, 31, 4), c = new Uint8Array(S * S * 4);
  for (let i = 0; i < a.length; i++) {
    const v = Math.pow(1 - Math.min(1, Math.abs(b[i] - 0.5) * 13), 3) * 0.22, m = 0.8 + (a[i] - 0.5) * 0.34 - v;
    c[i * 4] = 236 * m; c[i * 4 + 1] = 224 * m; c[i * 4 + 2] = 204 * m; c[i * 4 + 3] = 255;
  }
  return textura(c, S, S, { srgb: true, repetir: true });
}
const deLienzo = (w, h, f) => { const c = lienzo(w, h); f(c.getContext("2d"), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };

/* ---------- escena ---------- */
export default async function crearPabellon(vista, ini) {
  const quieto = vista.quieto;
  await document.fonts?.load?.("700 40px Cinzel").catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(20, 1.4, 1, 60), mundo = new Group();
  escena.add(mundo);
  escena.environmentIntensity = 0.52;
  const sol = new DirectionalLight("#ffe2b8", 3.3);
  sol.position.set(-4.6, 6.2, 8.4); sol.target.position.set(0, 1.2, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 5, bottom: -4.4, near: 2, far: 22 });
  sol.shadow.radius = 4; sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
  const contra = new DirectionalLight("#7fa8ff", 0.9);
  contra.position.set(6, 5, -7);
  const farol = new PointLight("#ff9a3c", 0, 7, 1.7); // se enciende con 合格
  escena.add(sol, sol.target, contra, farol);

  const mMarmol = new MeshPhysicalMaterial({ map: marmol(256), roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.8 });
  const mOro = new MeshStandardMaterial({ color: "#f3b648", metalness: 1, roughness: 0.3 });
  const mTeja = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.25 });
  const mAmbar = new MeshPhysicalMaterial({ color: "#d08a16", roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
  const mCama = new MeshStandardMaterial({ color: "#062c26", roughness: 0.55 });
  const mLacaLisa = new MeshPhysicalMaterial({ color: "#8a0f16", roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const mBambu = new MeshPhysicalMaterial({ color: "#c79a45", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, map: deLienzo(32, 128, (x, w, h) => { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${90 + (i % 5) * 20},${80 + (i % 4) * 16},20,${0.05 + (i % 7) * 0.02})`; x.fillRect((i * 7.7) % w, 0, 1 + (i % 3), h); } }) });
  const mCuerda = new MeshStandardMaterial({ color: "#b3202c", roughness: 0.75 });
  const mPintado = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const malla = (g, m, padre, sombra = true) => { const o = new Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; padre.add(o); return o; };
  await respiro();

  /* --- patio y terraza --- */
  const patio = new Mesh(new PlaneGeometry(19, 11), new MeshStandardMaterial({
    transparent: true, roughness: 0.85, depthWrite: false,
    map: deLienzo(1024, 592, (x, w, h) => {
      const u = w / 19;
      x.fillStyle = "#5a3a33"; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 16; j++) for (let i = -1; i < 15; i++) { const k = (i * 37 + j * 91) % 11; x.fillStyle = `rgb(${84 + k * 3},${56 + k * 2},${48 + k * 2})`; x.fillRect((i + (j % 2) / 2) * u * 1.4 + 1.5, j * u * 0.7 + 1.5, u * 1.4 - 3, u * 0.7 - 3); }
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "#000"); g.addColorStop(0.5, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
      x.globalCompositeOperation = "destination-in"; x.translate(w / 2, h / 2); x.scale(w * 0.5, h * 0.5); x.fillStyle = g; x.fillRect(-1, -1, 2, 2);
    }),
  }));
  patio.rotation.x = -Math.PI / 2; patio.position.set(0, -TH, 0.3); patio.receiveShadow = true;
  mundo.add(patio);

  const tw = TW * 2, td = TZ1 - TZ0, tz = (TZ0 + TZ1) / 2, piedra = [];
  for (const [y, h, s, r] of [[-TH + 0.06, 0.12, 0.2, 0.03], [-TH + 0.17, 0.1, 0.1, 0.045], [-TH + 0.24, 0.06, 0.02, 0.02], [-0.4, 0.3, -0.12, 0.02], [-0.225, 0.06, 0.0, 0.025], [-0.16, 0.09, 0.07, 0.04], [-0.06, 0.12, 0.14, 0.03]]) piedra.push(pon(caja(tw + s * 2, h, td + s * 2, r, 1), 0, y, tz));
  // columnitas del talle de la terraza y escalinata con zancas
  for (let i = 0; i <= 12; i++) { const x = -TW + 0.1 + (i * (tw - 0.2)) / 12; if (Math.abs(x) > 1) piedra.push(pon(caja(0.1, 0.3, 0.1, 0.03, 1), x, -0.4, TZ1 - 0.11)); }
  const NP = 6, HU = 0.17;
  for (let i = 0; i < NP; i++) { const y = -(TH * (i + 1)) / (NP + 1), z = TZ1 + 0.14 + (i + 0.5) * HU; piedra.push(pon(caja(1.7, TH + y + 0.0, HU + 0.03, 0.018, 1), 0, (y - TH) / 2, z)); }
  for (const m of [-1, 1]) {
    const s = new Shape(), L = NP * HU + 0.24;
    s.moveTo(0, -TH); s.lineTo(L, -TH); s.lineTo(L, -TH + 0.1); s.lineTo(0.02, 0.03); s.lineTo(0, 0.03); s.closePath();
    piedra.push(pon(new ExtrudeGeometry(s, { depth: 0.17, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), m * 0.95 + 0.085, 0, TZ1 + 0.11, 0, -Math.PI / 2));
  }
  // basamentos: losa cuadrada y tambor abombado
  for (const x of EJES) piedra.push(pon(caja(0.74, 0.17, 0.74, 0.03, 1), x, 0.085, 0), pon(torno([[0.001, 0], [0.27, 0], [0.315, 0.035], [0.32, 0.065], [0.29, 0.105], [0.25, 0.125], [0.001, 0.13]], 24), x, 0.17, 0));
  // balaustrada por detrás y a los lados
  const poste = (x, z) => piedra.push(pon(new BoxGeometry(0.11, 0.42, 0.11), x, 0.21, z), pon(torno([[0.04, 0], [0.055, 0.02], [0.035, 0.045], [0.06, 0.08], [0.05, 0.13], [0.001, 0.17]], 8), x, 0.42, z));
  const panel = (l) => {
    const s = new Shape([[-l / 2, 0.03], [l / 2, 0.03], [l / 2, 0.36], [-l / 2, 0.36]].map((v) => new Vector2(...v)));
    for (const q of [-0.27, 0, 0.27]) { const o = new Path(); o.absellipse(q * l, 0.27, l * 0.095, 0.045, 0, Math.PI * 2, true); s.holes.push(o); }
    return new ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false, curveSegments: 4 });
  };
  const pz = TZ0 + 0.06, px = TW - 0.02, NB = 9;
  for (let i = 0; i <= NB; i++) { const x = -px + (i * 2 * px) / NB; poste(x, pz); if (i < NB) piedra.push(pon(panel((2 * px) / NB - 0.1), x + px / NB, 0, pz - 0.02)); }
  for (const m of [-1, 1]) for (let i = 1; i <= 2; i++) { const z = pz + (i * (TZ1 - 0.06 - pz)) / 2; poste(m * px, z); piedra.push(pon(panel((TZ1 - 0.06 - pz) / 2 - 0.1), m * px - 0.02, 0, z - (TZ1 - 0.06 - pz) / 4, 0, Math.PI / 2)); }
  malla(uvMundo(une(piedra)), mMarmol, mundo);
  await respiro();

  // friso tallado del talle, y losas del suelo
  const friso = dorado(512, 64, (x) => { x.fillStyle = "#4e0a10"; x.fillRect(0, 0, 512, 64); }, (x) => { for (let i = 0; i < 6; i++) nube(x, 42 + i * 85.33, 32, 1.05); x.lineWidth = 3; x.strokeRect(-9, 5, 530, 54); }, { alto: 4, repetir: true });
  for (const k in friso) if (friso[k].isTexture) friso[k].repeat.set(1.5, 1);
  const frisos = [-1, 1].map((m) => { const g = new PlaneGeometry(TW - 1.06, 0.26); return g.translate(m * ((TW + 1.02) / 2), -0.4, TZ1 - 0.105); });
  malla(une(frisos), new MeshStandardMaterial(friso), mundo, false);
  const losas = malla(new PlaneGeometry(tw + 0.18, td + 0.18), new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35, map: deLienzo(512, 160, (x, w, h) => {
    x.fillStyle = "#8d7a66"; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { const k = (i * 53 + j * 29) % 9; x.fillStyle = `rgb(${196 + k * 4},${180 + k * 4},${156 + k * 4})`; x.fillRect(i * 32 + 0.8, j * 32 + 0.8, 30.4, 30.4); }
  }) }), mundo, false);
  losas.rotation.x = -Math.PI / 2; losas.position.set(0, 0.002, tz);

  // la prueba de cada columna, incrustada en oro en su basamento: 读 写 听 说
  const atlas = deLienzo(512, 128, (x) => {
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 92px ${KAITI}`;
    ["读", "写", "听", "说"].forEach((c, i) => { x.fillStyle = "#6b1410"; x.fillText(c, 64 + i * 128, 68); });
  });
  malla(une(EJES.map((x, i) => { const g = new PlaneGeometry(0.17, 0.17), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, (i + u.getX(k)) / 4); return g.translate(x, 0.085, 0.373); })), new MeshStandardMaterial({ map: atlas, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }), mundo, false);

  /* --- columnas --- */
  const dragon = dorado(352, 704, (x) => { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#9c1019"); g.addColorStop(1, "#860c14"); x.fillStyle = g; x.fillRect(0, 0, 512, 1024); }, (x) => { x.scale(352 / 512, 704 / 1024); pintarDragon(x, 512, 1024); }, { alto: 4, repetir: true, rug: 0.3 });
  await respiro();
  const collar = dorado(512, 64, (x) => { x.fillStyle = "#0b5a4b"; x.fillRect(0, 0, 512, 64); }, (x) => { x.fillRect(0, 0, 512, 7); x.fillRect(0, 57, 512, 7); greca(x, 18, 512, 6.4, 4); }, { alto: 3, repetir: true });
  const mCollar = new MeshPhysicalMaterial({ ...collar, clearcoat: 0.5, clearcoatRoughness: 0.2 });
  const LARGO = 2.6, AN = 18, SEG = 24;
  const gCapitel = une([pon(torno([[R * 0.95, 0], [R * 1.12, 0.02], [R * 1.16, 0.05], [R * 1.0, 0.075], [R * 1.05, 0.09]], 24), 0, -0.11, 0), pon(torno([[R * 1.0, 0], [R * 1.14, 0.012], [R * 1.14, 0.03], [R, 0.04]], 24), 0, -0.31, 0)]);
  const gBanda = new CylinderGeometry(R * 1.045, R * 1.045, 0.17, 32, 1, true).translate(0, -0.19, 0);
  const gTaco = torno([[0.001, 0], [0.2, 0], [0.21, 0.12], [0.14, 0.22], [0.13, 0.44], [0.17, 0.52], [0.13, 0.6], [0.15, 0.76], [0.25, 0.88], [0.26, 1], [0.001, 1]], 24);
  const gPuntal = une([[-0.12, 0.05], [0.12, 0.05], [0, -0.1]].map(([a, b]) => barra(1, 0.052).translate(a, 0, b)));
  const gPies = une([-1, 1].map((m) => barra(2, 0.042).translate(m * 0.43, 0, 0.06))); // dos cañas del suelo a la viga
  const gTraba = une([pon(barra(1.14, 0.034), -0.57, 0, 0.13, 0, 0, -Math.PI / 2), pon(barra(1.14, 0.034), -0.57, 0, -0.02, 0, 0, -Math.PI / 2)]);
  const gNudos = une([-1, 1].flatMap((m) => [-0.03, 0.03].map((k) => pon(new TorusGeometry(0.062, 0.019, 5, 10), m * 0.43, k, 0.08, 0.5, 0.7))));
  const andamio = []; // lo que rodea a una columna sin nota
  for (const m of [-1, 1]) andamio.push(pon(barra(1.72, 0.03), m * 0.44, 0, -0.24), pon(barra(1.45, 0.03), m * 0.44, 0, 0.3));
  for (const [y, z] of [[0.62, -0.24], [1.24, -0.24], [1.02, 0.3]]) andamio.push(pon(barra(1.12, 0.024), -0.56, y, z + 0.045, 0, 0, -Math.PI / 2));
  for (const m of [-1, 1]) andamio.push(pon(barra(0.72, 0.022), m * 0.48, 1.1, -0.34, Math.PI / 2));
  const gAndamio = une(andamio), lazos = [];
  for (const m of [-1, 1]) for (const [y, z] of [[0.62, -0.22], [1.24, -0.22], [1.02, 0.32]]) lazos.push(pon(new TorusGeometry(0.045, 0.014, 5, 12), m * 0.44, y, z, 0.7, 0.5));
  const gLazos = une(lazos);
  // primer tambor de la columna, a medio labrar
  const gTambor = une([torno([[0.001, 0], [R * 1.02, 0], [R * 1.06, 0.02], [R * 1.06, 0.2], [R * 1.0, 0.22], [0.05, 0.222], [0.045, 0.19], [0.001, 0.19]], 18)]);
  const columnas = EJES.map((x, i) => {
    const g = new Group(); g.position.x = x; mundo.add(g);
    const geo = new CylinderGeometry(R, R, 1, SEG, AN, true), mat = new MeshPhysicalMaterial({ ...dragon, clearcoat: 0.75, clearcoatRoughness: 0.13, envMapIntensity: 1.05, emissive: "#ff5a2a", emissiveIntensity: 0 });
    geo.rotateY(Math.PI + i * 1.1);
    const cuerpo = malla(geo, mat, g), cab = new Group();
    g.add(cab);
    malla(gCapitel, mOro, cab); malla(gBanda, mCollar, cab, false);
    const pie = malla(gCapitel, mOro, g, false); pie.position.y = PIE + 0.31; pie.scale.y = 0.99;
    const aro = malla(new TorusGeometry(R * 1.1, 0.026, 7, 28).rotateX(Math.PI / 2), mOro, g, false); aro.position.y = MARCA;
    const taco = malla(gTaco, mOro, g, false), puntal = malla(gPuntal, mBambu, g, false), obra = new Group(), pies = malla(gPies, mBambu, g), traba = malla(gTraba, mBambu, g, false), nudos = malla(gNudos, mCuerda, g, false);
    g.add(obra);
    malla(gAndamio, mBambu, obra); malla(gLazos, mCuerda, obra, false); malla(uvMundo(gTambor.clone(), 0.5), mMarmol, obra, false).position.y = PIE;
    const plomada = malla(torno([[0.001, 0], [0.02, 0.05], [0.055, 0.13], [0.045, 0.17], [0.02, 0.185], [0.015, 0.22], [0.001, 0.22]], 12), mOro, obra, false), hilo = malla(new CylinderGeometry(0.007, 0.007, 1, 5).translate(0, 0.5, 0), mOro, obra, false);
    return { g, geo, mat, cuerpo, cab, pie, aro, taco, puntal, pies, traba, nudos, obra, plomada, hilo, y: -1, hay: null, luz: { x: 0, v: 0 } };
  });
  gTambor.dispose();
  const alargar = (c, h) => { // el fuste crece de verdad: descubre dragón, no lo estira
    if (Math.abs(c.y - h) < 1e-4) return;
    c.y = h;
    const p = c.geo.attributes.position, u = c.geo.attributes.uv, F = SEG + 1;
    for (let j = 0; j <= AN; j++) {
      const y = Math.min(PIE + (LARGO * (AN - j)) / AN, h), v = (y - PIE) / LARGO;
      for (let k = 0; k < F; k++) { p.setY(j * F + k, y); u.setY(j * F + k, v); }
    }
    p.needsUpdate = u.needsUpdate = true;
    c.geo.computeBoundingSphere();
    c.cab.position.y = h;
  };
  await respiro();

  /* --- cordel de los 15 puntos --- */
  const cordel = [], XC = 3.72;
  for (const m of [-1, 1]) cordel.push(pon(torno([[0.001, 0], [0.1, 0], [0.1, 0.03], [0.045, 0.06], [0.028, 0.1], [0.024, MARCA - 0.05], [0.045, MARCA - 0.03], [0.045, MARCA + 0.03], [0.02, MARCA + 0.06], [0.045, MARCA + 0.11], [0.001, MARCA + 0.17]], 10), m * XC, 0, 0.27));
  malla(une(cordel), mOro, mundo);
  const mHilo = new MeshStandardMaterial({ color: "#ffd36e", metalness: 0.5, roughness: 0.35, emissive: "#ffb52e", emissiveIntensity: 0.75 });
  malla(new CylinderGeometry(0.0145, 0.0145, XC * 2, 6).rotateZ(Math.PI / 2).translate(0, MARCA, 0.27), mHilo, mundo, false);

  const tablilla = malla(caja(0.44, 0.27, 0.05, 0.03, 2), mOro, mundo, false); tablilla.position.set(XC, MARCA - 0.26, 0.31);
  malla(new PlaneGeometry(0.36, 0.2).translate(XC, MARCA - 0.26, 0.337), new MeshStandardMaterial({ roughness: 0.4, map: deLienzo(144, 80, (x, w, h) => { x.fillStyle = "#5d0810"; x.fillRect(0, 0, w, h); x.fillStyle = "#ffdf95"; x.font = "700 68px Cinzel, serif"; x.textAlign = "center"; x.fillText("15", w / 2, 64); }) }), mundo, false);

  /* --- tejado (origen: cara inferior del dintel) --- */
  const techado = new Group();
  mundo.add(techado);
  const viga = dorado(1024, 96, (x) => pintarViga(x, 1024, 96), (x) => orlasViga(x, 1024, 96), { alto: 4, rug: 0.38 });
  await respiro();
  const mViga = new MeshPhysicalMaterial({ ...viga, clearcoat: 0.35, clearcoatRoughness: 0.25 });
  const gViga = caja(7.3, 0.34, 0.34, 0.035, 3).translate(0, 0.17, 0), uvV = gViga.attributes.uv, pV = gViga.attributes.position;
  for (let i = 0; i < pV.count; i++) uvV.setXY(i, pV.getX(i) / 7.3 + 0.5, pV.getY(i) / 0.34);
  malla(gViga, mViga, techado);
  // cabezas del dintel, tabla y ménsulas (雀替) junto a cada columna
  const laca = [caja(7.5, 0.07, 0.46, 0.02).translate(0, 0.375, 0)];
  malla(une(laca), mLacaLisa, techado);
  const mens = [];
  for (const x of EJES) for (const m of [-1, 1]) {
    const s = new Shape(); s.moveTo(0, 0); s.lineTo(0.62, 0); s.bezierCurveTo(0.56, -0.05, 0.5, -0.03, 0.44, -0.08); s.bezierCurveTo(0.36, -0.07, 0.32, -0.14, 0.24, -0.14); s.bezierCurveTo(0.16, -0.14, 0.12, -0.24, 0, -0.26); s.closePath();
    const o = new Path(); o.absellipse(0.13, -0.09, 0.05, 0.035, 0, Math.PI * 2, true); s.holes.push(o);
    const g = new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.016, bevelSegments: 1, curveSegments: 4 });
    mens.push(m > 0 ? g.translate(x + R * 0.5, 0, -0.025) : pon(g, x - R * 0.5, 0, 0.025, 0, Math.PI));
  }
  malla(une(mens), mOro, techado);
  // 斗拱: brazos y dados que llevan el peso del dintel al alero
  const brazo = (l, alto, d) => { const s = new Shape(), a = l / 2; s.moveTo(-a, alto); s.lineTo(-a, alto * 0.45); s.quadraticCurveTo(-a * 0.95, 0, -a * 0.55, 0); s.lineTo(a * 0.55, 0); s.quadraticCurveTo(a * 0.95, 0, a, alto * 0.45); s.lineTo(a, alto); s.closePath(); return new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 2 }).translate(0, 0, -d / 2); };
  const dado = (x, y, z, e = 1) => pon(new CylinderGeometry(0.066 * e, 0.045 * e, 0.06 * e, 4).rotateY(Math.PI / 4), x, y, z);
  const juego = (c1, c2) => {
    const l = [tinte(dado(0, 0.04, 0, 1.7), c1), tinte(pon(brazo(0.36, 0.07, 0.06), 0, 0.07, 0), c2), tinte(pon(brazo(0.62, 0.07, 0.06), 0, 0.07, 0.06, 0, Math.PI / 2), c1), tinte(pon(brazo(0.52, 0.07, 0.055), 0, 0.2, 0.2), c1), tinte(pon(brazo(0.98, 0.07, 0.06), 0, 0.2, 0.14, 0, Math.PI / 2), c2), tinte(pon(brazo(0.46, 0.07, 0.055), 0, 0.31, 0.46), c2)];
    for (const x of [-0.15, 0, 0.15]) l.push(tinte(dado(x, 0.17, 0), "#e2a93a"));
    for (const x of [-0.22, 0, 0.22]) l.push(tinte(dado(x, 0.3, 0.2), "#e2a93a"));
    for (const x of [-0.19, 0, 0.19]) l.push(tinte(dado(x, 0.405, 0.46), "#e2a93a"));
    return une(l);
  };
  const m4 = new Matrix4(), NJ = 13;
  const jA = juego("#0f7a62", "#17509a"), jB = juego("#17509a", "#0f7a62");
  for (const [g, par] of [[jA, 0], [jB, 1]]) {
    const xs = []; for (let i = 0; i < NJ; i++) if (i % 2 === par) xs.push(-3.42 + (i * 6.84) / (NJ - 1));
    const o = new InstancedMesh(g, mPintado, xs.length);
    xs.forEach((x, i) => o.setMatrixAt(i, m4.makeTranslation(x, 0.41, 0)));
    o.castShadow = o.receiveShadow = true; techado.add(o);
  }
  // cabrios bajo el alero, con la testa dorada
  const gCab = une([tinte(new BoxGeometry(0.06, 0.06, 0.95), "#0c5f50"), tinte(new BoxGeometry(0.045, 0.045, 0.02).translate(0, 0, 0.476), "#efb440")]);
  const NC = 46, cabrios = new InstancedMesh(gCab, mPintado, NC);
  for (let i = 0; i < NC; i++) { const x = -W + 0.1 + (i * (2 * W - 0.2)) / (NC - 1), z = D - 0.52, y = techo(x, D - 0.06) - 0.12, y2 = techo(x, D - 0.9) - 0.12; m4.makeRotationX(Math.atan2(y2 - y, 0.84) * 0.55).setPosition(x, y + (y2 - y) * 0.26, z); cabrios.setMatrixAt(i, m4); }
  cabrios.castShadow = cabrios.receiveShadow = true;
  techado.add(cabrios);

  const { g: gT, extremos } = tejas();
  malla(gT, mTeja, techado, false);
  malla(manto(0.012, 32, 12), mCama, techado);
  malla(manto(0.085, 22, 5), new MeshStandardMaterial({ color: "#5d0c12", roughness: 0.7, side: BackSide }), techado, false);
  // canto del alero y remates 瓦当 / 滴水
  const canto = [], P = 44;
  for (const f of [(q) => new Vector3(-W + 2 * W * q, 0, D), (q) => new Vector3(W, 0, D - 2 * D * q), (q) => new Vector3(-W, 0, -D + 2 * D * q)]) {
    const pts = []; for (let i = 0; i <= P; i++) { const v = f(i / P); v.y = techo(v.x, v.z) - 0.05; pts.push(v); }
    canto.push(new TubeGeometry(new CatmullRomCurve3(pts), P, 0.042, 5));
  }
  malla(une(canto), mLacaLisa, techado);
  const q4 = new Quaternion(), uno = new Vector3(1, 1, 1), ejeZ = new Vector3(0, 0, 1);
  const gDisco = torno([[0.001, 0.036], [0.026, 0.026], [0.03, 0.006], [0.052, 0.006], [0.058, 0.034], [0.084, 0.0]].reverse(), 8).rotateX(Math.PI / 2);
  const discos = new InstancedMesh(gDisco, mAmbar, extremos.length);
  extremos.forEach(([p, t], i) => { const d = t.clone(); d.y *= 0.4; d.normalize(); discos.setMatrixAt(i, m4.compose(p.clone().addScaledVector(d, 0.02), q4.setFromUnitVectors(ejeZ, d), uno)); });
  techado.add(discos);
  const sg = new Shape(); sg.moveTo(-0.066, 0.02); sg.lineTo(0.066, 0.02); sg.quadraticCurveTo(0.06, -0.06, 0, -0.11); sg.quadraticCurveTo(-0.06, -0.06, -0.066, 0.02);
  const gGota = new ExtrudeGeometry(sg, { depth: 0.014, bevelEnabled: false, curveSegments: 3 }), goteo = [];
  for (let i = 1; i < 54; i++) { const x = -W + (i * 2 * W) / 54; goteo.push([x, techo(x, D) - 0.02, D + 0.0]); }
  const gotas = new InstancedMesh(gGota, mAmbar, goteo.length);
  goteo.forEach((v, i) => gotas.setMatrixAt(i, m4.makeTranslation(...v)));
  techado.add(gotas);
  await respiro();

  // cumbreras: principal con su moldura, cuatro limas con bestias guardianas, dragones 鸱吻 y perla
  const cumbre = [], alto0 = techo(0, 0);
  const pf = new Shape(); [[-0.15, -0.06], [0.15, -0.06], [0.15, 0.0], [0.09, 0.03], [0.075, 0.07], [0.075, 0.19], [0.11, 0.21], [0.11, 0.25], [0.06, 0.3], [-0.06, 0.3], [-0.11, 0.25], [-0.11, 0.21], [-0.075, 0.19], [-0.075, 0.07], [-0.09, 0.03], [-0.15, 0.0]].forEach((v, i) => pf[i ? "lineTo" : "moveTo"](...v)); pf.closePath();
  cumbre.push(tinte(pon(new ExtrudeGeometry(pf, { depth: RX * 2, bevelEnabled: false }), -RX, alto0, 0, 0, Math.PI / 2), "#0b5a4b"));
  for (let i = 0; i < 15; i++) if (i !== 7) cumbre.push(tinte(pon(torno([[0.001, 0.03], [0.02, 0.026], [0.03, 0.01], [0.056, 0]].reverse(), 8), -2.3 + (i * 4.6) / 14, alto0 + 0.13, 0.076, Math.PI / 2), "#e8a62a"));
  const boceto = (pts, d, bis) => { const f = new Shape(); f.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? f.lineTo(...p) : f.bezierCurveTo(...p); f.closePath(); return new ExtrudeGeometry(f, { depth: d, bevelEnabled: true, bevelSize: bis, bevelThickness: bis * 1.3, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -d / 2); };
  const cuerpoD = [[-0.1, -0.05], [0.24, -0.05], [0.3, 0.1, 0.31, 0.26, 0.24, 0.4], [0.2, 0.5, 0.24, 0.58, 0.31, 0.56], [0.36, 0.54, 0.35, 0.47, 0.3, 0.48], [0.4, 0.42, 0.47, 0.54, 0.4, 0.63], [0.32, 0.73, 0.16, 0.7, 0.09, 0.56], [0.05, 0.47, 0.04, 0.4, -0.02, 0.35], [-0.08, 0.3, -0.1, 0.1, -0.1, -0.05]];
  const morro = [[0.04, 0.33], [-0.06, 0.4, -0.12, 0.36, -0.16, 0.31], [-0.24, 0.33, -0.31, 0.3, -0.34, 0.24], [-0.35, 0.2, -0.33, 0.18, -0.3, 0.19], [-0.24, 0.2, -0.2, 0.2, -0.17, 0.17], [-0.14, 0.12, -0.16, 0.06, -0.2, 0.05], [-0.26, 0.05, -0.29, 0.03, -0.28, -0.02], [0.06, -0.03]];
  for (const m of [-1, 1]) {
    const g0 = m < 0 ? Math.PI : 0, en = (g, c) => cumbre.push(tinte(pon(g.scale(1.02, 1.02, 1), m * (RX - 0.02), alto0, 0, 0, g0), c));
    en(boceto(cuerpoD, 0.13, 0.022), "#0b5a4b");
    en(boceto(morro, 0.2, 0.024), "#d08a16");
    for (const z of [0.1]) { // la cara de atrás no se ve nunca
      for (const [a, b] of [[0.02, 0.06], [0.1, 0.06], [0.18, 0.06], [0.06, 0.14], [0.14, 0.14], [0.22, 0.14], [0.1, 0.22], [0.18, 0.22], [0.13, 0.3], [0.2, 0.3], [0.15, 0.38], [0.16, 0.46]]) en(pon(new TorusGeometry(0.036, 0.0095, 3, 6, Math.PI), a, b, z, 0, 0, 0), "#d9a035");
      en(pon(new SphereGeometry(0.021, 8, 6), -0.1, 0.275, z * 1.42), "#1c0a06"); en(pon(new TorusGeometry(0.03, 0.01, 5, 12), -0.1, 0.275, z * 1.36), "#f0c25a");
      for (const [r, a, b] of [[0.04, -0.29, 0.25], [0.045, 0.02, 0.33]]) en(pon(new TorusGeometry(r, 0.012, 5, 12, 4.6), a, b, z * 1.36), "#f0c25a");
      for (let k = 0; k < 4; k++) en(pon(new ConeGeometry(0.013, 0.045, 5), -0.27 + k * 0.035, 0.168, z * 0.95, Math.PI), "#f7ead0");
    }
    for (let k = 0; k < 6; k++) { const y = 0.02 + k * 0.075; en(pon(new ConeGeometry(0.03, 0.09, 4), 0.3 + 0.025 * Math.sin(k * 0.8), y, 0, 0, 0, -1.1), "#d08a16"); }
  }
  cumbre.push(tinte(pon(torno([[0.001, 0], [0.2, 0], [0.21, 0.04], [0.12, 0.08], [0.1, 0.13], [0.16, 0.17], [0.13, 0.21], [0.06, 0.24], [0.13, 0.31], [0.15, 0.39], [0.12, 0.47], [0.05, 0.52], [0.03, 0.57], [0.001, 0.62]], 16), 0, alto0 + 0.27, 0), "#eaa92b"));
  for (const mx of [-1, 1]) for (const mz of [1, -1]) {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new Vector3(mx * (RX + (W - RX) * t), techo(RX + (W - RX) * t, D * t) + 0.07, mz * D * t)); }
    pts.push(new Vector3(mx * (W + 0.09), pts[16].y + 0.1, mz * (D + 0.09)), new Vector3(mx * (W + 0.13), pts[16].y + 0.22, mz * (D + 0.13)));
    const cu = new CatmullRomCurve3(pts);
    cumbre.push(tinte(new TubeGeometry(cu, 19, 0.09, 7), "#0b5a4b"), tinte(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => p.clone().setY(p.y + 0.085))), 19, 0.045, 5), "#dc9720"));
    cumbre.push(tinte(pon(new SphereGeometry(0.06, 10, 8), pts[18].x, pts[18].y + 0.06, pts[18].z), "#eaa92b"));
    if (mz > 0) for (let i = 0; i < 5; i++) { // 走兽
      const p = cu.getPoint(0.55 + i * 0.075), y = p.y + 0.11, e = i === 0 ? 1.25 : 1;
      cumbre.push(tinte(pon(torno([[0.001, 0], [0.05 * e, 0], [0.045 * e, 0.05 * e], [0.025 * e, 0.1 * e], [0.001, 0.12 * e]], 7), p.x, y, p.z), "#eaa92b"), tinte(pon(new SphereGeometry(0.03 * e, 6, 5), p.x + mx * 0.012, y + 0.125 * e, p.z + 0.012), "#eaa92b"), tinte(pon(new ConeGeometry(0.012, 0.05, 5), p.x - mx * 0.012, y + 0.165 * e, p.z), "#eaa92b"));
    }
  }
  malla(une(cumbre), mTeja, techado, false);
  await respiro();

  // cartel
  const cartel = new Group(); cartel.position.set(0, 0.52, 0.7); cartel.rotation.x = 0.16; cartel.scale.setScalar(1.12); techado.add(cartel);
  const marco = [];
  for (const [w, h, x, y] of [[1.52, 0.1, 0, 0.37], [1.52, 0.1, 0, -0.37], [0.1, 0.84, -0.71, 0], [0.1, 0.84, 0.71, 0]]) marco.push(caja(w, h, 0.12, 0.035, 2).translate(x, y, 0));
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [dx, dy, r] of [[0.03, 0.03, 0.075], [-0.09, 0.05, 0.05], [0.05, -0.09, 0.05]]) marco.push(pon(new TorusGeometry(r, 0.022, 5, 11), a * (0.71 + dx), b * (0.37 + dy), 0.05));
  marco.push(pon(torno([[0.001, 0.05], [0.05, 0.04], [0.08, 0]].reverse(), 16), 0, 0.42, 0.03, Math.PI / 2));
  malla(une(marco), mOro, cartel, false);
  const mCartel = new MeshPhysicalMaterial({ clearcoat: 0.7, clearcoatRoughness: 0.12, emissive: "#ffffff", emissiveIntensity: 0 });
  malla(caja(1.4, 0.72, 0.06, 0.01, 1), mLacaLisa, cartel, false);
  malla(new PlaneGeometry(1.36, 0.68).translate(0, 0, 0.034), mCartel, cartel, false);

  // faroles de los extremos
  const mFarol = new MeshPhysicalMaterial({ color: "#a30f18", roughness: 0.5, clearcoat: 0.4, emissive: "#ff4a1c", emissiveIntensity: 0.12 });
  const pB = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; pB.push([Math.max(0.07, Math.cos(a) * 0.2), Math.sin(a) * 0.17]); }
  const gGlobo = torno(pB, 27), pg = gGlobo.attributes.position;
  for (let i = 0; i < pg.count; i++) { const x = pg.getX(i), z = pg.getZ(i), k = 1 + 0.045 * Math.cos(Math.atan2(z, x) * 9); pg.setX(i, x * k); pg.setZ(i, z * k); }
  gGlobo.computeVertexNormals(); gGlobo.translate(0, -0.5, 0);
  const gHerraje = une([pon(torno([[0.001, 0], [0.09, 0], [0.095, 0.03], [0.05, 0.06], [0.001, 0.07]], 16), 0, -0.345, 0), pon(torno([[0.001, 0], [0.05, 0], [0.09, 0.03], [0.09, 0.05], [0.001, 0.05]], 16), 0, -0.705, 0), new CylinderGeometry(0.009, 0.009, 0.3, 5).translate(0, -0.14, 0), pon(torno([[0.001, 0], [0.045, 0.005], [0.035, 0.2], [0.012, 0.24], [0.001, 0.25]], 12), 0, -0.98, 0)]);
  const faroles = [-1, 1].map((m) => { const g = new Group(); g.position.set(m * 3.95, techo(3.95, 1.1) - 0.15, 0.95); techado.add(g); malla(gGlobo, mFarol, g, false); malla(gHerraje, mOro, g, false); return g; });

  // resplandor de faroles y cartel al aprobar
  const mResplandor = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, map: deLienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,150,60,.75)"); g.addColorStop(0.35, "rgba(255,110,40,.28)"); g.addColorStop(1, "rgba(255,90,30,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) });
  const resplandor = new Mesh(une([-1, 1].map((m) => new PlaneGeometry(1.7, 1.7).translate(m * 3.95, faroles[0].position.y - 0.5, 1.25)).concat(new PlaneGeometry(3.6, 2.2).translate(0, 0.5, 0.8))), mResplandor);
  techado.add(resplandor);

  /* --- grúa de bambú: cuelga el tejado mientras faltan notas --- */
  const grua = new Group(), GA = 5.18, gr = [];
  mundo.add(grua);
  for (const m of [-1, 1]) gr.push(pon(barra(GA + 0.15, 0.06), m * 3.05, 0, -1.02), pon(barra(GA + 0.1, 0.05), m * 3.32, 0, -0.98, 0, 0, m * 0.05), pon(barra(1.75, 0.035), m * 3.05, 3.5, -0.98, 0, 0, m * -2.42 + Math.PI * 0));
  gr.push(pon(barra(6.7, 0.055), -3.35, GA, -0.92, 0, 0, -Math.PI / 2), pon(barra(6.5, 0.04), -3.25, GA - 0.12, -0.98, 0, 0, -Math.PI / 2));
  malla(une(gr), mBambu, grua);
  const lz = []; for (const m of [-1, 1]) for (const k of [-0.04, 0, 0.04]) lz.push(pon(new TorusGeometry(0.1, 0.02, 6, 14), m * 3.05, GA - 0.05 + k, -0.95, 0.3, 0.9)); for (const x of [-1.5, 1.5]) for (const k of [-0.03, 0.03]) lz.push(pon(new TorusGeometry(0.075, 0.02, 6, 14), x + k, GA, -0.92, 0, Math.PI / 2));
  malla(une(lz), mCuerda, grua, false);
  const gSoga = new CylinderGeometry(0.021, 0.021, 1, 7).translate(0, 0.5, 0);
  const sogas = [[-1.5, -2.35], [-1.5, -0.75], [1.5, 0.75], [1.5, 2.35]].map(([a, b]) => ({ o: malla(gSoga, mCuerda, mundo, false), a: new Vector3(a, GA, -0.92), b, t: new Vector3() }));

  /* --- luz de la columna elegida --- */
  const halo = new Mesh(new PlaneGeometry(1.7, 1.7), new MeshBasicMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, map: deLienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 14, 64, 64, 62); g.addColorStop(0, "rgba(255,196,84,.95)"); g.addColorStop(0.5, "rgba(255,170,60,.5)"); g.addColorStop(1, "rgba(255,150,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.012;
  mundo.add(halo);

  /* ---------- estado ---------- */
  let meta = null, desde = null, reloj = 9, prisa = 1, elegida = -1, avisar = null, cogida = false, ix = 0, iy = 0, aptoPintado = null, primera = true, base = EJES.map(() => 0.5), tope = 5.6, aspecto = 1.4, antes = 0;
  const ahora = { h: [0, 0, 0, 0], a: 2, b: 0, obra: [1, 1, 1, 1], grua: 1, recto: 0 };
  const orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 }, posH = { x: 0, v: 0 };
  const objetivo = (v) => {
    const t = tejado(v.notas, v.apto);
    return { h: v.notas.map((n) => (n == null ? 0 : altura(n))), a: t.a, b: t.b, obra: v.notas.map((n) => (n == null ? 1 : 0)), grua: t.modo === "obra" ? 1 : 0, recto: t.modo === "recto" ? 1 : 0, tope: alcance({ a: t.a, b: t.b, grua: t.modo === "obra" }) };
  };
  const pintaCartel = (apto) => {
    if (apto === aptoPintado) return;
    aptoPintado = apto;
    for (const k of ["map", "roughnessMap", "normalMap", "emissiveMap"]) mCartel[k]?.dispose();
    Object.assign(mCartel, pintarCartel(apto)); mCartel.needsUpdate = true;
  };
  const mez = (a, b, t) => a + (b - a) * t;
  const dir = new Vector3(), arriba = new Vector3(0, 1, 0);

  function postura(t) {
    const m = meta, d = desde;
    for (let i = 0; i < 4; i++) {
      const p = tramo(t, 0.02 + i * 0.1, 0.62 + i * 0.1), e = 1 - Math.pow(1 - p, 3), c = columnas[i];
      ahora.h[i] = mez(d.h[i], m.h[i], e);
      ahora.obra[i] = mez(d.obra[i], m.obra[i], suave(p));
      const hay = ahora.h[i] > PIE + 0.12;
      if (hay) alargar(c, ahora.h[i]);
      c.cuerpo.visible = c.cab.visible = hay;
      c.pie.visible = ahora.h[i] > PIE + 0.75;
      c.aro.visible = ahora.h[i] >= MARCA - 1e-4;
      c.obra.visible = ahora.obra[i] > 0.02;
      c.obra.scale.set(1, Math.max(0.02, ahora.obra[i]), 1);
    }
    // el tejado sube un poco, espera a las columnas y se posa con su peso
    const cae = tramo(t, 0.35, 1.12), e = cae * cae * (3 - 2 * cae), tras = Math.max(0, t - 1.12), rebote = tras > 0 ? Math.exp(-tras * 11) * Math.sin(tras * 26) : 0;
    const fin = 1 - tramo(t, 1.35, TIEMPO);
    ahora.b = mez(d.b, m.b, e) + rebote * 0.02 * fin * (m.b < 0 ? -1 : 1);
    ahora.a = mez(d.a, m.a, e) + (d.sube || 0) * Math.sin(Math.PI * tramo(t, 0, 1.12)) + Math.abs(rebote) * 0.07 * fin;
    for (let i = 0; i < 4; i++) ahora.a = Math.max(ahora.a, ahora.h[i] - ahora.b * EJES[i]); // nunca atraviesa una columna
    ahora.grua = mez(d.grua, m.grua, suave(tramo(t, 0.05, 0.7)));
    tope = mez(d.tope, m.tope, suave(tramo(t, 0, 1.1)));
    ahora.recto = mez(d.recto, m.recto, suave(tramo(t, 1.08, 1.5)));
    techado.position.y = ahora.a; techado.rotation.z = Math.atan(ahora.b);
    for (const f of faroles) f.rotation.z = -techado.rotation.z + rebote * 0.16 * fin;
    columnas.forEach((c, i) => {
      const y = ahora.a + ahora.b * EJES[i], hueco = y - ahora.h[i], suelto = m.obra[i] || ahora.h[i] < PIE + 0.12, listo = tramo(t, 1.0, 1.3);
      c.taco.visible = !suelto && !!m.recto && hueco > 0.015 && listo > 0;
      c.puntal.visible = !suelto && !m.recto && !m.grua && hueco > 0.05 && listo > 0;
      c.pies.visible = c.traba.visible = c.nudos.visible = c.puntal.visible && hueco > 0.14;
      if (c.pies.visible) { c.pies.scale.y = Math.max(0.01, (y * listo) / 2); c.traba.position.y = c.nudos.position.y = ahora.h[i] - 0.06; }
      for (const o of [c.taco, c.puntal]) { o.position.y = ahora.h[i]; o.scale.set(1, Math.max(0.001, hueco * listo), 1); }
      if (c.obra.visible) { const ey = c.obra.scale.y, yb = 0.62; c.plomada.scale.y = 1 / ey; c.plomada.position.y = yb / ey; c.hilo.position.y = (yb + 0.21) / ey; c.hilo.scale.y = Math.max(0.01, (y - yb - 0.21) / ey); }
    });
    grua.visible = ahora.grua > 0.02; grua.scale.y = Math.max(0.02, ahora.grua);
    for (const s of sogas) {
      s.o.visible = ahora.grua > 0.7;
      if (!s.o.visible) continue;
      s.t.set(s.b, ahora.a + alto0 + 0.24 + ahora.b * s.b, 0);
      s.o.position.copy(s.t); dir.copy(s.a).setY(GA * ahora.grua).sub(s.t); const l = dir.length();
      s.o.quaternion.setFromUnitVectors(arriba, dir.divideScalar(l)); s.o.scale.set(1, l, 1);
    }
    const l = ahora.recto;
    mCartel.emissiveIntensity = 0.22 + l * 1.1; mFarol.emissiveIntensity = 0.1 + l * 0.95;
    farol.intensity = l * 11; farol.position.set(0, ahora.a - 0.45, 0.75);
    mResplandor.opacity = l * 0.62; resplandor.visible = l > 0.01;
  }
  // la cámara se ajusta a lo alto que queda el pabellón
  const alcance = (m) => (m.grua ? Math.max(GA + 0.2, m.a + 4.05) : m.a + 4.05 + Math.abs(m.b) * 1.4);
  const lente = () => {
    const bajo = vista.canvas.clientWidth < 500 ? 0.84 : 1.12, cy = (tope - bajo) / 2, alto = Math.max((tope + bajo) / 2 + (bajo < 1 ? 0.03 : 0.12), ((aspecto < 1.32 && vista.canvas.clientWidth > 500 ? 5.06 : 4.95) + Math.abs(ahora.b) * 2.2) / aspecto);
    camara.fov = (2 * Math.atan(alto / 21) * 180) / Math.PI;
    camara.updateProjectionMatrix();
    // dónde cae cada columna a lo ancho (0–1), para alinear debajo sus notas
    const medio = (alto / 21) * aspecto * (21 + cy * Math.sin(0.155));
    base = EJES.map((x) => 0.5 + (0.5 * x) / medio);
    return cy;
  };
  const encuadre = () => {
    const e = 0.155 + alz.x, r = 21, cy = lente();
    camara.position.set(0, cy + Math.sin(e) * r, Math.cos(e) * r); camara.lookAt(0, cy, 0);
    mundo.rotation.y = orb.x;
  };

  return {
    escena, camara,
    redim(w, h) {
      aspecto = w / h;
      encuadre();
      avisar?.(base);
    },
    actualizar(v, inicio) {
      avisar = v.avisar; elegida = v.elegida;
      pintaCartel(v.apto);
      const nueva = objetivo(v), igual = meta && JSON.stringify(nueva) === JSON.stringify(meta);
      if (!igual) {
        desde = primera ? { h: [0, 0, 0, 0].map((_, i) => (nueva.obra[i] ? 0 : PIE)), a: nueva.a + (nueva.grua ? 0.42 : 0.95), b: 0, obra: [0, 0, 0, 0].map((_, i) => (nueva.obra[i] ? 0.02 : 0)), grua: nueva.grua ? 0.75 : 0, recto: 0, sube: 0, tope: nueva.tope } : { ...ahora, h: [...ahora.h], obra: [...ahora.obra], tope, sube: 0.75 };
        meta = nueva; prisa = 1; reloj = quieto ? TIEMPO : 0;
        postura(reloj); encuadre(); avisar?.(base);
        antes = performance.now();
      }
      if (primera && elegida >= 0) posH.x = EJES[elegida];
      if (primera || quieto) columnas.forEach((c, i) => { c.luz.x = i === elegida ? 1 : 0; });
      if (quieto && elegida >= 0) posH.x = EJES[elegida];
      primera = false;
      if (inicio) avisar?.(base);
      vista.repintar();
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.09; iy = Math.max(-1, Math.min(1, y)) * -0.045; },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") { cogida = true; ix = iy = 0; }
      else if (fase === "mueve") { orb.x = Math.max(-0.55, Math.min(0.55, orb.x + (dx / (ancho || 300)) * 1.3)); orb.v = 0; }
      else cogida = false;
    },
    pulsar() { prisa = 6; }, // tocar durante la obra la termina
    paso(dt) {
      let vivo = false;
      if (reloj < TIEMPO) { // con reloj propio: en un móvil lento se saltan fotogramas, no se alarga
        const t = performance.now();
        reloj = Math.min(TIEMPO, reloj + Math.max(dt, Math.min(0.2, (t - antes) / 1000)) * prisa);
        antes = t;
        postura(reloj); vivo = true;
        if (reloj >= TIEMPO) { encuadre(); avisar?.(base); }
      }
      if (!quieto) {
        if (!cogida) vivo = muelle(orb, ix, dt, 40, 10) || vivo; else vivo = true;
        vivo = muelle(alz, iy, dt, 40, 11) || vivo;
        columnas.forEach((c, i) => { vivo = muelle(c.luz, i === elegida ? 1 : 0, dt, 150, 22) || vivo; });
        if (elegida >= 0) vivo = muelle(posH, EJES[elegida], dt, 150, 22) || vivo;
      }
      columnas.forEach((c) => { c.mat.emissiveIntensity = 0.13 * c.luz.x; });
      halo.position.x = posH.x; halo.material.opacity = Math.max(...columnas.map((c) => c.luz.x)) * 0.85;
      encuadre();
      return vivo;
    },
  };
}
