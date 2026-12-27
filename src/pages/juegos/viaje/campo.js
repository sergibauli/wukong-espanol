// v64 · El campo de batalla del reto, a pantalla partida: el mundo de fuego y el de hielo en una sola escena (campo-h apaisada, campo-v vertical; en movimiento, cine-campo-h/v)
// y el rayo que separa a los dos rivales. Al tirar ataca el dragón de esa mitad (cine-ataca-rojo/azul, con los mismos tiempos que cine-fuego): `poner` es como el de Cine.
// `Campo.u` (tamaño, corte y sentido de la línea) lo comparte cine.js, el dragón de jade, que en el duelo solo sale si los ataques no cargan.
// En apaisado, quien reta va a la izquierda; en vertical, abajo. Sin WebGL la pantalla partida la dibujan Duelo.jsx y Versus.jsx.
import { Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2, VideoTexture } from "three";
import { probar, video } from "./video.js";

/** `linea()`: distancia con signo, en píxeles, a la línea que parte la pantalla (negativa, el lado de quien reta). */
export const LINEA = /* glsl */ `uniform vec2 res; uniform float corte, alta;
float linea(){ vec2 p = gl_FragCoord.xy / res; return alta > .5 ? (p.y - corte - .06 * (p.x * 2. - 1.)) * res.y : (p.x - corte - .045 * (p.y * 2. - 1.)) * res.x; }`;
const RUIDO = /* glsl */ `precision highp float;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }`;
/** Cada poco más de un segundo, el rayo descarga e ilumina los dos campos. */
const DESCARGA = /* glsl */ `float descarga(float t){ float k = t * .8, n = floor(k), f = fract(k - .3 * az(vec2(n, 3.))); return exp(-f * 7.) * (.65 + .35 * step(.5, fract(f * 11.))); }`;
const SUELO = /* glsl */ `uniform sampler2D foto, vivo, atacaR, atacaA; uniform float t, sube, pulso, hay; uniform vec2 luz, ata;
void main(){
  vec2 p = gl_FragCoord.xy / res; float d = linea(), u = min(res.x, res.y) / 400., k = step(0., d), as = res.x / res.y; vec2 q, e; float suma = ata.x * (1. - k) + ata.y * k, borde = 1.; p.y = 1. - p.y; // aquí, hacia abajo
  if (alta > .5) { // la escena entera, con su frontera bajo el rayo; el ataque llena la mitad
    float s = min(.94, .5506 / as), w = s * as / .5618; q = vec2(clamp(mix(.56, .44, k), w * .5 + .008, .992 - w * .5) + (p.x - .5) * w, .48 + (p.y - .5) * s); float h = as * 1.3333; e = k > .5 ? vec2(p.x, p.y / h + .02) : vec2(p.x, .05 + (p.y - .5) / h);
  } else { // cada dragón a un paso del rayo; lo que falte detrás del rayo, en espejo
    float s = min(.96, as / 1.7778), h = s * 1.7778 / as; q = vec2(k > .5 ? .525 + abs(p.x - .52) * s : .505 - abs(.525 - p.x) * s, (1. - h) * .3 + p.y * h);
    float ex = k > .5 ? abs(.525 + (p.x - .52) * s - .517) / .4219 : (.505 - (.525 - p.x) * s - .061) / .4219; e = vec2(k < .5 && ex > 1. ? 2. - ex : ex, q.y); borde = k > .5 ? smoothstep(1., .86, ex) : smoothstep(0., .14, ex); borde *= 1. - smoothstep(.68, .8, q.y) * (k > .5 ? smoothstep(.14, .02, .525 + (p.x - .52) * s - .517 < 0. ? 0. : ex) : smoothstep(.86, .98, ex)); } // el suelo no se refleja
  float vv = smoothstep(.98, .7, p.y) * (1. - hay); q.x += sin(t * 1.15 + q.y * 5. + k * 2.) * .003 * vv; vec2 aire = (vec2(vn(q * vec2(24., 20.) + vec2(0., t * 1.7)), vn(q * vec2(20., 24.) + vec2(9., t * 1.9))) - .5) * .0035; q += aire * (1. - hay * .6); e += aire * .8;
  q = clamp(q, .001, .999); q.y = 1. - q.y; e = clamp(e, .002, .998); e.y = 1. - e.y; vec3 c = mix(texture2D(foto, q).rgb, texture2D(vivo, q).rgb, hay); vec3 tono = mix(vec3(1., .42, .10), vec3(.22, .60, 1.), k); float mio = mix(luz.x, luz.y, k);
  if (suma > .002) { float n = vn(p * vec2(as, 1.) * 5. + t * .6) * .6 + vn(p * vec2(as, 1.) * 13. - t) * .4, w = clamp(abs(d) / (res.y * .5), 0., 1.) * .62 + n * .38, m = alta > .5 ? smoothstep(w - .09, w + .09, suma * 1.2 - .1) : suma * borde; c = mix(c, k > .5 ? texture2D(atacaA, e).rgb : texture2D(atacaR, e).rgb, m); if (alta > .5) c += tono * m * (1. - m) * 3.4; } // en vertical sale del rayo ardiendo, o helándose
  float l = dot(c, vec3(.3, .55, .15)); p.y = 1. - p.y;
  c += tono * pow(l, 2.4) * (.08 + .34 * vn(vec2(t * 2.3, k * 7.))) * mio; c = mix(vec3(l) * tono * .55, c, .55 + .45 * min(mio, 1.)) * (.34 + .72 * mio);
  for (float i = 0.; i < 3.; i++) { // brasas que suben a un lado y escarcha al otro
    vec2 g = p * vec2(as, 1.) * (5. + i * 4.) + vec2(sin(t * .8 + p.y * 6. + i) * .25, t * (.55 + i * .28) * (k * 1.5 - 1.)), n = floor(g); float h = az(n + i * 17. + k * 31.), h2 = fract(h * 91.7); vec2 e = fract(g) - vec2(.2 + .6 * h, .2 + .6 * h2);
    c += mix(vec3(1., .55, .15), vec3(.65, .90, 1.), k) * exp(-dot(e, e) * (700. - 420. * h2)) * step(.52, h) * (.6 + .5 * sin(t * 4. + h * 50.)) * (.5 + mio); }
  float des = descarga(t); c *= 1. + des * .55 * exp(-abs(d) / (240. * u)); c += mix(vec3(1., .45, .12), vec3(.25, .55, 1.), k) * exp(-abs(d) / (74. * u)) * (.24 + pulso * .4 + des * .34); c *= 1. - .35 * dot(p - .5, p - .5) * 2.;
  float al = sube; gl_FragColor = vec4(c * al, al); }`;
const RAYO = /* glsl */ `uniform float t, sube, pulso;
float quiebro(float s, float n, float a){ float r = 0., k = 1.; for (int i = 0; i < 5; i++) { r += (vn(vec2(s * k * .9 + n * 13., a + k * 3.)) - .5) / k; k *= 2.05; } return r; }
float zigzag(float s, float n, float a){ return vn(vec2(s * 1.4 + n * 13., a)) - .5 + (vn(vec2(s * 3.6 + n * 7., a + 5.)) - .5) * .46 + (vn(vec2(s * 9. + n * 3., a + 9.)) - .5) * .10; }
void main(){
  float d = linea(), u = min(res.x, res.y) / 400.; if (abs(d) > 230. * u) discard;
  float s = (alta > .5 ? gl_FragCoord.x : gl_FragCoord.y) / (90. * u), L = (alta > .5 ? res.x : res.y) / (90. * u), k = step(0., d), paso = floor(t * 18.), ver = step(abs(s / L - .5) * 2., sube * 1.02), des = descarga(t), brio = 1. + pulso * 1.6 + des * 1.1;
  vec3 frio = vec3(.26, .58, 1.), cal = vec3(1., .40, .07), lado = mix(cal, frio, smoothstep(-26. * u, 26. * u, d)), c = vec3(0.);
  float llama = vn(vec2(s * 5., abs(d) / (13. * u) - t * 5.)) * .6 + vn(vec2(s * 11., abs(d) / (6. * u) - t * 8.)) * .4; // el muro: a un lado arde, al otro se hiela
  c += lado * pow(max(0., llama * 1.35 - abs(d) / ((40. + 34. * pulso + 20. * des) * u)), 1.6) * .85;
  float o = quiebro(s, 1., t * 1.6 + az(vec2(paso, 1.)) * .7) * 58. * u, a = abs(d - o), chasca = .7 + .3 * az(vec2(paso, 7.));
  c += lado * exp(-a / (17. * u)) * .62 * brio + mix(vec3(1., .85, .55), vec3(.72, .88, 1.), k) * exp(-a / (4.2 * u)) * .75 * chasca * brio + vec3(1.) * smoothstep(2.9 * u * (.7 + .3 * brio), .7 * u, a) * 1.5;
  for (float i = 0.; i < 3.; i++) { // hebras que se enroscan en el tronco
    float w = o + (sin(s * (3.1 + i) + t * (7. + i * 3.) + i * 2.1) * 15. + zigzag(s * 1.2, i + 21., floor(t * (15. + i * 4.))) * 58.) * u, b = abs(d - w); c += (lado * exp(-b / (6. * u)) * .5 + vec3(.92, .96, 1.) * smoothstep(1.5 * u, .4 * u, b) * .9) * (.45 + .55 * az(vec2(floor(s * 2.) + i * 5., paso))); }
  for (float i = 0.; i < 6.; i++) { // ramas que nacen del tronco, se internan en cada campo y se apagan
    float v = t * (3.2 + i * .55) + i * .37, f = floor(v), h = az(vec2(f, i + 3.)), w = s - h * L, dir = mod(i, 2.) > .5 ? 1. : -1., x = w * (az(vec2(i, f)) > .5 ? 1. : -1.), largo = 1.2 + 1.7 * az(vec2(f, i + 11.)); if (x < 0. || x > largo) continue;
    float vida = 1. - fract(v), b = abs(d - o * (1. - x / largo) - dir * x * (62. + 34. * h) * u - zigzag(s * 1.5, i + 5., f) * 52. * u * min(1., x * 2.5)); c += (mix(cal, frio, step(0., dir)) * exp(-b / (8. * u)) * .95 + vec3(1.) * smoothstep(2.1 * u * (1.2 - .7 * x / largo), .4 * u, b) * 1.2) * smoothstep(largo, .2, x) * vida * (.6 + .4 * az(vec2(paso, i))); }
  float nudo = floor(s * 1.3 + .5) / 1.3, chispa = step(.72, az(vec2(nudo * 7., floor(t * 7.)))), r = length(vec2((s - nudo) * 90. * u, d - o)); c += (lado * .9 + .5) * exp(-r / (11. * u)) * chispa * 1.3; // donde salta el arco
  vec2 g = vec2(s * 3.4, d / (26. * u)) + vec2(0., -sign(d) * t * 2.6), n = floor(g); float h = az(n + k * 9.); vec2 e = fract(g) - vec2(.5 + .4 * (h - .5), .5); c += mix(vec3(1., .75, .35), vec3(.75, .92, 1.), k) * exp(-dot(e, e) * 190.) * step(.66, h) * smoothstep(150. * u, 20. * u, abs(d)) * 1.7;
  c *= ver * smoothstep(230. * u, 150. * u, abs(d)); gl_FragColor = vec4(c, min(1., max(c.r, max(c.g, c.b)) * .5)); }`;
const FUEGOS = /* glsl */ `uniform float t, sube, fiesta, gana;
void main(){ // fuegos artificiales sobre la mitad de quien gana
  vec2 p = gl_FragCoord.xy, c0; float d = linea(), u = min(res.x, res.y) / 400., k = step(0., d); vec3 c = vec3(0.); if (k != gana) discard;
  for (float i = 0.; i < 5.; i++) {
    float v = t * .62 + i * .37, n = floor(v), f = fract(v), h = az(vec2(n, i + 2.)), h2 = az(vec2(i, n + 5.)); c0 = alta > .5 ? vec2(.12 + .76 * h, (gana > .5 ? .72 : .26) + .20 * h2) * res : vec2((gana > .5 ? .58 : .06) + .36 * h, .62 + .30 * h2) * res;
    vec2 e = p - c0 + vec2(0., f * f * 46. * u); float r = length(e), R = (46. + 44. * h2) * u * (1. - exp(-f * 5.)), g = (atan(e.y, e.x) + h) / 6.2832 * 22., s = abs(fract(g) - .5) / 22. * 6.2832 * r, x = r - R * (.82 + .18 * az(vec2(floor(g), n)));
    vec3 col = mix(vec3(1., .72, .28), gana > .5 ? vec3(.45, .80, 1.) : vec3(1., .36, .20), step(.55, h)); c += (col * exp(-s / (1.7 * u)) + vec3(1., .95, .8) * exp(-s / (.7 * u))) * (exp(-max(x, 0.) / (1.4 * u)) * exp(min(x, 0.) / (17. * u))) * pow(1. - f, 1.4) * 1.5 + col * exp(-r / (16. * u)) * exp(-f * 16.) * 1.6; }
  c *= fiesta; gl_FragColor = vec4(c, min(1., max(c.r, max(c.g, c.b)) * .3)); }`;

export class Campo {
  constructor(mesa, base, quieto) {
    const V = (value) => ({ value }); this.mesa = mesa; this.base = base; this.quieto = quieto; this.meta = 0.5; this.brillo = [1, 1];
    this.u = { res: V(new Vector2(1, 1)), corte: V(0.5), alta: V(0), lado: V(0), t: V(1.2), sube: V(0), pulso: V(0), foto: V(null), vivo: V(null), atacaR: V(null), atacaA: V(null), hay: V(0), ata: V(new Vector2()), fiesta: V(0), gana: V(0), luz: V(new Vector2(1, 1)) };
    const pon = (frag, orden) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${RUIDO}\n${DESCARGA}\n${LINEA}\n${frag}`, uniforms: this.u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.frustumCulled = false; o.renderOrder = orden; o.visible = false; mesa.camara.add(o); return o; };
    this.suelo = pon(SUELO, 4); this.rayo = pon(RAYO, 7.6); this.fuegos = pon(FUEGOS, 7.4); this.piezas = [this.suelo, this.rayo, this.fuegos];
  }
  /** Se descarga al acercarse a un reto o, como tarde, al abrirse; al girar el móvil, la otra escena. Primero la foto y encima, cuando corre, el vídeo. */
  preparar() {
    const v = (this.mesa.w || innerWidth) < (this.mesa.h || innerHeight) * 0.9 ? "v" : "h", u = this.u; if (!this.quieto && !navigator.connection?.saveData && !this.ataques) this.ataques = ["rojo", "azul"].map((n, i) => { const x = this.pelicula(`ataca-${n}`, false, () => { u[i ? "atacaA" : "atacaR"].value = x.tex; }); return x; });
    if (this.pide === v) return; this.pide = v;
    new TextureLoader().loadAsync(`${this.base}juegos/viaje/campo-${v}.webp`).then((x) => { if (this.suelto || this.pide !== v) return x.dispose(); u.foto.value?.dispose(); u.foto.value = x; if (this.si) this.abrir(true); this.mesa.pedir(); }).catch(() => { this.pide = null; });
    if (!this.ataques) return; this.tira(this.fondo); u.hay.value = 0; const x = (this.fondo = this.pelicula(`campo-${v}`, true, () => { if (this.fondo === x) u.vivo.value = x.tex; }));
  }
  pelicula(n, bucle, alListo) { const v = video(this.base, n, bucle), x = { v, ok: false }; probar(v).then(() => { if (x.fuera) return; x.tex = new VideoTexture(v); x.tex.generateMipmaps = false; x.ok = true; alListo(); this.mesa.pedir(); }).catch(() => {}); return x; }
  tira(x) { if (!x) return; x.fuera = true; x.ok = false; x.v.pause(); x.v.removeAttribute("src"); x.v.load(); x.tex?.dispose(); }
  /** ¿Pueden atacar los dragones del campo? Si no, ataca el de jade (cine.js). */
  get ok() { return !!this.ataques?.every((x) => x.ok) && !!this.u.foto.value; }
  /** Como Cine.poner: `seg`, null mientras se espera la tirada o el segundo del ataque que toca. */
  poner(_, t, { seg = null }) {
    if (this.toca == null || seg == null) return; const a = this.ataques[this.toca]; if (seg > 3.8) return;
    if (!this.lanza) { this.lanza = true; a.v.currentTime = 0; } if (a.v.paused && !a.v.ended) a.v.play().catch(() => {});
    const ahora = performance.now(); if (Math.abs(a.v.currentTime - seg) > 0.22 && !a.v.seeking && a.v.seekable.length && a.v.seekable.end(0) > seg && ahora - (this.salto || 0) > 600) { this.salto = ahora; a.v.currentTime = seg; }
  }
  parar() {}
  abrir(si) { this.preparar(); this.si = si; if (!si || !this.abierto) { this.u.sube.value = si && this.quieto ? 1 : 0; this.u.corte.value = this.meta = 0.5; this.brillo = [1, 1]; this.u.luz.value.set(1, 1); this.u.ata.value.set(0, 0); this.toca = null; this.lanza = false; } this.abierto = si && !!this.u.foto.value; this.suelo.visible = this.abierto; this.rayo.visible = si; if (!si) { this.fuegos.visible = false; this.u.lado.value = 0; for (const x of [this.fondo, ...(this.ataques || [])]) x?.v.pause(); } this.mesa.pedir(); }
  /** `k`: quién ataca (0 reta, 1 rival) o null. La línea cede un poco ante él y su lado se enciende. */
  turno(k) { const a = 0.03; this.meta = k == null ? 0.5 : k ? 0.5 - a : 0.5 + a; this.brillo = k == null ? [1, 1] : k ? [0.42, 1.12] : [1.12, 0.42]; this.u.lado.value = k == null ? 0 : k ? 1 : -1; this.toca = k; this.lanza = false; if (k != null && this.ok) { const v = this.ataques[k].v; v.pause(); v.currentTime = 0; } if (this.quieto) this.fijar(); }
  /** El lado que gana empuja la línea y su dragón vuelve a rugir entre fuegos artificiales. */
  ganar(k) { this.turno(k); this.brillo = k ? [0.22, 1.15] : [1.15, 0.22]; this.u.lado.value = 0; this.golpe(1.6); this.u.gana.value = k; this.u.fiesta.value = 0; this.fuegos.visible = !this.quieto; if (this.quieto) return this.fijar(); if (this.ok) { this.lanza = true; this.ataques[k].v.play().catch(() => {}); } }
  golpe(f = 1) { if (!this.quieto) this.u.pulso.value = Math.max(this.u.pulso.value, f); }
  fijar() { this.u.corte.value = this.meta; this.u.luz.value.set(...this.brillo); this.mesa.pedir(); }
  /** Cada fotograma. El tamaño real del lienzo, porque gl_FragCoord va en píxeles de verdad. */
  mover(t, dt, lienzo) {
    const u = this.u; u.res.value.set(lienzo.width, lienzo.height); if (!this.si) return; const alta = lienzo.width < lienzo.height * 0.9 ? 1 : 0; if (alta !== u.alta.value) { u.alta.value = alta; this.preparar(); } if (this.quieto) return; if (this.fuegos.visible) u.fiesta.value = Math.min(1, u.fiesta.value + dt * 1.6);
    const k = 1 - Math.exp(-dt * 5), l = u.luz.value; u.t.value = t % 600; u.sube.value = Math.min(1, u.sube.value + dt * 2.4); u.pulso.value *= Math.exp(-dt * 3.2); u.corte.value += (this.meta - u.corte.value) * k; l.x += (this.brillo[0] - l.x) * k; l.y += (this.brillo[1] - l.y) * k; const f = this.fondo;
    if (f?.ok) { if (f.v.paused) f.v.play().catch(() => {}); if (f.v.currentTime > 0) u.hay.value = Math.min(1, u.hay.value + dt * 2); }
    ["x", "y"].forEach((e, i) => { const v = this.ataques?.[i].v, va = this.ok && this.toca === i && (alta || (this.lanza && !v.ended && v.currentTime < v.duration - 0.35)) ? 1 : 0; u.ata.value[e] += Math.sign(va - u.ata.value[e]) * Math.min(Math.abs(va - u.ata.value[e]), dt * (va && this.lanza ? 7 : 2.6)); });
  }
  soltar() { this.suelto = true; this.u.foto.value?.dispose(); for (const x of [this.fondo, ...(this.ataques || [])]) this.tira(x); for (const o of this.piezas) { o.geometry.dispose(); o.material.dispose(); } }
}
