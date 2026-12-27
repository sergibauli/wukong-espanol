// v60 · El campo de batalla del reto, a pantalla partida: el estadio del dueño (campo.webp, un dragón a cada lado) y el rayo que separa a los dos rivales.
// `Campo.u` (tamaño, corte y sentido de la línea) lo comparte cine.js para que el dragón que ataca no salga de la mitad de su personaje.
// En apaisado, quien reta va a la izquierda; en vertical, abajo. Sin WebGL la pantalla partida la dibujan Duelo.jsx y Versus.jsx.
import { Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2 } from "three";

/** `linea()`: distancia con signo, en píxeles, a la línea que parte la pantalla (negativa, el lado de quien reta). */
export const LINEA = /* glsl */ `uniform vec2 res; uniform float corte, alta;
float linea(){ vec2 p = gl_FragCoord.xy / res; return alta > .5 ? (p.y - corte - .045 * (p.x * 2. - 1.)) * res.y : (p.x - corte - .06 * (p.y * 2. - 1.)) * res.x; }`;
const RUIDO = /* glsl */ `precision highp float;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }`;
const SUELO = /* glsl */ `uniform sampler2D mapa; uniform float t, sube, pulso; uniform vec2 luz, deja;
void main(){
  vec2 p = gl_FragCoord.xy / res; float d = linea(), u = min(res.x, res.y) / 400., k = step(0., d), as = res.x / res.y; vec2 q;
  if (alta > .5) { float alto = .80, y = (p.y - k * .455) / .545; q = vec2(.27 + k * .46 + (p.x - .5) * alto * as / .545 / 1.786, .09 + y * alto); } // cada mitad encuadra a su dragón
  else q = as > 1.786 ? vec2(p.x, .5 + (p.y - .5) * 1.786 / as) : vec2(.5 + (p.x - .5) * as / 1.786, p.y);
  q = .5 + (q - .5) * (1.05 - .05 * sube); float vivo = smoothstep(.06, .30, q.y) * smoothstep(.02, .14, q.x) * smoothstep(.98, .86, q.x), lado = .5 - abs(q.x - .5);
  q.x += sin(t * 1.15 + q.y * 5. + k * 2.) * .0045 * vivo * smoothstep(.2, .8, q.y); q += (vec2(vn(q * vec2(34., 20.) - vec2(0., t * 1.7)), vn(q * vec2(28., 24.) + vec2(9., -t * 1.9))) - .5) * .0052 * vivo; // respiran y arden
  vec3 c = texture2D(mapa, clamp(q, 0., 1.)).rgb; float l = dot(c, vec3(.3, .55, .15)), mio = mix(luz.x, luz.y, k); vec3 tono = mix(vec3(1., .42, .10), vec3(.22, .60, 1.), k);
  c += tono * pow(l, 2.4) * (.25 + .30 * vn(vec2(t * 2.3, k * 7.))) * mio; c = mix(vec3(l) * tono * .55, c, .55 + .45 * min(mio, 1.)) * (.34 + .72 * mio);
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

export class Campo {
  constructor(mesa, base, quieto) {
    const V = (value) => ({ value }); this.mesa = mesa; this.base = base; this.quieto = quieto; this.meta = 0.5; this.brillo = [1, 1]; this.fuera = [0, 0];
    this.u = { res: V(new Vector2(1, 1)), corte: V(0.5), alta: V(0), lado: V(0), t: V(1.2), sube: V(0), pulso: V(0), mapa: V(null), luz: V(new Vector2(1, 1)), deja: V(new Vector2()) };
    const pon = (frag, orden) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${RUIDO}\n${LINEA}\n${frag}`, uniforms: this.u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.frustumCulled = false; o.renderOrder = orden; o.visible = false; mesa.camara.add(o); return o; };
    this.suelo = pon(SUELO, 4); this.rayo = pon(RAYO, 7.6); this.piezas = [this.suelo, this.rayo];
  }
  /** Se descarga al acercarse a un reto o, como tarde, al abrirse. */
  preparar() { if (this.pide) return; this.pide = true; new TextureLoader().load(`${this.base}juegos/viaje/campo.webp`, (x) => { if (this.suelto) return x.dispose(); this.u.mapa.value = x; if (this.si) this.abrir(true); }); }
  abrir(si) { this.preparar(); this.si = si; if (!si || !this.abierto) { this.u.sube.value = si && this.quieto ? 1 : 0; this.u.corte.value = this.meta = 0.5; this.brillo = [1, 1]; this.fuera = [0, 0]; this.u.deja.value.set(0, 0); this.u.luz.value.set(1, 1); } this.abierto = si && !!this.u.mapa.value; this.suelo.visible = this.abierto; this.rayo.visible = si; if (!si) this.u.lado.value = 0; this.mesa.pedir(); }
  /** `k`: quién ataca (0 reta, 1 rival) o null. La línea cede un poco ante él y su lado se enciende. */
  turno(k) { const a = (this.mesa.w || 1) < (this.mesa.h || 1) * 0.9 ? 0.03 : 0.05; this.meta = k == null ? 0.5 : k ? 0.5 - a : 0.5 + a; this.brillo = k == null ? [1, 1] : k ? [0.42, 1.15] : [1.15, 0.42]; this.u.lado.value = k == null ? 0 : k ? 1 : -1; if (this.quieto) this.fijar(); }
  /** El lado que gana empuja la línea y deja ver a su dragón en llamas (el vídeo de Duelo.jsx, que va detrás). */
  ganar(k) { const a = (this.mesa.w || 1) < (this.mesa.h || 1) * 0.9 ? 0.03 : 0.06; this.meta = k ? 0.5 - a : 0.5 + a; this.brillo = k ? [0.22, 1.2] : [1.2, 0.22]; this.fuera = this.quieto ? [0, 0] : k ? [0, 1] : [1, 0]; this.u.lado.value = 0; this.golpe(1.6); if (this.quieto) this.fijar(); }
  golpe(f = 1) { if (!this.quieto) this.u.pulso.value = Math.max(this.u.pulso.value, f); }
  fijar() { this.u.corte.value = this.meta; this.u.luz.value.set(...this.brillo); this.mesa.pedir(); }
  /** Cada fotograma. El tamaño real del lienzo, porque gl_FragCoord va en píxeles de verdad. */
  mover(t, dt, lienzo) {
    if (!this.si) return; const u = this.u; u.res.value.set(lienzo.width, lienzo.height); u.alta.value = lienzo.width < lienzo.height * 0.9 ? 1 : 0; if (this.quieto) return;
    const k = 1 - Math.exp(-dt * 5), l = u.luz.value, f = u.deja.value; u.t.value = t % 600; u.sube.value = Math.min(1, u.sube.value + dt * 2.4); u.pulso.value *= Math.exp(-dt * 3.2); u.corte.value += (this.meta - u.corte.value) * k; l.x += (this.brillo[0] - l.x) * k; l.y += (this.brillo[1] - l.y) * k; f.x += (this.fuera[0] - f.x) * k; f.y += (this.fuera[1] - f.y) * k;
  }
  soltar() { this.suelto = true; this.u.mapa.value?.dispose(); for (const o of this.piezas) { o.geometry.dispose(); o.material.dispose(); } }
}
