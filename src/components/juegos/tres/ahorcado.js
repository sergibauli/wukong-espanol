// v34 · Puerta pailou (牌楼) de laca con seis faroles de seda: cada fallo apaga uno (la llama duda, se va y suelta su hilo de humo).
// valores: { modo, encendidos: 0–6, fiesta: contador, derrota, letras: seis hanzi } · sin avisos propios
// Con `agua` (altura del canal) la puerta va en la noche del Ahorcado (pages/juegos/ahorcado/noche3d.js): sin suelo ni luces
// propias, y el farol que se apaga se suelta, cae al agua y flota; avisa con vista.alCaer({ i, x, y, z }).
import {
  BufferGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Matrix4, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave } from "../../tres/motor.js";
import { alfaDe, desenfocar, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { conLuz, encuadrar, fundir, halo, junquillo, KAITI, laca, matHalo, mover, nubes, oro, sombraSuelo, TAU, tubo } from "./taller-feria.js";

const NF = 6, FX = [-1.66, -1.02, -0.32, 0.32, 1.02, 1.66]; // faroles: dos por vano
const COL = [-2.02, -0.67, 0.67, 2.02]; // columnas
const YS = 1.5, YC = 1.6; // canto inferior del dintel: laterales y central
const RF = 0.235, HF = 0.4; // farol
const entre = (a, b, t) => a + (b - a) * t;
const caja = (w, h, d, x, y, z, r = 0.02) => new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 0.3 ? 2 : 1, Math.min(r, h / 2.1, d / 2.1)).translate(x, y, z);
const cil = (r0, r1, h, x, y, z, n = 24) => new CylinderGeometry(r0, r1, h, n).translate(x, y, z);

// ---- Tejado: teja de canal vidriada, faldón cóncavo y esquinas que se levantan ----
function faldon(W, D, H, tejas, filas, sube) {
  const nu = tejas * 6, nv = filas * 2, pos = [], col = [], idx = [];
  const alto = (u, v) => H * (1 - v) ** 1.55 + sube * Math.abs(u) ** 5 * v * v;
  for (let j = 0; j <= nv; j++) {
    const fila = Math.min(filas - 1, j >> 1), v = j === nv ? 1 : ((j + 1) >> 1) / filas, escalon = j % 2 ? 0.014 : 0;
    for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1, f = (i / 6) % 1, lomo = Math.max(0, Math.sin(f * TAU)) * 0.028 - Math.max(0, -Math.sin(f * TAU)) * 0.006;
      const an = W * (0.9 + 0.1 * v + 0.015 * v * v);
      pos.push((u * an) / 2, alto(u, v) + lomo + escalon, v * D);
      const q = (0.62 + 0.38 * Math.max(0, Math.sin(f * TAU))) * (j % 2 ? 1 : 0.62) * (0.9 + 0.2 * Math.abs(Math.sin(fila * 12.9 + ((i / 6) | 0) * 78.2)));
      col.push(q, q, q);
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i, q = p + nu + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("color", new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { g, alto };
}

function tejado(x, y, W, D, H, tejas, sube) {
  const { g, alto } = faldon(W, D, H, tejas, 6, sube), oroG = [], verde = [], madera = [], caps = [];
  g.translate(x, y, 0);
  for (let i = 0; i < tejas; i++) { const u = ((i + 0.25) / tejas) * 2 - 1; caps.push([x + (u * W * 1.015) / 2, y + alto(u, 1) + 0.006, D + 0.004]); }
  const rib = (z, dy, r, m = 24) => tubo(Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * 2 - 1; return [x + (u * W * 1.015) / 2, y + alto(u, 1) + dy, z]; }), r, m, 6);
  oroG.push(rib(D - 0.012, -0.022, 0.013)); madera.push(rib(D - 0.05, -0.05, 0.034), rib(-D + 0.05, -0.05, 0.034));
  // limas: bajan por los costados y se rizan en la punta
  for (const s of [-1, 1]) {
    const l = Array.from({ length: 9 }, (_, i) => { const v = i / 8; return [x + (s * W * (0.9 + 0.1 * v + 0.015 * v * v)) / 2, y + alto(1, v) + 0.03, v * D]; }), f = l[8];
    l.push([f[0] + s * 0.05, f[1] + 0.045, D + 0.03], [f[0] + s * 0.075, f[1] + 0.11, D + 0.03], [f[0] + s * 0.05, f[1] + 0.155, D + 0.03]);
    verde.push(tubo(l, 0.024, 40, 7)); oroG.push(mover(new SphereGeometry(0.026, 10, 8), f[0] + s * 0.05, f[1] + 0.165, D + 0.03));
    // hastial y dragón de cumbrera (鸱吻), estilizado como voluta
    verde.push(tubo([[x + s * W * 0.4, y + H + 0.03, 0], [x + s * W * 0.445, y + H + 0.06, 0], [x + s * W * 0.462, y + H + 0.14, 0], [x + s * W * 0.43, y + H + 0.2, 0], [x + s * W * 0.395, y + H + 0.17, 0], [x + s * W * 0.41, y + H + 0.13, 0]], 0.03, 26, 7));
    oroG.push(mover(new SphereGeometry(0.02, 10, 8), x + s * W * 0.413, y + H + 0.14, 0.012));
  }
  verde.push(caja(W * 0.88, 0.075, 0.09, x, y + H + 0.03, 0, 0.02)); oroG.push(caja(W * 0.885, 0.018, 0.1, x, y + H + 0.012, 0, 0.008), caja(W * 0.87, 0.016, 0.07, x, y + H + 0.074, 0, 0.007));
  madera.push(caja(W * 0.92, 0.05, D * 1.5, x, y - 0.03, 0, 0.02));
  return { teja: [g], oroG, verde, madera, caps };
}

// Pintura de los dinteles (彩画): cartuchos azul y jade perfilados en oro
function pintura() {
  const W = 512, H = 96, c = lienzo(W, H), x = c.getContext("2d");
  x.fillStyle = "#12443a"; x.fillRect(0, 0, W, H);
  const rombo = (cx, a, b, col, g) => { x.beginPath(); x.moveTo(cx - a, H / 2); x.quadraticCurveTo(cx - a + 18, H / 2 - 4, cx - a + 26, H / 2 - b); x.lineTo(cx + a - 26, H / 2 - b); x.quadraticCurveTo(cx + a - 18, H / 2 - 4, cx + a, H / 2); x.quadraticCurveTo(cx + a - 18, H / 2 + 4, cx + a - 26, H / 2 + b); x.lineTo(cx - a + 26, H / 2 + b); x.quadraticCurveTo(cx - a + 18, H / 2 + 4, cx - a, H / 2); x.closePath(); if (col) { x.fillStyle = col; x.fill(); } x.lineWidth = g; x.stroke(); };
  x.strokeStyle = "#f0bd58";
  rombo(256, 150, 36, "#7d0a1e", 5); rombo(256, 132, 27, null, 2);
  for (const s of [-1, 1]) { rombo(256 + s * 205, 62, 36, "#123a63", 5); for (let k = 0; k < 3; k++) { x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * 0.42, r = 15 * (1 - i / 24); x[i ? "lineTo" : "moveTo"](256 + s * (180 + k * 26) + Math.cos(a) * r * 0.8, H / 2 + Math.sin(a) * r); } x.stroke(); } }
  x.lineWidth = 3.5;
  for (let k = -3; k <= 3; k++) { x.beginPath(); for (let i = 0; i <= 22; i++) { const a = i * 0.42 * (k % 2 ? -1 : 1) + (k % 2 ? Math.PI : 0), r = 17 * (1 - i / 25); x[i ? "lineTo" : "moveTo"](256 + k * 34 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } x.stroke(); }
  x.fillStyle = "#f0bd58"; x.fillRect(0, 2, W, 5); x.fillRect(0, H - 7, W, 5);
  const d = x.getImageData(0, 0, W, H).data, o = new Uint8Array(W * H * 4), a = new Float32Array(W * H);
  for (let i = 0; i < a.length; i++) { a[i] = suave((d[i * 4] - 150) / 70) * suave((d[i * 4 + 1] - 90) / 60); o[i * 4] = o[i * 4 + 3] = 255; o[i * 4 + 1] = 255 * entre(0.42, 0.28, a[i]); o[i * 4 + 2] = 255 * a[i] * 0.9; }
  const orm = textura(o, W, H), s = desenfocar(a, W, H, 1, 1).map((v) => v * 2);
  return new MeshPhysicalMaterial({ map: textura(new Uint8Array(d.buffer), W, H, { srgb: true, aniso: 8 }), roughnessMap: orm, metalnessMap: orm, normalMap: textura(normales(s, W, H), W, H, { aniso: 8 }), roughness: 1, metalness: 1, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.9 });
}

// Letrero lacado con 猜词 en pan de oro
function letrero(W, H) {
  const c = lienzo(W, H), x = c.getContext("2d");
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `700 ${H * 0.8}px ${KAITI}`;
  ["猜", "词"].forEach((l, i) => { const m = x.measureText(l); x.fillText(l, W * (i ? 0.72 : 0.28), H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); });
  const a = alfaDe(c), s = desenfocar(a, W, H, 2, 2), so = desenfocar(a, W, H, 7, 2), r = ruido(W, H, 9, 4, 4), b = new Uint8Array(W * H * 4), o = new Uint8Array(W * H * 4), al = new Float32Array(W * H);
  for (let i = 0; i < a.length; i++) {
    const q = i * 4, f = 1 - 0.5 * so[i];
    b[q] = entre(46 * f, 255, a[i]); b[q + 1] = entre(9 * f, 206 + 20 * r[i], a[i]); b[q + 2] = entre(17 * f, 112, a[i]);
    b[q + 3] = o[q] = o[q + 3] = 255; o[q + 1] = 255 * entre(0.22, 0.24 + 0.2 * r[i], a[i]); o[q + 2] = 255 * a[i] * 0.75; al[i] = s[i] * 7;
  }
  const orm = textura(o, W, H);
  return new MeshPhysicalMaterial({ map: textura(b, W, H, { srgb: true, aniso: 8 }), roughnessMap: orm, metalnessMap: orm, normalMap: textura(normales(al, W, H), W, H, { aniso: 8 }), roughness: 1, metalness: 1, clearcoat: 0.7, clearcoatRoughness: 0.1, emissive: "#ffb347", emissiveMap: textura(o.map((v, i) => (i % 4 === 3 ? 255 : a[i >> 2] * 255)), W, H), emissiveIntensity: 0.22 });
}

export function piedra(S) {
  const a = ruido(S, S, 5, 31, 6), f = ruido(S, S, 40, 8, 2), b = new Uint8Array(S * S * 4), al = new Float32Array(S * S);
  for (let i = 0; i < a.length; i++) { const v = 62 + 74 * a[i] + 34 * (f[i] - 0.5); b[i * 4] = v * 1.04; b[i * 4 + 1] = v * 0.97; b[i * 4 + 2] = v * 0.9; b[i * 4 + 3] = 255; al[i] = a[i] * 4 + f[i] * 1.6; }
  // juntas de sillería a matajunta
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const fila = Math.floor((y / S) * 2), jy = Math.abs(((y / S) * 2) % 1 - 0.5), jx = Math.abs((((x / S) + fila * 0.5) % 1) - 0.5), j = Math.min(0.5 - jy, (0.5 - jx) * 2);
    if (j < 0.022) { const i = y * S + x, k = 0.5 + 0.5 * (j / 0.022); al[i] -= 3 * (1 - k); for (let c = 0; c < 3; c++) b[i * 4 + c] *= k; }
  }
  return new MeshStandardMaterial({ map: textura(b, S, S, { srgb: true, repetir: true }), normalMap: textura(normales(al, S, S), S, S, { repetir: true }), roughness: 0.78, metalness: 0, envMapIntensity: 0.55 });
}

// ---- Farol: seda tensada sobre costillas; la luz viene de dentro ----
const NC = 18;
function cuerpoFarol() {
  const nu = NC * 4, nv = 14, pos = [], uv = [], idx = [], cos = [];
  for (let j = 0; j <= nv; j++) {
    const t = (j / nv) * 2 - 1, y = (t * HF) / 2, r0 = RF * (1 - Math.abs(t) ** 2.5 * 0.5);
    for (let i = 0; i <= nu; i++) {
      const f = (i / 4) % 1, tela = Math.sin(f * Math.PI), a = (i / nu) * TAU, r = r0 * (1 - 0.034 * tela * (1 - 0.4 * Math.abs(t)));
      pos.push(Math.sin(a) * r, y, Math.cos(a) * r);
      uv.push(Math.sin(a) * r / (RF * 2) + 0.5, y / (RF * 2) + 0.5); cos.push(1 - tela);
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i, q = p + nu + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setAttribute("aCos", new Float32BufferAttribute(cos, 1)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function atlas(S, letras) {
  const c = lienzo(S * 3, S * 2), x = c.getContext("2d");
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `700 ${S * 0.6}px ${KAITI}`;
  letras.forEach((l, i) => { const m = x.measureText(l); x.fillText(l, S * ((i % 3) + 0.5), S * ((i > 2 ? 1 : 0) + 0.5) + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); });
  const a = alfaDe(c), s = desenfocar(a, S * 3, S * 2, S / 26, 2), b = new Uint8Array(S * S * 24);
  for (let i = 0; i < a.length; i++) { b[i * 4] = a[i] * 255; b[i * 4 + 1] = Math.min(1, s[i] * 1.7) * 255; b[i * 4 + 3] = 255; }
  return b;
}

const matFarol = (mapa) => {
  const m = new MeshStandardMaterial({ color: "#c3142b", roughness: 0.5, metalness: 0, envMapIntensity: 0.55, emissive: "#ffffff" });
  m.userData.u = { atlas: { value: mapa } };
  m.onBeforeCompile = (s) => {
    s.uniforms.atlasF = m.userData.u.atlas;
    s.vertexShader = "attribute float aLuz, aIdx, aCos; varying float vLuz, vCos, vFr, vY; varying vec2 vA;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vLuz = aLuz; vCos = aCos; vY = position.y / ${(HF / 2).toFixed(3)}; vFr = position.z; vA = (vec2(mod(aIdx, 3.0), aIdx > 2.5 ? 0.0 : 1.0) + clamp(uv, 0.02, 0.98)) / vec2(3.0, 2.0);`);
    s.fragmentShader = "uniform sampler2D atlasF; varying float vLuz, vCos, vFr, vY; varying vec2 vA;\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      vec2 tl = texture2D(atlasF, vA).rg * smoothstep(0.02, 0.07, vFr);
      float on = clamp(vLuz, 0.0, 1.0), cost = smoothstep(0.55, 1.0, vCos);
      vec3 frio = vec3(0.062, 0.048, 0.054);
      diffuseColor.rgb = mix(frio, diffuseColor.rgb, 0.05 + 0.95 * on) * (1.0 - 0.45 * cost) * (1.0 - 0.5 * tl.y * (1.0 - tl.x));
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.2, 0.17, 0.14), vec3(1.0, 0.72, 0.26), on), tl.x);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float nv = saturate(dot(normal, normalize(vViewPosition))), g = pow(nv, 1.7);
      // la llama está abajo y en el centro: ahí la seda se vuelve naranja; hacia los bordes, rojo hondo
      float foco = g * exp(-pow((vY + 0.22) * 1.15, 2.0));
      vec3 seda = mix(vec3(0.13, 0.002, 0.006), vec3(0.62, 0.03, 0.012), g) + vec3(0.62, 0.2, 0.02) * foco * 0.62;
      seda *= 1.0 - 0.42 * cost; seda *= 1.0 - 0.7 * tl.y * (1.0 - tl.x);
      totalEmissiveRadiance = mix(seda, vec3(1.25, 0.68, 0.17), tl.x) * vLuz;`);
  };
  return m;
};

export default async function crear(vista, ini) {
  const agua = ini.agua ?? null, conAgua = agua !== null, quieto = vista.quieto, chico = (vista.px || 400) < 500;
  const escena = new Scene(), camara = new PerspectiveCamera(20, 1, 1, 60);
  const sol = new DirectionalLight("#ffe2ba", 1.5), noche = new HemisphereLight("#4f7be0", "#101a4a", 0);
  sol.position.set(-3, 5.4, 6.5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3.6, bottom: -2.4, near: 2, far: 16 });
  const obj = new Group(), alta = new Group(); // `alta`: lo que sube cuando el encuadre es vertical
  obj.add(alta);
  escena.add(obj, sol, noche);
  const vanos = [-1.34, 0, 1.34].map((x) => { const l = new PointLight("#ff9440", 0, 3.4, 1.5); l.position.set(x, 1.05, 0.62); if (!conAgua) alta.add(l); return l; });
  const malla = (g, m, padre, da = true) => { const q = new Mesh(g, m); q.castShadow = da; q.receiveShadow = true; padre.add(q); return q; };

  const mLaca = laca("#8a0c20", chico ? 128 : 256), mOro = oro({ roughness: 0.3 }), mPiedra = piedra(256);
  const mTeja = new MeshPhysicalMaterial({ color: "#186045", vertexColors: true, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.85 });
  const mVerde = new MeshPhysicalMaterial({ color: "#0f4733", roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 });
  await respiro();

  // --- basamento: dos escalones y basas de tambor ---
  const gBase = fundir([caja(4.86, 0.08, 1.36, 0, 0.04, 0, 0.018), caja(4.56, 0.075, 1.04, 0, 0.115, 0, 0.018), caja(1.0, 0.04, 0.2, 0, 0.02, 0.74, 0.012),
    ...COL.flatMap((x) => [caja(0.3, 0.07, 0.32, x, 0.185, 0, 0.02), new LatheGeometry([[0.12, 0], [0.142, 0.02], [0.146, 0.05], [0.128, 0.08], [0.1, 0.09], [0.094, 0.115], [0.07, 0.12]].map(([a, b]) => new Vector2(a, b)), 28).translate(x, 0.215, 0)])]);
  { const q = gBase.attributes, n = q.normal; for (let i = 0; i < n.count; i++) { const x = q.position.getX(i), y = q.position.getY(i), z = q.position.getZ(i), ay = Math.abs(n.getY(i)) > 0.6, ax = Math.abs(n.getX(i)) > 0.7; q.uv.setXY(i, (ax ? z : x) * 2.7, ay ? z * 2.7 : y * 6.4); } }
  const base = malla(gBase, mPiedra, obj); base.visible = !conAgua;

  // --- columnas (se estiran con el encuadre) ---
  const gCol = fundir(COL.map((x, i) => cil(0.062, 0.07, 1, x, 0.5, 0, 28))), cols = malla(gCol, mLaca, obj);
  cols.position.y = 0.3;
  malla(fundir(COL.map((x) => cil(0.075, 0.08, 0.05, x, 0.35, 0, 24))), mOro, obj, false);

  // --- parte alta: dinteles, letrero, ménsulas y tejados ---
  const madera = [], dorado = [], verde = [], tejas = [], caps = [];
  const vano = (x, w, y) => {
    dorado.push(caja(w, 0.016, 0.165, x, y + 0.004, 0, 0.006), caja(w, 0.016, 0.165, x, y + 0.146, 0, 0.006));
    madera.push(caja(w, 0.14, 0.15, x, y + 0.075, 0, 0.015));
    for (const s of [-1, 1]) { // cartelas caladas (雀替) bajo el dintel
      const px = x + s * (w / 2 - 0.02), l = [[0, -0.2], [-0.03, -0.12], [-0.09, -0.09], [-0.1, -0.045], [-0.17, -0.04], [-0.24, -0.012]].map(([a, b]) => [px + s * a, y + b, 0.02]);
      dorado.push(tubo(l, 0.011, 26, 6), mover(tubo(Array.from({ length: 12 }, (_, i) => { const a = i * 0.55, r = 0.034 * (1 - i / 15); return [Math.cos(a) * r * s, Math.sin(a) * r, 0]; }), 0.008, 20, 5), px - s * 0.045, y - 0.05, 0.02));
    }
  };
  vano(-1.345, 1.24, YS); vano(1.345, 1.24, YS); vano(0, 1.24, YC);
  // segundo dintel del vano central y mástiles que asoman
  madera.push(caja(1.42, 0.1, 0.15, 0, YC + 0.56, 0, 0.015)); dorado.push(caja(1.43, 0.014, 0.162, 0, YC + 0.51, 0, 0.006), caja(1.43, 0.014, 0.162, 0, YC + 0.612, 0, 0.006));
  for (const x of COL) { const y = Math.abs(x) < 1 ? YC + 0.62 : YS + 0.24; madera.push(cil(0.06, 0.062, y - YS + 0.1, x, (y + YS - 0.1) / 2, 0)); dorado.push(cil(0.071, 0.071, 0.028, x, (Math.abs(x) < 1 ? YC : YS) - 0.04, 0)); }
  const gPanel = fundir([[-1.345, YS], [1.345, YS], [0, YC]].map(([x, y]) => new PlaneGeometry(1.2, 0.118).translate(x, y + 0.075, 0.0765)));
  malla(gPanel, pintura(), alta, false);
  // letrero
  malla(new PlaneGeometry(0.98, 0.29).translate(0, YC + 0.33, 0.121), letrero(512, 152), alta, false);
  madera.push(caja(1.06, 0.36, 0.1, 0, YC + 0.33, 0.06, 0.03));
  dorado.push(...[-1, 1].flatMap((s) => [caja(1.07, 0.034, 0.05, 0, YC + 0.33 + s * 0.165, 0.112, 0.014), caja(0.034, 0.36, 0.05, s * 0.518, YC + 0.33, 0.112, 0.014)]));
  const [nm, no] = nubes([[-0.585, YC + 0.4, 0.06, 0.12, 1, 0], [-0.6, YC + 0.27, 0.07, 0.13, 1, 0], [0.585, YC + 0.4, 0.06, 0.12, -1, Math.PI], [0.6, YC + 0.27, 0.07, 0.13, -1, Math.PI]], 0.08);
  madera.push(nm); dorado.push(no);
  // tejados
  const TC = YC + 0.74, TS = YS + 0.32;
  for (const t of [tejado(0, TC, 1.95, 0.44, 0.36, 24, 0.13), tejado(-1.5, TS, 1.5, 0.38, 0.3, 19, 0.11), tejado(1.5, TS, 1.5, 0.38, 0.3, 19, 0.11)]) { tejas.push(...t.teja); dorado.push(...t.oroG); verde.push(...t.verde); madera.push(...t.madera); caps.push(...t.caps); }
  // perla en llamas sobre la cumbrera
  dorado.push(mover(new LatheGeometry([[0, 0], [0.05, 0.005], [0.055, 0.025], [0.025, 0.04], [0.045, 0.07], [0.05, 0.1], [0.03, 0.135], [0.008, 0.165], [0, 0.2]].map(([a, b]) => new Vector2(a, b)), 20), 0, TC + 0.43, 0));
  malla(fundir(madera), mLaca, alta); malla(fundir(dorado), mOro, alta, false); malla(fundir(verde), mVerde, alta, false);
  const gT = tejas.reduce((r, g) => { const n = g.toNonIndexed(); r.p.push(...n.attributes.position.array); r.n.push(...n.attributes.normal.array); r.c.push(...n.attributes.color.array); g.dispose(); n.dispose(); return r; }, { p: [], n: [], c: [] }), gTeja = new BufferGeometry();
  gTeja.setAttribute("position", new Float32BufferAttribute(gT.p, 3)); gTeja.setAttribute("normal", new Float32BufferAttribute(gT.n, 3)); gTeja.setAttribute("color", new Float32BufferAttribute(gT.c, 3));
  malla(gTeja, mTeja, alta).material.side = 2;
  await respiro();
  // tapas de teja (瓦当) y ménsulas (斗拱)
  const M = new Matrix4(), M2 = new Matrix4(), M3 = new Matrix4(), V = new Vector3(), V2 = new Vector3(), Q = new Quaternion(), U = new Vector3(1, 1, 1), C = new Color();
  const inst = (g, m, n, padre, da) => { const q = new InstancedMesh(g, m, n); q.castShadow = !!da; q.receiveShadow = true; q.frustumCulled = false; padre.add(q); return q; };
  const iCap = inst(fundir([new CylinderGeometry(0.0225, 0.0225, 0.014, 12).rotateX(Math.PI / 2), junquillo(0.0165, 0.005, 0.008, 10, 3)]), mOro, caps.length, alta);
  caps.forEach((p, i) => iCap.setMatrixAt(i, M.makeTranslation(...p)));
  const gMen = fundir([caja(0.05, 0.03, 0.1, 0, 0, 0.06, 0.008), caja(0.12, 0.026, 0.045, 0, 0.033, 0.1, 0.008), caja(0.045, 0.028, 0.16, 0, 0.034, 0.1, 0.008), caja(0.17, 0.024, 0.045, 0, 0.064, 0.15, 0.008)]);
  const men = [...Array.from({ length: 8 }, (_, i) => [-0.7 + i * 0.2, TC - 0.105]), ...[-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => [s * (0.87 + i * 0.21), TS - 0.125]))];
  const iMen = inst(gMen, new MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.6, envMapIntensity: 0.7 }), men.length, alta);
  men.forEach(([x, y], i) => { iMen.setMatrixAt(i, M.makeTranslation(x, y, 0.03)); iMen.setColorAt(i, C.set(i % 2 ? "#1c5a86" : "#1d7350")); });
  madera.length = 0;
  malla(fundir([caja(1.5, 0.1, 0.1, 0, TC - 0.075, 0, 0.01), ...[-1, 1].map((s) => caja(1.26, 0.13, 0.1, s * 1.4, TS - 0.1, 0, 0.01))]), mLaca, alta, false);
  if (!conAgua) obj.add(sombraSuelo(6.6, 2.9, 0.001, 0.8));

  // --- faroles: todo por instancias, cada pieza con la matriz de su péndulo ---
  let letras = "";
  const SA = chico ? 170 : 256, tAtlas = textura(new Uint8Array(SA * SA * 24), SA * 3, SA * 2, { aniso: 4 });
  const leerLetras = (v) => { const l = [...String(v.letras || "加油好运常在").trim()].slice(0, NF); while (l.length < NF) l.push("福"); return l; };
  const pintarLetras = (l) => { const b = atlas(SA, l), f = SA * 12, q = tAtlas.image.data; for (let y = 0; y < SA * 2; y++) q.set(b.subarray(y * f, (y + 1) * f), (SA * 2 - 1 - y) * f); tAtlas.needsUpdate = true; letras = l.join(""); };
  pintarLetras(leerLetras(ini));
  const gF = cuerpoFarol(), luzF = new InstancedBufferAttribute(new Float32Array(NF), 1);
  gF.setAttribute("aLuz", luzF); gF.setAttribute("aIdx", new InstancedBufferAttribute(Float32Array.from([0, 1, 2, 3, 4, 5]), 1));
  const faroles = inst(gF, matFarol(tAtlas), NF, alta, true);
  const perfil = (l, n = 28) => new LatheGeometry(l.map(([a, b]) => new Vector2(a, b)), n), h2 = HF / 2;
  const tapas = inst(fundir([perfil([[0.105, h2 - 0.022], [0.138, h2 - 0.016], [0.14, h2 + 0.004], [0.125, h2 + 0.014], [0.105, h2 + 0.034], [0.06, h2 + 0.044], [0.03, h2 + 0.075], [0, h2 + 0.08]]), perfil([[0, -h2 - 0.05], [0.04, -h2 - 0.048], [0.06, -h2 - 0.03], [0.115, -h2 - 0.022], [0.138, -h2 - 0.004], [0.138, -h2 + 0.012], [0.1, -h2 + 0.018]]),
    new CylinderGeometry(0.012, 0.012, 0.03, 8).translate(0, h2 + 0.09, 0), ...[...Array(8)].map((_, i) => mover(new SphereGeometry(0.011, 8, 6), Math.sin((i / 8) * TAU) * 0.13, h2 + 0.02, Math.cos((i / 8) * TAU) * 0.13))]), mOro, NF, alta);
  const mSeda = new MeshStandardMaterial({ color: "#b3122a", roughness: 0.62, emissive: "#5a0610", emissiveIntensity: 0.35, envMapIntensity: 0.6 });
  const cordon = inst(new CylinderGeometry(0.0085, 0.0085, 1, 8).translate(0, -0.5, 0), mSeda, NF, alta);
  const hebras = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 0.026 : 0.016; hebras.push(new CylinderGeometry(0.0065, 0.0055, 0.21, 5).translate(Math.sin(a) * r, -0.185, Math.cos(a) * r)); }
  const gB = fundir([...hebras, new CylinderGeometry(0.006, 0.006, 0.06, 6).translate(0, -0.02, 0), perfil([[0.034, -0.095], [0.036, -0.075], [0.022, -0.05], [0, -0.045]].map((p) => p), 14)]);
  const borlas = inst(gB, mSeda, NF, alta), cuentas = inst(new SphereGeometry(0.021, 14, 10), new MeshPhysicalMaterial({ color: "#2b9a63", roughness: 0.16, clearcoat: 1, emissive: "#0d4a2c", emissiveIntensity: 0.6 }), NF, alta);
  const halos = inst(new PlaneGeometry(1.5, 1.5), matHalo({ depthTest: true }), NF, alta); halos.receiveShadow = false; halos.renderOrder = 3;
  for (let i = 0; i < NF; i++) halos.setColorAt(i, C.set(0));
  // reflejo cálido de cada farol en la piedra
  const charcos = inst(new PlaneGeometry(1.15, 0.8).rotateX(-Math.PI / 2), matHalo({ map: halo([[0, "rgba(255,120,40,.62)"], [0.4, "rgba(255,90,24,.24)"], [1, "rgba(255,60,10,0)"]]) }), NF, obj); charcos.receiveShadow = false; charcos.renderOrder = 2; charcos.visible = !conAgua;
  for (let i = 0; i < NF; i++) { charcos.setMatrixAt(i, M.makeTranslation(FX[i], 0.153, 0.2)); charcos.setColorAt(i, C.set(0)); }
  // humo y chispas: bocanadas que se deshilachan
  const NH = 72, gH = new PlaneGeometry(1, 1), opH = new InstancedBufferAttribute(new Float32Array(NH), 1), chH = new InstancedBufferAttribute(new Float32Array(NH), 1);
  gH.setAttribute("aOp", opH); gH.setAttribute("aCh", chH);
  const humo = inst(gH, new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: "attribute float aOp, aCh; varying float o, c; varying vec2 q; void main(){ o = aOp; c = aCh; q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying float o, c; varying vec2 q; void main(){ float d = max(0.0, 1.0 - dot(q, q)); d = mix(d * d, pow(d, 4.0) * 1.6, c);
      gl_FragColor = vec4(mix(vec3(0.72, 0.69, 0.7), vec3(1.0, 0.72, 0.3) * 1.6, c), d * o);
      #include <colorspace_fragment>
    }`,
  }), NH, alta); humo.receiveShadow = false; humo.renderOrder = 4; humo.visible = false;
  const nubesH = Array.from({ length: NH }, () => ({ t: 9, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, f: 0, ch: 0 }));
  let sigH = 0;
  const soplar = (x, y, z, ch, d, vx, vy) => { Object.assign(nubesH[sigH = (sigH + 1) % NH], { t: 0, d, x, y, z, vx, vy, f: Math.random() * 6.3, ch }); };

  // ---- Estado ----
  const F = FX.map((x, i) => ({ x, y: Math.abs(x) < 1 && Math.abs(x) < 0.6 ? YC : YS, on: true, luz: 1, t: 9, salto: 0, a: { x: 0, v: 0 }, b: { x: 0, v: 0 }, q: { x: 0, v: 0 }, f: i * 1.7, humo: 0, l: 0.12, e: 1, cae: null }));
  let recoge = 0; // 0–1: los cordones se recogen para dejar pasar la barca
  let modo = ini.modo || "demo", fiesta = null, derrota = 0, metaD = 0, reloj = 0, guion = [], estira = 0, mx = 0, my = 0;
  const ix = { x: 0, v: 0 }, iy = { x: 0, v: 0 };

  const poner = (i, on, seco) => {
    const f = F[i];
    if (f.on === on && !seco) return;
    f.on = on; f.t = seco ? 9 : 0; f.humo = 0;
    if (seco) { f.luz = on ? 1 : 0; f.cae = null; }
    else if (on && f.cae) Object.assign(f.cae, { sube: 0, x0: f.cae.x, y0: f.cae.y, z0: f.cae.z, g0: f.cae.g });
    else { f.a.v += (i % 2 ? 1 : -1) * (on ? 0.35 : 1.25); f.b.v += on ? 0.3 : 0.9; f.q.v += on ? 0 : 2.2; }
  };
  const colocar = () => {
    if (!conAgua) obj.rotation.set(0.01 + iy.x * 0.035, -0.11 + ix.x * 0.13, 0);
    const suma = [0, 0, 0];
    F.forEach((f, i) => {
      const L = Math.max(0, f.luz);
      luzF.array[i] = L;
      suma[i >> 1] += L;
      // péndulo: el gancho está en el dintel y el farol cuelga del cordón
      Q.set(Math.sin(f.b.x / 2), 0, Math.sin(f.a.x / 2), 1).normalize();
      M.compose(V.set(f.x, f.y + 0.01, 0.02), Q, U);
      const l = f.l * (1 - 0.92 * recoge);
      cordon.setMatrixAt(i, M2.copy(M).scale(V.set(1, l * (f.cae ? 0.45 : 1), 1)));
      const e = f.e, cy = -l - (h2 + 0.09) * e;
      M2.copy(M).multiply(M3.makeTranslation(0, cy, 0)).scale(V.set(e, e, e));
      if (f.cae) {
        const c = f.cae, k = c.sube == null ? 0 : suave(c.sube);
        V.setFromMatrixPosition(M2);
        if (k) { c.x = entre(c.x0, V.x, k); c.y = entre(c.y0, V.y, k) + Math.sin(k * Math.PI) * 0.12; c.z = entre(c.z0, V.z, k) + Math.sin(k * Math.PI) * 0.3; c.g = c.g0 * (1 - k); }
        M2.compose(V.set(c.x, c.y, c.z), Q.setFromAxisAngle(V2.set(0.5, 0, 0.87), c.g), U).scale(V.set(e, e, e));
      }
      faroles.setMatrixAt(i, M2); tapas.setMatrixAt(i, M2);
      V.setFromMatrixPosition(M2); f.px = V.x; f.py = V.y; f.pz = V.z;
      halos.setMatrixAt(i, M.makeTranslation(V.x, V.y - 0.02, V.z + 0.27 * e).scale(V.set(e, e, e)));
      halos.setColorAt(i, C.setRGB(0.3 * L, 0.17 * L, 0.1 * L));
      charcos.setColorAt(i, C.setRGB(L * 0.6, L * 0.6, L * 0.6));
      // la borla va un poco por detrás del farol
      M2.multiply(M.makeTranslation(0, -h2 - 0.045, 0)).multiply(M.makeRotationZ(f.q.x));
      borlas.setMatrixAt(i, M2); cuentas.setMatrixAt(i, M2.multiply(M.makeTranslation(0, -0.03, 0)));
    });
    for (const q of [cordon, faroles, tapas, halos, borlas, cuentas]) q.instanceMatrix.needsUpdate = true;
    luzF.needsUpdate = halos.instanceColor.needsUpdate = charcos.instanceColor.needsUpdate = true;
    vanos.forEach((l, i) => { l.intensity = suma[i] * 0.55; });
    // derrota: se va la luz cálida y entra la noche azul
    const ap = suma.reduce((a, b) => a + b, 0) / 6;
    escena.environmentIntensity = entre(0.62 + 0.3 * Math.min(1, ap), 0.2, derrota);
    sol.intensity = entre(1.1 + 0.4 * Math.min(1, ap), 0.34, derrota);
    sol.color.setRGB(1, 0.76, 0.5).lerp(C.setRGB(0.3, 0.46, 1), derrota);
    noche.intensity = derrota * 2.6;
    let hay = false;
    nubesH.forEach((p, i) => {
      const u = p.t / p.d;
      if (u >= 1) { opH.array[i] = 0; return; }
      hay = true;
      const s = p.ch ? 0.05 * (1 - u * 0.6) : 0.055 + 0.24 * u;
      opH.array[i] = p.ch ? 1 - u * u : 0.62 * Math.min(1, u * 7) * (1 - u) ** 1.2; chH.array[i] = p.ch;
      humo.setMatrixAt(i, M.compose(V.set(p.x + (p.ch ? 0 : Math.sin(p.f * 0.3 + p.y * 7 + p.t * 1.6) * 0.055 * u), p.y, p.z), Q.identity(), V2.set(s, s * (p.ch ? 1 : 1.5), 1)));
    });
    humo.visible = hay;
    if (hay) opH.needsUpdate = chH.needsUpdate = humo.instanceMatrix.needsUpdate = true;
    return hay;
  };

  // ---- Encuadre: en vertical la puerta crece en altura y los faroles cuelgan a dos alturas ----
  const DIR = new Vector3(0, 0.05, 1);
  const alzar = (e) => {
    estira = e;
    alta.position.y = e; cols.scale.y = YS - 0.2 + e;
    F.forEach((f, i) => { const c = [-1.34, 0, 1.34][i >> 1]; f.l = 0.1 + e * (i % 2 ? 0.68 : 0.06); f.e = 1 + Math.min(0.45, e * 0.3); f.x = c + (FX[i] - c) * (1 - Math.min(0.34, e * 0.24)); });
    vanos.forEach((l) => { l.position.y = 1.05 - e * 0.4; });
    for (let i = 0; i < NF; i++) charcos.setMatrixAt(i, M.makeTranslation(FX[i], 0.153, 0.2)); charcos.instanceMatrix.needsUpdate = true;
  };
  const cajaPuntos = () => {
    const p = [];
    for (const g of [-0.25, 0.03]) for (const x of [0.035, -0.025]) {
      M.makeRotationX(x).multiply(M2.makeRotationY(g));
      for (const s of [-1, 1]) for (const [a, b, c] of [[2.46, 0, 0.75], [2.46, 0, -0.75], [2.33, TS + 0.27 + estira, 0.41], [1.05, TC + 0.32 + estira, 0.47], [0.9, TC + 0.58 + estira, 0], [0.05, TC + 0.63 + estira, 0]]) p.push(new Vector3(s * a, b, c).applyMatrix4(M));
    }
    return p;
  };
  alzar(0);

  return {
    escena, camara, grupo: obj, alzar,
    recoger(k) { recoge = k; },
    /** Todos encendidos al instante (la puerta que espera más adelante) */
    reponer() { guion = []; metaD = derrota = 0; F.forEach((_, i) => poner(i, true, true)); colocar(); },
    /** Un soplo de viento (fuerza con signo) */
    soplar(v) { F.forEach((f, i) => { f.a.v += v * (0.7 + 0.3 * Math.sin(i * 2.3)); f.b.v += Math.abs(v) * 0.5; }); },
    pulso(k) { F.forEach((f) => { if (f.on) { f.salto = Math.max(f.salto, k); f.b.v += k * 0.4; } }); },
    redim(a, b) { const r = a / b; alzar(Math.max(0, Math.min(2, 4.95 / r - 3.05))); encuadrar(camara, cajaPuntos(), DIR, r, 0.95); colocar(); },
    actualizar(v, primera) {
      modo = v.modo || "demo";
      const l = leerLetras(v);
      if (l.join("") !== letras) pintarLetras(l);
      metaD = v.derrota ? 1 : 0;
      const n = v.derrota ? 0 : modo === "demo" ? NF : Math.max(0, Math.min(NF, Math.round(v.encendidos ?? NF)));
      if (primera || quieto) { F.forEach((_, i) => poner(i, i < n, true)); derrota = metaD; guion = []; }
      else if (!guion.length || modo === "juego") {
        guion = [];
        // se apagan de derecha a izquierda y se encienden de izquierda a derecha, uno tras otro
        const cambian = F.map((f, i) => i).filter((i) => F[i].on !== i < n);
        const apaga = cambian.filter((i) => i >= n).reverse(), prende = cambian.filter((i) => i < n);
        apaga.forEach((i, k) => guion.push([reloj + k * 0.14, i, false])); prende.forEach((i, k) => guion.push([reloj + k * 0.16, i, true]));
      }
      const fi = v.fiesta || 0;
      if (fiesta != null && fi > fiesta && !quieto) celebrar();
      fiesta = fi;
      if (primera || quieto) { colocar(); vista.repintar(); }
    },
    puntero(x, y) {
      const nx = Math.max(-1, Math.min(1, x)), d = nx - mx;
      // el aire que mueve la mano empuja a los faroles cercanos
      if (Math.abs(d) < 0.7) F.forEach((f) => { const c = Math.exp(-(((f.x / 2.3 - nx) * 2.6) ** 2)); f.a.v += Math.max(-0.5, Math.min(0.5, d * 5)) * c; });
      mx = nx; my = Math.max(-1, Math.min(1, y));
    },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "mueve") { mx = Math.max(-1, Math.min(1, mx + (dx / (ancho || 300)) * 2)); F.forEach((f) => { f.a.v += Math.max(-0.4, Math.min(0.4, (dx / (ancho || 300)) * 5)); }); }
      else if (fase === "fin") mx = my = 0;
    },
    pulsar() {
      if (modo === "juego" || quieto) return;
      if (guion.length) return;
      for (let i = 0; i < NF; i++) { guion.push([reloj + i * 0.17, NF - 1 - i, false]); guion.push([reloj + 2.3 + i * 0.26, i, true]); }
      guion.push([reloj + 4.2, -1, true]);
    },
    paso(dt) {
      if (quieto) return false;
      reloj += dt;
      while (guion.length) { const k = guion.findIndex((g) => g[0] <= reloj); if (k < 0) break; const [, i, on] = guion.splice(k, 1)[0]; if (i < 0) celebrar(); else poner(i, on); }
      const viento = Math.sin(reloj * 0.62) * 0.5 + Math.sin(reloj * 1.13 + 1.2) * 0.35, calma = 1 - 0.6 * derrota;
      F.forEach((f, i) => {
        f.t += dt;
        const L = f.l + 0.38, k = 9.8 / (L * 2.2); // péndulo (escala de la maqueta)
        const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
        for (let s = 0; s < n; s++) {
          f.a.v += (-k * Math.sin(f.a.x) - 0.75 * f.a.v + (viento * 0.3 + 0.16 * Math.sin(reloj * 1.7 + f.f)) * calma) * h; f.a.x += f.a.v * h;
          f.b.v += (-k * Math.sin(f.b.x) - 0.9 * f.b.v + 0.12 * Math.sin(reloj * 0.9 + f.f * 1.3) * calma) * h; f.b.x += f.b.v * h;
          f.q.v += (-42 * f.q.x - 3.2 * f.q.v - (-k * Math.sin(f.a.x) - 0.75 * f.a.v) * 0.9) * h; f.q.x += f.q.v * h;
        }
        const tope = Math.min(0.17, 0.13 / L);
        if (Math.abs(f.a.x) > tope) { f.a.x = Math.sign(f.a.x) * tope; f.a.v *= -0.3; }
        f.q.x = Math.max(-0.6, Math.min(0.6, f.q.x));
        if (conAgua) soltarse(f, i, dt);
        f.salto *= Math.exp(-dt * 2.6);
        if (f.on) {
          const u = f.t, sube = u > 1.2 ? 1 : suave(u / 0.16) * (1 + 0.75 * Math.exp(-u * 4.5) * Math.cos(u * 9));
          f.luz = sube * (1 + 0.045 * Math.sin(reloj * 5.1 + f.f * 3) + 0.03 * Math.sin(reloj * 11.7 + f.f)) + f.salto;
        } else {
          // la llama duda, se agarra una última vez y se va; queda la brasa un instante
          const u = f.t, duda = u < 0.62 ? 0.55 + 0.45 * Math.sin(u * 41 + f.f) * Math.sin(u * 23) : 0;
          f.luz = u < 0.62 ? duda * (1 - 0.55 * suave(u / 0.62)) : 0.42 * Math.exp(-(u - 0.62) * 5.5);
          if (f.luz < 0.004) f.luz = 0;
          if (u > 0.6 && u < 2.4 && (f.humo += dt) > 0.085) { f.humo = 0; soplar(f.px + (Math.random() - 0.5) * 0.01, f.py + (h2 + 0.1) * f.e, f.pz + 0.13, 0, 2.1, 0.02 + f.a.v * 0.1, 0.34); }
        }
      });
      for (const p of nubesH) if (p.t < p.d) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= p.ch ? 1 : 1 - 0.25 * dt; if (p.ch) p.vy -= 0.9 * dt; }
      muelle(ix, mx, dt, 34, 9.5); muelle(iy, my, dt, 34, 9.5);
      derrota += (metaD - derrota) * Math.min(1, dt * 2.4);
      colocar();
      return true; // el viento no para
    },
  };

  // La llama se va, el cordón cede y el farol cae al canal, donde se queda flotando de lado. Al reencenderse vuelve a su gancho.
  function soltarse(f, i, dt) {
    if (!f.on && !f.cae && f.t > 0.55 && f.t < 5) f.cae = { x: f.px, y: f.py, z: f.pz, g: 0, vy: 0.25, vg: 0, moja: 0, sube: null, lado: i % 2 ? 1 : -1 };
    const c = f.cae; if (!c) return;
    if (c.sube != null) { c.sube += dt / 0.85; if (c.sube >= 1) f.cae = null; return; }
    const nivel = agua - estira + 0.07;
    if (!c.moja) {
      c.vy -= 5.4 * dt; c.y += c.vy * dt; c.g += c.lado * 0.7 * dt;
      if (c.y <= nivel) { c.moja = 1e-3; c.vy *= 0.42; vista.alCaer?.({ i, x: c.x, y: agua, z: c.z }); }
    } else {
      c.moja += dt; const h = Math.min(dt, 0.03);
      c.vy += (-46 * (c.y - nivel - Math.sin(reloj * 1.3 + i) * 0.012) - 4.2 * c.vy) * h; c.y += c.vy * h;
      c.vg += (-9 * (c.g - c.lado * (1.12 + 0.08 * Math.sin(reloj * 0.9 + i * 2))) - 2.6 * c.vg) * h; c.g += c.vg * h;
      c.z += 0.05 * dt * Math.exp(-c.moja * 0.12); c.x += Math.sin(reloj * 0.4 + i) * 0.006 * dt;
    }
  }

  function celebrar() {
    F.forEach((f, i) => {
      if (!f.on) return;
      f.salto = 0.95; f.a.v += (i % 2 ? 1 : -1) * 0.75 + (Math.random() - 0.5) * 0.3; f.b.v += 0.5;
      for (let k = 0; k < 6; k++) soplar(f.px + (Math.random() - 0.5) * 0.2, f.py + (Math.random() - 0.3) * 0.25, f.pz + 0.27, 1, 0.7 + Math.random() * 0.5, (Math.random() - 0.5) * 0.7, 0.35 + Math.random() * 0.5);
    });
  }
}
