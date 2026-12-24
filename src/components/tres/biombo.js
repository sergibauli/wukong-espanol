// v34 · Las cuatro puertas: biombo lacado de cuatro hojas, una por nivel. Cada hoja es una puerta de celosía con ventana de luna
// y, detrás, un diorama con profundidad (biomboMundos.js). La elegida se adelanta, abre sus dos batientes y enciende su mundo.
// Los clavos del zócalo son los modelos de examen de ese nivel: de oro los hechos, de bronce apagado los que faltan.
// valores: { elegido: 0-3, entrar: bool, datos: [{ nivel, zh, mundoZh, hechos, total }], mapa: { current } }
import {
  AdditiveBlending, CanvasTexture, Color, CylinderGeometry, DirectionalLight, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, Path, PerspectiveCamera, PlaneGeometry, Raycaster, RingGeometry, Scene, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave } from "./motor.js";
import { lienzo, respiro } from "./relieve.js";
import { HUECO, ORO, caja, cielo, mundo, pieza, recorte } from "./biomboMundos.js";

const KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","SimSun",serif';
const W = 1.24, H = 2.36, ZOC = 0.13, BASE = 0.62; // ancho y alto de la hoja, inicio del zócalo y del hueco
const PLIEGUE = 1.04, ALA = (W / 2) * (1 + Math.cos(PLIEGUE)) + 0.03; // en pantallas estrechas, las hojas vecinas se pliegan hacia atrás
const GIRO = 0.17, PASO = W * Math.cos(GIRO) + 0.012, LUNA = 0.42, CY = HUECO.al / 2;
const LACA = { A1: ["#0f4a35", "#0a3022"], A2: ["#8a1712", "#5d0c10"], B1: ["#14305f", "#0c1d40"], B2: ["#45186b", "#290c47"] };

const PARED = { A1: ["#2f7a4c", "#c79a62"], A2: ["#5a1432", "#2a0d3c"], B1: ["#5d8698", "#8aa3ae"], B2: ["#6a2f66", "#1f0f45"] };

// Material único por hoja: el metal, la aspereza y la luz van por vértice; uLuz atenúa el mundo y uFuego enciende faroles y ventanas
function esmalte(luz) {
  const m = new MeshPhysicalMaterial({ vertexColors: true, roughness: 1, metalness: 1, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1, side: 2 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uLuz = luz.mundo; s.uniforms.uFuego = luz.fuego; s.uniforms.uTodo = luz.todo;
    s.vertexShader = "attribute vec4 aM;\nvarying vec4 vM;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvM = aM;");
    s.fragmentShader = "varying vec4 vM;\nuniform float uLuz;\nuniform float uFuego;\nuniform float uTodo;\n" + s.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, uLuz, vM.w);")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vM.y;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vM.x;")
      .replace("#include <opaque_fragment>", "outgoingLight *= uTodo;\n#include <opaque_fragment>")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = vColor.rgb * vM.z * uFuego;")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= (1.0 - vM.x) * (1.0 - 0.8 * vM.w);");
  };
  m.customProgramCacheKey = () => "biombo";
  return m;
}

const rect = (s, x0, y0, x1, y1, r = 0) => { s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); if (r) s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); if (r) s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); if (r) s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); if (r) s.quadraticCurveTo(x0, y0, x0 + r, y0); return s; };
const aro = (x0, y0, x1, y1, g, r) => { const s = rect(new Shape(), x0, y0, x1, y1, r); s.holes.push(rect(new Path(), x0 + g, y0 + g, x1 - g, y1 - g, Math.max(0, r - g))); return s; };

/** La laca plana refleja un solo tono: se abomban las normales para que el brillo recorra la pieza. */
function abombar(g, cx, cy, k = 0.33) {
  const p = g.attributes.position, n = g.attributes.normal, v = new Vector3();
  for (let i = 0; i < p.count; i++) if (n.getZ(i) > 0.8) { v.set(n.getX(i) + (p.getX(i) - cx) * k, n.getY(i) + (p.getY(i) - cy) * k * 0.55, n.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
/** Armazón: largueros, zócalo, dintel con copete, herrajes, caja del diorama y clavos. Coordenadas con y = 0 en el suelo. */
function armazon({ nivel, hechos, total }) {
  const [c1, c2] = LACA[nivel], v = [], laca = (g, a = "#5c0a14", b = "#2a0308") => v.push(abombar(pieza(g, b, { c2: a, rough: 0.2 }), 0, H / 2)), oro = (g, r = 0.27) => v.push(pieza(g, "#c98a2e", { c2: "#ffd987", metal: 1, rough: r }));
  // marco de una pieza con tres vanos y copete curvo
  const m = new Shape(), a = W / 2, hx = HUECO.an / 2;
  m.moveTo(-a, 0.05); m.lineTo(-a + 0.13, 0.05); m.quadraticCurveTo(-a + 0.15, 0.1, -a + 0.23, 0.1); m.lineTo(a - 0.23, 0.1); m.quadraticCurveTo(a - 0.15, 0.1, a - 0.13, 0.05); m.lineTo(a, 0.05);
  m.lineTo(a, H - 0.12); m.quadraticCurveTo(a - 0.02, H - 0.06, a - 0.16, H - 0.06); m.bezierCurveTo(a - 0.3, H - 0.06, 0.22, H - 0.05, 0, H); m.bezierCurveTo(-0.22, H - 0.05, -a + 0.3, H - 0.06, -a + 0.16, H - 0.06); m.quadraticCurveTo(-a + 0.02, H - 0.06, -a, H - 0.12); m.closePath();
  m.holes.push(rect(new Path(), -hx, BASE, hx, BASE + HUECO.al), rect(new Path(), -hx, ZOC + 0.03, hx, BASE - 0.05), rect(new Path(), -0.4, H - 0.31, 0.4, H - 0.13, 0.03));
  laca(recorte(m, -0.045, 0.075, 0.012, 8));
  // filetes de oro de cada vano y del borde
  oro(recorte(aro(-hx - 0.012, BASE - 0.012, hx + 0.012, BASE + HUECO.al + 0.012, 0.014, 0.01), 0.032, 0.012, 0.003));
  oro(recorte(aro(-hx - 0.006, ZOC + 0.024, hx + 0.006, BASE - 0.044, 0.01, 0.01), 0.032, 0.01, 0.003));
  oro(recorte(aro(-0.41, H - 0.32, 0.41, H - 0.12, 0.014, 0.035), 0.032, 0.012, 0.003));
  // caja: paredes, suelo y techo inclinados hacia dentro
  const pared = (w, h, x, y, ry, rx) => v.push(pieza(new PlaneGeometry(w, h).rotateY(ry).rotateX(rx).translate(x, y, -HUECO.fondo / 2), PARED[nivel][0], { c2: PARED[nivel][1], rough: 0.5, mundo: 1 }));
  for (const s of [-1, 1]) pared(HUECO.fondo * 1.02, HUECO.al + 0.02, s * (hx - 0.035), BASE + CY, -s * (Math.PI / 2 - 0.13), 0);
  pared(HUECO.an, HUECO.fondo, 0, BASE, 0, -Math.PI / 2); pared(HUECO.an, HUECO.fondo, 0, BASE + HUECO.al, 0, Math.PI / 2);
  // cantoneras con remate de nube, y botón del copete
  for (const sx of [-1, 1]) for (const [y, sy] of [[0.12, 1], [H - 0.13, -1]]) {
    const s = new Shape(), l = 0.15; s.moveTo(0, 0); s.lineTo(l, 0); s.absarc(l, 0.024, 0.024, -Math.PI / 2, Math.PI / 2); s.lineTo(0.048, 0.048); s.lineTo(0.048, l); s.absarc(0.024, l, 0.024, 0, Math.PI); s.closePath();
    const g = recorte(s, 0, 0.01, 0.004, 5); g.scale(sx, sy, 1); if (sx * sy < 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) for (const k of ["position", "normal"]) { const q = g.attributes[k], t = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, ...t); } }
    oro(g.translate(-sx * (a - 0.004), y - sy * 0.055, 0.042), 0.32);
    for (const [dx, dy] of [[0.14, 0.024], [0.024, 0.14], [0.026, 0.026]]) oro(new SphereGeometry(0.009, 6, 4).translate(-sx * (a - 0.004 - dx), y - sy * (0.055 - dy), 0.056));
  }
  oro(new SphereGeometry(0.034, 18, 10).scale(1, 1, 0.5).translate(0, H - 0.055, 0.045));
  oro(new TorusGeometry(0.044, 0.007, 6, 24).translate(0, H - 0.055, 0.045));
  // patas de bronce y bisagras con sus pasadores
  for (const s of [-1, 1]) { oro(caja(0.13, 0.075, 0.115, s * (a - 0.064), 0.036, -0.006), 0.36); }
  for (const y of [0.42, 1.2, 1.98]) {
    oro(new CylinderGeometry(0.02, 0.02, 0.15, 12).translate(a + 0.006, y, 0.02), 0.3);
    for (const d of [-0.082, 0.082]) oro(new SphereGeometry(0.021, 10, 6).translate(a + 0.006, y + d, 0.02));
    for (const s of [-1, 1]) oro(recorte(rect(new Shape(), -0.05, -0.055, 0.05, 0.055, 0.02), 0, 0.006, 0.003, 4).translate(s * (a - 0.035), y, 0.042), 0.34);
  }
  // clavos: un modelo, un clavo, en dos filas
  const f1 = Math.ceil(total / 2), dx = (HUECO.an - 0.12) / (f1 - 1);
  for (let i = 0; i < total; i++) {
    const fila = i < f1 ? 0 : 1, n = fila ? total - f1 : f1, k = fila ? i - f1 : i, x = (k - (n - 1) / 2) * dx, y = ZOC + 0.142 - fila * 0.07, si = i < hechos;
    v.push(pieza(new TorusGeometry(si ? 0.0285 : 0.0235, si ? 0.0055 : 0.004, 3, 9).translate(x, y, 0.012), si ? "#fff0b8" : "#7a4f24", { metal: 1, rough: 0.35, emis: si ? 0.25 : 0 }));
    v.push(pieza(new SphereGeometry(si ? 0.0265 : 0.021, 8, si ? 3 : 2, 0, 6.2832, 0, 1.5708).rotateX(1.5708).scale(1, 1, si ? 0.95 : 0.35).translate(x, y, 0.01), si ? "#ffc84a" : "#2a0d0c", { metal: si ? 1 : 0.4, rough: si ? 0.18 : 0.6, emis: si ? 0.5 : 0 }));
  }
  return v;
}

// Celosías: cada nivel su dibujo. Segmentos en el hueco completo; se recortan contra la ventana de luna y contra cada batiente.
function trazado(nivel) {
  const s = [], w = HUECO.an / 2, h = HUECO.al, n = (x0, y0, x1, y1) => s.push([x0, y0, x1, y1]);
  if (nivel === "A1") { // 步步锦: peldaños
    for (let i = -4; i <= 4; i++) n(i * 0.125, 0, i * 0.125, h);
    for (let j = 0; j < 11; j++) for (let i = -5; i < 5; i++) if ((i + j) % 2) n(i * 0.125, 0.06 + j * 0.12, (i + 1) * 0.125, 0.06 + j * 0.12);
  } else if (nivel === "A2") { // rombos y farolillos
    const q = 0.155; for (let i = -14; i < 14; i++) { n(i * q, 0, i * q + h, h); n(i * q, h, i * q + h, 0); }
  } else if (nivel === "B1") { // 冰裂纹: hielo quebrado
    let z = 41; const az = () => ((z = (z * 1664525 + 1013904223) >>> 0) / 4294967296), P = {}, q = 0.15, p = (i, j) => (P[`${i},${j}`] ||= [-w - 0.1 + (i + (j % 2) * 0.5) * q + (az() - 0.5) * 0.09, -0.08 + j * q * 0.62 + (az() - 0.5) * 0.06]);
    for (let j = 0; j < 17; j++) for (let i = 0; i < 9; i++) { if ((i * 2 + j) % 3) n(...p(i, j), ...p(i + 1, j)); if ((i + j) % 3 !== 1) n(...p(i, j), ...p(i + (j % 2), j + 1)); if ((i + j * 2) % 5 === 0) n(...p(i, j), ...p(Math.max(0, i - 1 + (j % 2)), j + 1)); }
  } else { // 米字: aspas y cruces imperiales
    const q = 0.187; for (let i = -3; i <= 3; i++) n(i * q, 0, i * q, h); for (let j = 0; j < 8; j++) n(-w, j * q, w, j * q);
    for (let i = -14; i < 14; i++) { n(i * q, 0, i * q + h, h); n(i * q, h, i * q + h, 0); }
  }
  return s;
}
/** Trozos del segmento dentro del rectángulo y fuera del círculo. */
function recortar([x0, y0, x1, y1], xa, xb) {
  let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
  for (const [p, q] of [[-dx, x0 - xa], [dx, xb - x0], [-dy, y0], [dy, HUECO.al - y0]]) { if (!p) { if (q < 0) return []; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
  if (t1 - t0 < 0.02) return [];
  const A = dx * dx + dy * dy, B = 2 * (x0 * dx + (y0 - CY) * dy), C = x0 * x0 + (y0 - CY) ** 2 - LUNA * LUNA, D = B * B - 4 * A * C, tr = [];
  if (D <= 0) tr.push([t0, t1]); else { const a = (-B - Math.sqrt(D)) / (2 * A), b = (-B + Math.sqrt(D)) / (2 * A); tr.push([t0, Math.min(t1, a)], [Math.max(t0, b), t1]); }
  return tr.filter(([a, b]) => b - a > 0.02 / Math.sqrt(A)).map(([a, b]) => [x0 + dx * a, y0 + dy * a, x0 + dx * b, y0 + dy * b]);
}
/** Un batiente, con el quicio en x = 0: lado -1 izquierda (se extiende a +x), 1 derecha. */
function batiente(nivel, lado) {
  const v = [], m = HUECO.an / 2, xa = lado < 0 ? -m : 0, xb = lado < 0 ? 0 : m, madera = LACA[nivel][0], g = 0.034;
  for (const s of trazado(nivel)) for (const [x0, y0, x1, y1] of recortar(s, xa + 0.02, xb - 0.02)) v.push(pieza(caja(Math.hypot(x1 - x0, y1 - y0), 0.0125, 0.016, (x0 + x1) / 2, (y0 + y1) / 2, 0, Math.atan2(y1 - y0, x1 - x0)), "#b67a2c", { metal: 0.85, rough: 0.36 }));
  v.push(pieza(recorte(aro(xa + 0.003, 0.004, xb - 0.003, HUECO.al - 0.004, g, 0), -0.014, 0.024, 0.004), madera, { rough: 0.16, filo: "#c9903a" }));
  // media luna
  const arco = (r, t, z, c, o, bis = 0.005) => { const s = new Shape(), a0 = lado < 0 ? Math.PI / 2 : -Math.PI / 2; s.absarc(0, CY, r + t, a0, a0 + Math.PI); s.absarc(0, CY, r, a0 + Math.PI, a0, true); s.closePath(); v.push(pieza(recorte(s, z, 0.03, bis, 20), c, o)); };
  arco(LUNA - 0.012, 0.042, -0.016, madera, { rough: 0.22, filo: "#e8b551" });
  arco(LUNA + 0.004, 0.01, 0.006, ORO, { metal: 1, rough: 0.25 }, 0);
  // chapa y aldaba
  const px = lado * 0.052;
  v.push(pieza(new CylinderGeometry(0.036, 0.04, 0.014, 14).rotateX(Math.PI / 2).translate(px, 0.17, 0.018), "#d99a37", { metal: 1, rough: 0.3 }), pieza(new SphereGeometry(0.02, 8, 5).translate(px, 0.178, 0.028), "#ffd987", { metal: 1, rough: 0.22 }), pieza(new TorusGeometry(0.036, 0.0062, 5, 16).rotateX(-0.2).translate(px, 0.142, 0.036), "#ffce6b", { metal: 1, rough: 0.22 }));
  return mergeGeometries(v.map((q) => q.translate(-lado * m, 0, 0)));
}

// ---- Sombra: siluetas planas (marco y caja; batiente con su celosía) al final de la misma malla. El rango de dibujo separa las dos partes:
// la cámara solo pinta la talla y la luz solo la silueta, sin llamadas de más.
const silueta = (v) => mergeGeometries(v.map((g) => pieza(g, "#000")));
function sombraArmazon() {
  const hx = HUECO.an / 2, a = W / 2, f = HUECO.fondo;
  const v = [caja(a - hx, H - 0.16, 0.12, -(a + hx) / 2, (H - 0.06) / 2, 0.015), caja(a - hx, H - 0.16, 0.12, (a + hx) / 2, (H - 0.06) / 2, 0.015), caja(HUECO.an, BASE - 0.1, 0.1, 0, (BASE + 0.1) / 2, 0), caja(W - 0.1, H - 0.06 - BASE - HUECO.al, 0.12, 0, (H - 0.06 + BASE + HUECO.al) / 2, 0.015)];
  for (const s of [-1, 1]) v.push(new PlaneGeometry(f, HUECO.al).rotateY(Math.PI / 2 - s * 0.13).translate(s * (hx - 0.035), BASE + CY, -f / 2), caja(0.13, 0.075, 0.115, s * (a - 0.064), 0.036, -0.006));
  v.push(new PlaneGeometry(HUECO.an, f).rotateX(Math.PI / 2).translate(0, BASE + HUECO.al, -f / 2), new PlaneGeometry(HUECO.an, f).rotateX(-Math.PI / 2).translate(0, BASE, -f / 2));
  return silueta(v);
}
function sombraBatiente(nivel, lado) {
  const m = HUECO.an / 2, xa = lado < 0 ? -m : 0, xb = xa + m, g = 0.034, v = [];
  const barra = (x0, y0, x1, y1, t) => v.push(new PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), t).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0));
  for (const s of trazado(nivel)) for (const t of recortar(s, xa + 0.02, xb - 0.02)) barra(...t, 0.015);
  for (const y of [g / 2, HUECO.al - g / 2]) barra(xa, y, xb, y, g);
  for (const x of [xa + g / 2, xb - g / 2]) v.push(caja(g, HUECO.al, 0.03, x, CY, 0));
  v.push(new RingGeometry(LUNA - 0.012, LUNA + 0.03, 14, 1, lado < 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI).translate(0, CY, 0));
  return silueta(v).translate(-lado * m, 0, 0);
}
function conSombra(talla, sombra, mat) {
  const g = mergeGeometries([talla, sombra]), n = talla.attributes.position.count, q = new Mesh(g, mat);
  talla.dispose(); sombra.dispose(); g.setDrawRange(0, n);
  q.castShadow = q.receiveShadow = true;
  q.onBeforeShadow = () => g.setDrawRange(n, Infinity); q.onAfterShadow = () => g.setDrawRange(0, n);
  return q;
}

/** Rótulos: cartela del dintel (nombre del mundo) y tabla del zócalo (nivel). */
function rotulos(datos) {
  const cv = lienzo(1024, 1024), x = cv.getContext("2d"), rug = lienzo(1024, 1024), r = rug.getContext("2d");
  datos.forEach((d, i) => {
    const X = (i % 2) * 512, Y = ((i / 2) | 0) * 512, [c1, c2] = LACA[d.nivel];
    const g = x.createLinearGradient(0, Y, 0, Y + 200); g.addColorStop(0, c1); g.addColorStop(1, c2);
    x.fillStyle = g; x.fillRect(X, Y, 512, 200); x.fillStyle = "#170407"; x.fillRect(X, Y + 220, 512, 120);
    r.fillStyle = "rgb(0,60,0)"; r.fillRect(X, Y, 512, 512); // G = aspereza, B = metal
    const oro = (f) => { const o = x.createLinearGradient(0, Y, 0, Y + 340); o.addColorStop(0, "#ffe6a4"); o.addColorStop(0.45, "#eeb648"); o.addColorStop(1, "#ffdc8a"); x.fillStyle = x.strokeStyle = o; r.fillStyle = r.strokeStyle = "rgb(0,80,235)"; f(x); f(r); };
    oro((k) => {
      k.textAlign = "center"; k.textBaseline = "middle"; k.lineCap = "round";
      k.font = "700 112px Cinzel, Georgia, serif"; const an = k.measureText(d.nivel).width; k.font = `700 62px ${KAI}`; const az = k.measureText(d.zh).width, t = an + 26 + az, x0 = X + 256 - t / 2;
      k.fillText(d.zh, x0 + an + 26 + az / 2, Y + 72); k.font = "700 112px Cinzel, Georgia, serif"; k.fillText(d.nivel, x0 + an / 2, Y + 72);
      k.lineWidth = 3; for (const s of [-1, 1]) { const px = X + 256 + s * (t / 2 + 22); if (t < 400) { k.beginPath(); k.moveTo(px, Y + 70); k.lineTo(X + 256 + s * 236, Y + 70); k.stroke(); k.beginPath(); k.arc(px, Y + 70, 6, 0, 7); k.fill(); } }
      k.font = `700 86px ${KAI}`; [...d.mundoZh].forEach((c, j) => k.fillText(c, X + 256 + (j - 1.5) * 112, Y + 282));
    });
  });
  const t = new CanvasTexture(cv), q = new CanvasTexture(rug); t.colorSpace = SRGBColorSpace; t.anisotropy = q.anisotropy = 8;
  return new MeshStandardMaterial({ map: t, roughnessMap: q, metalnessMap: q, roughness: 1, metalness: 1, bumpMap: q, bumpScale: 1.5 });
}
/** Quita los triángulos que miran hacia atrás: la hoja nunca se ve por detrás. */
function sinReves(g) {
  const n = g.attributes.normal, vale = [];
  for (let i = 0; i < n.count; i += 3) if (n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2) > -0.75) vale.push(i);
  for (const k in g.attributes) {
    const a = g.attributes[k], t = a.itemSize * 3, o = new Float32Array(vale.length * t);
    vale.forEach((i, j) => o.set(a.array.subarray(i * a.itemSize, i * a.itemSize + t), j * t));
    g.setAttribute(k, new Float32BufferAttribute(o, a.itemSize));
  }
  return g;
}
const uvDe = (g, u0, v0, u1, v1) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u0 + u.getX(i) * (u1 - u0), v0 + u.getY(i) * (v1 - v0)); return g; };

export default async function crearBiombo(vista, ini) {
  const quieto = vista.quieto, datos = ini.datos, N = datos.length;
  if (document.fonts) await document.fonts.load("700 60px Cinzel").catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(19, 1.6, 0.5, 40), biombo = new Group();
  escena.environmentIntensity = 0.62; escena.add(biombo);
  const luz = new DirectionalLight("#ffe9c8", 2.5);
  luz.position.set(-2.6, 5.2, 6.4); luz.target.position.set(0, 1, 0); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -3.1, right: 3.1, top: 2.1, bottom: -2.1, near: 2, far: 14 }); luz.shadow.radius = 3; luz.shadow.bias = -0.0006; luz.shadow.normalBias = 0.012;
  const filo = new DirectionalLight("#b9d2ff", 0.8); filo.position.set(5, 2, 3);
  luz.shadow.autoUpdate = false; // solo se rehace cuando se mueve una hoja, no al inclinar
  escena.add(luz, luz.target, filo);

  const suelo = new Mesh(new PlaneGeometry(9, 5).rotateX(-Math.PI / 2), new ShadowMaterial({ color: "#120204", opacity: 0.5 })); suelo.receiveShadow = true; escena.add(suelo);
  // resplandor redondo que comparten la luz de los faroles, la luna y la que cae al suelo
  const cr = lienzo(128), xr = cr.getContext("2d"), gr = xr.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 1], [0.18, 0.62], [0.42, 0.24], [0.7, 0.06], [1, 0]].forEach(([o, a]) => gr.addColorStop(o, `rgba(255,255,255,${a})`)); xr.fillStyle = gr; xr.fillRect(0, 0, 128, 128);
  const tHalo = new CanvasTexture(cr);

  const cvC = lienzo(1024), xc = cvC.getContext("2d"); datos.forEach((d, i) => cielo(xc, (i % 2) * 512, ((i / 2) | 0) * 512, 512, d.nivel));
  const tCielo = new CanvasTexture(cvC); tCielo.colorSpace = SRGBColorSpace;
  const mRot = rotulos(datos);
  await respiro();

  const hojas = [];
  for (let i = 0; i < N; i++) {
    const d = datos[i], raiz = new Group(), luces = [], u = { mundo: { value: 0.6 }, fuego: { value: 0.6 }, todo: { value: 1 } }, mat = esmalte(u);
    const piezas = armazon(d), md = mundo(d.nivel, luces);
    for (const g of md) piezas.push(g.translate(0, BASE, 0));
    raiz.add(conSombra(sinReves(mergeGeometries(piezas)), sombraArmazon(), mat));
    piezas.forEach((g) => g.dispose());
    const cu = i % 2, cv = 1 - ((i / 2) | 0), mCielo = new MeshBasicMaterial({ map: tCielo });
    const fondo = new Mesh(uvDe(new PlaneGeometry(1.0, HUECO.al), cu * 0.5 + 0.002, cv * 0.5 + 0.002, cu * 0.5 + 0.498, cv * 0.5 + 0.498), mCielo); fondo.position.set(0, BASE + CY, -HUECO.fondo + 0.005); raiz.add(fondo);
    const y1 = 1 - ((i / 2) | 0) * 0.5, rot = mergeGeometries([
      uvDe(new PlaneGeometry(HUECO.an + 0.02, 0.44).translate(0, (ZOC + 0.03 + BASE - 0.05) / 2, 0.0), cu * 0.5, y1 - 200 / 1024, cu * 0.5 + 0.5, y1),
      uvDe(new PlaneGeometry(0.82, 0.2).translate(0, H - 0.22, 0.0), cu * 0.5, y1 - 340 / 1024, cu * 0.5 + 0.5, y1 - 222 / 1024)]);
    const mTabla = mRot.clone(), tabla = new Mesh(rot, mTabla); tabla.receiveShadow = true; raiz.add(tabla);
    // halos: todos en una malla
    const ph = [], ch = [], uh = []; const cc = new Color();
    for (const [x, y, z, s, c, f] of luces) { cc.set(c).multiplyScalar(f); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { ph.push(Math.max(-0.56, Math.min(0.56, x + (a - 0.5) * s)), BASE + Math.max(0, Math.min(HUECO.al, y + (b - 0.5) * s)), z); const pX = ph[ph.length - 3], pY = ph[ph.length - 2] - BASE; uh.push((pX - x) / s + 0.5, (pY - y) / s + 0.5); ch.push(cc.r, cc.g, cc.b); } }
    const gH = new PlaneGeometry(1, 1); gH.setIndex(null); gH.setAttribute("position", new Float32BufferAttribute(ph, 3)); gH.setAttribute("uv", new Float32BufferAttribute(uh, 2)); gH.setAttribute("color", new Float32BufferAttribute(ch, 3)); gH.deleteAttribute("normal");
    const mHalo = new MeshBasicMaterial({ map: tHalo, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false }), halo = new Mesh(gH, mHalo); raiz.add(halo);
    const puertas = [-1, 1].map((l) => { const q = conSombra(batiente(d.nivel, l), sombraBatiente(d.nivel, l), mat); q.position.set(l * HUECO.an / 2, BASE, 0.012); raiz.add(q); return q; });
    raiz.position.x = (i - (N - 1) / 2) * PASO;
    biombo.add(raiz);
    hojas.push({ raiz, puertas, u, mCielo, mHalo, mTabla, abre: { x: 0, v: 0 }, sale: { x: 0, v: 0 }, i, x: raiz.position.x });
    await respiro();
  }
  const charco = new Mesh(new PlaneGeometry(2.1, 1.5).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: tHalo, color: "#ff9a4a", transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 })); charco.position.y = 0.004; escena.add(charco);

  let meta = ini, px = 0, py = 0, sobre = -1, cogida = false, tira = 0, espera = 0.35, antes = performance.now();
  const ox = { x: 0, v: 0 }, oy = { x: 0, v: 0 }, foco = { x: hojas[ini.elegido].x, v: 0 }, dentro = { x: 0, v: 0 };
  const rayo = new Raycaster(), pt = new Vector2();
  const cual = (nx, ny) => { rayo.setFromCamera(pt.set(nx, -ny), camara); let m = null, md = 9; const z = 0.1, r = rayo.ray, t = (z - r.origin.z) / r.direction.z, x = r.origin.x + r.direction.x * t; for (const h of hojas) { const q = Math.abs(h.raiz.position.x - x); if (h.raiz.visible && q < md) { md = q; m = h; } } return md < W * 0.62 ? (camara.aspect > 1.5 || Math.abs(x) > W * 0.52 ? m.i : meta.elegido) : -1; };
  const enlazar = (v) => { if (v.mapa) v.mapa.current = cual; };
  enlazar(ini);

  function encuadre() {
    const as = camara.aspect, tan = Math.tan((camara.fov * Math.PI) / 360), todas = as > 1.5, alto = todas ? 2.62 : 2.5, d0 = todas ? Math.max(alto / (2 * tan), (PASO * N + 0.34) / (2 * tan * as)) : alto / (2 * tan);
    const k = suave(dentro.x), d = d0 + 0.3 - k * (d0 * 0.72), cx = todas ? hojas[meta.elegido].x * k + tira : 0, az = ox.x * (todas ? 0.1 : 0.2) , el = 0.075 + oy.x * 0.05 * (1 - k);
    const ty = 1.17 + k * 0.12;
    camara.position.set(cx + Math.sin(az) * d * Math.cos(el), ty + Math.sin(el) * d, Math.cos(az) * d * Math.cos(el));
    camara.lookAt(cx, ty, 0);
  }
  function poner() {
    let mx = null; const todas = camara.aspect > 1.5, centro = foco.x + tira;
    for (const h of hojas) {
      const s = h.sale.x, a = h.abre.x, g = (h.i % 2 ? -1 : 1) * GIRO;
      let brillo = 1;
      if (todas) { h.raiz.rotation.y = g * (1 - s); h.raiz.position.set(h.x, 0, s * 0.42); h.raiz.scale.z = 1; h.raiz.visible = true; }
      else { // carrusel: la del centro de frente y las de al lado plegadas, en penumbra y sin rótulo
        const q = (h.x - centro) / PASO, t = Math.min(1, Math.abs(q)), sg = Math.sign(q), an = PLIEGUE * suave(t);
        h.raiz.scale.z = 1 - 0.84 * t; h.raiz.rotation.y = sg * an; // sin fondo, para no asomar detrás de la abierta
        h.raiz.position.set(sg * (ALA * t + Math.max(0, Math.abs(q) - 1) * 0.7), 0, s * 0.25 - Math.sin(an) * (W / 2) * t);
        brillo = Math.max(0, 1 - 0.6 * t - Math.max(0, Math.abs(q) - 1) * 0.8); h.raiz.visible = brillo > 0.03;
        h.mTabla.color.setScalar(Math.max(0.05, 1 - t * 1.3)); h.mTabla.envMapIntensity = Math.max(0, 1 - t * 1.3);
      }
      if (todas) { h.mTabla.color.setScalar(1); h.mTabla.envMapIntensity = 1; }
      h.u.todo.value = brillo;
      h.puertas[0].rotation.y = -a * 1.92; h.puertas[1].rotation.y = a * 1.92;
      const l = Math.max(0, Math.min(1, a * 1.1)); h.u.mundo.value = 0.62 + 0.55 * l; h.u.fuego.value = 0.62 + 0.75 * l; h.mCielo.color.setScalar((0.62 + 0.42 * l) * brillo); h.mHalo.opacity = (0.35 + 0.65 * l) * brillo;
      if (h.i === meta.elegido) mx = h;
    }
    charco.position.x = mx.raiz.position.x; charco.position.z = 1.0; charco.material.opacity = 0.34 * Math.max(0, mx.abre.x);
    encuadre();
  }
  const fijar = () => { for (const h of hojas) { const s = h.i === meta.elegido ? 1 : 0; h.sale.x = h.abre.x = s; h.sale.v = h.abre.v = 0; } foco.x = hojas[meta.elegido].x; };

  return {
    escena, camara,
    actualizar(v) { meta = v; enlazar(v); if (quieto) fijar(); luz.shadow.needsUpdate = true; poner(); vista.repintar(); },
    puntero(x, y) { px = x; py = y; sobre = x || y ? cual(x, y) : -1; },
    arrastre(fase, dx, dy, dt, ancho) {
      const vis = 2.5 * camara.aspect;
      if (fase === "inicio") { cogida = true; sobre = -1; }
      else if (fase === "mueve") { if (camara.aspect <= 1.5) tira = Math.max(-1.1, Math.min(1.1, tira - (dx / (ancho || 300)) * vis)); else tira = Math.max(-0.35, Math.min(0.35, tira - (dx / (ancho || 300)) * 1.5)); px = Math.max(-1, Math.min(1, px + dx / 120)); }
      else { cogida = false; px = 0; const c = camara.aspect <= 1.5 ? 0.3 : 0.12; if (Math.abs(tira) > c) vista.alPasar(tira > 0 ? 1 : -1); }
    },
    paso(dt) {
      if (quieto) { poner(); return false; }
      const ahora = performance.now(); if (dt >= 0.05) dt = Math.max(dt, Math.min(0.2, (ahora - antes) / 1000)); antes = ahora; // equipos lentos: tiempo real
      let vivo = false;
      if (espera > 0) { espera -= dt; vivo = true; }
      for (const h of hojas) {
        const si = h.i === meta.elegido && espera <= 0;
        vivo = muelle(h.sale, si ? 1 : 0, dt, 46, 11.5) || vivo;
        vivo = muelle(h.abre, si ? (h.sale.x > 0.25 ? 1 : 0.06) : h.i === sobre ? 0.17 : 0, dt, si ? 30 : 42, si ? 8.4 : 11) || vivo;
      }
      if (!cogida) { if (Math.abs(tira) > 0.002) { const q = tira * (1 - Math.exp(-dt * 9)); tira -= q; vivo = true; } else tira = 0; } else vivo = true;
      vivo = muelle(foco, hojas[meta.elegido].x, dt, 52, 13) || vivo;
      const gira = vivo; if (gira) luz.shadow.needsUpdate = true;
      vivo = muelle(ox, px, dt, 34, 10) || vivo; vivo = muelle(oy, py, dt, 34, 10) || vivo;
      vivo = muelle(dentro, meta.entrar ? 1 : 0, dt, 40, 12) || vivo;
      poner();
      return vivo;
    },
  };
}
