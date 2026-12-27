// v78 · Viaje del Rey Mono · el sitio donde cae el dado del duelo. Va dentro del grupo del dado (1 = su lado), así que está siempre donde cae él:
// el suelo que se agrieta (brasa o hielo) con la sombra del dado, el anillo de su elemento que le da vueltas mientras gira en el aire y los trozos que saltan al chocar.
// Capas de la cámara (montana.js, pintarEncima): 1, lo que queda detrás del dado; 2, el dado; 3, lo que le pasa por delante.
import { Color, DodecahedronGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from "three";

const RUIDO = /* glsl */ `precision highp float; varying vec2 v; uniform float t, frio;
vec2 az2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i).x, az2(i + vec2(1., 0.)).x, f.x), mix(az2(i + vec2(0., 1.)).x, az2(i + 1.).x, f.x), f.y); }`;
/** El suelo: `nace` 0–1, hasta dónde ha llegado la grieta; `calor`, lo encendida que está; `ola` 0–1, la onda del golpe; `sombra` y `alto`, la del dado, que se cierra al bajar. */
const SUELO = /* glsl */ `${RUIDO} uniform float nace, calor, ola, sombra, alto, op;
float grieta(vec2 p, out float celda){ vec2 n = floor(p), f = fract(p); float a = 9., b = 9.; celda = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(float(i), float(j)), h = az2(n + g), d = g + .15 + .7 * h - f; float q = dot(d, d); if (q < a) { b = a; a = q; celda = h.x; } else if (q < b) b = q; } return sqrt(b) - sqrt(a); }
void main(){
  vec2 p = (v * 2. - 1.) * 2.; float r = length(p); vec2 dir = p / max(r, .001); float an = atan(p.y, p.x) / 6.28318;
  float pico = abs(fract(an * 13.) - .5) * 2., orilla = mix(.80 + .30 * vn(dir * 2.6 + 4.) + .10 * vn(dir * 9.), .66 + .52 * pico * (.4 + vn(dir * 3.7 + 9.)), frio) * (.25 + .75 * nace);
  float celda, g = grieta(p * vec2(2.5, 2.5) + (vn(p * 5.) - .5) * .5, celda), hay = smoothstep(orilla, orilla - mix(.16, .10, frio), r) * step(.01, nace), llega = smoothstep(nace * 1.25 + .05, nace * 1.25 - .25, r);
  float raja = smoothstep(.13, .015, g) * llega, halo = smoothstep(.42, .0, g) * llega, late = .8 + .2 * sin(t * 3.1 + celda * 20.), cerca = smoothstep(1.15, .1, r);
  vec3 roca = vec3(.085, .030, .022) * (.7 + .9 * vn(p * 9.)) + vec3(.05, .012, .0) * celda, hielo = mix(vec3(.05, .20, .46), vec3(.34, .66, .92), celda * .55 + .30 * vn(p * 7.));
  vec3 lava = mix(vec3(1., .20, .02), vec3(1., .86, .42), raja * (.35 + .65 * cerca) * min(calor, 1.)), escarcha = mix(vec3(.35, .74, 1.), vec3(1.), raja);
  vec3 c = mix(roca + lava * (raja * 1.25 + halo * .34) * calor * late, hielo * (.62 + .38 * calor) + escarcha * (raja * .85 + halo * .16) * (.45 + .55 * calor), frio);
  c += mix(vec3(1., .42, .08), vec3(.62, .88, 1.), frio) * smoothstep(.13, .0, abs(r - orilla + .05)) * (.30 + .7 * calor) * mix(.7, .9, frio); // el filo
  float a = hay * mix(.94, .90, frio); c *= a;
  float s = sombra * smoothstep(1. + alto * .35, .22, length(p * vec2(1.22, 1.5) + vec2(0., .06))) / (1. + alto * .8); c *= 1. - s * .92; a = max(a, s * .8); // la sombra del dado
  if (ola > 0. && ola < 1.) { float R = .45 + 1.5 * (1. - pow(1. - ola, 2.4)), k = (r - R) / (.05 + .13 * ola), o = (exp(-k * k) + smoothstep(-3.5, 0., k) * step(k, 0.) * .28) * (1. - ola) * smoothstep(2., 1.7, r) * (.6 + .6 * vn(dir * 6. + t)); c += mix(vec3(1., .62, .22), vec3(.66, .90, 1.), frio) * o * 1.3; a = max(a, o * .6); }
  gl_FragColor = vec4(c, a) * op; }`;
/** El anillo: tres lenguas que dan vueltas al dado, inclinadas; una mitad pasa por detrás y la otra por delante. La de atrás oscurece un poco el fondo, para que el dado se recorte. */
const ANILLO = /* glsl */ `${RUIDO} uniform float op, delante, fondo;
void main(){
  vec2 p = v * 2. - 1.; float lejos = length(p); p = mat2(.978, .208, -.208, .978) * p; vec2 q = p / vec2(1., .34); float r = length(q), an = atan(q.y, q.x) / 6.28318; vec2 dir = q / max(r, .001);
  float f = fract(an * 3. + t * 1.9), cola = pow(f, 1.7) * smoothstep(1., .965, f), giro = t * 7.5, r0 = .74 + .07 * (vn(dir * 3. + giro * .3) - .5) - .05 * f;
  float hebra = mix(.35 + .9 * vn(vec2(f * 7. - t * 2., r * 16.)), .30 + 1.1 * step(.45, vn(vec2(f * 22., r * 30. + floor(t * 9.)))), frio), w = .035 + .13 * (1. - f) * f * 2.4, d = (r - r0) / w, haz = exp(-d * d) * cola * hebra, nucleo = exp(-d * d * 9.) * pow(f, 5.) * smoothstep(1., .97, f);
  float mitad = smoothstep(-.05, .05, delante > .5 ? -p.y : p.y); haz *= mitad; nucleo *= mitad;
  vec3 c = mix(mix(vec3(1., .22, .02), vec3(1., .74, .24), haz), mix(vec3(.12, .48, 1.), vec3(.74, .94, 1.), haz), frio) * haz * 1.35 + vec3(1., .97, .92) * nucleo * 1.1;
  vec2 g = vec2(an * 40. + t * 14., r * 9.), n = floor(g); vec2 h = az2(n); c += mix(vec3(1., .66, .22), vec3(.8, .95, 1.), frio) * smoothstep(.16, .0, length((fract(g) - .2 - .6 * h) * vec2(.5, 1.))) * step(.86, h.x) * smoothstep(.34, .0, abs(r - .78)) * mitad * 1.2; // chispas sueltas
  float a = max(max(c.r, c.g), c.b) * .55, osc = delante > .5 ? 0. : fondo * mix(.78, .55, frio) * smoothstep(.92, .38, lejos); gl_FragColor = vec4(c * op, max(a * op, osc)); }`;
const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const N = 26, m4 = new Matrix4(), qa = new Quaternion(), pa = new Vector3(), ea = new Vector3(), aleat = (a, b) => a + Math.random() * (b - a);

export class Ruedo {
  constructor() {
    const V = (value) => ({ value }); this.t = V(0); this.g = new Group(); this.g.visible = false;
    const pon = (geo, frag, u, orden, capa) => { const o = new Mesh(geo, new ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: { t: this.t, frio: V(0), op: V(1), ...u }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.renderOrder = orden; o.userData.capa = capa; this.g.add(o); return o; }, q = new PlaneGeometry(1, 1);
    this.suelo = pon(q, SUELO, { nace: V(0), calor: V(0), ola: V(0), sombra: V(0), alto: V(0) }, 8.5, 1);
    this.atras = pon(q, ANILLO, { delante: V(0), fondo: V(0) }, 8.6, 1); this.ante = pon(q, ANILLO, { delante: V(1), fondo: V(0) }, 9.5, 3);
    this.trozos = new InstancedMesh(new DodecahedronGeometry(1), new MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, flatShading: true, fog: false, transparent: true }), N); this.trozos.frustumCulled = false; this.trozos.renderOrder = 9.6; this.trozos.userData.capa = 3; this.trozos.visible = false; this.g.add(this.trozos); this.l = []; this.colores = [new Color("#3b1a12"), new Color("#ff4a0a"), new Color("#bfe6ff"), new Color("#1d6fe0")];
  }
  /** Empieza la tirada de `k`; `piso`: altura del suelo, en lados del dado; `F`: lo que mide el dado ya posado. */
  empezar(k, piso, F) {
    this.g.visible = true; this.k = k; this.piso = piso; this.F = F; this.l = []; this.trozos.visible = false; for (const o of [this.suelo, this.atras, this.ante]) o.material.uniforms.frio.value = k;
    this.suelo.scale.set(F * 3.5, F * 1.12, 1); this.suelo.position.set(0, piso + F * 0.05, 0); const m = this.trozos.material; m.color.copy(this.colores[k * 2]); m.emissive.copy(this.colores[k * 2 + 1]); m.emissiveIntensity = k ? 0.22 : 0.3; this.poner({}); this.anillo(0, 0, 0, 1);
  }
  poner({ nace = 0, calor = 0, ola = 0, sombra = 0, alto = 0 }) { const u = this.suelo.material.uniforms; u.nace.value = nace; u.calor.value = calor; u.ola.value = ola; u.sombra.value = sombra; u.alto.value = alto; this.suelo.visible = nace > 0 || sombra > 0.01; }
  /** `op`: lo encendido que está; `e`: tamaño del dado al que rodea. */
  anillo(op, x, y, e, fondo = op) { for (const o of [this.atras, this.ante]) { o.visible = op > 0.01 || (o === this.atras && fondo > 0.01); o.position.set(x, y, 0); o.scale.setScalar(e * 2.75); o.material.uniforms.op.value = op; o.material.uniforms.fondo.value = fondo; } }
  /** Saltan los trozos del suelo, con su peso: salen, caen, rebotan una vez y se deshacen. */
  romper(f = 1) {
    const F = this.F; this.l = Array.from({ length: N }, (_, i) => { const a = aleat(0.12, Math.PI - 0.12), v = aleat(2.2, 6.4) * f * F * 0.8; return { p: [Math.cos(a) * F * 0.45, this.piso + 0.05, aleat(0.1, 0.5)], v: [Math.cos(a) * v * 0.95, Math.sin(a) * v * 0.9 + 0.8, aleat(-0.4, 0.8)], e: (i < 6 ? aleat(0.075, 0.115) : aleat(0.025, 0.06)) * F * 0.8, eje: new Vector3(aleat(-1, 1), aleat(-1, 1), aleat(-1, 1)).normalize(), w: aleat(6, 18), vida: aleat(0.55, 1.05), largo: this.k ? aleat(1.2, 2.1) : aleat(0.8, 1.2), bota: false }; }); this.hace = 0; this.trozos.visible = true;
  }
  /** Cada fotograma. Devuelve si queda algo volando. */
  mover(t, dt) {
    this.t.value = t % 600; if (!this.trozos.visible) return false; this.hace += dt; let queda = false;
    this.l.forEach((c, i) => { c.v[1] -= 13 * dt; for (let j = 0; j < 3; j++) c.p[j] += c.v[j] * dt; if (!c.bota && c.v[1] < 0 && c.p[1] < this.piso && Math.abs(c.p[0]) < this.F * 1.35) { c.bota = true; c.p[1] = this.piso; c.v[1] *= -0.34; c.v[0] *= 0.55; } const k = Math.max(0, 1 - this.hace / c.vida), e = c.e * Math.min(1, k * 2.4); if (k > 0) queda = true; m4.compose(pa.set(...c.p), qa.setFromAxisAngle(c.eje, c.w * this.hace), ea.set(e * 0.8, e * c.largo, e * 0.6)); this.trozos.setMatrixAt(i, m4); });
    this.trozos.instanceMatrix.needsUpdate = true; this.trozos.visible = queda; return queda;
  }
  parar() { this.g.visible = false; this.l = []; this.trozos.visible = false; }
  /** El suelo que se queda debajo del dado ya fijado: el mismo, con su propio material. */
  copia() { const o = this.suelo.clone(); o.material = o.material.clone(); o.material.uniforms.t = this.t; o.userData = { capa: 1, propio: true, ruedo: true }; o.visible = true; return o; }
  soltar() { for (const o of this.g.children) { o.geometry.dispose(); o.material.dispose(); } this.trozos.dispose(); }
}
/** Lo que le cuelga al dado por debajo de su centro con esa postura (1 = su lado): así siempre toca el suelo con la punta que toca y nunca se hunde. `R`: el redondeo de sus esquinas. */
export function cuelga(q, R = 0.13) { const { x, y, z, w } = q; return (0.5 - R) * (Math.abs(2 * (x * y + w * z)) + Math.abs(1 - 2 * (x * x + z * z)) + Math.abs(2 * (y * z - w * x))) + R; }
