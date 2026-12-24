// v34 · 走马灯, el farol giratorio: seis caras de papel con los episodios. Gira con su peso, las sombras de papel corren por dentro
// y por el suelo, y al dar a «Ver ahora» la cara se descuelga, viene hacia la cámara y encaja justo donde está el <video>.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, CustomBlending, CylinderGeometry, DirectionalLight, DoubleSide, Group, LatheGeometry, Matrix4, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, PointLight, Points, Quaternion, Scene, ShaderMaterial,
  Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3,
} from "three";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro } from "../../tres/relieve.js";
import { fundir, grano } from "../generador/formas.js";
import { pintarSiluetas } from "./siluetas.js";
import { APO, LADO, borla, candado, cantonera, celosia, hexagono, marco, mensula, tejado, unir } from "./piezasFarol.js";
import { CAMARA, FOTO } from "./encuadre.js";

const TAU = Math.PI * 2, PASO = TAU / 6, IDA = 0.95, VUELTA = 0.72;
const mod = (a, n) => ((a % n) + n) % n;
const PV = "varying vec2 vUv; varying vec2 vN; varying float vCara; void main() { vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vCara = abs(normalize(normalMatrix * normal).z); gl_Position = projectionMatrix * m; vN = gl_Position.xy / gl_Position.w; }";
const SIL = "uniform sampler2D uSil, uGrano; uniform float uHora; float sil(float u, float v) { return (v < .02 || v > .98) ? 0. : texture2D(uSil, vec2(u, v)).r; }";

// Imagen del episodio sobre papel iluminado por detrás; con uPlano = 1 es exactamente el color del <video>
const matFoto = (comun, n) => new ShaderMaterial({
  uniforms: { ...comun, uFoto: { value: null }, uLuz: { value: 0.4 }, uPlano: { value: 0 }, uVer: { value: 0 }, uCara: { value: n } }, side: DoubleSide, vertexShader: PV,
  fragmentShader: `${SIL} varying vec2 vUv; varying float vCara; uniform sampler2D uFoto; uniform float uLuz, uPlano, uCara, uVer, uTit; void main() {
    vec3 t = texture2D(uFoto, vUv).rgb; vec2 p = vUv - .5; float foco = exp(-dot(p * vec2(1.25, 1.1), p * vec2(1.25, 1.1)) * 3.2);
    float s = sil(uCara / 3. + vUv.x * .33 + uHora * .035, vUv.y * 1.05 - .02) * .5;
    float fibra = texture2D(uGrano, vUv * vec2(2.2, 1.2)).b * .6 + texture2D(uGrano, vUv * vec2(7., .8)).g * .4;
    vec3 luz = mix(vec3(.34, .27, .27), vec3(1.55, 1.26, .95) * (.62 + .66 * foco) * uTit, uLuz);
    vec3 papel = t * luz + vec3(1., .36, .08) * .035 * uLuz * foco; papel *= (1. - .42 * s * min(1., uLuz)) * (.9 + .2 * fibra) * mix(.72, 1., vCara);
    vec2 b = smoothstep(vec2(0.), vec2(.03, .05), .5 - abs(p)); papel *= .55 + .45 * b.x * b.y;
    gl_FragColor = vec4(mix(papel, t, uPlano) * uVer, 1.);
    #include <colorspace_fragment>
  }`,
});
// Papel de las celosías: aquí la sombra de los caballos corre limpia
const matPapel = (comun, n, luz) => new ShaderMaterial({
  uniforms: { ...comun, uLuz: luz, uCara: { value: n } }, vertexShader: PV, side: DoubleSide,
  fragmentShader: `${SIL} varying vec2 vUv; varying float vCara; uniform float uLuz, uCara, uTit; void main() {
    float s = sil((uCara + vUv.x) * .75 + uHora * .055, vUv.y * .92 + .04); float f = exp(-pow((vUv.x - .5) * 2.1, 2.));
    vec3 c = mix(vec3(.10, .028, .02), vec3(1.75, .66, .13) * (.5 + .7 * f) * uTit, uLuz); c = 1. - exp(-c * vec3(1.5, 1.25, 1.)); c *= 1. - s * .9;
    gl_FragColor = vec4(c * (.9 + .2 * texture2D(uGrano, vUv * vec2(5., 1.)).g) * mix(.7, 1., vCara), 1.);
    #include <colorspace_fragment>
  }`,
});
const luces = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };
const BORDE = "float bn = (1. - smoothstep(.62, .98, abs(vN.x))) * (1. - smoothstep(.72, 1., abs(vN.y)));";
// Luz proyectada en la mesa: seis charcos, uno por cara encendida, con las sombras corriendo alrededor
const matMesa = (comun, caras) => new ShaderMaterial({
  uniforms: { ...comun, uCaras: { value: caras }, uGiro: { value: 0 } }, ...luces, vertexShader: PV,
  fragmentShader: `${SIL} varying vec2 vUv; varying vec2 vN; uniform float uGiro, uTenue, uTit, uCaras[6]; void main() {
    vec2 d = (vUv - .5) * 2.; float r = length(d), a = atan(d.x, -d.y) / 6.28318; ${BORDE}
    float q = a * 6. - uGiro / 1.0472, luz = 0.;
    for (int i = 0; i < 6; i++) { float e = abs(mod(q - float(i) + 3., 6.) - 3.); luz += uCaras[i] * exp(-pow(e * 1.75, 4.)); }
    float v = (r - .30) / .42; float s = sil(a * 1.5 - uHora * .055, v * .9 + .02) * smoothstep(.27, .34, r);
    float rejas = .82 + .18 * smoothstep(.2, .5, abs(fract(q * 5.) - .5));
    float anillo = smoothstep(.17, .33, r) * exp(-pow(max(0., r - .33) * 2.5, 1.5));
    float l = (luz * .95 + .10) * anillo * smoothstep(1., .5, r) * rejas * (1. - .88 * s) * bn * uTenue * uTit;
    gl_FragColor = vec4(vec3(1.35, .50, .11) * l, l * .5);
  }`,
});
// Y las mismas sombras, enormes y blandas, en la pared del fondo
const matPared = (comun) => new ShaderMaterial({
  uniforms: comun, ...luces, vertexShader: PV,
  fragmentShader: `${SIL} varying vec2 vUv; varying vec2 vN; uniform float uTenue, uTit; void main() {
    ${BORDE} vec2 d = (vUv - vec2(.5, .52)) * vec2(1.5, 1.35); float r = length(d);
    float u = vUv.x * .62 - uHora * .016, v = (vUv.y - .22) / .56, s = (sil(u, v) + sil(u + .004, v + .01) + sil(u - .004, v - .01)) / 3.;
    float l = exp(-r * r * 5.2) * (1. - .55 * s) * bn * uTenue * uTit * .85;
    gl_FragColor = vec4(vec3(.78, .20, .055) * l, l * .5);
  }`,
});

// Oro trabajado a mano: el grano oscurece los huecos y rompe el reflejo de las caras planas
function oroViejo(uGrano, op) {
  const m = new MeshStandardMaterial(op);
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrano = uGrano;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj; uniform sampler2D uGrano;")
      .replace("#include <color_fragment>", "#include <color_fragment>\nvec3 g1 = texture2D(uGrano, vObj.xy * .6 + vObj.z * .7).rgb, g2 = texture2D(uGrano, vObj.xy * 2.4 + vObj.zz * 1.7).rgb; diffuseColor.rgb *= mix(vec3(.66, .50, .36), vec3(1.05, 1., .94), smoothstep(.30, .66, g1.r * .6 + g2.g * .4));")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (g1.g - .45) * .5, .14, .8);");
  };
  return m;
}

function papelCerrado(W, foto) { // episodio que aún no ha salido: papel de noche, con la imagen apagada si la hay
  const H = Math.round((W * 9) / 16), c = lienzo(W, H), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#3a1a26"); g.addColorStop(1, "#1c0a12"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (foto) { x.globalAlpha = 0.5; x.filter = "grayscale(.9) brightness(.55)"; x.drawImage(foto, 0, 0, W, H); x.filter = "none"; x.globalAlpha = 1; }
  x.strokeStyle = "rgba(242,193,78,.34)"; x.lineWidth = W * 0.005; x.lineCap = "round";
  for (const [cx, cy, r] of [[0.16, 0.7, 0.06], [0.27, 0.8, 0.045], [0.84, 0.66, 0.062], [0.73, 0.79, 0.045], [0.14, 0.28, 0.04], [0.87, 0.26, 0.042]]) {
    x.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.2, q = r * W * (1 - i / 64); x.lineTo(cx * W + Math.cos(a) * q, cy * H - Math.sin(a) * q); } x.stroke();
    x.beginPath(); x.moveTo((cx - 0.09) * W, cy * H + r * W); x.lineTo((cx + 0.09) * W, cy * H + r * W); x.stroke();
  }
  return c;
}
const cargar = (url, W) => new Promise((si) => {
  const t = new TextureLoader().load(url, () => {
    if (W < t.image.width) { const c = lienzo(W, Math.round((W * 9) / 16)); c.getContext("2d").drawImage(t.image, 0, 0, c.width, c.height); t.image = c; }
    t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; si(t);
  }, undefined, () => si(null));
});

export default async function crearFarol(vista, ini) {
  const quieto = vista.quieto, grande = (vista.px || 600) > 700, anchoFoto = grande ? 1280 : 768;
  const escena = new Scene(), camara = new PerspectiveCamera(30, 1, 0.1, 40);
  camara.position.set(0, CAMARA.y + Math.sin(CAMARA.alza) * CAMARA.lejos, Math.cos(CAMARA.alza) * CAMARA.lejos);
  camara.lookAt(0, CAMARA.y, 0);
  camara.updateMatrixWorld();
  const sol = new DirectionalLight("#ffe0b4", 2.3), filo = new DirectionalLight("#7f9cc8", 0.9);
  sol.position.set(-2.6, 7.5, 5.2); sol.castShadow = true; sol.shadow.mapSize.set(grande ? 2048 : 1024, grande ? 2048 : 1024);
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
  sol.target.position.set(0, 1, 0); sol.shadow.radius = 4; sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.02; sol.shadow.autoUpdate = false;
  filo.position.set(5, 2.5, -3);
  const vela = new PointLight("#ff9a3c", 10, 9, 1.5);
  escena.add(sol, sol.target, filo);

  const comun = { uSil: { value: pintarSiluetas(grande ? 2048 : 1024) }, uGrano: { value: grano(128) }, uHora: { value: 0 }, uTit: { value: 1 }, uTenue: { value: 1 } };
  const mOro = oroViejo(comun.uGrano, { color: "#f6b84c", metalness: 1, roughness: 0.27 }), mLaca = new MeshPhysicalMaterial({ color: "#7d0a15", roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.34 });
  const mNegra = new MeshPhysicalMaterial({ color: "#2a0a0a", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.4, envMapIntensity: 0.5 }), mTeja = new MeshPhysicalMaterial({ color: "#0f5f4a", roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 });
  const mJade = new MeshPhysicalMaterial({ color: "#4fb183", roughness: 0.25, clearcoat: 1, emissive: "#0c3a26", emissiveIntensity: 0.5 }), mSeda = new MeshStandardMaterial({ color: "#c2121f", roughness: 0.55, emissive: "#5a0408", emissiveIntensity: 0.35, side: DoubleSide });
  const pon = (padre, geo, mat, sombra = true) => { const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = sombra; padre.add(m); return m; };

  const colgado = new Group(), farol = new Group();
  colgado.position.y = 5.2; farol.position.y = -5.2; colgado.add(farol); escena.add(colgado);

  /* ---- armazón ---- */
  const { faldon, tejas, oro, puntas } = tejado();
  pon(farol, faldon, new MeshStandardMaterial({ color: "#07372b", roughness: 0.7 })); pon(farol, tejas, mTeja); pon(farol, oro, mOro);
  await respiro();
  pon(farol, hexagono([[1.6, 2.13], [1.93, 2.13], [1.95, 2.09], [1.9, 2.05]]), mNegra);
  pon(farol, hexagono([[1.9, 2.06], [1.92, 2.045], [1.92, 2.02], [1.88, 1.99], [1.84, 1.98]]), mNegra);
  pon(farol, hexagono([[1.84, 1.99], [1.82, 1.89], [1.4, 1.88]]), mNegra);
  pon(farol, hexagono([[1.4, -0.02], [1.83, -0.01], [1.86, -0.04], [1.86, -0.12], [1.8, -0.15]]), mLaca);
  pon(farol, hexagono([[1.862, -0.055], [1.885, -0.06], [1.885, -0.095], [1.862, -0.1]]), mOro);
  pon(farol, hexagono([[1.8, -0.14], [1.72, -0.2], [1.5, -0.26], [1.1, -0.3], [0.5, -0.33], [0.24, -0.4], [0.001, -0.42]]), mNegra);
  pon(farol, hexagono([[1.5, -0.245], [1.53, -0.262], [1.5, -0.28], [1.44, -0.29]]), mOro);
  // caras: raíles, celosías con su papel y ménsulas
  const raiz = [], luzCara = [], w = LADO - 0.15, gCel = celosia(w, 0.32), gMar = marco(w - 0.05, 0.3, 0.02, 0.03), gRail = [[0.385, 0.05], [1.485, 0.05]], gMen = mensula(), gRos = new SphereGeometry(0.03, 14, 10).scale(1, 1, 0.6);
  for (let i = 0; i < 6; i++) {
    const c = new Group(); c.rotation.y = i * PASO; farol.add(c); raiz.push(c);
    luzCara.push({ value: 0.3 });
    for (const y of [0.19, 1.7]) {
      const m = pon(c, new PlaneGeometry(w, 0.32), matPapel(comun, i, luzCara[i]), false); m.position.set(0, y, APO - 0.05);
      for (const [g, mat] of [[gCel, mLaca], [gMar, mOro]]) pon(c, g, mat).position.set(0, y, APO - 0.035);
      for (const x of [-w / 6, w / 6]) pon(c, gRos, mOro).position.set(x, y, APO - 0.0);
    }
    for (const [y, h] of gRail) { const r = pon(c, new CylinderGeometry(h / 2, h / 2, w, 6).rotateZ(Math.PI / 2), mLaca); r.position.set(0, y, APO - 0.02); }
    for (const s of [-1, 1]) { const m = pon(c, gMen, mOro); m.position.set(s * (w / 2 - 0.01), 1.88, APO + (s > 0 ? 0.04 : 0.02)); m.rotation.y = s > 0 ? Math.PI : 0; m.scale.set(0.8, 0.62, 1); }
    fundir(c);
  }
  // columnas con anillos y capiteles
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * PASO, x = Math.sin(a) * LADO, z = Math.cos(a) * LADO;
    pon(farol, new CylinderGeometry(0.07, 0.07, 1.94, 24).translate(x, 0.93, z), mLaca);
    pon(farol, unir([0.06, 0.38, 0.42, 1.46, 1.5, 1.82].map((y) => new TorusGeometry(0.073, 0.014, 8, 28).rotateX(Math.PI / 2).translate(x, y, z)).concat(new SphereGeometry(0.085, 20, 14).translate(x, -0.05, z), new CylinderGeometry(0.1, 0.075, 0.07, 24).translate(x, 1.9, z))), mOro);
  }
  // remate: aspas que mueve el aire caliente, loto y perla; de ahí sube el cordón
  const Y = 2.83, aspas = new Group(); aspas.position.y = Y + 0.13; farol.add(aspas);
  { const p = []; for (let i = 0; i < 12; i++) p.push(new PlaneGeometry(0.1, 0.3).translate(0, 0.2, 0).rotateX(-Math.PI / 2).rotateZ(0.6).rotateY((i * TAU) / 12)); const m = pon(aspas, unir(p), new MeshStandardMaterial({ color: "#f6b84c", metalness: 1, roughness: 0.3, side: DoubleSide })); m.castShadow = false; pon(aspas, new TorusGeometry(0.36, 0.012, 8, 48).rotateX(Math.PI / 2), mOro); }
  pon(farol, new LatheGeometry([[0.001, -0.1], [0.36, -0.1], [0.36, -0.03], [0.26, 0], [0.12, 0.04], [0.08, 0.13], [0.1, 0.2], [0.2, 0.24], [0.17, 0.28], [0.09, 0.3], [0.13, 0.36], [0.15, 0.42], [0.11, 0.49], [0.04, 0.53], [0.03, 0.57], [0.001, 0.58]].map((p) => new Vector2(...p)), 48).translate(0, Y, 0), mOro);
  pon(farol, new TorusGeometry(0.06, 0.016, 10, 28).translate(0, Y + 0.63, 0), mOro);
  pon(farol, new CylinderGeometry(0.022, 0.022, 3, 10).translate(0, Y + 2.18, 0), mSeda);
  // borlas: seis en las esquinas y una grande debajo. Con el giro, se abren
  const borlas = [], bE = borla(0.86, 0.95), bG = borla(0.78, 1.55);
  const colgar = (g, x, y, z, a) => { const p = new Group(), q = new Group(); p.position.set(x, y, z); p.rotation.y = a; p.add(q); g.forEach((k, i) => pon(q, k, [mOro, mJade, mSeda][i])); farol.add(p); borlas.push({ q, a: { x: 0, v: 0 }, b: { x: 0, v: 0 }, i: borlas.length }); };
  puntas.forEach((p, i) => colgar(bE, p.x, p.y, p.z, (i + 0.5) * PASO));
  colgar(bG, 0, -0.4, 0, 0);
  fundir(farol);
  await respiro();

  /* ---- por dentro: vela y tambor de papel recortado ---- */
  const tambor = new Mesh(new CylinderGeometry(1.15, 1.15, 0.95, 64, 1, true), new ShaderMaterial({ uniforms: comun, vertexShader: PV, side: DoubleSide, fragmentShader: `${SIL} varying vec2 vUv; uniform float uTit; void main() { if (sil(vUv.x * 2., vUv.y) < .5) discard; gl_FragColor = vec4(.09, .012, .01, 1.); }` }));
  tambor.position.y = 0.92; farol.add(tambor);
  const fondo = new Mesh(new SphereGeometry(1.7, 24, 16), new ShaderMaterial({ uniforms: comun, vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", side: 1, fragmentShader: "varying vec3 p; uniform float uTit; void main() { float d = exp(-pow(abs(p.y) * 1.1, 2.)); gl_FragColor = vec4(vec3(.95, .40, .09) * (.18 + .75 * d) * uTit, 1.);\n#include <colorspace_fragment>\n}" }));
  fondo.position.y = 0.92; fondo.scale.y = 0.55; farol.add(fondo);
  pon(farol, new CylinderGeometry(0.13, 0.14, 0.5, 24).translate(0, 0.4, 0), new MeshStandardMaterial({ color: "#ffe6b8", emissive: "#ff9a40", emissiveIntensity: 0.6 }), false);
  vela.position.y = 0.95; farol.add(vela);

  /* ---- hojas: marco, cantoneras e imagen; son las que se descuelgan ---- */
  const [fw, fh] = FOTO, gMarco = marco(fw, fh, 0.035, 0.035, 0.012), gMarcoL = marco(fw + 0.07, fh + 0.07, 0.034, 0.024, 0.02), gCant = cantonera(0.19), gFoto = new PlaneGeometry(fw + 0.01, fh + 0.01);
  const gSello = new LatheGeometry([[0.001, 0], [0.115, 0], [0.125, 0.012], [0.125, 0.026], [0.112, 0.036], [0.1, 0.03], [0.001, 0.03]].map((p) => new Vector2(...p)), 48).rotateX(Math.PI / 2);
  const tri = new Shape(); tri.moveTo(-0.034, -0.05); tri.lineTo(0.054, 0); tri.lineTo(-0.034, 0.05); tri.closePath();
  const gTri = new ShapeGeometry(tri), mTri = new MeshStandardMaterial({ color: "#4a0a10", roughness: 0.6 });
  const mSello = new MeshStandardMaterial({ color: "#ffcb62", metalness: 1, roughness: 0.3, emissive: "#a86a10", emissiveIntensity: 0.35 });
  const lock = candado();
  const hojas = raiz.map((c, i) => {
    const h = new Group(); h.position.set(0, 0.935, APO); c.add(h);
    const foto = pon(h, gFoto, matFoto(comun, i), false);
    pon(h, gMarco, mOro); pon(h, gMarcoL, mLaca); fundir(h);
    const cantos = [];
    for (const [x, y, r] of [[-1, -1, 0], [1, -1, 1], [1, 1, 2], [-1, 1, 3]]) { const m = pon(h, gCant, mOro); m.position.set((x * fw) / 2, (y * fh) / 2, 0.034); m.rotation.z = (r * Math.PI) / 2; cantos.push(m); }
    const sello = new Group(); pon(sello, gSello, mSello); pon(sello, gTri, mTri, false).position.z = 0.034; sello.position.set(-fw / 2 + 0.24, -fh / 2 + 0.23, 0.02); h.add(sello);
    const cierre = new Group(); pon(cierre, lock.cuerpo, mOro); pon(cierre, lock.ojo, mTri, false); cierre.position.set(0, -0.03, 0.03); cierre.scale.setScalar(0.95); h.add(cierre);
    return { h, foto, cantos, sello, cierre, carta: undefined, luz: { x: 0.3, v: 0 }, fogonazo: 0 };
  });

  /* ---- luz en la mesa y en la pared ---- */
  const caras = [0, 0, 0, 0, 0, 0], mesa = new Mesh(new CircleGeometry(5.4, 64).rotateX(-Math.PI / 2), matMesa(comun, caras)); mesa.position.y = -1.32; mesa.renderOrder = -1; escena.add(mesa);
  const pared = new Mesh(new PlaneGeometry(15, 10), matPared(comun)); pared.position.set(0, 1.6, -3.4); pared.renderOrder = -2; escena.add(pared);

  /* ---- chispas ---- */
  const NC = grande ? 70 : 44, gCh = new BufferGeometry(), pCh = new Float32Array(NC * 3), oCh = new Float32Array(NC), ch = Array.from({ length: NC }, () => ({ t: 0 })); let iCh = 0;
  gCh.setAttribute("position", new BufferAttribute(pCh, 3)); gCh.setAttribute("op", new BufferAttribute(oCh, 1));
  const mCh = new ShaderMaterial({ ...luces, uniforms: { uEsc: { value: 300 } }, vertexShader: "attribute float op; varying float o; uniform float uEsc; void main() { o = op; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = .1 * uEsc / -m.z; }", fragmentShader: "varying float o; void main() { float n = exp(-dot(gl_PointCoord - .5, gl_PointCoord - .5) * 22.) * o; gl_FragColor = vec4(mix(vec3(1., .35, .05), vec3(1., .9, .6), n) * n, n * .5); }" });
  const chispas = new Points(gCh, mCh); chispas.frustumCulled = false; escena.add(chispas);
  const saltar = (n) => { for (let i = 0; i < n; i++) { const c = ch[iCh++ % NC], l = Math.floor(Math.random() * 4), u = Math.random() - 0.5; c.t = c.T = 0.7 + Math.random() * 0.9; c.p = [l < 2 ? u * fw : (l === 2 ? 0.5 : -0.5) * fw, 0.935 + (l < 2 ? (l ? 0.5 : -0.5) * fh : u * fh), APO + 0.1]; c.v = [c.p[0] * 0.5 + (Math.random() - 0.5), Math.random() * 1.5, 0.3 + Math.random() * 0.8]; } };

  /* ---- episodios en las caras ---- */
  // Con más de seis episodios, cada cara cambia de imagen cuando queda por detrás
  let datos = ini, M = Math.max(6, ini.cartas.length);
  const fotos = new Map(), cerradas = new Map();
  const pedir = (k) => {
    const c = datos.cartas[k]; if (!c?.foto) return null;
    if (!fotos.has(k)) { const o = { t: null }; o.p = cargar(c.foto, anchoFoto).then((t) => { if (vista.muerta) { t?.dispose(); return; } o.t = t; vestir(true); vista.repintar(); }); fotos.set(k, o); }
    return fotos.get(k).t;
  };
  const cartaDe = (f) => mod(Math.round((pos.x - f) / 6) * 6 + f, M);
  function vestir(forzar) {
    hojas.forEach((o, f) => {
      const k = cartaDe(f); if (k === o.carta && !forzar) return;
      o.carta = k;
      const c = datos.cartas[k], cerrada = !c || c.cerrada, t = pedir(k);
      let tex = t;
      if (cerrada) { const kk = `${k}|${!!t}`; if (!cerradas.has(kk)) { const x = new CanvasTexture(papelCerrado(640, t?.image)); x.colorSpace = SRGBColorSpace; x.anisotropy = 4; cerradas.set(kk, x); } tex = cerradas.get(kk); }
      o.foto.material.uniforms.uFoto.value = tex; o.foto.material.uniforms.uVer.value = tex ? 1 : 0;
      o.cierre.visible = !!c?.cerrada; o.sello.visible = !!c && !cerrada;
    });
  }

  /* ---- estado ---- */
  const pos = { x: ini.u, v: 0 }, vaiven = { x: 0, v: 0 }, cabeceo = { x: 0, v: 0 }, tenue = { x: 1, v: 0 };
  let hora = 0, a = ini.abierta ? 1 : 0, uP = ini.u, cogido = false, impulso = 0, avisada = false, px = 0, py = 0, uAviso = ini.u, focal = 1, ancho = 1, alto = 1, sup = 0;
  const m1 = new Matrix4(), m2 = new Matrix4(), pA = new Vector3(), pB = new Vector3(), pC = new Vector3(), sA = new Vector3(), qA = new Quaternion(), qB = new Quaternion(), uno = new Vector3(1, 1, 1);
  const total = () => Math.max(1, datos.cartas.filter((c) => !c.cerrada).length);
  const luzDe = (o) => { const c = datos.cartas[o.carta]; if (!c || c.cerrada) return 0.16; return c.vista ? 1.08 : 0.46; };

  function colocar() {
    comun.uHora.value = hora;
    comun.uTit.value = quieto ? 1 : 0.96 + 0.04 * Math.sin(hora * 9.1) * Math.sin(hora * 5.3);
    const vistas = datos.cartas.filter((c) => c.vista && !c.cerrada).length / total(), T = tenue.x;
    comun.uTenue.value = T * (0.72 + 0.28 * vistas);
    escena.environmentIntensity = 0.16 + 0.46 * T; sol.intensity = 0.3 + 1.35 * T; filo.intensity = 0.3 + 0.6 * T; vela.intensity = (5 + 8 * vistas) * (0.3 + 0.7 * T) * comun.uTit.value;
    farol.rotation.y = -pos.x * PASO + px * 0.13;
    colgado.rotation.set(cabeceo.x - py * 0.012, 0, vaiven.x);
    aspas.rotation.y = hora * 1.6; tambor.rotation.y = -hora * 0.35;
    const f = mod(uP, 6), e = suave(a);
    hojas.forEach((o, i) => {
      const frente = Math.max(0, Math.cos((i - pos.x) * PASO)), l = o.luz.x * (0.45 + 0.55 * T) + o.fogonazo, un = o.foto.material.uniforms;
      un.uLuz.value = l + 0.32 * frente ** 6 * T * (datos.cartas[o.carta]?.cerrada ? 0.4 : 1); luzCara[i].value = Math.min(1.5, l * 0.95 + o.fogonazo * 0.4); caras[i] = 0.4 + 0.75 * Math.min(1.5, o.luz.x + o.fogonazo);
      un.uPlano.value = i === f ? tramo(a, 0.35, 0.98) : 0;
      o.sello.scale.setScalar(Math.max(0.001, i === f ? 1 - suave(tramo(a, 0.05, 0.4)) : 1));
      const ck = i === f ? 1 - suave(tramo(a, 0.5, 0.95)) : 1; for (const m of o.cantos) m.scale.setScalar(Math.max(0.001, ck)); // las cantoneras se recogen: el vídeo se ve entero
      o.h.position.set(0, 0.935, APO); o.h.quaternion.identity(); o.h.scale.setScalar(1);
    });
    mesa.material.uniforms.uGiro.value = -farol.rotation.y;
    if (a > 0 && datos.pantalla) {
      // de la cara del farol al rectángulo exacto del <video>
      const o = hojas[f].h; escena.updateMatrixWorld();
      m1.copy(o.matrixWorld).decompose(pA, qA, sA);
      const r = datos.pantalla, d = (fw * focal) / (r.w * ancho);
      pB.set(((r.x + r.w / 2 - 0.5) * ancho * d) / focal, (-((r.y + r.h / 2 - 0.5) * alto - sup / 2) * d) / focal, -d).applyMatrix4(camara.matrixWorld);
      qB.copy(camara.quaternion);
      pC.copy(pA).lerp(pB, 0.35); pC.z += 0.7; pC.y += 0.16; // sale recta hacia fuera antes de crecer
      const k = 1 - e; pA.multiplyScalar(k * k).addScaledVector(pC, 2 * k * e).addScaledVector(pB, e * e);
      qA.slerp(qB, suave(tramo(a, 0.1, 0.95)));
      if (!quieto) { const g = Math.sin(a * Math.PI) * 0.1; qB.setFromAxisAngle(uno.set(0, 1, 0), g); qA.multiply(qB); uno.set(1, 1, 1); }
      m2.compose(pA, qA, uno); m1.copy(raiz[f].matrixWorld).invert().multiply(m2).decompose(o.position, o.quaternion, o.scale);
    }
  }

  return {
    escena, camara,
    redim(W, H) {
      ancho = W; alto = H;
      sup = (datos.sup || 0) * H; // franja del título: el farol se encuadra por debajo y el cordón sube por detrás
      const s = Math.min((H - sup) / CAMARA.alto, W / CAMARA.ancho); // píxeles por unidad a la distancia del eje
      focal = s * CAMARA.lejos; camara.fov = (Math.atan(H / 2 / focal) * 360) / Math.PI; camara.setViewOffset(W, H, 0, -sup / 2, W, H); mCh.uniforms.uEsc.value = focal;
      colocar();
    },
    async despues() {},
    actualizar(v, primera) {
      const antes = datos; datos = v; M = Math.max(6, v.cartas.length);
      if (primera) { pos.x = uP = uAviso = v.u; vestir(true); hojas.forEach((o) => { o.luz.x = luzDe(o); }); for (let k = 0; k < v.cartas.length; k++) pedir(k); a = v.abierta ? 1 : 0; tenue.x = v.abierta ? 0.3 : 1; }
      else if (v.cartas.length !== antes.cartas.length || v.cartas.some((c, i) => c.cerrada !== antes.cartas[i].cerrada)) vestir(true);
      if (v.abierta !== antes.abierta || v.u !== antes.u) avisada = false;
      if (v.u !== uAviso) { uAviso = v.u; impulso = 0; }
      if (quieto) { pos.x = uP = v.u; vestir(); a = v.abierta ? 1 : 0; tenue.x = v.abierta ? 0.3 : 1; hojas.forEach((o) => { o.luz.x = luzDe(o); }); }
      else if (!primera) hojas.forEach((o) => { if (datos.cartas[o.carta]?.vista && !antes.cartas[o.carta]?.vista) o.prender = true; });
      colocar(); sol.shadow.needsUpdate = true; vista.repintar();
    },
    puntero(x, y) { px = Math.max(-1, Math.min(1, x)); py = Math.max(-1, Math.min(1, y)); },
    arrastre(f, dx, _dy, dt, w0) {
      if (a > 0 || datos.abierta) return;
      const d = (-dx / (w0 || 400)) * 2.6;
      if (f === "inicio") { cogido = true; impulso = 0; }
      else if (f === "mueve") { pos.x += d; impulso = impulso * 0.6 + (d / (dt / 1000)) * 0.4; pos.v = impulso; avisar(); }
      else if (cogido) { cogido = false; pos.v = Math.max(-7, Math.min(7, impulso)); const meta = Math.round(pos.x + pos.v * 0.16); if (meta !== uAviso) { uAviso = meta; vista.alPasar({ u: meta }); } }
    },
    paso(dt) {
      if (quieto) return false;
      const v0 = pos.v, uMeta = a > 0 ? uP : uAviso;
      hora += dt * (0.55 + 0.45 * tenue.x);
      let sombra = cogido;
      if (!cogido) sombra = muelle(pos, uMeta, dt, 34, 8.6) || sombra;
      vestir();
      const listo = Math.abs(pos.x - uAviso) < 0.03 && Math.abs(pos.v) < 0.4;
      if (a === 0) uP = uAviso;
      if (datos.abierta && uP === uAviso && listo && a < 1) a = Math.min(1, a + dt / IDA);
      else if ((!datos.abierta || uP !== uAviso) && a > 0) {
        a = Math.max(0, a - dt / VUELTA);
        if (a === 0) { const o = hojas[mod(uP, 6)]; if (o.prender) { o.prender = false; o.fogonazo = 1.15; saltar(NC - 6); cabeceo.v += 0.12; } }
      }
      if (a === 1 && datos.abierta && !avisada) { avisada = true; vista.alPasar({ llegada: true }); }
      hojas.forEach((o) => { if (o.prender && a === 0) o.prender = false; muelle(o.luz, o.prender ? 0.42 : luzDe(o), dt, 14, 7); o.fogonazo *= Math.exp(-1.9 * dt); if (o.fogonazo < 0.004) o.fogonazo = 0; });
      muelle(tenue, datos.abierta ? 0.3 : 1, dt, 16, 8);
      // el cordón acusa el arranque y el frenazo; las borlas se abren con la velocidad
      const ac = Math.max(-40, Math.min(40, (pos.v - v0) / Math.max(dt, 0.004)));
      muelle(vaiven, 0, dt, 12, 2.2); vaiven.v += ac * 0.0009; muelle(cabeceo, 0, dt, 16, 2.4);
      const w1 = pos.v * PASO;
      for (const b of borlas) { muelle(b.a, b.i < 6 ? -Math.min(0.6, w1 * w1 * 0.05) : 0, dt, 30, 4.5); muelle(b.b, -w1 * (b.i < 6 ? 0.045 : 0) + Math.sin(hora * 1.3 + b.i) * 0.018, dt, 26, 3.6); b.q.rotation.set(b.a.x + cabeceo.x * -1.5, 0, b.b.x - vaiven.x * 1.6); }
      let hay = false;
      ch.forEach((c, i) => { if (c.t > 0) { hay = true; c.t -= dt; c.v[1] -= 1.6 * dt; for (let k = 0; k < 3; k++) { c.p[k] += c.v[k] * dt; pCh[i * 3 + k] = c.p[k]; } oCh[i] = Math.max(0, c.t / c.T); } else oCh[i] = 0; });
      gCh.attributes.position.needsUpdate = gCh.attributes.op.needsUpdate = true;
      if (sombra || (a > 0 && a < 1)) sol.shadow.needsUpdate = true;
      colocar();
      // con el vídeo en marcha y todo asentado, el 3D descansa
      return !(a === 1 && avisada && !hay && Math.abs(tenue.x - 0.3) < 0.01);
    },
    fuera() { for (const o of fotos.values()) o.t?.dispose(); for (const t of cerradas.values()) t.dispose(); comun.uSil.value.dispose(); comun.uGrano.value.dispose(); },
  };

  function avisar() { const n = Math.round(pos.x); if (n !== uAviso) { uAviso = n; vista.alPasar({ u: n }); } }
}
