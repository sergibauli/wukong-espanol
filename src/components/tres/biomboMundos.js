// v34 · Los cuatro mundos del biombo, como dioramas de laca recortada con el canto de oro.
// Cada mundo ocupa el hueco de la puerta: x ∈ [-0.56, 0.56], y ∈ [0, 1.32], z ∈ [-0.6, 0]; la caja se estrecha hacia el fondo.
// Todo va en una sola geometría por hoja: color, metal, brillo y luz viajan en cada vértice (aM = metal, aspereza, luz propia, mundo).
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3,
} from "three";

export const HUECO = { an: 1.12, al: 1.32, fondo: 0.6 };
export const ORO = "#f0b94e";
const medio = (z) => 0.565 + z * 0.13; // media anchura de la caja a esa profundidad

/** Deja la geometría lista para fundirse: sin índice ni uv, con color (degradado en vertical si hay c2) y material por vértice. */
export function pieza(geo, c1, { c2, metal = 0, rough = 0.5, emis = 0, mundo = 0, filo, y0, y1 } = {}) {
  const grupos = geo.groups, g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = p.count;
  const a = new Color(c1), b = new Color(c2 || c1), f = filo && new Color(filo), col = new Float32Array(n * 3), m = new Float32Array(n * 4);
  if (c2 && y0 === undefined) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y; }
  const canto = f && grupos.length > 1 ? grupos[1].start : n; // en una extrusión, el grupo 1 es el canto con su bisel
  for (let i = 0; i < n; i++) {
    const t = c2 ? Math.max(0, Math.min(1, (p.getY(i) - y0) / (y1 - y0 || 1))) : 0, o = i >= canto;
    const c = o ? f : a;
    col[i * 3] = o ? c.r : a.r + (b.r - a.r) * t; col[i * 3 + 1] = o ? c.g : a.g + (b.g - a.g) * t; col[i * 3 + 2] = o ? c.b : a.b + (b.b - a.b) * t;
    m.set(o ? [1, 0.3, 0, mundo] : [metal, rough, emis, mundo], i * 4);
  }
  const r = new BufferGeometry();
  r.setAttribute("position", p); r.setAttribute("normal", g.attributes.normal);
  r.setAttribute("color", new BufferAttribute(col, 3)); r.setAttribute("aM", new BufferAttribute(m, 4));
  return r;
}
export const recorte = (forma, z, grosor = 0.03, bisel = 0.005, curva = 6) =>
  new ExtrudeGeometry(forma, { depth: grosor, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 1, curveSegments: curva }).translate(0, 0, z);
export const caja = (w, h, d, x, y, z, giro = 0) => new BoxGeometry(w, h, d).rotateZ(giro).translate(x, y, z);
const poli = (pts) => new Shape(pts.map(([x, y]) => new Vector2(x, y)));
const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const torno = (pts, seg) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);

/** Perfil de terreno f(x) de lado a lado. */
function loma(f, z, n = 34) {
  const w = medio(z) + 0.02, pts = [[-w, -0.02]];
  for (let i = 0; i <= n; i++) { const x = -w + (2 * w * i) / n; pts.push([x, f(x)]); }
  pts.push([w, -0.02]);
  return recorte(poli(pts), z);
}
// Nube de pan de oro: tres vetas redondeadas a distinto fondo
export function nube(x, y, z, k = 1, vuelta = 1) {
  const veta = (cx, cy, w, h) => { const s = new Shape(), r = h / 2; s.absarc(cx - w / 2 + r, cy, r, Math.PI / 2, Math.PI * 1.5); s.absarc(cx + w / 2 - r, cy, r, -Math.PI / 2, Math.PI / 2); s.closePath(); return s; };
  return [[0, 0.052, 0.17, 0.05, 0], [vuelta * 0.055, 0.008, 0.3, 0.054, 0.012], [vuelta * -0.05, -0.036, 0.2, 0.046, 0.004]].map(([a, b, w, h, d]) =>
    pieza(recorte(veta(a * k, b * k, w * k, h * k), d, 0.018, 0.007, 4).translate(x, y, z), "#f0ae3c", { c2: "#ffe39a", metal: 0.6, rough: 0.3, mundo: 0.5 }));
}

// Tejado imperial: faldón con teja en relieve, esquinas levantadas, cumbrera y alero
export function tejado(w, d, h, { teja = "#e09a1e", teja2 = "#ffcf62", alero = "#2f7a63", nu = 44 } = {}) {
  const nv = 4, pos = [], ind = [], g = new BufferGeometry(), hilera = Math.round(w * 46);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = (i / nu) * 2 - 1, v = j / nv, ax = w / 2 + (w * 0.27 - w / 2) * Math.pow(v, 0.72);
    pos.push(u * ax, h * (Math.pow(v, 1.55) + 0.36 * Math.pow(Math.abs(u), 7) * (1 - v) ** 2) + 0.005 * Math.cos(((i / nu) * hilera) * Math.PI * 2), d * (1 - v) * (1 + 0.1 * Math.pow(Math.abs(u), 7)));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ind.push(a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ind); g.computeVertexNormals();
  const borde = new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return new Vector3((u * w) / 2, h * 0.36 * Math.abs(u) ** 7 - 0.004, d * (1 + 0.1 * Math.abs(u) ** 7)); }));
  const r = [
    pieza(g, teja, { c2: teja2, metal: 0.35, rough: 0.34, mundo: 1 }),
    pieza(new TubeGeometry(borde, 24, h * 0.05 + 0.002, 5), ORO, { metal: 1, rough: 0.3, mundo: 0.6 }),
    pieza(caja(w * 0.55, h * 0.13, 0.03, 0, h * 1.02, 0), "#ffd16b", { metal: 0.8, rough: 0.3, mundo: 0.7 }),
    pieza(caja(w * 0.86, h * 0.2, d * 0.9, 0, -h * 0.11, d * 0.36), alero, { rough: 0.5, mundo: 1 }),
  ];
  for (const s of [-1, 1]) r.push(pieza(new SphereGeometry(h * 0.13, 8, 6).scale(0.8, 1.5, 0.8).translate(s * w * 0.275, h * 1.16, 0), ORO, { metal: 1, rough: 0.3, mundo: 0.6 }));
  // ménsulas dougong
  const nm = Math.round(w * 22);
  for (let i = 0; i <= nm; i++) r.push(pieza(caja(0.013, h * 0.17, 0.02, (i / nm - 0.5) * w * 0.82, -h * 0.13, d * 0.84), i % 2 ? "#e2b04a" : "#2e5da0", { rough: 0.5, mundo: 1 }));
  return r;
}
export const mover = (gs, x, y, z, k = 1) => gs.map((g) => (k !== 1 ? g.scale(k, k, k) : g).translate(x, y, z));

function hojaBambu(l, ancho) {
  const n = 4, pos = [], ind = [], g = new BufferGeometry();
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = ancho * Math.sin(Math.PI * Math.pow(t, 0.62)) * 0.5, y = -0.16 * l * t * t;
    pos.push(l * t, y + a, -a * 0.35, l * t, y, 0, l * t, y - a, -a * 0.35);
    if (i < n) for (const k of [0, 1]) { const q = i * 3 + k; ind.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
  }
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ind); g.computeVertexNormals();
  return g;
}
export function bambu(x, z, alto, r, giro, c1, c2, ramas, sem) {
  const az = azar(sem), pts = [], paso = 0.17 + r * 1.4, salida = [];
  for (let y = 0; y < alto; y += paso) pts.push([r * 1.02, y], [r * 0.95, y + 0.02], [r * 0.93, y + paso * 0.6], [r * 1.0, y + paso - 0.022], [r * 1.2, y + paso - 0.011]);
  const tallo = torno(pts, 9);
  salida.push(pieza(tallo, c1, { c2, rough: 0.3, mundo: 1 }));
  for (const [y, lado, k] of ramas) for (let i = 0; i < 5; i++) {
    const a = (-0.75 + i * 0.36 + az() * 0.2) * 1.0, l = (0.13 + az() * 0.07) * k, h = hojaBambu(l, 0.032 * k).rotateX(az() * 0.9 - 0.45).rotateZ(a);
    if (lado < 0) h.rotateY(Math.PI);
    salida.push(pieza(h.translate(lado * r, y + i * 0.006, r * 0.6), i % 2 ? c2 : c1, { rough: 0.42, mundo: 1 }));
  }
  return salida.map((g) => g.rotateZ(giro).translate(x, 0, z));
}

export function farol(x, y, z, r, luces, c = "#ff4a22", hilo = 0.2, seg = 20) {
  const perfil = (seg > 12 ? [[0.42, -0.86], [0.72, -0.7], [0.94, -0.36], [1, 0], [0.94, 0.36], [0.72, 0.7], [0.42, 0.86]] : [[0.42, -0.86], [0.88, -0.5], [1, 0], [0.88, 0.5], [0.42, 0.86]]).map(([a, b]) => [a * r, b * r]);
  const g = torno(perfil, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 - 0.07 * Math.abs(Math.cos((Math.atan2(p.getZ(i), p.getX(i)) * seg) / 4)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals();
  luces.push([x, y, z + r, r * 4.2, "#ff6a24", 0.34]);
  const aro = (yy) => torno([[0.36 * r, yy - 0.1 * r], [0.52 * r, yy - 0.08 * r], [0.52 * r, yy + 0.08 * r], [0.36 * r, yy + 0.1 * r]].slice(...(seg > 12 ? [0] : [1, 3])), seg > 12 ? 12 : 7);
  return [
    pieza(g, c, { c2: "#ff9a3a", rough: 0.42, emis: 0.42, mundo: 0.3, y0: r * 0.5, y1: -r * 1.2 }),
    pieza(aro(0.92 * r), ORO, { metal: 1, rough: 0.28, mundo: 0.4 }), pieza(aro(-0.92 * r), ORO, { metal: 1, rough: 0.28, mundo: 0.4 }),
    pieza(caja(0.004, hilo, 0.004, 0, r + hilo / 2, 0), "#3a120a", { mundo: 1 }),
    pieza(new CylinderGeometry(0.09 * r, 0.24 * r, 0.75 * r, seg > 12 ? 8 : 5, 1, true).translate(0, -1.4 * r, 0), "#f4b740", { rough: 0.6, emis: 0.12, mundo: 0.6 }),
  ].map((q) => q.translate(x, y, z));
}

const seno = (...ts) => (x) => ts.reduce((s, [a, f, p]) => s + a * Math.sin(x * f + p), 0);

const MUNDOS = {
  // Jardín de bambú al amanecer: colinas de té, un quiosco y el bosque en primer plano
  A1(luces) {
    const f1 = seno([0.09, 5, 0.6], [0.04, 11, 2]), f2 = seno([0.06, 6, 3], [0.025, 14, 1]), f3 = seno([0.035, 7, 5]), v = [];
    luces.push([0.1, 0.86, -0.588, 0.9, "#ff9a5a", 0.34]);
    v.push(pieza(new SphereGeometry(0.15, 28, 12).scale(1, 1, 0.22).translate(0.1, 0.86, -0.56), "#f2401f", { rough: 0.5, emis: 0.4, mundo: 0.3 }));
    v.push(pieza(loma((x) => 0.6 + f1(x), -0.55), "#d9ecc0", { c2: "#8fc79b", rough: 0.6, mundo: 1, filo: "#d9b45e" }));
    v.push(...nube(-0.24, 0.72, -0.47, 1.05), ...nube(0.34, 0.6, -0.45, 0.7, -1));
    v.push(pieza(loma((x) => 0.4 + f2(x), -0.44), "#a6d49c", { c2: "#4f9f69", rough: 0.55, mundo: 1, filo: "#e0b04c" }));
    // quiosco de té
    v.push(...mover([...tejado(0.36, 0.11, 0.12, { teja: "#1f6f5a", teja2: "#4fb08a", alero: "#a8281c", nu: 24 }),
      ...[-0.12, -0.045, 0.045, 0.12].map((x) => pieza(new CylinderGeometry(0.009, 0.009, 0.17, 8).translate(x, -0.11, 0.06), "#c22e1e", { rough: 0.35, mundo: 1 })),
      pieza(caja(0.3, 0.02, 0.12, 0, -0.2, 0.05), "#e9d6a8", { rough: 0.6, mundo: 1 }), pieza(caja(0.24, 0.016, 0.02, 0, -0.16, 0.09), "#c22e1e", { mundo: 1 })], 0.16, 0.58, -0.37));
    v.push(pieza(loma((x) => 0.27 + f3(x), -0.27), "#58a468", { c2: "#257349", rough: 0.5, mundo: 1, filo: "#e0b04c" }));
    // matas de té en dos hileras
    { const az = azar(9); for (let i = 0; i < 16; i++) { const x = -0.5 + i * 0.066 + (az() - 0.5) * 0.02, b = i % 2, r = 0.026 + az() * 0.014; v.push(pieza(new SphereGeometry(r, 7, 4, 0, 6.2832, 0, 1.6).scale(1.35, 0.95, 0.7).translate(x, 0.262 + f3(x) - b * 0.05, -0.225 + b * 0.03), b ? "#2f7d4a" : "#3f8f55", { c2: b ? "#5fae63" : "#7cc277", rough: 0.6, mundo: 1 })); } }
    v.push(...bambu(0.3, -0.24, 1.5, 0.02, -0.03, "#4f9b57", "#a4d17a", [[0.62, 1, 0.8], [0.9, -1, 0.9], [1.14, 1, 0.8]], 3));
    v.push(...bambu(-0.29, -0.2, 1.5, 0.022, 0.05, "#4f9b57", "#a4d17a", [[0.74, -1, 0.8], [1.02, 1, 0.9]], 8));
    v.push(pieza(loma((x) => 0.13 + 0.05 * Math.cos(x * 5.4) * -1 + 0.02 * Math.sin(x * 17), -0.12), "#1d6a42", { c2: "#0f4b2e", rough: 0.45, mundo: 1, filo: ORO }));
    v.push(...bambu(0.455, -0.09, 1.5, 0.034, -0.02, "#1f7a45", "#79bd5c", [[0.5, -1, 1.15], [0.82, -1, 1.3], [1.12, -1, 1.2]], 5));
    v.push(...bambu(-0.465, -0.08, 1.5, 0.036, 0.015, "#1f7a45", "#79bd5c", [[0.42, 1, 1.05], [0.93, 1, 1.35], [1.2, 1, 1.1]], 12));
    v.push(...bambu(-0.36, -0.13, 1.5, 0.02, 0.0, "#2f8a4d", "#8cc868", [[0.6, 1, 0.8]], 21));
    v.push(...nube(0.12, 0.13, -0.055, 1.0));
    return v;
  },
  // Festival de linternas: luna llena, casas encendidas, puente rojo sobre el canal y faroles
  A2(luces) {
    const v = [];
    luces.push([-0.18, 1.02, -0.588, 0.9, "#ffd890", 0.8], [0, 0.4, -0.4, 1.0, "#ff7a2a", 0.4]);
    v.push(pieza(new SphereGeometry(0.135, 28, 12).scale(1, 1, 0.22).translate(-0.18, 1.02, -0.56), "#d98f58", { c2: "#fff0c4", rough: 0.8, emis: 0.3, mundo: 0.35 }));
    v.push(pieza(loma((x) => 0.54 + 0.05 * Math.sin(x * 7) + 0.03 * Math.sin(x * 15 + 1), -0.55), "#b8473a", { c2: "#6a1f49", rough: 0.6, mundo: 1, filo: "#b87a3c" }));
    const casa = (x, y, z, w, h, k) => {
      v.push(pieza(caja(w, h, 0.05, x, y + h / 2, z), "#7e2036", { c2: "#4d1430", rough: 0.5, mundo: 1 }));
      const n = Math.max(2, Math.round(w / 0.07));
      for (let i = 0; i < n; i++) v.push(pieza(caja(0.036, h * 0.5, 0.01, x + ((i + 0.5) / n - 0.5) * w * 0.92, y + h * 0.48, z + 0.028), "#ffb648", { emis: 0.95, mundo: 0.4 }), pieza(caja(0.004, h * 0.5, 0.014, x + ((i + 0.5) / n - 0.5) * w * 0.92, y + h * 0.48, z + 0.03), "#5e1424", { mundo: 1 }));
      v.push(...mover(tejado(w * 1.35, 0.07, 0.085 * k, { teja: "#3d1a3f", teja2: "#7b3a63", alero: "#9c2a22", nu: 28 }), x, y + h + 0.015, z));
    };
    casa(-0.33, 0.42, -0.47, 0.26, 0.15, 1); casa(0.02, 0.44, -0.49, 0.2, 0.12, 0.9); casa(0.33, 0.42, -0.45, 0.3, 0.2, 1.15); casa(0.33, 0.665, -0.46, 0.18, 0.1, 0.9);
    v.push(...nube(-0.36, 0.78, -0.42, 0.75), ...nube(0.22, 1.0, -0.44, 0.85, -1));
    // canal con reflejos
    v.push(pieza(caja(1.1, 0.02, 0.42, 0, 0.27, -0.27).rotateX(0.0), "#3a1238", { rough: 0.12, metal: 0.3, mundo: 1 }));
    v.push(pieza(caja(1.1, 0.16, 0.03, 0, 0.35, -0.42), "#8e2f34", { c2: "#5a1a34", rough: 0.5, mundo: 1 }));
    { const az = azar(5); for (let i = 0; i < 26; i++) { const z = -0.38 + az() * 0.3; v.push(pieza(caja(0.05 + az() * 0.1, 0.004, 0.006, (az() - 0.5) * 0.95, 0.283, z), "#ff9a3c", { emis: 0.8, mundo: 0.3 })); } }
    // puente de arco con baranda
    const arco = (x) => 0.36 + 0.15 * (1 - (x / 0.5) ** 2), n = 24, s = new Shape();
    for (let i = 0; i <= n; i++) { const x = -0.52 + (1.04 * i) / n; s[i ? "lineTo" : "moveTo"](x, arco(x)); }
    for (let i = n; i >= 0; i--) { const x = -0.52 + (1.04 * i) / n; s.lineTo(x, arco(x) - 0.06 - 0.07 * Math.abs(x / 0.52) ** 3); }
    v.push(pieza(recorte(s, -0.25, 0.09, 0.005), "#c12a20", { c2: "#e8512c", rough: 0.35, mundo: 1, filo: ORO }));
    for (const [z, k] of [[-0.24, 0.8], [-0.155, 1]]) {
      for (let i = 0; i <= 10; i++) { const x = -0.48 + i * 0.096; v.push(pieza(caja(0.015, 0.09 * k, 0.015, x, arco(x) + 0.05 * k, z), "#a51d18", { rough: 0.35, mundo: 1 }), pieza(new SphereGeometry(0.012, 5, 3).translate(x, arco(x) + 0.105 * k, z), ORO, { metal: 1, rough: 0.3, mundo: 0.5 })); }
      for (const h of [0.045, 0.085]) v.push(pieza(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const x = -0.5 + i * 0.125; return new Vector3(x, arco(x) + h * k, z); })), 18, 0.006, 5), "#d8382a", { rough: 0.35, mundo: 1 }));
    }
    // cuerdas de farolillos y los tres grandes
    for (const [y, z, k, m] of [[1.12, -0.38, 0.034, 7], [0.9, -0.33, 0.03, 6]]) {
      const c = new CatmullRomCurve3([[-0.5, y + 0.06], [-0.2, y - 0.03], [0.2, y - 0.03], [0.53, y + 0.08]].map(([a, b]) => new Vector3(a, b, z)));
      v.push(pieza(new TubeGeometry(c, 16, 0.003, 4), "#e0a24a", { metal: 0.6, rough: 0.4, mundo: 0.6 }));
      for (let i = 0; i < m; i++) { const q = c.getPoint((i + 0.5) / m); v.push(...farol(q.x, q.y - k * 1.3, q.z, k, luces, i % 3 ? "#ff5a26" : "#ffa02e", 0.02, 12)); }
    }
    v.push(...farol(-0.34, 0.86, -0.1, 0.115, luces, "#f03a1e", 0.4), ...farol(0.39, 1.02, -0.12, 0.09, luces, "#ff6a24", 0.3), ...farol(0.2, 0.74, -0.06, 0.066, luces, "#ff8a2c", 0.6));
    v.push(pieza(loma((x) => 0.12 + 0.09 * Math.pow(Math.abs(x) / 0.55, 2.2), -0.09), "#4b142c", { c2: "#2c0a20", rough: 0.4, mundo: 1, filo: ORO }));
    for (const [x, k] of [[-0.42, 1], [-0.3, 0.8], [0.44, 1.05]]) v.push(...farol(x, 0.24 * k + 0.03, -0.03, 0.036 * k, luces, "#ff7a28", 0.0, 12));
    v.push(...nube(0.08, 0.1, -0.04, 0.95, -1));
    return v;
  },
  // Montañas de tinta: picos kársticos en la niebla, sol rojo, barca y pino en la roca
  B1(luces) {
    const v = [], az = azar(17);
    luces.push([0.2, 0.98, -0.588, 0.6, "#ff9a7a", 0.4]);
    v.push(pieza(new SphereGeometry(0.095, 24, 12).scale(1, 1, 0.22).translate(0.2, 0.98, -0.56), "#e8402c", { rough: 0.5, emis: 0.4, mundo: 0.3 }));
    // cada pico: columna redondeada con hombros
    const sierra = (picos, base, z, n = 80) => loma((x) => Math.max(base + 0.02 * Math.sin(x * 21 + z * 40) + 0.014 * Math.sin(x * 47), ...picos.map(([c, h, w]) => { const t = Math.abs(x - c) / w; return t > 1 ? 0 : base + (h - base) * Math.pow(1 - Math.pow(t, 2.6), 0.75) * (0.94 + 0.06 * Math.sin(x * 60 + c * 9)); })), z, n);
    v.push(pieza(sierra([[-0.4, 0.88, 0.14], [-0.17, 1.08, 0.12], [0.0, 0.84, 0.13], [0.14, 0.72, 0.13], [0.38, 0.95, 0.15]], 0.42, -0.55), "#eceadb", { c2: "#7da3bb", rough: 0.6, mundo: 1, filo: "#c9b27a" }));
    v.push(...nube(-0.3, 0.68, -0.48, 1.0), ...nube(0.28, 0.72, -0.48, 0.75, -1));
    v.push(pieza(sierra([[-0.45, 0.8, 0.15], [-0.28, 0.6, 0.13], [0.04, 0.55, 0.13], [0.2, 0.76, 0.13], [0.42, 0.92, 0.15]], 0.28, -0.42), "#dfe6e0", { c2: "#3d7091", rough: 0.55, mundo: 1, filo: "#d4b569" }));
    // cascada en el pico del medio
    v.push(pieza(caja(0.022, 0.34, 0.012, 0.185, 0.52, -0.385), "#f4fbff", { c2: "#dcefff", rough: 0.25, emis: 0.2, mundo: 0.7 }));
    v.push(pieza(sierra([[-0.36, 0.42, 0.16], [-0.14, 0.57, 0.13], [0.06, 0.32, 0.12], [0.3, 0.38, 0.12], [0.48, 0.6, 0.17]], 0.19, -0.3), "#a9c6ca", { c2: "#1c4867", rough: 0.5, mundo: 1, filo: ORO }));
    // agua
    v.push(pieza(caja(1.1, 0.02, 0.36, 0, 0.17, -0.2), "#7fa6b4", { rough: 0.1, metal: 0.35, mundo: 1 }));
    for (let i = 0; i < 16; i++) v.push(pieza(caja(0.06 + az() * 0.12, 0.004, 0.005, (az() - 0.5) * 0.95, 0.183, -0.32 + az() * 0.24), "#eef6f4", { rough: 0.2, emis: 0.15, mundo: 0.8 }));
    // barca con toldo y farol
    { const s = new Shape(); s.moveTo(-0.15, 0.05); s.quadraticCurveTo(0, -0.03, 0.15, 0.055); s.lineTo(0.125, 0.01); s.quadraticCurveTo(0, -0.045, -0.12, 0.005); s.closePath();
      const b = [pieza(recorte(s, -0.03, 0.06, 0.005), "#6b3417", { c2: "#a5602c", rough: 0.4, mundo: 1, filo: "#d49a45" }),
        pieza(new CylinderGeometry(0.052, 0.052, 0.12, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(-0.01, 0.012, 0), "#c98f45", { rough: 0.6, mundo: 1 }),
        pieza(caja(0.005, 0.15, 0.005, 0.1, 0.08, 0), "#4a2412", { mundo: 1 })];
      v.push(...b.map((g) => g.translate(0.02, 0.205, -0.17)), ...farol(0.12, 0.32, -0.17, 0.02, luces, "#ff6a2a", 0.01, 10)); }
    // roca y pino
    v.push(pieza(loma((x) => Math.max(0.05, x < -0.12 ? 0.05 + 0.42 * Math.pow(Math.min(1, (-0.12 - x) / 0.44), 0.8) + 0.02 * Math.sin(x * 40) : x > 0.3 ? 0.05 + 0.3 * (x - 0.3) + 0.012 * Math.sin(x * 44) : 0.05), -0.11, 60), "#3b6474", { c2: "#16323f", rough: 0.45, mundo: 1, filo: ORO }));
    const rama = (pts, r) => v.push(pieza(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 14, r, 6), "#5b3018", { rough: 0.6, mundo: 1 }));
    rama([[-0.44, 0.4, -0.07], [-0.4, 0.56, -0.05], [-0.46, 0.72, -0.05], [-0.36, 0.88, -0.04], [-0.3, 0.98, -0.04]], 0.019);
    rama([[-0.43, 0.66, -0.05], [-0.3, 0.7, -0.03], [-0.16, 0.66, -0.02]], 0.011);
    rama([[-0.4, 0.8, -0.05], [-0.5, 0.86, -0.04]], 0.01);
    for (const [x, y, z, r] of [[-0.29, 1.02, -0.04, 0.14], [-0.4, 0.95, -0.06, 0.1], [-0.15, 0.695, -0.02, 0.12], [-0.27, 0.74, -0.03, 0.085], [-0.48, 0.88, -0.03, 0.09], [-0.17, 0.95, -0.05, 0.08]])
      for (let i = 0; i < 5; i++) { const a = az() * 6.3, q = i ? r * 0.55 : 0; v.push(pieza(new SphereGeometry(r * (i ? 0.52 : 0.75), 8, 5).scale(1, 0.4, 0.5).translate(x + Math.cos(a) * q, y + Math.abs(Math.sin(a)) * q * 0.22, z + Math.sin(a) * q * 0.4), i % 2 ? "#2f6b4c" : "#1e5340", { c2: "#6ba572", rough: 0.65, mundo: 1 })); }
    // grullas
    for (const [x, y, k] of [[-0.02, 1.12, 1], [0.1, 1.18, 0.75], [-0.1, 1.2, 0.6]]) { const s = poli([[-0.07, 0.03], [-0.03, 0.034], [0, 0.006], [0.03, 0.036], [0.075, 0.026], [0.03, 0.018], [0.006, -0.012], [-0.006, -0.012], [-0.03, 0.016]].map(([a, b]) => [a * k, b * k])); v.push(pieza(recorte(s, 0, 0.004, 0.002).rotateZ(0.12).translate(x, y, -0.4), "#ffffff", { rough: 0.5, mundo: 0.8 })); }
    v.push(...nube(0.27, 0.1, -0.05, 0.95, -1));
    return v;
  },
  // Ciudad Prohibida de noche: palacio de dos aleros sobre terrazas de mármol
  B2(luces) {
    const v = [];
    luces.push([-0.375, 1.185, -0.588, 0.66, "#ffd9a0", 0.95], [0, 0.52, -0.22, 0.9, "#ff9a3a", 0.45]);
    v.push(pieza(new SphereGeometry(0.088, 24, 12).scale(1, 1, 0.3).translate(-0.375, 1.185, -0.56), "#cf8a68", { c2: "#fff0cc", rough: 0.8, emis: 0.28, mundo: 0.35 }));
    v.push(pieza(loma((x) => 0.6 + 0.05 * Math.sin(x * 9 + 1) + 0.03 * Math.sin(x * 19), -0.55), "#7a3f86", { c2: "#3d2168", rough: 0.6, mundo: 1, filo: "#a8743c" }));
    for (const s of [-1, 1]) {
      v.push(...mover(tejado(0.3, 0.08, 0.09, { teja: "#a8661c", teja2: "#d9963a", nu: 26 }), s * 0.4, 0.64, -0.5));
      v.push(pieza(caja(0.22, 0.2, 0.06, s * 0.4, 0.52, -0.48), "#7c1a34", { rough: 0.4, mundo: 1 }));
      for (const x of [-0.06, 0, 0.06]) v.push(pieza(caja(0.034, 0.07, 0.01, s * 0.4 + x, 0.55, -0.447), "#ffb24a", { emis: 0.8, mundo: 0.4 }));
    }
    v.push(...nube(0.33, 0.92, -0.46, 0.9, -1), ...nube(-0.4, 0.8, -0.46, 0.65));
    // cuerpo alto
    v.push(...mover(tejado(0.62, 0.13, 0.15), 0, 0.95, -0.36));
    v.push(pieza(caja(0.44, 0.09, 0.1, 0, 0.88, -0.31), "#a81c24", { rough: 0.35, mundo: 1 }));
    for (let i = 0; i < 7; i++) v.push(pieza(caja(0.036, 0.055, 0.01, -0.18 + i * 0.06, 0.885, -0.257), "#ffc060", { emis: 0.95, mundo: 0.4 }));
    // cartela del palacio
    v.push(pieza(caja(0.085, 0.075, 0.012, 0, 0.955, -0.2), "#1c3f86", { rough: 0.3, mundo: 1 }), pieza(caja(0.097, 0.087, 0.008, 0, 0.955, -0.204), ORO, { metal: 1, rough: 0.3, mundo: 0.5 }));
    // cuerpo bajo con columnas
    v.push(...mover(tejado(0.94, 0.17, 0.15, { nu: 72 }), 0, 0.68, -0.32));
    v.push(pieza(caja(0.74, 0.25, 0.06, 0, 0.53, -0.27), "#8f1524", { rough: 0.4, mundo: 1 }));
    for (let i = 0; i < 6; i++) {
      const x = -0.3 + i * 0.12, puerta = i === 2 || i === 3;
      v.push(pieza(caja(puerta ? 0.075 : 0.07, puerta ? 0.19 : 0.13, 0.012, x, puerta ? 0.5 : 0.53, -0.236), "#ffb552", { c2: "#ffd98a", emis: 0.9, mundo: 0.4 }));
      for (let k = -1; k <= 1; k++) v.push(pieza(caja(0.004, puerta ? 0.19 : 0.13, 0.016, x + k * 0.02, puerta ? 0.5 : 0.53, -0.234), "#7a1420", { mundo: 1 }));
      v.push(pieza(caja(0.075, 0.004, 0.016, x, 0.53, -0.234), "#7a1420", { mundo: 1 }));
    }
    for (let i = 0; i < 8; i++) { const x = -0.385 + i * 0.11; v.push(pieza(new CylinderGeometry(0.015, 0.015, 0.25, 10).translate(x, 0.53, -0.185), "#d42a24", { rough: 0.28, mundo: 1 }), pieza(new CylinderGeometry(0.022, 0.024, 0.02, 10).translate(x, 0.412, -0.185), "#f1e4c8", { rough: 0.5, mundo: 1 })); }
    // terrazas de mármol con balaustrada
    for (const [y, w, z, h] of [[0.36, 0.92, -0.17, 0.06], [0.28, 1.02, -0.11, 0.07], [0.19, 1.1, -0.05, 0.08]]) {
      v.push(pieza(caja(w, h, 0.3, 0, y, z - 0.14), "#c9b38e", { c2: "#fbf0d6", rough: 0.45, mundo: 1 }), pieza(caja(w + 0.012, 0.01, 0.3, 0, y + h / 2, z - 0.134), "#fff6e0", { rough: 0.4, mundo: 1 }));
      const n = Math.round(w / 0.066);
      for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * (w - 0.02); if (Math.abs(x) > 0.15) v.push(pieza(caja(0.013, 0.05, 0.013, x, y + h / 2 + 0.028, z), "#fff3d8", { rough: 0.4, mundo: 1 })); }
      for (const s of [-1, 1]) v.push(pieza(caja(w / 2 - 0.15, 0.009, 0.009, s * (w / 4 + 0.075), y + h / 2 + 0.043, z), "#fff3d8", { rough: 0.4, mundo: 1 }));
    }
    // escalinata y alfombra roja
    for (let i = 0; i < 10; i++) { const y = 0.385 - i * 0.027, z = -0.16 + i * 0.0165, w = 0.25 + i * 0.008; v.push(pieza(caja(w, 0.028, 0.03, 0, y, z), "#f3e4c4", { rough: 0.45, mundo: 1 }), pieza(caja(w * 0.52, 0.03, 0.031, 0, y + 0.001, z + 0.001), "#c4161f", { rough: 0.6, mundo: 1 }), pieza(caja(w * 0.58, 0.029, 0.03, 0, y + 0.0005, z + 0.0005), ORO, { metal: 1, rough: 0.35, mundo: 0.6 })); }
    for (const s of [-1, 1]) v.push(...farol(s * 0.27, 0.27, -0.02, 0.034, luces, "#ff7a2a", 0, 12), pieza(caja(0.012, 0.16, 0.012, s * 0.27, 0.13, -0.02), "#7a1420", { mundo: 1 }));
    v.push(pieza(loma(() => 0.09, -0.045), "#4a1c5a", { c2: "#2a0d40", rough: 0.35, mundo: 1, filo: ORO }));
    v.push(...nube(-0.33, 0.13, -0.02, 0.9), ...nube(0.38, 0.1, -0.02, 0.75, -1));
    return v;
  },
};
export const mundo = (nivel, luces) => MUNDOS[nivel](luces);

const CIELO = {
  A1: ["#f7c98f", "#ffe9bd", "#e9f2cf"], A2: ["#1d0b34", "#6a1a49", "#e06a34"], B1: ["#9fbccb", "#e9e6d3", "#f6eedb"], B2: ["#170c3a", "#4a2378", "#c9688a"],
};
/** Cielo pintado: degradado, veladuras de pincel ancho y polvo de oro. */
export function cielo(x, X, Y, S, nivel) {
  const az = azar(nivel.charCodeAt(0) * 7 + +nivel[1]), c = CIELO[nivel], noche = nivel === "A2" || nivel === "B2";
  x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); x.translate(X, Y);
  const g = x.createLinearGradient(0, 0, 0, S * 0.7);
  c.forEach((k, i) => g.addColorStop([0, 0.5, 1][i], k)); x.fillStyle = g; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) { // veladuras
    x.globalAlpha = 0.05 + az() * 0.07; x.strokeStyle = az() > 0.5 ? "#fff3d0" : noche ? "#120628" : "#d99a6a"; x.lineWidth = 3 + az() * 16; x.lineCap = "round";
    const y = az() * S * 0.8, px = az() * S; x.beginPath(); x.moveTo(px - 160, y); x.bezierCurveTo(px - 40, y - 14 + az() * 28, px + 50, y - 12 + az() * 24, px + 170, y + az() * 10); x.stroke();
  }
  for (let i = 0; i < (noche ? 90 : 45); i++) { x.globalAlpha = 0.35 + az() * 0.6; x.fillStyle = noche ? "#ffe9b8" : "#e3ab45"; const r = 0.6 + az() ** 3 * 2.6; x.beginPath(); x.arc(az() * S, az() * S * 0.62, r, 0, 7); x.fill(); }
  // la caja oscurece los bordes del fondo
  x.globalAlpha = 1;
  const s = x.createRadialGradient(S / 2, S * 0.42, S * 0.3, S / 2, S * 0.42, S * 0.75); s.addColorStop(0, "rgba(30,4,8,0)"); s.addColorStop(1, "rgba(30,4,8,.62)"); x.fillStyle = s; x.fillRect(0, 0, S, S);
  x.restore();
}
