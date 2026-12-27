// v68 · La tirada en la torre: cada jugador en el mundo de su dragón, a pantalla completa. El dragón es el del propio cuadro (mundos.js) y su aliento (aliento.js) da en el dado, que flota delante.
// Las láminas y el aliento son los del duelo (campo.js), así que solo se bajan una vez. Si no cargan, `alFallar` trae el dragón de malla (dragon.js).
import { Mesh, PlaneGeometry, Vector2, Vector3, Vector4 } from "three";
import { BANA, CINE, UNIFORMES } from "./aliento.js";
import { VIVO, encaje } from "./mundos.js";
export { CINE };
/** El encaje de la tirada, con la cámara que se acerca al dado: `z`, cuánto. */
export function encuadre(W, H, k, z = 1) {
  const e = encaje(W, H, k, true), [cx, cy] = e.dado, a = ([x, y, ...r]) => [cx + (x - cx) * z, cy + (y - cy) * z, ...r.map((v) => v * z)]; const [x, y] = a([e.x, e.y]);
  return { ...e, x, y, w: e.w * z, h: e.h * z, boca: a(e.boca), ojo: a(e.ojo), cab: a(e.cab), dadoX: cx, dadoY: cy };
}
const FRAG = /* glsl */ `uniform vec2 res; uniform sampler2D mapa; uniform float t, k, forma, op, brio; uniform vec4 caja; uniform vec3 cab, gesto; uniform vec2 boca, ojo; ${UNIFORMES} ${BANA} ${VIVO}
float az2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 p = gl_FragCoord.xy / res; p.y = 1. - p.y; float as = res.x / res.y; vec2 ba = bana(gl_FragCoord.xy); vec3 tono = mix(vec3(1., .42, .10), vec3(.25, .62, 1.), k);
  vec2 q = p + (vec2(vn(p * vec2(as, 1.) * 24. - vec2(0., t * 3.2)), vn(p * vec2(as, 1.) * 27. + vec2(t * 2.6, 0.))) - .5) * .016 * ba.x; // el aire hierve alrededor del chorro
  vec3 c = mundoVivo(mapa, q, as, k, caja, cab, boca, ojo, gesto); vec2 g = (p - vec2(aDado.x / res.x, 1. - aDado.y / res.y)) * vec2(as, 1.);
  c *= mix(1., .62, gesto.x) * mix(1., .80, smoothstep(.0, 1., aSale) * (1. - aCorta)); c += (c * 1.1 + .04) * tono * (ba.x * .7 + ba.y * .8); c = min(c, 1.3) / (1. + .18 * smoothstep(.6, 1.3, max(c.r, max(c.g, c.b)))); c = min(c, 1.); // toma aire y todo se apaga; sopla y su luz lo baña
  for (float j = 0.; j < 4.; j++) { float e = 4. + j * 3.4; vec2 r = p * vec2(as, 1.) * e + vec2(sin(t * .8 + p.y * 6. + j) * .3, t * (.5 + .3 * j + gesto.y * 1.6) * (1.4 - k * 2.2)); r.x += gesto.y * t * (k > .5 ? .9 : -.9); vec2 n = floor(r); float s = az2(n + j * 17.); vec2 o = fract(r) - vec2(.2 + .6 * s, .2 + .6 * fract(s * 91.7)); float cerca = j < 1. ? 90. : 620.; c += tono * exp(-dot(o, o) * cerca) * step(.80, s) * (j < 1. ? .16 : .75 + .5 * sin(t * 4. + s * 50.)) * (1. + ba.x); }
  float l = dot(c, vec3(.3, .6, .1)); c = min(c, 1.); c = mix(c, c * c * (3. - 2. * c), .18); c *= 1. - .55 * dot(p - .5, p - .5) * 1.5;
  float d = forma * 3.1 - length(g) - (vn(g * 6. + t * .5) * .6 + vn(g * 17. - vec2(0., t * 1.4)) * .4) * .34, ve = smoothstep(0., .05, d), filo = exp(-max(d, 0.) * 16.) * smoothstep(-.02, .02, d) * step(forma, .995); // se abre como un iris desde el dado
  float al = ve * op; gl_FragColor = vec4((min(c, 1.) + mix(tono, vec3(1.), filo) * filo * 1.4) * al, al); }`;
export class Cine {
  constructor(m, material, alFallar) {
    this.m = m; this.k = 0; this.acerca = 1; const V = (value) => ({ value }), c = (this.campo = m.campo);
    this.u = { res: c.u.res, mapa: V(null), t: V(0), forma: V(0), op: V(1), brio: V(0), k: V(0), caja: V(new Vector4(0, 0, 1, 1)), cab: V(new Vector3()), boca: V(new Vector2()), ojo: V(new Vector2()), gesto: V(c.aliento.gesto), ...Object.fromEntries(Object.entries(c.aliento.u).filter(([n]) => /^a[A-Z]/.test(n))) };
    const mat = material(FRAG, this.u); mat.vertexShader = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }"; this.plano = new Mesh(new PlaneGeometry(2, 2), mat); this.plano.renderOrder = 7.2; this.plano.frustumCulled = false; this.plano.visible = false;
    c.traerMundos().catch(() => { if (!this.suelto) alFallar(); });
  }
  get ok() { return this.campo.hayMundos; }
  /** 0, el de fuego; 1, el de hielo. */
  de(k) { if (k === this.k) return; this.parar(); this.k = k; }
  /** `n`: el nido (Montana.nido), con `radio`, medio dado en partes del alto. `seg`: null mientras espera o el segundo de la tirada. */
  poner(n, t, { seg = null, forma = 1, op = 1, brio = 0 }) {
    const u = this.u, r = u.res.value; this.plano.visible = !!n.pantalla && forma > 0.005 && op > 0.005; if (!this.plano.visible) { this.campo.aliento.parar(); return; }
    const s = seg ?? 0, sale = Math.max(0, Math.min(1, (s - CINE.chorro) / 1.1)), z = 1 + 0.012 * Math.sin(t * 0.5) + 0.05 * Math.min(1, s / CINE.chorro) + 0.10 * sale * sale * (3 - 2 * sale), e = encuadre(r.x, r.y, this.k, z); u.mapa.value = this.campo.u[this.k ? "mundoH" : "mundoF"].value;
    u.k.value = this.k; u.caja.value.set(e.x, e.y, e.w, e.h); u.cab.value.set(...e.cab); u.boca.value.set(...e.boca); u.ojo.value.set(...e.ojo); u.t.value = t % 600; u.forma.value = forma; u.op.value = op; u.brio.value = brio; this.campo.aliento.poner(e, this.k, t, seg, n.radio, brio);
  }
  parar() { if (this.plano.visible) this.campo.aliento.parar(); this.plano.visible = false; }
  soltar() { this.suelto = true; }
}
