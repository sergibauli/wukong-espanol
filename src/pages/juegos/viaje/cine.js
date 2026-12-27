// v75 · La tirada en la torre: el dragón de cada jugador se asoma a la escena desde fuera de la pantalla, sin tapar la torre ni cambiar de plano. Es el de su lámina, recortado (dragon-asoma-*.webp), y su luz baña la montaña. Su aliento (aliento.js) da en el dado.
// Si las láminas no cargan, `alFallar` trae el dragón de malla (dragon.js).
import { Mesh, PlaneGeometry, TextureLoader, Vector2, Vector3, Vector4 } from "three";
import { BANA, CINE, UNIFORMES } from "./aliento.js";
import { VIVO, esAlta } from "./mundos.js";
export { CINE };
/** De cada recorte: proporción, ancho en pantalla apaisada (en altos), boca, ojo, cabeza (centro y radio, en anchos) y base del cuello. */
const ASOMA = [{ as: 0.974, ancho: 0.828, boca: [0.803, 0.481], ojo: [0.766, 0.331], cab: [0.724, 0.345, 0.224] }, { as: 0.896, ancho: 0.91, boca: [0.195, 0.53], ojo: [0.273, 0.36], cab: [0.286, 0.39, 0.243] }];
/** Dónde asoma en una pantalla de W×H (con la y hacia abajo) y dónde flota el dado. `z`: lo que se acerca; `falta`: 1, escondido tras la torre; 0, fuera del todo. */
export function encuadre(W, H, k, z = 1, falta = 0) {
  const m = ASOMA[k], alta = esAlta(W, H), as = W / H, w = alta ? 1.12 : Math.min(0.5, m.ancho / as), h = (w * as) / m.as, x = (alta ? (k ? 0.09 : -0.21) : k ? 1.05 - w : -0.05) + falta * (k ? 0.3 : -0.3), y = (alta ? 0.118 : 0.035) + falta * 0.1, dado = alta ? (k ? [0.43, 0.7] : [0.57, 0.72]) : k ? [0.42, 0.77] : [0.58, 0.77];
  const [cx, cy] = dado, a = ([p, q, r]) => [cx + (x + p * w - cx) * z, cy + (y + q * h - cy) * z, ...(r ? [r * w * z] : [])], [X, Y] = a([0, 0]); return { x: X, y: Y, w: w * z, h: h * z, alta, boca: a(m.boca), ojo: a(m.ojo), cab: a(m.cab), dado, dadoX: cx, dadoY: cy };
}
const FRAG = /* glsl */ `uniform vec2 res; uniform sampler2D mapa; uniform float t, k, forma, op, brio; uniform vec4 caja; uniform vec3 cab, gesto; uniform vec2 boca, ojo; ${UNIFORMES} ${BANA} ${VIVO}
float az2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 p = gl_FragCoord.xy / res; p.y = 1. - p.y; float as = res.x / res.y; vec2 ba = bana(gl_FragCoord.xy); vec3 tono = mix(vec3(1., .42, .10), vec3(.25, .62, 1.), k);
  vec2 q = p + (vec2(vn(p * vec2(as, 1.) * 24. - vec2(0., t * 3.2)), vn(p * vec2(as, 1.) * 27. + vec2(t * 2.6, 0.))) - .5) * .016 * ba.x; // el aire hierve alrededor del chorro
  vec3 c = mundoVivo(mapa, q, as, k, caja, cab, boca, ojo, gesto); vec2 l = (p - caja.xy) / caja.zw, d = p - vec2(aDado.x / res.x, 1. - aDado.y / res.y); d.x *= as;
  float n1 = vn(p * vec2(as, 1.) * 7. + vec2(t * .25, t * .4)), n2 = vn(p * vec2(as, 1.) * 19. + vec2(-t * .4, t * .9)), humo = n1 * .65 + n2 * .35;
  float al = alfaVivo * smoothstep(0., .22, forma * 1.5 - (1. - smoothstep(0., 1., 1. - l.y)) * .55 - humo * .45 + .02); // nace del humo, de la cabeza a la base
  c *= mix(1., .70, gesto.x) * (1. - .30 * gesto.y); c += (c * 1.1 + .04) * tono * (ba.x * .4 + ba.y * .5); c = min(c, 1.3) / (1. + .18 * smoothstep(.6, 1.3, max(c.r, max(c.g, c.b)))); c = min(c, 1.); c = mix(c, c * c * (3. - 2. * c), .16);
  vec2 b = (l - mix(vec2(.40, .74), vec2(.62, .74), k)) * vec2(1., .9); float nube = smoothstep(.55, .05, length(b) + (humo - .5) * .5) * forma * .9; // el humo del que sale el cuello
  vec3 cn = mix(vec3(.13, .035, .03), vec3(.05, .10, .24), k) + tono * (.10 + .5 * brio + .55 * gesto.y) * smoothstep(.45, .8, n1) + tono * .10 * n2;
  vec3 col = c * al; float tapa = al; col += cn * nube * .55 * (1. - al); // solo luz: el humo oscuro se veía como una mancha
  vec2 e = (p - cab.xy) * vec2(as, 1.); float R = cab.z * as; col += tono * (1. - tapa) * forma * (exp(-dot(e, e) / (R * R * 3.)) * (.10 + .22 * gesto.y + .12 * gesto.x) + ba.x * .34 + ba.y * .30 + exp(-dot(d, d) * 26.) * aSale * (1. - aCorta) * .35); // su luz baña la torre
  for (float j = 0.; j < 3.; j++) { float s0 = 6. + j * 4.; vec2 r = p * vec2(as, 1.) * s0 + vec2(sin(t * .8 + p.y * 6. + j) * .3, t * (.5 + .3 * j + gesto.y * 1.6) * (1.4 - k * 2.2)); vec2 n = floor(r); float s = az2(n + j * 17.); vec2 o = fract(r) - vec2(.2 + .6 * s, .2 + .6 * fract(s * 91.7)); col += tono * exp(-dot(o, o) * 700.) * step(.84, s) * (.6 + .4 * sin(t * 4. + s * 50.)) * forma * exp(-dot(e, e) * 2.2); }
  gl_FragColor = vec4(min(col, 1.), tapa) * op; }`;
export class Cine {
  constructor(m, material, alFallar) {
    this.m = m; this.k = 0; this.acerca = 1; const V = (value) => ({ value }), c = (this.campo = m.campo);
    this.u = { res: c.u.res, mapa: V(null), t: V(0), forma: V(0), op: V(1), brio: V(0), k: V(0), caja: V(new Vector4(0, 0, 1, 1)), cab: V(new Vector3()), boca: V(new Vector2()), ojo: V(new Vector2()), gesto: V(c.aliento.gesto), ...Object.fromEntries(Object.entries(c.aliento.u).filter(([n]) => /^a[A-Z]/.test(n))) };
    const mat = material(FRAG, this.u); mat.vertexShader = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }"; this.plano = new Mesh(new PlaneGeometry(2, 2), mat); this.plano.renderOrder = 7.2; this.plano.frustumCulled = false; this.plano.visible = false;
    this.hojas = []; ["fuego", "hielo"].forEach((n, i) => new TextureLoader().load(`./juegos/viaje/dragon-asoma-${n}.webp`, (x) => { if (this.suelto) return x.dispose(); this.hojas[i] = x; m.mesa.pedir(); }, undefined, () => { if (!this.suelto) alFallar(); }));
  }
  get ok() { return !!this.hojas[0] && !!this.hojas[1]; }
  /** 0, el de fuego; 1, el de hielo. */
  de(k) { if (k === this.k) return; this.parar(); this.k = k; }
  /** `n`: el nido (Montana.nido), con `radio`, medio dado en partes del alto. `seg`: null mientras espera o el segundo de la tirada. */
  poner(n, t, { seg = null, forma = 1, op = 1, brio = 0 }) {
    const u = this.u, r = u.res.value; this.plano.visible = !!n.pantalla && forma > 0.005 && op > 0.005; if (!this.plano.visible) { this.campo.aliento.parar(); return; }
    const s = seg ?? 0, sale = Math.max(0, Math.min(1, (s - CINE.chorro) / 1.1)), z = 1 + 0.03 * Math.min(1, s / CINE.chorro) + 0.05 * sale * sale * (3 - 2 * sale), v = Math.min(forma, op), falta = (1 - v) ** 2 * 3.3, e = encuadre(r.x, r.y, this.k, z, falta); u.mapa.value = this.hojas[this.k];
    u.k.value = this.k; u.caja.value.set(e.x, e.y, e.w, e.h); u.cab.value.set(...e.cab); u.boca.value.set(...e.boca); u.ojo.value.set(...e.ojo); u.t.value = t % 600; u.forma.value = 1; u.op.value = Math.min(1, v * 6); u.brio.value = brio; this.campo.aliento.poner(e, this.k, t, seg, n.radio, brio);
  }
  parar() { if (this.plano.visible) this.campo.aliento.parar(); this.plano.visible = false; }
  soltar() { this.suelto = true; for (const x of this.hojas) x?.dispose(); }
}
