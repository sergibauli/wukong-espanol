// El valle en 3D (Three.js, contexto propio: ocupa toda la sala). La foto del amanecer se mueve con su mapa de profundidad, las nubes
// corren, y la voz levanta un relieve de roca de verdad. Todo sale de un perfil de 256 columnas (altura y aire) que se actualiza en vivo.
import { Letras } from "./letras.js";
import { prepararEscena, soltarContexto } from "../../../lib/compilar3d.js";
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DataTexture, DataUtils, DoubleSide, DynamicDrawUsage, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearFilter, LinearMipmapLinearFilter, Mesh, NormalBlending, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, RGBAFormat, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderer,
} from "three";
import { POR_S } from "../analisis.js";
import { perfil, sinHuecos } from "./montes.js";

const N = 256, D = 5 / Math.tan((19 * Math.PI) / 180), CALMA = 0.0005;
const az = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Ruido suave que casa por los bordes, cuatro distintos en RGBA. */
function hacerRuido(L = 256) {
  const v = new Uint8Array(L * L * 4), suma = new Float32Array(L * L * 4);
  for (let o = 0, f = 4, a = 0.5; o < 5; o++, f *= 2, a *= 0.5)
    for (let c = 0; c < 4; c++) {
      const g = Float32Array.from({ length: f * f }, (_, i) => az(i * 1.37 + o * 91 + c * 517));
      for (let y = 0; y < L; y++) {
        const yy = (y / L) * f, j = Math.floor(yy), fy = yy - j, sy = fy * fy * (3 - 2 * fy), a0 = j * f, a1 = ((j + 1) % f) * f;
        for (let x = 0; x < L; x++) {
          const xx = (x / L) * f, i = Math.floor(xx), fx = xx - i, sx = fx * fx * (3 - 2 * fx), i1 = (i + 1) % f;
          suma[(y * L + x) * 4 + c] += a * ((g[a0 + i] * (1 - sx) + g[a0 + i1] * sx) * (1 - sy) + (g[a1 + i] * (1 - sx) + g[a1 + i1] * sx) * sy);
        }
      }
    }
  for (let i = 0; i < v.length; i++) v[i] = Math.max(0, Math.min(255, ((suma[i] / 0.97 - 0.5) * 1.7 + 0.5) * 255));
  const t = new DataTexture(v, L, L, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const FONDO_F = `
uniform sampler2D uFoto, uHondo, uRuido; uniform vec4 uCubre; uniform vec2 uMira, uSol; uniform float uT, uZoom, uAlfa, uBrillo, uNivel, uAnimo, uRazon, uNoche; uniform vec2 uFaro; uniform vec4 uCaida[3]; varying vec2 vUv;
// banco de nubes que cruza a una distancia: lo que está más cerca que él lo tapa
float banco(vec2 q, float hondo, float corte, float y, float grosor, float vel, vec2 esc, float s) {
  float x = q.x * esc.x - uT * vel + s, n = texture2D(uRuido, vec2(x, q.y * esc.y + s * .7)).r * .62 + texture2D(uRuido, vec2(x * 2.3 - uT * vel * .6, q.y * esc.y * 2.1 + uT * .006)).g * .38;
  return smoothstep(.40, .68, n + .16 * (1. - abs(q.y - y) / grosor)) * smoothstep(grosor, grosor * .25, abs(q.y - y)) * (1. - smoothstep(corte - .04, corte + .14, hondo));
}
void main() {
  vec2 q0 = uCubre.xy + (vUv - .5) * uCubre.zw / uZoom, q = q0;
  for (int i = 0; i < 5; i++) { float d = texture2D(uHondo, q).r; q = q0 + uMira * (d - .1) - (q0 - uSol) * (uZoom - 1.) * d * .35; }
  vec4 h = texture2D(uHondo, q); float nube = smoothstep(.55, .95, h.g), cielo = 1. - smoothstep(.02, .08, h.r + h.g);
  vec2 fl = (texture2D(uRuido, q * vec2(1.3, 3.1) + uT * vec2(.010, .004)).rg - .5) * .085 + vec2(.060 * h.r + .014, 0.);
  float a = fract(uT * .10), b = fract(uT * .10 + .5);
  vec2 qa = q - fl * (a - .5) * nube, qb = q - fl * (b - .5) * nube;
  vec3 col = mix(texture2D(uFoto, qa).rgb, texture2D(uFoto, qb).rgb, abs(a * 2. - 1.));
  float luz = texture2D(uRuido, q * vec2(1.1, 2.6) - uT * vec2(.028, .007)).b;
  col *= 1. + nube * (luz - .5) * .52;
  // la sombra de las nubes recorre la roca y el sol la vuelve a encender
  float sombra = texture2D(uRuido, q * vec2(.7, .5) - vec2(uT * .021, uT * .004)).r; float roca = (1. - nube) * (1. - cielo); col *= 1. + roca * (smoothstep(.3, .7, sombra) - .55) * .62; col += vec3(.16, .085, .03) * roca * smoothstep(.55, .8, sombra);
  // cascadas: hilos de agua que bajan por la roca y levantan bruma al caer
  for (int i = 0; i < 3; i++) { vec4 w = uCaida[i]; if (w.w <= 0.) continue; float baja = (w.y - q.y) / (w.y - w.z), abre = w.w * (.45 + .75 * clamp(baja, 0., 1.)), dx = (q.x - w.x - (texture2D(uRuido, vec2(w.x * 3., q.y * 1.7)).r - .5) * w.w * 1.8) / abre;
    float v = pow(clamp(baja, 0., 1.), .8) * (w.y - w.z), hilo = texture2D(uRuido, vec2(dx * .10 + w.x * 7., v * .9 + baja * .12 + uT * .17)).r * .6 + texture2D(uRuido, vec2(dx * .22 + w.x * 3., v * 1.9 + uT * .29)).g * .5;
    float agua = smoothstep(1., .35, abs(dx)) * smoothstep(0., .04, baja) * smoothstep(1.06, .9, baja) * smoothstep(.36, .66, hilo); col = mix(col, vec3(.97, .95, .92), agua * .82);
    vec2 pie = (q - vec2(w.x, w.z)) / vec2(w.w * 4.2, w.w * 2.6 * uRazon); col = mix(col, vec3(1., .93, .84), exp(-dot(pie, pie) * 1.6) * (.45 + .5 * texture2D(uRuido, q * 5. + vec2(0., -uT * .07)).b) * .8); }
  // tres bancos de nubes a distinta distancia: pasan por detrás de unas agujas y por delante de otras
  vec3 blanca = vec3(1., .90, .79);
  col = mix(col, blanca * .97, banco(q, h.r, .10, .60, .15, .011, vec2(.8, 2.2), .1) * .46);
  col = mix(col, blanca, banco(q, h.r, .24, .47, .14, .022, vec2(.62, 1.9), .43) * .72);
  col = mix(col, blanca * vec3(.93, .97, 1.), banco(q, h.r, .55, .27, .17, .040, vec2(.45, 1.5), .77) * .66);
  vec2 s = (q - uSol) * vec2(uRazon, 1.); float r = length(s), an = atan(s.y, s.x);
  float rayo = texture2D(uRuido, vec2(an * .4774648 + uT * .004, uT * .016)).r * texture2D(uRuido, vec2(an * .9549297 + .3, -uT * .022)).g;
  rayo = smoothstep(.16, .52, rayo) * exp(-r * 1.9) * smoothstep(.03, .16, r) * (1. - .55 * h.r);
  col += vec3(1., .74, .42) * (rayo * (.46 + .16 * sin(uT * .5) + uBrillo * .95) + exp(-r * 7.) * (.10 + .3 * uNivel + .55 * uBrillo));
  { vec2 fd = (q - uFaro) * vec2(uRazon, 1.); float vd = smoothstep(.80, .95, dot(texture2D(uFoto, q).rgb, vec3(.333))) * smoothstep(.045, .03, length(fd)); col = mix(col, vec3(1., .70, .34), vd * .85) + vec3(1., .55, .2) * exp(-length(fd) * 26.) * .16; }
  float g = dot(col, vec3(.3, .55, .15));
  col = mix(col, mix(vec3(g), col, .55) * vec3(.74, .86, .98), max(0., -uAnimo));
  // noche: luna fría, estrellas y roca azul; el sol se vuelve luna
  if (uNoche > .001) {
    float l = dot(col, vec3(.3, .55, .15)); vec3 no = mix(vec3(.012, .035, .085), vec3(.20, .32, .52), smoothstep(.12, 1., l)) * (.55 + .45 * l); no = mix(no, vec3(.030, .055, .135) + vec3(.05, .07, .13) * smoothstep(1., .45, q.y), cielo * smoothstep(.06, .10, r));
    vec2 ce = vUv * vec2(uRazon, 1.) * 46., ci = floor(ce), cf = fract(ce) - .5; float az = fract(sin(dot(ci, vec2(127.1, 311.7))) * 43758.5); no += vec3(.9, .95, 1.) * step(.86, az) * smoothstep(.13, .0, length(cf + vec2(az - .93, fract(az * 71.) - .5) * .7)) * (.55 + .45 * sin(uT * (1.5 + az * 3.) + az * 40.)) * cielo * smoothstep(.09, .16, r);
    no += vec3(.62, .74, .95) * (exp(-r * 5.) * .38 + rayo * .12); no = mix(no, vec3(.93, .96, 1.) * (.86 + .14 * texture2D(uRuido, s * 4.).r), (1. - smoothstep(.052, .060, r)) * cielo);
    vec2 fa = (q - uFaro) * vec2(uRazon, 1.); float ventana = smoothstep(.80, .95, dot(texture2D(uFoto, q).rgb, vec3(.333))) * smoothstep(.045, .03, length(fa)); no += vec3(1., .5, .16) * exp(-length(fa) * 22.) * .5; no = mix(no, vec3(1., .62, .22), ventana); col = mix(col, no, uNoche);
  }
  gl_FragColor = vec4(col, uAlfa);
}`;

// Relieve: la cresta (v = 0) es exactamente la voz; las laderas caen a los lados con barrancos
const MONTE_V = `
uniform sampler2D uPerfil, uRuido; uniform vec4 uCaja; uniform float uCanal, uHondoZ, uT, uGolpe; varying vec3 vN, vP; varying vec2 vQ; varying float vH;
float alto(vec2 q) {
  float w = abs(q.y), n = texture2D(uRuido, vec2(q.x * 1.7, q.y * .35 + uCanal * .37)).r - .5;
  vec4 p = texture2D(uPerfil, vec2(clamp(q.x + n * w * .07, .002, .998), .5)); float h = mix(p.r, p.g, uCanal);
  float esp = texture2D(uRuido, vec2(q.x * 1.15 + .3, uCanal * .5 + .1)).a, w2 = clamp(w * (1.75 - 1.5 * esp), 0., 1.);
  float barr = 1. - abs(texture2D(uRuido, vec2(q.x * 2.2 + q.y * .10, .2 + q.y * .30)).g - .5) * 2.8, sal = smoothstep(.01, .26, w);
  // escalones: paredes verticales con repisas, como las agujas del fondo
  float cae = 1. - smoothstep(.0, 1., w2) * .42 - pow(w2, 2.4) * .58, rep = floor(cae * 5. + n) / 5.; cae = mix(cae, rep, .45 * sal);
  float fino = texture2D(uRuido, vec2(q.x * 7., q.y * 2.1)).b - .5;
  return h * max(0., cae * (1. - sal * max(0., barr) * .42) + fino * sal * .20 * (1. - w));
}
void main() {
  vec2 q = vec2(uv.x, uv.y * 2. - 1.); q.y = sign(q.y) * pow(abs(q.y), 1.35); float e = 1. / 256.;
  float h = alto(q), hx = alto(q + vec2(e, 0.)) - alto(q - vec2(e, 0.)), hz = alto(q + vec2(0., .02)) - alto(q - vec2(0., .02));
  vec3 p = vec3(uCaja.x + q.x * uCaja.z, uCaja.y + h * uCaja.w, q.y * uHondoZ);
  vN = normalize(vec3(-hx * uCaja.w / (2. * e * uCaja.z), 1., -hz * uCaja.w / (.04 * uHondoZ)));
  vP = p; vQ = q; vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;
const MONTE_F = `
uniform sampler2D uRoca, uRuido; uniform vec4 uCaja; uniform sampler2D uPerfil; uniform float uCanal, uT, uAv, uOla, uAnimo, uHay, uNivel, uEncaja; varying vec3 vN, vP; varying vec2 vQ; varying float vH;
void main() {
  if (vH < .006) discard; float falda = smoothstep(.0, .16, vH);
  float y = (vP.y - uCaja.y) / uCaja.w, bruma = texture2D(uRuido, vec2(vQ.x * 1.4 - uT * .02, y * .5 + uT * .01)).r, pie = smoothstep(.02, .36, y - (bruma - .35) * .30) * falda;
  vec3 n = normalize(vN), sol = normalize(vec3(.62, .5, .6)); vec3 col; float alfa = pie;
  if (uCanal < .5) {
    float l = .5 + .5 * dot(n, sol), veta = dot(texture2D(uRoca, vec2(vP.x * .11, vP.y * .26 + vQ.y * .3)).rgb, vec3(.4));
    col = mix(vec3(.06, .20, .25), vec3(.52, .68, .67), l * .62 + (1. - y) * .30) * (.72 + veta * .55) + vec3(.9, .55, .25) * pow(max(0., dot(n, normalize(vec3(.8, .5, .1)))), 3.) * .22; alfa *= .93;
  } else {
    vec2 t = vec2(vP.x * .15 + vQ.y * .12, vP.y * .36 + vQ.y * .42); vec3 r1 = texture2D(uRoca, t).rgb, r2 = texture2D(uRoca, t * 2.9 + .31).rgb;
    float g1 = dot(r1, vec3(.33)), g2 = dot(r2, vec3(.33)), al = g1 * .7 + g2 * .5;
    vec3 r = mix(vec3(g1), r1, .5) * vec3(1.06, .98, .86) * (.62 + g2 * .85);
    n = normalize(n + vec3(-dFdx(al), dFdy(al), 0.) * 2.6);
    float dif = max(0., dot(n, sol)), contra = pow(1. - abs(n.z), 2.) * smoothstep(.30, .0, abs(vQ.y));
    col = r * (vec3(.34, .47, .53) * (.70 + .30 * n.y) + vec3(1.42, 1.06, .70) * dif);
    float musgo = smoothstep(.50, .86, vN.y + (g2 - .4) * .6) * smoothstep(.12, .4, y);
    col = mix(col, vec3(.17, .29, .15) * (.5 + 1.2 * dif) * (.6 + g2), musgo * .72);
    col += vec3(1., .72, .36) * contra * (.30 + .5 * uNivel);
    float ola = exp(-pow((vQ.x - uOla) * 7., 2.)); col += vec3(1., .78, .36) * ola * (.45 + .8 * r.r);
    vec4 pf = texture2D(uPerfil, vec2(vQ.x, .5)); float igual = exp(-pow((pf.r - pf.g) * 8., 2.)) * smoothstep(.05, .15, pf.r), sobra = smoothstep(.12, .4, pf.a - pf.b);
    col += (vec3(.45, 1., .62) * igual * .55 + vec3(1., .16, .06) * sobra * .9) * uEncaja * (.35 + .65 * y);
    col = mix(col, vec3(dot(col, vec3(.33))) * vec3(.80, .84, .92), max(0., -uAnimo) * .35);
  }
  // por donde suena, la roca se enciende y deja estela
  float dl = uAv - vQ.x; if (uAv >= 0.) col += (uCanal < .5 ? vec3(1., .74, .28) : vec3(1., .93, .78)) * (exp(-dl * dl * 1800.) * .75 + step(0., dl) * exp(-dl * 13.) * .32) * (.35 + .65 * y);
  col = mix(vec3(.80, .84, .82), col, smoothstep(0., .5, y + .08));
  gl_FragColor = vec4(col, alfa * uHay);
}`;

// Cresta de oro: lo que hay que copiar. Se dibuja sola con un cometa delante
const LINEA_V = `
uniform sampler2D uPerfil; uniform vec4 uCaja; uniform vec2 uPantalla; uniform float uCanal, uGrueso; attribute float lado; varying float vL, vU, vH;
vec4 punto(float u) { vec4 p = texture2D(uPerfil, vec2(u, .5)); return projectionMatrix * modelViewMatrix * vec4(uCaja.x + u * uCaja.z, uCaja.y + mix(p.r, p.g, uCanal) * uCaja.w, .12, 1.); }
void main() {
  float u = position.x; vec4 p = texture2D(uPerfil, vec2(u, .5)); vH = mix(p.r, p.g, uCanal); vL = lado; vU = u;
  vec4 c = punto(u), a = punto(max(0., u - .004)), b = punto(min(1., u + .004)); vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uPantalla + vec2(1e-5, 0.)); 
  gl_Position = c + vec4(vec2(-d.y, d.x) * lado * uGrueso / uPantalla * c.w * 2., 0., 0.);
}`;
const LINEA_F = `
uniform float uTraza, uAv, uT, uCanal, uHay; varying float vL, vU, vH;
void main() {
  if (vH < .012 || vU > uTraza) discard;
  float w = abs(vL), nucleo = smoothstep(.30, .16, w), borde = smoothstep(.52, .34, w), halo = pow(max(0., 1. - w), 2.2);
  float cab = exp(-pow((vU - uTraza) * 26., 2.)) * step(uTraza, 1.), av = uAv < 0. ? 0. : exp(-pow((vU - uAv) * 26., 2.)), brilla = .5 + .5 * sin(vU * 9. - uT * 1.6);
  vec3 oro = mix(vec3(1., .72, .24), vec3(1., .93, .66), brilla * .5 + cab + av);
  if (uCanal > .5) oro = vec3(1., .95, .82);
  vec3 col = mix(mix(vec3(1., .66, .2), vec3(.26, .11, .02), borde), oro, nucleo);
  float a = max(max(nucleo, borde * .72), halo * (.20 + .8 * max(cab, av)));
  gl_FragColor = vec4(col, a * smoothstep(.012, .05, vH) * uHay * (uCanal > .5 ? .75 : 1.));
}`;

// Bancos de nubes con luz del sol por detrás; se abren donde la voz levanta la roca
const NUBE_F = `
uniform sampler2D uRuido, uPerfil; uniform float uT, uVel, uSem, uAlfa, uBorde, uNivel, uFrente, uAnimo; uniform vec2 uEsc, uTramo; varying vec2 vUv;
float densa(vec2 p) { return texture2D(uRuido, p).r * .56 + texture2D(uRuido, p * 2.3 + .17 + uT * uVel * .6).g * .30 + texture2D(uRuido, p * 5.1 - uT * uVel * .9).b * .14; }
void main() {
  float u = (vUv.x - uTramo.x) / uTramo.y; vec4 pf = texture2D(uPerfil, vec2(clamp(u, 0., 1.), .5)); float dentro = step(0., u) * step(u, 1.);
  float ola = exp(-pow((u - uFrente) * 9., 2.)) * uNivel * dentro;
  vec2 p = vUv * uEsc + vec2(uT * uVel + uSem, uSem * .7); p.y -= ola * .05;
  float d = densa(p), d2 = densa(p + vec2(.018, .03));
  float techo = uBorde + (texture2D(uRuido, vec2(vUv.x * uEsc.x * .6 + uT * uVel * .7, uSem)).a - .5) * .5 + ola * .28;
  float a = smoothstep(.0, .34, d - .34 + (techo - vUv.y) * 1.25), lz = clamp((d - d2) * 3.2 + .55, 0., 1.);
  vec3 col = mix(vec3(.47, .66, .71), vec3(1., .93, .84), lz) + vec3(1., .66, .36) * pow(lz, 3.) * .20 * smoothstep(-.2, .6, vUv.y - techo + .7);
  col = mix(col, col * vec3(.74, .80, .9), max(0., -uAnimo));
  gl_FragColor = vec4(col, a * uAlfa * smoothstep(1., .82, vUv.y) * smoothstep(0., .16, vUv.y) * smoothstep(0., .07, vUv.x) * smoothstep(1., .93, vUv.x));
}`;

// Viento: el aire sin voz, en ráfagas; cada hebra mira cuánto aire hubo en su instante
const VIENTO_V = `
uniform sampler2D uPerfil; uniform vec4 uCaja; uniform float uT, uMal; attribute vec4 s; varying vec2 vUv; varying float vA; varying vec3 vC;
void main() {
  vec4 p = texture2D(uPerfil, vec2(s.x, .5)); float mia = step(.5, s.w), aire = mix(p.b, p.a, mia), f = fract(uT * (.55 + s.y * .7) + s.z * 7.3);
  vUv = uv; vA = sin(3.1416 * f) * smoothstep(.06, .35, aire) * mix(.55, .95, mia);
  float l = (.55 + 1.5 * aire) * (.6 + s.y), x = uCaja.x + s.x * uCaja.z + (f - .3) * 1.7, y = uCaja.y + uCaja.w * (.10 + .34 * s.z);
  vec3 q = vec3(x + (uv.x - .5) * l, y + sin(uv.x * 5. + s.z * 20. + uT * 3.) * .09 + (uv.y - .5) * (.05 + .10 * aire * s.y + .05 * uMal * mia), .4 + s.y * 1.1);
  if (aire < .06) q = vec3(0., -99., 0.);
  vC = mix(vec3(1., .86, .56), mix(vec3(1.), vec3(.93, .15, .07), uMal), mia); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.);
}`;
const VIENTO_F = `varying vec2 vUv; varying float vA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, vA * smoothstep(0., .45, vUv.x) * smoothstep(1., .8, vUv.x) * smoothstep(0., .5, vUv.y) * smoothstep(1., .5, vUv.y)); }`;

// Chispas, pétalos, polvo y piedras: todo el vuelo se calcula en la tarjeta gráfica
const CHISPA_V = `
uniform float uT; attribute vec4 p0, v0, c0; attribute vec2 e0; varying vec2 vUv; varying vec4 vC; varying float vTipo;
void main() {
  float t = uT - p0.w, k = t / v0.w; vUv = uv * 2. - 1.; vTipo = e0.y;
  if (t < 0. || k > 1.) { gl_Position = vec4(9., 9., 9., 1.); return; }
  float g = e0.y > 2.5 ? -5.5 : e0.y > 1.5 ? .25 : e0.y > .5 ? -.55 : -.5, roz = e0.y > 2.5 ? .2 : 1.6;
  vec3 q = p0.xyz + v0.xyz * (1. - exp(-roz * t)) / roz + vec3(0., .5 * g * t * t, 0.);
  if (e0.y > .5 && e0.y < 1.5) q.xy += vec2(sin(t * 2.6 + p0.x * 9.), cos(t * 2.1 + p0.y * 7.)) * .22 * min(1., t);
  float gi = t * (2. + 3. * fract(p0.x * 13.7)) + p0.y * 9., tam = e0.x * (e0.y > 1.5 && e0.y < 2.5 ? 1. + 2.6 * k : 1. - .55 * k); vec2 u = vUv * tam;
  if (e0.y > .5 && e0.y < 1.5 || e0.y > 2.5) u = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * (u * vec2(1., e0.y > 2.5 ? .8 : .25 + .75 * abs(cos(gi * .7))));
  vec4 m = modelViewMatrix * vec4(q, 1.); m.xy += u; gl_Position = projectionMatrix * m; vC = vec4(c0.rgb, c0.a * smoothstep(1., .55, k) * smoothstep(0., .04, k));
}`;
const CHISPA_F = `
varying vec2 vUv; varying vec4 vC; varying float vTipo;
void main() {
  float r = length(vUv), a;
  if (vTipo < .5) a = exp(-r * r * 9.) + exp(-r * r * 40.); else if (vTipo < 1.5) a = smoothstep(1., .86, length(vec2(vUv.x, vUv.y + .35 * vUv.x * vUv.x))); else if (vTipo < 2.5) a = exp(-r * r * 3.2) * .5; else a = smoothstep(1., .9, max(abs(vUv.x) + abs(vUv.y) * .5, abs(vUv.y)));
  if (a < .01 || r > 1.4) discard;
  gl_FragColor = vec4(vC.rgb * (vTipo > .5 && vTipo < 1.5 ? .78 + .4 * vUv.y : 1.) + (vTipo < .5 ? exp(-r * r * 40.) * .6 : 0.), min(1., a) * vC.a * smoothstep(1.4, 1., r));
}`;

// Faroles de papel que flotan al fondo
const FAROL_V = `
uniform float uT, uSube, uAncho; attribute vec4 s; varying vec2 vUv; varying float vL;
void main() {
  vUv = uv * 2. - 1.; float z = -2. - 5. * s.z, t = uT * (.06 + .05 * s.y) + s.x * 20.; vL = .75 + .25 * sin(uT * (2. + s.x * 3.) + s.y * 40.);
  vec3 q = vec3((s.x - .5) * uAncho * (1. - z * .05) + sin(t * 3.) * .35, .6 + 3.9 * s.y + sin(t * 4.) * .16, z);
  float r = .16 + .1 * s.x; vec2 u = vUv * r * vec2(1.5, 1.7); float g = sin(t * 5.) * .12; u = mat2(cos(g), -sin(g), sin(g), cos(g)) * u;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(q + vec3(u, 0.) - vec3(0., (1. - uSube) * step(s.w, .5) * 4., 0.), 1.);
}`;
const FAROL_F = `
varying vec2 vUv; varying float vL;
void main() {
  vec2 p = vUv * vec2(1.5, 1.7); float an = mix(.50, .66, smoothstep(-.9, .7, p.y)), c = smoothstep(an + .05, an - .03, abs(p.x)) * smoothstep(-.95, -.88, p.y) * smoothstep(.98, .8, p.y + abs(p.x) * .25);
  vec3 papel = mix(vec3(1., .86, .42), vec3(.90, .24, .10), smoothstep(-1., .9, p.y)) * (.75 + .4 * vL) * (1. - .22 * smoothstep(.06, .0, abs(abs(p.x) - an * .5)));
  float halo = exp(-dot(vUv, vUv) * 3.2) * .42 * vL * smoothstep(1., .7, length(vUv));
  gl_FragColor = vec4(mix(vec3(1., .72, .32), papel, c), max(c, halo));
}`;

// Grullas: cuerpo, cuello, patas y dos alas que baten
const GRULLA_V = `
attribute float ala, tinta; attribute vec4 donde; attribute vec4 vuelo; varying float vT; varying float vNie;
void main() {
  vec3 p = position; float f = vuelo.x, b = sin(f) * .75 + .18, d = abs(ala), g = b * d - .5 * max(0., d - .55) * cos(f);
  p.y += g * .95 * step(.001, d); p.z *= 1. - .25 * abs(g); p.y += -sin(f) * .05;
  float c = cos(vuelo.y), s = sin(vuelo.y), ca = cos(vuelo.z), sa = sin(vuelo.z);
  p = vec3(p.x * ca - p.y * sa, p.x * sa + p.y * ca, p.z); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  vT = tinta; vNie = vuelo.w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p * donde.w + donde.xyz, 1.);
}`;
const GRULLA_F = `varying float vT; varying float vNie; void main() { vec3 c = vT < .5 ? vec3(1., .97, .92) : vT < 1.5 ? vec3(.10, .13, .16) : vec3(.86, .10, .08); gl_FragColor = vec4(mix(c, vec3(.93, .80, .70), vNie), 1.); }`;

function geoGrulla() {
  const p = [], ala = [], ti = [];
  const tri = (a, b, c, t, w = [0, 0, 0]) => { p.push(...a, ...b, ...c); ti.push(t, t, t); ala.push(...w); };
  // cuerpo y cuello hacia +x
  const eje = [[-0.42, 0, 0.02], [-0.2, 0.01, 0.1], [0.05, 0, 0.12], [0.3, 0.02, 0.06], [0.55, 0.06, 0.028], [0.8, 0.1, 0.022], [0.9, 0.11, 0.035]];
  for (let i = 0; i < eje.length - 1; i++) {
    const [x, y, r] = eje[i], [X, Y, R] = eje[i + 1], t = i === 4 ? 1 : i === 5 ? 2 : 0;
    for (const [a, b] of [[[0, 1], [1, 0]], [[1, 0], [0, -1]], [[0, -1], [-1, 0]], [[-1, 0], [0, 1]]]) {
      const q = (o, xx, yy, rr) => [xx, yy + o[1] * rr, o[0] * rr];
      tri(q(a, x, y, r), q(b, x, y, r), q(b, X, Y, R), t); tri(q(a, x, y, r), q(b, X, Y, R), q(a, X, Y, R), t);
    }
  }
  tri([0.88, 0.13, 0.02], [0.88, 0.09, -0.02], [1.12, 0.09, 0], 1); // pico
  tri([-0.38, 0.0, 0.03], [-0.38, 0.0, -0.03], [-1.0, -0.05, 0], 1); // patas
  for (const z of [1, -1]) for (let i = 0; i < 6; i++) {
    const a = i / 6, b = (i + 1) / 6, del = (k) => [0.2 + 0.16 * Math.sin(k * 2.4) - 0.12 * k * k, 0.04, z * k * 1.45], tras = (k) => [-0.26 - 0.06 * Math.sin(k * 3) + 0.08 * k * k + (k > 0.99 ? 0.22 : 0), 0.03, z * k * 1.38], med = (k) => { const A = del(k), B = tras(k); return A.map((v, j) => v * 0.42 + B[j] * 0.58); };
    const w = [a * z, b * z, b * z], v = [a * z, b * z, a * z];
    tri(del(a), del(b), med(b), a > 0.8 ? 1 : 0, w); tri(del(a), med(b), med(a), a > 0.8 ? 1 : 0, v);
    tri(med(a), med(b), tras(b), 1, w); tri(med(a), tras(b), tras(a), 1, v);
  }
  return { p, ala, ti };
}

export class Mundo {
  constructor(lienzo, { alListo, alFallar, movil } = {}) {
    const r = (this.r = new WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: "high-performance" }));
    r.debug.checkShaderErrors = Boolean(import.meta.env.DEV); // pedir el informe de cada sombreador para la página: solo al desarrollar
    r.setClearColor(0, 0);
    this.lienzo = lienzo; this.escena = new Scene(); this.cam = new PerspectiveCamera(38, 1, 0.5, 80);
    this.t = 0; this.W = this.H = 0; this.dpr = Math.min(movil ? 1.6 : 1.5, window.devicePixelRatio || 1); this.lento = 0; this.pintados = 0;
    this.nivel = 0; this.animo = 0; this.brillo = 0; this.traza = 0; this.ola = 9; this.golpeCam = new Vector3(); this.raton = new Vector2(); this.mira = new Vector2(); this.entra = 0; this.viaje = 0; this.frente = 0;
    this.basura = []; const tl = new TextureLoader(), foto = (u, f) => { const t = tl.load(u, f, undefined, f && alFallar); t.wrapS = t.wrapT = ClampToEdgeWrapping; this.basura.push(t); return t; };
    this.foto = foto; this.alListo = alListo;
    const ruido = hacerRuido(), roca = foto("./theme/valle/roca.webp"); roca.wrapS = roca.wrapT = RepeatWrapping;
    this.datos = new Uint16Array(N * 4); this.pf = new DataTexture(this.datos, N, 1, RGBAFormat, HalfFloatType); this.pf.magFilter = this.pf.minFilter = LinearFilter; this.pf.needsUpdate = true;
    this.basura.push(ruido, this.pf);
    this.act = [0, 1, 2, 3].map(() => new Float32Array(N)); this.meta = [0, 1, 2, 3].map(() => new Float32Array(N)); this.desde = [0, 0];
    const u = (this.u = { uT: { value: 0 }, uRuido: { value: ruido }, uPerfil: { value: this.pf }, uCaja: { value: new Vector4() }, uNivel: { value: 0 }, uAnimo: { value: 0 }, uFrente: { value: 0 }, uPantalla: { value: new Vector2(1, 1) }, uMal: { value: 0 }, uTramo: { value: new Vector2(0, 1) }, uNoche: { value: 0 }, uFoco: { value: 0 } });
    const pieza = (geo, vert, frag, mas, orden, op = {}) => { const m = new Mesh(geo, new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...u, ...mas }, transparent: true, depthWrite: false, ...op })); m.renderOrder = orden; m.frustumCulled = false; this.escena.add(m); return m; };
    const deNoche = (f) => `uniform float uNoche, uFoco;\n${f.slice(0, f.lastIndexOf("}"))} gl_FragColor.rgb *= mix(vec3(1.), vec3(.24, .36, .62), uNoche * (1. - uFoco)); }`;
    const PLANO = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
    this.fondo = pieza(new PlaneGeometry(2, 2), "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }", FONDO_F, { uFoto: { value: null }, uHondo: { value: null }, uCubre: { value: new Vector4(0.5, 0.5, 1, 1) }, uMira: { value: new Vector2() }, uSol: { value: new Vector2() }, uZoom: { value: 1 }, uAlfa: { value: 0 }, uBrillo: { value: 0 }, uRazon: { value: 1.6 }, uFaro: { value: new Vector2() }, uCaida: { value: [new Vector4(), new Vector4(), new Vector4()] } }, 0, { depthTest: false });
    this.fondo.visible = false;
    const malla = new PlaneGeometry(1, 1, movil ? 200 : 255, movil ? 34 : 48), lin = new BufferGeometry(), lp = [], ll = [], li = [];
    for (let i = 0; i < N * 2; i++) { const x = i / (N * 2 - 1); lp.push(x, 0, 0, x, 0, 0); ll.push(-1, 1); if (i) li.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    lin.setAttribute("position", new BufferAttribute(new Float32Array(lp), 3)); lin.setAttribute("lado", new BufferAttribute(new Float32Array(ll), 1)); lin.setIndex(li);
    this.uEncaja = { value: 0 }; const monte = (canal, orden) => pieza(malla, MONTE_V, deNoche(MONTE_F), { uRoca: { value: roca }, uCanal: { value: canal }, uHondoZ: { value: 1.7 }, uAv: { value: -1 }, uOla: { value: 9 }, uHay: { value: 1 }, uEncaja: this.uEncaja } , orden, { side: DoubleSide, depthWrite: true });
    const linea = (canal, orden, g) => pieza(lin, LINEA_V, LINEA_F, { uCanal: { value: canal }, uGrueso: { value: g }, uTraza: { value: 0 }, uAv: { value: -1 }, uHay: { value: 1 } }, orden, { depthTest: false, side: DoubleSide });
    this.mModelo = monte(0, 2); this.mMia = monte(1, 4); const kz = (D + 2.4) / D; this.mModelo.position.z = -2.4; this.mModelo.scale.set(kz, kz, 1); this.mMia.onBeforeRender = (q) => q.clearDepth(); this.lMia = linea(1, 5, 7); this.lModelo = linea(0, 7, 13);
    const nube = (z, orden, esc, vel, sem, alfa, borde) => { const m = pieza(new PlaneGeometry(1, 1), PLANO, deNoche(NUBE_F), { uEsc: { value: new Vector2(...esc) }, uVel: { value: vel }, uSem: { value: sem }, uAlfa: { value: alfa }, uBorde: { value: borde } }, orden, { depthTest: false }); m.position.z = z; return m; };
    this.nubes = [nube(-0.9, 3, [0.62, 0.2], 0.006, 0.13, 0.7, 0.46), nube(1.5, 8, [0.5, 0.2], 0.010, 0.51, 0.94, 0.45), nube(3.2, 10, [0.36, 0.17], 0.017, 0.83, 0.92, 0.2)];
    if (movil) this.nubes[0].visible = false; // una capa menos que pintar
    // viento
    const cuadro = new PlaneGeometry(1, 1, 8, 1), inst = (n) => { const g = new InstancedBufferGeometry(); g.index = cuadro.index; g.setAttribute("position", cuadro.attributes.position); g.setAttribute("uv", cuadro.attributes.uv); g.instanceCount = n; return g; };
    const nv = movil ? 170 : 280, gv = inst(nv), s = new Float32Array(nv * 4);
    for (let i = 0; i < nv; i++) s.set([az(i * 3.1), az(i * 5.7 + 2), az(i * 7.9 + 5), i % 3 ? 1 : 0], i * 4);
    gv.setAttribute("s", new InstancedBufferAttribute(s, 4)); this.viento = pieza(gv, VIENTO_V, VIENTO_F, {}, 6, { side: DoubleSide, depthTest: false });
    // chispas
    this.nc = movil ? 420 : 700; this.ic = 0; const chispas = (blending, orden) => { const g = inst(this.nc), at = {}; for (const [k, n] of [["p0", 4], ["v0", 4], ["c0", 4], ["e0", 2]]) { at[k] = new InstancedBufferAttribute(new Float32Array(this.nc * n), n).setUsage(DynamicDrawUsage); g.setAttribute(k, at[k]); } at.p0.array.fill(-99); return { at, i: 0, m: pieza(g, CHISPA_V, CHISPA_F, {}, orden, { blending, depthTest: false }) }; };
    this.luces = chispas(AdditiveBlending, 12); this.cosas = chispas(NormalBlending, 9);
    // grullas
    const g = geoGrulla(), gg = new InstancedBufferGeometry(); this.ng = 13;
    gg.setAttribute("position", new BufferAttribute(new Float32Array(g.p), 3)); gg.setAttribute("ala", new BufferAttribute(new Float32Array(g.ala), 1)); gg.setAttribute("tinta", new BufferAttribute(new Float32Array(g.ti), 1)); gg.instanceCount = this.ng;
    this.gd = new InstancedBufferAttribute(new Float32Array(this.ng * 4), 4).setUsage(DynamicDrawUsage); this.gv = new InstancedBufferAttribute(new Float32Array(this.ng * 4), 4).setUsage(DynamicDrawUsage); gg.setAttribute("donde", this.gd); gg.setAttribute("vuelo", this.gv);
    this.grullas = pieza(gg, GRULLA_V, deNoche(GRULLA_F), {}, 1, { side: DoubleSide, transparent: true, depthTest: false }); this.salen = Array.from({ length: 8 }, () => null);
    // faroles del cielo: uno por sílaba dominada; el último sube desde la cima
    this.nf = 114; const gf = inst(this.nf), sf = new Float32Array(this.nf * 4); for (let i = 0; i < this.nf; i++) sf.set([az(i * 9.1 + 3), az(i * 4.3 + 8), az(i * 2.7 + 1), i], i * 4);
    gf.setAttribute("s", new InstancedBufferAttribute(sf, 4)); gf.instanceCount = 0; this.faroles = pieza(gf, FAROL_V, FAROL_F, { uSube: { value: 1 }, uAncho: { value: 16 } }, 1, { depthTest: false });
    // pinos
    this.pinos = Array.from({ length: 7 }, (_, i) => { const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: foto(`./theme/valle/pino${(i % 3) + 1}.webp`), transparent: true, depthWrite: false, depthTest: false })); m.geometry.translate(i % 2 ? -0.14 : 0.14, 0.47, 0); if (i % 2) m.scale.x = -1; m.renderOrder = 5; m.visible = false; this.escena.add(m); return m; });
    this.letras = new Letras(roca);
    this.alMover = (e) => this.raton.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    if (matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", this.alMover, { passive: true });
  }

  /** Mide el lienzo y la caja de las montañas (px dentro del lienzo). */
  medir(caja) {
    const W = this.lienzo.clientWidth, H = this.lienzo.clientHeight;
    if (!W || !H) return false;
    if (W !== this.W || H !== this.H || this.dpr !== this.dprPuesta) {
      this.W = W; this.H = H; this.dprPuesta = this.dpr; this.r.setPixelRatio(this.dpr); this.r.setSize(W, H, false); this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); this.u.uPantalla.value.set(W, H);
      const alto = W / H < 0.9, f = this.fondo.material.uniforms;
      if (this.alto !== alto) {
        this.alto = alto; for (const x of [f.uFoto.value, f.uHondo.value]) if (x) (x.dispose(), this.basura.splice(this.basura.indexOf(x), 1)); const n = alto ? "-movil" : ""; let quedan = 2; const ya = () => { if (!--quedan) (this.fondo.visible = true), (this.listo = true), (this.entra = 0), this.alListo?.(); };
        f.uFoto.value = this.foto(`./theme/valle/fondo${n}.webp`, ya); f.uHondo.value = this.foto(`./theme/valle/hondo${n}.webp`, ya); (alto ? [[0.3, 0.61, 0.375, 0.02], [0.86, 0.5, 0.325, 0.016], [0, 0, 0, 0]] : [[0.396, 0.575, 0.41, 0.0085], [0.734, 0.575, 0.34, 0.0085], [0.905, 0.86, 0.15, 0.014]]).forEach((w, i) => f.uCaida.value[i].set(...w)); f.uFaro.value.set(alto ? 0.857 : 0.722, alto ? 0.54 : 0.615); f.uSol.value.set(alto ? 0.815 : 0.655, 1 - (alto ? 0.304 : 0.266));
      }
      const ri = alto ? 960 / 2080 : 1.6, rl = W / H, k = 0.93; f.uRazon.value = ri;
      const sx = Math.min(1, rl / ri) * k, sy = Math.min(1, ri / rl) * k; f.uCubre.value.set(0.5, 0.5 + (1 - sy) * (alto ? 0.12 : 0.02), sx, sy);
      const ancho = (10 * W) / H; this.faroles.material.uniforms.uAncho.value = ancho * 1.25; this.nubes.forEach((m, i) => { const e = (D - m.position.z + 1.5) / D; m.scale.set(ancho * e * 1.75, [4.2, 4.4, 4.2][i] * (alto ? 0.8 : 1), 1); });
    }
    const p = 10 / H, x = (caja.x - W / 2) * p, base = (H / 2 - (caja.y + caja.h * 0.95)) * p, w = caja.w * p, h = caja.h * 0.84 * p;
    this.u.uCaja.value.set(x, base, w, h); this.p = p; this.caja = caja;
    this.mModelo.material.uniforms.uHondoZ.value = this.mMia.material.uniforms.uHondoZ.value = Math.min(2.3, h * 0.62);
    this.nubes.forEach((m, i) => { m.position.y = base + [0.55, 0.05, -0.55][i] * (this.alto ? 0.75 : 1); });
    const an = this.nubes[1].scale.x; this.u.uTramo.value.set((x + an / 2) / an, w / an);
    const fondoY = (H / 2) * -p; this.bajo = base - fondoY; // en el teléfono las montañas acaban por encima de la tablilla
    return true;
  }

  lanzar(b, x, y, z, vx, vy, vz, vida, r, g, a, op, tam, tipo) {
    const i = b.i; b.i = (i + 1) % this.nc;
    b.at.p0.array.set([x, y, z, this.t], i * 4); b.at.v0.array.set([vx, vy, vz, vida], i * 4); b.at.c0.array.set([r, g, a, op], i * 4); b.at.e0.array.set([tam, tipo], i * 2); b.toca = true;
  }
  /** Punto de la cresta en el mundo. canal 0 modelo, 1 alumno. */
  cresta(canal, u) { const c = this.u.uCaja.value, k = Math.max(0, Math.min(N - 1, u * (N - 1))); return [c.x + u * c.z, c.y + this.act[canal][Math.round(k)] * c.w]; }

  /** Celebra: ola de oro por la roca, pétalos, grullas que salen de las cimas y pinos que brotan. */
  celebrar(grande) { this.letras.girar();
    this.ola = -0.25; this.brillo = Math.max(this.brillo, grande ? 1.6 : 1); this.golpeCam.z = -1.5;
    const cimas = this.cimas(1);
    for (let k = 0; k < (grande ? 190 : 110); k++) {
      const u = Math.random(), [x, y] = this.cresta(1, u), t = Math.random();
      this.lanzar(this.cosas, x, y, 0.3 + Math.random(), (Math.random() - 0.4) * 5, 1.5 + Math.random() * 4.5, Math.random() * 3, 2.4 + Math.random() * 2.2, ...(t < 0.55 ? [1, 0.76, 0.24] : t < 0.8 ? [0.98, 0.45, 0.46] : [1, 0.93, 0.86]), 1, 0.05 + Math.random() * 0.06, 1);
      if (k % 2) this.lanzar(this.luces, x, y, 0.5, (Math.random() - 0.5) * 6, 1 + Math.random() * 5, Math.random() * 2, 0.9 + Math.random(), 1, 0.72, 0.28, 0.9, 0.1 + Math.random() * 0.14, 0);
    }
    this.salen.forEach((_, i) => { const u = cimas.length ? cimas[i % cimas.length] : 0.3 + i * 0.06, [x, y] = this.cresta(1, u); this.salen[i] = { t: -i * 0.13, x: x + (Math.random() - 0.5), y: y + 0.1, z: -0.5 - Math.random(), vx: 1.1 + Math.random() * 1.3, f: Math.random() * 6 }; });
    this.brote = { t: 0, cimas }; this.fiesta = this.t;
    if (grande) this.sube = this.t;
  }
  /** Va por buen camino: la ola de oro, sin fiesta. */
  animar() { this.letras.girar(); this.ola = -0.25; this.brillo = Math.max(this.brillo, 0.6); for (let k = 0; k < 46; k++) { const [x, y] = this.cresta(1, k / 46); this.lanzar(this.luces, x, y, 0.4, (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 2, 0.4, 0.9 + (k / 46) + Math.random() * 0.5, 1, 0.74, 0.3, 0.8, 0.05 + Math.random() * 0.08, 0); } }
  /** Dónde se separa más tu voz del modelo (0–1). */
  distinto() { let m = 0, d = 0.5; for (let i = 6; i < N - 6; i++) { const q = Math.abs(this.meta[0][i] - this.meta[1][i]); if (q > m) (m = q), (d = i / (N - 1)); } return d; }
  /** Una baliza de luz sobre ese punto. */
  baliza(u) { const [x, y] = this.cresta(1, u); for (let k = 0; k < 5; k++) this.lanzar(this.luces, x + (Math.random() - 0.5) * 0.3, y, 0.6, (Math.random() - 0.5) * 0.3, 1.6 + Math.random() * 1.4, 0.2, 0.9 + Math.random() * 0.5, 1, 0.5, 0.22, 0.95, 0.09 + Math.random() * 0.08, 0); }
  /** Tras oír las dos voces: brilla en jade lo que coincide y en rojo donde sobró aire. */
  encajar() { this.junta = this.t; }
  /** El Rey Mono salta de cima en cima y se queda en la más alta (px del lienzo), o null. */
  brinco() {
    const s = this.t - (this.fiesta ?? -99) - 0.5, c = this.brote?.cimas || [];
    if (s < 0 || !c.length) return null;
    const alta = c.reduce((a, b) => (this.meta[1][Math.round(b * (N - 1))] > this.meta[1][Math.round(a * (N - 1))] ? b : a)), ruta = [1.05, ...c.filter((q) => q !== alta).sort((a, b) => b - a), alta], paso = 0.42, i = Math.min(ruta.length - 2, Math.floor(s / paso)), f = Math.min(1, s / paso - i), u = ruta[i] + (ruta[i + 1] - ruta[i]) * f;
    if (i === ruta.length - 2 && f >= 1 && this.clava !== this.fiesta) { this.clava = this.fiesta; this.golpeCam.y = -0.22; const [x, y] = this.cresta(1, alta); for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283; this.lanzar(this.luces, x, y, 0.5, Math.cos(a) * 4.2, Math.sin(a) * 1.7 + 0.6, 0.6, 0.8, 1, 0.78, 0.36, 0.95, 0.12, 0); } }
    const p0 = this.enPantalla(1, Math.min(1, ruta[i])), p1 = this.enPantalla(1, ruta[i + 1]), k = f * f * (3 - 2 * f);
    return [p0[0] + (p1[0] - p0[0]) * k + (ruta[i] > 1 ? (1 - k) * 40 : 0), p0[1] + (p1[1] - p0[1]) * k - Math.sin(Math.PI * f) * this.H * 0.09, u];
  }
  /** Falla: ráfaga roja, piedras que se desprenden y el cielo se enfría un momento. */
  tropezar() { this.letras.girar();
    this.golpeCam.x = 0.35; this.sacude = 0.5;
    for (let k = 0; k < 70; k++) { const [x, y] = this.cresta(1, Math.random()); const g = 0.25 + Math.random() * 0.22; this.lanzar(this.cosas, x, y * 0.98 - 0.1, 0.8, (Math.random() - 0.5) * 1.6, Math.random() * 1.2, 0.8, 1.1 + Math.random() * 0.7, g * 1.15, g * 1.05, g * 0.85, 1, 0.03 + Math.random() * 0.06, 3); }
  }
  /** Ondas de luz que salen de la boca (px del lienzo) hacia la montaña que suena. */
  soplar(bx, by, canal, u, fuerza) {
    const x = (bx - this.W / 2) * this.p, y = (this.H / 2 - by) * this.p, [tx, ty] = this.cresta(canal, u), n = 3 + Math.round(fuerza * 5);
    for (let k = 0; k < n; k++) { const v = 1.5 + Math.random() * 0.5, a = (Math.random() - 0.5) * 1.5; this.lanzar(this.luces, x, y, 0.8, (tx - x) * v * 0.98, (ty - y) * v + a, (Math.random() - 0.5) * 0.8, 0.75 + Math.random() * 0.5, 1, 0.76 + Math.random() * 0.15, 0.34, 0.95, 0.07 + Math.random() * 0.13 * (0.4 + fuerza), 0); }
  }
  cambiar() { this.traza = 0; this.fiesta = -99; this.junta = undefined; this.brote = null; this.viaje = 1; this.salen.fill(null); this.pinos.forEach((p) => (p.visible = false)); }
  cimas(canal) { const h = this.meta[canal], r = []; for (let i = 6; i < N - 6; i++) if (h[i] > 0.28 && h[i] >= Math.max(h[i - 3], h[i + 3], h[i - 6], h[i + 6]) && (!r.length || i / N - r[r.length - 1] > 0.085)) r.push(i / N); return r.slice(0, 7); }

  /** Un fotograma. e: { modelo, mia, total, am, au (s o null), directo, animo, golpes, nivel } */
  cuadro(dt, e) {
    if (!this.lista) { // antes del primer fotograma, los sombreadores se preparan sin parar la página
      this.espera ||= prepararEscena(this.r, this.escena, this.cam).then(() => (this.lista = true));
      return;
    }
    this.t += dt; this.entra = Math.min(1, this.entra + dt / 2.6);
    const t = this.t, k = (v) => 1 - Math.exp(-dt * v), u = this.u, [M, Y, AM, AY] = this.meta;
    const pon = (o, H, A, detalle) => {
      if (!o) { H.fill(0); A.fill(0); return; }
      const q = e.golpes ? o : sinHuecos(o, e.una), h = perfil(q, N, e.total, detalle);
      for (let i = 0; i < N; i++) { H[i] = h[i]; const kk = Math.round(o.a + (i / N) * e.total * POR_S); let a = 0; for (let j = -2; j <= 2; j++) a = Math.max(a, kk + j > o.b ? 0 : q.aire[kk + j] || 0); A[i] = a; }
    };
    if (e.modelo !== this.eraM || e.total !== this.eraT) { pon(e.modelo, M, AM, 0.45); if (e.modelo !== this.eraM) this.desde[0] = t; }
    if (e.mia !== this.eraY || e.directo || e.total !== this.eraT) { pon(e.mia, Y, AY, e.directo ? 0.5 : 0.9); if (e.mia !== this.eraY && !e.directo) this.desde[1] = t; }
    this.eraM = e.modelo; this.eraY = e.mia; this.eraT = e.total;
    let mueve = 0;
    this.act.forEach((a, c) => { const m = this.meta[c], d0 = this.desde[c % 2], vivo = c % 2 === 1 && e.directo; for (let i = 0; i < N; i++) { const r = vivo ? 1 : Math.max(0, Math.min(1, (t - d0 - (i / N) * 0.75) * 2.4)), d = (m[i] - a[i]) * (m[i] < a[i] && !vivo ? k(5) : r * k(vivo ? 15 : 7)); a[i] += d; mueve = Math.max(mueve, Math.abs(d)); this.datos[i * 4 + c] = DataUtils.toHalfFloat(a[i]); } });
    if (mueve > CALMA) this.pf.needsUpdate = true;

    this.nivel += ((e.nivel || 0) - this.nivel) * k(e.nivel > this.nivel ? 22 : 6); this.animo += ((e.animo || 0) - this.animo) * k(2.2); this.brillo *= Math.exp(-dt * 0.75); if (e.animo > 0) this.brillo = Math.max(this.brillo, 0.24);
    this.traza = e.modelo ? Math.min(1.3, this.traza + dt * 0.95) : 0; this.ola = Math.min(9, this.ola + dt * 0.95); this.viaje *= Math.exp(-dt * 2.6); this.sacude = Math.max(0, (this.sacude || 0) - dt);
    u.uT.value = t; u.uNivel.value = this.nivel; u.uAnimo.value = this.animo; u.uMal.value += ((e.animo < 0 ? 1 : 0) - u.uMal.value) * k(5);
    const av = (s) => (s === null || s === undefined || s < 0 ? -1 : s / e.total), am = av(e.am), au = av(e.au), dir = e.directo && e.mia ? Math.min(1, e.mia.dura / e.total) : -1;
    this.mModelo.material.uniforms.uAv.value = this.lModelo.material.uniforms.uAv.value = am; this.mMia.material.uniforms.uAv.value = dir >= 0 ? dir : au; this.lMia.material.uniforms.uAv.value = au; this.mMia.material.uniforms.uOla.value = this.ola;
    this.lModelo.material.uniforms.uTraza.value = this.traza; this.lMia.material.uniforms.uTraza.value = 2;
    const va = dir >= 0 ? dir : au >= 0 ? au : am; if (va >= 0) this.frente = va; u.uFrente.value = this.frente;
    // polvo de nube y chispas donde la roca está saliendo o sonando
    if (va >= 0 && this.nivel > 0.12) for (let n = Math.min(4, Math.ceil(dt * 110 * this.nivel)); n-- > 0;) {
      const [x, y] = this.cresta(dir >= 0 || au >= 0 ? 1 : 0, va), c = u.uCaja.value;
      if (dir >= 0) this.lanzar(this.cosas, x + (Math.random() - 0.5) * 0.9, c.y + 0.3 + Math.random() * 0.4, 1, (Math.random() - 0.5) * 2.4, 0.9 + Math.random() * 1.8, 0.5, 1.1 + Math.random() * 0.8, 1, 0.95, 0.88, 0.75, 0.2 + Math.random() * 0.25, 2);
      this.lanzar(this.luces, x, y + 0.04, 0.4, (Math.random() - 0.75) * 2, 0.4 + Math.random() * 2, 0.4, 0.5 + Math.random() * 0.7, 1, dir >= 0 || au >= 0 ? 0.88 : 0.7, dir >= 0 || au >= 0 ? 0.62 : 0.25, 0.85, 0.05 + Math.random() * 0.08, 0);
    }
    // hojas doradas y pétalos que cruzan con el viento
    if ((this.hojas = (this.hojas || 0) - dt) < 0) { this.hojas = 0.32 + Math.random() * 0.5; const an = (10 * this.W) / this.H, c = [[0.98, 0.74, 0.26], [0.96, 0.52, 0.50], [1, 0.86, 0.78], [0.80, 0.34, 0.16]][Math.floor(Math.random() * 4)]; this.lanzar(this.cosas, -an * (0.3 + Math.random() * 0.35), Math.random() * 7 - 1.5, Math.random() * 3 - 1.5, 5 + Math.random() * 6, 1.4 + Math.random() * 1.6, 0, 6 + Math.random() * 3, ...c, 0.95, 0.055 + Math.random() * 0.06, 1); }
    // sílaba dominada: anochece, y sobre el valle estallan los fuegos artificiales
    const no = (u.uNoche.value += ((e.mapa ? 0 : e.noche ? 1 : e.directo ? 0.8 : 0) - u.uNoche.value) * k(e.directo ? 3.4 : 1.5)); if (no < 0.004 && !e.noche) u.uNoche.value = 0; // al hablar, el valle se apaga y solo brilla tu montaña; al callar, amanece
    this.mMia.material.uniforms.uFoco.value = e.noche ? 0 : 1;
    if (e.fuegos && e.noche && !e.mapa && no > 0.6 && (this.traca = (this.traca || 0) - dt) < 0) {
      this.traca = 0.55 + Math.random() * 0.7; const an = (10 * this.W) / this.H, X = (Math.random() - 0.35) * an * 0.7, Y = 1.4 + Math.random() * 2.8, C = [[1, 0.72, 0.26], [1, 0.30, 0.28], [0.36, 1, 0.72], [0.62, 0.60, 1], [1, 0.55, 0.85]][Math.floor(Math.random() * 5)], fz = 4.4 + Math.random() * 3, m = this.alto ? 46 : 84;
      for (let i = 0; i < m; i++) { const a = i * 2.39996, q = Math.sqrt(1 - ((i + 0.5) / m * 2 - 1) ** 2), f = fz * (i % 5 ? 1 : 0.55); this.lanzar(this.luces, X, Y, -1, Math.cos(a) * q * f, ((i + 0.5) / m * 2 - 1) * f + 0.7, Math.sin(a) * q * f, 1.5 + Math.random() * 0.9, ...(i % 5 ? C : [1, 0.95, 0.8]), 1, 0.12 + Math.random() * 0.1, 0); }
      this.lanzar(this.luces, X, Y, -1, 0, 0, 0, 0.45, ...C, 0.8, 2.6, 0);
    }
    // con el mapa abierto la cámara sube y se quedan solo el valle y sus nubes
    this.vuelo = (this.vuelo || 0) + ((e.mapa ? 1 : 0) - (this.vuelo || 0)) * k(1.9); for (const m of [this.mModelo, this.mMia, this.lModelo, this.lMia]) m.visible = !e.mapa;
    for (const b of [this.luces, this.cosas]) if (b.toca) { b.toca = false; for (const a in b.at) b.at[a].needsUpdate = true; }
    // cámara: entra volando entre las nubes, respira, sigue al ratón, se acerca con la voz
    const en = 1 - (1 - this.entra) ** 3, g = this.golpeCam; g.multiplyScalar(Math.exp(-dt * 1.5)); this.mira.x += (this.raton.x - this.mira.x) * k(2.5); this.mira.y += (this.raton.y - this.mira.y) * k(2.5);
    const sc = this.sacude ? Math.sin(t * 55) * 0.10 * this.sacude : 0, ampl = this.alto ? 0.5 : 1;
    this.sigue = (this.sigue || 0) + ((va >= 0 && this.nivel > 0.02 ? 1 : 0) - (this.sigue || 0)) * k(1.6); const [fx] = this.cresta(0, Math.min(1, this.frente)); this.fx = (this.fx ?? fx) + (fx - (this.fx ?? fx)) * k(3);
    const cx = this.sigue * (this.fx - u.uCaja.value.x - u.uCaja.value.z / 2) * 0.3 + (Math.sin(t * 0.21) * 0.26 + this.mira.x * 0.55) * ampl + g.x + sc + this.viaje * 1.5 * ampl, cy = (Math.sin(t * 0.17 + 1) * 0.12 - this.mira.y * 0.28) * ampl + (1 - en) * 2.6 + sc * 0.6 + g.y + this.vuelo * 1.6, cz = (1 - en) * 7 + g.z - this.nivel * 0.3 - this.sigue * 0.55 + this.vuelo * 2.2;
    this.cam.position.set(cx, cy, D + cz); this.cam.lookAt(cx * 0.35, cy * 0.35, 0); 
    const f = this.fondo.material.uniforms; f.uMira.value.set(cx * 0.013, cy * 0.013); f.uZoom.value = 1 + Math.max(-0.045, -cz * 0.013) + (1 - en) * 0.0; f.uBrillo.value = this.brillo; if (this.fondo.visible) f.uAlfa.value = Math.min(1, f.uAlfa.value + dt * 2);
    const j = this.junta === undefined ? 9 : t - this.junta; this.uEncaja.value = j < 3 ? Math.sin(Math.PI * Math.min(1, j / 3)) ** 0.6 : 0;
    this.faroles.geometry.instanceCount = Math.min(this.nf, e.luces || 0); this.faroles.material.uniforms.uSube.value = this.sube === undefined ? 1 : Math.min(1, (t - this.sube) / 5);
    // pinos
    if (this.brote) { this.brote.t += dt; const c = u.uCaja.value; this.pinos.forEach((p, i) => { const q = this.brote.cimas[i]; p.visible = !e.mapa && q !== undefined && !(this.brote.cimas.length > 1 && this.meta[1][Math.round(q * (N - 1))] >= Math.max(...this.brote.cimas.map((z) => this.meta[1][Math.round(z * (N - 1))]))); if (!p.visible) return; const s = Math.max(0, this.brote.t - 0.25 - q * 0.8) / 0.75, el = s >= 1 ? 1 : 1 - Math.pow(2, -9 * s) * Math.cos(s * 8.5), [x, y] = this.cresta(1, q), h = Math.min(1.25, c.w * 0.3) * (0.8 + az(i + 3) * 0.45) * Math.max(0, s ? el : 0); p.position.set(x, y - 0.05, 0.1); p.scale.set((i % 2 ? -1 : 1) * h, h, 1); p.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.03; }); }
    // grullas: tres pasan de lejos; las demás salen de las cimas al acertar
    const ancho = (10 * this.W) / this.H, gd = this.gd.array, gv = this.gv.array;
    for (let i = 0; i < this.ng; i++) {
      if (i < 5) { const v = 0.042 + i * 0.002, s = (t * v + 0.42 + (i > 2 ? 0.45 : 0)) % 1.25, lejos = i > 2 ? 1 : 0; gd.set([(s - 0.6) * ancho * 1.35 - (i % 3) * 0.72, (this.alto ? 3.4 : 3.1) - lejos * 1.1 + Math.sin(s * 5 + i) * 0.35 - (i % 3) * 0.32 * (i % 2 ? 1 : -1), -3 - lejos * 3, lejos ? 0.26 : 0.4], i * 4); gv.set([t * 4.6 + i * 1.3, 0.35, 0.05, lejos ? 0.55 : 0.22], i * 4); continue; }
      const q = this.salen[i - 5]; if (q) q.t += dt;
      if (!q || q.t < 0 || q.t > 6) { gd.set([0, -99, 0, 0], i * 4); continue; }
      const s = q.t; gd.set([q.x + q.vx * s + 0.22 * s * s, q.y + 1.5 * s - 0.03 * s * s + Math.sin(s * 2 + q.f) * 0.12, q.z - s * 0.9, Math.min(1, s * 3) * 0.62], i * 4); gv.set([s * (9 - Math.min(4, s * 1.4)) + q.f, 0.5, 0.42 - Math.min(0.3, s * 0.08), Math.min(0.5, s * 0.1)], i * 4);
    }
    this.gd.needsUpdate = this.gv.needsUpdate = true;
    this.letras.poner(e.rotulo, this.lienzo, this.W, this.H); this.letras.cuadro(dt, { voz: e.noche ? 1.1 : this.nivel, brillo: this.brillo, mal: e.animo < 0, mira: this.mira });
    this.r.render(this.escena, this.cam); if (!e.mapa) this.letras.pintar(this.r); this.pintados++;
  }

  /** Dónde pinta en pantalla la cresta (px del lienzo): para colocar al Rey Mono. */
  enPantalla(canal, x01) { const [x, y] = this.cresta(canal, x01), v = (this._v ??= new Vector3()).set(x, y, 0.1).project(this.cam); return [(v.x * 0.5 + 0.5) * this.W, (0.5 - v.y * 0.5) * this.H]; }

  /** Baja la nitidez si el equipo no da más. Devuelve true si ni así llega. */
  medirRitmo(ms) { this.lento = this.lento * 0.94 + ms * 0.06; if (this.listo && this.pintados > 90 && this.lento > 40 && this.pintados - (this.ajuste || 0) > 45) { this.ajuste = this.pintados; if (this.dpr > 0.8) this.dpr = Math.max(0.7, this.dpr * 0.75); else return this.lento > 75; } if (this.listo && this.lento < 15 && this.ajuste && !this.subio && this.pintados - this.ajuste > 400) (this.subio = true), (this.dpr = Math.min(1.5, this.dpr / 0.75)); return false; }

  destruir() {
    window.removeEventListener("pointermove", this.alMover);
    this.letras.destruir(); this.escena.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    this.basura.forEach((t) => t.dispose()); this.r.dispose(); this.r.forceContextLoss(); soltarContexto(this.r);
  }
}
