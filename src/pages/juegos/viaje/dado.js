// v47 · Viaje del Rey Mono · la tirada. Todo va en las coordenadas del grupo del dado (1 = su lado), delante de la cámara:
// sello de los ocho trigramas que gira debajo, columna de energía, el dragón del dueño, que lo guarda en su anillo, y una luz que lo rodea
// (energía que acude, rayos, estallido). `Tirada.poner()` recibe en cada fotograma por dónde va y no guarda estado de tiempo.
import { BufferAttribute, BufferGeometry, Camera, CanvasTexture, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, HalfFloatType, LinearFilter, LinearMipmapNearestFilter, Mesh, NoBlending, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, Vector2, Vector3, WebGLRenderTarget } from "three";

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
    float R = q * .86, d = r - R; // onda principal: filo blanco y estela ardiente por dentro
    float filo = (smoothstep(.012, .0, abs(d)) + .35 * smoothstep(.006, .0, abs(d + .035))) * fin * (.35 + .65 * abierto), cola = smoothstep(-.34 * q - .02, .0, d) * step(d, 0.) * (.1 + 1.1 * n * n) * fin * fin * abierto; c += vec3(1., .96, .82) * filo * 1.5 + fuego(.25 + .6 * smoothstep(-.3, 0., d)) * cola * 1.25; al += (filo + cola) * .55;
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
// Dragón del dueño (dragon-dado.webp, recortado de su lámina; donde iba el cubo pintado hay luz y ahí flota el dado 3D).
// La malla lo mueve: ondula el cuerpo, la cabeza se balancea y embiste al rugir. Se forma y se deshace como polvo de oro. `tono` 1: rojo, el del rival.
const V_DRAGON = /* glsl */ `varying vec2 v; uniform float t, ruge, vida, tic; void main(){ v = uv; vec2 p = position.xy, q = (uv - .5) * vec2(1., 1.536);
  float centro = smoothstep(.10, .34, distance(q, vec2(.005, -.092))), cab = exp(-pow(distance(q, vec2(-.03, .42)) / .24, 2.)), cola = smoothstep(.45, .0, uv.y);
  p += vec2(sin(uv.y * 9. - t * 2.1) * .016 * (1. + cola), sin(uv.x * 7. + uv.y * 4. - t * 1.7) * .014) * centro * vida;
  p += cab * (vec2(sin(t * 1.5) * .018, sin(t * 2.2) * .012 - ruge * .035) + (q - vec2(-.03, .42)) * ruge * .34);
  p *= 1. + tic * .035; p += cab * tic * vec2(sin(t * 74.) * .016, cos(t * 61.) * .010 + .018) + vec2(sin(uv.y * 24. - t * 40.) * .009 * centro, 0.) * tic; // respingo
  p += vec2(sin(t * 2.6 + uv.x * 3.), cos(t * 2.3)) * (.012 + tic * .03) * smoothstep(.33, .45, abs(q.x)) * smoothstep(.12, .3, q.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.); }`;
const DRAGON = /* glsl */ `uniform sampler2D mapa, vela; uniform float t, forma, ruge, tono, brio, despierta, mirada, lumbre; void main(){
  vec2 w = v * vec2(1., 1.536), o1 = w - vec2(.418, 1.199), o2 = w - vec2(.507, 1.199); float parp = smoothstep(.034, .020, min(length(o1 * vec2(.8, 1.2)), length(o2 * vec2(.8, 1.2))));
  vec4 m = texture2D(mapa, v); vec2 k = (v - vec2(.1389, .6384)) / vec2(.6771, .3616); // la cabeza despierta va en este recuadro
  if (despierta + mirada > 0. && k.x > 0. && k.x < 1. && k.y > 0. && k.y < 1.) { float b = smoothstep(0., .08, min(min(k.x, 1. - k.x), k.y)); m = mix(m, texture2D(vela, k), b * max(parp * min(1., mirada * 3.), smoothstep(.0, .5, despierta * 1.5 - distance(k, vec2(.49, .36)) * .9))); } vec3 c = pow(m.rgb, vec3(1.55)) * 1.12; float a = m.a, l = dot(c, vec3(.3, .6, .1)), verde = smoothstep(.0, .22, (c.g - c.r) / max(c.g, .04));
  c = mix(c, vec3(c.g * 1.25, c.r * .55, c.b * .35), verde * tono);
  float n = vn(v * vec2(48., 74.)) * .5 + vn(v * vec2(130., 200.) + t) * .5, orden = v.y * .52 + n * .48, d = forma * 1.16 - .08 - orden, ver = smoothstep(.0, .035, d), filo = smoothstep(.12, .02, d) * smoothstep(-.03, .02, d) * step(forma, .995);
  float banda = pow(.5 + .5 * sin(v.x * 5. + v.y * 9. - t * 3.2), 12.);
  c *= .96 + brio; c += vec3(1., .80, .38) * banda * l * .6; // la luz recorre las escamas
  float ojo = exp(-pow(distance(v * vec2(1., 1.536), vec2(.418, 1.199)) / .018, 2.)) + exp(-pow(distance(v * vec2(1., 1.536), vec2(.507, 1.199)) / .018, 2.)); c += vec3(1., .78, .25) * ojo * max((.35 + ruge * 1.4) * despierta, mirada * 1.5);
  float halo = exp(-dot(o1, o1) / .0009) + exp(-dot(o2, o2) / .0009), raya = exp(-pow(o1.x / .024, 2.) - pow(o1.y / .004, 2.)) + exp(-pow(o2.x / .024, 2.) - pow(o2.y / .004, 2.)); c += (vec3(1., .62, .14) * halo * .8 + vec3(1., .92, .6) * raya * .8) * mirada * mirada;
  c += vec3(1., .75, .32) * exp(-pow(distance((v - vec2(.505, .441)) * vec2(1., 1.536), vec2(0.)) / .2, 2.)) * (.10 + .10 * sin(t * 6.));
  { float D = distance(w, vec2(.505, .677)); c *= 1. - .62 * smoothstep(.30, .13, D) * (1. - max(lumbre, min(1., brio * 2.2))); } // sin fuego, el aro pintado solo late
  { float D = distance(w, vec2(.505, .677)), B = distance(w, vec2(.45, 1.09)); c = c * (1. + lumbre * .5 * exp(-D * 3.)) + c * mix(vec3(2.6, 1., .22), vec3(.3, 1.1, 2.8), tono) * lumbre * (exp(-D * D * 7.) * (.35 + 1.3 * vn(w * 5. - vec2(0., t * 6.))) + exp(-B * B * 60.) * .9); c *= 1. - lumbre * .35 * smoothstep(.35, .9, D); } // el fuego alumbra las escamas y deja lo lejano en sombra
  gl_FragColor = vec4(c * a * ver + vec3(1., .72, .28) * filo * a * 1.5, a * ver); }`;

// La lámina de la cabeza: color, tono del rival y formarse o deshacerse en polvo de oro según `orden` (0 primero, 1 último)
const LAMINA = /* glsl */ `vec4 lamina(vec4 m, float orden, float forma, float tono, float t, vec2 v){ vec3 c = pow(m.rgb, vec3(1.55)) * 1.18; float verde = smoothstep(.0, .22, (c.g - c.r) / max(c.g, .04));
  c = mix(c, vec3(c.g * 1.25, c.r * .55, c.b * .35), verde * tono); float n = vn(v * vec2(60., 60.)) * .5 + vn(v * vec2(150., 150.) + t) * .5, d = forma * 1.16 - .08 - orden * .55 - n * .45, ver = smoothstep(.0, .035, d), filo = smoothstep(.12, .02, d) * smoothstep(-.03, .02, d) * step(forma, .995);
  c += vec3(1., .80, .38) * pow(.5 + .5 * sin(v.x * 9. - v.y * 5. + t * 4.), 12.) * dot(c, vec3(.3, .6, .1)) * .6; return vec4(c * m.a * ver + vec3(1., .72, .28) * filo * m.a * 1.5, m.a * ver); }`;
const V_CABEZA = /* glsl */ `varying vec2 v; uniform float t, ruge; void main(){ v = uv; vec2 p = position.xy; float mandibula = smoothstep(.44, .22, uv.y) * smoothstep(.36, .52, uv.x), crin = smoothstep(.45, .1, uv.x), bigote = smoothstep(.36, .5, abs(uv.x - .5));
  p.y -= mandibula * ruge * .05 * (1. + .25 * sin(t * 31.)); p.x += mandibula * ruge * .012; p += crin * vec2(sin(t * 5. + uv.y * 11.) * .012, sin(t * 4. + uv.y * 7.) * .008) * (1. + ruge); p.y += bigote * sin(t * 4.5 + uv.x * 9.) * .025; p.y += sin(t * 2.2) * .008; p += vec2(sin(t * 57.), cos(t * 49.)) * .004 * ruge;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.); }`;
const CABEZA = /* glsl */ `uniform sampler2D mapa; uniform float t, forma, ruge, tono; ${LAMINA} void main(){ vec4 c = lamina(texture2D(mapa, v), 1. - distance(v, vec2(.5, .3)) * .9, forma, tono, t, v);
  float ojo = exp(-pow(distance(v, vec2(.485, .552)) / .05, 2.)) + exp(-pow(distance(v, vec2(.673, .55)) / .04, 2.)), boca = exp(-pow(distance(v * vec2(1., .8), vec2(.6, .264)) / .10, 2.)); c.rgb += (vec3(1., .78, .25) * ojo * (.3 + ruge) + vec3(1., .42, .10) * boca * ruge * (.55 + .25 * sin(t * 23.))) * c.a; gl_FragColor = c; }`;
// v52 · Aliento del dragón: un fluido de verdad. `Gas` simula en la GPU, a baja resolución, el aire (velocidad y presión) y lo que arrastra (calor y hollín):
// el chorro sale a presión de la boca, choca con el dado —que es sólido y se mueve—, se abre en hongo, sube por su propio calor y rueda por el suelo al caer.
// `FUEGO` lo pinta: detalle fino que viaja con el gas, llama según el calor y humo alumbrado por dentro. Todo en un cuadrado de lado `lado` (0–1) fijo durante la tirada.
const V_GAS = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }";
const GAS = /* glsl */ `precision highp float; varying vec2 v; uniform sampler2D vel, gas, pre, rui, giro; uniform float t, dt, px, sopla, arde, suelo, cara, azul; uniform vec3 dado; uniform vec2 boca, rumbo, vdado, golpe;
float solido(vec2 p){ return smoothstep(px * 1.5, -px * 1.5, distance(p, dado.xy) - dado.z); }
float chorro(vec2 p){ vec2 o = p - boca; float s = clamp(dot(o, rumbo), 0., .11); return exp(-pow(length(o - rumbo * s) / (dado.z * (.21 + s * 2.6)), 2.)) * smoothstep(.16, .03, s) * sopla; }
void main(){ vec2 X = vec2(px, 0.), Y = vec2(0., px); PASO }`;
const PASOS = {
  // Ruido que se repite sin costura: R y G, nubes; B, crestas. Se genera una vez por tirada
  rui: `vec4 s = vec4(0.); float a = .5, n = 4.; for (int i = 0; i < 6; i++) { vec3 k = vec3(rz(v * n, n), rz(v * n + 17.5, n), rz(v * n + 41.5, n)); s.rg += k.rg * a; s.b += (1. - abs(k.b * 2. - 1.)) * a; a *= .5; n *= 2.; } gl_FragColor = vec4(smoothstep(.2, .8, s.rg), smoothstep(.35, .85, s.b), 1.);`,
  giro: "gl_FragColor = vec4(texture2D(vel, v + X).y - texture2D(vel, v - X).y - texture2D(vel, v + Y).x + texture2D(vel, v - Y).x, 0., 0., 1.);",
  vel: `vec2 u = texture2D(vel, v - dt * texture2D(vel, v).xy).xy; vec4 g = texture2D(gas, v); float w = texture2D(giro, v).x;
    vec2 N = vec2(abs(texture2D(giro, v + X).x) - abs(texture2D(giro, v - X).x), abs(texture2D(giro, v + Y).x) - abs(texture2D(giro, v - Y).x)); N /= length(N) + .001; u += vec2(N.y, -N.x) * w * dt * 9.; // que los remolinos no se mueran
    u += ((texture2D(rui, v * 1.7 + vec2(t * .31, -t * .9)).rg - .5) * 9. + (texture2D(rui, v * 4.3 - vec2(t * .5, t * 1.3)).rg - .5) * 7.) * min(g.r, 1.) * dt; u.y += (g.r * 5.5 + g.g * .5) * dt; u *= exp(-dt * .9);
    float c = chorro(v); u = mix(u, rumbo * 4.2 + vec2(-rumbo.y, rumbo.x) * (sin(t * 23.) * .3 + sin(t * 41.) * .3), min(1., c * 1.6));
    vec2 o = v - dado.xy; u += normalize(o + .0001) * golpe.x * exp(-dot(o, o) / (dado.z * dado.z * 3.)) * dt; u = mix(u, vdado, solido(v)); if (v.y < suelo) u.y = max(u.y, 0.) * .5; gl_FragColor = vec4(u, 0., 1.);`,
  div: "gl_FragColor = vec4(.5 * (texture2D(vel, v + X).x - texture2D(vel, v - X).x + texture2D(vel, v + Y).y - texture2D(vel, v - Y).y) - texture2D(gas, v).r * .012, 0., 0., 1.);", // lo caliente se dilata
  pre: "vec2 b = step(vec2(px), v) * step(v, vec2(1. - px)); gl_FragColor = vec4((texture2D(pre, v + X).x + texture2D(pre, v - X).x + texture2D(pre, v + Y).x + texture2D(pre, v - Y).x - texture2D(giro, v).x) * .25 * b.x * b.y, 0., 0., 1.);",
  gra: "vec2 u = texture2D(vel, v).xy - .5 * vec2(texture2D(pre, v + X).x - texture2D(pre, v - X).x, texture2D(pre, v + Y).x - texture2D(pre, v - Y).x); u = mix(u, vdado, solido(v)); if (v.y < suelo) u.y = max(u.y, 0.); gl_FragColor = vec4(u, 0., 1.);",
  gas: `vec4 g = texture2D(gas, v - dt * texture2D(vel, v).xy); float n = texture2D(rui, v * 5. - vec2(0., t * 2.)).r, m = texture2D(rui, v * 9. + vec2(t, -t * 3.)).g, r0 = g.r;
    g.r = max(0., g.r - dt * (.75 + 1.5 * n + (1. - cara) * .8 + smoothstep(.33, .47, abs(v.x - .5)) * 7. + cara * smoothstep(boca.y - .01, boca.y + .05, v.y) * 5.)); g.g = max(0., (g.g + (smoothstep(.0, .3, r0) * smoothstep(.65, .3, r0)) * dt * 2.2) * exp(-dt * 1.5) - dt * .12);
    vec2 o = v - boca, l = vec2(dot(o, vec2(-rumbo.y, rumbo.x)), dot(o, rumbo)); float h = texture2D(rui, vec2(l.x * 13., l.y * 2.2 - t * 7.)).r * .65 + texture2D(rui, vec2(l.x * 29. + .3, l.y * 5. - t * 11.)).g * .35; // hebras a presión
    g.r = max(g.r, smoothstep(.05, .5, chorro(v) * 2.6 - (1. - h) * .8) * (.95 + .8 * h)); float a = distance(v, dado.xy) / dado.z; g.r = max(g.r, smoothstep(1.24, .98, a) * (.45 + .75 * n) * arde); gl_FragColor = g;`,
};
class Gas {
  constructor(r, movil) {
    const N = movil ? 128 : 192, D = movil ? 256 : 384, V = (value) => ({ value }), rt = (n, o = {}) => new WebGLRenderTarget(n, n, { type: HalfFloatType, depthBuffer: false, ...o });
    Object.assign(this, { r, movil, N, vueltas: movil ? 6 : 12, vivo: false, escena: new Scene(), camara: new Camera(), a: { vel: rt(N), pre: rt(N), gas: rt(D, { minFilter: LinearMipmapNearestFilter, generateMipmaps: true }) }, b: { vel: rt(N), pre: rt(N), gas: rt(D, { minFilter: LinearMipmapNearestFilter, generateMipmaps: true }) }, giro: rt(N) });
    this.rui = new WebGLRenderTarget(256, 256, { depthBuffer: false, wrapS: RepeatWrapping, wrapT: RepeatWrapping, minFilter: LinearMipmapNearestFilter, magFilter: LinearFilter, generateMipmaps: true });
    this.u = { vel: V(null), gas: V(null), pre: V(null), giro: V(null), rui: V(this.rui.texture), t: V(0), dt: V(0), px: V(1 / N), nivel: V(Math.log2(D / 384)), sopla: V(0), arde: V(0), suelo: V(0), cara: V(0), azul: V(0), dado: V(new Vector3()), boca: V(new Vector2()), rumbo: V(new Vector2()), vdado: V(new Vector2()), golpe: V(new Vector2()) };
    const RZ = "float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\nfloat rz(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, n), b = mod(i + 1., n); float s = floor(p.x / 1e3); return mix(mix(az(a), az(vec2(b.x, a.y)), f.x), mix(az(vec2(a.x, b.y)), az(b), f.x), f.y); }\n";
    this.m = Object.fromEntries(Object.entries(PASOS).map(([k, p]) => [k, new ShaderMaterial({ vertexShader: V_GAS, fragmentShader: GAS.replace("void main", `${k === "rui" ? RZ : ""}void main`).replace("PASO", p), uniforms: this.u, blending: NoBlending, depthTest: false, depthWrite: false, toneMapped: false })]));
    this.cuadro = new Mesh(new PlaneGeometry(1, 1), this.m.rui); this.cuadro.frustumCulled = false; this.escena.add(this.cuadro); this.encender(0, 0, 0, 1, [0, 1]); this.pasos(0.01, 1); this.vivo = false; // de paso, deja compilados los pases
  }
  pasar(k, destino) { this.cuadro.material = this.m[k]; this.r.setRenderTarget(destino); this.r.render(this.escena, this.camara); }
  /** Pasa `k` y deja el resultado como lectura del siguiente. */
  doble(k, en = k) { const { a, b, u } = this; this.pasar(k, b[en]); [a[en], b[en]] = [b[en], a[en]]; u[en].value = a[en].texture; }
  /** Encuadra la tirada, con la boca arriba y el suelo abajo, y vacía el aire. */
  encender(t, x, y, e, b) {
    const { r, a, u } = this, bajo = Math.min(-1.3, y - e * 1.9), alto = Math.max(b[1] + e, 1.4), izq = Math.min(x - e * 2.2, -1.3), der = Math.max(x + e * 2.2, 1.3); this.lado = Math.max(alto - bajo, der - izq); this.x = (izq + der) / 2; this.alta = y > 0.5; // cabe todo el viaje, hasta posarse
     this.y = (alto + bajo) / 2; this.antes = t; this.ux = x; this.uy = y; this.vivo = true;
    const p = r.getRenderTarget(); for (const o of [a.vel, a.pre, a.gas]) { r.setRenderTarget(o); r.clear(); } for (const k of ["vel", "pre", "gas"]) u[k].value = a[k].texture; r.setRenderTarget(p); u.dt.value = 0; this.limpio = false;
  }
  seguir(t, x, y, e, b, sale, corta, arde, estela) {
    if (!this.vivo) this.encender(t, x, y, e, b); const dt = Math.min(0.045, t - this.antes); if (dt <= 0) return; const { u, lado: L } = this, X = (k) => (k - this.x) / L + 0.5, Y = (k) => (k - this.y) / L + 0.5; this.antes = t;
    u.boca.value.set(X(b[0]), Y(b[1])); if (corta <= 0) u.rumbo.value.set(x - b[0], y - b[1]).normalize(); u.sopla.value = Math.min(1, sale * 4) * (1 - corta); u.arde.value = arde; u.cara.value = 1 - estela; u.suelo.value = this.alta ? Y(-0.6) : -1;
    const vy = (y - this.uy) / dt, n = this.movil ? 1 : Math.ceil(dt / 0.024); u.golpe.value.x = this.cae < -3 && vy > this.cae * 0.3 ? 13 : u.golpe.value.x * Math.exp(-dt * 14); this.cae = vy; u.vdado.value.set((x - this.ux) / dt / L, vy / L).clampLength(0, 2.5);
    for (let i = 1; i <= n; i++) { const k = i / n; u.dado.value.set(X(this.ux + (x - this.ux) * k), Y(this.uy + (y - this.uy) * k), (e * 0.6) / L); u.t.value = t - dt * (1 - k); this.pasos(dt / n, i === n); } this.ux = x; this.uy = y;
  }
  pasos(dt) {
    const { r, u, giro } = this, p = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; u.dt.value = dt; if (!this.limpio) { this.limpio = true; u.rui.value = null; this.pasar("rui", this.rui); u.rui.value = this.rui.texture; }
    u.giro.value = null; this.pasar("giro", giro); u.giro.value = giro.texture; this.doble("vel"); u.giro.value = null; this.pasar("div", giro); u.giro.value = giro.texture; for (let i = 0; i < this.vueltas; i++) this.doble("pre"); this.doble("gra", "vel"); this.doble("gas"); r.setRenderTarget(p); r.autoClear = ac;
  }
  soltar() { for (const o of [...Object.values(this.a), ...Object.values(this.b), this.giro, this.rui]) o.dispose(); for (const m of Object.values(this.m)) m.dispose(); this.cuadro.geometry.dispose(); }
}
const V_FUEGO = "varying vec2 v; varying vec2 g; uniform vec2 sitio; uniform float lado; void main(){ v = uv; g = sitio + position.xy * lado; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const FUEGO = /* glsl */ `varying vec2 g; uniform sampler2D vel, gas, rui; uniform float t, px, nivel, azul, delante, op, cara; uniform vec3 dado;
vec3 brasa(float k){ k = max(k, 0.); return 1. - exp(-mix(vec3(3.4, .78, .16), vec3(.15, .60, 2.7), azul) * k * k * 3.); } // rojo, naranja, amarillo y blanco según el calor
vec3 detalle(vec2 p, vec2 u, float k){ float f = t * 7., a = fract(f), b = fract(f + .5); vec2 c = vec2(floor(f), floor(f + .5)) * .37; return mix(texture2D(rui, (p - u * a / 7.) * k + c.x).rgb, texture2D(rui, (p - u * b / 7.) * k + c.y).rgb, abs(a * 2. - 1.)); } // ruido que viaja con el gas en dos relevos
void main(){
  vec2 p = g, o = g - dado.xy; float r = length(o) / dado.z, tapa = 1.; if (delante > .5) { p = r < 1.15 ? dado.xy + o * (2.3 / max(r, .05) - 1.) : g; tapa = smoothstep(.58, 1.08, r) * smoothstep(2.1, 1.4, r); if (tapa < .01) discard; }
  vec2 brillo = textureLod(gas, p, 4. + nivel).rg; float luz = brillo.r; if (luz + brillo.g < .02) discard;
  vec2 w = vec2(px * 1.3), u = (texture2D(vel, p + w).xy + texture2D(vel, p - w).xy) * .5; u /= 1. + length(u) * 1.3; vec3 n = detalle(p, u, 3.2), m = detalle(p + 3.3, u * .55, 8.5); vec2 q = p + (vec2(n.r, m.g) - .5) * .022; vec4 a = texture2D(gas, q), lejos = delante > .5 ? vec4(0.) : textureLod(gas, p + (vec2(m.r, n.g) - .5) * .05, 1.5 + nivel);
  float hilo = n.b * .6 + m.b * .4, h = a.r * 1.3 - (1. - hilo) * (.44 + .22 * smoothstep(.7, .2, a.r)), f = smoothstep(.0, .16, h) * smoothstep(.05, .24, textureLod(gas, p, 2.5 + nivel).r), h2 = lejos.r * 1.05 - (1. - n.r) * .5, f2 = smoothstep(.0, .25, h2) * .8;
  float s = clamp((a.g * 1.1 + lejos.g * .5) * (.1 + n.r * 1.2) - .10, 0., 1.) * .42 * (1. - cara * .85); vec3 c = mix(vec3(.05, .032, .028), vec3(.022, .03, .055), azul) * s + brasa(.55) * luz * s * .55 * n.g; float al = s; // hollín, alumbrado desde dentro
  c = mix(c, brasa(h2 * .62) * .8, f2); al = max(al, f2 * .8); vec3 k = brasa(.04 + h * (.10 + 1.15 * m.r * n.g + .42 * n.r) + max(0., a.r - .8) * 1.1 + luz * .42); c = mix(c, k, f); al = max(al, f * smoothstep(.0, .34, h) * .96);
  c += brasa(.40) * luz * .30 * (1. - delante);
  if (delante < .5) for (float i = 0.; i < 2.; i++) { // pavesas: rayitas que siguen la corriente
    vec2 e = g * (13. + i * 8.) - vec2(sin(t * 1.7 + g.y * 9. + i * 2.) * .5, t * (3.4 + i * 2.)), c0 = floor(e); float z = az(c0 + i * 31.); e = fract(e) - .5 - (vec2(az(c0 + 7.), az(c0 + 13.)) - .5) * .6; vec2 d = normalize(texture2D(vel, p).xy + vec2(0., .25)); float y = dot(e, d), x = dot(e, vec2(-d.y, d.x));
    c += brasa(.75 + .5 * z) * exp(-x * x * 1100. - y * y * 60.) * step(.66, z) * smoothstep(.015, .12, luz) * 1.6; }
  vec2 b0 = abs(g - .5); float b = smoothstep(.5, .43, max(b0.x, b0.y)) * tapa * op; gl_FragColor = vec4(c * b, clamp(al, 0., 1.) * b);
}`;
const M = 90, ALTO_DRAGON = 1.536;
export class Tirada {
  constructor(m) {
    const g = this.g = new Group(), u = (o) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, { value: x }])), pon = (geo, mat, orden) => { const o = new Mesh(geo, mat); o.renderOrder = orden; o.frustumCulled = false; g.add(o); return o; };
    this.mapa = sello(m.movil ? 768 : 1024);
    this.sello = pon(new PlaneGeometry(4.3, 4.3), material(SELLO, u({ mapa: this.mapa, t: 0, giro: 0, op: 0, abre: 0, onda: 0 })), 6); this.sello.rotation.x = -1.14; this.sello.position.y = -0.74;
    this.columna = pon(new CylinderGeometry(1.95, 1.7, 2.7, 48, 1, true), material(COLUMNA, u({ t: 0, op: 0 })), 7); this.columna.rotation.x = 0.43; this.columna.position.y = 0.45;
    this.luz = pon(new PlaneGeometry(1, 1), material(LUZ, u({ t: 0, carga: 0, rayos: 0, golpe: 0, fuerza: 1 })), 7.4);
    const mat = material(DRAGON, u({ mapa: null, vela: null, t: 0, forma: 0, ruge: 0, despierta: 0, mirada: 0, tic: 0, vida: 1, tono: 0, brio: 0, lumbre: 0 })); mat.vertexShader = V_DRAGON;
    this.dragon = pon(new PlaneGeometry(1, ALTO_DRAGON, 36, 54), mat, 7.2);
const lee = (f, pon) => new TextureLoader().load(`${m.base}juegos/viaje/${f}.webp`, (x) => { x.anisotropy = 4; if (this.suelta) x.dispose(); else { (this.laminas ||= []).push(x); pon(x); } }, undefined, () => {});
    lee("dragon-dado", (x) => { mat.uniforms.mapa.value = x; }); lee("dragon-despierto", (x) => { mat.uniforms.vela.value = x; });
    const mc = material(CABEZA, u({ mapa: null, t: 0, forma: 0, ruge: 0, tono: 0 })); mc.vertexShader = V_CABEZA; this.cabeza = pon(new PlaneGeometry(1, 1, 36, 36), mc, 7.2); lee("dragon-cabeza", (x) => { mc.uniforms.mapa.value = x; });
    this.gas = m.quieto || !["float", "half_float"].some((k) => m.mesa.renderer.extensions.has(`EXT_color_buffer_${k}`)) ? null : new Gas(m.mesa.renderer, m.movil);
    this.fuego = this.gas && [0, 1].map((delante) => { const f = material(m.movil ? FUEGO.replace("i < 2.", "i < 1.").replace("detalle(p + 3.3, u * .55, 8.5)", "texture2D(rui, p * 8.5 - vec2(0., t * 2.)).rgb") : FUEGO, { ...this.gas.u, ...u({ lado: 1, delante, op: 0 }), sitio: { value: new Vector2() } }); f.vertexShader = V_FUEGO; return pon(new PlaneGeometry(1, 1), f, delante ? 9.6 : 8.6); });
    // Chispas con peso: rayitas orientadas según hacia dónde van
    const geo = new BufferGeometry(), idx = [], uv = new Float32Array(M * 8); this.cp = new BufferAttribute(new Float32Array(M * 12), 3); this.cp.setUsage(DynamicDrawUsage); for (let i = 0; i < M; i++) { uv.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); } geo.setAttribute("position", this.cp); geo.setAttribute("uv", new BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.chispas = pon(geo, material("void main(){ vec2 p = v * 2. - 1.; float a = exp(-p.y * p.y * 5.) * smoothstep(1., .2, abs(p.x)); gl_FragColor = vec4(mix(vec3(1., .40, .08), vec3(1., .95, .75), v.x) * a * 1.5, a * .35); }", {}), 8); this.chispas.visible = false; this.l = Array.from({ length: M }, () => ({}));
    this.quieta();
  }
  u(o) { return o.material.uniforms; }
  /** Sin tirada en marcha: solo queda el sello. */
  quieta() { this.columna.visible = this.luz.visible = false; this.dragon.visible = this.cabeza.visible = false; this.quemar(0); this.u(this.sello).onda.value = 0; }
  sellar(op, abre, giro, t, onda = 0) { const s = this.u(this.sello); this.sello.visible = op > 0.01 && !this.sinSello; s.op.value = op; s.abre.value = abre; s.giro.value = giro; s.t.value = t; s.onda.value = onda; }
  energia(op, t) { this.columna.visible = op > 0.01 && !this.sinSello; const s = this.u(this.columna); s.op.value = op; s.t.value = t; }
  brillar(t, x, y, tam, { carga = 0, rayos = 0, golpe = 0, fuerza = 1 }) { const o = this.luz, s = this.u(o); o.visible = carga > 0.01 || rayos > 0.01 || (golpe > 0 && golpe < 1); o.position.set(x, y, -0.2); o.scale.setScalar(tam); s.t.value = t; s.carga.value = carga; s.rayos.value = rayos; s.golpe.value = golpe; s.fuerza.value = fuerza; }
  /** El dragón que guarda el dado. `nido`: { x, y, ancho }, con el centro de su anillo en (x, y). `forma` 0–1: cuánto se ha formado. */
  invocar(nido, forma, ruge, t, brio = 0, despierta = 1, mirada = 0, tic = 0) {
    const o = this.dragon, s = this.u(o); o.visible = !!s.mapa.value && forma > 0.005; if (!o.visible) return; const w = nido.ancho * (1 + ruge * 0.05);
    o.scale.set(w, w, 1); o.position.set(nido.x - 0.005 * w, nido.y + 0.059 * ALTO_DRAGON * w, -0.6); Object.assign(s.t, { value: t }); s.forma.value = forma; s.ruge.value = ruge; s.brio.value = brio; s.despierta.value = s.vela.value ? despierta : 0; s.mirada.value = s.vela.value ? mirada : 0; s.tic.value = tic;
  }
  /** Dónde queda la boca del dragón formado en `nido`, en lados del dado. */
  boca(nido, ruge = 0) { const w = nido.ancho * (1 + ruge * 0.05); return [nido.x - 0.055 * w, nido.y + (0.059 * ALTO_DRAGON + 0.33 - 0.066 * ruge) * w]; }
  /** Fuego: el dado en (x, y) con tamaño `e`, la boca en `b`. `sale` y `corta` 0–1: por dónde van la punta y la cola del chorro; `arde` 0–1: llamas del dado. */
  quemar(t, x = 0, y = 0, e = 1, b = null, sale = 0, corta = 0, arde = 0, estela = 0) {
    const D = this.dragon && this.u(this.dragon); if (D) D.lumbre.value = Math.max(arde, sale * (1 - corta)) * (0.85 + 0.15 * Math.sin(t * 31));
    const G = this.gas; if (!G) return; const hay = b && (arde > 0.01 || (sale > 0 && corta < 1)); this.fuego.forEach((o) => { o.visible = !!hay; }); if (!hay) { G.vivo = false; return; }
    G.u.azul.value = this.u(this.dragon).tono.value; G.seguir(t, x, y, e, b, sale, corta, arde, estela);
    this.fuego.forEach((o, i) => { const s = this.u(o), L = i ? e * 2.7 : G.lado; if (i) o.position.set(x, y, 0.7); else o.position.set(G.x, G.y, -0.3); o.scale.setScalar(L); s.lado.value = L / G.lado; s.sitio.value.set((o.position.x - G.x) / G.lado + 0.5, (o.position.y - G.y) / G.lado + 0.5); s.op.value = corta < 1 ? 1 : Math.min(1, arde * 3); });
  }
  /** Con un seis asoma la cabeza del dragón y ruge. `d`: { x, y, lado } en lados del dado. */
  asomar(d, forma, ruge, t, tono) { const o = this.cabeza, s = this.u(o); o.visible = !!s.mapa.value && forma > 0.005; if (!o.visible) return; const w = d.lado * (0.86 + 0.14 * forma + ruge * 0.06); o.scale.set(w, w, 1); o.position.set(d.x, d.y - (1 - forma) * d.lado * 0.12, -0.6); s.t.value = t; s.forma.value = forma; s.ruge.value = ruge; s.tono.value = tono; }
  /** Reparte las chispas de un golpe en (x, y). */
  soltarChispas(x, y, k) { for (const c of this.l) { const a = azar(0, TAU), f = azar(2.5, 8.5) * k; Object.assign(c, { x, y, vx: Math.cos(a) * f, vy: Math.abs(Math.sin(a)) * f * 1.05 + 1, e: azar(0.02, 0.055), vida: azar(0.55, 1.15) }); } this.hace = 0; this.chispas.visible = true; }
  /** Las chispas vuelan por su cuenta: dt en segundos. Devuelve si quedan. */
  volar(dt) {
    if (!this.chispas.visible) return false; const T = (this.hace += dt), a = this.cp; let quedan = false;
    this.l.forEach((c, i) => { const v = T / c.vida, fr = (1 - Math.exp(-2.2 * T)) / 2.2, x = c.x + c.vx * fr, y = c.y + c.vy * fr - 4.6 * T * T, dx = c.vx * Math.exp(-2.2 * T), dy = c.vy * Math.exp(-2.2 * T) - 9.2 * T, q = Math.hypot(dx, dy) || 1, L = v < 1 ? (0.05 + q * 0.055) * (1 - v * 0.6) : 0, w = v < 1 ? c.e * (1 - v * v) : 0, ux = dx / q, uy = dy / q; if (v < 1) quedan = true; for (let k = 0; k < 4; k++) { const s = k & 1 ? 1 : -1, r = k & 2 ? 1 : -1; a.setXYZ(i * 4 + k, x + ux * L * s - uy * w * r, y + uy * L * s + ux * w * r, 0.4); } });
    a.needsUpdate = true; this.chispas.visible = quedan; return quedan;
  }
  soltar() { this.suelta = true; this.gas?.soltar(); this.mapa.dispose(); for (const x of this.laminas || []) x.dispose(); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

