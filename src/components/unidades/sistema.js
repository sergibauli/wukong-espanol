// v36 · El sistema de las unidades: un sol de oro y cuatro planetas, uno por nivel. En cada planeta, cada unidad es un país
// con su símbolo encima. Desde el sistema se elige planeta; en el planeta se gira arrastrando, se acerca con la rueda o con dos
// dedos, y al elegir un país la cámara vuela hasta él. En el sistema los planetas giran y flotan; dentro de uno, gira la cámara.
// Los nombres y los botones son DOM: la escena solo los coloca.
import {
  AdditiveBlending, BackSide, BufferGeometry, CanvasTexture, DataTexture, Float32BufferAttribute, Group, InstancedBufferAttribute,
  InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, NearestFilter, NoColorSpace, PerspectiveCamera, PlaneGeometry, Points,
  RedFormat, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, SphereGeometry, Texture, Vector3,
} from "three";
import { suave } from "../tres/motor.js";
import { crearCielo } from "./cielo.js";
import { PAISES } from "./paises.js";
import { conReintento } from "../../lib/perezosa.js";

const BASE = `${import.meta.env.BASE_URL}theme/islas/`;
const FOV = 30, TAN = Math.tan((FOV / 2) * (Math.PI / 180)), RAD = Math.PI / 180;
const NIVELES = ["A1", "A2", "B1", "B2"];
const SITIO = { A1: [-2.35, 0.1, 1.75], A2: [2.35, -0.05, 1.75], B1: [2.5, 0.5, -2.1], B2: [-2.5, 0.45, -2.1] }; // en el sistema
const LEJOS = 4.2; // al bajar a un planeta los demás se apartan, para que ninguno tape la vista
const ZOOM = { normal: 0.86, cerca: 1.12, min: 0.62, max: 2.3 }; // radio del planeta en medias pantallas
const MAR = { A1: ["#3fd0c0", "#0f86a8", "#07456f"], A2: ["#4a6fd0", "#2a2c86", "#140f46"], B1: ["#9fdcf2", "#2f7fc0", "#0d2f63"], B2: ["#f0b070", "#b8443c", "#5c1230"] };
const AIRE_DE = { A1: "#7fe0a8", A2: "#a586ff", B1: "#9fd6ff", B2: "#ffb27a" };
const CELDA = 208, COLS = 6; // hoja de símbolos de cada nivel
const vec = ([lon, lat], r = 1, v = new Vector3()) => v.set(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)).multiplyScalar(r);
const giro = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const rgb = (h) => ({ value: new Vector3(...[1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2)) });
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

function ruido() {
  // ruido suave que se repite: olas, nubes y chispas del mar
  const n = 128, d = new Uint8Array(n * n), capa = [];
  let s = 7;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let o = 0; o < 4; o++) capa.push(Float32Array.from({ length: (8 << o) ** 2 }, azar));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0;
    for (let o = 0; o < 4; o++) {
      const m = 8 << o, u = (x / n) * m, w = (y / n) * m, i = u | 0, j = w | 0, f = suave(u - i), g = suave(w - j), c = capa[o];
      const a = c[j * m + i], b = c[j * m + ((i + 1) % m)], e = c[((j + 1) % m) * m + i], h = c[((j + 1) % m) * m + ((i + 1) % m)];
      v += (a + (b - a) * f + (e - a) * g + (a - b - e + h) * f * g) * 0.5 ** (o + 1);
    }
    d[y * n + x] = Math.min(255, v * 270);
  }
  const t = new DataTexture(d, n, n, RedFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

const VERT = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = vec2(uv.x + 0.25, uv.y);
    vN = normalize(mat3(modelMatrix) * position);
    vec4 m = modelMatrix * vec4(position, 1.0);
    vV = normalize(cameraPosition - m.xyz);
    gl_Position = projectionMatrix * viewMatrix * m;
  }`;

const TIERRA = /* glsl */ `
  precision highp float;
  uniform sampler2D tierra, orilla, paises, estados, ruido; uniform float t; uniform vec3 sol, mar1, mar2, mar3, halo;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  void main() {
    vec3 n = normalize(vN), v = normalize(vV);
    float costa = (texture2D(orilla, vUv).r - 0.5) * 16.0;
    float fw = max(fwidth(costa), 0.05), suelo = smoothstep(-fw, fw, costa);
    // --- mar: claro en la orilla y hondo en medio, con reflejos que se mueven y espuma que late en la costa ---
    float a = texture2D(ruido, vUv * vec2(6.0, 3.0) + vec2(t * 0.006, t * 0.003)).r;
    float b = texture2D(ruido, vUv * vec2(10.0, 5.0) - vec2(t * 0.005, -t * 0.004)).r;
    float hondo = -costa + (a - 0.5) * 2.0;
    vec3 agua = mix(mix(mar1, mar2, smoothstep(0.2, 2.4, hondo)), mar3, smoothstep(2.2, 6.5, hondo));
    agua += mar1 * 0.22 * smoothstep(0.08, 0.0, abs(a - b));
    float ola = smoothstep(0.80, 1.0, sin(hondo * 2.6 + t * 0.9) * 0.5 + 0.5) * smoothstep(3.6, 0.4, hondo) * smoothstep(0.4, 0.65, b);
    float espuma = max(ola * 0.6, smoothstep(0.75, 0.15, -costa + (b - 0.5) * 0.7));
    agua = mix(agua, mix(mar1, vec3(1.0), 0.78), espuma * 0.8);
    float s = (texture2D(orilla, vUv + vec2(-0.0042, 0.0076)).r - 0.5) * 16.0; // la tierra es alta y deja su sombra en el agua
    agua *= 1.0 - 0.45 * smoothstep(-0.4, 0.6, s);
    // --- tierra ---
    vec3 piso = lin(texture2D(tierra, vUv).rgb);
    int id = int(texture2D(paises, vUv).r * 255.0 + 0.5);
    vec4 e = texelFetch(estados, ivec2(id, 0), 0); // hecho, elegido, señalado, conquista
    float hay = id > 0 ? 1.0 : 0.0;
    vec3 oro = vec3(1.0, 0.60, 0.10);
    float brillo = 0.5 + 0.5 * sin(t * 1.3 + (vUv.x + vUv.y) * 60.0);
    piso = mix(piso, oro * (0.9 + 0.35 * brillo) * (0.55 + 0.9 * dot(piso, vec3(0.4))), e.r * hay * mix(0.42, 0.95, smoothstep(4.0, 0.8, costa)));
    piso += oro * e.a * (1.0 - e.a) * 6.0 * hay;
    piso += vec3(1.0, 0.84, 0.42) * e.g * (1.0 - 0.55 * e.r) * hay * (smoothstep(2.6, 0.3, costa) * (0.62 + 0.18 * sin(t * 2.4)) + 0.05);
    piso += vec3(1.0, 0.95, 0.8) * e.b * hay * 0.10;
    vec3 c = mix(agua, piso, suelo);
    // --- luz ---
    float luz = smoothstep(-0.45, 0.65, dot(n, sol));
    c *= mix(vec3(0.17, 0.15, 0.36), vec3(1.22, 1.16, 1.08), luz);
    vec3 h = normalize(sol + v);
    c += vec3(1.0, 0.93, 0.76) * pow(max(dot(normalize(n + vec3(a - 0.5, b - 0.5, a - b) * 0.12), h), 0.0), 90.0) * 0.55 * (1.0 - suelo);
    float filo = pow(1.0 - max(dot(n, v), 0.0), 2.8);
    c = mix(c, halo, filo * 0.75 * (0.35 + 0.65 * luz));
    gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

const NUBES = /* glsl */ `
  precision highp float;
  uniform sampler2D orilla, ruido; uniform float t; uniform vec3 sol;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vec2 u = vUv + vec2(t * 0.0011, 0.0);
    float f = texture2D(ruido, u * vec2(4.0, 3.0)).r * 0.6 + texture2D(ruido, u * vec2(11.0, 8.0) + 0.3).r * 0.4;
    float mar = smoothstep(0.0, 4.5, -(texture2D(orilla, vUv).r - 0.5) * 16.0); // se abren sobre los países
    float polo = smoothstep(0.80, 0.93, abs(vN.y));
    float a = smoothstep(0.52, 0.72, f) * max(mar * 0.75, polo * 0.7) * smoothstep(0.02, 0.4, max(dot(normalize(vN), normalize(vV)), 0.0));
    float luz = smoothstep(-0.35, 0.6, dot(normalize(vN), sol));
    gl_FragColor = vec4(mix(vec3(0.38, 0.36, 0.62), vec3(1.0), luz), a);
  }`;

const AIRE = /* glsl */ `
  precision highp float; uniform vec3 sol, halo; varying vec3 vN; varying vec3 vV;
  void main() {
    float m = max(dot(normalize(vN), -normalize(vV)), 0.0);
    float luz = 0.35 + 0.65 * smoothstep(-0.6, 0.7, dot(normalize(vN), sol));
    gl_FragColor = vec4(pow(halo, vec3(0.6)) * luz, 1.0) * pow(m * 1.75, 3.4) * 0.8;
  }`;

// Símbolos: carteles que siempre miran a la cámara; la sombra, un círculo tumbado en el suelo
const SIMBOLO_V = /* glsl */ `
  attribute vec3 sitio; attribute vec4 dato; attribute vec2 celda; uniform vec2 rejilla; uniform float lado;
  varying vec2 vUv; varying vec2 vD;
  void main() {
    vec4 c = viewMatrix * vec4(sitio, 1.0);
    float a = dato.y; vec2 p = position.xy + vec2(0.0, 0.30);
    p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
    c.xy += p * lado * dato.x;
    vUv = (celda + vec2(uv.x, 1.0 - uv.y)) / rejilla; vUv.y = 1.0 - vUv.y;
    vD = dato.zw;
    gl_Position = projectionMatrix * c;
    vec4 q = projectionMatrix * vec4(c.xy, c.z + 1.1, 1.0); gl_Position.z = q.z / q.w * gl_Position.w; // delante de su planeta, detrás de los otros
  }`;
const SIMBOLO_F = /* glsl */ `
  precision highp float; uniform sampler2D hoja; varying vec2 vUv; varying vec2 vD;
  void main() {
    vec4 c = texture2D(hoja, vUv);
    c.rgb *= 1.0 + vD.y * 0.12;
    gl_FragColor = c * vD.x;
  }`;
const SOMBRA_V = /* glsl */ `
  attribute vec3 suelo; attribute vec3 normal2; attribute vec4 dato; attribute float hecho; varying vec2 vP; varying float vA; varying float vH; uniform float lado;
  void main() {
    vec3 n = normal2, e = normalize(cross(vec3(0.0, 1.0, 0.0), n)), o = cross(n, e);
    vP = position.xy * 2.0; vA = dato.z; vH = hecho;
    gl_Position = projectionMatrix * viewMatrix * vec4(suelo + (e * position.x + o * position.y) * lado * 0.86, 1.0);
  }`;
const SOMBRA_F = /* glsl */ `
  precision highp float; varying vec2 vP; varying float vA; varying float vH; uniform float t;
  void main() {
    float r = length(vP);
    float s = smoothstep(1.0, 0.25, r) * 0.46;
    float aro = smoothstep(0.10, 0.02, abs(r - 0.84)) * vH;
    vec3 c = mix(vec3(0.02, 0.02, 0.10), vec3(1.0, 0.80, 0.30), step(0.01, aro));
    gl_FragColor = vec4(c, max(s, aro * 0.95) * vA);
  }`;

// El sol: oro líquido que hierve despacio, y su resplandor
const SOL = /* glsl */ `
  precision highp float; uniform sampler2D ruido; uniform float t; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    float a = texture2D(ruido, vUv * vec2(4.0, 2.0) + t * 0.006).r, b = texture2D(ruido, vUv * vec2(7.0, 4.0) - t * 0.008).r;
    float m = max(dot(normalize(vN), normalize(vV)), 0.0), f = smoothstep(0.2, 0.8, a * 0.6 + b * 0.4);
    vec3 c = mix(vec3(0.93, 0.45, 0.08), vec3(1.0, 0.86, 0.42), f) + 0.35 * smoothstep(0.06, 0.0, abs(a - b));
    gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.28), c, smoothstep(0.0, 0.6, m)), 1.0);
  }`;
const RESPLANDOR_V = "uniform float r; varying vec2 vP; void main() { vP = position.xy * 2.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * r; gl_Position = projectionMatrix * c; }";
const RESPLANDOR_F = /* glsl */ `
  precision highp float; varying vec2 vP; uniform float t; uniform sampler2D ruido;
  void main() {
    float d = length(vP); vec2 u = vP / max(d, 0.001);
    float rayo = texture2D(ruido, u * 0.21 + vec2(t * 0.006, -t * 0.004)).r, llama = texture2D(ruido, u * 0.55 + vec2(d * 0.5 - t * 0.035, t * 0.008)).r;
    float k = pow(max(1.0 - d, 0.0), 2.4) * 0.85 + pow(max(1.0 - d * 1.05, 0.0), 1.7) * smoothstep(0.42, 0.85, rayo * 0.6 + llama * 0.55) * 0.75;
    gl_FragColor = vec4(1.0, 0.60 + 0.16 * (1.0 - d), 0.22, 1.0) * k;
  }`;
// Lo que da vueltas a cada planeta: pétalos, faroles, nieve y un anillo de oro
const CINTURON = {
  A1: { n: 150, r: [1.45, 1.75], alto: 0.16, tono: ["#ffc2d4", "#ffffff"], px: 5, giro: [0.32, 0.2] },
  A2: { n: 190, r: [1.5, 1.8], alto: 0.05, tono: ["#ffb14a", "#ff7a3c"], px: 7, giro: [0.38, -0.3] },
  B1: { n: 210, r: [1.25, 1.95], alto: 0.75, tono: ["#ffffff", "#bfe2ff"], px: 4, giro: [0.1, 0.1] },
  B2: { n: 420, r: [1.5, 1.86], alto: 0.012, tono: ["#ffd76a", "#ff9a4a"], px: 4, giro: [0.42, 0.28] },
};

// Las imágenes llegan ya descifradas, fuera del hilo principal: descifrarlas al subirlas a la gráfica congela la pantalla.
const imagen = async (url) => {
  const im = new Image();
  im.src = url;
  await im.decode().catch(() => { if (!im.naturalWidth) throw new Error(`No se pudo cargar ${url}`); });
  return im;
};
// createImageBitmap con la imagen ya girada solo es de fiar en Chromium (Safari antiguo no hace caso de las opciones)
const mapaDeBits = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No se pudo cargar ${url}`);
  return createImageBitmap(await r.blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
};
const BITS = typeof createImageBitmap === "function" && /Chrom(e|ium)\//.test(navigator.userAgent);
const cargar = async (url) => {
  const x = new Texture(await conReintento(() => (BITS ? mapaDeBits(url) : imagen(url))));
  if (BITS) { x.flipY = false; x.addEventListener("dispose", () => x.image?.close?.()); }
  x.needsUpdate = true;
  return x;
};

export default async function crearSistema(vista, ini) {
  const caja = vista.canvas.closest(".pla-globo");
  const escena = new Scene(), camara = new PerspectiveCamera(FOV, 1, 0.1, 160);
  const t = { value: 0 };
  const mapa = new Uint8Array(256 * 4), estados = new DataTexture(mapa, 256, 1, RGBAFormat);
  estados.minFilter = estados.magFilter = NearestFilter;
  const tRuido = { value: ruido() };
  const material = (o) => new ShaderMaterial({ toneMapped: false, ...o });
  const esfera = new SphereGeometry(1, 80, 56);
  const px = { value: 1 };

  // --- los cuatro planetas ---
  const preparar = (x, fino) => {
    x.colorSpace = NoColorSpace;
    x.wrapS = RepeatWrapping;
    x.anisotropy = 4;
    if (fino) { x.minFilter = x.magFilter = NearestFilter; x.generateMipmaps = false; }
    return x;
  };
  const planetas = Object.fromEntries(NIVELES.map((lv) => {
    const base = new Vector3(...SITIO[lv]), nodo = new Group();
    const uni = {
      tierra: { value: null }, orilla: { value: null }, paises: { value: null }, estados: { value: estados }, ruido: tRuido, t, sol: { value: new Vector3(0, 0, 1) },
      mar1: rgb(MAR[lv][0]), mar2: rgb(MAR[lv][1]), mar3: rgb(MAR[lv][2]), halo: rgb(AIRE_DE[lv]),
    };
    const bola = new Mesh(esfera, material({ vertexShader: VERT, fragmentShader: TIERRA, uniforms: uni }));
    const nubes = new Mesh(esfera, material({ vertexShader: VERT, fragmentShader: NUBES, uniforms: uni, transparent: true, depthWrite: false }));
    nubes.scale.setScalar(1.025);
    nubes.renderOrder = 1;
    const aire = new Mesh(esfera, material({ vertexShader: VERT, fragmentShader: AIRE, uniforms: uni, transparent: true, depthWrite: false, side: BackSide, blending: AdditiveBlending, premultipliedAlpha: true }));
    aire.scale.setScalar(1.2);
    aire.renderOrder = -1;
    // cinturón
    const k = CINTURON[lv], pos = [], dato = [];
    for (let i = 0; i < k.n; i++) {
      const a = i * 2.39996, f = (i * 0.618) % 1, r = k.r[0] + (k.r[1] - k.r[0]) * f;
      pos.push(Math.cos(a) * r, (((i * 0.7548) % 1) - 0.5) * 2 * k.alto, Math.sin(a) * r);
      dato.push((i * 0.5698) % 1, 0.5 + ((i * 0.3247) % 1));
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("dato", new Float32BufferAttribute(dato, 2));
    const cinta = new Points(g, material({
      uniforms: { t, px, tam: { value: k.px }, c1: rgb(k.tono[0]), c2: rgb(k.tono[1]) }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec2 dato; uniform float t, px, tam; uniform vec3 c1, c2; varying vec4 c; void main() {
        float a = t * (0.05 + 0.03 * dato.y); vec3 p = position; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz; p.y += sin(t * 0.7 + dato.x * 40.0) * 0.02;
        vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = px * tam * dato.y * clamp(6.0 / -m.z, 0.35, 1.6);
        c = vec4(pow(mix(c1, c2, dato.x), vec3(0.45)), 0.65 + 0.35 * sin(t * 1.7 + dato.x * 60.0)); }`,
      fragmentShader: "varying vec4 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(c.rgb, c.a * smoothstep(1.0, 0.35, d)); }",
    }));
    cinta.rotation.set(k.giro[0], 0, k.giro[1]);
    cinta.renderOrder = 2;
    nodo.add(aire, bola, nubes, cinta);
    nodo.visible = false;
    escena.add(nodo);
    return [lv, { lv, base, nodo, uni, pos: new Vector3(), eje: new Vector3(0, 0, 1), limite: 0.2, crece: 0, giro: 0, vuelta: 0 }];
  }));
  const traer = async (p) => {
    const [c, o, z] = await Promise.all([`${p.lv}-mini.webp`, `${p.lv}-costa.webp`, `${p.lv}-paises.png`].map((f) => cargar(BASE + f)));
    p.uni.tierra.value = preparar(c);
    p.uni.orilla.value = preparar(o);
    p.uni.paises.value = preparar(z, true);
    p.nodo.visible = true;
    if (!vista.muerta) vista.repintar();
  };
  const delNivel = planetas[ini.nivel];
  await traer(delNivel);
  delNivel.crece = 1;
  const resto = Promise.all(NIVELES.filter((lv) => lv !== ini.nivel).map((lv) => traer(planetas[lv]).catch(() => {})));
  // con el planeta ya a la vista, y si la pantalla lo aprovecha, llega su mapa del doble de tamaño
  const afinar = async (lv) => {
    const p = planetas[lv];
    if (p.fino || !p.nodo.visible || Math.min(window.screen.width, window.screen.height) < 700 || navigator.connection?.saveData) return;
    p.fino = true;
    const x = await cargar(`${BASE}${lv}.webp`).catch(() => null);
    if (!x) return;
    if (vista.muerta) return x.dispose();
    p.uni.tierra.value.dispose();
    p.uni.tierra.value = preparar(x);
    vista.repintar();
  };

  // --- el sol ---
  const sol = new Mesh(esfera, material({ vertexShader: VERT, fragmentShader: SOL, uniforms: { ruido: tRuido, t } }));
  const resplandor = new Mesh(new PlaneGeometry(1, 1), material({ vertexShader: RESPLANDOR_V, fragmentShader: RESPLANDOR_F, uniforms: { t, ruido: tRuido, r: { value: 5.6 } }, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true }));
  resplandor.renderOrder = -1.5;
  resplandor.frustumCulled = false;
  sol.scale.setScalar(0.92);
  escena.add(sol, resplandor);
  // órbita: un aro de puntos de oro que une los cuatro planetas
  const orbita = new Points(new BufferGeometry(), material({
    uniforms: { px, t, v: { value: 1 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: "attribute float f; uniform float px, t; varying float l; void main() { float q = fract(f * 2.0 - t * 0.06); l = pow(q, 9.0); vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = px * (2.4 + 6.0 * l); }",
    fragmentShader: "uniform float v; varying float l; void main() { gl_FragColor = vec4(1.0, 0.82 + 0.12 * l, 0.42 + 0.4 * l, v * (0.45 + 0.55 * l) * smoothstep(1.0, 0.1, length(gl_PointCoord - 0.5) * 2.0)); }",
  }));
  {
    const pos = [], orden = ["A1", "A2", "B1", "B2"].map((lv) => new Vector3(...SITIO[lv]));
    for (let i = 0; i < 4; i++) {
      const a = orden[i], b = orden[(i + 1) % 4], ra = Math.hypot(a.x, a.z), rb = Math.hypot(b.x, b.z), aa = Math.atan2(a.x, a.z), da = giro((Math.atan2(b.x, b.z) - aa) / RAD) * RAD;
      for (let j = 0; j < 80; j++) {
        const f = j / 80, an = aa + da * f, r = ra + (rb - ra) * f;
        pos.push(Math.sin(an) * r, a.y + (b.y - a.y) * f, Math.cos(an) * r);
      }
    }
    orbita.geometry.setAttribute("position", new Float32BufferAttribute(pos, 3));
    orbita.geometry.setAttribute("f", new Float32BufferAttribute(pos.filter((_, i) => i % 3 === 0).map((_, i) => i / 320), 1));
    escena.add(orbita);
  }

  // --- estrellas: tres distancias, para que el cielo tenga fondo al girar ---
  {
    const pos = [], tono = [], n = 620;
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + Math.sin(i * 12.9) * 0.6, q = Math.sqrt(1 - y * y), r = 46 + (i % 3) * 22;
      pos.push(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r);
      tono.push((Math.sin(i * 78.2) + 1) / 2);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("tono", new Float32BufferAttribute(tono, 1));
    const e = new Points(g, material({
      uniforms: { t, px }, transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: `attribute float tono; uniform float t, px; varying vec3 c; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        float p = 0.55 + 0.45 * sin(t * (0.5 + tono) + tono * 40.0); gl_PointSize = (1.6 + 3.6 * tono * tono * tono) * px; c = mix(vec3(0.8, 0.88, 1.0), vec3(1.0, 0.82, 0.5), step(0.6, tono)) * p; }`,
      fragmentShader: "varying vec3 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(c, 1.0) * smoothstep(1.0, 0.1, d); }",
    }));
    e.renderOrder = -2;
    escena.add(e);
  }

  // --- símbolos de cada nivel ---
  const todas = NIVELES.flatMap((lv) => ini.unidades[lv].map((numero, i) => ({ numero, lv, i, dir: vec(PAISES[numero]), fija: vec(PAISES[numero]), planeta: planetas[lv], escala: 0, sube: 0, elige: 0, hecho: 0, onda: 0, azar: (numero * 0.618) % 1 })));
  const por = new Map(todas.map((u) => [u.numero, u]));
  const grupos = NIVELES.map((lv) => {
    const us = todas.filter((u) => u.lv === lv), filas = Math.ceil(us.length / COLS);
    const hoja = document.createElement("canvas");
    hoja.width = COLS * CELDA;
    hoja.height = filas * CELDA;
    const tex = new CanvasTexture(hoja);
    tex.colorSpace = NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.anisotropy = 2;
    const g = new InstancedBufferGeometry(), plano = new PlaneGeometry(1, 1);
    g.index = plano.index;
    g.setAttribute("position", plano.attributes.position);
    g.setAttribute("uv", plano.attributes.uv);
    const at = (nombre, k) => (g.setAttribute(nombre, new InstancedBufferAttribute(new Float32Array(us.length * k), k)), g.getAttribute(nombre));
    const a = { sitio: at("sitio", 3), suelo: at("suelo", 3), normal2: at("normal2", 3), dato: at("dato", 4), celda: at("celda", 2), hecho: at("hecho", 1) };
    g.instanceCount = us.length;
    const lado = 0.60 * Math.sqrt(23 / us.length); // tamaño de un símbolo, en radios del planeta
    const uni = { hoja: { value: tex }, rejilla: { value: { x: COLS, y: filas } }, lado: { value: lado }, t };
    const base = { uniforms: uni, transparent: true, depthWrite: false };
    const sombras = new Mesh(g, material({ ...base, vertexShader: SOMBRA_V, fragmentShader: SOMBRA_F, side: 2 }));
    const signos = new Mesh(g, material({ ...base, vertexShader: SIMBOLO_V, fragmentShader: SIMBOLO_F, premultipliedAlpha: true }));
    sombras.frustumCulled = signos.frustumCulled = false;
    sombras.renderOrder = 3;
    signos.renderOrder = 4;
    escena.add(sombras, signos);
    us.forEach((u) => (u.lado = lado));
    return { lv, us: [...us], a, hoja, tex, listo: false, signos, sombras };
  });
  const pintarHoja = async (g) => {
    if (g.pedido) return g.pedido;
    return (g.pedido = Promise.all(g.us.map((u) => imagen(`${BASE}${u.numero}-mini.webp`)
      .then((im) => g.hoja.getContext("2d").drawImage(im, (u.i % COLS) * CELDA, Math.floor(u.i / COLS) * CELDA, CELDA, CELDA))
      .catch(() => {}))).then(() => {
      if (vista.muerta) return;
      g.tex.needsUpdate = true;
      g.listo = true;
      vista.repintar();
    }));
  };

  // --- camino entre países: puntos que siguen el orden de las unidades ---
  for (const lv of NIVELES) {
    const us = todas.filter((u) => u.lv === lv), pos = [];
    us.slice(1).forEach((u, i) => {
      const a = us[i].dir, b = u.dir, ang = a.angleTo(b), n = Math.max(2, Math.round(ang / 0.05));
      for (let j = 3; j < n - 2; j++) {
        const p = a.clone().lerp(b, j / n).normalize().multiplyScalar(1.012);
        pos.push(p.x, p.y, p.z);
      }
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    const pts = new Points(g, material({
      uniforms: { px: (vista.puntos ||= { value: 3 }) }, transparent: true, depthWrite: false,
      vertexShader: "uniform float px; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = px; }",
      fragmentShader: "void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(vec3(1.0, 0.97, 0.86), vec3(0.45, 0.2, 0.05), smoothstep(0.5, 0.8, d)), smoothstep(1.0, 0.8, d) * 0.92); }",
    }));
    pts.renderOrder = 2.5;
    planetas[lv].nodo.add(pts);
  }

  // --- lluvia de oro de la conquista ---
  const N = 90, chispas = new Points(new BufferGeometry(), material({
    uniforms: { f: { value: 1 }, px: { value: 1 }, o: { value: new Vector3() } }, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    vertexShader: `uniform float f, px; uniform vec3 o; attribute vec3 v; varying float a; void main() { vec3 n = normalize(o);
      vec3 p = o + v * (1.0 - pow(1.0 - f, 2.6)) * 0.42 - vec3(0.0, 1.0, 0.0) * f * f * 0.16; a = (1.0 - f) * step(0.001, f);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_PointSize = px * (3.0 + 6.0 * fract(v.x * 91.0)) * (1.0 - f * 0.6); }`,
    fragmentShader: "varying float a; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(1.0, 0.78, 0.32, 1.0) * smoothstep(1.0, 0.0, d) * a * 1.6; }",
  }));
  {
    const v = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.39996, q = Math.sqrt(1 - y * y), r = 0.5 + ((i * 0.618) % 1) * 0.7;
      v.push(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r);
    }
    chispas.geometry.setAttribute("position", new Float32BufferAttribute(v, 3));
    chispas.geometry.setAttribute("v", new Float32BufferAttribute(v, 3));
    chispas.frustumCulled = false;
    chispas.renderOrder = 5;
    chispas.visible = false;
    escena.add(chispas);
  }

  const cielo = crearCielo({ escena, material, t, px, ruido: tRuido, tan: TAN });

  // --- cámara. «est» es dónde se quiere estar; en un vuelo se mezcla con el sitio de salida ---
  // pose: b, centro que se mira (sin apartar) · lon, lat, desde dónde · d, distancia · k, 0 en un planeta y 1 en el sistema
  const est = { lv: ini.nivel, sis: false, lon: 0, lat: 0, z: ZOOM.normal, vx: 0, vy: 0, slon: 12, slat: 0 };
  let quieto = ini.quieto, vuelo = null, val = ini, W = 1, H = 1, ultimo = 0, reloj = 0, tocando = false, movido = 0, señalado = 0, celebra = null;
  let pines = new Map(), bolas = [];
  const eje = new Vector3(), aux = new Vector3(), der = new Vector3(), alt = new Vector3(), foco = new Vector3();
  const libre = () => Math.max(120, W - (val.margen || 0));
  const radio = () => (est.z * Math.min(libre(), H - (val.margen ? 110 : 52))) / 2;
  // cuanto más alta es la ventana, más desde arriba se mira el sistema y menos se tapan los planetas
  const inclina = () => limitar(limitar(24 + (H / libre() - 0.7) * 62, 24, 50) + est.slat, 14, 62);
  const pose = () => {
    if (est.sis) return { b: [0, 0, 0], lon: est.slon, lat: inclina(), d: Math.max((4.2 * W) / (libre() - (val.margen ? 70 : 0)) / (TAN * (W / H)) + 1.2, (1.55 + 2.6 * Math.sin(inclina() * RAD)) / TAN + 1), k: 1 };
    return { b: SITIO[est.lv], lon: est.lon, lat: est.lat, d: Math.sqrt(1 + (H / 2 / (TAN * radio())) ** 2), k: 0 };
  };
  let act = null;
  const volar = (cambio, ms) => {
    const de = act || pose();
    Object.assign(est, cambio, { vx: 0, vy: 0 });
    if (quieto) return void (vuelo = null);
    const a = pose(), salto = Math.hypot(a.b[0] - de.b[0], a.b[2] - de.b[2]) > 0.1 && a.k === de.k, lejos = Math.hypot(giro(a.lon - de.lon), a.lat - de.lat);
    vuelo = { de, f: 0, ms: ms || (a.k !== de.k ? 1700 : salto ? 2100 : 480 + Math.min(1000, lejos * 9)), hoya: salto ? 0.75 : 0 };
  };
  const aPais = (n, z, ms) => volar({ sis: false, lv: por.get(n).lv, lon: PAISES[n][0], lat: PAISES[n][1] * 0.78, z }, ms);

  const encuadrar = () => {
    const p = pose();
    if (vuelo) {
      const { de, f, hoya } = vuelo, e = f < 0.5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2, m = (a, b) => a + (b - a) * e, s = Math.sin(Math.PI * f) ** 2 * hoya;
      act = { b: p.b.map((x, i) => m(de.b[i], x)), lon: de.lon + giro(p.lon - de.lon) * e, lat: m(de.lat, p.lat), d: Math.exp(m(Math.log(de.d), Math.log(p.d)) + s), k: Math.min(1, m(de.k, p.k) + s * 0.55) };
    } else act = p;
    const lejos = 1 + (LEJOS - 1) * (1 - act.k);
    foco.set(...act.b).multiplyScalar(lejos);
    vec([act.lon, act.lat], act.d, camara.position).add(foco);
    camara.lookAt(foco);
    camara.updateMatrixWorld();
    if (val.margen) camara.setViewOffset(W, H, val.margen / 2 - 12 * act.k, -30 + 44 * act.k, W, H);
    else camara.setViewOffset(W, H, 0, 12 - 16 * act.k, W, H);
    der.setFromMatrixColumn(camara.matrixWorld, 0);
    alt.setFromMatrixColumn(camara.matrixWorld, 1);
    eje.setFromMatrixColumn(camara.matrixWorld, 2);
    aux.copy(eje).multiplyScalar(0.74).addScaledVector(der, -0.5).addScaledVector(alt, 0.5).normalize();
    for (const lv of NIVELES) {
      const q = planetas[lv];
      // en el sistema cada planeta gira y flota; al bajar a él se endereza, y sus países quedan en su sitio
      q.giro = giro(q.vuelta) * RAD * act.k;
      q.nodo.rotation.y = q.giro;
      q.pos.copy(q.base).multiplyScalar(lejos);
      if (!quieto) q.pos.y += Math.sin(reloj * 0.55 + q.base.x + q.base.z * 1.7) * 0.075 * act.k;
      q.nodo.position.copy(q.pos);
      q.eje.copy(camara.position).sub(q.pos);
      q.lejos = q.eje.length();
      q.eje.divideScalar(q.lejos);
      q.limite = 1 / q.lejos;
      // en el sistema alumbra el sol; en el planeta, una luz que va con la cámara, para que siempre se lea
      q.uni.sol.value.copy(q.base).multiplyScalar(-0.55 * act.k).normalize().multiplyScalar(act.k * 0.75).add(aux).normalize();
    }
    resplandor.position.copy(sol.position);
    orbita.material.uniforms.v.value = act.k;
    orbita.visible = act.k > 0.02;
    orbita.scale.setScalar(lejos);
  };
  // tamaño en píxeles de un radio de planeta a la distancia d
  const pxDe = (d) => H / 2 / TAN / Math.sqrt(Math.max(0.2, d * d - 1));

  const colocar = (dt) => {
    encuadrar();
    cielo.paso(camara, { lon: act.lon, lat: act.lat, k: act.k, lv: est.lv, W, H, ancho: libre(), dt, quieto, borde: !val.margen, prisa: vuelo && act.k > 0 && act.k < 1 ? Math.sin(Math.PI * act.k) : 0 });
    const paso = quieto ? 1 : 1 - Math.exp(-dt * 9);
    let cambia = false;
    for (const g of grupos) {
      const q = planetas[g.lv];
      q.crece += ((q.nodo.visible ? 1 : 0) - q.crece) * (quieto ? 1 : 1 - Math.exp(-dt * 5));
      q.nodo.scale.setScalar(Math.max(0.001, q.crece));
      g.signos.visible = g.sombras.visible = g.listo && q.crece > 0.6;
      if (est.sis && act.k > 0.999 && !quieto) q.vuelta = giro(q.vuelta + dt * 7);
      const cg = Math.cos(q.giro), sg = Math.sin(q.giro);
      for (const u of g.us) {
        u.dir.set(u.fija.x * cg + u.fija.z * sg, u.fija.y, u.fija.z * cg - u.fija.x * sg);
        const m = u.dir.dot(q.eje);
        u.cara = suave((m - q.limite + 0.02) / 0.2);
        const elegida = u.numero === val.unidad && !val.sistema ? 1 : 0, mirada = u.numero === señalado ? 1 : 0;
        u.elige += (elegida - u.elige) * paso;
        u.sube += (mirada - u.sube) * paso;
        u.hecho += ((val.estados[u.numero] === 2 && !(celebra && celebra.numero === u.numero && celebra.f < 0.45) ? 1 : 0) - u.hecho) * (quieto ? 1 : 1 - Math.exp(-dt * 4));
        u.escala = (0.5 + 0.5 * u.cara) * (1 + 0.18 * u.elige + 0.07 * u.sube) * (celebra?.numero === u.numero ? 1 + Math.sin(limitar(celebra.f * 2.2, 0, 1) * Math.PI) * 0.3 : 1);
        u.alto = 1.045 + 0.05 * u.elige + 0.02 * u.sube + (quieto ? 0 : Math.sin(reloj * 1.1 + u.azar * 6.3) * 0.009);
        u.fondo = m * u.alto;
        const j = u.numero * 4, onda = celebra?.numero === u.numero ? limitar(celebra.f * 1.6, 0, 1) : 0;
        const vals = [u.hecho * 255, u.elige * 255, u.sube * 255, onda * 255];
        for (let k = 0; k < 4; k++) if (mapa[j + k] !== (vals[k] | 0)) (mapa[j + k] = vals[k]), (cambia = true);
      }
      g.us.sort((p, k) => p.fondo - k.fondo); // de atrás adelante
      const { a } = g, P = q.pos;
      g.us.forEach((u, i) => {
        a.sitio.setXYZ(i, P.x + u.dir.x * u.alto, P.y + u.dir.y * u.alto, P.z + u.dir.z * u.alto);
        a.suelo.setXYZ(i, P.x + u.dir.x * 1.012, P.y + u.dir.y * 1.012, P.z + u.dir.z * 1.012);
        a.normal2.setXYZ(i, u.dir.x, u.dir.y, u.dir.z);
        a.dato.setXYZW(i, u.escala, -u.dir.dot(der) * 0.42, u.cara, u.elige + u.sube * 0.6);
        a.celda.setXY(i, u.i % COLS, Math.floor(u.i / COLS));
        a.hecho.setX(i, u.hecho);
      });
      for (const k in a) a[k].needsUpdate = true;
    }
    if (cambia) estados.needsUpdate = true;
    // --- los botones de los países siguen a su símbolo ---
    const enPantalla = (v) => (v.project(camara), [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]);
    const E = por.get(val.unidad), q = planetas[E.lv], pxr = pxDe(q.lejos), hayPines = !val.sistema && act.k < 0.35;
    const [ex, ey] = enPantalla(aux.copy(E.dir).multiplyScalar(E.alto).add(q.pos)), et = E.lado * pxr * E.escala;
    for (const [n, el] of pines) {
      const u = por.get(n), ve = hayPines && u.lv === E.lv && (u === E || u.cara > 0.3), vis = ve ? "visible" : "hidden";
      // la elegida sigue visible (transparente) aunque llegue por detrás: así no pierde el foco del teclado
      if (el.nodo.style.visibility !== vis) el.nodo.style.visibility = vis;
      if (!ve) continue;
      const [x, y] = u === E ? [ex, ey] : enPantalla(aux.copy(u.dir).multiplyScalar(u.alto).add(planetas[u.lv].pos));
      el.nodo.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      // el número de un país que queda detrás del símbolo elegido no se pinta encima de él
      const tapa = u !== E && n !== señalado && Math.abs(x - ex) < et * 0.42 && y > ey - et * 0.85 && y < ey + 12;
      el.nodo.style.opacity = tapa ? 0 : limitar(u.cara, 0, 1).toFixed(2);
      const s = Math.round(u.lado * pxr * u.escala);
      if (el.s !== s) el.nodo.style.setProperty("--s", `${(el.s = s)}px`);
      const zi = Math.round(u.fondo * 40) + (u.elige > 0.5 ? 60 : 0) + (u.sube > 0.5 ? 90 : 0) + 50;
      if (el.z !== zi) el.nodo.style.zIndex = el.z = zi;
    }
    // --- y los de los planetas, a su planeta ---
    for (const { nodo, lv } of bolas) {
      const p = planetas[lv], [x, y] = enPantalla(aux.copy(p.pos));
      nodo.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      nodo.style.setProperty("--s", `${Math.round(pxDe(p.lejos) * 2)}px`);
      nodo.style.zIndex = Math.round(100 - p.lejos * 4);
    }
  };

  // --- rueda y dos dedos ---
  let cruce = 0;
  const acercar = (f) => {
    if (vuelo && (vuelo.de.k || est.sis)) return;
    movido = reloj;
    if (est.sis ? f > 1 : est.z * f < ZOOM.min) {
      // alejarse del todo saca al sistema; acercarse desde el sistema baja al planeta
      cruce += Math.abs(Math.log(f));
      if (cruce > 0.25) { cruce = 0; vista.alPasar({ sistema: !est.sis }); }
      return;
    }
    cruce = 0;
    if (!est.sis) { vuelo = null; est.z = limitar(est.z * f, ZOOM.min, ZOOM.max); }
    vista.repintar();
  };
  const rueda = (e) => {
    e.preventDefault();
    acercar(Math.exp(-limitar(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * 0.0022));
  };
  const dedos = new Map();
  let pinza = 0;
  const abre = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const baja = (e) => { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (dedos.size === 2) pinza = abre(); };
  const mueve = (e) => {
    const p = dedos.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (dedos.size === 2 && pinza) { const d = abre(); acercar(d / pinza); pinza = d; }
  };
  const suelta = (e) => { dedos.delete(e.pointerId); if (dedos.size < 2) pinza = 0; };
  const pasa = (e) => {
    const n = Number(e.target.closest?.("[data-pais]")?.dataset.pais) || 0;
    if (n !== señalado) { señalado = e.pointerType === "touch" ? 0 : n; vista.repintar(); }
  };
  const sale = () => { señalado = 0; vista.repintar(); };
  caja.addEventListener("wheel", rueda, { passive: false });
  caja.addEventListener("pointerdown", baja);
  window.addEventListener("pointermove", mueve);
  window.addEventListener("pointerup", suelta);
  window.addEventListener("pointercancel", suelta);
  caja.addEventListener("pointerover", pasa);
  caja.addEventListener("pointerleave", sale);
  let cita = 0, seguidos = 0, lentos = 0, movia = false, pesados = 0;
  // Con la cámara en marcha se mide el ritmo: si el aparato no llega a unas 40 imágenes por segundo, se pinta con menos puntos
  const vigilar = (dt, vivo) => {
    if (!vivo) return void (seguidos = 0);
    if (++seguidos < 5) return; // los primeros fotogramas compilan y suben texturas
    lentos = limitar(lentos + (dt > 0.026 ? 1 : -0.5), 0, 14);
    const dpr = vista.dpr || 1;
    if (lentos < 14 || dpr <= 0.8) return;
    lentos = seguidos = 0;
    vista.nitidez(Math.max(0.8, dpr * 0.75));
  };
  const girar = (dlon, dlat) => {
    if (est.sis) { est.slon = giro(est.slon + dlon); est.slat = limitar(est.slat + dlat, -24, 24); }
    else { est.lon = giro(est.lon + dlon); est.lat = limitar(est.lat + dlat, -58, 58); }
  };
  return {
    escena, camara,
    redim(w, h) {
      const dpr = w / Math.max(1, vista.canvas.clientWidth);
      W = w / dpr; H = h / dpr;
      px.value = vista.dpr = dpr;
      chispas.material.uniforms.px.value = dpr;
      camara.aspect = W / H;
      encuadrar();
    },
    actualizar(v, primera) {
      const antes = val;
      val = v;
      quieto = v.quieto;
      const viejos = pines;
      pines = new Map([...caja.querySelectorAll("[data-pais]")].map((nodo) => { const n = Number(nodo.dataset.pais), x = viejos.get(n); return [n, x?.nodo === nodo ? x : { nodo }]; }));
      bolas = [...caja.querySelectorAll("[data-planeta]")].map((nodo) => ({ nodo, lv: nodo.dataset.planeta }));
      if (primera) {
        const [lon, lat] = PAISES[v.unidad];
        Object.assign(est, { lv: v.nivel, sis: v.sistema, lon, lat: lat * 0.78 });
        act = null;
        if (v.entrada && !quieto && !v.sistema) {
          est.sis = true;
          act = pose();
          act.lon -= 70; act.d *= 1.15;
          aPais(v.unidad, ZOOM.normal, 3200);
        }
        const orden = [...grupos].sort((a, b) => (b.lv === v.nivel) - (a.lv === v.nivel));
        pintarHoja(orden[0]).then(() => orden.slice(1).reduce((p, g) => p.then(() => !vista.muerta && pintarHoja(g)), resto)).then(() => !vista.muerta && afinar(est.lv));
      } else if (v.sistema && !est.sis) volar({ sis: true, slon: giro(Math.round(est.slon / 4) * 4) });
      else if (!v.sistema && (est.sis || v.vuelo !== antes.vuelo)) {
        aPais(v.unidad, est.sis || est.lv !== v.nivel ? ZOOM.normal : v.normal ? ZOOM.normal : Math.max(est.z, ZOOM.normal));
        afinar(v.nivel);
      }
      if (v.zoom !== antes.zoom && !primera) {
        if (v.zoom < antes.zoom && est.z <= ZOOM.min * 1.05) vista.alPasar({ sistema: true });
        else if (!est.sis) volar({ z: limitar(est.z * (v.zoom > antes.zoom ? 1.35 : 1 / 1.35), ZOOM.min, ZOOM.max) }, 320);
      }
      if (v.celebra && !quieto && (primera || v.celebra !== antes.celebra)) celebra = { numero: v.celebra, f: -0.3 };
    },
    arrastre(fase, dx, dy, ms) {
      if (dedos.size > 1) return;
      if (fase === "inicio") {
        if (vuelo && (vuelo.de.k || est.sis || vuelo.hoya)) return; // entre planetas no se agarra
        if (vuelo) { est.lon = act.lon; est.lat = act.lat; vuelo = null; }
        tocando = true; est.vx = est.vy = 0; caja.classList.add("agarrado");
        return;
      }
      if (!tocando) return;
      if (fase === "fin") { tocando = false; caja.classList.remove("agarrado"); if (ms > 90 || quieto) est.vx = est.vy = 0; return; }
      const k = est.sis ? 0.3 : 1 / RAD / radio();
      girar(-dx * k, dy * k);
      est.vx = est.vx * 0.5 + ((-dx * k) / ms) * 500;
      est.vy = est.vy * 0.5 + ((dy * k) / ms) * 500;
      movido = reloj;
    },
    paso() {
      const ahora = performance.now(), dt = Math.min(0.1, ultimo ? (ahora - ultimo) / 1000 : 0.016);
      vigilar((ahora - ultimo) / 1000, movia);
      ultimo = ahora;
      reloj += dt;
      if (!quieto) t.value = reloj;
      let vivo = tocando || dedos.size > 1;
      if (vuelo) {
        vuelo.f = Math.min(1, vuelo.f + (dt * 1000) / vuelo.ms);
        vivo = true;
      } else if (!tocando && (Math.abs(est.vx) > 0.4 || Math.abs(est.vy) > 0.4)) {
        girar(est.vx * dt, est.vy * dt);
        const k = Math.exp(-dt * 3.2);
        est.vx *= k; est.vy *= k;
        vivo = true;
      } else if (est.sis && !tocando && !quieto) est.slon = giro(est.slon + dt * 1.2 * Math.cos(reloj * 0.22)); // el sistema se mece muy despacio
      if (celebra) {
        if (!vuelo) celebra.f += dt / 2.4;
        const f = limitar(celebra.f, 0, 1);
        chispas.visible = f > 0 && f < 1;
        chispas.material.uniforms.f.value = f;
        chispas.position.copy(por.get(celebra.numero).planeta.pos);
        vec(PAISES[celebra.numero], 1.12, chispas.material.uniforms.o.value);
        vivo = true;
        if (celebra.f >= 1) { celebra = null; chispas.visible = false; }
      }
      vista.puntos.value = limitar(pxDe(planetas[est.lv].lejos || 5) * 0.017, 1.5, 9) * (vista.dpr || 1);
      colocar(dt);
      if (vuelo?.f >= 1) vuelo = null;
      movia = vivo || reloj - movido < 0.6 || todas.some((u) => Math.abs(u.elige - (u.numero === val.unidad && !val.sistema ? 1 : 0)) > 0.01);
      if (movia) return true;
      // en reposo el mar, las nubes y los símbolos siguen vivos a 30 imágenes por segundo, que gasta la mitad; si pintar
      // cuesta, se espacian más para no pasar de una cuarta parte del tiempo: el aparato no se calienta y lo demás responde
      // Si cada imagen pasa de 60 ms (sin tarjeta gráfica, móvil muy modesto) ese vaivén iría a tirones y dejaría la pantalla
      // sin responder: la escena se queda quieta en reposo y solo se pinta al tocarla
      pesados = limitar(pesados + (vista.motor.msCpu > 60 ? 1 : -1), 0, 6);
      if (!quieto && pesados < 6) { clearTimeout(cita); cita = setTimeout(() => vista.visible && vista.repintar(), limitar(vista.motor.msCpu * 3, 30, 120)); }
      return false;
    },
    fuera() {
      clearTimeout(cita);
      caja.removeEventListener("wheel", rueda);
      caja.removeEventListener("pointerdown", baja);
      window.removeEventListener("pointermove", mueve);
      window.removeEventListener("pointerup", suelta);
      window.removeEventListener("pointercancel", suelta);
      caja.removeEventListener("pointerover", pasa);
      caja.removeEventListener("pointerleave", sale);
      for (const p of Object.values(planetas)) for (const k of ["tierra", "orilla", "paises"]) p.uni[k].value?.dispose();
      for (const g of grupos) g.tex.dispose();
      estados.dispose();
      tRuido.value.dispose();
    },
  };
}
