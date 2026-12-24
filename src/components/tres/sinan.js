// v34 · Sinan (司南): la cuchara de magnetita sobre la placa de adivino (式盘) de bronce. Cielo redondo, tierra cuadrada.
// Anillos de dentro a fuera: ocho trigramas, 24 montañas, los cuatro niveles incrustados en oro y las 28 casas lunares.
// Ejes: y arriba, z hacia quien mira. Ángulo 0 = el mango señala al fondo (A1) y crece en el sentido del reloj.
// valores: { modo: "libre" | "fin", nivel: 0–3 | null, alLlegar }
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, RingGeometry,
  Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, lienzo, normales, respiro, textura } from "./relieve.js";

const KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","SimSun",serif';
const NIVELES = [["A1", "入门级", "#12905a"], ["A2", "基础级", "#e2590c"], ["B1", "进阶级", "#2a62c4"], ["B2", "高阶级", "#7d38bf"]];
const MONTES = "午丁未坤申庚酉辛戌乾亥壬子癸丑艮寅甲卯乙辰巽巳丙"; // desde el sur (arriba), como en las brújulas chinas
const CASAS = "角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸";
const TRIGRAMAS = [5, 0, 6, 3, 2, 4, 1, 7]; // 离坤兑乾坎艮震巽 desde el sur; bit a 1 = línea entera, de dentro a fuera
const RD = 2.1, LADO = 2.22, RG = 1.37, RT = 1.67; // radio del cielo, medio lado de la tierra, piedras y rótulos
const TAU = Math.PI * 2;
const MARGEN = 0.97 / 1.16; // el lienzo es un 16 % mayor que la caja (v34-dele-diagnostico.css)
const mez = (a, b, t) => a + (b - a) * t;
const lim = (x, a, b) => (x < a ? a : x > b ? b : x);
const vuelta = (a) => a - TAU * Math.round(a / TAU); // a (−π, π]

/* ---------- la cuchara: un sólido implícito, sin costura entre cazo y mango ---------- */
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const elipsoide = (x, y, z, a, b, c) => {
  const k0 = Math.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2), k1 = Math.sqrt((x / (a * a)) ** 2 + (y / (b * b)) ** 2 + (z / (c * c)) ** 2);
  return k1 < 1e-6 ? -b : (k0 * (k0 - 1)) / k1;
};
const MANGO = 0.94, LARGO = MANGO - 0.36; // acaba antes de las piedras: visto en perspectiva no tapa ningún rótulo
const ejeMango = (x) => { const s = Math.max(0, (x - 0.36) / LARGO); return 0.315 + 0.02 * s + 0.035 * s * s; };
const anchoMango = (x) => { const s = lim((x - 0.36) / LARGO, 0, 1); return 0.185 * (1 - s) ** 2.2 + 0.062 + 0.034 * suave((s - 0.62) / 0.38); };
const grosorMango = (x) => { const s = lim((x - 0.36) / LARGO, 0, 1); return 0.078 - 0.036 * s; };
function cuchara(x, y, z) {
  const cazo = smax(elipsoide(x, y - 0.42, z, 0.57, 0.42, 0.52), y - 0.385 - 0.02 * x, 0.045);
  const hueco = -elipsoide(x, y - 0.452, z, 0.5, 0.36, 0.452);
  if (0.34 - x > 0.15 + cazo) return smax(cazo, hueco, 0.055); // lejos del mango no hace falta calcularlo
  const w = anchoMango(x), h = grosorMango(x), u = Math.abs(z / w), v = Math.abs((y - ejeMango(x)) / h);
  let m = ((u ** 2.6 + v ** 2.6) ** (1 / 2.6) - 1) * Math.min(w, h);
  m = smax(m, x - MANGO + 0.35 * u * u * 0.1, 0.07);
  m = smax(m, 0.34 - x, 0.05);
  return smax(smin(cazo, m, 0.15), hueco, 0.055);
}
function mallaCuchara() { // «surface nets»: una malla regular que se ajusta después a la superficie exacta
  const c = 0.0225, x0 = -0.64, y0 = -0.03, z0 = -0.58, nx = Math.ceil((MANGO + 0.71) / c), ny = Math.ceil(0.56 / c), nz = Math.ceil(1.16 / c);
  const f = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  // por bloques de 4³: los que quedan lejos de la superficie se rellenan con el valor de su centro
  for (let K = 0; K < nz; K += 4) for (let J = 0; J < ny; J += 4) for (let I = 0; I < nx; I += 4) {
    const v = cuchara(x0 + (I + 1.5) * c, y0 + (J + 1.5) * c, z0 + (K + 1.5) * c), lejos = Math.abs(v) > c * 6;
    for (let k = K; k < Math.min(nz, K + 4); k++) for (let j = J; j < Math.min(ny, J + 4); j++) for (let i = I; i < Math.min(nx, I + 4); i++) f[id(i, j, k)] = lejos ? v : cuchara(x0 + i * c, y0 + j * c, z0 + k * c);
  }
  const celda = new Int32Array(f.length).fill(-1), pos = [], ix = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    const v = (a, b, d) => f[id(i + a, j + b, k + d)];
    const cruza = (a, b, d, e, g, h) => { const p = v(a, b, d), q = v(e, g, h); if (p < 0 !== q < 0) { const t = p / (p - q); sx += a + (e - a) * t; sy += b + (g - b) * t; sz += d + (h - d) * t; n++; } };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { cruza(0, a, b, 1, a, b); cruza(a, 0, b, a, 1, b); cruza(a, b, 0, a, b, 1); }
    if (!n) continue;
    celda[id(i, j, k)] = pos.length / 3;
    pos.push(x0 + (i + sx / n) * c, y0 + (j + sy / n) * c, z0 + (k + sz / n) * c);
  }
  const cara = (a, b, d, e, al) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (al) ix.push(a, b, d, a, d, e); else ix.push(a, d, b, a, e, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const p = f[id(i, j, k)] < 0;
    if (p !== f[id(i + 1, j, k)] < 0) cara(celda[id(i, j - 1, k - 1)], celda[id(i, j, k - 1)], celda[id(i, j, k)], celda[id(i, j - 1, k)], p);
    if (p !== f[id(i, j + 1, k)] < 0) cara(celda[id(i - 1, j, k - 1)], celda[id(i - 1, j, k)], celda[id(i, j, k)], celda[id(i, j, k - 1)], p);
    if (p !== f[id(i, j, k + 1)] < 0) cara(celda[id(i - 1, j - 1, k)], celda[id(i, j - 1, k)], celda[id(i, j, k)], celda[id(i - 1, j, k)], p);
  }
  const N = pos.length / 3, P = new Float32Array(pos), Q = new Float32Array(N * 3), U = new Float32Array(N * 2), C = new Float32Array(N * 3), e = 0.004;
  const g = [0, 0, 0, 0];
  const grad = (x, y, z) => { // cuatro muestras en tetraedro
    const p = cuchara(x + e, y - e, z - e), q = cuchara(x - e, y - e, z + e), r = cuchara(x - e, y + e, z - e), t = cuchara(x + e, y + e, z + e);
    const a = p - q - r + t, b = r + t - p - q, d = q + t - p - r, l = Math.sqrt(a * a + b * b + d * d) || 1; g[0] = a / l; g[1] = b / l; g[2] = d / l; g[3] = l / (4 * e);
  };
  for (let i = 0; i < N; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    grad(x, y, z); const d = lim(cuchara(x, y, z) / Math.max(0.3, g[3]), -c, c); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d;
    grad(x, y, z);
    P.set([x, y, z], i * 3); Q.set([g[0], g[1], g[2]], i * 3); U.set([x * 0.8 + 0.5, z * 0.8 + 0.5 + y * 0.6], i * 2);
    // vetas pardas de la magnetita y el borde del cazo, más gastado
    const veta = Math.pow(0.5 + 0.5 * Math.sin(x * 7 + z * 11 + Math.sin(x * 13 - y * 9) * 1.7 + Math.sin(z * 19) * 0.6), 5), roce = Math.max(0, 1 - Math.abs(y - 0.385) * 26) * 0.5;
    C.set([0.026 + veta * 0.04 + roce * 0.07, 0.026 + veta * 0.024 + roce * 0.06, 0.031 + veta * 0.016 + roce * 0.052], i * 3);
  }
  const G = new BufferGeometry();
  G.setAttribute("position", new BufferAttribute(P, 3)); G.setAttribute("normal", new BufferAttribute(Q, 3));
  G.setAttribute("uv", new BufferAttribute(U, 2)); G.setAttribute("color", new BufferAttribute(C, 3));
  G.setIndex(ix);
  return G;
}
// Hilo de oro embutido a lo largo del mango, con la punta en flecha: dice de un vistazo qué extremo señala
function hiloMango() {
  const N = 60, pos = [], ix = [];
  const alto = (x, z) => { let a = ejeMango(x) + 0.12, b = ejeMango(x); for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (cuchara(x, m, z) > 0) a = m; else b = m; } return b + 0.0022; };
  for (let i = 0; i <= N; i++) {
    const x = mez(0.63, MANGO - 0.035, i / N), punta = tramo(x, MANGO - 0.2, MANGO - 0.035);
    const w = punta > 0 ? 0.05 * (1 - punta) + 0.001 : 0.0105 * tramo(x, 0.63, 0.67);
    for (const s of [-1, 0, 1]) pos.push(x, alto(x, w * s), w * s);
    if (i < N) { const a = i * 3; for (const j of [0, 1]) ix.push(a + j, a + j + 1, a + j + 3, a + j + 1, a + j + 4, a + j + 3); }
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}

/* ---------- dibujo de la placa ---------- */
const nube = (x, a, b, e, g, m = 1) => { // voluta de nube Han
  x.save(); x.translate(a, b); x.rotate(g); x.scale(e * m, e);
  x.beginPath(); x.moveTo(-34, 7); x.bezierCurveTo(-22, 7, -20, -11, -8, -11); x.bezierCurveTo(5, -11, 5, 6, -4, 6); x.bezierCurveTo(-11, 6, -11, -3, -5, -3);
  x.moveTo(-8, -11); x.bezierCurveTo(10, -19, 18, 6, 34, 1); x.moveTo(12, -3); x.bezierCurveTo(16, -14, 29, -12, 26, -4); x.stroke(); x.restore();
};
/** Rótulos de los niveles: el mismo dibujo sirve para el oro incrustado y para la luz. */
function rotulos(x, U, c) {
  x.textAlign = "center"; x.textBaseline = "middle";
  NIVELES.forEach(([n, zh], i) => {
    const s = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], a = c + s[0] * RT * U, b = c + s[1] * (i % 2 ? 0 : i ? 1.705 : 1.71) * U, d = i % 2 ? 0.115 : 0.1;
    x.font = `800 ${0.33 * U}px Cinzel, Georgia, serif`; x.fillText(n, a, b - d * U);
    x.font = `700 ${0.21 * U}px ${KAI}`; x.fillText(zh, a, b + (i % 2 ? 0.2 : 0.142) * U);
  });
}
function dibujarCielo(S) {
  const U = S / (RD * 2), c = S / 2, oro = lienzo(S), hueco = lienzo(S), o = oro.getContext("2d"), h = hueco.getContext("2d");
  for (const x of [o, h]) { x.lineCap = x.lineJoin = "round"; x.fillStyle = x.strokeStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; }
  const circ = (x, r, g) => { x.lineWidth = g * U; x.beginPath(); x.arc(c, c, r * U, 0, TAU); x.stroke(); };
  const radio = (x, a, r0, r1, g) => { x.lineWidth = g * U; x.beginPath(); x.moveTo(c + Math.sin(a) * r0 * U, c - Math.cos(a) * r0 * U); x.lineTo(c + Math.sin(a) * r1 * U, c - Math.cos(a) * r1 * U); x.stroke(); };
  const letras = (x, txt, r, px, desfase = 0) => { x.font = `700 ${px * U}px ${KAI}`; [...txt].forEach((l, i) => { const a = ((i + desfase) / txt.length) * TAU; x.save(); x.translate(c + Math.sin(a) * r * U, c - Math.cos(a) * r * U); x.rotate(a); x.fillText(l, 0, 0); x.restore(); }); };
  rotulos(o, U, c);
  circ(o, 0.832, 0.012); circ(o, 1.285, 0.012);
  for (let i = 0; i < 4; i++) radio(o, (i + 0.5) * TAU / 4, 1.3, 1.93, 0.016); // lindes de los cuatro rumbos
  // trigramas
  TRIGRAMAS.forEach((t, i) => { h.save(); h.translate(c, c); h.rotate((i / 8) * TAU); h.lineCap = "butt"; h.lineWidth = 0.03 * U;
    for (let k = 0; k < 3; k++) { const y = -(0.885 + k * 0.047) * U, w = 0.1 * U; h.beginPath(); if ((t >> k) & 1) { h.moveTo(-w, y); h.lineTo(w, y); } else { h.moveTo(-w, y); h.lineTo(-w * 0.2, y); h.moveTo(w * 0.2, y); h.lineTo(w, y); } h.stroke(); }
    h.restore(); });
  letras(h, MONTES, 1.165, 0.142);
  for (let i = 0; i < 24; i++) radio(h, ((i + 0.5) / 24) * TAU, 1.08, 1.25, 0.008);
  letras(h, CASAS, 2.005, 0.095, 0.5);
  for (let i = 0; i < 28; i++) radio(h, (i / 28) * TAU, 1.95, 2.06, 0.007);
  for (let i = 0; i < 180; i++) radio(h, (i / 180) * TAU, i % 5 ? 1.915 : 1.885, 1.935, 0.007);
  // nubes a los lados de cada rótulo
  h.lineWidth = 3.2; const e = S / 1024;
  for (let i = 0; i < 4; i++) for (const m of [-1, 1]) for (const [d, r, k] of [[0.335, 1.5, 1], [0.41, 1.74, 1.25], [0.6, 1.62, 1.15], [0.235, 1.83, 0.62]]) {
    const a = (i * TAU) / 4 + m * d * (i % 2 && d < 0.3 ? 1.5 : 1.13); if (i % 2 && d === 0.335) continue; nube(h, c + Math.sin(a) * r * U, c - Math.cos(a) * r * U, k * e, a, m);
  }
  return { oro, hueco };
}
function dibujarTierra(S) { // esquinas: bandas y el lazo de nubes en cada una
  const U = S / (LADO * 2), oro = lienzo(S), hueco = lienzo(S), o = oro.getContext("2d"), h = hueco.getContext("2d");
  o.strokeStyle = h.strokeStyle = "#fff"; h.fillStyle = "#fff"; h.lineCap = "round";
  o.lineWidth = 0.022 * U; o.strokeRect(0.085 * U, 0.085 * U, S - 0.17 * U, S - 0.17 * U);
  h.lineWidth = 0.012 * U; h.strokeRect(0.14 * U, 0.14 * U, S - 0.28 * U, S - 0.28 * U);
  for (let i = 0; i < 4; i++) { h.save(); h.translate(S / 2, S / 2); h.rotate((i * TAU) / 4); h.translate(-S / 2, -S / 2); h.lineWidth = 3.4; const p = 0.37 * U;
    nube(h, p, p, 1.0, -Math.PI / 4); h.lineWidth = 3; h.beginPath(); h.arc(0.215 * U, 0.215 * U, 0.03 * U, 0, 7); h.fill(); nube(h, 0.66 * U, 0.225 * U, 0.5, 0); nube(h, 0.225 * U, 0.66 * U, 0.5, -Math.PI / 2, -1); h.restore(); }
  return { oro, hueco };
}
/** Bronce viejo: brillante donde roza la mano, verdín en lo hondo, oro embutido que ha perdido algún trocito. */
/** Como `ruido` de relieve.js (mismos valores), pero interpolando la rejilla una vez por fila: cuatro veces menos cuentas. */
function ruidoFilas(N, celdas, semilla, octavas) {
  const o = new Float32Array(N * N), sx = new Float32Array(N), x0 = new Int32Array(N);
  let amp = 0.5, total = 0, s = semilla * 7919 + 13;
  const az = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let k = 0; k < octavas; k++, amp /= 2) {
    const c = celdas << k, g = Float32Array.from({ length: c * c }, az), fila = new Float32Array(c + 1);
    for (let x = 0; x < N; x++) { const f = (x / N) * c, t = f - (x0[x] = Math.floor(f)); sx[x] = t * t * (3 - 2 * t); }
    for (let y = 0; y < N; y++) {
      const a = x0[y] * c, b = ((x0[y] + 1) % c) * c, q = y * N;
      for (let j = 0; j < c; j++) fila[j] = g[a + j] + (g[b + j] - g[a + j]) * sx[y];
      fila[c] = fila[0];
      for (let x = 0; x < N; x++) { const j = x0[x]; o[q + x] += amp * (fila[j] + (fila[j + 1] - fila[j]) * sx[x]); }
    }
    total += amp;
  }
  for (let i = 0; i < o.length; i++) o[i] /= total;
  return o;
}
let manchas = null; // el mismo ruido sirve para las dos placas
function bronce({ oro, hueco }, S, desvio, { cielo = false, limpio = 0 } = {}) {
  const NM = 512;
  manchas ||= [ruidoFilas(NM, 4, 11, 4), ruidoFilas(NM, 14, 16, 4)];
  const A = alfaDe(oro), B = alfaDe(hueco), hondo = desenfocar(B, S, S, 3, 1), Q = S >> 2, chico = lienzo(Q), [n1, n2] = manchas, esc = NM / S;
  chico.getContext("2d").drawImage(oro, 0, 0, Q, Q);
  const halo = desenfocar(alfaDe(chico), Q, Q, 4, 2); // cerco oscuro del oro, a un cuarto de resolución
  const c = new Uint8Array(S * S * 4), H = S >> 1, r = new Uint8Array(H * H * 4), alt = new Float32Array(S * S), m = S / 2, U = S / (RD * 2);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const rr = (x - m) * (x - m) + (y - m) * (y - m);
    if (cielo && rr > (m + 24) * (m + 24)) continue; // fuera del disco no se ve
    const i = y * S + x, k = i * 4, q = (((y * esc) | 0) * NM + ((x * esc + desvio) | 0)) % (NM * NM), v = n1[q], w = n2[q], g = (Math.imul(Math.imul(x + 57, 374761393) ^ Math.imul(y + 91, 668265263), 1274126177) >>> 15) & 255;
    let roce = limpio, fino = 0;
    if (cielo) { const d = Math.sqrt(rr) / U; roce = 1 - lim((d - 0.72) / 0.1, 0, 1); if (roce > 0) fino = roce * (0.5 + 0.5 * Math.sin(d * 640 + v * 9)) * 0.1; }
    const cerco = halo[(y >> 2) * Q + (x >> 2)], oroVivo = A[i] * (w + v * 0.4 > 0.36 || cielo ? 1 : 0.25), ver = lim((v * 0.75 + w * 0.5 - 0.6 + hondo[i] * 0.42) * 4.2 - cerco * 2.4, 0, 1) * (1 - roce * 0.93) * (1 - oroVivo), sombra = 1 - 0.62 * B[i] * (1 - 0.35 * ver), t = (0.66 + w * 0.42) * sombra * (1 - Math.min(0.42, cerco * 0.9)) * (0.93 + g / 1800);
    let R = mez(mez(122, 206, roce) * t, 34 + w * 44, ver * 0.86), G = mez(mez(90, 154, roce) * t, 78 + w * 58, ver * 0.86), Z = mez(mez(56, 88, roce) * t, 66 + w * 48, ver * 0.86);
    if (B[i] > 0.1) { const s = 1 - 0.55 * B[i]; R *= s; G *= s; Z *= s; }
    if (oroVivo > 0) { const s = 0.92 + w * 0.14; R = mez(R, 255 * s, oroVivo); G = mez(G, 200 * s, oroVivo); Z = mez(Z, 98 * s, oroVivo); }
    c[k] = Math.min(255, R); c[k + 1] = Math.min(255, G); c[k + 2] = Math.min(255, Z); c[k + 3] = 255;
    if (!((x | y) & 1)) { const k = ((y >> 1) * H + (x >> 1)) * 4; r[k + 1] = 255 * lim(mez(mez(0.42, 0.2, roce) + w * 0.12, 0.84, ver) * (1 - oroVivo) + oroVivo * (0.24 + w * 0.1), 0, 1); r[k + 2] = 255 * mez(mez(1, 0.18, ver), 0.62, oroVivo); r[k + 3] = 255; } // brillo y metal, a media resolución
    alt[i] = -hondo[i] * 4.2 + A[i] * 1.2 + ver * w * 1.1 + w * 0.5 + (g / 255) * 0.05 + fino;
  }
  const rug = textura(r, H, H);
  return { map: textura(c, S, S, { srgb: true, aniso: 8 }), roughnessMap: rug, metalnessMap: rug, normalMap: textura(normales(alt, S, S, 0.75), S, S, { aniso: 8 }), metalness: 1, roughness: 1 };
}
const deLienzo = (w, h, f) => { const c = lienzo(w, h); f(c.getContext("2d"), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
const plano = (g, r) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (2 * r) + 0.5, 0.5 - p.getZ(i) / (2 * r)); return g; };

export default async function crearSinan(vista, ini) {
  const quieto = vista.quieto;
  await Promise.all([document.fonts?.load?.("800 40px Cinzel")]).catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(19, 1.1, 1, 60), mundo = new Group();
  escena.add(mundo);
  escena.environmentIntensity = 0.62;
  const sol = new DirectionalLight("#ffe0b0", 3.4);
  sol.position.set(-4.4, 7.4, 3.2); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -3.2, near: 2, far: 16 });
  sol.shadow.radius = 5; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.018;
  const contra = new DirectionalLight("#86a8ff", 0.8); contra.position.set(5, 4, -6);
  const lumbre = new PointLight("#ffb14a", 0, 4.2, 1.6);
  escena.add(sol, contra, lumbre);
  const malla = (g, m, padre = mundo, da = true, recibe = true) => { const o = new Mesh(g, m); o.castShadow = da; o.receiveShadow = recibe; padre.add(o); return o; };

  /* --- mesa: solo la sombra --- */
  const suelo = malla(new PlaneGeometry(9, 9), new MeshBasicMaterial({ transparent: true, depthWrite: false, map: deLienzo(256, 256, (x) => { x.filter = "blur(13px)"; x.fillStyle = "rgba(8,0,2,.92)"; x.fillRect(66, 68, 128, 130); }) }), mundo, false, false);
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(0.06, -0.43, 0.08);

  /* --- la tierra: placa cuadrada, zócalo y patas --- */
  const mTierra = new MeshStandardMaterial(bronce(dibujarTierra(512), 512, 170));
  await respiro();
  const canto = (() => { const c = lienzo(512, 32), x = c.getContext("2d"); x.strokeStyle = "#fff"; x.lineWidth = 2.6; for (let a = 0; a < 512; a += 32) { x.beginPath(); [[2, 26], [2, 6], [26, 6], [26, 20], [12, 20], [12, 13], [18, 13]].forEach(([i, j], k) => x[k ? "lineTo" : "moveTo"](a + i, j)); x.stroke(); } return c; })();
  const cantoA = alfaDe(canto), cc = new Uint8Array(512 * 32 * 4), cn = desenfocar(cantoA, 512, 32, 1, 1).map((v) => v * -3.4);
  for (let i = 0; i < cantoA.length; i++) { const k = cantoA[i]; cc.set([mez(134, 46, k), mez(92, 78, k), mez(50, 60, k), 255], i * 4); }
  const mCanto = new MeshStandardMaterial({ map: textura(cc, 512, 32, { srgb: true }), normalMap: textura(normales(cn, 512, 32), 512, 32), metalness: 0.85, roughness: 0.42 });
  const mLiso = new MeshStandardMaterial({ color: "#6d4a28", metalness: 0.95, roughness: 0.4 });
  const gTierra = new RoundedBoxGeometry(LADO * 2, 0.2, LADO * 2, 3, 0.045); plano(gTierra, LADO);
  { // los cantos llevan la greca: u a lo largo, v en vertical
    const p = gTierra.attributes.position, n = gTierra.attributes.normal, u = gTierra.attributes.uv;
    for (const g of gTierra.groups) if (g.materialIndex !== 2) for (let i = g.start; i < g.start + g.count; i++) { const k = gTierra.index ? gTierra.index.getX(i) : i; u.setXY(k, (Math.abs(n.getX(k)) > 0.7 ? p.getZ(k) : p.getX(k)) / (LADO * 2) + 0.5, lim((p.getY(k) + 0.075) / 0.15, 0.01, 0.99)); }
  }
  malla(gTierra, [mCanto, mCanto, mTierra, mLiso, mCanto, mCanto]).position.y = -0.17;
  malla(new RoundedBoxGeometry(LADO * 1.93, 0.07, LADO * 1.93, 2, 0.03), mLiso, mundo, false).position.y = -0.295;
  const patas = []; for (const a of [-1, 1]) for (const b of [-1, 1]) patas.push(new LatheGeometry([[0.001, 0], [0.1, 0], [0.13, 0.03], [0.115, 0.07], [0.09, 0.09], [0.15, 0.14], [0.001, 0.15]].map((v) => new Vector2(...v)), 16).translate(a * 1.86, -0.43, b * 1.86));
  malla(mergeGeometries(patas), mLiso, mundo, false);

  /* --- el cielo: disco torneado con sus molduras --- */
  const dibujo = dibujarCielo(1024);
  await respiro();
  const mCielo = new MeshStandardMaterial(bronce(dibujo, 1024, 0, { cielo: true }));
  await respiro();
  const per = [[0, 0], [0.4, 0.002], [0.7, 0.008], [0.775, 0.012]];
  const cordon = (r, w, h) => { for (const [d, y] of [[-1.25, 0], [-1, 0.12], [-0.8, 0.6], [-0.35, 0.96], [0, 1], [0.35, 0.96], [0.8, 0.6], [1, 0.12], [1.25, 0]]) per.push([r + d * w, 0.014 + y * h]); };
  cordon(0.8, 0.018, 0.034); cordon(1.05, 0.012, 0.016); cordon(1.262, 0.012, 0.018); cordon(1.945, 0.01, 0.014);
  per.push([2.06, 0.014], [2.08, 0.014], [2.096, 0.004], [2.1, -0.015], [2.104, -0.04], [2.12, -0.075]);
  malla(plano(new LatheGeometry(per.reverse().map((v) => new Vector2(...v)), 88), RD), mCielo);

  // una piedra engastada por nivel: jade, cornalina, lapislázuli y amatista
  const mEngaste = new MeshStandardMaterial({ color: "#f0b84e", metalness: 1, roughness: 0.26 });
  const dirDe = (i) => [Math.sin((i * TAU) / 4), -Math.cos((i * TAU) / 4)];
  malla(mergeGeometries(NIVELES.map((_, i) => new TorusGeometry(0.062, 0.014, 8, 24).rotateX(Math.PI / 2).translate(dirDe(i)[0] * RG, 0.018, dirDe(i)[1] * RG))), mEngaste);
  const gGema = new SphereGeometry(0.056, 20, 12).scale(1, 0.62, 1);
  const gemas = NIVELES.map(([, , c], i) => { const m = new MeshPhysicalMaterial({ color: c, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, emissive: c, emissiveIntensity: 0.15 }); malla(gGema, m, mundo, false).position.set(dirDe(i)[0] * RG, 0.02, dirDe(i)[1] * RG); return m; });

  // luz de cada rumbo: el rótulo al rojo y un velo sobre su cuarto de anillo
  const tLuz = deLienzo(512, 512, (x, S) => {
    const U = S / (RD * 2), c = S / 2, g = x.createRadialGradient(c, c, 1.28 * U, c, c, 1.96 * U);
    g.addColorStop(0, "rgba(255,146,34,.54)"); g.addColorStop(0.55, "rgba(255,134,28,.33)"); g.addColorStop(1, "rgba(255,120,20,.12)");
    x.fillStyle = "#000"; x.fillRect(0, 0, S, S); x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.shadowColor = "rgba(255,150,40,.9)"; x.shadowBlur = 11; x.fillStyle = "#a5701c"; rotulos(x, U, c);
  });
  const velos = NIVELES.map((_, i) => {
    const g = new RingGeometry(1.292, 1.93, 40, 1, Math.PI / 2 - (i * TAU) / 4 - TAU / 8, TAU / 4).rotateX(-Math.PI / 2), m = new MeshBasicMaterial({ map: tLuz, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
    const o = malla(plano(g, RD), m, mundo, false, false); o.position.y = 0.019; o.visible = false; return o;
  });
  const onda = malla(new PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: deLienzo(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 60, 128, 128, 127); g.addColorStop(0, "#000"); g.addColorStop(0.72, "#7a3c08"); g.addColorStop(0.9, "#ffc76a"); g.addColorStop(1, "#000"); x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 127, 0, 7); x.fill(); }), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }), mundo, false, false);
  onda.position.y = 0.045; onda.visible = false;
  await respiro();

  /* --- la cuchara --- */
  const giro = new Group(), balancin = new Group(), CURVA = 0.72; // se mece sobre el centro de curvatura del cazo
  balancin.position.y = CURVA; giro.position.y = 0.002; mundo.add(giro); giro.add(balancin);
  const rr = ruidoFilas(256, 5, 21, 5), rb = new Uint8Array(256 * 256 * 4); for (let i = 0; i < rr.length; i++) rb.set([0, 255 * (0.62 + 0.38 * rr[i]), 255, 255], i * 4);
  const mIman = new MeshPhysicalMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.42, roughnessMap: textura(rb, 256, 256, { repetir: true }), clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 1.5 });
  malla(mallaCuchara(), mIman, balancin).position.y = -CURVA;
  malla(hiloMango(), new MeshStandardMaterial({ color: "#ffc858", metalness: 0.8, roughness: 0.32, side: 2, emissive: "#c07a14", emissiveIntensity: 0.55 }), balancin, false).position.y = -CURVA;
  const roce = malla(new PlaneGeometry(1.75, 1.6).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, depthWrite: false, map: deLienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, "rgba(14,5,0,.9)"); g.addColorStop(0.5, "rgba(14,5,0,.62)"); g.addColorStop(1, "rgba(14,5,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) }), giro, false, false);
  roce.position.y = 0.017;

  /* --- chispas del golpe --- */
  const NCH = 46, pCh = new Float32Array(NCH * 3), chispas = Array.from({ length: NCH }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
  const gCh = new BufferGeometry(); gCh.setAttribute("position", new BufferAttribute(pCh, 3));
  const nCh = new Points(gCh, new PointsMaterial({ size: 0.085, transparent: true, depthWrite: false, blending: AdditiveBlending, map: deLienzo(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(0.3, "rgba(255,196,90,.9)"); g.addColorStop(1, "rgba(255,130,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }) }));
  nCh.visible = false; nCh.frustumCulled = false; mundo.add(nCh);

  /* ---------- estado ---------- */
  const rumbo = (n) => (n == null ? -TAU / 8 : (n * TAU) / 4); // sin nivel, sobre la linde del final y el principio (B2 | A1)
  let modo = ini.modo, nivel = ini.nivel, a = rumbo(nivel), w = 0, meta = a, fase = 0, cogida = false, agarre = 0, golpe = 9, avisar = ini.alLlegar, cerca = 0, px = 0, py = 0, antes = performance.now(), wAntes = 0, primera = true;
  const incX = { x: 0, v: 0 }, incZ = { x: 0, v: 0 }, orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 }, noche = { x: modo === "fin" ? 1 : 0, v: 0 }, luz = NIVELES.map(() => ({ x: 0, v: 0 }));
  const C = 1.62; // freno del giro final

  // el dedo, sobre el plano del disco
  const caja = vista.canvas.closest(".tres"), rayo = new Raycaster(), tabla = new Plane(new Vector3(0, 1, 0), -0.3), en = new Vector3(), dedo = { x: 0, y: 0 };
  const seguir = (e) => { const b = vista.canvas.getBoundingClientRect(); dedo.x = ((e.clientX - b.left) / b.width) * 2 - 1; dedo.y = 1 - ((e.clientY - b.top) / b.height) * 2; };
  caja.addEventListener("pointerdown", seguir, true); caja.addEventListener("pointermove", seguir, true);
  const anguloDedo = () => { rayo.setFromCamera(new Vector2(dedo.x, dedo.y), camara); return rayo.ray.intersectPlane(tabla, en) && en.x * en.x + en.z * en.z > 0.02 ? Math.atan2(en.x, -en.z) + mundo.rotation.y : null; };

  const dir = new Vector3(), lat = new Vector3(), sub = new Vector3(), q = new Vector3();
  const puntos = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-0.42, -0.07]) puntos.push([x * (LADO + 0.03), y, z * (LADO + 0.03)]);
  const encuadre = () => {
    const e = 0.93 + alz.x, tan = Math.tan((camara.fov * Math.PI) / 360) * MARGEN, tx = tan * camara.aspect;
    dir.set(0, Math.sin(e), Math.cos(e)); lat.set(1, 0, 0); sub.crossVectors(dir, lat);
    let d = 0, c0 = 0; // dos pasadas: centrar en vertical y alejarse lo justo
    for (let r = 0; r < 3; r++) {
      let lo = 9, hi = -9; d = 0;
      for (const p of puntos) { q.set(p[0], p[1], p[2]); const h = q.dot(dir), vx = Math.abs(q.x), vy = q.dot(sub) - c0; d = Math.max(d, h + vx / tx, h + Math.abs(vy) / tan); }
      for (const p of puntos) { q.set(p[0], p[1], p[2]); const k = (q.dot(sub) - c0) / (d - q.dot(dir)); lo = Math.min(lo, k); hi = Math.max(hi, k); }
      c0 += ((lo + hi) / 2) * d;
    }
    q.copy(sub).multiplyScalar(c0); camara.position.copy(dir).multiplyScalar(d).add(q); camara.up.copy(sub); camara.lookAt(q);
    mundo.rotation.y = orb.x;
  };
  const poner = () => {
    escena.environmentIntensity = mez(0.62, 0.36, noche.x); sol.intensity = mez(3.4, 1.9, noche.x); // en el resultado baja la luz de la sala y manda el bronce encendido
    giro.rotation.y = Math.PI / 2 - a;
    balancin.rotation.set(incX.x, 0, incZ.x);
    luz.forEach((l, i) => { const v = Math.max(0, l.x); velos[i].material.opacity = Math.min(1, v); velos[i].material.color.setScalar(0.35 + v * 0.75); velos[i].visible = v > 0.01; gemas[i].emissiveIntensity = 0.15 + v * 0.8; });
    const i = luz.reduce((m, l, k) => (l.x > luz[m].x ? k : m), 0), [dx, dz] = dirDe(i);
    lumbre.position.set(dx * 1.5, 0.62, dz * 1.5); lumbre.intensity = Math.max(0, luz[i].x) ** 2 * 2.2;
  };
  const caer = () => { // el mango se clava
    golpe = 0; incZ.v += -1.5; incX.v += 0.5;
    const [dx, dz] = dirDe(nivel);
    for (const c of chispas) { const an = Math.random() * TAU, v = 0.5 + Math.random() * 1.5; Object.assign(c, { x: dx * RG, y: 0.08, z: dz * RG, vx: Math.cos(an) * v + dx * 0.5, vy: 1.1 + Math.random() * 1.9, vz: Math.sin(an) * v + dz * 0.5 }); }
  };
  const tocar = (f) => { if (modo === "fin" && fase) return; w += f; incZ.v += 1.1; incX.v += f * 0.12; };

  return {
    escena, camara,
    fuera() { caja.removeEventListener("pointerdown", seguir, true); caja.removeEventListener("pointermove", seguir, true); },
    redim() { encuadre(); },
    actualizar(v) {
      avisar = v.alLlegar;
      const cambia = v.modo !== modo;
      nivel = v.nivel; modo = v.modo; meta = rumbo(nivel);
      if (quieto || (primera && modo === "fin")) {
        a = meta; w = 0; fase = 0; noche.x = modo === "fin" ? 1 : 0;
        luz.forEach((l, i) => { l.x = i === nivel ? (modo === "fin" ? 1 : 0.55) : 0; });
        poner(); encuadre();
      } else if (primera) { // al llegar aún viene meciéndose
        if (modo === "libre") { a -= 0.9; w = 2.6; incZ.v = 0.8; }
      } else if (cambia && modo === "fin") { // tres vueltas y pico hasta el nivel
        a = vuelta(a); const falta = (((meta - a) % TAU) + TAU) % TAU + TAU * 3; meta = a + falta; fase = 1; w = falta * C; incZ.v += 1.4; golpe = 9;
      } else if (cambia) { fase = 0; if (modo === "libre") w += 2.4; }
      primera = false; antes = performance.now();
      vista.repintar();
    },
    puntero(x, y) { px = lim(x, -1, 1); py = lim(y, -1, 1); },
    arrastre(f, dx, dy, dt) {
      if (modo === "fin" && fase) return;
      if (f === "inicio") { cogida = true; px = py = 0; w = 0; const g = anguloDedo(); agarre = g == null ? 0 : a - g; incZ.v += 0.7; }
      else if (f === "mueve" && cogida) { const g = anguloDedo(); if (g == null) return; const d = vuelta(g + agarre - a); a += d; w = mez(w, lim((d / dt) * 1000, -26, 26), 0.35); agarre = vuelta(a - g); cerca = performance.now(); }
      else if (f === "fin") { cogida = false; if (performance.now() - cerca > 90) w = 0; }
    },
    pulsar() { if (!quieto) tocar((Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 3.5)); },
    tecla(k) { if (k !== "ArrowLeft" && k !== "ArrowRight") return false; tocar(k === "ArrowRight" ? 4 : -4); return true; },
    paso(dt) {
      if (quieto) { poner(); encuadre(); return false; }
      const t = performance.now(); // reloj real: en un móvil lento se saltan fotogramas, no se alarga la ceremonia
      if (dt >= 0.05) dt = Math.max(dt, Math.min(0.25, (t - antes) / 1000));
      antes = t;
      let vivo = false;
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      if (!cogida) for (let i = 0; i < n; i++) {
        let f;
        if (modo === "fin" && fase === 1) { f = -C * w; if (meta - a < 0.62) fase = 2; }
        else if (modo === "fin") f = 105 * vuelta(meta - a) - 7.5 * w;
        else f = 13 * Math.sin(meta - a) - 1.7 * w - Math.sign(w) * 0.1; // la aguja vuelve a su sitio
        w += f * h; a += w * h;
        if (fase === 2 && Math.abs(vuelta(meta - a)) < 0.03) { fase = 0; caer(); }
      }
      const reposo = Math.abs(vuelta(meta - a)) < 0.012;
      if (!cogida && !fase && reposo && Math.abs(w) < 0.045) { w = 0; a = meta; } else vivo = true;
      // el cazo cabecea con cada cambio de ritmo
      incX.v += lim(w - wAntes, -3, 3) * 0.055; wAntes = w;
      vivo = muelle(incZ, Math.min(0.05, Math.abs(w) * 0.003), dt, 95, 4.2) || vivo;
      vivo = muelle(incX, lim(w, -20, 20) * 0.0035, dt, 80, 4) || vivo;
      incZ.x = lim(incZ.x, -0.13, 0.13); incX.x = lim(incX.x, -0.13, 0.13);
      // al pasar por delante, cada rumbo se enciende un instante
      const pasa = Math.min(1, Math.abs(w) / 2.5) * (modo === "fin" ? 0.75 : 0.5), quietud = modo === "fin" ? (fase ? 0 : 1) : nivel == null ? 0 : 0.55 * (1 - Math.min(1, Math.abs(w) / 3));
      luz.forEach((l, i) => { const c = Math.max(0, Math.cos(a - (i * TAU) / 4)) ** 6; const m = Math.max(c * pasa, i === nivel ? quietud : 0); vivo = muelle(l, m, dt, m > l.x ? 150 : 45, m > l.x ? 21 : 13) || vivo; });
      if (golpe < 1.5) {
        if (golpe < 0.85 && golpe + dt >= 0.85) avisar?.(); // se deja ver el golpe antes de sacar el resultado
        golpe += dt; vivo = true;
        const g = tramo(golpe, 0, 0.75); onda.visible = g < 1; onda.scale.setScalar(mez(0.75, 2.05, 1 - (1 - g) ** 2)); onda.material.opacity = (1 - g) * 0.75;
        nCh.visible = golpe < 1.3; nCh.material.opacity = 1 - tramo(golpe, 0.55, 1.3);
        chispas.forEach((c, i) => { c.vy -= 5.6 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.y < 0.03) { c.y = 0.03; c.vy *= -0.3; c.vx *= 0.5; c.vz *= 0.5; } pCh.set([c.x, c.y, c.z], i * 3); });
        gCh.attributes.position.needsUpdate = true;
      } else { onda.visible = nCh.visible = false; }
      vivo = muelle(orb, px * 0.16, dt, 40, 10) || vivo;
      vivo = muelle(alz, py * -0.07, dt, 40, 10) || vivo;
      vivo = muelle(noche, modo === "fin" ? 1 : 0, dt, 14, 7.5) || vivo;
      poner(); encuadre();
      return vivo;
    },
  };
}
