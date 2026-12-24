// v34 · Piezas de laca recortada con el canto de oro para el biombo (biombo.js) y para los fondos de scripts/mundos-nivel.
// Todo va en una sola geometría por hoja: color, metal, brillo y luz viajan en cada vértice (aM = metal, aspereza, luz propia, mundo).
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3,
} from "three";

export const HUECO = { an: 1.12, al: 1.32, fondo: 0.6 };
export const ORO = "#f0b94e";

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
const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const torno = (pts, seg) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);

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

