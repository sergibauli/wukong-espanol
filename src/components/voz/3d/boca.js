// v34 · La cabeza que enseña el sonido. Busto de jade que se abre como una caja de gabinete: corte de marfil con filo de
// oro, cavidades de laca roja, dientes de nácar y lengua viva. La postura sale de pron/articulacion.js; el tiempo, de la
// voz que suena de verdad (leerPulso) o, en la repetición a cámara lenta, de su partitura.
import {
  AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PointLight, Points, Scene,
  ShaderMaterial, Shape, ShapeUtils, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, TubeGeometry, CatmullRomCurve3,
  Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido, textura } from "../../tres/relieve.js";
import { envolvente, leerPulso } from "../pulso.js";
import {
  CARA_INF, CARA_SUP, curva, curvaS, caminos, EJE_MANDIBULA, FARINGE, FONEMAS, GIRO_MANDIBULA, GLOTIS, GROSOR_VELO, INCISIVO_INF, INCISIVO_SUP,
  LABIO_DENTRO, LABIO_INF_DENTRO, lengua, mezcla, mover, NUCA, PALADAR, partitura, posturaEn, posturaVacia, sonidosDe, sonidosDeSilaba,
  SUELO_BOCA, SUELO_NASAL, TECHO_NASAL, velo,
} from "../../pron/articulacion.js";

const TAU = Math.PI * 2;
// tabla [y, valor] de mayor a menor y
const recta = (t) => (y) => {
  if (y >= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (y >= t[i][0]) { const q = (y - t[i][0]) / (t[i - 1][0] - t[i][0]); return mezcla(t[i][1], t[i - 1][1], q); }
  return t[t.length - 1][1];
};
const gauss = (x) => Math.exp(-x * x);

/* ---------- Escultura ---------- */
const alisa = (t) => recta(curva(t.map(([y, v]) => [v, y]), 8).map(([v, y]) => [y, v])); // la misma tabla, sin quiebros
const ANCHO = alisa([[17.6, 0], [17.3, 2.2], [16.6, 3.9], [15.4, 5.4], [13.6, 6.6], [11, 7.25], [8.5, 7.25], [6.5, 7.0], [4, 6.75], [2, 6.35], [0, 5.85], [-2, 5.25], [-3.4, 4.6], [-4.4, 4.35], [-5.4, 4.45], [-7, 4.6], [-9.5, 4.75], [-12.4, 5.6]]);
const PLANO = alisa([[8.6, 9.06], [7, 8.45], [5, 8.7], [3, 9.1], [1.2, 9.4], [-0.6, 9.4], [-2, 9.15], [-3.2, 8.6], [-4.2, 7.6], [-5, 6.1], [-5.45, 5.1]]);
const SALE = alisa([[8.5, 1.6], [7, 1.0], [6, 0.92], [5, 1.0], [4, 1.22], [3.3, 1.62], [2.8, 1.8], [2.35, 1.6], [2.1, 1.7], [1.6, 2.3], [1, 2.75], [0.3, 2.7], [0, 2.62], [-0.6, 2.5], [-1.4, 2.3], [-2.5, 2.3], [-3.3, 2.5], [-4.2, 3], [-5, 3.4]]);
const nucaEn = recta(curva(NUCA, 8).map(([x, y]) => [y, x]));
const pot = (v, e) => Math.sign(v) * Math.abs(v) ** e;

/** Nacimiento del pelo visto de lado: por encima de esta altura hay pelo. */
const PELO = (() => { const p = curva([[-8, 0.9], [-5, 1.0], [-3.2, 2.6], [-2.6, 4], [-1.8, 6.6], [-0.4, 7.9], [1.2, 5.6], [1.9, 4.4], [2.5, 5.6], [3.4, 7.6], [4.6, 9.8], [6.2, 11.7], [7.6, 12.5], [9, 12.7]], 6).reverse(), f = recta(p);
  // se consulta tres veces por píxel de la piel: en tabla, no buscando el tramo cada vez
  const n = 2048, a = -11, k = n / 23, tabla = Float32Array.from({ length: n + 2 }, (_, i) => f(a + i / k));
  return (x) => { const q = Math.max(0, Math.min(n, (x - a) * k)), i = q | 0; return tabla[i] + (tabla[i + 1] - tabla[i]) * (q - i); };
})();
// distancia (con signo) al nacimiento del pelo
const alPelo = (x, y) => { const h = PELO(x), k = (PELO(x + 0.15) - PELO(x - 0.15)) / 0.3; return (y - h) / Math.sqrt(1 + k * k); };
const CINTA = recta([[9, 11.15], [5, 11.0], [0, 10.7], [-5, 10.4], [-9.5, 10.2]]);

/** Punto de la piel: fila del perfil (xf, y) y ángulo θ (0 = delante, π = nuca), mitad z ≥ 0. */
function piel(xf, y, th, o) {
  const c = mezcla(-0.6, -1.2, curvaS((-y - 3) / 4)), b = y > 8.6 || y < -5.45 ? xf : Math.min(PLANO(y), xf), w = ANCHO(y), xb = nucaEn(y);
  const co = Math.cos(th), si = Math.max(0, Math.sin(th));
  let x = co >= 0 ? c + (b - c) * pot(co, 0.84) : c + (xb - c) * pot(-co, 0.92), z = w * pot(si, 0.9);
  // la quijada queda por fuera del cuello
  const quijada = -4.7 + (9.2 - x) * 0.3, bajo = curvaS((quijada - y) / 1.1) * curvaS((x + 1.5) / 2.5);
  z *= 1 - 0.17 * bajo * (1 - curvaS((-y - 6) / 3));
  if (co > 0) x += (xf - b) * curvaS(co * 3) * Math.exp(-1.15 * Math.abs(z / SALE(y)) ** (y > 2.2 ? 2.1 : 2.5));
  if (co > 0) {
    const f = curvaS(co * 2.2);
    x += f * (0.34 * gauss((y - 2.95) / 0.62) * gauss((z - 1.42) / 0.5)); // aletas de la nariz
    x -= f * (0.95 * gauss((y - 6.75) / 1.25) * gauss((z - 2.75) / 1.55)); // cuenca del ojo
    x += f * (0.78 * gauss((y - 6.15) / 0.92) * gauss((z - 3.05) / 1.35)); // globo, con el párpado cerrado
    x += f * (0.26 * gauss((y - (8.05 - 0.1 * (z - 2.8) ** 2)) / 0.5) * curvaS((z - 0.5) / 1) * (1 - curvaS((z - 4) / 1.6))); // ceja
    x += f * (0.42 * gauss((y - 3.9) / 1.7) * gauss((z - 4.5) / 1.7)); // pómulo
    x -= f * (0.3 * gauss((y - 0.3) / 1.6) * gauss((z - 4.4) / 1.3)); // mejilla
  }
  const l = Math.hypot(x - c, z) || 1, lado = curvaS(z / 0.5);
  const pelo = y > -1 ? curvaS(alPelo(x, y) / (y < 4 && co < 0 ? 2.4 : 0.4)) * 0.26 : 0, cinta = y > 9 ? Math.sqrt(gauss((y - CINTA(x)) / 0.42)) * 0.16 : 0, g = pelo + cinta;
  o[0] = x + ((x - c) / l) * g; o[1] = y + 0.45 * pelo * curvaS((y - 12) / 4); o[2] = z + (z / l) * g * lado;
  return o;
}
const K = 52; // columnas de la piel
const ANGULO = Array.from({ length: K + 1 }, (_, k) => Math.PI * (0.42 * (k / K) + 0.58 * (k / K) ** 1.7));

function mallaPiel() {
  // filas: perfil de arriba, dobladillo del labio, dobladillo de abajo y perfil de abajo
  const sup = curva(CARA_SUP, 4), inf = curva(CARA_INF, 4), dS = curva(LABIO_DENTRO, 2).reverse().slice(1), dI = curva(LABIO_INF_DENTRO, 2).slice(0, -1);
  const filas = [
    ...sup.map((p) => ({ p, lado: 1 })), ...dS.map((q) => ({ p: sup[sup.length - 1], d: [q[0] - 10.3, q[1]], lado: 1 })),
    ...dI.map((q) => ({ p: inf[0], d: [q[0] - 10.25, q[1]], lado: -1 })), ...inf.map((p) => ({ p, lado: -1 })),
  ];
  const nS = sup.length + dS.length, R = filas.length, n = R * (K + 1), base = new Float32Array(n * 3), lado = new Int8Array(n), uv = new Float32Array(n * 2), o = [0, 0, 0];
  filas.forEach((f, r) => {
    for (let k = 0; k <= K; k++) {
      const i = r * (K + 1) + k;
      piel(f.p[0], f.p[1], ANGULO[k], o);
      if (f.d) { const g = 1 - curvaS((o[2] - 1.0) / 1.5); o[0] += f.d[0] * g; o[1] += f.d[1] * g; }
      base.set(o, i * 3);
      lado[i] = f.lado;
      uv[i * 2] = k / K; uv[i * 2 + 1] = 1 - r / (R - 1);
    }
  });
  // las filas van apretadas solo donde hay rasgos: en la bóveda y el cuello basta una de cada dos
  const teje = (salta, dk) => {
    const ix = [];
    for (let r = 0, s; r < R - 1; r = s) {
      s = r + 1;
      if (r === nS - 1) continue; // aquí se abre la boca (los dobladillos se tocan en la mejilla)
      while (s < R - 1 && s !== nS - 1 && s - r < salta(filas[r].p[1]) && filas[s].lado === filas[r].lado) s++;
      for (let k = 0, d; k < K; k += d) { d = k >= 32 ? 2 : dk; const a = r * (K + 1) + k, b = s * (K + 1) + k; ix.push(a, a + d, b, a + d, b + d, b); } // de la oreja a la nuca, la mitad de columnas
    }
    return ix;
  };
  const ix = teje((y) => (y > 9 || y < -6 ? 2 : 1), 1);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(base.slice(), 3));
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setIndex(ix);
  const mueve = [];
  for (let i = 0; i < n; i++) if (base[i * 3 + 1] < 3.2 && base[i * 3 + 1] > -8 && base[i * 3] > 0.4) mueve.push(i);
  // costura de la mejilla: última fila de arriba y primera de abajo
  const cose = [];
  for (let k = 0; k <= K; k++) {
    const a = (sup.length - 1) * (K + 1) + k, b = (nS + dI.length) * (K + 1) + k;
    if (base[a * 3 + 2] > 2.3) cose.push([a, b]);
  }
  // la misma piel con la cuarta parte de caras: el revés de la puerta y la mitad que queda detrás del corte
  const ligera = new BufferGeometry();
  for (const k of ["position", "uv"]) ligera.setAttribute(k, g.attributes[k]);
  ligera.setIndex(teje(() => 2, 2));
  return { g, ligera, base, lado, mueve, cose, filas, R };
}

/** Jade, pelo de laca negra, cinta de oro, cejas y párpados a pincel: se pinta sobre la rejilla de la piel. */
async function pintarPiel(m, W, H) {
  const col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), rel = new Uint8Array(W * H * 4);
  const a = ruido(256, 256, 4, 9, 5), v = ruido(256, 256, 3, 31, 5), P = m.base;
  for (let y = 0, t0 = performance.now(); y < H; y++) {
    if (performance.now() - t0 > 24) { await respiro(); t0 = performance.now(); } // en trozos: la página sigue respondiendo
    const fr = (y / (H - 1)) * (m.R - 1), r0 = Math.min(m.R - 2, Math.floor(fr)), tr = fr - r0;
    for (let x = 0; x < W; x++) {
      const fk = (x / (W - 1)) * K, k0 = Math.min(K - 1, Math.floor(fk)), tk = fk - k0, i = (r0 * (K + 1) + k0) * 3, j = i + (K + 1) * 3;
      const q = (c) => mezcla(mezcla(P[i + c], P[i + 3 + c], tk), mezcla(P[j + c], P[j + 3 + c], tk), tr);
      const X = q(0), Y = q(1), Z = q(2), o = (y * W + x) * 4;
      const na = a[((((Y + 20) * 9) | 0) & 255) * 256 + ((((X + Z) * 9 + 512) | 0) & 255)], nv = v[((((Y * 0.8 + 20) * 7) | 0) & 255) * 256 + ((((X - Z * 0.7) * 7 + 512) | 0) & 255)];
      const t = suave((na - 0.3) / 0.42), veta = Math.max(0, 1 - Math.abs(nv - 0.5) * 16) * 0.5;
      let R = mezcla(150, 204, t), G = mezcla(190, 226, t), Bz = mezcla(160, 200, t), ru = 0.3, me = 0, re = 128;
      R = mezcla(R, 236, veta); G = mezcla(G, 244, veta); Bz = mezcla(Bz, 224, veta);
      if (X > 5 && Z < 3.2 && Y < 1.4 && Y > -1.5) { // labios con un velo de cinabrio
        const alto = (Y > 0 ? 0.86 - 0.14 * gauss(Z / 0.32) : 1.0) * Math.sqrt(Math.max(0, 1 - (Z / 2.55) ** 2)), lb = 1 - curvaS((Math.abs(Y) - alto + 0.06) / 0.12);
        R = mezcla(R, 186, lb * 0.82); G = mezcla(G, 62, lb * 0.82); Bz = mezcla(Bz, 58, lb * 0.82); ru -= 0.08 * lb;
      }
      if (X > 3 && Y < 9 && Y > 5) { // párpado y ceja, pincelados
        const yl = 5.72 + 0.16 * ((Z - 3.05) / 1.3) ** 2 + 0.12 * (Z - 3), par = Z > 1.75 && Z < 4.85 ? 1 - curvaS((Math.abs(Y - yl) - 0.035) / 0.05) : 0;
        const ye = 8.0 - 0.13 * (Z - 2.6) ** 2 + 0.06 * (Z - 1), gr = 0.17 * curvaS((Z - 0.95) / 0.7) * (1 - curvaS((Z - 3.6) / 1.5)), ce = Z > 0.9 && Z < 5 ? 1 - curvaS((Math.abs(Y - ye) - gr) / 0.06) : 0;
        const pl = Z > 1.9 && Z < 4.7 ? 0.55 * (1 - curvaS(Math.abs(Y - yl - 0.62 + 0.05 * (Z - 3) ** 2) / 0.05)) : 0, ti = Math.max(par, ce, pl);
        R = mezcla(R, 34, ti); G = mezcla(G, 30, ti); Bz = mezcla(Bz, 28, ti); re -= 34 * Math.max(par, pl);
      }
      if (X > 8 && Z < 0.8 && Y > 8.8 && Y < 10.6) { // flor de cinabrio en la frente (花钿)
        const dx = Z, dy = Y - 9.7, an = Math.atan2(dy, dx), rr = Math.hypot(dx, dy), fl = 1 - curvaS((rr - 0.34 - 0.16 * Math.cos(an * 5 - Math.PI / 2)) / 0.05), oj = 1 - curvaS((rr - 0.12) / 0.04);
        R = mezcla(R, 184, fl); G = mezcla(G, 22, fl); Bz = mezcla(Bz, 34, fl); R = mezcla(R, 255, oj); G = mezcla(G, 206, oj); Bz = mezcla(Bz, 110, oj); me = oj;
      }
      const hp = Y > -1 ? curvaS((alPelo(X, Y) + 0.06) / 0.14) : 0;
      if (hp > 0) { // mechones que van al moño
        const an = Math.atan2(Y - 17.2, X + 4.4) + Z * 0.05, h = 0.5 + 0.5 * Math.sin(an * 74 + Math.sin(Z * 1.1 + an * 5) * 1.6 + na * 5), f = h * h;
        R = mezcla(R, 14 + 46 * f, hp); G = mezcla(G, 9 + 22 * f, hp); Bz = mezcla(Bz, 11 + 20 * f, hp); ru = mezcla(ru, 0.4 - 0.16 * f, hp); re = mezcla(re, 70 + 110 * h, hp);
      }
      const dc = Math.abs(Y - CINTA(X)), ci = Y > 9 ? 1 - curvaS((dc - 0.42) / 0.05) : 0;
      if (ci > 0) {
        const dib = Math.abs((((X + Z) * 1.15 + 40) % 1) - 0.5) * 2, rj = dib + dc * 2.6 < 0.72;
        R = mezcla(R, rj ? 150 : 255, ci); G = mezcla(G, rj ? 14 : 200, ci); Bz = mezcla(Bz, rj ? 26 : 96, ci); me = rj ? 0 : ci; ru = mezcla(ru, rj ? 0.22 : 0.26, ci); re = mezcla(re, rj ? 90 : 170, ci);
      }
      col[o] = R; col[o + 1] = G; col[o + 2] = Bz; col[o + 3] = 255;
      orm[o] = 255; orm[o + 1] = ru * 255; orm[o + 2] = me * 255; orm[o + 3] = 255;
      rel[o] = rel[o + 1] = rel[o + 2] = re; rel[o + 3] = 255;
    }
  }
  return [textura(col, W, H, { srgb: true, aniso: 8 }), textura(orm, W, H), textura(rel, W, H, { aniso: 8 })];
}

/* ---------- Cara del corte ---------- */
// nube de buen agüero (祥云): dos volutas, lomo y cola
const nubeRuyi = (x, cx, cy, r, d = 1) => {
  const vol = (ax, ay, q, s, ini, vueltas) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, an = ini + s * t * vueltas * TAU, R = q * (1 - 0.86 * t); x[i ? "lineTo" : "moveTo"](ax + Math.cos(an) * R, ay + Math.sin(an) * R); } x.stroke(); };
  vol(cx - d * r * 0.62, cy, r * 0.62, d, d > 0 ? 0.25 * Math.PI : 0.75 * Math.PI, 1.55);
  vol(cx + d * r * 0.5, cy + r * 0.12, r * 0.46, -d, d > 0 ? 0.8 * Math.PI : 0.2 * Math.PI, 1.5);
  x.beginPath(); x.arc(cx - d * r * 0.08, cy - r * 0.42, r * 0.5, Math.PI * 1.02, Math.PI * 1.98); x.stroke();
  x.beginPath(); x.moveTo(cx - d * r * 0.9, cy + r * 0.62); x.quadraticCurveTo(cx + d * r * 0.3, cy + r * 0.95, cx + d * r * 1.7, cy + r * 0.42); x.stroke();
};
/** Marfil con dibujo encima: x = color, g = pan de oro. Coordenadas en unidades. */
function pintarCorte(x0, x1, y0, y1, W, dibujar) {
  const H = Math.round((W * (y1 - y0)) / (x1 - x0)), u = W / (x1 - x0), capas = [0, 0].map(() => { const q = lienzo(W, H).getContext("2d", { willReadFrequently: true }); q.setTransform(u, 0, 0, -u, -x0 * u, y1 * u); q.lineCap = q.lineJoin = "round"; return q; });
  capas[1].strokeStyle = "#fff";
  dibujar(...capas);
  const [a, b] = capas.map((q) => q.getImageData(0, 0, W, H).data), n = ruido(256, 256, 4, 5, 6), fi = ruido(256, 256, 48, 8, 2);
  const col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), rel = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const px = i % W, py = (i / W) | 0, gr = fi[(py & 255) * 256 + (px & 255)] - 0.5, o = i * 4, k = a[o + 3] / 255, v = (n[((py >> 1) & 255) * 256 + ((px >> 1) & 255)] - 0.5) * 34 + gr * 16, m = b[o + 3] / 255;
    for (let q = 0; q < 3; q++) col[o + q] = Math.max(0, Math.min(255, mezcla(mezcla([240, 226, 196][q] + v, a[o + q], k), [246, 196, 98][q], m)));
    col[o + 3] = orm[o] = orm[o + 3] = rel[o + 3] = 255;
    orm[o + 1] = 255 * mezcla(mezcla(0.42, 0.26, k), 0.24, m); orm[o + 2] = 255 * m;
    rel[o] = rel[o + 1] = rel[o + 2] = mezcla(mezcla(150, 118, k), 200, m) + gr * 10;
  }
  return { map: textura(col, W, H, { srgb: true, aniso: 8 }), orm: textura(orm, W, H, { aniso: 8 }), rel: textura(rel, W, H, { aniso: 8 }), caja: [x0, x1, y0, y1] };
}
const camino = (x, pts, cerrar) => { x.beginPath(); pts.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a, b)); if (cerrar) x.closePath(); };

const corteCraneo = (W) => pintarCorte(-10.6, 12.4, -12.6, 18.4, W, (x, g) => {
  // caja del cráneo: tablero de laca roja con nubes en pan de oro, donde estaría el cerebro
  const seso = curva([[1.6, 7.9], [4.2, 8.4], [6.4, 8.7], [7.7, 9.7], [7.6, 11.6], [6.3, 13.9], [3.9, 15.5], [0.6, 16.3], [-3, 16], [-6, 14.2], [-7.9, 11.2], [-8.1, 7.8], [-7.2, 5.1], [-5.6, 3.9], [-4.2, 3.9], [-3.4, 5.0], [-2.2, 6.2], [-0.5, 7.0], [1.6, 7.9]], 8);
  camino(x, seso, true);
  const lg = x.createRadialGradient(-0.5, 11, 1, -0.5, 10, 10);
  lg.addColorStop(0, "#8d1224"); lg.addColorStop(0.7, "#5f0a18"); lg.addColorStop(1, "#3d0610");
  x.fillStyle = lg; x.fill();
  g.lineWidth = 0.13; camino(g, seso, true); g.stroke();
  g.save(); g.clip(); g.lineWidth = 0.085;
  [[-5.2, 12.6, 1.35, 1], [-1.6, 13.7, 1.5, -1], [2.3, 13.3, 1.35, 1], [5.2, 11.2, 1.1, -1], [-6.0, 8.8, 1.25, -1], [-2.6, 9.9, 1.45, 1], [1.2, 10.2, 1.3, -1], [3.9, 9.3, 0.7, 1], [-5.7, 5.6, 0.95, 1], [-2.9, 7.3, 0.75, -1], [-0.2, 8.1, 0.62, 1]].forEach(([a, b, r, d]) => { g.save(); g.translate(a, b); g.scale(1, -1); nubeRuyi(g, 0, 0, r, d); g.restore(); });
  g.restore();
  // tabla del hueso
  x.strokeStyle = "rgba(150,112,62,.5)"; x.lineWidth = 0.05;
  camino(x, curva([[8.5, 9.4], [8.4, 11.6], [7, 14.4], [4.4, 16.2], [0.6, 17.05], [-3.4, 16.7], [-6.8, 14.8], [-8.7, 11.4], [-8.8, 7.6], [-7.8, 4.5]], 8)); x.stroke();
  // senos frontal y esfenoidal
  for (const s of [[[8.0, 8.1], [8.35, 8.9], [8.2, 9.6], [7.75, 9.1], [8.0, 8.1]], [[-0.4, 5.5], [0.5, 6.2], [1.3, 7.0], [0.4, 7.1], [-0.6, 6.4], [-0.4, 5.5]]]) { const q = curva(s, 6); camino(x, q, true); x.fillStyle = "#6d0d1c"; x.fill(); g.lineWidth = 0.07; camino(g, q, true); g.stroke(); }
  // canal y vértebras
  camino(x, curva([[-4.75, 3.9], [-4.85, 1], [-4.8, -4], [-4.95, -8], [-5.4, -12.8], [-6.0, -12.8], [-5.65, -8], [-5.45, -4], [-5.5, 1], [-5.6, 3.9]], 6), true); x.fillStyle = "rgba(94,14,28,.9)"; x.fill();
  [[-2.9, 2.6], [-2.95, 0.6], [-2.95, -1.3], [-2.95, -3.2], [-3.0, -5.1], [-3.1, -7.0], [-3.25, -8.9], [-3.45, -10.9]].forEach(([a, b], i) => {
    const w = 1.32 + i * 0.03, h = 0.72, q = [[a - w, b - h], [a - w * 0.94, b], [a - w, b + h], [a, b + h * 0.9], [a + w, b + h], [a + w * 0.92, b], [a + w, b - h], [a, b - h * 0.9]];
    camino(x, q, true); x.fillStyle = "rgba(205,176,124,.75)"; x.fill();
    g.lineWidth = 0.07; camino(g, q, true); g.stroke();
  });
});
const corteBoca = (W) => pintarCorte(1, 12.2, -12.6, 5, W, (x, g) => {
  const hueso = (p) => { const q = curva(p, 6); camino(x, q, true); x.fillStyle = "rgba(205,176,124,.7)"; x.fill(); g.lineWidth = 0.05; camino(g, q, true); g.stroke(); };
  hueso([[3.9, 3.6], [5.2, 3.74], [7.4, 3.62], [8.9, 3.25], [9.45, 2.4], [9.35, 1.75], [8.85, 1.75], [8.35, 1.95], [7.5, 2.95], [6.1, 3.42], [4.6, 3.55], [3.9, 3.6]]); // paladar
  hueso([[8.7, -1.5], [9.15, -1.6], [9.5, -2.4], [9.55, -3.2], [9.1, -3.95], [8.3, -3.95], [7.95, -3.2], [8.25, -2.3], [8.7, -1.5]]); // mandíbula
  // suelo de la boca: fibras en abanico
  x.strokeStyle = "rgba(178,62,52,.55)"; x.lineWidth = 0.05;
  for (let i = 0; i < 13; i++) { const t = i / 12; x.beginPath(); x.moveTo(7.9, -3.4 - t * 0.3); x.quadraticCurveTo(5.4, -4.0 - t * 0.55, 2.4 + t * 0.3, -5.1 - t * 1.1); x.stroke(); }
  // hioides, tiroides y anillos de la tráquea
  hueso([[2.4, -5.8], [3.0, -5.7], [3.2, -6.0], [2.8, -6.3], [2.35, -6.15], [2.4, -5.8]]);
  hueso([[2.9, -6.9], [3.75, -6.95], [3.7, -7.8], [3.2, -8.5], [2.75, -8.1], [2.9, -6.9]]);
  for (let i = 0; i < 4; i++) hueso([[1.75, -9.1 - i * 0.95], [2.15, -9.05 - i * 0.95], [2.2, -9.45 - i * 0.95], [1.85, -9.6 - i * 0.95], [1.75, -9.1 - i * 0.95]]);
});

/* ---------- Mallas que se deforman ---------- */
// hasta dónde se puede ahondar sin asomar por la otra mitad de la cara
const hondo = (x, y) => (y > 4.3 ? Math.max(0.2, (9.5 - x) * 0.8) : y > 2 ? Math.max(0.28, (11 - x) * 0.72) : Math.max(0.6, (10.6 - x) * 1.7));
const malla = (n, conUv) => { const g = new BufferGeometry(), p = new Float32Array(n * 3), q = new Float32Array(n * 3), uv = conUv && new Float32Array(n * 2); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("normal", new BufferAttribute(q, 3)); if (uv) g.setAttribute("uv", new BufferAttribute(uv, 2)); return { g, p, q, uv, sucia() { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } }; };
const relleno = (pts) => ShapeUtils.triangulateShape(pts.map((p) => new Vector2(p[0], p[1])), []).flat();
const M = 5; // puntos del filete de oro (medio cordón)
function filete(N, mat, reves) {
  const f = malla(N * M), ix = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = ((i + 1) % N) * M + j; if (reves) ix.push(a, b, a + 1, a + 1, b, b + 1); else ix.push(a, a + 1, b, a + 1, b + 1, b); }
  f.g.setIndex(ix);
  const m = new Mesh(f.g, mat);
  m.frustumCulled = false;
  return { m, punto(i, x, y, nx, ny, r, z) { for (let j = 0; j < M; j++) { const an = (j / (M - 1)) * Math.PI, c = -Math.cos(an), s = Math.sin(an), k = (i * M + j) * 3; f.p[k] = x + nx * c * r; f.p[k + 1] = y + ny * c * r; f.p[k + 2] = z + s * r; f.q[k] = nx * c; f.q[k + 1] = ny * c; f.q[k + 2] = s; } }, sucia: f.sucia };
}
// Cara plana de una pieza + filete de oro en su borde + pared de laca hacia dentro (cav = hondura por punto, 0 = no hay)
function pieza([contorno, cavidad], lado, dib, mat, mOro, mLaca, r) {
  const N = contorno.length, alReves = ShapeUtils.area(contorno.map((p) => new Vector2(...p))) < 0;
  const pts = alReves ? contorno.slice().reverse() : contorno, cav = alReves ? cavidad.slice().reverse() : cavidad, [x0, x1, y0, y1] = dib.caja;
  const c = malla(N, true), f = filete(N, mOro), D = 7, w = malla(N * D), wi = [], q = pts.map((p) => p.slice()), o = [0, 0, 0, 0, 0];
  pts.forEach(([x, y], i) => { c.p.set([x, y, 0], i * 3); c.q[i * 3 + 2] = 1; c.uv.set([(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)], i * 2); });
  c.g.setIndex(relleno(pts));
  for (let i = 0; i < N; i++) if (cav[i] && cav[(i + 1) % N]) for (let j = 0; j < D - 1; j++) { const a = i * D + j, b = ((i + 1) % N) * D + j; wi.push(a, b, a + 1, a + 1, b, b + 1); }
  w.g.setIndex(wi);
  const cara = new Mesh(c.g, mat), pared = new Mesh(w.g, mLaca), grupo = new Group();
  cara.castShadow = cara.receiveShadow = pared.receiveShadow = f.m.receiveShadow = true;
  cara.frustumCulled = pared.frustumCulled = false;
  grupo.add(cara, f.m, pared);
  const poner = (p) => {
    if (lado && p) for (let i = 0; i < N; i++) { o[3] = pts[i][1]; o[4] = pts[i][0]; mover(pts[i][0], pts[i][1], 0, lado, p, o); c.p[i * 3] = q[i][0] = o[0]; c.p[i * 3 + 1] = q[i][1] = o[1]; }
    for (let i = 0; i < N; i++) {
      const a = q[(i + N - 1) % N], b = q[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; // hacia fuera
      f.punto(i, q[i][0], q[i][1], nx, ny, r, -0.01);
      const h = Math.min(cav[i], hondo(pts[i][0], pts[i][1]));
      if (h) for (let j = 0; j < D; j++) { const an = (j / (D - 1)) * Math.PI * 0.5, e = h * 0.34 * (1 - Math.cos(an)), k = (i * D + j) * 3; w.p[k] = q[i][0] + nx * e; w.p[k + 1] = q[i][1] + ny * e; w.p[k + 2] = -h * Math.sin(an); }
    }
    c.sucia(); f.sucia(); w.sucia();
    w.g.computeVertexNormals();
  };
  poner(null);
  return { grupo, poner };
}
// Cuerpo blando entre dos bordes (dorso y vientre): media sección redondeada hacia dentro, corte plano y filete
function blando(n, V, mCuerpo, mCorte, mOro, r) {
  const b = malla(n * (V + 1), true), ix = [], c = malla(n * 2, true), ci = [], f = filete(n * 2, mOro, true);
  for (let i = 0; i < n; i++) for (let j = 0; j <= V; j++) { const k = i * (V + 1) + j; b.uv.set([i / (n - 1), j / V], k * 2); if (i < n - 1 && j < V) ix.push(k, k + 1, k + V + 1, k + 1, k + V + 2, k + V + 1); }
  for (let i = 0; i < n; i++) { c.q[i * 6 + 2] = c.q[i * 6 + 5] = 1; c.uv.set([i / (n - 1), 1, i / (n - 1), 0], i * 4); if (i < n - 1) ci.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  b.g.setIndex(ix); c.g.setIndex(ci);
  const cuerpo = new Mesh(b.g, mCuerpo), corte = new Mesh(c.g, mCorte), grupo = new Group();
  cuerpo.castShadow = cuerpo.receiveShadow = corte.receiveShadow = corte.castShadow = true;
  cuerpo.frustumCulled = corte.frustumCulled = false;
  grupo.add(cuerpo, corte, f.m);
  const poner = (T, Bj, ancho, zeta) => {
    for (let i = 0; i < n; i++) {
      const [tx, ty] = T[i], [bx, by] = Bj[i], mx = (tx + bx) / 2, my = (ty + by) / 2, hx = (tx - bx) / 2, hy = (ty - by) / 2, w = ancho(i / (n - 1));
      c.p.set([tx, ty, zeta, bx, by, zeta], i * 6);
      for (let j = 0; j <= V; j++) { const a = (j / V) * Math.PI, k = (i * (V + 1) + j) * 3, co = pot(Math.cos(a), 0.8); b.p[k] = mx + hx * co; b.p[k + 1] = my + hy * co; b.p[k + 2] = zeta - w * Math.abs(Math.sin(a)) ** 0.75; }
    }
    const N = n * 2, P = (t) => (t < n ? T[t] : Bj[N - 1 - t]);
    for (let i = 0; i < N; i++) { const s = P(i), a = P((i + N - 1) % N), e = P((i + 1) % N), l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; f.punto(i, s[0], s[1], -(e[1] - a[1]) / l, (e[0] - a[0]) / l, r, zeta); }
    b.sucia(); c.sucia(); f.sucia();
    b.g.computeVertexNormals();
  };
  return { grupo, poner };
}

/* ---------- Aire ---------- */
const GRANOS = 1000;
function aireNuevo() {
  const g = new BufferGeometry(), pos = new Float32Array(GRANOS * 3), dat = new Float32Array(GRANOS * 3); // dat: tamaño, alfa, frío (sin voz)
  g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("dat", new BufferAttribute(dat, 3));
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { px: { value: 20 } },
    vertexShader: "attribute vec3 dat; varying vec3 v; uniform float px; void main(){ v=dat; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=max(1.5,dat.x*px/(-p.z)); }",
    fragmentShader: "varying vec3 v; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float n=pow(1.-d,2.6)+.9*smoothstep(.34,.0,d); vec3 c=mix(vec3(1.,.62,.16),vec3(.62,.8,1.),v.z); c=mix(c,mix(vec3(1.,.95,.78),vec3(.95,.98,1.),v.z),smoothstep(.4,.0,d)*.8); gl_FragColor=vec4(c*n,v.y*min(1.,n)); }",
  });
  const p = new Points(g, m);
  p.frustumCulled = false;
  p.renderOrder = 5;
  return { p, pos, dat, m, g };
}
const halo = () => {
  const c = lienzo(128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,250,225,1)"); g.addColorStop(0.16, "rgba(255,224,140,.95)"); g.addColorStop(0.42, "rgba(255,176,60,.3)"); g.addColorStop(1, "rgba(255,150,40,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  return t;
};
const tubo3 = (pts, n, r, lados, mat) => new Mesh(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), n, r, lados), mat);

// Resolución mientras se mueve: baja sola si el equipo no llega. En reposo siempre se pinta entera. Se recuerda entre pantallas.
let escala = 1, subidas = 0;
const DUR = 2.7; // presentación: la cabeza de jade, entera, se abre y enseña el corte
/** Valores: { familia, silaba, texto (lo que suena), toma (cambia en cada reproducción), plano: "busto"|"boca", entrada: "nada"|undefined } */
export default async function crearBoca(vista, ini) {
  const quieto = vista.quieto, grande = (vista.px || 400) > 520, escena = new Scene(), camara = new PerspectiveCamera(20, 1.2, 1, 400);
  escena.environmentIntensity = 0.62;
  const sol = new DirectionalLight("#fff1da", 2.5);
  sol.position.set(16, 26, 30);
  sol.target.position.set(4, 1, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 17, bottom: -15, near: 8, far: 75 });
  sol.shadow.radius = 4; sol.shadow.bias = -0.001; sol.shadow.normalBias = 0.05;
  const contra = new DirectionalLight("#9fd8ff", 0.9);
  contra.position.set(-20, 6, -18);
  const garganta = new PointLight("#ff9a3c", 0, 12, 1.6), punto = new PointLight("#ffc766", 0, 7, 1.7);
  const giro = new Group(), busto = new Group();
  giro.add(busto);
  escena.add(sol, sol.target, contra, giro);
  busto.add(garganta, punto);

  sol.shadow.autoUpdate = false; // la sombra solo se rehace cuando algo se ha movido
  sol.shadow.needsUpdate = true;

  // --- materiales ---
  const mOro = new MeshStandardMaterial({ color: "#ffc45a", metalness: 1, roughness: 0.24 });
  const mOroFino = new MeshStandardMaterial({ color: "#ffd07a", metalness: 1, roughness: 0.3, side: DoubleSide });
  const laca = (color, o) => new MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2, ...o });
  const mLaca = laca("#8c1022", { side: DoubleSide, envMapIntensity: 0.55 });
  const mNacar = laca("#fffaf0", { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.55, iridescenceIOR: 1.35, envMapIntensity: 0.85, side: DoubleSide });
  const mEncia = laca("#c24a4c"), mPelo = laca("#1d0f12", { roughness: 0.3 }), mJadeLiso = laca("#b4d8be", { roughness: 0.3, clearcoat: 0.55 });

  // --- piel de jade, dos mitades con la misma geometría ---
  const m = mallaPiel(), [tc, to, tr] = await pintarPiel(m, grande ? 896 : 512, grande ? 896 : 512);
  await respiro();
  const mJade = new MeshPhysicalMaterial({ map: tc, roughnessMap: to, metalnessMap: to, roughness: 1, metalness: 1, bumpMap: tr, bumpScale: 2.2, clearcoat: 0.55, clearcoatRoughness: 0.16, envMapIntensity: 0.95 });
  mJade.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float jf = 1.0 - saturate(dot(normalize(vViewPosition), normal));
      totalEmissiveRadiance += diffuseColor.rgb * (1.0 - metalnessFactor) * (0.05 + 0.42 * jf * jf) * vec3(0.8, 1.0, 0.86);`);
  };
  const pielFija = new Mesh(m.g, mJade), pielPuerta = new Mesh(m.g, mJade), dentroPuerta = new Mesh(m.ligera, new MeshStandardMaterial({ color: "#5e0a18", roughness: 0.5, side: BackSide }));
  pielFija.scale.z = -1;
  pielFija.receiveShadow = pielPuerta.receiveShadow = true;
  const coser = () => {
    m.g.computeVertexNormals();
    const n = m.g.attributes.normal.array;
    for (let i = 0; i < n.length / 3; i += K + 1) for (const j of [i, i + K]) { const l = Math.hypot(n[j * 3], n[j * 3 + 1]) || 1; n[j * 3] /= l; n[j * 3 + 1] /= l; n[j * 3 + 2] = 0; }
    for (const [a, b] of m.cose) for (let c = 0; c < 3; c++) n[a * 3 + c] = n[b * 3 + c] = (n[a * 3 + c] + n[b * 3 + c]) / 2;
  };
  coser();
  m.ligera.setAttribute("normal", m.g.attributes.normal);
  // oreja, moño, corona y horquilla de cada mitad
  const tocado = (lado) => {
    const g = new Group(), o = new Group(), s = new Shape();
    curva([[0.5, 1.9], [-0.5, 2.1], [-1.15, 1.4], [-1.15, 0.2], [-0.85, -0.9], [-0.62, -2.1], [-0.1, -2.75], [0.4, -2.2], [0.55, -1.0], [0.75, 0.5], [0.5, 1.9]], 5).forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, y));
    const perla = new Mesh(new SphereGeometry(0.26, 14, 10), mOro);
    perla.position.set(0.05, -2.95, 0.3);
    o.add(new Mesh(new ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 3 }), mJadeLiso), perla,
      tubo3([[0.35, 0.4, 0.3], [0.5, 1.6, 0.36], [-0.4, 2.02, 0.42], [-1.08, 1.3, 0.44], [-1.05, 0.1, 0.42], [-0.72, -1.1, 0.36]], 30, 0.17, 8, mJadeLiso), tubo3([[-0.62, 1.1, 0.3], [-0.62, 0.2, 0.34], [-0.35, -0.6, 0.34], [0.2, -0.75, 0.32]], 20, 0.14, 8, mJadeLiso));
    o.position.set(-0.35, 4.6, 6.62); o.rotation.set(0.03, -0.32, 0.12);
    const bola = new Mesh(new SphereGeometry(2.35, 28, 18, 0, Math.PI), mPelo), aro = new Mesh(new TorusGeometry(1.75, 0.3, 10, 24, Math.PI), mOro), cab = new Mesh(new SphereGeometry(0.5, 16, 12), mJadeLiso), pasador = new Mesh(new CylinderGeometry(0.17, 0.12, 4.4, 10), mOro);
    bola.scale.set(1.08, 0.92, 1); bola.position.set(-4.7, 18.6, 0);
    aro.rotation.x = Math.PI / 2; aro.scale.z = 1.6; aro.position.set(-4.35, 17.0, 0);
    pasador.rotation.x = Math.PI / 2; pasador.position.set(-4.7, 18.5, 2.2); cab.position.set(-4.7, 18.5, 4.5);
    g.add(o, bola, aro, pasador, cab);
    g.oreja = o;

    g.scale.z = lado;
    return g;
  };
  const puerta = new Group(), bisagra = new Group();
  puerta.add(pielPuerta, dentroPuerta, tocado(1));
  bisagra.position.set(-9.2, 0, 0); puerta.position.set(9.2, 0, 0); // la puerta gira por la nuca
  bisagra.add(puerta);
  const dentro = new Group(); // lo que solo se ve con el busto abierto
  const tocadoFijo = tocado(-1);
  busto.add(pielFija, tocadoFijo, bisagra, dentro);
  await respiro();

  // --- caras del corte ---
  const dC = corteCraneo(grande ? 896 : 512);
  await respiro();
  const dB = corteBoca(grande ? 896 : 640);
  await respiro();
  const mCorte = (d) => new MeshPhysicalMaterial({ map: d.map, roughnessMap: d.orm, metalnessMap: d.orm, roughness: 1, metalness: 1, bumpMap: d.rel, bumpScale: 1.4, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.8 });
  const union = (...trozos) => {
    const p = [], c = [], cerca = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02;
    for (const [pts, h] of trozos) for (const q of pts) { if (p.length && cerca(p[p.length - 1], q)) { if (h) c[c.length - 1] = h; continue; } p.push(q); c.push(h || 0); }
    if (cerca(p[0], p[p.length - 1])) { p.pop(); c.pop(); }
    return [p, c];
  };
  // el borde del corte sigue la piel ya esculpida (pelo y cinta incluidos)
  const bordeS = [], bordeN = [], bordeI = [], bordeNI = [];
  m.filas.forEach((f, r) => { if (f.d) return; const i = r * (K + 1) * 3, j = i + K * 3, b = m.base; (f.lado > 0 ? bordeS : bordeI).push([b[i], b[i + 1]]); (f.lado > 0 ? bordeN : bordeNI).push([b[j], b[j + 1]]); });
  const nariz = bordeS.findIndex(([, y], i) => i > 30 && y <= 2.52);
  const craneo = pieza(union([bordeS.slice(0, nariz + 1).reverse()], [bordeN], [bordeNI], [curva(FARINGE, 6), 2.6], [curva(TECHO_NASAL, 6), 2.6]), 0, dC, mCorte(dC), mOroFino, mLaca, 0.11);
  const maxilar = pieza(union([bordeS.slice(nariz + 1)], [curva(LABIO_DENTRO, 5).reverse(), 0.3], [curva(PALADAR, 5).reverse(), 2.9], [[[3.4, 3.58]]], [curva(SUELO_NASAL, 5), 2.2]), 1, dB, mCorte(dB), mOroFino, mLaca, 0.075);
  const mandibula = pieza(union([bordeI], [curva(SUELO_BOCA, 5), 2.7], [curva(LABIO_INF_DENTRO, 5), 0.3]), -1, dB, mCorte(dB), mOroFino, mLaca, 0.075);
  // fondo de las cavidades
  const fs = curva([[-1.3, -12.4], [-1.3, 1.5], [0, 5.2], [4, 7.3], [8.3, 6.6], [10.6, 3.6], [9.9, 2.6], [9.3, 1.7], [9.0, 0], [8.9, -1.5], [8.2, -2.8], [5.6, -4.4], [2.4, -5.8], [1.7, -8], [1.7, -12.4]], 4);
  const plancha = (pts, z, mat) => { const g = malla(pts.length); pts.forEach(([x, y], i) => { g.p.set([x, y, z < 0 ? -Math.min(-z, hondo(x, y) + 0.02) : z], i * 3); g.q[i * 3 + 2] = 1; }); g.g.setIndex(relleno(pts)); const q = new Mesh(g.g, mat); q.receiveShadow = true; return q; };
  dentro.add(plancha(fs, -2.7, laca("#5c0a18", { side: DoubleSide, envMapIntensity: 0.4 })));
  // cornetes de la nariz: tres volutas de laca con hilo de oro
  const zc = (x) => -Math.min(1.9, hondo(x, 5) - 0.45);
  for (const [p, r] of [[[[2.2, 4.75], [4.6, 4.85], [5.6, 4.88], [6.5, 4.85]], 0.34], [[[2.4, 5.65], [4.6, 5.85], [6.2, 5.8], [7.3, 5.6]], 0.32], [[[3.2, 6.45], [4.6, 6.65], [6.2, 6.55]], 0.22]]) {
    const t = tubo3(p.map(([x, y]) => [x, y, zc(x)]), 28, r, 12, mEncia);
    t.castShadow = t.receiveShadow = true;
    dentro.add(t, tubo3(p.map(([x, y]) => [x, y - r * 0.55, zc(x) + r * 0.86]), 28, 0.035, 6, mOroFino));
    for (const e of [p[0], p[p.length - 1]]) { const b = new Mesh(new SphereGeometry(r, 12, 8), mEncia); b.position.set(e[0], e[1], zc(e[0])); dentro.add(b); }
  }
  // moño cortado, con la espiral del pelo en oro
  const rodaja = new Mesh(new CylinderGeometry(2.33, 2.33, 0.04, 40), mPelo), espiral = [];
  rodaja.rotation.x = Math.PI / 2; rodaja.scale.set(1.08, 1, 0.92); rodaja.position.set(-4.7, 18.6, -0.02);
  for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * TAU * 3.2, r = 2.3 * (1 - t * 0.9); espiral.push([-4.7 + Math.cos(a) * r * 1.08, 18.6 + Math.sin(a) * r * 0.92, 0.03]); }
  dentro.add(craneo.grupo, maxilar.grupo, mandibula.grupo, rodaja, tubo3(espiral, 96, 0.055, 5, mOroFino));
  await respiro();

  // --- dientes ---
  const quijada = new Group(), abajo = new Group(), molde = new RoundedBoxGeometry(1, 1, 1, 2, 0.36);
  quijada.position.set(...EJE_MANDIBULA, 0);
  abajo.position.set(-EJE_MANDIBULA[0], -EJE_MANDIBULA[1], 0);
  quijada.add(abajo);
  const arco = (sup) => {
    const g = new Group(), enc = [], f = sup ? 1 : 0.88;
    let s = 0;
    const elip = (a) => [4.3 + 5.12 * Math.cos(a) - (sup ? 0 : 0.36), -3.05 * Math.sin(a)], en = (q) => { let a = 0, l = 0, p = elip(0); while (l < q && a < 1.55) { const n = elip((a += 0.01)); l += Math.hypot(n[0] - p[0], n[1] - p[1]); p = n; } return p; };
    [[0.86, 1.4, 0.42], [0.72, 1.3, 0.42], [0.78, 1.42, 0.62], [0.74, 1.12, 0.86], [0.74, 1.08, 0.9], [1.02, 1.0, 1.05], [1.02, 0.95, 1.05]].forEach(([w, h, d], i) => {
      const [x, z] = en(s + (w * f) / 2), [x1, z1] = en(s + (w * f) / 2 + 0.05), t = new Mesh(molde, mNacar);
      s += w * f * 1.01;
      t.scale.set(d, h, w * f); t.rotation.y = -Math.atan2(z1 - z, x1 - x) - Math.PI / 2; t.rotation.z = (sup ? 0.1 : -0.18) * (1 - i / 6);
      t.position.set(x, sup ? 0.62 + i * 0.03 : -0.52 - i * 0.02, z - 0.02);
      t.receiveShadow = true;
      g.add(t);
    });
    for (let i = 0; i <= 14; i++) { const [x, z] = en((i / 14) * 5.9); enc.push([x - 0.18, sup ? 1.5 : -1.42, z - 0.1]); }
    const e = tubo3(enc, 40, 0.42, 10, mEncia), p = curva(sup ? INCISIVO_SUP : INCISIVO_INF, 4);
    e.castShadow = e.receiveShadow = true;
    p.pop();
    g.add(e, plancha(p, 0.05, mNacar), tubo3([...p, p[0]].map(([x, y]) => [x, y, 0.05]), 48, 0.035, 6, mOroFino));
    return g;
  };
  dentro.add(arco(true), quijada);
  abajo.add(arco(false));

  // --- lengua, velo, epiglotis y cuerdas ---
  const papilas = (() => { const n = 256, a = ruido(n, n, 24, 3, 3), b = ruido(n, n, 60, 6, 2), o = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = 255 * (a[i] * 0.4 + b[i] * 0.6); o[i * 4 + 3] = 255; } const t = textura(o, n, n, { repetir: true }); t.repeat.set(3, 2); return t; })();
  const fibras = (() => {
    const c = lienzo(512, 256), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#f07a66"); g.addColorStop(0.35, "#e05f50"); g.addColorStop(1, "#b83a38");
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = "rgba(255,196,170,.4)"; x.lineWidth = 1.6;
    for (let i = 0; i < 34; i++) { x.beginPath(); x.moveTo(150 + i * 5, 256); x.quadraticCurveTo(60 + i * 13, 130, -10 + i * 16, 8); x.stroke(); }
    x.strokeStyle = "rgba(130,20,26,.35)";
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, 14 + i * 9); x.bezierCurveTo(170, 10 + i * 9, 340, 20 + i * 9, 512, 40 + i * 12); x.stroke(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    return t;
  })();
  const len = blando(43, 14, laca("#e2503f", { clearcoat: 0.85, bumpMap: papilas, bumpScale: 1.6, side: DoubleSide, envMapIntensity: 0.7 }), laca("#ffffff", { map: fibras, side: DoubleSide, envMapIntensity: 0.7 }), mOroFino, 0.07);
  const mVelo = laca("#e58a78", { side: DoubleSide }), vel = blando(21, 10, mVelo, mVelo, mOroFino, 0.06), epi = blando(9, 8, mVelo, mVelo, mOroFino, 0.05);
  const ce = curva([[1.75, -5.5], [1.3, -4.6], [0.85, -3.7], [0.75, -3.05]], 3).slice(0, 9);
  epi.poner(ce.map(([x, y], i) => [x - 0.17 + i * 0.012, y]), ce.map(([x, y], i) => [x + 0.17 - i * 0.012, y + 0.05]), (t) => 0.75 * Math.sin(Math.PI * (0.25 + 0.7 * t)) + 0.05, 0.02);
  dentro.add(len.grupo, vel.grupo, epi.grupo);
  // cuerdas vocales: dos cuerdas de oro, como las del guqin
  const cuerdas = [0, 1].map((i) => {
    const n = 25, V = 7, g = malla(n * V), ix = [], mat = new MeshStandardMaterial({ color: "#ffd684", metalness: 0.85, roughness: 0.25, emissive: "#ff9a2e", emissiveIntensity: 0 }), me = new Mesh(g.g, mat);
    for (let a = 0; a < n - 1; a++) for (let b = 0; b < V; b++) { const c = (b + 1) % V; ix.push(a * V + b, a * V + c, a * V + V + b, a * V + c, a * V + V + c, a * V + V + b); }
    g.g.setIndex(ix);
    me.frustumCulled = false;
    dentro.add(me);
    return { mat, poner(fase, amp, abre) {
      for (let a = 0; a < n; a++) {
        const t = a / (n - 1), s = Math.sin(Math.PI * t), y = GLOTIS + (i ? -0.16 : 0.06) + s * Math.sin(fase + i * 2.4) * amp, z = 0.12 - i * (0.42 + abre * 0.75 * s), r = 0.085 + 0.03 * s;
        for (let b = 0; b < V; b++) { const an = (b / V) * TAU; g.p.set([mezcla(-1.0, 1.62, t), y + Math.cos(an) * r, z + Math.sin(an) * r], (a * V + b) * 3); }
      }
      g.sucia(); g.g.computeVertexNormals();
    } };
  });
  for (const x of [-1.02, 1.6]) { const c = new Mesh(new SphereGeometry(0.2, 14, 10), mOro); c.scale.set(0.7, 1.25, 1.2); c.position.set(x, GLOTIS - 0.05, 0.02); dentro.add(c); }

  // --- peana ---
  const torno = (p, mat) => { const x = new Mesh(new LatheGeometry(p.map((v) => new Vector2(...v)).reverse(), 56), mat); x.scale.x = 1.12; x.position.x = -1.3; x.receiveShadow = true; return x; };
  busto.add(torno([[0, -12.35], [5.9, -12.35], [6.15, -12.5], [6.15, -12.85], [5.9, -13.0], [0, -13.0]], mOro));
  busto.add(torno([[0, -13.0], [6.6, -13.0], [7.0, -13.25], [6.7, -13.7], [6.3, -14.2], [6.9, -14.7], [7.6, -15.0], [7.7, -15.6], [0, -15.6]], laca("#2b0d0c", { roughness: 0.3, clearcoat: 0.9 })));

  // --- contacto y aire ---
  const brillo = new Sprite(new SpriteMaterial({ map: halo(), blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, opacity: 0 })), aire = aireNuevo();
  brillo.renderOrder = 6;
  busto.add(brillo, aire.p);
  const granos = Array.from({ length: GRANOS }, (_, i) => ({ u: -1, nariz: false, r: Math.sqrt((i * 0.618034) % 1), a: (i * 2.39996) % TAU, z: ((i * 0.7548777) % 1) * 2 - 1, t: 0.6 + ((i * 0.5698) % 1) * 0.9, son: 1, vida: 0 }));

  /* ---------- Estado ---------- */
  const post = posturaVacia(), prev = posturaVacia();
  let v = ini, modo = "reposo", t = 0, par, sonidos, toma = ini.toma, espera = 0, estado = null, momento = "", vocalFija = false, repetir = false, sonado = false, voz = 0, presentada = false;
  let entra = quieto || ini.entrada === "nada" ? DUR : 0.6, fase = 0, amp = 0, luzP = 0, luzG = 0, soltar = 0, reloj = 0, rutas = null;
  const yaw = { x: 0, v: 0 }, vuelta = { x: 0, v: 0 }, alza = { x: 0, v: 0 }, zoom = { x: 0, v: 0 }, foco = [6.5, 0];
  let ix = 0, iy = 0, cogida = false, asp = 1.2, libre = 0;
  const avisa = (m2) => { if (m2 !== momento) { momento = m2; vista.alPasar({ momento: m2 }); } };
  const dif = (ks) => ks.reduce((s, k) => s + Math.abs(post[k] - prev[k]), 0);
  const mv = [0, 0, 0, 0, 0];
  let ancho = 0, alto = 0, antesMs = 0, seguia = false, media = 0, cuadros = 0, giroAntes = 9;
  const MIN = Math.max(0.6, 0.75 / Math.min(2, window.devicePixelRatio || 1));
  // El motor recorta dt a 0,05 s: con pocos fotogramas la animación duraría minutos. Aquí cuenta el reloj de verdad.
  function tiempo(dt) {
    const ahora = performance.now(), ms = ahora - antesMs;
    antesMs = ahora;
    if (!seguia || dt < 0.017) { if (!seguia) media = cuadros = 0; return dt; }
    media = cuadros++ ? media * 0.7 + ms * 0.3 : ms;
    if (escala > MIN && media > 38 && cuadros >= (media > 90 ? 3 : 8)) { escala = media > 70 ? MIN : Math.max(MIN, escala * 0.8); media = cuadros = 0; }
    return dt < 0.05 ? dt : Math.min(0.4, ms / 1000);
  }
  function resolucion(e) {
    const c = vista.canvas, w = Math.round(ancho * e), h = Math.round(alto * e);
    if (!w || !h || (c.width === w && c.height === h)) return;
    c.width = w; c.height = h;
    vista.sucia = true; // cambiar el tamaño borra el lienzo: se pinta en este mismo fotograma
    encuadrar();
  }

  function moldear(forzar) {
    const caras = forzar || dif(["man", "ls", "li", "ade", "red", "muerde"]) > 0.002;
    let l = dif(["vel", "est"]);
    for (let i = 0; i < 16; i++) l += Math.abs(post.len[i] - prev.len[i]);
    if (!caras && l < 0.002) return;
    sol.shadow.needsUpdate = true;
    for (const k in post) if (k !== "len") prev[k] = post[k];
    prev.len.set(post.len);
    if (caras) {
      const p = m.g.attributes.position.array, b = m.base;
      for (const i of m.mueve) { const j = i * 3; mv[3] = b[j + 1]; mv[4] = b[j]; mover(b[j], b[j + 1], b[j + 2], m.lado[i], post, mv); p[j] = mv[0]; p[j + 1] = mv[1]; p[j + 2] = mv[2]; }
      m.g.attributes.position.needsUpdate = true;
      coser();
      maxilar.poner(post); mandibula.poner(post);
      quijada.rotation.z = -post.man * GIRO_MANDIBULA;
    }
    const [T, A] = lengua(post, 6);
    len.poner(T, A, (s) => mezcla(1.9, 2.55, Math.sin(Math.min(1, s * 1.7) * Math.PI * 0.5)) * (1 - 0.8 * curvaS((s - 0.62) / 0.4)) * (1 - 0.42 * post.est * curvaS((s - 0.35) / 0.3)), 0.03);
    const V = curva(velo(post.vel), 5), arr = [], aba = [];
    V.forEach(([x, y], i) => { const a = V[Math.max(0, i - 1)], b = V[Math.min(V.length - 1, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = (i / (V.length - 1)) * 4, k = Math.min(3, Math.floor(s)), g = mezcla(GROSOR_VELO[k], GROSOR_VELO[k + 1], s - k) * (i === V.length - 1 ? 0.45 : 1), nx = ((b[1] - a[1]) / q) * g, ny = ((b[0] - a[0]) / q) * g; arr.push([x + nx, y - ny]); aba.push([x - nx, y + ny]); });
    vel.poner(aba, arr, (s) => mezcla(2.4, 0.45, curvaS((s - 0.3) / 0.6)), 0.02);
    rutas = caminos(post, T);
  }

  function soplar(dt) {
    const e = estado, f = e.fonema, activo = modo !== "reposo" && f.aire !== "calla" && !e.pasado, R = rutas;
    let corte = 99;
    if (f.toca) { let d0 = 9; R.oral.forEach(([x, y], i) => { const d = i < 4 ? 99 : Math.hypot(x - f.toca[0], y - f.toca[1]); if (d < d0) { d0 = d; corte = i; } }); }
    const tapado = activo && ((e.cerrado && !e.antes) || (f.aire === "cierre" && e.antes && !e.previo)), lenta = modo === "lento", prisa = lenta ? 1 : 2.6;
    if (soltar === 1) for (let i = 0, n = 0; i < GRANOS && n < 260; i++) if (granos[i].u < 0 && i % 5) { const g = granos[i]; g.u = corte - Math.random() * 1.1; g.nariz = false; g.son = f.son ? 1 : 0; g.vida = 0.1; n++; } // lo acumulado sale de golpe
    if (soltar > 0) soltar = Math.max(0, soltar - dt * (lenta ? 1.1 : 3));
    let nace = activo ? dt * GRANOS * 0.95 * prisa : 0, vivo = false;
    const son = activo && !(e.antes ? par.notas[e.i].s && FONEMAS[par.notas[e.i].s].son : f.son) ? 0 : 1, P0 = aire.pos, D0 = aire.dat;
    for (let i = 0; i < GRANOS; i++) {
      const g = granos[i];
      if (g.u < 0) {
        if (nace <= Math.random()) { D0[i * 3 + 1] = 0; continue; }
        nace -= 1; g.u = Math.random() * (t < (lenta ? 0.45 : 0.1) ? Math.min(corte, f.aire === "nariz" ? 4 : 11) : 1.2); g.nariz = false; g.son = son; g.vida = 0;
      }
      vivo = true;
      g.vida += dt;
      if (!g.nariz && g.u >= 4 && g.u < 4.4 && post.vel > 0.5 && f.aire === "nariz" && g.r < 0.93) g.nariz = true;
      const P = g.nariz ? R.nasal : R.oral, n = P.length;
      let k = Math.min(n - 2, Math.floor(g.u)), q = g.u - k, A = P[k], C = P[k + 1];
      let v1 = (5.2 + 1.9 / Math.max(0.22, mezcla(A[2], C[2], q))) * prisa * (0.75 + 0.5 * g.t) * (activo ? 1 : 0.7);
      if (!g.nariz && f.aire === "roce" && k >= corte - 1) v1 *= 1.7;
      if (!g.nariz && soltar > 0 && k > 5) v1 *= 1 + 5 * soltar;
      let nu = g.u + (v1 * dt) / (Math.hypot(C[0] - A[0], C[1] - A[1]) || 0.5);
      // el aire no pasa: se amontona detrás del cierre
      if (!g.nariz && (tapado || (activo && f.aire === "nariz")) && g.u <= corte + 0.05) nu = Math.min(nu, Math.max(g.u - dt * 2, corte - 0.1 - g.r * g.r * 1.35 * (0.8 + 0.2 * Math.sin(reloj * 5 + i))));
      g.u = nu;
      if (g.u >= n - 1.02 || (!activo && g.vida > 5)) { g.u = -1; D0[i * 3 + 1] = 0; continue; }
      k = Math.min(n - 2, Math.floor(g.u)); q = g.u - k; A = P[k]; C = P[k + 1];
      const h = mezcla(A[2], C[2], q), fuera = curvaS((g.u - (n - 5)) / 1.4), w = reloj * (2 + g.t) + i, nx = A[1] - C[1], ny = C[0] - A[0], nl = Math.hypot(nx, ny) || 1, d = (Math.sin(g.a) * g.r * h * 0.86) / nl;
      const lat = f.aire === "lados" && !g.nariz ? Math.max(0, 1 - Math.abs(g.u - corte) / 3) : 0;
      P0[i * 3] = mezcla(A[0], C[0], q) + nx * d + Math.sin(w) * 0.05 + fuera * Math.cos(w * 0.9) * 0.25 * h;
      P0[i * 3 + 1] = mezcla(A[1], C[1], q) + ny * d + Math.cos(w * 1.1) * 0.05 + fuera * Math.sin(w * 0.9) * 0.25 * h;
      P0[i * 3 + 2] = 0.16 + g.z * Math.min(0.5, h * 0.5) - lat * (1.5 + g.r * 0.6) + fuera * g.z * h * 0.9;
      const niebla = i % 5 === 0; // una de cada cinco es vaho: grande y tenue
      D0[i * 3] = niebla ? (0.9 + g.t * 0.5) * (1 + fuera * 1.3) : (0.17 + 0.24 * g.t * g.t) * (1 + fuera * 0.5);
      D0[i * 3 + 1] = Math.min(1, g.vida * 5) * (1 - curvaS((g.u - (n - 3.6)) / 2.5)) * (niebla ? 0.13 : 0.72) * (tapado && !g.nariz && g.u > corte - 2.6 && g.u < corte ? 1.5 : 1) * (modo === "voz" ? 0.6 + 0.6 * voz : 1);
      D0[i * 3 + 2] = 1 - g.son;
    }
    aire.g.attributes.position.needsUpdate = aire.g.attributes.dat.needsUpdate = true;
    return vivo;
  }

  // qué trozo del MP3 es voz (fuera los silencios)
  const vozDe = (url) => {
    const e = url && envolvente(url).listo;
    if (!e || e.voz) return e?.voz;
    const x = e.valores;
    let a = 0, b = x.length - 1;
    while (a < b && x[a] < 0.07) a++;
    while (b > a && x[b] < 0.07) b--;
    return (e.voz = [a / x.length, (b + 1) / x.length]);
  };
  const lento = () => { sonidos = sonidosDeSilaba(v.familia, v.silaba); par = partitura(sonidos, true); modo = "lento"; t = -0.15; soltar = 0; momento = ""; avisa("lento"); };
  const posar = (q) => { sonidos = sonidosDeSilaba(v.familia, v.silaba); const p = partitura(sonidos, true), n = vocalFija ? p.notas[p.notas.length - 1] : p.notas[0]; posturaEn(p, n.ini + 0.05, q); return { i: 0, fonema: FONEMAS[n.s], dentro: 0, cerrado: false, golpe: 0, nota: n }; };
  const meta = posturaVacia();

  function avanzar(dt) {
    if (modo === "voz") {
      const p = leerPulso();
      voz += ((p.nivel ?? 0.6) * (p.sonando ? 1 : 0) - voz) * Math.min(1, dt * 26);
      if (p.sonando) {
        const z = vozDe(p.url);
        let a = p.avance;
        if (a == null) { espera = Math.max(0, espera) + dt; a = Math.min(0.99, espera / Math.max(0.6, sonidos.length * 0.17)); } // voz del sistema: no dice por dónde va
        else if (z) a = (a - z[0]) / Math.max(0.02, z[1] - z[0]);
        t = Math.max(t, a); sonado = true;
      } else if (sonado || (espera -= dt) < -2.4) { // terminó (o no llegó a sonar)
        t += dt * 2.4;
        if (t > 1.45 || !sonado) { if (repetir) lento(); else { modo = "reposo"; avisa("fin"); } }
      }
    } else if (modo === "lento" && (t += dt) > par.dura + 1) { modo = "reposo"; avisa("fin"); }
    if (modo !== "reposo") {
      const antes = estado, l = modo === "lento";
      estado = posturaEn(par, t, post, l ? 9.5 : 65);
      if (antes?.cerrado && !estado.cerrado) { soltar = 1; if (l) { momento = ""; avisa("suelta"); } }
      if (l && !estado.pasado && !estado.antes) { if (estado.fonema.aire === "libre") avisa("vocal"); else if (momento === "lento") avisa("contacto"); }
      return true;
    }
    // en reposo se queda enseñando la consonante (o la vocal, si no la hay)
    estado = posar(meta);
    const k = quieto || dt > 0.5 ? 1 : Math.min(1, dt * 7);
    let s = 0;
    for (const a in meta) if (a !== "len") { const d = Math.abs(meta[a] - post[a]); s += d; post[a] = d < 0.003 ? meta[a] : mezcla(post[a], meta[a], k); }
    for (let i = 0; i < 16; i++) { const d = Math.abs(meta.len[i] - post.len[i]); s += d; post.len[i] = d < 0.003 ? meta.len[i] : mezcla(post.len[i], meta.len[i], k); }
    return s > 0.02 && k < 1;
  }

  function encuadrar() {
    // lo que hay que ver, en unidades: el busto entero o de la nariz a la garganta, con sitio para el aire
    const A = { x: 4.2, y: 2.2, w: 27, h: 36.5 }, busto = v.plano === "busto", C = busto ? { x: 7.6, y: 1.6, w: 27.5, h: 28.5 } : { x: 9.0, y: 0.2, w: 21, h: 17.6 } /* la cara acaba antes del 64 % del ancho: el resto es de la sílaba */;
    const alto = (q) => Math.max(q.h, q.w / asp), e = suave(tramo(entra, 1.15, 2.6)), z = zoom.x * 0.85, tan = Math.tan((camara.fov * Math.PI) / 360);
    const h = mezcla(alto(A), alto(C), e) * (1 - (busto ? 0.42 : 0.3) * zoom.x), cx = mezcla(mezcla(A.x, C.x, e), foco[0], z), cy = mezcla(mezcla(A.y, C.y, e), foco[1], z), D = h / 2 / tan, al = 0.1 + alza.x;
    camara.position.set(cx, cy + Math.sin(al) * D, Math.cos(al) * D);
    camara.lookAt(cx, cy, 0);
    aire.m.uniforms.px.value = (vista.canvas.height || 300) / (2 * tan);
  }
  const girar = () => { giro.rotation.y = mezcla(-1.02, -0.24, suave(tramo(entra, 0.35, 1.7))) + yaw.x + vuelta.x; };

  avanzar(1);
  moldear(true);
  for (const c of cuerdas) c.poner(0, 0, 1);

  const api = {
    escena, camara,
    redim(w, h) { asp = w / h; ancho = w; alto = h; },
    actualizar(n, primera) {
      const familia = n.familia !== v.familia, sil = familia || n.silaba !== v.silaba, suena = n.toma !== toma;
      v = n; toma = n.toma;
      if (primera) { girar(); encuadrar(); return; }
      if (quieto) { if (suena || sil) { vocalFija = false; avanzar(1); moldear(); vista.repintar(); } return; }
      if (familia) { vuelta.x -= TAU; entra = Math.max(entra, 2); presentada = true; }
      if (suena && n.texto) {
        const propia = n.texto === n.silaba, s = propia ? sonidosDeSilaba(n.familia, n.silaba) : sonidosDe(n.texto);
        if (!s.length) return;
        repetir = propia && !n.corrido;
        sonidos = s; par = partitura(s, false); modo = "voz"; t = -0.25; sonado = false; espera = 0; soltar = 0; presentada = true; momento = ""; avisa("voz");
      } else if (sil) { modo = "reposo"; avisa("fin"); }
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.16; iy = Math.max(-1, Math.min(1, y)) * 0.07; },
    arrastre(q, dx, dy, dt, ancho) {
      if (q === "inicio") { cogida = true; ix = iy = 0; }
      else if (q === "mueve") { yaw.x += (dx / (ancho || 300)) * 3.4; yaw.v = 0; }
      else { cogida = false; libre = 2.2; }
    },
    pulsar() {
      if (!quieto) { if (modo !== "voz") lento(); return; }
      vocalFija = !vocalFija; // sin movimiento: consonante ↔ vocal
      avanzar(1); moldear(); vista.repintar();
    },
    paso(dt0) {
      const dt = tiempo(dt0);
      let vivo = false;
      if (vista.sucia) sol.shadow.needsUpdate = true;
      reloj += dt;
      if (entra < DUR) { entra = Math.min(DUR, entra + Math.min(0.15, dt)); /* que se vea abrirse aunque vaya lento */ vivo = true; if (entra >= DUR && !presentada) { presentada = true; if (escala > MIN || media < 70) lento(); } } // con un equipo muy lento, tras abrirse se queda quieta
      // la puerta de jade se abre por la nuca y sale de escena
      const ab = suave(tramo(entra, 0.75, 1.85));
      bisagra.visible = ab < 0.995;
      bisagra.rotation.y = -ab * 2.05;
      bisagra.position.z = ab * 1.5;
      vivo = avanzar(dt) || vivo;
      moldear();
      const e = estado, f = e.fonema, act = modo !== "reposo" && !e.pasado, cerca = modo === "lento" && !e.pasado && f.toca && f.aire !== "libre";
      if (cerca) { const q = zoom.x < 0.02 ? 1 : Math.min(1, dt * 5); foco[0] = mezcla(foco[0], (v.plano === "busto" ? 8 : 8.4) + f.toca[0] * 0.2, q); foco[1] = mezcla(foco[1], f.toca[1] * 0.6 - 0.7, q); }
      if (!quieto) {
        vivo = muelle(zoom, cerca ? 1 : modo === "lento" && act ? 0.18 : 0, dt, 13, 7.2) || vivo;
        if (cogida) vivo = true;
        else if (libre > 0) { libre -= dt; vivo = true; }
        else { yaw.x = ((((yaw.x + Math.PI) % TAU) + TAU) % TAU) - Math.PI; vivo = muelle(yaw, ix, dt, 24, 9) || vivo; }
        vivo = muelle(vuelta, 0, dt, 15, 7.4) || vivo;
        vivo = muelle(alza, iy, dt, 30, 10) || vivo;
      }
      girar();
      encuadrar();
      const deFrente = Math.cos(giro.rotation.y);
      dentro.visible = ab > 0 && deFrente > -0.02; // de espaldas al corte, solo la piel de jade
      pielFija.geometry = !bisagra.visible && deFrente > 0.9 ? m.ligera : m.g; // detrás del corte solo asoma el canto
      tocadoFijo.oreja.visible = deFrente < 0.3; // la oreja del otro lado
      // mientras se abre no hay sombras; al terminar, entran poco a poco
      if (bisagra.visible) sol.shadow.intensity = 0;
      else {
        if (sol.shadow.intensity < 1) { sol.shadow.intensity = quieto ? 1 : Math.min(1, sol.shadow.intensity + dt * 3); vivo = vivo || !quieto; }
        if (Math.abs(giro.rotation.y - giroAntes) > 0.0005) { giroAntes = giro.rotation.y; sol.shadow.needsUpdate = true; }
      }
      // cuerdas, contacto y luces
      const suena = act && (e.antes ? e.previo && FONEMAS[par.notas[e.i].s].son : f.son), ganas = suena ? (modo === "voz" ? 0.35 + 0.75 * voz : 0.85) : 0;
      if (amp || ganas) {
        amp += (ganas - amp) * Math.min(1, dt * 12);
        if (!ganas && amp < 0.01) amp = 0;
        fase += dt * (modo === "lento" ? 34 : 62);
        cuerdas.forEach((c) => { c.poner(fase, amp * 0.2, 1 - Math.min(1, amp * 2.5)); c.mat.emissiveIntensity = amp * 1.5; });
        vivo = true;
      }
      luzG += (amp * (modo === "voz" ? 0.5 + voz : 1) - luzG) * Math.min(1, dt * 14);
      garganta.intensity = luzG * 46; garganta.position.set(0.3, -5.2, 1.9);
      const toca = f.toca, luz = !toca ? 0 : modo === "reposo" ? 0.55 : act && !e.antes ? (f.aire === "vibra" || f.aire === "toque" ? e.golpe ** 3 : e.cerrado || f.aire !== "cierre" ? 1 : 0.1) : 0;
      if (Math.abs(luz - luzP) > 0.01) { luzP += (luz - luzP) * (quieto ? 1 : Math.min(1, dt * 18)); vivo = vivo || !quieto; } else luzP = luz;
      if (toca) { brillo.position.set(toca[0], toca[1], 0.5); punto.position.set(toca[0], toca[1], 1.3); }
      const tam = (1.5 + 0.8 * luzP) * (1 - 0.25 * zoom.x);
      brillo.scale.set(tam, tam, 1); brillo.material.opacity = luzP * 0.8; punto.intensity = luzP * 7;
      for (let q = dt; q > 1e-6; q -= 0.05) vivo = soplar(Math.min(0.05, q)) || vivo;
      if (vivo && escala < 1 && subidas < 2 && cuadros > 90 && media < 18) { escala = Math.min(1, escala / 0.8); subidas++; media = cuadros = 0; }
      if (!quieto) resolucion(vivo ? escala : 1);
      return (seguia = vivo);
    },
  };
  // en desarrollo, mando para las pruebas: poner la presentación o la repetición en un instante
  if (import.meta.env?.DEV) { api.fijar = (s, x) => { entra = DUR; presentada = true; Object.assign(v, x); lento(); t = s; }; api.presentar = (s, x) => { Object.assign(v, x); entra = s; presentada = true; modo = "reposo"; }; vista.canvas.boca = api; }
  return api;
}
