// v66 · La cinemática del dado: cada jugador tiene su dragón, el de fuego o el de hielo, y llena la pantalla con su propio mundo (nada recortado ni pegado encima):
// cine-espera-rojo/azul (bucle: vela el dado) y cine-ataca-rojo/azul (la tirada; los comparte con el duelo, campo.js). El dado 3D flota en la llamarada.
// Si el navegador no puede reproducirlos, `alFallar` carga el dragón de malla (dragon.js).
import { LINEA } from "./campo.js";
import { probar, video } from "./video.js";
import { Mesh, PlaneGeometry, Vector2, Vector4, VideoTexture } from "three";
/** Segundos del ataque: abre la boca, sale el chorro, llega al dado, estalla y se acaba. `foco`, solo para el dragón de malla. */
export const CINE = { boca: 0.5, chorro: 1.3, prende: 1.5, estalla: 2.8, fin: 3.8, foco: 0.665 };
/** Dónde cae el vídeo (3:4) y dónde flota el dado, en partes de la pantalla. El dragón, siempre entero: en vertical, cielo por arriba y suelo por abajo; en apaisado, a los lados. */
export function encuadre(W, H, k) {
  const alto = W < H * 0.9, w = alto ? Math.min(1.14, (H * 0.9 * 0.75) / W) : Math.min(0.66, (H * 1.42 * 0.75) / W), h = (w * W) / 0.75 / H, dx = alto ? 0.78 : 0.88, x = alto ? 0.5 - w / 2 : k ? 0.56 - w / 2 : 0.44 - w / 2, y = alto ? Math.max(0.1, (1 - h) * 0.62) : H < 520 ? 0.16 : 0.1; // la cabeza, libre de marcadores
  return { x, y, w, h, dadoX: x + w * (k ? 1 - dx : dx), dadoY: Math.min(alto ? 0.8 : 0.66, y + h * (alto ? 0.6 : 0.5)) };
}
const FRAG = /* glsl */ `${LINEA} uniform sampler2D a, b; uniform float t, mezcla, forma, op, brio, k; uniform vec4 caja; uniform vec2 dado;
vec3 cine(vec2 e){ e = clamp(e, .003, .997); e.y = 1. - e.y; return mix(texture2D(a, e).rgb, texture2D(b, e).rgb, mezcla); }
vec2 espejo(vec2 e){ return 1. - abs(1. - mod(e, 2.)); }
float az2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ vec2 p = gl_FragCoord.xy / res; p.y = 1. - p.y; float as = res.x / res.y; vec2 e = (p - caja.xy) / caja.zw, f = max(-e, e - 1.); float fuera = max(max(f.x, f.y), 0.);
  vec2 aire = (vec2(vn(e * vec2(22., 18.) + vec2(0., t * 1.6)), vn(e * vec2(18., 22.) + vec2(9., t * 1.8))) - .5) * .004; vec3 c = vec3(0.);
  float n0 = vn(e * vec2(3.2, 5.) + vec2(t * .10, 0.)) * .55 + vn(e * vec2(7., 11.) - vec2(t * .16, 0.)) * .3 + vn(e * vec2(17., 25.) + t * .1) * .15, dl = min(e.x, 1. - e.x), m = min(smoothstep(.0, .15, dl - .08 * n0), min(smoothstep(.0, .06, e.y - .09 * max(n0 - .3, 0.)), smoothstep(.0, .07, 1. - e.y))); // donde acaba el vídeo se deshace en nubes, sin costura
  if (m < 1.) { // más allá sigue su mismo mundo: el lado despejado del vídeo (sin dragón ni luna), desenfocado
    vec2 cielo = vec2(.02 + .19 * clamp(e.x, 0., 1.), .015 + .09 * espejo(e * vec2(1., 3.)).y), lado = vec2(.13 * (1. - abs(1. - mod(abs(dl) / .13, 2.))), espejo(e).y); cielo.x = mix(cielo.x, 1. - cielo.x, k); lado.x = mix(lado.x, 1. - lado.x, k); vec2 z = espejo(e); float suelo = smoothstep(.72, 1., e.y) * smoothstep(.0, .12, dl); float r = min(.005 + fuera * .09, .035), ar = smoothstep(.16, .0, e.y); vec3 c1 = vec3(0.), c2 = c1;
    for (float i = 0.; i < 8.; i++) { vec2 g = vec2(cos(i * 2.4), sin(i * 2.4)) * r * sqrt((i + .5) / 8.); c1 += mix(cine(lado + aire + g), cine(z + aire + g), suelo); c2 += cine(cielo + aire + g * .4); } c = mix(c1, c2 * (.55 + 1.5 * n0), ar) / 8.; }
  if (m > 0.) c = mix(c, cine(e + aire), m);
  float lejos = max(f.x * 2.2, f.y * 1.3); c *= 1. - .34 * smoothstep(.0, .6, lejos);
  vec2 q = p * vec2(as, 1.) * 46., i = floor(q); float h = az2(i); c += vec3(.8, .82, 1.) * smoothstep(.16, .0, length(fract(q) - .5 - (vec2(h, fract(h * 57.)) - .5) * .6)) * step(.93, h) * (.55 + .45 * sin(t * 2. + h * 60.)) * smoothstep(.02, .16, f.y * step(e.y, 0.)); // estrellas donde sigue el cielo
  vec3 tono = mix(vec3(1., .46, .12), vec3(.30, .66, 1.), k);
  for (float j = 0.; j < 3.; j++) { vec2 g = p * vec2(as, 1.) * (5. + j * 4.) + vec2(sin(t * .8 + p.y * 6. + j) * .3, t * (.55 + .3 * j + mezcla) * (1.4 - k * 2.2)), n = floor(g); float s = az2(n + j * 17.); vec2 o = fract(g) - vec2(.2 + .6 * s, .2 + .6 * fract(s * 91.7)); c += tono * exp(-dot(o, o) * 520.) * step(.74, s) * (.6 + .5 * sin(t * 4. + s * 50.)) * 1.3; } // brasas que suben o escarcha que cae
  float sopla = (k > .5 ? -e.x : e.x - 1.), hum = vn(e * vec2(5., 9.) + vec2((k * 2. - 1.) * t * 2.2, 0.)) * .6 + vn(e * vec2(13., 21.) + vec2((k * 2. - 1.) * t * 4., t)) * .4; c += tono * mezcla * (sopla > -.16 ? smoothstep(-.16, .0, sopla) * exp(-max(sopla, 0.) * 5.) * smoothstep(.25, .6, e.y) * (.12 + .95 * smoothstep(.3, .75, hum)) : 0.); // la llamarada sigue fuera del vídeo
  vec2 z = (p - dado) * vec2(as, 1.) / min(as, 1.); c += tono * (exp(-dot(z, z) * 30.) * .5 + exp(-dot(z, z) * 7.) * .14) * (.55 + brio * 3.) * (1. - mezcla * .6);
  float l = dot(c, vec3(.3, .6, .1)); c = mix(c, c * c * (3. - 2. * c), .22) * (1. + brio * (.3 + l)); c *= 1. - .5 * dot(p - .5, p - .5) * 1.4;
  float n = vn(z * 6. + t * .5) * .6 + vn(z * 17. - vec2(0., t * 1.4)) * .4, d = forma * 3.1 - length(z) - n * .34, ve = smoothstep(0., .05, d), filo = exp(-max(d, 0.) * 16.) * smoothstep(-.02, .02, d) * step(forma, .995); // se abre como un iris desde el dado
  float al = ve * op; gl_FragColor = vec4((min(c, 1.) + mix(tono, vec3(1.), filo) * filo * 1.4) * al, al); }`;
export class Cine {
  constructor(m, material, alFallar) {
    this.m = m; this.k = 0; const V = (value) => ({ value }), base = m.base; this.ataques = m.campo.traerAtaques() || [];
    this.esperas = ["rojo", "azul"].map((n) => { const v = video(base, `espera-${n}`, true), tex = new VideoTexture(v); tex.generateMipmaps = false; const x = { v, tex, ok: false }; x.lista = probar(v).then(() => { x.ok = !this.suelto; }); return x; });
    this.u = { a: V(this.esperas[0].tex), b: V(null), t: V(0), mezcla: V(0), forma: V(0), op: V(1), brio: V(0), k: V(0), caja: V(new Vector4(0, 0, 1, 1)), dado: V(new Vector2(0.5, 0.5)), ...Object.fromEntries(["res", "corte", "alta", "eje", "nor", "medida"].map((n) => [n, m.campo.u[n]])) };
    const mat = material(FRAG, this.u); mat.vertexShader = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }"; this.plano = new Mesh(new PlaneGeometry(2, 2), mat); this.plano.renderOrder = 7.2; this.plano.frustumCulled = false; this.plano.visible = false;
    let avisado = false; const falla = () => { if (!avisado && !this.ok && !this.suelto) { avisado = true; alFallar(); } }; this.reloj = setTimeout(falla, 15000); Promise.all(this.esperas.map((x) => x.lista)).catch(falla);
  }
  get ok() { return this.esperas[this.k].ok && !!this.ataques[this.k]?.ok; }
  /** 0, el de fuego; 1, el de hielo. */
  de(k) { if (k === this.k) return; this.parar(); this.k = k; this.u.a.value = this.esperas[k].tex; }
  /** `n.pantalla`: el encuadre. `seg`: null mientras espera o el segundo del ataque que toca. */
  poner(n, t, { seg = null, forma = 1, op = 1, brio = 0, mezcla = seg == null ? 0 : 1 }) {
    const u = this.u, c = n.pantalla; this.plano.visible = !!c && forma > 0.005 && op > 0.005; if (!this.plano.visible) { this.parar(); return; }
    const espera = this.esperas[this.k].v, f = this.ataques[this.k].v; u.b.value = this.ataques[this.k].tex; u.k.value = this.k; u.caja.value.set(c.x, c.y, c.w, c.h); u.dado.value.set(c.dadoX, c.dadoY); u.t.value = t % 600; u.forma.value = forma; u.op.value = op; u.brio.value = brio; u.mezcla.value = mezcla;
    if (mezcla < 1) this.anda(espera); else espera.pause(); if (seg == null) { if (!f.paused) f.pause(); if (f.currentTime && !f.seeking) f.currentTime = 0; return; }
    if (seg < 0.1 && f.currentTime > 0.5) f.currentTime = 0; if (seg < CINE.fin) this.anda(f); const ahora = performance.now(); if (Math.abs(f.currentTime - seg) > 0.22 && !f.seeking && f.seekable.length && f.seekable.end(0) > seg && ahora - (this.salto || 0) > 600) { this.salto = ahora; f.currentTime = seg; } // si el móvil se atasca, se reengancha
  }
  anda(v) { if (v.paused && !v.ended) v.play().catch(() => {}); }
  parar() { const seVeia = this.plano.visible; this.plano.visible = false; for (const x of this.esperas) if (x.ok) x.v.pause(); const f = this.ataques[this.k]; if (seVeia && f?.ok) f.v.pause(); }
  soltar() { this.suelto = true; clearTimeout(this.reloj); for (const { v, tex } of this.esperas) { v.pause(); v.removeAttribute("src"); v.load(); tex.dispose(); } }
}
