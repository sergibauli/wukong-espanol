// v42 · Viaje del Rey Mono: la piedra de la torre, tallada en grandes caras planas, como jade o cuarzo cortado. Sin imágenes: el relieve
// de la malla sale de `relieve` y las caras, de la normal que calcula el sombreador. El color lo pone el mundo de cada tramo.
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
  const q = bloques(vueltas * 13 + y * 0.12, y * 0.42, 13, 24) * 0.62 + bloques(vueltas * 34, y * 0.95 + 9, 34, 26) * 0.34 + 0.04;
  return q > 0.5 ? 0.5 + (q - 0.5) * 0.25 : Math.max(-0.35, 0.5 - (0.5 - q) * 1.9);
}
export const uvPiedra = (vueltas, y) => [vueltas * 4, y * 0.27];

export const GLSL_LAVA = `
float az2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1., 0.)), f.x), mix(az2(i + vec2(0., 1.)), az2(i + 1.), f.x), f.y); }
vec3 lava(float k){ return mix(mix(vec3(.16, .008, .0), vec3(.95, .13, .01), smoothstep(.12, .5, k)), vec3(1., .72, .26), smoothstep(.55, .98, k)); }`;
const GLSL = /* glsl */ `varying vec3 vRo; varying float vW; varying vec2 vPi; uniform float brisa;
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
export function materialPiedra(brisa) {
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.86, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    s.uniforms.brisa = brisa;
    s.vertexShader = `attribute float aW; varying float vW; varying vec3 vRo; varying vec2 vPi;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vRo = position; vW = aW; vPi = uv;")}`;
    s.fragmentShader = GLSL + GLSL_LAVA + "\n" + s.fragmentShader
      .replace("#include <map_fragment>", `
      vec4 zM; zM.y = smoothstep(14.2, 15., vW) * (1. - smoothstep(29.2, 30., vW)); zM.z = smoothstep(29.2, 30., vW) * (1. - smoothstep(44.2, 45., vW)); zM.w = smoothstep(44.2, 45., vW); zM.x = max(0., 1. - zM.y - zM.z - zM.w);
      vec2 pR = vPi + vec2(vPi.y * .06, 0.); pR += vec2(sin(pR.y * 5. + pR.x * 3.14159), sin(pR.x * 6.28318)) * vec2(.035, .10);
      vec4 b1 = bloque(pR * vec2(7., 2.1), 28., 60.), b2 = bloque(pR * vec2(17., 5.5) + 3.7, 68., 45.); vec2 cara = (b1.xy * vec2(1.9, 1.5) + b2.xy * vec2(.75, .5)) * (1. - zM.x * .45);
      vec2 gP = pR * vec2(9.5, 3.7) * 7.; float g0 = vn(gP) * .6 + vn(gP * 2.7 + 5.) * .4, gx = vn(gP + vec2(.35, 0.)) * .6 + vn(gP * 2.7 + vec2(5.95, 5.)) * .4, gy = vn(gP + vec2(0., .35)) * .6 + vn(gP * 2.7 + vec2(5., 5.95)) * .4; cara += (vec2(gx, gy) - g0) * .16 * (1. - zM.w * .6); // grano fino de cincel, solo en la luz
      vec3 cR = zM.x * vec3(.60, .43, .28) + zM.y * vec3(.12, .40, .42) + zM.z * vec3(.23, .075, .07) + zM.w * vec3(.45, .36, .76);
      cR *= .92 + b1.z * .10 + b2.z * .06; cR *= 1. + .30 * smoothstep(-.1, .8, cara.y) - .18 * smoothstep(.1, -.7, cara.y); // las caras que miran al cielo, más claras
      if (zM.x > .01) { // Monte de las Flores: estratos de colores, como las montañas Danxia (丹霞)
        float e = vRo.y + sin(pR.x * 3.14159 + pR.y * 1.3) * .11 + sin(pR.x * 7.85398 - pR.y * 2.1 + 1.) * .06 + (b1.z - .5) * .42 + (b2.z - .5) * .12, lejos = fwidth(e), s1 = vn(vec2(e * 2.3, 4.5)), s2 = vn(vec2(e * 8.5, 9.5)), s3 = vn(vec2(e * 27., 2.5)), f2 = 1. - smoothstep(.03, .10, lejos), f3 = 1. - smoothstep(.008, .03, lejos), tramo = smoothstep(.34, .66, vn(vec2(pR.x * 11., vRo.y * 1.7))), surco = smoothstep(.62, .90, vn(vec2(pR.x * 21. + sin(vRo.y * 2.) * .5, vRo.y * .55))); // tramos sin vetas y surcos de lluvia: sin ellos parece madera
        vec3 k = mix(vec3(.66, .25, .14), vec3(.86, .50, .24), smoothstep(.28, .50, s1)); k = mix(k, vec3(.97, .78, .52), smoothstep(.56, .74, s1)); k = mix(k, vec3(.52, .20, .17), smoothstep(.62, .82, s2) * .55 * f2 * tramo); k = mix(k, vec3(1., .88, .66), smoothstep(.70, .86, 1. - s2) * .42 * f2 * tramo);
        k *= .95 + b1.z * .14 - surco * .24 + (b2.z - .5) * .10 + (s3 - .5) * .22 * f3 + (g0 - .5) * .16 * f3; cR = mix(cR, k * (1. + .22 * smoothstep(-.1, .8, cara.y) - .16 * smoothstep(.1, -.7, cara.y)), zM.x);
        cara.y += zM.x * ((vn(vec2(e * 8.5 + .3, 9.5)) - s2) * 1.5 * f2 + (vn(vec2(e * 27. + .4, 2.5)) - s3) * .9 * f3); }
      if (zM.y > .01) { vec2 q = pR * vec2(8., 3.); float h = vn(q + vn(q * .7 + 3.) * 2.2), v2 = vn(q * 2.6 + h * 1.5); // jade con vetas lechosas
        cR = mix(cR, vec3(.46, .86, .74), zM.y * (smoothstep(.055, .0, abs(h - .5)) * .42 + smoothstep(.03, .0, abs(v2 - .52)) * .16)); cR *= 1. + zM.y * (v2 - .5) * .22; }
      diffuseColor.rgb = cR * (1. + .13 * smoothstep(.07, .02, b1.w)); // canto gastado: la arista coge luz, nunca se dibuja en negro`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = mix(mix(roughnessFactor, .64, zM.y), .42, zM.w * .7);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 fu = normalize(vec3(vRo.x, 0., vRo.z)), ta = vec3(-fu.z, 0., fu.x); normal = normalize(normal + (viewMatrix * vec4(ta * cara.x + vec3(0., cara.y, 0.), 0.)).xyz); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float bo = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(.55, .75, 1.), vec3(.75, .6, 1.), zM.w) * bo * .55; // luz de borde: recorta la silueta
      if (vW > 28.) { // la lava y el oro corren por las juntas de los bloques grandes
        vec2 qR = pR * vec2(5., 2.1) + vec2(sin(pR.y * 23.), sin(pR.x * 31.)) * .06; vec4 b0 = bloque(qR, 20., 20.); float viva = smoothstep(.30, .50, b0.z), an = .02 + .035 * b2.z, lat = .75 + .25 * sin(brisa * 1.4 + vRo.y * 2.2 + b0.z * 9.);
        if (zM.z > .01) { vec2 q = vPi * vec2(38., 24.); float n = vn(q + vec2(vn(q * .6 + brisa * .12) * 1.6, brisa * .55)) * .62 + vn(q * 2.4 + vec2(-brisa * .16, brisa * 1.05)) * .38, ancho = .055 + .05 * n;
          totalEmissiveRadiance += zM.z * viva * (lava(clamp(n * .95 + .22 * lat, 0., 1.)) * smoothstep(ancho, ancho * .45, b0.w) * 1.7 + vec3(1., .16, .02) * exp(-b0.w * 12.) * .55 * lat); } // corriente con costra que baja, y la piedra de al lado caliente
        totalEmissiveRadiance += vec3(1., .72, .30) * smoothstep(an * .55, an * .1, b0.w) * viva * .55 * zM.w; }`);
  };
  return m;
}
