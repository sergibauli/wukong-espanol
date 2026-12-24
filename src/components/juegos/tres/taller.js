// v34 · Taller común de memory, sopa y scramble: molduras, madera, incrustaciones de oro, letras con volumen y encuadre.
import { BufferGeometry, CanvasTexture, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Path, PlaneGeometry, Shape, SRGBColorSpace, Vector3 } from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, ruido, textura } from "../../tres/relieve.js";

export const HANZI = 'STKaiti, KaiTi, "Kaiti SC", "Noto Serif SC", serif';
export const mezcla = (a, b, t) => a + (b - a) * t;
export const cotas = (v, a, b) => Math.max(a, Math.min(b, v));

/** Azar repetible 0–1. */
export function dado(s = 1) {
  s = (s * 7919 + 13) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export async function fuentes() {
  const f = document.fonts;
  await Promise.all(["700 60px Cinzel", '800 60px "Plus Jakarta Sans"', '600 60px "Source Serif 4"'].map((q) => f?.load?.(q, "Añé").catch(() => {})));
}

/** Pasa un perfil [[haciaFuera, y], …] (de abajo-fuera a abajo-dentro) por un rectángulo redondeado. Con `esquina` solo hace cantoneras. */
export function moldura(perfil, w, d, r, { seg = 7, u = 1, esquina = 0, liso = 0.6 } = {}) {
  const cam = [];
  for (let k = 0; k < 4; k++) {
    const sx = k === 0 || k === 3 ? 1 : -1, sz = k < 2 ? 1 : -1, cx = sx * (w / 2 - r), cz = sz * (d / 2 - r), c = [];
    for (let i = 0; i <= seg; i++) { const a = ((k + i / seg) * Math.PI) / 2; c.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
    if (esquina) {
      const [p] = c, q = c[seg];
      c.unshift([p[0] + p[3] * esquina, p[1] - p[2] * esquina, p[2], p[3]]);
      c.push([q[0] - q[3] * esquina, q[1] + q[2] * esquina, q[2], q[3]]);
      cam.push(c);
    } else (cam[0] ||= []).push(...c);
  }
  if (!esquina) cam[0].push(cam[0][0]);
  const v = [0];
  for (let j = 1; j < perfil.length; j++) v.push(v[j - 1] + Math.hypot(perfil[j][0] - perfil[j - 1][0], perfil[j][1] - perfil[j - 1][1]));
  const piezas = cam.map((c) => {
    const pos = [], uv = [], idx = [], m = perfil.length;
    let largo = 0;
    c.forEach((p, i) => {
      if (i) largo += Math.hypot(p[0] - c[i - 1][0], p[1] - c[i - 1][1]);
      perfil.forEach(([o, y], j) => { pos.push(p[0] + p[2] * o, y, p[1] + p[3] * o); uv.push(largo, v[j]); });
      if (i) for (let j = 0; j < m - 1; j++) { const a = (i - 1) * m + j, b = a + m; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    });
    // la u da un número entero de vueltas para que el dibujo no se corte al cerrar
    if (!esquina) { const n = Math.max(1, Math.round(largo / u)); for (let i = 0; i < uv.length; i += 2) uv[i] = (uv[i] / largo) * n; }
    else for (let i = 0; i < uv.length; i += 2) uv[i] /= u;
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return toCreasedNormals(g, liso);
  });
  return piezas.length > 1 ? mergeGeometries(piezas) : piezas[0];
}

export function rectRedondo(w, h, r, F = Shape) {
  const f = new F(), x = w / 2, y = h / 2;
  f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.absarc(x - r, -y + r, r, -Math.PI / 2, 0); f.lineTo(x, y - r); f.absarc(x - r, y - r, r, 0, Math.PI / 2);
  f.lineTo(-x + r, y); f.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); f.lineTo(-x, -y + r); f.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return f;
}

/** Vetas de madera a lo largo de la u. Devuelve { map, roughnessMap, normalMap } repetibles y los bytes de color. */
export function madera(S, { osc, med, cla, semilla = 1, vetas = 9, poro = 0.5, rug = 0.5, onda = 3.2, rep = [1, 1] }) {
  const a = ruido(S, S, 2, semilla, 4), b = ruido(S, S, 8, semilla + 3, 4), col = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), alt = new Float32Array(S * S);
  // fibra: ruido estirado a lo largo de la tabla
  const f = ruido(S, S, 64, semilla + 9, 3), fibra = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let s = 0; for (let k = 0; k < 14; k++) s += f[y * S + ((x + k * 5) % S)];
    fibra[y * S + x] = cotas((s / 14 - 0.5) * 3.4 + 0.5, 0, 1);
  }
  for (let i = 0; i < alt.length; i++) {
    const y = Math.floor(i / S) / S, x = (i % S) / S;
    const t = (y * vetas + (a[i] - 0.5) * onda + Math.sin(x * 6.283) * 0.12) % 1, anillo = Math.pow(Math.abs(((t + 1) % 1) - 0.5) * 2, 2.2);
    const v = cotas(anillo * 0.55 + fibra[i] * 0.42 + (b[i] - 0.5) * 0.3, 0, 1), p = fibra[i] < 0.24 ? (0.24 - fibra[i]) * 4 * poro : 0;
    for (let c = 0; c < 3; c++) col[i * 4 + c] = cotas((v < 0.5 ? mezcla(cla[c], med[c], v * 2) : mezcla(med[c], osc[c], v * 2 - 1)) * (1 - p * 0.55), 0, 255);
    orm[i * 4 + 1] = 255 * cotas(rug + v * 0.16 + p * 0.3, 0, 1); orm[i * 4] = col[i * 4 + 3] = orm[i * 4 + 3] = 255;
    alt[i] = -v * 0.8 - p * 1.6;
  }
  const o = { repetir: true, aniso: 8 }, r = { map: textura(col, S, S, { ...o, srgb: true }), roughnessMap: textura(orm, S, S, o), normalMap: textura(normales(alt, S, S), S, S, o) };
  for (const k in r) r[k].repeat.set(...rep);
  return r;
}

/** Metal incrustado: la máscara (alfa del canvas) sale en oro con relieve sobre `base` ([r,g,b] o función i → [r,g,b]). */
export function incrustar(cv, base, { oro = [255, 200, 97], alto = 0.012, ancho = 0.016, rugBase = 0.2, rugOro = 0.28, repetir = false, metalBase = 0, semilla = 3 } = {}) {
  const W = cv.width, H = cv.height, a = alfaDe(cv), d = desenfocar(distancia(a, W, H), W, H, 1, 1), n = ruido(W, H, 10, semilla, 4);
  const alt = new Float32Array(W * H), col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), fn = typeof base === "function" ? base : () => base;
  for (let i = 0; i < alt.length; i++) {
    const p = Math.min(1, d[i] / (H * ancho)), q = i * 4, b = fn(i), k = 0.86 + 0.24 * n[i];
    alt[i] = H * alto * Math.sin((p * Math.PI) / 2);
    for (let c = 0; c < 3; c++) col[q + c] = cotas(mezcla(b[c], oro[c] * k * (0.72 + 0.28 * p), a[i]), 0, 255);
    col[q + 3] = orm[q + 3] = orm[q] = 255;
    orm[q + 1] = 255 * mezcla(rugBase + (n[i] - 0.5) * 0.08, rugOro + (n[i] - 0.5) * 0.22, a[i]);
    orm[q + 2] = 255 * mezcla(metalBase, 1, a[i]);
  }
  const o = { repetir, aniso: 8 }, m = textura(orm, W, H, o);
  return { map: textura(col, W, H, { ...o, srgb: true }), roughnessMap: m, metalnessMap: m, normalMap: textura(normales(alt, W, H), W, H, o) };
}

/** Greca de meandro (回纹) entre x0 y x1; `n` módulos de lado `a`. */
export function meandro(x, x0, y0, a, n, g) {
  x.lineWidth = g; x.lineJoin = x.lineCap = "square"; x.lineJoin = "miter";
  for (let i = 0; i < n; i++) {
    x.save(); x.translate(x0 + i * a, y0); x.scale(a / 8, a / 8); x.lineWidth = (g * 8) / a;
    x.beginPath(); [[0, 7.2], [1, 7.2], [1, 0.8], [7, 0.8], [7, 5.6], [3, 5.6], [3, 3.1], [5, 3.1]].forEach((p, k) => (k ? x.lineTo(...p) : x.moveTo(...p))); x.stroke();
    x.beginPath(); x.moveTo(1, 7.2); x.lineTo(8, 7.2); x.stroke(); x.restore();
  }
}

/** Trazos de pincel [[x, y, grosor], …] en caja de 100, suavizados. */
export function pincel(x, trazos, ox, oy, e) {
  for (const t of trazos) for (let i = 0; i < t.length - 1; i++) {
    const a = t[i - 1] || t[i], b = t[i], c = t[i + 1], d = t[i + 2] || c;
    for (let k = 0; k <= 24; k++) {
      const s = k / 24, q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s ** 3);
      x.beginPath(); x.ellipse(ox + q(0) * e, oy + q(1) * e, (q(2) * e) / 2, (q(2) * e) / 2.5, 0.5, 0, 7); x.fill();
    }
  }
}

/** Contornos de un dibujo → figuras de three (marching squares con interpolación y simplificado). `pinta(ctx, S)`; la caja mide 1 y va centrada. */
export function siluetas(pinta, S = 128) {
  const cv = lienzo(S), x = cv.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff"; pinta(x, S);
  const a = desenfocar(alfaDe(cv), S, S, 1, 1), sig = new Map(), pt = new Map(), v = (i, j) => a[j * S + i] - 0.5;
  const lado = { A: (i, j) => [i + v(i, j) / (v(i, j) - v(i + 1, j)), j, `h${i},${j}`], C: (i, j) => [i + v(i, j + 1) / (v(i, j + 1) - v(i + 1, j + 1)), j + 1, `h${i},${j + 1}`], D: (i, j) => [i, j + v(i, j) / (v(i, j) - v(i, j + 1)), `v${i},${j}`], B: (i, j) => [i + 1, j + v(i + 1, j) / (v(i + 1, j) - v(i + 1, j + 1)), `v${i + 1},${j}`] };
  const T = { 1: "DC", 2: "CB", 3: "DB", 4: "BA", 5: "DCBA", 6: "CA", 7: "DA", 8: "AD", 9: "AC", 10: "ADCB", 11: "AB", 12: "BD", 13: "BC", 14: "CD" };
  for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) {
    const c = (v(i, j) > 0) * 8 + (v(i + 1, j) > 0) * 4 + (v(i + 1, j + 1) > 0) * 2 + (v(i, j + 1) > 0), t = T[c];
    if (t) for (let k = 0; k < t.length; k += 2) { const p = lado[t[k]](i, j), q = lado[t[k + 1]](i, j); pt.set(p[2], p); pt.set(q[2], q); sig.set(p[2], q[2]); }
  }
  const lazos = [];
  while (sig.size) {
    const l = []; let k = sig.keys().next().value;
    while (sig.has(k)) { l.push(pt.get(k)); const n = sig.get(k); sig.delete(k); k = n; }
    if (l.length > 8) lazos.push(simplificar(l, 0.16).map((p) => [p[0] / (S - 1) - 0.5, 0.5 - p[1] / (S - 1)]));
  }
  const area = (l) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const dentro = (p, l) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > p[1] !== l[j][1] > p[1] && p[0] < ((l[j][0] - l[i][0]) * (p[1] - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) r = !r; return r; };
  const poner = (F, l) => { const f = new F(); l.forEach((p, i) => (i ? f.lineTo(...p) : f.moveTo(...p))); f.closePath(); return f; };
  const nivel = lazos.map((l) => lazos.filter((o) => o !== l && dentro(l[0], o)).length), out = [];
  lazos.forEach((l, i) => { if (nivel[i] % 2 === 0) { const f = poner(Shape, l); f.lazo = l; f.area0 = Math.abs(area(l)); out.push(f); } });
  lazos.forEach((l, i) => { if (nivel[i] % 2) out.filter((f) => dentro(l[0], f.lazo)).sort((p, q) => p.area0 - q.area0)[0]?.holes.push(poner(Path, l)); });
  return out;
}
function simplificar(l, tol) {
  const rec = (a, b) => {
    let m = 0, k = -1; const [x0, y0] = l[a], [x1, y1] = l[b], L = Math.hypot(x1 - x0, y1 - y0) || 1e-6;
    for (let i = a + 1; i < b; i++) { const d = L < 1e-5 ? Math.hypot(l[i][0] - x0, l[i][1] - y0) : Math.abs((x1 - x0) * (y0 - l[i][1]) - (x0 - l[i][0]) * (y1 - y0)) / L; if (d > m) { m = d; k = i; } }
    return m > tol ? [...rec(a, k), ...rec(k, b)] : [l[a]];
  };
  const m = Math.floor(l.length / 2);
  return [...rec(0, m), ...rec(m, l.length - 1), l[l.length - 1]];
}

/** Letra con volumen tumbada en XZ, de pie hacia −Z, con la base en y = 0. */
export function letraMaciza(c, tam, alto, bisel = 0.018) {
  const f = siluetas((x, S) => {
    const q = S * 0.86; x.font = `900 ${q}px Cinzel, "Times New Roman", serif`; x.textAlign = "center"; x.textBaseline = "alphabetic";
    const m = x.measureText(c), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, e = Math.min(1, (S * 0.9) / w);
    x.setTransform(e, 0, 0, 1, S / 2, S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    x.fillText(c, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, 0);
  });
  return tallar(f, tam, alto, bisel);
}
export function tallar(f, tam, alto, bisel = 0.018) {
  const g = new ExtrudeGeometry(f, { depth: (alto - bisel) / tam, bevelEnabled: true, bevelThickness: bisel / tam, bevelSize: bisel * 0.7 / tam, bevelOffset: -bisel * 0.35 / tam, bevelSegments: 2, curveSegments: 1 });
  g.scale(tam, tam, tam); g.rotateX(-Math.PI / 2);
  return toCreasedNormals(g, 0.7);
}

/** Luz principal con sombra blanda ajustada a la pieza. */
export function luzMesa({ x = -2.6, y = 6, z = 1.6, r = 4, fuerza = 2.4, color = "#fff0d6", S = 1024 }) {
  const l = new DirectionalLight(color, fuerza);
  l.position.set(x, y, z).multiplyScalar(1.6);
  l.castShadow = true;
  l.shadow.mapSize.set(S, S);
  Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 24 });
  l.shadow.radius = 4.5; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.022;
  return l;
}

/** Sombra de contacto difuminada (sin bordes) bajo un objeto de w × d. */
export function contacto(w, d, y, fuerza = 0.62, halo = 0.7) {
  const S = 128, c = lienzo(S), x = c.getContext("2d"), W = w + halo * 2, D = d + halo * 2, m = new Float32Array(S * S);
  for (let i = 0; i < m.length; i++) { const px = Math.abs(((i % S) + 0.5) / S - 0.5) * W, py = Math.abs((Math.floor(i / S) + 0.5) / S - 0.5) * D; m[i] = px < w / 2 - 0.1 && py < d / 2 - 0.1 ? 1 : 0; }
  const b = desenfocar(m, S, S, (S * halo) / Math.max(W, D) / 3, 3), im = x.createImageData(S, S);
  for (let i = 0; i < b.length; i++) im.data[i * 4 + 3] = 255 * b[i] * fuerza;
  x.putImageData(im, 0, 0);
  const s = new Mesh(new PlaneGeometry(W, D), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
  s.rotation.x = -Math.PI / 2; s.position.y = y; s.renderOrder = -1;
  return s;
}

export function texCanvas(cv) { const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }

/** Cámara que mira desde (giro, alza) y se aleja lo justo para que todos los puntos quepan llenando `lleno` del lienzo. */
export function encuadre(cam, puntos, aspecto, { giro = 0, alza = 0.9, lleno = 0.9 }) {
  const ps = puntos.map((p) => new Vector3(...p)), obj = new Vector3(), q = new Vector3(), dx = new Vector3(), dy = new Vector3();
  let dist = 10;
  cam.aspect = aspecto; cam.updateProjectionMatrix();
  const th = Math.tan((cam.fov * Math.PI) / 360);
  for (let k = 0; k < 14; k++) {
    colocar(cam, obj, dist, giro, alza);
    cam.updateMatrixWorld();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const p of ps) { q.copy(p).project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    cam.matrixWorld.extractBasis(dx, dy, q);
    obj.addScaledVector(dx, ((x0 + x1) / 2) * th * aspecto * dist).addScaledVector(dy, ((y0 + y1) / 2) * th * dist);
    dist *= Math.max(x1 - x0, y1 - y0) / 2 / lleno;
  }
  return { obj, dist, giro, alza };
}
export function colocar(cam, obj, dist, giro, alza) {
  cam.position.set(obj.x + Math.sin(giro) * Math.cos(alza) * dist, obj.y + Math.sin(alza) * dist, obj.z + Math.cos(giro) * Math.cos(alza) * dist);
  cam.lookAt(obj);
}

/** Relojes que despiertan al objeto sin gastar fotogramas mientras no pasa nada. */
export function relojes(vista) {
  const s = new Set();
  return {
    en(seg, fn) { const id = setTimeout(() => { s.delete(id); if (!vista.muerta) { fn(); vista.repintar(); } }, seg * 1000); s.add(id); return id; },
    quitar(id) { clearTimeout(id); s.delete(id); },
    parar() { s.forEach(clearTimeout); s.clear(); },
  };
}
