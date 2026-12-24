// v34 · La mesa de mahjong del repaso: fieltro bordado, marco de palisandro con cantoneras de latón, seis murallas (una por caja del SRS)
// y la ficha de la palabra sobre su regla. Todo se coloca a partir del hueco que deja el texto de la pantalla (en píxeles).
import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, ExtrudeGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Shape, SRGBColorSpace, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro } from "../../tres/relieve.js";
import { grano } from "../generador/formas.js";
import { CAJAS, FOV, INCLINA, medidas } from "./medidas.js";
import { FD, FH, FW, matFicha, pintarHonor, pintarPalabra, pintarSentido, texturaCara } from "./fichas.js";

const PI = Math.PI, D = 20, FINO = 0.62;
const mezcla = (a, b, t) => a + (b - a) * t;
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const TUMBADA = new Quaternion().setFromAxisAngle(X, -PI / 2).multiply(new Quaternion().setFromAxisAngle(Y, PI)); // cara abajo
const APOYO = (24 * PI) / 180; // lo que se recuesta la ficha en la regla

/* ---------- materiales ---------- */
function madera(g, claro = "#8a3d1c", oscuro = "#35100a") {
  const m = new MeshStandardMaterial({ color: "#fff", roughness: 0.3, metalness: 0, envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uGrano: { value: g }, uC: { value: new Color(claro) }, uO: { value: new Color(oscuro) } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vM;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvM = position;");
    // la veta corre a lo largo de la pieza (eje x)
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vM; uniform sampler2D uGrano; uniform vec3 uC, uO;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec2 q = vec2(vM.x * .07, vM.z * .55 + vM.y * .4); vec3 a = texture2D(uGrano, q).rgb, b = texture2D(uGrano, vec2(vM.x * .16, (vM.z + vM.y) * 3.1)).rgb;
      float anillo = .5 + .5 * sin((vM.z * 1.1 + vM.y * .8 + a.r * 2.2) * 15.), poro = smoothstep(.56, .7, b.g);
      diffuseColor.rgb = mix(uO, uC, clamp(anillo * .55 + b.r * .5 - .1, 0., 1.)) * (1. - poro * .45);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor += poro * .2;");
  };
  return m;
}
function fieltro(g, u) {
  const m = new MeshStandardMaterial({ color: "#fff", roughness: 0.96, metalness: 0, envMapIntensity: 0.35 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uGrano: { value: g } }, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = (modelMatrix * vec4(position, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; uniform sampler2D uGrano; uniform vec3 uFoco; uniform float uBrillo;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 f1 = texture2D(uGrano, vP.xz * 1.7).rgb, f2 = texture2D(uGrano, vP.zx * vec2(5.3, 4.1)).rgb, f3 = texture2D(uGrano, vP.xz * .12).rgb;
      float pelo = f2.b * .6 + f1.b * .4, r = length((vP.xz - uFoco.xy) / uFoco.z);
      vec3 verde = mix(vec3(.004, .036, .025), vec3(.014, .150, .084), smoothstep(1.3, .1, r)) * (1. + uBrillo * .5);
      diffuseColor.rgb = verde * (.62 + .7 * pelo) * (.86 + .3 * f3.r);`);
  };
  return m;
}
const LATON = { color: "#f0b957", metalness: 0.85, roughness: 0.36, emissive: "#5a3608", emissiveIntensity: 0.55 };

// Bordado en hilo de oro: doble cenefa con greca en las esquinas y el sitio de cada muralla
function bordado(ancho, fondo, sitios) {
  const e = Math.min(150, 2048 / Math.max(ancho, fondo)), c = lienzo(Math.round(ancho * e), Math.round(fondo * e)), x = c.getContext("2d");
  x.scale(e, e); x.strokeStyle = "#e2b45a"; x.lineCap = x.lineJoin = "round";
  const caja = (m, g, a) => { x.globalAlpha = a; x.lineWidth = g; x.strokeRect(m, m, ancho - 2 * m, fondo + 3); };
  caja(0.13, 0.028, 0.85); caja(0.2, 0.01, 0.6);
  x.globalAlpha = 0.8; x.lineWidth = 0.02;
  for (const l of [0, 1]) { x.save(); if (l) { x.translate(ancho, 0); x.scale(-1, 1); } x.translate(0.3, 0.3); x.beginPath(); for (const [a, b] of [[0, 0.5], [0, 0], [0.5, 0], [0.5, 0.3], [0.2, 0.3], [0.2, 0.15], [0.36, 0.15]]) x.lineTo(a, b); x.stroke(); x.restore(); }
  for (const s of sitios) {
    const w = s.w / 2, d = s.d / 2, k = Math.min(0.2, w * 0.5);
    x.save(); x.translate(s.x + ancho / 2, s.z); x.globalAlpha = 0.13; x.fillStyle = "#000"; x.fillRect(-w, -d, 2 * w, 2 * d);
    x.globalAlpha = 0.75; x.lineWidth = 0.02;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(i * w, j * (d - k)); x.lineTo(i * w, j * d); x.lineTo(i * (w - k), j * d); x.stroke(); }
    x.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export default async function crearMesa(vista, ini) {
  const quieto = vista.quieto, dpr = Math.min(2, window.devicePixelRatio || 1), grande = vista.canvas.clientWidth > 560;
  await Promise.all(['700 60px "Source Serif 4"'].map((f) => document.fonts?.load?.(f).catch(() => {})));
  const escena = new Scene(), camara = new PerspectiveCamera(FOV, 1, 1, 80);
  escena.environmentIntensity = 0.5;
  camara.position.set(0, Math.sin(INCLINA) * D, Math.cos(INCLINA) * D); camara.lookAt(0, 0, 0); camara.updateMatrixWorld();
  const g = grano(grande ? 256 : 128);
  const luz = new DirectionalLight("#ffe9c6", 2.6), contra = new DirectionalLight("#ffb978", 0.7);
  luz.position.set(-6, 11, 5.5); luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.radius = 7; luz.shadow.bias = -0.0006; luz.shadow.normalBias = 0.02; luz.shadow.autoUpdate = false;
  contra.position.set(5, 5, -8);
  escena.add(luz, luz.target, contra);

  const mLaton = new MeshStandardMaterial(LATON), mMadera = madera(g), mRegla = madera(g, "#6d2a14", "#250a07"), uF = { uFoco: { value: new Vector3(0, 0, 6) }, uBrillo: { value: 0 } };
  const suelo = new Mesh(new PlaneGeometry(1, 1), fieltro(g, uF)); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; escena.add(suelo);
  const hilo = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ transparent: true, roughness: 0.55, metalness: 0.35, depthWrite: false })); hilo.rotation.x = -PI / 2; hilo.position.y = 0.004; hilo.receiveShadow = true; escena.add(hilo);
  const marco = new Group(), reglas = [new Group(), new Group()]; escena.add(marco, ...reglas);
  await respiro();

  /* murallas: una sola malla repetida */
  const PLAZAS = 18, geoMuro = new RoundedBoxGeometry(FW, FH, FD, 3, 0.075), jade = new Float32Array(CAJAS * PLAZAS);
  for (let i = 0; i < jade.length; i++) jade[i] = i >= (CAJAS - 1) * PLAZAS ? 1 : 0;
  geoMuro.setAttribute("aJade", new InstancedBufferAttribute(jade, 1));
  const muro = new InstancedMesh(geoMuro, matFicha(g), CAJAS * PLAZAS);
  muro.instanceMatrix.setUsage(DynamicDrawUsage); muro.castShadow = muro.receiveShadow = true; muro.frustumCulled = false; escena.add(muro);
  const caida = Array.from({ length: CAJAS }, () => Array.from({ length: PLAZAS }, () => ({ y: 0, v: 0, espera: 0 }))), puestas = new Array(CAJAS).fill(0), empuje = Array.from({ length: CAJAS }, () => ({ x: 0, v: 0 }));

  /* fichas grandes: la que se pregunta, la que se va y una de reserva */
  const geoGrande = new RoundedBoxGeometry(FW, FH, FD, 6, 0.075), PX = grande ? Math.round(384 * Math.min(1.5, dpr)) : 448;
  const fichas = [0, 1, 2].map(() => {
    const cara = texturaCara(PX), dorso = texturaCara(PX), m = new Mesh(geoGrande, matFicha(g, { caras: [cara.t, dorso.t] }));
    m.castShadow = m.receiveShadow = true; m.visible = false; escena.add(m);
    return { m, cara, dorso, u: m.material.userData.u, estado: "libre", t: 0, id: null, p0: new Vector3(), q0: new Quaternion(), s0: 1, f0: 1 };
  });
  let mano = []; // sesión terminada

  /* ---------- encaje en la pantalla ---------- */
  const L = { w: 1, h: 1, muro: { s: 0.3, col: 3, fil: 3, z: 0, x: [] }, regla: { z: 3, y: 0.3 }, s: 2, sm: 0.8, ancho: 6 };
  const rayo = new Vector3(), aux = new Vector3();
  const alSuelo = (px, py, y = 0) => { rayo.set((px / L.w) * 2 - 1, 1 - (py / L.h) * 2, 0.5).unproject(camara).sub(camara.position); return aux.copy(camara.position).addScaledVector(rayo, (y - camara.position.y) / rayo.y).clone(); };
  const aPantalla = (v) => { aux.copy(v).project(camara); return [((aux.x + 1) / 2) * L.w, ((1 - aux.y) / 2) * L.h]; };
  // Ancho de las fichas de la mano final según cuántas haya, y cuánto sube la regla para quedar centrada
  const porFila = () => (L.chica ? 5 : 7);
  function medirMano() {
    const n = v.fin ? Math.min(v.mano.length, porFila() * 2) : porFila(), filas = n > porFila() ? 2 : 1, enFila = Math.ceil(n / filas);
    L.sm = Math.min(L.ancho / (Math.max(3, enFila) * 1.1), L.s * (filas > 1 ? 0.45 : 0.66));
    L.sube = v.fin && filas === 1 ? (L.s - L.sm) * 0.62 : 0;
  }
  const fg = (s) => FD * FINO * s * 1.12; // fondo de la regla
  let hecho = "";
  function encajar(forzar) {
    const w = vista.canvas.clientWidth, h = vista.canvas.clientHeight, clave = `${w}|${h}|${v.reserva}`;
    if (!w || !h || (clave === hecho && !forzar)) return;
    hecho = clave; L.w = w; L.h = h;
    camara.aspect = w / h; camara.updateProjectionMatrix();
    const { chica, yMarco: yF, margen, grueso, paso, col, fil, yMuro, yAlta: yA, yBase: yB, yRotulo } = medidas(w, h, v.reserva); L.rotulo = yRotulo;
    // marco: las esquinas del fondo a la vista; los lados se van hacia quien juega
    const zF = alSuelo(w / 2, yF).z, xM = alSuelo(w - margen, yF).x, zN = alSuelo(w / 2, h + 160).z;
    const u = alSuelo(w / 2 + 100, yF).x / 100, T = u * grueso, alto = T * 0.62; // u: unidades por píxel al fondo
    for (const o of [...marco.children]) { marco.remove(o); o.geometry.dispose(); } // three admite soltar dos veces la compartida
    const barra = (largo, x, z, giro) => { const b = new Mesh(new RoundedBoxGeometry(largo, alto * 1.5, T, 4, T * 0.2), mMadera); b.position.set(x, alto * 0.25, z); b.rotation.y = giro; b.castShadow = b.receiveShadow = true; marco.add(b); };
    const fondo = zN - zF;
    barra(2 * xM - 2 * T, 0, zF + T / 2, 0);
    for (const l of [-1, 1]) barra(fondo, l * (xM - T / 2), (zF + zN) / 2, PI / 2);
    // junquillo de latón que sujeta el paño
    const junq = (a, b, x, z) => { const q = new Mesh(new BoxGeometry(a, T * 0.16, b), mLaton); q.position.set(x, T * 0.06, z); marco.add(q); }, j = T * 0.09;
    junq(2 * (xM - T), j, 0, zF + T); for (const l of [-1, 1]) junq(j, fondo, l * (xM - T), (zF + zN) / 2);
    // cantoneras de latón con remate de nube
    const c = new Shape(), k = T * 2.7;
    c.moveTo(-0.04 * T, -0.04 * T); c.lineTo(k, -0.04 * T); c.bezierCurveTo(k * 1.12, T * 0.2, k * 1.12, T * 0.45, k * 0.99, T * 0.5); c.bezierCurveTo(k * 1.1, T * 0.6, k * 1.06, T * 1.04, k * 0.86, T * 1.02);
    c.lineTo(T * 1.02, T * 1.02); c.lineTo(T * 1.02, k * 0.86); c.bezierCurveTo(T * 1.04, k * 1.06, T * 0.6, k * 1.1, T * 0.5, k * 0.99); c.bezierCurveTo(T * 0.45, k * 1.12, T * 0.2, k * 1.12, -0.04 * T, k); c.closePath();
    const gc = new ExtrudeGeometry(c, { depth: T * 0.05, bevelSize: T * 0.03, bevelThickness: T * 0.03, bevelSegments: 2, curveSegments: 8 });
    for (const l of [-1, 1]) {
      const p = new Mesh(gc, mLaton); p.scale.x = -l; p.rotation.x = PI / 2; p.position.set(l * xM, alto + T * 0.07, zF); p.castShadow = p.receiveShadow = true; marco.add(p);
      for (const [a, b] of [[0.5, 0.5], [2.1, 0.5], [0.5, 2.1]]) { const r = new Mesh(new CylinderGeometry(T * 0.09, T * 0.12, T * 0.07, 16), mRegla); r.position.set(l * (xM - a * T), alto + T * 0.12, zF + b * T); marco.add(r); }
    }
    suelo.scale.set(2 * xM, fondo, 1); suelo.position.z = (zF + zN) / 2;

    // murallas
    const mM = L.muro; mM.col = col; mM.fil = fil;
    const P = alSuelo(w / 2, yMuro), pu = alSuelo(w / 2 + paso, yMuro).x;
    mM.s = (pu * (chica ? 0.84 : 0.76)) / (col * FW * 1.03); mM.z = P.z; mM.x = Array.from({ length: CAJAS }, (_, i) => (i - 2.5) * pu);
    const sitios = mM.x.map((x) => ({ x, z: mM.z - (fil * FH * mM.s * 1.03) / 2 - (zF + T), w: col * FW * mM.s * 1.03 + 0.14, d: fil * FH * mM.s * 1.03 + 0.14 }));
    hilo.material.map?.dispose(); hilo.material.map = bordado(2 * (xM - T), fondo - T, sitios); hilo.material.needsUpdate = true;
    hilo.scale.set(2 * (xM - T), fondo - T, 1); hilo.position.z = zF + T + (fondo - T) / 2;

    // regla y ficha grande: llenan lo que queda entre los rótulos y el texto
    const R = L.regla;
    R.z = alSuelo(w / 2, yB).z; const zB = R.z, ru = (L.u = alSuelo(w / 2 + 100, yB).x / 100);
    R.alto = ru * (chica ? 16 : 22); R.y = R.alto * 0.82; L.ancho = Math.min(2 * (xM - T) * 0.95, ru * (chica ? w - 34 : Math.min(w * 0.82, 820)));
    let a = 0.4, b = 6;
    for (let i = 0; i < 22; i++) { const s = (a + b) / 2; R.z = zB - fg(s) / 2; posar(s, 0, p1); p1.y += Math.cos(APOYO) * s * FH * 0.5; p1.z -= Math.sin(APOYO) * s * FH * 0.5 + 0.2; if (aPantalla(p1)[1] > yA) a = s; else b = s; }
    L.s = Math.min(a, ru * w * 0.62, ru * 330); R.z = zB - fg(L.s) / 2;
    L.chica = chica; medirMano();
        reglas.forEach((q, i) => {
      for (const o of [...q.children]) { q.remove(o); o.geometry.dispose(); }
      const pieza = (geo, mat, x, y, z) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; q.add(m); };
      pieza(new RoundedBoxGeometry(L.ancho, R.alto, fg(L.s), 4, R.alto * 0.26), mRegla, 0, R.alto / 2, 0);
      pieza(new BoxGeometry(L.ancho * 0.9, R.alto * 0.1, 0.02), mLaton, 0, R.alto * 0.52, fg(L.s) / 2);
      for (const l of [-1, 1]) pieza(new RoundedBoxGeometry(R.alto * 1.1, R.alto * 1.06, fg(L.s) * 1.03, 3, R.alto * 0.26), mLaton, l * (L.ancho / 2 - R.alto * 0.5), R.alto / 2, 0);
    });
    uF.uFoco.value.set(0, mezcla(mM.z, R.z, 0.6), Math.max(3.4, xM * 0.95));
    const s = luz.shadow.camera, rx = Math.min(xM, 9) + 0.5; luz.target.position.set(0, 0, (zF + R.z) / 2); luz.position.copy(luz.target.position).add(aux.set(-6, 11, 5.5));
    Object.assign(s, { left: -rx, right: rx, top: (R.z - zF) / 2 + 2, bottom: -(R.z - zF) / 2 - 2, near: 1, far: 30 }); s.updateProjectionMatrix();
    ponerReglas();
    luz.shadow.needsUpdate = true;
  }

  function ponerReglas() {
    reglas.forEach((q, i) => { q.position.z = L.regla.z - L.sube - i * L.sm * FH * 1.4; q.visible = i === 0 || mano.length > porFila(); });
  }

  /* ---------- posturas ---------- */
  const p1 = new Vector3(), q1 = new Quaternion(), q2 = new Quaternion(), p2 = new Vector3(), Mx = new Matrix4(), esc = new Vector3();
  const posar = (s, dx, p) => p.set(dx, L.regla.y + Math.cos(APOYO) * FH * s * 0.5 + Math.sin(APOYO) * FD * FINO * s * 0.3, L.regla.z - Math.sin(APOYO) * FH * s * 0.5 + 0.02);
  const erguida = (giro, q) => q.setFromAxisAngle(X, -APOYO).multiply(q2.setFromAxisAngle(Y, giro));
  const cupo = () => L.muro.col * L.muro.fil * 2;
  function plaza(caja, k, p) {
    const { s, col, x, z, fil } = L.muro, n = Math.floor(k / 2), c = n % col, f = Math.floor(n / col), e = 1.03;
    return p.set(x[caja] + (c - (col - 1) / 2) * FW * s * e, FD * s * (0.5 + (k % 2)) + 0.004, z - (fil - f - 0.5) * FH * s * e + empuje[caja].x);
  }

  /* ---------- estado ---------- */
  let v = ini, ix = 0, iy = 0, cogida = false, brillo = 0, tFin = -1, arranque = true;
  const giro = { x: 0, v: 0 }, vuelo = { t: 1, de: 0, a: 0 }, tiro = { x: 0, v: 0 }, mx = { x: 0, v: 0 }, my = { x: 0, v: 0 }, golpe = { x: 0, v: 0 };
  const enMano = () => fichas.find((f) => f.estado === "mano" || f.estado === "entra");
  const cuenta = (i) => {
    let n = v.cajas[i];
    for (const f of fichas) { if (f.caja === i && f.id && (f.estado === "mano" || (f.estado === "entra" && f.t > 0))) n--; if (f.estado === "sale" && f.destino === i) n--; }
    return Math.max(0, Math.min(cupo(), n));
  };
  function vestir(f, c) {
    if (c.honor) { pintarHonor(f.cara, c.honor); pintarHonor(f.dorso, "福"); }
    else { pintarPalabra(f.cara, c.es, c.caja); pintarSentido(f.dorso, c.zh, c.es); }
    f.id = c.id; f.caja = c.honor ? -1 : c.caja; f.u.uJade.value = c.caja === CAJAS - 1 ? 1 : 0;
  }
  // La postura guardada es el principio del viaje siguiente
  const fijar = (f) => { f.p0.copy(f.m.position); f.q0.copy(f.m.quaternion); f.s0 = f.m.scale.x; f.f0 = f.m.scale.z / f.m.scale.x; f.j0 = f.u.uJade.value; };
  function traer(c, espera, ya = quieto) { // «ya»: puesta sobre la regla, como en el dibujo plano que sustituye
    const f = fichas.find((q) => q.estado === "libre") || fichas.find((q) => q.estado === "sale");
    vestir(f, c);
    giro.x = giro.v = 0; vuelo.t = 1; vuelo.de = vuelo.a = 0; tiro.x = tiro.v = 0;
    f.estado = ya ? "mano" : "entra"; f.t = ya ? 1 : -espera;
    if (c.honor) { posar(L.s, 0, f.p0); f.p0.y += 2.6; erguida(0.5, f.q0); f.s0 = L.s; f.f0 = FINO; f.salto = true; f.m.visible = ya; }
    else f.salto = false;
    if (ya && !quieto) golpe.v = 9;
  }
  const mesaLista = () => { // las fichas reveladas de la sesión, de siete en siete, con la palabra tallada
    mano.forEach((h) => { escena.remove(h.m); h.m.material.dispose(); h.cara.t.dispose(); });
    medirMano(); const tope = porFila();
    mano = v.mano.slice(-tope * 2).map((c, i, todas) => {
      const cara = texturaCara(224); pintarPalabra(cara, c.es, null);
      const m = new Mesh(geoGrande, matFicha(g, { caras: [cara.t, cara.t] })); m.castShadow = m.receiveShadow = true; m.visible = false; escena.add(m);
      const n = todas.length, filas = n > tope ? 2 : 1, enUna = filas === 1 ? n : Math.ceil(n / 2), fila = filas === 2 && i < enUna ? 1 : 0, k = i % enUna, de = fila ? enUna : filas === 2 ? n - enUna : n;
      return { m, cara, caja: c.caja, fila, x: k - (de - 1) / 2, i };
    });
    ponerReglas();
  };

  function pintarMuro() {
    let k = 0;
    const s = L.muro.s;
    for (let i = 0; i < CAJAS; i++) for (let j = 0; j < PLAZAS; j++, k++) {
      if (j >= puestas[i] || caida[i][j].espera > 0) { Mx.makeScale(0, 0, 0); muro.setMatrixAt(k, Mx); continue; }
      plaza(i, j, p2); p2.y += caida[i][j].y;
      // ninguna ficha queda puesta al milímetro
      q1.copy(TUMBADA).premultiply(q2.setFromAxisAngle(Y, Math.sin(k * 12.9) * 0.018)); Mx.compose(p2, q1, esc.setScalar(s)); muro.setMatrixAt(k, Mx);
    }
    muro.instanceMatrix.needsUpdate = true;
  }
  function pintarFichas() {
    for (const f of fichas) {
      const { m, estado } = f;
      if (estado === "libre" || (estado === "entra" && f.t <= 0)) { m.visible = false; continue; }
      m.visible = true;
      if (estado === "mano") {
        const q = vuelo.t, alza = Math.sin(PI * tramo(q, 0, 0.86)) * 0.1 * L.s;
        posar(L.s, tiro.x, m.position); m.position.y += alza + Math.min(0.25, Math.abs(tiro.x) * 0.18) - golpe.x * 0.05; m.position.z += alza * 0.5;
        erguida(giro.x + mx.x * 0.16, m.quaternion); m.quaternion.premultiply(q2.setFromAxisAngle(Z, -tiro.x * 0.09)).premultiply(q2.setFromAxisAngle(X, my.x * 0.05));
        m.scale.set(L.s * (1 + golpe.x * 0.01), L.s * (1 - golpe.x * 0.016), L.s * FINO);
      } else if (estado === "entra") {
        const t = suave(f.t), k = Math.max(0, puestas[f.caja] ?? 0);
        if (f.salto) { const c = Math.min(1, f.t * 1.05), y = 1 - c * c; posar(L.s, 0, p1); m.position.copy(p1); m.position.y += y * 2.8; erguida((1 - t) * 0.7, m.quaternion); m.scale.set(L.s, L.s, L.s * FINO); continue; }
        plaza(f.caja, Math.min(cupo() - 1, k), p2); posar(L.s, 0, p1);
        m.position.lerpVectors(p2, p1, t); m.position.y += Math.sin(PI * t) * 1.15 * (1 - t * 0.4);
        erguida(0, q1); m.quaternion.slerpQuaternions(TUMBADA, q1, suave(tramo(f.t, 0.12, 0.96)));
        const s = mezcla(L.muro.s, L.s, Math.pow(t, 1.15)); m.scale.set(s, s, s * mezcla(1, FINO, t));
      } else { // sale: se tumba hacia atrás, se desliza por el paño y encaja en su muralla
        const t = f.t, a = suave(tramo(t, 0, 0.82)), fin = suave(tramo(t, 0.76, 1)), k = Math.min(cupo() - 1, puestas[f.destino]);
        plaza(f.destino, k, p2); const s = mezcla(f.s0, L.muro.s, Math.pow(a, 0.8));
        p1.copy(p2); p1.z += FH * L.muro.s * 1.15 * (1 - fin); p1.y += 0.05 * (1 - fin);
        m.position.lerpVectors(f.p0, p1, a); m.position.y = mezcla(f.p0.y, p1.y, suave(tramo(t, 0, 0.6))) + Math.sin(PI * tramo(t, 0, 0.7)) * 0.42;
        m.quaternion.slerpQuaternions(f.q0, TUMBADA, suave(tramo(t, 0.02, 0.5)));
        m.scale.set(s, s, s * mezcla(f.f0, 1, a)); f.u.uJade.value = mezcla(f.j0, f.destino === CAJAS - 1 ? 1 : 0, tramo(t, 0.45, 0.95));
      }
    }
  }
  function pintarMano() {
    if (!mano.length) return;
    const n = mano.length, T0 = quieto ? -9 : 0.5 + n * 0.055;
    for (const h of mano) {
      const t = quieto ? 1 : tramo(tFin, h.i * 0.055, h.i * 0.055 + 0.62), e = suave(t), gi = quieto ? 1 : suave(tramo(tFin, T0 + h.i * 0.05, T0 + h.i * 0.05 + 0.4)), s = L.sm;
      h.m.visible = t > 0; if (!h.m.visible) continue;
      plaza(h.caja, Math.max(0, puestas[h.caja] - 1), p2); posar(s, h.x * FW * s * 1.05, p1); p1.z -= L.sube + h.fila * L.sm * FH * 1.4;
      h.m.position.lerpVectors(p2, p1, e); h.m.position.y += Math.sin(PI * e) * 0.7 + Math.sin(PI * gi) * 0.2 * s;
      erguida(PI * (1 - gi), q1); h.m.quaternion.slerpQuaternions(TUMBADA, q1, e);
      const r = mezcla(L.muro.s, s, e); h.m.scale.set(r, r, r * mezcla(1, FINO, e));
    }
  }
  // Mientras una ficha pasa por encima de los rótulos, estos se apartan
  let cruza = false;
  const tapa = (m) => { const c = aPantalla(m.position)[1], r = (m.scale.x / L.u) * 0.6; return c + r > L.rotulo && c - r < L.rotulo + 46; };
  function vigilar() {
    const si = fichas.some((f) => { return f.m.visible && (f.estado !== "mano" || vuelo.t < 1) && tapa(f.m); }) || (tFin < 3 && mano.some((h) => h.m.visible && tapa(h.m)));
    if (si !== cruza) { cruza = si; v.alCruzar?.(si); }
  }
  const colocar = () => { pintarMuro(); pintarFichas(); pintarMano(); vigilar(); luz.shadow.needsUpdate = true; };
  const cuadrar = () => { for (let i = 0; i < CAJAS; i++) puestas[i] = cuenta(i); };

  function atender(nuevo, primera) {
    const antes = v; v = nuevo;
    if (nuevo.reserva !== antes.reserva || primera) encajar(primera);
    const f = enMano(), c = v.carta;
    if (c?.id !== f?.id || primera) {
      let espera = 0.05;
      if (f) {
        if (v.ultima && v.ultima.id === f.id && !quieto && !(f.estado === "entra" && f.t <= 0)) { fijar(f); f.estado = "sale"; f.t = 0; f.destino = v.ultima.a; espera = 0.42; }
        else { f.estado = "libre"; f.id = null; }
      }
      if (c) traer(c, espera, quieto || primera);
      else cogida = false;
    }
    if (v.vuelta !== antes.vuelta) { const m = v.vuelta ? PI : 0; if (quieto) giro.x = m; else if (c && c.id === antes.carta?.id) { vuelo.t = 0; vuelo.de = giro.x; vuelo.a = m; } else giro.x = m; }
    if (v.fin !== antes.fin || (primera && v.fin)) { if (v.fin) { mesaLista(); tFin = -0.75; } else { mano.forEach((h) => { h.m.visible = false; escena.remove(h.m); h.m.material.dispose(); h.cara.t.dispose(); }); mano = []; L.sube = 0; ponerReglas(); } }
    if (primera || quieto) cuadrar();
    if (vista.lista || quieto) colocar();
  }

  return {
    escena, camara,
    redim() { encajar(); colocar(); },
    actualizar(nuevo, primera) { atender(nuevo, primera); if (primera) colocar(); vista.repintar(); },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)); iy = Math.max(-1, Math.min(1, y)); },
    arrastre(fase, dx, _dy, dt) {
      const f = enMano(); if (!f || f.estado !== "mano" || !v.carta || v.carta.honor) return;
      const u = L.u;
      if (fase === "inicio") { cogida = true; tiro.v = 0; }
      else if (fase === "mueve") { tiro.x += dx * u * (v.vista ? 1 : 0.35); tiro.v = (dx * u) / (dt / 1000); v.alTirar?.(v.vista ? Math.max(-1, Math.min(1, tiro.x / (0.34 * L.s))) : 0); }
      else {
        cogida = false; v.alTirar?.(0);
        const lejos = Math.abs(tiro.x) > 0.34 * L.s || (Math.abs(tiro.v) > 7 && Math.abs(tiro.x) > 0.12 * L.s), d = Math.sign(tiro.x);
        tiro.v = 0; if ((v.vista && lejos) || (!v.vista && Math.abs(tiro.x) > 0.1 * L.s)) vista.alPasar(d);
      }
    },
    pulsar() { golpe.v += 5; },
    paso(dt) {
      if (quieto) return false;
      let vivo = false;
      if (arranque) { arranque = false; vivo = true; }
      for (const f of fichas) {
        if (f.estado === "entra") { vivo = true; f.t += dt / (f.salto ? 0.5 : f.t < 0 ? 1 : 0.8); if (f.t >= 1) { f.estado = "mano"; golpe.v += 9; v.alSonar?.("posa"); } }
        else if (f.estado === "sale") { vivo = true; f.t += dt / 1.02; if (f.t >= 1) { f.estado = "libre"; f.id = null; f.m.visible = false; empuje[f.destino].v -= 1.5; puestas[f.destino] = Math.min(cupo(), puestas[f.destino] + 1); v.alSonar?.("encaja", f.destino); } }
      }
      if (vuelo.t < 1) { vivo = true; vuelo.t = Math.min(1, vuelo.t + dt / 0.62); giro.x = mezcla(vuelo.de, vuelo.a, suave(tramo(vuelo.t, 0.06, 0.8))); if (vuelo.t === 1) golpe.v += 11; }
      if (cogida) vivo = true; else vivo = muelle(tiro, 0, dt, 150, 17) || vivo;
      vivo = muelle(mx, ix, dt, 40, 10) || vivo; vivo = muelle(my, iy, dt, 40, 10) || vivo; vivo = muelle(golpe, 0, dt, 420, 24) || vivo;
      for (let i = 0; i < CAJAS; i++) {
        vivo = muelle(empuje[i], 0, dt, 260, 15) || vivo;
        const n = cuenta(i);
        if (n < puestas[i]) { puestas[i] = n; vivo = true; }
        else if (n > puestas[i]) { for (let j = puestas[i]; j < n; j++) Object.assign(caida[i][j], { y: 1.5, v: 0, espera: 0.06 * (j - puestas[i]) }); puestas[i] = n; vivo = true; }
        for (let j = 0; j < puestas[i]; j++) {
          const c = caida[i][j];
          if (c.espera > 0) { c.espera -= dt; vivo = true; } else if (c.y > 0) { c.v -= 16 * dt; c.y += c.v * dt; vivo = true; if (c.y <= 0) { c.y = 0; if (c.v < -1.5) { c.v *= -0.18; c.y = 0.001; } } }
        }
      }
      if (mano.length && tFin < 3.2) { tFin += dt; vivo = true; brillo = Math.sin(PI * tramo(tFin, 0.6 + mano.length * 0.055, 3)); }
      else if (!mano.length) brillo = 0;
      uF.uBrillo.value = brillo; luz.intensity = 2.6 + brillo * 0.7;
      if (!vivo) return false;
      colocar();
      return true;
    },
    fuera() { mano.forEach((h) => h.cara.t.dispose()); limpiarFichas(); },
  };
  function limpiarFichas() { fichas.forEach((f) => { f.cara.t.dispose(); f.dorso.t.dispose(); }); g.dispose(); }
}
