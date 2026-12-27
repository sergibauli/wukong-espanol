// v68 · El campo de batalla del reto, en diagonal: el mundo de fuego abajo a la izquierda y el de hielo arriba a la derecha (mundos.js), cada uno con el dragón de su cuadro, que al tirar sopla sobre el dado (aliento.js),
// y el rayo que separa a los dos rivales. `poner` es como el de Cine (cine.js), que usa las mismas láminas.
// Sin WebGL la escena la dibujan Duelo.jsx y v67-viaje-duelo.css.
import { LinearFilter, Mesh, PlaneGeometry, RepeatWrapping, ShaderMaterial, TextureLoader, Vector2, Vector3, Vector4 } from "three";
import { Aliento, BANA, CINE, UNIFORMES } from "./aliento.js";
import { VIVO, encaje, esAlta, lamina } from "./mundos.js";

/** `linea()`: distancia con signo, en píxeles, a la diagonal que parte la pantalla (negativa, abajo a la izquierda: quien reta). `largo()`: dónde se está a lo largo de ella, en centenas. */
export const LINEA = /* glsl */ `uniform vec2 res, eje, nor, medida; uniform float corte, alta;
float linea(){ vec2 p = gl_FragCoord.xy / res - .5; return (dot(p, eje) - corte + .5) * medida.x; }
float largo(){ return dot(gl_FragCoord.xy - res * .5, vec2(nor.y, -nor.x)) + medida.y * .5; }`;
/** Pendiente de la diagonal: cuánto cuentan lo ancho y lo alto. En CSS es la misma: 38 % → 62 % en apaisado; 42 % → 58 % en vertical. */
const EJE = (alta) => (alta ? [0.16, 1] : [1, 0.24]);
const RUIDO = /* glsl */ `precision highp float;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }`;
/** La frontera de verdad: la línea, mordida por el fuego y el hielo. En la lucha se retuerce mucho más. Nada recto entre los dos. */
const FRENTE = /* glsl */ `uniform float t, sube, pulso, lucha, empuje; uniform vec2 onda;
float fb(vec2 p){ float r = 0., k = .5; for (int i = 0; i < 4; i++) { r += k * vn(p); p = p * 2.03 + vec2(17., 9.); k *= .5; } return r / .9375; }
float frente(){ float u = min(res.x, res.y) / 400., s = largo() / (100. * u); float L = medida.y / (100. * u), cen = exp(-pow((s / L - .5) * 2.8, 2.)), lengua = pow(vn(vec2(s * 1.15 + 3., t * .8)), 1.6) * 1.15 + vn(vec2(s * 3.3 + 7., t * 1.9)) * .32 - .42; // quien empuja se clava en el campo del otro a lenguas
  return linea() - empuje * u * (104. * lengua + 78. * cen - 12.) + ((vn(vec2(s * .9, t * .5)) - .5) * (62. + 40. * lucha) + (vn(vec2(s * 2.6 + 9., t * 1.1)) - .5) * (24. + 22. * lucha) + (vn(vec2(s * 7. + 4., t * 2.2)) - .5) * 8.) * u; }`;
/** Cada poco más de un segundo, el rayo descarga e ilumina los dos campos. */
const DESCARGA = /* glsl */ `float descarga(float t){ float k = t * .8, n = floor(k), f = fract(k - .3 * az(vec2(n, 3.))); return exp(-f * 7.) * (.65 + .35 * step(.5, fract(f * 11.))); }`;
const SUELO = /* glsl */ `uniform sampler2D mundoF, mundoH; uniform vec2 luz; uniform vec4 caja[2]; uniform vec3 cab[2], gesto[2]; uniform vec2 boca[2], ojo[2]; ${UNIFORMES} ${BANA} ${VIVO}
void main(){
  vec2 p = gl_FragCoord.xy / res; float d = frente(), u = min(res.x, res.y) / 400., k = step(0., d), d0 = d + (corte - .5) * medida.x, robo = step(0., d0) == k ? 0. : smoothstep(0., 110. * u, abs(d0)), as = res.x / res.y; p.y = 1. - p.y; // aquí, hacia abajo
  vec3 tono = mix(vec3(1., .42, .10), vec3(.22, .60, 1.), k); float mio = mix(luz.x, luz.y, k); vec2 ba = bana(gl_FragCoord.xy), q = p + (vec2(vn(p * vec2(as, 1.) * 24. - vec2(0., t * 3.2)), vn(p * vec2(as, 1.) * 27. + vec2(t * 2.6, 0.))) - .5) * .016 * ba.x;
  vec3 c = k > .5 ? mundoVivo(mundoH, q, as, 1., caja[1], cab[1], boca[1], ojo[1], gesto[1]) : mundoVivo(mundoF, q, as, 0., caja[0], cab[0], boca[0], ojo[0], gesto[0]);
  float l = dot(c, vec3(.3, .55, .15)); p.y = 1. - p.y;
  if (robo > 0.) { vec2 g = p * vec2(as, 1.); float hum = fb(g * 4. + vec2(0., -t * .8)), veta = pow(1. - abs(2. * fb(g * 5.5 + k * 9.) - 1.), 9.), fina = pow(1. - abs(2. * fb(g * 13. + 4.) - 1.), 11.), late = .55 + .45 * sin(t * 2.6 + hum * 9.); // lo que un campo le gana al otro: se quema y se agrieta, o se congela
    c = mix(c, mix((l * vec3(1.05, .24, .05) + l * l * vec3(1.1, .7, .25)) * (.45 + .8 * hum) + vec3(.13, .015, .0) + (vec3(1., .42, .06) * veta * 1.5 + vec3(1., .8, .4) * veta * veta * 1.4 + vec3(1., .3, .03) * fina * .5) * late, l * vec3(.34, .82, 1.5) + vec3(.03, .13, .38) * hum + vec3(.62, .88, 1.) * (veta * .75 + fina * .55) * (.7 + .3 * late), k) * .82, robo * .8); mio = mix(mio, max(mio, .8), robo); }
  c += tono * pow(l, 2.4) * (.08 + .34 * vn(vec2(t * 2.3, k * 7.))) * mio; c = mix(vec3(l) * tono * .55, c, .55 + .45 * min(mio, 1.)) * (.40 + .62 * mio); c += (c * 1.1 + .04) * mix(vec3(1., .42, .10), vec3(.25, .62, 1.), step(.5, gesto[1].y)) * (ba.x * .5 + ba.y * .6) * (1. - .45 * smoothstep(.35, .9, l)); c = min(c, 1.2);
  for (float i = 0.; i < 3.; i++) { // brasas que suben a un lado y escarcha al otro
    vec2 g = p * vec2(as, 1.) * (5. + i * 4.) + vec2(sin(t * .8 + p.y * 6. + i) * .25, t * (.55 + i * .28) * (k * 1.5 - 1.)), n = floor(g); float h = az(n + i * 17. + k * 31.), h2 = fract(h * 91.7); vec2 e = fract(g) - vec2(.2 + .6 * h, .2 + .6 * h2);
    c += mix(vec3(1., .55, .15), vec3(.65, .90, 1.), k) * exp(-dot(e, e) * (700. - 420. * h2)) * step(.74, h) * (.6 + .5 * sin(t * 4. + h * 50.)) * (.5 + mio); }
  float des = descarga(t); c *= 1. + des * .55 * exp(-abs(d) / (240. * u)); c += mix(vec3(1., .45, .12), vec3(.25, .55, 1.), k) * exp(-abs(d) / (74. * u)) * (.24 + pulso * .4 + des * .34); c *= 1. - .35 * dot(p - .5, p - .5) * 2.;
  if (onda.x > 0. && onda.x < 1.) { float q = d * onda.y, w = 1. - pow(1. - onda.x, 2.2), h = medida.x * .75 * w, z = (q - h + (vn(p * vec2(as, 1.) * 7.) - .5) * 60. * u) / (46. * u); c += mix(vec3(1., .55, .16), vec3(.45, .78, 1.), step(onda.y, 0.)) * (exp(-z * z) * 1.1 + smoothstep(-4., 0., z) * step(z, 0.) * .3) * (1. - onda.x); } // la ola del golpe barre el campo de quien pierde
  c *= 1. - .26 * lucha * smoothstep(60. * u, 200. * u, abs(d)); float al = sube; gl_FragColor = vec4(c * al, al); }`;
// La grieta es la del dueño (grieta.webp: arriba, en reposo; abajo, en pleno choque), enderezada en dos tiras que se repiten a lo largo. Aquí se tiende sobre la
// frontera y fluye hacia fuera: dos copias desfasadas que se relevan, retorcidas por un remolino que crece al alejarse del filo.
const RAYO = /* glsl */ `// fuego y hielo que se echan uno contra otro. No hay raya: la frontera es el sitio donde se deshacen
uniform sampler2D grieta; uniform float hayG; uniform vec3 peana[2];
vec3 tira(vec2 g, float cual){ float y = clamp(g.y, -.985, .985) * .5 + .5; return texture2D(grieta, vec2(g.x, cual > .5 ? y * .5 : .5 + y * .5)).rgb * smoothstep(1., .9, abs(g.y)); }
vec3 fluye(float s, float d, float alto, float largo, float cual, vec2 w, float v){ float a = abs(d) / alto; vec3 c = vec3(0.); for (float i = 0.; i < 2.; i++) { float f = fract(t * v + i * .5), n = floor(t * v + i * .5); vec2 g = vec2(s / largo + az(vec2(n, i)) + w.x * .10 * a + (f - .5) * .02, sign(d) * a * (1.12 - .24 * f * smoothstep(.02, .3, a)) + w.y * .22 * smoothstep(.03, .5, a)); c += tira(g, cual) * (1. - abs(2. * f - 1.)); } return c; }
void main(){
  float d = frente(), u = min(res.x, res.y) / 400., L = medida.y / (100. * u), s = largo() / (100. * u), k = step(0., d), des = descarga(t), cen = exp(-pow((s / L - .5) * 3., 2.));
  float R = (46. + 30. * pulso + 16. * des) * u * (.55 + .9 * vn(vec2(s * .8 + k * 7., t * .55))); R = mix(R, (70. + 190. * cen) * u * (.8 + .4 * vn(vec2(s * 1.4 + k * 5., t * 1.6))), lucha); float gana = (corte - .5) * (1. - 2. * k) * medida.x; R += max(0., gana - 30. * u) * 1.25 + max(0., empuje * (1. - 2. * k)) * 62. * u * cen * (1. - lucha); float a = abs(d), x = a / R; if (x > 1.15 && a > 150. * u * (1. + lucha)) discard;
  float ver = smoothstep(0., .12, sube * 1.9 - abs(s / L - .5) * 2.), v = (k > .5 ? .55 : .95) * (1. + lucha * 1.1);
  float liso = abs(mix(linea(), d, .35)); vec2 q = vec2(s * mix(1.9, 1.5, k), liso / (mix(92., 72., k) * u) + t * v), w = vec2(fb(q * 1.2 + vec2(3., t * .35)), fb(q * 1.2 + vec2(8., -t * .3))) - .5; float n = fb(q * 1.7 + w * (2.6 - k * .8)), h = 1. - abs(2. * fb(q * 2.1 + w * 1.6 + 30.) - 1.); n = mix(n * .52 + pow(h, 2.6) * .56, n * .45 + h * h * .62, k);
  float den = clamp((n * 1.75 - .46) * (1. - x * x * .9) - x * .26, 0., 1.), calor = clamp(pow(den, 1.15) * (1.02 + .22 * pulso) + .07 * exp(-a / (12. * u)), 0., 1.);
  float fino = smoothstep(.22, .78, fb(q * vec2(5.5, 4.) + w * 3. + 11.)); den = clamp(den * (.6 + .8 * fino), 0., 1.); calor = clamp(pow(calor, 1.25) * (.24 + .86 * fino), 0., 1.); // cada lengua lleva dentro hebras más finas
  vec3 f = mix(mix(vec3(.24, .01, .0), vec3(.86, .13, .01), smoothstep(.02, .30, calor)), mix(vec3(1., .46, .05), vec3(1., .88, .52), smoothstep(.56, .98, calor)), smoothstep(.24, .60, calor));
  vec3 g = mix(mix(vec3(.01, .05, .26), vec3(.05, .30, .88), smoothstep(.02, .34, calor)), mix(vec3(.30, .68, 1.), vec3(.86, .96, 1.), smoothstep(.62, 1., calor)), smoothstep(.30, .70, calor)), c = mix(f, g, k);
  float al = smoothstep(.0, mix(.46, .34, k), den) * .95; c *= al; al *= smoothstep(.05, .55, max(c.r, max(c.g, c.b))); // luz, no pintura: sin cercos oscuros
  vec3 hilos = vec3(0.);
  // la frontera, electrificada: un haz de hilos finísimos que se trenzan, se deshilachan y corren, con su red de venas alrededor. Nada grueso
  float T = floor(t * 16.), entre = fract(t * 16.), corre = .5 + .5 * sin(s * 2.1 - t * 8.) * sin(s * .9 + t * 4.3), abre = 1. + .8 * lucha + .5 * des;
  for (float i = 0.; i < 6.; i++) { float z = i * 11.3, m = i < 2. ? .75 : 1.15, o = (vn(vec2(s * 1.1 + z, t * .9 + i)) - .5) * 46. + (vn(vec2(s * 2.9 + z, t * 1.7)) - .5) * 26. + (vn(vec2(s * 7.3 + z, t * 3.1 + i)) - .5) * 13. + mix(vn(vec2(s * 19. + z, T)), vn(vec2(s * 19. + z, T + 1.)), entre) * 8. - 4. + (vn(vec2(s * 47. + z, T * 1.3)) - .5) * 4.6;
    float b = abs(d / u - o * m * abre), luce = (i < 2. ? .8 : smoothstep(.40, .70, vn(vec2(s * 1.3 + z, t * 1.2 + i)))) * (.45 + .55 * corre) * (.75 + .25 * az(vec2(T, i))), gr = max((i < 1. ? 1.15 : .55) * (1. + .6 * des + .5 * lucha), 1. / u);
    hilos += (mix(vec3(1., .40, .10), vec3(.24, .56, 1.), smoothstep(-8., 8., d / u + (i - 2.5) * 5.)) * (exp(-b / 2.6) * .62 + exp(-b / 11.) * .15) + vec3(1., .97, .93) * exp(-b * b / (gr * gr)) * 1.15) * luce; }
  if (a < 95. * u) { vec2 v = vec2(s * 2.6, d / (38. * u)) + w * 1.7; float red = pow(1. - abs(2. * fb(v + vec2(t * .22, T * .021)) - 1.), 26.), red2 = pow(1. - abs(2. * fb(v * 2.3 + vec2(-t * .3, 5. + T * .03)) - 1.), 22.); hilos += mix(vec3(1., .62, .26), vec3(.55, .82, 1.), k) * (red * 1.25 + red2 * .8) * exp(-a / (27. * u * abre)) * (.35 + .65 * vn(vec2(s * 2.2, t * 2.4))) * (1. + des); } // las venas: se bifurcan solas
  { float cu = s * 1.5 - t * 1.9, n0 = floor(cu), h = az(vec2(n0, 2.)), sb = (fract(cu) - .5) * 66., db = d / u - ((vn(vec2(s * 1.1, t * .9)) - .5) * 25.); hilos += vec3(1., .96, .9) * exp(-(sb * sb * .06 + db * db) / 7.) * step(.45, h) * 1.4 + mix(vec3(1., .55, .2), vec3(.4, .7, 1.), k) * exp(-length(vec2(sb * .4, db)) / 7.) * step(.45, h) * .5; } // las cargas que la recorren
  for (float i = 0.; i < 7.; i++) { // relámpagos que saltan de un campo al otro y se apagan
    float z = t * (1.5 + i * .33 + lucha * 1.3) + i * .37, e = floor(z), vida = pow(1. - fract(z), 1.6), h1 = az(vec2(e, i + 3.)), h2 = az(vec2(i, e + 5.)); if (h2 < .30 - .30 * lucha) continue;
    float s0 = mix(h1 * L, L * (.32 + .36 * h1), lucha), lar = (46. + 86. * h2 + 70. * lucha) * u, m = clamp(d / lar, -1., 1.), eje = s0 + m * (h2 - .5) * 1.5 + ((vn(vec2(d / (26. * u), e * 3. + i)) - .5) * .62 + (vn(vec2(d / (9. * u), e * 5. + i)) - .5) * .20) * (1. - .4 * abs(m)), b = abs(s - eje) * 100. * u, afina = 1. - abs(m); if (abs(d) > lar) continue;
    hilos += (mix(vec3(1., .46, .14), vec3(.30, .62, 1.), k) * exp(-b / (5. * u)) * .6 + vec3(1.) * smoothstep(max(1.5 * u * (.25 + afina), 1.6), .15 * u, b) * 1.2) * vida * smoothstep(0., .35, afina) * (.65 + .35 * az(vec2(floor(t * 22.), i))); }
  vec2 o = vec2(s * 3.2, d / (30. * u)) + vec2(sin(t + d * .01) * .3, -sign(d) * t * (1.8 + lucha * 2.)), j = floor(o); float hh = az(j + k * 9.); vec2 e = fract(o) - vec2(.5 + .4 * (hh - .5), .5); c += mix(vec3(1., .66, .26), vec3(.72, .90, 1.), k) * exp(-dot(e, e) * 260.) * step(.70, hh) * smoothstep(1.1, .3, x) * 1.6; // chispas y esquirlas
  if (hayG > .5) { vec2 w2 = w * 2. + (vec2(vn(vec2(s * 4., d / (30. * u) - sign(d) * t * 1.6)), vn(vec2(s * 5. + 9., d / (26. * u) - sign(d) * t * 1.9))) - .5) * .6; float ph = .94 + .08 * sin(t * 7. + s * 3.) + .22 * des + .10 * min(pulso, 1.5); vec3 g1 = fluye(s, d, (96. + 26. * pulso) * u, 4.1, 0., w2, .62), g2 = lucha > .01 ? fluye(s, d, (150. + 150. * cen) * u, 4.4, 1., w2, .95) : vec3(0.); g1 = pow(g1, vec3(1.15)) * mix(.86, 1., smoothstep(.02, .22, a / (96. * u))); g2 = pow(g2, vec3(1.35)) * mix(.72, .9, smoothstep(.0, .5, a / (150. * u * (1. + cen)))); vec3 fo = max(g1 * (1. - lucha * .45), g2 * lucha) * ph; float lf = k > .5 ? dot(fo, vec3(.1, .45, .45)) : dot(fo, vec3(.36, .60, .04)); lf = min(lf * 1.06, 1.); vec3 puro = k > .5 ? vec3(pow(lf, 6.), pow(lf, 2.1), min(1., lf * 1.5)) : vec3(min(1., lf * 1.6), pow(lf, 1.75), pow(lf, 8.) * .75); fo = puro + vec3(1., .96, .92) * (exp(-a / (1.7 * u)) * .7 + exp(-a / (8. * u)) * .10) * (.35 + .9 * vn(vec2(s * 6., t * 5.))); float so = clamp(max(gana, max(0., empuje * (1. - 2. * k)) * 50. * u) / (90. * u), 0., 1.); c = c * mix(mix(.0, .2, so), .22, lucha) + hilos * mix(.72, .8, lucha) + fo; al = al * mix(mix(.0, .2, so), .22, lucha) + smoothstep(.12, .95, max(fo.r, max(fo.g, fo.b))); al = min(al, 1.); } else c += hilos;
  vec2 pz = gl_FragCoord.xy / res; float libra = 1.; for (int i = 0; i < 2; i++) { vec2 o = (pz - peana[i].xy) / vec2(peana[i].z, peana[i].z * .62 * res.x / res.y); libra *= 1. - .92 * smoothstep(1.15, .7, length(o)) * step(.001, peana[i].z); } c *= libra; al *= libra; // la meseta que pisa cada uno no se tapa
  c *= ver; al = max(al, min(1., max(c.r, max(c.g, c.b)) * .45)) * ver; gl_FragColor = vec4(c, al); }`;
const ARROLLA = 1.75, suave = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
export class Campo {
  constructor(mesa, base, quieto) {
    const V = (value) => ({ value }); this.mesa = mesa; this.base = base; this.quieto = quieto; this.meta = this.medio = 0.5; this.brillo = [1, 1];
    this.u = { res: V(new Vector2(1, 1)), corte: V(0.5), alta: V(0), eje: V(new Vector2(1, 0.6)), nor: V(new Vector2(1, 0)), medida: V(new Vector2(1, 1)), lado: V(0), t: V(1.2), sube: V(0), pulso: V(0), lucha: V(0), empuje: V(0), onda: V(new Vector2(0, 1)), mundoF: V(null), mundoH: V(null), grieta: V(null), hayG: V(0), peana: V([new Vector3(), new Vector3()]), caja: V([new Vector4(0, 0, 1, 1), new Vector4(0, 0, 1, 1)]), cab: V([new Vector3(), new Vector3()]), gesto: V([new Vector3(), new Vector3()]), boca: V([new Vector2(), new Vector2()]), ojo: V([new Vector2(), new Vector2()]), luz: V(new Vector2(1, 1)) };
    this.aliento = new Aliento(mesa.camara, this.u.res, base); Object.assign(this.u, Object.fromEntries(Object.entries(this.aliento.u).filter(([n]) => /^a[A-Z]/.test(n))));
    const pon = (frag, orden) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${RUIDO}\n${DESCARGA}\n${LINEA}\n${FRENTE}\n${frag}`, uniforms: this.u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.frustumCulled = false; o.renderOrder = orden; o.visible = false; mesa.camara.add(o); return o; };
    this.suelo = pon(SUELO, 4); this.rayo = pon(RAYO, 7.6); this.cola = new Aliento(mesa.camara, this.u.res); this.piezas = [this.suelo, this.rayo, ...this.aliento.piezas, ...this.cola.piezas];
  }
  /** Las dos láminas de esta orientación; si la pantalla gira, se cambian. Devuelve la promesa. */
  traerMundos() {
    const alta = esAlta(this.mesa.w || innerWidth, this.mesa.h || innerHeight); if (this.pide === alta) return this.trae; this.pide = alta; const u = this.u;
    const foto = (k) => new TextureLoader().loadAsync(`${this.base}juegos/viaje/${lamina(k, alta)}.webp`).then((x) => { x.generateMipmaps = false; x.minFilter = LinearFilter; return x; });
    return (this.trae = Promise.all([foto(0), foto(1)]).then(([a, b]) => { if (this.suelto || this.pide !== alta) { a.dispose(); b.dispose(); return; } for (const n of ["mundoF", "mundoH"]) u[n].value?.dispose(); u.mundoF.value = a; u.mundoH.value = b; if (this.si) this.abrir(true); this.mesa.pedir(); }).catch((e) => { this.pide = null; throw e; }));
  }
  get hayMundos() { return !!this.u.mundoH.value; }
  /** Se descarga al acercarse a un reto o, como tarde, al abrirse. */
  preparar() {
    const u = this.u; if (this.pide !== "puesta") this.traerMundos().catch(() => {});
    if (!u.grieta.value && !this.pideG) { this.pideG = true; new TextureLoader().loadAsync(`${this.base}juegos/viaje/grieta.webp`).then((x) => { if (this.suelto || u.grieta.value) return x.dispose(); x.wrapS = RepeatWrapping; x.generateMipmaps = false; x.minFilter = LinearFilter; u.grieta.value = x; u.hayG.value = 1; this.mesa.pedir(); }).catch(() => { this.pideG = false; }); }
  }
  /** ¿Pueden soplar los dragones del campo? Si no, ataca el de malla (dragon.js). */
  get ok() { return this.hayMundos && !this.quieto; }
  /** Como Cine.poner: `seg`, null mientras se espera la tirada o el segundo del ataque que toca. */
  poner(n, t, { seg = null, brio = 0 }) { if (this.toca == null) return; const r = this.u.res.value; this.seg = seg; this.aliento.poner(encaje(r.x, r.y, this.toca, false), this.toca, t, seg, n.radio, brio); }
  parar() {}
  abrir(si) { this.preparar(); this.si = si; if (!si || !this.abierto) { this.u.sube.value = si && this.quieto ? 1 : 0; this.u.corte.value = this.meta = this.medio = 0.5; this.brillo = [1, 1]; this.u.luz.value.set(1, 1); this.toca = null; this.seg = null; this.aliento.parar(); this.lleva = 0; this.pelea = null; this.arrolla = 0; this.u.empuje.value = 0; this.u.onda.value.x = 0; } this.abierto = si && !!this.u.mundoH.value; this.suelo.visible = this.abierto; this.rayo.visible = si; if (!si) { this.u.lado.value = 0; this.aliento.parar(); this.cola.parar(); } this.mesa.pedir(); }
  /** `k`: quién ataca (0 reta, 1 rival) o null. La línea cede un poco ante él y su lado se enciende. */
  turno(k) { const a = 0.05; this.pelea = null; this.arrolla = 0; this.meta = this.medio + (k == null ? 0 : k ? -a : a); this.brillo = k == null ? [1, 1] : k ? [0.42, 1.12] : [1.12, 0.42]; this.u.lado.value = k == null ? 0 : k ? 1 : -1; this.toca = k; this.seg = null; this.ruge = 0; this.aliento.parar(); if (this.quieto) this.fijar(); }
  /** `n`: las rondas que lleva de ventaja quien va a la izquierda (o abajo). La frontera descansa en el campo de quien va perdiendo. */
  ventaja(n) { this.medio = 0.5 + 0.06 * n; this.lleva = n; if (this.pelea == null && !(this.arrolla > 0)) this.meta = this.medio; if (this.quieto) this.fijar(); }
  /** El lado que gana empuja la línea y su dragón vuelve a rugir. */
  ganar(k) { this.medio = k ? 0.33 : 0.67; this.lleva = k ? -3 : 3; this.turno(k); this.brillo = k ? [0.3, 1.15] : [1.15, 0.3]; this.u.lado.value = 0; this.golpe(1.6); if (this.quieto) return this.fijar(); this.toca = null; this.rugidor = k; this.ruge = 2.6; }
  /** Los dos campos se echan uno contra otro. `k`: quién va a ganar (null, empate): primero cede y luego remonta. `alGolpe(n)`: cada empellón. */
  luchar(k = null, alGolpe) { if (this.quieto) return; this.turno(null); this.pelea = 0; this.gana = k; this.alGolpe = alGolpe; this.empellon = 0; this.brillo = [1.05, 1.05]; this.golpe(1.2); }
  /** Se decide: el campo de `k` avanza a tres empellones, inunda el del otro y, al retirarse, se queda con un trozo. Sin `k`, empate. */
  romper(k = null) { if (this.quieto || this.pelea == null) return; this.pelea = null; this.golpe(2.4); if (k == null) return; this.arrolla = ARROLLA; this.dir = k ? -1 : 1; this.empellon = 0; this.medio += this.dir * 0.06; this.lleva = (this.lleva || 0) + this.dir; this.u.onda.value.set(0.001, this.dir); }
  golpe(f = 1) { if (!this.quieto) this.u.pulso.value = Math.max(this.u.pulso.value, f); }
  fijar() { this.u.corte.value = this.meta; this.u.luz.value.set(...this.brillo); this.mesa.pedir(); }
  /** Cada fotograma. El tamaño real del lienzo, porque gl_FragCoord va en píxeles de verdad. */
  mover(t, dt, lienzo) {
    const u = this.u; u.res.value.set(lienzo.width, lienzo.height); if (!this.si) return; const alta = lienzo.width < lienzo.height * 0.9 ? 1 : 0; u.alta.value = alta;
    { const W0 = lienzo.width, H0 = lienzo.height; if (this.medido !== W0 * 1e5 + H0) { this.medido = W0 * 1e5 + H0; if (typeof this.pide === "boolean" && this.pide !== !!alta) this.traerMundos().catch(() => {}); for (const k of [0, 1]) { const e = encaje(W0, H0, k, false); u.caja.value[k].set(e.x, e.y, e.w, e.h); if (e.meseta) u.peana.value[k].set(e.meseta[0], 1 - e.meseta[1] - 0.05, e.w * 0.17); else u.peana.value[k].z = 0; u.cab.value[k].set(...e.cab); u.boca.value[k].set(...e.boca); u.ojo.value[k].set(...e.ojo); } }
      const [a, b] = EJE(alta), W = lienzo.width, H = lienzo.height, n = Math.hypot(a / W, b / H), nx = a / W / n, ny = b / H / n; u.eje.value.set(a, b); u.nor.value.set(nx, ny); u.medida.value.set(1 / n, alta ? W / ny : H / nx); } if (this.quieto) return;
    const luchan = this.pelea != null, toca = (n) => { if (this.empellon < n) { this.empellon = n; this.golpe(1.3 + n * 0.3); this.alGolpe?.(n - 1); } }; let brazo = (this.lleva || 0) * 0.16, prisa = 5; // `brazo`: cuánto se clava en el otro campo quien empuja (+, quien va a la izquierda o abajo)
    if (luchan) { // el pulso: quien va a perder gana terreno, el otro aguanta y remonta
      this.pelea += dt; const p = this.pelea, g = this.gana == null ? 0 : this.gana ? -1 : 1, va = g ? -0.10 * suave((p - 0.3) / 0.5) + 0.19 * suave((p - 1.25) / 0.75) : Math.sin(p * 3.4) * 0.09; if (p > 0.35) toca(1); if (p > 1.3) toca(2);
      this.meta = this.medio + (g || 1) * va + (Math.sin(p * 21) * 0.010 + Math.sin(p * 37) * 0.006) * Math.min(1, p * 1.6); brazo = (g || 1) * va * 7; prisa = 9;
    } else if (this.arrolla > 0) { // arrolla a empellones, inunda y se retira despacio
      this.arrolla -= dt; const q = ARROLLA - this.arrolla, a = suave(q / 0.2) * 0.13 + suave((q - 0.34) / 0.2) * 0.13 + suave((q - 0.68) / 0.24) * 0.14; if (q > 0.3) toca(3); if (q > 0.64) toca(4); this.meta = 0.5 + this.dir * Math.min(0.39, a + 0.03); brazo = this.dir * (0.7 + 0.9 * Math.abs(Math.sin((q / 0.34) * Math.PI))); prisa = 13; if (this.arrolla <= 0) this.meta = this.medio;
    } else if (this.toca != null && this.seg != null) { // el aliento de quien tira empuja la frontera mientras dura
      const s = this.seg, d = this.toca ? -1 : 1, f = suave((s - CINE.prende) / 0.35) * (1 - suave((s - CINE.estalla) / 0.8)), alza = 1 + 0.18 * Math.sin(t * 13); this.meta = this.medio + d * (0.03 + 0.065 * f * alza); brazo += d * 1.15 * f * alza; if (f > 0.5) this.golpe(0.35);
    }
    if (!luchan && !(this.arrolla > 0) && this.toca == null) this.meta = this.medio; u.empuje.value += (brazo - u.empuje.value) * (1 - Math.exp(-dt * (luchan || this.arrolla > 0 ? 10 : 3.2))); if (u.onda.value.x > 0) u.onda.value.x = u.onda.value.x >= 1 ? 0 : Math.min(1, u.onda.value.x + dt / 1.1);
    u.lucha.value += ((luchan || this.arrolla > 0 ? 1 : 0) - u.lucha.value) * (1 - Math.exp(-dt * (luchan ? 5.5 : 3.2))); const k = 1 - Math.exp(-dt * (prisa === 5 ? 2.6 : prisa)), l = u.luz.value; u.t.value = t % 600; u.sube.value = Math.min(1, u.sube.value + dt * 2.4); u.pulso.value *= Math.exp(-dt * 3.2); u.corte.value += (this.meta - u.corte.value) * k; l.x += (this.brillo[0] - l.x) * k; l.y += (this.brillo[1] - l.y) * k;
    this.ruge = Math.max(0, (this.ruge || 0) - dt); for (const i of [0, 1]) { const g = u.gesto.value[i], G = this.toca === i ? this.aliento.gesto : null, r = !G && this.rugidor === i ? suave(this.ruge / 0.5) * suave((2.6 - this.ruge) / 0.35) : 0, p = 1 - Math.exp(-dt * 14); g.x += ((G?.x ?? 0) - g.x) * p; g.y += ((G?.y ?? (luchan || this.arrolla > 0 ? 0.55 : r)) - g.y) * p; g.z += ((G?.z ?? r) - g.z) * p; }
  }
  soltar() { this.suelto = true; this.u.mundoH.value?.dispose(); this.u.mundoF.value?.dispose(); this.u.grieta.value?.dispose(); this.aliento.soltar(); this.cola.soltar(); for (const o of [this.suelo, this.rayo]) { o.geometry.dispose(); o.material.dispose(); } }
}
