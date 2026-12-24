// v34 · «Los cuatro tesoros del estudio»: pincel, tinta, papel y tintero sobre la mesa. Al elegir un tipo de texto el pincel
// moja en el tintero y escribe su hanzi trazo a trazo; mientras descansa, sigue al puntero con el peso de la mano.
import {
  CanvasTexture, CatmullRomCurve3, DirectionalLight, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PlaneGeometry, RingGeometry, Scene, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { alfaDe, desenfocar, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { HANZI, pisada, recorrido } from "./hanzi.js";

const PAPEL = 2.0, CAJA = 1.36, TINTERO = [1.86, -0.12], POZO = [1.86, 0.14], LARGO = 0.34; // LARGO: cerdas
const vRep = new Vector3();
const V = (x, y, z) => new Vector3(x, y, z);

function madera(W, H) { // zitan: veta fina, larga y casi recta sobre madera muy oscura
  const a = ruido(W, H, 3, 8, 4), b = ruido(W, H, 32, 3, 3), col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), alt = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = i * 4, onda = a[y * W + ((x * 0.5) | 0)], fibra = b[y * W + ((x * 0.06) | 0)], poro = b[y * W + ((x * 0.18 + 90) % W | 0)];
    const v = 0.5 + 0.5 * Math.sin((y / H) * 60 + onda * 9), f = 0.5 + 0.26 * v + (fibra - 0.5) * 0.9 - (poro > 0.66 ? 0.16 : 0);
    col[k] = Math.max(0, 92 * f); col[k + 1] = Math.max(0, 27 * f); col[k + 2] = Math.max(0, 20 * f); col[k + 3] = orm[k] = orm[k + 3] = 255;
    orm[k + 1] = 255 * (0.42 + 0.22 * (1 - fibra)); orm[k + 2] = 0; alt[i] = fibra * 1.1 - (poro > 0.66 ? 0.5 : 0);
  }
  const o = { repetir: true, aniso: 8 };
  return { map: textura(col, W, H, { ...o, srgb: true }), roughnessMap: textura(orm, W, H, o), normalMap: textura(normales(alt, W, H, 0.5), W, H, o) };
}
function piedra(S, talla) { // pizarra duan, con nubes talladas si se pide
  const r = ruido(S, S, 8, 12, 6), col = new Uint8Array(S * S * 4), alt = new Float32Array(S * S);
  let t = null;
  if (talla) { const c = lienzo(S), x = c.getContext("2d", { willReadFrequently: true }); talla(x, S); t = desenfocar(alfaDe(c), S, S, 2, 2); }
  for (let i = 0; i < r.length; i++) {
    const f = 0.75 + (r[i] - 0.5) * 0.9 + (t ? t[i] * 0.35 : 0), k = i * 4;
    col[k] = 84 * f; col[k + 1] = 76 * f; col[k + 2] = 88 * f; col[k + 3] = 255; alt[i] = r[i] * 3 + (t ? t[i] * 9 : 0);
  }
  const o = { repetir: true };
  return { map: textura(col, S, S, { ...o, srgb: true }), normalMap: textura(normales(alt, S, S), S, S, o) };
}
function bambu(W, H) { // 湘妃竹: fibra, nudos y lunares
  const c = lienzo(W, H), x = c.getContext("2d", { willReadFrequently: true });
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#c98f3c"); g.addColorStop(0.5, "#dcae5c"); g.addColorStop(1, "#b9772c");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  let s = 77; const az = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${az() > 0.5 ? "90,45,10" : "255,225,150"},${0.05 + az() * 0.1})`; x.fillRect(az() * W, 0, 0.6 + az() * 1.6, H); }
  for (let i = 0; i < 46; i++) { const px = az() * W, py = az() * H, r = 2 + az() * 9; for (const [k, a] of [[1.5, 0.18], [1, 0.42], [0.55, 0.4]]) { x.fillStyle = `rgba(74,28,10,${a})`; x.beginPath(); x.ellipse(px, py, r * k * 0.7, r * k, 0.2, 0, 7); x.fill(); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const rect = (s, x, y, w, h, r) => { s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };

export default async function crearEscritorio(vista, ini) {
  const quieto = vista.quieto, S = (vista.px || 400) > 420 ? 1024 : 512;
  const escena = new Scene(), camara = new PerspectiveCamera(26, 2, 0.1, 30);
  escena.environmentIntensity = 0.5;
  const sol = new DirectionalLight("#ffe9c8", 2.9);
  sol.position.set(-2.8, 4.6, -1.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -3.6, right: 3.6, top: 2.6, bottom: -2.6, near: 1, far: 11 });
  sol.shadow.radius = 4; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.015;
  const relleno = new DirectionalLight("#ffd9a8", 0.7);
  relleno.position.set(2, 3, 5);
  escena.add(sol, relleno);
  const mesa = new Group();
  escena.add(mesa);
  const sombra = (o) => { o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return o; };

  // --- mesa ---
  const tm = madera(512, 512);
  for (const t of Object.values(tm)) { t.wrapS = t.wrapT = 1002; t.repeat.set(2, 2); } // en espejo: sin costura
  const tabla = new Mesh(new PlaneGeometry(12, 8), new MeshStandardMaterial({ ...tm, roughness: 1, metalness: 0, envMapIntensity: 0.8 }));
  tabla.rotation.x = -Math.PI / 2; tabla.receiveShadow = true;
  mesa.add(tabla);
  await respiro();

  // --- papel xuan con cuadrícula 米字格 ---
  const fondo = lienzo(S), xf = fondo.getContext("2d"), u = S / PAPEL, m0 = (PAPEL - CAJA) / 2;
  { // grano y fibras
    const a = ruido(S, S, 7, 3, 6), d = xf.createImageData(S, S); let s = 991; const az = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (let i = 0; i < a.length; i++) { const v = (a[i] - 0.5) * 22 + (az() - 0.5) * 6; d.data[i * 4] = 255 + v * 0.7; d.data[i * 4 + 1] = 247 + v * 0.7; d.data[i * 4 + 2] = 226 + v * 0.8; d.data[i * 4 + 3] = 255; }
    xf.putImageData(d, 0, 0);
    for (let i = 0; i < 110; i++) { xf.strokeStyle = `rgba(150,110,60,${0.06 + az() * 0.12})`; xf.lineWidth = 0.6 + az(); const px = az() * S, py = az() * S, q = az() * 6.3; xf.beginPath(); xf.moveTo(px, py); xf.quadraticCurveTo(px + Math.cos(q) * 14, py + Math.sin(q) * 14, px + Math.cos(q + 0.9) * 26, py + Math.sin(q + 0.9) * 26); xf.stroke(); }
    xf.strokeStyle = "rgba(178,30,38,.72)"; xf.lineWidth = u * 0.014;
    const o = (m0 - 0.1) * u, L = (CAJA + 0.2) * u;
    xf.strokeRect(o, o, L, L); xf.lineWidth = u * 0.006; xf.strokeRect(o - u * 0.035, o - u * 0.035, L + u * 0.07, L + u * 0.07);
    xf.strokeStyle = "rgba(178,30,38,.36)"; xf.setLineDash([u * 0.045, u * 0.035]); xf.lineWidth = u * 0.007;
    for (const [a1, b1, c1, d1] of [[0, 0.5, 1, 0.5], [0.5, 0, 0.5, 1], [0, 0, 1, 1], [1, 0, 0, 1]]) { xf.beginPath(); xf.moveTo(o + a1 * L, o + b1 * L); xf.lineTo(o + c1 * L, o + d1 * L); xf.stroke(); }
  }
  const cT = lienzo(S), xt = cT.getContext("2d"), cM = lienzo(S / 2), xm = cM.getContext("2d");
  const tTinta = new CanvasTexture(cT), tMoja = new CanvasTexture(cM);
  tTinta.colorSpace = SRGBColorSpace; tTinta.anisotropy = 8;
  const gp = new PlaneGeometry(PAPEL, PAPEL, 40, 40).rotateX(-Math.PI / 2), pp = gp.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) / (PAPEL / 2), z = pp.getZ(i) / (PAPEL / 2); pp.setY(i, 0.01 + 0.13 * Math.max(0, (x + z - 1.5) / 0.5) ** 2 + 0.09 * Math.max(0, (-x + z - 1.6) / 0.4) ** 2 + 0.004 * Math.sin(x * 6 + z * 4)); }
  gp.computeVertexNormals();
  const papel = new Mesh(gp, new MeshPhysicalMaterial({ map: tTinta, roughnessMap: tMoja, roughness: 1, metalness: 0, envMapIntensity: 1.35, side: 2 }));
  papel.rotation.y = 0.035;
  sombra(papel); mesa.add(papel);
  // segundo pliego debajo, girado: el papel no es una pegatina
  const otro = new Mesh(new PlaneGeometry(PAPEL * 1.02, PAPEL * 1.02).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#e9d6ab", roughness: 0.95 }));
  otro.position.set(-0.05, 0.004, 0.03); otro.rotation.y = -0.05; otro.receiveShadow = true; mesa.add(otro);
  await respiro();

  // --- tintero ---
  const mPiedra = new MeshPhysicalMaterial({ ...piedra(256), roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const mTalla = new MeshPhysicalMaterial({ ...piedra(256, (x, s) => {
    x.strokeStyle = "#fff"; x.lineWidth = s * 0.022; x.lineCap = "round";
    for (const [cx, cy, r, d] of [[0.22, 0.45, 0.13, 1], [0.44, 0.6, 0.11, -1], [0.62, 0.42, 0.14, 1], [0.82, 0.6, 0.11, -1]]) { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 10, k = r * (1 - i / 48); x.lineTo((cx + d * Math.cos(a) * k) * s, (cy + Math.sin(a) * k) * s); } x.stroke(); }
    for (const y of [0.8, 0.87]) { x.beginPath(); x.moveTo(0.06 * s, y * s); x.bezierCurveTo(0.35 * s, (y - 0.05) * s, 0.65 * s, (y + 0.05) * s, 0.94 * s, y * s); x.stroke(); }
  }), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.45 });
  const tintero = new Group(), TW = 1.02, TH = 1.36;
  const contorno = rect(new Shape(), -TW / 2, -TH / 2, TW, TH, 0.2), hueco = new Path();
  // 砚堂 con hombros de luna: ancho abajo, estrecho arriba
  hueco.moveTo(-0.34, -0.52); hueco.quadraticCurveTo(-0.4, -0.52, -0.4, -0.44); hueco.lineTo(-0.4, 0.06); hueco.bezierCurveTo(-0.4, 0.34, -0.2, 0.36, 0, 0.3); hueco.bezierCurveTo(0.2, 0.36, 0.4, 0.34, 0.4, 0.06); hueco.lineTo(0.4, -0.44); hueco.quadraticCurveTo(0.4, -0.52, 0.34, -0.52); hueco.closePath();
  contorno.holes.push(hueco);
  const plana = (g, k = 1) => { const q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) * k + 0.5, q.getY(i) * k + 0.5); return g.rotateX(-Math.PI / 2); };
  const brocal = new Mesh(plana(new ExtrudeGeometry(contorno, { depth: 0.12, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.032, bevelSegments: 6, curveSegments: 20 })), mPiedra);
  brocal.position.y = 0.1;
  const base = new Mesh(new RoundedBoxGeometry(TW + 0.02, 0.13, TH + 0.02, 5, 0.06), mPiedra); base.position.y = 0.066;
  const friso = new Mesh(new PlaneGeometry(0.8, 0.26).rotateX(-Math.PI / 2), mTalla); friso.position.set(0, 0.2535, -0.51);
  const tOla = textura(normales(ruido(128, 128, 2, 41, 2).map((q) => q * 26), 128, 128), 128, 128, { repetir: true }); // superficie viva: refleja la sala a jirones
  const mTinta = new MeshPhysicalMaterial({ color: "#07070c", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.13, envMapIntensity: 0.8, normalMap: tOla, clearcoatNormalMap: tOla });
  const charco = new Mesh(plana(new ShapeGeometry(new Shape(hueco.getPoints(24)))), mTinta); charco.position.y = 0.176; 
  const ondas = [0, 1].map(() => { const o = new Mesh(new RingGeometry(0.8, 1, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#cdb89a", transparent: true, opacity: 0, depthWrite: false })); o.position.set(POZO[0] - TINTERO[0], 0.1745, POZO[1] - TINTERO[1]); return o; });
  tintero.add(base, brocal, friso);
  sombra(tintero);
  charco.receiveShadow = true;
  tintero.add(charco, ...ondas);
  tintero.position.set(TINTERO[0], 0, TINTERO[1]); tintero.rotation.y = -0.05;
  mesa.add(tintero);

  // --- barra de tinta, dorada en una cara ---
  const cB = lienzo(256, 128), xb = cB.getContext("2d");
  xb.fillStyle = "#121015"; xb.fillRect(0, 0, 256, 128); xb.strokeStyle = xb.fillStyle = "#e8b64c"; xb.lineWidth = 4; xb.strokeRect(12, 12, 232, 104); xb.lineWidth = 1.6; xb.strokeRect(19, 19, 218, 90);
  xb.lineWidth = 3.5; for (const [cx, d] of [[70, 1], [186, -1]]) { xb.beginPath(); for (let i = 0; i <= 50; i++) { const a = (i / 50) * 11, k = 34 * (1 - i / 58); xb.lineTo(cx + d * Math.cos(a) * k, 64 + Math.sin(a) * k); } xb.stroke(); }
  xb.beginPath(); xb.moveTo(98, 88); xb.quadraticCurveTo(128, 30, 158, 88); xb.stroke();
  const tBarra = new CanvasTexture(cB); tBarra.colorSpace = SRGBColorSpace;
  const mBarra = new MeshPhysicalMaterial({ color: "#17141a", roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const barra = new Group(), taco = new Mesh(new RoundedBoxGeometry(0.62, 0.12, 0.25, 4, 0.03), mBarra), cara = new Mesh(new PlaneGeometry(0.57, 0.2).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map: tBarra, roughness: 0.32, metalness: 0.45, clearcoat: 0.5 }));
  cara.position.y = 0.061; barra.add(taco, cara); barra.position.set(1.62, 0.06, 0.92); barra.rotation.y = 0.32; sombra(barra); mesa.add(barra);

  // --- pisapapeles y descanso de porcelana con otro pincel ---
  const mOro = new MeshStandardMaterial({ color: "#ffc55c", metalness: 1, roughness: 0.25 });
  const pisa = new Group(), mJade = new MeshPhysicalMaterial({ color: "#2f8f63", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, emissive: "#0a3a22", emissiveIntensity: 0.5 });
  pisa.add(new Mesh(new RoundedBoxGeometry(1.5, 0.09, 0.15, 4, 0.03), mJade));
  for (const x of [-0.66, 0.66]) { const a = new Mesh(new RoundedBoxGeometry(0.06, 0.105, 0.165, 3, 0.02), mOro); a.position.x = x; pisa.add(a); }
  const pomo = new Mesh(new SphereGeometry(0.055, 20, 14), mOro); pomo.scale.y = 0.8; pomo.position.y = 0.07; pisa.add(pomo);
  pisa.position.set(0, 0.06, -0.9); pisa.rotation.y = 0.04; sombra(pisa); mesa.add(pisa);

  const monte = new Shape(); monte.moveTo(-0.46, 0);
  for (const [x, y, v] of [[-0.36, 0.2, 0.1], [-0.18, 0.31, 0.17], [0, 0.4, 0.2], [0.18, 0.31, 0.17], [0.36, 0.2, 0]]) { monte.quadraticCurveTo(x - 0.075, y, x, y); monte.quadraticCurveTo(x + 0.06, y, x + 0.09, v || 0); }
  monte.closePath();
  const mPorce = new MeshPhysicalMaterial({ color: "#f3f1e9", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }), mAzul = new MeshPhysicalMaterial({ color: "#1c4fa0", roughness: 0.2, clearcoat: 1 });
  const cerro = new Group(), gM = new ExtrudeGeometry(monte, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 6, curveSegments: 10 }); gM.translate(0, 0.03, -0.05);
  cerro.add(new Mesh(gM, mPorce));
  for (const [y, w] of [[0.05, 0.4], [0.1, 0.33]]) cerro.add(new Mesh(new TubeGeometry(new CatmullRomCurve3([-1, -0.6, -0.2, 0.2, 0.6, 1].map((q, i) => V(q * w, y + (i % 2) * 0.03, 0.089))), 40, 0.007, 6), mAzul));

  // --- pincel. Origen en la punta; el mango sube por +Y ---
  const tBambu = bambu(256, 1024), mMango = new MeshPhysicalMaterial({ map: tBambu, roughness: 0.34, clearcoat: 0.85, clearcoatRoughness: 0.12 });
  const mCuerno = new MeshPhysicalMaterial({ color: "#1b0c08", roughness: 0.2, clearcoat: 1 }), mLaca = new MeshPhysicalMaterial({ color: "#a10f1c", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 });
  const perfil = (p, m, n = 40) => new Mesh(new LatheGeometry(p.map((v) => new Vector2(...v)), n), m);
  const mangos = () => {
    const g = new Group();
    g.add(perfil([[0.062, LARGO - 0.03], [0.074, LARGO], [0.078, LARGO + 0.1], [0.07, LARGO + 0.15], [0.055, LARGO + 0.17]], mCuerno));
    // caña con sus nudos
    const p = []; const y0 = LARGO + 0.165, H = 1.42;
    for (let i = 0; i <= 70; i++) { const t = i / 70; let r = 0.05 + 0.004 * Math.sin(t * 5); for (const n of [0.3, 0.68]) r += 0.011 * Math.exp(-(((t - n) * 60) ** 2)) - 0.005 * Math.exp(-(((t - n - 0.018) * 60) ** 2)); p.push([r, y0 + t * H]); }
    g.add(perfil(p, mMango));
    const f = y0 + H;
    g.add(perfil([[0.05, f - 0.01], [0.064, f], [0.066, f + 0.1], [0.05, f + 0.15], [0.02, f + 0.17], [0, f + 0.172]], mLaca));
    for (const y of [LARGO + 0.012, LARGO + 0.12, f + 0.008, f + 0.098]) { const a = new Mesh(new TorusGeometry(y > 1 ? 0.0655 : 0.078, 0.007, 8, 32).rotateX(Math.PI / 2), mOro); a.position.y = y; g.add(a); }
    const lazo = new Mesh(new TubeGeometry(new CatmullRomCurve3([V(0, f + 0.16, 0), V(0.05, f + 0.25, 0), V(0, f + 0.34, 0), V(-0.05, f + 0.25, 0), V(0, f + 0.16, 0)]), 30, 0.008, 6), mLaca);
    g.add(lazo);
    return g;
  };
  const uCerda = { doblez: { value: new Vector3() }, aplasta: { value: 0 }, tinta: { value: 0 } };
  const cerda = (u2) => {
    const p = [[0, 0]]; for (let i = 1; i <= 30; i++) { const t = i / 30; p.push([0.004 + 0.076 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.5) ** 1.35 * (1 - 0.16 * Math.max(0, t - 0.6) / 0.4), t * LARGO]); }
    const m = new MeshPhysicalMaterial({ color: "#e9dcc0", roughness: 0.75 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u2);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 doblez; uniform float aplasta; varying float vT; varying float vA;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vT = clamp(position.y / ${LARGO.toFixed(2)}, 0.0, 1.0); vA = atan(position.z, position.x);
          float k = pow(1.0 - vT, 1.7);
          transformed.xz *= 1.0 + aplasta * 1.6 * sin(vT * 3.1416);
          transformed.y += aplasta * k; transformed += doblez * k;`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float tinta; varying float vT; varying float vA;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          float pelo = 0.82 + 0.18 * sin(vA * 46.0 + vT * 5.0);
          float moj = 1.0 - smoothstep(tinta - 0.07, tinta + 0.08 + 0.05 * sin(vA * 17.0), vT);
          diffuseColor.rgb = mix(diffuseColor.rgb * pelo, vec3(0.008, 0.007, 0.012), moj);`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.16, 1.0 - smoothstep(tinta - 0.07, tinta + 0.07, vT));");
    };
    return new Mesh(new LatheGeometry(p.map((v) => new Vector2(...v)), 40), m);
  };
  const pincel = new Group(); // posición = punta
  pincel.add(cerda(uCerda), mangos());
  sombra(pincel); mesa.add(pincel);
  const quietoP = new Group(), uQ = { doblez: { value: new Vector3() }, aplasta: { value: 0 }, tinta: { value: 0.0 } };
  uQ.tinta.value = -0.3;
  quietoP.add(cerda(uQ), mangos()); quietoP.scale.setScalar(0.82); quietoP.rotation.set(Math.PI / 2 - 0.13, 0, 0.0); quietoP.position.set(0, 0.2, -0.86);
  const conjunto = new Group(); conjunto.add(cerro, quietoP); cerro.scale.setScalar(1); quietoP.position.x = 0.09; cerro.position.z = 0.05;
  conjunto.position.set(-1.72, 0, 0.0); conjunto.rotation.y = 0.16; sombra(conjunto); mesa.add(conjunto);
  await respiro();

  // --- escritura ---
  const xP = (x) => (x / 100 - 0.5) * CAJA, REPOSO = V(0.92, 0.42, 0.62);
  let guion = [], total = 0, reloj = -1, hecho = 0, actual = null, cola = false, humedo = 0, onda = -1, goteo = 0, primera = true, tiempo = 0, hayPuntero = false, quietud = 0;
  const p = REPOSO.clone(), vel = V(0, 0, 0), meta = REPOSO.clone(), incl = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 } }, prieta = { x: 0, v: 0 }, dob = V(0, 0, 0), pun = { x: 0, y: 0 }, cam = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } }, prev = V(0, 0, 0);
  let distancia = 6;

  const papelLimpio = () => { xt.setTransform(1, 0, 0, 1, 0, 0); xt.drawImage(fondo, 0, 0); xm.globalAlpha = 1; xm.fillStyle = "#fff"; xm.fillRect(0, 0, S / 2, S / 2); tTinta.needsUpdate = tMoja.needsUpdate = true; };
  const estampar = (q, sec) => {
    const o = m0 * u, e = CAJA * u;
    xt.fillStyle = "rgba(12,9,14,.97)"; pisada(xt, q, o, o, e);
    // halo: la tinta corre un poco por la fibra
    xt.fillStyle = "rgba(40,32,38,.05)"; pisada(xt, [q[0], q[1], q[2] * 1.28], o, o, e);
    if (sec > 0.62) { // 飞白: al agotarse la tinta asoman hilos de papel
      xt.strokeStyle = `rgba(246,234,206,${(sec - 0.62) * 0.55})`; xt.lineWidth = 0.7 * (S / 512);
      const r = (q[2] / 100) * e * 0.5, X = o + (q[0] / 100) * e, Y = o + (q[1] / 100) * e;
      for (const k of [-0.62, -0.18, 0.34, 0.7]) { xt.beginPath(); xt.moveTo(X + r * k - 1, Y - r * k * 0.7); xt.lineTo(X + r * k + 1, Y - r * k * 0.7 + 1); xt.stroke(); }
    }
    xm.fillStyle = "#1c1c1c"; pisada(xm, q, o / 2, o / 2, e / 2);
  };
  function escribir(c) {
    // el guion: a qué hora está la punta en cada sitio. y = altura sobre el papel; g = presión
    guion = []; let t = 0;
    const pon = (dt, x, y, z, g = 0, extra) => { t += dt; guion.push({ t, x, y, z, g, ...extra }); };
    guion.push({ t: 0, x: p.x, y: p.y, z: p.z, g: 0 });
    pon(0.42, POZO[0], 0.62, POZO[1]);
    pon(0.24, POZO[0], 0.16, POZO[1], 7, { moja: true });
    pon(0.2, POZO[0] - 0.1, 0.17, POZO[1] - 0.16, 10); pon(0.2, POZO[0] + 0.06, 0.17, POZO[1] - 0.05, 8);
    pon(0.26, POZO[0] - 0.06, 0.6, POZO[1]);
    const trazos = HANZI[c].map((q) => recorrido(q, 22)), largo = (q) => q.reduce((s, a, i) => s + (i ? Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) : 0), 0);
    const suma = trazos.reduce((s, q) => s + largo(q), 0), v = suma / 2.9; // todos los caracteres tardan parecido
    let fin = [xP(95), xP(20)];
    trazos.forEach((q, n) => {
      const a = q[0], ax = xP(a[0]), az = xP(a[1]), lejos = Math.hypot(ax - fin[0], az - fin[1]);
      const viaje = n ? 0.1 + lejos * 0.12 : 0.34;
      pon(viaje * 0.6, (ax + fin[0]) / 2 + (n ? 0 : 0.2), n ? 0.1 + lejos * 0.12 : 0.34, (az + fin[1]) / 2);
      pon(viaje * 0.4, ax, 0.03, az, 0);
      pon(0.05, ax, 0.012, az, a[2], { pisa: a, sec: 0 });
      const L = largo(q); let hecha = 0;
      for (let i = 1; i < q.length; i++) {
        const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); hecha += d;
        const esquina = q[i + 1] && Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) > 0 ? 1 : 1.6; // se demora al rematar
        pon((d / v) * esquina * (0.75 + 0.5 * Math.cos((hecha / L) * Math.PI * 2) ** 2), xP(q[i][0]), 0.012, xP(q[i][1]), q[i][2], { pisa: q[i], sec: (hecha / L) * (0.55 + 0.45 * (n / trazos.length)) });
      }
      fin = [xP(q.at(-1)[0]), xP(q.at(-1)[1])];
      pon(0.07, fin[0], 0.09, fin[1], 0);
    });
    pon(0.55, REPOSO.x, REPOSO.y, REPOSO.z);
    total = t; reloj = 0; hecho = 1; uCerda.tinta.value = Math.min(uCerda.tinta.value, 0.2);
  }
  const deGolpe = (c) => { papelLimpio(); for (const q of HANZI[c]) { const r = recorrido(q, 24); r.forEach((a, i) => estampar(a, i / r.length)); } tTinta.needsUpdate = tMoja.needsUpdate = true; };
  const empezar = () => { papelLimpio(); escribir(actual); quietud = 0; };

  function colocar(dt) {
    // el mango se queda atrás respecto a la punta: eso es lo que da peso
    const ax = Math.max(-0.42, Math.min(0.42, vel.x * 0.11)), az = Math.max(-0.42, Math.min(0.42, vel.z * 0.11));
    if (dt) { muelle(incl.x, az, dt, 60, 9); muelle(incl.z, -ax, dt, 60, 9); }
    pincel.position.copy(p);
    pincel.rotation.set(-0.3 + incl.x.x * -0.9, 0, -0.34 - incl.z.x * -0.9, "XYZ");
    const g = Math.max(0, prieta.x) / 10, cede = g * 0.1;
    pincel.position.y -= cede * 0.75;
    uCerda.aplasta.value = cede;
    if (dt) { const l = Math.hypot(vel.x, vel.z) || 1, f = Math.min(1, l / 0.5) * cede * 1.5; dob.lerp(tmp.set((-vel.x / l) * f, 0, (-vel.z / l) * f), Math.min(1, dt * 16)); }
    uCerda.doblez.value.copy(dob);
    const e = 0.92 - cam.y.x * 0.05, a = cam.x.x * 0.09;
    camara.position.set(Math.sin(a) * Math.cos(e) * distancia + 0.1, Math.sin(e) * distancia, Math.cos(a) * Math.cos(e) * distancia + 0.06);
    camara.lookAt(0.1 + corre, 0.05, 0.06);
  }
  const tmp = V(0, 0, 0); let corre = 0;

  papelLimpio();
  return {
    escena, camara,
    redim(W, H) {
      const asp = W / H, tg = Math.tan((13 * Math.PI) / 180);
      // apaisado: se ven los cuatro tesoros; estrecho: papel, pincel y tintero
      distancia = Math.max(1.98 / tg / 2 + 0.55, (asp > 1.9 ? 4.9 : 3.9) / 2 / tg / asp); corre = asp > 1.9 ? 0 : 0.4;
      colocar(0);
    },
    actualizar(v) {
      quietud = 0;
      if (primera) {
        primera = false; actual = v.hanzi;
        if (!actual) { uCerda.tinta.value = 0.15; colocar(0); return; }
        if (quieto || v.escrito) { deGolpe(actual); uCerda.tinta.value = 0.5; } else cola = true;
        colocar(0); vista.repintar(); return;
      }
      if (v.hanzi !== actual) {
        actual = v.hanzi;
        if (!actual) { reloj = -1; papelLimpio(); } else if (quieto) deGolpe(actual); else empezar();
      }
      vista.repintar();
    },
    despues() { if (cola) { cola = false; empezar(); } },
    puntero(x, y) { pun.x = Math.max(-1, Math.min(1, x)); pun.y = Math.max(-1, Math.min(1, y)); hayPuntero = !!(x || y); quietud = 0; },
    arrastre(fase, dx, dy, dt, ancho) { quietud = 0; if (fase === "mueve") { hayPuntero = true; pun.x = Math.max(-1, Math.min(1, pun.x + (dx / ancho) * 2)); pun.y = Math.max(-1, Math.min(1, pun.y + dy / 150)); } else if (fase === "fin") hayPuntero = false; },
    pulsar() { if (!actual) return; if (quieto) { deGolpe(actual); vista.repintar(); } else empezar(); },
    paso(dt) {
      if (quieto) { colocar(0); return false; }
      tiempo += dt; prev.copy(p);
      if (reloj >= 0) {
        reloj += dt;
        while (hecho < guion.length && guion[hecho].t <= reloj) {
          const a = guion[hecho];
          if (a.pisa) { // rellena entre pisadas para que el trazo no se vea a cuentas
            const b = guion[hecho - 1].pisa || a.pisa, n = Math.max(1, Math.ceil(Math.hypot(a.pisa[0] - b[0], a.pisa[1] - b[1]) / 0.9));
            for (let i = 1; i <= n; i++) estampar([b[0] + ((a.pisa[0] - b[0]) * i) / n, b[1] + ((a.pisa[1] - b[1]) * i) / n, b[2] + ((a.pisa[2] - b[2]) * i) / n], a.sec);
            tTinta.needsUpdate = tMoja.needsUpdate = true; humedo = 1;
          }
          if (a.moja) onda = 0;
          hecho++;
        }
        const b = guion[Math.min(hecho, guion.length - 1)], a = guion[Math.max(0, hecho - 1)], k = b === a ? 1 : tramo(reloj, a.t, b.t), s = b.pisa ? k : suave(k);
        p.set(a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s, a.z + (b.z - a.z) * s);
        prieta.x = a.g + (b.g - a.g) * k;
        if (onda >= 0 && onda < 0.5) uCerda.tinta.value += (0.62 - uCerda.tinta.value) * Math.min(1, dt * 7); else uCerda.tinta.value = Math.max(0.3, uCerda.tinta.value - dt * 0.05);
        if (reloj >= total) { reloj = -1; vel.set(0, 0, 0); }
      } else {
        // en reposo: suspendido sobre el papel, busca al puntero con muelle
        if (hayPuntero) meta.set(pun.x * 1.55 + corre, 0.34, pun.y * 0.86 + 0.1); else meta.copy(REPOSO);
        meta.y += Math.sin(tiempo * 1.5) * 0.02;
        const n = Math.ceil(dt / 0.008), h = dt / n;
        for (let i = 0; i < n; i++) { tmp.copy(meta).sub(p).multiplyScalar(26).addScaledVector(vRep, -6.6); vRep.addScaledVector(tmp, h); p.addScaledVector(vRep, h); }
        muelle(prieta, 0, dt, 90, 14);
      }
      if (dt) { tmp.copy(p).sub(prev).divideScalar(dt); vel.lerp(tmp, Math.min(1, dt * 14)); if (reloj >= 0) vRep.copy(vel).multiplyScalar(0.5); }
      if (humedo > 0) { // seca: el brillo se apaga poco a poco
        goteo += dt;
        if (goteo > 0.12) { goteo = 0; xm.globalAlpha = 0.045; xm.fillStyle = "#949494"; xm.fillRect(0, 0, S / 2, S / 2); xm.globalAlpha = 1; tMoja.needsUpdate = true; if (reloj < 0) humedo -= 0.02; }
      }
      if (onda >= 0) {
        onda += dt;
        ondas.forEach((o, i) => { const q = Math.max(0, Math.min(1, (onda - i * 0.22) / 1.1)); o.scale.setScalar(0.05 + q * 0.3); o.material.opacity = q > 0 && q < 1 ? 0.5 * (1 - q) : 0; });
        if (onda > 1.5) onda = -1;
      }
      muelle(cam.x, hayPuntero ? pun.x : 0, dt, 30, 9); muelle(cam.y, hayPuntero ? pun.y : 0, dt, 30, 9);
      colocar(dt);
      quietud = reloj >= 0 || humedo > 0 ? 0 : quietud + dt;
      return quietud < 20;
    },
  };
}
