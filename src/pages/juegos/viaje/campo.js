// v60 · El campo de batalla del reto, a pantalla partida: el mundo de fuego y el de hielo (campo-rojo y campo-azul, en -h apaisado y -v vertical) y el rayo que separa a los dos rivales.
// `Campo.u` (tamaño, corte y sentido de la línea) lo comparte cine.js para que el dragón que ataca no salga de la mitad de su personaje.
// En apaisado, quien reta va a la izquierda; en vertical, abajo. Sin WebGL la pantalla partida la dibujan Duelo.jsx y Versus.jsx.
import { Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2 } from "three";

/** `linea()`: distancia con signo, en píxeles, a la línea que parte la pantalla (negativa, el lado de quien reta). */
export const LINEA = /* glsl */ `uniform vec2 res; uniform float corte, alta;
float linea(){ vec2 p = gl_FragCoord.xy / res; return alta > .5 ? (p.y - corte - .045 * (p.x * 2. - 1.)) * res.y : (p.x - corte - .06 * (p.y * 2. - 1.)) * res.x; }`;
const RUIDO = /* glsl */ `precision highp float;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }`;
const SUELO = /* glsl */ `uniform sampler2D rojo, azul; uniform float t, sube, pulso; uniform vec2 luz, deja;
void main(){
  vec2 p = gl_FragCoord.xy / res; float d = linea(), u = min(res.x, res.y) / 400., k = step(0., d), as = res.x / res.y, a = alta > .5 ? as / .58 : as * .62, P = alta > .5 ? 1. : 1.102;
  vec2 b = alta > .5 ? vec2(p.x, (p.y - k * .42) / .58) : vec2((p.x - k * .38) / .62, p.y), foco = alta > .5 ? vec2(mix(.62, .36, k), .55) : vec2(.5, .62); // cada mitad encuadra a su dragón y sigue un poco más allá del rayo
  vec2 q = foco + (b - foco) * vec2(min(1., a / P), min(1., P / a)) * (1. - .05 * (1. - sube)); float vivo = smoothstep(.04, .24, b.y) * smoothstep(0., .1, b.x) * smoothstep(1., .9, b.x);
  q.x += sin(t * 1.15 + q.y * 5. + k * 2.) * .0065 * vivo * smoothstep(.2, .8, q.y); q += (vec2(vn(q * vec2(24., 20.) - vec2(0., t * 1.7)), vn(q * vec2(20., 24.) + vec2(9., -t * 1.9))) - .5) * .0062 * vivo; // respiran y arden
  q = clamp(q, 0., 1.); vec3 c = k > .5 ? texture2D(azul, q).rgb : texture2D(rojo, q).rgb; float l = dot(c, vec3(.3, .55, .15)), mio = mix(luz.x, luz.y, k); vec3 tono = mix(vec3(1., .42, .10), vec3(.22, .60, 1.), k);
  c += tono * pow(l, 2.4) * (.08 + .34 * vn(vec2(t * 2.3, k * 7.))) * mio; c = mix(vec3(l) * tono * .55, c, .55 + .45 * min(mio, 1.)) * (.34 + .72 * mio);
  for (float i = 0.; i < 3.; i++) { // brasas que suben a un lado y escarcha al otro
    vec2 g = p * vec2(as, 1.) * (5. + i * 4.) + vec2(sin(t * .8 + p.y * 6. + i) * .25, t * (.55 + i * .28) * (k * 1.5 - 1.)), n = floor(g); float h = az(n + i * 17. + k * 31.), h2 = fract(h * 91.7); vec2 e = fract(g) - vec2(.2 + .6 * h, .2 + .6 * h2);
    c += mix(vec3(1., .55, .15), vec3(.65, .90, 1.), k) * exp(-dot(e, e) * (700. - 420. * h2)) * step(.52, h) * (.6 + .5 * sin(t * 4. + h * 50.)) * (.5 + mio); }
  c += mix(vec3(1., .45, .12), vec3(.25, .55, 1.), k) * exp(-abs(d) / (70. * u)) * (.34 + pulso * .5); c *= 1. - .35 * dot(p - .5, p - .5) * 2.;
  float al = sube * (1. - mix(deja.x, deja.y, k)); gl_FragColor = vec4(c * al, al); }`;
const RAYO = /* glsl */ `uniform float t, sube, pulso;
float quiebro(float s, float n, float a){ float r = 0., k = 1.; for (int i = 0; i < 5; i++) { r += (vn(vec2(s * k * .9 + n * 13., a + k * 3.)) - .5) / k; k *= 2.05; } return r; }
void main(){
  float d = linea(), u = min(res.x, res.y) / 400.; if (abs(d) > 150. * u) discard;
  float s = (alta > .5 ? gl_FragCoord.x : gl_FragCoord.y) / (90. * u), L = (alta > .5 ? res.x : res.y) / (90. * u), k = step(0., d), paso = floor(t * 16.), ver = step(abs(s / L - .5) * 2., sube * 1.02), brio = 1. + pulso * 1.6;
  vec3 frio = vec3(.30, .62, 1.), cal = vec3(1., .42, .08), lado = mix(cal, frio, smoothstep(-26. * u, 26. * u, d)), c = vec3(0.);
  float llama = vn(vec2(s * 5., abs(d) / (13. * u) - t * 5.)) * .6 + vn(vec2(s * 11., abs(d) / (6. * u) - t * 8.)) * .4; // el muro: a un lado arde, al otro se hiela
  c += lado * pow(max(0., llama * 1.35 - abs(d) / ((34. + 30. * pulso) * u)), 1.6) * 2.1;
  float o = quiebro(s, 1., t * 1.3 + az(vec2(paso, 1.)) * .55) * 44. * u, a = abs(d - o), chasca = .72 + .28 * az(vec2(paso, 7.));
  c += lado * exp(-a / (17. * u)) * .85 * brio + mix(vec3(1., .85, .55), vec3(.72, .88, 1.), k) * exp(-a / (5. * u)) * 1.1 * chasca + vec3(1.) * smoothstep(3.6 * u * brio, .8 * u, a) * 1.5;
  for (float i = 0.; i < 4.; i++) { // ramas que nacen del tronco y se apagan
    float f = floor(t * (5. + i) + i * .37), h = az(vec2(f, i + 3.)), s0 = h * L, w = s - s0, dir = h > .5 ? 1. : -1., r = az(vec2(i, f)) > .5 ? 1. : -1., x = w * r, vida = 1. - fract(t * (5. + i) + i * .37);
    float b = abs(d - o - dir * x * 46. * u - quiebro(s * 2.2, i + 5., f) * 30. * u); c += (mix(cal, frio, step(0., dir)) * exp(-b / (6. * u)) * .8 + vec3(1.) * smoothstep(1.8 * u, .3 * u, b)) * step(0., x) * smoothstep(1.7, .1, x) * vida; }
  vec2 g = vec2(s * 3.4, d / (26. * u)) + vec2(0., -sign(d) * t * 2.6), n = floor(g); float h = az(n + k * 9.); vec2 e = fract(g) - vec2(.5 + .4 * (h - .5), .5); c += mix(vec3(1., .75, .35), vec3(.75, .92, 1.), k) * exp(-dot(e, e) * 190.) * step(.72, h) * smoothstep(120. * u, 20. * u, abs(d)) * 1.6;
  c *= ver * smoothstep(150. * u, 90. * u, abs(d)); gl_FragColor = vec4(c, min(1., max(c.r, max(c.g, c.b)) * .55)); }`;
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
    const V = (value) => ({ value }); this.mesa = mesa; this.base = base; this.quieto = quieto; this.meta = 0.5; this.brillo = [1, 1]; this.fuera = [0, 0];
    this.u = { res: V(new Vector2(1, 1)), corte: V(0.5), alta: V(0), lado: V(0), t: V(1.2), sube: V(0), pulso: V(0), rojo: V(null), azul: V(null), fiesta: V(0), gana: V(0), luz: V(new Vector2(1, 1)), deja: V(new Vector2()) };
    const pon = (frag, orden) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${RUIDO}\n${LINEA}\n${frag}`, uniforms: this.u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.frustumCulled = false; o.renderOrder = orden; o.visible = false; mesa.camara.add(o); return o; };
    this.suelo = pon(SUELO, 4); this.rayo = pon(RAYO, 7.6); this.fuegos = pon(FUEGOS, 7.4); this.piezas = [this.suelo, this.rayo, this.fuegos];
  }
  /** Se descarga al acercarse a un reto o, como tarde, al abrirse; al girar el móvil, la otra pareja de escenarios. */
  preparar() {
    const v = (this.mesa.w || innerWidth) < (this.mesa.h || innerHeight) * 0.9 ? "v" : "h"; if (this.pide === v) return; this.pide = v; const l = new TextureLoader();
    Promise.all(["rojo", "azul"].map((n) => l.loadAsync(`${this.base}juegos/viaje/campo-${n}-${v}.webp`))).then((x) => { if (this.suelto || this.pide !== v) return x.forEach((o) => o.dispose()); this.u.rojo.value?.dispose(); this.u.azul.value?.dispose(); [this.u.rojo.value, this.u.azul.value] = x; if (this.si) this.abrir(true); this.mesa.pedir(); }).catch(() => { this.pide = null; });
  }
  abrir(si) { this.preparar(); this.si = si; if (!si || !this.abierto) { this.u.sube.value = si && this.quieto ? 1 : 0; this.u.corte.value = this.meta = 0.5; this.brillo = [1, 1]; this.fuera = [0, 0]; this.u.deja.value.set(0, 0); this.u.luz.value.set(1, 1); } this.abierto = si && !!this.u.rojo.value; this.suelo.visible = this.abierto; this.rayo.visible = si; if (!si) this.fuegos.visible = false; if (!si) this.u.lado.value = 0; this.mesa.pedir(); }
  /** `k`: quién ataca (0 reta, 1 rival) o null. La línea cede un poco ante él y su lado se enciende. */
  turno(k) { const a = (this.mesa.w || 1) < (this.mesa.h || 1) * 0.9 ? 0.03 : 0.05; this.meta = k == null ? 0.5 : k ? 0.5 - a : 0.5 + a; this.brillo = k == null ? [1, 1] : k ? [0.42, 1.15] : [1.15, 0.42]; this.u.lado.value = k == null ? 0 : k ? 1 : -1; if (this.quieto) this.fijar(); }
  /** El lado que gana empuja la línea y deja ver a su dragón en llamas (el vídeo de Duelo.jsx, que va detrás). */
  ganar(k) { const a = (this.mesa.w || 1) < (this.mesa.h || 1) * 0.9 ? 0.03 : 0.06; this.meta = k ? 0.5 - a : 0.5 + a; this.brillo = k ? [0.22, 1.2] : [1.2, 0.22]; this.fuera = this.quieto ? [0, 0] : k ? [0, 1] : [1, 0]; this.u.lado.value = 0; this.golpe(1.6); this.u.gana.value = k; this.u.fiesta.value = 0; this.fuegos.visible = !this.quieto; if (this.quieto) this.fijar(); }
  golpe(f = 1) { if (!this.quieto) this.u.pulso.value = Math.max(this.u.pulso.value, f); }
  fijar() { this.u.corte.value = this.meta; this.u.luz.value.set(...this.brillo); this.mesa.pedir(); }
  /** Cada fotograma. El tamaño real del lienzo, porque gl_FragCoord va en píxeles de verdad. */
  mover(t, dt, lienzo) {
    if (!this.si) return; const u = this.u; u.res.value.set(lienzo.width, lienzo.height); const alta = lienzo.width < lienzo.height * 0.9 ? 1 : 0; if (alta !== u.alta.value) { u.alta.value = alta; this.preparar(); } if (this.quieto) return; if (this.fuegos.visible) u.fiesta.value = Math.min(1, u.fiesta.value + dt * 1.6);
    const k = 1 - Math.exp(-dt * 5), l = u.luz.value, f = u.deja.value; u.t.value = t % 600; u.sube.value = Math.min(1, u.sube.value + dt * 2.4); u.pulso.value *= Math.exp(-dt * 3.2); u.corte.value += (this.meta - u.corte.value) * k; l.x += (this.brillo[0] - l.x) * k; l.y += (this.brillo[1] - l.y) * k; f.x += (this.fuera[0] - f.x) * k; f.y += (this.fuera[1] - f.y) * k;
  }
  soltar() { this.suelto = true; this.u.rojo.value?.dispose(); this.u.azul.value?.dispose(); for (const o of this.piezas) { o.geometry.dispose(); o.material.dispose(); } }
}
