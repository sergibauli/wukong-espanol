// v34 · 锦囊: bolsa de brocado con cordón trenzado, nudo chino, cuentas de jade y borlas. Dentro, una tablilla de bambú por consejo.
// La tela se vuelve a coser en cada fotograma en que se mueve; los cordones son cadenas con peso que chocan con la bolsa y la peana.
import {
  CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, RepeatWrapping, Scene, ShadowMaterial, SphereGeometry, SRGBColorSpace, Vector2, Vector3, BufferGeometry, BufferAttribute,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro } from "../../tres/relieve.js";
import { pintarCaligrafia } from "../../tres/trazos.js";
import { Barrido, cuerda } from "../generador/formas.js";

const TAU = Math.PI * 2, SUELO = -1.15, KAI = '"STKaiti", "KaiTi", "Kaiti SC", "Noto Serif SC", serif';
const mezcla = (a, b, t) => a + (b - a) * t;

/* ---------- dibujo del brocado ---------- */
// Nube ruyi de hilo de oro: dos volutas, un lomo y colas que se enlazan con la vecina
function nube(x, cx, cy, s, l = 1) {
  x.save();
  x.translate(cx, cy); x.scale(s * l, s);
  const voluta = (m) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, a = -0.5 + q * 9.2, r = 0.3 * (1 - q * 0.9); x.lineTo(m * (0.3 - Math.cos(a) * r), 0.02 - Math.sin(a) * r); } x.stroke(); };
  x.lineWidth = 0.075; x.lineCap = x.lineJoin = "round";
  voluta(1); voluta(-1);
  x.beginPath(); x.moveTo(-0.3, -0.2); x.bezierCurveTo(-0.36, -0.56, 0.36, -0.56, 0.3, -0.2); x.stroke();
  x.beginPath(); x.moveTo(-0.2, -0.22); x.bezierCurveTo(-0.2, -0.42, 0.2, -0.42, 0.2, -0.22); x.stroke();
  x.beginPath(); x.moveTo(-0.14, 0.3); x.bezierCurveTo(0.1, 0.52, 0.55, 0.42, 1.02, 0.2); x.stroke();
  x.beginPath(); x.moveTo(0.1, 0.3); x.bezierCurveTo(0.3, 0.36, 0.6, 0.3, 0.8, 0.14); x.stroke();
  x.beginPath(); x.moveTo(-0.52, 0.22); x.bezierCurveTo(-0.7, 0.34, -0.85, 0.3, -0.98, 0.16); x.stroke();
  x.beginPath(); x.arc(0, 0.12, 0.06, 0, TAU); x.fill();
  x.restore();
}
function brocado(S) {
  const c = lienzo(S), x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, S, S);
  x.strokeStyle = x.fillStyle = "#fff";
  for (const [a, b, l] of [[0.25, 0.27, 1], [0.75, 0.77, -1]]) for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) nube(x, (a + dx) * S, (b + dy) * S, S * 0.225, l);
  // flor menuda entre nubes
  for (const [a, b] of [[0.75, 0.24], [0.25, 0.75]]) for (let i = 0; i < 6; i++) { const q = (i * TAU) / 6; x.beginPath(); x.ellipse(a * S + Math.cos(q) * S * 0.028, b * S + Math.sin(q) * S * 0.028, S * 0.019, S * 0.011, q, 0, TAU); x.fill(); }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  return t;
}
// Medallón bordado con el carácter de la prueba: R = oro, G = campo del medallón
function pintarMedallon(x, S, sello) {
  x.globalCompositeOperation = "source-over";
  x.fillStyle = "#000"; x.fillRect(0, 0, S, S);
  const m = S / 2, aro = (r, g, c) => { x.lineWidth = g; x.strokeStyle = c; x.beginPath(); x.arc(m, m, r, 0, TAU); x.stroke(); };
  x.fillStyle = "#0f0"; x.beginPath(); x.arc(m, m, S * 0.47, 0, TAU); x.fill();
  aro(S * 0.45, S * 0.022, "#ff0"); aro(S * 0.405, S * 0.008, "#ff0");
  x.fillStyle = "#ff0";
  for (let i = 0; i < 40; i++) { const a = (i * TAU) / 40; x.beginPath(); x.arc(m + Math.cos(a) * S * 0.428, m + Math.sin(a) * S * 0.428, S * 0.0075, 0, TAU); x.fill(); }
  x.font = `700 ${S * 0.52}px ${KAI}`; x.textAlign = "center"; x.textBaseline = "alphabetic";
  const q = x.measureText(sello), al = q.actualBoundingBoxAscent - q.actualBoundingBoxDescent;
  x.fillText(sello, m, m + al / 2);
  x.lineWidth = S * 0.012; x.strokeStyle = "#ff0"; x.lineJoin = "round"; x.strokeText(sello, m, m + al / 2);
}

function seda(dib, med) {
  const u = { uDib: { value: dib }, uMed: { value: med }, uSeda: { value: new Color("#a3122a") }, uForro: { value: new Color("#c8962e") } };
  const m = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.42, metalness: 0, envMapIntensity: 0.95 });
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vTela;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTela = uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec2 vTela; uniform sampler2D uDib, uMed; uniform vec3 uSeda, uForro;
      // x: oro, y: altura del tejido, z: campo del medallón
      vec3 tejido(vec2 p) {
        vec2 q = vec2((p.x - .5) * 5.35, (p.y - .375) * 3.0) / 1.02 + .5;
        vec4 me = (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) ? texture2D(uMed, q) : vec4(0.);
        float o = max(texture2D(uDib, p * vec2(5., 2.8)).r * (1. - me.g), me.r);
        float hilo = .5 + .5 * sin((p.x * 5.35 + p.y * 3.) * 420.), trama = .5 + .5 * sin(p.y * 3. * 520.);
        return vec3(o, o * (.75 + .25 * hilo) + (1. - o) * .12 * trama, me.g);
      }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 te = tejido(vTela); float oro = smoothstep(.25, .7, te.x) * (gl_FrontFacing ? 1. : 0.);
      vec3 fondo = gl_FrontFacing ? uSeda * mix(1., .52, te.z) : uForro * .62;
      diffuseColor.rgb = mix(fondo, vec3(1., .70, .27), oro);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .33, oro);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = oro * .92;")
      .replace("#include <normal_fragment_maps>", `{
        vec2 dx = dFdx(vTela), dy = dFdy(vTela); float h = tejido(vTela).y; vec2 dH = vec2(tejido(vTela + dx).y - h, tejido(vTela + dy).y - h) * .011;
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
        normal = normalize(abs(det) * normal - sign(det) * (dH.x * r1 + dH.y * r2));
      }`)
      // el raso devuelve la luz en los bordes de cada pliegue
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float filo = 1. - saturate(dot(normalize(vViewPosition), normal));
      totalEmissiveRadiance += uSeda * (.05 + .55 * pow(filo, 2.4)) * (1. - oro) * (gl_FrontFacing ? 1. : .2);`);
  };
  return m;
}

/* ---------- tela ---------- */
const NA = 132, NV = 74;
// Perfil: [altura, radio] del fondo al cuello; la boca se calcula aparte porque depende de lo abierta que esté
function perfil(v) {
  if (v < 0.1) { const t = v / 0.1; return [SUELO + 0.02 * t * t, 0.74 * Math.sin((t * Math.PI) / 2)]; }
  const t = (v - 0.1) / 0.62; // hasta el cuello
  const r = 0.74 + 0.27 * Math.sin(Math.min(1, t * 1.55) * Math.PI * 0.5) - 0.86 * Math.pow(Math.max(0, (t - 0.3) / 0.7), 1.9);
  return [SUELO + 0.02 + 1.74 * Math.pow(t, 0.93), r];
}
class Tela {
  constructor(mat) {
    const n = (NA + 1) * (NV + 1), uv = new Float32Array(n * 2), ind = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NA; i++) {
      const k = j * (NA + 1) + i;
      uv[k * 2] = i / NA; uv[k * 2 + 1] = j / NV;
      if (i < NA && j < NV) { const a = k, b = k + 1, c = k + NA + 1; ind.push(a, b, c, b, c + 1, c); }
    }
    const g = (this.geo = new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("uv", new BufferAttribute(uv, 2));
    g.setIndex(ind);
    this.malla = new Mesh(g, mat);
    this.malla.castShadow = this.malla.receiveShadow = true;
  }
  /** a: abertura 0–1 · bamboleo x/z del vientre · giro: lo que la boca se retrasa · chafa: aplastamiento al caer */
  coser(a, { bx, bz, giro, chafa, soplo }) {
    const p = this.geo.attributes.position.array, rc = mezcla(0.165, 0.5, a), yc = mezcla(0.6, 0.66, a);
    let k = 0;
    for (let j = 0; j <= NV; j++) {
      const v = j / NV;
      let y, r, plie, ondas;
      if (v <= 0.72) {
        const [yy, rr] = perfil(v), t = suave(tramo(v, 0.4, 0.72));
        y = mezcla(yy, yy + (yc - 0.61) * t, t); r = mezcla(rr, rc, Math.pow(tramo(v, 0.42, 0.72), 1.5));
        plie = mezcla(0.012, mezcla(0.2, 0.07, a), Math.pow(tramo(v, 0.22, 0.72), 1.7)); ondas = 1;
      } else {
        const t = (v - 0.72) / 0.28; // volante de la boca
        y = yc + 0.5 * t * (1 - 0.1 * a) - 0.1 * t * t; r = rc + mezcla(0.42, 0.25, a) * Math.pow(t, 0.8);
        plie = mezcla(mezcla(0.2, 0.07, a), mezcla(0.24, 0.12, a), t); ondas = 1;
      }
      const alto = (y - SUELO) / 2, ch = 1 - chafa * 0.16, panza = 1 + chafa * 0.13 * Math.sin(Math.min(1, alto * 1.2) * Math.PI) + soplo * 0.05 * Math.exp(-Math.pow((v - 0.35) * 5, 2));
      const tw = giro * alto * alto;
      for (let i = 0; i <= NA; i++) {
        const th = (i / NA) * TAU, s = Math.sin(th * 17 + 1.3 * Math.sin(th * 3)) * 0.62 + Math.sin(th * 10 + 2) * 0.38;
        const arruga = 0.012 * Math.sin(th * 5 + y * 6) * Math.sin(y * 4 + th * 2) * (v > 0.12 ? 1 : 0);
        const q = r * panza * (1 + plie * s * ondas) + arruga, an = th + Math.PI + tw;
        const plano = mezcla(0.8, 0.94, suave(tramo(v, 0.5, 0.72))); // el vientre es algo aplastado
        p[k++] = Math.sin(an) * q + bx * alto * alto; p[k++] = SUELO + (y - SUELO) * ch + (v > 0.72 ? 0.035 * s * (v - 0.72) * 3.5 : 0); p[k++] = Math.cos(an) * q * plano + bz * alto * alto;
      }
    }
    const g = this.geo;
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    const m = g.attributes.normal.array;
    for (let j = 0; j <= NV; j++) { // costura de atrás
      const i0 = j * (NA + 1) * 3, i1 = i0 + NA * 3;
      for (let c = 0; c < 3; c++) m[i0 + c] = m[i1 + c] = (m[i0 + c] + m[i1 + c]) / 2;
    }
    this.cuello = { r: rc * 1.06, y: SUELO + (yc - SUELO) * (1 - chafa * 0.16), bx: bx * 0.8, bz: bz * 0.8 };
    if (!g.boundingSphere) g.computeBoundingSphere();
    g.boundingSphere.radius = 3;
  }
}

/* ---------- cordón colgante: cadena de Verlet ---------- */
const NC = 15, PASO = 0.088, CUENTA = 9;
class Colgante {
  constructor(padre, lado, mats) {
    this.lado = lado;
    this.p = Array.from({ length: NC }, (_, i) => new Vector3(lado * 0.2, 0.4 - i * PASO, 0.7));
    this.a = this.p.map((v) => v.clone());
    this.cordel = new Barrido(54, 10, cuerda(0.027, 5));
    this.fleco = new Barrido(18, 48, (t, an) => (t < 0.12 ? mezcla(0.03, 0.052, t / 0.12) : t < 0.24 ? 0.05 - 0.012 * Math.sin(((t - 0.12) / 0.12) * Math.PI) : mezcla(0.052, 0.098, Math.pow((t - 0.24) / 0.76, 0.7)) * (1 + 0.07 * Math.cos(an * 16))) * (t > 0.985 ? 0.72 : 1));
    this.mc = new Mesh(this.cordel.geo, mats.cordon); this.mf = new Mesh(this.fleco.geo, mats.borla);
    this.jade = new Mesh(new SphereGeometry(0.078, 28, 20), mats.jade);
    this.oro = [0, 1].map(() => new Mesh(new CylinderGeometry(0.036, 0.036, 0.022, 20), mats.oro));
    for (const m of [this.mc, this.mf, this.jade, ...this.oro]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; padre.add(m); }
    this.tmp = new Vector3();
    this.puntosC = Array.from({ length: 55 }, () => new Vector3()); this.puntosF = Array.from({ length: 19 }, () => new Vector3());
  }
  simular(ancla, dt, { giro, alto, rapido }) {
    const { p, a, tmp } = this, n = 2, h = Math.min(0.025, dt / n), s = Math.sin(-giro), c = Math.cos(-giro);
    let mov = 0;
    for (let k = 0; k < n; k++) {
      p[0].copy(ancla);
      for (let i = 1; i < NC; i++) {
        tmp.subVectors(p[i], a[i]).multiplyScalar(Math.exp(-(rapido ? 1.4 : 2.6) * h));
        a[i].copy(p[i]);
        mov = Math.max(mov, tmp.lengthSq());
        p[i].add(tmp); p[i].y -= 9.5 * h * h;
        // el vientre es convexo: el hilo apoyado delante resbala hacia su lado y deja ver el bordado
        if (p[i].y > alto - 0.95) { p[i].x += this.lado * c * 6 * h * h; p[i].z += this.lado * s * 6 * h * h; }
      }
      for (let v = 0; v < 9; v++) {
        for (let i = 1; i < NC; i++) {
          tmp.subVectors(p[i], p[i - 1]);
          const d = tmp.length() || 1e-6, f = (d - PASO) / d;
          if (i === 1) p[i].addScaledVector(tmp, -f);
          else { // la cuenta y la borla pesan más que el hilo
            const w = i > CUENTA ? 0.62 : 0.5; p[i].addScaledVector(tmp, -f * (1 - w)); p[i - 1].addScaledVector(tmp, f * w);
          }
        }
        for (let i = 1; i < NC; i++) { // choque con el vientre (elipsoide en el giro de la bolsa) y con la peana
          const q = p[i], g = i === CUENTA ? 0.085 : i > CUENTA ? 0.075 : 0.03, X = (q.x * c + q.z * s) / (1.03 + g), Z = (-q.x * s + q.z * c) / (0.83 + g), Y = (q.y - alto + 0.52) / (0.92 + g), m = X * X + Y * Y + Z * Z;
          if (m < 1 && m > 1e-6) {
            const e = 1 / Math.sqrt(m), x = X * e * (1.03 + g), z = Z * e * (0.83 + g);
            q.set(x * c - z * s, Y * e * (0.92 + g) - 0.52 + alto, x * s + z * c);
          }
          if (q.y < SUELO + g) { q.y = SUELO + g; a[i].x = mezcla(a[i].x, q.x, 0.3); a[i].z = mezcla(a[i].z, q.z, 0.3); }
        }
      }
    }
    return mov > 2e-8;
  }
  en(f, out) { // Catmull-Rom sobre la cadena
    const { p } = this, i = Math.min(NC - 2, Math.floor(f)), t = f - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(NC - 1, i + 2)], t2 = t * t, t3 = t2 * t;
    for (const k of ["x", "y", "z"]) out[k] = 0.5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t2 + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t3);
    return out;
  }
  vestir() {
    this.puntosC.forEach((q, i) => this.en((i / 54) * CUENTA, q)); this.cordel.trazar(this.puntosC);
    const f0 = CUENTA + 0.9;
    this.puntosF.forEach((q, i) => this.en(f0 + (i / 18) * (NC - 1 - f0), q)); this.fleco.trazar(this.puntosF);
    this.jade.position.copy(this.en(CUENTA + 0.05, this.tmp));
    this.oro.forEach((m, k) => { this.en(CUENTA + 0.05 + (k ? 0.92 : -0.92), m.position); m.quaternion.setFromUnitVectors(ARRIBA, this.tmp.subVectors(m.position, this.jade.position).normalize()); });
  }
}
const ARRIBA = new Vector3(0, 1, 0);

/* ---------- tablillas de bambú ---------- */
const TW = 0.34, TH = 1.62;
function pintarTablilla(x, W, H, n, zh, S = Math.sin) {
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#b98a45"); g.addColorStop(0.12, "#e6c582"); g.addColorStop(0.6, "#efd59a"); g.addColorStop(1, "#c1924c");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${i % 3 ? "120,78,30" : "255,240,200"},${0.05 + 0.09 * Math.abs(S(i * 7.3))})`; x.lineWidth = 0.6 + Math.abs(S(i * 3.1)) * 1.6; const q = (i / 70) * W; x.beginPath(); x.moveTo(q, 0); x.bezierCurveTo(q + S(i) * 3, H * 0.3, q - S(i * 2) * 3, H * 0.7, q + S(i * 5) * 2, H); x.stroke(); }
  for (const y of [0.105, 0.83]) { x.fillStyle = "rgba(110,66,20,.5)"; x.fillRect(0, H * y, W, 3); x.fillStyle = "rgba(255,240,205,.55)"; x.fillRect(0, H * y + 3, W, 3); }
  x.fillStyle = "#a81324"; pintarCaligrafia(x, n, W / 2, H * 0.175, W * 0.5, W * 0.5);
  // el consejo en chino, en columnas de arriba abajo y de derecha a izquierda
  const letras = [...zh], porCol = Math.ceil(letras.length / (letras.length > 11 ? 2 : 1)), cols = Math.ceil(letras.length / porCol), t = Math.min((H * 0.55) / porCol, W * (cols > 1 ? 0.36 : 0.46));
  x.fillStyle = "#2f1a0c"; x.font = `700 ${t * 0.94}px ${KAI}`; x.textAlign = "center"; x.textBaseline = "middle";
  letras.forEach((c, i) => x.fillText(c, W / 2 + (cols > 1 ? (0.5 - Math.floor(i / porCol)) * W * 0.42 : 0), H * 0.27 + ((i % porCol) + 0.5) * t));
}

export default async function crearBolsa(vista, ini) {
  const quieto = vista.quieto, grande = (vista.px || 500) > 640;
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 0.1, 60);
  escena.environmentIntensity = 0.75;
  const luz = new DirectionalLight("#ffeccd", 2.7);
  luz.position.set(-2.6, 5.4, 4.6); luz.castShadow = true;
  luz.shadow.mapSize.set(grande ? 2048 : 1024, grande ? 2048 : 1024);
  Object.assign(luz.shadow.camera, { left: -2.4, right: 2.4, top: 2.8, bottom: -2.2, near: 1, far: 14 });
  luz.shadow.radius = 5; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.025; luz.shadow.autoUpdate = false;
  const contra = new DirectionalLight("#ffb46a", 1.5); contra.position.set(3.6, 2.4, -3.4);
  escena.add(luz, contra);

  const mesa = new Group(), bolsa = new Group();
  escena.add(mesa); mesa.add(bolsa);
  const dib = brocado(grande ? 512 : 256);
  await respiro();
  const Sm = grande ? 512 : 256, cm = lienzo(Sm), xm = cm.getContext("2d"), tm = new CanvasTexture(cm);
  tm.anisotropy = 4;
  const mSeda = seda(dib, tm), tela = new Tela(mSeda);
  bolsa.add(tela.malla);

  const mOro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.26 });
  const mCordon = new MeshStandardMaterial({ color: "#dca03a", roughness: 0.5, metalness: 0.15, emissive: "#5a3205", emissiveIntensity: 0.35 });
  const mBorla = new MeshStandardMaterial({ color: "#c8872a", roughness: 0.62, metalness: 0.1, emissive: "#5a2c05", emissiveIntensity: 0.35, side: DoubleSide });
  const mJade = new MeshStandardMaterial({ color: "#2f8f62", roughness: 0.16, metalness: 0, emissive: "#0d4a30", emissiveIntensity: 0.5 });
  // cordón del cuello y nudo de trama cruzada (盘长)
  const cuello = new Barrido(96, 10, cuerda(0.034, 5)), mCuello = new Mesh(cuello.geo, mCordon), ptsC = Array.from({ length: 97 }, () => new Vector3());
  const nudoG = new Barrido(300, 9, cuerda(0.0235, 5)), ptsN = Array.from({ length: 301 }, (_, i) => {
    const t = (i / 300) * TAU, a = Math.cos(3 * t + 0.62) * 0.15, b = Math.cos(4 * t + 0.2) * 0.15;
    return new Vector3((a - b) * 0.7071, (a + b) * 0.7071, 0.026 * Math.cos(7 * t + 0.8));
  });
  nudoG.trazar(ptsN);
  const nudo = new Mesh(nudoG.geo, mCordon), broche = new Mesh(new SphereGeometry(0.05, 20, 14), mJade);
  for (const m of [mCuello, nudo, broche]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
  nudo.add(broche); broche.position.z = 0.045; broche.scale.z = 0.6;
  bolsa.add(mCuello, nudo);
  const col = [-1, 1].map((l) => new Colgante(mesa, l, { cordon: mCordon, borla: mBorla, jade: mJade, oro: mOro }));
  await respiro();

  // tablillas
  const W = grande ? 192 : 128, H = Math.round((W * TH) / TW), mCanto = new MeshStandardMaterial({ color: "#c8984f", roughness: 0.6 }), geoT = new RoundedBoxGeometry(TW, TH, 0.04, 2, 0.016);
  const tabs = ini.consejos.map((_, i) => {
    const c = lienzo(W, H), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    const m = new Mesh(geoT, [mCanto, mCanto, mCanto, mCanto, new MeshStandardMaterial({ map: t, roughness: 0.55, envMapIntensity: 0.8 }), mCanto]);
    const eje = new Group(); eje.add(m); eje.position.y = -0.95; bolsa.add(eje);
    m.castShadow = m.receiveShadow = true;
    return { eje, m, x: c.getContext("2d"), t, h: { x: 0, v: 0 }, l: { x: 0, v: 0 }, f: (i - (ini.consejos.length - 1) / 2) };
  });

  // peana de palosanto y sombra
  const mPeana = new MeshStandardMaterial({ color: "#3a120c", roughness: 0.3, metalness: 0.05 });
  const peana = new Mesh(new LatheGeometry([[0.001, 0], [1.2, 0], [1.28, -0.015], [1.3, -0.05], [1.24, -0.085], [1.14, -0.1], [1.14, -0.14], [1.26, -0.17], [1.32, -0.21], [1.32, -0.235], [0.001, -0.235]].reverse().map(([r, y]) => new Vector2(r, y)), 96), mPeana);
  peana.position.y = SUELO; peana.receiveShadow = peana.castShadow = true;
  const filete = new Mesh(new LatheGeometry([[1.135, -0.103], [1.15, -0.11], [1.15, -0.13], [1.135, -0.137]].reverse().map(([r, y]) => new Vector2(r, y)), 96), mOro); filete.position.y = SUELO;
  const piso = new Mesh(new PlaneGeometry(10, 10), new ShadowMaterial({ opacity: 0.4 })); piso.rotation.x = -Math.PI / 2; piso.position.y = SUELO - 0.236; piso.receiveShadow = true;
  const cs = lienzo(128), xs = cs.getContext("2d"), gs = xs.createRadialGradient(64, 64, 20, 64, 64, 64); gs.addColorStop(0, "rgba(0,0,0,.8)"); gs.addColorStop(0.6, "rgba(0,0,0,.38)"); gs.addColorStop(1, "rgba(0,0,0,0)"); xs.fillStyle = gs; xs.fillRect(0, 0, 128, 128);
  const mancha = new Mesh(new PlaneGeometry(3.7, 3.7), new MeshBasicMaterial({ map: new CanvasTexture(cs), transparent: true, depthWrite: false })); mancha.rotation.x = -Math.PI / 2; mancha.position.y = SUELO - 0.234;
  mesa.add(peana, filete, piso, mancha);

  /* ---------- estado ---------- */
  let v = ini, puesta = -1, pide = ini.prueba, vuelta = -1, cambiada = false, aspecto = 1, cogida = false, inercia = 0, ix = 0, iy = 0, hora = 0, despierta = 2.5, saltoY = 0, saltoV = 0, espera = 0;
  const ab = { x: 0, v: 0 }, orb = { x: 0, v: 0 }, alza = { x: 0, v: 0 }, bx = { x: 0, v: 0 }, bz = { x: 0, v: 0 }, tw = { x: 0, v: 0 }, chafa = { x: 0, v: 0 }, cam = { x: 0, v: 0 }, soplo = { x: 0, v: 0 };
  let giroAntes = 0, giro = 0;
  const vestirSeda = () => {
    puesta = v.prueba;
    pintarMedallon(xm, Sm, v.sello); tm.needsUpdate = true;
    mSeda.userData.u.uSeda.value.set(v.color);
    mSeda.userData.u.uForro.value.set(v.forro);
    v.consejos.forEach((zh, i) => { pintarTablilla(tabs[i].x, W, H, "一二三四五六七八九"[i], zh); tabs[i].t.needsUpdate = true; });
  };
  const ancla = new Vector3();
  const metaTab = (i, a) => (a < 0.35 ? 0 : v.consejo === i ? 1 : 0.36);
  function colocar() {
    tela.coser(ab.x, { bx: bx.x, bz: bz.x, giro: tw.x, chafa: chafa.x, soplo: soplo.x });
    const c = tela.cuello;
    for (let i = 0; i <= 96; i++) { const t = (i / 96) * TAU; ptsC[i].set(Math.sin(t) * c.r + c.bx * 0.5, c.y + 0.01 * Math.sin(t * 2), Math.cos(t) * c.r * 0.94 + c.bz * 0.5); }
    cuello.trazar(ptsC);
    // al aflojarse, el nudo resbala hacia abajo
    nudo.position.set(c.bx * 0.5, c.y - 0.06 - 0.16 * ab.x, c.r * 0.94 + 0.05 + 0.04 * ab.x + c.bz * 0.5);
    nudo.rotation.x = -0.12 - 0.22 * ab.x; nudo.scale.setScalar(1 + 0.12 * ab.x);
    bolsa.rotation.y = giro; bolsa.position.y = saltoY;
    tabs.forEach((t) => {
      const h = t.h.x, s = tramo(h, 0.36, 1);
      t.eje.rotation.z = -t.f * mezcla(0.05, 0.125, tramo(h, 0, 0.36)) * (1 - 0.55 * s); t.eje.rotation.x = 0.03 + 0.07 * s;
      t.m.position.set(0, 0.86 + h * 1.4, t.f * 0.012 + 0.05 + 0.16 * s); t.m.rotation.y = t.l.x; t.m.visible = h > 0.02;
      t.m.scale.setScalar(1 + 0.16 * s);
    });
    const q = suave(cam.x), alto = 3.42 + 0.95 * q, ancho = 2.95, cy = -0.1 + 0.46 * q, tan = Math.tan((camara.fov * Math.PI) / 360);
    const d = Math.max(alto / (2 * tan), ancho / (2 * tan * aspecto)), e = 0.2 + 0.07 * q + alza.x;
    camara.position.set(0, cy + Math.sin(e) * d, Math.cos(e) * d); camara.lookAt(0, cy, 0);
  }
  const anclar = (c) => { ancla.set(c.lado * 0.09, -0.13, 0.02).applyEuler(nudo.rotation).add(nudo.position); const s = Math.sin(giro), k = Math.cos(giro), x = ancla.x, z = ancla.z; ancla.set(x * k + z * s, ancla.y + saltoY, -x * s + z * k); return ancla; };
  const asentar = (n) => { colocar(); for (let i = 0; i < n; i++) for (const c of col) c.simular(anclar(c), 1 / 40, { giro, alto: saltoY }); for (const c of col) c.vestir(); };
  vestirSeda();
  asentar(160);

  return {
    escena, camara,
    redim(w, h) { aspecto = w / h; if (!vista.lista) colocar(); },
    actualizar(nuevo) {
      const otra = nuevo.prueba !== pide, consejo = nuevo.consejo !== v.consejo;
      const antes = v; v = nuevo; pide = nuevo.prueba; despierta = 2.5;
      if (quieto) {
        if (puesta !== v.prueba) vestirSeda();
        ab.x = cam.x = v.abierta ? 1 : 0; tabs.forEach((t, i) => { t.h.x = v.abierta ? metaTab(i, 1) : 0; });
        asentar(60); luz.shadow.needsUpdate = true; vista.repintar(); return;
      }
      if (otra) { vuelta = 0; cambiada = false; }
      else if (consejo && v.abierta) { // la tablilla que sube arrastra la tela
        const d = v.consejo > antes.consejo ? 1 : -1; bx.v += d * 0.9; soplo.v += 2.4; espera = 0.1; if (tabs[v.consejo]) tabs[v.consejo].l.v = d * 5;
      }
      if (nuevo.abierta && !antes.abierta) { soplo.v += 5; chafa.v += 3.2; espera = 0.34; }
      vista.repintar();
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.3; iy = Math.max(-1, Math.min(1, y)) * -0.06; despierta = 2.5; },
    arrastre(f, dx, _dy, dt, ancho) {
      despierta = 2.5;
      if (f === "inicio") { cogida = true; inercia = 0; }
      else if (f === "mueve") { const d = (dx / (ancho || 300)) * 3.6; orb.x += d; inercia = d / (dt / 1000); }
      else { cogida = false; inercia = Math.max(-9, Math.min(9, inercia)); }
    },
    pulsar() { chafa.v += 2.6; despierta = 2.5; },
    paso(dt) {
      if (quieto) return false;
      hora += dt;
      let vivo = false;
      // --- vuelta de la bolsa al cambiar de prueba: se cierra, salta girando y cae con peso ---
      let gv = 0, cerrada = !v.abierta;
      if (vuelta >= 0) {
        const t0 = vuelta; vuelta += dt; vivo = true;
        const ini = v.abierta || ab.x > 0.1 ? 0.3 : 0.06, T = 0.78;
        cerrada = vuelta < ini + T + 0.12 || cerrada;
        if (t0 < ini - 0.02 && vuelta >= ini - 0.02 || (t0 === 0 && ini < 0.1)) chafa.v += 5; // toma impulso
        if (t0 < ini + 0.06 && vuelta >= ini + 0.06) { saltoV = 3.15; chafa.v -= 7; }
        const q = tramo(vuelta, ini + 0.04, ini + T); gv = TAU * (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
        if (!cambiada && gv > Math.PI) { cambiada = true; vestirSeda(); }
        if (vuelta > ini + T + 0.35) { if (!cambiada) vestirSeda(); vuelta = -1; gv = 0; giroAntes -= TAU; espera = 0.12; }
      }
      if (saltoY > 0 || saltoV > 0) {
        saltoV -= 9.4 * dt; saltoY += saltoV * dt; vivo = true;
        if (saltoY <= 0) { chafa.v += Math.min(9, -saltoV * 2.6); saltoY = 0; saltoV = saltoV < -1.6 ? -saltoV * 0.16 : 0; }
      }
      if (cogida) vivo = true;
      else if (Math.abs(inercia) > 0.08) { orb.x += inercia * dt; inercia *= Math.exp(-2.4 * dt); vivo = true; }
      else vivo = muelle(orb, Math.round(orb.x / TAU) * TAU + ix, dt, 20, 7) || vivo;
      vivo = muelle(alza, iy, dt, 30, 9) || vivo;
      giro = orb.x + gv;
      const w = Math.max(-14, Math.min(14, (giro - giroAntes) / Math.max(dt, 1e-3))); giroAntes = giro;
      // la boca llega tarde al giro
      vivo = muelle(tw, -w * 0.055, dt, 120, 9) || vivo;
      vivo = muelle(bx, 0, dt, 90, 6) || vivo; vivo = muelle(bz, 0, dt, 90, 6) || vivo;
      vivo = muelle(chafa, 0, dt, 210, 12) || vivo; vivo = muelle(soplo, 0, dt, 120, 9) || vivo;
      if (espera > 0) { espera -= dt; vivo = true; }
      vivo = muelle(ab, cerrada ? 0 : 1, dt, cerrada ? 130 : 52, cerrada ? 19 : 8.4) || vivo;
      ab.x = Math.max(-0.04, ab.x);
      vivo = muelle(cam, cerrada && vuelta < 0 ? 0 : v.abierta ? 1 : 0, dt, 16, 7.6) || vivo;
      tabs.forEach((t, i) => {
        const m = cerrada || espera > 0 && t.h.x < 0.3 ? 0 : metaTab(i, ab.x);
        vivo = muelle(t.h, m, dt, m < t.h.x ? 90 : 58, m < t.h.x ? 17 : 9.2) || vivo; t.h.x = Math.max(0, t.h.x);
        vivo = muelle(t.l, 0, dt, 60, 7) || vivo;
      });
      if (vivo) despierta = 1.6; else despierta -= dt;
      if (!vivo && despierta <= 0) return false;
      colocar();
      for (const c of col) { c.simular(anclar(c), dt, { giro, alto: saltoY, rapido: vuelta >= 0 }); c.vestir(); }
      luz.shadow.needsUpdate = true;
      return true;
    },
  };
}
