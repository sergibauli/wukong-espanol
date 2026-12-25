/**
 * Cielo de cada circuito: se dibuja una sola vez en un cubo (nubes con volumen, sol y horizonte) y sirve de fondo y de luz
 * ambiente reflejada en carrocerías, agua y tejados. Durante la carrera no cuesta nada.
 */
import * as THREE from 'three';

export interface EstiloCielo {
  alto: number;
  medio: number;
  horizonte: number;
  suelo: number;
  sol: number;
  nubeLuz: number;
  nubeSombra: number;
  /** 0 despejado … 1 cubierto */
  nubes: number;
  /** Fuerza de la luz reflejada en los materiales. */
  reflejo: number;
  /** Luces de colores en el horizonte (ciudad de noche). */
  neon?: boolean;
}

export const CIELOS: Record<string, EstiloCielo> = {
  sunny_circuit: { alto: 0x1560d4, medio: 0x4fa4f0, horizonte: 0xd6eefb, suelo: 0x6f9a52, sol: 0xfff2d8, nubeLuz: 0xffffff, nubeSombra: 0x9db8d8, nubes: 0.5, reflejo: 0.75 },
  dune_drift: { alto: 0x24386e, medio: 0x8a5f8c, horizonte: 0xffb673, suelo: 0x6a3a24, sol: 0xffc07a, nubeLuz: 0xff9a5c, nubeSombra: 0x5a3a58, nubes: 0.55, reflejo: 0.95 },
  frostbite_falls: { alto: 0x1c6fd0, medio: 0x6bbcf2, horizonte: 0xeef9ff, suelo: 0xdcebf5, sol: 0xfff6e6, nubeLuz: 0xffffff, nubeSombra: 0xa9c3dc, nubes: 0.56, reflejo: 0.8 },
  neon_nexus: { alto: 0x070a1e, medio: 0x1a1740, horizonte: 0x5a2f6a, suelo: 0x101426, sol: 0xaec4ff, nubeLuz: 0x4a3a78, nubeSombra: 0x0c0e24, nubes: 0.4, reflejo: 0.8, neon: true },
};

const FRAG = /* glsl */ `
uniform vec3 uAlto, uMedio, uHorizonte, uSuelo, uSol, uLuz, uSombra, uDir;
uniform float uNubes, uNeon;
varying vec3 vDir;
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z);
}
float nube(vec3 p) { float v = 0., a = .5; for (int i = 0; i < 7; i++) { float n = n3(p); v += a * (i < 3 ? n : abs(n * 2. - 1.) * .55 + .22); p = p * 2.07 + 7.3; a *= .5; } return v; }
void main() {
  vec3 d = normalize(vDir); float y = d.y;
  vec3 c = y > 0. ? mix(mix(uHorizonte, uMedio, smoothstep(0., .22, y)), uAlto, smoothstep(.12, .85, y)) : mix(uHorizonte, uSuelo, smoothstep(0., .12, -y));
  float s = max(0., dot(d, uDir));
  c += uSol * (pow(s, 7.) * .16 + pow(s, 60.) * .35);
  if (uNeon < .5) c += uSol * smoothstep(.9993, .9997, s) * 14.;
  if (y > -.02) {
    // cúmulos: base plana cerca del horizonte, jirones más arriba
    vec3 q = vec3(d.x, y * 2.3, d.z) * 3.1 + 4.;
    float sesgo = .17 * exp(-pow((y - .16) * 5., 2.)) - .10 * smoothstep(.35, .9, y) + (uNubes - .5) * .35;
    float a = nube(q) + sesgo, b = nube(q + uDir * vec3(.22, .5, .22)) + sesgo;
    float dens = smoothstep(.56, .67, a) * smoothstep(-.01, .07, y);
    float luz = clamp(.5 + (a - b) * 5.5 - (a - .62) * .9, 0., 1.);
    vec3 n = mix(uSombra, uLuz * 1.12, luz) + uSol * pow(s, 10.) * .4 * (1. - smoothstep(.6, .8, a));
    c = mix(c, mix(n, uHorizonte, exp(-max(y, 0.) * 13.) * .7), dens * .96);
  }
  if (uNeon > .5) {
    float az = atan(d.z, d.x), banda = exp(-pow((y - .06) * 9., 2.));
    c += banda * (vec3(.1, 1., .9) * pow(.5 + .5 * sin(az * 5.), 6.) + vec3(1., .2, .7) * pow(.5 + .5 * sin(az * 4. + 2.), 6.) + vec3(1., .6, .25) * pow(.5 + .5 * sin(az * 7. + 4.), 8.)) * 1.5;
  }
  gl_FragColor = vec4(c, 1.);
}`;

export interface CieloMontado {
  fondo: THREE.Texture;
  entorno: THREE.Texture;
  dispose(): void;
}

export function crearCielo(renderer: THREE.WebGLRenderer, e: EstiloCielo, sol: THREE.Vector3, lado: number): CieloMontado {
  const col = (h: number): { value: THREE.Color } => ({ value: new THREE.Color(h) });
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uAlto: col(e.alto), uMedio: col(e.medio), uHorizonte: col(e.horizonte), uSuelo: col(e.suelo), uSol: col(e.sol), uLuz: col(e.nubeLuz), uSombra: col(e.nubeSombra), uDir: { value: sol.clone().normalize() }, uNubes: { value: e.nubes }, uNeon: { value: e.neon ? 1 : 0 } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: FRAG,
  });
  const geo = new THREE.SphereGeometry(10, 32, 16);
  const escena = new THREE.Scene();
  escena.add(new THREE.Mesh(geo, mat));
  const cubo = new THREE.WebGLCubeRenderTarget(lado, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(0.1, 50, cubo).update(renderer, escena);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromCubemap(cubo.texture);
  pmrem.dispose();
  geo.dispose();
  mat.dispose();
  return {
    fondo: cubo.texture,
    entorno: env.texture,
    dispose() {
      cubo.dispose();
      env.dispose();
    },
  };
}
