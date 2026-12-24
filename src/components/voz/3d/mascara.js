// v34 · Máscara de ópera (脸谱) viva. Una sola fábrica y dos personajes: «mono» (el Rey Mono, tutor) y «juez» (Bao Zheng,
// examinador). El rostro es una talla: una función de altura (frente, órbitas, pómulos, nariz, labios, mentón) partida por
// la línea de la boca, con la mandíbula, las cejas y los labios como deformaciones; la pintura y el pan de oro, en canvas.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry,
  InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, Scene, Shape,
  SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave } from "../../tres/motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { leerPulso } from "../pulso.js";

const { PI, abs, atan2, cos, exp, floor, hypot, max, min, pow, random, sin, sqrt } = Math;
const G = (dx, dy, sx, sy) => { const q = (dx * dx) / (sx * sx) + (dy * dy) / (sy * sy); return q > 9 ? 0 : exp(-q); };
const paso01 = (a, b, x) => suave((x - a) / (b - a));
const mezcla = (a, b, t) => a + (b - a) * t;

/** Curva suave (Hermite) por puntos [x, y] ordenados. */
function curva(p) {
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    const n = p.length - 1;
    if (x >= p[n][0]) return p[n][1];
    let i = 0;
    while (x > p[i + 1][0]) i++;
    const [x0, y0] = p[i], [x1, y1] = p[i + 1], h = x1 - x0, t = (x - x0) / h;
    const m0 = i ? (y1 - p[i - 1][1]) / (x1 - p[i - 1][0]) : (y1 - y0) / h, m1 = i < n - 1 ? (p[i + 2][1] - y0) / (p[i + 2][0] - x0) : (y1 - y0) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * m1;
  };
}

// ---------- los dos rostros ----------
const ROSTROS = {
  mono: {
    arriba: 1.12, abajo: -1.08,
    ancho: curva([[-1.08, 0], [-1.06, 0.17], [-1, 0.31], [-0.86, 0.46], [-0.6, 0.64], [-0.3, 0.81], [0, 0.91], [0.3, 0.94], [0.65, 0.9], [0.95, 0.78], [1.12, 0.68]]),
    fondo: curva([[-1.08, 0.12], [-1, 0.34], [-0.8, 0.48], [-0.4, 0.57], [0, 0.6], [0.4, 0.68], [0.8, 0.68], [1.12, 0.52]]),
    ojo: { x: 0.375, y: 0.2, w: 0.222, h: 0.15, giro: 0.15, r: 0.232 },
    boca: { y: -0.63, w: 0.45, sube: 0.13, pico: 0.012, labio: 0.55 },
  },
  juez: {
    arriba: 1.12, abajo: -1.2,
    ancho: curva([[-1.2, 0], [-1.18, 0.2], [-1.12, 0.36], [-0.95, 0.54], [-0.7, 0.69], [-0.4, 0.79], [-0.05, 0.87], [0.25, 0.87], [0.6, 0.86], [0.95, 0.8], [1.12, 0.74]]),
    fondo: curva([[-1.2, 0.16], [-1.1, 0.42], [-0.85, 0.54], [-0.4, 0.58], [0, 0.6], [0.4, 0.68], [0.8, 0.7], [1.12, 0.58]]),
    ojo: { x: 0.345, y: 0.17, w: 0.215, h: 0.092, giro: 0.2, r: 0.215 },
    boca: { y: -0.66, w: 0.3, sube: -0.045, pico: 0.022, labio: 0.85 },
  },
};

/** Distancia implícita a la almendra del ojo (< 0 dentro) y altura propia del ojo. */
function almendra(o, ax, y) {
  const c = cos(o.giro), s = sin(o.giro), dx = ax - o.x, dy = y - o.y, ex = dx * c + dy * s, ey = -dx * s + dy * c;
  return [(ex / o.w) ** 2 + abs(ey) / (ey > 0 ? o.h : o.h * 0.78) - 1, ey];
}
const lineaBoca = (b, x) => {
  const q = min(1.25, abs(x) / b.w);
  return b.y + b.sube * q * q - b.pico * exp(-((x / 0.07) ** 2)) + b.pico * 0.7 * exp(-(((abs(x) - 0.1) / 0.08) ** 2));
};

/** Relieve del rostro: lo que sobresale (o se hunde) sobre el casco liso. */
function relieve(quien, x, y) {
  const R = ROSTROS[quien], ax = abs(x), o = R.ojo, b = R.boca, [d, ey] = almendra(o, ax, y);
  let z = 0;
  const ly = y - lineaBoca(b, x), lp = pow(max(0, 1 - (ax / (b.w * 1.04)) ** 2), 0.55);
  if (quien === "mono") {
    z += 0.17 * G(ax - 0.5, y + 0.12, 0.27, 0.2) + 0.12 * G(ax - 0.62, y - 0.05, 0.2, 0.16); // pómulos
    z += 0.33 * G(x, y + 0.55, 0.5, 0.33) + 0.075 * G(ax - 0.19, y + 0.44, 0.16, 0.13); // hocico, con sus dos lóbulos
    z -= 0.035 * G(x, y + 0.38, 0.03, 0.14); // surco del labio
    z -= 0.17 * G(ax - 0.37, y - 0.16, 0.27, 0.19); // órbitas
    const ceja = 0.5 + 0.12 * sin(min(1, ax / 0.75) * PI) - 0.12 * paso01(0.55, 0.85, ax);
    z += 0.13 * exp(-(((y - ceja) / 0.1) ** 2)) * paso01(0.02, 0.2, ax) * (1 - paso01(0.62, 0.86, ax)); // arco de las cejas
    z += 0.09 * G(x, y - 0.82, 0.42, 0.24) - 0.05 * G(x, y - 0.5, 0.06, 0.14); // frente y entrecejo
    z += 0.19 * G(x, y - 0.12, 0.1, 0.26) + 0.17 * G(x, y + 0.1, 0.12, 0.1) + 0.1 * G(ax - 0.12, y + 0.13, 0.075, 0.07); // nariz chata
    z -= 0.13 * G(ax - 0.085, y + 0.195, 0.045, 0.032); // orificios
    const pl = -0.2 - 0.42 * paso01(0.14, 0.62, ax); // pliegue entre pómulo y hocico
    z -= 0.06 * exp(-(((y - pl) / 0.085) ** 2)) * paso01(0.16, 0.26, ax) * (1 - paso01(0.56, 0.68, ax));
    z += 0.1 * G(x, y + 0.93, 0.19, 0.12); // mentón
  } else {
    z += 0.15 * G(ax - 0.53, y + 0.08, 0.2, 0.15) + 0.05 * G(ax - 0.6, y - 0.2, 0.12, 0.2); // pómulos altos
    z -= 0.09 * G(ax - 0.52, y + 0.5, 0.17, 0.22); // mejilla hundida
    z += 0.1 * G(ax - 0.5, y + 0.86, 0.16, 0.16); // ángulo de la mandíbula
    z += 0.12 * G(x, y + 0.64, 0.34, 0.24) - 0.03 * G(x, y + 0.46, 0.03, 0.09);
    z -= 0.17 * G(ax - 0.34, y - 0.17, 0.25, 0.14);
    const ceja = 0.36 + 0.2 * paso01(0.05, 0.6, ax);
    z += 0.15 * exp(-(((y - ceja) / 0.095) ** 2)) * paso01(0.03, 0.16, ax) * (1 - paso01(0.66, 0.84, ax));
    z += 0.05 * G(x, y - 0.75, 0.4, 0.2);
    z += (0.045 * exp(-(((ax - 0.055) / 0.028) ** 2)) - 0.05 * exp(-((ax / 0.028) ** 2))) * G(0, y - 0.45, 1, 0.13); // ceño
    const caida = paso01(0.42, -0.2, y) * (1 - paso01(-0.24, -0.34, y)); // nariz larga y recta, de puente alto
    z += (0.1 + 0.2 * caida) * exp(-((ax / (0.075 + 0.045 * caida)) ** 2)) * paso01(-0.36, -0.24, y) * (1 - paso01(0.3, 0.5, y));
    z += 0.13 * G(x, y + 0.2, 0.11, 0.08) + 0.12 * G(ax - 0.135, y + 0.235, 0.062, 0.06) - 0.1 * G(ax - 0.08, y + 0.305, 0.05, 0.03);
    const pl = -0.22 - 0.62 * paso01(0.14, 0.46, ax); // surco nasogeniano, severo
    z -= 0.075 * exp(-(((y - pl) / 0.075) ** 2)) * paso01(0.15, 0.22, ax) * (1 - paso01(0.42, 0.5, ax));
    z += 0.13 * G(x, y + 1, 0.2, 0.13) - 0.05 * G(x, y + 0.84, 0.22, 0.045); // mentón
  }
  if (lp > 0) { // labios: dos rodetes a cada lado de la línea de la boca
    z += lp * (quien === "mono" ? 0.06 : 0.075) * (exp(-(((ly - 0.05 * b.labio) / (0.045 * b.labio)) ** 2)) + 1.15 * exp(-(((ly + 0.06 * b.labio) / (0.052 * b.labio)) ** 2)));
    z -= lp * 0.09 * exp(-((ly / 0.022) ** 2));
  }
  z -= 0.05 * G(ax - b.w * 1.03, y - lineaBoca(b, b.w), 0.05, 0.05); // comisuras
  if (d < 2) { // párpados y hueco del ojo
    z += 0.05 * exp(-(((d - 0.24) / 0.17) ** 2)) * (ey > 0 ? 1.25 : 0.85);
    if (ey > 0) z -= 0.02 * exp(-(((d - 0.72) / 0.12) ** 2));
    z -= 0.5 * (1 - paso01(-0.3, 0.02, d));
  }
  return z;
}
const casco = (R, x, y) => { const h = R.ancho(y); return h < 1e-4 ? 0 : R.fondo(y) * sqrt(max(0, 1 - pow(min(1, abs(x) / h), 2.3))); };
function altura(quien, x, y) {
  const R = ROSTROS[quien], u = min(1, abs(x) / max(1e-4, R.ancho(y)));
  return casco(R, x, y) + relieve(quien, x, y) * (1 - paso01(0.82, 1, u));
}

// --- mandíbula: giro alrededor de la bisagra (a la altura de las orejas) ---
const BISAGRA = [0.05, -0.35], GIRO_MAX = 0.26;

/** Malla del rostro: dos hojas (arriba y abajo de la boca) con tres deformaciones: mandíbula, cejas y labios en «o». */
function geometriaRostro(quien) {
  const R = ROSTROS[quien], b = R.boca, NX = 86, NA = 64, NB = 30, N1 = NX + 1;
  const total = N1 * (NA + 1 + NB + 1), pos = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  const mm = [new Float32Array(total * 3), new Float32Array(total * 3), new Float32Array(total * 3)];
  const poner = (i, x, y, arriba) => {
    const ax = abs(x), z = altura(quien, x, y);
    pos.set([x, y, z], i * 3);
    uv.set([x / 2.2 + 0.5, y / 2.6 + 0.5], i * 2);
    const dy = y - lineaBoca(b, x), labio = pow(max(0, 1 - (ax / b.w) ** 2), 0.6);
    if (arriba) mm[0].set([0, 0.045 * labio * exp(-((dy / 0.14) ** 2)), 0], i * 3);
    else {
      const w = mezcla(labio, 1 - paso01(0.28, 0.8, ax), paso01(0, 0.34, -dy)), a = GIRO_MAX * w;
      mm[0].set([-x * 0.06 * w, (z - BISAGRA[1]) * -a, (y - BISAGRA[0]) * a], i * 3);
    }
    const wc = G(ax - R.ojo.x - 0.02, y - R.ojo.y - 0.29, 0.42, 0.15);
    mm[1].set([0, 0.085 * wc, 0.015 * wc], i * 3);
    const wo = G(x, dy, b.w * 1.25, 0.24);
    mm[2].set([-x * 0.34 * wo, (arriba ? 0.012 : -0.012) * labio, 0.075 * wo], i * 3);
  };
  const fila = (y0, k, arriba, base) => {
    for (let c = 0; c <= NX; c++) {
      const t = (c / NX) * 2 - 1, u = sin(t * PI * 0.5) * 0.55 + t * 0.45; // más densidad en el borde, sin perderla en ojos y boca
      const x = u * R.ancho(y0);
      poner(base + c, x, y0 + (lineaBoca(b, x) - b.y) * k, arriba);
    }
  };
  for (let f = 0; f <= NA; f++) { const t = f / NA; fila(mezcla(b.y, R.arriba, t), 1 - paso01(0, 0.3, t), true, f * N1); }
  const b0 = (NA + 1) * N1;
  for (let f = 0; f <= NB; f++) { const t = f / NB; fila(mezcla(b.y, R.abajo, sin(t * PI * 0.5)), 1 - paso01(0, 0.75, t), false, b0 + f * N1); }
  const ind = [];
  const coser = (base, F, inv) => {
    for (let f = 0; f < F; f++) for (let c = 0; c < NX; c++) {
      const a = base + f * N1 + c, q = a + N1;
      if (inv) ind.push(a, q, a + 1, a + 1, q, q + 1); else ind.push(a, a + 1, q, a + 1, q + 1, q);
    }
  };
  coser(0, NA, false);
  coser(b0, NB, true);
  // normales por diferencias en la rejilla (en la costura, fuera de la boca, las dos hojas comparten normal)
  const norm = (p, q) => {
    const o = new Float32Array(total * 3), v = (i, k) => p[i * 3 + k] + (q ? q[i * 3 + k] : 0);
    const hoja = (base, F, sg) => {
      for (let f = 0; f <= F; f++) for (let c = 0; c <= NX; c++) {
        const i = base + f * N1 + c, l = base + f * N1 + max(0, c - 1), r = base + f * N1 + min(NX, c + 1), a = base + max(0, f - 1) * N1 + c, d = base + min(F, f + 1) * N1 + c;
        const ux = v(r, 0) - v(l, 0), uy = v(r, 1) - v(l, 1), uz = v(r, 2) - v(l, 2), wx = (v(d, 0) - v(a, 0)) * sg, wy = (v(d, 1) - v(a, 1)) * sg, wz = (v(d, 2) - v(a, 2)) * sg;
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        const h = hypot(nx, ny, nz);
        if (h < 1e-12) { nx = 0; ny = -0.8; nz = 0.6; } else { nx /= h; ny /= h; nz /= h; }
        o[i * 3] = nx; o[i * 3 + 1] = ny; o[i * 3 + 2] = nz;
      }
    };
    hoja(0, NA, 1);
    hoja(b0, NB, -1);
    for (let c = 0; c <= NX; c++) {
      const w = paso01(b.w * 0.9, b.w * 1.1, abs(p[c * 3])), j = b0 + c;
      if (!w) continue;
      const m = [0, 1, 2].map((k) => o[c * 3 + k] + o[j * 3 + k]), h = hypot(...m) || 1;
      for (let k = 0; k < 3; k++) { o[c * 3 + k] = mezcla(o[c * 3 + k], m[k] / h, w); o[j * 3 + k] = mezcla(o[j * 3 + k], m[k] / h, w); }
    }
    return o;
  };
  const n0 = norm(pos), g = new BufferGeometry();
  g.setIndex(ind);
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("normal", new BufferAttribute(n0, 3));
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.morphTargetsRelative = true;
  g.morphAttributes.position = mm.map((m) => new BufferAttribute(m, 3));
  g.morphAttributes.normal = mm.map((m) => { const n = norm(pos, m); for (let i = 0; i < n.length; i++) n[i] -= n0[i]; return new BufferAttribute(n, 3); });
  return g;
}

// ---------- pintura ----------
const PW = 864, PH = 1024, ESC = PW / 2.2;
/** Contexto en unidades del rostro (y hacia arriba). */
function pincel(cv) {
  const x = cv.getContext("2d", { willReadFrequently: true });
  x.setTransform(ESC, 0, 0, -ESC, PW / 2, PH / 2);
  x.lineCap = x.lineJoin = "round";
  return x;
}
const espejo = (x, f) => { for (const s of [1, -1]) { x.save(); x.scale(s, 1); f(x); x.restore(); } };
/** Pincelada: trazo por puntos con grosor variable. */
function pincelada(x, pts, g, perfil = (t) => sin(PI * pow(t, 0.7))) {
  const c = new CatmullRomCurve3(pts.map(([a, b]) => new Vector3(a, b, 0))), n = 44, izq = [], der = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = c.getPoint(t), d = c.getTangent(t), w = g * max(0.03, perfil(t));
    izq.push([p.x - d.y * w, p.y + d.x * w]);
    der.unshift([p.x + d.y * w, p.y - d.x * w]);
  }
  poligono(x, izq.concat(der));
  x.fill();
}
const voluta = (cx, cy, r, vueltas, ini, dir = 1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = ini + dir * t * vueltas * PI * 2, q = r * (1 - t * 0.86); return [cx + cos(a) * q, cy + sin(a) * q]; });
const poligono = (x, p) => { x.beginPath(); for (const [a, b] of p) x.lineTo(a, b); x.closePath(); };
/** Contorno de la almendra del ojo ampliado k veces. */
const contornoOjo = (o, k, dx = 0) => {
  const W = o.w * (1 + k * 0.45), H = o.h * (1 + k), c = cos(o.giro), s = sin(o.giro), p = [];
  for (let i = 0; i <= 40; i++) { const a = i / 20 - 1; p.push([a * W + dx, H * (1 - a * a)]); }
  for (let i = 40; i >= 0; i--) { const a = i / 20 - 1; p.push([a * W + dx, -H * 0.78 * (1 - a * a)]); }
  return p.map(([e, h]) => [o.x + e * c - h * s, o.y + e * s + h * c]);
};

function pintarMono(x, oro) {
  const o = ROSTROS.mono.ojo, b = ROSTROS.mono.boca;
  const g = x.createRadialGradient(0, -0.1, 0.2, 0, 0, 1.25);
  g.addColorStop(0, "#f7ead0"); g.addColorStop(0.62, "#f0d9ae"); g.addColorStop(0.86, "#c98a45"); g.addColorStop(1, "#8a4a1c");
  x.fillStyle = g; x.fillRect(-1.2, -1.4, 2.4, 2.8);
  // el melocotón: dos lóbulos sobre los ojos que bajan en punta hasta el hocico
  const melo = (c) => {
    c.beginPath();
    c.moveTo(0, 0.7);
    c.bezierCurveTo(0.16, 1.05, 0.62, 1.1, 0.78, 0.76);
    c.bezierCurveTo(0.92, 0.42, 0.84, 0.02, 0.6, -0.2);
    c.bezierCurveTo(0.46, -0.32, 0.3, -0.3, 0.2, -0.34);
    c.bezierCurveTo(0.12, -0.36, 0.05, -0.38, 0, -0.44);
  };
  espejo(x, (c) => {
    melo(c); c.lineTo(0, 0.7); c.closePath();
    const r = c.createRadialGradient(0.36, 0.25, 0.1, 0.32, 0.2, 0.85);
    r.addColorStop(0, "#d92a1f"); r.addColorStop(0.55, "#c3161c"); r.addColorStop(1, "#8b0a18");
    c.fillStyle = r; c.fill();
  });
  x.fillStyle = "#c3161c"; x.fillRect(-0.02, -0.4, 0.04, 1.06);
  espejo(x, (c) => { melo(c); c.strokeStyle = "#1d0c08"; c.lineWidth = 0.05; c.stroke(); }); // filete: negro fuera, oro dentro
  espejo(oro, (c) => { melo(c); c.strokeStyle = "#fff"; c.lineWidth = 0.024; c.stroke(); });
  // ojos de fuego: hoja de oro en forma de llama, contorno negro que sube a la sien
  espejo(oro, (c) => { c.fillStyle = "#fff"; poligono(c, contornoOjo(o, 0.92, 0.035)); c.fill();
    pincelada(c, [[0.5, 0.33], [0.63, 0.44], [0.7, 0.58], [0.69, 0.72]], 0.05, (t) => 1 - t); });
  espejo(x, (c) => { c.strokeStyle = "#2a0d08"; c.lineWidth = 0.02; poligono(c, contornoOjo(o, 0.92, 0.035)); c.stroke(); });
  const negro = (c) => { poligono(c, contornoOjo(o, 0.34)); c.fill();
    pincelada(c, [[0.55, 0.27], [0.66, 0.34], [0.75, 0.46]], 0.032, (t) => 1 - t);
    pincelada(c, [[0.19, 0.14], [0.14, 0.09], [0.115, 0.01]], 0.022, (t) => 1 - t); };
  espejo(x, (c) => { c.fillStyle = "#170907"; negro(c); });
  oro.globalCompositeOperation = "destination-out"; espejo(oro, negro); oro.globalCompositeOperation = "source-over";
  // marca de la frente: llama con perla
  oro.fillStyle = "#fff";
  espejo(oro, (c) => { pincelada(c, [[0, 0.36], [0.055, 0.46], [0.05, 0.56], [0, 0.68]], 0.03, (t) => sin(PI * t)); pincelada(c, [[0.05, 0.4], [0.12, 0.5], [0.11, 0.62]], 0.016, (t) => sin(PI * t)); });
  oro.beginPath(); oro.arc(0, 0.5, 0.045, 0, 7); oro.fill();
  // arrugas de la frente, a pincel
  espejo(x, (c) => { c.fillStyle = "rgba(40,8,10,.82)";
    pincelada(c, [[0.2, 0.68], [0.36, 0.78], [0.56, 0.73], [0.68, 0.6]], 0.014);
    pincelada(c, [[0.24, 0.78], [0.38, 0.86], [0.54, 0.83]], 0.01); });
  // nariz: sombra carmín y ventanas
  espejo(x, (c) => { c.fillStyle = "#4d0a10"; pincelada(c, [[0.07, 0.1], [0.075, -0.02], [0.15, -0.09], [0.2, -0.17], [0.14, -0.23]], 0.014);
    c.fillStyle = "#160606"; c.beginPath(); c.ellipse(0.085, -0.205, 0.048, 0.026, 0.3, 0, 7); c.fill(); });
  x.fillStyle = "#f6dfb8"; x.beginPath(); x.ellipse(0, -0.085, 0.075, 0.055, 0, 0, 7); x.fill();
  espejo(x, (c) => { const q = c.createRadialGradient(0.5, -0.42, 0.01, 0.5, -0.42, 0.2); q.addColorStop(0, "rgba(232,96,74,.5)"); q.addColorStop(1, "rgba(232,96,74,0)"); c.fillStyle = q; c.fillRect(0.2, -0.75, 0.6, 0.6); });
  // pómulos: voluta de nube, y líneas y pecas del hocico
  espejo(x, (c) => {
    c.fillStyle = "#a3121c"; pincelada(c, voluta(0.6, -0.33, 0.13, 1.35, PI * 0.95, -1), 0.017, (t) => 1 - t * 0.7);
    c.fillStyle = "#5a1b10";
    for (const k of [0, 1, 2]) pincelada(c, [[0.27 + k * 0.05, -0.36 - k * 0.075], [0.42 + k * 0.04, -0.46 - k * 0.08], [0.5 + k * 0.015, -0.6 - k * 0.1]], 0.0085);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(0.12 + j * 0.06, -0.42 - i * 0.034 - j * 0.012, 0.0075, 0, 7); c.fill(); }
  });
  espejo(oro, (c) => { c.fillStyle = "#fff"; pincelada(c, voluta(0.6, -0.33, 0.085, 0.9, PI * 0.9, -1), 0.008, (t) => 1 - t * 0.6); });
  labios(x, b, "#a10d1a", "#d1222a", "#2a0608");
  x.fillStyle = "#6b2413"; // perilla en tinta
  for (const k of [-1, 0, 1]) pincelada(x, [[k * 0.05, -0.83], [k * 0.07, -0.92], [k * 0.05, -1.02]], 0.012);
}
function labios(x, b, c1, c2, borde) {
  const p = [], q = [];
  for (let i = 0; i <= 40; i++) { const a = i / 20 - 1, e = a * b.w * 1.03, l = lineaBoca(b, e), k = pow(max(0, 1 - a * a), 0.6); p.push([e, l + 0.092 * b.labio * k * (1 - 0.28 * exp(-((e / 0.05) ** 2)))]); q.unshift([e, l - 0.115 * b.labio * k]); }
  poligono(x, p.concat(q));
  const g = x.createLinearGradient(0, b.y + 0.1 * b.labio, 0, b.y - 0.12 * b.labio);
  g.addColorStop(0, c1); g.addColorStop(0.45, borde); g.addColorStop(0.55, c1); g.addColorStop(0.8, c2); g.addColorStop(1, c1);
  x.fillStyle = g; x.fill();
  x.strokeStyle = borde; x.lineWidth = 0.011; x.stroke();
}
function pintarJuez(x, oro) {
  const o = ROSTROS.juez.ojo, b = ROSTROS.juez.boca, hueso = "#f3ead6";
  const g = x.createRadialGradient(0, 0.1, 0.1, 0, 0, 1.3);
  g.addColorStop(0, "#2b2022"); g.addColorStop(0.7, "#1a1315"); g.addColorStop(1, "#0d090a");
  x.fillStyle = g; x.fillRect(-1.2, -1.4, 2.4, 2.8);
  // luna creciente de la frente
  x.save(); x.translate(0, 0.735); x.rotate(-0.42);
  x.fillStyle = hueso; x.beginPath(); x.arc(0, 0, 0.142, 0, 7); x.fill();
  x.fillStyle = "#1d1517"; x.beginPath(); x.arc(0.062, 0.03, 0.118, 0, 7); x.fill(); x.restore();
  oro.save(); oro.translate(0, 0.735); oro.rotate(-0.42); oro.strokeStyle = "#fff"; oro.lineWidth = 0.013;
  oro.beginPath(); oro.arc(0, 0, 0.158, 0.95, 5.9); oro.stroke(); oro.restore();
  espejo(x, (c) => {
    // «ojo de fénix»: campo de hueso, filete rojo y negro que sube a la sien
    c.fillStyle = hueso; poligono(c, contornoOjo(o, 0.95, 0.03)); c.fill();
    c.fillStyle = "#a5131e"; poligono(c, contornoOjo(o, 0.55, 0.018)); c.fill();
    c.fillStyle = "#0b0707"; poligono(c, contornoOjo(o, 0.3)); c.fill();
    pincelada(c, [[0.5, 0.24], [0.63, 0.3], [0.77, 0.43]], 0.045, (t) => 1 - t);
    c.fillStyle = hueso;
    pincelada(c, [[0.53, 0.21], [0.66, 0.26], [0.79, 0.38]], 0.014, (t) => 1 - t);
    // entrecejo, aletas de la nariz y surcos
    pincelada(c, [[0.05, 0.3], [0.042, 0.42], [0.075, 0.56]], 0.015);
    pincelada(c, [[0.1, -0.16], [0.19, -0.17], [0.225, -0.25], [0.17, -0.31]], 0.02, (t) => 1 - t * 0.8);
    pincelada(c, [[0.22, -0.2], [0.35, -0.34], [0.43, -0.54], [0.43, -0.74]], 0.026);
    pincelada(c, [[0.27, -0.15], [0.45, -0.24], [0.56, -0.42], [0.58, -0.62]], 0.012);
    pincelada(c, voluta(0.64, -0.13, 0.115, 1.2, PI * 0.75, -1), 0.016, (t) => 1 - t * 0.7);
    c.fillStyle = "#050303"; c.beginPath(); c.ellipse(0.08, -0.305, 0.05, 0.026, 0.25, 0, 7); c.fill();
  });
  espejo(oro, (c) => { c.fillStyle = "#fff"; pincelada(c, [[0.3, 0.64], [0.48, 0.74], [0.68, 0.7]], 0.01); pincelada(c, [[0.36, 0.72], [0.5, 0.8], [0.64, 0.78]], 0.007);
    pincelada(c, [[0.02, 0.24], [0.026, 0.08], [0.03, -0.1]], 0.007); });
  labios(x, b, "#7d1019", "#b01e27", "#160405");
}

/** Mapas PBR del rostro: laca con desgaste, oro en relieve y sombra de los huecos asentada en la pintura. */
async function mapasRostro(quien) {
  const cC = lienzo(PW, PH), cO = lienzo(PW, PH);
  (quien === "mono" ? pintarMono : pintarJuez)(pincel(cC), pincel(cO));
  const base = cC.getContext("2d").getImageData(0, 0, PW, PH).data, a = alfaDe(cO);
  await respiro();
  // hueco = altura menos su desenfoque
  const w = 216, h = 256, alt = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) alt[j * w + i] = max(-0.2, relieve(quien, ((i + 0.5) / w - 0.5) * 2.2, (0.5 - (j + 0.5) / h) * 2.6));
  const b1 = desenfocar(alt, w, h, 9, 2), b2 = desenfocar(alt, w, h, 3, 2);
  const N = 256, n1 = ruido(N, N, 5, 3, 5), n2 = ruido(N, N, 24, 9, 3), dist = distancia(a, PW, PH);
  await respiro();
  const rel = new Float32Array(PW * PH), col = new Uint8Array(PW * PH * 4), orm = new Uint8Array(PW * PH * 4), liso = quien === "juez" ? 0.3 : 0.36, O = [255, 196, 92];
  const som = new Float32Array(w * h);
  for (let i = 0; i < som.length; i++) { const hu = alt[i] - b1[i], hf = alt[i] - b2[i]; som[i] = min(1.16, max(0.3, 1 + hu * (hu < 0 ? 3.6 : 1.3) + hf * (hf < 0 ? 4.5 : 2.2))); }
  for (let j = 0; j < PH; j++) {
    const fy = min(h - 1.001, max(0, (j / PH) * h - 0.5)), y0 = floor(fy), ty = fy - y0;
    for (let i = 0; i < PW; i++) {
      const fx = min(w - 1.001, max(0, (i / PW) * w - 0.5)), x0 = floor(fx), tx = fx - x0, p = y0 * w + x0;
      const so = (som[p] * (1 - tx) + som[p + 1] * tx) * (1 - ty) + (som[p + w] * (1 - tx) + som[p + w + 1] * tx) * ty;
      const q = j * PW + i, r = q * 4, u = n1[((j >> 1) % N) * N + ((i >> 1) % N)], v = n2[(j % N) * N + (i % N)], al = a[q];
      const pig = so * (0.9 + 0.2 * u), luz = so * (0.86 + 0.22 * v);
      for (let c = 0; c < 3; c++) col[r + c] = min(255, base[r + c] * pig * (1 - al) + O[c] * luz * al);
      col[r + 3] = orm[r] = orm[r + 3] = 255;
      orm[r + 1] = 255 * (al * (0.27 + 0.16 * v) + (1 - al) * (liso + 0.22 * (u - 0.4)));
      orm[r + 2] = 255 * al;
      rel[q] = sin((min(1, dist[q] / 4) * PI) / 2) * 3.2 * al + (v - 0.5) * (0.5 + 0.9 * al) + (u - 0.5) * 2.2;
    }
  }
  await respiro();
  return { map: textura(col, PW, PH, { srgb: true, aniso: 8 }), orm: textura(orm, PW, PH), normal: textura(normales(rel, PW, PH, 0.62), PW, PH) };
}

// ---------- piezas ----------
/** Mechón: tubo de sección elíptica y grosor variable que sigue unos puntos (cejas, pelaje, barba). */
function mechon(pts, radio, { n = 14, lados = 6, chato = 1, perfil = (t) => pow(sin(PI * min(1, t * 0.86 + 0.14)), 0.8) } = {}) {
  const c = new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), P = [], I = [], N = [], U = [], v = new Vector3(), L = new Vector3(), F = new Vector3(0, 0, 1), K = new Vector3();
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = c.getPoint(t), d = c.getTangent(t), r = radio * max(0.02, perfil(t));
    L.crossVectors(d, F).normalize(); K.crossVectors(L, d).normalize();
    for (let k = 0; k <= lados; k++) {
      const a = (k / lados) * PI * 2;
      v.copy(L).multiplyScalar(cos(a)).addScaledVector(K, sin(a) * chato);
      P.push(p.x + v.x * r, p.y + v.y * r, p.z + v.z * r);
      v.copy(L).multiplyScalar(cos(a) * chato).addScaledVector(K, sin(a)).normalize();
      N.push(v.x, v.y, v.z);
      U.push(k / lados, t);
    }
  }
  const m = lados + 1;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = i * m + k; I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  return { P, N, U, I };
}
function unir(lista) {
  const P = [], N = [], U = [], I = [];
  for (const g of lista) { const b = P.length / 3; for (const q of g.P) P.push(q); for (const q of g.N) N.push(q); for (const q of g.U) U.push(q); for (const q of g.I) I.push(q + b); }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2));
  g.setIndex(I);
  return g;
}
const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const v2 = (l) => l.map((p) => new Vector2(...p));
const v3 = (l) => l.map((p) => new Vector3(...p));
const tubo = (pts, r, n, lados, cerrado) => new TubeGeometry(new CatmullRomCurve3(pts, cerrado), n, r, lados, cerrado);

/** Pared de revolución sobre una elipse: perfil [radio, y] de abajo arriba. */
function corona(perfil, rx, rz, seg = 72) {
  const g = new LatheGeometry(v2(perfil), seg);
  g.scale(rx, 1, rz);
  g.computeVertexNormals();
  return g;
}
/** Oro labrado: dibujo blanco → filigrana en relieve sobre fondo mate. */
function filigrana(W, H, dibujar, fondo = [150, 82, 22]) {
  const cv = lienzo(W, H), x = cv.getContext("2d", { willReadFrequently: true });
  x.strokeStyle = x.fillStyle = "#fff"; x.lineCap = x.lineJoin = "round";
  dibujar(x, W, H);
  const a = alfaDe(cv), d = distancia(a, W, H), n = ruido(W, H, 14, 5, 3), alt = new Float32Array(W * H), col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4);
  for (let i = 0; i < alt.length; i++) {
    const t = a[i];
    alt[i] = sin((min(1, d[i] / 3.5) * PI) / 2) * 4 * t + (n[i] - 0.5) * 1.4;
    for (let c = 0; c < 3; c++) col[i * 4 + c] = min(255, (fondo[c] * (1 - t) + [255, 202, 104][c] * t) * (0.86 + 0.26 * n[i]));
    orm[i * 4 + 1] = 255 * (0.42 - 0.2 * t + 0.12 * (n[i] - 0.5));
    orm[i * 4] = orm[i * 4 + 2] = orm[i * 4 + 3] = col[i * 4 + 3] = 255;
  }
  const op = { repetir: true, aniso: 8 }, o = textura(orm, W, H, op);
  return new MeshStandardMaterial({ map: textura(col, W, H, { ...op, srgb: true }), roughnessMap: o, metalnessMap: o, normalMap: textura(normales(alt, W, H), W, H, op), metalness: 1, roughness: 1, side: DoubleSide });
}
const repetir = (m, x, y = 1) => { for (const k of ["map", "roughnessMap", "normalMap"]) m[k].repeat.set(x, y); return m; };
const nubes = (n) => (x, W, H) => {
  x.lineWidth = H * 0.05;
  x.beginPath(); x.moveTo(0, H * 0.1); x.lineTo(W, H * 0.1); x.moveTo(0, H * 0.9); x.lineTo(W, H * 0.9); x.stroke();
  for (let i = 0; i <= n * 4; i++) for (const y of [0.2, 0.8]) { x.beginPath(); x.arc((i * W) / (n * 4), H * y, H * 0.025, 0, 7); x.fill(); }
  for (let i = 0; i < n; i++) {
    const cx = ((i + 0.5) * W) / n, k = W / n;
    for (const s of [-1, 1]) {
      x.lineWidth = H * 0.055; x.beginPath();
      voluta(cx + s * k * 0.2, H * 0.52, k * 0.17, 1.3, s > 0 ? PI : 0, s, 30).forEach(([a, b]) => x.lineTo(a, b));
      x.stroke();
      x.lineWidth = H * 0.035; x.beginPath(); x.moveTo(cx + s * k * 0.34, H * 0.62); x.quadraticCurveTo(cx + s * k * 0.44, H * 0.4, cx + s * k * 0.5, H * 0.34); x.stroke();
    }
    x.beginPath(); x.moveTo(cx, H * 0.28); x.quadraticCurveTo(cx + k * 0.06, H * 0.42, cx, H * 0.56); x.quadraticCurveTo(cx - k * 0.06, H * 0.42, cx, H * 0.28); x.fill();
  }
};

/** Ojo: globo con iris pintado y párpado que baja. */
function crearOjo(quien, lado) {
  const o = ROSTROS[quien].ojo, S = 256, cv = lienzo(S * 2, S), x = cv.getContext("2d"), mono = quien === "mono";
  // proyección de la esfera: el centro del iris cae en u = 0,25 (mira a +Z)
  x.fillStyle = mono ? "#fff4e0" : "#f6efe2"; x.fillRect(0, 0, S * 2, S);
  const cx = S * 0.5, cy = S * 0.5, ri = S * (mono ? 0.196 : 0.15);
  let g = x.createRadialGradient(cx, cy, 10, cx, cy, S * 0.4);
  g.addColorStop(0, mono ? "rgba(255,244,224,0)" : "rgba(255,255,250,0)"); g.addColorStop(1, mono ? "rgba(196,120,70,.5)" : "rgba(170,90,70,.6)");
  x.fillStyle = g; x.fillRect(0, 0, S * 2, S);
  g = x.createRadialGradient(cx, cy, ri * 0.2, cx, cy, ri);
  for (const [k, c] of mono ? [[0, "#3a1506"], [0.5, "#6b2f0e"], [0.8, "#b8621c"], [0.93, "#7a3510"], [1, "#2a0d04"]] : [[0, "#1a0d08"], [0.55, "#4a2512"], [0.85, "#6d3a1c"], [1, "#120806"]]) g.addColorStop(k, c);
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, ri, 0, 7); x.fill();
  x.strokeStyle = mono ? "rgba(255,190,110,.3)" : "rgba(190,130,80,.35)"; x.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283, r0 = ri * (0.5 + 0.08 * sin(i * 5.1)); x.beginPath(); x.moveTo(cx + cos(a) * r0, cy + sin(a) * r0); x.lineTo(cx + cos(a) * ri * 0.86, cy + sin(a) * ri * 0.86); x.stroke(); }
  x.fillStyle = "#080303"; x.beginPath(); x.arc(cx, cy, ri * (mono ? 0.56 : 0.45), 0, 7); x.fill();
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const globo = new Mesh(new SphereGeometry(o.r, 32, 22), new MeshPhysicalMaterial({ map: t, ...(mono ? { roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.35, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.12 } : { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.75 }) }));
  const brillo = new Mesh(new SphereGeometry(o.r * (mono ? 0.13 : 0.085), 10, 8), new MeshBasicMaterial({ color: "#fffaf0", toneMapped: false }));
  brillo.position.set(-0.055, 0.062, sqrt(o.r ** 2 - 0.0069) - 0.004); brillo.scale.z = 0.35;
  const parpado = new Group();
  parpado.add(new Mesh(new SphereGeometry(o.r * 1.045, 26, 10, 0, PI * 2, 0, PI / 2), new MeshPhysicalMaterial(mono ? { color: "#b3241c", roughness: 0.45, clearcoat: 0.3 } : { color: "#231a1b", roughness: 0.34, clearcoat: 0.8 })));
  const pest = new Mesh(new TorusGeometry(o.r * 1.045, 0.0105, 6, 40), new MeshStandardMaterial({ color: "#120605", roughness: 0.6 }));
  pest.rotation.x = PI / 2;
  parpado.add(pest);
  const grupo = new Group();
  grupo.add(globo, brillo, parpado);
  grupo.position.set(lado * o.x, o.y - 0.004, altura(quien, o.x + 0.02, o.y + o.h * 1.28) - sqrt(o.r ** 2 - o.h ** 2) + 0.012);
  grupo.rotation.z = lado * o.giro;
  return { grupo, globo, parpado, brillo };
}

function piezasBoca(quien) {
  const b = ROSTROS[quien].boca, zb = altura(quien, 0, b.y - 0.05), arriba = new Group(), abajo = new Group();
  const hueco = new Mesh(new SphereGeometry(1, 24, 14), new MeshBasicMaterial({ color: "#1b0406", side: DoubleSide }));
  hueco.scale.set(b.w * 0.94, 0.17, 0.1); hueco.position.set(0, b.y - 0.08, zb - 0.44);
  const marfil = new MeshPhysicalMaterial({ color: "#efe2c0", roughness: 0.34, clearcoat: 0.6 });
  const fila = (n, ancho, alto, y) => {
    const g = new Group();
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1, d = new Mesh(new SphereGeometry(1, 8, 6), marfil);
      d.scale.set((ancho / n) * 1.2, alto, 0.035);
      d.position.set(u * ancho, y + b.sube * u * u * 0.6, zb - 0.17 - 0.2 * u * u);
      d.rotation.y = u * 0.7;
      g.add(d);
    }
    return g;
  };
  arriba.add(hueco, quien === "mono" ? fila(8, b.w * 0.56, 0.04, b.y + 0.045) : fila(8, b.w * 0.66, 0.055, b.y + 0.035));
  const lengua = new Mesh(new SphereGeometry(1, 18, 12), new MeshPhysicalMaterial({ color: "#a8323a", roughness: 0.4, clearcoat: 0.7 }));
  lengua.scale.set(b.w * 0.5, 0.045, 0.16); lengua.position.set(0, b.y - 0.1, zb - 0.32);
  abajo.add(lengua);
  return { arriba, abajo };
}

/** Degradado de raíz oscura a punta clara para el pelaje. */
function raizPunta() {
  const cv = lienzo(4, 64), x = cv.getContext("2d"), g = x.createLinearGradient(0, 64, 0, 0);
  g.addColorStop(0, "#5a2008"); g.addColorStop(0.25, "#a86424"); g.addColorStop(0.55, "#f3c478"); g.addColorStop(1, "#fff0c4");
  x.fillStyle = g; x.fillRect(0, 0, 4, 64);
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace;
  return t;
}

/** Pelaje que enmarca el rostro del mono: mechones curvos en tres capas, del oro al castaño. */
function pelaje(mat) {
  const R = ROSTROS.mono, az = azar(77), base = [];
  for (let i = 0; i <= 60; i++) { const y = mezcla(0.95, R.abajo + 0.002, sin((i / 60) * PI * 0.5) ** 0.9); base.push([R.ancho(y), y]); }
  const una = unir([mechon([[0, 0, 0], [0.012, 0.35, 0.05], [0.05, 0.7, 0.05], [0.14, 1, -0.04]], 0.115, { n: 5, lados: 4, chato: 0.5, perfil: (t) => pow(1 - t, 0.75) * (0.65 + 0.5 * sin(PI * min(1, t * 1.6))) })]);
  const N = 250, m = new InstancedMesh(una, mat, N), o = new Object3D(), c = new Color();
  o.rotation.order = "ZYX";
  for (let i = 0; i < N; i++) {
    const capa = i % 3, s = i % 2 ? 1 : -1, t = az(), k = min(59, floor(t * 60)), [bx, by] = base[k], [nx, ny] = base[k + 1];
    // normal hacia fuera del contorno, peinada hacia abajo
    const giro = atan2(nx - bx, by - ny) - 0.34 * (1 - t * 0.6) + (az() - 0.5) * 0.4 - PI / 2;
    o.position.set(s * (bx * (0.9 + capa * 0.02) - 0.02), by + (capa ? 0 : 0.03), 0.2 - capa * 0.16 + (az() - 0.5) * 0.05);
    o.rotation.set(s * [0.55, 0.1, -0.25][capa], s > 0 ? 0 : PI, s * giro);
    const L = (0.23 + 0.12 * capa + az() * 0.1) * (1 - 0.25 * paso01(0.75, 1, t));
    o.scale.set(L * 0.95, L, L);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    c.setStyle(["#ffcf6a", "#e0852a", "#8a3a14"][capa]).offsetHSL((az() - 0.5) * 0.02, 0, (az() - 0.5) * 0.09);
    m.setColorAt(i, c);
  }
  m.frustumCulled = false;
  return m;
}

/** Pluma de faisán (雉翎): cinta con quilla y bandas pintadas; se dobla con inercia. */
function pluma(lado) {
  const W = 64, H = 1024, cv = lienzo(W, H), x = cv.getContext("2d");
  for (let j = 0; j < H; j++) {
    const t = 1 - j / H, w = W * 0.5 * min(1, 0.35 + t * 4) * (1 - pow(t, 5) * 0.9), banda = pow(abs(sin(t * 62 + sin(t * 9) * 0.8)), 9), cl = sin(t * 3), barba = 1.5 * sin(j * 1.7) + 1.4 * sin(j * 0.53);
    x.fillStyle = `rgb(${mezcla(mezcla(150, 224, cl), 34, banda)},${mezcla(mezcla(78, 158, cl), 12, banda)},${mezcla(mezcla(30, 74, t), 8, banda)})`;
    x.fillRect(W / 2 - w + barba, j, w * 2 - barba, 1);
  }
  x.fillStyle = "#ffe3a0"; x.fillRect(W / 2 - 2.5, 0, 5, H);
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const n = 64, g = new BufferGeometry(), P = new Float32Array((n + 1) * 9), U = new Float32Array((n + 1) * 6), I = [];
  for (let i = 0; i <= n; i++) {
    for (let k = 0; k < 3; k++) U.set([k / 2, i / n], (i * 3 + k) * 2);
    if (i < n) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  g.setAttribute("position", new BufferAttribute(P, 3));
  g.setAttribute("uv", new BufferAttribute(U, 2));
  g.setIndex(I);
  const malla = new Mesh(g, new MeshStandardMaterial({ map: t, side: DoubleSide, alphaTest: 0.35, roughness: 0.46, metalness: 0.15, envMapIntensity: 0.8 }));
  malla.frustumCulled = false;
  const doblar = (flex, lat) => {
    let px = 0, py = 0, pz = 0;
    const ds = 2.6 / n;
    for (let i = 0; i <= n; i++) {
      const q = i / n, a = 0.42 + 1.95 * pow(q, 1.05) + flex * q * q, dx = sin(a), dy = cos(a), w = 0.062 * min(1, 0.5 + q * 5) * (1 - pow(q, 6) * 0.7); // 0 = vertical
      for (let k = 0; k < 3; k++) { const s = (k - 1) * w; P.set([lado * (px + dy * s), py - dx * s, pz + (k === 1 ? 0.018 : 0)], (i * 3 + k) * 3); }
      px += dx * ds; py += dy * ds; pz += sin(-0.35 + lat * q) * ds * 0.35;
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  doblar(0, 0);
  return { malla, doblar };
}

function pompon(r, mat, semilla) {
  const g = new IcosahedronGeometry(1, 3), p = g.attributes.position, az = azar(semilla), v = new Vector3(), memoria = new Map();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    if (!memoria.has(k)) memoria.set(k, 0.86 + az() * 0.24);
    const q = memoria.get(k);
    g.attributes.normal.setXYZ(i, v.x + (q - 0.98) * 3, v.y + (q - 0.98) * 2, v.z); // lana: normal casi radial, con grano
    v.multiplyScalar(r * q);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return new Mesh(g, mat);
}

function tocadoMono(cabeza) {
  const t = new Group(), mOro = new MeshStandardMaterial({ color: "#ffc65e", metalness: 1, roughness: 0.24 });
  const pon = (g, m, x = 0, y = 0, z = 0) => { const q = new Mesh(g, m); q.position.set(x, y, z); t.add(q); return q; };
  // diadema ceñida a la frente (金箍)
  pon(corona([[1, -0.105], [1.035, -0.1], [1.045, 0], [1.035, 0.1], [1, 0.105]], 0.85, 0.79, 96), repetir(filigrana(512, 64, nubes(6)), 3), 0, 0.93);
  for (const y of [0.82, 1.04]) { const a = pon(new TorusGeometry(1, 0.024, 6, 72), mOro, 0, y); a.rotation.x = PI / 2; a.scale.set(0.872, 0.812, 1); }
  // casquete de seda roja
  const casq = pon(new SphereGeometry(1, 40, 18, 0, PI * 2, 0, PI / 2), new MeshPhysicalMaterial({ color: "#8f0c18", roughness: 0.55, sheen: 1, sheenColor: new Color("#a02018"), sheenRoughness: 0.4 }), 0, 1);
  casq.scale.set(0.84, 0.44, 0.78);
  // plancha frontal en llama ruyi, ceñida a la curva de la frente
  const s = new Shape(), m = [[0.05, 0.4, 0.13, 0.36, 0.14, 0.25], [0.22, 0.32, 0.36, 0.28, 0.35, 0.14], [0.44, 0.17, 0.56, 0.1, 0.56, -0.02], [0.4, -0.02, 0.3, -0.08, 0.2, -0.1], [0.12, -0.12, 0.06, -0.2, 0, -0.24]];
  s.moveTo(0, 0.52);
  for (const d of m) s.bezierCurveTo(...d);
  for (let i = m.length - 1; i >= 0; i--) { const [a, b, c, d] = m[i], [ex, ey] = i ? m[i - 1].slice(4) : [0, 0.52]; s.bezierCurveTo(-c, d, -a, b, -ex, ey); }
  const gPl = new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.024, bevelSegments: 4, curveSegments: 12 });
  const mPl = filigrana(512, 384, (x, W, H) => {
    x.setTransform(W / 1.2, 0, 0, -H / 0.9, W / 2, H * 0.62); x.lineWidth = 0.02;
    espejo(x, (c) => {
      for (const v of [voluta(0.1, 0.13, 0.085, 1.4, -PI / 2, 1), voluta(0.26, 0.13, 0.075, 1.4, PI, -1), voluta(0.42, 0.05, 0.06, 1.3, PI, -1), voluta(0.06, -0.12, 0.05, 1.1, PI / 2, -1), voluta(0.055, 0.32, 0.045, 1.1, -PI / 2, 1)]) { c.beginPath(); v.forEach(([a, b]) => c.lineTo(a, b)); c.stroke(); }
      for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(0.14 + i * 0.055, -0.055 + i * 0.008, 0.009, 0, 7); c.fill(); }
    });
  }, [120, 14, 18]);
  const uvp = gPl.attributes.uv, p = gPl.attributes.position;
  for (let i = 0; i < uvp.count; i++) { uvp.setXY(i, p.getX(i) / 1.2 + 0.5, p.getY(i) / 0.9 + 0.38); p.setZ(i, p.getZ(i) - 0.62 * p.getX(i) ** 2); }
  gPl.computeVertexNormals();
  pon(gPl, mPl, 0, 1.06, 0.82).rotation.x = -0.12;
  pon(tubo(s.getPoints(14).slice(0, -1).map((q) => new Vector3(q.x, q.y, 0.045 - 0.62 * q.x * q.x)), 0.014, 130, 6, true), mOro, 0, 1.06, 0.82).rotation.x = -0.12;
  pon(new SphereGeometry(0.082, 24, 18), new MeshPhysicalMaterial({ color: "#c60d20", roughness: 0.06, clearcoat: 1, metalness: 0.1, emissive: "#5a0008", emissiveIntensity: 0.5 }), 0, 1.12, 0.9).scale.set(0.85, 1.15, 0.6);
  pon(new TorusGeometry(0.088, 0.016, 8, 32), mOro, 0, 1.12, 0.885).scale.set(0.88, 1.16, 1);
  // perlas bajo la diadema y pompones de seda
  const per = new InstancedMesh(new SphereGeometry(0.029, 9, 7), new MeshPhysicalMaterial({ color: "#fff3df", roughness: 0.18, clearcoat: 1, sheen: 0.6, sheenColor: new Color("#ffc9b0") }), 22), o = new Object3D();
  for (let i = 0; i < 22; i++) { const a = -1.32 + (i / 21) * 2.64; o.position.set(sin(a) * 0.893, 0.805, cos(a) * 0.832); o.updateMatrix(); per.setMatrixAt(i, o.matrix); }
  t.add(per);
  const lana = (color, brillo) => new MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 1, sheenColor: new Color(brillo), sheenRoughness: 0.38 }), roja = lana("#d3121f", "#ff8a6a"), amar = lana("#f2b02e", "#fff0b0");
  const pompones = [];
  for (const [x, y, z, r, mat] of [[0.44, 1.28, 0.52, 0.105, roja], [0.66, 1.14, 0.4, 0.095, amar], [0.26, 1.42, 0.42, 0.09, amar], [0.8, 1.06, 0.1, 0.11, roja]]) for (const l of [1, -1]) {
    const b = new Group();
    b.add(pompon(r, mat, floor(x * 999)), new Mesh(tubo(v3([[0, -r * 2.2, -0.05], [0, -r, 0], [0, 0, 0]]), 0.009, 6, 5), mOro));
    b.position.set(x * l, y, z); t.add(b); pompones.push(b);
  }
  pon(new LatheGeometry(v2([[0.16, -0.05], [0.13, 0.03], [0.04, 0.07], [0.075, 0.1], [0.07, 0.16], [0.022, 0.2], [0.03, 0.27], [0.001, 0.3]]), 32), mOro, 0, 1.47);
  const plumas = [1, -1].map((l) => {
    const q = pluma(l); q.malla.position.set(l * 0.36, 1.32, -0.05); t.add(q.malla);
    pon(new LatheGeometry(v2([[0.075, 0], [0.05, 0.06], [0.04, 0.3], [0.02, 0.34]]), 20), mOro, l * 0.33, 1.24, -0.05).rotation.z = -l * 0.28;
    return q;
  });
  cabeza.add(t);
  return { plumas, pompones };
}

function tocadoJuez(cabeza) {
  const t = new Group(), mOro = new MeshStandardMaterial({ color: "#f3b850", metalness: 1, roughness: 0.27 });
  const pon = (g, m, x = 0, y = 0, z = 0) => { const q = new Mesh(g, m); q.position.set(x, y, z); t.add(q); return q; };
  // gasa negra lacada: trama fina en relieve
  const n = 64, alt = new Float32Array(n * n), col = new Uint8Array(n * n * 4);
  for (let i = 0; i < alt.length; i++) { const h = max(abs(sin(((i % n) / n) * PI * 8)), abs(sin((floor(i / n) / n) * PI * 8))), v = 20 + 26 * h * h; alt[i] = h * 3; col.set([v, v * 0.86, v * 0.88, 255], i * 4); }
  const op = { repetir: true, aniso: 8 }, tC = textura(col, n, n, { ...op, srgb: true }), tN = textura(normales(alt, n, n), n, n, op);
  tC.repeat.set(26, 5); tN.repeat.set(26, 5);
  const mGasa = new MeshPhysicalMaterial({ map: tC, normalMap: tN, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, side: DoubleSide });
  pon(corona([[1, 0], [1.02, 0.05], [1, 0.2], [0.96, 0.33], [0.9, 0.38], [0.6, 0.42], [0.001, 0.43]], 0.86, 0.84, 80), mGasa, 0, 0.92, -0.02);
  // copete trasero, más alto y con dos lóbulos
  const g2 = corona([[1, 0], [1.02, 0.25], [1, 0.52], [0.9, 0.68], [0.68, 0.77], [0.35, 0.8], [0.001, 0.8]], 0.7, 0.5, 72), p2 = g2.attributes.position;
  for (let i = 0; i < p2.count; i++) { const y = p2.getY(i); if (y > 0.4) p2.setY(i, y - 0.1 * exp(-((p2.getX(i) / 0.16) ** 2)) * paso01(0.4, 0.8, y)); }
  g2.computeVertexNormals();
  pon(g2, mGasa, 0, 1.1, -0.3);
  for (const [rx, rz, y, r] of [[0.875, 0.855, 0.925, 0.03], [0.835, 0.815, 1.265, 0.014]]) { const a = pon(new TorusGeometry(1, r, 8, 72), mOro, 0, y, -0.02); a.scale.set(rx, rz, 1); a.rotation.x = PI / 2; }
  pon(corona([[1, -0.05], [1.012, 0], [1, 0.05]], 0.886, 0.866, 90), repetir(filigrana(512, 48, nubes(8), [96, 10, 16]), 3), 0, 1.01, -0.02);
  // placa de jade con engaste y volutas
  pon(new SphereGeometry(1, 28, 18), new MeshPhysicalMaterial({ color: "#2f8f63", roughness: 0.16, clearcoat: 1, emissive: "#0d3a24", emissiveIntensity: 0.4 }), 0, 1.12, 0.85).scale.set(0.085, 0.115, 0.05);
  pon(new TorusGeometry(0.1, 0.021, 10, 40), mOro, 0, 1.12, 0.84).scale.set(1, 1.28, 1);
  for (const l of [1, -1]) for (const [cx, cy, r, d] of [[0.2, 1.13, 0.07, 1], [0.33, 1.12, 0.05, -1]])
    pon(tubo(voluta(cx, cy, r, 1.35, PI, d).map(([a, b]) => new Vector3(l * a, b, 0.845 - 0.55 * a * a)), 0.012, 40, 6), mOro);
  // alas horizontales: marco de oro y gasa; vibran al hablar
  const LA = 0.92, a = 0.085, s = new Shape();
  s.moveTo(0, -a * 0.6); s.bezierCurveTo(0.3, -a * 0.8, 0.8, -a * 1.25, LA - 0.08, -a * 1.2); s.bezierCurveTo(LA + 0.05, -a * 1.15, LA + 0.05, a * 1.15, LA - 0.08, a * 1.2); s.bezierCurveTo(0.8, a * 1.25, 0.3, a * 0.8, 0, a * 0.6); s.closePath();
  const ge = new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 14 }), u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.3, u.getY(i) * 1.2);
  const gMar = tubo(s.getPoints(12).slice(0, -1).map((q) => new Vector3(q.x, q.y, 0.006)), 0.013, 90, 6, true), gNer = tubo(v3([[0, 0, 0.012], [LA * 0.5, 0, 0.016], [LA - 0.1, 0, 0.012]]), 0.007, 12, 5), gNud = new SphereGeometry(0.052, 16, 12);
  const alas = [1, -1].map((l) => {
    const eje = new Group();
    for (const [g, m] of [[ge, mGasa], [gMar, mOro], [gNer, mOro], [gNud, mOro]]) { const q = new Mesh(g, m); if (l < 0) q.rotation.z = PI; eje.add(q); }
    eje.position.set(l * 0.72, 1.2, -0.34);
    t.add(eje);
    return { eje, l };
  });
  cabeza.add(t);
  return { alas };
}

function barba(cabeza, jaw) {
  const mat = new MeshPhysicalMaterial({ color: "#0d0908", roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.5, envMapIntensity: 0.55 });
  const az = azar(5), R = ROSTROS.juez, men = [], big = [];
  for (let i = 0; i < 26; i++) { // nace en el mentón y lo cubre
    const u = (i / 25) * 2 - 1, x0 = u * 0.3, y0 = -0.93 - 0.05 * u * u + (i % 2) * 0.05, z0 = altura("juez", x0, y0), L = 1.05 + az() * 0.18;
    men.push(mechon([[x0, y0, z0 - 0.01], [x0 * 1.12, y0 - 0.12, altura("juez", x0, y0 - 0.12) + 0.05], [x0 * 1.1, y0 - 0.42, 0.62], [x0 * 0.6 + (az() - 0.5) * 0.1, y0 - L, 0.42]], 0.034, { n: 9, lados: 4, chato: 0.7, perfil: (t) => (t < 0.15 ? 0.25 + t * 5 : pow(1 - (t - 0.15) / 0.85, 0.6)) }));
  }
  for (let i = 0; i < 60; i++) { // de la quijada: larga y peinada en punta
    const u = (i / 59) * 2 - 1, capa = i % 2, y0 = -1.1 + 0.42 * pow(abs(u), 2.2) + capa * 0.03, x0 = u * R.ancho(y0) * 0.93, z0 = casco(R, x0 * 0.9, y0) * 0.75 + 0.02 - capa * 0.12, L = (1 - 0.5 * u * u) * (0.98 + az() * 0.16);
    men.push(mechon([[x0, y0 + 0.05, z0], [x0 * 0.97, y0 - L * 0.3, z0 + 0.05], [x0 * 0.74 + (az() - 0.5) * 0.1, y0 - L * 0.65, z0 + 0.02], [x0 * 0.4 + (az() - 0.5) * 0.16, y0 - L, z0 - 0.08]], 0.036 + az() * 0.012, { n: 9, lados: 4, chato: 0.7, perfil: (t) => (t < 0.12 ? 0.6 + t * 3.3 : pow(1 - (t - 0.12) / 0.88, 0.7)) }));
  }
  for (const s of [1, -1]) for (let i = 0; i < 11; i++) { // bigote: dos caídas a los lados de la boca
    const q = i / 10, x0 = 0.05 + q * 0.17, y0 = -0.455 - q * 0.03, L = 0.86 - q * 0.12 + az() * 0.08, sobre = (x, y, d) => [s * x, y, altura("juez", x, y) + d];
    big.push(mechon([sobre(x0, y0, 0.008), sobre(0.2 + q * 0.1, y0 - 0.05, 0.035), sobre(0.37 + q * 0.07, y0 - 0.24, 0.05), [s * (0.42 + q * 0.06), y0 - 0.24 - L * 0.45, 0.62], [s * (0.36 + q * 0.07), y0 - 0.24 - L, 0.56]], 0.021, { n: 14, lados: 4, chato: 0.75 }));
  }
  jaw.add(new Mesh(unir(men), mat));
  cabeza.add(new Mesh(unir(big), mat));
}

function cejas(quien) {
  const mono = quien === "mono", az = azar(mono ? 11 : 23), n = mono ? 15 : 17;
  const mat = new MeshPhysicalMaterial(mono ? { color: "#f0a83a", roughness: 0.4, metalness: 0.35, sheen: 1, sheenColor: new Color("#fff0b0") } : { color: "#f4ecdc", roughness: 0.5, sheen: 1, sheenColor: new Color("#ffffff"), clearcoat: 0.25 });
  return [1, -1].map((s) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const q = i / (n - 1); // haz de pelos: nacen junto al entrecejo y suben hacia la sien, abriéndose
      const pts = (mono
        ? [[0.12 + q * 0.2, 0.44 + q * 0.09], [0.26 + q * 0.18, 0.53 + q * 0.07], [0.44 + q * 0.14, 0.58 + q * 0.05], [0.6 + q * 0.12, 0.57 + q * 0.12]]
        : [[0.1 + q * 0.15, 0.32 + q * 0.03], [0.22 + q * 0.16, 0.41 + q * 0.035], [0.4 + q * 0.14, 0.5 + q * 0.03], [0.58 + q * 0.13, 0.55 + q * 0.09], [0.7 + q * 0.08, 0.66 + q * 0.1]]
      ).map(([x, y], j, A) => [s * x, y + (az() - 0.5) * 0.035, altura(quien, min(x, 0.8), y) + (j === A.length - 1 ? 0.07 : 0.02)]);
      L.push(mechon(pts, mono ? 0.024 : 0.033, { n: 10, lados: 4, chato: 0.8 }));
    }
    const m = new Mesh(unir(L), mat), y = mono ? 0.46 : 0.34; // pivote junto al entrecejo
    m.geometry.translate(-s * 0.12, -y, 0);
    m.position.set(s * 0.12, y, 0);
    return { m, s, y };
  });
}

function orejas(cabeza) {
  const mat = new MeshPhysicalMaterial({ color: "#d98a5c", roughness: 0.5, clearcoat: 0.3 }), g = new SphereGeometry(1, 24, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z > 0) p.setZ(i, z * (0.25 - 0.95 * exp(-(x * x + y * y) / 0.34)) + 0.12 * exp(-(((hypot(x, y) - 0.8) / 0.16) ** 2))); }
  g.computeVertexNormals();
  for (const s of [1, -1]) { const m = new Mesh(g, mat); m.scale.set(0.2, 0.27, 0.12); m.position.set(s, 0.22, -0.12); m.rotation.set(0, s * 0.35, -s * 0.22); cabeza.add(m); }
}

/** Mesa del tribunal y mazo (惊堂木): el golpe abre el examen. */
function tribunal(raiz) {
  const W = 512, H = 128, r = ruido(W, H, 4, 8, 5), col = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, v = 0.5 + 0.5 * sin((j / H) * 60 + r[k] * 26); col.set([70 + 52 * v, 20 + 20 * v, 14 + 9 * v, 255], k * 4); }
  const vetas = textura(col, W, H, { srgb: true, repetir: true, aniso: 8 }), mOro = new MeshStandardMaterial({ color: "#f3b850", metalness: 1, roughness: 0.28 });
  const caja = (w, h, d, rad, m, y, z) => { const q = new Mesh(new RoundedBoxGeometry(w, h, d, 4, rad), m); q.position.set(0, y, z); return q; };
  const mesa = caja(7, 0.5, 1.5, 0.06, new MeshPhysicalMaterial({ map: vetas, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 }), -1.83, 1.05);
  const filo = caja(7.02, 0.05, 1.53, 0.02, mOro, -1.7, 1.05), faja = caja(7.02, 0.2, 1.52, 0.03, repetir(filigrana(512, 64, nubes(6), [96, 10, 16]), 5), -1.88, 1.05);
  for (const m of [mesa, filo, faja]) m.receiveShadow = true;
  const mazo = new Group(), pomo = new Mesh(new SphereGeometry(0.06, 20, 14), mOro);
  pomo.scale.set(1.5, 0.8, 1); pomo.position.y = 0.12;
  mazo.add(caja(0.5, 0.2, 0.26, 0.045, new MeshPhysicalMaterial({ color: "#c07a60", map: vetas, roughness: 0.2, clearcoat: 1 }), 0, 0), caja(0.515, 0.045, 0.275, 0.015, mOro, 0, 0), pomo);
  mazo.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  // impacto: onda dorada sobre la mesa y chispas que saltan
  const mOnda = new MeshBasicMaterial({ color: "#ffb52e", transparent: true, depthWrite: false, toneMapped: false }), onda = new Mesh(new TorusGeometry(1, 0.035, 8, 56), mOnda);
  onda.rotation.x = -PI / 2;
  const NCH = 22, chispas = new InstancedMesh(new SphereGeometry(0.017, 6, 4), new MeshBasicMaterial({ color: "#ffa21f", toneMapped: false }), NCH), oc = new Object3D();
  chispas.frustumCulled = false; onda.visible = chispas.visible = false;
  const rumbo = Array.from({ length: NCH }, (_, i) => [(i / NCH) * PI * 2 + random() * 0.4, 0.7 + random() * 1.3, 1.5 + random() * 1.9]);
  raiz.add(mesa, filo, faja, mazo, onda, chispas);
  mazo.impacto = (s) => {
    onda.visible = chispas.visible = s >= 0 && s < 0.85;
    if (!onda.visible) return;
    const k = s / 0.85, R = 0.25 + 1.7 * (1 - pow(1 - k, 3));
    onda.position.set(1.12, -1.56, 1.42); onda.scale.set(R, R * 0.55, 1); mOnda.opacity = pow(1 - k, 1.4);
    rumbo.forEach(([a, v, w], i) => {
      oc.position.set(1.12 + cos(a) * (0.26 + v * s), max(-1.55, -1.5 + w * s - 3.6 * s * s), 1.42 + sin(a) * (0.12 + v * s * 0.6));
      oc.scale.setScalar(max(0.001, 1.25 * (1 - k))); oc.updateMatrix(); chispas.setMatrixAt(i, oc.matrix);
    });
    chispas.instanceMatrix.needsUpdate = true;
  };
  return mazo;
}

// ---------- estados ----------
// rx, ry, rz: giro de la cabeza · av: avance · mx, my: mirada · par: párpado · cj: cejas · lc: ladeo de cejas · aro
const POSES = {
  turno: { rx: 0, ry: 0, rz: 0, av: 0, mx: 0, my: 0, par: 0.94, cj: 0, lc: 0, aro: 0.16 },
  escucha: { rx: 0.13, ry: 0.1, rz: -0.075, av: 0.34, mx: 0, my: 0.02, par: 1.16, cj: 1, lc: 0, aro: 1 },
  piensa: { rx: -0.13, ry: -0.3, rz: 0.06, av: -0.1, mx: 0.66, my: 0.36, par: 1.12, cj: 0.45, lc: 1, aro: 0.1 },
  habla: { rx: 0.03, ry: 0, rz: 0, av: 0.1, mx: 0, my: 0, par: 0.92, cj: 0.25, lc: 0, aro: 0.3 },
};
const COLORES = { turno: "#c8961e", escucha: "#17a35a", piensa: "#c8961e", habla: "#ff7a3c" };

/** valores: { personaje: "mono"|"juez", estado, sonando, leerMicro?: () => 0–1 | null, golpe?: n (cambia → golpe de mazo) } */
export default async function crearMascara(vista, ini) {
  const quien = ini.personaje === "juez" ? "juez" : "mono", mono = quien === "mono", quieto = vista.quieto;
  const escena = new Scene(), camara = new PerspectiveCamera(22, 1, 0.5, 40);
  escena.environmentIntensity = mono ? 0.62 : 0.95;
  const luz = new DirectionalLight("#ffeccb", mono ? 2.5 : 3);
  luz.position.set(-3.2, 5, 5.2);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -2.2, right: 2.2, top: 2.4, bottom: -2.4, near: 2, far: 13 });
  luz.shadow.radius = 4; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.025;
  const filo = new DirectionalLight(mono ? "#ffb45a" : "#cfe0ff", mono ? 1.5 : 2.4);
  filo.position.set(4, 2.4, -2.6);
  const filo2 = new DirectionalLight("#ff8a5a", mono ? 0.8 : 1.6); filo2.position.set(-4.4, 0.6, -2);
  escena.add(luz, filo, filo2);
  const raiz = new Group(), cabeza = new Group();
  escena.add(raiz);
  raiz.add(cabeza);

  const mapas = await mapasRostro(quien);
  const rostro = new Mesh(geometriaRostro(quien), new MeshPhysicalMaterial({ map: mapas.map, roughnessMap: mapas.orm, metalnessMap: mapas.orm, normalMap: mapas.normal, roughness: 1, metalness: 1, clearcoat: mono ? 0.55 : 0.75, clearcoatRoughness: 0.16, side: DoubleSide }));
  cabeza.add(rostro);
  // nuca: cierra la máscara por detrás cuando gira
  const nuca = new Mesh(new SphereGeometry(1, 28, 18), new MeshStandardMaterial({ color: mono ? "#5e240c" : "#120d0c", roughness: 0.8 }));
  nuca.scale.set(0.86, 0.98, 0.5); nuca.position.set(0, 0.08, -0.12);
  cabeza.add(nuca);
  await respiro();
  const jaw = new Group(), boca = piezasBoca(quien), ojos = [crearOjo(quien, 1), crearOjo(quien, -1)], cj = cejas(quien);
  jaw.add(boca.abajo);
  cabeza.add(boca.arriba, jaw, ...ojos.map((o) => o.grupo), ...cj.map((c) => c.m));
  let tocado;
  if (mono) {
    cabeza.add(pelaje(new MeshPhysicalMaterial({ map: raizPunta(), roughness: 0.42, sheen: 0.25, sheenColor: new Color("#ffc870"), sheenRoughness: 0.4 })));
    orejas(cabeza);
    tocado = tocadoMono(cabeza);
  } else {
    barba(cabeza, jaw);
    tocado = tocadoJuez(cabeza);
  }
  await respiro();
  cabeza.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  for (const o of ojos) o.globo.castShadow = o.brillo.castShadow = false;
  const mazo = mono ? null : tribunal(raiz);

  // aro del estado: se abre al escuchar; las cuentas orbitan al pensar
  const mAro = new MeshStandardMaterial({ metalness: 1, roughness: 0.3, transparent: true }), mAro2 = mAro.clone();
  const aro = new Mesh(new TorusGeometry(1.62, 0.03, 8, 96), mAro), aro2 = new Mesh(new TorusGeometry(1.62, 0.012, 6, 96), mAro2);
  const grupoAro = new Group(); grupoAro.position.set(0, mono ? 0.32 : 0.2, -0.75); grupoAro.add(aro, aro2); raiz.add(grupoAro);
  const NC = 9, cuentas = new InstancedMesh(new SphereGeometry(0.085, 14, 10), new MeshStandardMaterial({ color: "#ffc451", metalness: 1, roughness: 0.18, emissive: "#ff9d1c", emissiveIntensity: 0.25 }), NC), oc = new Object3D();
  cuentas.frustumCulled = false; raiz.add(cuentas);

  const S = {};
  for (const k of [...Object.keys(POSES.turno), "boca", "redondo", "cuenta", "eco", "px", "py", "toque", "arr", "inercia", "vert", "sacude"]) S[k] = { x: POSES.turno[k] || 0, v: 0 };
  let estado = "turno", leerMicro = null, t = 0, guino = -1, prox = 2.2, px = 0, py = 0, cogida = false, sonabaEn = 0, dormir = 0, anterior = 0, despertador = 0, golpe = ini.golpe || 0, tG = -1, pegado = false;
  const guinar = () => { if (guino < 0) guino = 0; };
  // la mirada sigue al puntero o al dedo por toda la pantalla
  const seguir = (e) => {
    const b = vista.canvas.getBoundingClientRect();
    if (!b.width || !vista.visible) return;
    px = max(-1, min(1, (e.clientX - b.left - b.width / 2) / max(360, innerWidth * 0.5)));
    py = max(-1, min(1, (e.clientY - b.top - b.height / 2) / max(320, innerHeight * 0.6)));
    dormir = 0; vista.motor.pedir();
  };
  if (!quieto) for (const e of ["pointermove", "pointerdown"]) addEventListener(e, seguir, { passive: true });

  const ponerMazo = () => {
    if (!mazo) return;
    // reposo en la mesa → sube → cae → rebota
    const sube = suave(min(1, tG / 0.42)), cae = tG < 0.42 ? 0 : min(1, (tG - 0.42) / 0.11) ** 2, alto = tG < 0 ? 0 : tG < 0.53 ? sube * (1 - cae) : 0.05 * abs(sin((tG - 0.53) * 16)) * exp(-(tG - 0.53) * 7);
    mazo.position.set(1.12 - alto * 0.12, -1.475 + alto * 1.25, 1.42);
    mazo.rotation.set(0, -0.28, alto * 0.62);
    mazo.impacto(tG - 0.53);
  };
  const colocar = () => {
    const resp = quieto ? 0 : sin(t * 1.5) * 0.5 + 0.5, abre = max(0, min(1, S.boca.x)), gx = S.px.x, gy = S.py.x;
    cabeza.rotation.set(S.rx.x + gy * 0.13 + S.toque.x * 0.1 - abre * 0.045, S.ry.x + gx * 0.26 + S.arr.x, S.rz.x);
    cabeza.position.set(0, resp * 0.022 - S.toque.x * 0.03 + S.sacude.x * 0.06, S.av.x);
    raiz.position.y = S.sacude.x * 0.05;
    rostro.morphTargetInfluences[0] = abre;
    rostro.morphTargetInfluences[1] = S.cj.x + abre * 0.25;
    rostro.morphTargetInfluences[2] = S.redondo.x;
    // dientes, lengua y barba siguen el mismo giro que la talla
    const g = (jaw.rotation.x = GIRO_MAX * abre * 0.92), c = cos(g), s = sin(g), [by, bz] = BISAGRA;
    jaw.position.set(0, by - (by * c - bz * s), bz - (by * s + bz * c));
    const cierre = guino >= 0 ? sin(min(1, guino / 0.2) * PI) : 0;
    for (const o of ojos) {
      o.globo.rotation.set(max(-0.5, min(0.42, gy * 0.34 - S.my.x * 0.62)), max(-0.55, min(0.55, S.mx.x * 0.62 + gx * 0.42)), 0);
      o.parpado.rotation.x = mezcla(0.62, -0.62, max(0, min(1, (S.par.x / 1.2) * (1 - cierre)))) + (cierre ? 0 : max(-0.12, min(0.12, gy * 0.1)));
    }
    for (const q of cj) {
      const l = q.s > 0 ? S.lc.x : -S.lc.x * 0.6;
      q.m.position.y = q.y + S.cj.x * 0.085 + abre * 0.02 + l * 0.06;
      q.m.rotation.z = q.s * (S.cj.x * (mono ? 0.05 : -0.05) + l * 0.1);
    }
    if (mono) {
      tocado.plumas.forEach((p, i) => p.doblar((i ? -1 : 1) * S.inercia.x * 0.9 + S.vert.x * 1.1 + (quieto ? 0 : sin(t * 1.1 + i) * 0.025), S.inercia.x * 0.6));
      tocado.pompones.forEach((p, i) => { p.rotation.z = -S.inercia.x * 0.9 + S.vert.x * 0.5 * (i % 2 ? 1 : -1); });
    } else for (const a of tocado.alas) a.eje.rotation.set(0, S.inercia.x * 0.2 - a.l * 0.12, a.l * (0.03 + S.vert.x * 0.75) + S.inercia.x * 0.12);
    ponerMazo();
    const nivel = S.eco.x, ap = S.aro.x;
    aro.scale.set(0.9 + ap * 0.12 + nivel * 0.05, 0.9 + ap * 0.12 + nivel * 0.05, 1 + ap * 0.5 + nivel * 3);
    aro2.scale.setScalar(0.9 + ap * 0.2 + nivel * 0.2);
    mAro.opacity = 0.32 + 0.68 * min(1, ap * 1.6); mAro2.opacity = max(0, min(1, (ap - 0.2) * 1.4));
    mAro.emissiveIntensity = 0.12 + ap * 0.85 + nivel * 0.9; mAro2.emissiveIntensity = mAro.emissiveIntensity * 0.8;
    cuentas.visible = S.cuenta.x > 0.01;
    if (cuentas.visible) {
      for (let i = 0; i < NC; i++) { // rosario en fila por el aro, de menor a mayor
        const a = (quieto ? 1.2 : -t * 2.1) - i * 0.27, r = 1.62 * S.cuenta.x;
        oc.position.set(cos(a) * r, grupoAro.position.y + sin(a) * r, -0.4 + 0.3 * sin(a));
        oc.scale.setScalar(max(0.001, S.cuenta.x * (0.5 + i * 0.14))); oc.updateMatrix(); cuentas.setMatrixAt(i, oc.matrix);
      }
      cuentas.instanceMatrix.needsUpdate = true;
    }
  };
  const marco = mono ? { w: 3.7, h: 3.42, y: 0.42, min: 2.75 } : { w: 3.7, h: 3.95, y: 0, min: 3.5 };

  return {
    escena, camara,
    redim(w, h) {
      // en cajas estrechas se recortan plumas y alas antes que encoger el rostro
      const asp = w / h, v = Math.tan((camara.fov * PI) / 360);
      camara.position.set(0, marco.y + (mono ? 0.1 : 0.5), max(marco.h / 2 / v, (asp < 1.05 ? marco.min : marco.w) / 2 / (v * asp)) + 0.55);
      camara.lookAt(0, marco.y, 0);
    },
    actualizar(v, primera) {
      const nuevo = POSES[v.estado] ? v.estado : "turno";
      if (nuevo !== estado && !primera && !quieto) guinar();
      estado = nuevo; dormir = 0;
      leerMicro = v.leerMicro || null;
      if ((v.golpe || 0) !== golpe) { golpe = v.golpe || 0; if (golpe && !quieto) { tG = 0; pegado = false; } }
      for (const m of [mAro, mAro2]) { m.color.set(COLORES[estado]); m.emissive.set(COLORES[estado]); }
      if (quieto || primera) { for (const k in POSES.turno) { S[k].x = POSES[estado][k]; S[k].v = 0; } S.cuenta.x = estado === "piensa" ? 1 : 0; }
      colocar();
      vista.repintar();
    },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") cogida = true;
      else if (fase === "mueve") { S.arr.x = max(-0.75, min(0.75, S.arr.x + (dx / (ancho || 300)) * 2)); S.arr.v = 0; } else cogida = false;
      dormir = 0;
    },
    pulsar() { if (!quieto) { S.toque.v = 7; guinar(); dormir = 0; } },
    paso(dt) {
      const p = leerPulso(), P = POSES[estado];
      let vivo = false, meta = 0, red = 0;
      t += dt;
      // boca: nivel real si se conoce; con la voz del sistema, sílabas genéricas mientras suena
      if (p.sonando) {
        sonabaEn += dt;
        const n = sonabaEn;
        meta = p.nivel != null ? pow(p.nivel, 0.7) : quieto ? 0.3 : max(0, 0.42 + 0.4 * sin(n * 17) * sin(n * 5.3 + 1) + 0.16 * sin(n * 9.1)) * (sin(n * 1.9) > -0.93 ? 1 : 0.1);
        red = quieto ? 0 : max(0, sin(n * 4.1)) * 0.7 * min(1, meta * 2);
        vivo = true;
      } else sonabaEn = 0;
      let eco = p.sonando && p.nivel != null ? p.nivel * 0.5 : 0;
      if (estado === "escucha" && leerMicro) { eco = leerMicro() || 0; vivo = true; }
      const mu = (s, m, k, c) => { vivo = muelle(s, m, dt, k, c) || vivo; };
      mu(S.boca, meta, p.sonando ? 620 : 900, 46); // al callar cierra más deprisa
      mu(S.redondo, red, 160, 24);
      mu(S.eco, eco, 420, 34);
      if (quieto) { colocar(); return vivo; }
      for (const k in POSES.turno) mu(S[k], P[k], 70, 13);
      const mira = estado === "piensa" ? 0 : 1;
      mu(S.cuenta, 1 - mira, 80, 14);
      mu(S.px, px * mira, 60, 13); mu(S.py, py * mira, 60, 13);
      mu(S.toque, 0, 190, 11);
      if (cogida) vivo = true; else mu(S.arr, 0, 40, 8);
      if (tG >= 0) {
        tG += dt; vivo = true;
        if (!pegado && tG >= 0.53) { pegado = true; S.sacude.v = -9; S.vert.v = 1.6; S.eco.v = 26; guinar(); vista.alPasar?.("golpe"); }
        if (tG > 1.5) tG = -1;
      }
      mu(S.sacude, 0, 420, 16);
      // plumas, pompones y alas van con retraso detrás de la cabeza
      const ry = cabeza.rotation.y, vel = (ry - anterior) / max(0.004, dt); anterior = ry;
      mu(S.inercia, max(-0.6, min(0.6, -vel * 0.22)), 46, 5);
      mu(S.vert, S.boca.x * 0.1 - S.toque.x * 0.12 + S.cj.x * 0.03, 120, 6);
      if (guino >= 0) { guino += dt; if (guino > 0.2) { guino = -1; prox = 2.4 + random() * 3.6; } vivo = true; }
      else if ((prox -= dt) <= 0) guinar();
      if (estado === "piensa") vivo = true;
      // respira mientras hay actividad; tras un rato quieta se duerme y solo despierta para parpadear
      if (!vivo && dormir < 8) { dormir += dt; vivo = true; }
      colocar();
      if (!vivo && !despertador) despertador = setTimeout(() => { despertador = 0; guinar(); if (vista.visible) vista.repintar(); }, 3000 + random() * 2500);
      return vivo;
    },
    fuera() { clearTimeout(despertador); for (const e of ["pointermove", "pointerdown"]) removeEventListener(e, seguir); },
  };
}
