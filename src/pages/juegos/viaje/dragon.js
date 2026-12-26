// v54 · El dragón del dado, en relieve. Cuatro mallas con volumen (dragon-malla.bin): lo de atrás, el cuello con el anillo, el anillo de delante y la cabeza,
// cada una con su lámina y con lo que tapa la siguiente ya rellenado, así que al girar se ve moverse una parte sobre otra. La cabeza guarda dos posturas (cerrada y
// rugiendo) y la malla lleva de una a otra. Los bigotes y el chorro son cintas que siguen a la cabeza. Se genera con el guion de arte del dueño; coordenadas en anchos de lámina.
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector2, Vector3, Vector4 } from "three";
export const ALTO_DRAGON = 1.536;
const suave = (x) => x * x * (3 - 2 * x), lim = (x) => Math.min(1, Math.max(0, x));
const COMUN = /* glsl */ `uniform float t, inhala, sale, corta, boca, lumbre, tic, ruge; uniform vec2 giro; uniform vec3 cab, cabP; const vec3 EJE = vec3(.005, -.0906, .02), NUCA = vec3(-.035, .44, .02); const float FOCO = 2.3;
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 girar(vec3 p, vec3 g){ p.xy = rot(g.z) * p.xy; p.yz = rot(g.y) * p.yz; p.xz = rot(-g.x) * p.xz; return p; }
vec3 conCabeza(vec3 p){ return girar(p - NUCA, cab) + NUCA + cabP; }
vec3 enMundo(vec3 p){ return girar(p - EJE, vec3(giro, 0.)); }
vec2 proyecta(vec3 p){ return p.xy * FOCO / (FOCO - p.z) + EJE.xy; }`;
const V_CAPA = /* glsl */ `attribute vec2 abre, relieve; attribute vec3 cuerpo; uniform vec4 sitio; uniform float capa; varying vec2 v, vA, vB; varying vec3 N, N0, Q; varying float dentro, bola; ${COMUN}
void main(){
  vec2 a = position.xy, b = abre; float k = boca; vec3 p = vec3(mix(a, b, k), position.z), n = vec3(relieve, sqrt(max(0., 1. - dot(relieve, relieve)))); N0 = n; bola = 0.; dentro = 0.;
  if (capa > 2.5) { // cabeza: el hocico sube y la mandíbula cae; la melena flota
    dentro = cuerpo.x; p.z -= dentro * .05 * k; vec2 q = a - vec2(-.035, .40); float pelo = smoothstep(.10, .19, length(q * vec2(1., .8))) * smoothstep(-.12, .02, q.y), alto = smoothstep(.02, .2, q.y) * smoothstep(.09, .03, abs(q.x));
    p.xy += (pelo * vec2(sin(t * 2.7 + q.y * 17. + q.x * 9.), cos(t * 2.3 + q.x * 15.)) * .0075 + alto * vec2(sin(t * 3.1 + q.y * 14.) * .010, 0.)) * (1. + ruge * 1.6 + tic * 2.);
    p.y -= k * smoothstep(.16, .02, length((b - vec2(-.02, .25)) * vec2(1., 1.2))) * .010 * (.5 + .5 * sin(t * 33.)); // la mandíbula vibra al soplar
    p = conCabeza(p); n = girar(n, cab); }
  else {
    float s = cuerpo.x, lejos = smoothstep(.10, .27, distance(a, EJE.xy)), amp = (capa < .5 ? .017 : capa < 1.5 ? .010 : .012) * (1. + tic * .9), f = s * 7.5 - t * 1.75 + capa * 2.1; vec2 lado = vec2(-cuerpo.z, cuerpo.y);
    p.xy += lado * sin(f) * amp * lejos; p.z += cos(f * .9) * amp * 2.2 * lejos; n.xy += lado * cos(f) * amp * 9.; // la onda que recorre el cuerpo
    p += n * (.0045 * sin(t * 1.55 - s * 1.2) + .003) * lejos; // respira
    if (capa > .5 && capa < 1.5) { bola = exp(-pow((s - mix(.35, 1.75, inhala)) / .10, 2.)) * smoothstep(0., .15, inhala) * smoothstep(1., .9, inhala) + .35 * inhala * smoothstep(.55, 1.1, s) * (.6 + .4 * sin(s * 30. - t * 16.)) * (1. - corta); p += n * bola * .030; // la bola de fuego sube por la garganta e hincha el cuello
      float w = smoothstep(.30, .06, distance(a, NUCA.xy + vec2(.05, .10))); p = mix(p, conCabeza(p), w); }
    if (capa < .5 && a.y > .24) { float m = smoothstep(.10, .34, abs(a.x + .02)); p.xy += vec2(sin(t * 1.9 + a.x * 5.), cos(t * 1.6 + a.x * 3.)) * .013 * m; p.z += m * (.05 * sin(t * 1.3 + a.x * 4.) + .10 * ruge); } } // las garras tantean
  p = enMundo(p); n = normalize(girar(n, vec3(giro, 0.))); Q = p; N = n; vec2 d = proyecta(p);
  v = vec2(b.x + .5, (b.y + .768) / 1.536); vA = (vec2(a.x, -a.y) - sitio.xy) / sitio.zw; vA.y = 1. - vA.y; vB = (vec2(b.x, -b.y) - sitio.xy) / sitio.zw; vB.y = 1. - vB.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(d, 0., 1.); }`;
const CAPA = /* glsl */ `uniform sampler2D lamina, segunda, ojos, llama; uniform float capa, forma, tono, brio, despierta, mirada; varying vec2 vA, vB; varying vec3 N, N0, Q; varying float dentro, bola; ${COMUN}
const vec2 C = vec2(.489, .655);
vec3 tinta(vec3 c, float f){ c = pow(max(c, 0.), vec3(1.22)) * 1.06; float verde = smoothstep(.0, .22, (c.g - c.r) / max(c.g, .04)); c = mix(c, vec3(c.g * 1.25, c.r * .55, c.b * .35), verde * tono);
  float cal = f * smoothstep(.10, .45, c.r - c.b) + f * smoothstep(1.7, 2.5, c.r + c.g + c.b); return mix(c, vec3(c.g * c.g * .55 + c.b * .4, c.g * .80 + c.b * .15, c.r * 1.05), min(cal, 1.) * tono); } // con el rival, dragón rojo y fuego azul
float sol(vec3 n){ return .50 + .62 * max(dot(n, normalize(vec3(-.42, .62, .66))), 0.); }
void main(){
  vec2 w = v * vec2(1., 1.536); vec4 m = texture2D(lamina, vA); float F = 0., D = distance(w, C + vec2(.01, .02)), n1 = vn(w * 9. + vec2(0., t * 3.)), n2 = vn(w * 23. - vec2(t * 2., -t * 5.));
  if (capa > 2.5) {
    vec2 z = vec2(vA.x * .6836 + .1367, vA.y * .3814 + .5995), o = (z - vec2(.2539, .6058)) / vec2(.4492, .3814); vec2 e = z * vec2(1., 1.536), o1 = e - vec2(.418, 1.199), o2 = e - vec2(.507, 1.199);
    if (despierta + mirada > 0.) { float parp = smoothstep(.040, .022, min(length(o1 * vec2(.8, 1.2)), length(o2 * vec2(.8, 1.2)))); vec4 g = texture2D(ojos, o); m.rgb = mix(m.rgb, g.rgb, smoothstep(.9, 1., g.a) * max(parp * min(1., mirada * 3.), smoothstep(.0, .5, despierta * 1.5 - distance(o, vec2(.49, .36)) * .9)) * (1. - boca)); }
    m.rgb *= m.a; vec4 g = texture2D(segunda, vB); g.rgb *= g.a; g.rgb *= 1. + (n2 - .4) * .5 * dentro; m = mix(m, g, max(smoothstep(.12, .85, boca), smoothstep(.3, .5, dentro) * smoothstep(0., .1, boca))); m.rgb /= max(m.a, .01); F = dentro * boca;
    float halo = exp(-dot(o1, o1) / .0010) + exp(-dot(o2, o2) / .0010), raya = exp(-pow(o1.x / .026, 2.) - pow(o1.y / .004, 2.)) + exp(-pow(o2.x / .026, 2.) - pow(o2.y / .004, 2.)), mira = max(mirada * mirada, inhala * .9) * (1. - boca * .55); vec3 luz = vec3(1., .55, .12) * halo * .7 + vec3(1., .92, .6) * raya * .8; m.rgb += mix(luz, luz.bgr, tono) * mira;
  } else if (capa > .5 && inhala + lumbre > 0.) { // el fuego pintado: corre arrastrando la lámina en dos relevos y prende por zonas
    vec2 r = (w - C) / max(D, .01), paso = (r * .7 + vec2((n1 - .5) * .8, .55)) * (.028 * smoothstep(.50, .25, D) + .003) / vec2(1., 1.536), rz = (vec2(n1, n2) - .5) * (.003 + .012 * smoothstep(.42, .2, D)); float f = t * 2.6, a = fract(f), b = fract(f + .5);
    vec4 g = mix(texture2D(llama, v - paso * (a - .5) + rz), texture2D(llama, v - paso * (b - .5) + rz.yx), abs(a * 2. - 1.)); g.rgb *= 1. + (n2 - .42) * .7 * smoothstep(.36, .2, D); if (capa < 1.5) g.a *= mix(smoothstep(.46, .34, D + (n1 - .5) * .08), 1., m.a);
    float cuello = smoothstep(.54, .66, w.x) * smoothstep(.86, .98, w.y) * (1. - step(1.5, capa)), sube = smoothstep(0., .16, inhala * 1.02 - (w.y - .80) - (n1 - .5) * .08), anillo = lumbre * smoothstep(.12, -.02, D - .62 * smoothstep(.45, 1., sale) - (n1 - .5) * .1) * smoothstep(1.02, .94, w.y + smoothstep(.09, .03, abs(w.x - .475)) * .10);
    F = clamp(max(anillo, cuello * sube), 0., 1.); if (capa > 1.5) g.a = m.a; m = mix(vec4(m.rgb * m.a, m.a), vec4(g.rgb * g.a, g.a), F); m.rgb /= max(m.a, .01); }
  vec3 c = tinta(m.rgb, F); float al = m.a, l = dot(c, vec3(.3, .6, .1)); vec3 n = normalize(N - vec3(dFdx(l), dFdy(l), 0.) * 1.1), n0 = normalize(N0);
  vec3 fria = mix(vec3(.55, .80, 1.), vec3(1., .55, .5), tono), cal = mix(vec3(1., .45, .12), vec3(.16, .50, 1.), tono), boc = vec3(-.02, .30, .22) + cabP, dir = vec3(0., .02, .10) - Q, dib = boc - Q - EJE; // luces: luna, lomo, anillo ardiendo y boca
  c *= mix(1., clamp(sol(n) / sol(n0), .55, 1.7), .9 * (1. - F * .6)); c *= mix(1., .80 + .20 * smoothstep(-.30, .02, Q.z), 1. - F); // la luz se queda quieta y es el cuerpo el que gira debajo
  vec3 hh = normalize(vec3(sin(t * .7) * .55, .55, 1.)); c += (vec3(1., .93, .75) * pow(max(dot(n, hh), 0.), 26.) * (.08 + l * .6) * .42 + fria * pow(1. - clamp(n.z, 0., 1.), 2.6) * (.10 + l * .55) * .65) * (1. - F); // brillo de escama mojada y contraluz
  float par = .8 + .35 * n2; c += c * cal * lumbre * par * 2.4 * max(dot(n, normalize(dir)) * .8 + .2, 0.) / (1. + dot(dir, dir) * 26.) * (1. - F); c += (c + .03) * cal * max(boca, inhala * .5) * (1. - corta) * par * 3.2 * max(dot(n, normalize(dib)), 0.) / (1. + dot(dib, dib) * 60.) * (1. - F);
  c += cal * bola * (.35 + l) * .85 * smoothstep(.2, .7, n.z) * smoothstep(.0, .25, m.r - m.b * .5); c *= (.98 + brio) * (1. - lumbre * .26 * smoothstep(.42, .85, D) * (1. - F));
  c += vec3(1., .75, .32) * exp(-pow(distance(w, C) / .2, 2.)) * (.06 + .06 * sin(t * 6.)) * (1. - lumbre) * step(.5, capa) * step(capa, 1.5);
  float nn = vn(w * 7. + t * .4) * .52 + vn(w * 19. - vec2(0., t * .8)) * .30 + vn(w * 60.) * .18, d = forma * 1.22 - .11 - (v.y * .50 + nn * .50), ver = smoothstep(.0, .012, d), filo = exp(-max(d, 0.) * 34.) * smoothstep(-.004, .004, d) * step(forma, .995); // se forma y se consume como papel que arde
  c = mix(c, vec3(.10, .03, .02), exp(-pow((d - .075) / .035, 2.)) * step(forma, .995) * .6); vec3 borde = mix(vec3(1., .26, .03), vec3(1., .88, .50), filo * filo);
  gl_FragColor = vec4(c * al * ver * (1. - filo) + mix(borde, borde.bgr, tono) * filo * al * 1.5, al * ver); }`;
// Bigotes: dos cintas con volumen que salen del hocico y ondean con retraso
const V_BIGOTE = /* glsl */ `varying vec2 v; uniform float lado; ${COMUN} vec3 curva(float u){ bool z = lado < 0.; vec2 a = mix(z ? vec2(-.080, .312) : vec2(.004, .316), z ? vec2(-.082, .432) : vec2(.006, .434), boca), b = z ? vec2(-.185, .325) : vec2(.120, .345), c = z ? vec2(-.205, .575) : vec2(.150, .590), d = z ? vec2(-.360, .470) : vec2(.325, .475); float q = 1. - u;
    vec3 p = vec3(a * q * q * q + 3. * b * q * q * u + 3. * c * q * u * u + d * u * u * u, .24 * q + .04); float f = t * 2.3 - u * 5.5 + lado; return p + vec3(sin(f) * .030, cos(f * .9) * .034, sin(f * 1.1) * .07) * u * (1. + ruge * .9 + tic * 2.); }
  void main(){ v = uv; vec2 p = proyecta(enMundo(conCabeza(curva(uv.x)))), q = proyecta(enMundo(conCabeza(curva(uv.x + .02)))), g = normalize(q - p); p += vec2(-g.y, g.x) * (uv.y - .5) * .0165 * (1. - uv.x * .62); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.); }`;
const BIGOTE = /* glsl */ `uniform float forma, tono, op; void main(){ float x = v.y * 2. - 1.; vec3 c = mix(vec3(.42, .24, .09), vec3(1., .84, .52), smoothstep(-.9, .5, x)) + vec3(1., .95, .8) * exp(-pow((x - .3) * 4., 2.)) * .35; float a = smoothstep(1., .7, abs(x)) * smoothstep(.0, .06, v.x) * smoothstep(.82, 1., forma); gl_FragColor = vec4(c * a, a); }`;
// Chorro: la llama real del dueño, tendida entre la boca (esté donde esté) y el dado
const V_CHORRO = /* glsl */ `varying vec2 v; ${COMUN} void main(){ v = uv; vec2 a = proyecta(enMundo(conCabeza(vec3(-.030, .335, .19)))), b = EJE.xy + vec2(0., .02), g = normalize(b - a); float u = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(a, b, u) + vec2(-g.y, g.x) * (uv.x - .5) * mix(.12, .66, pow(u, 1.1)), 0., 1.); }`;
const CHORRO = /* glsl */ `uniform sampler2D candela; uniform float t, sale, corta, tono; void main(){ float u = v.y, n = vn(vec2(v.x * 6., u * 5. - t * 13.)), n2 = vn(vec2(v.x * 15., u * 13. - t * 21.)), x = (v.x - .5), f = t * 6.5, a = fract(f), b = fract(f + .5); vec2 p = vec2(.5 + x * mix(.62, .80, u) + (n - .5) * .07 * u, .10 + u * .42 + (n2 - .5) * .02);
  vec3 c = mix(texture2D(candela, p - vec2(0., .22 * (a - .5))).rgb, texture2D(candela, vec2(1. - p.x, p.y) - vec2(0., .22 * (b - .5))).rgb, abs(a * 2. - 1.)); c = pow(c, vec3(1.1, 1.2, 1.35)) * 1.9; float nuc = exp(-pow(x / mix(.13, .07, u), 2.)) * (1. - u * .45); c += vec3(1., .78, .42) * nuc * (1.0 + .5 * n);
  c *= smoothstep(0., .10, sale * 1.25 - u - n * .10) * smoothstep(-.12, .04, u - corta * 1.2) * smoothstep(1., .72, u) * smoothstep(0., .05, u) * smoothstep(.5, .36, abs(x)); c = mix(c, vec3(c.g * c.g * .6, c.g * .85, c.r), tono); gl_FragColor = vec4(c, min(1., max(c.r, c.b) * .95)); }`;

const SITIOS = { atras: [0, 300, 1024, 1273], cuello: [170, 0, 700, 1220], frente: [0, 720, 1024, 690], cara: [140, 30, 700, 600] };
/** Monta el dragón (reserva de cine.js: nada se descarga hasta `cargar()`). `lee(fichero, fn)` carga una lámina, `material(frag, uniforms)` hace el material. Sale como un grupo con los mandos en `material.uniforms`. */
export function crearDragon({ base, lee, material }) {
  const V = (value) => ({ value }), com = Object.fromEntries(["t", "forma", "ruge", "despierta", "mirada", "tic", "tono", "brio", "lumbre", "inhala", "sale", "corta", "boca"].map((k) => [k, V(0)])); Object.assign(com, { giro: V(new Vector2()), cab: V(new Vector3()), cabP: V(new Vector3()), mapa: V(null), ojos: V(null), llama: V(null), segunda: V(null), candela: V(null) });
  const g = new Group(), capas = Object.entries(SITIOS).map(([k, [x, y, w, h]], capa) => { const m = material(CAPA, { ...com, lamina: V(null), capa: V(capa), sitio: V(new Vector4(x / 1024 - 0.5, (y - 786.5) / 1024, w / 1024, h / 1024)) }); m.vertexShader = V_CAPA; return { k, m }; });
  const cinta = (n, vert, frag, extra, orden, tumbada) => { const geo = new BufferGeometry(), uv = [], idx = []; for (let i = 0; i <= n; i++) for (const s of [0, 1]) uv.push(...(tumbada ? [i / n, s] : [s, i / n])); for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); geo.setAttribute("position", new BufferAttribute(new Float32Array(uv.length * 1.5), 3)); geo.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); geo.setIndex(idx); const m = material(frag, { ...com, ...extra }); m.vertexShader = vert; const o = new Mesh(geo, m); o.frustumCulled = false; o.renderOrder = orden; g.add(o); return o; };
  const chorro = cinta(24, V_CHORRO, CHORRO, {}, 7.26); for (const lado of [-1, 1]) cinta(40, V_BIGOTE, BIGOTE, { lado: V(lado) }, 7.25, true);
  let faltan = 9; const listo = () => { if (!--faltan) com.mapa.value = capas[1].m.uniforms.lamina.value; };
  g.cargar = () => {
  for (const c of capas) lee(`dragon-${c.k}`, (x) => { c.m.uniforms.lamina.value = x; listo(); }); for (const [k, f] of [["ojos", "dragon-ojos"], ["llama", "dragon-fuego"], ["segunda", "dragon-boca"], ["candela", "llama"]]) lee(f, (x) => { com[k].value = x; listo(); });
  fetch(`${base}juegos/viaje/dragon-malla.bin`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => {
    const n = new Uint16Array(b, 0, 8); let p = 16; capas.forEach(({ m }, i) => {
      const nv = n[i * 2], ni = n[i * 2 + 1], d = new Int16Array(b.slice(p, (p += nv * 20))), geo = new BufferGeometry(), saca = (en, k) => { const a = new Float32Array(nv * k); for (let j = 0; j < nv; j++) for (let q = 0; q < k; q++) a[j * k + q] = d[j * 10 + en + q] / 8192; return new BufferAttribute(a, k); };
      geo.setAttribute("position", saca(0, 3)); geo.setAttribute("relieve", saca(3, 2)); geo.setAttribute("cuerpo", saca(5, 3)); geo.setAttribute("abre", saca(8, 2)); geo.setIndex(new BufferAttribute(new Uint16Array(b.slice(p, (p += ni * 2))), 1)); const o = new Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 7.2 + i * 0.01; g.add(o);
    }); listo(); }).catch(() => {}); };
  g.material = { uniforms: com, dispose() {} };
  /** Actúa: vela girando despacio, retrocede y se yergue al coger aire, y embiste hacia quien mira al soplar. */
  g.actuar = (t) => {
    const u = com, i = u.inhala.value, s = u.sale.value * (1 - u.corta.value), aire = i * (1 - Math.min(1, u.sale.value * 3)), r = u.ruge.value, k = u.tic.value; u.boca.value = suave(lim((i - 0.55) / 0.4)) * (1 - suave(lim(u.corta.value))); chorro.visible = u.sale.value > 0 && u.corta.value < 1;
    const calma = 1 - 0.75 * Math.max(s, aire * 0.6); u.giro.value.set((Math.sin(t * 0.62) * 0.24 + Math.sin(t * 0.23) * 0.06) * calma, (Math.sin(t * 0.47 + 1) * 0.075 - 0.02) * calma + s * 0.03);
    u.cab.value.set(Math.sin(t * 0.83 + 0.7) * 0.23 * calma + Math.sin(t * 57) * 0.02 * k, Math.sin(t * 1.07) * 0.09 * calma + -aire * 0.16 + s * 0.20 + k * 0.10, Math.sin(t * 0.71 + 2) * 0.05 * calma + Math.sin(t * 47) * 0.006 * s);
    u.cabP.value.set(Math.sin(t * 0.83 + 0.3) * 0.022 * calma, Math.sin(t * 1.55) * 0.010 + aire * 0.035 - s * 0.055 + k * 0.012, Math.sin(t * 0.66) * 0.03 - aire * 0.16 + s * 0.14 + r * 0.04);
  };
  return g;
}

