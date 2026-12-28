// v68 · Los dos mundos del dueño (mundo-fuego y mundo-hielo, -h apaisado y -v vertical) y sus dragones, que viven dentro del cuadro: respiran, cargan y soplan (aliento.js).
// Los usan la tirada de la torre (cine.js), el campo del duelo (campo.js), la escena del tambor (tamborGL.js) y, sin WebGL, los estilos de Duelo.jsx.
// Todo en partes de la lámina o de la pantalla, con la y hacia abajo.
/** De cada lámina: proporción, boca (donde nace el aliento), ojo, cabeza (centro y radio, en anchos) y, en apaisado, la meseta que pisa el luchador. */
export const MUNDOS = [
  { h: { as: 2048 / 1152, boca: [0.345, 0.335], ojo: [0.331, 0.23], cab: [0.315, 0.24, 0.085], meseta: [0.205, 0.655] }, v: { as: 1008 / 2240, boca: [0.665, 0.37], ojo: [0.752, 0.334], cab: [0.74, 0.355, 0.17] } },
  { h: { as: 2048 / 1152, boca: [0.655, 0.375], ojo: [0.691, 0.245], cab: [0.7, 0.27, 0.085], meseta: [0.815, 0.555] }, v: { as: 1152 / 2048, boca: [0.205, 0.213], ojo: [0.228, 0.163], cab: [0.265, 0.145, 0.15] } },
];
export const esAlta = (W, H) => W < H * 0.9;
export const lamina = (k, alta) => `mundo-${k ? "hielo" : "fuego"}-${alta ? "v" : "h"}`;
/** Dónde cae la lámina de `k` en una pantalla de W×H: { x, y, w, h }, y encima la boca, el ojo, la meseta y el dado en el aire. `solo`: llena la pantalla (torre); si no, comparte el campo del duelo. */
export function encaje(W, H, k, solo) {
  const alta = esAlta(W, H), m = MUNDOS[k][alta ? "v" : "h"], as = W / H; let x, y, w, h;
  if (!alta) { w = Math.max(1, m.as / as) * (solo ? 1.06 : 1); h = (w * as) / m.as; x = (1 - w) * (solo ? 0.5 : k ? 0.97 : 0.2); if (!solo && !k) x -= Math.min(0.055, Math.max(0, x + 0.055 * w)); /* el mundo de fuego, corrido a la izquierda hasta que su roca roza el borde: así el dado tiene sitio antes de la frontera */ y = solo && as > 1.9 ? 0 : (1 - h) * (k ? 0.2 : 0.3); }
  else if (solo) { w = Math.max(1.22, (m.as / as) * 1.02); h = (w * as) / m.as; x = (1 - w) * (k ? 0.12 : 0.9); y = Math.max(1 - h, (k ? 0.22 : 0.34) - m.boca[1] * h); y = Math.min(0, y); }
  else { h = Math.max(k ? 0.86 : 0.8, as / m.as); w = (h * m.as) / as; x = (1 - w) * (k ? 0.1 : 1); y = k ? 0 : 0.585 - m.boca[1] * h; }
  const en = ([a, b]) => [x + a * w, y + b * h], boca = en(m.boca);
  const dado = solo ? (alta ? (k ? [0.56, 0.47] : [0.36, 0.55]) : k ? [0.46, 0.63] : [0.56, 0.6]) : alta ? (k ? [0.42, 0.34] : [0.47, 0.5]) : k ? [0.535, 0.58] : [0.5, 0.53];
  return { x, y, w, h, alta, boca, ojo: en(m.ojo), cab: [...en(m.cab), m.cab[2] * w], meseta: m.meseta && en(m.meseta), dado };
}
/** `mundoVivo(lamina, p, k, caja, cab, boca, ojo, gesto)`: el color del mundo en el punto `p` de la pantalla. `gesto`: x, cuánto toma aire (0–1); y, cuánto sopla; z, brío. La cabeza echa atrás y se lanza; la crin ondea, la lava corre, el agua y el hielo brillan y el fondo se mueve menos que el primer plano. Pide az, vn (campo.js) y `t`. */
export const VIVO = /* glsl */ `
float alfaVivo; // lo que tapa la lámina en ese punto (las recortadas de cine.js), 0 fuera de ella
vec2 dobla(vec2 q){ return clamp(1. - abs(1. - mod(q, 2.)), .0015, .9985); }
vec3 mundoVivo(sampler2D mapa, vec2 p, float as, float k, vec4 caja, vec3 cab, vec2 boca, vec2 ojo, vec3 gesto){
  vec2 A = vec2(as, 1.), e = (p - cab.xy) * A, b = (p - boca) * A, dir = normalize((boca - cab.xy) * A); float R = cab.z * as;
  float cabeza = exp(-dot(e, e) / (R * R * 1.5)), cuello = exp(-dot(e, e) / (R * R * 7.)), w = t * mix(2.05, 1.75, k) + k * 1.6;
  vec2 mueve = dir * R * (.026 * sin(w) - .16 * gesto.x + .17 * gesto.y) * mix(cuello, cabeza, .6) + vec2(0., R * .022 * sin(w - .9)) * cuello + vec2(sin(t * 41.), cos(t * 47.)) * R * .010 * gesto.y * cabeza;
  float detras = clamp(-dot(e, dir) / R, 0., 1.6) * exp(-dot(e, e) / (R * R * 5.)); mueve += vec2(-dir.y, dir.x) * sin(t * 3.1 + dot(e, dir) / R * 5.) * R * .020 * detras * (1. + gesto.y); // la crin ondea
  float lado = dot(b, vec2(-dir.y, dir.x)) * (dir.x > 0. ? 1. : -1.), man = exp(-dot(b, b) / (R * R * .22)) * smoothstep(-.1 * R, .16 * R, lado); mueve.y += R * .10 * man * max(gesto.y, gesto.x * .45); // baja la mandíbula
  vec2 q = (p - mueve / A - caja.xy) / caja.zw; float bajo = smoothstep(.55, 1., q.y);
  vec2 aire = (vec2(vn(q * vec2(26., 20.) + vec2(0., t * 1.7)), vn(q * vec2(22., 26.) + vec2(9., t * 1.9))) - .5) * .0022; q += aire; q.x += sin(q.y * 90. - t * 2.2 + q.x * 14.) * .0011 * bajo * k;
  vec2 q0 = step(vec2(0.), q) * step(q, vec2(1.)); q = dobla(q); vec4 tx = texture2D(mapa, vec2(q.x, 1. - q.y)); alfaVivo = tx.a * q0.x * q0.y; vec3 c = tx.rgb; float l = dot(c, vec3(.3, .55, .15));
  float brasa = (1. - k) * smoothstep(.45, .95, c.r) * smoothstep(.15, .5, c.g), corre = vn(vec2(q.x * 26., q.y * 19. - t * .7)) * vn(vec2(q.x * 55. + 7., q.y * 34. - t * 1.5)); { float x = brasa * (corre * 1.5 - .34); c *= vec3(1. + x * .7, 1. + x * 1.25, 1. + x * 1.2); } // la lava corre
  float vela = k * smoothstep(.62, .95, l), dest = pow(vn(q * vec2(150., 120.) + vec2(t * .7, -t * .4)), 5.); c += vela * dest * vec3(.75, .9, 1.) * 1.5; // el hielo chispea
  vec2 o = (p - ojo - mueve / A) * A / R; float mira = exp(-dot(o, o) * 90.), halo = exp(-dot(o, o) * 14.); c += mix(vec3(1., .62, .16), vec3(.45, .85, 1.), k) * (mira * (.34 + .16 * sin(w * 1.3) + .30 * gesto.y + .45 * gesto.x) + halo * (.06 + .4 * gesto.z + .06 * gesto.y));
  c += c * mix(vec3(1., .45, .12), vec3(.25, .6, 1.), k) * cuello * (gesto.x * .4 + gesto.y * .16 + gesto.z * .3); return min(c, 1.25); }`;
