// v34 · Mapa mental hecho bonsái (盆景): tronco retorcido de bronce, ramas de esmalte y fichas de jade colgando con palabra y hanzi.
// valores: { modo }. Por cada rama corre un pulso de luz hasta su ficha; pulsar() hace crecer el árbol de nuevo, rama a rama.
import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Group, InstancedMesh, MeshPhysicalMaterial, Object3D, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, IcosahedronGeometry } from "three";
import { suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import {
  KAI, TAU, azar, brote, cargarFuentes, encuadrar, extruir, greca, halo, letrero, luzPrincipal, malla, mano, matLaca, matPbr, mezcla, oro, oroVivo, pbr, poligono, pon, relieveDe, rincones, sueloSombra, texHalo, tope, torno,
} from "./utiles-demo.js";

const V = (x, y, z) => new Vector3(x, y, z);
// palabra, hanzi, esmalte, brillo, puntos de la rama (desde el tronco) y largo del hilo
const RAMAS = [
  ["casa", "家", "#c21a30", "#ff6a5a", [[0.02, 1.02, 0.02], [-0.35, 1.08, 0.18], [-0.78, 1.0, 0.24], [-1.2, 1.11, 0.2]], 0.13, 0.26],
  ["comer", "吃", "#e07a14", "#ffb24a", [[0.13, 1.3, 0], [0.48, 1.18, 0.2], [0.84, 1.24, 0.3], [1.2, 1.16, 0.26]], 0.16, 0.36],
  ["rojo", "红", "#a01f86", "#ff7ade", [[0.0, 1.62, 0], [-0.3, 1.82, 0.1], [-0.66, 1.9, 0.24], [-0.98, 2.07, 0.36]], 0.12, 0.5],
  ["tú", "你", "#1d54b8", "#6ab0ff", [[0.05, 1.78, 0], [0.34, 1.96, 0.06], [0.66, 2.02, 0.2], [0.98, 2.2, 0.3]], 0.12, 0.6],
  ["hoy", "今天", "#0f8a86", "#62f2e6", [[-0.02, 1.9, 0.02], [-0.16, 2.12, 0.16], [-0.34, 2.36, 0.26], [-0.5, 2.5, 0.32]], 0.1, 0.7],
  ["feliz", "快乐", "#d9a215", "#ffe27a", [[0.02, 1.96, 0.02], [0.14, 2.2, 0.16], [0.28, 2.46, 0.26], [0.44, 2.6, 0.32]], 0.1, 0.8],
];

/** Tubo leñoso: sección irregular con nudos y estrías que se enroscan. */
function lena(curva, rad, nu, nv, giro, semilla, rugoso = 0.16) {
  const fr = curva.computeFrenetFrames(nu, false), pos = [], uv = [], idx = [], P = new Vector3(), z = azar(semilla), fa = Array.from({ length: 5 }, () => z() * TAU);
  for (let i = 0; i <= nu; i++) {
    const u = i / nu; curva.getPointAt(u, P);
    for (let j = 0; j <= nv; j++) {
      const b = (j / nv) * TAU, e = b + u * giro;
      const q = rad(u, b) * (1 + rugoso * (0.55 * Math.sin(e * 3 + fa[0]) + 0.35 * Math.sin(e * 5 + fa[1] + u * 9) + 0.22 * Math.sin(e * 9 + fa[2] - u * 14) + 0.3 * Math.sin(u * 23 + fa[3]) * Math.sin(b + fa[4])));
      const n = fr.normals[i], m = fr.binormals[i], c = Math.cos(b) * q, s = Math.sin(b) * q;
      pos.push(P.x + n.x * c + m.x * s, P.y + n.y * c + m.y * s, P.z + n.z * c + m.z * s); uv.push(u * 3, (j / nv) * 2 + (u * giro) / TAU);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = i * (nv + 1) + j, s = p + nv + 1; idx.push(p, p + 1, s, s, p + 1, s + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.paso = nv * 6; g.userData.nu = nu;
  return g;
}
const curvaDe = (p) => new CatmullRomCurve3(p.map((q) => V(...q)), false, "catmullrom", 0.6);

/** Corteza de bronce viejo: grietas a lo largo con oro en las crestas. */
function corteza(S) {
  const a = ruido(S, S, 3, 5, 5), b = ruido(S, S, 8, 9, 4), al = new Float32Array(S * S);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { const v = Math.abs(Math.sin((y / S) * TAU * 5 + a[i] * 9 + b[i] * 3)); al[i] = (v ** 0.6 * 0.75 + b[i] * 0.5) * (S / 70); }
  const r = rincones(al, S, S, S / 60, 0.55);
  return pbr(S, S, (o, i) => { const h = al[i] / (S / 70), c = suave((h - 0.78) / 0.34), k = 1 - 0.75 * r[i]; o.r = mezcla(58, 226, c) * k; o.g = mezcla(30, 150, c) * k; o.b = mezcla(16, 62, c) * k; o.ru = mezcla(0.62, 0.3, c); o.me = mezcla(0.55, 1, c); o.al = al[i]; o.ao = 1 - 0.5 * r[i]; }, { repetir: true });
}

const FW = 0.22, FH = 0.27; // media ficha
function atlas(S) {
  // 3 × 2 fichas de jade con marco de esmalte; una franja de abajo es oro para los cantos
  const w = S, h = S, c = lienzo(w, h), x = c.getContext("2d", { willReadFrequently: true }), cw = w / 3, ch = h * 0.44, e = cw / (FW * 2 + 0.03), f = lienzo(w, h), y = f.getContext("2d", { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = y.strokeStyle = "#fff"; x.lineJoin = "round";
  RAMAS.forEach(([es, zh], i) => {
    const cx = ((i % 3) + 0.5) * cw, cy = (Math.floor(i / 3) + 0.5) * ch, rr = (X, m, g) => { X.lineWidth = g * e; X.beginPath(); X.roundRect(cx - (FW - m) * e, cy - (FH - m) * e, (FW - m) * 2 * e, (FH - m) * 2 * e, 0.05 * e); X.stroke(); };
    rr(x, 0.012, 0.02); rr(x, 0.052, 0.008); rr(y, 0.033, 0.026);
    letrero(x, zh, cx, cy - 0.062 * e, 0.3 * e, zh.length > 1 ? 0.19 * e : 0.235 * e, KAI);
    letrero(x, es, cx, cy + 0.142 * e, 0.3 * e, (/[jpqgyúfz]/.test(es) ? 0.112 : 0.084) * e, "'Plus Jakarta Sans', sans-serif", 800);
  });
  x.fillRect(0, h * 0.92, w, h * 0.08);
  const T = relieveDe(c, 0.007 * e, 0.009 * e), esm = f.getContext("2d").getImageData(0, 0, w, h).data, rin = rincones(T.al, w, h, 0.012 * e, 1 / (0.009 * e)), n = ruido(w, h, 6, 21, 6), n2 = ruido(w, h, 9, 4, 4), col = RAMAS.map((r) => new Color(r[2]).convertLinearToSRGB()).map((q, i) => { const m = RAMAS[i][2]; return [1, 3, 5].map((k) => parseInt(m.slice(k, k + 2), 16)); });
  return pbr(w, h, (o, i, px, py) => {
    const g = T.a[i], s = esm[i * 4 + 3] / 255 * (1 - g), k = col[Math.min(5, Math.floor(px / cw) + 3 * Math.min(1, Math.floor(py / ch)))], v = suave((n[i] - 0.3) / 0.42), veta = Math.max(0, 1 - Math.abs(n2[i] - 0.5) * 12) ** 2 * 0.35, oc = 1 - 0.7 * rin[i];
    // jade oscuro: el oro de las letras se lee de lejos
    let r = mezcla(3, 14, v) + veta * 46, gg = mezcla(34, 74, v) + veta * 62, b = mezcla(22, 48, v) + veta * 50;
    r = mezcla(r, k[0], s) * oc; gg = mezcla(gg, k[1], s) * oc; b = mezcla(b, k[2], s) * oc;
    o.r = mezcla(r, 255, g); o.g = mezcla(gg, 214, g); o.b = mezcla(b, 122, g); o.ru = mezcla(0.24, 0.25, g); o.me = g; o.al = T.al[i];
  }, { aniso: 8 });
}

export default async function crear(vista) {
  const quieto = vista.quieto, S = (vista.px || 400) > 500 ? 1024 : 512;
  await cargarFuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 40);
  luzPrincipal(escena, { pos: [-2.6, 5.2, 4], int: 2.3, r: 2.3 });
  escena.environmentIntensity = 0.95;
  const mesa = new Group(); escena.add(mesa);
  sueloSombra(mesa, { an: 3.6, fo: 2.6, op: 0.8, lado: 7 });
  const mOro = oroVivo(oro(256), 0.06), mLaca = matLaca(256, { tono: "#7c0a1b", polvo: 0.003 }), dor = [], z = azar(77);

  // --- bandeja de laca con borde de oro, patas de nube y greca ---
  const BW = 1.16, BD = 0.66, planta = (d, r = 0.2) => poligono([[-BW + d, -BD + d], [BW - d, -BD + d], [BW - d, BD - d], [-BW + d, BD - d]], r);
  const capa = (f, g, b, y) => pon(extruir(f, g, b, { seg: 4 }), [0, y, 0], [-Math.PI / 2, 0, 0]);
  const borde = planta(-0.05, 0.24); borde.holes.push(planta(0.05, 0.18)); const hueca = planta(0, 0.21); hueca.holes.push(planta(0.07, 0.17));
  mesa.add(malla([capa(planta(0.12, 0.2), 0.08, 0.03, 0.1), capa(hueca, 0.24, 0.03, 0.14)], mLaca));
  dor.push(capa(borde, 0.045, 0.02, 0.36), capa(planta(0.08, 0.2), 0.03, 0.012, 0.085));
  for (const a of [-1, 1]) for (const b of [-1, 1]) dor.push(pon(torno([[0, 0.12], [0.1, 0.12], [0.12, 0.08], [0.075, 0.045], [0.06, 0.03], [0.09, 0.012], [0.085, 0], [0, 0]], 24), [a * (BW - 0.26), 0, b * (BD - 0.2)]));
  { // greca de oro en el frente
    const w = 1024, h = 90, c = lienzo(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.strokeStyle = "#fff"; x.lineWidth = 6; greca(x, 10, 16, w - 20, h - 32, 24); const T = relieveDe(c, 3, 5), rin = rincones(T.al, w, h, 5, 0.26);
    const m = oroVivo(matPbr(pbr(w, h, (o, i) => { const g = T.a[i], s = 1 - 0.65 * rin[i]; o.r = mezcla(96 * s, 255, g); o.g = mezcla(6 * s, 204, g); o.b = mezcla(20 * s, 108, g); o.ru = 0.28; o.me = g; o.al = T.al[i]; }), { clearcoat: 0.5 }), 0.08);
    const f = new PlaneGeometry(1.8, 0.15); mesa.add(malla([pon(f, [0, 0.262, BD + 0.0025])], m, 2)); }
  // musgo: montículos con grano; arena de oro y rocas de letrado
  const n1 = ruido(128, 128, 12, 6, 4), mMusgo = matPbr(pbr(256, 256, (o, i, x, y) => { const v = n1[(y >> 1) * 128 + (x >> 1)] * 0.7 + z() * 0.5; o.r = 22 + 52 * v; o.g = 66 + 78 * v; o.b = 26 + 26 * v; o.ru = 0.9; o.al = v * 5; }, { repetir: true }), { envMapIntensity: 0.6 }); mMusgo.metalness = 0;
  const monte = (cx, cz, rx, rz, al, s) => { const g = new SphereGeometry(1, 34, 14, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = p.getZ(i), k = 1 + 0.09 * Math.sin(x * 7 + s) * Math.sin(q * 6 + s * 2) + 0.05 * Math.sin(x * 15 + q * 13 + s); p.setXYZ(i, cx + x * rx * k, 0.33 + y * al * k, cz + q * rz * k); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * 1.6, p.getZ(i) * 1.6); return g; };
  mesa.add(malla([monte(0.02, 0, 0.62, 0.44, 0.15, 1), monte(-0.66, 0.16, 0.34, 0.28, 0.08, 4), monte(0.72, -0.12, 0.3, 0.3, 0.075, 7)], mMusgo));
  const mArena = oro(256, { roughness: 1 }, { tono: "#d8a350", golpes: 2.4 }); mesa.add(malla([capa(planta(0.08, 0.17), 0.02, 0.004, 0.31)], mArena, 2));
  const roca = (x, y, zz, s, k) => { const g = new IcosahedronGeometry(1, 3), p = g.attributes.position, v = new Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = 1 + 0.22 * Math.sin(v.x * 4 + k) * Math.sin(v.y * 5 + k * 2) + 0.13 * Math.sin(v.z * 9 + v.x * 7 + k); p.setXYZ(i, v.x * q, v.y * q, v.z * q); } g.computeVertexNormals(); return pon(g, [x, y, zz], [0, k, 0.1], s); };
  mesa.add(malla([roca(0.72, 0.42, 0.24, [0.12, 0.17, 0.1], 1), roca(0.88, 0.38, 0.3, [0.09, 0.09, 0.08], 3), roca(-0.86, 0.38, -0.14, [0.11, 0.12, 0.09], 5)], new MeshPhysicalMaterial({ color: "#3f8f78", roughness: 0.3, clearcoat: 0.6, envMapIntensity: 0.9 })));
  mesa.add(malla(dor, mOro));
  await respiro();

  // --- tronco y raíces ---
  const mTronco = matPbr(corteza(512), { envMapIntensity: 1.1 });
  const cT = curvaDe([[0.1, 0.36, 0.02], [0.24, 0.62, 0.06], [0.02, 0.9, 0.04], [-0.04, 1.14, -0.04], [0.16, 1.38, -0.03], [0.06, 1.64, 0.03], [-0.02, 1.84, 0.02], [0.03, 2.02, 0]]);
  const gTronco = lena(cT, (u) => 0.036 + 0.13 * (1 - u) ** 1.25 + 0.1 * Math.exp(-u * 16), 110, 26, 9, 3, 0.17);
  const raices = [[-0.5, 0.3], [0.5, 0.26], [0.1, 0.46], [-0.22, 0.44], [0.62, -0.06], [-0.4, -0.12]].map(([a, b], i) => lena(curvaDe([[0.1, 0.56, 0.02], [0.1 + (a - 0.1) * 0.35, 0.46, b * 0.4], [0.1 + (a - 0.1) * 0.75, 0.41 + 0.02 * (i % 2), b * 0.8], [a * 1.1, 0.33, b * 1.1]]), (u) => 0.066 * (1 - u) + 0.014, 22, 10, 5, 11 + i, 0.14));
  mesa.add(malla(raices, mTronco));
  const tronco = malla(gTronco, mTronco); mesa.add(tronco);
  await respiro();

  // --- ramas de esmalte con pulso ---
  const uP = { value: Array(6).fill(-1) }, tH = texHalo();
  const fT = { rama: RAMAS.map(([, , col, luz, pts, , t0], i) => {
    const c = curvaDe(pts), g = lena(c, (u) => mezcla(0.05, 0.017, u ** 0.8), 54, 12, 5, 30 + i, 0.09);
    const mat = new MeshPhysicalMaterial({ color: col, roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }), u = { value: -1 };
    mat.onBeforeCompile = (s) => { s.uniforms.uP = u; s.uniforms.uL = { value: new Color(luz) }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = uv.x / 3.;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vT; uniform float uP; uniform vec3 uL;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat pd = vT - uP; totalEmissiveRadiance += uL * (1.5 * exp(-pd * pd * (pd > 0. ? 900. : 60.)));"); };
    const o = malla(g, mat); mesa.add(o);
    // filamento de oro enroscado en la rama
    const fil = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 70 }, (_, k) => { const q = k / 69, p = c.getPointAt(q * 0.97), t = c.getTangentAt(q * 0.97), n = V(-t.y, t.x, 0).normalize(), b = new Vector3().crossVectors(t, n), a = q * TAU * 6, r = mezcla(0.052, 0.02, q ** 0.8); return p.addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r); })), 120, 0.0075, 5); fil.userData = { paso: 30, nu: 120 };
    const h = malla(fil, mOro, 2); mesa.add(h);
    const l = halo(tH, luz, 0.4, 0); mesa.add(l);
    return { c, o, h, u, l, t0, g: 1 };
  }) };
  const ramas = fT.rama;

  // --- hojas de jade con nervio de oro, en nubes sobre las puntas ---
  const gH = new PlaneGeometry(1, 1, 2, 5); // hoja doblada por el nervio y vencida en la punta
  { const p = gH.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i) + 0.5, l = p.getX(i) * 2, an = 0.043 * Math.sin(Math.PI * Math.min(1, h * 0.94 + 0.06)) ** 0.8 * (1.15 - 0.45 * h); p.setXYZ(i, l * an, h * 0.145, 0.016 * Math.abs(l) * Math.sin(h * Math.PI) - 0.045 * h * h); } gH.computeVertexNormals(); }
  const sitios = [], copa = (x, y, zz, rx, ry, rz, n, r, t) => { for (let i = 0; i < n; i++) { const a = z() * TAU, h = z() ** 0.7, q = Math.sqrt(1 - h * h * 0.75) * (0.55 + 0.45 * z()); sitios.push({ x: x + Math.cos(a) * q * rx, y: y + h * ry - 0.02, z: zz + Math.sin(a) * q * rz, ry: Math.atan2(Math.cos(a), Math.sin(a)) + (z() - 0.5), rx: 0.5 + (1 - h) * 0.95 + (z() - 0.5) * 0.5, rz: (z() - 0.5) * 0.9, s: 0.75 + z() * 0.6, r, t: t + z() * 0.18 }); } };
  RAMAS.forEach(([, , , , p], i) => { const e = p[3], m = p[2]; copa(e[0] * 0.98, e[1] + 0.02, e[2], 0.27, 0.17, 0.2, 74, i, 0.8); copa(m[0], m[1] + 0.03, m[2] - 0.03, 0.2, 0.12, 0.15, 36, i, 0.5); });
  copa(0.02, 2.04, -0.06, 0.3, 0.2, 0.22, 60, 5, 0.1); copa(0.1, 1.44, -0.16, 0.2, 0.12, 0.1, 14, 1, 0.1);
  const mHoja = new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1.05, side: 2 }), hojas = new InstancedMesh(gH, mHoja, sitios.length), o3 = new Object3D(), cH = new Color();
  sitios.forEach((q, i) => hojas.setColorAt(i, z() < 0.13 ? cH.set("#e9b040") : cH.set("#0e6a3e").lerp(new Color("#6cc08a"), z() ** 1.7)));
  hojas.castShadow = hojas.receiveShadow = true; hojas.frustumCulled = false; mesa.add(hojas);
  const flores = []; // capullos de oro entre las hojas
  sitios.forEach((q, i) => { if (i % 17 === 3) flores.push({ ...q }); });
  const mFlor = new InstancedMesh(new SphereGeometry(0.022, 10, 8), mOro, flores.length); mFlor.frustumCulled = false; mesa.add(mFlor);
  const vestir = () => {
    sitios.forEach((q, i) => { const g = brote(tramo(ramas[q.r].g, q.t, q.t + 0.34)); o3.position.set(q.x, q.y, q.z); o3.rotation.set(q.rx, q.ry, q.rz, "YXZ"); o3.scale.setScalar(Math.max(0.0001, g * q.s)); o3.updateMatrix(); hojas.setMatrixAt(i, o3.matrix); });
    flores.forEach((q, i) => { const g = brote(tramo(ramas[q.r].g, q.t + 0.1, q.t + 0.4)); o3.position.set(q.x, q.y + 0.05, q.z + 0.03); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.max(0.0001, g)); o3.updateMatrix(); mFlor.setMatrixAt(i, o3.matrix); });
    hojas.instanceMatrix.needsUpdate = mFlor.instanceMatrix.needsUpdate = true;
  };
  await respiro();

  // --- fichas colgantes ---
  const mFicha = oroVivo(matPbr(atlas(S), { clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 1.15 }), 0.14); await respiro();
  const fichas = RAMAS.map(([, , , luz, pts, hilo], i) => {
    const cu = (i % 3 + 0.5) / 3, cv = 1 - (Math.floor(i / 3) + 0.5) * 0.44, e = 1 / 3 / (FW * 2 + 0.03);
    const f = poligono([[-FW, -FH], [FW, -FH], [FW, FH], [-FW, FH]], 0.06), g = extruir(f, 0.05, 0.014, { seg: 3 }), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let k = 0; k < p.count; k++) { if (Math.abs(n.getZ(k)) > 0.9) u.setXY(k, cu + p.getX(k) * e * Math.sign(n.getZ(k)), cv + p.getY(k) * e); else u.setXY(k, 0.3 + p.getX(k) * 0.5, 0.04 + p.getZ(k) * 0.3); }
    const c = (x, y, w, h, r) => { const q = pon(new TorusGeometry(w, h, 7, 18), [x, y, 0], r); const v = q.attributes.uv; for (let k = 0; k < v.count; k++) v.setXY(k, 0.3 + v.getX(k) * 0.2, 0.03 + v.getY(k) * 0.02); return q; };
    const L = hilo, piezas = [pon(g, [0, -L - FH - 0.03, -0.025]), c(0, -L - 0.012, 0.022, 0.008)], nE = Math.max(2, Math.round(L / 0.034)); for (let k = 0; k < nE; k++) piezas.push(c(0, (-L * (k + 0.4)) / nE, 0.017, 0.0058, [0, (k % 2) * Math.PI / 2, 0]));
    const gr = new Group(); gr.position.set(...pts[3]); gr.position.z += 0.18; gr.position.y -= 0.02; gr.add(malla(piezas, mFicha)); mesa.add(gr);
    const l = halo(tH, luz, 0.9, 0); l.position.set(0, -L - FH, 0.08); gr.add(l);
    return { gr, l, a: { x: 0, v: 0 }, b: { x: 0, v: 0 }, L: L + FH, luz: 0, e: 1 };
  });

  const recorte = (g, t) => g.setDrawRange(0, Math.floor(tope(t, 0, 1) * g.userData.nu) * g.userData.paso);
  gTronco.userData = { nu: 110, paso: 26 * 6 };
  const DUR = 2.9; let crece = quieto ? DUR : 0, t = 0, sig = 0.4, cual = 0;
  const crecer = () => {
    recorte(gTronco, suave(tramo(crece, 0, 1.1)) * 0.999 + 0.001);
    ramas.forEach((r, i) => {
      const antes = r.g; r.g = tramo(crece, r.t0, r.t0 + 1.15); const e = 1 - (1 - tramo(r.g, 0, 0.72)) ** 2; recorte(r.o.geometry, e); recorte(r.h.geometry, e); r.o.visible = r.h.visible = e > 0.02;
      const viva = r.g > 0 && r.g < 0.74; r.l.visible = viva; if (viva) { r.l.position.copy(r.c.getPointAt(e)); r.l.position.z += 0.05; r.l.material.opacity = 0.9; }
      const f = fichas[i], q = tramo(crece, r.t0 + 0.8, r.t0 + 1.75); f.e = q; f.gr.scale.setScalar(Math.max(0.001, brote(q))); f.gr.visible = q > 0; if (antes < 0.9 && r.g >= 0.9 && !quieto) { f.a.v += (i % 2 ? 1 : -1) * 4.2; f.b.v += 2.4; }
    });
    vestir();
  };
  crecer();
  const mn = mano({ topeY: 0.9, topeX: 0.12, ix: 0.26, iy: 0.06 });
  mesa.rotation.y = -0.1;
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas: [[-1.46, 1.44, 0.5, 2.36, 0.05, 0.4], [-1.22, 1.22, 0, 0.42, -0.7, 0.7], [-0.8, 0.76, 2.4, 2.93, 0, 0.5]], giros: [-0.3, -0.1, 0, 0.2], alza: 0.12, lleno: 0.93 }); },
    actualizar() {},
    puntero: mn.puntero,
    arrastre(f, dx, dy, dt, an) { mn.arrastre(f, dx, dy, dt, an); if (f === "mueve") fichas.forEach((q) => { q.a.v -= (dx / (an || 300)) * 5; }); },
    pulsar() { vista.alPasar({ tipo: "crecer" }); if (quieto) return; crece = 0; ramas.forEach((r) => { r.u.value = -1; r.p = null; }); sig = t + DUR + 0.6; },
    paso(dt) {
      if (quieto) return false;
      t += dt; mn.paso(dt);
      if (crece < DUR) { crece = Math.min(DUR, crece + dt); crecer(); if (crece >= DUR) sig = t + 0.5; }
      else if (t > sig) { const r = ramas[[0, 3, 1, 4, 2, 5][cual++ % 6]]; r.p = 0; sig = t + 1.35; }
      const viento = Math.sin(t * 0.7) * 0.03 + Math.sin(t * 1.63) * 0.014, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
      ramas.forEach((r, i) => {
        const f = fichas[i];
        if (r.p != null) { r.p += dt / 1.0; r.u.value = r.p * 1.1; if (r.p >= 0.92 && !r.dio) { r.dio = true; f.luz = 1; f.a.v += (i % 2 ? 1 : -1) * 1.1; f.b.v += 0.8; } if (r.p > 1.5) { r.p = null; r.dio = false; r.u.value = -1; } }
        for (let k = 0; k < n; k++) { const w2 = 5.2 / f.L; f.a.v += (-w2 * (f.a.x - viento * (1 + i * 0.12)) - 1.25 * f.a.v) * h; f.a.x += f.a.v * h; f.b.v += (-w2 * f.b.x - 1.6 * f.b.v) * h; f.b.x += f.b.v * h; }
        f.a.x = tope(f.a.x, -0.5, 0.5); f.b.x = tope(f.b.x, -0.3, 0.3);
        f.gr.rotation.z = f.a.x; f.gr.rotation.x = f.b.x; f.gr.rotation.y = -mesa.rotation.y * 0.7 + Math.sin(t * 0.5 + i * 1.7) * 0.12;
        f.luz *= Math.exp(-dt * 2.2); f.l.material.opacity = f.luz * 0.6; f.l.visible = f.luz > 0.02;
      });
      mesa.rotation.y = -0.08 + mn.y.x + Math.sin(t * 0.33) * 0.07; mesa.rotation.x = mn.x.x;
      return true;
    },
    fuera() { tH.dispose(); },
  };
}
