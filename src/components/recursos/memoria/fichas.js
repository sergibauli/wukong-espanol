// v34 · Fichas de mahjong: hueso delante, bambú (o jade, si la palabra está dominada) detrás, unión en cola de milano y talla pintada.
import { CanvasTexture, Color, MeshStandardMaterial } from "three";
import { lienzo } from "../../tres/relieve.js";
import { partir } from "./palabras.js";

export const FW = 1, FH = 1.22, FD = 0.62; // ancho, alto y grueso de la ficha
const SERIF = '"Source Serif 4", Georgia, "Songti SC", "Noto Serif SC", serif', KAI = '"STKaiti", "KaiTi", "Kaiti SC", "Noto Serif SC", serif';
// Pintura de la talla, una por canal: tinta azul, bermellón y verde
const TINTA = "#f00", ROJO = "#0f0", VERDE = "#00f";
import { CAJA_ZH } from "./signos.js";

/** Material de ficha. Con `caras` lleva talla; sin ellas sirve para las murallas (una sola malla repetida). */
export function matFicha(grano, { caras } = {}) {
  const u = { uGrano: { value: grano }, uJade: { value: 0 }, uCara: { value: caras?.[0] || null }, uDorso: { value: caras?.[1] || null },
    uHueso: { value: new Color("#fcf1d6") }, uHueso2: { value: new Color("#e8cf98") }, uBambu: { value: new Color("#e0a647") }, uBambu2: { value: new Color("#a5641c") },
    uVerde: { value: new Color("#1f9d6a") }, uVerde2: { value: new Color("#0b5a3c") }, uTinta: { value: new Color("#122a55") }, uRojo: { value: new Color("#b30d1c") }, uHoja: { value: new Color("#0b5c36") } };
  const m = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, metalness: 0, envMapIntensity: 0.9 });
  m.userData.u = u;
  const talla = !!caras;
  m.customProgramCacheKey = () => `ficha-${talla}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      varying vec3 vF, vFn, vTx, vTy; varying float vJade; uniform float uJade;
      #ifdef USE_INSTANCING
      attribute float aJade;
      #endif`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      vF = position; vFn = normal; vTx = normalMatrix * vec3(1., 0., 0.); vTy = normalMatrix * vec3(0., 1., 0.); vJade = uJade;
      #ifdef USE_INSTANCING
      vJade = aJade;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vF, vFn, vTx, vTy; varying float vJade;
      uniform sampler2D uGrano, uCara, uDorso; uniform vec3 uHueso, uHueso2, uBambu, uBambu2, uVerde, uVerde2, uTinta, uRojo, uHoja;
      vec4 tallaEn(vec2 p, float lado, float niebla) { vec3 t = lado > 0. ? texture2D(uCara, p, niebla).rgb : texture2D(uDorso, p, niebla).rgb; return vec4(t, max(t.r, max(t.g, t.b))); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 an = abs(vFn);
      // la junta: recta en los costados, en cola de milano arriba y abajo
      float diente = abs(fract(vF.x * 3. + .5) - .5) * 2., cola = smoothstep(.36, .5, diente) - .5;
      float junta = ${(-FD * 0.13).toFixed(4)} + cola * .085 * smoothstep(.5, .8, an.y);
      float enHueso = smoothstep(-.004, .004, vF.z - junta), raya = 1. - smoothstep(.004, .014, abs(vF.z - junta));
      vec3 g1 = texture2D(uGrano, vF.xy * .33 + vF.z * .2).rgb, g2 = texture2D(uGrano, vec2(vF.x * 1.9 + vF.z * 2.3, vF.y * .11)).rgb, g3 = texture2D(uGrano, vec2(vF.x * 7. + vF.z * 6., vF.y * .23)).rgb;
      float veta = sin((vF.y * 1.4 + vF.x * .35 + g1.r * .7) * 46.) * .5 + .5;
      vec3 hueso = mix(uHueso, uHueso2, clamp((g1.g - .42) * 1.1 + veta * .075, 0., 1.));
      float canto = 1. - max(an.x, max(an.y, an.z));
      hueso = mix(hueso, uHueso2 * .86, smoothstep(.02, .3, canto) * .5);
      float nudo = exp(-pow((vF.y - .27 + (g1.r - .5) * .05) * 42., 2.)), fibra = smoothstep(.36, .7, g2.r * .6 + g3.g * .5);
      vec3 bambu = mix(uBambu, uBambu2, fibra * .5 + smoothstep(.56, .66, g3.b) * .16 + nudo * .55);
      vec3 jade = mix(uVerde2, uVerde, smoothstep(.3, .66, g1.r * .6 + g1.g * .4)) + vec3(.06, .11, .08) * smoothstep(.55, .72, g1.b);
      vec3 dorso = mix(bambu, jade, vJade);
      diffuseColor.rgb = mix(dorso, hueso, enHueso) * (1. - raya * .55);
      float pintura = 0.; vec2 hondo = vec2(0.);
      ${talla ? `if (an.z > .72) {
        float lado = sign(vFn.z); vec2 p = vec2(vF.x * lado, vF.y) / vec2(${FW.toFixed(2)}, ${FH.toFixed(2)}) + .5;
        vec4 t = tallaEn(p, lado, -.4); pintura = smoothstep(.3, .62, t.a);
        float e = .0062, b = 2.1;
        hondo = vec2(tallaEn(p + vec2(e, 0.), lado, b).a - tallaEn(p - vec2(e, 0.), lado, b).a, tallaEn(p + vec2(0., e), lado, b).a - tallaEn(p - vec2(0., e), lado, b).a) * vec2(lado, 1.);
        vec3 color = (t.r * uTinta + t.g * uRojo + t.b * uHoja) / max(.001, t.r + t.g + t.b);
        // el fondo de la talla queda en sombra por el lado de la luz
        float sombra = 1. - tallaEn(p + vec2(-.007, .008), lado, .6).a;
        diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .34 * tallaEn(p, lado, 2.6).a), color * (1. - .55 * sombra), pintura);
      }` : ""}`)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(normal + (hondo.x * vTx + hondo.y * vTy) * .95);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(mix(.36, .14, vJade), .27, enHueso) + (g1.b - .5) * .12, .5, pintura);")
      // el hueso y el jade dejan pasar algo de luz
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * mix(mix(.05, .16, vJade), .09, enHueso);");
  };
  return m;
}

export function texturaCara(W) {
  const c = lienzo(W, Math.round(W * FH)), t = new CanvasTexture(c);
  t.anisotropy = 8;
  return { x: c.getContext("2d"), W, H: c.height, t };
}
const limpiarCara = ({ x, W, H }) => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round"; };

// Reparte el texto en renglones con la letra más grande que quepa; una palabra muy larga se estrecha un poco antes de encoger
function encajar(x, trozos, union, ancho, alto, grande, familia, paso) {
  for (let t = grande; t > 8; t *= 0.95) {
    x.font = `700 ${t}px ${familia}`;
    const lineas = [];
    let l = "";
    for (const p of trozos) { const c = l ? l + union + p : p; if (l && (l.endsWith("-") || x.measureText(c).width > ancho)) { lineas.push(l); l = p; } else l = c; }
    lineas.push(l);
    const mas = Math.max(...lineas.map((q) => x.measureText(q).width));
    if (mas <= ancho * 1.2 && lineas.length * t * paso <= alto) return { t, lineas, estrecho: Math.min(1, ancho / mas) };
  }
  return { t: 8, lineas: [trozos.join(union)], estrecho: 0.8 };
}
function tallar(x, { t, lineas, estrecho }, cx, cy, paso, color, familia, trazo) {
  x.font = `700 ${t}px ${familia}`; x.fillStyle = x.strokeStyle = color; x.lineWidth = t * trazo;
  const y0 = cy - ((lineas.length - 1) * t * paso) / 2;
  lineas.forEach((l, i) => { x.save(); x.translate(cx, y0 + i * t * paso + t * 0.34); x.scale(estrecho, 1); x.fillText(l, 0, 0); x.strokeText(l, 0, 0); x.restore(); });
}

/** Cara de hueso: la palabra en español y, en rojo, el signo de su caja (como el 萬 de las fichas de números). */
export function pintarPalabra(cara, es, caja) {
  const { x, W, H, t } = cara;
  limpiarCara(cara);
  const conCaja = caja != null;
  tallar(x, encajar(x, partir(es, conCaja ? 13 : 10), " ", W * (conCaja ? 0.8 : 0.84), H * (conCaja ? 0.52 : 0.8), W * (conCaja ? 0.27 : 0.24), SERIF, 1.06), W / 2, H * (conCaja ? 0.4 : 0.5), 1.06, TINTA, SERIF, 0.022);
  if (conCaja) {
    const s = CAJA_ZH[caja];
    x.fillStyle = x.strokeStyle = ROJO; x.font = `700 ${W * [0.24, 0.19, 0.17][s.length - 1]}px ${KAI}`; x.lineWidth = W * 0.006;
    x.fillText(s, W / 2, H * 0.88); x.strokeText(s, W / 2, H * 0.88);
  }
  t.needsUpdate = true;
}
/** Dorso: el significado en chino y, debajo, la palabra pequeña. */
export function pintarSentido(cara, zh, es) {
  const { x, W, H, t } = cara;
  limpiarCara(cara);
  const texto = String(zh || "").trim(), trozos = /[一-鿿]/.test(texto) ? [...texto] : texto.split(/\s+/);
  tallar(x, encajar(x, trozos, /[一-鿿]/.test(texto) ? "" : " ", W * 0.8, H * 0.56, W * 0.42, KAI, 1.12), W / 2, H * 0.4, 1.12, ROJO, KAI, 0.03);
  tallar(x, encajar(x, String(es).trim().split(/\s+/), " ", W * 0.78, H * 0.17, W * 0.115, SERIF, 1.05), W / 2, H * 0.83, 1.05, TINTA, SERIF, 0.012);
  t.needsUpdate = true;
}
/** Ficha de honor: 中 roja, 發 verde. */
export function pintarHonor(cara, signo) {
  const { x, W, H, t } = cara;
  limpiarCara(cara);
  const c = signo === "中" ? ROJO : signo === "發" ? VERDE : TINTA;
  if (signo === "白") { x.strokeStyle = TINTA; x.lineWidth = W * 0.035; x.strokeRect(W * 0.17, H * 0.15, W * 0.66, H * 0.7); x.lineWidth = W * 0.014; x.strokeRect(W * 0.23, H * 0.2, W * 0.54, H * 0.6); }
  else { x.fillStyle = x.strokeStyle = c; x.font = `700 ${W * 0.74}px ${KAI}`; x.lineWidth = W * 0.03; const m = x.measureText(signo), y = H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; x.fillText(signo, W / 2, y); x.strokeText(signo, W / 2, y); }
  t.needsUpdate = true;
}
