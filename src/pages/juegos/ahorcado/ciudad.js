// v40 · La noche de los faroles en 3D · la ciudad del canal: casas con ventanas encendidas, muelles, cerezos, guirnaldas, puente de
// luna, pagoda y la barca. Todo se construye aquí (sin descargas) y se repite por tramos iguales de largo TRAMO.
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry,
  Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const TRAMO = 40, ORILLA = 7.6;
const TAU = Math.PI * 2;
const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lienzo = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const tex = (c, rep) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = RepeatWrapping; return t; };
const caja = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z);
const cil = (a, b, h, x, y, z, n = 10) => new CylinderGeometry(a, b, h, n).translate(x, y, z);
export const unir = (l) => { const r = l.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; }); const m = mergeGeometries(r); l.forEach((g) => g.dispose()); r.forEach((g) => g.dispose()); return m; };

/** Uniformes comunes: luz de la ciudad (0–1) y la ola dorada que la recorre al acertar (distancia desde la puerta y fuerza) */
export const ciudadU = () => ({ uCiudad: { value: 1 }, uOla: { value: new Vector3(0, -99, 0) }, uT: { value: 0 } });
/** Emisivo que respira, obedece a la ciudad y brilla más al paso de la ola */
function viva(m, u, tiembla = 0.12) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `varying vec3 vMun;\n${s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      vec4 mun = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        mun = instanceMatrix * mun;
      #endif
      vMun = (modelMatrix * mun).xyz;`)}`;
    s.fragmentShader = `uniform float uCiudad, uT; uniform vec3 uOla; varying vec3 vMun;\n${s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      vec3 ce = floor(vMun * .8); float az = fract(sin(dot(ce, vec3(12.9, 78.2, 37.7))) * 43758.5), ol = abs(vMun.z - uOla.x) - uOla.y;
      float viv = smoothstep(az * .85 - .12, az * .85 + .12, uCiudad) * (1. + ${tiembla.toFixed(2)} * sin(uT * (1.4 + az * 3.) + az * 40.));
      totalEmissiveRadiance *= mix(.05, 1., viv) + uOla.z * exp(-ol * ol * .09) * 1.6 + uOla.z * .25 * step(ol, 0.);`)}`;
  };
  return m;
}

// ---- Texturas pintadas ----
/** Fachada de madera: [color, luz]. Cada variante reparte puertas, celosías y ventanas de otra manera. */
function fachada(sem) {
  const W = 512, [c, x] = lienzo(W), [l, y] = lienzo(W), g = x.createLinearGradient(0, 0, 0, W), base = ["#5b2a26", "#4a2b33", "#63352a"][sem % 3];
  g.addColorStop(0, "#241318"); g.addColorStop(0.2, base); g.addColorStop(1, "#2b171b"); x.fillStyle = g; x.fillRect(0, 0, W, W); y.fillStyle = "#000"; y.fillRect(0, 0, W, W);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? "0,0,0" : "255,190,140"},${0.03 + azar(i + sem) * 0.05})`; x.fillRect(azar(i * 3 + sem) * W, 0, 1 + azar(i) * 3, W); }
  const vent = (a, b, w, h, on, celo) => {
    const lu = x.createRadialGradient(a + w / 2, b + h * 0.6, 4, a + w / 2, b + h / 2, Math.max(w, h) * 0.75); lu.addColorStop(0, on ? "#ffd98c" : "#2a2338"); lu.addColorStop(1, on ? "#d9772a" : "#171322");
    for (const q of on ? [x, y] : [x]) { q.fillStyle = lu; q.fillRect(a, b, w, h); }
    for (const q of [x, y]) {
      q.strokeStyle = q === x ? "#1c0d0d" : "#000"; q.lineWidth = 3; q.beginPath();
      if (celo === 0) for (let k = 1; k < 5; k++) { q.moveTo(a + (w * k) / 5, b); q.lineTo(a + (w * k) / 5, b + h); q.moveTo(a, b + (h * k) / 5); q.lineTo(a + w, b + (h * k) / 5); }
      else if (celo === 1) for (let k = -4; k < 5; k++) { q.moveTo(a + Math.max(0, (w * k) / 4), b + Math.max(0, (-h * k) / 4)); q.lineTo(a + Math.min(w, w + (w * k) / 4), b + Math.min(h, h - (h * k) / 4)); q.moveTo(a + Math.min(w, w - (w * k) / 4), b + Math.max(0, (-h * k) / 4)); q.lineTo(a + Math.max(0, (-w * k) / 4), b + Math.min(h, h - (h * k) / 4)); }
      else { q.moveTo(a + w * 0.5, b); q.lineTo(a + w * 0.5, b + h); q.rect(a + w * 0.18, b + h * 0.14, w * 0.64, h * 0.42); for (let k = 0; k < 4; k++) { q.moveTo(a, b + h * (0.66 + k * 0.09)); q.lineTo(a + w, b + h * (0.66 + k * 0.09)); } }
      q.stroke();
    }
    x.strokeStyle = "#8f3a26"; x.lineWidth = 6; x.strokeRect(a, b, w, h); x.strokeStyle = "rgba(255,190,110,.35)"; x.lineWidth = 1.5; x.strokeRect(a - 3, b - 3, w + 6, h + 6);
    // silueta de alguien en casa
    if (on && azar(a + b + sem) > 0.72) for (const q of [x, y]) { q.fillStyle = "rgba(70,20,10,.55)"; q.beginPath(); q.arc(a + w * 0.4, b + h * 0.5, w * 0.13, 0, TAU); q.ellipse(a + w * 0.4, b + h, w * 0.24, h * 0.36, 0, Math.PI, 0); q.fill(); }
  };
  const n = [4, 5, 3][sem % 3], an = W / n;
  for (let i = 0; i < n; i++) { vent(i * an + an * 0.16, 44, an * 0.68, 142, azar(i * 7 + sem * 13) > 0.2, (i + sem) % 2); vent(i * an + an * 0.14, 300, an * 0.72, 190, azar(i * 11 + sem * 5) > 0.24, (i + sem) % 3 ? 2 : 0); }
  for (let i = 0; i <= n; i++) { x.fillStyle = "#7a2219"; x.fillRect(i * an - 8, 0, 16, W); x.fillStyle = "rgba(255,170,100,.22)"; x.fillRect(i * an - 6, 0, 3, W); }
  x.fillStyle = "#3a1614"; x.fillRect(0, 210, W, 70); x.fillStyle = "#a4702b"; x.fillRect(0, 212, W, 4); x.fillRect(0, 272, W, 4);
  return [tex(c), tex(l)];
}
function tejas() {
  const [c, x] = lienzo(64); x.fillStyle = "#1d2438"; x.fillRect(0, 0, 64, 64);
  const g = x.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, "#141a2b"); g.addColorStop(0.5, "#56607f"); g.addColorStop(1, "#141a2b"); x.fillStyle = g; x.fillRect(0, 0, 32, 64); x.fillRect(32, 0, 32, 64);
  for (let i = 0; i < 4; i++) { x.fillStyle = "rgba(4,6,16,.62)"; x.fillRect(0, i * 16, 64, 3); x.fillStyle = "rgba(190,205,255,.14)"; x.fillRect(0, i * 16 + 3, 64, 2); }
  return tex(c, true);
}
function sillar() {
  const [c, x] = lienzo(256); x.fillStyle = "#4c4650"; x.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 4; f++) for (let k = -1; k < 3; k++) { const v = 58 + azar(f * 7 + k * 3) * 34; x.fillStyle = `rgb(${v * 1.05},${v * 0.95},${v * 1.08})`; x.fillRect(k * 128 + (f % 2) * 64 + 2, f * 64 + 2, 124, 60); x.fillStyle = "rgba(255,240,230,.10)"; x.fillRect(k * 128 + (f % 2) * 64 + 2, f * 64 + 2, 124, 3); }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${i % 2 ? "0,0,0" : "255,255,255"},.06)`; x.fillRect(azar(i) * 256, azar(i + 0.5) * 256, 3, 2); }
  return tex(c, true);
}
function flores() {
  const S = 128, [c, x] = lienzo(S);
  for (let i = 0; i < 30; i++) { const a = azar(i) * TAU, r = Math.sqrt(azar(i + 40)) * 50, px = 64 + Math.cos(a) * r, py = 64 + Math.sin(a) * r, t = 6 + azar(i + 90) * 5; x.fillStyle = ["#ffd9e6", "#f7a8c4", "#ee86ad", "#fff0f4"][i % 4]; for (let k = 0; k < 5; k++) { const b = (k / 5) * TAU + i; x.beginPath(); x.ellipse(px + Math.cos(b) * t * 0.62, py + Math.sin(b) * t * 0.62, t * 0.62, t * 0.42, b, 0, TAU); x.fill(); } x.fillStyle = "#c2406e"; x.beginPath(); x.arc(px, py, 1.7, 0, TAU); x.fill(); }
  return tex(c);
}

/** Tejado a dos aguas con faldón cóncavo y puntas que se levantan */
function techo(w, d, h, x, y, z, vuelo = 0.34) {
  const nu = 18, nv = 10, p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, v = (j / nv) * 2 - 1, a = Math.abs(v); p.push((u * w) / 2 * (0.94 + 0.06 * a), h * (1 - a) ** 1.45 + vuelo * Math.abs(u) ** 5 * (0.25 + 0.75 * a), (v * d) / 2); uv.push(((u + 1) / 2) * w * 1.6, a * 2.2); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  return g.translate(x, y, z);
}
const farolillo = (r) => { const g = new LatheGeometry([[0, -0.8], [0.45, -0.78], [0.86, -0.45], [1, 0], [0.86, 0.45], [0.45, 0.78], [0, 0.8]].map(([a, b]) => new Vector2(a * r, b * r)), 12); return g; };

/** Una casa mirando a +z, apoyada en y = 0 */
function casa(v) {
  const W = [7.4, 6, 8.6][v], B = [3, 3.3, 2.8][v], A = [2.7, 2.4, 3][v], cara = [], tj = [], mad = [], luz = [];
  const frente = (w, h, y, z, v0, v1) => { const g = new PlaneGeometry(w, h).translate(0, y + h / 2, z), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, v0 + (v1 - v0) * u.getY(i)); return g; };
  cara.push(frente(W, B, 0, 1.5, 0, 0.46), frente(W * 0.94, A, B + 0.5, 1.15, 0.58, 1));
  for (const s of [-1, 1]) cara.push(new PlaneGeometry(3, B).rotateY((s * Math.PI) / 2).translate((s * W) / 2, B / 2, 0), new PlaneGeometry(2.4, A).rotateY((s * Math.PI) / 2).translate(s * W * 0.47, B + 0.5 + A / 2, 0));
  tj.push(techo(W + 1, 4.8, 0.72, 0, B - 0.02, 0, 0.26), techo(W + 1.1, 4.7, 1.75, 0, B + A + 0.42, 0, 0.5));
  mad.push(caja(W * 0.96, 0.16, 0.2, 0, B + A + 2.12, 0), caja(W + 0.2, 0.1, 0.1, 0, B + 1.25, 1.75), caja(W * 0.98, 0.12, 0.9, 0, B + 0.5, 1.5));
  for (let i = 0; i <= 10; i++) mad.push(caja(0.07, 0.72, 0.07, (i / 10 - 0.5) * W, B + 0.9, 1.75));
  for (const s of [-1, 1]) mad.push(cil(0.12, 0.13, B, (s * W) / 2.1, B / 2, 1.9), caja(0.3, 0.5, 0.2, s * W * 0.49, B + A + 2.25, 0));
  for (let i = 0; i < 4; i++) luz.push(farolillo(0.24).translate((i / 3 - 0.5) * W * 0.86, B - 0.55, 2.05));
  return { cara: unir(cara), tj: unir(tj), mad: unir(mad), luz: unir(luz) };
}

export function crearCiudad(u, ligero) {
  const grupo = new Group(), tFlor = flores(), tTeja = tejas(), tPiedra = sillar();
  const mTeja = new MeshStandardMaterial({ map: tTeja, color: "#aab6dc", roughness: 0.42, metalness: 0.1, side: DoubleSide, envMapIntensity: 0.8 }), mMad = new MeshStandardMaterial({ color: "#5a1d18", roughness: 0.55, envMapIntensity: 0.6 });
  const mPiedra = new MeshStandardMaterial({ map: tPiedra, color: "#cfc4d2", roughness: 0.82 }), mLuz = viva(new MeshStandardMaterial({ color: "#5a0d08", emissive: "#ff3d08", emissiveIntensity: 1.15, roughness: 0.6 }), u, 0.2);
  const M = new Matrix4(), Q = new Quaternion(), V = new Vector3(), E = new Vector3(1, 1, 1), ARR = new Vector3(0, 1, 0);
  const N = 4; // tramos a la vista
  const por = [[], [], []]; // casas de un tramo por variante
  for (const s of [-1, 1]) { let z = -TRAMO / 2 + 1, k = s > 0 ? 5 : 0; while (z < TRAMO / 2 - 3) { const v = Math.floor(azar(k * 3.3 + 1) * 3), w = [7.4, 6, 8.6][v]; if (z + w > TRAMO / 2 + 1) break; por[v].push([s * (ORILLA + 4.6 + azar(k) * 1.3), z + w / 2, (-s * Math.PI) / 2 + (azar(k + 9) - 0.5) * 0.12, 0.94 + azar(k + 5) * 0.28]); z += w + 0.5 + azar(k + 2) * 1.6; k++; } }
  const tramos = []; // [malla instanciada, matrices locales por pieza]
  const inst = (g, m, locales) => { const q = new InstancedMesh(g, m, locales.length * N); q.frustumCulled = false; grupo.add(q); tramos.push([q, locales]); return q; };
  por.forEach((l, v) => {
    const [cv, lv] = fachada(v), c = casa(v), loc = l.map(([x, z, g, e]) => new Matrix4().compose(V.set(x, 0.9, z), Q.setFromAxisAngle(ARR, g), E.set(1, e, 1)));
    inst(c.cara, viva(new MeshStandardMaterial({ map: cv, emissiveMap: lv, emissive: "#ff9a55", emissiveIntensity: 0.62, roughness: 0.75, envMapIntensity: 0.5 }), u), loc); inst(c.tj, mTeja, loc); inst(c.mad, mMad, loc); inst(c.luz, mLuz, loc);
  });
  // Muelles, escaleras y barandillas
  const una = [new Matrix4()], piedra = [], rail = [], luces = [], hilos = [], troncos = [], copas = [];
  for (const s of [-1, 1]) {
    const m = caja(3.6, 1.7, TRAMO, s * (ORILLA + 1.8), 0.05, 0), uv = m.attributes.uv, no = m.attributes.normal, po = m.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getZ(i) / 3.4, (Math.abs(no.getY(i)) > 0.5 ? po.getX(i) : po.getY(i)) / 3.4); piedra.push(m, caja(0.35, 0.16, TRAMO, s * (ORILLA + 0.1), 0.98, 0));
    for (let k = 0; k < 16; k++) { const z = (k / 16 - 0.5) * TRAMO + 1.25; piedra.push(caja(0.2, 0.85, 0.2, s * (ORILLA + 0.16), 1.38, z), new SphereGeometry(0.14, 8, 6).translate(s * (ORILLA + 0.16), 1.88, z)); }
    for (const y of [1.28, 1.64]) rail.push(caja(0.09, 0.1, TRAMO, s * (ORILLA + 0.16), y, 0));
    for (let k = 0; k < 4; k++) { const z = (k / 4 - 0.5) * TRAMO + 5; rail.push(cil(0.06, 0.08, 2.7, s * (ORILLA + 0.5), 2.2, z), caja(0.8, 0.07, 0.07, s * (ORILLA + 0.25), 3.45, z)); luces.push(farolillo(0.33).translate(s * (ORILLA - 0.05), 2.95, z)); }
    // cerezos que se asoman al agua
    for (let k = 0; k < 2; k++) {
      const z = (k - 0.5) * 21 + s * 5, bx = s * (ORILLA + 1.1), pts = [[bx, 0.8, z], [bx - s * 0.2, 2.2, z + 0.3], [bx - s * 0.9, 3.5, z - 0.1], [bx - s * 1.9, 4.5, z + 0.5]].map((a) => new Vector3(...a));
      troncos.push(new TubeGeometry(new CatmullRomCurve3(pts), 14, 0.17, 7)); for (const [a, b, c] of [[0.6, 5.3, -1.4], [-0.6, 4.9, 1.6]]) troncos.push(new TubeGeometry(new CatmullRomCurve3([pts[2], new Vector3(bx - s * a, b, z + c)]), 6, 0.08, 5));
      const n = ligero ? 70 : 130; for (let i = 0; i < n; i++) { const h = k * 200 + i + (s > 0 ? 500 : 0), a = azar(h) * TAU, r = 1.9 * Math.cbrt(azar(h + 0.3)), e = azar(h + 0.7) * 2 - 1, q = Math.sqrt(1 - e * e); copas.push(new PlaneGeometry(1.1, 1.1).rotateX(azar(h + 1) * 3).rotateY(azar(h + 2) * 6).translate(bx - s * 1 + Math.cos(a) * q * r * 1.05, 5 + e * r * 0.62, z + Math.sin(a) * q * r * 1.35)); }
    }
  }
  // Guirnaldas de lado a lado
  for (let k = 0; k < 3; k++) { const z = [-15.5, -7.5, 9][k], y = [7.6, 8.4, 8.8][k], f = 1.5; hilos.push(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 2 - 1; return new Vector3(t * (ORILLA + 1.4), y - f * (1 - t * t), z + t * 1.6); })), 24, 0.022, 4)); for (let i = 0; i < 9; i++) { const t = ((i + 0.5) / 9) * 2 - 1; luces.push(farolillo(0.3 + 0.06 * (i % 2)).translate(t * (ORILLA + 1.4), y - f * (1 - t * t) - 0.36, z + t * 1.6)); } }
  inst(unir(piedra), mPiedra, una); inst(unir(rail), mMad, una); inst(unir(luces), mLuz, una); inst(unir(hilos), new MeshBasicMaterial({ color: "#1a0a12" }), una); inst(unir(troncos), new MeshStandardMaterial({ color: "#3b2226", roughness: 0.9 }), una);
  const gC = unir(copas), nC = gC.attributes.normal, pC = gC.attributes.position; for (let i = 0; i < nC.count; i++) { V.set(pC.getX(i) - Math.sign(pC.getX(i)) * (ORILLA + 0.1), pC.getY(i) - 4.2, 0.6).normalize(); nC.setXYZ(i, V.x, V.y, V.z); }
  inst(gC, new MeshStandardMaterial({ map: tFlor, alphaTest: 0.45, side: DoubleSide, roughness: 0.8, emissive: "#7a2440", emissiveMap: tFlor, emissiveIntensity: 0.3 }), una);
  // Puente de luna
  const R = 5.3, f = new Shape(); f.moveTo(-ORILLA - 2.6, 0.2); f.lineTo(-ORILLA - 2.6, 1.6); f.quadraticCurveTo(-4.6, 6.1, 0, 6.35); f.quadraticCurveTo(4.6, 6.1, ORILLA + 2.6, 1.6); f.lineTo(ORILLA + 2.6, 0.2); f.lineTo(R, 0.2); f.absarc(0, 0.2, R, 0, Math.PI, false); f.lineTo(-ORILLA - 2.6, 0.2);
  const arco = new ExtrudeGeometry(f, { depth: 2.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1, curveSegments: 26 }).translate(0, -0.2, -14.3); { const q = arco.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) / 3.4, q.getY(i) / 3.4); }
  const pretil = [arco]; const alto = (x) => { const t = Math.abs(x) / (ORILLA + 2.6); return 6.35 - 4.75 * t ** 1.75; }, lpu = [];
  for (const z of [-14.15, -11.85]) for (let i = -7; i <= 7; i++) { const x = i * 1.2; pretil.push(caja(0.2, 1, 0.2, x, alto(x) + 0.35, z)); if (i < 7) { const y0 = alto(x), y1 = alto(x + 1.2); pretil.push(new BoxGeometry(1.24, 0.12, 0.12).rotateZ(Math.atan2(y1 - y0, 1.2)).translate(x + 0.6, (y0 + y1) / 2 + 0.68, z)); } if (i % 2 && z > -13) lpu.push(farolillo(0.24).translate(x, alto(x) + 1.15, z)); }
  inst(unir(pretil), mPiedra, una); inst(unir(lpu), mLuz, una);

  let primero = null;
  /** Reparte los tramos alrededor de la puerta `n` (z = -n·TRAMO) */
  const situar = (n) => {
    if (n === primero) return; primero = n;
    for (const [q, loc] of tramos) { let i = 0; for (let k = 0; k < N; k++) for (const l of loc) q.setMatrixAt(i++, M.makeTranslation(0, 0, -(n + k - 1) * TRAMO).multiply(l)); q.instanceMatrix.needsUpdate = true; }
  };
  situar(0);
  return { grupo, situar };
}

/** La gran pagoda del final del canal: siempre a lo lejos, más cerca con cada palabra */
export function crearPagoda(u) {
  const g = new Group(), cu = [], te = [], or = [];
  for (let k = 0, y = 0; k < 7; k++) {
    const r = 5.4 - k * 0.56, h = 2.7 - k * 0.12;
    cu.push(new CylinderGeometry(r * 0.78, r * 0.8, h, 8, 1, true).rotateY(TAU / 16).translate(0, y + h / 2, 0));
    te.push(new LatheGeometry([[r * 1.42, 0.25], [r * 1.34, 0.06], [r * 1.12, 0.22], [r * 0.95, 0.55], [r * 0.74, 1.15]].map(([a, b]) => new Vector2(a, b)), 8).rotateY(TAU / 16).translate(0, y + h - 0.1, 0));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; or.push(farolillo(0.3).translate(Math.sin(a) * r * 1.4, y + h - 0.35, Math.cos(a) * r * 1.4)); }
    y += h + 0.75; if (k === 6) te.push(new LatheGeometry([[1.6, -0.2], [0.5, 0.8], [0.22, 1.3], [0.5, 1.7], [0.2, 2.2], [0.3, 2.6], [0.05, 4.2], [0, 4.3]].map(([a, b]) => new Vector2(a, b)), 12).translate(0, y, 0));
  }
  const [c, x] = lienzo(512, 128); x.fillStyle = "#000"; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 8; i++) { const q = x.createLinearGradient(0, 20, 0, 118); q.addColorStop(0, "#c65a1a"); q.addColorStop(1, "#ffcf7c"); x.fillStyle = q; x.fillRect(i * 64 + 10, 24, 44, 92); x.fillStyle = "#000"; for (let k = 1; k < 4; k++) { x.fillRect(i * 64 + 10 + k * 11 - 1, 24, 3, 92); x.fillRect(i * 64 + 10, 24 + k * 23, 44, 3); } }
  const mC = viva(new MeshStandardMaterial({ color: "#5c1420", emissiveMap: tex(c), emissive: "#ff9a50", emissiveIntensity: 0.95, roughness: 0.7, fog: false }), u), mT = new MeshStandardMaterial({ color: "#2a3560", roughness: 0.5, side: DoubleSide, fog: false, emissive: "#1c1030", emissiveIntensity: 0.8 });
  const mL = viva(new MeshStandardMaterial({ color: "#5a0d08", emissive: "#ff4a10", emissiveIntensity: 1.3, fog: false }), u, 0.2);
  g.add(new Mesh(unir(cu), mC), new Mesh(unir(te), mT), new Mesh(unir(or), mL));
  return g;
}

/** Sampán de madera con toldo de bambú y un farol en la proa. Largo en el eje z; la proa mira a -z. */
export function crearBarca() {
  const g = new Group(), L = 3.1, nu = 28, nv = 12, malla = (esc, dy) => {
    const p = [], uv = [], ix = [];
    for (let i = 0; i <= nu; i++) { const t = (i / nu) * 2 - 1, w = 0.98 * (1 - Math.abs(t) ** 2.7 * 0.72) * esc, borde = 0.5 + 0.62 * Math.abs(t) ** 2.6, f = -0.14 + 0.62 * Math.abs(t) ** 3.2 + dy; for (let j = 0; j <= nv; j++) { const a = (j / nv) * Math.PI, s = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7; p.push(s * w, borde - (borde - f) * Math.sin(a) ** 0.8, t * L); uv.push(i / 7, j / nv * 2); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const q = new BufferGeometry(); q.setAttribute("position", new Float32BufferAttribute(p, 3)); q.setAttribute("uv", new Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); return q;
  };
  const [c, x] = lienzo(256); x.fillStyle = "#7d4a2a"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${i % 2 ? "40,16,8" : "255,196,130"},.14)`; x.fillRect(0, i * 32, 256, 32); x.fillStyle = "#2c140c"; x.fillRect(0, i * 32, 256, 3); } for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(30,12,6,${0.08 + azar(i) * 0.14})`; x.fillRect(azar(i + 0.2) * 256, azar(i + 0.6) * 256, 20 + azar(i) * 60, 1.4); }
  const mM = new MeshStandardMaterial({ map: tex(c, true), roughness: 0.52, side: DoubleSide, envMapIntensity: 0.7 });
  g.add(new Mesh(malla(1, 0), mM), new Mesh(malla(0.93, 0.07), mM));
  const mad = [caja(1.2, 0.07, 2.3, 0, 0.3, 0.3)], bordes = [];
  for (const s of [-1, 1]) bordes.push(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const t = (i / 20) * 2 - 1; return new Vector3(s * 0.99 * (1 - Math.abs(t) ** 2.7 * 0.72), 0.52 + 0.62 * Math.abs(t) ** 2.6, t * L); })), 40, 0.055, 7));
  for (const s of [-1, 1]) bordes.push(caja(0.62, 0.1, 0.14, 0, 1.14, s * L));
  g.add(new Mesh(unir(mad), mM), new Mesh(unir(bordes), new MeshStandardMaterial({ color: "#a3182c", roughness: 0.35, envMapIntensity: 0.9 })));
  // toldo de caña trenzada
  const [k, y] = lienzo(128); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = (i + j) % 2; y.fillStyle = a ? "#a87c3f" : "#7f5727"; y.fillRect(i * 16, j * 16, 16, 16); y.fillStyle = "rgba(30,14,4,.4)"; for (let n = 0; n < 4; n++) a ? y.fillRect(i * 16 + n * 4, j * 16, 1, 16) : y.fillRect(i * 16, j * 16 + n * 4, 16, 1); }
  const tT = tex(k, true); tT.repeat.set(5, 3); const toldo = new Mesh(new CylinderGeometry(0.93, 0.93, 1.7, 26, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(0).scale(1, 1.12, 1), new MeshStandardMaterial({ map: tT, roughness: 0.8, side: DoubleSide }));
  // el arco se abre hacia abajo
  toldo.geometry.computeBoundingBox(); if (toldo.geometry.boundingBox.min.y < -0.5) toldo.geometry.rotateZ(Math.PI); toldo.position.set(0, 0.5, -1.25); g.add(toldo);
  // farol de proa, en su pértiga
  g.add(new Mesh(unir([new TubeGeometry(new CatmullRomCurve3([[0.7, 0.4, 1.75], [0.95, 1.6, 1.85], [1.15, 2.35, 1.95], [1.5, 2.55, 2]].map((a) => new Vector3(...a))), 20, 0.035, 6)]), new MeshStandardMaterial({ color: "#5a2a16", roughness: 0.6 })));
  const farol = new Mesh(farolillo(0.27).translate(0, -0.42, 0), new MeshStandardMaterial({ color: "#5a0d08", emissive: "#ff4d10", emissiveIntensity: 1.25 })); farol.position.set(1.5, 2.55, 2); g.add(farol);
  return { g, farol };
}

/** Mechón redondo de luz para sumar */
export function matHaz(color = "#ffffff") { const [c, x] = lienzo(128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.2, "rgba(255,255,255,.42)"); g.addColorStop(0.55, "rgba(255,255,255,.09)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new MeshBasicMaterial({ map: tex(c), color: new Color(color), blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false }); }
