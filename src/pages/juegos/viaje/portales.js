// v50 · Viaje del Rey Mono · el agujero negro de los portales (迷 y 换) y la furia del dragón de piedra (风).
// Son planos que miran siempre a la cámara; todo el dibujo está en el sombreador. Luz premultiplicada: el centro tapa y lo demás suma.
import { Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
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
  c += (vec3(.95, .86, 1.) * exp(-l * 7.) * 1.6 + vec3(.72, .50, 1.) * exp(-pow((l - (1. - golpe) * .95) / .03, 2.)) * smoothstep(1., .8, l)) * golpe; al = max(al, exp(-l * 5.) * golpe * .7);
  gl_FragColor = vec4(c, clamp(al, 0., 1.));
}`;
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
  const q = sitio(s), u = { abre: { value: 0.02 }, traga: { value: 0 }, golpe: { value: 1 } }, o = plano(HOYO.replace("PASOS", m.movil ? "34" : "46"), u, tam, -1); P(q.fi, q.r, q.y + 1.55, o.position); m.mesa.mundo.add(o);
  let meta = 1, abre = 0, vel = 0, cerrado = false; const O = m.objetos, k = O.puestos.findIndex((x) => x.s === s), e0 = k < 0 ? 0 : (O.puestos[k].e0 ||= O.puestos[k].e), objeto = (e) => { if (k >= 0) { O.puestos[k].e = e; O.poner(k); } }; objeto(0.001); // se traga hasta el objeto de la casilla
  const fin = () => { objeto(e0); o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); };
  m.vivos.add((dt) => {
    if (cerrado && abre < 0.03 && u.golpe.value <= 0) { fin(); return false; }
    vel += ((meta - abre) * (cerrado ? 70 : 46) - vel * (cerrado ? 15 : 8.5)) * Math.min(dt, 0.04); abre = Math.max(0.001, abre + vel * Math.min(dt, 0.04)); // se abre con rebote
    o.material.uniforms.t.value += dt; u.abre.value = abre * (1 + Math.sin(m.t * 2.6) * 0.025); u.golpe.value = Math.max(0, u.golpe.value - dt * 1.7); return true;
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
  hoyo ||= agujero(m, f.s); m.sacudir(0.05, 700); await viaje(m, hoyo, f, 950, true); hoyo.cerrar(); m.fondo.fogonazo("#a45bff", 0.35); await m.mesa.paso(260, () => {});
  f.s = a; m.repartir(true); m.seguir(i, 0.7); await m.mesa.paso(750, () => {}); const sale = agujero(m, a); await m.mesa.paso(420, () => {});
  await viaje(m, sale, f, 620, false); sale.cerrar(); m.onda(a, "#b98bff", true); m.sacudir(0.06, 260); m.mesa.pedir();
}
/** 换: un agujero para cada uno; se cruzan por dentro. */
export async function cambiar(m, hoyo, i, k) {
  const a = m.fichas[i], b = m.fichas[k]; if (!a || !b) return; const canje = () => { const s = a.s; a.s = b.s; b.s = s; m.repartir(true); m.seguir(i, 0.7); };
  if (m.quieto) { canje(); return; }
  const ha = hoyo || agujero(m, a.s), hb = agujero(m, b.s); await m.mesa.paso(420, () => {}); m.sacudir(0.05, 700); await Promise.all([viaje(m, ha, a, 950, true), viaje(m, hb, b, 950, true)]);
  canje(); m.fondo.fogonazo("#a45bff", 0.4); await m.mesa.paso(620, () => {}); await Promise.all([viaje(m, hb, a, 620, false), viaje(m, ha, b, 620, false)]); // cada uno sale por el agujero del otro
  ha.cerrar(); hb.cerrar(); for (const f of [a, b]) m.onda(f.s, "#b98bff", true); m.mesa.pedir();
}
/** 风: luz, rayos y ondas detrás del dragón de piedra mientras está despierto. Devuelve cómo apagarla. */
export function furia(m, s) {
  const q = sitio(s), u = { op: { value: 0 }, golpe: { value: 1 } }, o = plano(FURIA, u, 7.4, -1); P(q.fi, q.r - 0.3, q.y + 2.7, o.position); m.mesa.mundo.add(o); let meta = 1;
  m.vivos.add((dt) => { u.op.value += (meta - u.op.value) * Math.min(1, dt * 5); u.golpe.value = Math.max(0, u.golpe.value - dt * 1.3); o.material.uniforms.t.value += dt; if (meta || u.op.value > 0.02) return true; o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); return false; });
  return () => { meta = 0; };
}
