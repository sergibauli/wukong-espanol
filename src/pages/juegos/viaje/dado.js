// v47 · Viaje del Rey Mono · la tirada. Todo va en las coordenadas del grupo del dado (1 = su lado), delante de la cámara:
// sello de los ocho trigramas que gira debajo, columna de energía, el dragón del dueño, que lo guarda en su anillo, y una luz que lo rodea
// (energía que acude, rayos, estallido). `Tirada.poner()` recibe en cada fotograma por dónde va y no guarda estado de tiempo.
import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2 } from "three";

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
  { float D = distance(w, vec2(.505, .677)), B = distance(w, vec2(.45, 1.09)); c = c * (1. + lumbre * .5 * exp(-D * 3.)) + c * mix(vec3(2.6, 1., .22), vec3(.3, 1.1, 2.8), tono) * lumbre * (exp(-D * D * 9.) * 1.7 + exp(-B * B * 60.) * .9); c *= 1. - lumbre * .35 * smoothstep(.35, .9, D); } // el fuego alumbra las escamas y deja lo lejano en sombra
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
// v51 · Aliento del dragón: chorro que sale de la boca (`boca`, vista desde el dado), revienta contra el dado y lo deja ardiendo. `delante` 1: las llamas que pasan por delante del dado.
const FUEGO = /* glsl */ `uniform float t, lado, dado, sale, corta, arde, estela, azul, delante; uniform vec2 boca;
float fb(vec2 q){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += vn(q) * a; q = mat2(1.6, 1.2, -1.2, 1.6) * q + 3.7; a *= .5; } return s / .97; }
float lenguas(vec2 q, float sube){ vec2 w = vec2(fb(q * .8 + vec2(0., -sube * .5)), fb(q * .8 + vec2(5.2, -sube * .6))) - .5; return fb(q * vec2(1.5, .72) + w * 1.25 - vec2(0., sube)); } // lenguas largas, que se enroscan
vec3 brasa(float k){ k = max(k, 0.); vec3 r = 1. - exp(-vec3(3.6, 1.02, .20) * k * k * 3.4); return mix(r, 1. - exp(-vec3(.34, 1.25, 3.6) * k * k * 3.4), azul); } // rojo, naranja, amarillo y blanco según el calor
void main(){
  vec2 p = (v - .5) * lado, b0 = abs(v - .5); vec3 c = vec3(0.); float al = 0., L = max(length(boca), .01); vec2 d = -boca / L, o = p - boca, q = p / dado; float s = dot(o, d) / L, w = dot(o, vec2(-d.y, d.x)), r = length(q); bool cerca = r < 3.1, tubo = s > -.15 && s < 1.25 && abs(w) < 1.9 * dado; if (!cerca && !tubo) discard;
  if (arde > 0. && delante < .5 && cerca) { // humo que se levanta por detrás
    float h = fb(q * vec2(.9, .7) - vec2(t * .15, t * 1.1)), a = smoothstep(.42, .80, h) * smoothstep(3.1, .8, length(q * vec2(1.15, .72) - vec2(0., .7))) * arde * .55; c = mix(vec3(.10, .05, .035), vec3(.04, .05, .10), azul) * a; al = a;
  }
  if (delante < .5 && sale > 0. && corta < 1. && tubo) { // el chorro: a presión en la garganta, abierto y roto al llegar
    float an = mix(.10, .98, pow(clamp(s, 0., 1.), .8)) * dado, n = lenguas(vec2(w / dado * (3.4 - 1.6 * s), s * 2.1), t * 6.4) - .5, m = fb(vec2(w / dado * 6., s * 6. - t * 13.)) - .5, x = (w + n * .5 * dado * smoothstep(.1, 1., s)) / an;
    float h = 1.05 - x * x + n * mix(.5, 1.7, smoothstep(.15, .95, s)) + m * .7 * s, llega = smoothstep(0., -.12, s - sale * 1.25 + n * .3) * smoothstep(-.03, .02, s) * smoothstep(-.08, .08, s - corta * 1.25 + m * .3) * smoothstep(1.18, .92, s), f = smoothstep(.0, .42, h) * llega;
    vec3 k = brasa(clamp(h * .78 + .42 * (1. - s), 0., 1.25)) * f; c = c * (1. - f * .9) + k * 1.1; al = max(al, f * .88 * smoothstep(-.05, .5, h));
    float bo = exp(-dot(o, o) / (.045 * dado * dado)) * smoothstep(0., .3, sale) * (1. - smoothstep(.4, 1., corta)); c += brasa(1.1) * bo; al = max(al, bo * .6); // la garganta, al blanco
    c += brasa(.36) * exp(-abs(w) / (.7 * dado)) * smoothstep(-.25, .15, s) * smoothstep(1.4, .6, s) * step(s, sale * 1.25) * (1. - corta) * .35;
  }
  if (arde > 0. && cerca) { // revienta contra el dado, lo envuelve y, al caer, deja estela
    float n = lenguas(q * vec2(1.15, 1.), t * 3.3) - .5, m = fb(q * vec2(4.2, 2.6) - vec2(3., t * 7.)) - .5; vec2 e = vec2(q.x * (1. + .30 * max(q.y, 0.)), q.y > 0. ? q.y * mix(sale > 0. ? .95 : .52, mix(.52, .34, estela), corta) : q.y * 1.02);
    float h = 1.18 * (.5 + .5 * arde) - length(e) + n * 2.3 + m * .8, f = smoothstep(.0, .38, h) * arde * mix(1., smoothstep(.42, .98, r + n * .3) * .82, delante); vec3 k = brasa(clamp(h * .72 + .12 * (1. - r), 0., 1.2)) * f; c = c * (1. - f * .8) + k; al = max(al, f * .84 * smoothstep(.0, .5, h));
    c += brasa(.42) * exp(-r * 1.25) * arde * .5 * (1. - delante);
  }
  if (delante > .5 && arde > 0.) for (float k = 0.; k < 3.; k++) { // pavesas
    vec2 g = q * (1.5 + k * .7) - vec2(sin(t * 2. + q.y * 1.7 + k) * .35, t * (2.2 + k)), i = floor(g), f = fract(g) - .5; float h = az(i + k * 17.); vec2 u = f - (vec2(az(i + 2.), az(i + 5.)) - .5) * .7; c += brasa(.95) * exp(-dot(u * vec2(1.5, .7), u) * 420.) * step(.62, h) * (.5 + .5 * sin(t * 19. + h * 50.)) * smoothstep(3., .9, r) * arde * 1.5; }
  float b = smoothstep(.5, .40, max(b0.x, b0.y)); gl_FragColor = vec4(c * b, clamp(al, 0., 1.) * b);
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
    this.fuego = [0, 1].map((delante) => pon(new PlaneGeometry(1, 1), material(m.movil ? FUEGO.replace("i < 5", "i < 3").replace("/ .97", "/ .875") : FUEGO.replace("i < 5", "i < 4").replace("/ .97", "/ .94"), { ...u({ t: 0, lado: 1, dado: 1, sale: 0, corta: 0, arde: 0, estela: 0, azul: 0, delante }), boca: { value: new Vector2() } }), delante ? 9.6 : 8.6));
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
    this.fuego?.forEach((o, i) => { const s = this.u(o); o.visible = i ? arde > 0.01 : arde > 0.01 || (sale > 0 && corta < 1); if (!o.visible) return; const bx = b ? b[0] - x : 0, by = b ? b[1] - y : 1, L = 2 * Math.max(e * 3.1, i ? 0 : Math.hypot(bx, by) + e * 0.9); o.position.set(x, y, i ? 0.7 : -0.3); o.scale.setScalar(L); s.lado.value = L; s.dado.value = e; s.boca.value.set(bx, by); s.t.value = t; s.sale.value = sale; s.corta.value = corta; s.arde.value = arde; s.estela.value = estela; s.azul.value = this.u(this.dragon).tono.value; });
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
  soltar() { this.suelta = true; this.mapa.dispose(); for (const x of this.laminas || []) x.dispose(); this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}

