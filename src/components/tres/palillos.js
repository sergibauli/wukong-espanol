// v34 · Tubo de palillos (签筒): cada palillo es una pregunta del examen. La punta lleva el color del nivel y debajo, la
// destreza escrita. Se agita con el dedo, el ratón o el teclado; al generar, se vuelca y un palillo sale hacia ti.
import {
  CanvasTexture, CatmullRomCurve3, Curve, DirectionalLight, DynamicDrawUsage, ExtrudeGeometry, Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry,
  Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, RepeatWrapping, Scene, ShadowMaterial,
  Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { ACENTOS } from "./medallon.js";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "./relieve.js";

export const NIVELES = ["A1", "A2", "B1", "B2"];
export const DESTREZAS = ["vocabulario", "gramatica", "uso", "comprension"];
const LETRA = { vocabulario: "词", gramatica: "法", uso: "用", comprension: "读" };
const KAI = 'STKaiti, KaiTi, "Kaiti SC", "AR PL UKai CN", "Noto Serif SC", "Songti SC", serif';

const R = 0.52, RI = 0.445, ALTO = 1.86, FONDO = 0.16; // cuerpo: radio exterior, interior, altura y suelo del hueco
const PA = 0.112, PG = 0.026, PL = 2.28; // palillo: ancho, grueso, largo
const MAX = 64;
const VUELO = 1.16; // segundos, de que se vuelca a que llega

const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const mezcla = (a, b, t) => a + (b - a) * t;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

/** Fibra de bambú: rayas largas y finas que apenas se desvían. 0–1 por píxel. */
function fibras(W, H, densidad, semilla) {
  const az = azar(semilla * 977 + 5), o = new Float32Array(W * H);
  const oct = [densidad, densidad * 2.7, densidad * 7].map((n) => Float32Array.from({ length: Math.ceil(n) + 3 }, az));
  const vagar = ruido(W, 64, 3, semilla + 9, 3);
  const pesos = [0.45, 0.33, 0.22];
  for (let y = 0; y < H; y++) {
    const fy = (y / H) * 63, y0 = fy | 0, ty = fy - y0;
    for (let x = 0; x < W; x++) {
      const d = mezcla(vagar[y0 * W + x], vagar[Math.min(63, y0 + 1) * W + x], ty) - 0.5;
      let v = 0;
      for (let k = 0; k < 3; k++) {
        const g = oct[k], u = ((x / W + d * 0.022) * 0.94 + 0.03) * (g.length - 2), i = u | 0, t = u - i;
        v += pesos[k] * mezcla(g[i], g[i + 1], t * t * (3 - 2 * t));
      }
      o[y * W + x] = v;
    }
  }
  return o;
}

/** Ruido blando para lienzos grandes: se calcula a 1/4 y se amplía (16 veces menos trabajo). */
function nubes(W, H, celdas, semilla, octavas) {
  const w = W >> 2, h = H >> 2, g = ruido(w, h, celdas, semilla, octavas), o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const fy = Math.min(h - 1.001, y / 4), y0 = fy | 0, ty = fy - y0, a = y0 * w, b = a + w;
    for (let x = 0; x < W; x++) {
      const fx = Math.min(w - 1.001, x / 4), i = fx | 0, t = fx - i, p = g[a + i] + (g[a + i + 1] - g[a + i]) * t, q = g[b + i] + (g[b + i + 1] - g[b + i]) * t;
      o[y * W + x] = p + (q - p) * ty;
    }
  }
  return o;
}

/** Hoja de bambú a buril: nervio y perfil afilado. */
function hoja(x, px, py, largo, giro, ancho = 0.13) {
  x.save();
  x.translate(px, py);
  x.rotate(giro);
  x.beginPath();
  x.moveTo(0, 0);
  x.bezierCurveTo(largo * 0.25, -largo * ancho, largo * 0.6, -largo * ancho * 0.9, largo, 0);
  x.bezierCurveTo(largo * 0.55, largo * ancho * 0.55, largo * 0.22, largo * ancho * 0.6, 0, 0);
  x.fill();
  x.restore();
}

/** Piel del tubo: bambú tostado con pátina, inscripción tallada y dorada, y bambúes incisos. Cubre medio perímetro (la otra mitad, en espejo). */
function pielTubo(S) {
  const W = S, H = S, u = H / ALTO, uw = W / (Math.PI * R); // píxeles por unidad en alto y ancho
  const fib = fibras(W, H, 70, 3), nube = nubes(W, H, 3, 8, 5), mota = nubes(W, H, 14, 31, 3);
  // --- dibujo dorado (inscripción) ---
  const co = lienzo(W, H), o = co.getContext("2d", { willReadFrequently: true });
  o.fillStyle = o.strokeStyle = "#fff";
  o.textAlign = "center";
  o.textBaseline = "middle";
  const aspecto = uw / u, fila = 0.248 * u, y0 = H * 0.568;
  o.save();
  o.translate(W / 2, 0);
  o.scale(aspecto, 1);
  o.font = `700 ${0.222 * u}px ${KAI}`;
  [..."金榜题名"].forEach((c, i) => { const y = y0 + (i - 1.5) * fila; o.fillText(c, 0, y); o.lineWidth = 0.006 * u; o.strokeText(c, 0, y); });
  // cartela con esquinas entrantes
  const mw = 0.185 * u, mh = 0.565 * u, e = 0.045 * u;
  for (const [g, k] of [[0, 0.011], [0.026 * u, 0.005]]) {
    const a = mw - g, b = mh - g;
    o.lineWidth = k * u;
    o.beginPath();
    o.moveTo(-a + e, y0 - b); o.lineTo(a - e, y0 - b); o.lineTo(a - e, y0 - b + e); o.lineTo(a, y0 - b + e); o.lineTo(a, y0 + b - e); o.lineTo(a - e, y0 + b - e); o.lineTo(a - e, y0 + b);
    o.lineTo(-a + e, y0 + b); o.lineTo(-a + e, y0 + b - e); o.lineTo(-a, y0 + b - e); o.lineTo(-a, y0 - b + e); o.lineTo(-a + e, y0 - b + e); o.closePath(); o.stroke();
  }
  o.restore();
  // --- incisión en tinta (bambúes a los lados) ---
  const ci = lienzo(W, H), n = ci.getContext("2d", { willReadFrequently: true });
  n.fillStyle = n.strokeStyle = "#fff";
  n.lineCap = "round";
  for (const m of [-1, 1]) {
    n.save();
    n.translate(W / 2 + m * 0.42 * uw, H * 0.79);
    n.scale(m * aspecto, 1);
    const q = u;
    for (const [dx, al, gr] of [[0, 0.95, 0.017], [0.085, 0.7, 0.011]]) {
      n.lineWidth = gr * q;
      const tr = 4;
      for (let i = 0; i < tr; i++) {
        const a = -(i / tr) * al * q, b = -((i + 0.93) / tr) * al * q, cur = (k) => dx * q + Math.sin(k * 1.4) * 0.05 * q;
        n.beginPath(); n.moveTo(cur(i / tr), a); n.lineTo(cur((i + 0.93) / tr), b); n.stroke();
      }
    }
    const hs = [[0.03, -0.95, 0.24, -0.5], [0.03, -0.95, 0.22, 0.15], [0.03, -0.95, 0.2, -2.3], [0.04, -0.7, 0.24, 0.35], [0.04, -0.7, 0.2, -0.3], [0.03, -0.7, 0.16, 2.7], [0.12, -0.7, 0.2, 0.75], [0.12, -0.68, 0.2, -0.75], [0.02, -0.45, 0.21, 0.5], [0.02, -0.45, 0.17, -0.2], [0.1, -0.35, 0.2, 0.2], [0.1, -0.35, 0.17, 0.95]];
    for (const [hx, hy, l, g] of hs) hoja(n, hx * q, hy * q, l * q, g, 0.14);
    n.restore();
  }
  // --- sello rojo bajo la cartela ---
  const cs = lienzo(W, H), z = cs.getContext("2d", { willReadFrequently: true });
  z.save();
  z.translate(W / 2 + 0.33 * uw, H * 0.845);
  z.scale(aspecto, 1);
  const l = 0.115 * u;
  z.fillStyle = "#fff";
  z.beginPath(); z.roundRect(-l / 2, -l / 2, l, l, l * 0.12); z.fill();
  z.globalCompositeOperation = "destination-out";
  z.font = `700 ${l * 0.8}px ${KAI}`; z.textAlign = "center"; z.textBaseline = "middle";
  z.fillText("悟", 0, l * 0.03);
  z.restore();

  const ao = alfaDe(co), ai = alfaDe(ci), as = alfaDe(cs);
  const dist = desenfocar(distancia(ao, W, H), W, H, 1, 1), halo = desenfocar(ao, W, H, S * 0.006, 2);
  const alt = new Float32Array(W * H), col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4);
  const claro = [222, 154, 72], medio = [172, 100, 38], oscuro = [92, 44, 16], oro = [255, 204, 104];
  const nudos = [0.262, 0.742].map((v) => (1 - v) * H);
  for (let y = 0; y < H; y++) {
    // la mano oscurece la boca y el pie; los nudos llevan su línea clara y su sombra
    const borde = Math.pow(Math.abs((y / H) * 2 - 1), 5) * 0.55;
    let nd = 1e9;
    for (const k of nudos) if (Math.abs(y - k) < Math.abs(nd)) nd = y - k;
    const q = nd / u, somNudo = 0.55 * Math.exp(-((q - 0.028) ** 2) / 0.00016) + 0.3 * Math.exp(-(q * q) / 0.006), luzNudo = 0.5 * Math.exp(-((q + 0.012) ** 2) / 0.00012);
    for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4, f = fib[i];
      const v = lim((f - 0.5) * 1.5 + (nube[i] - 0.5) * 1.5 + 0.56, 0, 1);
      const peca = suave((mota[i] - 0.7) / 0.12) * 0.42;
      const som = lim(borde + somNudo + peca, 0, 0.92);
      const g = ao[i], hun = Math.min(1, dist[i] / (S * 0.007));
      const vc = f * 0.16 + 0.92;
      for (let c = 0; c < 3; c++) {
        let p = mezcla(medio[c], claro[c], v) * vc;
        p = mezcla(p, oscuro[c], som);
        p = mezcla(p, 255, luzNudo * 0.35);
        p = mezcla(p, [48, 20, 8][c], ai[i] * 0.86);
        p = mezcla(p, [176, 18, 26][c], as[i] * 0.9);
        p *= 1 - 0.55 * halo[i] * (1 - g);
        col[j + c] = lim(mezcla(p, oro[c] * (0.72 + 0.28 * hun), g), 0, 255);
      }
      col[j + 3] = orm[j + 3] = orm[j] = 255;
      orm[j + 1] = 255 * lim(mezcla(0.4 + (1 - f) * 0.24 + ai[i] * 0.3, 0.25 + 0.1 * nube[i], g), 0, 1);
      orm[j + 2] = 175 * g; // algo de color propio: el oro en polvo no es un espejo
      alt[i] = f * S * 0.0026 - S * 0.005 * Math.sin((hun * Math.PI) / 2) * (g > 0.02 ? 1 : 0) - ai[i] * S * 0.003;
    }
  }
  const op = { repetir: true, aniso: 8 };
  return [textura(col, W, H, { ...op, srgb: true }), textura(orm, W, H, op), textura(normales(alt, W, H), W, H, op)].map((t) => { t.repeat.set(2, 1); t.offset.set(0.5, 0); return t; });
}

/** Greca de truenos (回纹) dorada sobre laca, en relieve. Una pieza que se repite. */
function greca(fondo) {
  const S = 192, c = lienzo(S), x = c.getContext("2d", { willReadFrequently: true });
  x.strokeStyle = "#fff";
  x.lineWidth = S * 0.062;
  x.lineJoin = "miter";
  const p = (...v) => { x.beginPath(); v.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a * S, b * S)); x.stroke(); };
  p([0, 0.82], [0.12, 0.82], [0.12, 0.2], [0.88, 0.2], [0.88, 0.82], [0.32, 0.82], [0.32, 0.4], [0.68, 0.4], [0.68, 0.62], [0.5, 0.62]);
  p([0.88, 0.82], [1, 0.82]);
  const a = alfaDe(c), s = desenfocar(a, S, S, 2, 2), alt = new Float32Array(S * S), col = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), r = ruido(S, S, 4, 5, 4);
  for (let i = 0; i < a.length; i++) {
    alt[i] = s[i] * 7;
    for (let k = 0; k < 3; k++) col[i * 4 + k] = mezcla(fondo[k] * (0.85 + 0.3 * r[i]), [255, 200, 96][k], a[i]);
    col[i * 4 + 3] = orm[i * 4 + 3] = orm[i * 4] = 255;
    orm[i * 4 + 1] = 255 * mezcla(0.24, 0.3 + 0.16 * r[i], a[i]);
    orm[i * 4 + 2] = 255 * a[i];
  }
  const op = { repetir: true };
  return [textura(col, S, S, { ...op, srgb: true }), textura(orm, S, S, op), textura(normales(alt, S, S), S, S, op)].map((t) => { t.repeat.set(26, 1); return t; });
}

/** Madera de palosanto para la peana. */
function madera(S) {
  const v = fibras(S, S, 24, 12), col = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const f = v[x * S + y], j = (y * S + x) * 4; // veta tumbada
    for (let c = 0; c < 3; c++) col[j + c] = mezcla([40, 12, 8][c], [122, 50, 28][c], f * f * 1.35);
    col[j + 3] = 255;
  }
  const t = textura(col, S, S, { srgb: true, repetir: true });
  t.repeat.set(2, 1);
  return t;
}

const seda = (rx, ry, incl, tinte = [196, 18, 34]) => {
  const n = 64, alt = new Float32Array(n * n), col = new Uint8Array(n * n * 4);
  for (let i = 0; i < alt.length; i++) {
    const h = Math.abs(Math.sin((((i % n) + incl * Math.floor(i / n)) / n) * Math.PI * 4));
    alt[i] = h * 5;
    for (let c = 0; c < 3; c++) col[i * 4 + c] = tinte[c] * (0.3 + 0.7 * h);
    col[i * 4 + 3] = 255;
  }
  const m = textura(col, n, n, { srgb: true, repetir: true }), nn = textura(normales(alt, n, n), n, n, { repetir: true });
  m.repeat.set(rx, ry); nn.repeat.set(rx, ry);
  return new MeshPhysicalMaterial({ map: m, normalMap: nn, roughness: 0.52, side: 2, sheen: 0.6, sheenRoughness: 0.4, sheenColor: "#ff6a5a" });
};

/** Madera clara del palillo pintada en un canvas: fibra, canto quemado y punta lacada. */
function pintarBambu(x, px, py, w, h, semilla) {
  const az = azar(semilla * 131 + 7);
  x.fillStyle = `rgb(${234 + az() * 10},${196 + az() * 12},${132 + az() * 14})`;
  x.fillRect(px, py, w, h);
  for (let i = 0; i < w * 0.9; i++) {
    x.fillStyle = az() < 0.6 ? `rgba(140,82,28,${0.04 + az() * 0.16})` : `rgba(255,240,200,${0.05 + az() * 0.2})`;
    const a = az() * h * 0.7;
    x.fillRect(px + az() * w, py + a, 0.7 + az() * 1.3, h * (0.2 + az() * 0.8));
  }
  const g = x.createLinearGradient(px, 0, px + w, 0);
  g.addColorStop(0, "rgba(96,46,12,.5)"); g.addColorStop(0.1, "rgba(96,46,12,0)"); g.addColorStop(0.9, "rgba(96,46,12,0)"); g.addColorStop(1, "rgba(96,46,12,.5)");
  x.fillStyle = g;
  x.fillRect(px, py, w, h);
}
function pintarPunta(x, px, py, w, h, color, semilla) {
  const az = azar(semilla * 57 + 3);
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px + w, py);
  // el borde del baño de laca nunca queda recto
  for (let i = 0; i <= 12; i++) x.lineTo(px + w - (w * i) / 12, py + h + (az() - 0.5) * h * 0.02 + Math.sin(i * 0.8 + semilla) * h * 0.012);
  x.fill();
  const g = x.createLinearGradient(px, 0, px + w, 0);
  g.addColorStop(0, "rgba(0,0,0,.32)"); g.addColorStop(0.3, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(0,0,0,.3)");
  x.fillStyle = g;
  x.fillRect(px, py, w, h * 0.985);
  x.fillStyle = "#f0c255";
  x.fillRect(px, py + h * 1.06, w, h * 0.045);
  x.fillRect(px, py + h * 1.14, w, h * 0.02);
}

/** Atlas de palillos: 8 × 2 celdas (4 niveles × 4 destrezas). Cada celda es la unidad de arriba del palillo. */
function atlas() {
  const S = 1024, cw = S / 8, ch = S / 2, c = lienzo(S), x = c.getContext("2d");
  const cr = lienzo(256), y = cr.getContext("2d");
  y.fillStyle = "rgb(255,118,0)";
  y.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) {
    const nivel = NIVELES[i >> 2], destreza = DESTREZAS[i & 3], px = (i % 8) * cw, py = (i >> 3) * ch;
    pintarBambu(x, px, py, cw, ch, i + 1);
    pintarPunta(x, px, py, cw, ch * 0.265, ACENTOS[nivel], i);
    x.save();
    x.translate(px + cw / 2, py);
    x.scale(cw / PA / ch, 1); // deshace el estirón de la celda
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = "#fff4d2";
    x.font = `800 ${ch * 0.062}px "Plus Jakarta Sans", sans-serif`;
    x.fillText(nivel, 0, ch * 0.215);
    x.fillStyle = "#4a0d10";
    x.font = `700 ${ch * 0.1}px ${KAI}`;
    x.fillText(LETRA[destreza], 0, ch * 0.385);
    x.restore();
    y.fillStyle = "rgb(255,46,0)";
    y.fillRect((i % 8) * 32, (i >> 3) * 128, 32, 128 * 0.265);
  }
  const t = new CanvasTexture(c), r = new CanvasTexture(cr);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return [t, r];
}

function formaPalillo(ancho, largo, grueso, fino = 5) {
  const s = new Shape(), a = ancho / 2, h = ancho * 0.52, p = ancho * 0.12;
  s.moveTo(-a * 0.86, 0);
  s.lineTo(a * 0.86, 0);
  s.lineTo(a, p);
  s.lineTo(a, largo - h);
  s.bezierCurveTo(a, largo - h * 0.35, a * 0.55, largo, 0, largo);
  s.bezierCurveTo(-a * 0.55, largo, -a, largo - h * 0.35, -a, largo - h);
  s.lineTo(-a, p);
  s.closePath();
  const b = grueso * 0.3, g = new ExtrudeGeometry(s, { depth: grueso - b * 2, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: fino > 5 ? 3 : 1, curveSegments: fino });
  g.translate(0, 0, -(grueso - b * 2) / 2);
  const q = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < q.count; i++) uv.setXY(i, lim(q.getX(i) / ancho + 0.5, 0.02, 0.98), q.getY(i) - (largo - 1));
  g.deleteAttribute("normal");
  g.computeVertexNormals();
  return g;
}

/** El palillo que sale: más ancho, con todo el examen escrito de arriba abajo. Las dos caras van escritas: al girar siempre se lee. */
const EA = 0.2, EL = 1.14;
function pintarElegido(x, W, H, { niveles, total, minutos, destrezas }) {
  x.setTransform(1, 0, 0, 1, 0, 0);
  const u = H / EL, F = W / 2, ax = F / EA / u, colores = niveles.map((n) => ACENTOS[n] || ACENTOS.A1), paso = niveles.length > 2 ? 0.082 : 0.108;
  const alto = (0.115 + niveles.length * paso) * u;
  pintarBambu(x, 0, 0, F, H, 77);
  pintarPunta(x, 0, 0, F, alto, colores[colores.length - 1], 4);
  colores.slice(0, -1).forEach((c, i) => { // varios niveles: la punta se reparte en franjas
    x.fillStyle = c;
    x.globalAlpha = 0.94;
    const de = i ? (0.08 + i * paso) * u : 0;
    x.fillRect(0, de, F, (0.08 + (i + 1) * paso) * u - de);
    x.globalAlpha = 1;
  });
  x.translate(F / 2, 0);
  x.scale(ax, 1);
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#fff6dc";
  x.font = `700 ${paso * 0.84 * u}px Cinzel, serif`;
  niveles.forEach((n, i) => x.fillText(n, 0, (0.088 + (i + (i ? 0.5 : 0.36)) * paso) * u));
  // preguntas
  const y = alto + 0.115 * u, t = String(total);
  x.fillStyle = "#8f0c21";
  x.font = `800 ${(t.length > 2 ? 0.085 : 0.118) * u}px Cinzel, serif`;
  x.fillText(t, 0, y);
  x.fillStyle = "#3b1408";
  x.font = `700 ${0.1 * u}px ${KAI}`;
  x.fillText("题", 0, y + 0.105 * u);
  // destrezas en sellos: una columna si caben, si no de dos en dos; minutos al pie
  const y0 = y + 0.175 * u, sitio = (EL - 0.145) * u - y0, c = destrezas.length, col = sitio / c >= 0.08 * u ? 1 : 2;
  const fila = Math.min((col === 1 ? 0.112 : 0.08) * u, sitio / Math.ceil(c / col)), l = fila * 0.9, y1 = y0 + (sitio - fila * Math.ceil(c / col)) / 2;
  destrezas.forEach((d, i) => {
    const solo = col === 1 || (i === c - 1 && i % 2 === 0), cx = solo ? 0 : (i % 2 ? 0.5 : -0.5) * fila, cy = y1 + (Math.floor(i / col) + 0.5) * fila;
    x.fillStyle = "#7d1020";
    x.beginPath(); x.roundRect(cx - l / 2, cy - l / 2, l, l, l * 0.14); x.fill();
    x.fillStyle = "#ffe9b8";
    x.font = `700 ${l * 0.78}px ${KAI}`;
    x.fillText(LETRA[d], cx, cy + l * 0.03);
  });
  x.fillStyle = "#3b1408";
  x.font = `800 ${0.054 * u}px "Plus Jakarta Sans", sans-serif`;
  x.fillText(`${minutos} min`, 0, (EL - 0.09) * u);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(x.canvas, 0, 0, F, H, F, 0, F, H);
}

/** Curva anudada: red de cordón en rombo que pasa por encima y por debajo de sí misma. */
class Nudo extends Curve {
  getPoint(t, o = new Vector3()) {
    const a = t * Math.PI * 2, x = Math.cos(3 * a + 0.35), y = Math.cos(4 * a), z = Math.cos(7 * a + 0.2 + Math.PI / 2);
    return o.set((x - y) * 0.088, (x + y) * 0.1, z * 0.021);
  }
}

function construirTubo(escenaS) {
  const g = new Group(), mats = {};
  const [tc, to, tn] = pielTubo(escenaS);
  // el dibujo cubre medio contorno; la mitad de atrás repite
  const mBambu = new MeshPhysicalMaterial({ map: tc, roughnessMap: to, metalnessMap: to, normalMap: tn, roughness: 1, metalness: 1, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.95 });
  mBambu.normalScale.set(0.9, 0.9);
  const perfil = [];
  const nudo = (y) => [0.262, 0.742].reduce((s, k) => { const d = y / ALTO - k; return s + 0.021 * Math.exp(-(d * d) / 0.00022) - 0.011 * Math.exp(-((d + 0.022) ** 2) / 0.0002); }, 0);
  for (let i = 0; i <= 60; i++) { const y = (i / 60) * ALTO; perfil.push(new Vector2(R * (1.0 + 0.035 * Math.pow(Math.abs(y / ALTO - 0.5) * 2, 2)) + nudo(y), y)); }
  // la costura del torno mira atrás: u = 0,5 queda de frente
  const cuerpo = new Mesh(new LatheGeometry(perfil, 80, Math.PI, Math.PI * 2), mBambu);
  const uv = cuerpo.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, cuerpo.geometry.attributes.position.getY(i) / ALTO);
  const rb = R * 1.035;
  // boca: corte del bambú y pared interior
  const mCorte = new MeshStandardMaterial({ color: "#d9a55c", roughness: 0.75, map: null }), mDentro = new MeshStandardMaterial({ color: "#4a2a12", roughness: 0.85, side: 2, envMapIntensity: 0.25 });
  const labio = new Mesh(new LatheGeometry([[rb, 0], [rb - 0.006, 0.016], [rb - 0.022, 0.024], [RI + 0.022, 0.024], [RI + 0.006, 0.014], [RI, -0.01]].map(([a, b]) => new Vector2(a, ALTO + b)), 72), mCorte);
  const dentro = new Mesh(new LatheGeometry([[RI, ALTO], [RI, ALTO * 0.6], [RI - 0.01, FONDO], [0, FONDO]].map((v) => new Vector2(...v)), 48), mDentro);
  // aros de laca con greca y filetes de oro
  const [lc, lo, ln] = greca([140, 10, 26]);
  const mLaca = new MeshPhysicalMaterial({ map: lc, roughnessMap: lo, metalnessMap: lo, normalMap: ln, roughness: 1, metalness: 1, clearcoat: 0.9, clearcoatRoughness: 0.08, envMapIntensity: 1.1 });
  const mOro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.27, envMapIntensity: 1.15 });
  const aro = (y, h) => {
    const r = rb + 0.004;
    const m = new Mesh(new LatheGeometry([[r - 0.01, 0], [r + 0.016, 0.006], [r + 0.021, 0.03], [r + 0.021, h - 0.03], [r + 0.016, h - 0.006], [r - 0.01, h]].map(([a, b]) => new Vector2(a, y + b)), 72, Math.PI), mLaca);
    const q = m.geometry.attributes.uv;
    for (let i = 0; i < q.count; i++) q.setY(i, (m.geometry.attributes.position.getY(i) - y) / h);
    g.add(m);
    for (const yy of [y, y + h]) { const t = new Mesh(new TorusGeometry(r + 0.012, 0.0125, 7, 72), mOro); t.rotation.x = Math.PI / 2; t.position.y = yy; g.add(t); }
  };
  aro(ALTO - 0.165, 0.13);
  aro(0.045, 0.15);
  // peana de palosanto
  const peana = new Mesh(new LatheGeometry([[0.001, -0.13], [0.6, -0.13], [0.632, -0.118], [0.64, -0.095], [0.628, -0.076], [0.592, -0.066], [0.576, -0.044], [0.6, -0.022], [0.608, 0.004], [0.596, 0.028], [0.56, 0.036], [0.2, 0.036]].map((v) => new Vector2(...v)), 96),
    new MeshPhysicalMaterial({ map: madera(128), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.22 }));
  g.add(cuerpo, labio, dentro, peana);
  // cordón de seda: tres vueltas al cuello
  const yc = ALTO - 0.33, rc = R * 1.012 + 0.02, mSeda = seda(110, 1, 1), pts = [];
  for (let i = 0; i <= 150; i++) { const a = (i / 150) * Math.PI * 6 + 0.75, v = (i / 150) * 3; pts.push(new Vector3(Math.sin(a) * rc, yc + (v - 1.5) * 0.043, Math.cos(a) * rc)); }
  g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 200, 0.023, 7), mSeda));
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o === cuerpo || o === peana; o.receiveShadow = true; } });

  // --- colgante: lazada, nudo, cuenta de jade y borla ---
  const giro = 0.75, col = new Group(), pend = new Group();
  col.rotation.y = giro;
  pend.position.set(0, yc - 0.02, rc + 0.03);
  col.add(pend);
  const mCord = seda(46, 1, 1), mFino = seda(10, 1, 1);
  const lazo = new Mesh(new TorusGeometry(0.05, 0.02, 8, 20), mFino);
  lazo.position.y = 0.01;
  lazo.scale.set(1.25, 0.8, 1);
  const hilo = (a, b, r = 0.013) => new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, a, 0.012), new Vector3(0.008, (a + b) / 2, 0.016), new Vector3(0, b, 0.012)]), 10, r, 7), mFino);
  const nudoM = new Mesh(new TubeGeometry(new Nudo(), 200, 0.0135, 6, true), mCord);
  nudoM.position.set(0, -0.27, 0.026);
  const jade = new Mesh(new SphereGeometry(0.047, 28, 20), new MeshPhysicalMaterial({ color: "#2f8f63", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, emissive: "#0b3d26", emissiveIntensity: 0.5 }));
  jade.scale.y = 0.86;
  jade.position.set(0, -0.535, 0.02);
  const tapa = (y, r) => { const t = new Mesh(new TorusGeometry(r, 0.0085, 8, 24), mOro); t.rotation.x = Math.PI / 2; t.position.set(0, y, 0.02); return t; };
  // borla: hilos marcados y bajo desigual
  const gB = new LatheGeometry([[0.001, 0], [0.034, -0.008], [0.046, -0.03], [0.04, -0.058], [0.034, -0.07], [0.046, -0.1], [0.058, -0.19], [0.066, -0.3], [0.07, -0.4], [0.05, -0.395], [0, -0.38]].map((v) => new Vector2(...v)).reverse(), 72);
  const pb = gB.attributes.position;
  for (let i = 0; i < pb.count; i++) {
    const yy = pb.getY(i), a = Math.atan2(pb.getZ(i), pb.getX(i)), k = tramo(-yy, 0.07, 0.4), f = 1 + 0.1 * k * Math.sin(a * 18) + 0.05 * k * Math.sin(a * 7 + 1);
    pb.setXYZ(i, pb.getX(i) * f, yy - k * k * 0.018 * Math.sin(a * 11), pb.getZ(i) * f);
  }
  gB.computeVertexNormals();
  const borla = new Mesh(gB, seda(9, 1, 0));
  const pBorla = new Group();
  pBorla.position.set(0, -0.6, 0.02);
  const cinta = new Mesh(new TorusGeometry(0.037, 0.011, 8, 28), mOro);
  cinta.rotation.x = Math.PI / 2; cinta.position.y = -0.064;
  pBorla.add(borla, cinta);
  pend.add(lazo, hilo(-0.02, -0.09), hilo(-0.44, -0.5), nudoM, jade, tapa(-0.498, 0.022), tapa(-0.573, 0.022), pBorla);
  pend.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.add(col);
  mats.pend = pend; mats.borla = pBorla;
  return { g, ...mats };
}

export default async function crearPalillos(vista) {
  const quieto = vista.quieto;
  await Promise.race([Promise.all([document.fonts?.load?.("700 60px Cinzel"), document.fonts?.load?.('800 40px "Plus Jakarta Sans"')]), new Promise((r) => setTimeout(r, 900))]).catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 0.1, 40);
  const luz = new DirectionalLight("#fff0d6", 2.9);
  luz.position.set(-2.1, 5.8, 3.3);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -2, right: 2, top: 2.6, bottom: -1.8, near: 1, far: 12 });
  luz.shadow.radius = 4;
  luz.shadow.bias = -0.0005;
  luz.shadow.normalBias = 0.018;
  const contra = new DirectionalLight("#ffb070", 1.7);
  contra.position.set(3.4, 2.4, -2.6);
  const vela = new PointLight("#ffcf8a", 2.4, 6, 1.8);
  vela.position.set(1.5, 0.8, 2.3);
  escena.add(luz, contra, vela);
  escena.environmentIntensity = 0.62;

  const suelo = new Mesh(new PlaneGeometry(2, 12), new ShadowMaterial({ opacity: 0.42 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.131;
  suelo.receiveShadow = true;
  // sombra de contacto: el pie toca la mesa
  const cc = lienzo(128), xc = cc.getContext("2d"), gc = xc.createRadialGradient(64, 64, 48, 64, 64, 64);
  gc.addColorStop(0, "rgba(0,0,0,.75)"); gc.addColorStop(0.45, "rgba(0,0,0,.38)"); gc.addColorStop(1, "rgba(0,0,0,0)");
  xc.fillStyle = gc; xc.fillRect(0, 0, 128, 128);
  const contacto = new Mesh(new PlaneGeometry(1.5, 1.5), new MeshStandardMaterial({ map: new CanvasTexture(cc), color: "#000", transparent: true, depthWrite: false, envMapIntensity: 0, roughness: 1 }));
  contacto.rotation.x = -Math.PI / 2;
  contacto.position.y = -0.1295;
  escena.add(suelo, contacto);

  await respiro();
  const eje = new Group(), { g: tubo, pend, borla } = construirTubo((vista.px || 400) > 300 ? 896 : 512);
  eje.position.y = -0.13; // se vuelca apoyado en el pie
  tubo.position.y = 0.13;
  eje.add(tubo);
  escena.add(eje);
  await respiro();

  // --- palillos ---
  const [ta, tr] = atlas();
  const gPal = formaPalillo(PA, PL, PG), celda = new InstancedBufferAttribute(new Float32Array(MAX * 2), 2).setUsage(DynamicDrawUsage);
  gPal.setAttribute("aCelda", celda);
  const mPal = new MeshPhysicalMaterial({ map: ta, roughnessMap: tr, roughness: 1, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.85 });
  // la celda se busca por píxel: por debajo de lo pintado sigue la madera lisa, y dentro del tubo todo se oscurece
  mPal.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aCelda;\nvarying vec2 vCelda;\nvarying vec2 vPal;\nvarying float vAltura;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\n vCelda = aCelda; vPal = uv; vAltura = (instanceMatrix * vec4(position, 1.0)).y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vCelda;\nvarying vec2 vPal;\nvarying float vAltura;")
      .replace("#include <map_fragment>", `float liso = step(1.5, vCelda.x); // sin rótulo: solo el borde de la celda, que no lleva letras
        vec2 uvPal = clamp(vec2(mix(vPal.x, 0.025 + vPal.x * 0.02, liso), vPal.y), 0.02, 0.985) * vec2(0.125, 0.5) + vCelda - vec2(2.0 * liso, 0.0);
        diffuseColor *= textureGrad(map, uvPal, dFdx(vPal) * vec2(0.125 - 0.12 * liso, 0.5), dFdy(vPal) * vec2(0.125 - 0.12 * liso, 0.5));
        diffuseColor.rgb *= mix(0.1, 1.0, smoothstep(${(ALTO - 0.5).toFixed(2)}, ${(ALTO + 0.12).toFixed(2)}, vAltura));`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * texture2D(roughnessMap, uvPal).g;");
  };
  const manojo = new InstancedMesh(gPal, mPal, MAX);
  manojo.instanceMatrix.setUsage(DynamicDrawUsage);
  manojo.frustumCulled = false;
  manojo.castShadow = manojo.receiveShadow = true;
  manojo.count = 0;
  tubo.add(manojo);

  // --- el elegido ---
  const cE = lienzo(512, 1024), xE = cE.getContext("2d"), tE = new CanvasTexture(cE);
  tE.colorSpace = SRGBColorSpace;
  tE.anisotropy = 8;
  const gE = formaPalillo(EA, EL, 0.034, 16), pE = gE.attributes.position, uE = gE.attributes.uv, nE = gE.attributes.normal;
  for (let i = 0; i < pE.count; i++) uE.setXY(i, nE.getZ(i) < -0.3 ? 1 - uE.getX(i) / 2 : uE.getX(i) / 2, pE.getY(i) / EL);
  gE.translate(0, -EL / 2, 0); // gira alrededor del centro
  const elegido = new Mesh(gE, new MeshPhysicalMaterial({ map: tE, color: 0xd2d2d2, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.4 }));
  elegido.visible = false;
  escena.add(elegido);

  // ------------------------------------------------ estado ---------------------------------------------------------------
  const az = Math.random, S = []; // palillos vivos: { nivel, destreza, x, z, y, vy, lx, lz, giro… }
  const T = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 }, y: { x: 0, v: 0 }, incl: { x: 0, v: 0 }, cab: { x: 0, v: 0 } };
  const P = { a: { x: 0, v: 0 }, b: { x: 0, v: 0 } };
  let metaX = 0, metaZ = 0, metaIncl = 0, cogido = false, sacudida = 0, vx0 = 0, vy0 = 0, primera = true, asomado = null, reloj = 0;
  let hunde = 0, mirX = 0, mirY = 0, vuelo = null, idVuelo = null, corto = false, bajo = false, caja = [300, 400, 0, 0, 300, 400], alLlegar = null, baja = 0, centro = [0, 0];
  const orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 };

  const BASE = -0.45, PUNTA = BASE + (1 - BASE) * 1.12; // cruzan el tubo: a la altura del rótulo van PUNTA veces más abiertos que en la boca
  function colocar() { // sitio de cada palillo: tres coronas al tresbolillo, abiertas en abanico
    const v = S.filter((s) => !s.fuera), n = v.length, hueco = RI - 0.055;
    const cor = n < 8 ? [n] : n < 16 ? [Math.ceil(n * 0.64), n - Math.ceil(n * 0.64)] : [Math.ceil(n * 0.46), Math.round(n * 0.33)];
    if (n >= 16) cor.push(n - cor[0] - cor[1]);
    let i = 0;
    cor.forEach((m, c) => {
      const R = hueco * (n < 8 ? 0.72 : 1 - c * 0.33);
      for (let j = 0; j < m; j++) {
        const s = v[i++], a = Math.PI / 2 + ((j + c * 0.5) / m) * Math.PI * 2; // el primero, justo delante
        s.mx = Math.cos(a) * R; s.mz = Math.sin(a) * R; s.cor = c;
      }
    });
    // solo se rotula el que se ve entero: ninguno más cercano le pasa por delante
    const orden = [...v].sort((p, q) => q.mz - p.mz);
    orden.forEach((s, k) => { s.rot0 = s.mz > -0.08 && orden.slice(0, k).every((o) => Math.abs(o.mx - s.mx) * PUNTA > PA + 0.012); });
  }
  function nuevo(nivel, destreza, cae, retraso) {
    const s = { nivel, destreza, mx: 0, mz: 0, x: 0, z: 0, vx: 0, vz: 0, y: cae ? 0.42 : 0, vy: 0, espera: retraso, alto: (az() - 0.5) * 0.16, piso: 0, giro: (az() - 0.5) * 0.3, k: 90 + az() * 90, fuera: false, e: cae ? 0 : 1, az: az() * 6.3, rot: 0 };
    S.push(s);
    return s;
  }
  function repartir(lista) { // lista: [{nivel, destreza, n}] → mete y saca los que hagan falta
    const quiero = new Map(lista.map((c) => [`${c.nivel}|${c.destreza}`, c.n]));
    let sale = 0, entra = 0;
    for (const s of [...S].reverse()) {
      if (s.fuera) continue;
      const k = `${s.nivel}|${s.destreza}`, q = quiero.get(k) || 0;
      if (q > 0) quiero.set(k, q - 1);
      else if (quieto) S.splice(S.indexOf(s), 1);
      else { s.fuera = true; s.espera = sale++ * 0.014; s.vy = 0; if (asomado === s) asomado = null; }
    }
    const faltan = [];
    for (const [k, n] of quiero) for (let i = 0; i < n; i++) faltan.push(k.split("|"));
    faltan.sort(() => az() - 0.5);
    for (const [a, b] of faltan) if (S.length < MAX) nuevo(a, b, !quieto, quieto ? 0 : (primera ? 0.25 : 0.08) + entra++ * (primera ? 0.022 : 0.018));
    // mezcla colores: que no queden los niveles en capas
    S.sort((p, q) => p.az - q.az);
    colocar();
    if (primera || quieto) for (const s of S) { s.x = s.mx; s.z = s.mz; }
    if (!primera && !quieto && (sale || entra)) { T.y.v += 0.35; T.incl.v += (az() - 0.5) * 1.4; }
    primera = false;
  }

  const M = new Matrix4(), q1 = new Quaternion(), q2 = new Quaternion(), dir = new Vector3(), arriba = new Vector3(0, 1, 0), pos = new Vector3(), esc = new Vector3();
  function matrizDe(s) {
    // apoya abajo, más junto, y se abre hacia la boca
    const hb = ALTO - FONDO, bx = s.x * BASE, bz = s.z * BASE;
    dir.set((s.x - bx) / hb, 1, (s.z - bz) / hb).normalize();
    q1.setFromUnitVectors(arriba, dir);
    q2.setFromAxisAngle(arriba, s.giro + s.rot + s.x * 0.4);
    pos.set(bx, FONDO + s.y + s.piso + s.alto * 0.5 + 0.1, bz);
    esc.setScalar(Math.max(0.0001, s.e));
    return M.compose(pos, q1.multiply(q2), esc);
  }
  function volcar() {
    let n = 0;
    for (const s of S) {
      if (s.espera > 0 && !s.fuera) continue;
      if (vuelo?.s === s && vuelo.fuera) continue;
      manojo.setMatrixAt(n, matrizDe(s));
      const c = NIVELES.indexOf(s.nivel) * 4 + DESTREZAS.indexOf(s.destreza);
      celda.setXY(n++, (c % 8) / 8 + (s.rot0 ? 0 : 2), // +2: sin rótulo
        c < 8 ? 0.5 : 0);
    }
    manojo.count = n;
    manojo.instanceMatrix.needsUpdate = celda.needsUpdate = true;
  }

  function agitar(f = 1) {
    if (quieto || vuelo) return;
    sacudida = Math.min(1.1, sacudida + 0.62 * f);
    elegirAsomado();
  }
  function elegirAsomado() {
    const c = S.filter((s) => !s.fuera && s.rot0 && s !== asomado);
    if (c.length) asomado = c[Math.floor(az() * c.length)];
  }

  function mover(dt) { // física del tubo y de los palillos; true mientras algo se mueva
    let vivo = false;
    reloj += dt;
    if (sacudida > 0) {
      sacudida = Math.max(0, sacudida - dt);
      const f = Math.min(1, sacudida / 0.5);
      metaX = Math.sin(reloj * 27) * 0.36 * f;
      T.y.v += Math.max(0, Math.sin(reloj * 27 + 1)) * 40 * f * dt;
      vivo = true;
    } else if (!cogido) metaX = vuelo ? (corto ? -0.32 : 0.06) : 0;
    vivo = muelle(T.x, metaX, dt, 210, cogido ? 22 : 11) || vivo;
    vivo = muelle(T.z, metaZ, dt, 160, 16) || vivo;
    vivo = muelle(T.y, 0, dt, 260, 15) || vivo;
    if (T.y.x > 0.08 && !cogido) { T.y.x = 0.08; T.y.v = Math.min(0, T.y.v); }
    if (T.y.x < 0) { T.y.x = 0; T.y.v = Math.abs(T.y.v) * 0.3; }
    vivo = muelle(T.incl, metaIncl - lim(T.x.v * 0.085, -0.4, 0.4), dt, 130, 12) || vivo;
    vivo = muelle(T.cab, vuelo ? 0.34 : 0, dt, 120, 14) || vivo;
    const ax = lim((T.x.v - vx0) / dt, -60, 60), ay = lim((T.y.v - vy0) / dt, -60, 60);
    vx0 = T.x.v; vy0 = T.y.v;
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n, brio = Math.abs(ax) + Math.abs(ay) * 0.5, borde = RI - 0.045;
    for (let i = S.length - 1; i >= 0; i--) {
      const s = S[i];
      if (s.espera > 0) { s.espera -= dt; vivo = true; if (!s.fuera) { s.x = s.mx; s.z = s.mz; } continue; }
      if (s.fuera) { // salta fuera girando y se deshace arriba
        s.vy = s.vy || 3.6; s.y += s.vy * dt; s.x += s.mx * dt * 2.2; s.rot += dt * 9;
        if (s.y > 0.15) s.e -= dt * 6;
        vivo = true;
        if (s.e <= 0) { S.splice(i, 1); colocar(); }
        continue;
      }
      if (s.e < 1) s.e = Math.min(1, s.e + dt * 9);
      const pisoMeta = asomado === s ? 0.14 : 0;
      s.piso += (pisoMeta - s.piso) * Math.min(1, dt * 9);
      if (Math.abs(pisoMeta - s.piso) > 0.002) vivo = true;
      for (let j = 0; j < n; j++) {
        const empuje = -ax * (0.075 + 0.04 * Math.sin(s.az * 3)) - T.incl.x * 7;
        s.vx += (-s.k * (s.x - s.mx) - 7 * s.vx + empuje * 9) * h;
        s.vz += (-s.k * (s.z - s.mz) - 7 * s.vz + Math.cos(s.az) * brio * 0.45 * Math.sin(reloj * 47 + s.az * 5)) * h;
        s.x += s.vx * h; s.z += s.vz * h;
        const r = Math.hypot(s.x, s.z);
        if (r > borde) { // choca con la boca
          const nx = s.x / r, nz = s.z / r, vn = s.vx * nx + s.vz * nz;
          s.x = nx * borde; s.z = nz * borde;
          if (vn > 0) { s.vx -= 1.5 * vn * nx; s.vz -= 1.5 * vn * nz; if (vn > 0.6 && s.y < 0.02) s.vy += vn * 0.28; }
        }
        s.vy -= 11 * h;
        s.y += s.vy * h;
        if (s.y > 0.08 && s.vy > 0) s.vy = 0; // el salto no pasa del marco
        if (s.y <= 0) { s.y = 0; s.vy = s.vy < -0.5 ? -s.vy * 0.32 : 0; }
      }
      if (brio > 14 && s.y < 0.01) s.vy += az() * Math.min(1.7, brio * 0.022);
      if (Math.abs(s.vx) + Math.abs(s.vz) > 0.012 || s.y > 0 || Math.hypot(s.x - s.mx, s.z - s.mz) > 0.16) vivo = true;
    }
    // la borla llega siempre un poco tarde
    vivo = muelle(P.a, lim(-T.incl.x - ax * 0.012, -0.7, 0.7), dt, 60, 4.2) || vivo;
    vivo = muelle(P.b, lim(P.a.x - P.a.v * 0.05, -0.9, 0.9), dt, 90, 6) || vivo;
    return vivo;
  }

  // ------------------------------------------------ vuelo ----------------------------------------------------------------
  const p0 = new Vector3(), qA = new Quaternion(), e0 = new Vector3(), p1 = new Vector3(), p2 = new Vector3(), qF = new Quaternion(), giroZ = new Quaternion(), ejeZ = new Vector3(0, 0, 1), vv = new Vector3();
  function llegada() { // en el centro de la pantalla, entero
    const [bw, bh, ox, oy, W, H] = caja, tan = Math.tan((camara.fov * Math.PI) / 360);
    const px = Math.min(W * 0.36, (H - 100) * (EA / EL), 180), d = (EA * bh) / (2 * tan * px), porPx = (2 * d * tan) / bh;
    camara.updateMatrixWorld();
    p2.set((centro[0] - ox - bw / 2) * porPx, -(centro[1] - oy - bh / 2) * porPx, -d).applyMatrix4(camara.matrixWorld);
    qF.setFromAxisAngle(ejeZ, -0.045).premultiply(camara.quaternion);
  }
  function despegar(v) {
    pintarElegido(xE, cE.width, cE.height, v);
    tE.needsUpdate = true;
    if (!asomado || asomado.fuera) elegirAsomado();
    vuelo = { t0: performance.now(), s: asomado, fuera: false, hecho: false };
    metaIncl = -0.36;
    sacudida = 0;
    // centro de la zona de trabajo, en píxeles del lienzo; el halo (CSS) se pone en el mismo punto
    const c = vista.canvas.getBoundingClientRect(), z = vista.canvas.closest(".de34-gen") || vista.canvas, g = z.getBoundingClientRect();
    centro = [Math.min(g.left + g.width / 2 - c.left, c.width - 90), c.height * 0.5 - 26];
    const o = z.querySelector?.(".de34-velo")?.getBoundingClientRect() || { left: 0, top: 0 };
    vuelo.zona = z;
    z.style?.setProperty("--listo", "0");
    z.style?.setProperty("--hx", `${Math.round(c.left + centro[0] - o.left)}px`);
    z.style?.setProperty("--hl", `${Math.round((Math.min(c.width * 0.36, (c.height - 100) * (EA / EL), 180) * EL) / EA / 2)}px`);
    z.style?.setProperty("--hy", `${Math.round(c.top + centro[1] - o.top)}px`);
  }
  function volar() {
    const t = (performance.now() - vuelo.t0) / 1000;
    const k = tramo(t, 0.18, 0.92);
    if (k > 0 && !vuelo.fuera) {
      vuelo.fuera = true;
      eje.updateMatrixWorld(true);
      if (vuelo.s) { M.copy(matrizDe(vuelo.s)).premultiply(tubo.matrixWorld).decompose(p0, qA, e0); p0.add(vv.set(0, PL - EL / 2, 0).applyQuaternion(qA)); }
      else { p0.set(0, 2.1, 0); qA.identity(); }
      elegido.visible = true;
    }
    // la mesa se apaga al volcar y el tubo cae cuando el palillo ya viene: al final queda solo él
    suelo.material.opacity = 0.42 * (1 - tramo(t, 0, 0.16));
    hunde = tramo(t, 0.32, 0.7) ** 2 * ((1.25 * caja[5]) / caja[1]) * 3.4;
    vuelo.zona?.style?.setProperty("--listo", tramo(t, 0.7, 0.82).toFixed(2)); // el rótulo, cuando el tubo ya ha caído
    if (vuelo.fuera) {
      llegada();
      p1.copy(p0).add(vv.set(0, 0.3, 0).applyQuaternion(qA)).lerp(p2, 0.42);
      const u = suave(k), w = 1 - u;
      elegido.position.set(0, 0, 0).addScaledVector(p0, w * w).addScaledVector(p1, 2 * w * u).addScaledVector(p2, u * u);
      q1.setFromAxisAngle(arriba, (1 - suave(tramo(k, 0, 0.86))) * Math.PI * 2);
      elegido.quaternion.copy(qA).slerp(qF, suave(tramo(k, 0.05, 0.8))).multiply(q1);
      elegido.scale.set(mezcla(PA / EA, 1, suave(tramo(k, 0, 0.35))), 1, 1);
    }
    if (t >= VUELO && !vuelo.hecho) { vuelo.hecho = true; alLlegar?.(); }
    return !vuelo.hecho;
  }

  function encuadrar() {
    const e = 0.3 + alz.x, d = 9.4, y = bajo ? 1.21 : 1.3 + baja;
    camara.position.set(Math.sin(orb.x) * Math.cos(e) * d, y + Math.sin(e) * d, Math.cos(orb.x) * Math.cos(e) * d);
    camara.lookAt(0, y, 0);
  }

  return {
    escena, camara,
    redim(W, H) {
      const c = vista.canvas, b = c.parentElement;
      caja = [b.clientWidth, b.clientHeight, -c.offsetLeft, -c.offsetTop, c.clientWidth, c.clientHeight];
      const [bw, bh, ox, oy, cw, ch] = caja;
      corto = bw / bh > 1.05;
      // lo que tiene que caber en la caja (unidades): alto y ancho
      bajo = bh < 560;
      const alto = bajo ? 3.08 : 3.42, ancho = bw < 400 ? 1.8 : 1.9, d = 9.4;
      const visto = Math.max(alto, (ancho * bh) / bw);
      baja = (visto - alto) * 0.2; // si sobra alto, el tubo se queda más cerca del pie
      camara.aspect = bw / bh;
      camara.fov = (2 * Math.atan(visto / 2 / d) * 180) / Math.PI;
      // el lienzo es mayor que la caja: el palillo puede salirse de ella
      camara.setViewOffset(bw, bh, -ox, -oy, cw, ch);
      encuadrar();
      // la mesa acaba donde acaba la caja (las sombras no salen al papel) y su canto se le dice al CSS
      suelo.scale.x = (Math.tan((camara.fov * Math.PI) / 360) * d * bw) / bh * 0.985;
      camara.updateProjectionMatrix();
      camara.updateMatrixWorld();
      b.style.setProperty("--mesa", `${(((1 - vv.set(0, -0.13, -1.25).project(camara).y) / 2) * ch - oy).toFixed(0)}px`);
    },
    actualizar(v) {
      alLlegar = v.alLlegar;
      const firma = JSON.stringify(v.palillos);
      if (firma !== this.firma) { this.firma = firma; repartir(v.palillos); }
      if (v.agitado !== this.agitado) { if (this.agitado !== undefined) agitar(1); this.agitado = v.agitado; }
      if (v.vuelo && v.vuelo.id !== idVuelo) { idVuelo = v.vuelo.id; if (!quieto) despegar(v.vuelo); }
      if (!v.vuelo && vuelo) { vuelo = null; idVuelo = null; elegido.visible = false; metaIncl = hunde = 0; suelo.material.opacity = 0.42; }
      if (quieto) volcar();
      encuadrar();
      vista.repintar();
    },
    puntero(x, y) { mirX = lim(x, -1, 1) * 0.16; mirY = lim(y, -1, 1) * 0.07; },
    arrastre(fase, dx, dy, dt, ancho) {
      if (vuelo) return;
      if (fase === "inicio") { cogido = true; mirX = mirY = 0; this.ida = 0; }
      else if (fase === "mueve") {
        const e = 2.6 / (corto ? 300 : ancho || 300);
        metaX = lim(metaX + dx * e, corto ? -0.5 : -0.3, corto ? 0.5 : 0.3);
        T.y.x = lim(T.y.x - dy * e * 0.7, 0, 0.14);
        // cada cambio de sentido con brío cuenta como sacudida
        const v = dx / dt;
        if (Math.abs(v) > 0.35 && Math.sign(v) !== this.ida) { if (this.ida) elegirAsomado(); this.ida = Math.sign(v); }
      } else cogido = false;
    },
    tecla(k) {
      if (k !== "ArrowLeft" && k !== "ArrowRight") return false;
      T.x.v += k === "ArrowLeft" ? -4.5 : 4.5; T.y.v += 1.1;
      elegirAsomado();
      return true;
    },
    pulsar() { agitar(1); },
    paso(dt) {
      if (quieto) return false;
      let vivo = mover(dt);
      vivo = muelle(orb, mirX, dt, 40, 10) || vivo;
      vivo = muelle(alz, mirY, dt, 40, 10) || vivo;
      eje.position.set(T.x.x, -0.13 + T.y.x - hunde, T.z.x);
      eje.rotation.set(T.cab.x, 0, T.incl.x);
      pend.rotation.set(-0.02 + Math.abs(P.a.x) * 0.15, 0, P.a.x);
      borla.rotation.z = P.b.x - P.a.x;
      contacto.material.opacity = vuelo ? 0 : 1 - Math.min(0.8, T.y.x * 3 + Math.abs(T.incl.x) * 1.2);
      contacto.position.x = T.x.x;
      encuadrar();
      if (vuelo) vivo = volar() || vivo;
      volcar();
      return vivo;
    },
  };
}
