// v34 · 八卦炉: el horno de Laozi. Bronce fundido de tres patas, anillo de los ocho trigramas y tapa calada con bisagra.
// El fuego sale de los datos: nivel (0–3), tema escrito y fase real de la generación.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CustomBlending, CylinderGeometry, DirectionalLight, DoubleSide, Group,
  LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, NormalBlending, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, PointLight, Points,
  Scene, ShaderMaterial, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro } from "../../tres/relieve.js";
import { cuerda, curvar, fundir, grano, largoPerfil, rectangulo, tubo } from "./formas.js";

const TAU = Math.PI * 2;
// Orden de la novela (cap. 7): 乾坎艮震巽离坤兑, el del Cielo Posterior. Líneas de abajo arriba; 1 = yang (entera).
export const TRIGRAMAS = [["乾", "111"], ["坎", "010"], ["艮", "001"], ["震", "100"], ["巽", "011"], ["离", "101"], ["坤", "000"], ["兑", "110"]];
const FUEGO_NIVEL = [0.52, 0.64, 0.76, 0.88];
const Y_BORDE = 1.99;
// El lienzo asoma por los lados y por abajo (v34-recursos-generador.css) para que la luz del suelo no se corte
const SOBRA_X = 1.24, SOBRA_Y = 1.1;

/* ---------- materiales ---------- */
// Bronce viejo: pátina verde donde no roza la mano, oro gastado en los relieves y calor cerca de las bocas
function bronce(comun, { claro = 0.5, verde = 0.5, rugoso = 0.42, calor = 1, lado } = {}) {
  const m = new MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: rugoso, envMapIntensity: 1.15, ...(lado ? { side: lado } : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comun, { uClaro: { value: claro }, uVerde: { value: verde }, uCalor: { value: calor }, uBrillo: m.userData.brillo || (m.userData.brillo = { value: 0 }) });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj; varying vec3 vNob;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position; vNob = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vObj; varying vec3 vNob; uniform sampler2D uGrano; uniform float uClaro, uVerde, uCalor, uFuego, uBrillo, uHora;
      vec3 granoEn(vec3 p) { return (texture2D(uGrano, p.xy).rgb + texture2D(uGrano, p.zy + .37).rgb + texture2D(uGrano, p.xz + .71).rgb) / 3.; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 gr = granoEn(vObj * .55), gf = granoEn(vObj * 2.3);
      float pat = smoothstep(.44, .60, gr.r * .55 + gf.g * .45 + uVerde * .16 - .08 - .06 * vNob.y);
      float gasto = smoothstep(.40, .62, gf.r * .5 + gr.b * .5 + uClaro * .22 - .11);
      vec3 metal = mix(vec3(.23, .105, .038), vec3(.86, .52, .19), gasto * (.25 + .75 * uClaro));
      vec3 cardenillo = mix(vec3(.035, .13, .10), vec3(.16, .36, .27), gf.b);
      pat *= uVerde;
      diffuseColor.rgb = mix(metal, cardenillo, pat);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (gf.b - .5) * .5 + pat * .42 - gasto * .08, .16, 1.);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = 1. - pat * .8;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float q = uFuego * uCalor, banda = exp(-pow((vObj.y - .95) * 2.7, 2.)) + .55 * exp(-pow((vObj.y - 1.98) * 5., 2.));
      totalEmissiveRadiance += vec3(1., .16, .02) * banda * pow(max(0., q - .35), 1.7) * (.5 + gf.r) * .62;
      totalEmissiveRadiance += vec3(1., .42, .08) * uBrillo * (.75 + .5 * gf.r);`);
  };
  return m;
}

const GLSL_FUEGO = `
  uniform sampler2D uGrano; uniform float uHora, uFuego; varying vec2 vUv;
  vec3 llama(float c) { return vec3(1.9, .30, .03) * smoothstep(.02, .5, c) + vec3(1.2, .85, .08) * smoothstep(.4, .85, c) + vec3(.6, .9, .75) * smoothstep(.8, 1.25, c); }`;
const VERT_UV = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const SALIDA = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";

// Pared de brasas y llamas que se ve por las bocas
const matBrasas = (comun) => new ShaderMaterial({
  uniforms: comun, vertexShader: VERT_UV,
  fragmentShader: `${GLSL_FUEGO} void main() {
    vec2 p = vec2(vUv.x * 4., vUv.y * .55);
    float n = texture2D(uGrano, p + vec2(0., -uHora * .32)).r * .6 + texture2D(uGrano, p * 2.1 + vec2(.3, -uHora * .55)).g * .5;
    float brasa = texture2D(uGrano, p * vec2(2., 3.) + uHora * .012).g;
    float base = smoothstep(.62, .0, vUv.y);
    float c = (n * 1.9 - .72 - vUv.y * .8) * (.55 + .8 * uFuego) * smoothstep(0., .12, uFuego) + base * smoothstep(.40, .70, brasa) * (.14 + .5 * uFuego);
    gl_FragColor = vec4(vec3(.10, .016, .004) * (.2 + uFuego) + llama(clamp(c, 0., .7)) * (.5 + .3 * uFuego), 1.);${SALIDA}}`,
});
// Boca del horno vista desde arriba: remolino de fuego
const matRemolino = (comun) => new ShaderMaterial({
  uniforms: comun, vertexShader: VERT_UV,
  fragmentShader: `${GLSL_FUEGO} void main() {
    vec2 d = vUv - .5; float r = length(d) * 2., a = atan(d.y, d.x) / 6.2832;
    float n = texture2D(uGrano, vec2(a * 3. + r * .4 - uHora * .10, r * .55 - uHora * .16)).r * .6 + texture2D(uGrano, vec2(a * 6. - uHora * .07, r - uHora * .3)).g * .5;
    float c = (n * 1.55 - .28 - r * .35) * (.25 + 1.15 * uFuego) * smoothstep(0., .15, uFuego);
    gl_FragColor = vec4(vec3(.018, .006, .004) + llama(max(0., c)) * (.4 + 1.6 * uFuego), 1.);${SALIDA}}`,
});
// Lengua de fuego: plano que mira a la cámara, recortado con ruido
const matLlama = (comun, semilla, altura) => new ShaderMaterial({
  uniforms: { ...comun, uAlto: altura, uSem: { value: semilla } }, vertexShader: VERT_UV, transparent: true, depthWrite: false, side: DoubleSide,
  blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  fragmentShader: `${GLSL_FUEGO} uniform float uAlto, uSem; void main() {
    vec2 p = vUv; float w = texture2D(uGrano, vec2(p.x * .5 + uSem, p.y * .42 - uHora * .5)).r - .5;
    p.x += w * .62 * p.y; float x = abs(p.x - .5) * 2.;
    float n = texture2D(uGrano, vec2(p.x * .7 + uSem * 3., p.y * .5 - uHora * .85)).g;
    float forma = 1. - x / max(.06, (1. - pow(p.y, .8)) * .92) ;
    float c = clamp(forma * 1.15 - p.y * .55 + (n - .5) * 1.7, 0., 1.6) * smoothstep(0., .10, p.y) * smoothstep(1., .7, p.y) * uAlto;
    vec3 col = llama(c); float al = clamp(c * 1.25, 0., 1.);
    gl_FragColor = vec4(col, 1.);${SALIDA} gl_FragColor.rgb *= al; gl_FragColor.a = al * .82; }`,
});

/* ---------- partículas: chispas, vapor y humo en un solo dibujo ---------- */
class Particulas {
  constructor(n) {
    this.n = n;
    this.p = Array.from({ length: n }, () => ({ viva: 0 }));
    const g = (this.geo = new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("dato", new BufferAttribute(new Float32Array(n * 4), 4)); // tamaño, opacidad, tipo, giro
    this.mat = new ShaderMaterial({
      uniforms: { uEsc: { value: 1 }, uGrano: { value: null } }, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      vertexShader: "attribute vec4 dato; varying vec4 vD; uniform float uEsc; void main() { vD = dato; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = dato.x * uEsc / -m.z; }",
      fragmentShader: `varying vec4 vD; uniform sampler2D uGrano; void main() {
        if (vD.y <= 0.) discard; vec2 d = gl_PointCoord - .5; float r = length(d) * 2.;
        if (vD.z < .5) { float n = exp(-r * r * 5.); vec3 c = mix(vec3(1., .30, .04), vec3(1., .86, .5), n) * n * vD.y; gl_FragColor = vec4(c, n * vD.y * .5); return; }
        float s = sin(vD.w), k = cos(vD.w); vec2 q = mat2(k, -s, s, k) * d; float n = texture2D(uGrano, q * .55 + vD.w).r * .7 + texture2D(uGrano, q * 1.3 + vD.w).g * .5;
        float a = smoothstep(1., .15, r) * smoothstep(.36, .78, n) * vD.y; vec3 c = vD.z < 1.5 ? vec3(.95, .80, .66) : vec3(.20, .15, .14);
        gl_FragColor = vec4(c * a, a); }`,
    });
    this.malla = new Points(g, this.mat);
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 5;
    this.i = 0;
  }
  soltar(o) { Object.assign(this.p[(this.i = (this.i + 1) % this.n)], { viva: o.vida, ...o }); }
  paso(dt) {
    const a = this.geo.attributes.position.array, d = this.geo.attributes.dato.array;
    let vivas = false;
    for (let i = 0; i < this.n; i++) {
      const q = this.p[i];
      if (q.viva <= 0) { d[i * 4 + 1] = 0; continue; }
      vivas = true;
      q.viva -= dt;
      const t = 1 - q.viva / q.vida, roce = Math.exp(-(q.roce ?? 1) * dt);
      q.vx = q.vx * roce + Math.sin(q.viva * 7 + i) * (q.baile || 0) * dt; q.vz *= roce; q.vy = q.vy * roce + (q.sube || 0) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.tipo === 0 && q.y < 0.02 && q.vy < 0) { q.vy *= -0.35; q.y = 0.02; }
      a[i * 3] = q.x; a[i * 3 + 1] = q.y; a[i * 3 + 2] = q.z;
      d[i * 4] = q.tam * (1 + (q.crece || 0) * t); d[i * 4 + 1] = q.op * (q.tipo ? Math.min(1, t * 6) * (1 - t) : 1 - t * t); d[i * 4 + 2] = q.tipo; d[i * 4 + 3] = i * 1.7 + t * (q.gira || 0);
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.dato.needsUpdate = true;
    return vivas;
  }
}

/* ---------- rollo del examen ---------- */
const PA = 1.42, PL = 1.62;
function pintarRollo(x, W, H, { tema, nivel }) {
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#ead3a4"); g.addColorStop(0.08, "#fbf0d6"); g.addColorStop(0.92, "#fbf0d6"); g.addColorStop(1, "#ead3a4");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(143,12,33,.75)"; x.lineWidth = W * 0.008; x.strokeRect(W * 0.07, H * 0.06, W * 0.86, H * 0.88);
  x.lineWidth = W * 0.003; x.strokeRect(W * 0.09, H * 0.078, W * 0.82, H * 0.844);
  x.textAlign = "center"; x.textBaseline = "middle";
  const l = W * 0.23; // sello del nivel
  x.fillStyle = "#b3121f"; x.beginPath(); x.roundRect(W / 2 - l / 2, H * 0.13, l, l, W * 0.02); x.fill();
  x.fillStyle = "#fdf0d2"; x.font = `800 ${W * 0.12}px Cinzel, serif`; x.fillText(nivel, W / 2, H * 0.13 + l * 0.54);
  // el tema, en dos líneas como mucho
  x.fillStyle = "#3b2416";
  let t = W * 0.105, lineas;
  const partir = () => {
    lineas = [""];
    for (const p of String(tema).split(/\s+/)) { const c = `${lineas.at(-1)} ${p}`.trim(); if (x.measureText(c).width > W * 0.72 && lineas.at(-1)) lineas.push(p); else lineas[lineas.length - 1] = c; }
  };
  do { x.font = `700 ${t}px "Source Serif 4", Georgia, "Songti SC", serif`; partir(); t *= 0.92; } while ((lineas.length > 2 || lineas.some((q) => x.measureText(q).width > W * 0.76)) && t > W * 0.05);
  lineas.slice(0, 3).forEach((q, i) => x.fillText(q, W / 2, H * 0.47 + (i - (Math.min(3, lineas.length) - 1) / 2) * t * 1.25));
  x.fillStyle = "rgba(143,12,33,.5)"; x.fillRect(W * 0.3, H * 0.64, W * 0.4, W * 0.005);
  x.fillStyle = "#8f0c21"; x.font = `700 ${W * 0.09}px "STKaiti", "KaiTi", "Noto Serif SC", serif`;
  [..."词读听写说谈"].forEach((c, i) => x.fillText(c, W * (0.27 + (i % 3) * 0.23), H * (0.73 + Math.floor(i / 3) * 0.1)));
}

export default async function crearHorno(vista, ini) {
  const quieto = vista.quieto, grande = (vista.px || 500) > 700;
  await document.fonts?.load?.('700 60px Cinzel').catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 0.1, 60);
  escena.environmentIntensity = 0.62;
  const comun = { uGrano: { value: grano(grande ? 256 : 128) }, uFuego: { value: 0 }, uHora: { value: 0 } };
  await respiro();

  const luz = new DirectionalLight("#ffe2b8", 2.5);
  luz.position.set(-2.2, 8, 3.6);
  luz.target.position.set(0, 1.2, 0);
  luz.castShadow = true;
  luz.shadow.mapSize.set(grande ? 2048 : 1024, grande ? 2048 : 1024);
  Object.assign(luz.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -2.4, near: 1, far: 16 });
  luz.shadow.radius = 4; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.02;
  luz.shadow.autoUpdate = false;
  const contra = new DirectionalLight("#7f9cc8", 1.1);
  contra.position.set(4, 3, -4);
  const lumbre = new PointLight("#ff7a22", 0, 7, 1.6), delante = new PointLight("#ff8a3a", 0, 5, 1.8);
  lumbre.position.set(0, 1.5, 0);
  delante.position.set(0, 0.55, 1.75);
  escena.add(luz, luz.target, contra, lumbre, delante);

  const mesa = new Group(), horno = new Group(), anillo = new Group(), tapa = new Group();
  mesa.add(horno); escena.add(mesa);
  const mCuerpo = bronce(comun, { claro: 0.42, verde: 0.62 }), mRelieve = bronce(comun, { claro: 0.95, verde: 0.16, rugoso: 0.3 }), mFondo = bronce(comun, { claro: 0.2, verde: 0.85, rugoso: 0.6 });
  const mPatas = bronce(comun, { claro: 0.55, verde: 0.5, calor: 0.25 });
  const mDentro = new MeshStandardMaterial({ color: "#2a1710", roughness: 0.95, metalness: 0.1, side: DoubleSide });
  const pon = (padre, geo, mat, sombra = true) => { const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = sombra; padre.add(m); return m; };
  const torno = (perfil, seg = 96) => new LatheGeometry(perfil.map((p) => new Vector2(...p)), seg);
  const moldura = (r, y, g = 0.035, n = 10) => { const t = new TorusGeometry(r, g, n, 96); t.rotateX(Math.PI / 2); t.translate(0, y, 0); return t; };

  /* cuerpo */
  pon(horno, torno([[0.001, 0.56], [0.3, 0.565], [0.55, 0.6], [0.74, 0.68], [0.87, 0.78]]), mCuerpo);
  const pBocas = [[0.87, 0.78], [0.94, 0.86], [1.0, 0.95], [1.045, 1.05], [1.07, 1.16], [1.075, 1.22]], lBocas = largoPerfil(pBocas);
  {
    // ocho bocas de contorno 壶门, de arco apuntado con lóbulos
    const R = 1.04, w = (TAU / 8) * R, f = rectangulo(-w / 2, 0, w, lBocas), b = new Shape(), a = 0.23, y0 = 0.075, h = 0.32;
    b.moveTo(-a, y0); b.lineTo(-a, y0 + h * 0.5);
    b.bezierCurveTo(-a, y0 + h * 0.78, -a * 0.72, y0 + h * 0.86, -a * 0.5, y0 + h * 0.8);
    b.bezierCurveTo(-a * 0.36, y0 + h * 1.0, -a * 0.12, y0 + h * 0.95, 0, y0 + h * 1.14);
    b.bezierCurveTo(a * 0.12, y0 + h * 0.95, a * 0.36, y0 + h * 1.0, a * 0.5, y0 + h * 0.8);
    b.bezierCurveTo(a * 0.72, y0 + h * 0.86, a, y0 + h * 0.78, a, y0 + h * 0.5);
    b.lineTo(a, y0); b.closePath();
    f.holes.push(b);
    const panel = curvar(f, pBocas, { fondo: 0.05, bisel: 0.014, radio: R, malla: 0.12 });
    const marco = b.getPoints(8).map((p) => new Vector2(p.x * 1.17, y0 + 0.13 + (p.y - y0 - 0.13) * 1.17)), fm = new Shape(marco);
    fm.holes.push(new Shape(b.getPoints(8).map((p) => new Vector2(p.x * 1.03, y0 + 0.13 + (p.y - y0 - 0.13) * 1.03))));
    const cerco = curvar(fm, pBocas.map(([r, y]) => [r + 0.045, y]), { fondo: 0.03, bisel: 0.01, radio: R, malla: 0.14 });
    for (let i = 0; i < 8; i++) for (const [g, m] of [[panel, mCuerpo], [cerco, mRelieve]]) pon(horno, g, m).rotation.y = (i * TAU) / 8;
    await respiro();
  }
  pon(horno, mergeGeometries([moldura(0.915, 0.79, 0.035), moldura(1.125, 1.225, 0.04), moldura(1.115, 1.66, 0.04), moldura(0.9, 1.83, 0.02)]), mRelieve);
  // hombro y cuello, con greca de meandros (回纹)
  pon(horno, torno([[1.1, 1.64], [1.09, 1.7], [1.02, 1.78], [0.9, 1.83], [0.85, 1.86], [0.86, 1.91], [0.95, 1.95], [0.99, Y_BORDE - 0.01], [0.97, Y_BORDE + 0.01], [0.86, Y_BORDE], [0.83, 1.94], [0.8, 1.8]]), mCuerpo);
  {
    const p = [[1.115, 1.685], [1.085, 1.72], [1.03, 1.775], [0.95, 1.81]], R = 1.05, n = 26, u = (TAU * R) / n, formas = [], g = 0.014;
    for (let i = 0; i < n; i++) {
      const x = i * u, r = (a, b, c, d) => formas.push(rectangulo(x + a, b, c, d));
      r(0.012, 0.012, g, 0.14); r(0.012 + g, 0.138, u - 0.05, g); r(u - 0.05, 0.05, g, 0.088); r(0.012 + g * 3.4, 0.05, u - 0.05 - 0.012 - g * 3.4, g); r(0.012 + g * 3.4, 0.05 + g, g, 0.045); r(0.012 + g, 0.012, u - 0.012 - g, g);
    }
    pon(horno, curvar(formas, p, { fondo: 0.012, bisel: 0, radio: R, malla: 0.3 }), mRelieve);
    await respiro();
  }
  // asas de cuerda (绳耳) que nacen del hombro y pasan por encima del borde
  for (const l of [-1, 1]) {
    const c = new CatmullRomCurve3([[1.0, 1.74, 0.27], [1.2, 1.84, 0.3], [1.31, 2.08, 0.26], [1.35, 2.3, 0.13], [1.355, 2.35, 0], [1.35, 2.3, -0.13], [1.31, 2.08, -0.26], [1.2, 1.84, -0.3], [1.0, 1.74, -0.27]].map(([x, y, z]) => new Vector3(l * x, y, l * z)));
    pon(horno, tubo(c, 170, 18, cuerda(0.066)), mPatas);
    for (const z of [0.27, -0.27]) { const b = pon(horno, new SphereGeometry(0.105, 20, 14), mRelieve); b.position.set(l * 1.03, 1.75, z); b.scale.set(0.8, 0.8, 1); }
  }
  // patas de bestia: rodilla, caña fina y garra; arriba, voluta de nube
  {
    const c = new CatmullRomCurve3([[0, 0.86, 0.72], [0, 0.72, 0.9], [0, 0.54, 0.97], [0, 0.36, 0.86], [0, 0.2, 0.83], [0, 0.09, 0.93], [0, 0.05, 1.03]].map((v) => new Vector3(...v)));
    const g = [0.2, 0.2, 0.165, 0.105, 0.085, 0.105, 0.085], radio = (t) => { const f = t * 6, i = Math.min(5, Math.floor(f)); return g[i] + (g[i + 1] - g[i]) * suave(f - i); };
    const pata = tubo(c, 44, 22, (t, a) => radio(t) * (1 + 0.05 * Math.cos(a * 6) * suave(tramo(t, 0.3, 0.6))));
    const dedos = [];
    for (const [x, z, r] of [[-0.085, 1.0, 0.062], [0, 1.045, 0.07], [0.085, 1.0, 0.062]]) { const d = new SphereGeometry(r, 16, 12); d.scale(0.85, 0.85, 1.35); d.translate(x, 0.052, z); dedos.push(d); const u = new SphereGeometry(0.024, 10, 8); u.scale(0.8, 0.8, 1.9); u.translate(x, 0.035, z + 0.1); dedos.push(u); }
    const vol = [];
    for (const l of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 26; i++) { const q = i / 26, an = -1.9 + q * 8.6, r = 0.115 * (1 - q * 0.86); pts.push(new Vector3(l * (0.112 + Math.cos(an) * r), 0.7 + Math.sin(an) * r, 1.075 - 0.05 * Math.abs(Math.cos(an) * r + 0.1) * 6 * 0.4)); }
      vol.push(tubo(new CatmullRomCurve3(pts), 60, 8, (t) => 0.026 * (1 - 0.4 * t)));
    }
    const perla = new SphereGeometry(0.05, 18, 14); perla.translate(0, 0.58, 1.13);
    const garra = mergeGeometries(dedos), voluta = mergeGeometries([...vol.map((v) => v), perla]);
    for (const a of [Math.PI / 3.4, -Math.PI / 3.4, Math.PI]) for (const [geo, m] of [[pata, mPatas], [garra, mPatas], [voluta, mRelieve]]) pon(horno, geo, m).rotation.y = a;
  }
  await respiro();

  /* anillo de los trigramas */
  const pAn = [[1.1, 1.26], [1.1, 1.63]];
  pon(anillo, torno([[1.04, 1.24], [1.105, 1.255], [1.105, 1.63], [1.04, 1.645]], 128), mFondo);
  const mBarras = TRIGRAMAS.map(() => bronce(comun, { claro: 1, verde: 0, rugoso: 0.26, calor: 0.2 }));
  {
    const R = 1.105, L = 0.44, h = 0.062, salto = 0.098, y0 = 0.055;
    const barra = (x, w, k) => rectangulo(x, y0 + k * salto, w, h, 0.012), op = { fondo: 0.03, bisel: 0.009, radio: R, malla: 0.09 };
    const separador = curvar([rectangulo(-0.012, 0.03, 0.024, 0.3)], pAn, { fondo: 0.018, bisel: 0.005, radio: R, malla: 0.15 });
    TRIGRAMAS.forEach(([, lineas], i) => {
      const formas = [...lineas].flatMap((c, k) => (c === "1" ? [barra(-L / 2, L, k)] : [barra(-L / 2, L * 0.41, k), barra(L * 0.09, L * 0.41, k)]));
      // norte → este → sur → oeste visto desde arriba: hacia la izquierda de quien mira
      const m = pon(anillo, curvar(formas, pAn, op), mBarras[i]);
      m.rotation.y = -(i * TAU) / 8;
      const s = pon(anillo, separador, mRelieve);
      s.rotation.y = -((i + 0.5) * TAU) / 8;
    });
  }
  horno.add(anillo);
  await respiro();

  /* tapa calada con bisagra detrás */
  const bisagra = new Group();
  bisagra.position.set(0, Y_BORDE + 0.01, -0.93);
  horno.add(bisagra);
  tapa.position.z = 0.93;
  bisagra.add(tapa);
  pon(tapa, torno([[0.8, 0.0], [0.94, 0.0], [0.955, 0.035], [0.93, 0.075], [0.86, 0.09], [0.8, 0.07], [0.8, 0]]), mRelieve);
  const pCup = [];
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * 1.24; pCup.push([0.85 * Math.cos(a), 0.07 + 0.6 * Math.sin(a)]); }
  {
    // nube ruyi grande abajo y ojo de llama arriba, ocho veces
    const l = largoPerfil(pCup), R = 0.72, w = (TAU / 8) * R, f = rectangulo(-w / 2, 0, w, l), n = new Shape();
    n.moveTo(0, 0.1); n.bezierCurveTo(-0.05, 0.13, -0.08, 0.12, -0.12, 0.13); n.bezierCurveTo(-0.225, 0.14, -0.235, 0.27, -0.14, 0.285);
    n.bezierCurveTo(-0.15, 0.36, -0.06, 0.39, 0, 0.46); n.bezierCurveTo(0.06, 0.39, 0.15, 0.36, 0.14, 0.285); n.bezierCurveTo(0.235, 0.27, 0.225, 0.14, 0.12, 0.13); n.bezierCurveTo(0.08, 0.12, 0.05, 0.13, 0, 0.1);
    const o = new Shape();
    o.moveTo(0, 0.54); o.bezierCurveTo(-0.13, 0.6, -0.13, 0.68, 0, 0.79); o.bezierCurveTo(0.13, 0.68, 0.13, 0.6, 0, 0.54);
    f.holes.push(n, o);
    const g = curvar(f, pCup, { fondo: 0.045, bisel: 0.012, radio: R, malla: 0.11 });
    const costilla = tubo(new CatmullRomCurve3(pCup.map(([r, y]) => new Vector3(0, y, r + 0.045))), 24, 8, () => 0.022);
    for (let i = 0; i < 8; i++) { pon(tapa, g, mCuerpo).rotation.y = (i * TAU) / 8; pon(tapa, costilla, mRelieve).rotation.y = ((i + 0.5) * TAU) / 8; }
  }
  // remate: loto y perla
  pon(tapa, torno([[0.33, 0.6], [0.34, 0.64], [0.29, 0.67], [0.2, 0.685], [0.13, 0.72], [0.12, 0.76], [0.2, 0.79], [0.215, 0.82], [0.12, 0.845], [0.001, 0.85]], 64), mRelieve);
  {
    const pet = []; 
    for (let i = 0; i < 10; i++) { const s = new SphereGeometry(0.085, 14, 10); s.scale(0.75, 1.15, 0.36); s.translate(0, 0.075, 0); s.rotateX(0.62); s.translate(0, 0.8, 0.1); s.rotateY((i * TAU) / 10); pet.push(s); }
    pon(tapa, mergeGeometries(pet), mRelieve);
    const p = pon(tapa, new SphereGeometry(0.115, 32, 24), mRelieve); p.position.y = 0.97;
    const punta = pon(tapa, torno([[0.05, 1.06], [0.035, 1.1], [0.001, 1.19]], 24), mRelieve); punta.castShadow = false;
  }

  // piezas fijas: una malla por material (de 190 dibujos a unos 30)
  for (const g of [horno, anillo, tapa]) fundir(g);

  /* fuego */
  pon(horno, new CylinderGeometry(0.9, 0.72, 0.56, 48, 1, true).rotateY(Math.PI).translate(0, 1.03, 0), matBrasas(comun), false);
  pon(horno, torno([[0.79, 1.3], [0.79, 1.98]], 48), mDentro, false);
  const boca = pon(horno, new PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), matRemolino(comun), false);
  boca.position.y = 1.7;
  const alturas = [0, 1, 2, 3].map(() => ({ value: 0 }));
  const llamas = alturas.map((u, i) => {
    const m = pon(horno, new PlaneGeometry(0.95, 1.5).translate(0, 0.72, 0), matLlama(comun, i * 0.29 + 0.1, u), false);
    m.position.set([-0.28, 0.3, 0.02, 0][i], 1.68, [0.12, 0.05, 0.3, -0.25][i]);
    m.renderOrder = 2;
    return m;
  });
  const part = new Particulas(grande ? 150 : 90);
  part.mat.uniforms.uGrano = comun.uGrano;
  mesa.add(part.malla);

  /* suelo: sombra de contacto y charco de luz */
  const suelo = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.36 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true;
  const mancha = (dentro, fuera) => { const c = lienzo(128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, dentro); g.addColorStop(0.45, fuera); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };
  const pisa = new Mesh(new PlaneGeometry(3.7, 3.7), new MeshBasicMaterial({ map: mancha("rgba(0,0,0,.85)", "rgba(0,0,0,.42)"), transparent: true, depthWrite: false, toneMapped: false, blending: NormalBlending }));
  pisa.rotation.x = -Math.PI / 2; pisa.position.y = 0.002;
  const charco = new Mesh(new PlaneGeometry(7, 7), new MeshBasicMaterial({ map: mancha("rgba(255,84,22,.9)", "rgba(170,30,8,.45)"), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }));
  charco.rotation.x = -Math.PI / 2; charco.position.y = 0.004;
  mesa.add(suelo, charco, pisa);

  /* rollo */
  const rollo = new Group(), cv = lienzo(512, Math.round((512 * PL) / PA)), cx = cv.getContext("2d"), tp = new CanvasTexture(cv);
  tp.colorSpace = SRGBColorSpace; tp.anisotropy = 8;
  const NP = 36, gp = new PlaneGeometry(PA, 1, 8, NP), papel = new Mesh(gp, new MeshStandardMaterial({ map: tp, roughness: 0.85, side: DoubleSide, envMapIntensity: 0.8, emissive: "#ffe9c0", emissiveMap: tp, emissiveIntensity: 0.16 }));
  const mMadera = new MeshStandardMaterial({ color: "#5a120f", roughness: 0.34, metalness: 0.1 }), mOro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.25 }), mPapel = new MeshStandardMaterial({ color: "#efdcb2", roughness: 0.9 });
  const palo = () => {
    const g = new Group(), pieza = (r, l, x, m) => { const q = new Mesh(new CylinderGeometry(r, r, l, 28).rotateZ(Math.PI / 2), m); q.position.x = x; g.add(q); return q; };
    pieza(0.045, PA + 0.16, 0, mMadera);
    for (const s of [-1, 1]) { pieza(0.066, 0.05, s * (PA / 2 + 0.05), mOro); pieza(0.052, 0.09, s * (PA / 2 + 0.115), mMadera); const b = new Mesh(new SphereGeometry(0.062, 20, 14), mOro); b.position.x = s * (PA / 2 + 0.18); g.add(b); }
    g.vuelta = pieza(1, PA, 0, mPapel);
    return g;
  };
  const arriba = palo(), abajo = palo();
  arriba.vuelta.scale.set(1, 0.052, 0.052);
  rollo.add(papel, arriba, abajo);
  rollo.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  rollo.visible = false;
  mesa.add(rollo);
  const desplegar = (f) => {
    const L = Math.max(0.02, PL * f), p = gp.attributes.position, uv = gp.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const v = Math.floor(i / 9) / NP; // de arriba abajo
      p.setY(i, -v * L); p.setZ(i, 0.05 + 0.035 * Math.sin(v * Math.PI) * f + 0.02 * Math.sin(v * 9 + 1) * (1 - f)); uv.setY(i, 1 - v * f);
    }
    p.needsUpdate = uv.needsUpdate = true;
    gp.computeVertexNormals();
    abajo.position.set(0, -L, 0);
    const r = Math.sqrt(0.05 * 0.05 + (1 - f) * 0.0145);
    abajo.vuelta.scale.set(1, r, r);
    abajo.rotation.x = f * 14;
  };
  desplegar(0);

  /* ---------- estado ---------- */
  let fase = ini.fase, nivel = ini.nivel, tema = ini.tema || "", hecho = -1, hora = 0, avivado = 0, chispa = 0, soplo = 0, golpe = 0.4, humo = 0, escala = 500, aspecto = 1, listoRollo = "";
  const giro = { x: (-nivel * TAU) / 4, v: 0 }, fuego = { x: 0, v: 0 }, orb = { x: 0, v: 0 }, alza = { x: 0, v: 0 }, bis = { x: 0, v: 0 }, ty = { x: 0, v: 0 }, tz = { x: 0, v: 0 }, cam = { x: 0, v: 0 };
  let ix = 0, iy = 0, cogida = false, inercia = 0;
  const az = Math.random;
  const chispas = (n, fuerza = 1, y = 1.95) => { for (let i = 0; i < n; i++) { const a = az() * TAU, r = az() * 0.6; part.soltar({ tipo: 0, x: Math.cos(a) * r, y, z: Math.sin(a) * r, vx: Math.cos(a) * (0.2 + az() * 0.9) * fuerza, vy: (1.2 + az() * 2.4) * fuerza, vz: Math.sin(a) * (0.2 + az() * 0.9) * fuerza, sube: -1.1, roce: 0.7, baile: 2, vida: 0.9 + az() * 1.3, tam: 0.03 + az() * 0.045, op: 1 }); } };
  const vaho = (tipo, n, y = 2.1, op = 0.3) => { for (let i = 0; i < n; i++) { const a = az() * TAU; part.soltar({ tipo, x: Math.cos(a) * 0.6, y, z: Math.sin(a) * 0.6, vx: Math.cos(a) * 0.45, vy: 0.5 + az() * 0.7, vz: Math.sin(a) * 0.45, sube: 0.35, roce: 0.8, vida: 1.6 + az() * 1.2, tam: 0.55 + az() * 0.4, crece: 2, op, gira: 0.8 }); } };
  const metaFuego = () => (fase === "error" ? 0 : fase === "forja" ? 1.25 + (ini.intento - 1) * 0.12 : fase === "hecho" ? 0.8 : FUEGO_NIVEL[nivel] + (tema.trim() ? 0.16 : 0));

  function final() { // sin movimiento: directamente al resultado
    fuego.x = metaFuego(); giro.x = (-nivel * TAU) / 4; bis.x = fase === "hecho" ? 1 : 0; cam.x = fase === "hecho" ? 1 : 0;
    rollo.visible = fase === "hecho";
    if (rollo.visible) { rollo.position.set(0, 3.42, 1.12); rollo.rotation.set(0, 0, 0); desplegar(1); }
    colocar();
  }
  function colocar() {
    comun.uFuego.value = Math.max(0, fuego.x + avivado * 0.35);
    comun.uHora.value = hora;
    const f = comun.uFuego.value, tit = 0.9 + 0.1 * Math.sin(hora * 11) * Math.sin(hora * 7.3);
    lumbre.intensity = f * f * 26 * tit; delante.intensity = Math.pow(Math.max(0, f - 0.1), 1.5) * 5.5 * tit; charco.material.opacity = Math.min(0.62, f * 0.46) * tit;
    anillo.rotation.y = giro.x;
    mBarras.forEach((m, i) => {
      const u = m.userData.brillo || (m.userData.brillo = { value: 0 });
      const frente = i === nivel * 2 ? 1 : 0;
      // en la forja se encienden por turno, alrededor del anillo
      u.value = fase === "forja" && !quieto ? 0.3 + 1.1 * Math.pow(0.5 + 0.5 * Math.cos(hora * 3.2 - (i * TAU) / 8), 6) : frente * f * 1.25 * (fase === "error" ? 0 : 1);
    });
    bisagra.rotation.x = -1.32 * bis.x + tz.x;
    bisagra.position.y = Y_BORDE + 0.01 + Math.max(0, ty.x);
    tapa.rotation.z = tz.x * 0.8;
    const ab = Math.max(bis.x, ty.x * 3);
    alturas.forEach((u, i) => { u.value = Math.max(0, Math.min(1.05, f) * (0.5 + 0.42 * Math.min(1, ab)) + (i - 1.5) * 0.03); });
    llamas.forEach((m, i) => { m.scale.set(1, (0.36 + 0.42 * f + 0.34 * ab) * (0.94 + 0.06 * Math.sin(hora * 5 + i * 2)), 1); m.rotation.y = Math.atan2(camara.position.x - m.position.x, camara.position.z) - mesa.rotation.y; });
    // encuadre: cerrado cabe el horno; abierto se retira para que quepa el rollo
    const c = suave(cam.x), alto = 3.86 + 0.76 * c, ancho = 3.05 + 0.1 * c, cy = 1.75 + 0.37 * c - alto * (SOBRA_Y - 1) * 0.5, tan = Math.tan((camara.fov * Math.PI) / 360);
    const d = Math.max((alto * SOBRA_Y) / (2 * tan), (ancho * SOBRA_X) / (2 * tan * aspecto)), e = 0.235 - 0.09 * c + alza.x;
    camara.position.set(0, cy + Math.sin(e) * d, Math.cos(e) * d);
    camara.lookAt(0, cy, 0);
    mesa.rotation.y = orb.x;
    rollo.rotation.y = -orb.x * 0.7;
  }
  const pintar = () => { const k = `${tema}|${nivel}`; if (k !== listoRollo) { listoRollo = k; pintarRollo(cx, cv.width, cv.height, { tema, nivel: ["A1", "A2", "B1", "B2"][nivel] }); tp.needsUpdate = true; } };

  return {
    escena, camara,
    redim(w, h) { aspecto = w / h; escala = h / (2 * Math.tan((camara.fov * Math.PI) / 360)); part.mat.uniforms.uEsc.value = escala; if (!vista.lista) colocar(); },
    actualizar(v, primera) {
      const antes = fase, temaAntes = tema;
      if (v.nivel !== nivel && !quieto) { avivado = Math.max(avivado, 0.5); chispas(8, 0.7, 1.95); }
      nivel = v.nivel; tema = v.tema || ""; fase = v.fase; ini = v;
      if (tema.length > temaAntes.length && fase === "reposo") { avivado = Math.min(1, avivado + 0.3); if (!quieto) chispas(3, 0.6); }
      if (fase === "hecho") pintar();
      if (fase !== antes || primera) {
        if (fase === "hecho") { hecho = primera ? 9 : 0; if (primera) { bis.x = cam.x = 1; } }
        else { hecho = -1; }
        if (fase === "error" && !primera && !quieto) { humo = 1.5; vaho(2, 10, 1.9, 0.55); }
        if (fase === "forja") golpe = 0.5;
      }
      if (quieto) final(); else colocar();
      luz.shadow.needsUpdate = true;
      vista.repintar();
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.2; iy = Math.max(-1, Math.min(1, y)) * -0.06; },
    arrastre(f, dx, _dy, dt, ancho) {
      if (f === "inicio") { cogida = true; inercia = 0; }
      else if (f === "mueve") { const d = (dx / (ancho || 400)) * 3.4; orb.x += d; inercia = d / (dt / 1000); }
      else { cogida = false; inercia = Math.max(-5, Math.min(5, inercia)); }
    },
    pulsar() { avivado = 1; if (!quieto) { chispas(26, 1); if (fase !== "hecho") ty.v += 0.9; } },
    paso(dt) {
      if (quieto) return false;
      hora += dt * (0.8 + 0.5 * fuego.x);
      avivado = Math.max(0, avivado - dt * 1.1);
      // el anillo pesa: arranca despacio y se asienta sin rebotar
      let sombra = muelle(giro, (-nivel * TAU) / 4, dt, 26, 9.6);
      muelle(fuego, metaFuego(), dt, fase === "error" ? 20 : 9, fase === "error" ? 9 : 6);
      if (!cogida) {
        if (Math.abs(inercia) > 0.05) { orb.x += inercia * dt; inercia *= Math.exp(-2.2 * dt); sombra = true; }
        else { const v = Math.round(orb.x / TAU) * TAU; sombra = muelle(orb, v + ix, dt, 14, 6.5) || sombra; }
      } else sombra = true;
      muelle(alza, iy, dt, 30, 9);
      const f = comun.uFuego.value;
      // chispas de reposo, según el fuego
      if ((chispa -= dt * (0.5 + f * 4)) < 0) { chispa = 0.5 + az() * 0.6; if (f > 0.12) chispas(1 + Math.round(f * 1.4), 0.45 + f * 0.4, 2.1); }
      if (fase === "forja") {
        // la presión levanta la tapa y la gravedad la devuelve con un golpe
        if ((golpe -= dt) < 0) { golpe = 0.16 + az() * 0.4; ty.v += 0.45 + az() * 0.75; tz.v += (az() - 0.5) * 1.1; vaho(1, 2, 2.08, 0.34); if (az() < 0.4) chispas(5, 0.8, 2.05); }
      }
      if (hecho < 0 || hecho > 1) {
        ty.v -= 11 * dt; ty.x += ty.v * dt;
        if (ty.x < 0) { ty.x = 0; ty.v = ty.v < -0.35 ? -ty.v * 0.32 : 0; }
        muelle(tz, 0, dt, 260, 11);
      }
      if (humo > 0) { humo -= dt; if ((soplo -= dt) < 0) { soplo = 0.09; vaho(2, 2, 2.0, 0.5); } }
      if (hecho >= 0) {
        const t = (hecho += dt), a = t - dt;
        // 0–0,28 la tapa se hunde y el fuego contiene el aliento; 0,28 salta
        if (t < 0.28) { fuego.v -= 9 * dt; ty.x = 0; }
        if (a < 0.28 && t >= 0.28) { bis.v = 4.2; fuego.x = 1.5; avivado = 1; chispas(grande ? 60 : 38, 1.25); vaho(1, 9, 2.2, 0.42); }
        if (t >= 0.28) muelle(bis, 1, dt, 46, 7.4);
        muelle(cam, t > 0.2 ? 1 : 0, dt, 15, 7.2);
        rollo.visible = t > 0.42;
        const s = tramo(t, 0.42, 1.55), sube = 1 - Math.pow(1 - s, 3), fr = suave(tramo(t, 0.75, 1.6));
        rollo.position.set(0, 1.62 + 1.8 * sube + Math.sin(hora * 1.5) * 0.022 * suave(tramo(t, 1.8, 2.6)), 1.12 * fr);
        rollo.rotation.z = (1 - suave(tramo(t, 0.5, 1.45))) * -1.35;
        rollo.rotation.x = Math.sin(hora * 1.1) * 0.02;
        const k = tramo(t, 1.45, 2.45), r = 1 - Math.pow(1 - k, 3);
        if (t < 2.7) desplegar(k < 1 ? r + Math.sin(k * Math.PI) * 0.02 : 1);
        if (t < 3.4) sombra = true;
      } else {
        rollo.visible = false;
        sombra = muelle(bis, 0, dt, 60, 13) || sombra;
        if (bis.x < 0) { bis.x = 0; if (bis.v < -0.5) { ty.v += 0.5; chispas(6, 0.5); } bis.v = 0; }
        muelle(cam, 0, dt, 18, 8.4);
      }
      if (ty.x > 0 || ty.v) sombra = true;
      part.paso(dt);
      if (sombra) luz.shadow.needsUpdate = true;
      colocar();
      return true;
    },
  };
}
