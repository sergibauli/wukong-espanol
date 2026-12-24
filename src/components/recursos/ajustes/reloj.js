// v34 · El reloj de autómatas (自鸣钟) de los Ajustes. Cada ajuste es una pieza: la esfera y el cielo son la hora del aviso; la campana, los
// efectos de sonido; el cilindro de púas, la música; el péndulo, la vibración, y el rollo de seda, el idioma de ayuda.
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry,
  Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Scene, Shape, SphereGeometry,
  TorusGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { respiro } from "../../tres/relieve.js";
import { fundir, rectangulo, tubo } from "../generador/formas.js";
import { CAMARA, CIELO, ESFERA, LATERAL, MARGEN, Y0, escala, minutos } from "./encuadre.js";
import { celosia, cielo, esfera, esmalte, rollo, sombra } from "./texturas.js";

const PI = Math.PI, TAU = PI * 2;
const mezcla = (a, b, t) => a + (b - a) * t;
export const ENSAYO = { dia: 2.3, golpes: [2.3, 2.66, 3.02], fin: 4.2 }; // segundos

/* ---------- tejado chino: faldones cóncavos, aleros que suben en las esquinas y canales de teja ---------- */
function tejado(a, b, H, alza, tejas) {
  const pos = [], ind = [], NU = tejas * 6, NV = 14, tope = 0.1;
  const punto = (cara, u, v, ribete) => {
    const r = 1 - v * (1 - tope), e = 1 + 0.1 * Math.abs(u) ** 6 * (1 - v) ** 3, l = cara % 2 ? b : a, f = cara % 2 ? a : b;
    const p = u * l * r * e, q = f * r * e, canal = ribete ? Math.sqrt(Math.abs(Math.cos((p / l) * tejas * PI * 0.5))) * 0.04 : 0;
    const y = H * v ** 1.55 + alza * Math.abs(u) ** 4 * (1 - v) ** 3 + canal;
    return cara === 0 ? [p, y, q] : cara === 1 ? [q, y, -p] : cara === 2 ? [-p, y, -q] : [-q, y, p];
  };
  for (let c = 0; c < 4; c++) {
    const o = pos.length / 3;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) pos.push(...punto(c, (i / NU) * 2 - 1, j / NV, true));
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const k = o + j * (NU + 1) + i; ind.push(k, k + 1, k + NU + 1, k + 1, k + NU + 2, k + NU + 1); }
  }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
  const linea = (c, us, v) => new CatmullRomCurve3(us.map((u, i) => new Vector3(...punto(c, u, Array.isArray(v) ? v[i] : v, false))));
  const n = 9, t = Array.from({ length: n }, (_, i) => i / (n - 1));
  return {
    geo: g,
    limas: [0, 1, 2, 3].map((c) => linea(c, t.map(() => 1), t)), // las cuatro aristas
    aleros: [0, 1, 2, 3].map((c) => linea(c, t.map((k) => k * 2 - 1), 0)),
  };
}

export default async function crearReloj(vista, ini) {
  const quieto = vista.quieto, grande = vista.canvas.clientWidth > 520;
  await Promise.all(['700 60px "Source Serif 4"', '800 60px "Plus Jakarta Sans"'].map((f) => document.fonts?.load?.(f).catch(() => {})));
  const escena = new Scene(), camara = new PerspectiveCamera(22, 1, 4, 40), todo = new Group();
  escena.environmentIntensity = 0.62; escena.add(todo);

  /* ---------- materiales ---------- */
  const std = (o) => new MeshStandardMaterial(o);
  const oro = std({ color: "#f2b64a", metalness: 0.92, roughness: 0.27, emissive: "#4a2a04", emissiveIntensity: 0.5 });
  const laca = std({ color: "#1b0709", roughness: 0.22, metalness: 0.05 });
  const coral = std({ color: "#b5122a", roughness: 0.26 });
  const teja = std({ color: "#0f7d7f", roughness: 0.18, metalness: 0.12, side: DoubleSide });
  const bronce = std({ color: "#c98f3c", metalness: 0.9, roughness: 0.34, emissive: "#3a1c04", emissiveIntensity: 0.4 });
  const acero = std({ color: "#dfe6ee", metalness: 0.95, roughness: 0.22 });
  const seda = std({ color: "#c4112c", roughness: 0.5, side: DoubleSide });
  const jade = std({ color: "#3f9a72", roughness: 0.24 });
  const hondo = std({ color: "#1a0a10", roughness: 0.9 });
  const azul = std({ color: "#142a66", roughness: 0.25, metalness: 0.45 });
  const mTabique = (w, h, s) => { const e = esmalte(w, h, grande ? 300 : 200, s); return std({ map: e.map, metalnessMap: e.orm, roughnessMap: e.orm, metalness: 1, roughness: 1, emissive: "#ffffff", emissiveMap: e.map, emissiveIntensity: 0.1 }); };

  const malla = (g, m, padre, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const caja = (w, h, d, m, padre, x, y, z, r = 0.025) => malla(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.1, d / 2.1, w / 2.1)), m, padre, x, y, z);
  const torno = (perfil, n = 32) => new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), n);
  const M = new Matrix4(), Q = new Quaternion(), S1 = new Vector3(), P1 = new Vector3();
  const serie = (geo, mat, lista, padre) => { // piezas repetidas: [x, y, z, escala?, giroZ?]
    const s = new InstancedMesh(geo, mat, lista.length);
    lista.forEach(([x, y, z, k = 1, g = 0], i) => s.setMatrixAt(i, M.compose(P1.set(x, y, z), Q.setFromAxisAngle(S1.set(0, 0, 1), g), S1.set(k, k, k))));
    s.castShadow = true; padre.add(s); return s;
  };
  const fijo = new Group(); todo.add(fijo); // lo que no se mueve: luego se funde por materiales

  /* ---------- zócalo de laca con filetes de oro ---------- */
  caja(6.3, 0.13, 2.36, oro, fijo, 0, 0.065, 0, 0.05);
  caja(6.12, 0.62, 2.14, laca, fijo, 0, 0.45, 0);
  caja(6.24, 0.05, 2.26, oro, fijo, 0, 0.16, 0);
  caja(6.36, 0.13, 2.34, laca, fijo, 0, 0.84, 0, 0.05);
  caja(6.42, 0.045, 2.4, oro, fijo, 0, 0.9, 0, 0.02);
  for (const l of [-1, 1]) { // cantoneras y nube calada a los lados del rollo
    caja(0.09, 0.62, 0.09, oro, fijo, l * 3.03, 0.45, 1.02);
    const n = new Shape(); n.moveTo(-0.34, 0); for (const [x, y, r] of [[-0.2, 0, 0.13], [0, 0.07, 0.17], [0.2, 0, 0.13]]) n.absarc(x, y, r, PI, 0, true); n.lineTo(0.34, -0.06); n.lineTo(-0.34, -0.06); n.closePath();
    malla(new ExtrudeGeometry(n, { depth: 0.03, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), oro, fijo, l * 2.57, 0.4, 1.07);
  }
  await respiro();

  /* ---------- torre central ---------- */
  const AN = 2.3, ALTO = 3.45, ZF = 0.76;
  const placa = rectangulo(-AN / 2, 0, AN, ALTO);
  const hueco = (f) => { const p = new Path(); f(p); placa.holes.push(p); return p; };
  const yE = ESFERA.y - Y0, yC = CIELO.y - Y0;
  hueco((p) => p.absarc(0, yE, ESFERA.r, 0, TAU));
  hueco((p) => { p.moveTo(-CIELO.r, yC); p.lineTo(CIELO.r, yC); p.absarc(0, yC, CIELO.r, 0, PI); });
  const PEN = { w: 0.62, y0: 0.1, y1: 0.82 };
  const arco = (p) => { p.moveTo(-PEN.w, PEN.y0); p.lineTo(PEN.w, PEN.y0); p.lineTo(PEN.w, PEN.y1); p.quadraticCurveTo(PEN.w * 0.7, PEN.y1 + 0.02, PEN.w * 0.45, PEN.y1 + 0.17); p.quadraticCurveTo(0, PEN.y1 + 0.28, -PEN.w * 0.45, PEN.y1 + 0.17); p.quadraticCurveTo(-PEN.w * 0.7, PEN.y1 + 0.02, -PEN.w, PEN.y1); p.closePath(); };
  hueco(arco);
  const gPlaca = new ExtrudeGeometry(placa, { depth: 0.09, bevelEnabled: false, curveSegments: 40 });
  { const p = gPlaca.attributes.position, uv = gPlaca.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + AN / 2) / AN, p.getY(i) / ALTO); }
  malla(gPlaca, mTabique(AN, ALTO, 1), todo, 0, Y0, ZF - 0.09);
  const mLado = mTabique(1.4, ALTO, 2);
  for (const l of [-1, 1]) { const p = malla(new PlaneGeometry(1.4, ALTO), mLado, todo, l * (AN / 2 - 0.02), Y0 + ALTO / 2, 0); p.rotation.y = (l * PI) / 2; }
  malla(new BoxGeometry(AN - 0.06, ALTO, 0.1), hondo, fijo, 0, Y0 + ALTO / 2, -0.66);
  malla(new BoxGeometry(AN - 0.06, 0.08, 1.3), hondo, fijo, 0, Y0 + 1.16, 0);
  for (const l of [-1, 1]) for (const z of [ZF, -0.7]) { // pilares con basa y capitel
    malla(new CylinderGeometry(0.095, 0.105, ALTO, 20), coral, fijo, l * (AN / 2 + 0.03), Y0 + ALTO / 2, z);
    for (const y of [0.07, ALTO - 0.1]) malla(torno([[0.1, -0.08], [0.15, -0.07], [0.16, 0], [0.13, 0.05], [0.1, 0.08]], 20), oro, fijo, l * (AN / 2 + 0.03), Y0 + y, z);
  }
  caja(AN + 0.36, 0.09, 1.8, oro, fijo, 0, Y0 + ALTO + 0.03, 0, 0.03);
  caja(AN + 0.2, 0.17, 1.66, azul, fijo, 0, Y0 + ALTO + 0.15, 0, 0.02);
  // ménsulas bajo el alero
  const mensulas = (medio, y, z, n, k) => Array.from({ length: n }, (_, i) => [mezcla(-medio, medio, i / (n - 1)), y, z, k]);
  const gMen = new BoxGeometry(0.1, 0.13, 0.16);
  serie(gMen, oro, [...mensulas(1.2, Y0 + ALTO + 0.16, 0.86, 9, 1)], todo);
  serie(gMen, coral, [...mensulas(1.05, Y0 + ALTO + 0.27, 0.93, 8, 0.9)], todo);
  await respiro();

  // marcos de oro y perlas
  malla(new TorusGeometry(ESFERA.r + 0.025, 0.065, 16, 72), oro, fijo, 0, ESFERA.y, ZF + 0.02);
  serie(new SphereGeometry(0.026, 10, 8), acero, Array.from({ length: 48 }, (_, i) => [Math.cos((i / 48) * TAU) * (ESFERA.r + 0.125), ESFERA.y + Math.sin((i / 48) * TAU) * (ESFERA.r + 0.125), ZF + 0.015]), todo);
  malla(new TorusGeometry(CIELO.r + 0.01, 0.045, 12, 40, PI), oro, fijo, 0, CIELO.y, ZF + 0.02);
  { const n = new Shape(); n.moveTo(-0.56, -0.05); for (const [x, y, r] of [[-0.42, 0.01, 0.12], [-0.2, 0.03, 0.13], [0.02, 0.0, 0.11], [0.22, 0.04, 0.13], [0.43, 0.01, 0.12]]) n.absarc(x, y, r, PI * 0.95, PI * 0.05, true); n.lineTo(0.56, -0.05); n.closePath();
    malla(new ExtrudeGeometry(n, { depth: 0.04, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 2, curveSegments: 14 }), oro, fijo, 0, CIELO.y - 0.075, ZF); }
  { const f = new Shape(); const e = 0.055; f.moveTo(-PEN.w - e, PEN.y0 - e); f.lineTo(PEN.w + e, PEN.y0 - e); f.lineTo(PEN.w + e, PEN.y1 + 0.03); f.quadraticCurveTo(PEN.w * 0.72, PEN.y1 + 0.07, PEN.w * 0.5, PEN.y1 + 0.22); f.quadraticCurveTo(0, PEN.y1 + 0.35, -PEN.w * 0.5, PEN.y1 + 0.22); f.quadraticCurveTo(-PEN.w * 0.72, PEN.y1 + 0.07, -PEN.w - e, PEN.y1 + 0.03); f.closePath();
    const h = new Path(); arco(h); f.holes.push(h); malla(new ExtrudeGeometry(f, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 16 }), oro, fijo, 0, Y0, ZF - 0.01); }

  // esfera, cielo y agujas
  const tEsfera = esfera(grande ? 768 : 512), mEsfera = std({ map: tEsfera, roughness: 0.38, envMapIntensity: 0.5, emissive: "#ffcf88", emissiveMap: tEsfera, emissiveIntensity: 0 });
  malla(new CircleGeometry(ESFERA.r + 0.01, 64), mEsfera, todo, 0, ESFERA.y, ZF - 0.05).castShadow = false;
  const tCielo = cielo(), mCielo = std({ map: tCielo, roughness: 0.5, emissive: "#ffffff", emissiveMap: tCielo, emissiveIntensity: 0.55 });
  const disco = malla(new CircleGeometry(CIELO.r + 0.03, 48), mCielo, todo, 0, CIELO.y, ZF - 0.075); disco.castShadow = false;
  const aguja = (largo, ancho, cola) => {
    const f = new Shape(); f.moveTo(-ancho * 0.35, -cola); f.lineTo(ancho * 0.35, -cola); f.lineTo(ancho * 0.3, largo * 0.5); f.quadraticCurveTo(ancho * 1.5, largo * 0.66, ancho * 0.25, largo * 0.8); f.lineTo(0, largo); f.lineTo(-ancho * 0.25, largo * 0.8); f.quadraticCurveTo(-ancho * 1.5, largo * 0.66, -ancho * 0.3, largo * 0.5); f.closePath();
    return new ExtrudeGeometry(f, { depth: 0.014, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
  };
  const mAguja = std({ color: "#b30f28", roughness: 0.25, metalness: 0.35 }), mAguja2 = std({ color: "#101d47", roughness: 0.25, metalness: 0.5 });
  const horaria = malla(aguja(0.46, 0.075, 0.1), mAguja, todo, 0, ESFERA.y, ZF - 0.015), minutera = malla(aguja(0.64, 0.05, 0.14), mAguja2, todo, 0, ESFERA.y, ZF + 0.025);
  malla(new SphereGeometry(0.055, 20, 14), oro, todo, 0, ESFERA.y, ZF + 0.05);

  // péndulo, con dos ruedas del tren detrás
  const rueda = (r, n) => { const f = new Shape(); for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, k = i % 4 < 2 ? r : r * 0.88; f.lineTo(Math.cos(a) * k, Math.sin(a) * k); } for (let i = 0; i < 5; i++) { const h = new Path(), a = (i / 5) * TAU; h.absarc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.19, 0, TAU); f.holes.push(h); } return new ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: false, curveSegments: 10 }); };
  const ruedas = [malla(rueda(0.36, 24), bronce, todo, -0.34, Y0 + 0.62, 0.18), malla(rueda(0.24, 16), bronce, todo, 0.23, Y0 + 0.44, 0.18)];
  const mFondoP = std({ color: "#2a0c10", roughness: 0.8, emissive: "#c2481a", emissiveIntensity: 0 });
  malla(new PlaneGeometry(1.5, 1.2), mFondoP, todo, 0, Y0 + 0.56, 0.1).castShadow = false;
  const pendulo = new Group(); pendulo.position.set(0, Y0 + 1.12, 0.5); todo.add(pendulo);
  malla(new CylinderGeometry(0.016, 0.016, 0.8, 8), oro, pendulo, 0, -0.38, 0);
  const lenteja = malla(torno([[0, 0.05], [0.09, 0.05], [0.13, 0.035], [0.185, 0.03], [0.2, 0], [0.185, -0.03], [0, -0.03]], 40), oro, pendulo, 0, -0.76, 0); lenteja.rotation.x = PI / 2;
  malla(new SphereGeometry(0.08, 20, 12), coral, pendulo, 0, -0.76, 0.035);
  await respiro();

  /* ---------- tejados ---------- */
  function cubierta(x, y, a, b, H, alza, tejas, remate) {
    const t = tejado(a, b, H, alza, tejas), g = new Group(); g.position.set(x, y, 0); todo.add(g);
    malla(t.geo, teja, g);
    for (const c of t.limas) malla(tubo(c, 18, 8, (k) => 0.036 + 0.02 * (1 - k)), oro, g);
    for (const c of t.aleros) malla(tubo(c, 30, 6, () => 0.03), oro, g);
    for (const c of t.limas) { const p = c.getPoint(0); malla(new SphereGeometry(0.06, 14, 10), oro, g, p.x, p.y + 0.03, p.z); const q = c.getPoint(0.16); malla(new SphereGeometry(0.04, 12, 8), oro, g, q.x, q.y + 0.06, q.z); }
    malla(torno([[0, 0], [0.2, 0], [0.22, 0.05], [0.13, 0.1], [0.1, 0.16], [0.17, 0.21], [0.17, 0.25], [0.07, 0.3], [0.05, 0.34], [0, 0.34]].map(([r, h]) => [r * remate, h * remate]), 28), oro, g, 0, H - 0.03, 0);
    malla(new BoxGeometry(a * 1.8, 0.05, b * 1.8), hondo, g, 0, 0, 0);
    fundir(g); return g;
  }
  const yT = Y0 + ALTO + 0.3;
  cubierta(0, yT, 1.68, 1.22, 0.98, 0.26, 17, 1.05);
  const mPerla = std({ color: "#c8102e", roughness: 0.12, emissive: "#ff3a1c", emissiveIntensity: 0 });
  const perla = malla(new SphereGeometry(0.15, 28, 20), mPerla, todo, 0, yT + 1.42, 0);
  malla(new TorusGeometry(0.155, 0.018, 8, 32), oro, todo, 0, yT + 1.42, 0).rotation.x = PI / 2;

  /* ---------- templetes ---------- */
  const tCel = celosia(), templete = (x) => {
    const mFondo = std({ map: tCel, roughness: 0.7, emissive: "#ffffff", emissiveMap: tCel, emissiveIntensity: 0 });
    caja(1.62, 0.09, 1.5, oro, fijo, x, Y0 + 0.045, 0); caja(1.5, 0.07, 1.4, laca, fijo, x, Y0 + 0.11, 0);
    malla(new PlaneGeometry(1.24, 1.5), mFondo, todo, x, Y0 + 0.88, -0.5).castShadow = false;
    for (const l of [-1, 1]) for (const z of [0.58, -0.55]) {
      malla(new CylinderGeometry(0.055, 0.06, 1.5, 16), coral, fijo, x + l * 0.65, Y0 + 0.88, z);
      for (const y of [0.18, 1.55]) malla(torno([[0.06, -0.05], [0.09, -0.04], [0.095, 0], [0.07, 0.05]], 16), oro, fijo, x + l * 0.65, Y0 + y, z);
    }
    caja(1.56, 0.14, 1.42, azul, fijo, x, Y0 + 1.68, 0, 0.02); caja(1.64, 0.045, 1.5, oro, fijo, x, Y0 + 1.77, 0, 0.02); caja(1.6, 0.035, 1.46, oro, fijo, x, Y0 + 1.6, 0, 0.015);
    for (const l of [-1, 1]) { // canecillos de nube en las esquinas del vano
      const n = new Shape(), k = -l; n.moveTo(0, 0); n.lineTo(k * 0.3, 0); n.quadraticCurveTo(k * 0.24, -0.08, k * 0.15, -0.07); n.quadraticCurveTo(k * 0.12, -0.17, k * 0.05, -0.17); n.quadraticCurveTo(k * 0.05, -0.26, 0, -0.28); n.closePath();
      malla(new ExtrudeGeometry(n, { depth: 0.03, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }), oro, fijo, x + l * 0.6, Y0 + 1.58, 0.57);
    }
    serie(gMen, oro, mensulas(0.7, Y0 + 1.72, 0.74, 7, 0.75).map((p) => [p[0] + x, ...p.slice(1)]), todo);
    cubierta(x, Y0 + 1.84, 1.03, 0.94, 0.62, 0.2, 12, 0.72);
    malla(new SphereGeometry(0.085, 20, 14), jade, fijo, x, Y0 + 2.77, 0);
    const luz = new PointLight("#ffab55", 0, 2.6, 1.6); luz.position.set(x, Y0 + 1.05, 0.35); todo.add(luz);
    return { mFondo, luz };
  };
  const tI = templete(-LATERAL), tD = templete(LATERAL);
  await respiro();

  // izquierda: campana, martillo y funda de seda
  const campana = new Group(); campana.position.set(-LATERAL, Y0 + 1.5, 0.05); todo.add(campana);
  malla(torno([[0.02, -0.12], [0.16, -0.13], [0.25, -0.19], [0.28, -0.28], [0.285, -0.4], [0.29, -0.41], [0.29, -0.44], [0.288, -0.46], [0.3, -0.62], [0.31, -0.64], [0.31, -0.67], [0.31, -0.69], [0.345, -0.82], [0.39, -0.88], [0.375, -0.9], [0.33, -0.88], [0.27, -0.6]], 48), bronce, campana);
  malla(new TorusGeometry(0.08, 0.026, 10, 24), bronce, campana, 0, -0.06, 0);
  serie(new SphereGeometry(0.024, 10, 8), oro, [0.3, 0.36].flatMap((y) => Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * TAU) * 0.285, -y, Math.sin((i / 14) * TAU) * 0.285])), campana);
  serie(new SphereGeometry(0.05, 14, 10), oro, [[0, -0.76, 0.32], [0.3, -0.76, 0.12], [-0.3, -0.76, 0.12]], campana);
  const martillo = new Group(); martillo.position.set(-LATERAL + 0.45, Y0 + 0.16, 0.5); todo.add(martillo);
  malla(new CylinderGeometry(0.02, 0.026, 0.52, 10), oro, martillo, 0, 0.26, 0); malla(new SphereGeometry(0.05, 14, 10), oro, martillo, 0, 0, 0);
  const cabeza = malla(new CapsuleGeometry(0.068, 0.12, 6, 18), coral, martillo, 0, 0.54, 0); cabeza.rotation.z = PI / 2;
  const funda = new Group(); funda.position.set(-LATERAL, Y0 + 1.48, 0.05); todo.add(funda);
  { const g = torno([[0.03, 0], [0.16, -0.03], [0.29, -0.1], [0.34, -0.2], [0.37, -0.45], [0.42, -0.75], [0.47, -0.98]], 90), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), k = 1 + 0.085 * Math.sin(a * 11 + y * 1.5) * Math.min(1, -y * 1.6); p.setXYZ(i, x * k, y + 0.02 * Math.sin(a * 11) * -y, z * k); }
    g.computeVertexNormals(); malla(g, seda, funda); }
  const lazo = new Group(); lazo.position.set(-LATERAL, Y0 + 1.43, 0.33); todo.add(lazo);
  for (const l of [-1, 1]) { const m = malla(new TorusGeometry(0.075, 0.024, 8, 20), oro, lazo, l * 0.08, 0.015, 0.03); m.rotation.z = l * 0.4; m.scale.y = 0.7; const c = malla(new CylinderGeometry(0.014, 0.03, 0.24, 8), oro, lazo, l * 0.045, -0.14, 0.05); c.rotation.z = l * 0.22; }
  malla(new SphereGeometry(0.045, 12, 8), oro, lazo, 0, 0.01, 0.05);
  const mOnda = () => new MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const ondas = [0, 1, 2].map(() => { const o = new Mesh(new TorusGeometry(0.5, 0.012, 6, 64), mOnda()); o.position.set(-LATERAL, Y0 + 0.85, 0.75); o.visible = false; todo.add(o); return o; });

  // derecha: cilindro de púas, peine de acero y cinco campanillas
  const cilindro = new Group(); cilindro.position.set(LATERAL, Y0 + 0.66, 0.02); todo.add(cilindro);
  { const c = malla(new CylinderGeometry(0.3, 0.3, 0.96, 48), bronce, cilindro); c.rotation.z = PI / 2;
    for (const l of [-1, 1]) { const f = new Shape(); for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r = i % 4 < 2 ? 0.37 : 0.33; f.lineTo(Math.cos(a) * r, Math.sin(a) * r); } const m = malla(new ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), oro, cilindro, l * 0.5 - 0.025, 0, 0); m.rotation.y = PI / 2; }
    let s = 11; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647), pu = []; for (let i = 0; i < 130; i++) { const a = az() * TAU; pu.push([-0.42 + 0.06 * Math.floor(az() * 15), Math.cos(a) * 0.315, Math.sin(a) * 0.315]); }
    serie(new SphereGeometry(0.021, 8, 6), acero, pu, cilindro); }
  for (const l of [-1, 1]) caja(0.06, 0.6, 0.2, oro, fijo, LATERAL + l * 0.575, Y0 + 0.44, 0.02);
  caja(0.96, 0.07, 0.16, oro, fijo, LATERAL, Y0 + 0.27, 0.52);
  const dientes = Array.from({ length: 15 }, (_, i) => { const d = malla(new BoxGeometry(0.044, 0.018, 0.3), acero, todo, LATERAL - 0.42 + 0.06 * i, Y0 + 0.36, 0.44); d.rotation.x = 0.5; return d; });
  const gCam = torno([[0.01, 0], [0.05, -0.01], [0.065, -0.06], [0.07, -0.13], [0.095, -0.17], [0.08, -0.17], [0.05, -0.1]], 24);
  const campanillas = Array.from({ length: 5 }, (_, i) => { const g = new Group(); g.position.set(LATERAL - 0.4 + 0.2 * i, Y0 + 1.57, 0.36); g.scale.setScalar(1.12 - i * 0.09); todo.add(g); malla(new CylinderGeometry(0.008, 0.008, 0.1, 6), oro, g, 0, -0.05, 0); malla(gCam, bronce, g, 0, -0.09, 0); return g; });

  /* ---------- el rollo del idioma ---------- */
  const tRollo = rollo(), ANCHO = 4.1, ALR = 0.735, mPapel = std({ map: tRollo, roughness: 0.72, emissive: "#ffffff", emissiveMap: tRollo, emissiveIntensity: 0.05 });
  const papel = malla(new PlaneGeometry(1, ALR), mPapel, todo, 0, 0.47, 1.17);
  const varas = [-1, 1].map(() => { const g = new Group(); g.position.set(0, 0.47, 1.2); todo.add(g); const tela = malla(new CylinderGeometry(1, 1, ALR, 24), seda, g); malla(new CylinderGeometry(0.045, 0.045, 0.9, 16), laca, g); for (const l of [-1, 1]) malla(torno([[0, 0.1], [0.05, 0.09], [0.075, 0.04], [0.07, 0], [0, 0]], 20), oro, g, 0, l > 0 ? 0.42 : -0.42, 0).rotation.x = l > 0 ? 0 : PI; g.userData.tela = tela; return g; });
  fundir(fijo);

  /* ---------- luz y sombra de contacto ---------- */
  const suelo = new Mesh(new PlaneGeometry(7.3, 3.7), new MeshBasicMaterial({ map: sombra(), transparent: true, depthWrite: false })); suelo.rotation.x = -PI / 2; suelo.position.y = 0.002; escena.add(suelo);
  const luz = new DirectionalLight("#ffe6bf", 2.5), filo = new DirectionalLight("#ffb074", 0.9), frente = new DirectionalLight("#ffe9d0", 0.55);
  luz.position.set(-5, 9, 8.5); luz.target.position.set(0, 2.6, 0); luz.castShadow = true; luz.shadow.mapSize.set(grande ? 2048 : 1024, grande ? 2048 : 1024); luz.shadow.radius = 5; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.025;
  Object.assign(luz.shadow.camera, { left: -4.4, right: 4.4, top: 4.8, bottom: -4.4, near: 2, far: 24 });
  filo.position.set(6, 5, -5); frente.position.set(3, 1.5, 9); escena.add(luz, luz.target, filo, frente);
  const DIA = new Color("#ffe6bf"), NOCHE = new Color("#9db4ff");

  /* ---------- estado ---------- */
  let v = ini, reloj = 0, ensayo = -1, tGesto = 0, escrito = null, medio = 0;
  const e = (x) => ({ x, v: 0 }), hora = e(0), son = e(0), mus = e(0), vib = e(0), avi = e(0), abre = e(1), tiembla = e(0), mz = e(0), gx = e(0), gy = e(0), zx = e(0), zy = e(0), golpe = e(0), bal = e(0);
  const SITIOS = { hora: [0, ESFERA.y, 0.05], campana: [-LATERAL, Y0 + 1, 0.06], musica: [LATERAL, Y0 + 1, 0.06], pendulo: [0, Y0 + 0.7, 0.05], rollo: [0, 0.6, 0.04] };
  let foco = null, hasta = 0, ix = 0, iy = 0, giroC = 0, faseP = 0, hechos = 0, cambiarRollo = null;
  const ondaT = [9, 9, 9];

  // Hora: el camino más corto en minutos, para que las agujas recorran la diferencia de verdad
  const metaHora = () => { const m = minutos(v.hora); let d = m - (((hora.x % 1440) + 1440) % 1440); if (d > 720) d -= 1440; if (d < -720) d += 1440; return hora.x + d; };
  let meta = 0;

  function colocar() {
    const t = ensayo, vuelta = t >= 0 ? 1440 * suave(tramo(t, 0.1, ENSAYO.dia)) : 0, h = hora.x + vuelta;
    horaria.rotation.z = -(h / 720) * TAU;
    minutera.rotation.z = -((hora.x + vuelta / 4) / 60) * TAU; // en el ensayo, a un cuarto: a su paso real parpadearía
    disco.rotation.z = -((h / 60 - 12) / 24) * TAU;
    const sol = suave(tramo(Math.cos(((h / 60 - 12.5) / 24) * TAU), -0.45, 0.4));
    luz.color.lerpColors(NOCHE, DIA, sol); luz.intensity = mezcla(1.25, 2.7, sol); frente.intensity = mezcla(0.42, 0.6, sol); escena.environmentIntensity = mezcla(0.4, 0.66, sol);
    const a = Math.max(0, avi.x), s = Math.max(0, son.x), m = Math.max(0, mus.x), p = Math.max(0, vib.x), fulgor = Math.max(0, golpe.x);
    mEsfera.emissiveIntensity = a * (0.3 + fulgor * 0.25); mEsfera.color.setScalar(mezcla(0.4, 0.78, a)); mCielo.emissiveIntensity = mezcla(0.12, 0.62, a); mCielo.color.setScalar(mezcla(0.42, 0.9, a));
    mPerla.emissiveIntensity = a * (0.5 + fulgor * 1.4); mPerla.color.set(a > 0.5 ? "#e0122e" : "#5a1420"); perla.scale.setScalar(1 + fulgor * 0.12);
    for (const [t, k] of [[tI, s], [tD, m]]) { t.mFondo.emissiveIntensity = k * 0.8; t.mFondo.color.setScalar(mezcla(0.16, 0.7, k)); } tI.luz.intensity = s * 3; tD.luz.intensity = m * 3; mFondoP.emissiveIntensity = p * 0.3; ruedas[0].rotation.z = faseP * 0.12; ruedas[1].rotation.z = -faseP * 0.18;
    // la funda se recoge hacia el gancho o cae sobre la campana
    const c = Math.min(1.05, 1 - s); funda.scale.set(mezcla(0.62, 1, Math.min(1, c * 1.6)), Math.max(0.1, c), mezcla(0.62, 1, Math.min(1, c * 1.6)));
    campana.rotation.z = bal.x * 0.16; campana.rotation.x = bal.x * 0.05; funda.rotation.z = lazo.rotation.z = bal.x * 0.08;
    martillo.rotation.z = -0.3 + golpe.x * 0.42 - (1 - s) * 0.25;
    cilindro.rotation.x = giroC; dientes.forEach((d, i) => { d.rotation.x = 0.5 + m * 0.09 * Math.max(0, Math.sin(giroC * 9 + i * 2.4)); });
    campanillas.forEach((g, i) => { g.rotation.z = m * 0.2 * Math.sin(giroC * 5 + i * 1.3); });
    pendulo.rotation.z = Math.sin(faseP) * 0.4 * p;
    todo.position.x = tiembla.x * Math.sin(reloj * 88) * 0.035; todo.rotation.z = tiembla.x * Math.sin(reloj * 71) * 0.006;
    // rollo
    const w = Math.max(0.02, Math.min(1.02, abre.x)); papel.scale.x = ANCHO * w; tRollo.repeat.x = w; tRollo.offset.x = (1 - w) / 2;
    varas.forEach((g, i) => { const l = i ? 1 : -1, r = 0.07 + 0.055 * (1 - Math.min(1, w)); g.position.x = l * ((ANCHO * w) / 2 + r * 0.6); g.userData.tela.scale.set(r, 1, r); g.rotation.y = -l * w * 16; });
    ondas.forEach((o, i) => { const q = ondaT[i]; o.visible = q < 1; if (o.visible) { o.scale.setScalar(0.8 + q * 2.1); o.material.opacity = (1 - q) ** 1.6 * 0.75; } });
    // cámara: paralaje con el puntero y un paso adelante hacia la pieza que cambia
    const giro = CAMARA.giro + gx.x * 0.2, alza = CAMARA.alza + gy.x * -0.07, cx = zx.x, cy = CAMARA.y + zy.x;
    camara.position.set(cx + Math.sin(giro) * Math.cos(alza) * CAMARA.lejos, cy + Math.sin(alza) * CAMARA.lejos, Math.cos(giro) * Math.cos(alza) * CAMARA.lejos); camara.lookAt(cx, cy, 0);
    camara.zoom = 1 + mz.x; camara.updateProjectionMatrix();
  }
  const mirar = (n, s = 1.5) => { if (!SITIOS[n]) return; foco = SITIOS[n]; hasta = reloj + s; };
  function escribir() { const k = v.idioma.nombre + v.idioma.es; if (k !== escrito) { escrito = k; tRollo.userData.pintar(v.idioma); } }
  function plantar() { hora.x = meta = minutos(v.hora); son.x = +v.sonido; mus.x = +v.musica; vib.x = +v.vibra; avi.x = +v.aviso; abre.x = 1; escribir(); }
  const tanido = (f = 1) => { golpe.v += 13 * f; bal.v += 9 * f; ondaT[hechos++ % 3] = 0; };

  // En reposo basta con 30 imágenes por segundo: el motor no se queda pidiendo fotogramas
  let siguiente = 0, antes = 0;
  const luego = () => { clearTimeout(siguiente); siguiente = setTimeout(() => !vista.muerta && vista.repintar(), 33); };

  return {
    escena, camara,
    redim(w, h) { const s = escala(w / MARGEN, h / MARGEN); camara.fov = (2 * Math.atan(h / s / 2 / CAMARA.lejos) * 180) / PI; if (vista.lista) colocar(); },
    actualizar(n, primera) {
      const a = v; v = n;
      if (primera || quieto) { plantar(); colocar(); vista.repintar(); return; }
      if (n.hora !== a.hora) { meta = metaHora(); mirar("hora"); }
      if (n.aviso !== a.aviso) { mirar("hora"); if (n.aviso) golpe.v += 9; }
      if (n.sonido !== a.sonido) { mirar("campana"); if (n.sonido) setTimeout(() => { if (!vista.muerta && v.sonido) { tanido(); vista.repintar(); } }, 420); else bal.v += 4; }
      if (n.musica !== a.musica) mirar("musica");
      if (n.vibra !== a.vibra) { mirar("pendulo"); if (n.vibra) { tiembla.x = 1; faseP = 0; } }
      if (n.idioma.nombre !== a.idioma.nombre) { mirar("rollo", 1.7); cambiarRollo = true; }
      if (n.prueba !== a.prueba) { ensayo = 0; medio = 0; foco = null; cambiarRollo = true; }
      vista.repintar();
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)); iy = Math.max(-1, Math.min(1, y)); },
    paso() {
      if (quieto) { colocar(); return false; }
      const ya = performance.now(), dt = antes ? Math.min(0.1, (ya - antes) / 1000) : 1 / 60; antes = ya; reloj += dt;
      let vivo = false; const mu = (s, m, k, c) => { vivo = muelle(s, m, dt, k, c) || vivo; };
      if (ensayo >= 0) {
        vivo = true; ensayo += dt;
        while (medio < 3 && ensayo >= ENSAYO.golpes[medio]) { medio++; if (v.sonido) tanido(); else golpe.v += 6; if (medio === 3 && v.vibra) tiembla.x = 1; }
        if (ensayo >= ENSAYO.fin) ensayo = -1;
      }
      const dif = Math.abs(meta - hora.x); mu(hora, meta, dif > 200 ? 16 : 34, dif > 200 ? 8 : 11.7);
      mu(son, +v.sonido, 60, 11); mu(mus, +v.musica, 40, 12); mu(vib, +v.vibra, 30, 10); mu(avi, +v.aviso, 50, 13);
      mu(golpe, 0, 150, 13); mu(bal, 0, 60, 2.6); mu(tiembla, 0, 26, 9.5);
      const cerrado = cambiarRollo && !(ensayo > 0 && ensayo < 1.7 && abre.x < 0.1);
      mu(abre, cambiarRollo ? 0.02 : 1, cambiarRollo ? 170 : 44, cambiarRollo ? 25 : 11.5);
      if (cambiarRollo) vivo = true;
      if (cerrado && abre.x < 0.06) { cambiarRollo = null; escribir(); }
      const f = reloj < hasta ? foco : null; mu(mz, f ? f[2] : 0, 40, 12); mu(zx, f ? f[0] * f[2] * 1.15 : 0, 40, 12); mu(zy, f ? (f[1] - CAMARA.y) * f[2] * 1.15 : 0, 40, 12); if (f) vivo = true;
      mu(gx, ix, 40, 11); mu(gy, iy, 40, 11);
      for (let i = 0; i < 3; i++) if (ondaT[i] < 1) { ondaT[i] += dt / 0.9; vivo = true; }
      giroC += dt * mus.x * (ensayo >= 0 ? 2.6 : 0.7); faseP += dt * 4.6 * Math.min(1, Math.max(0, vib.x) * 1.5);
      colocar();
      if (!vivo) { if (v.musica || v.vibra) luego(); else antes = 0; }
      return vivo;
    },
    fuera() { clearTimeout(siguiente); [tEsfera, tCielo, tCel, tRollo].forEach((t) => t.dispose()); },
  };
}
