// Cerrojo de Lu Ban (鲁班锁): seis barras de 2 × 2 × 8 unidades que se traban sin clavos.
// El reparto de las celdas centrales salió de una búsqueda por ordenador: no queda ningún hueco ni solape y, montado,
// solo la llave (barra 1, maciza) puede moverse. El orden y la dirección de salida de SALIDA son los reales.
import {
  AdditiveBlending, BufferGeometry, CanvasTexture, DirectionalLight, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShadowMaterial, SRGBColorSpace, Vector2,
} from "three";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { CHOQUE, MONTAJE } from "./tiempos.js";

const L = 4, U = 0.25, BISEL = 0.085;
const clave = (x, y, z) => `${x},${y},${z}`;
// Dos barras por eje: [mínimo, máximo] en x, y, z
const CAJAS = [];
for (let e = 0; e < 3; e++) for (const s of [-2, 0]) {
  const c = [];
  c[e] = [-L, L]; c[(e + 1) % 3] = [s, s + 2]; c[(e + 2) % 3] = [-1, 1];
  CAJAS.push(c);
}
// Celdas donde se cruzan varias barras: de quién es cada una
const NUDO = [
  "-2,-1,-1 -1,-2,-1 -1,-2,0 0,-2,-1 0,-2,0 0,-1,-1 0,-1,0",
  "-2,0,-1 -2,0,0 -1,0,-1 -1,0,0 -1,1,-1 -1,1,0 0,0,-1 0,0,0 0,1,-1 0,1,0 1,0,-1 1,0,0",
  "0,-1,-2 0,0,-2", "0,-1,1 0,0,1",
  "-2,-1,0 -1,-1,-1 -1,-1,0 -1,-1,-2 -1,0,-2 -1,-1,1 -1,0,1", "1,-1,-1 1,-1,0",
].map((t) => new Set(t.split(" ")));
const LLAVE = 1;
// Orden de desmontaje: [barra, dirección, recorrido en el despiece]
const SALIDA = [[LLAVE, [1, 0, 0], 3.7], [5, [0, 1, 0], 3.1], [2, [0, 0, -1], 3.4], [3, [0, 0, 1], 3.6], [0, [0, -1, 0], 2.6]];
const ORDEN = SALIDA.map((s) => s[0]);

function celdas(i) {
  const [cx, cy, cz] = CAJAS[i], s = new Set();
  for (let x = cx[0]; x < cx[1]; x++) for (let y = cy[0]; y < cy[1]; y++) for (let z = cz[0]; z < cz[1]; z++) {
    const c = clave(x, y, z);
    if (NUDO[i].has(c) || !NUDO.some((n) => n.has(c))) s.add(c);
  }
  return s;
}

/**
 * Barra con sus muescas y todos los cantos vivos biselados. Cada cara de celda da cuatro esquinas; donde el canto es saliente,
 * la esquina se mete hacia dentro. Luego se cose una tira por arista y un polígono por vértice: el sólido queda siempre cerrado.
 */
function geometriaBarra(i) {
  const s = celdas(i), caja = CAJAS[i], eje = i >> 1, caras = new Map(), aristas = new Map(), vertices = new Map();
  const hay = (p) => s.has(clave(...p));
  for (const c of s) {
    const p = c.split(",").map(Number);
    for (let e = 0; e < 3; e++) for (const d of [-1, 1]) {
      const q = [...p]; q[e] += d;
      if (hay(q)) continue;
      const a = (e + 1) % 3, b = (e + 2) % 3, n = [0, 0, 0], esq = [];
      n[e] = d;
      for (const [ua, ub] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const v = [...p]; if (d > 0) v[e]++; v[a] += ua; v[b] += ub; esq.push(v); }
      if (d < 0) esq.reverse();
      const cara = { p, e, d, n, esq, pos: esq.map((v) => [...v]) };
      caras.set(`${c}|${e}|${d}`, cara);
      for (let k = 0; k < 4; k++) {
        const v0 = esq[k], v1 = esq[(k + 1) % 4], id = [v0.join(), v1.join()].sort().join("|");
        (aristas.get(id) || aristas.set(id, []).get(id)).push([cara, k]);
        const vid = v0.join();
        (vertices.get(vid) || vertices.set(vid, []).get(vid)).push([cara, k]);
      }
    }
  }
  // ¿canto saliente? las dos caras se dan la espalda respecto a la arista
  for (const par of aristas.values()) {
    const [[f, k], [g, m]] = par;
    if (f.e === g.e) continue;
    const mitad = [0, 1, 2].map((x) => (f.esq[k][x] + f.esq[(k + 1) % 4][x]) / 2);
    const cf = [0, 1, 2].map((x) => (f.esq[0][x] + f.esq[2][x]) / 2);
    const haciaDentro = cf.map((v, x) => v - mitad[x]); // desde la arista al centro de f
    if (haciaDentro.reduce((t, v, x) => t + v * g.n[x], 0) >= 0) continue; // entrante
    for (const [c, j, otra] of [[f, k, g], [g, m, f]]) for (const q of [j, (j + 1) % 4]) for (let x = 0; x < 3; x++) c.pos[q][x] -= otra.n[x] * BISEL;
  }
  const pos = [], nor = [], uv = [], grupos = [[], [], []];
  const tipo = (c) => (c.e !== eje ? 0 : c.d > 0 && c.p[eje] === L - 1 ? 2 : 1);
  const punto = (c, k) => ({ p: c.pos[k], n: c.n });
  const tri = (g, q) => {
    const [A, B, C] = q.map((v) => v.p), ab = B.map((v, x) => v - A[x]), ac = C.map((v, x) => v - A[x]);
    const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    if (Math.hypot(...cr) < 1e-7) return;
    const media = [0, 1, 2].map((x) => q[0].n[x] + q[1].n[x] + q[2].n[x]);
    if (cr.reduce((t, v, x) => t + v * media[x], 0) < 0) q = [q[0], q[2], q[1]];
    for (const v of q) {
      const r = v.p.map((w, x) => w - caja[x][0]); // coordenadas dentro de la barra
      let u, w;
      if (g === 0) { u = r[eje] / (2 * L); w = (r[(eje + 1) % 3] + r[(eje + 2) % 3]) / 4; } // la veta corre a lo largo y dobla por el canto
      else if (eje === 0) { u = 1 - r[2] / 2; w = r[1] / 2; }
      else if (eje === 1) { u = r[0] / 2; w = 1 - r[2] / 2; }
      else { u = r[0] / 2; w = r[1] / 2; }
      grupos[g].push([v.p.map((q2) => q2 * U), v.n, [u, w]]);
    }
  };
  const poligono = (g, q) => { for (let k = 1; k < q.length - 1; k++) tri(g, [q[0], q[k], q[k + 1]]); };
  for (const c of caras.values()) poligono(tipo(c), [0, 1, 2, 3].map((k) => punto(c, k)));
  for (const [[f, k], [g, m]] of aristas.values()) {
    const a0 = punto(f, k), a1 = punto(f, (k + 1) % 4), igual = f.esq[k].join() === g.esq[m].join();
    const b0 = punto(g, igual ? m : (m + 1) % 4), b1 = punto(g, igual ? (m + 1) % 4 : m);
    const t = Math.min(tipo(f), tipo(g));
    tri(t, [a0, a1, b1]); tri(t, [a0, b1, b0]);
  }
  for (const lista of vertices.values()) {
    // esquinas alrededor del vértice, en orden de vecindad
    const fila = [lista[0]], resto = lista.slice(1);
    while (resto.length) {
      const [c, k] = fila[fila.length - 1], v = c.esq[k];
      const otros = [c.esq[(k + 1) % 4].join(), c.esq[(k + 3) % 4].join()];
      const j = resto.findIndex(([d, q]) => d !== c && [d.esq[(q + 1) % 4].join(), d.esq[(q + 3) % 4].join()].some((o) => otros.includes(o)) && d.esq[q].join() === v.join());
      if (j < 0) break;
      fila.push(resto.splice(j, 1)[0]);
    }
    if (fila.length > 2) poligono(Math.min(...fila.map(([c]) => tipo(c))), fila.map(([c, k]) => punto(c, k)));
  }
  const g = new BufferGeometry();
  let n = 0;
  grupos.forEach((lista, m) => {
    for (const [p, no, t] of lista) { pos.push(...p); nor.push(...no); uv.push(...t); }
    if (lista.length) g.addGroup(n, lista.length, m);
    n += lista.length;
  });
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return g;
}

// Maderas: [veta oscura, veta clara, poros], y la laca de cada nivel
const HUANGHUALI = [[116, 56, 20], [208, 132, 62], [70, 30, 12]], ZITAN = [[52, 20, 16], [112, 50, 36], [24, 8, 8]];
const LACAS = { A1: [[10, 66, 40], [30, 118, 74], [4, 34, 20]], A2: [[112, 8, 24], [176, 22, 42], [56, 2, 12]], B1: [[22, 36, 86], [50, 76, 146], [10, 16, 44]], B2: [[108, 72, 14], [176, 126, 40], [58, 36, 6]] };
const LATON = [255, 206, 112];

/** Costado de la barra: veta a lo largo y dos filetes de latón embutidos cerca de cada testa. Devuelve los cuatro mapas. */
function costado([osc, cla, poro], semilla, brillo) {
  const W = 512, H = 128, a = ruido(W, H, 3, semilla, 4), b = ruido(W, H, 6, semilla + 9, 5);
  const col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), luz = new Uint8Array(W * H * 4), alt = new Float32Array(W * H);
  let s = semilla * 97 + 5;
  const az = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const fibra = Float32Array.from({ length: H }, az), largo = Float32Array.from({ length: H }, () => az() * W);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, q = i * 4, v = y / H;
    const g = 0.5 + 0.5 * Math.sin((v * 7 + (a[i] - 0.5) * 5.2) * Math.PI * 2); // figura
    const p = Math.max(0, fibra[y] - 0.62) * 2.4 * suave((Math.sin((x + largo[y]) * 0.045) + 0.4) * 0.9) * (0.5 + b[i]); // poros alargados
    const t = Math.min(1, g * 0.62 + b[i] * 0.42);
    for (let c = 0; c < 3; c++) { const m = osc[c] + (cla[c] - osc[c]) * t; col[q + c] = m + (poro[c] - m) * Math.min(1, p); }
    alt[i] = -p * 0.5 - (1 - g) * 0.12;
    let ro = (brillo ? 0.2 : 0.36) + p * 0.2, me = 0;
    // filetes: uno ancho y otro fino a cada lado (en unidades desde el centro)
    const d = Math.abs((x + 0.5) / W - 0.5) * 2 * L, ancho = Math.min(Math.abs(d - 3.22) - 0.085, Math.abs(d - 2.98) - 0.03) * (W / (2 * L));
    if (ancho < 0) { for (let c = 0; c < 3; c++) col[q + c] = LATON[c] * (0.92 + 0.08 * fibra[y]); ro = 0.24; me = 1; alt[i] = 0.5; luz[q] = luz[q + 1] = luz[q + 2] = 255; }
    else if (ancho < 1.3) { alt[i] = -1; for (let c = 0; c < 3; c++) col[q + c] *= 0.45; }
    orm[q] = 255; orm[q + 1] = ro * 255; orm[q + 2] = me * 255;
    col[q + 3] = orm[q + 3] = luz[q + 3] = 255;
  }
  return { map: textura(col, W, H, { srgb: true, aniso: 8 }), orm: textura(orm, W, H), normalMap: textura(normales(alt, W, H), W, H), luz: textura(luz, W, H) };
}

/** Testa: anillos de la madera cortada a través, más clara; con texto, va tallada y dorada dentro de un filete. */
function testa([osc, cla], semilla, texto, kai) {
  const S = 256, r = ruido(S, S, 4, semilla, 4), cv = lienzo(S), x = cv.getContext("2d", { willReadFrequently: true });
  if (texto) {
    x.fillStyle = x.strokeStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    x.lineWidth = S * 0.022;
    x.strokeRect(S * 0.12, S * 0.12, S * 0.76, S * 0.76);
    let t = kai ? S * 0.6 : S * 0.46;
    const letra = () => { x.font = kai ? `700 ${t}px STKaiti, KaiTi, "Kaiti SC", "Noto Serif SC", "Songti SC", serif` : `700 ${t}px "Plus Jakarta Sans", sans-serif`; };
    letra();
    const w = x.measureText(texto).width, tope = S * (kai ? 0.62 : 0.66);
    if (w > tope) { t *= tope / w; letra(); }
    x.fillText(texto, S / 2, S * (kai ? 0.515 : 0.5));
  }
  const a = alfaDe(cv), d = texto ? desenfocar(distancia(a, S, S), S, S, 1, 1) : a;
  const col = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), luz = new Uint8Array(S * S * 4), alt = new Float32Array(S * S);
  const cx = S * 1.15, cy = -S * 0.25; // el corazón del tronco cae fuera de la barra
  for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) {
    const i = y * S + X, q = i * 4, an = 0.5 + 0.5 * Math.sin(Math.hypot(X - cx, y - cy) * 0.19 + r[i] * 9), t = 0.42 + 0.5 * an + (r[i] - 0.5) * 0.4;
    const p = Math.min(1, d[i] / 5);
    for (let c = 0; c < 3; c++) {
      const m = (osc[c] + (cla[c] - osc[c]) * t) * 0.72 + 62 * [1, 0.82, 0.6][c];
      col[q + c] = LATON[c] * (0.62 + 0.38 * p) * a[i] + Math.min(255, m) * (1 - a[i]) * (a[i] > 0 ? 0.55 : 1);
    }
    alt[i] = an * 0.5 - 4 * Math.sin((p * Math.PI) / 2);
    orm[q] = 255; orm[q + 1] = 255 * (0.62 - 0.36 * a[i]); orm[q + 2] = 255 * a[i];
    luz[q] = luz[q + 1] = luz[q + 2] = 255 * a[i];
    col[q + 3] = orm[q + 3] = luz[q + 3] = 255;
  }
  return { map: textura(col, S, S, { srgb: true, aniso: 8 }), orm: textura(orm, S, S), normalMap: textura(normales(alt, S, S), S, S), luz: textura(luz, S, S) };
}

const vestir = (m, t) => {
  for (const k of ["map", "roughnessMap", "normalMap", "emissiveMap"]) m[k]?.dispose();
  m.map = t.map; m.roughnessMap = m.metalnessMap = t.orm; m.normalMap = t.normalMap; m.emissiveMap = t.luz;
  m.needsUpdate = true;
};
const madera = (barniz) => new MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: barniz, clearcoatRoughness: 0.16, envMapIntensity: 0.95, emissive: "#ffb340", emissiveIntensity: 0 });

function aroDeLuz() {
  const c = lienzo(256), x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 60, 128, 128, 126);
  g.addColorStop(0, "rgba(255,190,80,0)"); g.addColorStop(0.72, "rgba(255,200,96,.85)"); g.addColorStop(0.8, "rgba(255,236,190,1)"); g.addColorStop(1, "rgba(255,170,50,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// Curvas con peso: la barra arranca despacio y llega con toda su velocidad; al salir, da el tirón y frena
const caida = (t) => t * t * t;
const tiron = (t) => 1 - Math.pow(1 - t, 3);

export default async function crearCerrojo(vista, ini) {
  const quieto = vista.quieto;
  await document.fonts?.load?.('700 60px "Plus Jakarta Sans"').catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 40);
  escena.environmentIntensity = 0.7;
  const luz = new DirectionalLight("#fff0d8", 2.4);
  luz.position.set(2.2, 5.4, 4.6);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 });
  luz.shadow.radius = 5; luz.shadow.bias = -0.0005; luz.shadow.normalBias = 0.018;
  const chispa = new PointLight("#ffb54a", 0, 6, 1.6);
  chispa.position.set(1.2, 0.8, 1.6);
  escena.add(luz, chispa);

  const mesa = new Group(), cuerpo = new Group();
  escena.add(mesa);
  mesa.add(cuerpo);

  // --- peana de zitan torneada con aro de latón ---
  const perfil = (p) => new LatheGeometry(p.map((v) => new Vector2(...v)), 72);
  const mPeana = new MeshPhysicalMaterial({ color: "#3a1310", roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.14 });
  const mAro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.25 });
  const peana = new Mesh(perfil([[0.98, -0.2], [1.1, -0.17], [1.02, -0.12], [1.06, -0.05], [1.02, -0.01], [0.98, 0], [0, 0]]), mPeana);
  const aro = new Mesh(perfil([[0.905, -0.002], [0.9, 0.008], [0.87, 0.012], [0.84, 0.008], [0.835, -0.002]]), mAro);
  const suelo = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.42 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.2;
  for (const m of [peana, aro, suelo]) { m.receiveShadow = true; m.position.y -= L * U; }
  peana.castShadow = true;
  mesa.add(peana, aro, suelo);
  await respiro();

  // --- barras: el par de la llave, lacado con el color del nivel; las otras, dos maderas nobles ---
  const mats = [0, 1, 2].map((e) => ({ lado: madera(e ? 0.35 : 0.9), corte: madera(0.15) }));
  const maderas = [null, HUANGHUALI, ZITAN];
  const mTestas = CAJAS.map(() => madera(0.25));
  for (const e of [1, 2]) { vestir(mats[e].lado, costado(maderas[e], 3 + e * 4)); vestir(mats[e].corte, testa(maderas[e], 11 + e)); await respiro(); }
  const barras = CAJAS.map((_, i) => {
    const g = new Group(), m = new Mesh(geometriaBarra(i), [mats[i >> 1].lado, mats[i >> 1].corte, mTestas[i]]);
    m.castShadow = m.receiveShadow = true;
    m.userData.materiales = [mTestas[i]];
    g.add(m);
    cuerpo.add(g);
    return g;
  });
  const onda = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: aroDeLuz(), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0, toneMapped: false }));
  onda.visible = false;
  escena.add(onda);

  // --- estado ---
  const fuera = new Float32Array(6); // 0 = en su sitio, 1 = al final de su recorrido
  let acto = null, nivel = null, firma = "", valores = ini, llaveFuera = ini.resuelto ? 0 : 0.46, abierto = false, nAccion = ini.accion?.n || 0;
  let brillo = 0, ondaT = -1;
  const giro = { x: 0, v: 0 }, alza = { x: 0, v: 0 }, golpeY = { x: 0, v: 0 }, golpeR = { x: 0, v: 0 }, escalaP = { x: 1, v: 0 };
  let ix = 0, iy = 0, cogida = false, vuelta = 0;

  function vestirTema(v) {
    const lac = LACAS[v.nivel] || LACAS.A1;
    if (v.nivel !== nivel) { nivel = v.nivel; vestir(mats[0].lado, costado(lac, 5, true)); vestir(mats[0].corte, testa([lac[0], HUANGHUALI[1]], 9)); }
    const f = [v.nivel, v.hanzi, v.partes].join("|");
    if (f === firma) return;
    firma = f;
    const h = [...(v.hanzi || "语法")], [p1, p2] = v.partes || ["", ""];
    const rotulos = [[p2, false], [p1, false], [v.nivel[0], false], [v.nivel[1], false], [h[0], true], [h[1], true]];
    rotulos.forEach(([t, k], i) => vestir(mTestas[i], testa(i < 2 ? [lac[0], [190, 120, 70]] : maderas[i >> 1], 20 + i, t, k)));
  }

  // Cada acto mueve las barras con pasos { barra, de, a, ini, dur, curva, alLlegar }
  const pasoB = (barra, a, ini2, dur, curva, alLlegar) => ({ barra, a, ini: ini2, dur, curva, alLlegar });
  const empezar = (pasos, alFinal) => { acto = { t: 0, t0: performance.now(), pasos: pasos.map((p) => ({ ...p })), alFinal }; };
  const golpe = (f) => { golpeY.v -= 1.5 * f; golpeR.v += 0.85 * f * (Math.random() < 0.5 ? -1 : 1); };

  function desmontar(hasta, dur, salto, desde = 0) { return ORDEN.map((b, k) => pasoB(b, hasta, desde + k * salto, dur, tiron)); }
  function montar(desde, dur, salto, fuerza = 0.5) {
    return [...ORDEN].reverse().map((b, k) => pasoB(b, b === LLAVE ? llaveFuera : 0, desde + k * salto, dur, caida, () => golpe(fuerza)));
  }
  function encajar() { // el momento: se abre, y cada barra entra a la vez que una pieza de la frase; la llave, la última
    llaveFuera = 0; abierto = false;
    const { abre, barras: b, llave } = MONTAJE, s = 1000;
    const vuelve = [...ORDEN].reverse().filter((q) => q !== LLAVE);
    empezar([
      ...desmontar(1, abre / s, 0.03),
      ...vuelve.map((q, k) => pasoB(q, 0, (b[k] - 230) / s, 0.23, caida, () => { golpe(0.7); brillo = Math.max(brillo, 0.25); })),
      pasoB(LLAVE, 1.22, (b[4] - 60) / s, 0.24, suave), // coge carrerilla
      pasoB(LLAVE, 0, (llave - 210) / s, 0.21, caida, () => { golpe(2.4); brillo = 1.6; ondaT = 0; escalaP.v = -1.1; }),
    ]);
    if (!quieto) vuelta += Math.PI * 2;
  }
  function chocar() { // la llave se lanza, topa y rebota
    const g = CHOQUE.golpe / 1000, reposo = llaveFuera;
    if (abierto) { abierto = false; }
    empezar([
      ...ORDEN.filter((b) => b !== LLAVE).map((b) => pasoB(b, 0, 0, 0.16, caida)),
      pasoB(LLAVE, 0.95, 0, g - 0.17, suave),
      pasoB(LLAVE, 0.3, g - 0.15, 0.15, caida, () => { golpe(1.8); golpeR.v += 1.6; }),
      pasoB(LLAVE, 0.78, g, 0.2, tiron),
      pasoB(LLAVE, 0.5, g + 0.22, 0.18, caida, () => golpe(0.5)),
      pasoB(LLAVE, reposo, g + 0.44, 0.34, suave),
    ]);
  }
  const colocar = () => {
    SALIDA.forEach(([b, d, r]) => barras[b].position.set(...d.map((v) => v * r * U * fuera[b])));
  };
  const alSitio = () => { ORDEN.forEach((b) => { fuera[b] = abierto ? 1 : b === LLAVE ? llaveFuera : 0; }); colocar(); };

  let ancho = 1;
  return {
    escena, camara,
    redim(w, h) { ancho = Math.min(1.5, w / h); },
    actualizar(v, primera) {
      const cambia = valores.tema !== v.tema;
      valores = v;
      if (primera || quieto) {
        vestirTema(v); llaveFuera = v.resuelto ? 0 : 0.46; if (cambia) abierto = false; nAccion = v.accion?.n || 0; acto = null; alSitio(); vista.repintar();
        return;
      }
      if (cambia) {
        llaveFuera = v.resuelto ? 0 : 0.46; abierto = false; nAccion = v.accion?.n || 0;
        const p = desmontar(0.62, 0.17, 0.022);
        p.push({ barra: 4, a: 0, ini: 0.27, dur: 0.01, curva: suave, alLlegar: () => vestirTema(valores) });
        empezar([...p, ...montar(0.33, 0.18, 0.045, 0.45)]);
        vuelta += Math.PI / 2 * 0;
      } else {
        const n = v.accion?.n || 0;
        if (n !== nAccion) { nAccion = n; if (v.accion.tipo === "encaja") encajar(); else if (v.accion.tipo === "choca") chocar(); }
        else if (!v.resuelto !== llaveFuera > 0) { llaveFuera = v.resuelto ? 0 : 0.46; empezar([pasoB(LLAVE, llaveFuera, 0, 0.3, suave)]); }
        vestirTema(v);
      }
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.3; iy = Math.max(-1, Math.min(1, y)) * 0.12; },
    arrastre(fase, dx, dy, dt, an) {
      if (fase === "inicio") { cogida = true; ix = giro.x; }
      else if (fase === "mueve") { ix += (dx / (an || 300)) * 3.4; giro.x = ix; giro.v = (dx / (an || 300)) * 3.4 / Math.max(0.008, dt / 1000) * 0.4; }
      else { cogida = false; ix = Math.max(-0.5, Math.min(0.5, 0)); }
    },
    pulsar() {
      if (acto && acto.t < 0.4) return;
      abierto = !abierto;
      if (quieto) { alSitio(); vista.repintar(); return; }
      empezar(abierto ? desmontar(1, 0.42, 0.075) : montar(0, 0.26, 0.11, 0.8));
    },
    paso(dt) {
      let vivo = false;
      if (acto) {
        // tiempo real y no la suma de pasos (el motor los recorta): así va a la vez que las piezas aunque falten fotogramas
        acto.t = Math.min((performance.now() - acto.t0) / 1000, acto.t + 0.4);
        let pendientes = 0;
        for (const p of acto.pasos) {
          if (p.hecho) continue;
          if (acto.t < p.ini) { pendientes++; continue; }
          p.de ??= fuera[p.barra];
          const q = tramo(acto.t, p.ini, p.ini + p.dur);
          fuera[p.barra] = p.de + (p.a - p.de) * p.curva(q);
          if (q >= 1) { p.hecho = true; p.alLlegar?.(); } else pendientes++;
        }
        colocar();
        if (!pendientes) acto = null;
        vivo = true;
      }
      if (!quieto) {
        if (cogida) vivo = true; else vivo = muelle(giro, ix + vuelta, dt, 26, 8.5) || vivo;
        if (!cogida && Math.abs(vuelta) > 0 && Math.abs(giro.x - ix - vuelta) < 0.002) { giro.x -= vuelta; vuelta = 0; }
        vivo = muelle(golpeY, 0, dt, 320, 15) || vivo;
        vivo = muelle(golpeR, 0, dt, 260, 12) || vivo;
        vivo = muelle(escalaP, 1, dt, 240, 13) || vivo;
      }
      // al salir la barra de abajo, el conjunto se alza de la peana
      vivo = muelle(alza, fuera[0] * 2.6 * U + iy * 0.2, dt, 120, 20) || vivo;
      if (brillo > 0) { brillo = Math.max(0, brillo - dt * 1.3); vivo = true; }
      const b = Math.min(1, brillo);
      for (const m of [...mats.flatMap((q) => [q.lado, q.corte]), ...mTestas]) m.emissiveIntensity = b * 1.5;
      chispa.intensity = b * 16;
      if (ondaT >= 0) {
        ondaT += dt;
        const q = Math.min(1, ondaT / 0.7);
        onda.visible = q < 1;
        onda.scale.setScalar(1 + 5.2 * tiron(q));
        onda.material.opacity = (1 - q) * 0.9;
        if (q >= 1) ondaT = -1;
        vivo = true;
      }
      cuerpo.position.y = alza.x + golpeY.x * 0.09;
      cuerpo.rotation.set(golpeR.x * 0.05, 0, golpeR.x * 0.07);
      cuerpo.scale.setScalar(escalaP.x);
      mesa.rotation.y = giro.x;
      const abre = Math.max(...fuera), el = 0.5 - iy, az = 0.62, r = (8.1 + abre * 1.3) * Math.max(1, 1.12 / ancho);
      camara.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);
      camara.lookAt(0, -0.2 + alza.x * 0.4, 0);
      onda.quaternion.copy(camara.quaternion);
      onda.position.copy(camara.position).multiplyScalar(0.25);
      return vivo;
    },
  };
}
