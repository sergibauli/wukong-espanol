// v39 · Viaje del Rey Mono · el cielo de detrás, pintado en tiempo real: picos de piedra en tres distancias sobre un mar de nubes que
// fluye, sol que se pone, luna, Vía Láctea y tormenta. Se pinta a media resolución y gira más despacio cuanto más lejos está (paralaje).
import { Color, DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from "three";

const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }";
const FRAG = /* glsl */ `
precision highp float;
varying vec2 v; uniform sampler2D ruido; uniform float t, asp, giro, alto, hora, mal, zoom; uniform vec3 chispa;
float az(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float r2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(ruido, (i + f + .5) / 256.).r; }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * r2(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s / .9375; }
vec3 tres(vec3 a, vec3 b, vec3 c){ return hora < .5 ? mix(a, b, smoothstep(0., .5, hora)) : mix(b, c, smoothstep(.5, 1., hora)); }
// Bosque de pilares: cobertura, cara al sol y altura relativa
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
// Banco de nubes con relieve: la luz sale de comparar la densidad hacia el sol
vec4 nubes(vec2 p, float y0, float e, float vel, float s, vec3 luz, vec3 sombra, vec2 L){
  vec2 q = vec2(p.x * e + t * vel, p.y * e * 2.1 + s * 5.) + s * 13.; q += (vec2(r2(q * .7 + t * vel * .5), r2(q * .7 + 40.)) - .5) * .9;
  float a = fbm(q), b = fbm(q + L * .38), d = y0 - p.y + (a - .5) * .62 / e * 1.5, al = smoothstep(0., .13 / e * 1.4, d);
  float l = clamp(.5 + (a - b) * 3.2 + (.1 - d * e * .5) * .8, 0., 1.);
  return vec4(mix(sombra, luz, l), al);
}
void main(){
  vec2 p = vec2((v.x - .5) * asp, v.y) ; p = (p - vec2(0., .5)) * zoom + vec2(0., .5);
  float hor = .47 - alto * .13, y = p.y - hor;
  vec3 arriba = tres(vec3(.30, .60, .86), vec3(.22, .17, .47), vec3(.016, .026, .13)), medio = tres(vec3(.72, .87, .92), vec3(.80, .33, .48), vec3(.09, .10, .36)), bajo = tres(vec3(1., .90, .73), vec3(1., .66, .36), vec3(.36, .24, .56));
  vec3 luz = tres(vec3(1., .97, .90), vec3(1., .74, .58), vec3(.53, .60, .95)), sombra = tres(vec3(.60, .74, .87), vec3(.47, .25, .50), vec3(.09, .10, .33)), roca = tres(vec3(.27, .40, .42), vec3(.32, .15, .32), vec3(.05, .06, .21));
  arriba = mix(arriba, vec3(.05, .03, .12), mal * .9); medio = mix(medio, vec3(.15, .09, .27), mal * .9); bajo = mix(bajo, vec3(.35, .16, .42), mal * .85); luz = mix(luz, vec3(.43, .33, .66), mal * .85); sombra = mix(sombra, vec3(.07, .04, .16), mal * .85); roca = mix(roca, vec3(.05, .03, .11), mal * .8);
  float an = min(asp, 1.35);
  vec2 sol = vec2(.33 * an, hor + .33 - hora * .50), luna = vec2(-.30 * an, hor + .02 + (hora - .5) * .62);
  float ds = length(p - sol), dl = length(p - luna), noche = smoothstep(.45, .95, hora), dia = 1. - smoothstep(.35, .72, hora);
  vec3 c = mix(bajo, medio, smoothstep(-.02, .24, y)); c = mix(c, arriba, smoothstep(.18, .62, y));
  // Estrellas y Vía Láctea
  if (noche > .01) {
    vec2 e = vec2(p.x + giro * .1, p.y); float via = fbm(e * 5. + 3.) * exp(-pow((e.y - .62 - .42 * p.x) * 5., 2.)); c += noche * (1. - mal) * via * mix(vec3(.30, .26, .62), vec3(.72, .42, .62), fbm(e * 9.)) * .95;
    for (float k = 0.; k < 2.; k++) { vec2 g = e * (46. + k * 38.), i = floor(g); float h = az(i.x * 1.3 + i.y * 57.7 + k * 9.); vec2 f = fract(g) - .5 - (vec2(az(h * 91.), az(h * 57.)) - .5) * .6; if (h > .80) c += noche * (1. - mal) * smoothstep(.13 * (h - .72) * 5., 0., length(f)) * (.55 + .45 * sin(t * (1. + h * 3.) + h * 90.)) * smoothstep(.02, .3, y); }
    float f = fract(t / 7.); vec2 a0 = vec2((az(floor(t / 7.)) - .3) * asp * .8, .97), d = normalize(vec2(-.85, -.34)), w = p - a0 - d * f * 5.; float l = dot(w, -d); c += noche * smoothstep(.0035, 0., abs(dot(w, vec2(-d.y, d.x)))) * step(0., l) * exp(-l * 9.) * step(f, .3) * 1.2; // estrella fugaz
  }
  // Sol y luna
  vec3 cs = mix(vec3(1., .95, .80), vec3(1., .62, .34), smoothstep(.1, .55, hora)); c += cs * (exp(-ds * 5.) * .42 + exp(-ds * 16.) * .5) * (1. - noche) * (1. - mal); c = mix(c, mix(vec3(1.), cs * 1.1, smoothstep(.2, .6, hora) * .7), smoothstep(.078, .074, ds) * (1. - noche) * (1. - mal));
  float lm = smoothstep(.45, .85, hora) * (1. - mal * .8); c += vec3(.50, .56, .95) * (exp(-dl * 5.) * .40 + exp(-dl * 15.) * .35) * lm; float mares = fbm((p - luna) * 17. + 5.); c = mix(c, mix(vec3(.66, .68, .82), vec3(.93, .89, .80), smoothstep(.36, .62, mares)), smoothstep(.133, .129, dl) * lm);
  // Cirros
  vec2 L = normalize(mix(sol, luna, noche) - p + .001); vec2 h = vec2(p.x * 1.5 + giro * .25 + t * .012, p.y * 6.5); h.x += fbm(h * .8) * .9; float ci = smoothstep(.50, .84, fbm(h)) * smoothstep(.05, .3, y); c = mix(c, mix(luz, vec3(1.), .3), ci * (.62 - noche * .34)); c = mix(c, vec3(.16, .11, .27) + fbm(h * 1.6 + t * .1) * .24, mal * smoothstep(.30, .62, fbm(h * .7 + t * .05)) * .85);
  // Tres filas de picos, cada una con sus nubes
  for (float k = 0.; k < 3.; k++) {
    float pan = giro * (.16 + k * .17), e = 3.4 - k * .75, base = hor - .035 - k * .085 - alto * k * .035; vec2 q = vec2(p.x + pan + k * 3.7, p.y - base + .05); vec3 a = picos(q, k + 1., e);
    float cara = .5 + .5 * a.y * sign(mix(sol, luna, noche).x - p.x + .2), veta = r2(vec2(q.x * e * 26., q.y * e * 5.)) * .6 + r2(vec2(q.x * e * 60., q.y * e * 9.)) * .4, verde = smoothstep(.62, .98, a.z + veta * .3);
    vec3 m = roca * (.62 + veta * .5) + verde * tres(vec3(.03, .13, .02), vec3(.02, .02, .0), vec3(0.)); m += luz * pow(cara, 3.) * (.26 + .14 * veta); m = mix(m, mix(bajo, medio, .35), .70 - k * .25); m = mix(m, mix(luz, bajo, .4), smoothstep(.42, -.05, a.z) * .75);
    c = mix(c, m, a.x);
    vec4 n = nubes(vec2(p.x + pan * 1.15, p.y), base + .02 - k * .012, 2.7 - k * .62, .022 + k * .016 + mal * .10, k + 1., luz, mix(sombra, bajo, .35 - k * .12), L); c = mix(c, n.rgb, n.a * (.93 + k * .03));
  }
  vec4 n = nubes(vec2(p.x + giro * .72, p.y), hor - .30, .95, .055 + mal * .12, 6., luz, sombra, L); c = mix(c, n.rgb, n.a);
  // De noche, farolillos que suben a lo lejos
  if (noche > .01) for (float k = 0.; k < 14.; k++) { float h = az(k + 3.), s = fract(az(k * 3.7) + t * (.010 + .012 * h)); vec2 o = vec2(mod(az(k * 1.9) * 2.4 + giro * (.25 + .3 * h) + sin(t * .3 + k) * .02, 2.4) - 1.2, hor - .30 + s * 1.1), d = p - o; d.y *= .8; float r = .0045 + .006 * h, l = length(d); if (l < .09) c += vec3(1., .52, .16) * (smoothstep(r, r * .55, l) * 1.1 + exp(-l * 60.) * .28) * noche * smoothstep(0., .12, s) * smoothstep(1., .7, s) * (.85 + .15 * sin(t * 4. + k * 5.)); }
  // Rayos de sol entre las nubes
  vec2 ps = p - sol; float ang = atan(ps.y, ps.x), rz = r2(vec2(ang * 9. + t * .05, 3.)) * r2(vec2(ang * 23. - t * .08, 9.)); c += cs * smoothstep(.16, .62, rz) * exp(-ds * 2.1) * .42 * (1. - noche) * (1. - mal);
  c += chispa * (.35 + .65 * smoothstep(-.3, .5, y));
  gl_FragColor = vec4(c, 1.);
}`;

export class FondoVivo {
  constructor(m) {
    this.m = m; const d = new Uint8Array(65536); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s & 255; }
    this.ruido = new DataTexture(d, 256, 256, RedFormat); this.ruido.wrapS = this.ruido.wrapT = RepeatWrapping; this.ruido.minFilter = this.ruido.magFilter = LinearFilter; this.ruido.needsUpdate = true;
    this.u = { ruido: { value: this.ruido }, t: { value: 0 }, asp: { value: 1 }, giro: { value: 0 }, alto: { value: 0 }, hora: { value: 0 }, mal: { value: 0 }, zoom: { value: 1 }, chispa: { value: new Vector3() } };
    this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.lienzo = new WebGLRenderTarget(2, 2, { depthBuffer: false }); this.escala = m.movil ? 0.42 : 0.5; this.tam = new Vector2();
    this.cuadro = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, depthTest: false, depthWrite: false })); this.cuadro.frustumCulled = false;
    // En la escena, detrás de todo. El grano rompe las bandas de los degradados
    this.telon = new Mesh(this.cuadro.geometry, new ShaderMaterial({ vertexShader: VERT, fragmentShader: "varying vec2 v; uniform sampler2D f; void main(){ float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(texture2D(f, v).rgb + (g - .5) / 160., 1.); }", uniforms: { f: { value: this.lienzo.texture } }, depthTest: false, depthWrite: false }));
    this.telon.frustumCulled = false; this.telon.renderOrder = -1000; m.mesa.mundo.add(this.telon); this.luz = new Vector3(); this.cA = new Color();
  }
  /** Fogonazo que ilumina las nubes: rayos y fuegos artificiales. */
  fogonazo(color, k = 0.5) { this.cA.set(color); this.luz.x = Math.min(0.8, this.luz.x + this.cA.r * k); this.luz.y = Math.min(0.8, this.luz.y + this.cA.g * k); this.luz.z = Math.min(0.8, this.luz.z + this.cA.b * k); }
  pintar(dt) {
    const m = this.m, r = m.mesa.renderer, u = this.u, c = m.cam; if (!c) return;
    const t = r.getDrawingBufferSize(this.tam), w = Math.max(2, Math.round(t.x * this.escala)), h = Math.max(2, Math.round(t.y * this.escala)); if (this.lienzo.width !== w || this.lienzo.height !== h) this.lienzo.setSize(w, h);
    // El giro se acumula sin saltos: la cámara puede dar varias vueltas
    const fi = c.fi + (m.arrastreFi || 0); if (this.fi == null) this.giro = 0; else { let d = fi - this.fi; d = Math.atan2(Math.sin(d), Math.cos(d)); this.giro += d; } this.fi = fi;
    this.va = (this.va || 0) + 1; this.pasado = (this.pasado || 0) + dt; if (this.va % (this.cada || 1) && this.lienzo.width === this.hecho) return; // en equipos lentos no se repinta en cada fotograma
    dt = this.pasado; this.pasado = 0; this.hecho = this.lienzo.width;
    this.luz.multiplyScalar(Math.exp(-dt * 5)); u.chispa.value.copy(this.luz);
    u.t.value = m.quieto ? 0 : m.t; u.asp.value = w / h; u.giro.value = this.giro; u.alto.value = m.altura || 0; u.hora.value = Math.max(m.hora, m.fiesta || 0); u.mal.value += ((m.tormenta || 0) - u.mal.value) * Math.min(1, dt * 4); u.zoom.value = Math.max(0.86, Math.min(1.12, 0.8 + c.d * 0.014));
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.lienzo); r.render(this.cuadro, this.camara); r.setRenderTarget(null); r.shadowMap.autoUpdate = s;
  }
  soltar() { this.telon.removeFromParent(); this.telon.material.dispose(); this.cuadro.material.dispose(); this.cuadro.geometry.dispose(); this.lienzo.dispose(); this.ruido.dispose(); }
}
