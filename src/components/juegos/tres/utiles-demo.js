// v34 · Taller común de los objetos de antesala (sello, kahoot, teatro, mapa): texturas PBR por código, encuadre exacto y geometría fundida.
import {
  AdditiveBlending, BufferGeometry, CanvasTexture, CatmullRomCurve3, DirectionalLight, Euler, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, RepeatWrapping, Shape, ShadowMaterial, SRGBColorSpace, Sprite, SpriteMaterial, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { suave } from "../../tres/motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, ruido, textura } from "../../tres/relieve.js";

export const KAI = "STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif";
export const TAU = Math.PI * 2;
export const mezcla = (a, b, t) => a + (b - a) * t;
export const tope = (x, a, b) => Math.max(a, Math.min(b, x));
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const azar = (s = 1) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
/** Rebote al brotar: pasa de largo y vuelve. */
export const brote = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * Math.cos(t * 11) * (1 - t));

export const cargarFuentes = () => Promise.all(["700 60px Cinzel", "700 60px 'Plus Jakarta Sans'"].map((f) => document.fonts?.load?.(f))).catch(() => {});

/** pinta(o, i, x, y) rellena o = {r,g,b (0–255), ao, ru, me (0–1), al (altura en px)} y salen los mapas. */
export function pbr(w, h, pinta, { fuerza = 1, repetir = false, aniso = 4, blando = 0 } = {}) {
  const col = new Uint8Array(w * h * 4), orm = new Uint8Array(w * h * 4), o = { r: 0, g: 0, b: 0, ao: 1, ru: 0.5, me: 0, al: 0 };
  let alt = new Float32Array(w * h);
  const c = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    o.ao = 1; o.me = 0; o.al = 0;
    pinta(o, i, x, y);
    const q = i * 4;
    col[q] = c(o.r); col[q + 1] = c(o.g); col[q + 2] = c(o.b);
    orm[q] = c(o.ao * 255); orm[q + 1] = c(o.ru * 255); orm[q + 2] = c(o.me * 255);
    col[q + 3] = orm[q + 3] = 255;
    alt[i] = o.al;
  }
  if (blando) alt = desenfocar(alt, w, h, blando, 2);
  const t = textura(orm, w, h, { repetir, aniso });
  return { alt, map: textura(col, w, h, { srgb: true, repetir, aniso }), normalMap: textura(normales(alt, w, h, fuerza), w, h, { repetir, aniso }), roughnessMap: t, metalnessMap: t, aoMap: t };
}
export const matPbr = (m, extra = {}) => {
  const { alt, ...mapas } = m;
  return new (extra.clearcoat ? MeshPhysicalMaterial : MeshStandardMaterial)({ ...mapas, roughness: 1, metalness: 1, ...extra });
};
export const repite = (m, x, y) => { for (const k of ["map", "normalMap", "roughnessMap"]) { m[k].wrapS = m[k].wrapT = RepeatWrapping; m[k].repeat.set(x, y); } return m; };

/** Pan de oro: batido a mano, con roces y algo de pátina. */
export function panOro(S = 256, { tono = "#ffc861", semilla = 3, golpes = 0.42 } = {}) {
  const a = ruido(S, S, 7, semilla, 3), b = ruido(S, S, 22, semilla + 4, 3), c = ruido(S, S, 3, semilla + 9, 5), q = rgb(tono);
  return pbr(S, S, (o, i) => {
    const p = suave((c[i] - 0.5) / 0.34) * 0.13;
    o.r = q[0] * (1 - p * 0.35); o.g = q[1] * (1 - p * 0.55); o.b = q[2] * (1 - p * 0.75);
    o.ru = 0.2 + b[i] * 0.17 + p * 0.3; o.me = 1; o.al = (a[i] * 5 + b[i] * 1.4) * golpes * (S / 256);
  }, { repetir: true });
}
export const oro = (S, extra, op) => matPbr(panOro(S, op), { envMapIntensity: 1.15, ...extra });

/** Laca de muchas capas: fondo profundo, aguas muy leves y polvo de oro opcional. */
export function laca(S = 256, { tono = "#8f0c21", semilla = 5, polvo = 0 } = {}) {
  const a = ruido(S, S, 3, semilla, 5), b = ruido(S, S, 5, semilla + 3, 3), q = rgb(tono), z = azar(semilla * 31);
  return pbr(S, S, (o, i) => {
    const v = 0.74 + 0.52 * a[i], d = polvo && z() < polvo;
    o.r = q[0] * v; o.g = q[1] * v; o.b = q[2] * v; o.ru = 0.24 + b[i] * 0.12; o.al = b[i] * 1.5 * (S / 256);
    if (d) { o.r = 235; o.g = 178; o.b = 82; o.ru = 0.35; o.me = 1; }
  }, { repetir: true });
}
export const matLaca = (S, op, extra) => matPbr(laca(S, op), { clearcoat: 0.85, clearcoatRoughness: 0.1, envMapIntensity: 0.9, ...extra });

/** Madera noble: veta alargada en x, con poros. */
export function madera(S = 512, { oscuro = "#170b07", claro = "#4a2414", semilla = 7, vetas = 9 } = {}) {
  const a = ruido(S, S, 2, semilla, 4), b = ruido(S, S, 40, semilla + 2, 2), p = rgb(oscuro), q = rgb(claro);
  return pbr(S, S, (o, i, x, y) => {
    const l = y * S + (x >> 4), l2 = y * S + (((x >> 4) + 1) % (S >> 4)), f = (x & 15) / 16, bb = mezcla(b[l], b[l2], f); // estirado: el poro corre con la veta
    const v = 0.5 + 0.5 * Math.sin((y / S) * vetas * TAU + a[i] * 15), t = v * v * 0.75 + bb * 0.35;
    o.r = mezcla(p[0], q[0], t); o.g = mezcla(p[1], q[1], t); o.b = mezcla(p[2], q[2], t);
    o.ru = 0.3 + 0.2 * bb; o.al = -Math.max(0, bb - 0.56) * 9 + v * 0.8;
  }, { repetir: true });
}
export const matMadera = (S, op, extra) => matPbr(madera(S, op), { clearcoat: 0.45, clearcoatRoughness: 0.22, envMapIntensity: 0.85, ...extra });

/** Relieve de una máscara dibujada: talud de `bisel` px y altura `alto` px, sin escalones. */
export function relieveDe(cv, bisel, alto, exp = 0.85) {
  const { width: w, height: h } = cv, a = alfaDe(cv), d = desenfocar(distancia(a, w, h), w, h, Math.max(1, w / 500), 2), al = new Float32Array(w * h);
  for (let i = 0; i < al.length; i++) al[i] = d[i] <= 0 ? 0 : alto * Math.pow(Math.sin((Math.min(1, d[i] / bisel) * Math.PI) / 2), exp);
  return { a, d, al };
}
/** Rincones (0–1): donde se junta la sombra y la pátina. */
export function rincones(alt, w, h, r, fuerza) {
  const s = desenfocar(alt, w, h, r, 2), o = new Float32Array(alt.length);
  for (let i = 0; i < o.length; i++) o[i] = tope((s[i] - alt[i]) * fuerza, 0, 1);
  return o;
}

/** Texto centrado de verdad (por su tinta) y ajustado a la caja. */
export function letrero(x, texto, cx, cy, an, al, fuente = KAI, peso = 700, estira = 1) {
  let t = al * 1.2;
  const pon = () => { x.font = `${peso} ${t}px ${fuente}`; const m = x.measureText(texto); return [m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, m]; };
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  let [w, h] = pon();
  const f = Math.min(an / w, al / h, 1.35 * (al / h)); t *= Math.min(f, an / w);
  const r = pon(), m = r[2], e = Math.min(estira, al / r[1]);
  x.save(); x.translate(cx, cy); x.scale(1, e);
  x.fillText(texto, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  x.restore();
  return t;
}

/** Nube ruyi (如意云) de trazo: cabeza de tres volutas y cola. */
export function nube(x, cx, cy, s, giro = 0, espejo = 1, cola = 1) {
  x.save(); x.translate(cx, cy); x.rotate(giro); x.scale(s * espejo, s); x.lineCap = x.lineJoin = "round";
  const w = x.lineWidth; x.lineWidth = w / s;
  const vol = (px, py, r, a0, v, m = 1) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, a = a0 + m * q * v, k = r * (1 - q * 0.8); x[i ? "lineTo" : "moveTo"](px + Math.cos(a) * k, py + Math.sin(a) * k); } x.stroke(); };
  vol(-0.42, 0.1, 0.3, Math.PI * 0.5, Math.PI * 3.1, 1);
  vol(0.42, 0.1, 0.3, Math.PI * 0.5, Math.PI * 3.1, -1);
  vol(0, -0.2, 0.36, Math.PI * 1.02, Math.PI * 1, 1);
  vol(0.02, -0.16, 0.21, Math.PI * 0.9, Math.PI * 2.4, 1);
  x.beginPath(); x.moveTo(-0.42, 0.4); x.bezierCurveTo(-0.2, 0.42, 0.2, 0.42, 0.42, 0.4); x.stroke();
  if (cola) { x.beginPath(); x.moveTo(0.1, 0.41); x.bezierCurveTo(0.6, 0.44, 0.85, 0.36, 1.2, 0.46); x.stroke(); x.beginPath(); x.moveTo(-0.12, 0.56); x.bezierCurveTo(0.3, 0.52, 0.55, 0.62, 0.9, 0.56); x.stroke(); }
  x.restore();
}
/** Greca (回纹) recta de x0 a x1. */
export function greca(x, x0, y0, largo, alto, n, vertical = false) {
  const p = [[0, 4], [0, 0], [4, 0], [4, 4], [1.45, 4], [1.45, 1.55], [2.7, 1.55], [2.7, 2.7]], u = largo / n;
  x.lineJoin = "miter"; x.lineCap = "square";
  for (let i = 0; i < n; i++) {
    x.beginPath();
    p.forEach(([a, b], k) => { const q = (i + (a + 0.65) / 5.3) * u, r = (b / 4) * alto; x[k ? "lineTo" : "moveTo"](vertical ? x0 + r : x0 + q, vertical ? y0 + q : y0 + r); });
    x.stroke();
  }
}

const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler();
/** Coloca una geometría (posición, giro, escala) y la devuelve. */
export const pon = (g, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], s = 1) => g.applyMatrix4(_m.compose(new Vector3(x, y, z), _q.setFromEuler(_e.set(a, b, c)), Array.isArray(s) ? new Vector3(...s) : new Vector3(s, s, s)));
/** Funde piezas del mismo material en una sola malla. */
export function fundir(lista) {
  const l = lista.map((g) => {
    const n = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k);
    g.dispose();
    return n;
  });
  const g = mergeGeometries(l), r = mergeVertices(g, 1e-5);
  l.forEach((n) => n.dispose()); g.dispose();
  r.clearGroups();
  return r;
}
export const malla = (g, m, sombra = 3) => { const o = new Mesh(Array.isArray(g) ? fundir(g) : g, m); o.castShadow = !!(sombra & 1); o.receiveShadow = !!(sombra & 2); return o; };
/** UV por posición: la veta y el oro no se estiran al extruir. */
export function uvCaja(g, k = 1, eje = "x") {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i));
    let s = a > b && a > c ? [z, y] : b > c ? [x, z] : [x, y];
    if (eje === "y") s = [s[1], s[0]];
    u.setXY(i, s[0] * k + 0.13, s[1] * k + 0.21);
  }
  return g;
}
export function rectRedondo(w, h, r, f = new Shape()) {
  const a = w / 2, b = h / 2;
  f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false); f.lineTo(a, b - r); f.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
  f.lineTo(-a + r, b); f.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false); f.lineTo(-a, -b + r); f.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
  return f;
}

/** Aproxima y centra la cámara para que las cajas (con sus giros en Y) llenen el lienzo sin salirse. */
export function encuadrar(camara, w, h, { cajas, giros = [0], azi = 0, alza = 0.1, lleno = 0.9, fov = 26 }) {
  const cz = Math.cos(alza), F = new Vector3(Math.sin(azi) * cz, Math.sin(alza), Math.cos(azi) * cz), R = new Vector3(Math.cos(azi), 0, -Math.sin(azi)), U = new Vector3().crossVectors(F, R);
  const pts = [], v = new Vector3();
  for (const g of giros) for (const [x0, x1, y0, y1, z0, z1] of cajas) for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) {
    v.set(x * Math.cos(g) + z * Math.sin(g), y, -x * Math.sin(g) + z * Math.cos(g)); pts.push([v.dot(R), v.dot(U), v.dot(F)]);
  }
  camara.fov = fov;
  const ky = Math.tan((fov * Math.PI) / 360) * lleno, kx = ky * (w / h);
  const cabe = (D) => {
    let a = -1e9, b = 1e9, c = -1e9, d = 1e9;
    for (const [x, y, z] of pts) { const q = D - z; if (q < 0.1) return null; a = Math.max(a, x - q * kx); b = Math.min(b, x + q * kx); c = Math.max(c, y - q * ky); d = Math.min(d, y + q * ky); }
    return a <= b && c <= d ? [(a + b) / 2, (c + d) / 2] : null;
  };
  let lo = 0.5, hi = 80;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (cabe(m)) hi = m; else lo = m; }
  const [x, y] = cabe(hi) || [0, 0], c = R.multiplyScalar(x).addScaledVector(U, y);
  camara.position.copy(c).addScaledVector(F, hi);
  camara.near = 0.1; camara.far = hi + 20;
  camara.lookAt(c);
  camara.aspect = w / h;
}

export function luzPrincipal(escena, { pos = [-2.8, 4.8, 4], int = 2.4, color = "#fff0d6", r = 2.4, mapa = 1024, radio = 5 } = {}) {
  const l = new DirectionalLight(color, int);
  l.position.set(...pos); l.castShadow = true; l.shadow.mapSize.set(mapa, mapa);
  Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 14 });
  l.shadow.radius = radio; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02;
  escena.add(l);
  return l;
}
/** Suelo que solo recoge sombra + mancha de contacto difuminada: sin bordes. */
export function sueloSombra(grupo, { y = 0, an = 3, fo = 2, op = 0.55, lado = 8, som = 0.08 } = {}) {
  const s = new Mesh(new PlaneGeometry(lado, lado), new ShadowMaterial({ opacity: som }));
  s.rotation.x = -Math.PI / 2; s.position.y = y; s.receiveShadow = true;
  const c = lienzo(128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [q, a] of [[0, 1], [0.55, 0.85], [0.75, 0.42], [0.9, 0.1], [1, 0]]) g.addColorStop(q, `rgba(8,1,3,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(an, fo), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, opacity: op, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = y + 0.002; m.renderOrder = -1;
  grupo.add(s, m);
}
export function texHalo(estrella) {
  const c = lienzo(128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  const p = estrella ? [[0, 1], [0.06, 0.8], [0.2, 0.14], [0.5, 0.02], [1, 0]] : [[0, 1], [0.12, 0.62], [0.3, 0.24], [0.6, 0.06], [1, 0]];
  for (const [q, a] of p) g.addColorStop(q, `rgba(255,${estrella ? 238 : 214},${estrella ? 200 : 150},${a})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  if (estrella) {
    x.globalCompositeOperation = "lighter"; x.translate(64, 64); x.fillStyle = "rgba(255,246,220,.9)";
    for (const [w, h] of [[62, 1.8], [1.8, 62]]) { x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(0, 0, 0, -h); x.quadraticCurveTo(0, 0, w, 0); x.quadraticCurveTo(0, 0, 0, h); x.quadraticCurveTo(0, 0, -w, 0); x.fill(); }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  return t;
}
export const halo = (tex, color = "#ffffff", s = 1, op = 0, delante = true) => { const o = new Sprite(new SpriteMaterial({ map: tex, color, blending: AdditiveBlending, transparent: true, opacity: op, depthWrite: false, depthTest: !delante })); o.scale.setScalar(s); return o; };

/** Orientación común: se inclina con el puntero, gira al arrastrar y vuelve. `giro(dt)` → ¿vivo? */
export function mano({ topeY = 0.5, topeX = 0.2, ix = 0.16, iy = 0.07, k = 38, c = 7 } = {}) {
  const y = { x: 0, v: 0 }, x = { x: 0, v: 0 }; let mx = 0, my = 0, cogida = false, vel = 0;
  const paso1 = (s, m, dt) => { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-k * (s.x - m) - c * s.v) * h; s.x += s.v * h; } if (Math.abs(s.x - m) < 5e-4 && Math.abs(s.v) < 3e-3) { s.x = m; s.v = 0; return false; } return true; };
  return {
    y, x,
    puntero(px, py) { mx = tope(px, -1, 1) * ix; my = tope(py, -1, 1) * iy; },
    arrastre(f, dx, dy, dt, an) {
      if (f === "inicio") { cogida = true; vel = mx = my = 0; }
      else if (f === "mueve") { const d = (dx / (an || 300)) * 2.2; y.x = tope(y.x + d, -topeY, topeY); vel = vel * 0.6 + (d / (dt / 1000)) * 0.4; x.x = tope(x.x + (dy / (an || 300)) * 0.8, -topeX, topeX); y.v = x.v = 0; }
      else { cogida = false; y.v = dt > 90 ? 0 : tope(vel, -3, 3); }
    },
    paso(dt) { if (cogida) return true; const a = paso1(y, mx, dt), b = paso1(x, my, dt); y.x = tope(y.x, -topeY, topeY); return a || b; },
  };
}

/** El oro mate de una cara tallada nunca queda negro aunque refleje la sala oscura. */
export const oroVivo = (m, f = 0.2) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.74, 0.42) * metalnessFactor * ${f.toFixed(3)};`); }; m.customProgramCacheKey = () => "oroVivo" + f; return m; };

export const torno = (p, n = 48) => new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)).reverse(), n, Math.PI);
/** Cuerda torcida de varios cabos a lo largo de una curva; rad(u) afina el grosor. */
export function cuerda(curva, r, vueltas, nu = vueltas * 5, { nv = 8, hondo = 0.26, rad = () => 1 } = {}) {
  const fr = curva.computeFrenetFrames(nu, false), pos = [], uv = [], idx = [], P = new Vector3();
  for (let i = 0; i <= nu; i++) {
    const u = i / nu; curva.getPointAt(u, P);
    for (let j = 0; j <= nv; j++) {
      const b = (j / nv) * TAU, q = r * rad(u) * (1 - hondo + hondo * Math.sqrt(Math.abs(Math.sin(u * vueltas * Math.PI + b)))), c = Math.cos(b) * q, s = Math.sin(b) * q, n = fr.normals[i], m = fr.binormals[i];
      pos.push(P.x + n.x * c + m.x * s, P.y + n.y * c + m.y * s, P.z + n.z * c + m.z * s); uv.push(u * 4, j / nv);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = i * (nv + 1) + j, s = p + nv + 1; idx.push(p, p + 1, s, s, p + 1, s + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** Borla de seda con sus hebras: cuelga de (0,0,0), alto ≈ s. */
export function borla(s = 0.4, hebras = 15) {
  const g = torno([[0.001, 0], [0.1, -0.02], [0.135, -0.09], [0.12, -0.17], [0.1, -0.2], [0.135, -0.27], [0.175, -0.55], [0.2, -1], [0.12, -0.99], [0.001, -0.97]], hebras * 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.2) { const f = 1 + 0.13 * Math.cos(Math.atan2(p.getX(i), p.getZ(i)) * hebras); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
  g.scale(s, s, s); g.computeVertexNormals();
  return g;
}
export const seda = (color, extra) => new MeshPhysicalMaterial({ color, roughness: 0.62, sheen: 1, sheenColor: "#ff9a86", sheenRoughness: 0.4, envMapIntensity: 0.8, ...extra });
/** Polígono con las puntas redondeadas. */
export function poligono(pts, r, f = new Shape()) {
  const n = pts.length;
  pts.forEach((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = Math.hypot(a[0] - p[0], a[1] - p[1]), v = Math.hypot(b[0] - p[0], b[1] - p[1]);
    f[i ? "lineTo" : "moveTo"](p[0] + ((a[0] - p[0]) / u) * r, p[1] + ((a[1] - p[1]) / u) * r);
    f.quadraticCurveTo(p[0], p[1], p[0] + ((b[0] - p[0]) / v) * r, p[1] + ((b[1] - p[1]) / v) * r);
  });
  f.closePath();
  return f;
}
export const extruir = (f, g, b, { seg = 4, curva = 10, k = 0.8, eje } = {}) => uvCaja(pon(new ExtrudeGeometry(f, { depth: Math.max(0.001, g - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curva }), [0, 0, b]), k, eje);
/** Espiral plana de alambre (voluta de nube). */
export function voluta(cx, cy, z, r, a0, vueltas, m = 1, g = 0.014, cola = 0.18) {
  const p = []; for (let i = 0; i <= 26; i++) { const q = i / 26, a = a0 + m * q * vueltas * TAU, k = r * (1 - q * (1 - cola)); p.push(new Vector3(cx + Math.cos(a) * k, cy + Math.sin(a) * k, z)); }
  return new TubeGeometry(new CatmullRomCurve3(p), 44, g, 6);
}
