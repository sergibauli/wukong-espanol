// v37 · UNO, «Los cuatro mundos»: el paisaje vivo que hay detrás de la mesa. Un solo rectángulo con WebGL a pelo (sin three):
// dos pinturas (la de ahora y la que llega), cada una con su mapa (R profundidad · G lava o agua · B lo que se mece).
// El mundo nuevo se abre en círculo desde el punto donde cae la carta. Las partículas viven en la tarjeta gráfica.
// Arte: scripts/juegos-arte/cuatro_mundos.py + publicar-uno.py → public/juegos/uno/.
import { PintorDragon } from "./dragon.js";
const TIPO = { red: 0, green: 1, blue: 2, yellow: 3 };
const LUZ = { red: [1, 0.55, 0.16], green: [0.82, 1, 0.45], blue: [0.55, 0.95, 1], yellow: [1, 0.86, 0.42] };
const PARTICULAS = 64;
export const rutaMundo = (palo, alto) => `./juegos/uno/${palo}${alto ? "-alto" : ""}.webp`;

const VERT = "attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }";
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uA, uMA, uB, uMB;
uniform vec2 uRes, uPunto, uMira;
uniform float uT, uTA, uTB, uRadio, uFuerza, uAbre, uVida, uAlto;
uniform vec3 uLuz;
float az(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + 1.), f.x), f.y); }
// La pintura cubre la pantalla; anclada un poco hacia arriba, donde están los palacios
vec2 encaja(vec2 q) {
  float img = uAlto > .5 ? .5625 : 1.7778, pan = uRes.x / uRes.y;
  vec2 e = pan > img ? vec2(1., img / pan) : vec2(pan / img, 1.);
  e *= .93; // aire a los lados: la cámara se mece
  return vec2((q.x - .5) * e.x + .5, 1. - (1. - q.y) * e.y - (1. - e.y) * .22);
}
// 1 = cielo limpio, también alrededor: así las nubes no arrastran el filo de las montañas
float cielo(sampler2D ma, vec2 q) {
  float r = min(min(texture2D(ma, q).r, texture2D(ma, q - vec2(0., .024)).r), min(texture2D(ma, q + vec2(.018, -.012)).r, texture2D(ma, q - vec2(.018, .012)).r));
  return smoothstep(.955, .99, r);
}
vec3 pinta(sampler2D t, sampler2D ma, float tipo, vec2 q) {
  vec2 u = encaja(q);
  vec3 m = texture2D(ma, u).rgb;
  float cerca = 1. - m.r;
  u += uMira * (.004 + .024 * cerca) * vec2(1., .6);
  m = texture2D(ma, u).rgb; cerca = 1. - m.r;
  vec3 c;
  // El cielo corre: solo donde no hay nada delante
  float ci = smoothstep(.93, .985, m.r) * uVida; vec3 nubes = vec3(0.);
  if (ci > .01 && tipo > -.5 && (tipo < .5 || tipo > 2.5)) {
    float ti = uT * .045, a = fract(ti), b = fract(ti + .5); vec2 ua = u + vec2((a - .5) * .09, 0.), ub = u + vec2((b - .5) * .09, 0.);
    vec3 na = texture2D(t, ua).rgb, nb = texture2D(t, ub).rgb; // el sol y su halo no viajan con las nubes
    vec2 cs = tipo < .5 ? (uAlto > .5 ? vec2(.333, .785) : vec2(.314, .785)) : (uAlto > .5 ? vec2(.49, .815) : vec2(.495, .80)), fs = uAlto > .5 ? vec2(1., 1.7778) : vec2(1.7778, 1.);
    #define SOL(q) smoothstep(.16, .27, length(((q) - cs) * fs))
    float ka = cielo(ma, ua) * (1. - abs(a * 2. - 1.)) * SOL(ua), kb = cielo(ma, ub) * (1. - abs(b * 2. - 1.)) * SOL(ub);
    nubes = (na * ka + nb * kb) / max(.001, ka + kb); ci = uVida * cielo(ma, u) * smoothstep(.0, .5, ka + kb) * SOL(u);
  } else ci = 0.;
  if (tipo < .5) {                                   // llamas: la lava baja, el aire tiembla
    float ti = uT * .17, a = fract(ti), b = fract(ti + .5);
    vec2 r = vec2(ru(u * 14. + uT * .1) - .5, ru(u * 14. + 7.) - .5) * .012, baja = vec2(-.012, .085) * (.25 + cerca);
    vec2 tiembla = vec2(ru(vec2(u.x * 30., u.y * 26. - uT * 2.2)) - .5, 0.) * .0035 * uVida;
    float k = smoothstep(.25, .75, m.g) * uVida;
    c = texture2D(t, u + tiembla).rgb;
    if (k > .01) { vec3 l = mix(texture2D(t, u + r + baja * a).rgb, texture2D(t, u + r + baja * b).rgb, abs(a * 2. - 1.)); c = mix(c, l * (1.05 + .22 * sin(uT * 1.7 + u.x * 9. + u.y * 5.)), k); }
    c *= 1. + uVida * .10 * smoothstep(.35, .8, c.r - c.b) * sin(uT * 1.3 + u.x * 6.); c = mix(c, nubes, ci);
    // El volcán: penacho de humo, surtidor de lava y resplandor que late
    vec2 cr = uAlto > .5 ? vec2(.616, .852) : vec2(.647, .848), w = (u - cr) * (uAlto > .5 ? vec2(1., 1.7778) : vec2(1.7778, 1.)); float lat = .6 + .4 * ru(vec2(uT * 1.8, 3.));
    if (uVida > .5) {
      float su = max(0., w.y), an = .035 + su * .55, ej = w.x + su * su * 1.2 - (ru(vec2(su * 7. - uT * .5, 1.)) - .5) * su * .5;
      float hu = ru(vec2(ej * 13., su * 11. - uT * .9)) * .6 + ru(vec2(ej * 29. + 5., su * 24. - uT * 1.5)) * .4; hu = smoothstep(.28, .72, hu + .28 * smoothstep(1., .0, abs(ej) / an)) * smoothstep(1.15, .35, abs(ej) / an) * smoothstep(-.01, .03, w.y) * smoothstep(.34, .10, su);
      c = mix(c, mix(vec3(1., .42, .12) * lat, vec3(.20, .06, .07), smoothstep(.0, .11, su)), hu * .85 * smoothstep(.6, .9, m.r));
      float sb = max(0., w.y + .012), tu = ru(vec2(w.x * 38. + 9., sb * 16. - uT * 3.4)) * .6 + ru(vec2(w.x * 80., sb * 34. - uT * 5.5)) * .4, ax = w.x + (tu - .5) * .035 * smoothstep(0., .06, sb);
      float ch = exp(-pow(ax / (.011 + sb * .24), 2.)) * exp(-sb * (17. - 6. * lat)) * smoothstep(-.03, .012, w.y) * (.55 + .7 * tu);
      c = mix(c, vec3(1., .50 + .42 * ch, .12 + .5 * ch * ch), min(1., ch * 1.25)); c += vec3(1., .30, .06) * exp(-dot(w, w) * 60.) * .55 * lat;
      float ce = ru(vec2(u.x * 4. - uT * .10, u.y * 11. + uT * .03)) * .6 + ru(vec2(u.x * 9. - uT * .19, u.y * 23.)) * .4; c = mix(c, vec3(.42, .10, .05), smoothstep(.52, .95, ce) * .55 * smoothstep(.25, .8, m.r) * smoothstep(.75, .4, u.y));
    }
  } else if (tipo < 1.5) {                           // bambú: hojas al viento, agua mansa y rayos de sol
    float vi = (sin(uT * .8 + u.x * 9. + u.y * 5.) + .6 * sin(uT * 1.9 + u.x * 23.)) * uVida;
    vec2 w = vec2(vi * .0062 * m.b * (.4 + cerca) * smoothstep(.35, 1., u.y), 0.);
    w.x += m.g * uVida * (ru(vec2(u.x * 9., u.y * 70. + uT * 1.6)) - .5) * .026;
    c = texture2D(t, u + w).rgb;
    vec2 s = vec2(.40, 1.06) - u; float an = atan(s.x * 1.6, s.y);
    float ra = ru(vec2(an * 11. + uT * .05, uT * .09)) * ru(vec2(an * 27. - uT * .04, 3.));
    c += vec3(1., .93, .55) * ra * ra * 2.3 * smoothstep(1.15, .1, length(s)) * (.35 + .65 * m.r);
    float ni = ru(vec2(u.x * 3. - uT * .10, u.y * 8. + uT * .02)) * .6 + ru(vec2(u.x * 7. - uT * .17, u.y * 17.)) * .4; // bruma entre las cañas
    c = mix(c, vec3(.88, 1., .78), uVida * smoothstep(.42, .9, ni) * .62 * smoothstep(.25, .85, m.r) * smoothstep(.78, .45, u.y));
  } else if (tipo < 2.5) {                           // mar: todo ondea y la luz baja desde la superficie
    vec2 w = vec2(sin(u.y * 17. + uT * .9) + sin(u.y * 41. - uT * 1.3) * .4, cos(u.x * 15. + uT * .7)) * .0032 * uVida;
    w.x += sin(uT * 1.1 + u.y * 9. + u.x * 13.) * .013 * m.b * uVida;
    c = texture2D(t, u + w).rgb;
    float an = (u.x - .42) / (1.55 - u.y), ra = ru(vec2(an * 13. + uT * .06, uT * .11)) * ru(vec2(an * 31. - uT * .05, 5.));
    c += vec3(.5, .95, 1.) * ra * ra * 2.4 * smoothstep(.05, 1., u.y);
    float su = smoothstep(.62, .3, u.y) * smoothstep(.97, .7, m.r); vec2 g = vec2(u.x / (.72 - u.y), 1. / (.72 - u.y)) * 5.;
    float re = 1. - abs(ru(g + uT * .35) + ru(g * 1.7 - uT * .28) - 1.) * 2.4; c += vec3(.35, .6, .55) * max(0., re * re * re * sign(re)) * su * .62;
  } else {                                           // cielo: bruma que cruza y sol que respira
    c = texture2D(t, u + vec2(sin(uT * .22 + u.y * 7.) * .0022 * cerca * uVida, 0.)).rgb; c = mix(c, nubes, ci);
    // Mar de nubes: lo blanco rueda hacia un lado; escaleras y farolas se quedan quietas
    float no = smoothstep(.12, .4, cerca) * uVida * smoothstep(.55, .75, c.g) * smoothstep(.28, .5, c.b);
    if (no > .01) { float ti = uT * .10, a = fract(ti), b = fract(ti + .5); vec2 co = vec2(.075, .012) * (.3 + cerca), on = vec2(0., ru(u * 9. + uT * .15) - .5) * .02;
      vec3 l1 = texture2D(t, u + on + co * (a - .5)).rgb, l2 = texture2D(t, u + on + co * (b - .5)).rgb; float k1 = (1. - abs(a * 2. - 1.)) * smoothstep(.45, .7, l1.g) + .001, k2 = (1. - abs(b * 2. - 1.)) * smoothstep(.45, .7, l2.g) + .001;
      c = mix(c, (l1 * k1 + l2 * k2) / (k1 + k2), no * smoothstep(.0, .2, k1 + k2)); }
    float ni = ru(vec2(u.x * 3.2 - uT * .06, u.y * 9.)) * .6 + ru(vec2(u.x * 7. - uT * .11, u.y * 19. + 4.)) * .4;
    c = mix(c, vec3(1., .95, .82), uVida * smoothstep(.42, .9, ni) * .75 * smoothstep(.12, .45, u.y) * smoothstep(.80, .5, u.y) * smoothstep(.1, .5, m.r));
    vec2 s = vec2(.5, .80) - u; s.x *= 1.6; vec2 rd = normalize(s + 1e-4);
    c += vec3(1., .85, .45) * ru(rd * 4.5 + uT * vec2(.10, .07) + 20.) * .42 * smoothstep(.9, .1, length(s));
  }
  return c;
}
void main() {
  vec2 q = v, d = (q - uPunto) * vec2(uRes.x / uRes.y, 1.);
  vec3 c;
  if (uAbre < .5) c = pinta(uA, uMA, uTA, q);
  else {
    float l = length(d), borde = (ru(d * 7. + uT * .6) - .5) * .13 + (ru(d * 24. - uT) - .5) * .035, k = l + borde - uRadio;
    float onda = exp(-k * k * 90.) * uFuerza;
    q -= normalize(d + 1e-4) * onda * .035;
    c = k < 0. ? pinta(uB, uMB, uTB, q) : pinta(uA, uMA, uTA, q);
    c += uLuz * (exp(-k * k * 900.) * 1.3 + exp(-abs(k) * 11.) * .42) * uFuerza;
  }
  // La mesa y las cartas mandan: viñeta y suelo más hondo
  vec2 h = v - vec2(.5, .56); c *= 1. - .55 * smoothstep(.28, .86, length(h * vec2(1., .92))); c *= .80 + .20 * smoothstep(.0, .55, v.y);
  gl_FragColor = vec4(c, 1.);
}`;

// Partículas: su sitio sale solo del tiempo y de una semilla. s = (x, y, tamaño, fase)
const VP = `
attribute vec4 s; uniform float uT, uTipo, uPx, uEstalla; uniform vec2 uRes, uPunto; varying float g, a, k;
void main() {
  float t = uT, asp = uRes.x / uRes.y; vec2 p; float tam; k = s.w;
  if (uTipo < .5) { float y = fract(s.y + t * (.05 + .09 * s.z)); p = vec2(s.x + sin(t * (.6 + s.z) + s.w * 6.) * .03 + y * .05, y); tam = 5. + 9. * s.z; a = smoothstep(0., .08, y) * smoothstep(1., .45, y) * (.55 + .45 * sin(t * 6. + s.w * 40.)); }
  else if (uTipo < 1.5) { float y = fract(s.y + t * (.028 + .03 * s.z)); p = vec2(fract(s.x + sin(t * .5 + s.w * 6.) * .05 + y * .16), 1.06 - y * 1.12); tam = 15. + 17. * s.z; a = s.w < .55 ? .95 : 0.; }
  else if (uTipo < 2.5) { float y = fract(s.y + t * (.045 + .05 * s.z)); p = vec2(s.x + sin(t * 1.6 + s.w * 6.) * .012, y * 1.1 - .05); tam = 5. + 17. * s.z * s.z; a = .8 * smoothstep(1., .7, y); }
  else { float y = fract(s.y + t * .018 * (.5 + s.z)); p = vec2(fract(s.x + t * .012 * (.4 + s.z) + sin(t * .4 + s.w * 6.) * .02), y); tam = 5. + 9. * s.z; a = (.35 + .65 * pow(.5 + .5 * sin(t * 1.7 + s.w * 40.), 3.)) * smoothstep(0., .1, y) * smoothstep(1., .8, y); }
  // Estallido al caer la carta: salen del punto y se van frenando
  if (uEstalla > 0. && s.w < .6) { float an = s.x * 6.283, f = 1. - pow(1. - uEstalla, 3.); p = uPunto + vec2(cos(an) / asp, sin(an)) * f * (.12 + .42 * s.y) + vec2(0., (uTipo > .5 && uTipo < 1.5 ? -.12 : .1) * uEstalla * uEstalla); a = 1. - uEstalla; tam *= 1.5; }
  g = t * (.5 + s.z) + s.w * 6.; gl_Position = vec4(p * 2. - 1., 0., 1.); gl_PointSize = tam * uPx;
}`;
const FP = `
precision highp float; varying float g, a, k; uniform float uTipo;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.; float r = length(p); vec4 c = vec4(0.);
  if (uTipo < .5) { float f = exp(-r * r * 5.); c = vec4(vec3(1., .55 + .35 * f, .15 + .5 * f) * f, 0.); }
  else if (uTipo < 1.5) { float s = sin(g), o = cos(g); p = vec2(p.x * o - p.y * s, p.x * s + p.y * o); p.y /= .35 + .65 * abs(cos(g * 1.3)); float an = .30 * (1. - p.x * p.x), f = smoothstep(an, an - .12, abs(p.y)) * step(abs(p.x), 1.); vec3 v = mix(vec3(.42, .68, .2), vec3(.86, .93, .4), k * 1.6) * (abs(p.y) < .035 ? .8 : 1.); c = vec4(v * f, f); }
  else if (uTipo < 2.5) { float f = smoothstep(1., .9, r) * (.10 + .75 * smoothstep(.62, .95, r)) + smoothstep(.26, .05, length(p - vec2(-.38, -.42))); c = vec4(vec3(.8, .98, 1.) * f, f * .3); }
  else { float f = exp(-r * r * 6.) + max(0., 1. - abs(p.x * p.y) * 60.) * max(0., 1. - r) * .7; c = vec4(vec3(1., .88, .5) * f, 0.); }
  gl_FragColor = c * a;
}`;

// Los habitantes de cada mundo: bombas de lava y aves de fuego, grullas, bancos de peces, farolillos que suben al cielo
const VF = `
attribute vec4 s; uniform float uT, uTipo, uPx, uAlto; uniform vec2 uRes, uCrater; varying float que, g, dir, luz; varying vec3 tinta;
void main() {
  float t = uT, asp = uRes.x / uRes.y, i = s.x; vec2 p; float tam = 0.; que = 1.; dir = 1.; luz = 1.; tinta = vec3(1.); g = t * 5. + i * 2.4;
  float ave = i - 14.; // las últimas vuelan en bandada
  if (uTipo < .5 && i < 14.) { // bombas de lava
    float T = 1.7 + s.z * 1.5, a = fract(t / T + s.w), ts = a * T; que = 0.;
    p = uCrater + vec2((s.y - .5) * .30 / asp * ts, .24 * (.6 + .6 * s.z) * ts - .17 * ts * ts) * (uAlto > .5 ? .62 : 1.); tam = 7. + 8. * s.z; luz = smoothstep(0., .06, a) * smoothstep(1., .6, a);
  } else if (uTipo > 1.5 && uTipo < 2.5) { // peces: dos bancos y uno al fondo
    float b = floor(i / 8.), v = b < 1. ? .045 : b < 2. ? -.034 : .024, x = fract(b * .37 + t * v); que = 2.; dir = v > 0. ? 1. : -1.;
    vec2 o = vec2((s.y - .5) * .20, (s.z - .5) * .15); p = vec2(x * 1.5 - .25, (b < 1. ? .66 : b < 2. ? .40 : .82) + sin(t * .5 + b * 2.) * .05) + o * vec2(1. / max(asp, .7), 1.) + vec2(0., sin(t * 1.3 + s.w * 6.) * .012);
    tam = (b < 1. ? 34. : b < 2. ? 44. : 22.) * (.75 + .5 * s.w); g = t * 9. + s.w * 6.; tinta = b < 1. ? vec3(1., .55, .12) : b < 2. ? vec3(1., .85, .35) : vec3(.55, .85, 1.); luz = b < 2. ? 1. : .6;
  } else if (uTipo > 2.5 && i < 14.) { // farolillos del cielo
    float y = fract(s.w + t * (.016 + .014 * s.z)); que = 3.; p = vec2(s.y + sin(t * .4 + s.w * 6.) * .02, y * 1.15 - .08); tam = 20. + 30. * s.z * s.z; luz = smoothstep(.0, .12, y) * (.82 + .18 * sin(t * 3. + s.w * 30.)); g = sin(t * .9 + s.w * 6.) * .16;
  } else if (ave >= 0.) { // bandada en uve
    float x = fract(t * .022 + (uTipo < 1. ? .55 : uTipo < 2. ? .25 : .7)), f = ceil(ave * .5), l = mod(ave, 2.) < .5 ? 1. : -1.; dir = uTipo > 2. ? -1. : 1.; x = x * 1.6 - .3; if (dir < 0.) x = 1. - x;
    p = vec2(x - dir * f * .040 / max(asp * .6, .6), .845 + sin(t * .35) * .025 + l * f * .017 - f * .004); tam = (uAlto > .5 ? 30. : 42.) * (1. - f * .05); tinta = uTipo < .5 ? vec3(1., .62, .18) : vec3(1.); if (ave > 6.5) tam = 0.;
  }
  gl_Position = vec4(tam > 0. ? p * 2. - 1. : vec2(4.), 0., 1.); gl_PointSize = tam * uPx;
}`;
const FF = `
precision highp float; varying float que, g, dir, luz; varying vec3 tinta;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.; p.y = -p.y; vec4 c = vec4(0.); float bo = .05;
  if (que < .5) { float r = length(p), f = exp(-r * r * 7.); c = vec4(vec3(1., .45 + .5 * f, .1 + .6 * f * f) * f * 1.6, f * .5); }
  else if (que < 1.5) { // grulla: cuello largo, patas atrás, alas que baten
    p.x *= dir; float al = sin(g), cu = smoothstep(bo, 0., abs(p.y + .06 * p.x * p.x) - .085 * exp(-p.x * p.x * 14.) - .018) * step(abs(p.x), .88);
    float h = p.y / (al * .72 + (al < 0. ? -.10 : .10)), ala = step(0., h) * step(h, 1.) * smoothstep(bo, 0., abs(p.x - mix(.02, -.26, h)) - mix(.20, .02, h * h));
    vec3 k = mix(tinta, tinta * vec3(.16, .14, .2), max(smoothstep(.55, .75, h) * ala, step(.55, abs(p.x)))); if (p.x > .74) k = vec3(.85, .1, .1);
    float f = max(cu, ala); c = vec4(k * f, f) * .96;
  } else if (que < 2.5) { // pez
    p.x *= dir; p.y += sin(p.x * 3. - g) * .10 * (1. - p.x); float cu = smoothstep(bo, 0., abs(p.y) - .30 * sqrt(max(0., 1. - pow((p.x - .15) / .68, 2.)))) * step(-.53, p.x);
    float co = smoothstep(bo, 0., abs(p.y) - (-.38 - p.x) * .72) * step(-.92, p.x) * step(p.x, -.36), al = smoothstep(bo, 0., abs(p.x + .02 + p.y * .4) - .2) * step(.2, p.y) * step(p.y, .48), f = max(cu, max(co, al) * .85);
    vec3 k = tinta * (.62 + .75 * smoothstep(-.3, .35, p.y)); k = mix(k, vec3(1., .97, .88), step(.5, fract(p.x * 1.7 + .1)) * cu * .75); k = mix(k, vec3(.05), smoothstep(.075, .05, length(p - vec2(.55, .07)))); c = vec4(k * f, f) * luz;
  } else { // farolillo de papel
    float s = sin(g), o = cos(g); p = vec2(p.x * o - p.y * s, p.x * s + p.y * o); float an = .36 + .08 * p.y - .5 * pow(max(0., p.y - .1), 2.), f = smoothstep(bo, 0., abs(p.x) - an) * smoothstep(bo, 0., abs(p.y) - .55), ll = exp(-dot(p - vec2(0., -.42), p - vec2(0., -.42)) * 3.);
    vec3 k = mix(vec3(.93, .25, .07), vec3(1., .86, .42), ll) * (.88 + .12 * cos(p.x * 26.)); float ha = exp(-dot(p, p) * 3.6) * .5 * smoothstep(1., .7, length(p)); c = vec4(k * f + vec3(1., .5, .15) * ha * (1. - f), f); c *= luz;
  }
  gl_FragColor = c;
}`;
const FAUNA = 24;

export class Mundos {
  constructor(canvas, { quieto = false } = {}) {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) throw new Error("sin WebGL");
    Object.assign(this, { canvas, gl, quieto, t: 0, radio: 9, abre: 0, estalla: 0, cola: null, mira: { x: 0, y: 0 }, meta: { x: 0, y: 0 }, fotos: new Map(), escala: 1, lentos: 0 });
    this.montar();
    this.ro = new ResizeObserver(() => { this.medir(); this.pintar(); });
    this.ro.observe(canvas.parentElement);
    this.alOcultar = () => { this.antes = 0; this.pedir(); };
    document.addEventListener("visibilitychange", this.alOcultar);
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; };
    this.alVolver = () => { this.perdido = false; for (const f of this.fotos.values()) f.tex = null; this.montar(); this.pedir(); };
    canvas.addEventListener("webglcontextlost", this.alPerder);
    canvas.addEventListener("webglcontextrestored", this.alVolver);
    this.medir();
  }
  montar() {
    const gl = this.gl;
    const programa = (v, f) => {
      const p = gl.createProgram();
      for (const [tipo, txt] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, v === VERT ? "p" : "s");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    this.fondo = programa(VERT, FRAG); this.polvo = programa(VP, FP); this.fauna = programa(VF, FF);
    const lista = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
    this.cuadro = lista([-1, -1, 3, -1, -1, 3]);
    this.semillas = lista(Array.from({ length: PARTICULAS * 4 }, (_, i) => { const x = Math.sin((i + 1) * 78.233) * 43758.5453; return x - Math.floor(x); }));
    this.vivos = lista(Array.from({ length: FAUNA }, (_, i) => [i, ...[12.9898, 78.233, 39.425].map((k) => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); })]).flat());
    gl.enableVertexAttribArray(0);
    this.pintor = null; // el del dragón, la primera vez que vuela
  }
  /** El dragón (dragon.js) pasa por detrás de la mesa: x, y = dónde empieza el campo de juego dentro de este lienzo. */
  conDragon(dragon, x = 0, y = 0) { this.dragon = dragon; this.origen = { x, y }; try { this.pintor ||= new PintorDragon(this.gl); } catch (e) { console.warn("UNO sin dragón:", e); } this.pedir(); }
  medir() {
    const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight;
    if (!w || !h) return;
    // La pintura es suave: con un punto por píxel sobra, y en móviles modestos se nota mucho
    const k = Math.min(window.devicePixelRatio || 1, Math.min(w, h) < 600 ? 1.5 : 1.25) * this.escala;
    this.canvas.width = Math.round(w * k); this.canvas.height = Math.round(h * k); this.k = k;
    const alto = h > w * 1.05;
    if (alto !== this.alto) { this.alto = alto; if (this.actual) { this.terminar(); const c = this.actual; this.cargar(c).then(() => { this.actual === c && this.pedir(); }); } }
  }
  /** Pintura y mapa de un mundo (se guardan: volver a un color es inmediato). */
  cargar(palo) {
    const clave = rutaMundo(palo, this.alto);
    let f = this.fotos.get(clave);
    if (!f) {
      const traer = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
      f = { palo, listo: null };
      f.listo = Promise.all([traer(clave), traer(clave.replace("uno/", "uno/mapa-"))]).then((i) => { f.imagenes = i; return f; });
      f.listo.catch(() => this.fotos.delete(clave));
      this.fotos.set(clave, f);
    }
    return f.listo;
  }
  textura(f) {
    if (f.tex) return f.tex;
    const gl = this.gl;
    f.tex = f.imagenes.map((img) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      return t;
    });
    return f.tex;
  }
  foto(palo) { const f = this.fotos.get(rutaMundo(palo, this.alto)); return f?.imagenes ? f : null; }

  /** Va al mundo de ese color. Con `desde` (px del lienzo), se abre desde ahí; si es el mismo, solo una onda. */
  async ir(palo, desde, grande, dura) {
    const turno = (this.turno = (this.turno || 0) + 1);
    if (!this.foto(palo)) { try { await this.cargar(palo); } catch { return; } if (this.muerto || turno !== this.turno) return; }
    this.terminar();
    if (!this.actual || !desde || this.quieto) { this.actual = palo; this.pedir(); this.alListo?.(); return; }
    this.textura(this.foto(palo));
    this.punto = { x: desde.x / this.canvas.parentElement.clientWidth, y: 1 - desde.y / this.canvas.parentElement.clientHeight };
    this.nuevo = palo; this.abre = 0.0001; this.dura = dura || (palo === this.actual ? 0.8 : grande ? 1.35 : 1.15); this.fuerza = grande ? 1.35 : palo === this.actual ? 0.45 : 1; this.estalla = 0.0001;
    this.pedir();
  }
  terminar() { if (this.nuevo) { this.actual = this.nuevo; this.nuevo = null; this.abre = 0; } }
  /** Los demás mundos, cuando el primero ya se ve. */
  precargar() { ["red", "green", "blue", "yellow"].reduce((p, k) => p.then(() => !this.muerto && this.cargar(k)).catch(() => {}), Promise.resolve()); }
  mirar(x, y) { if (!this.quieto) this.meta = { x, y }; }

  pedir() { if (!this.raf && !this.muerto && !this.perdido && !document.hidden) this.raf = requestAnimationFrame(this.latido); }
  latido = (ahora) => {
    this.raf = 0;
    if (this.muerto || this.perdido || !this.actual) return;
    const dt = this.antes ? ahora - this.antes : 33;
    // En calma, 30 por segundo; al cambiar de mundo, todos los que dé la pantalla
    if (!this.nuevo && !this.estalla && !this.dragon?.activo && dt < 30) { this.pedir(); return; }
    this.antes = ahora;
    const s = Math.min(0.06, dt / 1000);
    this.t += s;
    if (this.nuevo && (this.abre += s / this.dura) >= 1) this.terminar();
    if (this.estalla && (this.estalla += s / 1.3) >= 1) this.estalla = 0;
    const k = 1 - Math.exp(-s * 4);
    this.mira.x += (this.meta.x - this.mira.x) * k; this.mira.y += (this.meta.y - this.mira.y) * k;
    // Aparato lento: baja la nitidez del paisaje, nunca la de las cartas
    if (dt > 55) { if (++this.lentos > 24 && this.escala > 0.5) { this.escala = this.escala > 0.8 ? 0.72 : 0.5; this.lentos = 0; this.medir(); } } else this.lentos = Math.max(0, this.lentos - 1);
    this.pintar();
    if (!this.quieto) this.pedir();
  };
  pintar() {
    const gl = this.gl, a = this.actual && this.foto(this.actual), W = this.canvas.width, H = this.canvas.height;
    if (!a || this.perdido || this.muerto) return;
    const b = this.nuevo ? this.foto(this.nuevo) : null, asp = W / H, ta = this.textura(a), tb = b ? this.textura(b) : ta;
    const poner = (pr) => { gl.useProgram(pr.p); gl.uniform2f(pr.u.uRes, W, H); gl.uniform2f(pr.u.uPunto, this.punto?.x ?? 0.5, this.punto?.y ?? 0.5); gl.uniform1f(pr.u.uT, this.t); return pr.u; };
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    let u = poner(this.fondo);
    [...ta, ...tb].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[["uA", "uMA", "uB", "uMB"][i]], i); });
    const px = this.punto?.x ?? 0.5, py = this.punto?.y ?? 0.5, lejos = Math.hypot(Math.max(px, 1 - px) * asp, Math.max(py, 1 - py)) + 0.2, e = this.abre;
    gl.uniform1f(u.uTA, TIPO[this.actual]); gl.uniform1f(u.uTB, TIPO[this.nuevo || this.actual]);
    gl.uniform1f(u.uRadio, -0.08 + lejos * (0.25 * e + 0.75 * e * e * (3 - 2 * e))); gl.uniform1f(u.uFuerza, (this.fuerza || 1) * Math.min(1, (1 - e) * 2.2));
    gl.uniform1f(u.uAbre, this.nuevo ? 1 : 0); gl.uniform1f(u.uVida, this.quieto ? 0 : 1); gl.uniform1f(u.uAlto, this.alto ? 1 : 0);
    { // la cámara se mece sola, despacio, y además sigue al ratón o al móvil
      const q = (v) => Math.max(-1.2, Math.min(1.2, v)), z = this.quieto ? 0 : 1; gl.uniform2f(u.uMira, q(this.mira.x + z * 0.75 * Math.sin(this.t * 0.33)), q(this.mira.y + z * 0.6 * Math.sin(this.t * 0.24 + 1)));
    } gl.uniform3fv(u.uLuz, LUZ[this.nuevo || this.actual]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cuadro); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.quieto) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (!this.nuevo) { // al cambiar de mundo, sus habitantes esperan a que se abra
      u = poner(this.fauna);
      const img = this.alto ? 0.5625 : 1.7778, ex = (asp > img ? 1 : asp / img) * 0.93, ey = (asp > img ? img / asp : 1) * 0.93, cr = this.alto ? [0.616, 0.852] : [0.647, 0.848];
      gl.uniform2f(u.uCrater, (cr[0] - 0.5) / ex + 0.5, 1 - (1 - cr[1] - (1 - ey) * 0.22) / ey); gl.uniform1f(u.uTipo, TIPO[this.actual]); gl.uniform1f(u.uPx, this.k); gl.uniform1f(u.uAlto, this.alto ? 1 : 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vivos); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, FAUNA);
    }
    u = poner(this.polvo);
    gl.uniform1f(u.uTipo, TIPO[this.nuevo || this.actual]); gl.uniform1f(u.uPx, this.k); gl.uniform1f(u.uEstalla, this.estalla);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.semillas); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, PARTICULAS);
    if (this.pintor && this.dragon?.calcular()) this.pintor.pintar(this.dragon, false, this.canvas.clientWidth, this.canvas.clientHeight, this.origen.x, this.origen.y);
  }
  destruir() {
    this.muerto = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.alOcultar);
    this.canvas.removeEventListener("webglcontextlost", this.alPerder); this.canvas.removeEventListener("webglcontextrestored", this.alVolver);
    for (const f of this.fotos.values()) f.tex?.forEach((t) => this.gl.deleteTexture(t));
    this.fotos.clear();
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
