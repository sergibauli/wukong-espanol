// v43 · Viaje del Rey Mono · el valle de detrás: islas flotantes, pilares de Zhangjiajie y picos entre nubes, ilustrados por el dueño de la
// app (public/juegos/viaje/islas.webp, 2 × 2) y repartidos en redondo. Llevan su propia proyección (sin inclinar, con el horizonte del
// cielo) y se dibujan en el fondo de la profundidad: la montaña siempre los tapa. Las nubes de `fondoVivo.js` pasan entre ellos.
import { arte } from "./arte.js";
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, LinearMipmapLinearFilter, Mesh, ShaderMaterial, TextureLoader, Vector3 } from "three";

const TAU = Math.PI * 2, semilla = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const LADOS = [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]], PABELLON = 0, PILAR = 1, PUENTE = 2, PICOS = 3;
const VERT = /* glsl */ `
attribute vec4 aE; uniform vec3 ojo, der, adel; uniform float foco, asp, hor;
varying vec2 vU, vS; varying float vD, vPie;
void main(){
  vec3 q = position + der * aE.x - ojo; q.y += aE.y; float d = dot(q, adel); vD = d; vU = uv; vPie = aE.z; 
  gl_Position = vec4(dot(q, der) * foco / asp, q.y * foco + (2. * hor - 1.) * d, .9998 * d - .028, d); vS = gl_Position.xy;
}`;

export class Lejania {
  /** `fondo`: FondoVivo, del que salen la paleta, las nubes y la hora. */
  constructor(m, fondo, { glsl, base }) {
    this.m = m; const r = semilla(41);
    const mapa = this.mapa = new TextureLoader().load(arte(`${base}juegos/viaje/islas.webp`), () => { this.o.visible = true; m.mesa.pedir(); }); mapa.minFilter = LinearMipmapLinearFilter; mapa.anisotropy = m.movil ? 2 : 4;
    this.u = { ...fondo.u, ojo: { value: new Vector3() }, der: { value: new Vector3() }, adel: { value: new Vector3() }, foco: { value: 3.5 }, hor: { value: 0.47 }, mapa: { value: mapa }, capas: { value: fondo.capas.texture } };
    this.material = new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, uniforms: this.u, vertexShader: VERT, fragmentShader: `${glsl}
varying vec2 vU, vS; varying float vD, vPie; uniform sampler2D mapa;
void main(){
  vec4 h = texture2D(mapa, vU); if (h.a < .02) discard;
  paleta(); vec2 s = vS / vD * .5 + .5; float noche = mundo.w, pie = vPie < 0. ? 1. : smoothstep(.02, .22, fract(vU.y * 2.));
  vec3 c = h.rgb * mix(vec3(1.), luz, .15 + .55 * mundo.z + .45 * noche) * (1. - noche * .38 - mundo.z * .12); c += chispa * h.rgb * .6;
  float lejos = 1. - exp(-max(0., vD - 16.) / 58.); c = mix(c, mix(medio, bajo, .45), lejos * .5); c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.08); c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .35); // como las láminas del dueño: menos velo y más contraste
  for (int k = 0; k < 4; k++) { float D = distancia(k); vec2 q = capa(k, s); c = mix(c, colorNube(k, q.x), q.y * (k == 3 ? 1. : smoothstep(D - 7., D + 5., vD))); }
  gl_FragColor = vec4(c, h.a * pie);
}` });
    // Tres coronas con huecos, para que respire el cielo: islas cerca, pilares en medio (los picos del fondo los pone el panorama). y: base del dibujo
    this.sitios = []; const poner = (n, R0, R1, y0, y1, e0, e1, tipos) => { for (let i = 0; i < n; i++) { const a = ((i + (r() - 0.5) * 0.5) / n) * TAU, R = R0 + r() * (R1 - R0); this.sitios.push({ x: Math.cos(a) * R, z: Math.sin(a) * R, y: y0 + r() * (y1 - y0), e: e0 + r() * (e1 - e0), v: tipos[i % tipos.length], f: r() * TAU, espejo: r() < 0.5 }); } };
    poner(7, 27, 34, -1, 6, 8, 11.5, [PABELLON, PUENTE]); poner(5, 42, 52, -13, -8, 24, 30, [PILAR]); poner(3, 62, 76, -9, -4, 28, 36, [PICOS]);
    const N = this.sitios.length, g = this.g = new BufferGeometry(), idx = [], at = (n, k) => { const a = new BufferAttribute(new Float32Array(N * 4 * k), k); a.setUsage(DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.p = at("position", 3); this.t = at("uv", 2); this.e = at("aE", 4); for (let i = 0; i < N; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); g.setIndex(idx);
    this.o = new Mesh(g, this.material); this.o.frustumCulled = false; this.o.renderOrder = -900; this.o.visible = false; m.mesa.mundo.add(this.o);
  }
  /** Coloca el ojo y deja, de lejos a cerca, solo lo que se ve. */
  mover(fi, R, alto, hor, fov, asp) {
    const u = this.u, c = Math.cos(fi), s = -Math.sin(fi), f = 1 / Math.tan((fov * Math.PI) / 360), e = u.ojo.value.set(c * R, 2.2 + alto * 7, s * R); u.adel.value.set(-c, 0, -s); u.der.value.set(s, 0, -c); u.foco.value = f; u.hor.value = hor;
    const t = this.m.quieto ? 0 : this.m.t || 0, l = []; for (const o of this.sitios) { const x = o.x - e.x, z = o.z - e.z, d = (o.d = -x * c - z * s); if (d > 9 && Math.abs(x * s - z * c) < (d * asp) / f + o.e * 0.6) l.push(o); }
    l.sort((a, b) => b.d - a.d); l.forEach((o, i) => LADOS.forEach(([a, b], k) => { const j = i * 4 + k, q = o.espejo ? -a : a, m = q < 0 ? 0.004 : -0.004; this.p.setXYZ(j, o.x, o.y + (o.v === PABELLON || o.v === PUENTE ? Math.sin(t * 0.5 + o.f) * 0.35 : 0), o.z); this.e.setXYZW(j, a * o.e, b * o.e, o.v === PILAR ? 1 : -1, 0); this.t.setXY(j, ((o.v % 2) + q + 0.5 + m) / 2, 1 - ((o.v >> 1) + 1 - b) / 2 + (b ? -0.004 : 0.004)); }));
    this.p.needsUpdate = this.t.needsUpdate = this.e.needsUpdate = true; this.g.setDrawRange(0, l.length * 6);
  }
  soltar() { this.o.removeFromParent(); this.g.dispose(); this.mapa.dispose(); this.material.dispose(); }
}
