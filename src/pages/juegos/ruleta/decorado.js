// v40 · Ruleta · lo que rodea a la rueda: embarcadero de madera, faroles que se mecen, farolillos del cielo, pétalos y el pergamino.
import { AdditiveBlending, CanvasTexture, CylinderGeometry, Color, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, SphereGeometry, SRGBColorSpace, Vector2, Vector3, Euler, BufferAttribute } from "three";
import { lienzo, ruido } from "../../../components/tres/relieve.js";
import { fundir, halo, junquillo, KAITI, mover, TAU, torno, tubo } from "../../../components/juegos/tres/taller-feria.js";

export const SUELO = -1.62;
const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), E = new Vector3(), EU = new Euler();

/** Farol de papel: panza con gajos, más claro abajo, donde está la llama. Colores por vértice, sin luces. */
function geoFarol(lados = 24) {
  const perfil = [[0.12, -0.42], [0.3, -0.38], [0.43, -0.22], [0.48, 0], [0.43, 0.22], [0.3, 0.38], [0.12, 0.42]].map(([x, y]) => new Vector2(x, y));
  const g = new LatheGeometry(perfil, lados), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.round((Math.atan2(z, x) / TAU) * lados), gajo = a % 2 ? 1 : 0.88; p.setXYZ(i, x * gajo, y, z * gajo);
    const l = Math.exp(-((y + 0.14) ** 2) * 7), k = (0.34 + 0.9 * l) * (a % 2 ? 1 : 0.6); c[i * 3] = k * 1.25; c[i * 3 + 1] = k * (0.42 + 0.4 * l); c[i * 3 + 2] = k * (0.1 + 0.26 * l * l);
  }
  g.setAttribute("color", new BufferAttribute(c, 3)); return g;
}
const tapa = (g, r, y, h, col) => { const t = new CylinderGeometry(r, r * 1.15, h, 14).translate(0, y, 0), n = t.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(col, i * 3); t.setAttribute("color", new BufferAttribute(c, 3)); return t; };
function unir(lista) { // conserva el color por vértice (fundir() lo tira)
  const l = lista.map((g) => g.toNonIndexed()), n = l.reduce((s, g) => s + g.attributes.position.count, 0), r = new PlaneGeometry(); r.setIndex(null);
  for (const [k, t] of [["position", 3], ["normal", 3], ["uv", 2], ["color", 3]]) { const a = new Float32Array(n * t); let o = 0; for (const g of l) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } r.setAttribute(k, new BufferAttribute(a, t)); }
  l.forEach((g) => g.dispose()); lista.forEach((g) => g.dispose()); return r;
}
const farolEntero = () => unir([geoFarol(), tapa(0, 0.15, 0.44, 0.07, [0.5, 0.26, 0.04]), tapa(0, 0.14, -0.44, 0.07, [0.5, 0.26, 0.04]), tapa(0, 0.028, -0.64, 0.34, [0.75, 0.05, 0.03])]);

function maderas(S = 1024) {
  const c = lienzo(S), x = c.getContext("2d"), v = ruido(S, S, 5, 3, 5), n = 13, img = x.createImageData(S, S), d = img.data;
  for (let y = 0, i = 0; y < S; y++) for (let k = 0; k < S; k++, i++) {
    const t = (y / S) * n, tabla = Math.floor(t), f = t - tabla, junta = Math.min(f, 1 - f) < 0.022 ? 0.18 : 1, z = Math.sin(tabla * 12.9) * 43758.5, tono = 0.72 + 0.4 * (z - Math.floor(z));
    const largo = (k / S + (tabla % 2) * 0.27 + tabla * 0.11) % 0.5, corte = largo < 0.004 ? 0.25 : 1, veta = 0.8 + 0.34 * Math.sin(f * 16 + v[i] * 26) * 0.5 + 0.2 * (v[(i * 7) % v.length] - 0.5), l = tono * veta * junta * corte;
    d[i * 4] = 150 * l; d[i * 4 + 1] = 82 * l; d[i * 4 + 2] = 42 * l; d[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export class Decorado {
  constructor(escena, { oro, laca, ligero }) {
    this.g = new Group(); escena.add(this.g);
    const pon = (g, m, padre = this.g, sombra = false) => { const q = new Mesh(g, m); q.receiveShadow = true; q.castShadow = sombra; padre.add(q); return q; };
    const R = 1.98, H = 0.2;
    const tablas = maderas(ligero ? 512 : 1024), mSuelo = new MeshStandardMaterial({ map: tablas, bumpMap: tablas, bumpScale: 1.4, roughness: 0.42, metalness: 0, envMapIntensity: 0.55 });
    pon(new CylinderGeometry(R, R, 0.02, 80).translate(0, SUELO - 0.01, 0), mSuelo);
    pon(new CylinderGeometry(R, R - 0.05, H, 80, 1, true).translate(0, SUELO - H / 2 - 0.02, 0), laca);
    const aro = (r, g, y) => junquillo(r, g, 0, 100, 8).rotateX(-Math.PI / 2).translate(0, y, 0);
    pon(fundir([aro(R, 0.028, SUELO - 0.01), aro(R - 0.04, 0.02, SUELO - H - 0.02), aro(1.62, 0.008, SUELO + 0.002)]), oro);
    const pilotes = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; pilotes.push(new CylinderGeometry(0.06, 0.06, 1.6, 10).translate(Math.sin(a) * (R - 0.16), SUELO - H - 0.8, Math.cos(a) * (R - 0.16))); }
    pon(fundir(pilotes), new MeshStandardMaterial({ color: "#3a1a10", roughness: 0.8 }));
    // luz de la rueda sobre la madera: respira con ella
    this.charco = new Mesh(new PlaneGeometry(3.7, 3.7).rotateX(-Math.PI / 2).translate(0, SUELO + 0.006, 0.25), new MeshBasicMaterial({ map: halo([[0, "rgba(255,170,80,.85)"], [0.4, "rgba(255,120,40,.35)"], [1, "rgba(255,90,20,0)"]]), blending: AdditiveBlending, transparent: true, depthWrite: false }));
    this.g.add(this.charco);
    // cuatro postes de laca con su farol
    this.mFarol = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }); this.mFarol.color.setScalar(2.1);
    const poste = [], dorado = [], farol = farolEntero(); this.colgados = [];
    for (const [x, z, s] of [[-1.62, 0.78, 1], [1.62, 0.78, -1], [-1.55, -0.95, 1], [1.55, -0.95, -1]]) {
      const alto = z > 0 ? 1.02 : 1.2, y = SUELO + alto;
      poste.push(new CylinderGeometry(0.036, 0.042, alto, 14).translate(x, SUELO + alto / 2, z));
      dorado.push(mover(new SphereGeometry(0.058, 16, 12), x, y + 0.03, z), aro(0.052, 0.014, SUELO + 0.03).translate(x, 0, z), aro(0.044, 0.012, SUELO + alto * 0.86).translate(x, 0, z), tubo([[x, y - 0.08, z], [x - s * 0.12, y + 0.03, z], [x - s * 0.27, y + 0.015, z], [x - s * 0.3, y - 0.05, z]], 0.012, 24, 6));
      const c = new Group(); c.position.set(x - s * 0.3, y - 0.05, z); c.userData.f = x * 3 + z; const m = new Mesh(farol, this.mFarol); m.scale.setScalar(0.3); m.position.y = -0.2; c.add(m); this.g.add(c); this.colgados.push(c);
    }
    pon(fundir(poste), laca, this.g, true); pon(fundir(dorado), oro, this.g, true);
    // farolillos que suben al cielo
    this.n = ligero ? 26 : 44; this.mCielo = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }); this.cielo = new InstancedMesh(farol, this.mCielo, this.n); this.cielo.frustumCulled = false; const col = new Color();
    this.sueltos = Array.from({ length: this.n }, (_, i) => { const a = ((i * 0.618) % 1) * 2 - 1, z = -3 - ((i * 0.37) % 1) * 13; this.cielo.setColorAt(i, col.setRGB(...(i % 5 === 3 ? [2, 1.1, 1.7] : [2.1, 2, 1.8]))); return { x: a, z, y: (i * 0.77) % 1, v: 0.6 + ((i * 0.31) % 1) * 0.8, f: i * 1.7, s: 0.26 + ((i * 0.53) % 1) * 0.2, e: 0 }; });
    escena.add(this.cielo);
    // pétalos del cerezo, que el viento de la rueda se lleva
    this.np = ligero ? 22 : 46; const petalo = new PlaneGeometry(0.05, 0.034, 2, 1); { const p = petalo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.4); }
    this.petalos = new InstancedMesh(petalo, new MeshBasicMaterial({ color: "#ff9db4", side: DoubleSide }), this.np); this.petalos.frustumCulled = false; escena.add(this.petalos);
    this.hojas = Array.from({ length: this.np }, () => ({ x: Math.random() * 8 - 4, y: Math.random() * 5 - 1.6, z: Math.random() * 4.5 - 2.5, f: Math.random() * TAU, v: 0.6 + Math.random() * 0.7, g: 0 }));
    this.viento = 0; this.t = 4;
  }
  paso(dt, { luz, vel, ancho, fiesta, quieto }) {
    this.t += dt; const t = this.t; this.viento += (Math.min(1, Math.abs(vel) / 12) - this.viento) * Math.min(1, dt * 1.8); const v = this.viento;
    for (const c of this.colgados) { const f = c.userData.f; c.rotation.z = Math.sin(t * 1.5 + f) * 0.05 + v * Math.sin(t * 7 + f) * 0.16 + v * 0.2 * Math.sign(c.position.x); c.rotation.x = Math.sin(t * 1.1 + f * 2) * 0.05 + v * Math.cos(t * 6 + f) * 0.1; }
    this.mFarol.color.setScalar(2.05 + 0.12 * Math.sin(t * 9) * Math.sin(t * 5.3) + fiesta * 0.5);
    const cuantos = 7 + luz * (this.n - 7) + fiesta * 30;
    this.sueltos.forEach((o, i) => {
      o.e += ((i < cuantos ? 1 : 0) - o.e) * (quieto ? 1 : Math.min(1, dt * 1.2)); o.y += dt * 0.017 * o.v * (1 + fiesta * 2.5); if (o.y > 1) o.y -= 1; const prof = 9 - o.z, borde = Math.min(1, o.y * 6, (1 - o.y) * 6);
      P.set(o.x * ancho * prof * 0.62 + Math.sin(t * 0.3 + o.f) * 0.25, -1.2 + o.y * prof * 0.72, o.z); EU.set(0, o.f, Math.sin(t * 0.8 + o.f) * 0.1);
      this.cielo.setMatrixAt(i, M.compose(P, Q.setFromEuler(EU), E.setScalar(o.s * o.e * borde + 1e-4)));
    });
    this.cielo.instanceMatrix.needsUpdate = true;
    this.hojas.forEach((o, i) => {
      const r = Math.hypot(o.x, o.y) + 0.3, giro = (v * 5) / (r + 0.6); o.x += dt * (0.28 * o.v + 0.2 * Math.sin(t + o.f) + (o.y / r) * giro); o.y += dt * (-0.24 * o.v - (o.x / r) * giro + v * 0.2); o.z += dt * v * 0.4; o.g += dt * (1 + v * 8);
      if (o.y < SUELO || o.x > 4.4 || o.z > 2.6 || o.y > 4.4 || o.x < -4.6) { o.x = -4.2 + Math.random() * 5; o.y = 2.6 + Math.random() * 1.6; o.z = Math.random() * 4.5 - 2.5; }
      this.petalos.setMatrixAt(i, M.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(EU.set(o.g + o.f, o.g * 0.7, o.f)), E.setScalar(1)));
    });
    this.petalos.instanceMatrix.needsUpdate = true;
  }
}

/** Pergamino que sale del sector premiado: papel que se desenrolla entre dos rodillos de laca. Ancho 2, alto 0,72. */
export class Pergamino {
  constructor(escena, { oro, laca }) {
    this.g = new Group(); this.g.visible = false; escena.add(this.g); this.c = lienzo(1024, 368); this.tex = new CanvasTexture(this.c); this.tex.colorSpace = SRGBColorSpace; this.tex.anisotropy = 4;
    this.papel = new Mesh(new PlaneGeometry(2, 0.72), new MeshBasicMaterial({ map: this.tex, side: DoubleSide })); this.papel.material.color.setRGB(1.12, 1.04, 0.86); this.rodillos = [];
    const rodillo = new CylinderGeometry(0.05, 0.05, 0.78, 20), remates = fundir([0.4, -0.4].flatMap((y) => [mover(new SphereGeometry(0.05, 16, 12), 0, y * 1.07, 0), new CylinderGeometry(0.062, 0.062, 0.05, 20).translate(0, y, 0)]));
    for (let i = 0; i < 2; i++) { const r = new Group(); r.add(new Mesh(rodillo, laca), new Mesh(remates, oro)); this.rodillos.push(r); this.g.add(r); }
    this.g.add(this.papel);
  }
  escribir(texto) {
    const x = this.c.getContext("2d"), W = 1024, H = 368, g = x.createLinearGradient(0, 0, W, 0); for (const [k, c] of [[0, "#d9c28d"], [0.1, "#fbf1dc"], [0.5, "#fffaf0"], [0.9, "#fbf1dc"], [1, "#d9c28d"]]) g.addColorStop(k, c);
    x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = "#c8961e"; x.fillRect(0, 10, W, 7); x.fillRect(0, H - 17, W, 7); x.fillStyle = "#3b1a10"; x.textAlign = "center"; x.textBaseline = "middle";
    const l = [...texto], filas = l.length > 7 ? [l.slice(0, Math.ceil(l.length / 2)).join(""), l.slice(Math.ceil(l.length / 2)).join("")] : [texto]; let s = filas.length > 1 ? 140 : 220; x.font = `700 ${s}px ${KAITI}`;
    s *= Math.min(1, 850 / Math.max(...filas.map((f) => x.measureText(f).width))); x.font = `700 ${s}px ${KAITI}`; filas.forEach((f, i) => x.fillText(f, W / 2, H / 2 + (i - (filas.length - 1) / 2) * s * 1.08 + s * 0.04)); this.tex.needsUpdate = true;
  }
  abrir(k) { const w = Math.max(0.03, k); this.papel.scale.x = w; this.tex.repeat.x = w; this.tex.offset.x = (1 - w) / 2; this.rodillos.forEach((r, i) => { r.position.x = (i ? 1 : -1) * (w + 0.03); r.children[0].rotation.y = k * 9 * (i ? 1 : -1); }); }
}
