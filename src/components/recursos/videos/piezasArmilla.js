// v34 · Piezas de la esfera armilar que se modelan aparte: anillos, dragones, nube y farolillo.
import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh,
  Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const V = (a) => new Vector3(...a);
export const unir = (gs) => mergeGeometries(gs.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(k)) q.deleteAttribute(k); return q; }));

/** Anillo de sección rectangular con cantos biselados, tumbado en el plano XZ. */
export function anillo(ri, re, alto, bisel = 0.012, vueltas = 128) {
  const a = alto / 2, b = bisel;
  const p = [[ri, -a + b], [ri + b, -a], [re - b, -a], [re, -a + b], [re, a - b], [re - b, a], [ri + b, a], [ri, a - b], [ri, -a + b]].map((v) => new Vector2(...v));
  // cada tramo por separado: así los cantos quedan vivos
  const g = [];
  for (let i = 0; i < p.length - 1; i++) g.push(new LatheGeometry([p[i], p[i + 1]], vueltas));
  const u = unir(g), uv = u.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, uv.getY(i));
  return u;
}
/** Banda para el limbo: "plano" (cara de arriba) o "canto" (cara de fuera). u da la vuelta, v cruza el ancho. */
export function banda(ri, re, y, vueltas = 160) {
  const g = new LatheGeometry([new Vector2(ri, y[0]), new Vector2(re, y[1])], vueltas), uv = g.attributes.uv;
  return uv.needsUpdate = true, g;
}

/** Tubo de grosor variable. */
export function tubo(puntos, radio, largo = 60, lados = 14, rep = 5) {
  const c = new CatmullRomCurve3(puntos.map(V)), f = c.computeFrenetFrames(largo), pos = [], nor = [], uv = [], idx = [], P = new Vector3(), N = new Vector3();
  for (let i = 0; i <= largo; i++) {
    const t = i / largo, r = radio(t);
    c.getPointAt(t, P);
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * Math.PI * 2;
      N.set(0, 0, 0).addScaledVector(f.normals[i], Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a));
      pos.push(P.x + N.x * r, P.y + N.y * r, P.z + N.z * r); nor.push(N.x, N.y, N.z); uv.push(j / lados, t * rep);
    }
  }
  for (let i = 0; i < largo; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.userData.curva = c;
  return g;
}
const fila = (g, p, [rx, ry, rz] = [0, 0, 0], s = [1, 1, 1]) => g.scale(...[].concat(s, s, s).slice(0, 3)).rotateX(rx).rotateY(ry).rotateZ(rz).translate(...p);

/** Dragón que trepa por la pata (plano XY, +X hacia fuera) y sostiene el horizonte. Devuelve [cuerpo, adornos]. */
export function dragon() {
  const camino = [[1.02, -1.86, 0.2], [0.78, -1.76, 0.12], [0.86, -1.5, -0.1], [1.2, -1.36, -0.08], [1.42, -1.12, 0.08], [1.28, -0.84, 0.1], [1.1, -0.62, 0], [1.16, -0.36, -0.03], [1.42, -0.26, 0], [1.6, -0.32, 0]];
  const r = (t) => 0.016 + 0.1 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.55) * (t > 0.75 ? 1 - (t - 0.75) * 1.1 : 1);
  const cuerpo = tubo(camino, r, 90, 16, 9), c = cuerpo.userData.curva, oro = [];
  // cresta
  for (let i = 4; i < 38; i++) {
    const t = i / 40, p = c.getPointAt(t), d = c.getTangentAt(t), n = new Vector3(-d.y, d.x, 0).normalize(), s = 0.05 + 0.055 * Math.sin(t * Math.PI);
    if (t > 0.5) n.multiplyScalar(-1).x = Math.abs(n.x);
    const k = r(t) + s * 0.3;
    oro.push(fila(new ConeGeometry(s * 0.34, s, 5), [p.x + n.x * k, p.y + n.y * k, p.z], [0, 0, Math.atan2(-n.x, n.y) - 0.35]));
  }
  // cola en llama
  for (const a of [-0.5, 0, 0.5]) oro.push(fila(new ConeGeometry(0.035, 0.22, 6), [1.1, -1.84 + a * 0.09, 0.22], [0, 0, -1.5 + a]));
  // patas con garras: dos en la columna, dos agarradas al anillo
  for (const [a, b] of [[[1.2, -1.36, 0.05], [1.12, -1.6, 0.18]], [[1.2, -1.36, -0.15], [1.3, -1.6, -0.24]], [[1.14, -0.5, 0.08], [1.3, -0.1, 0.17]], [[1.14, -0.5, -0.08], [1.3, -0.1, -0.17]]]) {
    const m = [(a[0] + b[0]) / 2 + 0.13, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + (b[2] > 0 ? 0.06 : -0.06)], q = b[1] < a[1] ? -1 : 1;
    oro.push(tubo([a, m, b], (t) => 0.05 - 0.022 * t, 12, 8, 1));
    for (const z of [-0.04, 0, 0.04]) oro.push(tubo([b, [b[0] + 0.05, b[1] + 0.02 * q, b[2] + z], [b[0] + 0.09, b[1] - 0.015 * q, b[2] + z * 1.4]], (t) => 0.018 * (1 - t * 0.9), 6, 6, 1));
  }
  // cabeza: cráneo, morro, mandíbula abierta, cuernos, cejas, melena y bigotes
  const h = [1.6, -0.32, 0];
  const P = (x, y, z = 0) => [h[0] + x, h[1] + y, z];
  oro.push(fila(new SphereGeometry(0.1, 18, 14), P(0.02, 0.02), [0, 0, -0.2], [1.15, 0.92, 0.95]));
  oro.push(fila(new SphereGeometry(0.075, 16, 12), P(0.15, -0.005), [0, 0, -0.15], [1.45, 0.62, 0.95]));
  oro.push(fila(new SphereGeometry(0.036, 12, 10), P(0.245, 0.035), [0, 0, 0], [1, 0.9, 1.5]));
  oro.push(fila(new SphereGeometry(0.06, 14, 10), P(0.11, -0.095), [0, 0, -0.5], [1.7, 0.4, 0.85]));
  for (const s of [-1, 1]) {
    oro.push(tubo([P(0, 0.08, s * 0.045), P(-0.1, 0.17, s * 0.09), P(-0.24, 0.2, s * 0.12), P(-0.33, 0.27, s * 0.12)], (t) => 0.023 * (1 - t * 0.75), 16, 8, 1));
    oro.push(tubo([P(-0.14, 0.18, s * 0.1), P(-0.17, 0.25, s * 0.12), P(-0.23, 0.29, s * 0.13)], (t) => 0.014 * (1 - t * 0.8), 8, 6, 1));
    oro.push(fila(new SphereGeometry(0.032, 10, 8), P(0.075, 0.075, s * 0.062), [0, 0, 0.3], [1.5, 0.7, 0.8]));
    for (let i = 0; i < 5; i++) oro.push(fila(new ConeGeometry(0.03, 0.17, 5), P(-0.09 - i * 0.014, 0.06 - i * 0.045, s * (0.075 + 0.01 * i)), [s * 0.45, 0, 1.25 + i * 0.22]));
    oro.push(tubo([P(0.22, 0.01, s * 0.055), P(0.3, -0.06, s * 0.13), P(0.23, -0.16, s * 0.18), P(0.29, -0.25, s * 0.2)], (t) => 0.01 * (1 - t * 0.7), 16, 6, 1));
    for (const x of [0.13, 0.21]) oro.push(fila(new ConeGeometry(0.011, 0.045, 5), P(x, -0.052, s * 0.04), [Math.PI, 0, 0]));
  }
  oro.push(tubo([P(0.16, -0.12), P(0.14, -0.2, 0.02), P(0.19, -0.27, 0)], (t) => 0.02 * (1 - t * 0.9), 8, 6, 1));
  return [cuerpo, unir(oro)];
}

/** Voluta plana de nube ruyi hecha de hilo, para el pilar y la base. */
export function voluta(R, r, giro = 1) {
  const p = [];
  for (let i = 0; i <= 30; i++) { const q = i / 30, a = q * 9, k = R * (1 - q * 0.86); p.push(new Vector3(giro * Math.cos(a) * k, Math.sin(a) * k, 0)); }
  return new TubeGeometry(new CatmullRomCurve3(p), 46, r, 7);
}

/** Nube de la buena suerte 祥云 con cola, y el bastón de aros de oro cruzado encima. */
export function nube(mNube, mHilo, mLaca) {
  const g = new Group(), f = new Shape();
  f.moveTo(-0.62, -0.03);
  f.bezierCurveTo(-0.48, -0.045, -0.36, -0.1, -0.26, -0.1);
  f.lineTo(0.2, -0.1);
  f.bezierCurveTo(0.35, -0.1, 0.35, 0.07, 0.22, 0.075);
  f.bezierCurveTo(0.24, 0.17, 0.12, 0.19, 0.08, 0.13);
  f.bezierCurveTo(0.06, 0.26, -0.14, 0.27, -0.15, 0.12);
  f.bezierCurveTo(-0.22, 0.17, -0.3, 0.11, -0.27, 0.04);
  f.bezierCurveTo(-0.36, 0.03, -0.46, 0.0, -0.62, -0.03);
  const cuerpo = new ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.06, bevelSegments: 8, curveSegments: 18 });
  cuerpo.translate(0, 0, -0.025);
  const hilos = [];
  for (const z of [0.088, -0.088]) {
    hilos.push(voluta(0.075, 0.0085).translate(-0.035, 0.12, z), voluta(0.062, 0.0085).translate(0.215, -0.015, z), voluta(0.05, 0.0075, -1).translate(-0.205, 0.045, z), voluta(0.045, 0.0075).translate(0.13, 0.085, z));
    for (const y of [-0.045, -0.075]) hilos.push(new TubeGeometry(new CatmullRomCurve3([[-0.5, y * 0.55, z * 0.8], [-0.25, y, z], [0.05, y - 0.005, z], [0.14, y * 0.8, z]].map(V)), 24, 0.0065, 6));
  }
  const baston = new Group(), palo = new CylinderGeometry(0.017, 0.017, 0.62, 14);
  const cabos = unir([-1, 1].flatMap((s) => [new CylinderGeometry(0.024, 0.024, 0.11, 14).translate(0, s * 0.3, 0), new TorusGeometry(0.024, 0.006, 8, 18).rotateX(Math.PI / 2).translate(0, s * 0.245, 0), new TorusGeometry(0.024, 0.006, 8, 18).rotateX(Math.PI / 2).translate(0, s * 0.35, 0)]));
  baston.add(new Mesh(palo, mLaca), new Mesh(cabos, mHilo));
  baston.rotation.z = -1.12; baston.position.set(0.02, 0.24, 0.0);
  g.add(new Mesh(cuerpo, mNube), new Mesh(unir(hilos), mHilo), baston);
  return g;
}

/** Farolillo de seda con costillas. Origen en el centro del cuerpo. */
export function farol(mSeda, mOro) {
  const g = new Group(), p = [];
  for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI; p.push(new Vector2(0.03 + 0.052 * Math.cos(a), Math.sin(a) * 0.058)); }
  const c = new LatheGeometry(p, 40), q = c.attributes.position;
  for (let i = 0; i < q.count; i++) { const k = 1 - 0.07 * Math.abs(Math.cos(Math.atan2(q.getZ(i), q.getX(i)) * 5)); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); }
  c.computeVertexNormals();
  const oro = [new CylinderGeometry(0.034, 0.038, 0.016, 20).translate(0, 0.064, 0), new CylinderGeometry(0.038, 0.034, 0.016, 20).translate(0, -0.064, 0), new TorusGeometry(0.016, 0.004, 6, 16).translate(0, 0.086, 0), new SphereGeometry(0.01, 10, 8).translate(0, -0.082, 0), new CylinderGeometry(0.009, 0.014, 0.06, 10).translate(0, -0.118, 0)];
  g.add(new Mesh(c, mSeda), new Mesh(unir(oro), mOro));
  return g;
}
