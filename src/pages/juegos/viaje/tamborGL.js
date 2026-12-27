// v67 · El tambor del reto: la escena que abre el duelo, pintada en un lienzo WebGL2 propio (Cinematica.jsx la pone sobre el vídeo de los dragones).
// La cámara cae sobre el tambor del dueño (tambor-duelo.webp), entre el mundo de fuego y el de hielo. Tres golpes: una maza de fuego, una de hielo y las dos a la vez; el tercero
// lo raja en la misma diagonal que parte el campo del duelo, y por la grieta aparece ese campo, vivo (Mundo, abajo). Tres pasadas: la escena a una textura; la lente (ondas de choque, estela, resplandor y grieta); y las esquirlas.
// Todo depende solo del segundo `t`: se puede congelar y mirar fotograma a fotograma.

/** Segundos de los tres golpes, cuándo arranca el vídeo por debajo (si no hay Mundo), en qué segundo suyo, y cuándo ya no queda nada de esta escena. `pasos`: entran los rivales, cae el VS, ruge el campo. `acaba`: sigue el duelo. `entra`: dónde se empieza sin tambor (reto por un 6). */
export const TAMBOR = { golpes: [0.5, 1.04, 1.62], video: 1.7, corte: 1.45, fin: 2.4, pasos: [2.1, 3.1, 4.25], acaba: 5.2, entra: 1.5 };
const [G1, G2, G3] = TAMBOR.golpes, FOTOS = ["tambor-duelo", "titulo-duelo", "cielo-3", "cielo-4"].map((n) => `./juegos/viaje/${n}.webp`);

let fotos = null, carga = null, campo = null;
const foto = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
/** ¿Hay WebGL2? Se pregunta una vez, antes de bajar nada. */
const puede = () => { const g = document.createElement("canvas").getContext("webgl2"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; };
/** Baja y descodifica las láminas del tambor y las del campo del duelo. Se llama con tiempo, cuando se baja el vídeo del reto. Sin el campo, detrás del tambor va el vídeo. */
export const cargarTambor = () => (carga ||= !puede() ? Promise.resolve() : Promise.all([
  Promise.all(FOTOS.map(foto)).then((l) => { fotos = l; }).catch(() => { carga = null; }),
  Promise.all([import("three"), import("./campo.js"), ...["mundo-fuego", "mundo-hielo", "grieta"].map((n) => foto(`./juegos/viaje/${n}.webp`))]).then(([T, { Campo, LINEA }, ...l]) => { campo = { T, Campo, LINEA, l }; }).catch(() => {}),
]));
export const hayTambor = () => !!fotos;
export const hayMundo = () => !!campo;
export const olvidarTambor = () => { fotos = carga = campo = null; };

export const COMUN = /* glsl */ `#version 300 es
precision highp float; precision highp int;
uniform vec2 med; uniform float dens, t; uniform vec3 tau; uniform vec4 cam; uniform vec2 toque; // med: pantalla en píxeles CSS · tau: segundos desde cada golpe · cam: centro del tambor, escala y giro · toque: centro del parche
uniform sampler2D ruido;
const vec2 ANCLA = vec2(400., 300.), CAJA = vec2(780., 980.), PARCHE = vec2(302.96, 319.16);
float az(float n){ return fract(sin(n * 127.1) * 43758.5453); }
vec4 az4(float n){ return fract(sin(vec4(n, n + 7.31, n + 17.7, n + 31.9) * vec4(127.1, 311.7, 74.7, 269.5)) * 43758.5453); }
vec2 gira(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float vn(vec2 p){ return texture(ruido, p).r; }
vec3 fuego(float x){ return mix(mix(vec3(.32, .012, 0.), vec3(1., .26, .02), smoothstep(0., .45, x)), mix(vec3(1., .72, .22), vec3(1., .97, .84), smoothstep(.75, 1.05, x)), smoothstep(.4, .8, x)); }
vec3 hielo(float x){ return mix(mix(vec3(.0, .03, .30), vec3(.04, .34, 1.), smoothstep(0., .45, x)), mix(vec3(.34, .80, 1.), vec3(.92, .99, 1.), smoothstep(.75, 1.05, x)), smoothstep(.4, .8, x)); }
float cae(float x, float k){ return x < 0. ? 0. : exp(-x * k); }
`;
const PLANO = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const ESCENA = COMUN + /* glsl */ `
uniform sampler2D tam, tit, cf, ch; uniform vec4 letra; uniform float letraOp, D; out vec4 sale;
// El parche: cada golpe lo hunde y manda una onda del centro al aro, que rebota y se apaga. En el aro no se mueve.
float onda(float r, float x, float f){ if (x < 0.) return 0.; float fr = x * 5.2, h = -1.25 * exp(-r * r * 7.) * exp(-x * 11.) * cos(x * 46.); h += sin((r - fr) * 15.) * exp(-pow((r - fr) * 1.7, 2.)) * exp(-x * 3.4) * .62; h += cos(r * 7.6) * sin(x * 62.) * exp(-x * 5.5) * .34; return h * f; }
float parche(vec2 q){ float r = length(q); return (onda(r, tau.x, .85) + onda(r, tau.y, 1.) + onda(r, tau.z, 1.5)) * smoothstep(1.2, .55, r); }
vec3 maza(vec2 P, vec2 A, vec2 B, float x, float k, float m){ // una bola de energía que cae sobre el parche con su estela
  float dur = .19, v = 1. + x / dur; if (v < 0. || x > .05) return vec3(0.); v = min(v, 1.); vec2 pos = mix(A, B, v * v), dir = normalize(B - A), nor = vec2(-dir.y, dir.x), rel = (P - pos) / m;
  float al = -dot(rel, dir), ac = dot(rel, nor), L = .55 + .5 * v, w = .105 + .02 * v, n = vn(vec2(al * .9 + t * 3.4, ac * 1.6 + k * .37)) - .5, n2 = vn(vec2(al * 2.6 + t * 6., ac * 4.2 + k * .7)) - .5;
  ac += (n * .34 + n2 * .12) * smoothstep(0., .5, al); float d = al < 0. ? length(rel) / w : abs(ac) / (w * (1. - .82 * smoothstep(0., L, al))); float i = smoothstep(1.25, .0, d + n2 * .55) * smoothstep(L, L * .35, al) * (x > 0. ? 1. - x / .05 : 1.), hal = exp(-length(rel - dir * -.05) * 6.5) * .34;
  vec3 c = k < .5 ? fuego(i * i * 1.06) : hielo(i * i * 1.06); return c * i * 1.25 + (k < .5 ? vec3(1., .30, .05) : vec3(.10, .42, 1.)) * hal * (x > 0. ? 1. - x / .05 : 1.); }
void main(){
  vec2 P = gl_FragCoord.xy / dens; P.y = med.y - P.y; float m = min(med.x, med.y), g3 = cae(tau.z, 3.); vec2 R = P - cam.xy;
  // ── El mundo, partido en dos: fuego a la izquierda, hielo a la derecha
  float lejos = (D + 11.) / 12.; vec2 b = gira(R, -cam.w * .6) / med.y * lejos * min(.64, 1.02 * med.y / med.x); bool alta = med.x < med.y * .9;
  float corte = b.x + b.y * .14 + (vn(vec2(b.y * .8, t * .22)) - .5) * .11 + (vn(vec2(b.y * 3., t * .5 + .4)) - .5) * .035, lado = smoothstep(-.012, .012, corte);
  vec2 tira = vec2(960. / 2048., 1.); vec3 F = textureLod(cf, (alta ? vec2(.76, .60) : vec2(.80, .58)) + b * tira, 1.3).rgb, H = textureLod(ch, (alta ? vec2(.80, .62) : vec2(.65, .55)) + b * tira, 1.3).rgb;
  F = pow(F, vec3(1.35)) * vec3(1.05, .86, .72); float hl = dot(H, vec3(.3, .5, .2)); H = mix(vec3(hl) * vec3(.42, .72, 1.45), H * vec3(.5, .82, 1.3), .45); H = pow(H, vec3(1.25)) * 1.05;
  vec3 c = mix(F, H, lado); float brillo = cae(tau.x, 5.) * (1. - lado) + cae(tau.y, 5.) * lado + g3; c *= .46 + .26 * brillo;
  float veta = abs(corte); c += (vec3(1., .42, .16) * (1. - lado) + vec3(.2, .5, 1.) * lado) * (exp(-veta * 34.) * .55 + exp(-veta * 9.) * .12) + vec3(1., .95, 1.) * exp(-veta * 230.) * .7;
  // rayos de luz que nacen detrás del tambor
  float an = atan(R.y, R.x), ray = pow(vn(vec2(an * .477 + t * .02, .31 + t * .05)), 2.) * 2.4 * exp(-length(R) / m * 1.7); c += mix(vec3(1., .40, .10), vec3(.18, .48, 1.), lado) * ray * (.22 + .6 * brillo);
  // ── Nubes que la cámara atraviesa al caer
  for (int j = 0; j < 4; j++) { float z = float(j) * 1.75 + 1.3, d = D - z; if (d < .06) continue; vec2 e = R / med.y * d * .34 + vec2(float(j) * .37, float(j) * .61); float n = vn(e) * .7 + vn(e * 2.7 + .3) * .3, hueco = smoothstep(.10, .62, length(R / m) * d * .30), nu = smoothstep(.50, .74, n) * smoothstep(0., .9, d) * smoothstep(8.5, 5., d) * hueco; c = mix(c, mix(vec3(.62, .13, .05), vec3(.10, .24, .66), lado) * (.16 + .8 * smoothstep(.45, .85, vn(e + vec2(.02, -.03)))), nu * .85); }
  // ── El tambor del dueño
  vec2 i = gira(R, -cam.w) / cam.z + ANCLA, v = i - PARCHE, q = vec2(dot(v, vec2(-.98400, .17829)) / 179.47, dot(v, vec2(-.17829, -.98400)) / 193.6); float r = length(q), h = 0.; vec2 pend = vec2(0.), uv = i / CAJA;
  if (r < 1.21) { h = parche(q); vec2 e = vec2(.03, 0.); pend = (vec2(parche(q + e.xy), parche(q + e.yx)) - h) / .03; uv += (vec2(-.90, .30) * h * 17. + v * h * .035) / CAJA; } // el eje del tambor mira a la izquierda y abajo
  float dentro = step(0., min(min(uv.x, uv.y), min(1. - uv.x, 1. - uv.y))), som = textureLod(tam, clamp(uv + vec2(.0, -.03), 0., 1.), 5.).a * dentro; c *= 1. - .55 * som; // el aire de detrás se oscurece: el tambor pesa
  float fA = .55 + .9 * cae(tau.x, 6.) + .7 * g3, hA = .55 + 1.1 * cae(tau.y, 6.) + .7 * g3; // luz de cada lado
  if (dentro > .5) { vec4 x = texture(tam, uv, -.4); if (x.a > .01) {
    vec2 o = vec2(1.6, 0.) / CAJA; vec3 lu = vec3(.3, .5, .2); float l = dot(x.rgb, lu); vec2 re = vec2(dot(texture(tam, uv + o.xy).rgb, lu) - l, dot(texture(tam, uv + o.yx).rgb, lu) - l) * 5.;
    float a1 = textureLod(tam, uv + vec2(-.034, -.010), 3.6).a, a2 = textureLod(tam, uv + vec2(.034, -.014), 3.6).a, oro = smoothstep(.36, .60, x.g / max(x.r, .02)) * smoothstep(.12, .4, x.r);
    vec3 b0 = pow(x.rgb, vec3(1.12)); vec3 s = b0 * .80; // tal como lo pintó, un punto más bajo para que la luz de la escena mande
    s *= mix(vec3(1.), vec3(.60, .74, 1.12), smoothstep(380., 700., i.x) * .75); s *= 1. - .5 * smoothstep(620., 960., i.y);
    float ci = clamp(.5 - re.x * 1.2 + (400. - i.x) / 1500., 0., 1.), cd = clamp(.42 + re.x * 1.2 + (i.x - 400.) / 700., 0., 1.); s += b0 * (vec3(1., .60, .34) * ci * (fA - .3) * .6 + vec3(.26, .52, 1.) * cd * (hA - .3) * .7);
    s += vec3(1., .52, .16) * pow(1. - a1, 1.5) * fA * .85 + vec3(.26, .62, 1.) * pow(1. - a2, 1.5) * hA * 1.35; // filo de luz de cada mundo
    if (r < 1.21) { float lz = dot(pend, vec2(.55, .55)) * .16; s *= 1. + clamp(lz, -.5, .7); s += vec3(1., .8, .55) * pow(clamp(lz * 1.6, 0., 1.), 2.) * .8; // la onda, con su luz y su sombra
      float hie = smoothstep(-.10, .10, q.x * -1. - .02) * smoothstep(-.02, .10, tau.y), car = .22 * smoothstep(.15, .5, t) + .5 * smoothstep(-.01, .03, tau.x) + .45 * smoothstep(-.01, .03, tau.y), pul = car + 1.7 * cae(tau.x, 6.) * (1. - hie) + 1.7 * cae(tau.y, 6.) + 1.7 * cae(tau.z, 3.), emb = oro * smoothstep(.66, .56, r);
      float vi = .78 + .44 * vn(vec2(i.x * .004, i.y * .004 + t * .9)); vec3 lu2 = mix(fuego(.30 + .25 * pul * vi), hielo(.30 + .25 * pul * vi), hie); s = mix(s, s * .4 + lu2 * (.55 + l * .9) * min(pul, 1.7), emb * min(1., .35 + pul)); s += mix(vec3(1., .34, .06), vec3(.12, .46, 1.), hie) * exp(-r * r * 5.) * pul * .22;
      s += lu2 * oro * smoothstep(.6, .8, r) * smoothstep(1., .9, r) * (cae(tau.x - .05, 7.) + cae(tau.y - .05, 7.) + cae(tau.z, 3.)) * .9; } // el fuego corre también por la greca
    c = mix(c, s, x.a); } }
  // ── Bruma a los pies, que se levanta con cada golpe
  float su = P.y / med.y, sube = .10 * (cae(tau.x, 2.6) + cae(tau.y, 2.6) + cae(tau.z, 2.)), n = vn(vec2(P.x / m * .30 + t * .05, su * .55 - t * .06)) * .6 + vn(vec2(P.x / m * .8 - t * .07, su * 1.5 + t * .05)) * .4, bru = smoothstep((alta ? .74 : .84) - sube, (alta ? .98 : 1.08) - sube, su + (n - .5) * .5) * smoothstep(3.4, 1., D);
  float la = smoothstep(-.35, .35, R.x / med.x + (n - .5) * .3); c = mix(c, mix(vec3(.40, .15, .09), vec3(.08, .17, .42), la) * (.10 + 2.1 * n * n * n) * (1. + .9 * brillo), bru * .94);
  // ── Las mazas y el fogonazo de cada golpe
  vec2 A0 = toque + vec2(-1.05, .55) * m * 1.15, A1 = toque + vec2(1.15, -.62) * m * 1.15; c += maza(P, A0, toque, tau.x, 0., m) + maza(P, A1, toque, tau.y, 1., m) + maza(P, A0, toque, tau.z, 0., m) + maza(P, A1, toque, tau.z, 1., m);
  vec2 f = (P - toque) / m; float fl = length(f), pic = pow(abs(cos(atan(f.y, f.x) * 3. + .5)), 18.); vec3 des = vec3(1., .62, .26) * (cae(tau.x, 21.) + cae(tau.z, 15.)) + vec3(.34, .70, 1.) * (cae(tau.y, 21.) + cae(tau.z, 15.)); c += des * (exp(-fl * 11.) * 1.6 + exp(-fl * 3.4) * .22 + pic * exp(-fl * 5.4) * .7);
  // ── ¡DUELO! 决斗
  if (letraOp > 0.) { vec2 z = (P - letra.xy - vec2(0., letra.w * .06)) / letra.zw * vec2(1.75, 1.45); c *= 1. - (alta ? .30 : .84) * exp(-dot(z, z) * .85) * letraOp; vec2 e = (P - letra.xy) / letra.zw + .5; if (min(e.x, e.y) > -.12 && max(e.x, e.y) < 1.12) { vec2 k = clamp(e, 0., 1.); c *= 1. - .78 * textureLod(tit, k, 5.).a * letraOp; if (k == e) { e.x += (vn(vec2(e.x * .5, e.y - t * 1.3)) - .5) * .012 * smoothstep(.30, .0, e.y); vec4 x = texture(tit, e, -.5); float ba = (e.x + e.y * .25) - (tau.y - .05) * 3.4, br = exp(-ba * ba * 90.) * smoothstep(0., .08, tau.y); vec3 s = x.rgb * (1. + 1.1 * cae(tau.y, 9.) + .5 * g3) + vec3(1., .97, .9) * br * .55; c = mix(c, s, x.a * letraOp); } } }
  sale = vec4(c, 1.); }`;

// Polvo, chispas y brasas: cada una es un cuadrado que nace en el parche y cae con su peso
const MOTAS_V = COMUN + /* glsl */ `
in vec2 p; uniform vec3 G; out vec2 u; flat out vec4 tono; flat out float clase;
void main(){ float n = float(gl_InstanceID), k = mod(n, 3.); vec4 a = az4(n), b = az4(n + 501.3); float x = k < .5 ? tau.x : k < 1.5 ? tau.y : tau.z; bool polvo = a.w < .22; float vida = polvo ? .55 + .5 * b.x : .32 + .75 * b.x * b.x, v = x / vida; clase = polvo ? 1. : 0.; u = p;
  if (x <= 0. || v >= 1.) { gl_Position = vec4(9.); return; }
  float ang = a.x * 6.2832, ra = polvo ? .95 + .25 * a.y : sqrt(a.y) * .8, fz = k > 1.5 ? 1.35 : 1.; vec2 q = vec2(cos(ang), sin(ang)) * ra, o = PARCHE + q * vec2(185., 196.), eje = vec2(-.80, -.05);
  float roz = polvo ? 5.5 : 2.2, ro = (1. - exp(-x * roz)) / roz, ve = (polvo ? 380. + 420. * b.y : 520. + 1500. * b.y * b.y) * fz; vec2 vel = (q * 1.05 + eje * (.25 + .7 * b.z) + vec2(0., -.42)) * ve, pos = o + vel * ro + vec2(0., (polvo ? 120. : 1500.) * x * x * .5), dv = vel * exp(-x * roz) + vec2(0., (polvo ? 120. : 1500.) * x);
  float cerca = 1. + (.4 + 2.2 * b.w * b.w) * ro * 2.2; vec2 S = cam.xy + gira((pos - ANCLA) * cerca, cam.w) * cam.z; float m = min(med.x, med.y), tam = polvo ? m * (.07 + .15 * b.w) * (.45 + 1.7 * sqrt(v)) : m * (.0035 + .0075 * b.w) * cerca * (1. - v * .5);
  vec2 d = polvo ? vec2(1., 0.) : normalize(gira(dv, cam.w)); float lar = polvo ? 1. : 1. + min(length(dv) * cam.z * .013 / (tam + 1.) * 2., 9.); if (polvo) d = gira(d, a.z * 6. + x); S += d * p.x * tam * lar + vec2(-d.y, d.x) * p.y * tam;
  float ice = k > 1.5 ? step(.5, a.z) : k; vec3 c = ice < .5 ? fuego(1. - v * .75) : hielo(1. - v * .75); float op = polvo ? (1. - v) * smoothstep(0., .12, v) * .62 : smoothstep(1., .55, v) * 1.6; tono = vec4(polvo ? mix(ice < .5 ? vec3(.95, .50, .26) : vec3(.42, .62, 1.), vec3(.74, .62, .56), .35) * (.3 + .9 * exp(-x * 7.)) : c, op);
  gl_Position = vec4(S.x / med.x * 2. - 1., 1. - S.y / med.y * 2., 0., 1.); }`;
const MOTAS_F = COMUN + /* glsl */ `
in vec2 u; flat in vec4 tono; flat in float clase; out vec4 sale;
void main(){ float r = dot(u, u); if (r > 1.) discard; if (clase > .5) { float a = (1. - r) * (1. - r) * smoothstep(.22, .75, vn(u * .22 + tono.xy)) * tono.a * 1.5; sale = vec4(tono.rgb * a, a); } else sale = vec4(tono.rgb * (exp(-r * 5.) * 1.2 + (1. - r) * .25) * tono.a, 0.); }`;

const GRIETA = /* glsl */ `
uniform vec4 raja; // dirección a lo largo (xy), abertura y hasta dónde ha corrido
float dientes(float x, float s){ float i = floor(x), f = x - i; return mix(az(i + s), az(i + 1. + s), f) - .5; }
float zig(float a){ return dientes(a * 6.5 + .5, 3.) * .15 + dientes(a * 21., 40.) * .042 + dientes(a * 61., 90.) * .012; }
`;
const LENTE = COMUN + GRIETA + /* glsl */ `
uniform sampler2D foto; uniform float estela, viva; out vec4 sale;
vec2 aFoto(vec2 P){ return clamp(vec2(P.x / med.x, 1. - P.y / med.y), .001, .999); }
float corro(vec2 f, float x, float vel, out float per){ per = 0.; if (x < 0. || x > .75) return 0.; float r = length(f), R = .16 + (1. - exp(-x * 3.2)) * vel, d = (r - R) / (.05 + .10 * x); per = exp(-d * d); return -d * per * exp(-x * 3.4); } // anillo de aire que dobla la luz
void main(){
  vec2 P = gl_FragCoord.xy / dens; P.y = med.y - P.y; float m = min(med.x, med.y); vec2 di = raja.xy, no = vec2(di.y, -di.x), rel = (P - toque) / m; float al = dot(rel, di), g = raja.z * (1. - .30 * al);
  // Las dos mitades: cada una se aparta hacia su lado y enseña lo de debajo
  float dis = dot(rel, no), sI = dis + g - zig(al), sD = dis - g - zig(al); bool izq = sI < 0., der = sD >= 0.; vec2 Q = izq ? rel + no * g : rel - no * g; vec3 c = vec3(0.); float a = 1.;
  if (izq || der) {
    float p1, p2, p3; vec2 el = vec2(1.06, .98), f = Q * el; float o1 = corro(f, tau.x, 1.5, p1), o2 = corro(f, tau.y, 1.5, p2), o3 = corro(f, tau.z, 2.2, p3); vec2 dr = normalize(f + 1e-4), dob = dr * (o1 + o2 + o3 * 1.5) * .055;
    vec2 base = Q + dob; float ju = az(dot(gl_FragCoord.xy, vec2(.0671, .00583))) - .5; vec3 su = vec3(0.), pe = vec3(0.); float dis2 = length(o1 + o2 + o3) * .02;
    for (int i = 0; i < 9; i++) { float k = (float(i) + .5 + ju) / 9.; vec3 w = vec3(smoothstep(0., .4, 1. - k), 1. - abs(k - .5) * 1.4, smoothstep(0., .4, k)); vec2 S = base * (1. - estela * k) + dr * dis2 * (k - .5); su += textureLod(foto, aFoto(S * m + toque), 0.).rgb * w; pe += w; } c = su / pe;
    vec2 U = aFoto(base * m + toque); vec3 re = vec3(0.); for (int i = 0; i < 4; i++) { vec2 e = vec2(i < 2 ? -1. : 1., (i & 1) == 0 ? -1. : 1.); re += max(textureLod(foto, U + e * .008, 3.).rgb - .72, 0.) * .42 + max(textureLod(foto, U + e * .025, 4.6).rgb - .62, 0.) * .42 + max(textureLod(foto, U + e * .06, 6.).rgb - .55, 0.) * .36; } c += re * .5; // resplandor
    c += (vec3(1., .5, .2) * p1 * cae(tau.x, 5.) + vec3(.3, .65, 1.) * p2 * cae(tau.y, 5.) + vec3(.8, .6, 1.) * p3 * cae(tau.z, 4.)) * .38;
    // La grieta: corre desde el centro del parche; roja a un lado, azul al otro, blanca dentro. Con ramas
    float qa = dot(Q, di), s = dot(Q, no) - zig(qa), lar = raja.w, vv = smoothstep(lar, lar * .6 - .02, abs(qa)) * step(.001, lar), pu = .8 + .4 * vn(vec2(qa * .7 + t * 1.7, t * 2.3)), ds = abs(s), an = .0022 + .006 * viva; vec3 tinte = s < 0. ? vec3(1., .30, .05) : vec3(.10, .44, 1.);
    c += (tinte * (exp(-ds * 16.) * .85 + exp(-ds * 5.) * .16) + mix(tinte, vec3(1.), .8) * smoothstep(an * 2., an * .4, ds) * 1.8) * vv * pu * (.30 + viva);
    for (int j = 0; j < 9; j++) { float fj = float(j), a0 = fj * .698 + (az(fj + 5.) - .5) * .5, L = lar * (.24 + .34 * az(fj + 9.)); vec2 dj = vec2(cos(a0), sin(a0)); float x = dot(Q, dj), y = dot(Q, vec2(-dj.y, dj.x)) - dientes(x * 15., fj * 31.) * .085 * smoothstep(0., .12, x) - dientes(x * 47., fj * 57.) * .02; if (x > 0. && x < L) { float gr = an * (1. - x / L), dy = abs(y); vec3 ti = dj.x < 0. ? vec3(1., .34, .06) : vec3(.12, .48, 1.); c += (ti * exp(-dy * 34.) * .6 * (1. - x / L) + mix(ti, vec3(1.), .75) * smoothstep(gr * 2. + .0008, gr * .3, dy) * 1.4 * smoothstep(0., .35, 1. - x / L)) * pu * (.25 + viva); } }
    if (g > .0005) { float bo = izq ? -sI : sD; c += (izq ? vec3(1., .42, .10) : vec3(.18, .56, 1.)) * (exp(-bo * 20.) * 1.5 + exp(-bo * 5.) * .35) + vec3(1.) * exp(-bo * 150.); }
    vec2 vi = P / med - .5; c *= 1. - .9 * dot(vi, vi) * .9; float mx = max(c.r, max(c.g, c.b)); c = mix(c, vec3(mx), smoothstep(1.1, 3.4, mx) * .8); c *= (mx < .7 ? mx : 1. - .3 * exp((.7 - mx) / .42)) / max(mx, .001);
  } else { // el hueco: plasma en los bordes y, dentro, los dragones
    float n = vn(vec2(al * .9 + t * .8, dis * 1.6 - t * 1.4)), n2 = vn(vec2(al * 2.6 - t * 2., dis * 4. + t)), ro = (n - .5) * .16 + (n2 - .5) * .07, eI = max(sI + ro, 0.), eD = max(-sD + ro, 0.), fi = exp(-eI * 15.), fh = exp(-eD * 15.), lu = exp(-raja.z * 13.); c = fuego(fi * 1.15) * fi * 1.25 + hielo(fh * 1.15) * fh * 1.25 + vec3(1., .94, 1.) * lu; a = clamp(max(fi, fh) * 1.1 + lu * 1.2, 0., 1.); c *= mix(1., a, .5); }
  sale = vec4(min(c, 1.) * (a < 1. ? min(1., a * 1.2) : 1.), a); }`;

// Esquirlas: cascotes del parche, cada uno con su forma, su canto y su vuelta en el aire. Cada uno se pinta ESTELAS veces en instantes muy seguidos: eso es su desenfoque de movimiento.
// En `p`: x, la esquina (6, el centro); y, la cara: 0 delante, 1 detrás, 10 + 2·lado (+1 si es la de atrás), el canto.
const ESTELAS = 12, CASCOTES = 72, ESQ_V = COMUN + GRIETA + /* glsl */ `
in vec2 p; uniform float x3; out vec2 u; flat out vec3 nor; flat out vec3 que; out float op, bor;
vec2 punta(float i, float n){ if (i > 5.5) return vec2(0.); vec3 h = az4(n * 7.7 + i * 3.1).xyz; float a = (i + (h.x - .5) * .95) * 1.0472; return vec2(cos(a), sin(a)) * (.50 + .62 * h.y * h.y + .16 * h.z); }
vec3 vuelta(vec3 v, vec3 e, float a){ return v * cos(a) + cross(e, v) * sin(a) + e * dot(e, v) * (1. - cos(a)); }
void main(){ float id = float(gl_InstanceID), n = floor(id / ${ESTELAS}.), j = id - n * ${ESTELAS}., m = min(med.x, med.y); vec4 a = az4(n + 90.), b = az4(n + 911.), h = az4(n + 377.); float x = x3 - .03 - a.w * .045 - (${ESTELAS - 1}. - j) * .0021 * clamp((.008 + .046 * pow(b.w, 3.2)) / .028, .28, 1.), la = b.x < .5 ? -1. : 1.; if (x < 0.) { gl_Position = vec4(9.); return; }
  vec2 di = raja.xy, no = vec2(di.y, -di.x); float al = (a.x - .5) * 2.3; al *= abs(al) * .5 + .5; vec2 o = di * al + no * (zig(al) + la * .06 * a.y), vel = no * la * (.35 + 1.5 * a.z) + di * (al * .9 + (b.y - .5) * .7) + vec2(0., -.38); float ro = (1. - exp(-x * 1.7)) / 1.7, z = 1. + (.35 + 3.2 * b.z * b.z * b.z) * x * 2.1, tam = .008 + .046 * pow(b.w, 3.2);
  vec2 lar = vec2(.62 + .85 * h.x, 1.05 - .4 * h.x); float gr = (.13 + .20 * h.y) * tam, lado = floor((p.y - 10.) * .5), tras = p.y > 9.5 ? p.y - 10. - lado * 2. : p.y; vec2 pu = punta(p.x, n) * lar * tam; pu = gira(pu, h.z * 6.28);
  vec3 N = vec3(0., 0., tras > .5 ? -1. : 1.); if (p.y > 9.5) { vec2 e = gira((punta(mod(lado + 1., 6.), n) - punta(lado, n)) * lar, h.z * 6.28); N = normalize(vec3(e.y, -e.x, 0.)); }
  vec3 eje = normalize(vec3(a.y - .5, b.y - .5, (h.w - .5) * .7) + .001), v = vec3(pu, tras > .5 ? -gr : gr); float w = (3.5 + 13. * h.w) * (a.z < .5 ? -1. : 1.) * x; v = vuelta(v, eje, w); nor = vuelta(N, eje, w);
  u = (toque + (o + pu) * m) / med; vec2 S = toque + (o + vel * ro + vec2(0., 1.5) * x * x + v.xy * (1. + v.z * 5.)) * z * m; que = vec3(la, p.y > 9.5 ? 1. : tras > .5 ? 2. : 0., h.x); op = (.12 + .20 * j / ${ESTELAS - 1}.) * smoothstep(.72, .48, x); bor = p.x > 5.5 ? 0. : 1.;
  gl_Position = vec4(S.x / med.x * 2. - 1., 1. - S.y / med.y * 2., 0., 1.); }`;
const ESQ_F = COMUN + /* glsl */ `
in vec2 u; flat in vec3 nor, que; in float op, bor; uniform sampler2D foto; out vec4 sale;
void main(){ vec3 N = normalize(nor), k = que.x < 0. ? vec3(1., .42, .10) : vec3(.20, .56, 1.), c = textureLod(foto, vec2(u.x, 1. - u.y), 1.).rgb; float gr = vn(u * 5. + que.z), f = max(dot(N, vec3(-.62, .50, .60)), 0.), h = max(dot(N, vec3(.62, -.50, .60)), 0.), br = pow(max(N.z, 0.), 26.);
  if (que.y > .5) c = que.y > 1.5 ? vec3(.16, .055, .035) * (.6 + gr) : mix(vec3(.34, .15, .07), vec3(.62, .36, .18), gr); // por detrás, madera; el canto, cuero y laca
  c = c * (.40 + vec3(1.15, .72, .44) * f + vec3(.42, .70, 1.15) * h) + k * (.10 + .55 * pow(1. - abs(N.z), 3.)) * (que.y > .5 ? .55 : .35) + k * br * .22; c *= mix(1., .82 + .36 * gr, bor);
  sale = vec4(min(c, 1.), 1.) * op; }`;
const CASCOTE = (() => { const l = []; for (let i = 0; i < 6; i++) { const k = (i + 1) % 6, c = 10 + i * 2; l.push(6, 0, i, 0, k, 0, 6, 1, k, 1, i, 1, i, c, i, c + 1, k, c, k, c, i, c + 1, k, c + 1); } return l; })();

/** Ruido suave que se repite, 256×256: con él se hacen las nubes, el fuego y la bruma sin cargar el móvil. */
export function ruidoBase() {
  const N = 256, d = new Uint8Array(N * N * 4), s = (v) => v * v * (3 - 2 * v); let semilla = 7; const az = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const capas = [4, 8, 16, 32, 64].map((n) => ({ n, v: Float32Array.from({ length: n * n }, az) }));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0, p = 1, q = 0; for (const { n, v } of capas) { const fx = (x * n) / N, fy = (y * n) / N, i = fx | 0, j = fy | 0, a = s(fx - i), b = s(fy - j), i1 = (i + 1) % n, j1 = (j + 1) % n; t += p * ((v[j * n + i] * (1 - a) + v[j * n + i1] * a) * (1 - b) + (v[j1 * n + i] * (1 - a) + v[j1 * n + i1] * a) * b); q += p; p *= 0.55; } const w = Math.max(0, Math.min(1, (t / q - 0.5) * 1.7 + 0.5)) * 255; d.set([w, w, w, 255], (y * N + x) * 4); }
  return d;
}

export class EscenaTambor {
  /** Lanza un error si no hay WebGL2 o el sombreador no compila: Cinematica.jsx pone entonces el vídeo de siempre. */
  constructor(lienzo) {
    const gl = (this.gl = lienzo.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" })); if (!gl || !fotos) throw new Error("sin tambor"); this.lienzo = lienzo;
    this.progs = [[PLANO, ESCENA], [MOTAS_V, MOTAS_F], [PLANO, LENTE], [ESQ_V, ESQ_F]].map(([v, f]) => this.programa(v, f));
    const malla = (l) => { const b = gl.createBuffer(), a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return a; };
    this.cuadro = malla([-1, -1, 1, -1, -1, 1, 1, 1]); this.tri = malla(CASCOTE);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); const tex = (i, foto, borde, chica) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); if (foto) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ruidoBase()); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, chica || gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, borde], [gl.TEXTURE_WRAP_T, borde]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; };
    tex(0, fotos[0], gl.CLAMP_TO_EDGE); tex(1, fotos[1], gl.CLAMP_TO_EDGE); tex(2, fotos[2], gl.MIRRORED_REPEAT); tex(3, fotos[3], gl.MIRRORED_REPEAT); tex(4, null, gl.REPEAT);
    this.foto = gl.createTexture(); this.marco = gl.createFramebuffer(); this.calidad = 1; this.medir();
  }
  programa(v, f) {
    const gl = this.gl, p = gl.createProgram(); for (const [c, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(c); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`tambor: ${gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" ")}`);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    gl.useProgram(p); ["tam", "tit", "cf", "ch", "ruido", "foto"].forEach((n, i) => u[n] && gl.uniform1i(u[n], i)); return { p, u };
  }
  /** Como mucho, un millón de puntos: en una pantalla grande se pinta algo más pequeño. */
  medir() {
    const gl = this.gl, W = (this.W = this.lienzo.clientWidth || 1), H = (this.H = this.lienzo.clientHeight || 1); this.dens = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.05e6 / (W * H))) * this.calidad; if (W * H > 1.05e6) this.dens = Math.min(1, Math.sqrt(1.5e6 / (W * H))) * this.calidad;
    const w = (this.lienzo.width = Math.round(W * this.dens)), h = (this.lienzo.height = Math.round(H * this.dens)); this.w = w; this.h = h;
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.foto); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.marco); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.foto, 0);
  }
  /** Si el móvil no llega, menos puntos. */
  aligerar() { if (this.calidad > 0.6) { this.calidad *= 0.78; this.medir(); } }
  /** La escena en el segundo `t`. */
  pintar(t) {
    const gl = this.gl, { W, H } = this, alta = W < H * 0.9, m = Math.min(W, H), tau = [t - G1, t - G2, t - G3], ex = (x, k) => (x < 0 ? 0 : Math.exp(-x * k)), sum = (f) => f(tau[0], 0) + f(tau[1], 1) + f(tau[2], 2);
    // La cámara: cae acelerando, choca, da un latigazo con cada golpe y no deja de acercarse
    const e = Math.min(1, Math.max(0, t / G1)), D = 1 + 5 * (1 - e) ** 1.3, tras = Math.max(0, t - G1), latigo = sum((x, i) => ex(x, 7.5) * Math.cos(x * 21) * [0.10, 0.085, 0.17][i]), base = alta ? W / 590 : Math.min(H / 545, W / 760);
    const esc = (base / D) * (1 + latigo + tras * 0.045 + 0.35 * Math.max(0, tau[2]) ** 1.5), giro = 0.42 * (1 - e) ** 1.6 + sum((x, i) => ex(x, 6) * Math.cos(x * 24) * [-0.035, 0.035, 0.05][i]) + 0.012 * Math.sin(tras * 2.2);
    const tiembla = (s) => sum((x, i) => ex(x, 6.5) * Math.sin(x * (71 + s * 17) + i * 2 + s) * [0.022, 0.022, 0.04][i]) * m, cx = W * (alta ? 0.545 : 0.5) + tiembla(0) - (1 - e) * m * 0.06, cy = H * (alta ? 0.405 : 0.43) + tiembla(1) + (1 - e) ** 2 * m * 0.12;
    const c = Math.cos(giro), s = Math.sin(giro), dx = (302.96 - 400) * esc, dy = (319.16 - 300) * esc, toque = [cx + c * dx - s * dy, cy + s * dx + c * dy];
    // El título cae justo con el segundo golpe
    const y = tau[1] + 0.07, ent = Math.min(1, Math.max(0, y / 0.07)), an = (alta ? W * 0.97 : Math.min(W * 0.52, H * 1.12)) * (1 + 1.5 * (1 - ent) ** 2 - 0.06 * ex(tau[1], 9) * Math.cos(tau[1] * 30) + Math.max(0, tau[1]) * 0.05), letra = [W * 0.5 + tiembla(2) * 0.5, (alta ? H * 0.775 : H * 0.925 - Math.min(W * 0.52, H * 1.12) * 0.235) + tiembla(3) * 0.5, an, (an * 469) / 996];
    const abre = Math.max(0, tau[2] - 0.09), hueco = abre <= 0 ? 0 : 0.012 + 1.15 * (abre / 0.36) ** 2.1 * Math.max(1, (W / m) * 0.62), corre = 0.16 * Math.min(1, Math.max(0, tau[1] / 0.07)) + 0.05 * Math.max(0, tau[1]) + (tau[2] < 0 ? 0 : 2.4 * Math.min(1, tau[2] / 0.10)), [lx, ly] = alta ? [W, H * 0.3] : [W * 0.6, H], ll = Math.hypot(lx, ly); // la grieta corre por la diagonal del campo (campo.js, EJE)
    const pon = ({ p, u }) => { gl.useProgram(p); const f = (n, ...v) => u[n] && gl[`uniform${v.length}f`](u[n], ...v); f("med", W, H); f("dens", this.w / W); f("t", t); f("tau", ...tau); f("cam", cx, cy, esc, giro); f("toque", ...toque); f("raja", lx / ll, ly / ll, hueco, corre); return f; }, [pe, pm, pl, pq] = this.progs;
    gl.viewport(0, 0, this.w, this.h); gl.bindFramebuffer(gl.FRAMEBUFFER, this.marco); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); gl.disable(gl.BLEND); gl.bindVertexArray(this.cuadro);
    let f = pon(pe); f("D", D); f("letra", ...letra); f("letraOp", y < 0 ? 0 : ent * ent); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (tau[0] > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pon(pm); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 420); gl.disable(gl.BLEND); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, this.foto); gl.generateMipmap(gl.TEXTURE_2D);
    f = pon(pl); f("estela", (t < G1 ? 0.30 * e ** 3 : 0) + sum((x, i) => ex(x, 13) * [0.17, 0.15, 0.3][i])); f("viva", 0.10 * ex(tau[1], 2) + 0.95 * ex(tau[2], 0.8)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (tau[2] > 0.03) { gl.bindVertexArray(this.tri); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); f = pon(pq); f("x3", tau[2]); gl.drawArraysInstanced(gl.TRIANGLES, 0, CASCOTE.length / 2, CASCOTES * ESTELAS); gl.disable(gl.CULL_FACE); }
  }
  soltar() { if (!this.gl) return; this.gl.getExtension("WEBGL_lose_context")?.loseContext(); this.gl = null; this.lienzo.width = this.lienzo.height = 1; }
}

// Lo que el campo del duelo no trae: los dragones respiran (el pecho se hincha y la cabeza cabecea) y, por delante, copos y brasas grandes, cerca de la cámara. `vivaz` lo apaga antes de pasar al duelo.
const ALIENTA = /* glsl */ `uniform float vivaz;
vec2 alienta(vec2 q, float k){ float w = t * (k > .5 ? 1.75 : 2.05) + k * 1.6, b = sin(w), s = sin(w - .9); vec2 A = vec2(1., 1.7778), pe = k > .5 ? vec2(.40, .20) : vec2(.62, .74), ca = k > .5 ? vec2(.62, .24) : vec2(.45, .66), d = (q - pe) * A, e = (q - ca) * A;
  q -= (q - pe) * exp(-dot(d, d) * 11.) * .022 * b * vivaz; return q - vec2(k > .5 ? .0022 : -.0022, .0048) * s * exp(-dot(e, e) * 26.) * vivaz; }
vec3 mundo(vec2 q, float k){ q = alienta(q, k); `;
const CERCA = /* glsl */ `uniform float t, vivaz;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ float u = min(res.x, res.y), d = linea(); vec2 p = vec2(gl_FragCoord.x, gl_FragCoord.y) / u; vec3 c = vec3(0.);
  for (float i = 0.; i < 4.; i++) { float e = 3.1 + i * i * 1.15, pr = 1. / e; for (float k = 0.; k < 2.; k++) { // k: 0, brasas que suben a tirones; 1, nieve que cae ladeada
    float s = smoothstep(-.10 * u, .16 * u, k > .5 ? d : -d); if (s <= 0.) continue; vec2 v = k > .5 ? vec2(-.16, -.34) : vec2(.10, .42), q = p + vec2(sin(t * (.9 + i * .2) + p.y * 3. + i * 2.) * .035, 0.) - v * t * (.75 + .9 * pr * 3.); vec2 g = q * e + i * 7.3 + k * 31., n = floor(g); float h = az(n + i * 17. + k * 5.), h2 = fract(h * 91.7), h3 = fract(h * 517.3); if (h < .52) continue;
    vec2 r = fract(g) - vec2(.28 + .44 * h2, .28 + .44 * h3), dir = normalize(v); float a = dot(r, dir), b = dot(r, vec2(-dir.y, dir.x)), ta = (.018 + .030 * h2) * (i < .5 ? 1.5 : 1.), l = length(vec2(a / (k > .5 ? 1.5 : 2.4), b)) / ta, luz = i < .5 ? smoothstep(1.25, .35, l) * .30 : exp(-l * l * 1.8) * .85;
    c += (k > .5 ? vec3(.74, .88, 1.) : mix(vec3(1., .30, .04), vec3(1., .78, .34), exp(-l * l * 2.))) * luz * s * (k > .5 ? 1. : .55 + .6 * sin(t * (6. + 9. * h2) + h * 60.)); } }
  gl_FragColor = vec4(c * vivaz, 0.); }`;

/** El campo del duelo de verdad (campo.js, con sus láminas mundo-fuego y mundo-hielo y su frontera), en su propio lienzo: es lo que descubre el tambor al rajarse y donde cae el VS. Como lo pinta el mismo código, el duelo empieza sin que se note. */
export class Mundo {
  constructor(lienzo, desdeNegro) {
    const { T, Campo, l } = campo; this.lienzo = lienzo; const r = (this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" })); if (!r.capabilities.isWebGL2) throw new Error("sin WebGL2"); r.setClearColor(0x05030f, 1);
    this.escena = new T.Scene(); this.camara = new T.Camera(); const c = (this.campo = new Campo({ camara: this.escena, pedir() {} }, "./", true)), u = c.u; c.pide = "v"; // quieto al montarlo: sin vídeos
    const tex = (i) => { const x = new T.Texture(i); x.generateMipmaps = false; x.minFilter = T.LinearFilter; x.needsUpdate = true; return x; }; u.mundoF.value = tex(l[0]); u.mundoH.value = tex(l[1]); u.grieta.value = tex(l[2]); u.grieta.value.wrapS = T.RepeatWrapping; u.hayG.value = 1; u.vivaz = { value: 1 };
    const m = c.suelo.material; m.fragmentShader = m.fragmentShader.replace("vec3 mundo(vec2 q, float k){ ", ALIENTA);
    const cerca = (this.cerca = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: campo.LINEA + CERCA, uniforms: u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, toneMapped: false }))); cerca.frustumCulled = false; cerca.renderOrder = 20; this.escena.add(cerca);
    c.abrir(true); c.quieto = false; u.sube.value = desdeNegro ? 0 : 1; this.calidad = 1; this.medir(); this.pintar(TAMBOR.video, 0); if (r.getContext().isContextLost() || r.info.programs.some((p) => p.diagnostics && !p.diagnostics.runnable)) throw new Error("mundo"); // se compila y sube todo ahora, no a mitad de la escena
  }
  medir() { const W = this.lienzo.clientWidth || 1, H = this.lienzo.clientHeight || 1; this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(1.1e6 / (W * H))) * this.calidad); this.r.setSize(W, H, false); }
  aligerar() { if (this.calidad > 0.6) { this.calidad *= 0.8; this.medir(); } }
  golpe(f) { this.campo.golpe(f); this.campo.u.luz.value.setScalar(1 + f * 0.42); }
  /** `T`: el segundo de la escena. La cámara, que venía lanzada contra el tambor, frena hasta el encuadre exacto del duelo. */
  pintar(T, dt) {
    const { u } = this.campo, x = Math.max(0, T - TAMBOR.golpes[2]), y = T - TAMBOR.pasos[1] - 0.26, g = y > 0 ? Math.exp(-y * 6) : 0, fin = Math.min(1, Math.max(0, (TAMBOR.acaba + 0.3 - T) / 0.5)), zoom = 1 + 0.26 * Math.exp(-x * 2.1) * (1 - x / 6 > 0 ? 1 : 0) + 0.035 * g; u.vivaz.value = fin * fin * (3 - 2 * fin);
    this.lienzo.style.transform = zoom > 1.0006 ? `translate(${(Math.sin(y * 74) * g * 1.1).toFixed(2)}%, ${(Math.cos(y * 61) * g * 1.1).toFixed(2)}%) scale(${zoom.toFixed(4)})` : "none"; this.campo.mover(T + 3, dt, this.lienzo); this.r.render(this.escena, this.camara);
  }
  /** Tapa el paso al duelo, que monta el mismo campo por debajo: espera a que esté (`.vj-duelo`), le da tiempo a encenderse y se deshace en él. Cuenta fotogramas, no reloj: en un móvil lento tampoco se ve el hueco. */
  despedir(sitio) {
    const c = this.lienzo; c.className = "vj-relevo"; sitio.append(c); this.medir(); let antes = performance.now(), espera = 0, q = 0, T = TAMBOR.acaba + 0.4; this.pintar(T, 0);
    const paso = (ahora) => {
      const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000)); antes = ahora; T += dt; const duelo = !!sitio.querySelector(":scope > .vj-duelo"); if (duelo) { q += dt; c.classList.add("es-debajo"); } else espera += dt;
      if (q > 0.95 || espera > 1.2 || !sitio.isConnected) { c.remove(); this.soltar(); return; }
      this.pintar(T, dt); c.style.opacity = Math.min(1, (0.95 - q) / 0.35, (1.2 - espera) / 0.3); requestAnimationFrame(paso);
    }; requestAnimationFrame(paso);
  }
  soltar() { if (!this.r) return; this.campo.soltar(); this.cerca.geometry.dispose(); this.cerca.material.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.r = null; }
}
