// v47 · Viaje del Rey Mono · la tirada. Todo va en las coordenadas del grupo del dado (1 = su lado), delante de la cámara:
// sello de los ocho trigramas que gira debajo, columna de energía, dos dragones de fuego que persiguen al dado y una luz que lo rodea
// (energía que acude, rayos, estallido). `Tirada.poner()` recibe en cada fotograma por dónde va y no guarda estado de tiempo.
import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, Mesh, PlaneGeometry, ShaderMaterial } from "three";

const TAU = Math.PI * 2, azar = (a, b) => a + Math.random() * (b - a);
const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const RUIDO = /* glsl */ `precision highp float; varying vec2 v;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
vec3 fuego(float k){ return mix(mix(vec3(.55, .02, .04), vec3(1., .34, .05), smoothstep(.0, .38, k)), mix(vec3(1., .74, .24), vec3(1., .98, .86), smoothstep(.7, 1., k)), smoothstep(.3, .72, k)); }`;
// Luz ya multiplicada por su cobertura: de día tapa lo justo para que el oro no se pierda contra el cielo claro
const material = (frag, uniforms) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: `${RUIDO}\n${frag}`, uniforms, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: DoubleSide, fog: false, toneMapped: false });

/** Sello: en rojo, el aro de los ocho trigramas; en verde, la flor del centro. Cada uno gira por su lado. */
function sello(n) {
  const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"), u = n / 1024; x.translate(n / 2, n / 2); x.scale(u, u); x.globalCompositeOperation = "lighter";
  const aro = (r, g) => { x.lineWidth = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); };
  x.strokeStyle = x.fillStyle = "#f00"; aro(490, 7); aro(470, 2.5); aro(338, 5); aro(322, 2);
  [7, 3, 5, 1, 0, 4, 2, 6].forEach((b, i) => { x.save(); x.rotate((i / 8) * TAU); for (let k = 0; k < 3; k++) { const y = -372 - k * 32; if (b & (1 << k)) x.fillRect(-62, y - 9, 124, 18); else { x.fillRect(-62, y - 9, 52, 18); x.fillRect(10, y - 9, 52, 18); } } x.rotate(TAU / 16); x.beginPath(); x.moveTo(0, -446); x.lineTo(15, -404); x.lineTo(0, -362); x.lineTo(-15, -404); x.fill(); x.restore(); });
  x.strokeStyle = x.fillStyle = "#0f0"; aro(296, 3); aro(120, 4);
  for (let i = 0; i < 12; i++) { x.save(); x.rotate((i / 12) * TAU); x.lineWidth = 4; x.beginPath(); x.moveTo(0, -120); x.bezierCurveTo(-74, -190, -46, -262, 0, -290); x.bezierCurveTo(46, -262, 74, -190, 0, -120); x.stroke(); x.globalAlpha = 0.35; x.beginPath(); x.moveTo(0, -150); x.bezierCurveTo(-38, -196, -24, -240, 0, -258); x.bezierCurveTo(24, -240, 38, -196, 0, -150); x.fill(); x.restore(); }
  const t = new CanvasTexture(c); t.anisotropy = 8; return t;
}

const LUZ = /* glsl */ `uniform float t, carga, rayos, golpe, fuerza;
void main(){
  vec2 p = (v - .5) * 2.; float r = length(p), a = atan(p.y, p.x), borde = smoothstep(1., .72, r); vec2 u = p / max(r, .001); vec3 c = vec3(0.); float al = 0.;
  if (carga > 0.) { // hilos de energía que corren hacia el dado
    for (float k = 0.; k < 2.; k++) { float n = 34. + k * 22., i = floor((a / 6.2832 + .5) * n + k * 3.), h = az(vec2(i, k + 3.)), f = fract((a / 6.2832 + .5) * n + k * 3.) - .5, s = fract(t * (1.5 + h * 1.3) + h * 7.), R = (1. - s) * .82 + .06, d = r - R; float w = smoothstep(.5, .0, abs(f) * (1.6 + h)) * smoothstep(.0, .015, d) * smoothstep(.20 * (1. - s) + .05, .0, d) * step(.35, h); c += fuego(.45 + s * .5) * w * carga * (.4 + s); }
    c += vec3(1., .72, .30) * exp(-r * 9.) * carga * .9;
  }
  if (rayos > 0.) { // haces que se escapan del dado mientras flota
    float g = vn(u * 2.4 + vec2(t * .7, 9.)) * .6 + vn(u * 6. + vec2(3., t * 1.1)) * .4; g = pow(smoothstep(.34, .92, g), 1.4);
    c += mix(vec3(1., .46, .12), vec3(1., .90, .60), exp(-r * 4.)) * (g * exp(-r * 2.5) * 1.7 + exp(-r * 6.5) * .9) * rayos; al += exp(-r * 4.) * .3 * rayos;
  }
  if (golpe > 0. && golpe < 1.) {
    float q = 1. - pow(1. - golpe, 3.2), fin = 1. - golpe, n = vn(u * 4. + golpe * 3.) * .6 + vn(u * 11. + golpe * 5. + 3.) * .4, abierto = smoothstep(.0, .28, golpe);
    float R = q * .86 * (.93 + n * .12), d = r - R; // onda principal: filo blanco y estela ardiente por dentro
    float filo = smoothstep(.022, .0, abs(d)) * fin * (.35 + .65 * abierto), cola = smoothstep(-.34 * q - .02, .0, d) * step(d, 0.) * (.1 + 1.1 * n * n) * fin * fin * abierto; c += vec3(1., .96, .82) * filo * 1.5 + fuego(.25 + .6 * smoothstep(-.3, 0., d)) * cola * 1.25; al += (filo + cola) * .55;
    float R2 = (1. - pow(1. - lim1(golpe * 1.25 - .12), 2.4)) * .56; c += vec3(1., .30, .22) * smoothstep(.016, .0, abs(r - R2)) * fin * step(.12, golpe) * 1.4; // segunda onda, roja
    for (float k = 0.; k < 2.; k++) { float N = 30. + k * 26., i = floor((a / 6.2832 + .5) * N), h = az(vec2(i, 11. + k)), f = fract((a / 6.2832 + .5) * N) - .5, L = q * (.35 + .62 * h); c += fuego(.95 - golpe * .6) * smoothstep(.5, .0, abs(f) * (1.2 + r * 3.)) * smoothstep(L, L * .72, r) * smoothstep(L * .25, L * .8, r) * step(.42, h) * pow(fin, 1.6) * 1.15 * abierto; }
    float des = pow(fin, 5.); c += vec3(1., .93, .74) * (exp(-r * 7.) * 1.5 + exp(-abs(p.y) * 46.) * exp(-abs(p.x) * 2.2) * 1.6 + exp(-abs(p.x) * 60.) * exp(-abs(p.y) * 4.) * .8) * des; al += des * exp(-r * 3.) * .8;
    c *= fuerza;
  }
  gl_FragColor = vec4(c * borde, clamp(al * borde, 0., 1.));
}`.replace("void main", "float lim1(float x){ return clamp(x, 0., 1.); }\nvoid main");
const SELLO = /* glsl */ `uniform sampler2D mapa; uniform float t, giro, op, abre, onda;
vec2 gira(vec2 p, float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c) * p + .5; }
void main(){
  vec2 p = v - .5; float r = length(p) * 2.; if (r > 1.) discard;
  float o = texture2D(mapa, gira(p, giro)).r, i = texture2D(mapa, gira(p, -giro * 1.7)).g, ver = smoothstep(abre, abre - .12, r), a = atan(p.y, p.x), l = max(o, i);
  float corre = pow(.5 + .5 * cos(a * 2. + giro * 3. + t * 2.), 6.), w = onda > 0. ? exp(-pow((r - onda) * 9., 2.)) : 0., canto = smoothstep(abre - .10, abre, r) * smoothstep(abre + .02, abre, r) * step(abre, .99);
  vec3 c = mix(vec3(1., .66, .20), vec3(1., .94, .72), corre * .8 + w) * l * (.85 + corre * .5 + w * 2.) + vec3(1., .62, .22) * (w * .55 + canto * 1.2 + exp(-r * 3.4) * .34);
  gl_FragColor = vec4(c, clamp(l * .75 + .42 * smoothstep(1., .72, r), 0., 1.)) * ver * op;
}`;
const COLUMNA = /* glsl */ `uniform float t, op; void main(){ float n = vn(vec2(v.x * 26., v.y * 1.5 - t * 3.4)) * .6 + vn(vec2(v.x * 61., v.y * 2.5 - t * 5.)) * .4, h = pow(1. - v.y, 1.6); vec3 c = mix(vec3(1., .42, .10), vec3(1., .92, .62), h) * smoothstep(.38, .9, n + h * .25) * h; gl_FragColor = vec4(c * 1.5, 0.) * op; }`;
const DRAGON = /* glsl */ `uniform float t, op, tono; void main(){
  float k = v.x, y = abs(v.y * 2. - 1.), n = vn(vec2(k * 7. - t * 6., v.y * 3. + tono * 9.)) * .6 + vn(vec2(k * 19. - t * 11., v.y * 7.)) * .4, borde = 1. - k * .55 - n * .5, a = smoothstep(borde, borde - .45, y) * smoothstep(1., .55, k) * smoothstep(0., .03, k);
  float esc = .75 + .25 * smoothstep(.2, .5, abs(fract(k * 26. + y * .9) - .5)); float cal = clamp((1. - k) * .5 + (1. - y) * .42 - .16 + n * .3, 0., 1.);
  vec3 c = mix(fuego(cal), mix(vec3(.02, .42, .32), vec3(.80, 1., .82), smoothstep(.2, 1., cal)), tono) * esc; gl_FragColor = vec4(c * a * 1.15, a * .5) * op; }`;

const N = 34, M = 90;
export class Tirada {
  constructor(m) {
    const g = this.g = new Group(), u = (o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, { value: x }])), pon = (geo, mat, orden) => { const o = new Mesh(geo, mat); o.renderOrder = orden; o.frustumCulled = false; g.add(o); return o; };
    this.mapa = sello(m.movil ? 768 : 1024);
    this.sello = pon(new PlaneGeometry(4.3, 4.3), material(SELLO, u({ mapa: this.mapa, t: 0, giro: 0, op: 0, abre: 0, onda: 0 })), 6); this.sello.rotation.x = -1.14; this.sello.position.y = -0.74;
    this.columna = pon(new CylinderGeometry(1.95, 1.7, 2.7, 48, 1, true), material(COLUMNA, u({ t: 0, op: 0 })), 7); this.columna.rotation.x = 0.43; this.columna.position.y = 0.45;
    this.luz = pon(new PlaneGeometry(1, 1), material(LUZ, u({ t: 0, carga: 0, rayos: 0, golpe: 0, fuerza: 1 })), 7);
    this.dragones = [0, 1].map((tono) => { const geo = new BufferGeometry(), p = new BufferAttribute(new Float32Array(N * 6), 3), uv = new Float32Array(N * 4), idx = []; p.setUsage(DynamicDrawUsage); for (let i = 0; i < N; i++) { uv.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } geo.setAttribute("position", p); geo.setAttribute("uv", new BufferAttribute(uv, 2)); geo.setIndex(idx); const mat = material(DRAGON, u({ t: 0, op: 0, tono })); mat.depthTest = true; return pon(geo, mat, 10); }); // se tapan con el dado al pasar por detrás
    // Chispas con peso: rayitas orientadas según hacia dónde van
    const geo = new BufferGeometry(), idx = [], uv = new Float32Array(M * 8); this.cp = new BufferAttribute(new Float32Array(M * 12), 3); this.cp.setUsage(DynamicDrawUsage); for (let i = 0; i < M; i++) { uv.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); } geo.setAttribute("position", this.cp); geo.setAttribute("uv", new BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.chispas = pon(geo, material("void main(){ vec2 p = v * 2. - 1.; float a = exp(-p.y * p.y * 5.) * smoothstep(1., .2, abs(p.x)); gl_FragColor = vec4(mix(vec3(1., .40, .08), vec3(1., .95, .75), v.x) * a * 1.5, a * .35); }", {}), 8); this.chispas.visible = false; this.l = Array.from({ length: M }, () => ({}));
    this.quieta();
  }
  u(o) { return o.material.uniforms; }
  /** Sin tirada en marcha: solo queda el sello. */
  quieta() { this.columna.visible = this.luz.visible = false; for (const d of this.dragones) d.visible = false; this.u(this.sello).onda.value = 0; }
  sellar(op, abre, giro, t, onda = 0) { const s = this.u(this.sello); this.sello.visible = op > 0.01; s.op.value = op; s.abre.value = abre; s.giro.value = giro; s.t.value = t; s.onda.value = onda; }
  energia(op, t) { this.columna.visible = op > 0.01; const s = this.u(this.columna); s.op.value = op; s.t.value = t; }
  brillar(t, x, y, tam, { carga = 0, rayos = 0, golpe = 0, fuerza = 1 }) { const o = this.luz, s = this.u(o); o.visible = carga > 0.01 || rayos > 0.01 || (golpe > 0 && golpe < 1); o.position.set(x, y, -0.2); o.scale.setScalar(tam); s.t.value = t; s.carga.value = carga; s.rayos.value = rayos; s.golpe.value = golpe; s.fuerza.value = fuerza; }
  /** Los dos dragones se enroscan alrededor del dado. `sitio(k)`: por dónde pasó, k = 0 (ahora) … 1 (lo más atrás) → [x, y, tamaño]. */
  perseguir(sitio, op, t) {
    this.dragones.forEach((o, j) => {
      o.visible = op > 0.01; if (!o.visible) return; const p = o.geometry.attributes.position, s = this.u(o), l = []; s.op.value = op; s.t.value = t;
      for (let i = 0; i <= N; i++) { const k = i / N, [x, y, e] = sitio(k), a = t * 9 + j * Math.PI - k * 4.6, R = e * (1.02 + k * 0.45); l.push([x + Math.cos(a) * R, y + e * (0.42 - k * 1.15 + Math.sin(a) * 0.2), Math.sin(a) * R, e]); }
      for (let i = 0; i < N; i++) { const [x, y, z, e] = l[i], dx = x - l[i + 1][0], dy = y - l[i + 1][1], q = Math.hypot(dx, dy) || 1, nx = -dy / q, ny = dx / q, k = i / N, w = e * 0.27 * Math.sqrt(Math.min(1, k * 7 + 0.004)) * (1 - k) ** 0.7; p.setXYZ(i * 2, x + nx * w, y + ny * w, z); p.setXYZ(i * 2 + 1, x - nx * w, y - ny * w, z); }
      p.needsUpdate = true;
    });
  }
  /** Reparte las chispas de un golpe en (x, y). */
  soltarChispas(x, y, k) { for (const c of this.l) { const a = azar(0, TAU), f = azar(2.5, 8.5) * k; Object.assign(c, { x, y, vx: Math.cos(a) * f, vy: Math.abs(Math.sin(a)) * f * 1.05 + 1, e: azar(0.02, 0.055), vida: azar(0.55, 1.15) }); } this.hace = 0; this.chispas.visible = true; }
  /** Las chispas vuelan por su cuenta: dt en segundos. Devuelve si quedan. */
  volar(dt) {
    if (!this.chispas.visible) return false; const T = (this.hace += dt), a = this.cp; let quedan = false;
    this.l.forEach((c, i) => { const v = T / c.vida, fr = (1 - Math.exp(-2.2 * T)) / 2.2, x = c.x + c.vx * fr, y = c.y + c.vy * fr - 4.6 * T * T, dx = c.vx * Math.exp(-2.2 * T), dy = c.vy * Math.exp(-2.2 * T) - 9.2 * T, q = Math.hypot(dx, dy) || 1, L = v < 1 ? (0.05 + q * 0.055) * (1 - v * 0.6) : 0, w = v < 1 ? c.e * (1 - v * v) : 0, ux = dx / q, uy = dy / q; if (v < 1) quedan = true; for (let k = 0; k < 4; k++) { const s = k & 1 ? 1 : -1, r = k & 2 ? 1 : -1; a.setXYZ(i * 4 + k, x + ux * L * s - uy * w * r, y + uy * L * s + ux * w * r, 0.4); } });
    a.needsUpdate = true; this.chispas.visible = quedan; return quedan;
  }
  soltar() { this.mapa.dispose(); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

