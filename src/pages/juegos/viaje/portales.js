// v50 · Viaje del Rey Mono · el agujero negro de los portales (迷 y 换) y la furia del dragón de piedra (风).
// Son planos que miran siempre a la cámara; todo el dibujo está en el sombreador. Luz premultiplicada: el centro tapa y lo demás suma.
import { Euler, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from "three";
import { P, TAU, sitio } from "./montanaForma.js";
import { anochecer } from "./efectos.js";

const suave = (t) => t * t * (3 - 2 * t), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const VERT = /* glsl */ `uniform float tam; varying vec2 p; void main(){ p = position.xy * 2.; vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); m.xy += position.xy * tam; gl_Position = projectionMatrix * m; }`;
const RUIDO = /* glsl */ `precision highp float; varying vec2 p;
float az(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
mat2 gira(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }`;
const plano = (frag, u, tam, orden) => { const o = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: VERT, fragmentShader: `${RUIDO}\n${frag}`, uniforms: { tam: { value: tam }, t: { value: 0 }, ...u }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, toneMapped: false })); o.renderOrder = orden; o.frustumCulled = false; return o; };

// Agujero negro con su gravedad: cada rayo de luz se dobla (radio del horizonte = 1) y cruza el disco de fuego una o varias veces, así se ve
// también la parte de atrás, levantada por encima. Lo que escapa ve un espacio profundo con las estrellas deformadas.
const HOYO = /* glsl */ `uniform float t, abre, traga, golpe;
float capa(vec2 q, float R, float tau, float o){ float a = -tau * 5.2 / pow(R, 1.5) - R * .35; vec2 w = gira(a) * q + o; return vn(w * 1.5 + 9.) * .5 + vn(w * 3.6) * .36 + vn(w * 7. + 3.) * .14; }
vec4 disco(vec3 h, vec3 v){
  float R = length(h.xz); if (R < 2.1 || R > 7.) return vec4(0.);
  float f = fract(t * .22), g = fract(f + .5), k = abs(1. - 2. * f), n = mix(capa(h.xz, R, f * 4.5, 0.), capa(h.xz, R, g * 4.5, 31.), k); // dos capas que se relevan: gira sin fin y sin enredarse
  float aros = .62 + .55 * vn(vec2(R * 4.5 + n, 2.)), d = smoothstep(2.1, 2.7, R) * pow(smoothstep(7., 3., R), 1.5) * smoothstep(.22, .72, n) * aros;
  vec3 c = mix(vec3(1., .93, .78), vec3(1., .56, .16), smoothstep(2.4, 3.7, R)); c = mix(c, vec3(.88, .16, .42), smoothstep(3.4, 5.1, R)); c = mix(c, vec3(.36, .12, .92), smoothstep(4.7, 6.6, R));
  float dop = 1. + .62 * dot(normalize(vec3(-h.z, 0., h.x)), v); // el lado que viene hacia aquí brilla más
  return vec4(c * d * dop * dop * (2.6 - .22 * R) * (1. + traga * .5), clamp(d * 1.25, 0., 1.));
}
float estrellas(vec2 q){ vec2 i = floor(q), f = fract(q) - .5; float h = az(i); vec2 o = (vec2(az(i + 3.), az(i + 7.)) - .5) * .6; return smoothstep(.10, .0, length(f - o)) * step(.80, h) * (.5 + .5 * sin(t * 2. + h * 60.)) * h; }
void main(){
  float l = length(p); vec2 n = p / max(abre, .02); float r = length(n), a = atan(n.y, n.x); if (r > 1. && golpe <= 0.) discard;
  float rasga = vn(vec2(cos(a), sin(a)) * 3. + vec2(t * .25, -t * .2)) * .6 + vn(vec2(cos(a), sin(a)) * 8. - t * .35) * .4, borde = smoothstep(1., .58, r + (rasga - .5) * .34); // borde deshilachado: el espacio se rompe
  vec3 c = vec3(0.); float al = 0.;
  if (r < 1.) {
    vec2 m = gira(-.30) * n * 7.6; float ci = cos(.24), si = sin(.24); mat3 K = mat3(1., 0., 0., 0., ci, -si, 0., si, ci);
    vec3 x = K * vec3(m, 9.), v = K * vec3(0., 0., -1.); float h2 = dot(cross(x, v), cross(x, v)), tapa = 0., cae = 0.;
    for (int i = 0; i < PASOS; i++) {
      float q = length(x), dt = clamp(q * .17, .07, 1.3); vec3 x0 = x; v += -1.5 * h2 * x / pow(q, 5.) * dt; x += v * dt;
      if (x0.y * x.y < 0.) { vec4 d = disco(mix(x0, x, x0.y / (x0.y - x.y)), normalize(v)); c += d.rgb * (1. - tapa); tapa += d.a * .8 * (1. - tapa); }
      if (dot(x, x) < 1.05) { cae = 1.; break; } if (q > 11. && dot(x, v) > 0.) break;
    }
    vec3 u = normalize(v); vec2 s = gira(t * .03) * (u.xy + u.zx * .35) * 6.; float nube = vn(s * .55 + 4.) * .6 + vn(s * 1.5) * .4;
    vec3 cielo = mix(vec3(.014, .008, .06), mix(vec3(.24, .06, .52), vec3(.05, .26, .60), vn(s * .3 + 8.)), smoothstep(.42, .95, nube) * .75) + vec3(1., .94, .88) * (estrellas(s * 3.4) * 1.5 + estrellas(s * 7.) * .7);
    c += cielo * (1. - tapa) * (1. - cae); c = 1. - exp(-c * 1.55);
    float tiras = pow(smoothstep(.45, .85, vn(gira(-t * .9 - 2.4 / (r + .25)) * n * 4.)), 1.6) * smoothstep(.45, .75, r) * smoothstep(1., .8, r); c += vec3(.52, .24, 1.) * tiras * .9; // jirones que caen desde el borde
    al = borde; c *= borde; float filo = exp(-pow((borde - .30) / .22, 2.)); c += mix(vec3(.46, .16, 1.), vec3(1., .5, .9), rasga) * filo * .42 * smoothstep(1., .85, r);
  }
  { vec2 j = gira(-.30) * n; float h = abs(j.y), w = .012 + h * .075, nudo = .55 + .75 * vn(vec2(h * 9. - t * 7., 3. + step(0., j.y) * 9.)), chorro = smoothstep(.20, .34, h) * smoothstep(1., .45, r) * (exp(-abs(j.x) / w) + .35 * exp(-abs(j.x) / (w * 4.))) * nudo * (.75 + traga * .4); c += mix(vec3(.80, .95, 1.), vec3(.36, .30, 1.), smoothstep(.3, .9, h)) * chorro; al = max(al, chorro * .45 * step(r, 1.)); } // dos chorros de energía salen por los polos
  c += (vec3(.95, .86, 1.) * exp(-l * 7.) * 1.6 + vec3(.72, .50, 1.) * exp(-pow((l - (1. - golpe) * .95) / .03, 2.)) * smoothstep(1., .8, l)) * golpe; al = max(al, exp(-l * 5.) * golpe * .7);
  gl_FragColor = vec4(c, clamp(al, 0., 1.));
}`;
// El viaje: túnel de estrellas a toda pantalla. `abre` y `sale`: radio por el que entra y por el que se vuelve a ver el mundo
const TUNEL = /* glsl */ `uniform float t, abre, sale, asp;
void main(){
  vec2 q = p * vec2(max(asp, 1.), max(1. / asp, 1.)); float r = length(q), a = atan(q.y, q.x) + .5 / (r + .3), z = .55 / (r + .03) + t * 5.; vec2 u = vec2(cos(a), sin(a));
  float n = vn(u * 2.2 + z * .55) * .55 + vn(u * 5. - z * .9) * .3 + vn(u * 11. + z * 1.7) * .15, m = vn(u * 3. + z * .3 + 20.);
  vec3 c = mix(vec3(.03, .01, .12), mix(vec3(.42, .10, .95), vec3(.06, .50, .95), m), smoothstep(.40, .80, n)) * smoothstep(.0, .5, r + .12); c += mix(vec3(1., .35, .75), vec3(1., .78, .35), m) * pow(smoothstep(.56, .86, n), 2.) * .9;
  for (float k = 0.; k < 3.; k++) { float N = 46. + k * 34., i = floor((a / 6.2832 + 8.) * N), h = az(vec2(mod(i, N), k + 2.)), f = fract((a / 6.2832 + 8.) * N) - .5, s = fract(.16 / (r + .05) + t * (1.1 + h) + h * 7.); c += mix(vec3(.75, .85, 1.), vec3(1., .90, .70), h) * smoothstep(.42, .0, abs(f)) * smoothstep(.55, 1., s) * smoothstep(1., .97, s) * step(.45, h) * smoothstep(.05, .5, r) * 1.7; }
  c += vec3(.95, .88, 1.) * exp(-r * 6.) * (.8 + sale * 1.5); float ra = (n - .5) * .3, ve = smoothstep(abre, abre - .16, r + ra) * smoothstep(sale - .16, sale, r + ra + step(sale, .001)), filo = exp(-pow((r + ra - abre + .08) / .06, 2.)) + step(.001, sale) * exp(-pow((r + ra - sale + .06) / .06, 2.));
  c += vec3(.80, .55, 1.) * filo * .9; float al = max(ve, min(1., filo * .8)); gl_FragColor = vec4(min(c, 1.4) * al, al);
}`;
const PLANO = "varying vec2 p; void main(){ p = position.xy * 2.; gl_Position = vec4(position.xy * 2., 0., 1.); }";
/** Cruza el túnel. `alMedio`: con la pantalla tapada, para mover al personaje y la cámara. */
async function tunel(m, alMedio, ms = 1700) {
  const o = plano(TUNEL, { abre: { value: 0 }, sale: { value: 0 }, asp: { value: (m.mesa.w || 1) / (m.mesa.h || 1) } }, 1, 30), u = o.material.uniforms; o.material.vertexShader = PLANO; m.mesa.mundo.add(o); let hecho = false;
  await m.mesa.paso(ms, (t) => { u.t.value = t * 1.7; u.abre.value = suave(lim(t / 0.22)) * 2.9; u.sale.value = suave(lim((t - 0.8) / 0.2)) * 2.9; if (!hecho && t > 0.24) { hecho = true; alMedio(); } });
  o.removeFromParent(); o.geometry.dispose(); o.material.dispose();
}
/** Rocas arrancadas del camino que caen al agujero en espiral. Devuelve cómo moverlas y cómo quitarlas. */
function rocas(m, c, n) {
  const geo = new IcosahedronGeometry(1, 1), G = geo.attributes.position; for (let i = 0; i < G.count; i++) { const a = G.getX(i), b = G.getY(i), d = G.getZ(i), f = 0.78 + 0.34 * Math.sin(a * 5.1 + b * 3.7) * Math.cos(d * 4.3 - b * 2.9) + 0.12 * Math.sin(d * 11 + a * 9); G.setXYZ(i, a * f, b * f * 0.72, d * f * 0.9); } geo.computeVertexNormals();
  const o = new InstancedMesh(geo, new MeshStandardMaterial({ color: "#5a4a5e", emissive: "#1a0c26", roughness: 0.9, flatShading: true, transparent: true, toneMapped: false }), n), x = new Vector3(), y = new Vector3(), z = new Vector3(), q = new Quaternion(), e = new Vector3(), M4 = new Matrix4(), eu = new Euler(); o.renderOrder = 0; o.frustumCulled = false; m.mesa.mundo.add(o);
  const l = Array.from({ length: n }, () => ({ a: Math.random() * TAU, k: Math.random(), v: 0.16 + Math.random() * 0.2, e: 0.03 + Math.random() ** 3 * 0.15, i: (Math.random() - 0.5) * 0.9, g: Math.random() * 9 }));
  return {
    mover(dt, abre, traga) {
      m.mesa.camara.matrixWorld.extractBasis(x, y, z); l.forEach((h, i) => { h.k += dt * h.v * (1 + traga * 1.5) * (0.6 + h.k * 1.6); if (h.k > 1) { h.k = 0; h.a = Math.random() * TAU; } const R = (0.55 + 2.3 * (1 - h.k ** 1.6)) * abre; h.a -= (dt * 2.6) / Math.max(0.35, R * R * 0.45); const s = Math.sin(h.a) * R, k = Math.cos(h.a) * R, g = h.e * lim(h.k * 6) * lim((1 - h.k) * 5) * abre;
        e.copy(c).addScaledVector(x, k).addScaledVector(y, s * (0.5 + h.i * 0.4) - k * 0.28).addScaledVector(z, 0.35 + s * 0.5); q.setFromEuler(eu.set(h.g + h.a, h.g * 2 + h.a * 0.7, 0)); o.setMatrixAt(i, M4.compose(e, q, y.clone().setScalar(Math.max(0.0001, g)))); }); o.instanceMatrix.needsUpdate = true;
    },
    quitar() { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); o.dispose(); },
  };
}
// Luz helada que sale del dragón: rayos que se quiebran, ondas y haces
const FURIA = /* glsl */ `uniform float t, op, golpe;
void main(){
  float r = length(p), a = atan(p.y, p.x), borde = smoothstep(1., .6, r); vec2 u = p / max(r, .001); vec3 c = vec3(0.);
  float g = vn(u * 2.6 + vec2(t * .5, 4.)) * .6 + vn(u * 7. + vec2(2., t * .9)) * .4; c += mix(vec3(.10, .42, 1.), vec3(.72, .98, 1.), exp(-r * 3.)) * (pow(smoothstep(.38, .9, g), 1.5) * exp(-r * 1.7) * 1.5 + exp(-r * 4.5) * .8);
  for (float k = 0.; k < 5.; k++) { float paso = floor(t * 11. + k * .37), b = k * 1.2566 + az(vec2(k, paso)) * 1.1, q = (vn(vec2(r * 9. + paso * 3.7, k * 5.)) - .5) * .9 + (vn(vec2(r * 26. + paso, k * 8.)) - .5) * .35, d = abs(sin((a - b - q * smoothstep(0., .3, r)) * .5)) * r * 2.; c += vec3(.62, .90, 1.) * (exp(-d * 95.) * 1.6 + exp(-d * 18.) * .22) * step(.35, az(vec2(k * 3., paso))) * smoothstep(.95, .3, r) * smoothstep(.1, .25, r); }
  for (float k = 0.; k < 3.; k++) { float R = fract(t * .55 + k / 3.); c += vec3(.45, .85, 1.) * smoothstep(.030, 0., abs(r - R)) * pow(1. - R, 1.6) * .9; }
  c += vec3(.85, .97, 1.) * (exp(-r * 5.) * 1.6 + smoothstep(.03, 0., abs(r - (1. - golpe))) * golpe) * golpe;
  float hueco = .10 + .90 * smoothstep(.16, .40, length(p * vec2(1.25, 1.))); // el centro es del dragón
  gl_FragColor = vec4(c * borde * op * hueco, smoothstep(1., .3, r) * .42 * borde * op * hueco);
}`;

/** Abre un agujero negro sobre la casilla `s`, detrás de quien esté en ella. Devuelve { cerrar(), traga } y sigue vivo hasta que se cierra. */
export function agujero(m, s, tam = 5.9) {
  const q = sitio(s), u = { abre: { value: 0.02 }, traga: { value: 0 }, golpe: { value: 1 } }, o = plano(HOYO.replace("PASOS", m.movil ? "34" : "46"), u, tam, -1); P(q.fi, q.r, q.y + 1.55, o.position); m.mesa.mundo.add(o); const caen = rocas(m, o.position, m.movil ? 22 : 36);
  let meta = 1, abre = 0, vel = 0, cerrado = false; const O = m.objetos, k = O.puestos.findIndex((x) => x.s === s), e0 = k < 0 ? 0 : (O.puestos[k].e0 ||= O.puestos[k].e), objeto = (e) => { if (k >= 0) { O.puestos[k].e = e; O.poner(k); } }; objeto(0.001); // se traga hasta el objeto de la casilla
  const fin = () => { objeto(e0); caen.quitar(); o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); };
  m.vivos.add((dt) => {
    if (cerrado && abre < 0.03 && u.golpe.value <= 0) { fin(); return false; }
    vel += ((meta - abre) * (cerrado ? 70 : 46) - vel * (cerrado ? 15 : 8.5)) * Math.min(dt, 0.04); abre = Math.max(0.001, abre + vel * Math.min(dt, 0.04)); // se abre con rebote
    o.material.uniforms.t.value += dt; u.abre.value = abre * (1 + Math.sin(m.t * 2.6) * 0.025); caen.mover(Math.min(dt, 0.05), Math.min(1, abre), u.traga.value); u.golpe.value = Math.max(0, u.golpe.value - dt * 1.7); return true;
  });
  anochecer(m, 0.75, 500); m.mesa.pedir();
  return { s, o, u, cerrar() { if (cerrado) return; cerrado = true; meta = 0; anochecer(m, 0, 900); u.golpe.value = 1; m.mesa.pedir(); } };
}
/** El personaje `f` sube girando y se estira hacia el agujero (`entra`), o sale de él. */
const viaje = (m, hoyo, f, ms, entra) => m.mesa.paso(ms, (t) => {
  const k = entra ? t * t * t : 1 - (1 - t) ** 3, e = entra ? 1 - k : k, estira = Math.sin(Math.PI * Math.min(1, entra ? t * 1.05 : t)); f.hop = (1 - e) * 1.5; f.giro = (entra ? k : 1 - k) * TAU * (entra ? 2.5 : -1.5); f.figura.scale.set(Math.max(0.01, e * (1 - estira * 0.28)), Math.max(0.01, e * (1 + estira * 0.35)), Math.max(0.01, e)); hoyo.u.traga.value = estira * 1.6;
  if (t >= 1) { hoyo.u.traga.value = 0; f.figura.scale.setScalar(entra ? 0.01 : 1); if (!entra) { f.hop = 0; f.giro = 0; } }
});
/** El agujero se traga al personaje `i` y otro lo escupe en la casilla `a`. */
export async function tragar(m, hoyo, i, a) {
  const f = m.fichas[i]; if (m.quieto) { f.s = a; m.repartir(true); m.seguir(i, 0.7); return; }
  hoyo ||= agujero(m, f.s); m.sacudir(0.05, 700); await viaje(m, hoyo, f, 950, true); m.fondo.fogonazo("#a45bff", 0.35);
  let sale; await tunel(m, () => { hoyo.cerrar(); f.s = a; m.repartir(true); m.seguir(i, 0.7); setTimeout(() => { if (!m.mesa.muerta) sale = agujero(m, a); }, 450); }); sale ||= agujero(m, a); await m.mesa.paso(120, () => {});
  await viaje(m, sale, f, 620, false); sale.cerrar(); m.onda(a, "#b98bff", true); m.sacudir(0.06, 260); m.mesa.pedir();
}
/** 换: un agujero para cada uno; se cruzan por dentro. */
export async function cambiar(m, hoyo, i, k) {
  const a = m.fichas[i], b = m.fichas[k]; if (!a || !b) return; const canje = () => { const s = a.s; a.s = b.s; b.s = s; m.repartir(true); m.seguir(i, 0.7); };
  if (m.quieto) { canje(); return; }
  const ha = hoyo || agujero(m, a.s), hb = agujero(m, b.s); await m.mesa.paso(420, () => {}); m.sacudir(0.05, 700); await Promise.all([viaje(m, ha, a, 950, true), viaje(m, hb, b, 950, true)]);
  m.fondo.fogonazo("#a45bff", 0.4); await tunel(m, canje); await Promise.all([viaje(m, hb, a, 620, false), viaje(m, ha, b, 620, false)]); // cada uno sale por el agujero del otro
  ha.cerrar(); hb.cerrar(); for (const f of [a, b]) m.onda(f.s, "#b98bff", true); m.mesa.pedir();
}
/** 风: luz, rayos y ondas detrás del dragón de piedra mientras está despierto. Devuelve cómo apagarla. */
export function furia(m, s) {
  const q = sitio(s), u = { op: { value: 0 }, golpe: { value: 1 } }, o = plano(FURIA, u, 7.4, -1); P(q.fi, q.r - 0.3, q.y + 2.7, o.position); m.mesa.mundo.add(o); let meta = 1;
  m.vivos.add((dt) => { u.op.value += (meta - u.op.value) * Math.min(1, dt * 5); u.golpe.value = Math.max(0, u.golpe.value - dt * 1.3); o.material.uniforms.t.value += dt; if (meta || u.op.value > 0.02) return true; o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); return false; });
  return () => { meta = 0; };
}

// 风: el dragón sale vivo de la estatua y ruge. Plano grande con la cabeza (dragon-cabeza.webp) en el centro (`h`, 0–1) y las ondas del rugido alrededor
const V_RUGE = /* glsl */ `uniform float t, tam, ruge, sale; varying vec2 p, h; void main(){
  p = position.xy * 2.; h = p * .93 + vec2(.46, .44); vec2 q = position.xy; float crin = smoothstep(.45, .05, h.x) + smoothstep(.62, .95, h.y) * .7, mand = smoothstep(.40, .16, h.y) * smoothstep(.36, .52, h.x) * smoothstep(1., .8, h.x), big = smoothstep(.34, .52, abs(h.x - .5)) * smoothstep(.3, .45, h.y) * smoothstep(.7, .5, h.y), cu = smoothstep(.35, 0., h.y) * smoothstep(.55, .3, h.x);
  q.y -= mand * ruge * .026 * (1. + .3 * sin(t * 37.)); q += crin * vec2(sin(t * 7. + h.y * 12.), cos(t * 6. + h.x * 10.)) * .007 * (1. + ruge * 1.6); q.y += big * sin(t * 6. + h.x * 9.) * .016; q.x += cu * sin(t * 2.6 + h.y * 6.) * .012;
  q += (h - vec2(.56, .42)) * ruge * vec2(.05, .06) + vec2(sin(t * 61.), cos(t * 53.)) * .0035 * ruge; // embiste hacia aquí
  vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); m.xy += q * tam; gl_Position = projectionMatrix * m; }`;
const RUGE = /* glsl */ `varying vec2 h; uniform sampler2D mapa; uniform float t, ruge, sale, piedra, rayo, op;
float lz(vec2 q){ vec4 m = texture2D(mapa, q); return dot(m.rgb, vec3(.3, .6, .1)) * m.a; }
float fb(vec2 q){ return vn(q) * .5 + vn(q * 2.1 + 5.) * .28 + vn(q * 4.3 + 9.) * .22; }
void main(){
  vec3 c = vec3(0.); float al = 0., n = fb(h * 7. + vec2(0., -t * .8)); vec2 b = h - vec2(.60, .30); float R = length(b); vec2 u = b / max(R, .001);
  { vec2 k = (h - vec2(.36, .06)) * vec2(1., 1.35); float g = length(k), a = atan(k.y, k.x), w = fb(vec2(cos(a - t * .9 + g * 7.), sin(a - t * .9 + g * 7.)) * 2.2 + g * 5.), d = smoothstep(.46, .10, g + (w - .5) * .30) * sale; c = mix(vec3(.05, .07, .15), vec3(.34, .46, .66), w * w * 1.5 + rayo * .35) * d; al = d * .92; } // nubarrón del que sale el cuello
  if (h.x > 0. && h.x < 1. && h.y > 0. && h.y < 1.) {
    vec4 m = texture2D(mapa, h); float e = .004, l0 = lz(h), gx = l0 - lz(h + vec2(e, 0.)), gy = l0 - lz(h + vec2(0., e)); vec3 N = normalize(vec3(gx * 7., gy * 7., 1.)), v = pow(m.rgb, vec3(1.7)) * 1.25; float l = dot(v, vec3(.3, .6, .1));
    v *= mix(vec3(.62, .78, 1.), vec3(1.), .45) * (.55 + .75 * max(dot(N, normalize(vec3(-.45, .6, .65))), 0.)); // noche de tormenta, con relieve
    v += vec3(.55, .82, 1.) * pow(max(dot(N, normalize(vec3(.75, .5, .25))), 0.), 2.2) * (.35 + rayo * 1.9) * (.25 + l); // relámpagos a contraluz
    float canto = m.a - texture2D(mapa, h + vec2(.007, .006)).a; v += vec3(.50, .85, 1.) * max(canto, 0.) * (.6 + rayo * 1.6);
    float boca = exp(-dot(b * vec2(1., .85), b * vec2(1., .85)) * 95.); v = mix(v, v * .55, boca * .5) + vec3(.22, .72, 1.) * boca * ruge * (.55 + .3 * sin(t * 41.) + n * .5); // energía en la garganta
    vec2 o1 = h - vec2(.485, .552), o2 = h - vec2(.673, .55); float ojo = exp(-dot(o1, o1) * 1500.) + exp(-dot(o2, o2) * 2200.), raya = exp(-pow(o1.x / .075, 2.) - pow(o1.y / .0045, 2.)) + exp(-pow(o2.x / .06, 2.) - pow(o2.y / .004, 2.)); v += (vec3(.30, .80, 1.) * ojo * .9 + vec3(.25, .7, 1.) * raya * .6) * (.6 + ruge * .4) * (1. - piedra);
    vec3 roca = vec3(.80, .74, .68) * (l0 * .8 + .10) * (.75 + .4 * n); float grieta = smoothstep(.035, .0, abs(fb(h * 13.) - .5)); roca += vec3(.3, .85, 1.) * grieta * 1.4; v = mix(v, roca, smoothstep(0., .25, piedra * 1.25 - n * .3 + .02 - .27 * (1. - piedra))); // de piedra a escama
    float a = m.a * smoothstep(.02, .24, h.y + (n - .5) * .18) * smoothstep(0., .12, sale); c = c * (1. - a) + v * a; al = al * (1. - a) + a;
  }
  float br = .5 + .5 * vn(u * 5. + t * 3.); for (float k = 0.; k < 4.; k++) { float f = fract(t * 1.35 + k * .25), r = f * 1.05, w = .010 + f * .030; c += vec3(.62, .88, 1.) * exp(-pow((R - r + (n - .5) * .02) / w, 2.)) * (1. - f) * (1. - f) * smoothstep(.05, .18, f) * ruge * br * .9; } // ondas del rugido
  float N2 = 300., a2 = atan(u.y, u.x) / 6.2832 + .5, i = floor(a2 * N2), hh = az(vec2(i, 4.)), s = R - fract(t * (1.5 + hh) + hh * 5.) * 1.1; c += vec3(.80, .93, 1.) * smoothstep(.5, .0, abs(fract(a2 * N2) - .5)) * pow(smoothstep(-.26, 0., s), 2.) * step(s, 0.) * step(.66, hh) * smoothstep(.12, .35, R) * smoothstep(1., .5, R) * ruge * (.18 + .3 * hh); // viento
  float ver = op * smoothstep(1., .82, max(abs(p.x), abs(p.y))); gl_FragColor = vec4(c, min(al, 1.)) * ver;
}`;
/** Sale el dragón de la casilla `s`. `alRugir()` cuando abre la boca. Devuelve cómo despedirlo (se deshace en el viento). */
export async function dragon(m, s, alRugir) {
  const mapa = m.tirada.cabeza.material.uniforms.mapa.value, k = m.objetos.puestos.findIndex((x) => x.s === s), O = m.objetos.puestos[k], e0 = O && (O.e0 ||= O.e), estatua = (e) => { if (O) { O.e = e; m.objetos.poner(k); } }; if (!mapa) { alRugir?.(); return () => {}; }
  const q = sitio(s), u = Object.fromEntries(Object.entries({ mapa, ruge: 0, sale: 0, piedra: 1, rayo: 0, op: 1 }).map(([a, v]) => [a, { value: v }])), o = plano(RUGE, u, 1, 2.2), U = o.material.uniforms; o.material.vertexShader = V_RUGE; o.geometry.dispose(); o.geometry = new PlaneGeometry(1, 1, 56, 56); m.mesa.mundo.add(o);
  const cima = new Vector3(), pie = P(q.fi, q.r - 0.2, q.y + 1.5, new Vector3()), v = new Vector3(), ejeY = new Vector3(), ejeX = new Vector3(); let grande = 1;
  /** Encuadre: la cabeza entera cabe siempre en el hueco libre, con el cuello en la casilla. */
  const encuadra = () => {
    const c = m.mesa.camara, W = m.mesa.w || 1, H = m.mesa.h || 1; v.copy(pie).applyMatrix4(c.matrixWorldInverse); const alto = 2 * -v.z * Math.tan((c.fov * Math.PI) / 360), ancho = (alto * W) / H, techo = 1 - (2 * ((m.libre.arriba || 0) + 6)) / H; grande = Math.min((alto * 0.70 * (techo + 1)) / 1.08, ancho * 1.62);
    const e = (2 * grande) / alto, ex = (2 * grande) / ancho, y0 = v.y / (alto / 2), x0 = v.x / (ancho / 2), dy = Math.min(techo - 0.345 * e, y0 + 0.22 * e) - y0, tope = Math.max(0, 1 - 0.29 * ex), dx = lim(x0 + (W > H ? 0.15 : 0.04) * ex, -tope, tope) - x0; c.matrixWorld.extractBasis(ejeX, ejeY, cima); cima.copy(pie).addScaledVector(ejeY, (dy * alto) / 2).addScaledVector(ejeX, (dx * ancho) / 2);
  };
  encuadra(); let sigue = true, f = 0;
  m.vivos.add((dt) => { U.t.value += dt; f -= dt; if (f < -0.12) f = 0.16 + Math.random() * 0.3; U.rayo.value = Math.max(0, f > 0 ? 0 : 1 + f * 8) * (0.4 + 0.6 * Math.random()); return sigue; });
  m.fondo.fogonazo("#bfe6ff", 0.7); m.sacudir(0.12, 500); estatua(0.001); m.chispas(pie, { n: 40, color: "#cbbcab", fuerza: 4.2, sube: 2.6 }); let ya = false;
  await m.mesa.paso(1900, (t) => {
    const a = lim(t / 0.3), sube = 1 - (1 - a) ** 3, r = suave(lim((t - 0.24) / 0.12)) * (1 - 0.25 * suave(lim((t - 0.85) / 0.15))); U.sale.value = sube; U.piedra.value = 1 - suave(lim((t - 0.06) / 0.24)); U.ruge.value = r;
    encuadra(); o.position.lerpVectors(pie, cima, sube); U.tam.value = grande * (0.16 + 0.84 * sube + Math.sin(Math.PI * lim((t - 0.05) / 0.4)) * 0.10) * (1 + r * 0.10); if (!ya && t > 0.25) { ya = true; alRugir?.(); m.sacudir(0.2, 1300); m.fondo.fogonazo("#8fd0ff", 0.6); }
  });
  return () => m.mesa.paso(900, (t) => { U.op.value = 1 - suave(t); U.ruge.value = 0.75 * (1 - t); U.tam.value *= 1.004; if (t >= 1) { sigue = false; estatua(e0); o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } });
}
