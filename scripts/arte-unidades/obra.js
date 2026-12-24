// La obra grande del taller: puerta de luna, hojas, muro de laca, aros de medallón y los seis edificios con tejas.
import { foto, luces, M, material, modela, oro, panza, PIEZAS, T } from "./taller.js";

const laca = (c = 0x9a0f20, o) => M({ color: c, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1, ...o });
const malla = (g, m, x = 0, y = 0, z = 0) => {
  const h = new T.Mesh(g, m);
  h.position.set(x, y, z);
  h.castShadow = h.receiveShadow = true;
  return h;
};
const caja = (w, h, d, m, x, y, z) => malla(new T.BoxGeometry(w, h, d), m, x, y, z);
const plana = (w, h, prof = 400) => {
  const c = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 900);
  c.position.set(0, 0, prof);
  return c;
};

// ---------- Puerta de luna: dos toros de oro, entre ellos una pista de laca con greca (回纹) y remaches ----------
/** Radio interior 100. Devuelve la foto de lado `px` y el radio exterior */
export function puerta(px) {
  panza.value = 0;
  const s = new T.Scene(), or = oro({ roughness: 0.2 }), mate = oro({ roughness: 0.34, color: 0xf0a838 }), greca = oro({ roughness: 0.42, color: 0xffd27a, emissive: 0x7a4408, emissiveIntensity: 0.55 });
  luces(s, 1.3);
  s.children[0].position.set(-120, 170, 150);
  const a = 100, b = 124;
  const pista = new T.Shape();
  pista.absarc(0, 0, b, 0, 7, false);
  const h = new T.Path();
  h.absarc(0, 0, a, 0, 7, true);
  pista.holes.push(h);
  s.add(malla(new T.ExtrudeGeometry(pista, { depth: 6, bevelEnabled: false, curveSegments: 160 }), laca(0x6d0815)));
  s.add(malla(new T.TorusGeometry(a + 1.4, 4, 28, 220), or, 0, 0, 7), malla(new T.TorusGeometry(b - 1, 5, 28, 220), or, 0, 0, 7), malla(new T.TorusGeometry(a + 6.6, 0.7, 10, 220), mate, 0, 0, 6.6), malla(new T.TorusGeometry(b - 6.8, 0.7, 10, 220), mate, 0, 0, 6.6));
  // greca: una espiral cuadrada por tramo, curvada con el aro
  const n = 40, paso = (Math.PI * 2) / n;
  const recorrido = [[0, 0], [1, 0], [1, 1], [0.2, 1], [0.2, 0.32], [0.72, 0.32], [0.72, 0.68], [0.48, 0.68]];
  for (let i = 0; i < n; i++) {
    if (i % 10 === 5) continue; // ahí van los florones
    const de = ([u, v]) => { const t = Math.PI / 2 - (i + 0.09 + u * 0.82) * paso, r = a + 9 + v * 7.6; return new T.Vector3(Math.cos(t) * r, Math.sin(t) * r, 6.8); };
    for (let k = 1; k < recorrido.length; k++) {
      const p = de(recorrido[k - 1]), q = de(recorrido[k]), l = p.distanceTo(q), c = caja(l + 1.7, 1.7, 2.4, greca, (p.x + q.x) / 2, (p.y + q.y) / 2, 6.8);
      c.rotation.z = Math.atan2(q.y - p.y, q.x - p.x);
      s.add(c);
    }
  }
  for (let i = 5; i < n; i += 10) {
    const t = Math.PI / 2 - (i + 0.5) * paso, g = new T.Group();
    g.position.set(Math.cos(t) * (a + 12.6), Math.sin(t) * (a + 12.6), 7);
    for (let k = 0; k < 8; k++) { const p = malla(new T.SphereGeometry(3.1, 20, 14), or, Math.cos((k * Math.PI) / 4) * 4.6, Math.sin((k * Math.PI) / 4) * 4.6, 1); p.scale.z = 0.7; g.add(p); }
    g.add(malla(new T.SphereGeometry(4, 28, 20), M({ color: 0x0f8a5f, roughness: 0.15, clearcoat: 1, emissive: 0x0a5a3c, emissiveIntensity: 0.5 }), 0, 0, 2.4));
    s.add(g);
  }
  return foto(s, plana(260, 260), px, px, 2);
}
/** Media puerta (la izquierda): laca con marco, clavos de oro y aldaba en el canto */
export function hoja(px) {
  panza.value = 0;
  const s = new T.Scene(), or = oro({ roughness: 0.24 });
  luces(s, 1.2);
  const f = new T.Shape();
  f.absarc(0, 0, 101, Math.PI / 2, Math.PI * 1.5, false);
  f.closePath();
  s.add(malla(new T.ExtrudeGeometry(f, { depth: 4, bevelSize: 1, bevelThickness: 1, bevelSegments: 3, curveSegments: 90 }), laca(0x86091a, { envMapIntensity: 0.3 })));
  const arco = (r, g) => malla(new T.TorusGeometry(r, g, 12, 120, Math.PI), or, -3, 0, 5.4);
  for (const [r, g] of [[92, 1.4], [38, 1.2]]) { const t = arco(r, g); t.rotation.z = Math.PI / 2; s.add(t); }
  s.add(caja(2.4, 184, 2.4, or, -4, 0, 5.4), caja(1.6, 200, 3, or, -0.8, 0, 4.6));
  for (let r = 48; r <= 84; r += 12) {
    const n = Math.round((r * Math.PI) / 15);
    for (let i = 0; i < n; i++) { const t = Math.PI / 2 + ((i + 0.5) / n) * Math.PI, x = Math.cos(t) * r - 4; if (x > -10) continue; const p = malla(new T.SphereGeometry(3.4, 22, 16), or, x, Math.sin(t) * r, 5); p.scale.z = 0.8; s.add(p); }
  }
  const d = malla(new T.CylinderGeometry(15, 16, 3, 48), or, -21, 0, 6);
  d.rotation.x = Math.PI / 2;
  s.add(d, malla(new T.TorusGeometry(9.5, 1.8, 14, 48), oro({ roughness: 0.16, color: 0xffd070 }), -21, -5, 10), malla(new T.SphereGeometry(4.6, 24, 18), or, -21, 6, 9));
  const c = new T.OrthographicCamera(-103, 1, 104, -104, 1, 900);
  c.position.z = 400;
  return foto(s, c, px, px * 2, 2);
}
/** Una casilla del muro: 青海波 en relieve de laca, sin costura */
export function muro(px) {
  panza.value = 0;
  const s = new T.Scene(), m = laca(0x7a0a1a, { roughness: 0.4, envMapIntensity: 0.32 }), w = 60, h = 30;
  s.environmentIntensity = 0.5;
  luces(s, 1);
  s.environmentIntensity = 0.55;
  s.add(malla(new T.PlaneGeometry(300, 300), m, 0, 0, -2));
  for (let j = 5; j >= -5; j--)
    for (let i = -3; i <= 3; i++) {
      const x = i * w + (j & 1 ? w / 2 : 0), y = (j * h) / 2, z = -j * 0.9 + 6;
      const d = malla(new T.CylinderGeometry(w / 2, w / 2, 0.8, 72), m, x, y, z);
      d.rotation.x = Math.PI / 2;
      s.add(d);
      for (const r of [28, 20, 12, 5]) s.add(malla(new T.TorusGeometry(r, 1.15, 10, 72), m, x, y, z + 0.4));
    }
  const c = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 900);
  c.position.z = 400;
  return foto(s, c, px, px / 2, 4);
}
/** Aro de medallón: `macizo` = todo de oro con cuentas (unidad hecha); si no, laca entre dos filos de oro. Radio interior 40 de 50 */
export function aro(px, macizo) {
  panza.value = 0;
  const s = new T.Scene(), or = oro({ roughness: 0.2 });
  luces(s, 1);
  const g = (r, t, m, z = 0) => s.add(malla(new T.TorusGeometry(r, t, 24, 140), m, 0, 0, z));
  if (macizo) {
    g(43.6, 3.6, or); g(39.8, 1.1, or, 2); g(48, 1.1, or, 1);
    for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2; s.add(malla(new T.SphereGeometry(1.25, 14, 10), oro({ roughness: 0.14, color: 0xffdc8a }), Math.cos(t) * 43.8, Math.sin(t) * 43.8, 3.6)); }
  } else { g(43.8, 3.4, laca(0x8a0c1c)); g(40, 1.1, or, 1.6); g(47.8, 1.3, or, 1); }
  return foto(s, plana(100, 100), px, px, 2);
}

// ---------- Texturas de obra: veta de madera, mármol y teja con desgaste ----------
const lienzo = (w, h, f) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }); f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
let sem = 7;
const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const veta = lienzo(256, 256, (g, w, h) => { g.fillStyle = "#e8e0da"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${az() > 0.4 ? "40,8,4" : "255,240,220"},${0.05 + az() * 0.2})`; g.lineWidth = 0.6 + az() * 2.4; const x = az() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + az() * 10 - 5, h / 3, x + az() * 10 - 5, h / 1.5, x, h); g.stroke(); } });
const marmol = lienzo(256, 256, (g, w, h) => { g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { g.strokeStyle = `rgba(110,120,118,${0.05 + az() * 0.16})`; g.lineWidth = 0.6 + az() * 3; let x = az() * w, y = az() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo((x += az() * 60 - 14), (y += az() * 44 - 12)); g.stroke(); } });
const sillar = lienzo(256, 128, (g, w, h) => { g.fillStyle = "#8f8378"; g.fillRect(0, 0, w, h); for (let f = 0; f < 4; f++) for (let c = -1; c < 4; c++) { const v = 150 + az() * 60; g.fillStyle = `rgb(${v},${v * 0.93},${v * 0.86})`; g.fillRect(c * 64 + (f % 2) * 32 + 1.5, f * 32 + 1.5, 61, 29); } for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${az() > 0.5 ? "30,20,20" : "255,250,240"},.12)`; g.fillRect(az() * w, az() * h, 1 + az() * 4, 1 + az() * 2); } });
const conVeta = (m) => ((m.map = m.bumpMap = veta), (m.bumpScale = 0.8), m);
const dePiedra = (o) => M({ color: 0xf4efe2, map: marmol, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3, ...o });

// ---------- Edificios ----------
const teja = { azul: 0x1d4f9e, ambar: 0xd9781a, jade: 0x12784f, rojo: 0xa81426, mar: 0x14808a, oro: 0xe8a52a };
/** Tejado de aleros levantados: caras curvas, canales de teja, remates de oro. `y` = altura del alero */
function tejado(g, { w, d, h, y, c, x = 0, z = 0, cumbre = 0.42, sube = 5, cierra = 0 }) {
  const tono = (k, r = 0.28) => M({ color: new T.Color(c).multiplyScalar(k), roughness: r, clearcoat: 0.9, clearcoatRoughness: 0.16, side: 2 });
  const m = tono(0.42, 0.5), canales = [0.8, 0.95, 1.06, 1.2, 0.88].map((k, i) => tono(k, 0.24 + i * 0.05)), or = oro({ roughness: 0.25 });
  const pt = (cara, s, v) => {
    const a = T.MathUtils.lerp(w / 2, (w / 2) * cumbre, v), b = T.MathUtils.lerp(d / 2, (d / 2) * cierra + 0.2, v);
    const alza = sube * Math.abs(s) ** 3.2 * (1 - v) ** 2, ab = 1 + 0.06 * Math.abs(s) ** 4 * (1 - v) ** 3;
    const al = y + h * (0.42 * v + 0.58 * v * v) + alza;
    return cara === 0 ? new T.Vector3(x + s * a * ab, al, z + b * ab) : new T.Vector3(x + cara * a * ab, al, z + s * b * ab);
  };
  const tubo = (pts, r, mat) => g.add(malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, r, 8), mat));
  for (const cara of [0, 1, -1]) {
    const nu = 28, nv = 12, pos = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...pt(cara, (i / nu) * 2 - 1, j / nv).toArray());
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, e = a + nu + 1; ix.push(a, b, e, b, e + 1, e); }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    g.add(malla(geo, m));
    const n = Math.max(6, Math.round((cara ? d : w) / 4.6));
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * 2 - 1;
      tubo([0, 0.25, 0.5, 0.75, 1].map((v) => pt(cara, s * (1 - 0.0 * v), v).add(new T.Vector3(0, 0.45, 0))), 1.12, canales[Math.floor(az() * 5)]);
      // las juntas entre teja y teja
      if (!cara) for (let q = 1; q < 7; q++) { const e = pt(0, s, q / 7); const a = malla(new T.TorusGeometry(1.25, 0.24, 6, 12, Math.PI), canales[Math.floor(az() * 5)], e.x, e.y + 0.45, e.z); a.rotation.x = -0.6; g.add(a); }
      const p = pt(cara, s, 0);
      g.add(malla(new T.SphereGeometry(1.25, 12, 8), or, p.x, p.y - 0.2, p.z + (cara ? 0 : 0.3)));
    }
    tubo(Array.from({ length: 13 }, (_, i) => pt(cara, (i / 12) * 2 - 1, 0).add(new T.Vector3(0, -1.6, 0))), 0.9, or);
  }
  for (const l of [-1, 1]) {
    tubo([0, 0.2, 0.5, 0.8, 1].map((v) => pt(0, l, v).add(new T.Vector3(0, 0.9, 0))), 1.5, or);
    const e = pt(0, l, 0);
    g.add(malla(new T.SphereGeometry(2.1, 16, 12), or, e.x, e.y + 1.4, e.z));
  }
  const [p, q] = [pt(0, -1, 1), pt(0, 1, 1)], largo = q.x - p.x;
  if (largo > 6) {
    g.add(caja(largo + 3, 3.2, 3.2, or, x, p.y + 1.6, z));
    for (const l of [-1, 1]) { const k = malla(new T.TorusGeometry(2.6, 1.2, 10, 24, 4.4), or, x + (l * (largo + 3)) / 2, p.y + 4, z); k.rotation.z = l > 0 ? -0.6 : -1.1; g.add(k); }
  }
  return p.y;
}
const R = 0xa81426;
/** Cuerpo con columnas, dintel, celosías y puerta. Las ventanas van a `luces` para poder encenderlas aparte */
function cuerpo(g, v, { w, d, h, y, x = 0, z = 0, vanos = 3, puerta: pu = 0.3, abierto = false, pared = 0xf6e6c4 }) {
  const rojo = conVeta(laca(R)), or = oro({ roughness: 0.28 });
  if (!abierto) g.add(caja(w - 3, h, d - 3, M({ color: pared, roughness: 0.75, map: marmol }), x, y + h / 2, z));
  else g.add(caja(w - 3, h, 2, laca(0x5a0a14), x, y + h / 2, z - d / 2 + 2));
  const n = vanos + 1, xs = Array.from({ length: n }, (_, i) => x - w / 2 + 2 + (i * (w - 4)) / vanos);
  for (const cx of xs) for (const cz of abierto ? [d / 2 - 2, -d / 2 + 2] : [d / 2 - 2]) g.add(malla(new T.CylinderGeometry(1.9, 1.9, h, 20), rojo, cx, y + h / 2, z + cz), malla(new T.CylinderGeometry(2.7, 3, 2, 20), or, cx, y + 1, z + cz));
  g.add(caja(w + 1, 4, d + 1, conVeta(laca(0x1a6a86)), x, y + h - 2, z), caja(w + 1.6, 0.9, d + 1.6, or, x, y + h - 4.2, z), caja(w + 1.6, 0.9, d + 1.6, or, x, y + h, z));
  for (let i = 0; i < vanos; i++) {
    const cx = (xs[i] + xs[i + 1]) / 2, aw = xs[i + 1] - xs[i] - 5, mitad = vanos % 2 && i === (vanos - 1) / 2, f = z + d / 2 - 1.2;
    if (abierto) continue;
    const wy = mitad && pu ? h - 6 : (h - 8) * 0.62, wc = mitad && pu ? y + wy / 2 : y + 3 + (h - 8) * 0.55;
    v.push(caja(aw, wy, 0.6, null, cx, wc, f));
    const t = mitad && pu ? 2 : 3;
    for (let k = 0; k <= t; k++) g.add(caja(0.8, wy, 1.2, rojo, cx - aw / 2 + (k * aw) / t, wc, f + 0.3));
    for (let k = 0; k <= 3; k++) g.add(caja(aw, 0.8, 1.2, rojo, cx, wc - wy / 2 + (k * wy) / 3, f + 0.3));
    if (mitad && pu) g.add(caja(aw + 1.6, 1.2, 1.6, or, cx, wc + wy / 2, f + 0.4));
  }
}
// Basa de mármol en dos gradas, con balaustrada y escalinata
const base = (g, w, d, h = 6, y = 0, baranda = true) => {
  const p = dePiedra(), q = dePiedra({ color: 0xcfc6b2 }), or = oro({ roughness: 0.3 });
  g.add(caja(w + 5, h * 0.36, d + 5, p, 0, y + h * 0.18, 0), caja(w - 1, h * 0.34, d - 1, q, 0, y + h * 0.5, 0), caja(w + 2, h * 0.34, d + 2, p, 0, y + h * 0.83, 0));
  for (let x = -w / 2 + 5; x < w / 2; x += 7) g.add(caja(3.6, h * 0.24, 0.8, p, x, y + h * 0.5, d / 2));
  const n = Math.max(2, Math.round((w / 2 - 15) / 11));
  if (baranda) for (const l of [-1, 1]) for (let i = 0; i <= n; i++) {
    const x = l * (14 + (i * (w / 2 - 14)) / n), z = d / 2 - 0.4;
    g.add(malla(new T.CylinderGeometry(0.95, 1.05, 6.4, 12), p, x, y + h + 3.2, z), malla(new T.SphereGeometry(1.35, 16, 12), p, x, y + h + 7.2, z));
    if (i < n) { const a = (w / 2 - 14) / n, cx = x + (l * a) / 2; g.add(caja(a - 1.4, 1, 1, p, cx, y + h + 5.2, z), caja(a - 1.6, 2.6, 0.6, q, cx, y + h + 2.4, z), malla(new T.TorusGeometry(0.9, 0.24, 8, 16), or, cx, y + h + 2.4, z + 0.4)); }
  }
  for (let i = 0; i < 4; i++) g.add(caja(24, h * (1 - i / 4), 2.6, p, 0, y + (h * (1 - i / 4)) / 2, d / 2 + 2 + i * 2.6));
  for (const l of [-1, 1]) { const r = caja(2.4, 2.2, 12.6, p, l * 13.2, y + h * 0.62, d / 2 + 6); r.rotation.x = Math.atan2(h, 11); g.add(r); }
};
const farol = (g, v, x, y, z, k = 1) => {
  const or = oro({ roughness: 0.25 }), b = malla(new T.SphereGeometry(4.6 * k, 24, 18), M({ color: 0xc8182a, roughness: 0.4, emissive: 0xb01008, emissiveIntensity: 0.7, clearcoat: 0.6 }), x, y, z);
  b.scale.y = 1.12;
  g.add(b, caja(0.5, 7 * k, 0.5, or, x, y + 8 * k, z), malla(new T.CylinderGeometry(2.4 * k, 2.4 * k, 1.4 * k, 16), or, x, y + 5 * k, z), malla(new T.CylinderGeometry(2.4 * k, 2.4 * k, 1.4 * k, 16), or, x, y - 5 * k, z), caja(1, 6 * k, 1, or, x, y - 8.6 * k, z));
};
const placa = (g, t, x, y, z, k = 1) => {
  g.add(caja(15 * k, 15 * k, 1.6, laca(0x14306a), x, y, z), caja(17 * k, 17 * k, 1, oro({ roughness: 0.25 }), x, y, z - 0.4));
  const m = modela([{ t, x: 0, y: 4 * k, k: 11 * k, c: "oro" }]);
  m.position.set(x, y, z + 1);
  g.add(m);
};
const obra = (g, figuras, x, y, z, k, giro = 0) => {
  const m = modela(figuras);
  m.scale.setScalar(k);
  m.position.set(x, y, z);
  m.rotation.y = giro;
  g.add(m);
};
/** Cada edificio, reconocible por su silueta. Suelo en y = 0; ancho útil de -70 a 70 */
export const EDIFICIOS = {
  pabellon(g, v) { // el del jardín: quiosco abierto de dos tejados
    base(g, 86, 50, 9);
    const rojo = conVeta(laca(R)), or = oro({ roughness: 0.25 });
    for (const x of [-32, -13, 13, 32]) for (const z of [-15, 15]) g.add(malla(new T.CylinderGeometry(2.1, 2.1, 34, 20), rojo, x, 26, z), malla(new T.CylinderGeometry(3, 3.4, 2.4, 20), or, x, 10.4, z));
    v.push(caja(60, 26, 0.6, null, 0, 24, -13));
    g.add(caja(70, 4.4, 36, conVeta(laca(0x1a6a86)), 0, 41, 0), caja(71, 1, 37, or, 0, 43.4, 0), caja(71, 1, 37, or, 0, 38.8, 0));
    tejado(g, { w: 96, d: 62, h: 14, y: 43, c: teja.oro, cumbre: 0.55, cierra: 0.5, sube: 7 });
    cuerpo(g, v, { w: 44, d: 26, h: 13, y: 56, puerta: 0 });
    const t = tejado(g, { w: 72, d: 46, h: 24, y: 68, c: teja.oro, cumbre: 0.02, sube: 7 });
    g.add(malla(new T.SphereGeometry(3.4, 20, 16), or, 0, t + 3, 0), malla(new T.ConeGeometry(1.8, 9, 16), or, 0, t + 10, 0));
    farol(g, v, 0, 34, 14, 1);
  },
  guia(g, v) { // 藏书阁: torre de tres pisos
    base(g, 78, 46);
    cuerpo(g, v, { w: 58, d: 32, h: 27, y: 6 });
    tejado(g, { w: 82, d: 56, h: 13, y: 32, c: teja.azul, cumbre: 0.6, cierra: 0.5 });
    cuerpo(g, v, { w: 42, d: 24, h: 17, y: 44, puerta: 0 });
    tejado(g, { w: 62, d: 42, h: 11, y: 60, c: teja.azul, cumbre: 0.55, cierra: 0.45 });
    cuerpo(g, v, { w: 28, d: 18, h: 14, y: 70, puerta: 0 });
    const t = tejado(g, { w: 48, d: 34, h: 17, y: 83, c: teja.azul, cumbre: 0.02 });
    g.add(malla(new T.SphereGeometry(3, 20, 16), oro(), 0, t + 3, 0), malla(new T.ConeGeometry(1.6, 8, 16), oro(), 0, t + 9, 0));
    placa(g, "学", 0, 57, 24, 0.9);
    obra(g, PIEZAS.libros().slice(0, 6), -54, 0, 20, 0.27);
    obra(g, PIEZAS.libro("rojo"), 55, 0, 20, 0.28);
  },
  palabras(g, v) { // 活字坊: taller ancho con los tipos de imprenta a la puerta
    base(g, 104, 44);
    cuerpo(g, v, { w: 88, d: 32, h: 30, y: 6 });
    g.add(caja(9, 30, 9, M({ color: 0x8a4a2a, roughness: 0.8 }), 30, 62, -6), caja(11, 2, 11, oro(), 30, 77, -6));
    tejado(g, { w: 116, d: 58, h: 27, y: 35, c: teja.ambar, cumbre: 0.55 });
    placa(g, "词", 0, 42, 34, 1.1);
    obra(g, PIEZAS.bloque("A", "rojo"), -62, 0, 14, 0.22, 0.2);
    obra(g, PIEZAS.bloque("ñ", "azul"), 60, 0, 18, 0.22, -0.2);
    obra(g, PIEZAS.bloque("词", "jade"), 60, 18, 18, 0.19, 0.15);
  },
  lecciones(g, v) { // 书院: salón alto entre dos alas
    base(g, 132, 40);
    for (const l of [-1, 1]) { cuerpo(g, v, { w: 38, d: 26, h: 24, y: 6, x: l * 44, z: -2, vanos: 2, puerta: 0 }); tejado(g, { w: 54, d: 44, h: 16, y: 29, c: teja.jade, x: l * 44, z: -2, cumbre: 0.5 }); }
    cuerpo(g, v, { w: 48, d: 34, h: 40, y: 6 });
    tejado(g, { w: 72, d: 58, h: 15, y: 45, c: teja.jade, cumbre: 0.62, cierra: 0.5 });
    cuerpo(g, v, { w: 34, d: 22, h: 11, y: 58, puerta: 0 });
    tejado(g, { w: 58, d: 42, h: 20, y: 68, c: teja.jade, cumbre: 0.5 });
    placa(g, "课", 0, 50, 30, 1);
    farol(g, v, -18, 32, 22); farol(g, v, 18, 32, 22);
  },
  dialogos(g, v) { // 戏台: escenario abierto con telón
    base(g, 104, 46, 12, 0, false);
    g.add(caja(100, 2.4, 43, conVeta(M({ color: 0x8a4a26, roughness: 0.4, clearcoat: 0.6 })), 0, 13, 0));
    cuerpo(g, v, { w: 88, d: 38, h: 42, y: 14, vanos: 1, abierto: true });
    v.push(caja(60, 26, 0.6, null, 0, 32, -16));
    const tela = laca(0xc41a2e, { roughness: 0.6, clearcoat: 0.2 });
    for (const l of [-1, 1]) for (let i = 0; i < 6; i++) { const t = malla(new T.CylinderGeometry(2.4, 3.2 - i * 0.2, 38 - i * 2.4, 14), tela, l * (39 - i * 3.7), 34 + i * 1.2, 12 - i * 0.3); g.add(t); }
    for (let i = 0; i < 9; i++) { const t = malla(new T.SphereGeometry(5.4, 20, 14), tela, -36 + i * 9, 52, 16); t.scale.z = 0.4; g.add(t); g.add(malla(new T.TorusGeometry(5.2, 0.5, 8, 24, Math.PI), oro(), -36 + i * 9, 51.4, 17.6)); g.children.at(-1).rotation.z = Math.PI; }
    tejado(g, { w: 118, d: 66, h: 28, y: 57, c: teja.rojo, cumbre: 0.44, sube: 8 });
    obra(g, PIEZAS.mascara("alegre", "marfil"), -13, 59, 34, 0.28, 0.1);
    obra(g, PIEZAS.mascara("triste", "cielo"), 14, 59, 34, 0.28, -0.1);
    farol(g, v, -52, 42, 24, 1.15); farol(g, v, 52, 42, 24, 1.15);
  },
  practica(g, v) { // 练功房: pórtico de tres vanos con tambor y diana
    base(g, 122, 34, 5, 0, false);
    const rojo = laca(R), or = oro({ roughness: 0.26 }), viga = laca(0x155f7a);
    for (const [x, h] of [[-52, 44], [-19, 62], [19, 62], [52, 44]]) g.add(malla(new T.CylinderGeometry(3.4, 3.4, h, 24), rojo, x, 5 + h / 2, 0), malla(new T.CylinderGeometry(5, 5.6, 5, 24), or, x, 7.5, 0));
    for (const l of [-1, 1]) { g.add(caja(36, 6, 6, viga, l * 36, 40, 0), caja(36, 1, 7, or, l * 36, 43.4, 0), caja(36, 1, 7, or, l * 36, 36.6, 0)); tejado(g, { w: 48, d: 34, h: 12, y: 47, c: teja.mar, x: l * 36, cumbre: 0.6 }); }
    g.add(caja(42, 8, 7, viga, 0, 56, 0), caja(42, 1, 8, or, 0, 60.4, 0), caja(42, 1, 8, or, 0, 51.6, 0));
    tejado(g, { w: 66, d: 44, h: 17, y: 67, c: teja.mar, cumbre: 0.55, sube: 7 });
    placa(g, "练", 0, 62, 24, 1.05);
    v.push(caja(30, 44, 0.6, null, 0, 28, -14));
    obra(g, PIEZAS.tambor(), -60, 0, 20, 0.27, 0.15);
    obra(g, PIEZAS.diana(), 60, 0, 20, 0.27, -0.15);
    farol(g, v, 0, 40, 4, 1);
  },
  examen(g, v) { // 贡院: torre sobre muralla
    const piedra = M({ color: 0xe8dccb, map: sillar, bumpMap: sillar, bumpScale: 1.4, roughness: 0.8 }), or = oro({ roughness: 0.25 });
    g.add(caja(116, 5, 48, M({ color: 0xe9d9b8, roughness: 0.6 }), 0, 2.5, 0));
    for (const l of [-1, 1]) g.add(caja(42, 32, 34, piedra, l * 33, 21, 0));
    g.add(caja(26, 10, 34, piedra, 0, 32, 0));
    v.push(caja(24, 24, 0.6, null, 0, 16, -4));
    const arco = malla(new T.TorusGeometry(12, 1.5, 12, 40, Math.PI), or, 0, 16, 18); g.add(arco, caja(2, 14, 3, or, -12, 10, 17.5), caja(2, 14, 3, or, 12, 10, 17.5));
    for (let i = 0; i < 9; i++) g.add(caja(7, 5, 3, piedra, -48 + i * 12, 40, 16));
    g.add(caja(108, 1.2, 35, or, 0, 37.4, 0));
    cuerpo(g, v, { w: 66, d: 26, h: 18, y: 38, vanos: 5, puerta: 0 });
    tejado(g, { w: 94, d: 48, h: 12, y: 55, c: teja.oro, cumbre: 0.6, cierra: 0.5 });
    cuerpo(g, v, { w: 44, d: 20, h: 14, y: 66, puerta: 0 });
    tejado(g, { w: 74, d: 40, h: 20, y: 79, c: teja.oro, cumbre: 0.5, sube: 6 });
    placa(g, "考", 0, 72, 25, 1);
    for (const l of [-1, 1]) farol(g, v, l * 22, 30, 21, 0.9);
  },
};
/** `caja` de la foto: x de -75 a 75, y de -8 a 122. Devuelve [apagado, solo las luces] */
export function edificio(id, px) {
  panza.value = 0;
  const s = new T.Scene(), g = new T.Group(), v = [];
  luces(s, 1);
  s.environmentIntensity = 0.62;
  s.children[0].intensity = 3.4;
  const dentro = new T.PointLight(0xffa040, 1500, 90, 1.7); // la luz de casa, que sale por la puerta
  dentro.position.set(-4, 20, 34);
  s.add(dentro);
  EDIFICIOS[id](g, v);
  g.rotation.y = -0.2;
  const gv = new T.Group();
  gv.rotation.y = -0.2;
  for (const h of v) { h.material = M({ color: 0x3a1408, roughness: 0.35, clearcoat: 1, emissive: 0xff8a2a, emissiveIntensity: 0.22 }); h.castShadow = false; gv.add(h); }
  s.add(g, gv);
  const c = new T.PerspectiveCamera(17.4, 150 / 130, 10, 2000), y = 52;
  c.position.set(0, y + 78, 460);
  c.lookAt(0, y, 0);
  const alto = Math.round((px * 130) / 150), foto1 = foto(s, c, px, alto, 2);
  // Solo las ventanas encendidas: lo demás tapa, pero no pinta
  const nada = new T.MeshBasicMaterial({ colorWrite: false });
  g.traverse((h) => h.material && (h.material = nada));
  for (const h of v) h.material = new T.MeshBasicMaterial({ color: new T.Color("#ffcb58").multiplyScalar(1.6) });
  const l = foto(s, c, px, alto, 2), o = document.createElement("canvas");
  o.width = px;
  o.height = alto;
  const x = o.getContext("2d");
  x.filter = `blur(${px * 0.022}px)`;
  x.globalAlpha = 0.85;
  x.drawImage(l, 0, 0);
  x.drawImage(l, 0, 0);
  x.filter = "none";
  x.globalAlpha = 0.95;
  x.drawImage(l, 0, 0);
  return [foto1, o];
}

/** Un farolillo de seda con borla: cordón incluido. 60 × 150 unidades */
export function farolillo(px) {
  panza.value = 0;
  const s = new T.Scene(), or = oro({ roughness: 0.22 });
  luces(s, 0.8);
  const pon = (h) => s.add(h), seda = M({ color: 0xc4141f, roughness: 0.5, clearcoat: 0.3, emissive: 0xff4a12, emissiveIntensity: 0.55 });
  const b = malla(new T.SphereGeometry(24, 40, 28), seda, 0, -8, 0);
  b.scale.y = 0.86;
  pon(b);
  for (let i = 0; i < 14; i++) { const t = malla(new T.TorusGeometry(24.2, 0.45, 8, 60), or, 0, -8, 0); t.scale.y = 0.86; t.rotation.y = (i / 14) * Math.PI; pon(t); }
  for (const [y, r, h] of [[13, 12, 4], [16, 8, 3], [-29, 12, 4], [-32, 8, 3]]) pon(malla(new T.CylinderGeometry(r, r, h, 40), or, 0, y, 0));
  pon(malla(new T.CylinderGeometry(0.7, 0.7, 60, 8), or, 0, 46, 0));
  pon(malla(new T.SphereGeometry(3, 20, 14), M({ color: 0x0f8a5f, roughness: 0.15, clearcoat: 1 }), 0, -37, 0));
  for (let i = 0; i < 11; i++) pon(malla(new T.CylinderGeometry(0.75, 0.9, 30, 8), laca(0xb5121f, { roughness: 0.6, clearcoat: 0.1 }), Math.cos(i * 2.4) * 3, -55, Math.sin(i * 2.4) * 3));
  const c = new T.OrthographicCamera(-30, 30, 75, -75, 1, 900);
  c.position.z = 400;
  return foto(s, c, px, px * 2.5, 2);
}
