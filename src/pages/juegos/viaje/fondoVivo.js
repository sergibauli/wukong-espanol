// v41 · Viaje del Rey Mono · el cielo de detrás, pintado en tiempo real: cordillera lejana, mar de nubes en cuatro bancos, sol que se pone,
// luna, Vía Láctea y tormenta. Los pilares cercanos son 3D (lejania.js) y toman de aquí la paleta y los bancos de nubes (`capas`).
import { Lejania } from "./lejania.js";
import { Color, DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from "three";

const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }";
const COMUN = /* glsl */ `
precision highp float;
uniform sampler2D ruido, capas; uniform float t, asp, fi, radio, alto, hora, mal; uniform vec3 chispa;
float az(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float r2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(ruido, (i + f + .5) / 256.).r; }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * r2(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s / .9375; }
vec3 tres(vec3 a, vec3 b, vec3 c){ return hora < .5 ? mix(a, b, smoothstep(0., .5, hora)) : mix(b, c, smoothstep(.5, 1., hora)); }
vec3 arriba, medio, bajo, luz, sombra, piedra;
void paleta(){
  arriba = tres(vec3(.13, .43, .80), vec3(.22, .17, .47), vec3(.016, .026, .13)); medio = tres(vec3(.50, .77, .93), vec3(.80, .33, .48), vec3(.09, .10, .36)); bajo = tres(vec3(1., .90, .73), vec3(1., .66, .36), vec3(.36, .24, .56));
  luz = tres(vec3(1., .97, .90), vec3(1., .74, .58), vec3(.53, .60, .95)); sombra = tres(vec3(.45, .66, .86), vec3(.47, .25, .50), vec3(.09, .10, .33)); piedra = tres(vec3(.27, .40, .42), vec3(.32, .15, .32), vec3(.05, .06, .21));
  arriba = mix(arriba, vec3(.05, .03, .12), mal * .9); medio = mix(medio, vec3(.15, .09, .27), mal * .9); bajo = mix(bajo, vec3(.35, .16, .42), mal * .85); luz = mix(luz, vec3(.43, .33, .66), mal * .85); sombra = mix(sombra, vec3(.07, .04, .16), mal * .85); piedra = mix(piedra, vec3(.05, .03, .11), mal * .8);
}
// Cuatro bancos de nubes, del más lejano al más cercano; «capas» guarda de cada uno (luz, cobertura)
float distancia(int k){ return k == 0 ? 92. : k == 1 ? 56. : k == 2 ? 36. : 21.; }
vec2 capa(int k, vec2 s){ float x = clamp(s.x, .002, .998) * .5 + (k > 1 ? .5 : 0.); vec4 c = texture2D(capas, vec2(x, s.y)); return k == 0 || k == 2 ? c.rg : c.ba; }
vec3 colorNube(int k, float l){ return mix(mix(sombra, bajo, k == 0 ? .42 : k == 1 ? .28 : k == 2 ? .14 : .04), luz, l); }
`;
// Banco de nubes: (luz, cobertura). El relieve sale de comparar la densidad hacia el sol; dos escalas para que tengan grumos
const CAPAS = /* glsl */ `${COMUN}varying vec2 v;
vec2 banco(int k, vec2 p, float hor){
  float d0 = distancia(k), e = d0 * .044, f = float(k), pan = -fi * 1.74 * (d0 - radio) / d0, y0 = hor - (3.6 + alto * 4.2) / (d0 * .573) + .015, vel = .05 + mal * .1;
  vec2 L = normalize(vec2(mix(.6, -.6, smoothstep(.5, .9, hora)), .8)), q = vec2((p.x + pan) * e + t * vel, p.y * e * 2.) + f * 13.7; q += (vec2(r2(q * .7 + t * vel * .6), r2(q * .7 + 40. - t * vel * .4)) - .5) * 1.1;
  float a = fbm(q), b = fbm(q + L * .30), g = fbm(q * 2.7 + 9.), d = y0 - p.y + ((a - .5) * 1.05 + (g - .5) * .28) / e, al = smoothstep(0., .16 / e, d);
  return vec2(clamp(.40 + (a - b) * 5.2 + (g - .5) * .5 + (.12 - d * e * .45) * .75, 0., 1.), al * (k == 3 ? 1. : .95));
}
void main(){ float m = step(.5, v.x); vec2 s = vec2(fract(v.x * 2.), v.y), p = vec2((s.x - .5) * asp, s.y); float hor = .47 - alto * .13; vec2 a = m < .5 ? banco(0, p, hor) : banco(2, p, hor), b = m < .5 ? banco(1, p, hor) : banco(3, p, hor); gl_FragColor = vec4(a, b); }`;
const FRAG = /* glsl */ `${COMUN}varying vec2 v;
// Siluetas del fondo del todo: cobertura, cara al sol y altura relativa
vec3 picos(vec2 p, float s, float e){
  float x = p.x * e, c = floor(x), a = 0., lado = 0., rel = 0.;
  for (float k = -1.; k < 2.; k++) {
    float n = c + k + s * 17., h = .2 + .8 * az(n), w = .2 + .22 * az(n + 3.1), q = (x - (c + k + .5 + (az(n + 7.7) - .5) * .55)) / w, y = p.y * e / (h * 1.15);
    if (az(n + 1.9) < .16) continue;
    float borde = (r2(vec2(p.y * e * 9. + n * 5., n)) - .5) * .34 + (r2(vec2(p.y * e * 34., n + 9. + sign(q) * 3.)) - .5) * .12, an = 1. - .5 * pow(clamp(y, 0., 1.), 2.6), copa = 1. - .16 * q * q + (r2(vec2(x * 30., n)) - .5) * .09 + (r2(vec2(x * 85., n)) - .5) * .05;
    float m = smoothstep(.05, -.02, abs(q) + borde - an) * smoothstep(.02, -.015, y - copa);
    if (m > a) { a = m; lado = clamp(q / an, -1., 1.); rel = y; }
  }
  return vec3(a, lado, rel);
}
void main(){
  vec2 p = vec2((v.x - .5) * asp, v.y) ;
  float hor = .47 - alto * .13, y = p.y - hor;
  paleta();
  float an = min(asp, 1.35);
  vec2 sol = vec2(.33 * an, hor + .33 - hora * .50), luna = vec2(-.30 * an, hor + .02 + (hora - .5) * .62);
  float ds = length(p - sol) / min(1., .45 + asp * .55), dl = length(p - luna), noche = smoothstep(.45, .95, hora), dia = 1. - smoothstep(.35, .72, hora);
  float libre = 1.; vec3 c = mix(bajo, medio, smoothstep(-.02, .24, y)); c = mix(c, arriba, smoothstep(.18, .62, y));
  // Estrellas y Vía Láctea
  if (noche > .01) {
    vec2 e = vec2(p.x + -fi * .3, p.y); float via = fbm(e * 5. + 3.) * exp(-pow((e.y - .62 - .42 * p.x) * 5., 2.)); c += noche * (1. - mal) * via * mix(vec3(.30, .26, .62), vec3(.72, .42, .62), fbm(e * 9.)) * .95;
    for (float k = 0.; k < 2.; k++) { vec2 g = e * (46. + k * 38.), i = floor(g); float h = az(i.x * 1.3 + i.y * 57.7 + k * 9.); vec2 f = fract(g) - .5 - (vec2(az(h * 91.), az(h * 57.)) - .5) * .6; if (h > .80) c += noche * (1. - mal) * smoothstep(.13 * (h - .72) * 5., 0., length(f)) * (.55 + .45 * sin(t * (1. + h * 3.) + h * 90.)) * smoothstep(.02, .3, y); }
    float f = fract(t / 7.); vec2 a0 = vec2((az(floor(t / 7.)) - .3) * asp * .8, .97), d = normalize(vec2(-.85, -.34)), w = p - a0 - d * f * 5.; float l = dot(w, -d); c += noche * smoothstep(.0035, 0., abs(dot(w, vec2(-d.y, d.x)))) * step(0., l) * exp(-l * 9.) * step(f, .3) * 1.2; // estrella fugaz
  }
  // Sol y luna
  vec3 cs = mix(vec3(1., .95, .80), vec3(1., .62, .34), smoothstep(.1, .55, hora)); c += cs * (exp(-ds * 5.) * mix(.20, .42, smoothstep(.1, .4, hora)) + exp(-ds * 16.) * .42) * (1. - noche) * (1. - mal); c = mix(c, mix(vec3(1.), cs * 1.1, smoothstep(.2, .6, hora) * .7), smoothstep(.052, .040, ds) * (1. - noche) * (1. - mal));
  float lm = smoothstep(.45, .85, hora) * (1. - mal * .8); c += vec3(.50, .56, .95) * (exp(-dl * 5.) * .40 + exp(-dl * 15.) * .35) * lm; float mares = fbm((p - luna) * 17. + 5.); c = mix(c, mix(vec3(.66, .68, .82), vec3(.93, .89, .80), smoothstep(.36, .62, mares)), smoothstep(.133, .129, dl) * lm);
  // Cirros
  vec2 L = normalize(mix(sol, luna, noche) - p + .001); vec2 h = vec2(p.x * 1.5 - fi * .5 + t * .012, p.y * 6.5); h.x += fbm(h * .8) * .9; float ci = smoothstep(.50, .84, fbm(h)) * smoothstep(.05, .3, y); c = mix(c, mix(luz, vec3(1.), .3), ci * (.62 - noche * .34)); c = mix(c, vec3(.16, .11, .27) + fbm(h * 1.6 + t * .1) * .24, mal * smoothstep(.30, .62, fbm(h * .7 + t * .05)) * .85);
  // Cordillera del fondo, casi del color del aire (los pilares cercanos son 3D: lejania.js)
  { float e = 3.6, pan = -fi * 1.45; vec2 q = vec2(p.x + pan, y + .07); vec3 a = picos(q, 1., e); float veta = r2(vec2(q.x * e * 26., q.y * e * 5.)); vec3 m = piedra * (.7 + veta * .4) + luz * pow(.5 + .5 * a.y * sign(mix(sol, luna, noche).x - p.x + .2), 3.) * .2; m = mix(m, mix(bajo, medio, .4), .74); m = mix(m, mix(luz, bajo, .4), smoothstep(.42, -.05, a.z) * .7); c = mix(c, m, a.x); libre *= 1. - a.x; }
  for (int k = 0; k < 4; k++) { vec2 q = capa(k, v); c = mix(c, colorNube(k, q.x), q.y); libre *= 1. - q.y; }
  // De noche, farolillos que suben a lo lejos
  if (noche > .01) for (float k = 0.; k < 14.; k++) { float h = az(k + 3.), s = fract(az(k * 3.7) + t * (.010 + .012 * h)); vec2 o = vec2(mod(az(k * 1.9) * 2.4 + -fi * (.5 + .5 * h) + sin(t * .3 + k) * .02, 2.4) - 1.2, hor - .30 + s * 1.1), d = p - o; d.y *= .8; float r = .0045 + .006 * h, l = length(d); if (l < .09) c += vec3(1., .52, .16) * (smoothstep(r, r * .55, l) * 1.1 + exp(-l * 60.) * .28) * noche * smoothstep(0., .12, s) * smoothstep(1., .7, s) * (.85 + .15 * sin(t * 4. + k * 5.)); }
  // Rayos de sol entre las nubes
  vec2 ps = p - sol; float ang = atan(ps.y, ps.x), rz = r2(vec2(ang * 2.7 + t * .035, 3.)); c += cs * smoothstep(.30, .90, rz) * smoothstep(.05, .22, ds) * exp(-ds * 1.7) * mix(.07, .18, smoothstep(.1, .4, hora)) * (1. - noche) * (1. - mal);
  vec3 ex = max(c - .86, 0.); c = min(c, .86) + ex * .3; // el blanco puro se queda para los personajes y para el sol
  { float d = length(p - sol) / min(1., .45 + asp * .55), k = (1. - noche) * (1. - mal) * libre; c = mix(c, mix(vec3(1., .99, .93), vec3(1., .86, .58), smoothstep(.2, .6, hora)), smoothstep(.060, .052, d) * k); c += cs * exp(-max(0., d - .055) * 22.) * .34 * k * step(.055, d); }
  c += chispa * (.35 + .65 * smoothstep(-.3, .5, y));
  gl_FragColor = vec4(c, 1.);
}`;

export class FondoVivo {
  constructor(m) {
    this.m = m; const d = new Uint8Array(65536); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s & 255; }
    this.ruido = new DataTexture(d, 256, 256, RedFormat); this.ruido.wrapS = this.ruido.wrapT = RepeatWrapping; this.ruido.minFilter = this.ruido.magFilter = LinearFilter; this.ruido.needsUpdate = true;
    this.u = { ruido: { value: this.ruido }, t: { value: 0 }, asp: { value: 1 }, fi: { value: 0 }, radio: { value: 14 }, capas: { value: null }, alto: { value: 0 }, hora: { value: 0 }, mal: { value: 0 }, chispa: { value: new Vector3() } };
    this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.lienzo = new WebGLRenderTarget(2, 2, { depthBuffer: false }); this.escala = m.movil ? 0.42 : 0.5; this.tam = new Vector2();
    this.capas = new WebGLRenderTarget(2, 2, { depthBuffer: false }); this.nubes = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: CAPAS, uniforms: { ...this.u, capas: { value: null } }, depthTest: false, depthWrite: false })); this.nubes.frustumCulled = false; this.u.capas.value = this.capas.texture;
    this.cuadro = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, depthTest: false, depthWrite: false })); this.cuadro.frustumCulled = false;
    // En la escena, detrás de todo. El grano rompe las bandas de los degradados
    this.telon = new Mesh(this.cuadro.geometry, new ShaderMaterial({ vertexShader: VERT, fragmentShader: "varying vec2 v; uniform sampler2D f; void main(){ float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(texture2D(f, v).rgb + (g - .5) / 160., 1.); }", uniforms: { f: { value: this.lienzo.texture } }, depthTest: false, depthWrite: false }));
    this.telon.frustumCulled = false; this.telon.renderOrder = -1000; m.mesa.mundo.add(this.telon); this.luz = new Vector3(); this.cA = new Color();
    this.valle = new Lejania(m, this, { glsl: COMUN, roca: m.mapaRoca });
  }
  /** Fogonazo que ilumina las nubes: rayos y fuegos artificiales. */
  fogonazo(color, k = 0.5) { this.cA.set(color); this.luz.x = Math.min(0.8, this.luz.x + this.cA.r * k); this.luz.y = Math.min(0.8, this.luz.y + this.cA.g * k); this.luz.z = Math.min(0.8, this.luz.z + this.cA.b * k); }
  pintar(dt) {
    const m = this.m, r = m.mesa.renderer, u = this.u, c = m.cam; if (!c) return;
    const t = r.getDrawingBufferSize(this.tam), w = Math.max(2, Math.round(t.x * this.escala)), h = Math.max(2, Math.round(t.y * this.escala)); if (this.lienzo.width !== w || this.lienzo.height !== h) this.lienzo.setSize(w, h);
    // El giro se acumula sin saltos: la cámara puede dar varias vueltas
    const fi = c.fi + (m.arrastreFi || 0); if (this.fi == null) this.giro = 0; else { let d = fi - this.fi; d = Math.atan2(Math.sin(d), Math.cos(d)); this.giro += d; } this.fi = fi;
    const alto = m.altura || 0, R = Math.min(17, Math.max(9, c.d + 1)), asp = w / h; u.fi.value = this.giro; u.radio.value = R; u.alto.value = alto; u.asp.value = asp; this.valle.mover(this.giro, R, alto, 0.47 - alto * 0.13, m.mesa.camara.fov, asp);
    this.va = (this.va || 0) + 1; this.pasado = (this.pasado || 0) + dt; if (this.va % (this.cada || 1) && this.lienzo.width === this.hecho) return; // en equipos lentos no se repinta en cada fotograma
    dt = this.pasado; this.pasado = 0; this.hecho = this.lienzo.width;
    this.luz.multiplyScalar(Math.exp(-dt * 5)); u.chispa.value.copy(this.luz);
    u.t.value = m.quieto ? 0 : m.t; u.hora.value = Math.max(m.hora, m.fiesta || 0); u.mal.value += ((m.tormenta || 0) - u.mal.value) * Math.min(1, dt * 4);
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const cw = Math.round(w * 0.72) * 2, ch = Math.round(h * 0.72); if (this.capas.width !== cw || this.capas.height !== ch) this.capas.setSize(cw, ch); r.setRenderTarget(this.capas); r.render(this.nubes, this.camara); r.setRenderTarget(this.lienzo); r.render(this.cuadro, this.camara); r.setRenderTarget(null); r.shadowMap.autoUpdate = s;
  }
  soltar() { this.valle.soltar(); this.nubes.geometry.dispose(); this.nubes.material.dispose(); this.capas.dispose(); this.telon.removeFromParent(); this.telon.material.dispose(); this.cuadro.material.dispose(); this.cuadro.geometry.dispose(); this.lienzo.dispose(); this.ruido.dispose(); }
}
