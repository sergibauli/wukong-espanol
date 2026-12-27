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
/** La frontera de verdad: la línea, mordida por el fuego y el hielo. En la lucha se retuerce mucho más. Nada recto entre los dos. */
const FRENTE = /* glsl */ `uniform float t, sube, pulso, lucha, empuje; uniform vec2 onda;
float fb(vec2 p){ float r = 0., k = .5; for (int i = 0; i < 4; i++) { r += k * vn(p); p = p * 2.03 + vec2(17., 9.); k *= .5; } return r / .9375; }
float frente(){ float u = min(res.x, res.y) / 400., s = (alta > .5 ? gl_FragCoord.x : gl_FragCoord.y) / (100. * u); float L = (alta > .5 ? res.x : res.y) / (100. * u), cen = exp(-pow((s / L - .5) * 2.8, 2.)), lengua = pow(vn(vec2(s * 1.15 + 3., t * .8)), 1.6) * 1.15 + vn(vec2(s * 3.3 + 7., t * 1.9)) * .32 - .42; // quien empuja se clava en el campo del otro a lenguas
  return linea() - empuje * u * (150. * lengua + 74. * cen - 24.) + ((vn(vec2(s * .9, t * .5)) - .5) * (74. + 40. * lucha) + (vn(vec2(s * 2.6 + 9., t * 1.1)) - .5) * (40. + 22. * lucha) + (vn(vec2(s * 7. + 4., t * 2.2)) - .5) * 16.) * u; }`;
/** Cada poco más de un segundo, el rayo descarga e ilumina los dos campos. */
const DESCARGA = /* glsl */ `float descarga(float t){ float k = t * .8, n = floor(k), f = fract(k - .3 * az(vec2(n, 3.))); return exp(-f * 7.) * (.65 + .35 * step(.5, fract(f * 11.))); }`;
const SUELO = /* glsl */ `uniform sampler2D foto, vivo, atacaR, atacaA; uniform float hay; uniform vec2 luz, ata;
void main(){
  vec2 p = gl_FragCoord.xy / res; float d = frente(), u = min(res.x, res.y) / 400., kk = step(0., d), k = step(0., d + (corte - .5) * (alta > .5 ? res.y : res.x)), as = res.x / res.y; vec2 q, e; float suma = ata.x * (1. - k) + ata.y * k, borde = 1.; p.y = 1. - p.y; // aquí, hacia abajo
  if (alta > .5) { // la escena entera, con su frontera bajo el rayo; el ataque llena la mitad
    float s = min(.94, .5506 / as), w = s * as / .5618; q = vec2(clamp(mix(.56, .44, k), w * .5 + .008, .992 - w * .5) + (p.x - .5) * w, .48 + (p.y - .5) * s); float h = as * 1.3333; e = k > .5 ? vec2(p.x, p.y / h + .02) : vec2(p.x, .05 + (p.y - .5) / h);
  } else { // cada dragón a un paso del rayo; lo que falte detrás del rayo, en espejo
    float s = min(.96, as / 1.7778), h = s * 1.7778 / as; q = vec2(k > .5 ? .525 + abs(p.x - .52) * s : .505 - abs(.525 - p.x) * s, (1. - h) * .3 + p.y * h);
    float ex = k > .5 ? abs(.525 + (p.x - .52) * s - .517) / .4219 : (.505 - (.525 - p.x) * s - .061) / .4219; e = vec2(k < .5 && ex > 1. ? 2. - ex : ex, q.y); borde = k > .5 ? smoothstep(1., .86, ex) : smoothstep(0., .14, ex); borde *= 1. - smoothstep(.68, .8, q.y) * (k > .5 ? smoothstep(.14, .02, .525 + (p.x - .52) * s - .517 < 0. ? 0. : ex) : smoothstep(.86, .98, ex)); } // el suelo no se refleja
  float vv = smoothstep(.98, .7, p.y) * (1. - hay); q.x += sin(t * 1.15 + q.y * 5. + k * 2.) * .003 * vv; vec2 aire = (vec2(vn(q * vec2(24., 20.) + vec2(0., t * 1.7)), vn(q * vec2(20., 24.) + vec2(9., t * 1.9))) - .5) * .0035; q += aire * (1. - hay * .6); e += aire * .8;
  q = clamp(q, .001, .999); q.y = 1. - q.y; e = clamp(e, .002, .998); e.y = 1. - e.y; vec3 c = mix(texture2D(foto, q).rgb, texture2D(vivo, q).rgb, hay); vec3 tono = mix(vec3(1., .42, .10), vec3(.22, .60, 1.), k); float mio = mix(luz.x, luz.y, k);
  if (suma > .002) { float n = vn(p * vec2(as, 1.) * 5. + t * .6) * .6 + vn(p * vec2(as, 1.) * 13. - t) * .4, w = clamp(abs(d) / (res.y * .5), 0., 1.) * .62 + n * .38, m = alta > .5 ? smoothstep(w - .09, w + .09, suma * 1.2 - .1) : suma * borde; c = mix(c, k > .5 ? texture2D(atacaA, e).rgb : texture2D(atacaR, e).rgb, m); if (alta > .5) c += tono * m * (1. - m) * 3.4; } // en vertical sale del rayo ardiendo, o helándose
  float l = dot(c, vec3(.3, .55, .15)); p.y = 1. - p.y;
  if (kk != k) { vec2 g = p * vec2(as, 1.); float hum = fb(g * 4. + vec2(0., -t * .8)), veta = pow(1. - abs(2. * fb(g * 5.5 + kk * 9.) - 1.), 9.), fina = pow(1. - abs(2. * fb(g * 13. + 4.) - 1.), 11.), late = .55 + .45 * sin(t * 2.6 + hum * 9.); // lo que un campo le gana al otro: se quema y se agrieta, o se congela
    c = mix((l * vec3(1.05, .24, .05) + l * l * vec3(1.1, .7, .25)) * (.45 + .8 * hum) + vec3(.13, .015, .0) + (vec3(1., .42, .06) * veta * 1.5 + vec3(1., .8, .4) * veta * veta * 1.4 + vec3(1., .3, .03) * fina * .5) * late, l * vec3(.34, .82, 1.5) + vec3(.03, .13, .38) * hum + vec3(.62, .88, 1.) * (veta * .75 + fina * .55) * (.7 + .3 * late), kk); k = kk; tono = mix(vec3(1., .42, .10), vec3(.22, .60, 1.), k); mio = max(mix(luz.x, luz.y, k), .8); }
  c += tono * pow(l, 2.4) * (.08 + .34 * vn(vec2(t * 2.3, k * 7.))) * mio; c = mix(vec3(l) * tono * .55, c, .55 + .45 * min(mio, 1.)) * (.34 + .72 * mio);
  for (float i = 0.; i < 3.; i++) { // brasas que suben a un lado y escarcha al otro
    vec2 g = p * vec2(as, 1.) * (5. + i * 4.) + vec2(sin(t * .8 + p.y * 6. + i) * .25, t * (.55 + i * .28) * (k * 1.5 - 1.)), n = floor(g); float h = az(n + i * 17. + k * 31.), h2 = fract(h * 91.7); vec2 e = fract(g) - vec2(.2 + .6 * h, .2 + .6 * h2);
    c += mix(vec3(1., .55, .15), vec3(.65, .90, 1.), k) * exp(-dot(e, e) * (700. - 420. * h2)) * step(.74, h) * (.6 + .5 * sin(t * 4. + h * 50.)) * (.5 + mio); }
  float des = descarga(t); c *= 1. + des * .55 * exp(-abs(d) / (240. * u)); c += mix(vec3(1., .45, .12), vec3(.25, .55, 1.), k) * exp(-abs(d) / (74. * u)) * (.24 + pulso * .4 + des * .34); c *= 1. - .35 * dot(p - .5, p - .5) * 2.;
  if (onda.x > 0. && onda.x < 1.) { float q = d * onda.y, w = 1. - pow(1. - onda.x, 2.2), h = (alta > .5 ? res.y : res.x) * .75 * w, z = (q - h + (vn(p * vec2(as, 1.) * 7.) - .5) * 60. * u) / (46. * u); c += mix(vec3(1., .55, .16), vec3(.45, .78, 1.), step(onda.y, 0.)) * (exp(-z * z) * 1.1 + smoothstep(-4., 0., z) * step(z, 0.) * .3) * (1. - onda.x); } // la ola del golpe barre el campo de quien pierde
  float al = sube; gl_FragColor = vec4(c * al, al); }`;
const RAYO = /* glsl */ `// fuego y hielo que se echan uno contra otro. No hay raya: la frontera es el sitio donde se deshacen
void main(){
  float d = frente(), u = min(res.x, res.y) / 400., L = (alta > .5 ? res.x : res.y) / (100. * u), s = (alta > .5 ? gl_FragCoord.x : gl_FragCoord.y) / (100. * u), k = step(0., d), des = descarga(t), cen = exp(-pow((s / L - .5) * 3., 2.));
  float R = (46. + 30. * pulso + 16. * des) * u * (.55 + .9 * vn(vec2(s * .8 + k * 7., t * .55))); R = mix(R, (70. + 190. * cen) * u * (.8 + .4 * vn(vec2(s * 1.4 + k * 5., t * 1.6))), lucha); float gana = (corte - .5) * (1. - 2. * k) * (alta > .5 ? res.y : res.x); R += max(0., gana - 30. * u) * 1.25; float a = abs(d), x = a / R; if (x > 1.15) discard;
  float ver = smoothstep(0., .12, sube * 1.12 - abs(s / L - .5) * 2.), v = (k > .5 ? .55 : .95) * (1. + lucha * 1.1);
  float liso = abs(mix(linea(), d, .35)); vec2 q = vec2(s * mix(1.9, 1.5, k), liso / (mix(92., 72., k) * u) + t * v), w = vec2(fb(q * 1.2 + vec2(3., t * .35)), fb(q * 1.2 + vec2(8., -t * .3))) - .5; float n = fb(q * 1.7 + w * (2.6 - k * .8)), h = 1. - abs(2. * fb(q * 2.1 + w * 1.6 + 30.) - 1.); n = mix(n * .52 + pow(h, 2.6) * .56, n * .45 + h * h * .62, k);
  float den = clamp((n * 1.75 - .46) * (1. - x * x * .9) - x * .26, 0., 1.), calor = clamp(pow(den, 1.15) * (1.02 + .22 * pulso) + .16 * exp(-a / (16. * u)), 0., 1.);
  vec3 f = mix(mix(vec3(.24, .01, .0), vec3(.86, .13, .01), smoothstep(.02, .30, calor)), mix(vec3(1., .50, .07), vec3(1., .93, .68), smoothstep(.52, .84, calor)), smoothstep(.24, .56, calor));
  vec3 g = mix(mix(vec3(.01, .05, .26), vec3(.05, .30, .88), smoothstep(.02, .34, calor)), mix(vec3(.36, .74, 1.), vec3(.92, .98, 1.), smoothstep(.58, .95, calor)), smoothstep(.30, .66, calor)), c = mix(f, g, k);
  float al = smoothstep(.0, mix(.46, .34, k), den) * .95; c *= al;
  float T = floor(t * 18.), pl = vn(vec2(s * 5., t * 4.)) * .55 + vn(vec2(s * 13. - t * 3., t * 6.)) * .45, viva = smoothstep(.30, .72, pl), corre = .55 + .45 * sin(s * 2.4 - t * 9.) * sin(s * 1.1 + t * 5.); // la frontera, electrificada: tres hilos quebrados que se trenzan, corren y chisporrotean sin parar
  for (float i = 0.; i < 3.; i++) { float qs = s * (5.5 + i * 3.1) + i * 13., tr = ((vn(vec2(s * (1.7 + i * .6) + i * 9., t * (1.4 + i * .5))) - .5) * (30. + 22. * i) + (mix(az(vec2(floor(qs), T + i)), az(vec2(floor(qs) + 1., T + i)), fract(qs)) - .5) * (17. + 7. * i) + (vn(vec2(s * 38., T * 1.7 + i)) - .5) * 5.) * u, b = abs(d - tr * (1. + .6 * lucha)), f0 = (i < .5 ? 1. : smoothstep(.38, .62, vn(vec2(s * 1.6 + i * 5., t * 1.3 + i)))) * (.62 + .38 * corre) * (.7 + .3 * az(vec2(T, i))), gr = (i < .5 ? 1.7 : 1.) * (1. + .9 * des + .7 * lucha) * u;
    c += (mix(vec3(1., .42, .12), vec3(.26, .60, 1.), smoothstep(-10. * u, 10. * u, d + (i - 1.) * 8. * u)) * (exp(-b / (7. * u)) * .85 + exp(-b / (24. * u)) * .28) + vec3(1., .98, .96) * exp(-b * b / (gr * gr)) * 1.25) * f0; }
  c += mix(vec3(1., .5, .16), vec3(.35, .68, 1.), k) * exp(-a / (20. * u)) * viva * .4;
  for (float i = 0.; i < 7.; i++) { // relámpagos que saltan de un campo al otro y se apagan
    float z = t * (1.5 + i * .33 + lucha * 1.3) + i * .37, e = floor(z), vida = pow(1. - fract(z), 1.6), h1 = az(vec2(e, i + 3.)), h2 = az(vec2(i, e + 5.)); if (h2 < .30 - .30 * lucha) continue;
    float s0 = mix(h1 * L, L * (.32 + .36 * h1), lucha), lar = (52. + 90. * h2 + 70. * lucha) * u, m = clamp(d / lar, -1., 1.), eje = s0 + m * (h2 - .5) * 1.5 + ((vn(vec2(d / (26. * u), e * 3. + i)) - .5) * .62 + (vn(vec2(d / (9. * u), e * 5. + i)) - .5) * .20) * (1. - .4 * abs(m)), b = abs(s - eje) * 100. * u, afina = 1. - abs(m); if (abs(d) > lar) continue;
    c += (mix(vec3(1., .46, .14), vec3(.30, .62, 1.), k) * exp(-b / (9. * u)) * .8 + vec3(1.) * smoothstep(2.3 * u * (.25 + afina), .3 * u, b) * 1.25) * vida * smoothstep(0., .35, afina) * (.65 + .35 * az(vec2(floor(t * 22.), i))); }
  vec2 o = vec2(s * 3.2, d / (30. * u)) + vec2(sin(t + d * .01) * .3, -sign(d) * t * (1.8 + lucha * 2.)), j = floor(o); float hh = az(j + k * 9.); vec2 e = fract(o) - vec2(.5 + .4 * (hh - .5), .5); c += mix(vec3(1., .66, .26), vec3(.72, .90, 1.), k) * exp(-dot(e, e) * 260.) * step(.70, hh) * smoothstep(1.1, .3, x) * 1.6; // chispas y esquirlas
  c *= ver; al = max(al, min(1., max(c.r, max(c.g, c.b)) * .45)) * ver; gl_FragColor = vec4(c, al); }`;
const ARROLLA = 1.75, suave = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
export class Campo {
  constructor(mesa, base, quieto) {
    const V = (value) => ({ value }); this.mesa = mesa; this.base = base; this.quieto = quieto; this.meta = this.medio = 0.5; this.brillo = [1, 1];
    this.u = { res: V(new Vector2(1, 1)), corte: V(0.5), alta: V(0), lado: V(0), t: V(1.2), sube: V(0), pulso: V(0), lucha: V(0), empuje: V(0), onda: V(new Vector2(0, 1)), foto: V(null), vivo: V(null), atacaR: V(null), atacaA: V(null), hay: V(0), ata: V(new Vector2()), luz: V(new Vector2(1, 1)) };
    const pon = (frag, orden) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${RUIDO}\n${DESCARGA}\n${LINEA}\n${FRENTE}\n${frag}`, uniforms: this.u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.frustumCulled = false; o.renderOrder = orden; o.visible = false; mesa.camara.add(o); return o; };
    this.suelo = pon(SUELO, 4); this.rayo = pon(RAYO, 7.6); this.piezas = [this.suelo, this.rayo];
  }
  /** Se descarga al acercarse a un reto o, como tarde, al abrirse; al girar el móvil, la otra escena. Primero la foto y encima, cuando corre, el vídeo. */
  preparar() {
    const v = (this.mesa.w || innerWidth) < (this.mesa.h || innerHeight) * 0.9 ? "v" : "h", u = this.u; this.traerAtaques();
    if (this.pide === v) return; this.pide = v;
    new TextureLoader().loadAsync(`${this.base}juegos/viaje/campo-${v}.webp`).then((x) => { if (this.suelto || this.pide !== v) return x.dispose(); u.foto.value?.dispose(); u.foto.value = x; if (this.si) this.abrir(true); this.mesa.pedir(); }).catch(() => { this.pide = null; });
    if (!this.ataques) return; this.tira(this.fondo); u.hay.value = 0; const x = (this.fondo = this.pelicula(`campo-${v}`, true, () => { if (this.fondo === x) u.vivo.value = x.tex; }));
  }
  /** Los dos ataques: los usan el duelo y cada tirada (cine.js). */
  traerAtaques() { if (!this.quieto && !navigator.connection?.saveData) this.ataques ||= ["rojo", "azul"].map((n, i) => { const x = this.pelicula(`ataca-${n}`, false, () => { this.u[i ? "atacaA" : "atacaR"].value = x.tex; }); return x; }); return this.ataques; }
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
  abrir(si) { this.preparar(); this.si = si; if (!si || !this.abierto) { this.u.sube.value = si && this.quieto ? 1 : 0; this.u.corte.value = this.meta = this.medio = 0.5; this.brillo = [1, 1]; this.u.luz.value.set(1, 1); this.u.ata.value.set(0, 0); this.toca = null; this.lanza = false; this.lleva = 0; this.pelea = null; this.arrolla = 0; this.u.empuje.value = 0; this.u.onda.value.x = 0; } this.abierto = si && !!this.u.foto.value; this.suelo.visible = this.abierto; this.rayo.visible = si; if (!si) { this.u.lado.value = 0; for (const x of [this.fondo, ...(this.ataques || [])]) x?.v.pause(); } this.mesa.pedir(); }
  /** `k`: quién ataca (0 reta, 1 rival) o null. La línea cede un poco ante él y su lado se enciende. */
  turno(k) { const a = 0.03; this.pelea = null; this.arrolla = 0; this.meta = this.medio + (k == null ? 0 : k ? -a : a); this.brillo = k == null ? [1, 1] : k ? [0.42, 1.12] : [1.12, 0.42]; this.u.lado.value = k == null ? 0 : k ? 1 : -1; this.toca = k; this.lanza = false; if (k != null && this.ok) { const v = this.ataques[k].v; v.pause(); v.currentTime = 0; } if (this.quieto) this.fijar(); }
  /** `n`: las rondas que lleva de ventaja quien va a la izquierda (o abajo). La frontera descansa en el campo de quien va perdiendo. */
  ventaja(n) { this.medio = 0.5 + 0.06 * n; this.lleva = n; if (this.pelea == null && !(this.arrolla > 0)) this.meta = this.medio; if (this.quieto) this.fijar(); }
  /** El lado que gana empuja la línea y su dragón vuelve a rugir. */
  ganar(k) { this.medio = k ? 0.33 : 0.67; this.lleva = k ? -3 : 3; this.turno(k); this.brillo = k ? [0.3, 1.15] : [1.15, 0.3]; this.u.lado.value = 0; this.golpe(1.6); if (this.quieto) return this.fijar(); if (this.ok) { this.lanza = true; this.ataques[k].v.currentTime = 0.8; this.ataques[k].v.play().catch(() => {}); } }
  /** Los dos campos se echan uno contra otro. `k`: quién va a ganar (null, empate): primero cede y luego remonta. `alGolpe(n)`: cada empellón. */
  luchar(k = null, alGolpe) { if (this.quieto) return; this.turno(null); this.pelea = 0; this.gana = k; this.alGolpe = alGolpe; this.empellon = 0; this.brillo = [1.05, 1.05]; this.golpe(1.2); }
  /** Se decide: el campo de `k` avanza a tres empellones, inunda el del otro y, al retirarse, se queda con un trozo. Sin `k`, empate. */
  romper(k = null) { if (this.quieto || this.pelea == null) return; this.pelea = null; this.golpe(2.4); if (k == null) return; this.arrolla = ARROLLA; this.dir = k ? -1 : 1; this.empellon = 0; this.medio += this.dir * 0.06; this.lleva = (this.lleva || 0) + this.dir; this.u.onda.value.set(0.001, this.dir); }
  golpe(f = 1) { if (!this.quieto) this.u.pulso.value = Math.max(this.u.pulso.value, f); }
  fijar() { this.u.corte.value = this.meta; this.u.luz.value.set(...this.brillo); this.mesa.pedir(); }
  /** Cada fotograma. El tamaño real del lienzo, porque gl_FragCoord va en píxeles de verdad. */
  mover(t, dt, lienzo) {
    const u = this.u; u.res.value.set(lienzo.width, lienzo.height); if (!this.si) return; const alta = lienzo.width < lienzo.height * 0.9 ? 1 : 0; if (alta !== u.alta.value) { u.alta.value = alta; this.preparar(); } if (this.quieto) return;
    const luchan = this.pelea != null, toca = (n) => { if (this.empellon < n) { this.empellon = n; this.golpe(1.3 + n * 0.3); this.alGolpe?.(n - 1); } }; let brazo = (this.lleva || 0) * 0.16, prisa = 5; // `brazo`: cuánto se clava en el otro campo quien empuja (+, quien va a la izquierda o abajo)
    if (luchan) { // el pulso: quien va a perder gana terreno, el otro aguanta y remonta
      this.pelea += dt; const p = this.pelea, g = this.gana == null ? 0 : this.gana ? -1 : 1, va = g ? -0.10 * suave((p - 0.3) / 0.5) + 0.19 * suave((p - 1.25) / 0.75) : Math.sin(p * 3.4) * 0.09; if (p > 0.35) toca(1); if (p > 1.3) toca(2);
      this.meta = this.medio + (g || 1) * va + (Math.sin(p * 21) * 0.010 + Math.sin(p * 37) * 0.006) * Math.min(1, p * 1.6); brazo = (g || 1) * va * 7; prisa = 9;
    } else if (this.arrolla > 0) { // arrolla a empellones, inunda y se retira despacio
      this.arrolla -= dt; const q = ARROLLA - this.arrolla, a = suave(q / 0.2) * 0.13 + suave((q - 0.34) / 0.2) * 0.13 + suave((q - 0.68) / 0.24) * 0.14; if (q > 0.3) toca(3); if (q > 0.64) toca(4); this.meta = 0.5 + this.dir * Math.min(0.39, a + 0.03); brazo = this.dir * (0.7 + 0.9 * Math.abs(Math.sin((q / 0.34) * Math.PI))); prisa = 13; if (this.arrolla <= 0) this.meta = this.medio;
    } else if (this.toca != null && this.lanza) { // el aliento de quien tira empuja la frontera mientras dura
      const s = this.ataques?.[this.toca].v.currentTime ?? 0, d = this.toca ? -1 : 1, f = suave((s - 1.2) / 0.35) * (1 - suave((s - 2.6) / 0.8)), alza = 1 + 0.18 * Math.sin(t * 13); this.meta = this.medio + d * (0.03 + 0.065 * f * alza); brazo += d * 1.15 * f * alza; if (f > 0.5) this.golpe(0.35);
    }
    if (!luchan && !(this.arrolla > 0) && this.toca == null) this.meta = this.medio; u.empuje.value += (brazo - u.empuje.value) * (1 - Math.exp(-dt * (luchan || this.arrolla > 0 ? 10 : 3.2))); if (u.onda.value.x > 0) u.onda.value.x = u.onda.value.x >= 1 ? 0 : Math.min(1, u.onda.value.x + dt / 1.1);
    u.lucha.value += ((luchan || this.arrolla > 0 ? 1 : 0) - u.lucha.value) * (1 - Math.exp(-dt * (luchan ? 5.5 : 3.2))); const k = 1 - Math.exp(-dt * (prisa === 5 ? 2.6 : prisa)), l = u.luz.value; u.t.value = t % 600; u.sube.value = Math.min(1, u.sube.value + dt * 2.4); u.pulso.value *= Math.exp(-dt * 3.2); u.corte.value += (this.meta - u.corte.value) * k; l.x += (this.brillo[0] - l.x) * k; l.y += (this.brillo[1] - l.y) * k; const f = this.fondo;
    if (f?.ok) { if (f.v.paused) f.v.play().catch(() => {}); if (f.v.currentTime > 0) u.hay.value = Math.min(1, u.hay.value + dt * 2); }
    ["x", "y"].forEach((e, i) => { const v = this.ataques?.[i].v, va = this.ok && this.toca === i && (alta || (this.lanza && !v.ended && v.currentTime < v.duration - 0.35)) ? 1 : 0; u.ata.value[e] += Math.sign(va - u.ata.value[e]) * Math.min(Math.abs(va - u.ata.value[e]), dt * (va && this.lanza ? 7 : 2.6)); });
  }
  soltar() { this.suelto = true; this.u.foto.value?.dispose(); for (const x of [this.fondo, ...(this.ataques || [])]) this.tira(x); for (const o of this.piezas) { o.geometry.dispose(); o.material.dispose(); } }
}
