// v38 · Sopa de letras: el tablero en 3D (pilares, haces, relieve y resplandor en relieve3d.js). Fichas de marfil talladas en un marco de palisandro y latón; bajo ellas, el paisaje
// del nivel. La luz sigue al dedo, las fichas se hunden y se inclinan a su paso, la palabra hallada salta y se esmalta, y al
// completar la sopa todas se dan la vuelta y enseñan el paisaje. Usa el motor único (components/tres). Sin WebGL queda el
// tablero de HTML (Tablero.jsx), que además es el que leen los lectores de pantalla y el teclado.
import {
  AmbientLight, DirectionalLight, InstancedBufferAttribute, InstancedMesh, Mesh, MeshPhysicalMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, PointLight, Scene, ShaderMaterial, SRGBColorSpace, Texture, Matrix4, Vector2, Vector3, Vector4, Color,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { limpiar, muelle, soltarMotor, tomarMotor } from "../../../components/tres/motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "../../../components/tres/relieve.js";
import { fuentes } from "../../../components/juegos/tres/taller.js";
import { crearMarco, MARCO, SUMA } from "./marco3d.js";
import { crearHaces, crearPilares, crearRelieve, crearResplandor, HONDO, LUZ } from "./relieve3d.js";

const LETRAS = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"], NA = 6;
const L = 0.89, ALTO = 0.5, CAPS = 9;
/** El tablero descansa inclinado, como en un atril: se ven el canto de las fichas y el marco */
const INCLINA = 0.44, CORRE = -0.35;
/** Vuelo de la palabra hallada, en segundos: sube y se forma, se lee, y vuelve a su hueco */
const SUBE = 0.6, LEE = 1.3, BAJA = 0.42;
/** Segundos que se pasea la cámara alrededor del paisaje en relieve */
const ORBITA = 3;
const suave = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2), pasa = (u) => 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2;

let mapas = null, atlasPromesa = null;
/** Las letras talladas y entintadas, en un mapa de 6 × 6: R tinta · G altura · B grano */
export function prepararLetras() {
  atlasPromesa ??= (async () => {
    await fuentes();
    const S = 1024, q = S / NA, c = lienzo(S), x = c.getContext("2d", { willReadFrequently: true });
    x.textAlign = "center"; x.fillStyle = "#fff";
    LETRAS.forEach((l, i) => {
      const cx = ((i % NA) + 0.5) * q, cy = (Math.floor(i / NA) + 0.5) * q, t = q * (l === "Ñ" ? 0.74 : 0.86);
      x.font = `800 ${t}px Cinzel, "Times New Roman", serif`;
      const e = Math.min(1, (q * 0.76) / x.measureText(l).width);
      // la Q baja del renglón: se sube un poco para que no la corte el borde
      x.setTransform(e, 0, 0, 1, cx, cy + t * (l === "Ñ" ? 0.43 : l === "Q" ? 0.3 : 0.35)); x.fillText(l, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
    });
    await respiro();
    const a = alfaDe(c), d = desenfocar(distancia(a, S, S), S, S, 1, 1);
    await respiro();
    const n = ruido(S, S, 18, 5, 4), alt = new Float32Array(S * S), dat = new Uint8Array(S * S * 4);
    for (let i = 0; i < a.length; i++) {
      const p = Math.min(1, d[i] / (q * 0.05)), k = i * 4;
      alt[i] = -q * 0.045 * Math.sin((p * Math.PI) / 2);
      dat[k] = a[i] * 255; dat[k + 1] = p * 255; dat[k + 2] = n[i] * 255; dat[k + 3] = 255;
    }
    await respiro();
    return { dat, nor: normales(alt, S, S), S };
  })();
  return atlasPromesa;
}

const COMUN = /* glsl */ `
  attribute vec2 aCelda; attribute vec4 aVida; attribute vec2 aSitio;
  varying vec4 vVida; varying vec2 vCara, vSitio; varying vec3 vPunto; varying float vAlto;`;
/** Material de las fichas. aVida: x esmalte · y calor (trazo) · z fallo · w pista. cara: 1 arriba, 2 abajo (el paisaje), 0 el cuerpo */
function materialFicha(cara, U, opciones) {
  const m = new MeshPhysicalMaterial(opciones);
  m.customProgramCacheKey = () => `sopa37-${cara}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>${COMUN}`)
      .replace("#include <uv_vertex>", `#include <uv_vertex>\nvVida = aVida; vAlto = position.y; vCara = uv; vSitio = aSitio;${cara === 1 ? `vNormalMapUv = (uv * .985 + .0075 + aCelda) / ${NA}.;` : ""}`)
      .replace("#include <project_vertex>", "#include <project_vertex>\nvPunto = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec4 vVida; varying vec2 vCara, vSitio; varying vec3 vPunto;
      varying float vAlto;
      #define ALTO_CAPA -.03
      uniform sampler2D uLetras, uPaisaje; uniform vec4 uVista; uniform vec3 uEsmalte, uEsmalte2, uCalor, uPozo; uniform float uN, uHay, uT;
      vec3 paisaje(vec2 p) { return texture2D(uPaisaje, uVista.xy + p * uVista.zw).rgb; }
      float gTinta; float gBorde;`)
      .replace("#include <map_fragment>", cara === 1 ? /* glsl */ `
        vec4 le = texture2D(uLetras, vNormalMapUv);
        vec2 e = abs(vCara - .5) * 2.; gBorde = max(e.x, e.y); gTinta = le.r;
        vec3 marfil = mix(vec3(1., .80, .46), vec3(1., .955, .80), smoothstep(1.05, .2, length(e))) * (.94 + .12 * le.b);
        vec3 tinta = vec3(.055, .018, .012);
        vec2 donde = (vSitio + vec2(vCara.x - .5, .5 - vCara.y)) / uN; donde.y = 1. - donde.y;
        vec3 bajo = uHay > .5 ? paisaje(donde) : uEsmalte2;
        // esmalte: el color del nivel, y dentro el trozo de paisaje que ya ha despertado
        vec3 esm = mix(uEsmalte, uEsmalte2, vCara.y) * .75 + bajo * uEsmalte2 * .55;
        esm *= .55 + .65 * smoothstep(1.1, .1, length(e));
        float filo = smoothstep(.80, .84, gBorde) * (1. - smoothstep(.90, .94, gBorde));
        vec3 oro = vec3(1., .74, .27);
        vec3 col = mix(mix(marfil, tinta, le.r), mix(mix(esm, oro, filo), vec3(1., .88, .52), le.r), vVida.x);
        col = mix(col, mix(vec3(1., .78, .30), vec3(.30, .02, .03), le.r), vVida.y * (1. - vVida.x));
        col = mix(col, mix(vec3(.78, .05, .10), vec3(1., .93, .86), le.r), vVida.z);
        diffuseColor.rgb = col;` : cara === 2 ? /* glsl */ `
        vec2 donde = (vSitio + vec2(vCara.x - .5, .5 - vCara.y)) / uN; donde.y = 1. - donde.y;
        diffuseColor.rgb = uHay > .5 ? paisaje(donde) : mix(uEsmalte, uEsmalte2, donde.y);` : /* glsl */ `
        // ficha de mahjong: marfil arriba, el color del nivel abajo y un filo claro en la unión
        float capa = smoothstep(-.015, .0, vAlto - ALTO_CAPA);
        diffuseColor.rgb = mix(uEsmalte2 * 1.3 + .03, diffuseColor.rgb, capa);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .70, .24), max(vVida.x * capa, vVida.y * .8));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45, .02, .06), vVida.z);`)
      .replace("#include <metalnessmap_fragment>", cara === 1 ? "#include <metalnessmap_fragment>\nmetalnessFactor = vVida.x * max(gTinta, smoothstep(.80, .84, gBorde) * (1. - smoothstep(.90, .94, gBorde))) * .55;" : cara === 0 ? "#include <metalnessmap_fragment>\nmetalnessFactor = vVida.x * .8;" : "#include <metalnessmap_fragment>")
      .replace("#include <emissivemap_fragment>", cara === 1 ? /* glsl */ `#include <emissivemap_fragment>
        totalEmissiveRadiance += uCalor * vVida.y * (1. - gTinta) * (.10 + .22 * gBorde);
        totalEmissiveRadiance += diffuseColor.rgb * vVida.x * (.16 + .62 * gTinta);
        totalEmissiveRadiance += vec3(.75, .02, .05) * vVida.z * (1. - gTinta) * .5;
        totalEmissiveRadiance += vec3(.02, .55, .26) * vVida.w * (1. - gTinta) * (.35 + .9 * smoothstep(.55, 1., gBorde));` : cara === 2 ? "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 1.02; diffuseColor.rgb *= .12;" : "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCalor * vVida.y * .35 + (uPozo * .34 + uEsmalte2 * .2) * smoothstep(.0, -.25, vAlto) * (1. - vVida.x);");
  };
  return m;
}

const cargar = (src) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = src; });

/**
 * crearTablero(canvas, { quieto, esmalte: [c1, c2], alListo, alFallar }) → órdenes de la partida:
 * rejilla(letras, hechas) · toque(f, c | null) · trazo(celdas, punta) · pista(celdas) · hallada(celdas, combo) · fallo(celdas) · saluda(celdas)
 * abrir(desde) → da la vuelta a todo · medir({ px, vista }) · destruir()
 */
export function crearTablero(canvas, { quieto = false, esmalte, laca = [128, 10, 24], perla = "#ffc45a", imagen, alListo, alFallar, alEncender }) {
  let muerta = false, motor;
  try { motor = tomarMotor(); } catch (e) { alFallar?.(e); return null; }
  const escena = new Scene(), camara = new PerspectiveCamera(20, 1, 1, 200);
  escena.environmentIntensity = 0.85;
  escena.environmentRotation.set(0.25, 0.7, 0);
  const vista = { canvas, ctx: canvas.getContext("2d"), motor, escena, camara, visible: true, sucia: true, paso: () => false };
  const U = {
    uLetras: { value: null }, uPaisaje: { value: null }, uVista: { value: new Vector4(0, 0, 1, 1) }, uN: { value: 10 }, uHay: { value: 0 }, uT: { value: 0 },
    uEsmalte: { value: new Color(esmalte[0]) }, uEsmalte2: { value: new Color(esmalte[1]) }, uCalor: { value: new Color("#ff9d2e") }, uPozo: { value: new Color(perla).lerp(new Color(esmalte[1]), 0.35) },
  };

  // luces: una que da sombra, relleno y la del dedo
  const sol = new DirectionalLight("#fff0d8", 2.1), relleno = new AmbientLight("#ffe9cf", 0.32), dedo = new PointLight("#ffb84d", 0, 7, 1.6);
  const golpe = new PointLight("#fff0b0", 0, 14, 1.3);
  sol.castShadow = true; sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.02; sol.shadow.radius = 3;
  escena.add(sol, sol.target, relleno, dedo, golpe);

  const uMecha = { value: new Vector2(0, 0) }, reposo = new Matrix4().makeRotationX(-INCLINA).setPosition(0, 0, CORRE), alReves = reposo.clone().invert(), v1 = new Vector3(), v2 = new Vector3();
  let plano = 0; // 0 en el atril · 1 de frente, para encajar con el fondo
  let finEntrada = 0, aro, amplio = null, pose = 1, ido = -1, D = 30;
  let n = 0, fichas = [], cuerpos, caras, reversos, base, energia, sitios = null, vida = null, celdas = null, montado = null, lista = false, listo3d = false;
  let pendiente = null, abierto = false, t = 0, ultimoGesto = 0, medida = null;
  const o3 = new Object3D();
  const luz = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 }, i: { x: 0, v: 0 }, mx: 0, mz: 0, mi: 0 }, destello = { i: 0 }, ladeo = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 }, mx: 0, mz: 0 };
  const caps = Array.from({ length: CAPS }, () => new Vector4()), fuerza = new Float32Array(CAPS), metaFuerza = new Float32Array(CAPS);
  let temblor = 0;
  // v38: pilares, haces, el paisaje en relieve y la cámara que se asoma
  const resplandor = crearResplandor(), asoma = { x: 0, v: 0, m: 0, hasta: 0 }, haces = [];
  // equipos lentos: si va a menos de 22 imágenes por segundo se quita el resplandor y después se baja la definición
  let calidad = 2, lentos = 0;
  let finVuelta = 0, pilares, luces, relieve = null, foto = null, orbita = -1;

  const x = (c) => c - (n - 1) / 2, z = (f) => f - (n - 1) / 2;
  const mover = () => { ultimoGesto = t; motor.pedir(); };

  let joya = null, total = 8;

  /** Marco, fondo y fichas para un tablero de n × n */
  function montar(lado) {
    if (montado) { escena.remove(montado); montado.traverse((o) => { o.geometry?.dispose(); o.dispose?.(); }); }
    n = lado; U.uN.value = n;
    const g = (montado = new Object3D()), W = n + 0.06;
    joya?.soltar();
    joya = crearMarco(n, { total, laca, perla, pozo: U.uPozo.value, calor: U.uCalor, quieto, alEncender: (a, b) => { golpe.position.set(a, 2.4, b); destello.i = 42; ladeo.x.v += (b / n) * 0.5; ladeo.z.v -= (a / n) * 0.5; alEncender?.(); } });
    aro = joya.grupo;
    // bajo las fichas: el paisaje, como una ventana encendida que asoma por las juntas
    base = new Mesh(new PlaneGeometry(W + 0.1, W + 0.1).rotateX(-Math.PI / 2), new ShaderMaterial({
      uniforms: { ...U, uCaps: { value: caps }, uFuerza: { value: fuerza }, uAbre: { value: 0 } },
      vertexShader: "varying vec2 vP; varying vec2 vU; void main(){ vP = position.xz; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `uniform sampler2D uPaisaje; uniform vec4 uVista; uniform vec3 uEsmalte2, uCalor, uPozo; uniform float uHay, uAbre; uniform vec4 uCaps[${CAPS}]; uniform float uFuerza[${CAPS}]; varying vec2 vP, vU;
        float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.)); }
        void main(){ vec3 c = uHay > .5 ? texture2D(uPaisaje, uVista.xy + vU * uVista.zw).rgb : uEsmalte2; c = mix(c * .5 + uPozo * .55, c, uAbre);
          float s = 0.; for (int i = 0; i < ${CAPS}; i++) s += uFuerza[i] * smoothstep(1.15, .2, seg(vP, uCaps[i].xy, uCaps[i].zw));
          gl_FragColor = vec4(c + uCalor * min(s, 1.) * vec3(.62, .5, .4), 1.);
          #include <colorspace_fragment>
        }`,
    }));
    base.position.y = -HONDO;
    // energía sobre las fichas: filo de luz que recorre el trazo y halo alrededor
    energia = new Mesh(new PlaneGeometry(n + 4, n + 4).rotateX(-Math.PI / 2), new ShaderMaterial({
      uniforms: { uCaps: { value: caps }, uFuerza: { value: fuerza }, uT: U.uT, uCalor: U.uCalor, uN: U.uN, uMecha }, ...SUMA,
      vertexShader: "varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `uniform vec4 uCaps[${CAPS}]; uniform float uFuerza[${CAPS}]; uniform float uT, uN; uniform vec2 uMecha; uniform vec3 uCalor; varying vec2 vP;
        float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ vec3 c = vec3(0.);
          for (int i = 0; i < ${CAPS}; i++) { float k = uFuerza[i]; if (k < .004) continue;
            vec2 a = uCaps[i].xy, b = uCaps[i].zw, pa = vP - a, ba = b - a; float l = length(ba), u = clamp(dot(pa, ba) / max(l * l, 1e-4), 0., 1.), d = length(pa - ba * u);
            float vivo = i == 0 ? 1. : 0.;
            float on = r(vec2(u * l * 2.2 - uT * 5., d * 3.)) ;
            float borde = d - .52 - vivo * (on - .5) * .09;
            float filo = exp(-borde * borde * mix(900., 320., vivo));
            float halo = exp(-max(borde, 0.) * 4.6) * step(0., borde) + step(borde, 0.) * exp(borde * 6.) * .28;
            float corre = vivo * smoothstep(.5, 1., r(vec2(u * l * 1.4 - uT * 7., 2.)));
            float punta = vivo * exp(-dot(vP - b, vP - b) * 2.4);
            c += k * (mix(uCalor, vec3(1., .93, .7), .55) * filo * mix(.55, 1.5 + corre, vivo) + uCalor * halo * mix(.0, .62, vivo) + uCalor * punta * .2); }
          // la mecha de la racha: hilo encendido sobre el marco que se va consumiendo, con la brasa en la punta
          if (uMecha.y > .01) {
            float R = uN * .5 + .53, L = 8. * R, q = uMecha.x; vec2 a = abs(vP); float m = abs(max(a.x, a.y) - R);
            float s = a.y >= a.x ? (vP.y < 0. ? (vP.x + R) / L : (R - vP.x) / L + .5) : (vP.x > 0. ? (vP.y + R) / L + .25 : (R - vP.y) / L + .75);
            float w = fract(q) * 4., k = floor(w), f = (w - k) * 2. * R - R;
            vec2 b = k < .5 ? vec2(f, -R) : k < 1.5 ? vec2(R, f) : k < 2.5 ? vec2(-f, R) : vec2(-R, -f);
            float d = length(vP - b), chispa = r(vP * 9. + vec2(uT * 9., -uT * 7.));
            c += uMecha.y * (step(s, q) * (mix(uCalor, vec3(1., .95, .75), .5) * exp(-m * m * 700.) * 1.5 + uCalor * exp(-m * 7.) * .55)
              + vec3(1., .95, .8) * exp(-d * d * 60.) * 2.2 + uCalor * exp(-d * 3.4) * (.7 + 1.1 * chispa)); }
          gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)), 0., 1.)); }`,
    }));
    energia.position.y = ALTO + 0.34; energia.renderOrder = 5; energia.layers.enable(LUZ); joya.brillos.layers.enable(LUZ);

    const N = n * n, b = (m) => new InstancedBufferAttribute(new Float32Array(N * m), m);
    vida = b(4); sitios = b(2); celdas = b(2);
    const gC = new RoundedBoxGeometry(L, ALTO, L, 4, 0.11), gA = new PlaneGeometry(L - 0.12, L - 0.12).rotateX(-Math.PI / 2).translate(0, ALTO / 2 + 0.003, 0), gB = new PlaneGeometry(L + 0.075, L + 0.075).rotateX(Math.PI / 2).translate(0, -ALTO / 2 - 0.003, 0);
    for (const q of [gC, gA, gB]) { q.setAttribute("aVida", vida); q.setAttribute("aSitio", sitios); q.setAttribute("aCelda", celdas); }
    cuerpos = new InstancedMesh(gC, materialFicha(0, U, { color: "#f0d9a8", roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25 }), N);
    caras = new InstancedMesh(gA, materialFicha(1, U, { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.24, envMapIntensity: 0.6, normalMap: mapas.nor, normalScale: new Vector2(1.5, 1.5), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), N);
    reversos = new InstancedMesh(gB, materialFicha(2, U, { roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), N);
    for (const m of [cuerpos, caras, reversos]) { m.frustumCulled = false; m.receiveShadow = true; g.add(m); }
    cuerpos.castShadow = true;
    pilares = crearPilares(n, U); luces = crearHaces(24, U.uCalor); haces.length = 0; relieve = null; orbita = -1;
    g.add(aro, joya.brillos, base, energia, pilares.malla, luces.malla);
    escena.add(g);
    fichas = Array.from({ length: N }, (_, i) => ({ f: Math.floor(i / n), c: i % n, y: { x: 0, v: 0 }, col: { x: 0, v: 0 }, haz: 0, rx: { x: 0, v: 0 }, rz: { x: 0, v: 0 }, metaY: 0, mrx: 0, mrz: 0, esm: 0, calor: 0, fallo: 0, pista: 0, hecha: false, viva: false, mala: 0, guia: -1, salto: null, vuelta: null }));
    const s = n / 2 + 1.5;
    Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 });
    sol.shadow.camera.updateProjectionMatrix();
    sol.shadow.mapSize.set(1024, 1024);
    sol.position.set(-n * 0.42, n * 1.05, -n * 0.55);
    if (medida) medir(medida);
  }

  /** px: lado visible del marco en píxeles de pantalla · aire: lo que sobresale el lienzo · vista: trozo del paisaje que queda detrás */
  function medir(m) {
    medida = m;
    // `amplio`: al empezar y al acabar las fichas vuelan fuera del marco y el lienzo crece para no cortarlas
    const aire = Math.max(m.aire, amplio === "todo" ? m.lejos || 0 : amplio ? m.px * 0.3 : 0), total = m.px + 2 * aire;
    const dpr = Math.min(motor.ligero ? 1.75 : 2, window.devicePixelRatio || 1, calidad < 1 ? 1 : 9, amplio ? (motor.ligero ? 1300 : 2100) / total : 9), W = Math.round(total * dpr);
    if (canvas.width !== W) { canvas.width = W; canvas.height = W; canvas.style.width = canvas.style.height = `${total}px`; }
    if (!n) return;
    // la cara de arriba de las fichas coincide al píxel con la rejilla de HTML que recibe el dedo
    const lado = n + 2 * MARCO;
    D = (lado * 1.18) / 2 / Math.tan(0.27) + ALTO;
    camara.fov = (Math.atan((lado * total) / m.px / 2 / (D - ALTO)) * 360) / Math.PI;
    camara.up.set(0, 0, -1); camara.position.set(0, D, 0); camara.lookAt(0, 0, 0); camara.near = D * 0.08; camara.far = D * 1.7;
    camara.updateProjectionMatrix(); camara.updateMatrixWorld();
    if (m.vista) U.uVista.value.set(...m.vista);
    vista.sucia = true;
    if (listo3d && !motor.perdido) motor.pintar(vista);
    motor.pedir();
  }

  const brilla = () => { if (calidad > 1) resplandor(vista, 1); };
  const ficha = ([f, c]) => fichas[f * n + c];
  const onda = (f0, c0, fuerza0, veloc = 11) => {
    if (quieto) return;
    for (const p of fichas) { const d = Math.hypot(p.f - f0, p.c - c0); if (d > 0.4) (p.ondas ??= []).push({ t: t + d / veloc, v: fuerza0 / (1 + d * 0.55), dx: (p.c - c0) / d, dz: (p.f - f0) / d }); }
  };
  const poner = (i, a, b, k) => { caps[i].set(x(a[1]), z(a[0]), x(b[1]), z(b[0])); metaFuerza[i] = k; };

  if (import.meta.env.DEV) canvas.aRejilla = (p) => api.aRejilla(p); // para las pruebas: dónde se ve cada letra
  const api = {
    medir,
    /** Punto de la rejilla de HTML (en celdas) → celda del tablero inclinado que se ve ahí */
    aCelda([f, c]) {
      v1.set(0, D, 0).applyMatrix4(alReves); v2.set(x(c), ALTO, z(f)).applyMatrix4(alReves).sub(v1);
      const k = (ALTO - v1.y) / v2.y;
      return [v1.z + v2.z * k + (n - 1) / 2, v1.x + v2.x * k + (n - 1) / 2];
    },
    /** …y al revés: dónde se ve una celda, en celdas de la rejilla de HTML */
    aRejilla([f, c]) { v1.set(x(c), ALTO, z(f)).applyMatrix4(reposo); const k = (D - ALTO) / (D - v1.y); return [v1.z * k + (n - 1) / 2, v1.x * k + (n - 1) / 2]; },
    /** Racha: enciende la mecha entera; null la apaga */
    mecha(on) { if (on) { uMecha.value.set(1, 1); } else uMecha.value.x = -1; mover(); },
    foco(p) { fichas.forEach((q) => (q.foco = !!p && q.f === p[0] && q.c === p[1])); mover(); },
    /** Tablero nuevo; con `entrada` las fichas caen en su sitio en diagonal */
    rejilla(letras, hechas = [], entrada = true, cuantas = 8) {
      if (!lista) { pendiente = () => api.rejilla(letras, hechas, entrada, cuantas); return; }
      total = cuantas;
      montar(letras.length);
      abierto = false; plano = 0; uMecha.value.set(0, 0); ido = -1; pose = entrada && !quieto ? 0 : 1; amplio = pose < 1 ? "entrada" : null; canvas.style.visibility = ""; medir(medida);
      base.material.uniforms.uAbre.value = 0;
      metaFuerza.fill(0); fuerza.fill(0);
      letras.forEach((fila, f) => fila.forEach((l, c) => {
        const i = f * n + c, k = Math.max(0, LETRAS.indexOf(l)), p = fichas[i];
        celdas.setXY(i, k % NA, NA - 1 - Math.floor(k / NA)); sitios.setXY(i, c + 0.5, f + 0.5);
        if (entrada && !quieto) { p.y.x = 11 + (f + c) * 0.2; p.col.x = -HONDO - 0.15; p.espera = t + 0.3 + (f + c) * 0.045 + ((i * 37) % 11) * 0.012; p.rx.x = (((i * 53) % 13) / 13 - 0.5) * 5; p.rz.x = (((i * 29) % 17) / 17 - 0.5) * 5; }
      }));
      for (const c of hechas) { for (const q of c) { ficha(q).hecha = true; ficha(q).esm = 1; } }
      celdas.needsUpdate = sitios.needsUpdate = true; // medir() ya pudo pintar (y subir) las fichas sin letra
      joya.fijar(hechas.length);
      hechas.forEach((c, i) => poner(1 + (i % 8), c[0], c.at(-1), 0.5));
      mover();
      if (!listo3d) {
        // los sombreadores se compilan aparte para no parar la pantalla
        motor.poner(vista);
        const lista3 = () => { if (muerta) return; listo3d = true; vista.paso = paso; for (const p of fichas) if (p.espera) p.espera += t; vista.pintada = () => { brilla(); vista.pintada = brilla; alListo?.(); }; vista.sucia = true; mover(); };
        motor.renderer.compileAsync(escena, camara).then(lista3, lista3);
      }
    },
    color(a) { U.uCalor.value.set(a); dedo.color.set(a); mover(); },
    /** Luz sobre la celda (con decimales); null la apaga. `fuerte`: con el dedo puesto */
    toque(p, fuerte) {
      if (!n) return;
      if (!p) { luz.mi = 0; ladeo.mx = ladeo.mz = 0; } else {
        luz.mx = x(p[1]); luz.mz = z(p[0]); luz.mi = fuerte ? 9 : 5;
        if (luz.i.x < 0.2) { luz.x.x = luz.mx; luz.z.x = luz.mz; }
        ladeo.mx = (luz.mz / n) * 0.05; ladeo.mz = (-luz.mx / n) * 0.07;
      }
      luz.fuerte = !!p && fuerte;
      mover();
    },
    /** Fichas del trazo vivo y punta (f, c con decimales) */
    trazo(sel, punta) {
      if (!n) return;
      const v = new Set(sel.map(([f, c]) => f * n + c));
      if (sel.length) { asoma.m = 0; asoma.prisa = true; }
      if (sel.length) for (const p of fichas) if (p.salto) { p.salto.prisa = true; joya.prisa(); } // el alumno sigue: la palabra anterior se recoge deprisa
      fichas.forEach((p, i) => { const s = v.has(i); if (s && !p.viva && !quieto) p.y.v += 3.2; p.viva = s; });
      if (sel.length) poner(0, sel[0], punta || sel.at(-1), 1); else metaFuerza[0] = 0;
      mover();
    },
    pulsa(f, c) { onda(f, c, -1.1); mover(); },
    pista(sel) { fichas.forEach((p) => (p.guia = -1)); sel.forEach((q, i) => (ficha(q).guia = i)); mover(); },
    fallo(sel) { for (const q of sel) { ficha(q).mala = 1; ficha(q).y.v -= 2.5; } temblor = 1; mover(); },
    /** La palabra salta hacia la cámara, da una vuelta y cae esmaltada; la onda recorre el tablero */
    hallada(sel, indice, combo = 1, orden = 0) {
      const m0 = sel[Math.floor(sel.length / 2)];
      metaFuerza[0] = 0; fuerza[0] = 0;
      poner(1 + (indice % 8), sel[0], sel.at(-1), 0.5); fuerza[1 + (indice % 8)] = quieto ? 0.5 : 2.4;
      sel.forEach((q, i) => { const p = ficha(q); p.viva = false; p.guia = -1; p.hecha = true; 
        if (quieto) return;
        const e = Math.min(1.75, (n * 0.98) / sel.length);
        p.salto = { q: -i * 0.055, x: (i - (sel.length - 1) / 2) * e, z: -n * 0.31, y: 3, e, de: p.lugar ? [...p.lugar] : null, i };
      });
      if (!quieto) {
        const cx = x(m0[1]), cz = z(m0[0]); asoma.m = 1; asoma.hasta = t + SUBE + 0.75; asoma.lado = cx / n;
        sel.forEach((q, i) => { const p = ficha(q); p.haz = t + i * 0.04; haces.push({ x: x(p.c), z: z(p.f), t: -i * 0.045, d: Math.hypot(x(p.c) - cx, z(p.f) - cz) }); });
        while (haces.length > 24) haces.shift();
      }
      joya.encender(orden, [0, 3.6, -n * 0.31], SUBE + 0.55);
      const m = sel[Math.floor(sel.length / 2)];
      if (!quieto) { ladeo.x.v += (z(m[0]) / n) * 1.5 - 0.5; ladeo.z.v -= (x(m[1]) / n) * 1.5; destello.i = 30 + Math.min(combo, 8) * 6; golpe.position.set(x(m[1]), 2.6, z(m[0])); onda(...m, 4.6 + Math.min(combo, 6) * 0.45); }
      mover();
    },
    /** Una palabra ya hallada se saluda desde la lista */
    saluda(sel) { if (!quieto) sel.forEach((q, i) => (ficha(q).ondas ??= []).push({ t: t + i * 0.05, v: 4.4, dx: 0, dz: 0 })); mover(); },
    /** Todas se dan la vuelta desde la última palabra: aparece el paisaje. Devuelve los segundos que tarda */
    abrir(desde) {
      abierto = true; joya.todas(); metaFuerza.fill(0); luz.mi = 0; ladeo.mx = ladeo.mz = 0; if (!quieto) { amplio = "todo"; medir(medida); }
      let fin = 0;
      for (const p of fichas) { const d = Math.hypot(p.f - desde[0], p.c - desde[1]); p.guia = -1; p.vuelta = { t: quieto ? t - 9 : t + d * 0.085, ini: false }; fin = Math.max(fin, d * 0.085 + 0.75); }
      if (!quieto) { destello.i = 160; golpe.position.set(x(desde[1]), 3.4, z(desde[0])); }
      mover();
      if (quieto || !foto) return quieto ? 0 : fin;
      // cuando están todas vueltas, el paisaje se levanta en relieve y la cámara lo rodea
      relieve = crearRelieve(n, U, foto, ALTO, D); montado.add(relieve.malla); finVuelta = t + fin;
      motor.renderer.compileAsync(escena, camara).catch(() => {});
      return fin + ORBITA;
    },
    /** Se atraviesa el marco: las fichas salen en remolino hacia la cámara y queda el paisaje de la página */
    atravesar() { if (quieto) { canvas.style.visibility = "hidden"; return; } ido = 0; for (const p of fichas) p.y.v = 0; base.visible = energia.visible = joya.brillos.visible = joya.sombra.visible = joya.pared.visible = false; mover(); },
    destruir() {
      muerta = true;
      motor.quitar(vista);
      Promise.resolve(lista3dPromesa).finally(() => { limpiar(escena); for (const k in mapas || {}) if (mapas === misMapas) mapas[k].dispose(); if (mapas === misMapas) mapas = null; U.uPaisaje.value?.dispose(); joya?.soltar(); soltarMotor(); });
    },
    get datos() { return vista.datos; },
  };

  function paso(dt) {
    t += dt; U.uT.value = t;
    if (motor.toque && performance.now() - motor.toque < 3500) { lentos = dt > 0.045 ? lentos + 1 : Math.max(0, lentos - 2); if (lentos > 24 && calidad > 0) { calidad--; lentos = 0; if (!calidad) { sol.castShadow = false; queueMicrotask(() => !muerta && medir(medida)); } } }
    let vivo = false;
    const m = (s, meta, k, c) => { if (quieto) { const q = s.x !== meta; s.x = meta; s.v = 0; return q; } return muelle(s, meta, dt, k, c); };
    vivo = m(luz.x, luz.mx, 420, 34) || vivo; vivo = m(luz.z, luz.mz, 420, 34) || vivo; vivo = m(luz.i, luz.mi, 90, 18) || vivo;
    vivo = m(ladeo.x, ladeo.mx, 60, 11) || vivo; vivo = m(ladeo.z, ladeo.mz, 60, 11) || vivo;
    dedo.intensity = Math.max(0, luz.i.x) * (quieto ? 1 : 1 + 0.06 * Math.sin(t * 17)); dedo.position.set(luz.x.x, ALTO + 1.05, luz.z.x);
    if (destello.i > 0.05) { destello.i *= Math.exp(-dt * 4.2); vivo = true; } else destello.i = 0;
    golpe.intensity = destello.i;
    for (let i = 0; i < CAPS; i++) {
      const d = metaFuerza[i] - fuerza[i];
      if (Math.abs(d) > 0.003) { fuerza[i] = quieto ? metaFuerza[i] : fuerza[i] + d * Math.min(1, dt * (d > 0 ? 22 : i ? 3 : 12)); vivo = true; } else fuerza[i] = metaFuerza[i];
    }
    if (metaFuerza[0] > 0 && !quieto) vivo = true; // la energía corre mientras hay trazo
    vivo = joya.paso(dt, t) || vivo;
    if (uMecha.value.y > 0) { if (uMecha.value.x > 0 && !abierto) uMecha.value.x = Math.max(0, uMecha.value.x - dt / 10); if (uMecha.value.x <= 0 || abierto) uMecha.value.y = Math.max(0, uMecha.value.y - dt * 3); vivo = true; }
    if (!quieto && !abierto) { vivo = true; escena.environmentRotation.y = 0.7 + Math.sin(t * 0.32) * 0.75; } // los reflejos se pasean por el oro
    if (asoma.m && t > asoma.hasta) asoma.m = 0;
    vivo = m(asoma, asoma.m, asoma.prisa ? 130 : 34, asoma.prisa ? 23 : 10.5) || vivo; if (asoma.m) asoma.prisa = false;
    if (relieve && orbita < 0 && t >= finVuelta) { orbita = 0; relieve.malla.visible = true; cuerpos.visible = caras.visible = reversos.visible = base.visible = pilares.malla.visible = false; joya.todas(); }
    if (orbita >= 0) { orbita += dt; relieve.uniforms.uSube.value = Math.min(1, orbita / 1.5); if (ido >= 0) relieve.uniforms.uIdo.value = ido + 0.0001; vivo = true; }
    for (let i = 0; i < 24; i++) { const h = haces[i]; if (!h) { luces.poner(i, 0, 0, 0, 0); continue; } h.t += dt; const q = Math.max(0, h.t); luces.poner(i, h.x, h.z, q > 0 ? Math.min(1, q * 9) * Math.exp(-q * 1.5) * 1.5 : 0, 7.5 * (1 - Math.exp(-q * 6))); }
    if (haces.length) { vivo = true; if (haces.at(-1).t > 3.2) haces.length = 0; } luces.listo();
    if (abierto && plano < 1) { plano = quieto ? 1 : Math.min(1, plano + dt / 0.9); vivo = true; }
    if (pose < 1) { pose = Math.min(1, pose + dt / 1.9); vivo = true; if (pose === 1) finEntrada = t + 0.5; }
    if (finEntrada) { vivo = true; if (t > finEntrada) { finEntrada = 0; if (amplio === "entrada") { amplio = null; queueMicrotask(() => !muerta && medir(medida)); } } }
    if (ido >= 0) { ido += dt; vivo = ido < 2; if (!vivo) canvas.style.visibility = "hidden"; const g = Math.min(1, ido / 1.35) ** 2; aro.position.y = g * D * 0.8; aro.rotation.y = g * 0.5; }
    if (temblor > 0) { temblor = Math.max(0, temblor - dt * 2.8); vivo = true; }
    const uA = base.material.uniforms.uAbre; if (abierto && uA.value < 1) { uA.value = quieto ? 1 : Math.min(1, uA.value + dt * 0.9); vivo = true; }
    base.position.y = -HONDO + (HONDO - 0.02) * suave(uA.value);
    fichas.forEach((p, i) => {
      if (p.espera) { if (t < p.espera) { vivo = true; } else p.espera = 0; }
      // a su paso, la luz aparta y hunde las fichas de alrededor; las del trazo se levantan
      let my = p.viva ? 0.5 : p.foco ? 0.3 : p.hecha ? 0.12 : 0, rx = 0, rz = 0;
      if (!quieto && !abierto && !p.viva) my += Math.sin(t * 1.15 + p.c * 0.62 + p.f * 0.48) * 0.11 + Math.sin(t * 0.8 - p.c * 0.35 + p.f * 0.7) * 0.09;
      if (luz.fuerte && !abierto) {
        const dx = x(p.c) - luz.x.x, dz = z(p.f) - luz.z.x, d2 = dx * dx + dz * dz, k = Math.exp(-d2 / 3.2);
        if (!p.viva) my -= 0.36 * k;
        if (k > 0.02) { const s = p.viva ? 0.1 : 0.2; rx = dz * k * s; rz = -dx * k * s; }
      }
      if (p.guia >= 0 && !quieto) { const s = Math.sin(t * 4.4 - p.guia * 0.55); my += 0.2 * Math.max(0, s); vivo = true; }
      if (p.ondas) { p.ondas = p.ondas.filter((o) => { if (t < o.t) return true; p.y.v += o.v; p.rx.v += o.dz * o.v * 0.9; p.rz.v -= o.dx * o.v * 0.9; return false; }); if (p.ondas.length) vivo = true; else p.ondas = null; }
      let ay = 0, arx = 0, arz = 0, ary = 0, gx = 0, ox = 0, oz = 0, esc = 1;
      if (p.salto) {
        // sube girando, se coloca en fila sobre el tablero con las demás, se deja leer y cae de golpe en su hueco
        const s = p.salto; s.q += dt * (s.prisa ? 2.8 : 1); vivo = true;
        const q = s.q, baja = SUBE + LEE + s.i * 0.05;
        if (q >= baja + BAJA) { p.salto = p.lugar = null; p.y.x = 0; p.y.v = -3.4; onda(p.f, p.c, 0.42, 14); } else if (q > 0) {
          const v = Math.max(0, (q - baja) / BAJA), u = q < SUBE ? pasa(q / SUBE) : 1 - v ** 2.2, dx = s.x - x(p.c), dz = s.z - z(p.f);
          ox = dx * u; oz = dz * u; ay = s.y * u + Math.sin(Math.PI * Math.min(1, q / SUBE)) * 2.4; esc = 1 + (s.e - 1) * u;
          if (s.de && q < SUBE) { const w = (1 - q / SUBE) ** 2; ox += s.de[0] * w; ay += s.de[1] * w; oz += s.de[2] * w; }
          arx = -suave(Math.min(1, q / (SUBE * 1.15))) * Math.PI * 2 - v * Math.PI * 2;
          if (!v) { const w = q - s.i * 0.02; ary = Math.sin(w * 5 + s.i) * 0.05 * u; arz = Math.sin(w * 3.6 + s.i * 0.7) * 0.16 * u; oz += Math.sin(w * 5 - s.i * 0.8) * 0.09 * u; }
          oz += asoma.x * n * 0.17 * u; // la cámara se asoma: la palabra baja para no tapar la cabecera
          p.lugar = [ox, ay, oz];
        }
      }
      if (ido >= 0) {
        const r0 = Math.hypot(x(p.c), z(p.f)), g = Math.max(0, ido - (n * 0.7 - r0) * 0.05) / 1.05, k = g * g, a0 = Math.atan2(z(p.f), x(p.c)) + k * 1.9, r1 = r0 * (1 + k * 1.3) + k * 1.5;
        ox = Math.cos(a0) * r1 - x(p.c); oz = Math.sin(a0) * r1 - z(p.f); ay = k * D * 1.05; gx = Math.PI + k * (3 + (i % 5)); arz = k * (((i * 7) % 9) - 4); if (g > 1.25) esc = 0.0001;
      }
      if (p.vuelta && ido < 0) {
        const s = Math.min(1, Math.max(0, (t - p.vuelta.t) / 0.75));
        if (s < 1) vivo = true;
        const g = s < 0.5 ? 4 * s ** 3 : 1 - (-2 * s + 2) ** 3 / 2;
        gx = g * Math.PI; ay += Math.sin(Math.PI * s) * 1.15;
      }
      if (!p.espera) vivo = m(p.y, my, p.viva ? 260 : 170, p.viva ? 17 : 12.5) || vivo;
      vivo = m(p.rx, p.espera ? p.rx.x : rx, 150, 12) || vivo; vivo = m(p.rz, p.espera ? p.rz.x : rz, 150, 12) || vivo;
      if (p.y.x < -0.95) { p.y.x = -0.95; p.y.v *= -0.3; }
      const lerp = (a, b, k) => { const d = b - a; if (Math.abs(d) < 0.004) return b; vivo = true; return quieto ? b : a + d * Math.min(1, dt * k); };
      const enAire = p.salto && p.salto.q < 0.22;
      p.esm = lerp(p.esm, p.hecha && !enAire ? 1 : 0, 14); p.calor = lerp(p.calor, p.viva || (p.salto && enAire) ? 1 : 0, p.viva ? 30 : 9);
      if (p.mala > 0) { p.mala = Math.max(0, p.mala - dt * (quieto ? 1.6 : 2.1)); vivo = true; }
      const tb = p.mala > 0 && !quieto ? Math.sin(t * 62 + p.c) * 0.075 * p.mala : 0;
      o3.position.set(x(p.c) + tb + ox, ALTO / 2 + p.y.x + ay, z(p.f) + oz); o3.rotation.set(p.rx.x + arx + gx + (p.lugar ? INCLINA * 0.8 * (esc - 1) / Math.max(0.01, p.salto.e - 1) : 0), ary, p.rz.x + arz);
      o3.scale.setScalar(esc); o3.updateMatrix();
      cuerpos.setMatrixAt(i, o3.matrix); caras.setMatrixAt(i, o3.matrix); reversos.setMatrixAt(i, o3.matrix);
      // el pilar sostiene la ficha; si vuela, se hunde y deja ver el pozo
      vivo = m(p.col, abierto || p.espera || (p.salto && p.salto.q > 0 && p.salto.q < SUBE + LEE - 0.25) ? -HONDO - 0.15 : Math.min(p.y.x, 0.9), p.espera ? 20 : 120, 15) || vivo;
      o3.position.set(x(p.c), Math.min(p.col.x, p.y.x + ay + 0.02), z(p.f)); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.updateMatrix(); pilares.malla.setMatrixAt(i, o3.matrix); pilares.dato.setX(i, Math.max(p.calor, p.salto ? 0.8 : 0));
      vida.setXYZW(i, p.esm, p.calor, Math.min(1, p.mala * 1.6), p.guia >= 0 ? (quieto ? 1 : 0.55 + 0.45 * Math.sin(t * 4.4 - p.guia * 0.55)) : p.foco ? 1 : 0);
    });
    if (vivo || vista.sucia) { cuerpos.instanceMatrix.needsUpdate = caras.instanceMatrix.needsUpdate = reversos.instanceMatrix.needsUpdate = vida.needsUpdate = pilares.malla.instanceMatrix.needsUpdate = pilares.dato.needsUpdate = true; }
    // entrada: la cámara llega de frente a la mesa y sube hasta verla desde arriba
    const e = 1 - suave(pose);
    const a = 1 - suave(plano);
    montado.rotation.set(ladeo.x.x - INCLINA * a - e * 0.78, e * 0.55, ladeo.z.x + e * 0.12); montado.position.set(0, -e * n * 0.35, CORRE * a);
    montado.position.x = temblor > 0 && !quieto ? Math.sin(t * 48) * 0.07 * temblor : 0;
    if (asoma.x > 0.001) { montado.rotation.x -= asoma.x * 0.3; montado.rotation.y -= asoma.x * (asoma.lado || 0) * 0.5; montado.position.z -= asoma.x * n * 0.02; montado.position.y -= asoma.x * n * 0.12; }
    if (orbita >= 0) {
      // sube de golpe a vista de pájaro y da media vuelta alrededor; al estallar vuelve de frente
      const o = suave(Math.min(1, orbita / 1.1)) * (ido < 0 ? 1 : 1 - suave(Math.min(1, ido / 1.2)));
      montado.rotation.x -= o * 0.86; montado.rotation.y += o * (0.62 - orbita * 0.36); montado.position.y -= o * n * 0.62; montado.position.z += o * n * 0.1;
    }
    return vivo;
  }

  let misMapas = null;
  const lista3dPromesa = (async () => {
    const { dat, nor, S } = await prepararLetras();
    if (muerta) return;
    misMapas = mapas = { dat: textura(dat, S, S, { aniso: 8 }), nor: textura(nor, S, S, { aniso: 8 }) };
    U.uLetras.value = mapas.dat;
    lista = true;
    pendiente?.();
  })();
  lista3dPromesa.catch((e) => { if (!muerta) alFallar?.(e); });
  // El paisaje llega cuando llega (en China tarda): mientras, el color del nivel
  if (imagen) cargar(imagen).then((im) => {
    if (muerta) return;
    const tx = new Texture(im); tx.colorSpace = SRGBColorSpace; tx.generateMipmaps = false; tx.minFilter = 1006; tx.needsUpdate = true;
    foto = im; U.uPaisaje.value = tx; U.uHay.value = 1; vista.sucia = true; motor.pedir();
  }).catch(() => {});
  return api;
}
