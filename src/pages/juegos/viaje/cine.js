// v64 · La cinemática del dado: los vídeos del dueño (el dragón de jade vela el dado; toma aire, se lanza y sopla un remolino de fuego, estalla y ruge) en dos clips:
// cine-espera (bucle) y cine-fuego (la tirada). El cielo de detrás (cielo-4 con nubes y rayos) está fundido en los propios vídeos. En el duelo atacan los dragones del campo (campo.js). Va en un plano detrás del dado 3D, que flota
// en el centro del remolino. Si el navegador no puede reproducirlo, `alFallar` carga el dragón de malla (dragon.js).
import { LINEA } from "./campo.js";
import { probar, video } from "./video.js";
import { Mesh, PlaneGeometry, VideoTexture } from "three";
/** Segundos de cine-fuego: abre la boca, sale el chorro, llega al dado, estalla y se acaba. */
export const CINE = { boca: 0.5, chorro: 1.3, prende: 1.5, estalla: 2.8, fin: 3.9, ALTO: 16 / 9, foco: 0.665 };
const FRAG = /* glsl */ `${LINEA} uniform float lado; uniform sampler2D a, b, cielo; uniform float t, mezcla, forma, op, tono, brio, anchos;
vec3 cine(vec2 q){ return mix(texture2D(a, q).rgb, texture2D(b, q).rgb, mezcla); }
void main(){ vec2 q = vec2((v.x - .5) * anchos + .5, v.y), p = (q - vec2(.5, 1. - .665)) * vec2(1., 1.778); vec3 c = cine(clamp(q, 0., 1.));
  if (anchos > 1.) { float fuera = max(-q.x, q.x - 1.), llama = vn(vec2(q.x * 9., q.y * 6. - t * 2.6)) * .6 + vn(vec2(q.x * 21., q.y * 13. - t * 4.4)) * .4, m = smoothstep(.0, mix(.12, .20, mezcla), -fuera - llama * .20 * mezcla); if (m < 1.) { // en apaisado, el cielo que lleva el vídeo (cielo-4, mismo encuadre y mismo color) sigue a los lados, con nubes, relámpagos y brasas
    float bajo = smoothstep(.55, .05, q.y); vec2 g = vec2(q.x * .5625, q.y), w = vec2(.36 + (q.x - .5) * .2637, clamp(q.y, .004, .996)); float hum = vn(g * 4. + vec2(t * .10, 0.)) * .6 + vn(g * 9. - vec2(t * .14, t * .06)) * .4; w += vec2(hum - .5, .5 * (vn(g * 4.6 - vec2(0., t * .1)) - .5)) * .03 * bajo * smoothstep(-.1, .3, fuera);
    vec3 n = texture2D(cielo, w).rgb; n = n * n * .80 + n * .12; float luz = 0.;
    for (float i = 0.; i < 2.; i++) { float k = t * (.4 + 1.1 * mezcla) + i * .53, e = floor(k), h = fract(sin(e * 91.7 + i * 37.) * 4375.85), v = exp(-fract(k) * 8.) * (.55 + .45 * step(.5, fract(fract(k) * 13.))) * step(.45 - .45 * mezcla, h); if (v < .01) continue;
      float lado = i < .5 ? -.12 - .5 * h : 1.12 + .5 * h, x = lado * .5625 + (vn(vec2(g.y * 5., e)) - .5) * .22 + (vn(vec2(g.y * 19., e + 7.)) - .5) * .07 + (vn(vec2(g.y * 60., e)) - .5) * .018, dx = abs(g.x - x); n += (vec3(.55, .60, 1.) * exp(-dx * 34.) * .6 + vec3(.9, .94, 1.) * smoothstep(.0045, .001, dx) * 1.3) * smoothstep(.28 + .3 * h, .40 + .3 * h, g.y) * v; luz += v * exp(-dx * 2.6); }
    n *= 1. + luz * (.8 + hum); n += vec3(.50, .20, .05) * mezcla * bajo * (.12 + .5 * hum);
    for (float k = 0.; k < 2.; k++) { vec2 j = p * (5. + k * 4.) + vec2(sin(t * .7 + p.y * 3.) * .12, -t * (.35 + .5 * mezcla) - k * 9.), i = floor(j); float h = fract(sin(dot(i, vec2(127.1, 311.7)) + k) * 43758.5), h2 = fract(h * 91.7); vec2 e = fract(j) - vec2(.25 + .5 * h, .25 + .5 * h2); n += vec3(1., .62, .24) * exp(-dot(e, e) * (900. - 500. * h2)) * step(.45, h) * (.5 + .5 * sin(t * 3. + h * 40.)) * (.7 + mezcla * 1.4); } n += vec3(1., .40, .08) * mezcla * exp(-max(fuera + .1, 0.) * 5.5) * smoothstep(1., .1, q.y) * (.16 + .5 * llama * llama); // y el resplandor del fuego se derrama fuera
    c = mix(min(n, 1.), c, m); } }
  c += vec3(1., .72, .30) * (exp(-dot(p, p) * 26.) * .55 + exp(-dot(p, p) * 7.) * .16) * (.55 + brio * 3.) * (1. - mezcla);
  float verde = smoothstep(.06, .30, (c.g - c.r) / max(c.g, .05)) * smoothstep(.0, .12, c.g - c.b * .72); // en el duelo, quien reta tiene el dragón rojo (1) y el rival, el azul (−1)
  vec3 r = mix(c, vec3(c.g * 1.25, c.r * .55 + c.g * .06, c.b * .42), verde); if (tono < 0.) r = mix(c, vec3(c.r * .35 + c.b * .10, c.g * .58 + c.b * .10, c.g * 1.22 + c.b * .15), verde); c = mix(c, r, abs(tono));
  float l = dot(c, vec3(.3, .6, .1)); c = mix(c, c * c * (3. - 2. * c), .25) * (1. + brio * (.35 + l));
  float n = vn(p * 6. + t * .5) * .6 + vn(p * 17. - vec2(0., t * 1.4)) * .4, d = forma * (1.5 + anchos * .5) - length(p) - n * .34, ve = smoothstep(0., .05, d), filo = exp(-max(d, 0.) * 16.) * smoothstep(-.02, .02, d) * step(forma, .995); // se abre como un iris de fuego desde el dado
  float al = ve * op; if (lado != 0.) { float d = linea() * lado, u = min(res.x, res.y) / 400.; al *= smoothstep(-1., 10. * u, d); } // en el duelo, cada dragón en su mitad
  vec3 f = mix(vec3(1., .40, .06), vec3(1., .92, .6), filo);
  gl_FragColor = vec4((c + f * filo * 1.4) * al, al); }`;
export class Cine {
  constructor(m, material, alFallar) {
    this.ok = false; this.m = m; this.espera = video(m.base, "espera", true); this.fuego = video(m.base, "fuego", false); this.meta = 0; const V = (value) => ({ value }), tex = (v) => { const x = new VideoTexture(v); x.generateMipmaps = false; return x; }; this.texturas = [tex(this.espera), tex(this.fuego)];
    this.u = { a: V(this.texturas[0]), b: V(this.texturas[1]), cielo: V(null), t: V(0), mezcla: V(0), forma: V(0), op: V(1), tono: V(0), brio: V(0), anchos: V(1), ...Object.fromEntries(["res", "corte", "alta", "lado"].map((k) => [k, m.campo.u[k]])) }; this.plano = new Mesh(new PlaneGeometry(1, 1), material(FRAG, this.u)); this.plano.renderOrder = 7.2; this.plano.frustumCulled = false; this.plano.visible = false;
    let avisado = false; const falla = () => { if (!avisado && !this.ok && !this.suelto) { avisado = true; alFallar(); } }; this.reloj = setTimeout(falla, 15000);
    probar(this.espera).then(() => probar(this.fuego)).then(() => { this.ok = !this.suelto; clearTimeout(this.reloj); }).catch(falla);
  }
  /** Coloca el plano para que el centro del remolino quede en `n` ({ x, y, ancho, anchos }, en lados del dado). `seg`: null mientras espera o el segundo de cine-fuego que toca. */
  poner(n, t, { seg = null, forma = 1, op = 1, brio = 0, mezcla = seg == null ? 0 : 1 }) {
    const h = n.ancho * CINE.ALTO, u = this.u; u.cielo.value ||= this.m.fondo?.cielos?.[3] || null; this.plano.visible = forma > 0.005 && op > 0.005; if (!this.plano.visible) { this.parar(); return; }
    this.plano.scale.set(n.ancho * n.anchos, h, 1); this.plano.position.set(n.x, n.y + (CINE.foco - 0.5) * h, -0.05); u.t.value = t; u.forma.value = forma; u.op.value = op; u.brio.value = brio; u.mezcla.value = mezcla; u.anchos.value = n.anchos;
    if (mezcla < 1) this.anda(this.espera); else this.espera.pause(); if (seg == null) { if (!this.fuego.paused) this.fuego.pause(); return; }
    const f = this.fuego; this.meta = seg; if (seg < 0.1 && f.currentTime > 0.5) f.currentTime = 0; if (seg < CINE.fin) this.anda(f); const ahora = performance.now(); if (Math.abs(f.currentTime - seg) > 0.22 && !f.seeking && f.seekable.length && f.seekable.end(0) > seg && ahora - (this.salto || 0) > 600) { this.salto = ahora; f.currentTime = seg; } // si el móvil se atasca, se reengancha
  }
  anda(v) { if (v.paused && !v.ended) v.play().catch(() => {}); }
  parar() { this.plano.visible = false; if (!this.ok) return; this.espera.pause(); this.fuego.pause(); if (this.fuego.currentTime) this.fuego.currentTime = 0; }
  soltar() { this.suelto = true; this.ok = false; clearTimeout(this.reloj); for (const v of [this.espera, this.fuego]) { v.pause(); v.removeAttribute("src"); v.load(); } for (const x of this.texturas) x.dispose(); }
}
