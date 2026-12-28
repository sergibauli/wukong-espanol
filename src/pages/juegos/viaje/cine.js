// v75 · La tirada en la torre: el dragón de cada jugador se asoma a la escena desde fuera de la pantalla, sin tapar la torre ni cambiar de plano. Es el de su lámina, recortado (dragon-asoma-*.webp), y su luz baña la montaña. Su aliento (aliento.js) da en el dado.
// v76 · No es una lámina quieta: tiene cuello, nuca y mandíbula (HUESOS) que giran con inercia. Mira el dado, se echa atrás para tomar aire, se lanza al soplar y retrocede.
// Si las láminas no cargan, `alFallar` trae el dragón de malla (dragon.js).
import { arte } from "./arte.js";
import { Mesh, PlaneGeometry, TextureLoader, Vector2, Vector3, Vector4 } from "three";
import { BANA, CINE, UNIFORMES } from "./aliento.js";
import { VIVO, esAlta } from "./mundos.js";
export { CINE };
/** De cada recorte: proporción, ancho en pantalla apaisada (en altos), boca, ojo, cabeza (centro y radio, en anchos) y base del cuello. */
const ASOMA = [{ as: 1, ancho: 0.86, boca: [0.775, 0.5], ojo: [0.691, 0.345], cab: [0.66, 0.34, 0.21] }, { as: 1, ancho: 0.86, boca: [0.305, 0.475], ojo: [0.365, 0.3125], cab: [0.37, 0.31, 0.2] }];
/** Las articulaciones de cada recorte (en anchos y altos de la lámina): base del cuello, nuca, hocico, quijada y punta de la boca abierta. */
const HUESOS = [{ base: [0.4, 0.84], nuca: [0.42, 0.26], morro: [0.835, 0.46], quijada: [0.655, 0.425], punta: [0.785, 0.53] }, { base: [0.56, 0.84], nuca: [0.56, 0.24], morro: [0.24, 0.42], quijada: [0.41, 0.43], punta: [0.29, 0.5] }];
/** Dónde va, en su lámina, el trozo con la boca abierta del de hielo (dragon-boca-hielo.webp). */
const BOCA_ABIERTA = [250 / 1536, 500 / 1536, 550 / 1536, 550 / 1536];
/** Hacia dónde tira cada articulación en el segundo `s` de la tirada (null: espera): cuello y cabeza (positivo, atrás y arriba) y mandíbula (positivo, abierta), en radianes. */
function postura(s, t, brio, k) {
  if (s == null) return [0.03 * Math.sin(t * 0.9) + brio * 0.05, 0.05 * Math.sin(t * 0.9 - 0.9) - 0.03 + brio * 0.16, -0.2 + brio * 0.3];
  if (s < 0.82) return [-0.03, -0.02, 0.2]; // abre la boca y aspira el dado
  if (s < CINE.chorro - 0.1) return [0.13, 0.19, -0.24]; // se lo traga y se echa atrás
  if (s < CINE.estalla - 0.1) { const f = Math.exp(-(s - CINE.chorro) * 1.6); return [-0.05 - 0.05 * f + 0.022 * Math.sin(t * 9), -0.05 - 0.08 * f + 0.034 * Math.sin(t * 9 - 1.1) + 0.012 * Math.sin(t * 23), 0.2 + 0.03 * Math.sin(t * 31)]; }
  if (s < CINE.estalla + 0.3) return [0.08, 0.14, k ? 0.12 : -0.05]; // el de hielo no cierra la boca hasta que se acaba el aliento
  return [0, -0.12, -0.24];
}
/** Lo que el aire hace con el dado: [x, y] de más, en altos de pantalla (x, hacia la boca; y, hacia arriba) y `dentro`: 0, en su sitio; 1, en la boca del dragón. Lo aspira, se lo traga y lo escupe con el chorro, que lo mantiene temblando en el aire. */
export function empuje(s) {
  const q = (a, b) => Math.max(0, Math.min(1, (s - a) / (b - a))), r = Math.max(0, s - CINE.sale), g = Math.exp(-r * 3.4), dentro = s < CINE.chorro ? q(0.28, 0.86) ** 2.2 : (1 - q(CINE.chorro, CINE.sale)) ** 1.7, sigue = r ? 1 - q(CINE.estalla - 0.2, CINE.estalla) : 0;
  return [-0.028 * g * Math.sin(r * 13), 0.04 * Math.sin(Math.PI * q(0.28, 0.86)) - 0.05 * g * Math.sin(r * 11) + 0.005 * Math.sin(s * 37) * sigue, dentro];
}
const DOBLA = /* glsl */ `uniform vec4 hueso, quija; uniform vec2 morro; uniform vec3 giro;
vec2 rota(vec2 p, vec2 o, float a){ float c = cos(a), s = sin(a); p -= o; return o + vec2(c * p.x + s * p.y, c * p.y - s * p.x); }
vec2 mueveHuesos(vec2 x){ // de la lámina quieta a la postura; en altos de lámina
  float lado = sign(morro.x - hueso.z); vec2 y = x, a = normalize(quija.zw - quija.xy), d = x - quija.xy; float n = dot(d, vec2(-a.y, a.x)) * lado;
  y = rota(y, quija.xy, -lado * giro.z * smoothstep(.0, .05, dot(d, a)) * smoothstep(-.025, .03, n) * smoothstep(.24, .12, n));
  a = normalize(morro - hueso.zw); d = x - hueso.zw; n = dot(d, vec2(-a.y, a.x)) * lado;
  y = rota(y, hueso.zw, lado * giro.y * smoothstep(-.16, .22, dot(d, a)) * smoothstep(.34, .10, n));
  y = rota(y, hueso.xy, lado * giro.x * smoothstep(hueso.y, hueso.w - .02, x.y)); y.x += sin(x.y * 10. + t * 4.2) * .007 * (1. + 1.2 * gesto.y) * smoothstep(hueso.y + .1, hueso.y - .25, x.y) * smoothstep(-.02, .25, dot(x - hueso.zw, vec2(0., 1.)) + .12); return y; }
vec2 quieta(vec2 p, vec4 caja, float asl){ vec2 z = vec2(asl, 1.), q = (p - caja.xy) / caja.zw * z, x = q; for (int i = 0; i < 6; i++) x -= (mueveHuesos(x) - q) * .9; return x / z * caja.zw + caja.xy; }`;
/** Lo mismo que `mueveHuesos`, para saber dónde quedan la boca y la cabeza. */
function mueveHuesos(k, [px, py], [g0, g1, g2]) {
  const as = ASOMA[k].as, h = HUESOS[k], P = ([a, b]) => [a * as, b], B = P(h.base), N = P(h.nuca), M = P(h.morro), lado = Math.sign(M[0] - N[0]), ss = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  const rota = ([x, y], [ox, oy], a) => { const c = Math.cos(a), s = Math.sin(a); x -= ox; y -= oy; return [ox + c * x + s * y, oy + c * y - s * x]; }, x = [px * as, py], L = Math.hypot(M[0] - N[0], M[1] - N[1]), ax = (M[0] - N[0]) / L, ay = (M[1] - N[1]) / L, dx = x[0] - N[0], dy = x[1] - N[1];
  const y = rota(rota(x, N, lado * g1 * ss(-0.16, 0.22, dx * ax + dy * ay) * ss(0.34, 0.1, (-dx * ay + dy * ax) * lado)), B, lado * g0 * ss(B[1], N[1] - 0.02, x[1])); return [y[0] / as, y[1]];
}
/** Dónde asoma en una pantalla de W×H (con la y hacia abajo) y dónde flota el dado. `z`: lo que se acerca; `falta`: 1, escondido tras la torre; 0, fuera del todo. */
export function encuadre(W, H, k, z = 1, falta = 0) {
  const m = ASOMA[k], alta = esAlta(W, H), as = W / H, larga = as > 1.9, w = alta ? 1.12 : larga ? 1.02 / as : Math.min(0.5, m.ancho / as), h = (w * as) / m.as, x = (alta ? (k ? 0.17 : -0.225) : k ? 1.06 - w : -0.06) + falta * (k ? 0.46 : -0.4), y = (alta ? 0.405 - m.boca[1] * h : larga ? 0.03 : 0.05) + falta * 0.1, dado = alta ? (k ? [0.43, 0.7] : [0.57, 0.72]) : larga ? (k ? [0.47, 0.77] : [0.53, 0.77]) : k ? [0.42, 0.77] : [0.58, 0.77];
  const [cx, cy] = dado, a = ([p, q, r]) => [cx + (x + p * w - cx) * z, cy + (y + q * h - cy) * z, ...(r ? [r * w * z] : [])], [X, Y] = a([0, 0]); return { x: X, y: Y, w: w * z, h: h * z, alta, boca: a(m.boca), ojo: a(m.ojo), cab: a(m.cab), dado, dadoX: cx, dadoY: cy };
}
/** La boca del de hielo se abre como una mandíbula: el labio de abajo gira desde la bisagra (`BI`) y detrás asoma la garganta de la lámina abierta. Nunca se funden dos bocas distintas: en ángulos desde la bisagra
 *  (0, hacia el hocico; positivo, hacia abajo), las dos quijadas se llevan antes al mismo sitio. `LA`: labio de arriba; `LB`: el de abajo, abierto; `BA`: barbilla, que no se mueve. */
const MANDIBULA = /* glsl */ `const vec2 BI = vec2(.375, .405); const float LA = .47, BA = 1.31; vec2 dqx, dqy;
vec4 hojaA(sampler2D m, vec2 q){ return texture2DGradEXT(m, vec2(q.x, 1. - q.y), dqx, dqy); }
vec4 hojaB(sampler2D m, vec2 q){ vec2 z = (q - trozo.xy) / trozo.zw; if (z.x <= 0. || z.y <= 0. || z.x >= 1. || z.y >= 1.) return hojaA(m, q); vec4 b = texture2DGradEXT(mapa2, vec2(z.x, 1. - z.y), dqx / trozo.zw, dqy / trozo.zw); b.rgb += (1. - smoothstep(.02, .30, max(b.g, b.b))) * vec3(.22, .58, .95) * (gesto.y * .85 + gesto.x * .25); return b; }
vec4 leeHoja(sampler2D m, vec2 q){
  dqx = dFdx(q) * vec2(1., -1.); dqy = dFdy(q) * vec2(1., -1.); vec2 d = q - BI; float r = length(d), an = atan(d.y, -d.x), w = smoothstep(.15, .6, abre);
  if (abre < .001 || r > .24) return hojaA(m, q); if (an <= LA || an >= BA) return mix(hojaA(m, q), hojaB(m, q), w);
  float LB = mix(1., .80, smoothstep(.10, .135, r)), labio = mix(LA, LB, abre), u = clamp((an - labio) / (BA - labio), 0., 1.), c = mix(LA, BA, u), o = mix(LB, BA, u), h = an - LA < labio - an ? an : LB - (labio - an);
  vec4 quij = mix(hojaA(m, BI + r * vec2(-cos(c), sin(c))), hojaB(m, BI + r * vec2(-cos(o), sin(o))), w); float punta = max(smoothstep(.2, .5, abre), smoothstep(.118, .098, r)); /* casi cerrada, los labios se juntan en la punta del hocico */ return mix(mix(quij, hojaB(m, BI + r * vec2(-cos(h), sin(h))), punta), quij, smoothstep(-.03, .01, an - labio)); }`;
const FRAG = /* glsl */ `uniform vec2 res; uniform sampler2D mapa; uniform float t, k, forma, op, brio; uniform vec4 caja; uniform vec3 cab, gesto, cabV; uniform vec2 boca, ojo; uniform float asl; ${UNIFORMES} ${BANA} uniform sampler2D mapa2; uniform float abre, ida; uniform vec4 trozo; ${MANDIBULA} ${VIVO.replace("texture2D(mapa, vec2(q.x, 1. - q.y))", "leeHoja(mapa, q)").replace("vec3(.75, .9, 1.) * 1.5", "vec3(.75, .9, 1.) * .22")} ${DOBLA}
float az2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 p = gl_FragCoord.xy / res; p.y = 1. - p.y; float as = res.x / res.y; vec2 ba = bana(gl_FragCoord.xy); vec3 tono = mix(vec3(1., .42, .10), vec3(.25, .62, 1.), k);
  vec2 q = p + (vec2(vn(p * vec2(as, 1.) * 24. - vec2(0., t * 3.2)), vn(p * vec2(as, 1.) * 27. + vec2(t * 2.6, 0.))) - .5) * .016 * ba.x; // el aire hierve alrededor del chorro
  { float y = (q.y - caja.y) / caja.w; if (y > .62) q.y = caja.y + caja.w * (.62 + (y - .62) / 1.75); } // el cuerpo sigue hacia abajo hasta perderse tras la losa o fuera de la pantalla: nunca se acaba en el aire
  q = quieta(q, caja, asl); vec3 c = mundoVivo(mapa, q, as, k, caja, cab, boca, ojo, gesto); vec2 l = (q - caja.xy) / caja.zw, d = p - vec2(aDado.x / res.x, 1. - aDado.y / res.y); d.x *= as;
  float n1 = vn(p * vec2(as, 1.) * 7. + vec2(t * .25, t * .4)), n2 = vn(p * vec2(as, 1.) * 19. + vec2(-t * .4, t * .9)), humo = n1 * .65 + n2 * .35;
  float al = alfaVivo * smoothstep(0., .22, forma * 1.5 - (1. - smoothstep(0., 1., 1. - l.y)) * .55 - humo * .45 + .02); // nace del humo, de la cabeza a la base
  { float vientre = .42 + .5 * max(0., .7 - l.y) - .18 * max(0., l.y - .7), bajo = max(smoothstep(.54, .57, l.y), smoothstep(.39, .43, l.y) * smoothstep(.385, .42, l.x)), piel = mix(smoothstep(.80, .97, al), smoothstep(.45, .85, al) * mix(1., smoothstep(vientre - .015, vientre + .03, l.x), bajo), k); al *= mix(1., piel, min(1., ida * 5.)); } // al entrar y al irse no arrastra humo: cabeza y cuerpo van juntos y macizos
  c *= 1. - .55 * smoothstep(.72, 1., l.y); c *= mix(1., .70, gesto.x) * (1. - .30 * gesto.y); c += (c * 1.1 + .04) * tono * (ba.x * .4 + ba.y * .5); c = min(c, 1.3) / (1. + .18 * smoothstep(.6, 1.3, max(c.r, max(c.g, c.b)))); c = min(c, 1.); c = mix(c, c * c * (3. - 2. * c), .16);
  vec2 b = (l - mix(vec2(.40, .74), vec2(.62, .74), k)) * vec2(1., .9); float nube = smoothstep(.55, .05, length(b) + (humo - .5) * .5) * forma * .9; // el humo del que sale el cuello
  vec3 cn = mix(vec3(.13, .035, .03), vec3(.05, .10, .24), k) + tono * (.10 + .5 * brio + .55 * gesto.y) * smoothstep(.45, .8, n1) + tono * .10 * n2;
  vec3 col = c * al; float tapa = al; col += cn * nube * .55 * (1. - al); // solo luz: el humo oscuro se veía como una mancha
  vec2 e = (p - cabV.xy) * vec2(as, 1.); float R = cab.z * as; col += tono * (1. - tapa) * forma * (exp(-dot(e, e) / (R * R * 3.)) * (.10 + .22 * gesto.y + .12 * gesto.x) + ba.x * .34 + ba.y * .30 + exp(-dot(d, d) * 26.) * aSale * (1. - aCorta) * .35); // su luz baña la torre
  for (float j = 0.; j < 3.; j++) { float s0 = 6. + j * 4.; vec2 r = p * vec2(as, 1.) * s0 + vec2(sin(t * .8 + p.y * 6. + j) * .3, t * (.5 + .3 * j + gesto.y * 1.6) * (1.4 - k * 2.2)); vec2 n = floor(r); float s = az2(n + j * 17.); vec2 o = fract(r) - vec2(.2 + .6 * s, .2 + .6 * fract(s * 91.7)); col += tono * exp(-dot(o, o) * 700.) * step(.84, s) * (.6 + .4 * sin(t * 4. + s * 50.)) * forma * exp(-dot(e, e) * 2.2); }
  gl_FragColor = vec4(min(col, 1.), tapa) * op; }`;
export class Cine {
  constructor(m, material, alFallar) {
    this.m = m; this.k = 0; this.acerca = 1; this.pose = [0, 0, -0.2]; this.vel = [0, 0, 0]; this.antes = 0; const V = (value) => ({ value }), c = (this.campo = m.campo);
    this.u = { res: c.u.res, mapa: V(null), t: V(0), forma: V(0), op: V(1), brio: V(0), k: V(0), caja: V(new Vector4(0, 0, 1, 1)), cab: V(new Vector3()), boca: V(new Vector2()), ojo: V(new Vector2()), asl: V(1), mapa2: V(null), abre: V(0), ida: V(0), trozo: V(new Vector4(...BOCA_ABIERTA)), hueso: V(new Vector4()), quija: V(new Vector4()), morro: V(new Vector2()), giro: V(new Vector3()), cabV: V(new Vector3()), gesto: V(c.aliento.gesto), ...Object.fromEntries(Object.entries(c.aliento.u).filter(([n]) => /^a[A-Z]/.test(n))) };
    const mat = material(FRAG, this.u); mat.vertexShader = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }"; this.plano = new Mesh(new PlaneGeometry(2, 2), mat); this.plano.renderOrder = 5.8; /* detrás de la losa */ this.plano.frustumCulled = false; this.plano.visible = false;
    c.aliento.traerChorros(); this.hojas = []; ["asoma-fuego", "asoma-hielo", "boca-hielo"].forEach((n, i) => new TextureLoader().load(arte(`./juegos/viaje/dragon-${n}.webp`), (x) => { if (this.suelto) return x.dispose(); this.hojas[i] = x; m.mesa.pedir(); }, undefined, () => { if (!this.suelto) alFallar(); }));
  }
  get ok() { return !!this.hojas[0] && !!this.hojas[1] && !!this.hojas[2]; }
  /** 0, el de fuego; 1, el de hielo. */
  de(k) { if (k === this.k) return; this.parar(); this.k = k; }
  /** Lleva las articulaciones hacia su postura con muelles: el cuello manda, la cabeza llega después y se pasa un poco. */
  mover(s, t, brio) {
    const meta = postura(s, t, brio, this.k), dt = Math.max(0, Math.min(0.1, t - this.antes)); this.antes = t;
    for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.008)); i < n; i++) for (let j = 0; j < 3; j++) { const w = [11, 13, 21][j] * (s == null || s < CINE.chorro - 0.12 ? 0.55 : 1), z = [0.62, 0.5, 0.6][j]; this.vel[j] += (w * w * (meta[j] - this.pose[j]) - 2 * z * w * this.vel[j]) * (dt / n); this.pose[j] += this.vel[j] * (dt / n); }
    return this.pose;
  }
  /** `n`: el nido (Montana.nido), con `radio`, medio dado en partes del alto. `seg`: null mientras espera o el segundo de la tirada. */
  poner(n, t, { seg = null, forma = 1, op = 1, brio = 0 }) {
    const u = this.u, r = u.res.value; this.plano.visible = !!n.pantalla && forma > 0.005 && op > 0.005; if (!this.plano.visible) { this.campo.aliento.parar(); return; }
    const s = seg ?? 0, sale = Math.max(0, Math.min(1, (s - CINE.chorro) / 1.1)), z = 1 + 0.03 * Math.min(1, s / CINE.chorro) + 0.05 * sale * sale * (3 - 2 * sale), v = Math.min(forma, op), falta = (1 - v) ** 2 * 3.3, e = encuadre(r.x, r.y, this.k, z, falta); const g = this.mover(seg, t, brio), h = HUESOS[this.k], a = ASOMA[this.k], en = (p) => { const [x, y] = mueveHuesos(this.k, p, g); return [e.x + x * e.w, e.y + y * e.h]; }, P = ([x, y]) => [x * a.as, y]; u.mapa.value = this.hojas[this.k];
    u.asl.value = a.as; u.hueso.value.set(...P(h.base), ...P(h.nuca)); u.quija.value.set(...P(h.quijada), ...P(h.punta)); u.morro.value.set(...P(h.morro)); const abre = this.k ? Math.max(0, Math.min(1, (g[2] + 0.12) / 0.34)) : 0; u.mapa2.value = this.hojas[2]; u.abre.value = abre; u.giro.value.set(g[0], g[1], this.k ? 0 : g[2]); u.cabV.value.set(...en(a.cab), e.cab[2]);
    u.k.value = this.k; u.caja.value.set(e.x, e.y, e.w, e.h); u.cab.value.set(...e.cab); u.boca.value.set(...e.boca); u.ojo.value.set(...e.ojo); u.t.value = t % 600; u.forma.value = 1; u.op.value = Math.min(1, v * 6); u.ida.value = 1 - v; u.brio.value = brio; let mengua = 1; if (seg != null) { if (seg >= CINE.chorro && seg <= CINE.sale) { const f = empuje(seg)[2] * 0.9, b = en(a.boca); e.dado = [e.dado[0] + (b[0] - e.dado[0]) * f, e.dado[1] + (b[1] - e.dado[1]) * f]; mengua = 1 - 0.75 * f; } /* el dado va en la punta del chorro */ if (seg > CINE.sale) { const [dx, dy] = empuje(seg), lado = this.k ? -1 : 1; e.dado = [e.dado[0] + (lado * dx * r.y) / r.x, e.dado[1] - dy]; } } e.boca = this.boca = en(a.boca); this.campo.aliento.poner(e, this.k, t, seg, n.radio * mengua, brio);
  }
  parar() { if (this.plano.visible) this.campo.aliento.parar(); this.plano.visible = false; }
  soltar() { this.suelto = true; for (const x of this.hojas) x?.dispose(); }
}
