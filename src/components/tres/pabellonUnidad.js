// v35 · Pabellón del examen de unidad, protagonista de la Ruta: dos aleros (重檐) sobre terraza redonda, un farol por clase.
// valores: { nivel, clases: 1–4, hechas, estado: "bloqueado"|"abierto"|"aprobado", enciende: contador }.
// Al cambiar `enciende` (o si ya llega > 0 al montar) prende con chispa el farol nº `hechas`; sin él, el cambio es un fundido.
// Casi todo es UNA malla con color, rugosidad y metal por vértice. Las sombras de los aleros, la oclusión y la luz de los
// faroles se calculan en el sombreador: no hay mapas de sombra ni luces puntuales.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CustomBlending, CylinderGeometry, DirectionalLight,
  DynamicDrawUsage, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OneFactor, PerspectiveCamera, PlaneGeometry, Points, RepeatWrapping, Scene, ShaderMaterial, Shape, SphereGeometry,
  SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, Vector4,
} from "three";
import { muelle, suave, tramo } from "./motor.js";
import { lienzo, respiro } from "./relieve.js";

const TAU = Math.PI * 2;
const KAITI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","STSong","Noto Serif CJK SC",serif';
const Y0 = 0.5; // suelo de la terraza
const RT = 2.3; // radio de la terraza
const PUERTA = { x: 0.47, y: 1.6, z: 0.72 }; // medio ancho, alto y plano de la puerta
const ORO = "#f6b63c";

// madera = marcos; laca = columnas; cenefa = [fondo, paño] de las vigas pintadas
const PALETAS = {
  A1: { teja: "#e08a0c", teja2: "#f7b52a", hueco: "#7a3a06", borde: "#1d8a63", lomo: "#c9720a", laca: "#b3121b", madera: "#8f1016", muro: "#a81a1c", zocalo: "#6d4038", cenefa: ["#123f8c", "#0d7a5c"], placa: ["#12336f", "#08183c"], piedra: "#e2d4bd", vuelo: "#8d1a14" },
  A2: { teja: "#078f98", teja2: "#22c4bd", hueco: "#034048", borde: "#f0a526", lomo: "#056d7a", laca: "#a8431a", madera: "#7a3210", muro: "#dda04a", zocalo: "#b36f2c", cenefa: ["#0b7480", "#c2711a"], placa: ["#0a5a66", "#04303a"], piedra: "#e6cda0", vuelo: "#9a4a1c", encalado: true },
  B1: { teja: "#40607f", teja2: "#6d90b0", hueco: "#1a2939", borde: "#a8bfd0", lomo: "#334d68", laca: "#5a2f1c", madera: "#42210f", muro: "#f1ece0", zocalo: "#8b97a0", cenefa: ["#4b2814", "#6e4022"], placa: ["#2b1a12", "#140a06"], piedra: "#d3d8d8", vuelo: "#5e3820", encalado: true },
  B2: { teja: "#067a48", teja2: "#1fb471", hueco: "#033a24", borde: "#f3b030", lomo: "#056140", laca: "#73206f", madera: "#561452", muro: "#8a3186", zocalo: "#54305c", cenefa: ["#5a1c78", "#0b7a56"], placa: ["#5b1666", "#2a0733"], piedra: "#dccfd2", vuelo: "#6a1f52" },
};
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const azar = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- una sola malla para toda la obra ---------- */
class Obra {
  pos = []; nor = []; col = []; mat = []; idx = [];
  // m = [rugosidad, metal, papel]; color fijo o función (x, y, z, i)
  mas(g, color, m = [0.6, 0], matriz) {
    if (matriz) g.applyMatrix4(matriz);
    const p = g.attributes.position, n = g.attributes.normal, base = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      this.col.push(...(typeof color === "function" ? color(p.getX(i), p.getY(i), p.getZ(i), i) : color));
      this.mat.push(m[0], m[1], m[2] || 0);
    }
    const q = g.index?.count ?? p.count;
    for (let i = 0; i < q; i++) this.idx.push(base + (g.index ? g.index.getX(i) : i));
    g.dispose();
    return this;
  }
  caja(w, h, d, x, y, z, color, m, ry = 0, rz = 0) {
    const g = new BoxGeometry(w, h, d);
    if (rz) g.rotateZ(rz);
    if (ry) g.rotateY(ry);
    return this.mas(g.translate(x, y, z), color, m);
  }
  geometria() {
    const g = new BufferGeometry();
    for (const [k, v] of [["position", this.pos], ["normal", this.nor], ["color", this.col], ["aMat", this.mat]]) g.setAttribute(k, new Float32BufferAttribute(v, 3));
    g.setIndex(this.idx);
    return g;
  }
}
const torno = (p, n = 16) => new LatheGeometry(p.map((v) => new Vector2(...v)), n);
const tubo = (pts, r, n = 14, k = 6) => new TubeGeometry(new CatmullRomCurve3(pts), n, r, k, false);

/* ---------- tejados ---------- */
// m va de 0 (arriba) a 1 (alero). El de abajo es un faldón alrededor del cuello; el de arriba, a cuatro aguas con hastial (歇山)
const BAJO = { W: 2.24, D: 1.86, y: 2.44, H: 0.8, L: 0.4, IX: 1.12, IZ: 0.74 };
const ALTO = { W: 1.72, D: 1.38, y: 3.74, H: 1.12, L: 0.4, G: 0.92, m0: 0.52 };
for (const T of [BAJO, ALTO]) {
  const { W, D, H, L, G, m0, IX, IZ } = T;
  T.c = G ? (x) => (Math.abs(x) <= G ? 0 : m0 + (1 - m0) * ((Math.abs(x) - G) / (W - G))) : (x) => Math.max(0, (Math.abs(x) - IX) / (W - IX));
  T.t = G ? (z) => Math.abs(z) / D : (z) => Math.max(0, (Math.abs(z) - IZ) / (D - IZ));
  T.z0 = G ? (x) => D * T.c(x) : (x) => IZ + (D - IZ) * T.c(x);
  T.x0 = G ? (z) => G + (W - G) * ((Math.max(m0, T.t(z)) - m0) / (1 - m0)) : (z) => IX + (W - IX) * T.t(z);
  T.p = (x, z, baja = 0) => {
    const m = Math.min(1, Math.max(T.c(x), T.t(z))), e = Math.min(1, (Math.abs(x) / W) * (Math.abs(z) / D));
    const f = 1 + 0.055 * e ** 6;
    return new Vector3(x * f, T.y + H * (0.4 * (1 - m) + 0.6 * (1 - m) ** 2.1) + L * e ** 5.5 - baja, z * f);
  };
}
function rejilla(xs, zs, f, abajo) {
  const pos = [], idx = [], n = xs.length;
  for (const z of zs) for (const x of xs) pos.push(...f(x, z).toArray());
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + n;
    if (abajo) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const pasos = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function hacerTejado(o, T, P) {
  const { W, D, G } = T, V = [0.2, 0.22], teja = lin(P.teja), teja2 = lin(P.teja2), hueco = lin(P.hueco), borde = lin(P.borde), oro = lin(ORO), lomo = lin(P.lomo);
  const xs = G ? [...pasos(-W, -G - 0.002, 7), ...pasos(-G + 0.002, G - 0.002, 8), ...pasos(G + 0.002, W, 7)] : pasos(-W, W, 22);
  const zs = pasos(-D, D, 18);
  o.mas(rejilla(xs, zs, (x, z) => T.p(x, z)), hueco, [0.5, 0]);
  o.mas(rejilla(xs, zs, (x, z) => T.p(x, z, 0.1), true), mezcla(lin(P.vuelo), [0, 0, 0], 0.35), [0.75, 0]);

  // canales de teja: medias cañas escalonadas, cada una con su tono
  const NS = 4, r = 0.058, q = new Vector3(), n = new Vector3(), t = new Vector3();
  const canal = (punto, b, sem) => {
    const largo = punto(0).distanceTo(punto(1)), N = Math.max(1, Math.round(largo / 0.19)), ini = o.pos.length / 3;
    const an = [];
    for (let i = 0; i < N; i++) an.push([i / N, 0.86, i], [(i + 1) / N, 1.14, i]);
    for (const [s, e, k] of an) {
      const a = punto(s);
      t.subVectors(punto(Math.min(1, s + 0.02)), punto(Math.max(0, s - 0.02))).normalize();
      n.crossVectors(t, b).normalize();
      if (n.y < 0) n.negate();
      const c = k === N - 1 ? borde : mezcla(teja, teja2, 0.15 + 0.75 * azar(sem * 13 + k)), v = e > 1 ? 1.1 : 0.55;
      for (let j = 0; j <= NS; j++) {
        const f = (j / NS) * Math.PI;
        q.copy(b).multiplyScalar(Math.cos(f)).addScaledVector(n, Math.sin(f) * 1.15);
        o.pos.push(a.x + q.x * r * e, a.y + q.y * r * e, a.z + q.z * r * e);
        q.addScaledVector(t, e > 1 ? 0.45 : -0.1).normalize();
        o.nor.push(q.x, q.y, q.z);
        o.col.push(c[0] * v, c[1] * v, c[2] * v);
        o.mat.push(...V, 0);
      }
    }
    const F = NS + 1, mano = q.crossVectors(b, n).dot(t) > 0;
    for (let i = 0; i < an.length - 1; i++) for (let j = 0; j < NS; j++) {
      const a = ini + i * F + j, d = a + F;
      if (mano) o.idx.push(a, a + 1, d, a + 1, d + 1, d); else o.idx.push(a, d, a + 1, a + 1, d, d + 1);
    }
    // remate redondo (瓦当) y cabeza de par bajo el alero
    const fin = punto(1), ry = Math.atan2(b.x ? 0 : Math.sign(fin.x), b.x ? Math.sign(fin.z) : 0);
    o.mas(new CylinderGeometry(r * 1.2, r * 1.2, 0.03, 8).rotateX(Math.PI / 2).rotateY(ry).translate(fin.x, fin.y + 0.015, fin.z), mezcla(borde, oro, P === PALETAS.B1 ? 0 : 0.75), [0.3, P === PALETAS.B1 ? 0.1 : 0.85]);
    const h = punto(0.9);
    o.caja(0.055, 0.055, 0.26, h.x, fin.y - 0.075, h.z, lin(P.cenefa[1]), [0.6, 0], ry);
  };
  const nx = Math.round((2 * W) / 0.142), nz = Math.round((2 * D) / 0.142), vx = new Vector3(1, 0, 0), vz = new Vector3(0, 0, 1);
  for (const m of [-1, 1]) {
    for (let i = 0; i < nx; i++) { const x = -W + ((i + 0.5) * 2 * W) / nx, z0 = T.z0(x); if (D - z0 > 0.09) canal((s) => T.p(x, m * (z0 + (D - z0) * s)), vx, i + 50 * m); }
    for (let i = 0; i < nz; i++) { const z = -D + ((i + 0.5) * 2 * D) / nz, x0 = T.x0(z); if (W - x0 > 0.09) canal((s) => T.p(m * (x0 + (W - x0) * s), z), vz, i + 200 + 50 * m); }
  }
  // canto del alero
  const vuelta = [...pasos(-W, W, 16).map((x) => [x, D]), ...pasos(D, -D, 14).slice(1).map((z) => [W, z]), ...pasos(W, -W, 16).slice(1).map((x) => [x, -D]), ...pasos(-D, D, 14).slice(1).map((z) => [-W, z])];
  const cp = [], ci = [];
  vuelta.forEach(([x, z], i) => { cp.push(...T.p(x, z, 0.005).toArray(), ...T.p(x, z, 0.1).toArray()); if (i) { const a = i * 2; ci.push(a - 2, a - 1, a, a, a - 1, a + 1); } });
  const canto = new BufferGeometry();
  canto.setAttribute("position", new Float32BufferAttribute(cp, 3)); canto.setIndex(ci); canto.computeVertexNormals();
  o.mas(canto, mezcla(lin(P.laca), oro, 0.12), [0.4, 0.1]);

  // lomos de las esquinas con sus bestias y la punta rizada; devuelve de dónde cuelgan las campanillas
  const puntas = [], alza = (v, d) => v.add(new Vector3(0, d, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const A = G ? [G, D * T.m0] : [T.IX, T.IZ], P2 = (s) => alza(T.p(sx * (A[0] + (W - A[0]) * s), sz * (A[1] + (D - A[1]) * s)), 0.055);
    o.mas(tubo(pasos(0, 1, 7).map(P2), 0.075, 16), lomo, V);
    const fin = P2(1), dir = new Vector3(sx, 0, sz).normalize();
    o.mas(tubo([P2(0.93), fin.clone().addScaledVector(dir, 0.07), fin.clone().addScaledVector(dir, 0.17).add(new Vector3(0, 0.13, 0)), fin.clone().addScaledVector(dir, 0.14).add(new Vector3(0, 0.25, 0))], 0.045, 10), oro, [0.25, 1]);
    for (const [k, s] of [0.62, 0.75, 0.87].entries()) {
      const b = P2(s);
      o.mas(new ConeGeometry(0.042, 0.15 - k * 0.015, 6).translate(b.x, b.y + 0.12, b.z), oro, [0.3, 1]);
      o.mas(new SphereGeometry(0.036, 6, 5).translate(b.x + dir.x * 0.02, b.y + 0.2 - k * 0.012, b.z + dir.z * 0.02), oro, [0.3, 1]);
    }
    puntas.push(fin.clone().addScaledVector(dir, 0.04).add(new Vector3(0, -0.13, 0)));
  }
  return puntas;
}

function cumbrera(o, P) { // cumbrera combada, hastiales y las dos acroteras (鸱吻)
  const { G, D, m0 } = ALTO, oro = lin(ORO), lomo = lin(P.lomo), yc = ALTO.p(0, 0).y;
  const X = G + 0.1, arco = (x) => yc + 0.07 + 0.07 * (x / X) ** 2;
  for (const [i, x] of pasos(-X, X, 12).entries()) if (i < 12) {
    const w = (2 * X) / 12, a = x + w / 2, rz = Math.atan2(arco(x + w) - arco(x), w);
    o.caja(w * 1.02, 0.17, 0.12, a, arco(a), 0, lomo, [0.22, 0.2], 0, rz);
    o.caja(w * 1.02, 0.045, 0.19, a, arco(a) + 0.1, 0, lin(P.borde), [0.22, 0.2], 0, rz);
    o.caja(w * 0.5, 0.06, 0.135, a, arco(a), 0, oro, [0.3, 1], 0, rz);
  }
  const f = new Shape();
  f.moveTo(-0.17, 0); f.lineTo(0.12, 0); f.bezierCurveTo(0.2, 0.12, 0.2, 0.3, 0.1, 0.42); f.bezierCurveTo(0.02, 0.52, -0.14, 0.52, -0.17, 0.4);
  f.bezierCurveTo(-0.17, 0.32, -0.06, 0.31, -0.06, 0.38); f.bezierCurveTo(0.01, 0.36, 0.03, 0.27, -0.03, 0.2); f.bezierCurveTo(-0.08, 0.15, -0.2, 0.18, -0.25, 0.12); f.lineTo(-0.17, 0);
  for (const m of [-1, 1]) {
    const g = new ExtrudeGeometry(f, { depth: 0.09, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 7 }).translate(0, 0, -0.045);
    if (m < 0) g.rotateY(Math.PI);
    o.mas(g.translate(m * (X - 0.02), arco(X) - 0.06, 0), oro, [0.26, 1]);
    // hastial: tablero de laca con colgante de oro
    const p = [], N = 8;
    for (let i = 0; i <= N; i++) { const z = D * m0 * (1 - (2 * i) / N) * 0.99; p.push(new Vector3(m * (G + 0.012), ALTO.p(0, z).y - 0.02, z)); }
    const h = new BufferGeometry(), y0 = ALTO.p(G + 0.01, 0).y;
    h.setAttribute("position", new Float32BufferAttribute(p.flatMap((v) => [v.x, v.y, v.z, v.x, Math.min(v.y, y0 - 0.04), v.z]), 3));
    const ix = [];
    for (let i = 0; i < N; i++) { const a = i * 2; if (m > 0) ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); else ix.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
    h.setIndex(ix); h.computeVertexNormals();
    o.mas(h, lin(P.laca), [0.4, 0]);
    o.mas(new CylinderGeometry(0.1, 0.1, 0.04, 6).rotateZ(Math.PI / 2).translate(m * (G + 0.03), y0 + 0.24, 0), oro, [0.3, 1]);
    for (const s of [-1, 1]) o.mas(tubo(pasos(0, 1, 5).map((k) => ALTO.p(m * (G - 0.01), s * D * m0 * k).add(new Vector3(m * 0.03, 0.06, 0))), 0.07, 10), lomo, [0.2, 0.22]);
  }
  o.mas(torno([[0.001, 0], [0.1, 0], [0.07, 0.05], [0.05, 0.08], [0.1, 0.15], [0.1, 0.2], [0.05, 0.27], [0.001, 0.36]], 12).translate(0, arco(0) + 0.1, 0), oro, [0.22, 1]);
}

/* ---------- terraza, cuerpo y ménsulas ---------- */
function terraza(o, P) {
  const s = lin(P.piedra), cl = mezcla(s, [1, 1, 1], 0.25), S = [0.86, 0];
  o.mas(torno([[RT + 0.13, 0], [RT + 0.13, 0.1], [RT + 0.03, 0.14], [RT - 0.06, 0.18], [RT - 0.06, 0.34], [RT + 0.03, 0.38], [RT + 0.07, 0.42], [RT + 0.07, Y0]], 56), s, S);
  o.mas(new CylinderGeometry(RT + 0.07, RT + 0.07, 0.01, 56).translate(0, Y0 - 0.005, 0), s, S);
  o.mas(new BoxGeometry(3.3, 0.07, 2.5).translate(0, Y0 + 0.02, 0), cl, [0.8, 0]);
  // escalinata con sus dos guardas inclinadas
  const N = 5, h = Y0 / N, f = 0.14, z0 = RT - 0.04, an = 1.12;
  for (let i = 0; i < N; i++) {
    const y = Y0 - h * (i + 1), z = z0 + f * (i + 1);
    o.caja(an, y + h, f, 0, (y + h) / 2, z - f / 2, mezcla(s, [0, 0, 0], 0.12), [0.8, 0]);
    o.caja(an, 0.03, f + 0.03, 0, y + h - 0.01, z - f / 2 + 0.01, cl, [0.8, 0]);
  }
  for (const m of [-1, 1]) {
    const q = new Shape();
    q.moveTo(z0 - 0.1, 0); q.lineTo(z0 + f * N + 0.12, 0); q.lineTo(z0 + f * N + 0.12, 0.08); q.lineTo(z0, Y0 + 0.1); q.lineTo(z0 - 0.1, Y0 + 0.1);
    o.mas(new ExtrudeGeometry(q, { depth: 0.15, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(m * (an / 2 + 0.075) + 0.075, 0, 0), cl, [0.8, 0]);
  }
  // balaustrada: pilares con capullo de loto y antepechos
  const R = RT - 0.06, NP = 17, a0 = 0.36, ang = (i) => a0 + ((TAU - 2 * a0) * i) / (NP - 1);
  for (let i = 0; i < NP; i++) {
    const a = ang(i), x = Math.sin(a) * R, z = Math.cos(a) * R;
    o.caja(0.1, 0.32, 0.1, x, Y0 + 0.16, z, cl, [0.8, 0], a);
    o.mas(torno([[0.03, 0], [0.065, 0.03], [0.06, 0.09], [0.001, 0.14]], 8).translate(x, Y0 + 0.32, z), cl, [0.8, 0]);
    if (i === NP - 1) continue;
    const b = ang(i + 1), x2 = Math.sin(b) * R, z2 = Math.cos(b) * R, l = Math.hypot(x2 - x, z2 - z), ry = Math.atan2(-(z2 - z), x2 - x);
    o.caja(l, 0.05, 0.07, (x + x2) / 2, Y0 + 0.27, (z + z2) / 2, cl, [0.8, 0], ry);
    o.caja(l, 0.13, 0.04, (x + x2) / 2, Y0 + 0.09, (z + z2) / 2, s, [0.8, 0], ry);
  }
}
const COLX = [-1.45, -0.7, 0.7, 1.45], COLZ = 1.08;
function cuerpo(o, P) {
  const laca = lin(P.laca), mad = lin(P.madera), muro = lin(P.muro), zoc = lin(P.zocalo), oro = lin(ORO), L = [0.24, 0], M = [0.5, 0], y1 = 2.26, pie = P.encalado ? 1.0 : 0.88;
  const columna = (x, z, r, a, b) => {
    o.mas(new CylinderGeometry(r * 0.94, r, b - a, 16, 3, true).translate(x, (a + b) / 2, z), (px, y) => mezcla(laca, [0, 0, 0], y > b - 0.1 ? 0.3 : 0), L);
    o.mas(torno([[r * 1.75, 0], [r * 1.75, 0.03], [r * 1.35, 0.1], [r, 0.12]], 14).translate(x, a, z), lin(P.piedra), [0.8, 0]);
    for (const y of [a + 0.16, b - 0.22]) o.mas(new CylinderGeometry(r * 1.05, r * 1.05, 0.045, 14, 1, true).translate(x, y, z), oro, [0.3, 1]);
  };
  for (const x of COLX) for (const z of [-COLZ, COLZ]) columna(x, z, 0.088, Y0 + 0.05, 2.3);
  for (const x of [-1.45, 1.45]) columna(x, 0, 0.088, Y0 + 0.05, 2.3);
  // muros: vano central abierto; los laterales llevan la celosía aparte
  const z = PUERTA.z, x1 = 1.38, xp = PUERTA.x + 0.05;
  for (const m of [-1, 1]) {
    const xm = (m * (xp + x1)) / 2, w = x1 - xp;
    o.caja(w, pie - Y0, 0.08, xm, (pie + Y0) / 2, z, muro, M);
    o.caja(w, 0.16, 0.09, xm, Y0 + 0.12, z + 0.01, zoc, [0.7, 0]);
    o.caja(w, y1 - pie, 0.04, xm, (y1 + pie) / 2, z - 0.03, muro, M);
    for (const y of [pie, 2.13]) o.caja(w, 0.05, 0.12, xm, y, z, mad, L);
    o.caja(0.07, y1 - Y0, 0.13, m * (PUERTA.x + 0.035), (y1 + Y0) / 2, z, mad, L);
    o.caja(0.06, y1 - Y0, 0.06, m * (x1 - 0.03), (y1 + Y0) / 2, z + 0.03, mad, L);
    o.caja(0.08, y1 - Y0, 2 * z, m * x1, (y1 + Y0) / 2, 0, muro, M);
    o.caja(0.1, 0.16, 2 * z, m * (x1 + 0.005), Y0 + 0.12, 0, zoc, [0.7, 0]);
    for (const y of [pie, 2.13]) o.caja(0.13, 0.05, 2 * z + 0.05, m * x1, y, 0, mad, L);
  }
  o.caja(2 * x1, y1 - Y0, 0.06, 0, (y1 + Y0) / 2, -z, muro, M);
  o.caja(2 * xp, 0.14, 0.12, 0, Y0 + PUERTA.y + 0.09, z, mad, L);
  o.caja(2 * xp, 0.06, 0.16, 0, Y0 + 0.07, z + 0.02, mad, L);
  // cuello entre los dos aleros
  o.caja(2.14, 0.95, 1.4, 0, 3.42, 0, muro, M);
  for (const x of [-1.07, -0.45, 0.45, 1.07]) for (const s of [-1, 1]) o.mas(new CylinderGeometry(0.06, 0.06, 0.9, 10, 1, true).translate(x, 3.4, s * 0.71), laca, L);
  o.caja(2.28, 0.05, 1.54, 0, 3.26, 0, mad, L);
  if (!P.encalado) for (const m of [-1, 1]) for (const s of [-1, 1]) o.caja(0.4, 0.24, 0.03, m * 0.76, 3.41, s * 0.715, lin(P.cenefa[1]), [0.4, 0]);

  // dougong simplificado: basa, dos brazos cruzados y sus dados
  const c1 = lin(P.cenefa[0]), c2 = lin(P.cenefa[1]), D = [0.45, 0];
  const mensula = (x, y, z2, ry, e, i) => {
    const a = i % 2 ? c1 : c2, b = i % 2 ? c2 : c1, g = new Matrix4().makeRotationY(ry).setPosition(x, y, z2).scale(new Vector3(e, e, e));
    const pon = (w, h, d, px, py, pz, c, mt = D) => o.mas(new BoxGeometry(w, h, d).translate(px, py, pz), c, mt, g);
    pon(0.12, 0.07, 0.12, 0, 0.035, 0, a);
    pon(0.26, 0.055, 0.06, 0, 0.1, 0, b); pon(0.06, 0.055, 0.3, 0, 0.1, 0.05, b);
    for (const k of [-0.11, 0.11]) pon(0.075, 0.055, 0.085, k, 0.155, 0, a);
    pon(0.085, 0.055, 0.075, 0, 0.155, 0.17, oro, [0.35, 0.9]);
    pon(0.3, 0.05, 0.06, 0, 0.21, 0.17, b);
  };
  const fila = (W, Z, y, n, k, e) => {
    for (let i = 0; i < n; i++) { const x = -W + (2 * W * i) / (n - 1); mensula(x, y, Z, 0, e, i); mensula(x, y, -Z, Math.PI, e, i); }
    for (let i = 1; i < k - 1; i++) { const q = -Z + (2 * Z * i) / (k - 1); mensula(W, y, q, Math.PI / 2, e, i); mensula(-W, y, q, -Math.PI / 2, e, i); }
  };
  fila(1.45, COLZ, 2.47, 9, 7, 0.76);
  fila(1.1, 0.72, 3.73, 7, 5, 0.7);
}

/* ---------- pintura ---------- */
const mapa = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
// Izquierda: hoja de puerta (celosía arriba, tablero abajo). Derecha: ventana. `luz` solo tiene el papel, para que brille
function celosia(P) {
  const w = 512, h = 768, c = lienzo(w, h), l = lienzo(w, h), x = c.getContext("2d"), y = l.getContext("2d");
  x.fillStyle = P.madera; x.fillRect(0, 0, w, h);
  y.fillStyle = "#000"; y.fillRect(0, 0, w, h);
  const paño = (px, py, pw, ph, cols) => {
    const g = x.createLinearGradient(0, py, 0, py + ph);
    g.addColorStop(0, "#3a3029"); g.addColorStop(1, "#6b5a43");
    x.fillStyle = g; x.fillRect(px, py, pw, ph);
    const k = y.createLinearGradient(0, py, 0, py + ph);
    k.addColorStop(0, "#ff9a30"); k.addColorStop(0.55, "#ffd070"); k.addColorStop(1, "#ff9c34");
    y.fillStyle = k; y.fillRect(px, py, pw, ph);
    const u = pw / cols, filas = Math.round(ph / u);
    for (const [q, col, gr] of [[x, P.madera, 11], [y, "#000", 11]]) {
      q.save(); q.beginPath(); q.rect(px, py, pw, ph); q.clip(); q.strokeStyle = col; q.lineWidth = gr;
      q.beginPath();
      for (let i = 0; i <= cols; i++) for (let j = 0; j <= filas; j++) {
        const a = px + i * u, b = py + (j * ph) / filas, v = ph / filas;
        q.moveTo(a, b - v / 2); q.lineTo(a + u / 2, b); q.lineTo(a, b + v / 2); q.lineTo(a - u / 2, b); q.closePath();
        q.moveTo(a, b); q.lineTo(a, b + v); 
      }
      q.stroke(); q.restore();
    }
    x.strokeStyle = ORO; x.lineWidth = 7; x.strokeRect(px - 3, py - 3, pw + 6, ph + 6);
  };
  paño(34, 34, 188, 420, 3);
  // tablero con ruyi dorado
  x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(34, 492, 188, 236);
  x.strokeStyle = ORO; x.lineWidth = 8; x.strokeRect(40, 498, 176, 224);
  x.beginPath();
  for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; x.moveTo(128, 610); x.bezierCurveTo(128 + Math.cos(a - 0.9) * 100, 610 + Math.sin(a - 0.9) * 100, 128 + Math.cos(a + 0.9) * 100, 610 + Math.sin(a + 0.9) * 100, 128, 610); }
  x.fillStyle = ORO; x.fill();
  paño(286, 34, 196, 700, 3);
  return { map: mapa(c), emissiveMap: mapa(l) };
}
function vigaPintada(P) {
  const w = 512, h = 64, c = lienzo(w, h), x = c.getContext("2d"), [a, b] = P.cenefa;
  x.fillStyle = a; x.fillRect(0, 0, w, h);
  for (const q of [0.12, 0.42, 0.72]) { x.fillStyle = b; x.beginPath(); x.moveTo(q * w, 0); x.lineTo((q + 0.16) * w, 0); x.lineTo((q + 0.2) * w, h / 2); x.lineTo((q + 0.16) * w, h); x.lineTo(q * w, h); x.lineTo((q - 0.04) * w, h / 2); x.fill(); x.strokeStyle = ORO; x.lineWidth = 5; x.stroke(); x.fillStyle = ORO; x.beginPath(); x.arc((q + 0.08) * w, h / 2, 11, 0, 7); x.fill(); }
  for (const q of [0.02, 0.34, 0.64, 0.96]) { x.beginPath(); x.arc(q * w, h / 2, 8, 0, 7); x.stroke(); }
  x.fillStyle = ORO; x.fillRect(0, 0, w, 7); x.fillRect(0, h - 7, w, 7);
  return mapa(c);
}
function placa(P) {
  const S = 256, c = lienzo(S), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, P.placa[0]); g.addColorStop(1, P.placa[1]);
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.strokeStyle = ORO; x.lineWidth = 7; x.strokeRect(14, 14, S - 28, S - 28);
  x.font = `900 192px ${KAITI}`; x.textAlign = "center"; x.textBaseline = "alphabetic";
  const m = x.measureText("考"), y = S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  x.lineJoin = "round"; x.lineWidth = 12; x.strokeStyle = "rgba(0,0,0,.55)"; x.strokeText("考", S / 2 + 3, y + 5);
  const o = x.createLinearGradient(0, 40, 0, 215);
  o.addColorStop(0, "#fff0b8"); o.addColorStop(0.5, "#ffc94e"); o.addColorStop(1, "#e59a1e");
  x.fillStyle = x.strokeStyle = o; x.lineWidth = 7; x.strokeText("考", S / 2, y); x.fillText("考", S / 2, y);
  return mapa(c);
}

/* ---------- sombreado ---------- */
const SOL = new Vector3(-0.62, 0.72, 0.68).normalize();
const n3 = (v) => v.toFixed(3);
const GLSL = /* glsl */ `
varying vec3 vP; varying vec3 vNl; varying vec3 vMat; uniform vec4 uFoco[5];
float bajoTecho(vec3 p, vec2 r, float y){ // ¿tapa el alero al sol? (rayo contra un rectángulo a la altura del alero)
  float h = y - p.y; if (h < 0.02) return 1.;
  vec2 q = p.xz + vec2(${n3(SOL.x / SOL.y)}, ${n3(SOL.z / SOL.y)}) * h, d = abs(q) - r; float b = 0.035 + h * 0.05;
  return mix(1., smoothstep(-b, b, max(d.x, d.y)), smoothstep(0.02, 0.07, h));
}
float solPu(vec3 p){ return bajoTecho(p, vec2(${n3(BAJO.W)}, ${n3(BAJO.D)}), ${n3(BAJO.y)}) * bajoTecho(p, vec2(${n3(ALTO.W)}, ${n3(ALTO.D)}), ${n3(ALTO.y)}); }
float hueco(vec3 p, vec2 r, float y){ float h = y - p.y; vec2 d = r - abs(p.xz); float d0 = smoothstep(-0.05, 0.75, min(d.x, d.y));
  return h < -0.45 ? 1. : 1. - 0.62 * d0 * (1. - smoothstep(0., 1.5, h)); }
float ocluye(vec3 p, vec3 n){
  float o = hueco(p, vec2(${n3(BAJO.W)}, ${n3(BAJO.D)}), ${n3(BAJO.y)} + .35);
  if (p.y > 2.8) o = hueco(p, vec2(${n3(ALTO.W)}, ${n3(ALTO.D)}), ${n3(ALTO.y)} + .3);
  if (p.y > 2.42) o = mix(o, 1., smoothstep(.1, .5, n.y)); // las tejas miran al cielo
  if (p.y > 2.7 && p.y < 3.7) { vec2 d = abs(p.xz) - vec2(1.12, .74); o *= mix(.5, 1., smoothstep(0., .4, max(d.x, d.y))); } // rincón del cuello con el faldón
  if (p.y < .62) { vec2 d = abs(p.xz) - vec2(1.42, .76); o *= mix(.55, 1., smoothstep(-.02, .5, max(d.x, d.y))); }
  return o * mix(.6, 1., smoothstep(0., .22, p.y));
}
vec3 calor(vec3 p, vec3 n){ vec3 s = vec3(0.);
  for (int i = 0; i < 5; i++) { vec3 d = uFoco[i].xyz - p; float r = dot(d, d);
    s += uFoco[i].w * (.3 + .7 * max(0., dot(n, d) * inversesqrt(r + .001))) / (.12 + (i == 4 ? 1.1 : 3.) * r); }
  return s * vec3(1., .5, .16); }
float azarPu(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float granoPu(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azarPu(i), azarPu(i + vec2(1, 0)), f.x), mix(azarPu(i + vec2(0, 1)), azarPu(i + vec2(1, 1)), f.x), f.y); }
`;
/** Añade a un MeshStandardMaterial la luz pintada de la pieza. tipo: "obra" (color, rugosidad y metal por vértice) | "celosia" | "liso" */
function pintado(mat, u, tipo) {
  const obra = tipo === "obra";
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
varying vec3 vP; varying vec3 vNl; varying vec3 vMat; varying float vLuz; uniform mat4 uInv; ${obra ? "attribute vec3 aMat;" : ""}
${tipo === "celosia" ? "attribute float aLuz;" : "#ifdef USE_INSTANCING\nattribute float aLuz;\n#endif"}`)
      .replace("#include <project_vertex>", `#include <project_vertex>
vec4 pL = vec4(transformed, 1.); vec3 nL = objectNormal; vLuz = 0.;
#ifdef USE_INSTANCING
pL = instanceMatrix * pL; nL = mat3(instanceMatrix) * nL; vLuz = aLuz;
#endif
vP = (uInv * modelMatrix * pL).xyz; vNl = mat3(uInv) * mat3(modelMatrix) * nL;
vMat = ${obra ? "aMat" : "vec3(0.)"}; ${tipo === "celosia" ? "vLuz = aLuz;" : ""}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying float vLuz;${GLSL}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
${obra ? `if (vMat.x > .75) { // piedra: grano y juntas de sillería
  float g = granoPu(vP.xz * 7. + vP.y * 9.) * .5 + granoPu(vP.xz * 23. - vP.y * 31.) * .5; diffuseColor.rgb *= .8 + .34 * g;
  if (vMat.x > .84) { float r = length(vP.xz), a = atan(vP.x, vP.z) / 6.28318, k = floor(r / .36), N = vNl.y > .7 ? 10. + 6. * k : 30.;
    float c = fract(a * N + k * .5), e = abs(c - .5) * 2.; float ju = smoothstep(1. - .022 * N / max(r, .3), 1., e);
    if (vNl.y > .7) { float f = abs(fract(r / .36) - .5) * 2.; ju = max(ju, smoothstep(.9, 1., f)); }
    diffuseColor.rgb *= (.88 + .2 * azarPu(vec2(floor(a * N + k * .5), k))) * (1. - .42 * ju); } }` : ""}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${obra ? "roughnessFactor = vMat.x;" : ""}`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n${obra ? "metalnessFactor = vMat.y * .7;" : ""}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${tipo === "celosia" ? "totalEmissiveRadiance *= vLuz;" : ""}`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
{ float so = solPu(vP), oc = ocluye(vP, normalize(vNl)); vec3 nN = normalize(vNl);
  reflectedLight.directDiffuse *= so; reflectedLight.directSpecular *= so;
  reflectedLight.indirectDiffuse *= oc; reflectedLight.indirectSpecular *= oc * mix(.55, 1., so);
  float papel = vMat.z;
  if (papel > .5) { // seda del farol: apagada, roja y mate; encendida, centro casi blanco y borde naranja
    float c = max(0., dot(normalize(normal), normalize(vViewPosition)));
    totalEmissiveRadiance += vLuz * mix(vec3(.5, .012, .0), vec3(1.25, .3, .02), pow(c, 2.6)) * (1. - .25 * smoothstep(.1, .24, abs(vP.y - ${n3(2.03)}))); }
  else totalEmissiveRadiance += (diffuseColor.rgb * .9 + .012) * calor(vP, nN) * (1. + vMat.y * .5); }`);
  };
  mat.customProgramCacheKey = () => `pabellonUnidad-${tipo}`;
  return mat;
}

const REPARTO = { 1: [0], 2: [-1.03, 1.03], 3: [-1.28, 0, 1.28], 4: [-1.74, -1.0, 1.0, 1.74] };
const ZF = 1.6, YF = 2.39; // enganche de los faroles bajo el alero
const NP = 172, HALOS = 6, POLVO = 34, CHISPAS = 54; // puntos de luz: halos, polvo, chispas y fuegos

export default async function crearPabellonUnidad(vista, ini) {
  const quieto = vista.quieto, P = PALETAS[ini.nivel] || PALETAS.A1;
  const total = Math.max(1, Math.min(4, ini.clases || 1)), xs = REPARTO[total];
  await document.fonts?.load?.(`900 40px "Noto Serif SC"`, "考").catch(() => {});

  const escena = new Scene(), mundo = new Group(), camara = new PerspectiveCamera(20, 1.095, 2, 50);
  escena.add(mundo);
  escena.environmentIntensity = 0.95;
  const sol = new DirectionalLight("#ffe6bd", 3.2);
  sol.position.copy(SOL).multiplyScalar(10);
  mundo.add(sol, sol.target);
  const u = { uInv: { value: new Matrix4() }, uFoco: { value: Array.from({ length: 5 }, () => new Vector4()) } };
  xs.forEach((x, i) => u.uFoco.value[i].set(x, YF - 0.36, ZF, 0));
  u.uFoco.value[4].set(0, 1.0, 1.0, 0);
  const malla = (g, m, padre = mundo) => { const o = new Mesh(g, m); padre.add(o); return o; };

  /* --- obra --- */
  const o = new Obra();
  terraza(o, P);
  cuerpo(o, P);
  await respiro();
  const puntas = [...hacerTejado(o, BAJO, P), ...hacerTejado(o, ALTO, P)];
  cumbrera(o, P);
  const mObra = pintado(new MeshStandardMaterial({ vertexColors: true }), u, "obra");
  malla(o.geometria(), mObra);
  await respiro();

  const viga = new Obra(), uvs = [];
  const tramoViga = (w, h, x, y, z, ry) => { const g = new PlaneGeometry(w, h); uvs.push(...Array.from(g.attributes.uv.array, (v, i) => (i % 2 ? v : v * Math.max(1, Math.round(w / 1.6))))); viga.mas(g.rotateY(ry).translate(x, y, z), [1, 1, 1]); };
  for (const [ry, s] of [[0, 1], [Math.PI, -1]]) { tramoViga(3.1, 0.2, 0, 2.36, s * (COLZ + 0.06), ry); tramoViga(2.3, 0.17, 0, 3.66, s * 0.77, ry); }
  for (const s of [-1, 1]) { tramoViga(2.28, 0.2, s * 1.52, 2.36, 0, (s * Math.PI) / 2); tramoViga(1.54, 0.17, s * 1.145, 3.66, 0, (s * Math.PI) / 2); }
  const gViga = viga.geometria();
  gViga.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  const tViga = vigaPintada(P);
  tViga.wrapS = RepeatWrapping;
  malla(gViga, pintado(new MeshStandardMaterial({ map: tViga, roughness: 0.42, metalness: 0.15, side: 2 }), u, "liso"));

  // placa 匾额, inclinada hacia quien mira
  const marco = new Obra(), oro = lin(ORO);
  for (const s of [-1, 1]) { marco.caja(0.78, 0.075, 0.1, 0, s * 0.35, 0, oro, [0.28, 1]); marco.caja(0.075, 0.78, 0.1, s * 0.35, 0, 0, oro, [0.28, 1]); }
  const letrero = new Group();
  letrero.position.set(0, 3.33, 1.05); letrero.rotation.x = 0.1;
  mundo.add(letrero);
  malla(marco.geometria(), mObra, letrero);
  malla(new PlaneGeometry(0.66, 0.66).translate(0, 0, 0.02), new MeshStandardMaterial({ map: placa(P), roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.45 }), letrero);
  letrero.children[1].material.emissiveMap = letrero.children[1].material.map;

  /* --- celosías y puertas --- */
  const tex = celosia(P);
  const mCelosia = pintado(new MeshStandardMaterial({ ...tex, roughness: 0.42, emissive: "#ffffff", emissiveIntensity: 1.0 }), u, "celosia");
  const gCel = new BufferGeometry(), cp = [], cn = [], cu = [], ci = [], duenos = [];
  const cercano = (x) => xs.reduce((m, v, i) => (Math.abs(v - x) < Math.abs(xs[m] - x) ? i : m), 0);
  const y0 = P.encalado ? 1.03 : 0.91, y1 = P.encalado ? 2.0 : 2.105;
  const ventana = (x, z, ry, w = P.encalado ? 0.29 : 0.375) => {
    const g = new PlaneGeometry(w, y1 - y0).rotateY(ry).translate(x, (y0 + y1) / 2, z), b = cp.length / 3;
    cp.push(...g.attributes.position.array); cn.push(...g.attributes.normal.array);
    for (let i = 0; i < 4; i++) cu.push(0.55 + 0.4 * g.attributes.uv.getX(i), 0.03 + 0.94 * g.attributes.uv.getY(i));
    ci.push(...Array.from(g.index.array, (v) => v + b));
    duenos.push(cercano(x)); g.dispose();
  };
  for (const m of [-1, 1]) {
    ventana(m * 0.755, PUERTA.z + 0.03, 0); ventana(m * 1.14, PUERTA.z + 0.03, 0);
    for (const z of P.encalado ? [-0.2, 0.2] : [-0.42, 0, 0.42]) ventana(m * 1.425, z, (m * Math.PI) / 2);
  }
  gCel.setAttribute("position", new Float32BufferAttribute(cp, 3)); gCel.setAttribute("normal", new Float32BufferAttribute(cn, 3)); gCel.setAttribute("uv", new Float32BufferAttribute(cu, 2));
  const luzCel = new BufferAttribute(new Float32Array(cp.length / 3), 1).setUsage(DynamicDrawUsage);
  gCel.setAttribute("aLuz", luzCel); gCel.setIndex(ci);
  malla(gCel, mCelosia);

  const gHoja = new BoxGeometry(PUERTA.x - 0.005, PUERTA.y - 0.08, 0.05), uh = gHoja.attributes.uv;
  for (let i = 0; i < uh.count; i++) uh.setX(i, uh.getX(i) * 0.5);
  const luzHoja = new BufferAttribute(new Float32Array(uh.count), 1).setUsage(DynamicDrawUsage);
  gHoja.setAttribute("aLuz", luzHoja);
  const herraje = new Obra(); // aldaba de cabeza y anilla
  herraje.mas(new SphereGeometry(0.052, 12, 8).scale(1, 1, 0.6), oro, [0.25, 1]);
  herraje.mas(new TorusGeometry(0.058, 0.014, 6, 16).translate(0, -0.06, 0.03), oro, [0.25, 1]);
  const gHerraje = herraje.geometria();
  const hojas = [-1, 1].map((m) => {
    const gozne = new Group();
    gozne.position.set(m * PUERTA.x, Y0 + 0.08 + (PUERTA.y - 0.08) / 2, PUERTA.z);
    mundo.add(gozne);
    malla(gHoja, mCelosia, gozne).position.x = (-m * PUERTA.x) / 2;
    malla(gHerraje, mObra, gozne).position.set(-m * (PUERTA.x - 0.095), -0.06, 0.045);
    return gozne;
  });
  const can = new Obra(); // candado chino: barra, dos topes y pasador
  can.mas(new CylinderGeometry(0.042, 0.042, 0.17, 10).rotateZ(Math.PI / 2), lin("#d99a2b"), [0.32, 1]);
  for (const s of [-1, 1]) can.mas(new CylinderGeometry(0.054, 0.054, 0.025, 10).rotateZ(Math.PI / 2).translate(s * 0.085, 0, 0), oro, [0.3, 1]);
  can.mas(new CylinderGeometry(0.012, 0.012, 0.2, 6).rotateZ(Math.PI / 2).translate(0, 0.065, 0), oro, [0.3, 1]);
  const candado = malla(can.geometria(), mObra);
  candado.position.set(0, Y0 + 0.62, PUERTA.z + 0.08);

  // interior dorado
  const cInt = lienzo(128), xi = cInt.getContext("2d"), gi = xi.createRadialGradient(64, 74, 4, 64, 70, 84);
  gi.addColorStop(0, "#ffe9a6"); gi.addColorStop(0.35, "#ffc65a"); gi.addColorStop(0.75, "#e87f18"); gi.addColorStop(1, "#9a3a08");
  xi.fillStyle = gi; xi.fillRect(0, 0, 128, 128);
  const dentro = malla(new PlaneGeometry(1.5, 1.8), new MeshBasicMaterial({ map: mapa(cInt), toneMapped: false }));
  dentro.position.set(0, 1.38, PUERTA.z - 0.5);

  /* --- faroles y campanillas: instancias que se mecen --- */
  const f = new Obra(), RF = 0.25;
  const g = new SphereGeometry(RF, 32, 12), pf = g.attributes.position;
  for (let i = 0; i < pf.count; i++) { const a = Math.atan2(pf.getZ(i), pf.getX(i)), k = 1 - 0.05 * Math.abs(Math.sin(a * 6)); pf.setXYZ(i, pf.getX(i) * k, pf.getY(i) * 0.84, pf.getZ(i) * k); }
  g.computeVertexNormals();
  f.mas(g.translate(0, -0.36, 0), (x, y, z) => mezcla(lin("#b00d12"), lin("#4d0407"), 0.5 * Math.abs(Math.sin(Math.atan2(z, x) * 6)) ** 6), [0.5, 0, 1]);
  for (const s of [-1, 1]) f.mas(new CylinderGeometry(0.105, 0.105, 0.06, 14).translate(0, -0.36 + s * 0.205, 0), oro, [0.28, 1]);
  f.mas(new CylinderGeometry(0.01, 0.01, 0.16, 5).translate(0, -0.06, 0), oro, [0.3, 1]);
  f.mas(new SphereGeometry(0.035, 8, 6).translate(0, -0.62, 0), oro, [0.28, 1]);
  f.mas(new CylinderGeometry(0.026, 0.05, 0.21, 9).translate(0, -0.75, 0), lin("#d3161f"), [0.7, 0]);
  const gF = f.geometria(), luzF = new InstancedBufferAttribute(new Float32Array(total), 1).setUsage(DynamicDrawUsage);
  gF.setAttribute("aLuz", luzF);
  const faroles = new InstancedMesh(gF, mObra, total);
  const b = new Obra();
  b.mas(torno([[0.001, 0], [0.026, -0.008], [0.036, -0.06], [0.055, -0.1], [0.046, -0.1], [0.001, -0.04]], 10).translate(0, -0.06, 0), oro, [0.24, 1]);
  b.mas(new CylinderGeometry(0.007, 0.007, 0.08, 4).translate(0, -0.03, 0), oro, [0.3, 1]);
  b.mas(new BoxGeometry(0.035, 0.06, 0.006).translate(0, -0.21, 0), oro, [0.3, 1]);
  const gB = b.geometria();
  gB.setAttribute("aLuz", new InstancedBufferAttribute(new Float32Array(puntas.length), 1));
  const campanas = new InstancedMesh(gB, mObra, puntas.length);
  for (const m of [faroles, campanas]) { m.frustumCulled = false; mundo.add(m); }

  /* --- luz aditiva --- */
  const aditivo = (extra) => new ShaderMaterial({ transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, ...extra });
  // haz: láminas cada vez mayores que salen de la puerta, más el charco de luz en suelo y peldaños
  const hp = [], hu = [], ha = [], hi = [];
  const lamina = (v, a) => { const n = hp.length / 3; hp.push(...v.flat()); hu.push(0, 0, 1, 0, 1, 1, 0, 1); ha.push(...a); hi.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (let i = 0; i < 9; i++) { const k = i / 8, z = PUERTA.z + 0.06 + k * 1.75, w = 0.5 + k * 0.62, y = Y0 + 1.6 + k * 0.1, a = 0.11 * (1 - k) ** 1.3 + 0.02; lamina([[-w, Y0 - 0.1, z], [w, Y0 - 0.1, z], [w, y, z], [-w, y, z]], [a, a, a, a]); }
  const e5 = RT + 0.66;
  lamina([[-1.05, Y0 + 0.075, RT], [1.05, Y0 + 0.075, RT], [0.5, Y0 + 0.075, PUERTA.z], [-0.5, Y0 + 0.075, PUERTA.z]], [0.35, 0.35, 0.8, 0.8]);
  lamina([[-0.72, 0.09, e5], [0.72, 0.09, e5], [0.72, Y0 + 0.08, RT], [-0.72, Y0 + 0.08, RT]], [0.05, 0.05, 0.36, 0.36]);
  const gHaz = new BufferGeometry();
  gHaz.setAttribute("position", new Float32BufferAttribute(hp, 3)); gHaz.setAttribute("uv", new Float32BufferAttribute(hu, 2)); gHaz.setAttribute("aA", new Float32BufferAttribute(ha, 1)); gHaz.setIndex(hi);
  const haz = malla(gHaz, aditivo({
    side: 2, uniforms: { uK: { value: 0 } },
    vertexShader: "attribute float aA; varying vec2 vU; varying float vA; void main(){ vU = uv; vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 vU; varying float vA; uniform float uK; void main(){ float x = 1. - abs(vU.x - .5) * 2.; float a = smoothstep(0., .75, x) * uK * vA * (vA > .5 ? 1. : smoothstep(1., .45, vU.y)); a = min(a, .9); gl_FragColor = vec4(vec3(1., .72, .3) * a, a * .6); }",
  }));
  haz.renderOrder = 3;

  const pp = new Float32Array(NP * 3), pt = new Float32Array(NP), pc = new Float32Array(NP * 4);
  const gP = new BufferGeometry();
  for (const [k, a, n] of [["position", pp, 3], ["aT", pt, 1], ["aC", pc, 4]]) gP.setAttribute(k, new BufferAttribute(a, n).setUsage(DynamicDrawUsage));
  const uEsc = { value: 500 };
  const luces = new Points(gP, aditivo({
    uniforms: { uEsc },
    vertexShader: "attribute float aT; attribute vec4 aC; varying vec4 vC; varying float vS; uniform float uEsc; void main(){ vC = aC; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; vS = aT; gl_PointSize = aC.a > .002 ? max(1.5, aT * uEsc / -m.z) : 0.; if (aC.a <= .002) gl_Position = vec4(2., 2., 2., 1.); }",
    fragmentShader: "varying vec4 vC; varying float vS; void main(){ vec2 p = gl_PointCoord - .5; float r = length(p) * 2.; if (r > 1.) discard; float h = pow(1. - r, 2.2); if (vS < .25) h = h * 1.3 + .8 * smoothstep(.35, .0, r); float a = min(1., h * vC.a); gl_FragColor = vec4(vC.rgb * a, a * .75); }",
  }));
  luces.frustumCulled = false; luces.renderOrder = 5;
  mundo.add(luces);
  const punto = (i, x, y, z, t, r, gg, bb, a) => { pp[i * 3] = x; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z; pt[i] = t; pc[i * 4] = r; pc[i * 4 + 1] = gg; pc[i * 4 + 2] = bb; pc[i * 4 + 3] = a; };

  // apoyo en el suelo y estrella del aprobado
  const cS = lienzo(128), xS = cS.getContext("2d"), gS = xS.createRadialGradient(64, 64, 20, 64, 64, 64);
  gS.addColorStop(0, "rgba(24,14,10,.7)"); gS.addColorStop(0.62, "rgba(24,14,10,.42)"); gS.addColorStop(1, "rgba(24,14,10,0)");
  xS.fillStyle = gS; xS.fillRect(0, 0, 128, 128);
  const sombra = malla(new PlaneGeometry(5.7, 5.9).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: mapa(cS), transparent: true, depthWrite: false, toneMapped: false }));
  sombra.position.set(0.1, 0.002, 0.05); sombra.renderOrder = -1;
  const es = new Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 0.13 : 0.285; es[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  const st = new Obra().mas(new ExtrudeGeometry(es, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 1 }).translate(0, 0, -0.015), lin("#ffc540"), [0.24, 0.9]);
  const estrella = malla(st.geometria(), new MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.24, emissive: "#ff9a10", emissiveIntensity: 0.35, envMapIntensity: 1.4 }));
  const YE = 5.4;
  estrella.position.set(0, YE, 0.16);

  /* --- encuadre --- */
  const encuadrar = (W, H) => {
    const as = W / H, tan = Math.tan((camara.fov * Math.PI) / 360), alto = 3.42 * Math.max(1, 1.08 / as), d = alto / tan, el = 0.17, gi2 = 0.3;
    camara.position.set(-0.11 + Math.sin(gi2) * Math.cos(el) * d, 2.44 + Math.sin(el) * d, Math.cos(gi2) * Math.cos(el) * d);
    camara.lookAt(-0.11, 2.44, 0);
    uEsc.value = H / (2 * tan);
  };
  encuadrar(1095, 1000);

  /* --- animación --- */
  const luz = xs.map(() => ({ x: 0, v: 0 })), vaiven = xs.map((_, i) => ({ x: 0, v: 0, z: 0, w: 0, f: i * 1.7 }));
  const hoja = { x: 0, v: 0 }, premio = { x: 0, v: 0 }, giro = { x: 0, v: 0 }, cab = { x: 0, v: 0 }, bote = { x: 0, v: 0 };
  let hechas = 0, meta = 0, estado = "bloqueado", contador, t = 0, antes = 0, ix = 0, iy = 0, prende = null, fogonazo = 0, pintada = false, revuelo = 0;
  const M = new Matrix4(), M2 = new Matrix4(), v3 = new Vector3();
  const base = new Color();

  const colocar = () => {
    const s = quieto ? 0 : vida, abre = Math.max(0, hoja.x), pr = Math.max(0, premio.x);
    mundo.rotation.set(cab.x, giro.x, 0);
    mundo.scale.set(1 - bote.x * 0.3, 1 + bote.x, 1 - bote.x * 0.3);
    mundo.updateMatrixWorld();
    u.uInv.value.copy(mundo.matrixWorld).invert();
    hojas[0].rotation.y = abre * 1.25; hojas[1].rotation.y = -abre * 1.25;
    candado.visible = abre < 0.04;
    dentro.visible = abre > 0.01;
    const vivo = 1 + s * 0.05 * Math.sin(t * 2.1) * Math.sin(t * 3.7);
    haz.material.uniforms.uK.value = Math.min(1.1, abre) * 0.42 * vivo;
    haz.visible = abre > 0.01;
    u.uFoco.value[4].w = Math.min(1.15, abre) * 0.3 * vivo;

    xs.forEach((x, i) => {
      const w = vaiven[i], a = w.x + s * Math.sin(t * 1.25 + w.f) * 0.045, c = w.z + s * Math.sin(t * 0.9 + w.f * 2) * 0.03;
      M.makeRotationZ(a).multiply(M2.makeRotationX(c)).setPosition(x, YF, ZF);
      faroles.setMatrixAt(i, M);
      const l = Math.max(0, luz[i].x) * (1 + s * 0.05 * Math.sin(t * 5.1 + i * 2.3) * Math.sin(t * 2.3 + i)), fg = prende?.i === i ? fogonazo : 0;
      luzF.array[i] = l * 0.95 + fg * 0.9;
      v3.set(0, -0.36, 0).applyMatrix4(M);
      u.uFoco.value[i].set(v3.x, v3.y, v3.z, l * 0.17 + fg * 0.6);
      punto(i, v3.x + 0.12, v3.y + 0.04, v3.z + 0.28, 1.5 + fg * 1.0, 1, 0.5 + fg * 0.2, 0.14 + fg * 0.2, Math.min(0.95, l * 0.3 + fg * 0.5));
    });
    faroles.instanceMatrix.needsUpdate = luzF.needsUpdate = true;
    const media = luz.reduce((m, l) => m + Math.max(0, l.x), 0) / total;
    duenos.forEach((d, i) => { const l = Math.max(0, luz[d].x) * 0.85 + (prende?.i === d ? fogonazo * 0.7 : 0) + abre * 0.18; for (let k = 0; k < 4; k++) luzCel.array[i * 4 + k] = l; });
    luzCel.needsUpdate = true;
    luzHoja.array.fill((total % 2 ? Math.max(0, luz[(total - 1) / 2].x) : media) * (total % 2 ? 0.8 : 0.35) + abre * 0.4);
    luzHoja.needsUpdate = true;
    puntas.forEach((p, i) => { campanas.setMatrixAt(i, M.makeRotationZ(s * Math.sin(t * 2.2 + i * 1.3) * (0.16 + revuelo * 0.5)).multiply(M2.makeRotationX(s * Math.sin(t * 1.7 + i) * 0.12)).setPosition(p)); });
    campanas.instanceMatrix.needsUpdate = true;

    punto(4, 0, Y0 + 0.75, PUERTA.z + 0.35, 2.3, 1, 0.7, 0.28, abre * 0.15 * vivo);
    estrella.visible = pr > 0.01;
    estrella.scale.setScalar(Math.max(0.001, pr));
    estrella.rotation.y = 0.3 + (quieto ? 0 : Math.sin(t * 0.9) * 0.55 + (1 - Math.min(1, pr)) * 5);
    estrella.position.y = YE + s * Math.sin(t * 1.5) * 0.03;
    punto(5, 0, estrella.position.y, -0.15, 1.7, 1, 0.72, 0.25, Math.min(1, pr) * 0.6);
    for (let i = 0; i < POLVO; i++) { // polvo que sale flotando de la puerta
      const k = (azar(i) + t * (0.05 + 0.05 * azar(i + 50))) % 1, x = (azar(i + 90) - 0.5) * (0.7 + k * 1.3) + Math.sin(t * 0.8 + i) * 0.06;
      punto(HALOS + i, x, Y0 + 0.12 + azar(i + 130) * 1.1 + k * 0.35, PUERTA.z + 0.1 + k * 1.9, 0.045 + 0.05 * azar(i + 7), 1, 0.86, 0.5, abre * Math.sin(k * Math.PI) * (0.55 + 0.45 * Math.sin(t * 3 + i * 5)));
    }
    const c0 = HALOS + POLVO;
    for (let i = 0; i < CHISPAS; i++) {
      if (!prende || prende.t < 0.38 || prende.t > 1.5) { pc[(c0 + i) * 4 + 3] = 0; continue; }
      const q = prende.t - 0.38, a = azar(i + 300) * TAU, e = (azar(i + 400) - 0.25) * 1.5, ve = 0.8 + azar(i + 500) * 1.5, r = (ve * (1 - Math.exp(-3.2 * q))) / 2, vida = 0.55 + azar(i + 600) * 0.5;
      punto(c0 + i, xs[prende.i] + Math.cos(a) * r * 1.1, YF - 0.36 + e * r * 1.3 - 0.55 * q * q, ZF + 0.15 + Math.sin(a) * r, 0.08 + 0.09 * azar(i + 20), 1, 0.8, 0.36, Math.max(0, 1 - q / vida) * 1.2);
    }
    const f0 = c0 + CHISPAS, porFuego = (NP - f0) / 3;
    for (let k = 0; k < 3; k++) { // fuegos discretos a los lados de la cumbrera
      const T = 3.6, fase = quieto ? [0.55, 0.8, 0.35][k] : t + k * 1.2, n = Math.floor(fase / T), q = fase - n * T, cx = [-1.75, 1.85, -1.1][k] + (azar(n * 3 + k) - 0.5) * 0.3, cy = [4.95, 5.15, 5.5][k] + (azar(n * 5 + k) - 0.5) * 0.2;
      base.setHSL([0.12, 0.02, 0.1][(k + n) % 3], 1, 0.66);
      for (let i = 0; i < porFuego; i++) {
        const a = (i / porFuego) * TAU + k, r = 0.5 * (1 - Math.exp(-3 * q)) * (i % 2 ? 1 : 0.62);
        punto(f0 + k * porFuego + i, cx + Math.cos(a) * r, cy + Math.sin(a) * r - 0.12 * q * q, -0.4, 0.1, base.r, base.g, base.b, Math.min(1, pr) * Math.max(0, 1 - q / 1.5) * 0.95);
      }
    }
    for (const k in gP.attributes) gP.attributes[k].needsUpdate = true;
  };

  // Sin nada que contar, el pabellón se duerme a los 4 s (la brisa amaina antes) y no gasta: lo despiertan el puntero,
  // un toque o cualquier cambio de la unidad
  const DESPIERTO = 4000;
  let vida = 1, hasta = performance.now() + DESPIERTO;
  const despertar = () => { hasta = performance.now() + DESPIERTO; };

  return {
    escena, camara,
    redim: encuadrar,
    fuera() { faroles.dispose(); campanas.dispose(); },
    actualizar(v, primera) {
      const antesH = hechas, viejo = contador;
      hechas = Math.max(0, Math.min(total, v.hechas || 0));
      estado = v.estado || "bloqueado";
      contador = v.enciende || 0;
      const anima = !quieto && hechas > 0 && (primera ? contador > 0 : contador !== viejo);
      meta = estado === "bloqueado" ? 0 : 1;
      if (primera || quieto) {
        luz.forEach((l, i) => { l.x = i < hechas ? 1 : 0; l.v = 0; });
        hoja.x = meta; premio.x = estado === "aprobado" ? 1 : 0;
        hoja.v = premio.v = 0;
      }
      if (anima) { const i = hechas - 1; prende = { i, t: primera ? -0.5 : 0, dado: false }; fogonazo = 0; luz[i].x = luz[i].v = 0; } else if (hechas < antesH) { prende = null; fogonazo = 0; }
      pintada = false;
      despertar();
      colocar();
      vista.repintar();
    },
    puntero(x, y) { despertar(); ix = Math.max(-1, Math.min(1, x)) * 0.16; iy = Math.max(-1, Math.min(1, y)) * 0.05; },
    pulsar() { if (quieto) return; despertar(); bote.v = -0.5; revuelo = 1; vaiven.forEach((w, i) => { w.w += i % 2 ? 1.6 : -1.6; }); },
    paso() {
      if (quieto) { const s = !pintada; pintada = true; return s; }
      const ahora = performance.now(), activo = prende || revuelo > 0.05 || Math.abs(giro.v) > 0.05 || Math.abs(hoja.v) > 0.05;
      if (activo) despertar();
      if (ahora > hasta) { antes = 0; return false; }
      vida = Math.min(1, (hasta - ahora) / 900);
      if (antes && ahora - antes < (activo ? 5 : 29)) { vista.motor.pedir(); return false; } // en reposo, 30 por segundo
      const dt = antes ? Math.min(0.1, (ahora - antes) / 1000) : 1 / 60;
      antes = ahora; t += dt;
      muelle(giro, ix, dt, 50, 11); muelle(cab, iy, dt, 50, 11); muelle(bote, 0, dt, 260, 12);
      // las puertas esperan a que el último farol haya prendido
      if (!prende || prende.t > 0.95) { muelle(hoja, meta, dt, 22, 7.5); muelle(premio, estado === "aprobado" && hoja.x > 0.6 ? 1 : 0, dt, 70, 9); }
      revuelo *= Math.exp(-1.6 * dt);
      if (prende) {
        const p = prende, w = vaiven[p.i], a0 = p.t;
        p.t += dt;
        if (a0 <= 0 && p.t > 0) w.w += 2.6; // primero se balancea
        if (p.t >= 0.38 && !p.dado) { p.dado = true; luz[p.i].v = 9; revuelo = 0.6; }
        fogonazo = p.t < 0.38 ? 0.18 * tramo(p.t, 0.2, 0.38) * (Math.sin(p.t * 90) > 0 ? 1 : 0.2) : (1 - suave(tramo(p.t, 0.42, 1.1))) * 1.05;
        if (p.t > 1.55) { prende = null; fogonazo = 0; }
      }
      luz.forEach((l, i) => { const espera = prende?.i === i && !prende.dado; muelle(l, i < hechas && !espera ? 1 : 0, dt, 60, 9); });
      vaiven.forEach((w) => { const h = { x: w.x, v: w.w }; muelle(h, 0, dt, 46, 2.6); w.x = h.x; w.w = h.v; });
      colocar();
      return true;
    },
  };
}
