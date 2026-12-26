// v34 · Rueda de la fortuna imperial: esmalte tabicado con nervios de oro, clavijas de bronce, aro de perlas de luz,
// lengüeta de coral que chasquea de verdad contra las clavijas y pie de laca con nubes talladas.
// En la partida vive dentro de la feria (pages/juegos/ruleta/feria3d.js), que pasa su escena, su cámara y su luz en `vista.feria`.
// valores: { modo, sectores: [{ texto }], giro: { id, indice, ms } | null, ganador, apagada } · avisos: lanzar, clic, parada
import {
  CircleGeometry, Color, CustomBlending, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, OneFactor,
  OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, RingGeometry, Scene, ShaderMaterial, Shape, SphereGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave } from "../../tres/motor.js";
import { alfaDe, desenfocar, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { conLuz, encuadrar, fundir, junquillo, KAITI, laca, matHalo, mover, nubes, oro, sombraSuelo, TAU, torno, tubo } from "./taller-feria.js";

const RE = 0.8, RB = 0.255; // radio del esmalte y del cubo
const PY = 1.06, RP = 0.85, LT = 0.23; // eje de la lengüeta, radio de las clavijas y largo de la lengüeta
const ROCE = Math.asin(Math.sqrt(LT * LT - (PY - RP) ** 2) / RP); // ángulo en el que la clavija suelta la punta
const PERLAS = 28, MAXN = 24, SUELO = -1.62;
const DEMO = "你好 谢谢 朋友 猫 茶 家 太阳 书 龙 月亮 水 花".split(" ").map((texto) => ({ texto }));
const ESMALTES = [[142, 8, 28], [10, 62, 50], [44, 8, 22], [168, 74, 20]]; // laca, jade, noche y (solo si hace falta) coral

const clavijasPor = (n) => (n <= 4 ? 5 : n <= 8 ? 3 : 1); // impar: el centro del sector cae siempre entre dos clavijas
const entre = (a, b, t) => a + (b - a) * t;
const vuelta = (a) => a - Math.round(a / TAU) * TAU;

function recortar(t) {
  const l = [...String(t ?? "").trim()], latino = /[a-zñáéíóúü]/i.test(t);
  const max = latino ? 12 : 5;
  return { latino, l: l.length > max ? [...l.slice(0, max), "…"] : l };
}

// ---- La cara esmaltada: color, relieve y brillo de todos los sectores en una textura ----
async function pintarCara(S, sectores, grano) {
  const n = sectores.length, w = TAU / n, C = S / 2, k = S / (2 * RE);
  const col = lienzo(S), x = col.getContext("2d", { willReadFrequently: true }), hilo = lienzo(S), h = hilo.getContext("2d", { willReadFrequently: true }), letra = lienzo(S), t = letra.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#3a0a12"; x.fillRect(0, 0, S, S);
  h.strokeStyle = h.fillStyle = t.fillStyle = "#fff";
  const tono = (i) => ESMALTES[n % 3 === 1 && i === n - 1 ? 3 : i % 3];
  const arco = 2 * Math.tan(Math.min(1.2, w / 2));
  for (let i = 0; i < n; i++) {
    const [r, g, b] = tono(i), q = (f) => `rgb(${r * f | 0},${g * f | 0},${b * f | 0})`;
    x.save(); x.translate(C, C); x.rotate(i * w);
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, C * 1.02, -Math.PI / 2 - w / 2 - 0.002, -Math.PI / 2 + w / 2 + 0.002); x.closePath(); x.clip();
    const gr = x.createRadialGradient(0, -C * 0.62, 0, 0, -C * 0.62, C * Math.max(0.62, Math.min(1.25, w * 0.62)));
    gr.addColorStop(0, q(1.2)); gr.addColorStop(0.45, q(0.98)); gr.addColorStop(1, q(0.5));
    x.fillStyle = gr; x.fillRect(-C * 1.1, -C * 1.1, C * 2.2, C * 2.2);
    x.restore();
  }
  // tabiques: volutas menudas repartidas por anillos, como en el cloisonné
  h.lineCap = "round";
  const espiral = (px, py, r, a0, s, g) => {
    h.lineWidth = g; h.beginPath();
    for (let j = 0; j <= 16; j++) { const u = j / 16, a = a0 + s * u * 7.6, d = r * (1 - 0.86 * u); h[j ? "lineTo" : "moveTo"](px + Math.cos(a) * d, py + Math.sin(a) * d); }
    h.stroke();
  };
  for (let a = 0; a < 9; a++) {
    const r = (0.325 + a * 0.054) * k, m = Math.round((TAU * r) / (0.066 * k));
    for (let j = 0; j < m; j++) { const q = ((j + (a % 2) / 2) / m) * TAU; espiral(C + Math.sin(q) * r, C - Math.cos(q) * r, 0.0235 * k, q * 3 + a, j % 2 ? 1 : -1, 0.0036 * k); }
  }
  for (const [r, g] of [[0.772, 0.008], [0.292, 0.008]]) { h.lineWidth = g * k; h.beginPath(); h.arc(C, C, r * k, 0, TAU); h.stroke(); }
  // hanzi en columna, de fuera hacia dentro: se lee derecho cuando el sector está arriba
  t.textAlign = "center"; t.textBaseline = "alphabetic";
  for (let i = 0; i < n; i++) {
    const { l, latino } = recortar(sectores[i].texto);
    if (!l.length) continue;
    t.save(); t.translate(C, C); t.rotate(i * w);
    if (latino) {
      const s = l.join(""), max = Math.min(0.2, 0.55 * w * 0.62) * k;
      t.font = `700 ${max}px Cinzel, serif`;
      const e = Math.min(1, (0.44 * k) / t.measureText(s).width);
      t.font = `700 ${max * e}px Cinzel, serif`; t.rotate(Math.PI / 2); t.fillText(s, -0.53 * k, max * e * 0.35);
    } else {
      const L = l.reduce((s, c) => s + (c === "…" ? 0.6 : 1), 0);
      let s = 0.21;
      while (s > 0.04 && (L * s * 1.03 > 0.465 || (0.762 - L * s * 1.03 + s * 0.2) * arco * 0.86 < s)) s -= 0.002;
      t.font = `700 ${s * k}px ${KAITI}`;
      let y = -(0.762 - (L < 3 ? 0.02 : 0)) * k;
      for (const c of l) {
        const p = c === "…" ? 0.6 : 1;
        if (c === "…") for (let j = 0; j < 3; j++) { t.beginPath(); t.arc(0, y + (0.13 + j * 0.17) * s * k, s * k * 0.05, 0, TAU); t.fill(); }
        else { const m = t.measureText(c); t.fillText(c, 0, y + (s * k + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)) / 2); }
        y += p * s * 1.03 * k;
      }
    }
    t.restore();
  }
  await respiro();
  const T = alfaDe(letra), H = alfaDe(hilo), claro = desenfocar(T, S, S, S * 0.012, 2), sT = desenfocar(T, S, S, S / 512, 2), D = x.getImageData(0, 0, S, S).data;
  await respiro();
  const base = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), alt = new Float32Array(S * S);
  for (let i = 0; i < alt.length; i++) {
    const q = i * 4, zona = Math.max(0, 1 - claro[i] * 9), H1 = H[i] * zona, a = T[i], g = grano[i] - 0.5, so = 1 - 0.55 * Math.min(1, claro[i] * 1.5) * (1 - a);
    const m = H1 * 0.62, f = (1 + g * 0.35) * so;
    base[q] = entre(entre(Math.min(255, D[q] * f), 236, m), 252, a); base[q + 1] = entre(entre(D[q + 1] * f, 172, m), 205, a); base[q + 2] = entre(entre(D[q + 2] * f, 84, m), 118, a);
    base[q + 3] = orm[q] = orm[q + 3] = 255;
    orm[q + 1] = 255 * entre(entre(0.2 + g * 0.12, 0.34, m), 0.36, a);
    orm[q + 2] = 255 * entre(entre(0.16, 0.95, m), 0.5, a);
    alt[i] = S * (0.0035 * suave(sT[i]) + 0.0011 * H1 + 0.0007 * g);
  }
  await respiro();
  return { base, orm, nor: normales(alt, S, S) };
}

// Greca (回纹) del aro fijo: una sola tesela repetida
function greca(S) {
  const c = lienzo(S), x = c.getContext("2d");
  x.strokeStyle = "#fff"; x.lineWidth = S * 0.085; x.lineCap = "square";
  const p = [[0.02, 0.86], [0.02, 0.14], [0.8, 0.14], [0.8, 0.7], [0.3, 0.7], [0.3, 0.42], [0.55, 0.42]];
  for (const d of [-1, 0, 1]) { x.beginPath(); p.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"]((a + d + 0.09) * S, b * S)); x.stroke(); x.beginPath(); x.moveTo((d + 0.11) * S, 0.86 * S); x.lineTo((d + 1.09) * S, 0.86 * S); x.stroke(); }
  const a = alfaDe(c), s = desenfocar(a, S, S, 1, 2), b = new Uint8Array(S * S * 4), o = new Uint8Array(S * S * 4), al = new Float32Array(S * S);
  for (let i = 0; i < a.length; i++) {
    const q = i * 4;
    [[250, 74], [196, 6], [98, 18]].forEach(([oroC, lacaC], j) => { b[q + j] = entre(lacaC, oroC, a[i]); });
    b[q + 3] = o[q] = o[q + 3] = 255; o[q + 1] = 255 * entre(0.3, 0.28, a[i]); o[q + 2] = 255 * a[i]; al[i] = s[i] * S * 0.05;
  }
  const orm = textura(o, S, S, { repetir: true, aniso: 8 });
  return new MeshStandardMaterial({ map: textura(b, S, S, { srgb: true, repetir: true, aniso: 8 }), normalMap: textura(normales(al, S, S), S, S, { repetir: true, aniso: 8 }), roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, envMapIntensity: 1.1 });
}

// Medallón del cubo con 转 en relieve
async function medallonCubo(S) {
  const c = lienzo(S), x = c.getContext("2d");
  x.fillStyle = x.strokeStyle = "#fff"; x.textAlign = "center";
  x.font = `700 ${S * 0.6}px ${KAITI}`;
  const m = x.measureText("转");
  x.fillText("转", S / 2, S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  x.lineWidth = S * 0.022; x.beginPath(); x.arc(S / 2, S / 2, S * 0.445, 0, TAU); x.stroke();
  const a = alfaDe(c), s = desenfocar(a, S, S, S / 150, 2), o = desenfocar(a, S, S, S / 40, 2), b = new Uint8Array(S * S * 4), r = new Uint8Array(S * S * 4), al = new Float32Array(S * S);
  for (let i = 0; i < a.length; i++) {
    const q = i * 4, f = 1 - 0.5 * Math.min(1, o[i] * 1.5);
    b[q] = entre(128 * f, 255, a[i]); b[q + 1] = entre(10 * f, 208, a[i]); b[q + 2] = entre(26 * f, 112, a[i]);
    b[q + 3] = r[q] = r[q + 3] = 255; r[q + 1] = 255 * entre(0.2, 0.25, a[i]); r[q + 2] = 255 * entre(0.35, 1, a[i]); al[i] = s[i] * S * 0.028;
  }
  const orm = textura(r, S, S);
  return new MeshStandardMaterial({ map: textura(b, S, S, { srgb: true, aniso: 8 }), normalMap: textura(normales(al, S, S), S, S, { aniso: 8 }), roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, envMapIntensity: 1.15 });
}

const extruir = (s, d, b, seg = 3) => new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: 20 });

export default async function crear(vista, ini) {
  const quieto = vista.quieto, S = (vista.px || 400) < 500 && Math.max(vista.canvas.width, vista.canvas.height) < 700 ? 768 : 1024;
  await document.fonts?.load?.("700 40px Cinzel").catch(() => {});
  const feria = vista.feria || null; // { escena, camara, caja }
  const escena = feria?.escena || new Scene(), camara = feria?.camara || new PerspectiveCamera(24, 1, 0.5, 30);
  const sol = new DirectionalLight("#ffe6c0", 1.5);
  sol.position.set(-2.2, 3.4, 4.6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.012;
  Object.assign(sol.shadow.camera, { left: -1.8, right: 1.8, top: 1.9, bottom: -1.9, near: 2, far: 10 });
  const premio = new PointLight("#ffc46a", 0, 5, 1.4);
  premio.position.set(0, 0.72, 0.9);
  const obj = new Group();
  escena.add(obj, sol, premio);
  const malla = (g, m, padre = obj, sombra = true) => { const q = new Mesh(g, m); q.castShadow = sombra; q.receiveShadow = true; padre.add(q); return q; };

  const mLaca = laca("#7d0a1e"), mNoche = laca("#43070f"), mOro = oro(), mViejo = oro({ color: "#d9963a", roughness: 0.34 }), mBorde = laca("#66091a"), mBronce = oro({ color: "#ffb869", roughness: 0.26, emissive: "#5a2a08", emissiveIntensity: 0.5 });

  // --- aro fijo ---
  const aro = new Group();
  obj.add(aro);
  malla(torno([[1.0, -0.17], [1.1, -0.17], [1.148, -0.14], [1.16, -0.1], [1.16, 0.05], [1.15, 0.08], [1.128, 0.095], [1.118, 0.086], [1.1, 0.06], [1.03, 0.06], [1.012, 0.086]], 128), mLaca, aro);
  malla(fundir([junquillo(1.123, 0.014, 0.094, 128), junquillo(1.162, 0.011, -0.075, 128), junquillo(1.162, 0.011, 0.03, 128), junquillo(1.012, 0.013, 0.09, 128), junquillo(0.9, 0.016, 0.084, 128),
    torno([[0.905, 0.08], [0.896, 0.07], [0.892, -0.12]], 96)]), mOro, aro, false);
  const gBanda = new RingGeometry(0.908, 1.006, 128, 1), ub = gBanda.attributes.uv, pb = gBanda.attributes.position;
  for (let i = 0; i < ub.count; i++) ub.setXY(i, 0, (Math.hypot(pb.getX(i), pb.getY(i)) - 0.908) / 0.098);
  for (let f = 0; f < 2; f++) for (let j = 0; j <= 128; j++) ub.setX(f * 129 + j, (-j / 128) * 60);
  malla(mover(gBanda, 0, 0, 0.083), greca(128), aro, false);
  malla(new CircleGeometry(1.1, 64).rotateY(Math.PI).translate(0, 0, -0.165), mNoche, aro);
  // perlas de luz en cazoletas de oro (la de arriba deja sitio al puntero)
  const mPerla = new MeshPhysicalMaterial({ color: "#f3dcb4", roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7, emissive: "#ff9d2e", emissiveIntensity: 2.3 });
  if (feria) { mPerla.color.set("#5a3a1c"); mPerla.emissiveIntensity = 2.6; mPerla.envMapIntensity = 0.4; }
  const perlas = conLuz(new SphereGeometry(0.026, 12, 9), mPerla, PERLAS), cazos = new InstancedMesh(torno([[0.04, 0], [0.041, 0.014], [0.034, 0.02], [0.028, 0.012]], 16), mOro, PERLAS);
  const halos = new InstancedMesh(new PlaneGeometry(0.3, 0.3), matHalo(feria && { opacity: 0.4 }), PERLAS), M = new Matrix4(), blanco = new Color();
  for (let i = 0; i < PERLAS; i++) {
    const a = ((i + 0.5) / PERLAS) * TAU, x = Math.sin(a) * 1.066, y = Math.cos(a) * 1.066;
    cazos.setMatrixAt(i, M.makeTranslation(x, y, 0.06)); perlas.setMatrixAt(i, M.makeTranslation(x, y, 0.08)); halos.setMatrixAt(i, M.makeTranslation(x, y, 0.115)); halos.setColorAt(i, blanco);
  }
  halos.renderOrder = 3;
  aro.add(cazos, perlas, halos);

  // --- rueda que gira ---
  const rueda = new Group();
  obj.add(rueda);
  const grano = ruido(S, S, 7, 9, 5), aniso = Math.min(8, vista.motor.renderer.capabilities.getMaxAnisotropy());
  let lista = [], firma = "", turno = 0;
  const leer = (v) => { const q = (v.modo !== "juego" && !v.sectores?.length ? DEMO : v.sectores?.length ? v.sectores : [{ texto: "转" }]).slice(0, MAXN); while (q.length < 3) q.push(q[0]); return q; };
  lista = leer(ini); firma = lista.map((s) => s.texto).join("|");
  let c = await pintarCara(S, lista, grano);
  if (vista.muerta) return { escena, camara, actualizar() {}, paso: () => false };
  const tC = textura(c.base, S, S, { srgb: true, aniso }), tO = textura(c.orm, S, S, { aniso }), tN = textura(c.nor, S, S, { aniso });
  c = null;
  const mCara = new MeshPhysicalMaterial({ map: tC, roughnessMap: tO, metalnessMap: tO, normalMap: tN, roughness: 1, metalness: 1, envMapIntensity: 0.95, clearcoat: 0.55, clearcoatRoughness: 0.12 });
  // girando deprisa, los dibujos se funden en un barrido (se lee la textura varias veces a lo largo del arco)
  const barrido = { value: 0 };
  mCara.onBeforeCompile = (q) => {
    q.uniforms.uBarrido = barrido;
    q.fragmentShader = "uniform float uBarrido;\n" + q.fragmentShader.replace("#include <map_fragment>", `
      { vec4 suma = vec4(0.0); vec2 o = vMapUv - 0.5; float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        if (uBarrido < 0.004) suma = texture2D(map, vMapUv);
        else { for (int i = 0; i < 8; i++) { float a = ((float(i) + 0.5 + jit) / 8.0 - 0.5) * uBarrido, c0 = cos(a), s0 = sin(a); suma += texture2D(map, vec2(o.x * c0 - o.y * s0, o.x * s0 + o.y * c0) + 0.5) * 0.125; } }
        diffuseColor *= suma; }`);
  };
  const cara = malla(new CircleGeometry(RE + 0.004, 96).translate(0, 0, 0.012), mCara, rueda, false);
  malla(fundir([junquillo(0.809, 0.013, 0.04, 112, 7), junquillo(0.88, 0.01, 0.04, 112, 7)]), mOro, rueda, false);
  malla(torno([[0.889, -0.1], [0.889, 0.03], [0.882, 0.044], [0.872, 0.046], [0.822, 0.046], [0.812, 0.042], [0.804, 0.028], [0.8, 0.008]], 112), mBorde, rueda);
  // nervios de oro entre sectores y clavijas de bronce
  const gNervio = fundir([mover(tubo([[0, RB, 0], [0, 0.5, 0.004], [0, 0.807, 0]], 0.0115, 12, 7), 0, 0, 0.014), mover(new SphereGeometry(0.02, 12, 8), 0, 0.782, 0.02)]);
  const nervios = new InstancedMesh(gNervio, mOro, MAXN);
  const gClavija = fundir([new CylinderGeometry(0.0155, 0.02, 0.085, 12).rotateX(Math.PI / 2).translate(0, 0, 0.09), mover(new SphereGeometry(0.025, 12, 9), 0, 0, 0.138), torno([[0.034, 0.044], [0.033, 0.055], [0.02, 0.062]], 16)]);
  const clavijas = new InstancedMesh(gClavija, mBronce, 40);
  for (const q of [nervios, clavijas]) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; }
  rueda.add(nervios, clavijas);
  // corona de pétalos de loto alrededor del cubo
  const gPet = new SphereGeometry(1, 16, 12), pp = gPet.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const y = pp.getY(i), f = y > 0 ? 1 - 0.55 * y * y : 1 - 0.3 * y * y; // punta afilada y nervio central
    pp.setXYZ(i, pp.getX(i) * 0.05 * f, y * 0.062 + (y > 0.95 ? 0.012 : 0), pp.getZ(i) * 0.026 + 0.012 * Math.max(0, 1 - Math.abs(pp.getX(i)) * 3));
  }
  gPet.computeVertexNormals();
  const petalos = new InstancedMesh(gPet, mOro, 14), Q = new Quaternion(), Z = new Vector3(0, 0, 1), U = new Vector3(1, 1, 1);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; petalos.setMatrixAt(i, M.compose(new Vector3(Math.sin(a) * 0.218, Math.cos(a) * 0.218, 0.022), Q.setFromAxisAngle(Z, -a), U)); }
  petalos.castShadow = petalos.receiveShadow = true;
  rueda.add(petalos);
  // resplandor del sector ganador (y penumbra en los demás)
  const mPremio = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { c: { value: 0 }, m: { value: 0.3 }, f: { value: 0 }, p: { value: 0 }, h: { value: 0 }, g: { value: 1 } },
    vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 q; uniform float c, m, f, p, h, g;
      void main(){ float r = length(q), a = atan(q.x, q.y) - c; a = abs(a - 6.2831853 * floor(a / 6.2831853 + 0.5));
        float d = (m - a) * r, e = fwidth(d) + 0.002, s = smoothstep(-e, e, d);
        float borde = exp(-abs(d) * 34.0), haz = smoothstep(0.1, 0.8, r);
        vec3 luz = vec3(1.0, 0.56, 0.16) * (s * (0.03 + 0.09 * haz) * g + borde * 0.8) * (0.85 + p) * f;
        luz += vec3(1.0, 0.3, 0.05) * h * s * exp(-abs(d) * 9.0) * 1.4;
        gl_FragColor = vec4(luz, max((1.0 - s) * 0.52 * f, s * h * 0.8));
        #include <colorspace_fragment>
      }`,
  });
  const resplandor = new Mesh(new RingGeometry(RB, RE, 96, 1).translate(0, 0, 0.03), mPremio);
  resplandor.renderOrder = 2; resplandor.visible = false;
  rueda.add(resplandor);

  // --- cubo fijo con 转 ---
  const cubo = new Group();
  obj.add(cubo);
  malla(fundir([torno([[0.19, 0.03], [0.2, 0.05], [0.198, 0.075], [0.18, 0.1], [0.172, 0.128], [0.16, 0.136], [0.15, 0.128]], 64), junquillo(0.19, 0.014, 0.066, 64)]), mOro, cubo);
  malla(new CircleGeometry(0.154, 48).translate(0, 0, 0.129), await medallonCubo(256), cubo, false);

  // --- puntero: cresta ruyi de oro, cabujón de jade y lengüeta de coral articulada ---
  const [, nOro] = nubes([[0, 1.235, 0.085, 0.13, 1, -Math.PI / 2], [-0.115, 1.175, 0.075, 0.115, -1, 0], [0.115, 1.175, 0.075, 0.115, 1, Math.PI]], 0.1);
  const [nCresta] = nubes([[0, 1.235, 0.085, 0.13], [-0.115, 1.175, 0.075, 0.115], [0.115, 1.175, 0.075, 0.115], [0, 1.12, 0.1, 0.12]], 0.13);
  malla(nCresta, mLaca); malla(nOro, mOro, obj, false);
  const mJade = new MeshPhysicalMaterial({ color: "#1f8a55", roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, emissive: "#0c4a2a", emissiveIntensity: 0.55, envMapIntensity: 1 });
  const pivote = new Group();
  pivote.position.set(0, PY, 0.142);
  obj.add(pivote);
  malla(torno([[0.052, -0.03], [0.056, 0.02], [0.05, 0.032], [0.04, 0.03]], 32).translate(0, PY, 0.142), mOro);
  malla(new SphereGeometry(0.041, 24, 16).scale(1, 1, 0.6).translate(0, PY, 0.17), mJade);
  const len = new Shape();
  len.moveTo(-0.038, 0.01); len.bezierCurveTo(-0.046, -0.07, -0.026, -0.14, -0.008, -LT + 0.012); len.quadraticCurveTo(0, -LT - 0.004, 0.008, -LT + 0.012); len.bezierCurveTo(0.026, -0.14, 0.046, -0.07, 0.038, 0.01); len.closePath();
  const mCoral = new MeshPhysicalMaterial({ color: "#e0301e", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, emissive: "#7a0e08", emissiveIntensity: 0.5, envMapIntensity: 1 });
  malla(extruir(len, 0.018, 0.007).translate(0, 0, -0.018), mCoral, pivote);
  malla(tubo(len.getPoints(14).slice(0, -1).map((p) => [p.x * 1.12, p.y * 1.012, 0.006]), 0.0058, 60, 5, true), mOro, pivote, false);

  // --- pie de laca con nubes ---
  const cuerpo = new Shape(), rA = 1.13;
  cuerpo.moveTo(-0.78, SUELO + 0.2); cuerpo.lineTo(0.78, SUELO + 0.2); cuerpo.bezierCurveTo(0.92, -1.25, 0.86, -1.02, 0.9, -Math.sqrt(rA * rA - 0.81));
  cuerpo.absarc(0, 0, rA, -Math.acos(0.9 / rA), -Math.PI + Math.acos(0.9 / rA), true); cuerpo.bezierCurveTo(-0.86, -1.02, -0.92, -1.25, -0.78, SUELO + 0.2);
  malla(extruir(cuerpo, 0.26, 0.018).translate(0, 0, -0.15), mLaca);
  const lob = [];
  for (const s of [-1, 1]) for (const [x, y, r, z, f] of [[0.98, -0.72, 0.105, 0.13, 2.4], [1.03, -0.93, 0.13, 0.15, 2.9], [0.86, -0.95, 0.12, 0.17, 1.2], [1.08, -1.17, 0.15, 0.17, 3.1], [0.86, -1.2, 0.15, 0.19, 1.5], [0.63, -1.28, 0.125, 0.18, 1.8], [0.44, -1.32, 0.095, 0.165, 1.4]])
    lob.push([s * x, y, r, z, s, s > 0 ? f : Math.PI - f]);
  // panel tallado: una perla en llamas entre dos nubes de oro sobre el frente
  const ola = [];
  const media = [[0.1, -1.198], [0.2, -1.2], [0.33, -1.185], [0.46, -1.125], [0.58, -1.035], [0.66, -0.965], [0.72, -0.95], [0.735, -1.0], [0.695, -1.025], [0.672, -0.995]], z = (l, q) => l.map(([a, b]) => [q * a, b, 0.132]);
  ola.push(tubo([...z(media, -1).reverse(), [0, -1.19, 0.132], ...z(media, 1)], 0.0115, 120, 6));
  for (const q of [-1, 1]) ola.push(tubo(z([[0.3, -1.19], [0.42, -1.2], [0.52, -1.16], [0.5, -1.115], [0.462, -1.13], [0.475, -1.155]], q), 0.01, 32, 6));
  malla(fundir(ola), mOro, obj, false);
  lob.push([0, -1.33, 0.1, 0.18, 1, Math.PI / 2], [-0.15, -1.36, 0.075, 0.165, -1, Math.PI / 2], [0.15, -1.36, 0.075, 0.165, 1, Math.PI / 2]);
  const [nm, no] = nubes(lob, 0.26);
  malla(nm, mLaca); malla(no, mOro, obj, false);
  malla(fundir([new RoundedBoxGeometry(2.36, 0.1, 0.56, 3, 0.026).translate(0, SUELO + 0.17, 0), new RoundedBoxGeometry(2.2, 0.07, 0.48, 3, 0.02).translate(0, SUELO + 0.1, 0), new RoundedBoxGeometry(2.48, 0.085, 0.64, 3, 0.024).translate(0, SUELO + 0.045, 0)]), mNoche);
  const marco = (a, f, y, r) => { const q = 0.035, p = []; for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) p.push(...(sx * sz > 0 ? [[sx * a, y, sz * (f - q)], [sx * (a - q), y, sz * f]] : [[sx * (a - q), y, sz * f], [sx * a, y, sz * (f - q)]])); return tubo(p.flatMap((v, i) => { const n = p[(i + 1) % p.length]; return [v, [entre(v[0], n[0], 0.05), y, entre(v[2], n[2], 0.05)], [entre(v[0], n[0], 0.95), y, entre(v[2], n[2], 0.95)]]; }), r, 140, 6, true); };
  malla(fundir([marco(1.185, 0.285, SUELO + 0.17, 0.011), marco(1.245, 0.325, SUELO + 0.045, 0.011)]), mOro, obj, false);
  obj.add(sombraSuelo(3.5, 1.5, SUELO + 0.002, 0.75));

  // ---- Estado ----
  let ang = 0, vel = 0, sentido = 1, n = lista.length, w = TAU / n, m = clavijasPor(n), s = w / m; // ang: giro en el sentido de las agujas
  let modo = ini.modo || "demo", giro = null, cola = null, ultimoId = null, cogida = false, libre = false, ganador = null, apagada = 0, apagMeta = 0, reloj = 0, fiesta = 0;
  let ultimoClic = 0, celda = 0, cadena = 0, yaPulsado = 0;
  const leng = { x: 0, v: 0 }, brillo = { x: 0, v: 0 }, ix = { x: 0, v: 0 }, iy = { x: 0, v: 0 }, sueno = { x: 0, v: 0 };
  let mx = 0, my = 0;
  // solo en la feria: perlas que se cargan con las letras, destello rojo del fallo, asiento tras la parada y vueltas de gala
  let carga = 0, cargaMeta = 0, enojo = 0, apuro = 0, gala = null, sinfin = false, hueco = 0, huecoMeta = 0;
  const asiento = { x: 0, v: 0 }, sacude = { x: 0, v: 0 }, ambar = new Color("#ff9d2e"), brasa = new Color("#ff1e0a");
  const V3 = new Vector3();

  const repartir = () => {
    n = lista.length; w = TAU / n; m = clavijasPor(n); s = w / m;
    const fino = Math.max(0.55, Math.min(1, 14 / n));
    nervios.count = n; clavijas.count = n * m;
    for (let i = 0; i < n; i++) nervios.setMatrixAt(i, M.makeRotationZ(-(i + 0.5) * w).scale(V3.set(fino, 1, fino)));
    for (let i = 0; i < n * m; i++) { const a = (i + 0.5) * s; clavijas.setMatrixAt(i, M.makeTranslation(Math.sin(a) * RP, Math.cos(a) * RP, 0)); }
    nervios.instanceMatrix.needsUpdate = clavijas.instanceMatrix.needsUpdate = true;
    mPremio.uniforms.m.value = w / 2;
    celda = Math.floor(ang / s + 0.5);
  };
  async function repintar() {
    const mio = ++turno, nueva = lista, d = await pintarCara(S, nueva, grano);
    if (vista.muerta || mio !== turno) return;
    // mismos objetos y mismas texturas: solo cambian los bytes (con la fila 0 abajo)
    for (const [t, b] of [[tC, d.base], [tO, d.orm], [tN, d.nor]]) { const f = S * 4, q = t.image.data; for (let y = 0; y < S; y++) q.set(b.subarray(y * f, (y + 1) * f), (S - 1 - y) * f); t.needsUpdate = true; }
    repartir();
    colocar();
    vista.repintar();
  }

  // --- perfil del giro: arranque, rozamiento, duda contra la última clavija y caída al centro del sector ---
  function lanzar(id, indice, ms, dir = 1) {
    const T = Math.max(0.6, ms / 1000), v0 = Math.max(0, vel * dir), vueltas = Math.max(2, Math.round(T * (feria ? 1.4 : 1.15)));
    const meta = -indice * w; // en sentido horario, el sector i está en i·w cuando ang = 0
    let falta = (meta - ang) * dir;
    falta = falta - Math.floor(falta / TAU) * TAU + vueltas * TAU;
    // en la feria coge impulso: se echa atrás un poco antes de salir (`atras`), nunca si ya venía lanzada con el dedo
    // la última clavija empieza a doblar la lengüeta a D3 + D2 del final
    const D3 = Math.max(0.004, s / 2 - ROCE), D2 = ROCE * 0.5, q = 2.2, Tf = Math.min(1.25, T * 0.3), v1 = (2 * D2 + q * D3) / Tf, T2 = (2 * D2) / v1, T3 = Tf - T2, T1 = T - Tf, D1 = falta - D2 - D3;
    const ua = Math.min(0.12, 0.45 / T1), kk = feria ? 2.9 : 2.1, B = (1 - ua) / (kk + 1), V = (D1 / T1 - (v0 * ua) / 2) / (ua / 2 + B);
    asiento.x = asiento.v = 0; gala = null;
    giro = { id, indice, t: 0, T, dir, a0: ang, falta, D1, D2, D3, T1, T2, T3, ua, kk, B, V, v0, q, fin: ang + dir * falta };
    sentido = dir; libre = false; ganador = null; cadena = 0;
  }
  /** Un toque durante el giro: frena ya, en el mismo sector que estaba decidido */
  function frenar() {
    if (!giro || giro.corto || giro.T - giro.t < 1.5) return false;
    const g = giro, v = Math.max(3, Math.abs(vel));
    let D = (g.fin - ang) * g.dir; D -= Math.floor(D / TAU) * TAU;
    while (D < v * 0.3) D += TAU;
    const T = Math.max(0.75, Math.min(1.35, (2.4 * D) / v));
    Object.assign(g, { corto: true, t: 0, T, a0: ang, falta: D, k: Math.max(2, (v * T) / D) }); g.fin = ang + g.dir * D;
    return true;
  }
  function enGiro(g, t) {
    if (g.corto) return g.falta * (1 - (1 - Math.min(1, t / g.T)) ** g.k);
    if (t < g.T1) {
      const u = t / g.T1, atras = feria && !g.v0 ? -0.17 * Math.sin(Math.PI * Math.min(1, t / 0.62)) ** 2 : 0;
      if (u < g.ua) { const z = u / g.ua, i = g.ua * (z ** 3 - z ** 4 / 2); return atras + g.T1 * (g.V * i + g.v0 * (u - i)); }
      const z = (u - g.ua) / (1 - g.ua);
      return atras + g.T1 * (((g.V + g.v0) * g.ua) / 2 + g.V * g.B * (1 - (1 - z) ** (g.kk + 1)));
    }
    t -= g.T1;
    if (t < g.T2) { const z = t / g.T2; return g.D1 + g.D2 * z * z - 0.012 * Math.sin(Math.PI * Math.min(1, z / 0.7)) ** 2; }
    return g.D1 + g.D2 + g.D3 * (1 - (1 - Math.min(1, (t - g.T2) / g.T3)) ** g.q);
  }
  function parar() {
    const g = giro;
    asiento.v = feria ? g.dir * (g.corto ? 1.5 : 0.8) : 0;
    ang = vuelta(g.fin); celda = Math.floor(ang / s + 0.5); vel = 0; giro = null; ganador = g.indice; fiesta = 0.0001;
    vista.alPasar({ tipo: "parada", id: g.id });
  }
  function clicar() {
    const c2 = Math.floor(ang / s + 0.5);
    if (c2 === celda) return;
    celda = c2;
    const t = performance.now();
    if (t - ultimoClic >= (feria ? 34 : 60) && (giro || libre || cogida)) { ultimoClic = t; vista.alPasar({ tipo: "clic", vel }); }
  }
  // la clavija manda mientras toca; al soltar, la lengüeta vuelve sola con su muelle
  function tension(dt) {
    const e = ang / s + 0.5, mm = 0.012, p = (e - Math.round(e)) * s * sentido; // p: la clavija más cercana a la vertical
    let vivo = dt > 0 ? muelle(leng, 0, dt, 900, 20) : false;
    if (p > -mm / RP && p < ROCE) {
      const th = Math.atan2(RP * Math.sin(p) + mm, PY - RP * Math.cos(p)) * sentido;
      if (th * sentido > leng.x * sentido) { leng.x = th; leng.v = 0; vivo = false; }
    }
    return vivo;
  }

  const colocar = () => {
    rueda.rotation.z = -(ang + asiento.x);
    pivote.rotation.z = leng.x - asiento.x * 1.4;
    if (feria) { obj.rotation.set(0, 0, sacude.x); barrido.value = Math.min(0.34, Math.max(0, Math.abs(vel) - 1.5) * 0.03); mCara.normalScale.setScalar(1 - Math.min(0.85, barrido.value * 4)); mPerla.emissive.lerpColors(ambar, brasa, Math.min(1, enojo + apuro * (0.5 + 0.5 * Math.sin(reloj * 6.3)))); }
    else obj.rotation.set(-0.02 + iy.x * 0.09, -0.27 + ix.x * 0.14, 0);
    const u = mPremio.uniforms;
    u.f.value = brillo.x * (1 - apagada); u.p.value = fiesta ? 0.45 * Math.exp(-fiesta * 1.1) * (0.5 + 0.5 * Math.cos(fiesta * 11)) : 0;
    if (ganador != null) u.c.value = ganador * w;
    resplandor.visible = brillo.x > 0.004;
    premio.intensity = brillo.x * (1 - apagada) * (0.9 + (fiesta ? 2.2 * Math.exp(-fiesta * 1.6) : 0));
    if (feria) { u.f.value = brillo.x * (1 - 0.2 * apagada); u.g.value = 0.1; sol.intensity = 1.15; u.h.value = hueco; premio.intensity = brillo.x * 0.12 + (fiesta ? 1.4 * Math.exp(-fiesta * 1.6) : 0); }
    else { escena.environmentIntensity = 1 - 0.45 * apagada; sol.intensity = 1.5 * (1 - 0.5 * apagada); }
    // luces: en reposo respiran; al girar corren en cadena; al ganar, destello general
    const corre = suave(sueno.x);
    for (let i = 0; i < PERLAS; i++) {
      const f = (i + 0.5) / PERLAS, cola_ = 1 - ((((f - cadena) * sentido) % 1) + 1) % 1, c2 = ((cola_ * 4) % 1 + 1) % 1;
      const carrera = Math.pow(c2, 3) * 1.5 + 0.06, base = 0.42 + (quieto ? 0 : 0.12 * Math.sin(reloj * 1.3 + i * 0.9));
      let L = entre(base, carrera, corre);
      if (brillo.x > 0) L = entre(L, fiesta && fiesta < 2.4 ? (Math.floor(fiesta * 7) % 2 === i % 2 ? 1.6 : 0.25) : 0.95, brillo.x * (1 - corre));
      if (feria && apagada) L = entre(L, f <= carga + 0.001 ? 1.25 + 0.2 * Math.sin(reloj * 5 - i * 0.7) * (quieto ? 0 : 1) : 0.09 + enojo * 0.9 + apuro * 0.35, apagada);
      else L *= 1 - apagada;
      perlas.luz.array[i] = L;
      halos.setColorAt(i, blanco.setRGB(L * 0.72, L * 0.6, L * 0.46));
    }
    perlas.luz.needsUpdate = true; halos.instanceColor.needsUpdate = true;
  };

  // --- arrastre circular: el ángulo se mide desde el centro de la rueda en pantalla ---
  const caja = feria?.caja || vista.canvas.parentElement || vista.canvas, dedo = { x: 0, y: 0, cx: 0, cy: 0 };
  const alBajar = (e) => { dedo.x = e.clientX; dedo.y = e.clientY; };
  caja.addEventListener("pointerdown", alBajar);
  // caja que envuelve todo el objeto, con las inclinaciones extremas
  const puntos = [];
  for (const giroY of [-0.41, -0.27, -0.13]) for (const giroX of [-0.11, 0.07]) {
    M.makeRotationX(giroX).multiply(new Matrix4().makeRotationY(giroY));
    for (let i = 0; i < 24; i++) for (const z of [-0.17, 0.12]) puntos.push(new Vector3(Math.sin((i / 24) * TAU) * 1.17, Math.cos((i / 24) * TAU) * 1.17, z).applyMatrix4(M));
    for (const x of [-1.25, 1.25]) for (const z of [-0.33, 0.33]) puntos.push(new Vector3(x, SUELO, z).applyMatrix4(M));
    puntos.push(new Vector3(0, 1.325, 0.13).applyMatrix4(M));
  }
  const DIR = new Vector3(0, 0.075, 1);
  repartir();

  return {
    escena, camara, obj, sol,
    get ang() { return ang; }, get vel() { return giro || cogida || libre || gala || sinfin ? vel : 0; }, get sentido() { return sentido; }, get sector() { return w; },
    /** Segundos que faltan para parar (Infinity si no hay giro) */
    get resta() { return giro ? giro.T - giro.t : Infinity; },
    frenar,
    cargar(k) { cargaMeta = k; if (quieto) carga = k; },
    fallo() { enojo = 1; sacude.v = 1.5; leng.v += 9; },
    apurar(k) { apuro = k; },
    vaciar(si) { huecoMeta = si ? 1 : 0; if (quieto) hueco = huecoMeta; },
    /** Vueltas de alegría: acaba justo donde estaba */
    celebrar(vueltas = 2, seg = 1.7) { if (!quieto && !giro) gala = { t: 0, T: seg, a0: ang, D: vueltas * TAU }; },
    girarSinFin(si) { sinfin = si && !quieto; },
    redim(a, b) { if (feria) return; encuadrar(camara, puntos, DIR, a / b, 0.93); },
    actualizar(v, primera) {
      modo = v.modo || "demo";
      const nueva = leer(v), f = nueva.map((q) => q.texto).join("|");
      if (f !== firma) { firma = f; lista = nueva; repintar(); if (!giro) ganador = null; }
      apagMeta = v.apagada ? 1 : 0;
      const g = v.giro;
      if (giro && v.ganador != null && giro.id === g?.id) { ang = vuelta(giro.fin); giro = null; vel = 0; ganador = v.ganador; } // la partida siguió sin esperar al dibujo
      if (g && g.id !== ultimoId) {
        ultimoId = g.id; hueco = huecoMeta = 0;
        const nn = lista.length, i = ((Math.round(g.indice) % nn) + nn) % nn;
        if (nn !== n) repartir();
        if (quieto) { ang = vuelta(-i * w); ganador = i; brillo.x = 1; giro = null; colocar(); vista.repintar(); vista.alPasar({ tipo: "parada", id: g.id }); }
        else lanzar(g.id, i, g.ms || 4000, Math.abs(vel) > 1 ? Math.sign(vel) : 1);
      } else if (!giro) {
        if (v.ganador == null) { if (modo === "juego" && !cola) ganador = null; } else if (ganador !== v.ganador) { ganador = v.ganador; if (primera || quieto) { ang = vuelta(-ganador * w); brillo.x = 1; } }
      }
      if (primera || quieto) { apagada = apagMeta; if (ganador == null) brillo.x = 0; colocar(); vista.repintar(); }
    },
    puntero(x, y) { mx = Math.max(-1, Math.min(1, x)); my = Math.max(-1, Math.min(1, y)); },
    arrastre(fase, dx, dy, dt) {
      if (giro) return;
      if (fase === "inicio") {
        const b = vista.canvas.getBoundingClientRect();
        V3.set(0, 0, 0.05).applyMatrix4(obj.matrixWorld).project(camara);
        dedo.cx = b.left + ((V3.x + 1) / 2) * b.width; dedo.cy = b.top + ((1 - V3.y) / 2) * b.height;
        cogida = true; libre = false; vel = 0; mx = my = 0; if (modo !== "juego") ganador = null;
      } else if (fase === "mueve" && cogida) {
        const rx = dedo.x - dedo.cx, ry = dedo.y - dedo.cy, r2 = Math.max(rx * rx + ry * ry, 900);
        const d = Math.max(-0.6, Math.min(0.6, (rx * dy - ry * dx) / r2));
        dedo.x += dx; dedo.y += dy;
        ang += d; if (Math.abs(d) > 0.0005) sentido = Math.sign(d);
        vel = vel * 0.55 + (d / (dt / 1000)) * 0.45;
        clicar();
      } else if (fase === "fin" && cogida) {
        cogida = false; libre = true;
        if (dt > 90) vel = 0;
        vel = Math.max(-16, Math.min(16, vel));
        if (Math.abs(vel) > 2.4) { if (modo === "juego") vista.alPasar({ tipo: "lanzar" }); else lanzar("demo", Math.floor(Math.random() * n), 3400, Math.sign(vel)); }
      }
    },
    pulsar() {
      if (modo === "juego" || giro) return;
      const act = Math.round(-ang / w), i = (((act + 1 + (yaPulsado++ * 5) % n) % n) + n) % n;
      if (quieto) { ang = vuelta(-i * w); ganador = i; brillo.x = 1; colocar(); vista.repintar(); } else lanzar("demo", i, 3000);
    },
    paso(dt) {
      if (quieto) { colocar(); return false; }
      let vivo = false;
      reloj += dt;
      if (giro) {
        giro.t += dt;
        const t = giro.t, a = ang;
        if (t >= giro.T) { ang = giro.fin; clicar(); parar(); }
        else { ang = giro.a0 + giro.dir * enGiro(giro, t); vel = dt > 0 ? (ang - a) / dt : vel; clicar(); }
        vivo = true;
      } else if (sinfin) { vel += (8.5 - vel) * Math.min(1, dt * 1.4); ang += vel * dt; sentido = 1; clicar(); vivo = true; }
      else if (gala) {
        gala.t += dt; const u = Math.min(1, gala.t / gala.T), a = ang;
        ang = gala.a0 + gala.D * (1 - (1 - u) ** 3); vel = dt > 0 ? (ang - a) / dt : 0; sentido = 1; clicar(); vivo = true;
        if (u >= 1) { ang = vuelta(ang); celda = Math.floor(ang / s + 0.5); gala = null; vel = 0; asiento.v = 0.6; }
      } else if (cogida) vivo = true;
      else if (libre) {
        // rozamiento y, casi parada, la lengüeta la acomoda entre dos clavijas
        const hueco = ang - Math.round(ang / s) * s;
        vel -= Math.sign(vel) * Math.min(Math.abs(vel), (0.5 + Math.abs(vel) * 0.75) * dt);
        if (Math.abs(vel) < 0.7) vel += (-hueco * 26 - vel * 5) * dt;
        ang += vel * dt; if (Math.abs(vel) > 0.05) sentido = Math.sign(vel);
        clicar(); vivo = true;
        if (Math.abs(vel) < 0.01 && Math.abs(hueco) < 0.002) { libre = false; vel = 0; }
      } else if (modo !== "juego" && !(fiesta && fiesta < 3.2)) { ganador = null; ang += dt * 0.085; sentido = 1; vel = 0; clicar(); vivo = true; }
      else vel = 0;
      if (tension(dt)) vivo = true;
      if (muelle(sueno, giro ? 1 : 0, dt, 30, 11)) vivo = true;
      if (sueno.x > 0.01) cadena += sentido * dt * (0.16 + Math.min(0.75, Math.abs(vel) * 0.045));
      if (muelle(brillo, ganador != null && !giro ? 1 : 0, dt, 40, 12.6)) vivo = true;
      if (feria) {
        carga += (cargaMeta - carga) * Math.min(1, dt * 7); enojo *= Math.exp(-dt * 3.4); hueco += (huecoMeta - hueco) * Math.min(1, dt * 5);
        muelle(asiento, 0, dt, 260, 9); muelle(sacude, 0, dt, 520, 11); vivo = true;
      }
      if (fiesta) { fiesta += dt; if (fiesta > 4) fiesta = 0; else vivo = true; }
      if (muelle(ix, mx, dt, 40, 10)) vivo = true;
      if (muelle(iy, my, dt, 40, 10)) vivo = true;
      if (Math.abs(apagada - apagMeta) > 0.002) { apagada += (apagMeta - apagada) * Math.min(1, dt * 5); vivo = true; } else apagada = apagMeta;
      colocar();
      return vivo;
    },
    fuera() { caja.removeEventListener("pointerdown", alBajar); },
  };
}
