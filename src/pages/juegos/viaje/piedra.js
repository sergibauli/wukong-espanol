// v45 · Viaje del Rey Mono: la piedra de la torre, en columnas altas de caliza como los pilares de Zhangjiajie del fondo (islas.webp): una
// sola roca. `piedra.webp` (R: tono con sus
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
const GLSL = /* glsl */ `uniform sampler2D piedra, ambar, jade, ascua, amatista; varying vec3 vRo; varying vec2 vPi; varying float vW; uniform float brisa;
vec2 azR(vec2 c){ vec3 a = fract(c.xyx * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
`;
/** Material: los cristales pintados por el dueño (`cristal-*.webp`, en bucle) sobre el relieve 3D.
 *  La pintura ya trae su luz: la escena solo la matiza. Encima se mueven la lava, la luz de dentro de los cristales, los destellos y una ola que sube. */
export function materialPiedra(brisa, piedra, cristales) {
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.3, envMapIntensity: 0.9, toneMapped: false });
  m.onBeforeCompile = (s) => {
    s.uniforms.brisa = brisa; s.uniforms.piedra = { value: piedra }; ["ambar", "jade", "ascua", "amatista"].forEach((n, i) => { s.uniforms[n] = { value: cristales[i] }; });
    s.vertexShader = `attribute float aW; varying vec3 vRo; varying vec2 vPi; varying float vW;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vRo = position; vPi = uv; vW = aW;")}`;
    s.fragmentShader = GLSL + GLSL_LAVA + "\n" + s.fragmentShader
      .replace("#include <map_fragment>", `
      vec2 pR = vPi; vec2 uC = vec2(pR.x * 1.75, vRo.y * .215);
      // Cada mundo, su cristal (texturas del dueño): ámbar, jade, lava y amatista. Cambia junto a la puerta de cada mundo y, de vuelta a vuelta, lo separa el sendero
      vec3 am = texture2D(ambar, uC).rgb, ja = texture2D(jade, uC + .3).rgb, as = texture2D(ascua, uC * vec2(.571428, .62)).rgb, mt = texture2D(amatista, uC + .6).rgb;
      vec3 pasa = smoothstep(-.35, .35, vec3(vW + (ja.g - am.g) * 1.6) - vec3(13.7, 29.7, 43.7)), pinta = mix(mix(mix(am, ja * 1.08, pasa.x), as * 1.35, pasa.y), mt, pasa.z);
      pinta *= .80 + .42 * vn(pR * vec2(3., 5.));
      vec4 B = texture2D(piedra, pR * 3. + vec2(.37, .61)), Cc = texture2D(piedra, pR * vec2(9., 8.) + .2); float cerca = 1. - smoothstep(.002, .009, fwidth(pR.y));
      vec2 cara = ((B.gb - .5) * .55 + (Cc.gb - .5) * .3) * cerca; pinta *= 1. + ((B.r - .52) * .28 + (Cc.r - .52) * .22) * cerca;
      diffuseColor.rgb = vec3(.5);`)
      .replace("#include <color_fragment>", "")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 fu = normalize(vec3(vRo.x, 0., vRo.z)), ta = vec3(-fu.z, 0., fu.x); normal = normalize(normal + (viewMatrix * vec4(ta * cara.x + vec3(0., cara.y, 0.), 0.)).xyz); }`)
      .replace("#include <opaque_fragment>", `
      vec3 luzR = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * 2., brR = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
      float lu = dot(pinta, vec3(.3, .59, .11)), bo = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
      vec3 o = pinta * (.52 + .5 * min(luzR, vec3(1.7))) * mix(1., vColor.g, .45);
      // Luz de dentro: manchas que derivan despacio y encienden lo claro del cristal
      float den = vn(pR * vec2(9., 7.) + vec2(brisa * .10, -brisa * .16)) * .6 + vn(pR * vec2(23., 17.) - brisa * .13) * .4; o += pinta * smoothstep(.16, .7, lu) * smoothstep(.42, .85, den) * .55;
      // Lava: lo anaranjado de las grietas late y corre
      float ro = clamp((pinta.r - pinta.b) * 1.5, 0., 1.), an = smoothstep(.10, .34, pinta.g / max(pinta.r, .01)) * smoothstep(.45, .85, pinta.r) * ro * smoothstep(5.2, 6.4, vRo.y + pR.x * .1), cor = vn(pR * vec2(60., 34.) + vec2(0., brisa * 1.1)) * .6 + vn(pR * vec2(130., 80.) + vec2(brisa * .3, brisa * 2.)) * .4;
      o += vec3(1., .34, .06) * an * (.15 + 1.5 * smoothstep(.35, .8, cor)) * (.85 + .25 * sin(brisa * 1.6 + vRo.y));
      // Ola de luz que sube por la torre y enciende el oro
      float ola = fract(brisa * .085) * 17. - 2.5, d = vRo.y - ola + sin(pR.x * 6.283) * .5; o += pinta * exp(-d * d * 2.2) * .55 + vec3(1., .8, .4) * exp(-d * d * 9.) * smoothstep(.35, .8, lu) * .22;
      // Destellos sueltos
      vec2 ce = pR * vec2(76., 38.), ic = floor(ce), az = azR(ic), fc = fract(ce) - .5 - (az - .5) * .6; float de = pow(max(0., sin(brisa * (.7 + az.x) + az.y * 40.)), 24.) * step(.72, az.x); o += vec3(1., .96, .86) * de * (exp(-dot(fc, fc) * 160.) + exp(-abs(fc.x) * 40. - abs(fc.y) * 9.) * .6 + exp(-abs(fc.y) * 40. - abs(fc.x) * 9.) * .6) * 1.3;
      outgoingLight = o + brR * .55 + mix(vec3(.6, .8, 1.), pinta, .5) * bo * .35;
      #include <opaque_fragment>`);
  };
  return m;
}
