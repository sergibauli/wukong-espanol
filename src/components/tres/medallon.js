// v30 · Medallón imperial de la unidad: oro acuñado, esmalte del color del nivel y un canal donde se vierte el progreso.
import {
  AdditiveBlending, BufferGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, Float32BufferAttribute, Group, LatheGeometry,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PointLight, Scene, SphereGeometry, Sprite, SpriteMaterial, Vector2,
} from "three";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "./relieve.js";
import { numeroChino, pintarCaligrafia } from "./trazos.js";

export const ACENTOS = { A1: "#0b7a4b", A2: "#e2590c", B1: "#174a9c", B2: "#6a2aa6" };
const ORO = "#ffc861", RF = 0.785, RC = 0.852;
// esmalte traslúcido sobre lámina de metal: refleja teñido de su color, sin velo blanco
const ESM = 0.62;
const OSC = [0.9, 0.79, 0.62]; // la greca, en oro más viejo que el carácter
const TAU = Math.PI * 2;

/** Malla de oro con los mismos parámetros en todas las piezas del objeto. */
export const oro = (extra) => new MeshStandardMaterial({ color: ORO, metalness: 1, roughness: 0.27, envMapIntensity: 1.15, ...extra });

// Cordón de oro retorcido (canto acordonado)
function cordon(R, r, z, vueltas) {
  const nu = vueltas * 7, nv = 9, pos = [], idx = [];
  for (let i = 0; i <= nu; i++) {
    const a = (i / nu) * TAU;
    for (let j = 0; j <= nv; j++) {
      const b = (j / nv) * TAU;
      const g = Math.abs(Math.sin((a * vueltas + b) * 0.5));
      const q = r * (0.74 + 0.3 * Math.sqrt(g));
      const x = R + Math.cos(b) * q;
      pos.push(Math.sin(a) * x, Math.cos(a) * x, z + Math.sin(b) * q);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const p = i * (nv + 1) + j, s = p + nv + 1;
    idx.push(p, s, p + 1, s, s + 1, p + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const SEG = 240;
// Colada de oro del progreso: empieza arriba y avanza en el sentido de las agujas; se recorta con drawRange
function colada(R, ancho, alto, z) {
  const nv = 8, pos = [], nor = [], idx = [];
  for (let i = 0; i <= SEG; i++) {
    const a = (i / SEG) * TAU, s = Math.sin(a), c = Math.cos(a);
    for (let j = 0; j <= nv; j++) {
      const b = (j / nv) * Math.PI, x = R + Math.cos(b) * ancho;
      pos.push(s * x, c * x, z + Math.sin(b) * alto);
      const nx = Math.cos(b) / ancho, nz = Math.sin(b) / alto, l = Math.hypot(nx, nz);
      nor.push((s * nx) / l, (c * nx) / l, nz / l);
    }
  }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < nv; j++) {
    const p = i * (nv + 1) + j, q = p + nv + 1;
    idx.push(p, p + 1, q, q, p + 1, q + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  g.userData.paso = nv * 6;
  return g;
}

const torno = (perfil) => {
  const g = new LatheGeometry(perfil.map(([r, z]) => new Vector2(r, z)), 160);
  g.rotateX(Math.PI / 2);
  return g;
};

// ---- La cara acuñada -------------------------------------------------------
async function acunar(S, { nivel, unidad, icono, modo }) {
  const k = S / (2 * RF), C = S / 2; // píxeles por unidad de mundo
  const cv = lienzo(S), ctx = cv.getContext("2d", { willReadFrequently: true });
  const aro = (r, g) => { ctx.lineWidth = g * k; ctx.beginPath(); ctx.arc(C, C, r * k, 0, TAU); ctx.stroke(); };
  ctx.fillStyle = ctx.strokeStyle = "#fff";

  // aros y greca (回纹) curvada sobre el disco
  aro(0.768, 0.036);
  aro(0.553, 0.03);
  const N = 22, r0 = 0.598, r1 = 0.722, gr = [[0, 4], [0, 0], [4, 0], [4, 4], [1.45, 4], [1.45, 1.55], [2.7, 1.55], [2.7, 2.7]];
  ctx.lineWidth = 0.021 * k;
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";
  for (let i = 0; i < N; i++) {
    ctx.beginPath();
    let prev = null;
    for (const [u, v] of gr) {
      const pasos = prev && prev[1] === v ? 8 : 1;
      for (let q = prev ? 1 : 0; q <= (prev ? pasos : 0); q++) {
        const uu = prev ? prev[0] + ((u - prev[0]) * q) / pasos : u;
        const vv = prev ? prev[1] + ((v - prev[1]) * q) / pasos : v;
        const a = ((i + (uu + 0.65) / 5.3) / N) * TAU, r = (r1 - ((r1 - r0) * vv) / 4) * k;
        ctx[prev || q ? "lineTo" : "moveTo"](C + Math.sin(a) * r, C - Math.cos(a) * r);
      }
      prev = [u, v];
    }
    ctx.stroke();
  }
  const adorno = alfaDe(cv);
  await respiro();

  // motivo central
  ctx.clearRect(0, 0, S, S);
  let color = null, luz = null;
  const texto = modo === "numero" && numeroChino(unidad);
  if (texto) {
    pintarCaligrafia(ctx, texto, C, C, (texto.length > 1 ? 0.62 : 0.72) * k, (texto.length > 2 ? 0.86 : texto.length > 1 ? 0.78 : 0.76) * k);
  } else if (modo === "icono" && icono) {
    ctx.font = `${0.62 * k}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const m = ctx.measureText(icono);
    ctx.fillText(icono, C + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, C + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    color = ctx.getImageData(0, 0, S, S).data;
    luz = new Float32Array(S * S);
    for (let i = 0; i < luz.length; i++) luz[i] = ((color[i * 4] * 0.3 + color[i * 4 + 1] * 0.59 + color[i * 4 + 2] * 0.11) / 255) * (color[i * 4 + 3] / 255);
    luz = desenfocar(luz, S, S, S / 260, 2);
  } else {
    ctx.font = `700 ${0.6 * k}px Cinzel, "Times New Roman", serif`;
    ctx.textAlign = "center";
    const m = ctx.measureText(String(unidad ?? ""));
    ctx.fillText(String(unidad ?? ""), C, C + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
  const motivo = alfaDe(cv);
  await respiro();
  const sA = desenfocar(adorno, S, S, Math.max(1, S / 512), 2);
  const dM = distancia(motivo, S, S);
  await respiro();

  // altura en unidades de mundo
  // la distancia sale de una máscara binaria: se suaviza para que la luz no tiemble en los bordes
  const dS = desenfocar(dM, S, S, S / 420, 2);
  const alt = new Float32Array(S * S), met = new Float32Array(S * S);
  const bM = (color ? 0.03 : 0.03) * k;
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
    const px = (x + 0.5 - C) / k, py = (y + 0.5 - C) / k, r = Math.hypot(px, py);
    const m = Math.min(1, dS[i] / bM);
    const hA = 0.02 * suave(sA[i]);
    let hM = (color ? 0.032 : 0.046) * Math.pow(Math.sin((m * Math.PI) / 2), 0.85);
    if (luz && m > 0) hM += 0.014 * luz[i] * m;
    met[i] = Math.max(adorno[i], motivo[i]);
    // guilloché: rayos ondulados grabados bajo el esmalte del campo central
    let g = 0;
    if (r < 0.54) {
      const ang = Math.atan2(px, py);
      g = 0.00075 * Math.sin(ang * 44 + Math.sin(r * 30) * 1.7) * suave((r - 0.05) / 0.2);
    }
    alt[i] = Math.max(hA, hM) + (1 - met[i]) * g + 0.05 * Math.cos(Math.min(1, r / 0.8) * 1.45) * 0.55;
  }
  await respiro();
  const fina = desenfocar(alt, S, S, 1, 1);
  const hueco = desenfocar(alt, S, S, 0.022 * k, 2);
  await respiro();
  const ru = ruido(S, S, 5, unidad || 1, 5);

  const base = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4);
  const cO = new Color(ORO), cE = new Color(ACENTOS[nivel] || ACENTOS.A1);
  const oR = cO.getHex() >> 16, hexO = [oR, (cO.getHex() >> 8) & 255, cO.getHex() & 255];
  const hexE = [cE.getHex() >> 16, (cE.getHex() >> 8) & 255, cE.getHex() & 255];
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
    const q = i * 4, m = met[i];
    const r = Math.hypot(x + 0.5 - C, y + 0.5 - C) / k;
    const oc = Math.max(0, Math.min(1, (hueco[i] - fina[i]) / 0.011)); // rincones: pátina
    const n = ru[i] - 0.5;
    // el esmalte se oscurece junto al metal, donde es más grueso
    const e = (1 - 0.42 * oc) * (r > 0.56 ? 0.5 : 1.15 - 0.72 * suave((r - 0.12) / 0.5)) * (1 + n * 0.22);
    const pat = 1 - 0.62 * oc;
    let mt = m;
    for (let c = 0; c < 3; c++) {
      let o = hexO[c] * (motivo[i] > 0.02 ? 1 : OSC[c]) * (c === 0 ? 1 - 0.38 * oc : c === 1 ? pat : pat * (1 - 0.3 * oc)) * (1 + n * 0.06);
      if (color && motivo[i] > 0.02) {
        const a = suave((dM[i] / k - 0.008) / 0.012); // filete de oro alrededor, esmalte por dentro
        const col = color[q + c] * 0.92;
        o += (col - o) * a;
        mt = m * (1 - a * 0.82);
      }
      base[q + c] = Math.min(255, o * m + hexE[c] * e * (1 - m));
    }
    base[q + 3] = 255;
    orm[q] = 255 * (1 - 0.45 * oc * (0.4 + 0.6 * m));
    orm[q + 1] = 255 * (mt * (0.29 + 0.2 * oc + n * 0.1) + (1 - mt) * (0.2 + n * 0.1));
    orm[q + 2] = 255 * (ESM + (1 - ESM) * mt);
    orm[q + 3] = 255;
  }
  await respiro();
  for (let i = 0; i < fina.length; i++) fina[i] *= k;
  return { S, k, alt: fina, base, orm, nor: normales(fina, S, S) };
}

// Disco polar con el relieve de verdad (el mapa de normales pone el detalle fino)
function disco(c) {
  const NR = 44, NA = 132, pos = [], uv = [], idx = [];
  const { S, k, alt } = c;
  const cruda = (x, y) => alt[Math.min(S - 1, Math.max(0, Math.round(y))) * S + Math.min(S - 1, Math.max(0, Math.round(x)))] / k;
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const r = (i / NR) * RF, a = (j / NA) * TAU, x = Math.sin(a) * r, y = Math.cos(a) * r;
    pos.push(x, y, i === NR ? 0 : cruda((x + RF) * k, (RF - y) * k));
    uv.push((x + RF) / (2 * RF), (y + RF) / (2 * RF));
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const p = i * (NA + 1) + j, q = p + NA + 1;
    idx.push(p, q + 1, q, p, p + 1, q + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  // la luz sale entera del mapa de normales: la malla solo aporta paralaje
  g.setAttribute("normal", new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setIndex(idx);
  return g;
}

const matCara = (c, aniso) => {
  const orm = textura(c.orm, c.S, c.S, { aniso });
  return new MeshStandardMaterial({
    map: textura(c.base, c.S, c.S, { srgb: true, aniso }), aoMap: orm, roughnessMap: orm, metalnessMap: orm,
    normalMap: textura(c.nor, c.S, c.S, { aniso }), roughness: 1, metalness: 1, envMapIntensity: 1.2, aoMapIntensity: 0.9,
  });
};

function estrella() {
  const c = lienzo(128), x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,250,230,1)"); g.addColorStop(0.08, "rgba(255,236,180,.8)"); g.addColorStop(0.22, "rgba(255,205,110,.12)"); g.addColorStop(0.5, "rgba(255,190,80,0)"); g.addColorStop(1, "rgba(255,180,60,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  x.globalCompositeOperation = "lighter";
  for (const [w, h] of [[62, 1.6], [1.6, 62], [26, 1.1], [1.1, 26]]) {
    x.save(); x.translate(64, 64); if (w === 26 || h === 26) x.rotate(Math.PI / 4);
    const q = x.createRadialGradient(0, 0, 0, 0, 0, 62); q.addColorStop(0, "rgba(255,248,225,1)"); q.addColorStop(1, "rgba(255,220,150,0)");
    x.fillStyle = q; x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(0, 0, 0, -h); x.quadraticCurveTo(0, 0, w, 0); x.quadraticCurveTo(0, 0, 0, h); x.quadraticCurveTo(0, 0, -w, 0); x.fill(); x.restore();
  }
  return new CanvasTexture(c);
}

export default async function crearMedallon(vista, ini) {
  const quieto = vista.quieto;
  const S = (vista.px || 400) > 300 ? 1024 : 512;
  const aniso = vista.motor.renderer.capabilities.getMaxAnisotropy() >= 8 ? 8 : 1;
  if (!(ini.motivo === "numero" && numeroChino(ini.unidad))) await document.fonts?.load?.('700 60px Cinzel').catch(() => {});
  const modos = ini.motivo === "icono" && ini.icono ? ["icono", "numero"] : ["numero", ini.icono ? "icono" : "cifra"];
  const c0 = await acunar(S, { ...ini, modo: modos[0] });

  const escena = new Scene();
  const camara = new PerspectiveCamera(24, 1, 0.1, 20);
  camara.position.set(0, 0, 5.15);
  const luz = new DirectionalLight("#fff1d8", 1.5);
  luz.position.set(-2.4, 3.2, 3.4);
  const barrido = new PointLight("#ffe2a6", 0, 8, 1.6);
  escena.add(luz, barrido);

  const pieza = new Group();
  escena.add(pieza);
  const mOro = oro(), mViejo = oro({ color: "#c4822f", roughness: 0.36, envMapIntensity: 1 }), mCanal = new MeshStandardMaterial({ color: "#4a0310", roughness: 0.22, metalness: 0.6, envMapIntensity: 0.9 });
  const mColada = oro({ color: "#ffd473", roughness: 0.16, envMapIntensity: 1.35, emissive: "#5a2c00", emissiveIntensity: 0.35 });
  const z = 0.055;
  // cuerpo: canto rehundido entre los dos cordones
  pieza.add(new Mesh(torno([[0.93, z + 0.012], [0.972, z - 0.012], [0.952, 0], [0.972, -z + 0.012], [0.93, -z - 0.012]].reverse()), mViejo));

  const gCordon = cordon(0.953, 0.047, z + 0.012, 76), gAro = torno([[0.784, z - 0.02], [0.787, z + 0.018], [0.794, z + 0.024], [0.8, z + 0.018], [0.804, z - 0.04]].reverse());
  const gCanal = torno([[0.8, z - 0.034], [0.825, z - 0.05], [0.88, z - 0.05], [0.906, z - 0.034]].reverse());
  const gBorde = torno([[0.9, z - 0.045], [0.902, z + 0.012], [0.906, z + 0.019], [0.913, z + 0.019], [0.918, z + 0.01], [0.93, z]].reverse());
  const gColada = colada(RC, 0.029, 0.032, z - 0.045), gGota = new SphereGeometry(0.04, 20, 14), gInicio = new SphereGeometry(0.0305, 16, 10);
  const gCara = disco(c0);
  const caras = [0, 1].map((n) => {
    const g = new Group();
    g.rotation.y = n * Math.PI;
    const gota = new Mesh(gGota, mColada), rio = new Mesh(gColada, mColada), inicio = new Mesh(gInicio, mColada);
    inicio.position.set(0, RC, z - 0.045);
    const cara = new Mesh(gCara, matCara(c0, aniso));
    cara.position.z = z - 0.012;
    g.add(new Mesh(gAro, mViejo), new Mesh(gCanal, mCanal), new Mesh(gBorde, mViejo), rio, gota, inicio, cara);
    const soga = new Mesh(gCordon, mViejo);
    soga.rotation.y = g.rotation.y;
    pieza.add(g, soga);
    return { g, gota, rio, cara, inicio };
  });
  // el reverso nace compartiendo el anverso y se acuña aparte cuando ya se ve la pieza
  const tapa = new Mesh(new CircleGeometry(0.93, 64), mOro);
  tapa.rotation.y = Math.PI;
  tapa.position.z = -z + 0.02;
  tapa.visible = false;
  pieza.add(tapa);

  const brillo = new Sprite(new SpriteMaterial({ map: estrella(), blending: AdditiveBlending, depthTest: false, transparent: true, opacity: 0 }));
  brillo.position.set(-0.52, 0.56, 0.4);
  escena.add(brillo);

  const giro = { x: 0, v: 0 }, cab = { x: 0, v: 0 }, prog = { x: 0, v: 0 };
  let reversoListo = false, vuelta = 0, ix = 0, iy = 0, metaProg = 0, cogida = false, vx = 0, fiesta = -1, reverso = null, hecha = false;

  const colocar = () => {
    pieza.rotation.y = giro.x;
    pieza.rotation.x = cab.x;
    // solo se pinta la cara que mira a cámara
    const frente = Math.cos(giro.x) * Math.cos(cab.x);
    caras[0].g.visible = frente > -0.12;
    caras[1].g.visible = frente < 0.12 && reversoListo;
    tapa.visible = frente < 0.12 && !reversoListo;
    const p = Math.max(0, Math.min(1, prog.x)), lleno = p > 0.997;
    gColada.setDrawRange(0, Math.round(p * SEG) * gColada.userData.paso);
    const a = (Math.round(p * SEG) / SEG) * TAU;
    for (const c of caras) {
      c.rio.visible = c.inicio.visible = p > 0.002;
      c.gota.visible = p > 0.002 && !lleno;
      c.gota.position.set(Math.sin(a) * RC, Math.cos(a) * RC, z - 0.034);
    }
  };

  async function acunarReverso() {
    return (reverso ||= acunarCruz());
  }
  async function acunarCruz() {
    if (vista.muerta) return;
    const c1 = await acunar(S > 512 ? 768 : 512, { ...ini, modo: modos[1] });
    if (vista.muerta) return;
    const m = caras[1].cara, viejo = m.material;
    m.geometry = disco(c1);
    m.material = matCara(c1, aniso);
    for (const q of ["map", "normalMap", "aoMap"]) viejo[q].dispose();
    viejo.dispose();
    reversoListo = true;
    vista.repintar();
  }

  return {
    escena, camara,
    redim(w, h) { camara.fov = w >= h ? 24 : (Math.atan(Math.tan((12 * Math.PI) / 180) * (h / w)) * 360) / Math.PI; },
    actualizar(v, primera) {
      const antes = metaProg;
      metaProg = Math.max(0, Math.min(1, (v.progreso || 0) / 100));
      if (quieto) { prog.x = metaProg; hecha = true; colocar(); vista.repintar(); return; }
      if (primera) { giro.x = v.entrada === false ? 0 : -1.15; prog.x = v.entrada === false ? metaProg : 0; colocar(); }
      else if (metaProg >= 1 && antes < 1) { fiesta = 0; vuelta += 2; hecha = false; }
    },
    despues() { if (!quieto) setTimeout(acunarReverso, 900); },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.42; iy = Math.max(-1, Math.min(1, y)) * 0.34; },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") { cogida = true; vx = 0; ix = iy = 0; acunarReverso(); }
      else if (fase === "mueve") {
        const d = (dx / (ancho || 300)) * 3.6;
        giro.x += d;
        vx = vx * 0.6 + (d / (dt / 1000)) * 0.4;
        cab.x = Math.max(-0.5, Math.min(0.5, cab.x + (dy / (ancho || 300)) * 1.6));
      } else {
        cogida = false;
        if (dt > 90) vx = 0;
        giro.v = Math.max(-26, Math.min(26, vx));
        // al soltar sigue girando y se para de cara
        const cara = Math.abs(vuelta % 2);
        const final = giro.x + giro.v * 0.42;
        vuelta = Math.round((final / Math.PI - cara) / 2) * 2 + cara;
      }
    },
    tecla(k) {
      const d = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0;
      if (!d) return false;
      vuelta += d;
      acunarReverso();
      return true;
    },
    async pulsar() {
      if (!quieto) { vuelta += 1; acunarReverso(); return; }
      // con movimiento reducido cambia de cara sin girar
      await acunarReverso();
      vuelta += 1; giro.x = vuelta * Math.PI; colocar(); vista.repintar();
    },
    paso(dt) {
      if (quieto) { const s = !hecha; hecha = true; colocar(); return s; }
      let vivo = false;
      if (!cogida) {
        const lento = Math.abs(giro.x - vuelta * Math.PI) > 0.9;
        vivo = muelle(giro, vuelta * Math.PI + ix, dt, lento ? 15 : 46, lento ? 5.2 : 9.5) || vivo;
        vivo = muelle(cab, iy, dt, 60, 11) || vivo;
      } else vivo = true;
      vivo = muelle(prog, metaProg, dt, 16, 8.4) || vivo;
      if (fiesta >= 0) {
        fiesta += dt;
        const t = tramo(fiesta, 0.15, 1.5), d = tramo(fiesta, 1.15, 2.1);
        barrido.position.set(-2 + 4 * t, 1.3 - 1.6 * t, 1.3);
        barrido.intensity = Math.sin(t * Math.PI) * 26;
        const b = Math.sin(d * Math.PI);
        brillo.material.opacity = b;
        brillo.material.rotation = d * 0.9;
        brillo.scale.setScalar(0.2 + 0.72 * b);
        vivo = true;
        if (fiesta > 2.2) { fiesta = -1; barrido.intensity = 0; brillo.material.opacity = 0; }
      }
      colocar();
      return vivo;
    },
  };
}
