// v44 · Viaje del Rey Mono: la piedra de la torre, en columnas altas de caliza como los pilares de Zhangjiajie del fondo (islas.webp): una
// sola roca para los cuatro mundos, solo teñida. `piedra.webp` (R: tono con sus
// grietas, GB: normal, A: 128–255 de gris a ocre) da el detalle a dos escalas; el relieve de la malla sale de `relieve`. El color lo pone el mundo de cada tramo.
import { DoubleSide, MeshStandardMaterial } from "three";

const mod = (a, n) => ((a % n) + n) % n, az = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** Cada celda es un plano inclinado; `filo` alto: aristas vivas. Periódico en x. */
function bloques(x, y, per, filo) {
  const i = Math.floor(x), j = Math.floor(y); let s = 0, w = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const c = mod(i + a, per), d = j + b, u = i + a + 0.15 + 0.7 * az(c, d) - x, v = d + 0.15 + 0.7 * az(c + 71, d) - y, q = Math.exp(-filo * (u * u + v * v)) + 1e-9;
    w += q; s += q * (az(c + 13, d + 5) - (az(c + 29, d) - 0.5) * u * 0.9 - (az(c + 47, d) - 0.35) * v * 0.9);
  }
  return s / w;
}
/** Relieve (0–1; 0,5 = a ras): entra mucho y sale poco, para no comerse el sendero ni la cornisa. */
export function relieve(vueltas, y) {
  // Contrafuertes anchos, columnas y repisas: la torre se lee como un peñasco, no como un cilindro
  const q = bloques(vueltas * 11 + y * 0.06, y * 0.24, 11, 17) * 0.52 + bloques(vueltas * 27, y * 0.5 + 9, 27, 26) * 0.34 + bloques(vueltas * 64, y * 1.3 + 4, 64, 26) * 0.12 + 0.02;
  return q > 0.5 ? 0.5 + (q - 0.5) * 0.2 : Math.max(-0.1, 0.5 - (0.5 - q) * 1.7);
}
export const uvPiedra = (vueltas, y) => [vueltas * 4, y * 0.2105]; // piedra.webp: 9,5 × 4,75 unidades, en bucle

export const GLSL_LAVA = `
float az2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1., 0.)), f.x), mix(az2(i + vec2(0., 1.)), az2(i + 1.), f.x), f.y); }
vec3 lava(float k){ return mix(mix(vec3(.16, .008, .0), vec3(.95, .13, .01), smoothstep(.12, .5, k)), vec3(1., .72, .26), smoothstep(.55, .98, k)); }`;
const GLSL = /* glsl */ `uniform sampler2D piedra; varying vec3 vRo; varying float vW; varying vec2 vPi; uniform float brisa;
vec2 azR(vec2 c){ vec3 a = fract(c.xyx * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
// Inclinación de la cara (xy), tono del bloque (z) y distancia a la arista (w)
vec4 bloque(vec2 p, float per, float filo){
  vec2 i = floor(p), f = p - i, g = vec2(0.); float w = 1e-9, h = 0., a = 9., b = 9.;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 c = vec2(float(x), float(y)), k = i + c; k.x = mod(k.x, per); vec2 r = azR(k), s = azR(k + 57.), v = c + .1 + .8 * r - f; float d = dot(v, v), q = exp2(-filo * d);
    g += q * (s - .5); h += q * fract(r.x * 7. + s.y * 3.); w += q; if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return vec4(g / w, h / w, sqrt(b) - sqrt(a));
}
`;
/** Material: `aW` (casilla) decide el mundo: arenisca, jade mojado, basalto con lava y amatista con vetas de oro. */
export function materialPiedra(brisa, piedra) {
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.86, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    s.uniforms.brisa = brisa; s.uniforms.piedra = { value: piedra };
    s.vertexShader = `attribute float aW; varying float vW; varying vec3 vRo; varying vec2 vPi;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vRo = position; vW = aW; vPi = uv;")}`;
    s.fragmentShader = GLSL + GLSL_LAVA + "\n" + s.fragmentShader
      .replace("#include <map_fragment>", `
      vec2 pR = vPi; float roto = (vn(pR * vec2(11., 9.)) - .5) * 3.4 + (vn(pR * vec2(40., 30.)) - .5) * 1.2, W = vW + roto; // los mundos se funden por las grietas, sin cortes rectos
      vec4 zM; zM.y = smoothstep(13.2, 16.2, W) * (1. - smoothstep(28.2, 31.2, W)); zM.z = smoothstep(28.2, 31.2, W) * (1. - smoothstep(43.2, 46.2, W)); zM.w = smoothstep(43.2, 46.2, W); zM.x = max(0., 1. - zM.y - zM.z - zM.w);
      vec4 A = texture2D(piedra, pR), B = texture2D(piedra, pR * vec2(3., 3.) + vec2(.37, .61)), Cc = texture2D(piedra, pR * vec2(9., 8.) + .2); float cerca = 1. - smoothstep(.002, .009, fwidth(pR.y)), junto = 1. - smoothstep(.0006, .003, fwidth(pR.y));
      vec2 cara = ((A.gb - .5) * 1.7 + (B.gb - .5) * .85 * cerca + (Cc.gb - .5) * .5 * junto) * (1. + zM.z * .25);
      float tono = A.r * (1. + (B.r - .52) * .75 * cerca + (Cc.r - .52) * .5 * junto), ocre = clamp((A.a - .5) * 2., 0., 1.), mancha = vn(pR * vec2(7., 5.) + 11.);
      vec3 fria = zM.x * vec3(.66, .66, .66) + zM.y * vec3(.46, .62, .60) + zM.z * vec3(.30, .20, .20) + zM.w * vec3(.62, .58, .84), tibia = zM.x * vec3(1.02, .84, .60) + zM.y * vec3(.66, .74, .62) + zM.z * vec3(.52, .25, .19) + zM.w * vec3(.94, .82, .92);
      vec3 cR = mix(fria, tibia, ocre) * tono * (1.18 + (mancha - .5) * .25);
      float musgo = smoothstep(.46, .66, vn(pR * vec2(15., 9.)) * .5 + vn(pR * vec2(70., 50.)) * .24 + clamp(cara.y, -.3, .8) * .42 + (.55 - A.r) * .3) * (zM.x * .95 + zM.y * .85 + zM.w * .12); vec3 mu = mix(vec3(.10, .16, .05), vec3(.36, .46, .14), vn(pR * vec2(170., 130.)) * .6 + B.r * .5); cR = mix(cR, mu, musgo * .9); cara *= 1. - musgo * .45;
      cR *= mix(1., .72, zM.y * smoothstep(.52, .75, vn(vec2(pR.x * 34., pR.y * 1.6 - brisa * .012)))); // chorreones de agua en la cueva
      diffuseColor.rgb = cR;`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = mix(mix(roughnessFactor, .34 + .3 * mancha, zM.y * (1. - musgo)), .5, zM.w * .7);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 fu = normalize(vec3(vRo.x, 0., vRo.z)), ta = vec3(-fu.z, 0., fu.x); normal = normalize(normal + (viewMatrix * vec4(ta * cara.x + vec3(0., cara.y, 0.), 0.)).xyz); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float bo = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(.55, .75, 1.), vec3(.75, .6, 1.), zM.w) * bo * .55; // luz de borde: recorta la silueta
      if (vW > 28.) { // la lava y el oro corren por las juntas de los bloques grandes
        vec2 qR = pR * vec2(5., 2.1) + vec2(sin(pR.y * 23.), sin(pR.x * 31.)) * .06; vec4 b0 = bloque(qR, 20., 20.); float viva = smoothstep(.38, .62, b0.z), an = .02 + .03 * B.r, lat = .75 + .25 * sin(brisa * 1.4 + vRo.y * 2.2 + b0.z * 9.);
        if (zM.z > .01) { vec2 q = vPi * vec2(38., 24.); float n = vn(q + vec2(vn(q * .6 + brisa * .12) * 1.6, brisa * .55)) * .62 + vn(q * 2.4 + vec2(-brisa * .16, brisa * 1.05)) * .38, ancho = .035 + .04 * n;
          totalEmissiveRadiance += zM.z * viva * (lava(clamp(n * .95 + .22 * lat, 0., 1.)) * smoothstep(ancho, ancho * .45, b0.w) * 1.7 + vec3(1., .16, .02) * exp(-b0.w * 12.) * .55 * lat); } // corriente con costra que baja, y la piedra de al lado caliente
        totalEmissiveRadiance += vec3(1., .72, .30) * smoothstep(an * .55, an * .1, b0.w) * viva * .55 * zM.w; }`);
  };
  return m;
}
