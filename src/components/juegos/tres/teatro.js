// v34 · Teatrillo de ópera china: caja lacada con tejadillo vidriado, telón de seda que se recoge en pliegues, candilejas y dos máscaras que dialogan.
// valores: { modo }. Se abre al presentarse; pulsar() lo cierra y lo vuelve a abrir.
import { BufferGeometry, CanvasTexture, CatmullRomCurve3, Float32BufferAttribute, Group, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import {
  KAI, TAU, azar, borla, brote, cargarFuentes, cuerda, encuadrar, extruir, greca, halo, letrero, luzPrincipal, malla, mano, matLaca, matPbr, mezcla, nube, oro, oroVivo, pbr, pon, relieveDe, rincones, seda, sueloSombra, texHalo, tope, torno, uvCaja, voluta,
} from "./utiles-demo.js";

const V = (x, y, z) => new Vector3(x, y, z);
const caja = (w, h, g, x, y, z, r = 0.02) => uvCaja(pon(new RoundedBoxGeometry(w, h, g, 2, r), [x, y, z]), 0.7);
const Y0 = 0.46, Y1 = 2.2, BX = 1.08; // tablas, dintel y media boca

/** Panel de laca con relieve de oro dibujado en 2D. */
function panel(w, h, dibuja, { alto = 5, bisel = 3, fondo = [120, 8, 24] } = {}) {
  const c = lienzo(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.strokeStyle = x.fillStyle = "#fff"; dibuja(x, w, h);
  const T = relieveDe(c, bisel, alto), rin = rincones(T.al, w, h, 5, 0.26), r = ruido(w, h, 5, 4, 4);
  return oroVivo(matPbr(pbr(w, h, (o, i) => { const g = T.a[i], s = (1 - 0.65 * rin[i]) * (0.8 + 0.4 * r[i]); o.r = mezcla(fondo[0] * s, 255, g); o.g = mezcla(fondo[1] * s, 204, g); o.b = mezcla(fondo[2] * s, 108, g); o.ru = 0.26 + 0.1 * r[i]; o.me = g; o.al = T.al[i]; }), { clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.1 }), 0.08);
}

/** Faldón de tejas vidriadas: curva cóncava, aleros que se levantan en las esquinas. */
const RX = 1.5, tejado = (u, v, frente = 1) => {
  const e = Math.abs(u) ** 3.2 * (1 - v) ** 1.6;
  return [u * mezcla(RX + 0.1 * e, 1.06, v ** 0.8), Y1 + 0.24 + 0.6 * v ** 1.45 + 0.3 * e, frente * mezcla(0.86 + 0.08 * e, 0.0, v ** 0.9)];
};
function tejas(frente) {
  const N = 27, nu = N * (frente > 0 ? 6 : 1), nv = frente > 0 ? 17 : 6, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = (i / nu) * 2 - 1, v = j / nv, p = tejado(u, v, frente), c = Math.cos(((i / nu) * N + 0.5) * TAU), fila = ((v * 13) % 1) * 0.012;
    pos.push(p[0], p[1] + 0.042 * Math.sqrt(Math.max(0, c)) - fila, p[2] + frente * 0.012 * Math.max(0, c)); uv.push((i / nu) * 6, v * 2);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; frente > 0 ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---- máscaras -------------------------------------------------------------
const CA = 0.57, MW = 0.34, MH = 0.44;
function pintarMascara(S, roja) {
  const c = lienzo(S), x = c.getContext("2d"), e = S / 200; // caja −100…100
  const base = roja ? "#c30f1f" : "#f6ecd9", K = "#120b0d", ORO = "#e9b44a", B = "#fbf3e2", A = roja ? "#7c0614" : "#1746a0", A2 = roja ? "#f08a2a" : "#3f8fe0";
  x.setTransform(e, 0, 0, e, S / 2, S / 2); x.fillStyle = base; x.fillRect(-100, -100, 200, 200);
  const f = (col, d, borde) => { const p = new Path2D(d); for (const m of [1, -1]) { x.save(); x.scale(m, 1); x.fillStyle = col; x.fill(p); if (borde) { x.strokeStyle = borde; x.lineWidth = 1.8; x.stroke(p); } x.restore(); } };
  const l = (col, w, d) => { const p = new Path2D(d); for (const m of [1, -1]) { x.save(); x.scale(m, 1); x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.stroke(p); x.restore(); } };
  if (roja) {
    f(A, "M100,-100 L60,-100 C80,-60 84,0 74,50 C70,80 50,100 40,100 L100,100 Z");
    // cejas de fénix y cuencas
    f(K, "M7,-20 C14,-34 30,-42 46,-54 C60,-64 70,-80 78,-92 C82,-70 74,-48 58,-38 C40,-28 24,-26 14,-12 Z", ORO);
    f(B, "M10,-6 C22,-22 46,-28 72,-34 C66,-14 50,4 30,6 C20,7 13,2 10,-6 Z", ORO);
    f(K, "M13,-4 C26,-16 46,-20 64,-26 C58,-10 44,2 30,3 C22,3 16,1 13,-4 Z");
    f(B, "M22,-4 C30,-11 42,-12 50,-14 C46,-5 36,0 29,-1 Z"); x.fillStyle = K; for (const m of [1, -1]) { x.beginPath(); x.arc(m * 36, -7, 4.6, 0, TAU); x.fill(); }
    // frente: llama de oro con luna
    f(ORO, "M0,-98 C10,-84 16,-70 8,-56 C6,-50 3,-46 0,-38 Z"); f(base, "M0,-84 C5,-76 8,-68 4,-60 C3,-56 1,-53 0,-50 Z"); f(ORO, "M0,-72 C3,-68 3,-64 0,-60 Z");
    l(ORO, 3, "M22,-70 C32,-74 36,-84 30,-92"); l(ORO, 3, "M20,-58 C38,-60 52,-74 52,-90");
    // mejillas: volutas
    l(ORO, 3.4, "M70,12 C52,4 38,14 42,26 C46,36 60,32 56,23 C54,19 49,20 50,24"); l(K, 3, "M78,2 C52,-6 28,10 32,34 C35,50 56,52 64,40");
    f(K, "M4,30 C8,20 18,18 22,26 C20,32 12,32 8,35 C5,38 2,36 0,36 L0,30 Z"); f(ORO, "M0,-34 C4,-20 5,0 4,20 L0,24 Z");
    f(K, "M0,51 C8,45 20,47 34,56 C24,67 12,70 0,69 Z", ORO); f("#ef3a3f", "M0,56 C8,52 16,53 26,57 C18,63 10,65 0,64 Z"); l(K, 2, "M0,58 C8,57 16,57 24,57"); f(ORO, "M0,76 C8,76 12,82 8,90 C5,94 2,96 0,98 Z");
  } else {
    f(A, "M100,-100 L0,-100 L0,-66 C16,-62 26,-74 40,-72 C62,-70 74,-50 76,-20 C78,10 90,30 100,34 Z", ORO);
    l(A2, 4, "M12,-78 C22,-78 26,-88 20,-93 C15,-96 11,-91 14,-87"); l(A2, 4, "M44,-84 C58,-82 72,-72 82,-52"); l(B, 2.6, "M50,-92 C66,-88 80,-78 90,-60");
    f(K, "M8,-22 C12,-40 34,-52 54,-50 C66,-48 70,-38 64,-34 C58,-42 44,-40 36,-34 C28,-28 18,-28 12,-14 Z", ORO);
    f(A2, "M8,-8 C14,-26 40,-30 68,-26 C74,-8 56,18 32,14 C18,12 10,4 8,-8 Z", K); f(K, "M12,-6 C20,-20 42,-22 62,-20 C62,-6 48,8 32,7 C22,6 14,2 12,-6 Z");
    f(B, "M21,-5 C28,-13 42,-14 52,-14 C48,-3 38,2 30,0 Z"); x.fillStyle = K; for (const m of [1, -1]) { x.beginPath(); x.arc(m * 37, -7, 4.8, 0, TAU); x.fill(); }
    f(ORO, "M0,-60 C7,-54 9,-44 5,-36 L0,-28 Z"); f("#c8102e", "M0,-54 C4,-50 5,-44 3,-40 L0,-36 Z");
    f(A, "M86,30 C64,14 40,22 36,40 C33,56 52,66 62,54 C68,44 56,36 51,44 C46,40 54,32 64,38 C78,46 70,70 50,76 C70,80 90,66 96,44 Z", ORO);
    l(A, 3, "M8,22 C16,14 26,18 26,28"); f(K, "M3,30 C7,22 15,22 18,28 C15,33 9,32 6,35 L0,35 L0,31 Z");
    f(K, "M0,51 C10,45 20,48 32,54 C24,64 12,68 0,67 Z"); f("#c8102e", "M0,54 C8,50 16,52 25,55 C18,61 10,63 0,62 Z"); f(A, "M0,78 C6,78 14,84 12,98 L0,100 Z", ORO); l(A2, 3, "M22,82 C32,80 40,84 46,76");
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function caraMascara() {
  const NR = 22, NA = 52, pos = [], uv = [], idx = [], gs = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2) - ((y - b) / sy) ** 2);
  const alt = (x, y, r) => 0.2 * Math.sqrt(Math.max(0, 1 - r * r * 0.96)) + 0.085 * gs(x, y, 0, -0.07, 0.036, 0.085) * (y > -0.12 ? 1 : 0.8) + 0.035 * gs(x, y, 0, 0.06, 0.03, 0.1) + 0.022 * (gs(x, y, 0.13, 0.12, 0.1, 0.03) + gs(x, y, -0.13, 0.12, 0.1, 0.03)) - 0.03 * (gs(x, y, 0.13, 0.04, 0.07, 0.03) + gs(x, y, -0.13, 0.04, 0.07, 0.03)) + 0.025 * (gs(x, y, 0.17, -0.08, 0.07, 0.07) + gs(x, y, -0.17, -0.08, 0.07, 0.07)) + 0.026 * gs(x, y, 0, -0.24, 0.09, 0.03) + 0.03 * gs(x, y, 0, -0.37, 0.07, 0.05);
  for (let i = 0; i <= NR + 2; i++) for (let j = 0; j <= NA; j++) {
    const a = (j / NA) * TAU, r = Math.min(1, i / NR), s = Math.sin(a), x = Math.cos(a) * r * MW * (1 - 0.13 * Math.max(0, -s) ** 2 * r), y = s * r * MH;
    pos.push(x * (i > NR ? 0.985 : 1), y * (i > NR ? 0.985 : 1), i > NR ? 0.04 - 0.05 * (i - NR) : alt(x, y, r)); uv.push(0.5 + x / (2 * MW), 0.5 + y / (2 * MH));
  }
  for (let i = 0; i < NR + 2; i++) for (let j = 0; j < NA; j++) { const p = i * (NA + 1) + j, q = p + NA + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export default async function crear(vista) {
  const quieto = vista.quieto, S = (vista.px || 400) > 500 ? 512 : 256;
  await cargarFuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 0.1, 40);
  luzPrincipal(escena, { pos: [-2.6, 4.6, 6], int: 1.7, r: 2.7 });
  escena.environmentIntensity = 0.8;
  const mesa = new Group(); escena.add(mesa);
  sueloSombra(mesa, { an: 4.6, fo: 3.2, op: 0.8, lado: 7 });
  const mOro = oroVivo(oro(256), 0.06), mLaca = matLaca(256, { tono: "#7c0a1b" }), mNoche = matLaca(256, { tono: "#2b0910" }), roja = [], noche = [], dor = [];

  // --- caja escénica ---
  roja.push(caja(2.72, 0.3, 1.3, 0, 0.27, -0.02), caja(2.5, 0.05, 0.5, 0, Y0 - 0.03, 0.3, 0.012));
  noche.push(caja(2.86, 0.13, 1.44, 0, 0.065, -0.02, 0.03), caja(0.1, 1.86, 0.62, -1.24, 1.36, -0.32), caja(0.1, 1.86, 0.62, 1.24, 1.36, -0.32), caja(2.5, 0.06, 0.95, 0, 2.27, -0.15), caja(2.56, 1.9, 0.05, 0, 1.36, -0.66));
  dor.push(caja(2.79, 0.035, 1.37, 0, 0.142, -0.02, 0.014), caja(2.79, 0.04, 1.37, 0, 0.42, -0.02, 0.016));
  for (const m of [-1, 1]) {
    roja.push(pon(torno([[0, Y0], [0.082, Y0], [0.078, 1.3], [0.074, Y1 + 0.1], [0, Y1 + 0.1]], 28), [m * 1.22, 0, 0.42]));
    dor.push(pon(torno([[0.02, 0.44], [0.12, 0.445], [0.125, 0.48], [0.1, 0.52], [0.112, 0.55], [0.09, 0.6], [0.08, 0.61]], 32), [m * 1.22, 0, 0.42]), pon(torno([[0.075, 1.9], [0.095, 1.92], [0.095, 1.945], [0.08, 1.96], [0.1, 2.02], [0.13, 2.05], [0.075, 2.06]], 32), [m * 1.22, 0, 0.42]));
    // anillos embutidos en el fuste
    for (const y of [0.98, 1.02, 1.5, 1.54]) dor.push(pon(new TorusGeometry(0.079, 0.009, 6, 30), [m * 1.22, y, 0.42], [Math.PI / 2, 0, 0]));
    // cartela calada
    const c = new Shape(); c.moveTo(0, 0); c.lineTo(0, -0.4); c.bezierCurveTo(0.09, -0.38, 0.05, -0.2, 0.15, -0.2); c.bezierCurveTo(0.27, -0.2, 0.2, -0.08, 0.34, -0.09); c.bezierCurveTo(0.44, -0.1, 0.46, -0.03, 0.46, 0); c.closePath();
    const g = extruir(c, 0.05, 0.014); if (m > 0) g.rotateY(Math.PI); dor.push(pon(g, [m * 1.15, 2.05, 0.42 + m * 0.025]), voluta(m * 1.03, 1.93, 0.45, 0.055, 0, 1.3, m, 0.009));
  }
  // dintel, frente de las tablas y cartel
  const cara = (w, h, y, z, mat) => { const o = malla(pon(new PlaneGeometry(w, h), [0, y, z]), mat, 2); mesa.add(o); };
  roja.push(caja(2.66, 0.3, 0.16, 0, Y1, 0.42), caja(2.5, 0.2, 0.86, 0, Y1 + 0.27, 0));
  dor.push(caja(2.7, 0.03, 0.2, 0, Y1 - 0.145, 0.42, 0.012), caja(2.76, 0.036, 0.24, 0, Y1 + 0.15, 0.42, 0.014));
  cara(2.6, 0.23, Y1, 0.503, panel(1024, 90, (x, w, h) => { x.lineWidth = 5; for (const [a, b] of [[14, 388], [636, 1010]]) { x.lineWidth = 4.5; greca(x, a, 22, b - a, h - 44, 9); } x.lineWidth = 3; x.strokeRect(5, 7, w - 10, h - 14); }));
  await respiro();
  cara(2.64, 0.23, 0.28, 0.632, panel(1024, 90, (x, w, h) => { x.lineWidth = 3.5; for (let i = 0; i < 5; i++) { const a = 12 + i * 201; x.strokeRect(a, 8, 196, h - 16); x.lineWidth = 4.5; nube(x, a + 98, h / 2 - 3, 30, 0, 1, 0); nube(x, a + 42, h / 2, 20, 0, -1, 0); nube(x, a + 154, h / 2, 20, 0, 1, 0); x.lineWidth = 3.5; } }));
  const cartel = panel(256, 100, (x, w, h) => { x.lineWidth = 6; x.strokeRect(7, 7, w - 14, h - 14); const f = x.fillText.bind(x); x.lineJoin = "round"; x.fillText = (...q) => { x.lineWidth = 2.5; x.strokeText(...q); f(...q); }; letrero(x, "对话", w / 2, h / 2, w * 0.7, h * 0.62); }, { fondo: [30, 6, 12], alto: 6 });
  noche.push(pon(new RoundedBoxGeometry(0.72, 0.31, 0.05, 3, 0.02), [0, Y1 + 0.03, 0.56], [0.12, 0, 0])); mesa.add(malla(pon(new PlaneGeometry(0.7, 0.28), [0, Y1 + 0.03, 0.587], [0.12, 0, 0]), cartel, 2));

  // --- tejado de vidriado jade con aristas de oro ---
  const n1 = ruido(256, 256, 6, 12, 4), mTeja = matPbr(pbr(256, 256, (o, i) => { const v = 0.62 + 0.7 * n1[i]; o.r = 13 * v; o.g = 96 * v; o.b = 62 * v; o.ru = 0.2 + 0.2 * n1[i]; }, { repetir: true }), { clearcoat: 0.9, clearcoatRoughness: 0.08, envMapIntensity: 1.05, side: 2 });
  mesa.add(malla([tejas(1), tejas(-1)], mTeja));
  const linea = (f, r, n = 40) => new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => V(...f(i / 21)))), n, r, 8);
  for (const m of [-1, 1]) {
    dor.push(linea((t) => { const p = tejado(m, 1 - t, 1); return [p[0], p[1] + 0.045, p[2]]; }, 0.032), linea((t) => { const p = tejado(m, 1 - t, -1); return [p[0], p[1] + 0.045, p[2]]; }, 0.032));
    const p = tejado(m, 0, 1); dor.push(voluta(p[0] - m * 0.012, p[1] + 0.128, p[2], 0.085, m > 0 ? -Math.PI / 2 : -Math.PI / 2, 1.2, m, 0.022, 0.3), voluta(m * 1.06, Y1 + 1.02, 0, 0.14, -Math.PI / 2, 1.35, -m, 0.036, 0.25));
    // hastial
    const q = [], N = 16, g = new BufferGeometry(); for (let i = 0; i <= N; i++) { const a = tejado(m, i / N, 1), b = tejado(m, i / N, -1); q.push(a[0] - m * 0.03, a[1], a[2], b[0] - m * 0.03, b[1], b[2]); }
    const id = []; for (let i = 0; i < N; i++) { const a = i * 2; m > 0 ? id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : id.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    g.setAttribute("position", new Float32BufferAttribute(q, 3)); g.setAttribute("uv", new Float32BufferAttribute(q.filter((_, i) => i % 3).map((v) => v), 2)); g.setIndex(id); g.computeVertexNormals(); roja.push(g);
  }
  dor.push(linea((t) => { const p = tejado(t * 2 - 1, 0, 1); return [p[0], p[1] - 0.02, p[2]]; }, 0.02, 80), caja(2.16, 0.1, 0.12, 0, Y1 + 0.88, 0, 0.03));
  // remates de las tejas (瓦当)
  for (let i = 0; i < 27; i++) { const u = ((i + 0.5) / 27) * 2 - 1, p = tejado(u, 0, 1); dor.push(pon(torno([[0, 0.014], [0.018, 0.012], [0.026, 0.02], [0.036, 0.016], [0.038, 0], [0, 0]], 14), [p[0], p[1] + 0.012, p[2] + 0.02], [Math.PI / 2, 0, 0])); }
  // perla del caballete
  dor.push(pon(torno([[0, 0.3], [0.02, 0.24], [0.06, 0.2], [0.1, 0.13], [0.07, 0.06], [0.05, 0.03], [0.1, 0], [0, 0]], 28), [0, Y1 + 0.92, 0]));
  // sofito y ménsulas bajo el alero
  noche.push(caja(2.7, 0.05, 1.1, 0, Y1 + 0.2, 0.05, 0.015)); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.33; dor.push(caja(0.05, 0.05, 0.2, x, Y1 + 0.205, 0.62, 0.012)); roja.push(caja(0.14, 0.036, 0.1, x, Y1 + 0.19, 0.57, 0.012)); }
  await respiro();

  // --- telón de fondo pintado ---
  { const w = 512, h = 400, c = lienzo(w, h), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#16254c"); g.addColorStop(0.55, "#7a3148"); g.addColorStop(1, "#e08a45"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const lu = x.createRadialGradient(w / 2, 150, 60, w / 2, 150, 170); lu.addColorStop(0, "rgba(255,226,160,.6)"); lu.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = lu; x.fillRect(0, 0, w, h); x.fillStyle = "#f3c56f"; x.beginPath(); x.arc(w / 2, 168, 60, 0, TAU); x.fill();
    [["#4b2a52", 250, 50, 3], ["#2f3a52", 290, 60, 8], ["#123a35", 335, 46, 5]].forEach(([col, y, am, s]) => { x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 4) x.lineTo(i, y - am * Math.abs(Math.sin(i * 0.011 * (1 + s * 0.09) + s)) - am * 0.5 * Math.abs(Math.sin(i * 0.027 + s * 2))); x.lineTo(w, h); x.fillStyle = col; x.fill(); x.strokeStyle = "rgba(240,190,100,.75)"; x.lineWidth = 2; x.stroke(); });
    x.strokeStyle = "rgba(255,222,160,.9)"; x.lineWidth = 3; nube(x, 90, 110, 44); nube(x, 420, 90, 40, 0, -1); nube(x, 60, 300, 36, 0, 1); nube(x, 440, 310, 38, 0, -1);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; cara(2.4, 1.86, 1.36, -0.63, new MeshStandardMaterial({ map: t, roughness: 0.95, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.22, envMapIntensity: 0.4 })); }

  // --- telón de boca ---
  const mTela = (() => {
    const w = S * 2, h = S * 2, c = lienzo(w, h), x = c.getContext("2d"), z = azar(8), k = w / 512; x.fillStyle = "#930a1b"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${z() > 0.5 ? "255,90,80" : "60,0,8"},.05)`; x.fillRect(z() * w, 0, 1 + z() * 2, h); }
    x.strokeStyle = "rgba(240,180,80,.62)"; x.lineWidth = 3 * k; for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) nube(x, (i + (j % 2) * 0.5 + 0.25) * 110 * k, (40 + j * 72) * k, 22 * k, 0, j % 2 ? -1 : 1, 0);
    x.fillStyle = "#e6b04a"; x.fillRect(0, h - 64 * k, w, 26 * k); x.fillRect(0, h - 74 * k, w, 4 * k); x.fillRect(w - 26 * k, 0, 14 * k, h); x.strokeStyle = "#8c0a1c"; x.lineWidth = 2.6 * k; greca(x, 4 * k, h - 60 * k, w - 8 * k, 18 * k, 20);
    for (let i = 0; i < w; i += 3 * k) { x.fillStyle = `rgb(${200 + z() * 50},${140 + z() * 40},${50 + z() * 30})`; x.fillRect(i, h - 36 * k, 2 * k, 36 * k); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    return new MeshPhysicalMaterial({ map: t, roughness: 0.5, sheen: 1, sheenColor: "#ff6a5a", sheenRoughness: 0.35, side: 2, envMapIntensity: 0.9 });
  })();
  const NU = 80, NH = 18, HT = Y1 - 0.1, HB = Y0 + 0.012, TZ = 0.29;
  const telas = [-1, 1].map((m) => {
    const g = new PlaneGeometry(1, 1, NU, NH), o = malla(g, mTela); o.frustumCulled = false; o.userData.m = m; mesa.add(o); return o;
  });
  const ap = { x: quieto ? 1 : 0, v: 0 }; let tt = 0;
  const colgar = () => {
    const a = tope(ap.x, -0.04, 1.06);
    for (const o of telas) {
      const p = o.geometry.attributes.position, m = o.userData.m;
      for (let j = 0, i = 0; j <= NH; j++) {
        const h = j / NH, d = h - 0.56, ata = 0.2 + (d < 0 ? 0.5 * Math.pow(-d / 0.56, 1.5) : 0.24 * Math.pow(d / 0.44, 0.7)); // cintura donde lo sujeta el alzapaño
        const w = mezcla(1.115, ata, suave(tope(a, 0, 1)) * 0.999) - ap.v * 0.05 * h * h, A = 0.03 + 0.036 * a * (0.6 + 0.4 * Math.min(1, Math.abs(d) * 3)), y = mezcla(HT, HB, h) + (1 - Math.min(1, a)) * 0;
        for (let q = 0; q <= NU; q++, i++) {
          const s = q / NU, f = s * 8.5 * TAU, c = Math.sin(f + 0.5 * Math.sin(h * 5 + s * 9)) + 0.32 * Math.sin(f * 0.5 + h * 3.1);
          p.setXYZ(i, m * (1.135 - w * s + Math.cos(f) * 0.012 * a), y + Math.sin(f) * 0.006 * h - (1 - s) * 0, TZ + A * c * (0.55 + 0.45 * h) + 0.012 * Math.sin(tt * 1.1 + s * 6 + h * 2) * h);
        }
      }
      p.needsUpdate = true; o.geometry.computeVertexNormals();
      if (m < 0) { const n = o.geometry.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i), n.getY(i), n.getZ(i)); }
    }
  };
  // el lado izquierdo se pliega al revés: se invierte el orden de los triángulos para que la luz le dé por el haz
  for (const o of telas) { const u = o.geometry.attributes.uv; if (o.userData.m > 0) { const ix = o.geometry.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } } u.needsUpdate = true; }
  // bambalina con caireles
  { const g = new PlaneGeometry(2.24, 0.36, 180, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), h = 0.5 - p.getY(i) / 0.36, on = Math.abs(Math.sin((x / 2.24 + 0.5) * Math.PI * 5)); p.setXYZ(i, x, 2.07 - h * (0.11 + 0.14 * on), 0.4 + (0.022 * Math.sin(x * 62)) * (0.3 + h)); } g.computeVertexNormals(); mesa.add(malla(g, mTela)); }
  const sed = []; for (let i = 0; i <= 5; i++) sed.push(pon(borla(0.2, 10), [(i / 5 - 0.5) * 2.2, 1.985, 0.43]));
  const mSeda = seda("#c98a1c", { sheenColor: "#ffe2a0" });
  const alza = [-1, 1].map((m) => { const g = new Group(); g.position.set(m * 1.03, 1.17, TZ); g.add(malla([pon(cuerda(new CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => V(Math.cos((i / 14) * TAU) * 0.135, Math.sin((i / 14) * TAU) * 0.02 , Math.sin((i / 14) * TAU) * 0.105)), true), 0.022, 14, 64), [0, 0, 0], [0, 0, m * 0.3]), pon(borla(0.34, 13), [-m * 0.05, -0.05, 0.11])], mSeda)); mesa.add(g); return g; });
  mesa.add(malla(sed, mSeda, 2));

  // --- candilejas ---
  const tH = texHalo(), llamas = [], luces = [];
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.31; dor.push(pon(torno([[0, 0.05], [0.05, 0.05], [0.062, 0.07], [0.055, 0.03], [0.03, 0.01], [0.045, 0], [0, 0]], 20), [x, Y0 - 0.01, 0.5])); llamas.push(pon(new SphereGeometry(0.034, 14, 10), [x, Y0 + 0.07, 0.5], [0, 0, 0], [1, 1.3, 1])); const l = halo(tH, "#ffb45a", 0.34, 0.5); l.position.set(x, Y0 + 0.075, 0.5); mesa.add(l); luces.push(l); }
  mesa.add(malla(llamas, new MeshBasicMaterial({ color: "#fff0c4" }), 0));
  const calor = new PointLight("#ffb765", 3, 4, 1.4); calor.position.set(0, 0.85, 0.62); const cenital = new PointLight("#ffd9a0", 1.6, 3, 1.5); cenital.position.set(0, 1.95, 0.1); mesa.add(calor, cenital);

  // --- actores: máscara, tocado con pompones, varilla ---
  const actores = [true, false].map((roj, i) => {
    const m = i ? 1 : -1, eje = new Group(); eje.position.set(m * 0.42, Y0, -0.16); mesa.add(eje);
    const cab = new Group(); cab.position.y = CA; cab.scale.setScalar(0.88); eje.add(cab);
    const t = pintarMascara(S * 2, roj); cab.add(malla(caraMascara(), new MeshPhysicalMaterial({ map: t, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 0.85, side: 2 })));
    const d = [pon(torno([[0, 0.5], [0.016, 0.5], [0.016, 0], [0, 0]], 12), [0, -CA / 0.88, -0.01]), pon(torno([[0, 0.06], [0.03, 0.05], [0.07, 0.03], [0.1, 0], [0, 0]], 24), [0, -CA / 0.88, -0.01]), new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 40 }, (_, j) => { const a = (j / 40) * TAU, s = Math.sin(a); return V(Math.cos(a) * MW * (1 - 0.13 * Math.max(0, -s) ** 2) * 1.01, s * MH * 1.01, 0.02); }), true), 100, 0.014, 7, true)];
    const f = new Shape(); f.moveTo(-0.33, -0.02); f.bezierCurveTo(-0.42, 0.14, -0.3, 0.2, -0.24, 0.13); f.bezierCurveTo(-0.22, 0.26, -0.1, 0.26, -0.08, 0.2); f.bezierCurveTo(-0.07, 0.3, -0.02, 0.32, 0, 0.38); f.bezierCurveTo(0.02, 0.32, 0.07, 0.3, 0.08, 0.2); f.bezierCurveTo(0.1, 0.26, 0.22, 0.26, 0.24, 0.13); f.bezierCurveTo(0.3, 0.2, 0.42, 0.14, 0.33, -0.02); f.bezierCurveTo(0.2, 0.12, -0.2, 0.12, -0.33, -0.02);
    d.push(pon(extruir(f, 0.06, 0.018), [0, 0.3, 0.06]), voluta(-0.27, 0.42, 0.125, 0.04, 0, 1.3, 1, 0.007), voluta(0.27, 0.42, 0.125, 0.04, Math.PI, 1.3, -1, 0.007));
    const pom = [], per = []; for (let j = 0; j < 9; j++) { const a = mezcla(Math.PI * 0.97, Math.PI * 0.03, j / 8), rr = 1 + 0.12 * Math.sin((j / 8) * Math.PI); pom.push(pon(new SphereGeometry(0.043, 14, 10), [Math.cos(a) * 0.37, 0.33 + Math.sin(a) * 0.3 * rr, 0.03])); per.push(pon(new SphereGeometry(0.02, 10, 8), [Math.cos(a) * 0.29, 0.335 + Math.sin(a) * 0.13, 0.13])); }
    per.push(pon(new SphereGeometry(0.036, 16, 12), [0, 0.5, 0.125])); d.push(...Array.from({ length: 8 }, (_, j) => { const a = mezcla(Math.PI * 0.91, Math.PI * 0.09, j / 7); return pon(new SphereGeometry(0.022, 10, 8), [Math.cos(a) * 0.38, 0.34 + Math.sin(a) * 0.35, 0.05]); }));
    const bor = [-1, 1].map((q) => pon(borla(0.3, 10), [q * 0.355, 0.12, 0.01]));
    cab.add(malla(d, mOro, 2), malla([...pom, ...bor], seda(roj ? "#d8182e" : "#1c57c0", { sheenColor: roj ? "#ffb09a" : "#a8d4ff", roughness: 0.8 }), 2), malla(per, new MeshPhysicalMaterial({ color: "#fff3e0", roughness: 0.2, clearcoat: 1, sheen: 0.4 }), 0));
    // bocadillo de papel
    const w = 0.33, h = 0.165, b = new Shape(), r = 0.1; b.moveTo(-w + r, -h); b.lineTo(-0.05, -h); b.lineTo(-m * 0.02 + 0.03 * -m, -h - 0.12); b.lineTo(0.06, -h); b.lineTo(w - r, -h); b.absarc(w - r, -h + r, r, -Math.PI / 2, 0); b.lineTo(w, h - r); b.absarc(w - r, h - r, r, 0, Math.PI / 2); b.lineTo(-w + r, h); b.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); b.lineTo(-w, -h + r); b.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    const g = extruir(b, 0.03, 0.008, { seg: 3 }), pp = g.attributes.position, uu = g.attributes.uv; for (let k = 0; k < pp.count; k++) uu.setXY(k, 0.5 + pp.getX(k) / 0.7, 0.5 + pp.getY(k) / 0.7);
    const c = lienzo(S * 2), x = c.getContext("2d"), e = (S * 2) / 0.7, gr = ruido(S * 2, S * 2, 7, 3 + i, 5), id = x.createImageData(S * 2, S * 2); for (let k = 0; k < gr.length; k++) { const v = (gr[k] - 0.5) * 30; id.data.set([250 + v, 238 + v, 212 + v, 255], k * 4); } x.putImageData(id, 0, 0);
    x.translate(S, S); x.strokeStyle = roj ? "#b3122a" : "#1746a0"; x.lineWidth = 0.009 * e; x.beginPath(); x.roundRect((-w + 0.026) * e, (-h + 0.026) * e, (2 * w - 0.052) * e, (2 * h - 0.052) * e, 0.078 * e); x.stroke(); x.fillStyle = "#3b1712";
    i ? letrero(x, "你好", 0, 0, 0.46 * e, 0.2 * e, KAI) : letrero(x, "¡Hola!", 0, 0, 0.5 * e, 0.17 * e, "'Plus Jakarta Sans', sans-serif", 800);
    const tb = new CanvasTexture(c); tb.colorSpace = SRGBColorSpace; tb.anisotropy = 4;
    const glo = malla(g, new MeshStandardMaterial({ map: tb, roughness: 0.9, emissive: "#ffffff", emissiveMap: tb, emissiveIntensity: 0.12 })); glo.position.set(m * 0.5, 1.7, 0.5); mesa.add(glo);
    return { eje, cab, glo, m, inc: { x: 0, v: 0 }, sal: quieto ? 1 : 0, bx: quieto ? 1 : 0 };
  });
  mesa.add(malla(roja, mLaca), malla(noche, mNoche), malla(dor, mOro, 2));
  colgar();
  const mn = mano({ topeY: 0.6, topeX: 0.12, ix: 0.24, iy: 0.06 });
  let t = 0, fase = 0, meta = quieto ? 1 : 0, cie = -1, turno = 0, tTurno = 0;
  mesa.rotation.y = -0.16;
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas: [[-1.62, 1.62, Y1 + 0.2, Y1 + 0.7, -0.9, 0.95], [-0.3, 0.3, 0, Y1 + 1.2, 0, 0.1], [-1.2, 1.2, 0, Y1 + 1.14, 0, 0], [-1.43, 1.43, 0, 0.5, -0.7, 0.7]], giros: [-0.36, -0.16, 0, 0.12], alza: 0.05, lleno: 0.93, fov: 24 }); },
    actualizar() {},
    puntero: mn.puntero, arrastre: mn.arrastre,
    pulsar() { vista.alPasar({ tipo: "telon" }); if (quieto) return; meta = 0; cie = 0; },
    paso(dt) {
      if (quieto) return false;
      t += dt; tt = t; mn.paso(dt);
      if (cie >= 0) { cie += dt; if (cie > 1.25) { cie = -1; meta = 1; fase = t; turno ^= 1; } }
      else if (!meta && t > 0.35) { meta = 1; fase = t; }
      muelle(ap, meta, dt, meta ? 13 : 24, meta ? 5.2 : 8.4);
      colgar();
      alza.forEach((g) => { g.scale.setScalar(brote(tramo(ap.x, 0.72, 1)) || 0.001); g.visible = ap.x > 0.72; });
      const ab = meta && t - fase > 0.7;
      if (ab && t > tTurno) { turno ^= 1; tTurno = t + 2.3; }
      actores.forEach((a, i) => {
        const habla = ab && turno === i, h = habla ? Math.sin(t * 9) * 0.035 * tramo(tTurno - t, 0.3, 1) : 0;
        muelle(a.inc, ab ? (habla ? 0.13 : -0.035) : 0, dt, 46, 7);
        a.eje.rotation.z = a.m * a.inc.x + Math.sin(t * 1.2 + i * 2) * 0.012; a.cab.rotation.y = -a.m * (0.2 + a.inc.x * 1.2); a.cab.rotation.x = h + (habla ? 0.05 : 0); a.cab.position.y = CA + Math.abs(h) * 0.3;
        a.sal = tope(a.sal + (ab && t - fase > 0.95 + i * 0.35 ? dt * 1.5 : -dt * 5), 0, 1);
        a.bx += ((habla ? 1.06 : 0.9) - a.bx) * Math.min(1, dt * 8);
        a.glo.scale.setScalar(Math.max(0.001, brote(a.sal) * a.bx)); a.glo.visible = a.sal > 0; a.glo.rotation.z = a.m * -0.04 + Math.sin(t * 1.4 + i) * 0.02; a.glo.position.y = 1.7 + Math.sin(t * 1.3 + i * 2) * 0.012;
      });
      const fl = 1 + 0.06 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 11.7 + 1); calor.intensity = 3 * fl; luces.forEach((l, i) => { l.material.opacity = 0.44 + 0.08 * Math.sin(t * 8 + i * 2.1); });
      mesa.rotation.y = -0.12 + mn.y.x + Math.sin(t * 0.4) * 0.05; mesa.rotation.x = mn.x.x;
      return true;
    },
    fuera() { tH.dispose(); },
  };
}
