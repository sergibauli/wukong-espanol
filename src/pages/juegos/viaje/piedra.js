// v41 · Viaje del Rey Mono: la piedra de la torre. Un mapa calculado una vez (bloques tallados con caras planas y grietas) que sirve
// a la vez para el relieve de la malla y para el sombreado; el color lo pone el mundo de cada tramo.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, DoubleSide, RepeatWrapping, RGBAFormat } from "three";

const W = 1024, H = 512, NX = 9, NY = 5; // bloques por baldosa
export const VUELTAS = 3, ALTO = 7; // baldosas por vuelta y altura de cada una
const az = (x, y, k) => { const n = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
const mod = (a, n) => ((a % n) + n) % n, suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Una capa de bloques: altura de la cara, distancia a la grieta, número al azar del bloque y carácter de la grieta (0 cerrada … 1 honda). */
function capa(u, v, nx, ny, k) {
  const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y); let d1 = 9, d2 = 9, ci = 0, cj = 0, di = 0, dj = 0, rx = 0, ry = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const p = mod(i + a, nx), q = mod(j + b, ny), dx = i + a + 0.14 + 0.72 * az(p, q, k) - x, dy = j + b + 0.1 + 0.8 * az(p, q, k + 1) - y, d = Math.max(Math.abs(dx) * 0.92 + Math.abs(dy) * 0.26, Math.abs(dy) * 0.98 + Math.abs(dx) * 0.2);
    if (d < d1) { d2 = d1; di = ci; dj = cj; d1 = d; ci = p; cj = q; rx = dx; ry = dy; } else if (d < d2) { d2 = d; di = p; dj = q; }
  }
  const r = az(ci, cj, k + 2);
  return [0.5 + 0.34 * r + rx * (az(ci, cj, k + 3) - 0.5) * 0.7 + ry * (0.12 + az(ci, cj, k + 4) * 0.34), d2 - d1, r, az(ci + di, cj + dj, k + 5) * (Math.abs(ci - di) + Math.abs(cj - dj) > 0 ? 1 : 0)];
}
let mapa = null;
function calcula() {
  if (mapa) return mapa; const alto = new Float32Array(W * H), px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, [h, g, r, c] = capa(u, v, NX, NY, 3), [h2, g2, r2] = capa(u, v, NX * 3, NY * 3, 11), abierta = c < 0.34 ? 0.3 : 1, hondo = 1 - abierta * (1 - suave(g / (0.045 + 0.2 * c * c))), fina = suave(g2 / 0.16), n = y * W + x;
    alto[n] = Math.max(0, Math.min(1, (h - 0.16 + (h2 - 0.6) * 0.16) * (0.3 + 0.7 * hondo) - (1 - fina) * 0.05));
    px[n * 4] = alto[n] * 255; px[n * 4 + 1] = Math.min(1, hondo * (0.84 + 0.16 * fina)) * 255; px[n * 4 + 2] = (r * 0.75 + r2 * 0.25) * 255; px[n * 4 + 3] = 255 * (1 - abierta * c * (1 - suave(g / 0.42)));
  }
  return (mapa = { alto, px });
}
// Arriba la torre se estrecha y la pared se tumba: allí los bloques se acortan para no estirarse como tejas
const cota = (y) => y + Math.max(0, y - 9.6) * 1.7;
/** Relieve (0–1) en vueltas y altura: el mismo que se ve sombreado. */
export function relieve(vueltas, y) {
  const { alto } = calcula(), x = mod(vueltas * VUELTAS, 1) * W, z = mod(cota(y) / ALTO, 1) * H, i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, p = (m, n) => alto[(n % H) * W + (m % W)];
  return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b;
}
export const uvPiedra = (vueltas, y) => [vueltas * VUELTAS, cota(y) / ALTO];

/** Ruido suave en GLSL y el color de la lava según su calor (0 costra … 1 blanco dorado). */
export const GLSL_LAVA = `
float az2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1., 0.)), f.x), mix(az2(i + vec2(0., 1.)), az2(i + 1.), f.x), f.y); }
vec3 lava(float k){ return mix(mix(vec3(.16, .008, .0), vec3(.95, .13, .01), smoothstep(.12, .5, k)), vec3(1., .72, .26), smoothstep(.55, .98, k)); }`;
/** Material: `aW` (casilla) decide el mundo. Musgo, piedra mojada, lava o cristal viven en las grietas o en las repisas, no por encima de todo. */
export function materialPiedra(brisa) {
  const { px } = calcula(), t = new DataTexture(px, W, H, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, map: t, bumpMap: t, bumpScale: 7, roughness: 0.86, envMapIntensity: 0.75 });
  m.onBeforeCompile = (s) => {
    s.uniforms.brisa = brisa;
    s.vertexShader = `attribute float aW; varying float vW; varying vec3 vRo;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vRo = position; vW = aW;")}`;
    // Relieve en tres escalas: bloque, desconchado y grano. El grano se apaga de lejos para que no chispee
    const relieveFino = `uniform sampler2D bumpMap; uniform float bumpScale;
      float hP(vec2 q, float cerca){ return texture2D(bumpMap, q).x + cerca * (.085 * texture2D(bumpMap, q * 5.3 + .37).x + .05 * texture2D(bumpMap, q.yx * vec2(13.7, 23.) + .11).x); }
      vec2 dHdxy_fwd(){ vec2 a = dFdx(vBumpMapUv), b = dFdy(vBumpMapUv); float cerca = 1. - smoothstep(.0012, .006, max(length(a), length(b))), h = hP(vBumpMapUv, cerca); return bumpScale * vec2(hP(vBumpMapUv + a, cerca) - h, hP(vBumpMapUv + b, cerca) - h); }
      vec3 perturbNormalArb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection){ vec3 vSigmaX = normalize(dFdx(surf_pos.xyz)), vSigmaY = normalize(dFdy(surf_pos.xyz)), vN = surf_norm, R1 = cross(vSigmaY, vN), R2 = cross(vN, vSigmaX); float fDet = dot(vSigmaX, R1) * faceDirection; vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2); return normalize(abs(fDet) * surf_norm - vGrad); }`;
    s.fragmentShader = s.fragmentShader.replace("#include <bumpmap_pars_fragment>", relieveFino);
    s.fragmentShader = `varying vec3 vRo; varying float vW; uniform float brisa; vec4 pT; vec4 zM;\n${GLSL_LAVA}\n${s.fragmentShader
      .replace("#include <map_fragment>", `
      pT = texture2D(map, vMapUv); zM.y = smoothstep(14.2, 15., vW) * (1. - smoothstep(29.2, 30., vW)); zM.z = smoothstep(29.2, 30., vW) * (1. - smoothstep(44.2, 45., vW)); zM.w = smoothstep(44.2, 45., vW); zM.x = max(0., 1. - zM.y - zM.z - zM.w);
      vec3 cara = zM.x * vec3(.70, .455, .285) + zM.y * vec3(.10, .33, .36) + zM.z * vec3(.42, .115, .07) + zM.w * vec3(.33, .24, .56), hueco = zM.x * vec3(.30, .14, .13) + zM.y * vec3(.02, .09, .15) + zM.z * vec3(.12, .02, .03) + zM.w * vec3(.10, .05, .24), luzC = zM.x * vec3(1., .74, .47) + zM.y * vec3(.24, .58, .55) + zM.z * vec3(.66, .24, .12) + zM.w * vec3(.58, .47, .84);
      diffuseColor.rgb = mix(hueco, mix(cara, luzC, smoothstep(.45, .95, pT.b) * .55), smoothstep(.05, .85, pT.g)) * (.86 + pT.r * .26);
      vec4 fG = texture2D(map, vMapUv.yx * vec2(9.1, 15.3) + .21); float veta = vn(vec2(vMapUv.x * 9., vRo.y * 5.5 + pT.b * 6.)), mancha = vn(vMapUv * vec2(21., 12.));
      diffuseColor.rgb *= (.90 + .20 * fG.r) * mix(.88, 1.10, veta) * mix(.90, 1.08, mancha);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, .34, zM.y * .8 + zM.w * step(.8, pT.b) * .9);")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      vec3 nW = inverseTransformDirection(normal, viewMatrix); float repisa = smoothstep(.22, .62, nW.y) * smoothstep(.25, .8, pT.g);
      diffuseColor.rgb = mix(diffuseColor.rgb, zM.x * vec3(.44, .58, .16) + zM.y * vec3(.16, .50, .36) + zM.z * vec3(.74, .33, .16) + zM.w * vec3(.74, .66, .95), repisa * .62);
      float grieta = 1. - smoothstep(.0, .5, pT.g), late = .72 + .28 * sin(brisa * 1.3 + vRo.y * 1.7 + vRo.x * .9);
      if (zM.z > .01) { // la lava baja despacio por las grietas, con costra oscura que se rompe; la piedra de al lado se calienta a su paso
        vec2 q = vMapUv * vec2(30., 17.); float n = vn(q + vec2(vn(q * .6 + brisa * .12) * 1.6, brisa * .55)) * .62 + vn(q * 2.4 + vec2(-brisa * .16, brisa * 1.05)) * .38, ola = .5 + .5 * sin(vRo.y * 1.5 + brisa * .85 + vRo.x * .6);
        totalEmissiveRadiance += zM.z * (lava(clamp(n * .85 + pow(grieta, 3.) * .34 + ola * .14, 0., 1.)) * smoothstep(.12, .55, grieta) * 1.35 + vec3(1., .16, .02) * (1. - pT.a) * (.10 + .26 * ola) * (1. - grieta)); }
      totalEmissiveRadiance += zM.w * (vec3(.46, .34, 1.) * grieta * .22 + vec3(.55, .48, 1.) * step(.8, pT.b) * smoothstep(.5, 1., pT.g) * (.10 + .12 * late));
      totalEmissiveRadiance += zM.y * vec3(.20, .85, .95) * grieta * pow(vn(vMapUv * vec2(34., 20.) + vec2(0., brisa * 1.4)), 3.) * .8; // hilos de agua que brillan al bajar`)}`;
  };
  return m;
}
