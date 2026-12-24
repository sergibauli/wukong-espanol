// v34 · Medallón de la clase en curso de la Ruta: jade pulido con el numeral en relieve de oro, aro lobulado con
// una cuenta por lección y una peana de loto lacada. Dos texturas pequeñas, ~12 llamadas y < 20 000 triángulos.
import {
  AdditiveBlending, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, LatheGeometry, Matrix4,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, SphereGeometry, Sprite, SpriteMaterial,
  TorusGeometry, Vector2,
} from "three";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "./relieve.js";

const TAU = Math.PI * 2;
const CIFRAS = ["", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖", "拾"];
const RJ = 0.68; // radio del jade
const RA = 0.845; // radio de las cuentas
const MEDIO = 1.7; // medio alto del lienzo en unidades de mundo (1 = radio del medallón)
const Y_PEANA = -1.36;

const lin = (hex) => { const c = new Color(hex); return [c.r, c.g, c.b]; };
const ORO = lin("#ffc75e"), ORO_CLARO = lin("#ffdc8e"), VIEJO = lin("#b06f22"), PATINA = lin("#3d1f0a"), LACA = lin("#a30f24"), LACA_OSC = lin("#4a0713");
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Junta varias piezas en una sola malla con color por vértice: una llamada de pintado por grupo
class Junta {
  pos = []; nor = []; col = []; idx = [];
  mas(g, color, matriz) {
    if (!g.attributes.normal) g.computeVertexNormals();
    if (matriz) g.applyMatrix4(matriz);
    const p = g.attributes.position, n = g.attributes.normal, base = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      this.col.push(...(typeof color === "function" ? color(p.getX(i), p.getY(i), p.getZ(i), i) : color));
    }
    for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i));
    g.dispose();
    return this;
  }
  geometria() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  }
}

// Rejilla nu × nv a partir de f(u, v) → [x, y, z]
function rejilla(nu, nv, f) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const p = i * (nv + 1) + j, q = p + nv + 1;
    idx.push(p, q, p + 1, q, q + 1, p + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// ---- Aro lobulado con canto grueso ------------------------------------------
function aro(total) {
  const j = new Junta(), LOB = total * 2, FONDO = 0.125;
  // k = 0 en el borde interior, 1 en el exterior: solo el exterior sigue los lóbulos
  const lobulo = (a) => 1 - 0.075 * (1 - Math.pow(Math.abs(Math.cos((a * LOB) / 2)), 0.55));
  const banda = (perfil, color) => {
    const m = perfil.length - 1, nu = LOB * 16;
    const g = rejilla(nu, m, (u, v) => {
      const a = u * TAU, [r, z, k] = perfil[Math.round(v * m)];
      const R = r * (1 + (lobulo(a) - 1) * k);
      return [Math.sin(a) * R, Math.cos(a) * R, z];
    });
    g.computeVertexNormals();
    // la costura (u = 0 y u = 1) comparte normal
    const n = g.attributes.normal;
    for (let q = 0; q <= m; q++) {
      const b = nu * (m + 1) + q, x = n.getX(q) + n.getX(b), y = n.getY(q) + n.getY(b), z = n.getZ(q) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
      n.setXYZ(q, x / l, y / l, z / l);
      n.setXYZ(b, x / l, y / l, z / l);
    }
    j.mas(g, color);
  };
  for (const s of [1, -1]) {
    const P = (l) => (s > 0 ? l : [...l].reverse()).map(([r, z, k = 0]) => [r, z * s, k]);
    banda(P([[RJ - 0.03, FONDO - 0.05], [RJ - 0.015, FONDO + 0.012], [RJ + 0.012, FONDO + 0.034], [RJ + 0.04, FONDO + 0.012], [RJ + 0.05, FONDO - 0.02]]), ORO_CLARO); // filete que engasta el jade
    banda(P([[RJ + 0.05, FONDO - 0.02], [RJ + 0.075, FONDO - 0.038], [0.9, FONDO - 0.038, 0.7], [0.925, FONDO - 0.015, 0.9]]), mezcla(PATINA, LACA_OSC, 0.45)); // canal oscuro
    banda(P([[0.915, FONDO - 0.03, 0.9], [0.93, FONDO + 0.012, 1], [0.962, FONDO + 0.026, 1], [0.99, FONDO, 1], [1, FONDO - 0.035, 1]]), ORO); // bordón exterior
  }
  // canto: dos labios y una garganta oscura
  banda([[1, 0.09, 1], [0.985, 0.066, 1], [0.948, 0.05, 1], [0.948, -0.05, 1], [0.985, -0.066, 1], [1, -0.09, 1]], (x, y, z) => (Math.abs(z) < 0.056 ? PATINA : VIEJO));
  // cazoletas de las cuentas
  for (let i = 0; i < total; i++) {
    const a = (i / total) * TAU;
    for (const s of [1, -1]) j.mas(new TorusGeometry(0.12, 0.02, 7, 20), ORO_CLARO, new Matrix4().makeTranslation(Math.sin(a) * RA, Math.cos(a) * RA, s * (FONDO - 0.005)));
  }
  return j.geometria();
}

// ---- Peana de loto lacada en rojo y oro ---------------------------------------
function peana() {
  const j = new Junta();
  const torno = (p, color) => j.mas(new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), 56), color);
  torno([[0.0, 0], [0.7, 0], [0.74, 0.02], [0.735, 0.05], [0.69, 0.065]], VIEJO); // pie
  torno([[0.69, 0.06], [0.62, 0.075], [0.56, 0.12], [0.5, 0.16]], LACA_OSC);
  torno([[0.5, 0.235], [0.52, 0.255], [0.5, 0.275], [0.46, 0.272]], ORO); // aro del receptáculo
  torno([[0.46, 0.27], [0.3, 0.262], [0, 0.262]], (x, y, z) => mezcla(VIEJO, ORO_CLARO, Math.hypot(x, z) / 0.46));
  const petalos = (n, giro, r0, largo, y0, sube, ancho, claro) => {
    for (let i = 0; i < n; i++) {
      const g = rejilla(6, 7, (u, v) => {
        const s = u * 2 - 1, w = ancho * (v > 0.999 ? 0 : 0.62 + 0.38 * Math.sin(Math.min(1, v / 0.72) * Math.PI * 0.5) - 0.5 * Math.pow(Math.max(0, v - 0.6) / 0.4, 2));
        const r = r0 + largo * Math.sin(v * 1.35) / Math.sin(1.35), x = s * w;
        return [x, y0 + sube * v * v + 0.05 * s * s * (1 - v), r - 0.22 * x * x / ancho];
      });
      j.mas(g, (x, y, z, k) => {
        const s = Math.abs(Math.floor(k / 8) / 3 - 1), v = (k % 8) / 7;
        const filo = Math.max(s > 0.9 ? 1 : 0, v > 0.99 ? 1 : 0);
        return filo ? ORO_CLARO : mezcla(LACA, claro, v);
      }, new Matrix4().makeRotationY(((i + giro) / n) * TAU));
    }
  };
  petalos(10, 0, 0.42, 0.48, 0.06, 0.15, 0.235, lin("#e02038"));
  petalos(10, 0.5, 0.38, 0.32, 0.12, 0.27, 0.19, lin("#ff5548"));
  return j.geometria();
}

// ---- Cara de jade con el numeral ----------------------------------------------
async function tallar(S, n) {
  const k = S / (2 * RJ), C = S / 2;
  const cv = lienzo(S), ctx = cv.getContext("2d", { willReadFrequently: true });
  const t = CIFRAS[n] || String(n);
  ctx.font = `700 ${0.98 * k}px "STKaiti", "KaiTi", "Kaiti SC", "AR PL UKai CN", "Noto Serif CJK SC", "Source Han Serif SC", "Songti SC", serif`;
  ctx.fillStyle = ctx.strokeStyle = "#fff";
  ctx.lineJoin = "round";
  ctx.lineWidth = 0.024 * k; // un punto más de cuerpo: se lee a 100 px
  const m = ctx.measureText(t);
  const x0 = C + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y0 = C + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillText(t, x0, y0);
  ctx.strokeText(t, x0, y0);
  const mas = alfaDe(cv);
  await respiro();
  const dist = desenfocar(distancia(mas, S, S), S, S, 1, 1);
  const halo = desenfocar(mas, S, S, 0.03 * k, 2);
  await respiro();
  const vetas = ruido(S, S, 3, 7 + n, 4), alt = new Float32Array(S * S);
  const base = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), luz = new Uint8Array(S * S * 4);
  const hondo = [0, 50, 34], jade = [4, 104, 66], leche = [96, 214, 150], oro = [255, 200, 92];
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
    const px = (x + 0.5 - C) / k, py = (y + 0.5 - C) / k, r = Math.min(1, Math.hypot(px, py) / RJ), q = i * 4, a = mas[i];
    const alza = Math.sin((Math.min(1, dist[i] / (0.045 * k)) * Math.PI) / 2);
    alt[i] = 0.1 * Math.sqrt(1 - 0.92 * r * r) + 0.05 * alza;
    // la luz atraviesa el jade: el borde fino clarea, sobre todo abajo, al lado contrario de la lámpara
    const paso = Math.pow(r, 3.2) * (0.42 + 0.4 * Math.max(0, (py * 0.8 + px * 0.5) / RJ));
    const v = Math.max(0, 1 - Math.abs(vetas[i] - 0.5) * 16) * 0.2 + (vetas[i] - 0.5) * 0.5;
    const l = Math.max(0, Math.min(1, paso + v * (0.35 + 0.65 * r))), sombra = 1 - 0.8 * Math.min(1, halo[i] * 1.5) * (1 - a);
    for (let c = 0; c < 3; c++) {
      const fondo = hondo[c] + (jade[c] - hondo[c]) * suave(0.25 + r * 0.85);
      const jd = (fondo + (leche[c] - fondo) * l) * sombra;
      base[q + c] = jd * (1 - a) + oro[c] * a;
      luz[q + c] = jd * (0.35 + 0.5 * l) * (1 - a) + oro[c] * [0.78, 0.68, 0.45][c] * a;
    }
    base[q + 3] = luz[q + 3] = orm[q + 3] = 255;
    orm[q] = 255;
    orm[q + 1] = 255 * (0.13 + 0.21 * a);
    orm[q + 2] = 255 * a;
  }
  await respiro();
  const alto = desenfocar(alt, S, S, 1, 1), px = Float32Array.from(alto, (v) => v * k);
  const NR = 34, NA = 96, pos = [], uv = [], idx = [], nor = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const r = (i / NR) * RJ, a = (j / NA) * TAU, x = Math.sin(a) * r, y = Math.cos(a) * r;
    const X = Math.min(S - 1, Math.max(0, Math.round((x + RJ) * k))), Y = Math.min(S - 1, Math.max(0, Math.round((RJ - y) * k)));
    pos.push(x, y, alto[Y * S + X]);
    uv.push((x + RJ) / (2 * RJ), (y + RJ) / (2 * RJ));
    nor.push(0, 0, 1); // la luz sale del mapa de normales; la malla pone el paralaje
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const p = i * (NA + 1) + j, q = p + NA + 1;
    if (i) idx.push(p, p + 1, q + 1);
    idx.push(p, q + 1, q);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const op = { aniso: 4 }, mapa = textura(orm, S, S, op);
  return new Mesh(g, new MeshStandardMaterial({
    map: textura(base, S, S, { ...op, srgb: true }), emissiveMap: textura(luz, S, S, { ...op, srgb: true }), emissive: "#ffffff", emissiveIntensity: 0.6,
    normalMap: textura(normales(px, S, S), S, S, op), roughnessMap: mapa, metalnessMap: mapa, roughness: 1, metalness: 1, envMapIntensity: 1.1,
  }));
}

function mancha(paradas, S = 64) {
  const c = lienzo(S), x = c.getContext("2d"), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  paradas.forEach(([p, col]) => g.addColorStop(p, col));
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  return new CanvasTexture(c);
}

const GIRO_MS = 850; // vuelta completa, en tiempo real: con pocos fotogramas salta, pero acaba de frente a su hora
const APAGADA = new Color("#3b2413"), SIGUE = new Color("#c98a34"), PERLA = new Color("#ffc25a"), FUEGO = new Color("#ff7a08");

export default async function crearPerlaRuta(vista, ini) {
  const quieto = vista.quieto, total = Math.max(1, ini.total || 5);
  const jade = await tallar(384, ini.n);

  const escena = new Scene();
  const camara = new PerspectiveCamera(24, 1, 0.5, 20);
  const d = MEDIO / Math.tan((12 * Math.PI) / 180);
  camara.position.set(0, Math.sin(0.2) * d, Math.cos(0.2) * d);
  camara.lookAt(0, 0, 0);
  const sol = new DirectionalLight("#fff1d8", 1.7);
  sol.position.set(-2.4, 3.4, 3.6);
  const barrido = new PointLight("#ffe6b0", 0, 7, 1.5);
  escena.add(sol, barrido);

  const metal = (extra) => new MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 0.25, envMapIntensity: 1.2, ...extra });
  const flota = new Group(), pieza = new Group(), base = new Group();
  escena.add(flota, base);
  flota.add(pieza);
  pieza.add(new Mesh(aro(total), metal()));
  const dorso = new Mesh(jade.geometry, jade.material);
  jade.position.z = 0.075;
  dorso.position.z = -0.075;
  dorso.rotation.y = Math.PI;
  pieza.add(jade, dorso);

  // cuentas: una por lección, en el sentido del reloj desde arriba; asoman por las dos caras
  const gCuenta = new SphereGeometry(1, 18, 12);
  gCuenta.scale(0.112, 0.112, 0.18);
  const cuentas = Array.from({ length: total }, (_, i) => {
    const a = (i / total) * TAU, m = new Mesh(gCuenta, new MeshStandardMaterial({ metalness: 0.7, roughness: 0.32, emissive: FUEGO, emissiveIntensity: 0 }));
    m.position.set(Math.sin(a) * RA, Math.cos(a) * RA, 0);
    pieza.add(m);
    return { m, luz: { x: 0, v: 0 } };
  });
  const destello = new Sprite(new SpriteMaterial({
    map: mancha([[0, "rgba(255,250,225,1)"], [0.2, "rgba(255,214,120,.75)"], [0.55, "rgba(255,160,40,.18)"], [1, "rgba(255,140,20,0)"]]),
    blending: AdditiveBlending, depthTest: false, transparent: true, opacity: 0,
  }));
  pieza.add(destello);

  base.position.y = Y_PEANA;
  base.add(new Mesh(peana(), metal({ side: DoubleSide, roughness: 0.36, metalness: 0.72, envMapIntensity: 1.35 })));
  const mapaSombra = mancha([[0, "rgba(28,10,4,.95)"], [0.45, "rgba(28,10,4,.7)"], [0.72, "rgba(28,10,4,.22)"], [1, "rgba(28,10,4,0)"]]);
  const llana = (w, y) => {
    const m = new Mesh(new PlaneGeometry(w, w), new MeshBasicMaterial({ map: mapaSombra, transparent: true, depthWrite: false, opacity: 0.75, toneMapped: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    base.add(m);
    return m;
  };
  llana(2.35, -0.004).renderOrder = -1; // contacto con el suelo
  const sombra = llana(0.9, 0.285); // la del disco sobre el loto

  const giro = { x: 0, v: 0 }, cab = { x: 0, v: 0 }, alto = { x: 0, v: 0 }, hundir = { x: 0, v: 0 };
  let vuelta = 0, vuelo = null, ix = 0, iy = 0, encima = false, cogida = false, vx = 0;
  let t = 0, antes = 0, hechas = 0, pintadas = 0, prox = 0, pulso = -1, cual = 0, golpe = false, cae = false, pintado = false;

  const colocar = () => {
    // vaivén lento: el giro enseña el canto y el paseo del ojo hace correr la luz por el oro
    const s = quieto ? 0 : suave(tramo(t, 0.5, 2));
    const ry = quieto ? -0.3 : giro.x + Math.sin(t * 0.95 - 0.9) * 0.33 * s * (encima ? 0.25 : 1);
    pieza.rotation.y = ry;
    pieza.rotation.x = -0.12 + cab.x + Math.sin(t * 0.7) * 0.035 * s;
    pieza.rotation.z = Math.sin(t * 0.53) * 0.02 * s;
    flota.position.y = 0.04 + alto.x + Math.sin(t * 1.35) * 0.035 * s;
    const frente = Math.cos(ry) > 0;
    jade.visible = frente;
    dorso.visible = !frente;
    base.scale.set(1 + hundir.x * 0.3, 1 - hundir.x, 1 + hundir.x * 0.3);
    sombra.material.opacity = Math.max(0.15, 0.7 - flota.position.y * 0.9);
    cuentas.forEach((c, i) => {
      const l = Math.max(0, Math.min(1.4, c.luz.x)), ma = c.m.material;
      const sig = i === pintadas && i < total ? (quieto ? 0.55 : 0.5 + 0.5 * Math.sin(t * 3)) : 0;
      ma.color.copy(APAGADA).lerp(SIGUE, sig * 0.8).lerp(PERLA, Math.min(1, l));
      ma.emissiveIntensity = l * 0.85 + sig * 0.42;
      ma.metalness = 0.7 - 0.62 * Math.min(1, l);
      ma.roughness = 0.34 - 0.18 * Math.min(1, l);
      const e = 1 + sig * 0.07 + Math.max(0, l - 1) * 0.9;
      c.m.scale.set(e, e, 1);
    });
  };
  const encender = (i, seco) => {
    pintadas = i + 1;
    if (seco) { cuentas[i].luz.x = 1; return; }
    cuentas[i].luz.v = 12;
    cual = i;
    pulso = 0;
  };

  return {
    escena, camara,
    actualizar(v, primera) {
      const meta = Math.max(0, Math.min(total, v.hechas || 0));
      if (primera || quieto) {
        const ya = quieto ? meta : Math.min(meta, v.desde || 0);
        cuentas.forEach((c, i) => { c.luz.x = i < ya ? 1 : 0; c.luz.v = 0; });
        pintadas = ya;
        if (!quieto && primera) { alto.x = 0.62; cae = true; vuelo = { de: -TAU, a: 0, t0: 0 }; giro.x = -TAU; prox = 0.85; }
      } else if (meta < hechas) {
        cuentas.forEach((c, i) => { if (i >= meta) c.luz.x = c.luz.v = 0; });
        pintadas = meta;
      } else if (meta > hechas) { prox = t + 0.35; }
      hechas = meta;
      pintado = false;
      colocar();
      vista.repintar();
    },
    puntero(x, y) {
      encima = x !== 0 || y !== 0;
      ix = Math.max(-1, Math.min(1, x)) * 0.3;
      iy = Math.max(-1, Math.min(1, y)) * 0.34;
    },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") { cogida = true; vuelo = null; vx = ix = iy = 0; return; }
      if (fase === "mueve") {
        const g = (dx / (ancho || 100)) * 2.4;
        giro.x += g;
        vx = vx * 0.6 + (g / (dt / 1000)) * 0.4;
        return;
      }
      cogida = encima = false;
      giro.v = dt > 90 ? 0 : Math.max(-14, Math.min(14, vx));
      vuelta = Math.round((giro.x + giro.v * 0.2) / Math.PI);
    },
    pulsar() {
      if (quieto) return;
      vuelta = Math.round(giro.x / Math.PI) + 2;
      vuelo = { de: giro.x, a: vuelta * Math.PI, t0: 0 };
      alto.v += 2.1;
      golpe = true;
    },
    paso() {
      if (quieto) { const s = !pintado; pintado = true; return s; }
      const ahora = performance.now();
      const activo = cogida || vuelo || cae || pulso >= 0 || Math.abs(giro.v) > 0.25 || Math.abs(cab.v) > 0.25 || Math.abs(alto.v) > 0.2;
      // en reposo basta con 30 fotogramas: se deja pasar uno de cada dos sin pintar ni parar el reloj
      if (antes && ahora - antes < (activo ? 5 : 29)) { vista.motor.pedir(); return false; }
      const dt = antes ? Math.min(0.1, (ahora - antes) / 1000) : 1 / 60;
      antes = ahora;
      t += dt;
      if (vuelo) {
        vuelo.t0 ||= ahora;
        const p = Math.min(1, (ahora - vuelo.t0) / GIRO_MS) - 1;
        giro.x = vuelo.de + (vuelo.a - vuelo.de) * (1 + 2.1 * p * p * p + 1.1 * p * p); // frena con un rebote corto
        giro.v = 0;
        if (p >= 0) vuelo = null;
      } else if (!cogida) muelle(giro, vuelta * Math.PI + ix, dt, 60, 9);
      muelle(cab, iy, dt, 60, 9);
      const caia = alto.v;
      const sigue = muelle(alto, encima ? 0.06 : 0, dt, 78, 7.2);
      if ((cae || golpe) && caia < -0.8 && alto.x < 0.03) { hundir.v += Math.min(2.6, -caia * 0.75); golpe = false; }
      if (cae && !sigue) cae = false;
      muelle(hundir, 0, dt, 240, 13);
      if (pintadas < hechas && t >= prox) { encender(pintadas); prox = t + 0.13; }
      cuentas.forEach((c, i) => muelle(c.luz, i < pintadas ? 1 : 0, dt, 120, 11));
      if (pulso >= 0) {
        pulso += dt;
        const p = tramo(pulso, 0, 0.75);
        destello.position.copy(cuentas[cual].m.position).setZ(Math.cos(pieza.rotation.y) > 0 ? 0.3 : -0.3);
        destello.scale.setScalar(0.35 + 0.95 * Math.sqrt(p));
        destello.material.opacity = (1 - p) * 0.95;
        if (p >= 1) { pulso = -1; destello.material.opacity = 0; }
      }
      // cada 6 s una luz recorre el oro de lado a lado
      const b = tramo(t % 6, 1.6, 3.2);
      barrido.intensity = Math.sin(b * Math.PI) * 15;
      barrido.position.set(-1.9 + 3.8 * b, 1.1 - 1.4 * b, 1.5);
      colocar();
      return true;
    },
  };
}
