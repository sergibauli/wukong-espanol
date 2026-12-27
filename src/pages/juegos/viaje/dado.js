// v47 · Viaje del Rey Mono · la tirada. Todo va en las coordenadas del grupo del dado (1 = su lado), delante de la cámara:
// sello de los ocho trigramas que gira debajo, columna de energía, el dragón del dueño, que lo guarda en su anillo, y una luz que lo rodea
// (energía que acude, rayos, estallido). `Tirada.poner()` recibe en cada fotograma por dónde va y no guarda estado de tiempo.
import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, Mesh, PlaneGeometry, ShaderMaterial, TextureLoader } from "three";
import { Cine } from "./cine.js";
import { ALTO_DRAGON, crearDragon } from "./dragon.js";

const TAU = Math.PI * 2, azar = (a, b) => a + Math.random() * (b - a);
const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const RUIDO = /* glsl */ `precision highp float; varying vec2 v;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
vec3 fuego(float k){ return mix(mix(vec3(.55, .02, .04), vec3(1., .34, .05), smoothstep(.0, .38, k)), mix(vec3(1., .74, .24), vec3(1., .98, .86), smoothstep(.7, 1., k)), smoothstep(.3, .72, k)); }`;
// Luz ya multiplicada por su cobertura: de día tapa lo justo para que el oro no se pierda contra el cielo claro
export const material = (frag, uniforms) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: `${RUIDO}\n${frag}`, uniforms, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: DoubleSide, fog: false, toneMapped: false });

// El dragón de hielo lo enfría todo: los mismos fuegos, en azul
const HIELO = { value: 0 }, helado = (frag, uniforms) => material(`uniform float hielo;\n${frag.replace(/\}\s*$/, "\n { vec3 z = gl_FragColor.rgb; gl_FragColor.rgb = mix(z, vec3(z.b * .9 + z.r * .06, z.g * .72 + z.r * .28, max(z.r, z.b)), hielo); } }")}`, { ...uniforms, hielo: HIELO });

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
    vec2 rumbo = p / max(r, .001); float roto = (vn(rumbo * 2.6 + 5.) - .5) * .24 + (vn(rumbo * 8. + golpe * 2.) - .5) * .11 + (vn(rumbo * 24.) - .5) * .035, gana = smoothstep(.25, .7, vn(rumbo * 3.4 + golpe * 1.5 + 8.)); // el frente se rompe: ni círculo ni línea entera
    float R = q * .82 * (1. + roto), d = r - R; // onda principal: filo blanco y estela ardiente por dentro
    float filo = (exp(-abs(d) * 13.) * .20) * fin * (.35 + .65 * abierto) * gana, cola = smoothstep(-.34 * q - .02, .0, d) * smoothstep(.05, -.09, d) * (.1 + 1.1 * n * n) * fin * fin * abierto; c += vec3(1., .96, .82) * filo * 1.5 + fuego(.25 + .6 * smoothstep(-.3, 0., d)) * cola * 1.25; /* solo luz: tapando, su borde roto parecía una nube de papel */
    float R2 = (1. - pow(1. - lim1(golpe * 1.25 - .12), 2.4)) * .56 * (1. - roto * 1.4); c += vec3(1., .30, .22) * exp(-abs(r - R2) * 40.) * .6 * fin * (1. - gana * .8) * step(.12, golpe) * 1.4; // segunda onda, roja
    for (float k = 0.; k < 2.; k++) { float N = 30. + k * 26., i = floor((a / 6.2832 + .5) * N), h = az(vec2(i, 11. + k)), f = fract((a / 6.2832 + .5) * N) - .5, L = q * (.35 + .62 * h); c += fuego(.95 - golpe * .6) * smoothstep(.5, .0, abs(f) * (1.2 + r * 3.)) * smoothstep(L, L * .72, r) * smoothstep(L * .25, L * .8, r) * step(.42, h) * pow(fin, 1.6) * 1.15 * abierto; }
    float des = pow(fin, 5.); c += vec3(1., .93, .74) * (exp(-r * 7.) * 1.5 + exp(-abs(p.y) * 46.) * exp(-abs(p.x) * 2.2) * 1.6 + exp(-abs(p.x) * 60.) * exp(-abs(p.y) * 4.) * .8) * des; al += des * exp(-r * 3.) * .8;
    c *= fuerza;
  }
  gl_FragColor = vec4(c * borde, clamp(al * borde, 0., 1.));
}`.replace("void main", "float lim1(float x){ return clamp(x, 0., 1.); }\nvoid main");
const SELLO = /* glsl */ `uniform sampler2D mapa, aro; uniform float hayAro, hielo, t, giro, op, abre, onda;
vec2 gira(vec2 p, float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c) * p + .5; }
void main(){
  vec2 p = (v - .5) * 1.14; float r = length(p) * 2.;
  vec2 g1 = gira(p, giro * .35), g2 = gira(p, -giro * .6); vec4 A = texture2D(aro, gira(p / 1.14, giro * .35)) * hayAro; float o = texture2D(mapa, g1).r * (1. - hayAro) * step(r, 1.), i = texture2D(mapa, g2).g, ver = smoothstep(abre, abre - .12, r), a = atan(p.y, p.x), l = max(o, i);
  // piedra tallada: el dibujo está hundido en la losa y tiene oro en el fondo; la luz viene de arriba a la izquierda
  vec2 h = normalize(vec2(-.6, .8)) * .0034; float o2 = texture2D(mapa, gira(p + h, giro * .35)).r, i2 = texture2D(mapa, gira(p + h, -giro * .6)).g, talla = l - max(o2, i2);
  vec2 q = r < .62 ? g2 : g1; float n = vn(q * 9.) * .5 + vn(q * 34.) * .3 + vn(q * 120.) * .2, n2 = vn(q * 34. + h * 34.) * .3 + vn(q * 120. + h * 120.) * .2, grieta = smoothstep(.030, .0, abs(vn(q * 7. + 4.) - .5)) * smoothstep(.45, .7, vn(q * 4. + 9.));
  float junta = smoothstep(.010, .0, abs(r - .615)) + smoothstep(.012, .0, abs(r - .235)), nivel = r < .235 ? .80 : r < .615 ? 1.06 : .92, bisel = smoothstep(.985, 1.02, r) * dot(normalize(p + 1e-4), normalize(vec2(-.5, .86)));
  vec3 piedra = mix(vec3(.105, .098, .112), vec3(.265, .245, .25), n) * nivel * (1. + (n - .5 - (n2 - .25)) * .5) * (1. - .55 * grieta) * (1. - .7 * min(1., junta)) * (1.12 - .35 * r); piedra *= 1. + bisel * .9; piedra += vec3(.9, .82, .7) * max(0., -talla) * .16; piedra *= 1. - max(0., talla) * .45;
  float corre = pow(.5 + .5 * cos(a * 2. + giro * 3. + t * 2.), 6.), w = onda > 0. ? exp(-pow((r - onda) * 9., 2.)) : 0., canto = smoothstep(abre - .10, abre, r) * smoothstep(abre + .02, abre, r) * step(abre, .99);
  vec3 oro = mix(vec3(.62, .36, .10), vec3(1., .80, .42), .35 + .4 * n + corre * .5) * (.72 + corre * .35 + w * 1.6);
  vec3 c = mix(piedra, oro, smoothstep(.25, .8, l) * .92) + vec3(1., .62, .22) * (w * .5 + canto * 1.1 + exp(-r * 4.2) * .16) + vec3(1., .6, .2) * l * w * .8;
  gl_FragColor = vec4(c, 1.) * smoothstep(1.03, 1.015, r);
  vec3 luz = A.rgb * A.a; luz = mix(luz, vec3(luz.b * .7 + luz.r * .22, luz.g * .8 + luz.r * .12, max(luz.r, luz.b)), hielo * smoothstep(.05, .5, abs(luz.r - luz.b)) * .55); { float y = dot(luz, vec3(.4, .45, .15)); luz = pow(luz, mix(vec3(1.05, 1.5, 2.4), vec3(1.5, 1.25, 1.), hielo)); luz *= smoothstep(.10, .46, y) * 1.1; y *= smoothstep(.10, .46, y); luz = mix(luz, vec3(1.25, .62, .18) * y, (1. - hielo) * smoothstep(-.02, .10, luz.b - luz.r)); } float late = .82 + corre * .35 + w * 1.4; // el aro del dueño: oro sobre la piedra y energía que se escapa
  gl_FragColor = vec4(gl_FragColor.rgb * (1. - A.a * .45) + luz * late, max(gl_FragColor.a, A.a * .8)) * ver * op;
}`;
const COLUMNA = /* glsl */ `uniform float t, op; void main(){ float gx = abs(v.x - .5); float n = vn(vec2(gx * 26., v.y * 1.5 - t * 3.4)) * .6 + vn(vec2(gx * 61., v.y * 2.5 - t * 5.)) * .4, h = pow(1. - v.y, 1.6); vec3 c = mix(vec3(1., .42, .10), vec3(1., .92, .62), h) * smoothstep(.38, .9, n + h * .25) * h; gl_FragColor = vec4(c * 1.5, 0.) * op; }`;
// Estela del dado al caer: la llama real del dueño (llama.webp, sobre negro), que corre hacia arriba en dos relevos
const COMETA = /* glsl */ `uniform sampler2D mapa; uniform float t, op; void main(){
  float n = vn(vec2(v.x * 5., v.y * 7. - t * 9.)), n2 = vn(vec2(v.x * 13. + 4., v.y * 17. - t * 15.)); vec2 p = vec2(.5 + (v.x - .5) * mix(.50, 1., smoothstep(.22, .62, v.y)), v.y) + (vec2(n, n2) - .5) * vec2(.10, .02) * smoothstep(.3, .7, v.y); float f = t * 4.5, a = fract(f), b = fract(f + .5);
  vec3 c = mix(texture2D(mapa, p - vec2(0., .20 * (a - .5))).rgb, texture2D(mapa, vec2(1. - p.x, p.y) - vec2(0., .20 * (b - .5))).rgb, abs(a * 2. - 1.)); c = pow(c, vec3(1.15, 1.3, 1.5)) * 1.9 * smoothstep(.185, .265, v.y + (n - .5) * .03 - abs(v.x - .5) * .18) * smoothstep(1.05, .5, v.y + n * .25) * smoothstep(0., .12, min(v.x, 1. - v.x));
  float l = max(c.r, c.b); gl_FragColor = vec4(c, min(1., l * 1.1)) * op; }`;

// La lámina de la cabeza: color, tono (1: rojo) y formarse o deshacerse en polvo de oro según `orden` (0 primero, 1 último)
const LAMINA = /* glsl */ `vec4 lamina(vec4 m, float orden, float forma, float tono, float t, vec2 v){ vec3 c = pow(m.rgb, vec3(1.55)) * 1.18; float verde = smoothstep(.0, .22, (c.g - c.r) / max(c.g, .04));
  c = mix(c, vec3(c.g * 1.25, c.r * .55, c.b * .35), verde * tono); float n = vn(v * vec2(60., 60.)) * .5 + vn(v * vec2(150., 150.) + t) * .5, d = forma * 1.16 - .08 - orden * .55 - n * .45, ver = smoothstep(.0, .035, d), filo = smoothstep(.12, .02, d) * smoothstep(-.03, .02, d) * step(forma, .995);
  c += vec3(1., .80, .38) * pow(.5 + .5 * sin(v.x * 9. - v.y * 5. + t * 4.), 12.) * dot(c, vec3(.3, .6, .1)) * .6; return vec4(c * m.a * ver + vec3(1., .72, .28) * filo * m.a * 1.5, m.a * ver); }`;
const V_CABEZA = /* glsl */ `varying vec2 v; uniform float t, ruge; void main(){ v = uv; vec2 p = position.xy; float mandibula = smoothstep(.44, .22, uv.y) * smoothstep(.36, .52, uv.x), crin = smoothstep(.45, .1, uv.x), bigote = smoothstep(.36, .5, abs(uv.x - .5));
  p.y -= mandibula * ruge * .05 * (1. + .25 * sin(t * 31.)); p.x += mandibula * ruge * .012; p += crin * vec2(sin(t * 5. + uv.y * 11.) * .012, sin(t * 4. + uv.y * 7.) * .008) * (1. + ruge); p.y += bigote * sin(t * 4.5 + uv.x * 9.) * .025; p.y += sin(t * 2.2) * .008; p += vec2(sin(t * 57.), cos(t * 49.)) * .004 * ruge;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.); }`;
const CABEZA = /* glsl */ `uniform sampler2D mapa; uniform float t, forma, ruge, tono; ${LAMINA} void main(){ vec4 c = lamina(texture2D(mapa, v), 1. - distance(v, vec2(.5, .3)) * .9, forma, tono, t, v);
  float ojo = exp(-pow(distance(v, vec2(.485, .552)) / .05, 2.)) + exp(-pow(distance(v, vec2(.673, .55)) / .04, 2.)), boca = exp(-pow(distance(v * vec2(1., .8), vec2(.6, .264)) / .10, 2.)); c.rgb += (vec3(1., .78, .25) * ojo * (.3 + ruge) + vec3(1., .42, .10) * boca * ruge * (.55 + .25 * sin(t * 23.))) * c.a; gl_FragColor = c; }`;
// Corona: la misma llama real, repetida alrededor del dado. Con `abre` bajo lo envuelve; al golpear el suelo se abre y revienta
const CORONA = /* glsl */ `uniform sampler2D mapa; uniform float t, op, abre;
vec3 capa(vec2 p, float N, float g, float vel){ float a = atan(p.x, p.y) / 6.2832 * N + g, r = length(p), i = floor(a), x = fract(a), h = az(vec2(i, N)); if (h > .5) x = 1. - x; float k = (r - .16 - .10 * abre) / (.24 + .10 * h + .42 * abre * (.7 + .5 * h)); if (k < -.1 || k > 1.2) return vec3(0.);
  float n = vn(p * 9. - vec2(0., t * 6.) + N), f = t * vel + h, q = fract(f), b = fract(f + .5); vec2 u = vec2(.5 + (x - .5) * .92 + (n - .5) * .16, .20 + k * .62); return mix(texture2D(mapa, u - vec2(0., .22 * (q - .5))).rgb, texture2D(mapa, u - vec2(0., .22 * (b - .5))).rgb, abs(q * 2. - 1.)) * smoothstep(-.1, .06, k) * smoothstep(1.15, .35, k + n * .45); }
void main(){ vec2 p = (v - .5) * 2.; p.y -= (.10 + .16 * abre) * length(p); p += (vec2(vn(p * 3. + t * 2.), vn(p * 3. + 9. - t * 2.)) - .5) * .30 * length(p); vec3 c = max(capa(p, 5., .3, 3.6), capa(p * .94, 3., .8, 2.6)); c = max(c, capa(p * 1.2, 7., .1, 4.4)); c = pow(c, vec3(1.15, 1.25, 1.4)) * 1.7;
  gl_FragColor = vec4(c, min(1., max(c.r, c.b))) * op; }`;
// La salpicadura del dado al caer (dado-salpica.webp, del dueño): dos instantes de brasas y dos de hielo, con el hueco del dado; se abre desde el suelo
const SALPICA = /* glsl */ `uniform sampler2D mapa; uniform float q, azul; void main(){ float c = azul * 2.; vec2 p = clamp(v, .004, .996); float n = vn(vec2(v.x * 9., v.y * 9. - q * 3.)); p.x += (n - .5) * .03 * q;
  vec3 a = texture2D(mapa, vec2((p.x + c) * .25, p.y)).rgb, b = texture2D(mapa, vec2((p.x + c + 1.) * .25, p.y)).rgb; float op = smoothstep(0., .06, q) * pow(1. - q, 1.3); a = mix(a, b, smoothstep(.12, .5, q)) * 1.7 * op; gl_FragColor = vec4(a, min(1., max(a.r, a.b)) * .7); }`;
const M = 90;
export class Tirada {
  constructor(m) {
    const g = this.g = new Group(), u = (o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, { value: x }])), pon = (geo, mat, orden) => { const o = new Mesh(geo, mat); o.renderOrder = orden; o.frustumCulled = false; g.add(o); return o; };
    this.mapa = sello(m.movil ? 768 : 1024);
    this.sello = pon(new PlaneGeometry(4.9, 4.9), material(SELLO, { hielo: HIELO, ...u({ aro: null, hayAro: 0, mapa: this.mapa, t: 0, giro: 0, op: 0, abre: 0, onda: 0 }) }), 6); this.sello.rotation.x = -1.14; this.sello.position.y = -0.6;
    const canto = new CylinderGeometry(2.2, 2.06, 0.34, 96, 1, true); canto.rotateX(Math.PI / 2); canto.translate(0, 0, -0.17); // el grosor de la losa
    this.canto = pon(canto, material("uniform float op; void main(){ float n = vn(vec2(v.x * 90., v.y * 5.)) * .6 + vn(vec2(v.x * 300., v.y * 16.)) * .4, f = fract(v.x * 48.), j = smoothstep(.06, .0, min(f, 1. - f)); vec3 c = mix(vec3(.05, .045, .055), vec3(.17, .15, .155), n) * (.45 + .75 * v.y) * (1. - .6 * j) + vec3(.75, .48, .18) * smoothstep(.05, .0, abs(v.y - .80)) * .7; gl_FragColor = vec4(c, 1.) * op; }", u({ op: 0 })), 5.9); this.canto.rotation.x = -1.14; this.canto.position.y = -0.6;
    this.sombra = pon(new PlaneGeometry(1, 1), material("uniform float op; void main(){ float r = length(v - .5) * 2.; gl_FragColor = vec4(0., 0., 0., op * pow(max(0., 1. - r), 1.25)); }", u({ op: 0 })), 6.4); this.sombra.visible = false;
    this.columna = pon(new CylinderGeometry(1.95, 1.7, 2.7, 48, 1, true).rotateY(Math.PI), helado(COLUMNA, u({ t: 0, op: 0 })), 7); this.columna.rotation.x = 0.43; this.columna.position.y = 0.45;
    this.luz = pon(new PlaneGeometry(1, 1), helado(LUZ, u({ t: 0, carga: 0, rayos: 0, golpe: 0, fuerza: 1 })), 7.4);
    this.estallido = pon(new PlaneGeometry(1, 1), helado("uniform sampler2D mapa; uniform float q; void main(){ vec2 p = v - .5; float r = length(p) * 2.; p *= 1. - .10 * vn(v * 7. + q * 2.) * q; vec4 c = texture2D(mapa, p + .5); float op = smoothstep(0., .05, q) * pow(1. - q, 1.6) * smoothstep(q * 1.5 - .75, q * 1.5 - .25, r + .25); gl_FragColor = vec4(c.rgb * c.a * .8, c.a * .4) * op; }", u({ mapa: null, q: 0 })), 7.3); this.estallido.visible = false; // el golpe del dado contra la losa
    const lee = (f, pon) => new TextureLoader().load(`${m.base}juegos/viaje/${f}.webp`, (x) => { x.anisotropy = 4; if (this.suelta) x.dispose(); else { (this.laminas ||= []).push(x); pon(x); } }, undefined, () => {});
    this.dragon = crearDragon({ base: m.base, lee, material }); g.add(this.dragon); this.cine = m.quieto ? null : new Cine(m, material, () => this.dragon.cargar()); if (this.cine) g.add(this.cine.plano);
    this.cometa = m.quieto ? null : pon(new PlaneGeometry(1, 1), helado(COMETA, u({ mapa: null, t: 0, op: 0 })), 8.7); if (this.cometa) lee("llama", (x) => { this.u(this.cometa).mapa.value = this.u(this.corona).mapa.value = x; });
    const mc = material(CABEZA, u({ mapa: null, t: 0, forma: 0, ruge: 0, tono: 0 })); mc.vertexShader = V_CABEZA; this.cabeza = pon(new PlaneGeometry(1, 1, 36, 36), mc, 7.2); lee("dragon-cabeza", (x) => { mc.uniforms.mapa.value = x; });
    this.corona = m.quieto ? null : pon(new PlaneGeometry(1, 1), helado(CORONA, u({ mapa: null, t: 0, op: 0, abre: 0 })), 8.6);
    // Chispas con peso: rayitas orientadas según hacia dónde van
    this.salpica = m.quieto ? null : pon(new PlaneGeometry(1, 1), material(SALPICA, u({ mapa: null, q: 0, azul: 0 })), 7.5); if (this.salpica) { this.salpica.visible = false; lee("dado-estalla", (x) => { this.u(this.estallido).mapa.value = x; }); lee("sello-aro", (x) => { this.u(this.sello).aro.value = x; this.u(this.sello).hayAro.value = 1; }); lee("dado-salpica", (x) => { this.u(this.salpica).mapa.value = x; }); }
    const geo = new BufferGeometry(), idx = [], uv = new Float32Array(M * 8); this.cp = new BufferAttribute(new Float32Array(M * 12), 3); this.cp.setUsage(DynamicDrawUsage); for (let i = 0; i < M; i++) { uv.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); } geo.setAttribute("position", this.cp); geo.setAttribute("uv", new BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.chispas = pon(geo, helado("void main(){ vec2 p = v * 2. - 1.; float a = exp(-p.y * p.y * 5.) * smoothstep(1., .2, abs(p.x)); gl_FragColor = vec4(mix(vec3(1., .40, .08), vec3(1., .95, .75), v.x) * a * 1.5, a * .35); }", {}), 8); this.chispas.visible = false; this.l = Array.from({ length: M }, () => ({}));
    this.quieta();
  }
  u(o) { return o.material.uniforms; }
  /** Si hay dragón que enseñar: el del vídeo o, de reserva, el de malla. */
  get hay() { return !!this.cine?.ok || !!this.u(this.dragon).mapa.value; }
  /** 1: el dragón rojo de quien reta; −1: el azul del rival; 0: el suyo, de jade. */
  colorear(k) { this.u(this.dragon).tono.value = Math.max(0, k); this.cine?.de(k < 0 ? 1 : 0); HIELO.value = k < 0 ? 1 : 0; }
  /** Sin tirada en marcha: solo queda el sello. */
  quieta() { this.columna.visible = this.luz.visible = false; this.dragon.visible = this.cabeza.visible = false; this.cine?.parar(); this.quemar(0); this.salpicar(0); this.u(this.sello).onda.value = 0; }
  /** El golpe contra el suelo: brasas o hielo que saltan. `q` 0–1. */
  salpicar(q, k = 1) { const o = this.salpica; if (!o) return; const b = this.estallido; b.visible = !this.sinSello && q > 0 && q < 1 && !!this.u(b).mapa.value; if (b.visible) { this.u(b).q.value = q; b.scale.setScalar(k * (1.6 + 4.6 * (1 - (1 - q) ** 3))); b.scale.y *= 0.8; b.position.set(0, -0.35, -0.2); } o.visible = q > 0 && q < 1 && !!this.u(o).mapa.value; if (!o.visible) return; const w = 2.3 * k * (0.95 + 1.15 * (1 - (1 - q) ** 2.6)), h = w * 1.4; this.u(o).q.value = q; this.u(o).azul.value = HIELO.value; o.scale.set(w, h, 1); o.position.set(0, -0.55 + h * 0.214, -0.15); }
  sellar(op, abre, giro, t, onda = 0) { const s = this.u(this.sello); this.sello.visible = op > 0.01 && !this.sinSello; s.op.value = op; s.abre.value = abre; this.canto.visible = this.sello.visible && abre > 0.9; this.u(this.canto).op.value = op * Math.min(1, Math.max(0, (abre - 0.9) / 0.15)); s.giro.value = giro; s.t.value = t; s.onda.value = onda; }
  /** La sombra del dado sobre el sello: cuanto más cerca del suelo, más prieta y más oscura. */
  sombrear(x, y, e, op) { const o = this.sombra, h = Math.max(0, y); o.visible = op > 0.01; o.position.set(x, -0.5 * e - 0.06, -0.12); o.scale.set(e * (2.0 + h * 0.5), e * (0.62 + h * 0.16), 1); this.u(o).op.value = Math.min(1, op * 1.08) / (1 + h * 1.6); }
  energia(op, t) { this.columna.visible = op > 0.06 && !this.sinSello; const s = this.u(this.columna); s.op.value = op * 0.6; s.t.value = t; }
  brillar(t, x, y, tam, { carga = 0, rayos = 0, golpe = 0, fuerza = 1 }) { const o = this.luz, s = this.u(o); o.visible = carga > 0.01 || rayos > 0.01 || (golpe > 0 && golpe < 1); o.position.set(x, y, -0.2); o.scale.setScalar(tam); s.t.value = t; s.carga.value = carga; s.rayos.value = rayos; s.golpe.value = golpe; s.fuerza.value = fuerza; }
  /** El dragón que guarda el dado. `nido`: { x, y, ancho }, con el centro de su anillo en (x, y). `forma` 0–1: cuánto se ha formado. */
  invocar(nido, forma, ruge, t, brio = 0, despierta = 1, mirada = 0, tic = 0) {
    const o = this.dragon, s = this.u(o); o.visible = !!s.mapa.value && forma > 0.005; if (!o.visible) return; const w = nido.ancho * (1 + ruge * 0.05);
    o.scale.set(w, w, 1); o.position.set(nido.x - 0.005 * w, nido.y + 0.059 * ALTO_DRAGON * w, -0.6); Object.assign(s.t, { value: t }); s.forma.value = forma; s.ruge.value = ruge; s.brio.value = brio; s.despierta.value = despierta; s.mirada.value = mirada; s.tic.value = tic; o.actuar(t);
  }
  /** Fuego: el dado en (x, y) con tamaño `e`. `sale` y `corta` 0–1: por dónde van la punta y la cola del chorro; `arde` 0–1: llamas del dado; `estela` 0–1: cae como un cometa; `golpe` 0–1: revienta contra el suelo. */
  quemar(t, x = 0, y = 0, e = 1, sale = 0, corta = 0, arde = 0, estela = 0, golpe = 0) {
    const D = this.u(this.dragon), pinta = D.llama.value ? 1 : 0; D.lumbre.value = pinta * sale * (1 - corta * 0.35) * Math.min(1, arde * 4) * (1 - estela); D.sale.value = pinta * sale; D.corta.value = corta; if (!this.cometa) return;
    const poner = (o, op) => { const s = this.u(o); o.visible = !!s.mapa.value && op > 0.01; s.t.value = t; s.op.value = op; return o.visible; }, w = e * 4.6, h = w * 2 * (1 - golpe * 0.5);
    if (poner(this.cometa, estela * Math.min(1, arde * 1.5) * (1 - golpe) ** 2)) { this.cometa.scale.set(w, h, 1); this.cometa.position.set(x, y + h * 0.235, -0.2); }
    if (poner(this.corona, Math.min(1, arde * 1.4))) { const L = e * (3.7 + golpe * 3.2); this.u(this.corona).abre.value = golpe; this.corona.scale.set(L, L * (1 - golpe * 0.14), 1); this.corona.position.set(x, y, -0.25); }
  }
  /** Con un seis asoma la cabeza del dragón y ruge. `d`: { x, y, lado } en lados del dado. */
  asomar(d, forma, ruge, t, tono) { const o = this.cabeza, s = this.u(o); o.visible = !!s.mapa.value && forma > 0.005; if (!o.visible) return; const w = d.lado * (0.86 + 0.14 * forma + ruge * 0.06); o.scale.set(w, w, 1); o.position.set(d.x, d.y - (1 - forma) * d.lado * 0.12, -0.6); s.t.value = t; s.forma.value = forma; s.ruge.value = ruge; s.tono.value = tono; }
  /** Reparte las chispas de un golpe en (x, y). `dura`: cuánto viven; con menos de 1 se apagan antes de caer como lluvia. */
  soltarChispas(x, y, k, dura = 1) { this.corta = dura < 1 ? 0.3 : 9; this.l.forEach((c, i) => { const a = azar(0, TAU), f = (1.2 + 7.5 * Math.random() ** 2) * k; Object.assign(c, { x, y, vx: Math.cos(a) * f, vy: Math.abs(Math.sin(a)) * f * 1.05 + 1, e: azar(0.014, 0.05), vida: i % 9 < 4 ? azar(0.35, 1.15) * dura : 0.001 }); }); this.hace = 0; this.chispas.visible = true; }
  /** Las chispas vuelan por su cuenta: dt en segundos. Devuelve si quedan. */
  volar(dt) {
    if (!this.chispas.visible) return false; const T = (this.hace += dt), a = this.cp; let quedan = false;
    this.l.forEach((c, i) => { const v = T / c.vida, fr = (1 - Math.exp(-2.2 * T)) / 2.2, x = c.x + c.vx * fr, y = c.y + c.vy * fr - 4.6 * T * T, dx = c.vx * Math.exp(-2.2 * T), dy = c.vy * Math.exp(-2.2 * T) - 9.2 * T, q = Math.hypot(dx, dy) || 1, L = v < 1 && y > (this.piso ?? -99) ? Math.min(this.corta, 0.05 + q * 0.055) * (1 - v * 0.6) : 0, w = v < 1 && y > (this.piso ?? -99) ? c.e * (1 - v * v) : 0, ux = dx / q, uy = dy / q; if (v < 1) quedan = true; for (let k = 0; k < 4; k++) { const s = k & 1 ? 1 : -1, r = k & 2 ? 1 : -1; a.setXYZ(i * 4 + k, x + ux * L * s - uy * w * r, y + uy * L * s + ux * w * r, 0.4); } });
    a.needsUpdate = true; this.chispas.visible = quedan; return quedan;
  }
  soltar() { this.suelta = true; this.cine?.soltar(); this.mapa.dispose(); for (const x of this.laminas || []) x.dispose(); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

