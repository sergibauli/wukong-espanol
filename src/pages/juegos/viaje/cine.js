// v55 · La cinemática del dado: el vídeo del dueño (dragón que se carga, sopla un remolino de fuego, estalla y ruge) montado en tres clips:
// cine-espera (bucle de ida y vuelta), cine-fuego (la tirada, a 36 fps) y cine-gloria (bucle final, para el ganador del duelo). Va en un plano detrás del dado 3D, que flota
// en el centro del remolino. Si el navegador no puede reproducirlo, `alFallar` carga el dragón de malla (dragon.js).
import { LINEA } from "./campo.js";
import { Mesh, PlaneGeometry, VideoTexture } from "three";
/** Segundos de cine-fuego: abre la boca, sale el chorro, llega al dado, estalla y se acaba. */
export const CINE = { boca: 0.42, chorro: 0.8, prende: 1.03, estalla: 2.6, fin: 3.7, ALTO: 16 / 9, foco: 0.665 };
const FRAG = /* glsl */ `${LINEA} uniform float lado; uniform sampler2D a, b; uniform float t, mezcla, forma, op, tono, brio, anchos;
vec3 cine(vec2 q){ return mix(texture2D(a, q).rgb, texture2D(b, q).rgb, mezcla); }
void main(){ vec2 q = vec2((v.x - .5) * anchos + .5, v.y), p = (q - vec2(.5, 1. - .665)) * vec2(1., 1.778); vec3 c = cine(clamp(q, 0., 1.));
  if (anchos > 1.) { float fuera = max(-q.x, q.x - 1.), m = smoothstep(.0, .17, -fuera); if (m < 1.) { // en apaisado la escena sigue a los lados: el cielo del vídeo, desenfocado
    vec3 s = vec3(0.); float w = 0.; for (float i = 0.; i < 7.; i++) { float y = .04 + i * .153, x = .015 + .10 * fract(i * .618), k = exp(-(q.y - y) * (q.y - y) * 13.); s += k * cine(vec2(q.x < .5 ? x : 1. - x, y)); w += k; } s /= w;
    float hum = vn(p * 1.7 + vec2(t * .05, -t * .03)) * .6 + vn(p * 4.3 - vec2(t * .08, t * .05)) * .4; s = mix(vec3(.045, .030, .16), s, .55 * exp(-max(fuera, 0.) * 1.3)) * (.55 + .9 * hum); for (float k = 0.; k < 2.; k++) { vec2 g = p * (5. + k * 4.) + vec2(sin(t * .7 + p.y * 3.) * .12, -t * (.35 + .5 * mezcla) - k * 9.), i = floor(g); float h = fract(sin(dot(i, vec2(127.1, 311.7)) + k) * 43758.5), h2 = fract(h * 91.7); vec2 e = fract(g) - vec2(.25 + .5 * h, .25 + .5 * h2); s += vec3(1., .62, .24) * exp(-dot(e, e) * (900. - 500. * h2)) * step(.45, h) * (.5 + .5 * sin(t * 3. + h * 40.)) * (.9 + mezcla * 1.4); } c = mix(s, c, m); } }
  c += vec3(1., .72, .30) * (exp(-dot(p, p) * 26.) * .55 + exp(-dot(p, p) * 7.) * .16) * (.55 + brio * 3.) * (1. - mezcla);
  float verde = smoothstep(.06, .30, (c.g - c.r) / max(c.g, .05)) * smoothstep(.0, .12, c.g - c.b * .72); // en el duelo, quien reta tiene el dragón rojo (1) y el rival, el azul (−1)
  vec3 r = mix(c, vec3(c.g * 1.25, c.r * .55 + c.g * .06, c.b * .42), verde); if (tono < 0.) r = mix(c, vec3(c.r * .35 + c.b * .10, c.g * .58 + c.b * .10, c.g * 1.22 + c.b * .15), verde); c = mix(c, r, abs(tono));
  float l = dot(c, vec3(.3, .6, .1)); c = mix(c, c * c * (3. - 2. * c), .25) * (1. + brio * (.35 + l));
  float n = vn(p * 6. + t * .5) * .6 + vn(p * 17. - vec2(0., t * 1.4)) * .4, d = forma * (1.5 + anchos * .5) - length(p) - n * .34, ve = smoothstep(0., .05, d), filo = exp(-max(d, 0.) * 16.) * smoothstep(-.02, .02, d) * step(forma, .995); // se abre como un iris de fuego desde el dado
  float al = ve * op; if (lado != 0.) { float d = linea() * lado, u = min(res.x, res.y) / 400.; al *= smoothstep(-1., 10. * u, d); } // en el duelo, cada dragón en su mitad
  vec3 f = mix(vec3(1., .40, .06), vec3(1., .92, .6), filo);
  gl_FragColor = vec4((c + f * filo * 1.4) * al, al); }`;
const video = (base, n, bucle) => {
  const v = document.createElement("video"); v.muted = v.defaultMuted = v.playsInline = true; v.loop = bucle; v.preload = "auto"; v.crossOrigin = "anonymous"; for (const a of ["muted", "playsinline", "webkit-playsinline"]) v.setAttribute(a, ""); v.setAttribute("x5-video-player-type", "h5-page");
  v.src = `${base}juegos/viaje/cine-${n}.mp4`; return v;
};
/** Arranca el vídeo en silencio para saber si de verdad corre aquí (ahorro de batería, navegadores que lo secuestran…). */
const probar = (v) => new Promise((ok, mal) => { v.addEventListener("error", mal, { once: true }); const mira = () => { if (v.currentTime > 0.04) { v.removeEventListener("timeupdate", mira); v.pause(); v.currentTime = 0; ok(); } }; v.addEventListener("timeupdate", mira); v.play().catch(mal); });

export class Cine {
  constructor(m, material, alFallar) {
    this.ok = false; this.espera = video(m.base, "espera", true); this.fuego = video(m.base, "fuego", false); this.meta = 0; const V = (value) => ({ value }), tex = (v) => { const x = new VideoTexture(v); x.generateMipmaps = false; return x; }; this.texturas = [tex(this.espera), tex(this.fuego)];
    this.u = { a: V(this.texturas[0]), b: V(this.texturas[1]), t: V(0), mezcla: V(0), forma: V(0), op: V(1), tono: V(0), brio: V(0), anchos: V(1), ...Object.fromEntries(["res", "corte", "alta", "lado"].map((k) => [k, m.campo.u[k]])) }; this.plano = new Mesh(new PlaneGeometry(1, 1), material(FRAG, this.u)); this.plano.renderOrder = 7.2; this.plano.frustumCulled = false; this.plano.visible = false;
    let avisado = false; const falla = () => { if (!avisado && !this.ok && !this.suelto) { avisado = true; alFallar(); } }; this.reloj = setTimeout(falla, 15000);
    probar(this.espera).then(() => probar(this.fuego)).then(() => { this.ok = !this.suelto; clearTimeout(this.reloj); }).catch(falla);
  }
  /** Coloca el plano para que el centro del remolino quede en `n` ({ x, y, ancho, anchos }, en lados del dado). `seg`: null mientras espera o el segundo de cine-fuego que toca. */
  poner(n, t, { seg = null, forma = 1, op = 1, brio = 0, mezcla = seg == null ? 0 : 1 }) {
    const h = n.ancho * CINE.ALTO, u = this.u; this.plano.visible = forma > 0.005 && op > 0.005; if (!this.plano.visible) { this.parar(); return; }
    this.plano.scale.set(n.ancho * n.anchos, h, 1); this.plano.position.set(n.x, n.y + (CINE.foco - 0.5) * h, -0.05); u.t.value = t; u.forma.value = forma; u.op.value = op; u.brio.value = brio; u.mezcla.value = mezcla; u.anchos.value = n.anchos;
    if (mezcla < 1) this.anda(this.espera); else this.espera.pause(); if (seg == null) { if (!this.fuego.paused) this.fuego.pause(); return; }
    const f = this.fuego; this.meta = seg; if (seg < 0.1 && f.currentTime > 0.5) f.currentTime = 0; if (seg < CINE.fin) this.anda(f); const ahora = performance.now(); if (Math.abs(f.currentTime - seg) > 0.22 && !f.seeking && ahora - (this.salto || 0) > 600) { this.salto = ahora; f.currentTime = seg; } // si el móvil se atasca, se reengancha
  }
  anda(v) { if (v.paused && !v.ended) v.play().catch(() => {}); }
  parar() { this.plano.visible = false; if (!this.ok) return; this.espera.pause(); this.fuego.pause(); if (this.fuego.currentTime) this.fuego.currentTime = 0; }
  soltar() { this.suelto = true; this.ok = false; clearTimeout(this.reloj); for (const v of [this.espera, this.fuego]) { v.pause(); v.removeAttribute("src"); v.load(); } for (const x of this.texturas) x.dispose(); }
}
