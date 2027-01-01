// v84 · Viaje del Rey Mono · las escenas de cine del duelo: el dragón de cada uno antes del golpe que decide, el que lo recibe saliendo por los aires, quien lo para con el escudo y la victoria.
// Cada una es una ilustración del dueño con una máscara (scripts/viaje-movimiento/escenas.py): el personaje se despega del fondo, el fuego o el hielo fluye y la cámara se mueve. No son fotos quietas.
// Sin WebGL o en un equipo justo sale la ilustración con un acercamiento. Con «reducir movimiento» no sale.
import React from "react";
import { arte } from "./arte.js";
import { QUIEN } from "./personajes.js";

/** Cuánto dura cada escena, en ms. */
export const ESCENA = { ataque: 1750, victoria: 2700, golpe: 1350, defensa: 1350 };
/** El nombre de su ataque: [español, chino]. */
export const FIRMA = { oro: ["¡Dragón de fuego!", "烈焰神龙！"], jade: ["¡Dragón de hielo!", "寒冰神龙！"], laca: ["¡Dragón de luz!", "金光神龙！"], lapis: ["¡Dragón de cristal!", "水晶神龙！"], hoja: ["¡Dragón del bosque!", "森林神龙！"] };
// Dónde está el personaje y dónde el dragón, en fracción de la imagen; hacia dónde ataca (1, a la derecha) y de qué color son las chispas
const SITIO = {
  mono: { ataque: [0.3, 0.38, 0.47, 0.33, 1], victoria: [0.37, 0.42, 0.42, 0.2], defensa: [0.41, 0.4, 0.68, 0.4, 1], golpe: [0.47, 0.37, 0.2, 0.4, -1], luz: [1, 0.5, 0.14] },
  yumimi: { ataque: [0.3, 0.37, 0.5, 0.35, 1], victoria: [0.48, 0.37, 0.28, 0.24], defensa: [0.51, 0.5, 0.27, 0.25, -1], golpe: [0.68, 0.51, 0.25, 0.28, -1], luz: [0.5, 0.85, 1] },
  luz: { ataque: [0.64, 0.45, 0.36, 0.33, -1], victoria: [0.37, 0.42, 0.56, 0.25], defensa: [0.44, 0.42, 0.68, 0.38, 1], golpe: [0.7, 0.53, 0.25, 0.25, -1], luz: [1, 0.78, 0.25] },
  nube: { ataque: [0.33, 0.42, 0.52, 0.3, 1], victoria: [0.37, 0.45, 0.53, 0.25], defensa: [0.36, 0.52, 0.56, 0.5, 1], golpe: [0.62, 0.5, 0.25, 0.45, -1], luz: [1, 0.55, 1] },
  hoja: { ataque: [0.29, 0.38, 0.75, 0.45, 1], victoria: [0.37, 0.42, 0.55, 0.25], defensa: [0.42, 0.42, 0.57, 0.38, 1], golpe: [0.61, 0.4, 0.3, 0.4, -1], luz: [0.55, 1, 0.3] },
};
const TONO = { mono: 25, yumimi: 205, luz: 42, nube: 300, hoja: 115 };
/** Lo que hay que girar el color del fuego (lado 0) o del hielo (lado 1) para que el ataque que decide sea del color de su dragón, en grados. */
export const girado = (color, lado) => ((TONO[QUIEN[color]] - (lado ? 205 : 25) + 540) % 360) - 180;
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const TRAIDAS = new Map(), LISTAS = new Map();
const foto = (u) => { const i = new Image(); i.src = arte(u); return i.decode().then(() => i); };
/** Pide la ilustración y su máscara, una sola vez. */
export function traeEscena(color, tipo) {
  const n = `${QUIEN[color]}-${tipo}`; if (!SITIO[QUIEN[color]]) return;
  if (!TRAIDAS.has(n)) TRAIDAS.set(n, Promise.all([foto(`./juegos/viaje/escenas/${n}.webp`), foto(`./juegos/viaje/escenas/${n}-m.png`)]).then((l) => { LISTAS.set(n, l); }).catch(() => TRAIDAS.delete(n)));
}
/** Solo sale si ya está entera: nunca se espera por ella. */
export const hayEscena = (color, tipo) => !quieto() && LISTAS.has(`${QUIEN[color]}-${tipo}`);

const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
const FRAG = `precision highp float;
uniform sampler2D foto, mascara; uniform vec2 R; uniform vec4 sitio; uniform vec3 luz, golpea; uniform float t, dura, espejo, gana;
float az(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
vec3 pinta(vec2 u) {
  vec4 m = texture2D(mascara, u); vec2 c = u - sitio.xy; float a = m.r;
  // el personaje, más cerca: se agranda y flota por su cuenta, y se le mueve el pelo
  vec2 v = u - a * (c * .05 * smoothstep(0., dura, t) + vec2(.004 * sin(t * 2.3), .007 * sin(t * 3.1)));
  v += a * .0022 * vec2(vn(u * 26. + t * 5.) - .5, vn(u * 26. - t * 4.) - .5) * smoothstep(.05, .3, length(c));
  float e = m.g * (1. - a);
  // el fuego fluye: dos copias que corren por turnos, sin que se note cuándo vuelve a empezar cada una
  vec2 d = u - sitio.zw, g = vec2(-d.y * 1.2, d.x * .8) * 1.1, n = vec2(vn(u * 7. + vec2(0., t * .9)) - .5, vn(u * 7. + vec2(9., -t * .9)) - .5); vec2 corre = (g + n * .9 + vec2(0., -.25)) * .085 * e;
  float q = fract(t * 1.15), w = abs(2. * q - 1.); vec3 x = mix(texture2D(foto, v - corre * (q - .5)).rgb, texture2D(foto, v - corre * (fract(q + .5) - .5)).rgb, w);
  float brillo = max(x.r, max(x.g, x.b)); if (golpea.r >= 0.) x = mix(x, mix(golpea * brillo * 1.25, vec3(1.), smoothstep(.72, 1.05, brillo) * .8), e * .92 * smoothstep(.15, .5, brillo)); // lo que le cae encima es del color de quien ataca
  x += x * luz * e * brillo * (.15 + .75 * smoothstep(.45, .85, vn(u * 9. + vec2(-t * 2.2, t * 2.6)))); 
  return x + luz * .05 * a * (.5 + .5 * sin(t * 9.)); }
void main() {
  vec2 s = gl_FragCoord.xy / R; s.y = 1. - s.y; if (espejo > .5) s.x = 1. - s.x; float asp = R.x / R.y / (16. / 9.), f = t / dura;
  // la cámara: entra de golpe, se acerca despacio y, en el ataque, sale lanzada hacia el dragón
  float sale = gana > .5 ? 0. : smoothstep(dura - .42, dura, t), z = mix(1.5, 1.1, 1. - exp(-t * 7.)) + (gana > .5 ? .1 : .14) * f + sale * sale * 1.1; if (asp < .8) z -= .14; vec2 tam = vec2(min(1., asp), min(1., 1. / asp)) / z;
  vec2 mira = mix(mix(sitio.zw, sitio.xy, smoothstep(0., .5, t)), sitio.zw, sale * .7); if (asp > 1.) mira.y = mix(mira.y, .45, .3); mira = mix(mira, vec2(.5), .25 * min(1., asp));
  mira += (vec2(vn(vec2(t * 24., 1.)), vn(vec2(t * 24., 7.))) - .5) * (.03 * exp(-t * 5.) + .018 * sale); vec2 c = clamp(mira, tam * .5, 1. - tam * .5), u = c + (s - .5) * tam;
  float borron = .10 * exp(-t * 11.) + .13 * sale; vec3 x = vec3(0.); float ruido = az(gl_FragCoord.xy);
  if (borron > .004) { for (int i = 0; i < 7; i++) x += pinta(clamp(mix(u, mira, borron * (float(i) + ruido) / 7.), .001, .999)); x /= 7.; } else x = pinta(u);
  // chispas sueltas, en tres distancias
  for (int i = 0; i < 3; i++) { float k = float(i), h = 5. + k * 4.; vec2 p = (s - .5) * vec2(R.x / R.y, 1.) * h / (1. + .5 * f) + vec2(-t * (1.6 - k * .3), t * (1.5 - k * .25)) + k * 7.3, j = floor(p); float o = az(j + k); if (o > .55) { vec2 l = fract(p) - .5 - (vec2(az(j + 3.), az(j + 5.)) - .5) * .6; l = mat2(.7, .7, -.7, .7) * l; x += luz * (.9 - k * .2) * exp(-dot(l * l, vec2(90., 900.)) * (1.4 - k * .3)) * (.6 + .4 * sin(t * 20. + o * 60.)); } }
  float borde = length((s - .5) * vec2(1., .9)); x *= 1. - .55 * smoothstep(.38, .78, borde);
  float rayo = pow(vn(vec2(atan(s.y - .5, (s.x - .5) * R.x / R.y) * 22., floor(t * 24.))), 6.) * smoothstep(.25, .75, borde); x += (luz * .5 + .5) * rayo * (1.4 * exp(-t * 6.) + 1.6 * sale);
  x = mix(x, vec3(1., .98, .94), .85 * clamp(1.15 * exp(-t * 18.) + smoothstep(dura - .1, dura, t), 0., 1.)); gl_FragColor = vec4(x, 1.); }`;

/** Prepara el lienzo. Devuelve { pinta(t), suelta() } o lanza si no hay WebGL. */
function monta(c, [f, m], sitio, luz, dura, espejo, gana, golpea) {
  const g = c.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!g) throw new Error("sin webgl");
  const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o) || "shader"); g.attachShader(pr, o); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error("enlace"); g.useProgram(pr); const U = (n) => g.getUniformLocation(pr, n);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  [f, m].forEach((i, n) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, i); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.uniform1i(U(n ? "mascara" : "foto"), n); });
  g.viewport(0, 0, c.width, c.height); g.uniform2f(U("R"), c.width, c.height); g.uniform4f(U("sitio"), ...sitio.slice(0, 4)); g.uniform3f(U("luz"), ...luz); g.uniform3f(U("golpea"), ...(golpea || [-1, 0, 0])); g.uniform1f(U("dura"), dura); g.uniform1f(U("espejo"), espejo ? 1 : 0); g.uniform1f(U("gana"), gana ? 1 : 0); const T = U("t");
  return { pinta: (t) => { g.uniform1f(T, t); g.drawArrays(g.TRIANGLES, 0, 3); }, suelta: () => g.getExtension("WEBGL_lose_context")?.loseContext() };
}

/** La escena a toda pantalla. `lado`: 0, sale quien está a la izquierda; 1, quien está a la derecha (la imagen se da la vuelta si hace falta). `rival`: el color de quien ataca, en el golpe y la defensa. */
export function Escena({ color, tipo, lado = 0, ligera, rival }) {
  const caja = React.useRef(null), [plana, ponPlana] = React.useState(!!ligera), q = QUIEN[color], S = SITIO[q], sitio = S[tipo], gana = tipo !== "ataque" /* la cámara se queda con el personaje */, dura = ESCENA[tipo] / 1000, suya = (tipo === "golpe" || tipo === "defensa") && SITIO[QUIEN[rival]]?.luz, espejo = !!sitio[4] && (lado ? 1 : -1) === sitio[4];
  React.useLayoutEffect(() => { const n = document.querySelector(".vj-dado-encima"); if (n) n.style.visibility = "hidden"; return () => { if (n) n.style.visibility = ""; }; }, []); // los dados van en otra capa, por encima
  React.useEffect(() => {
    if (plana) return; const l = LISTAS.get(`${q}-${tipo}`), c = document.createElement("canvas"), n = caja.current; if (!l || !n) return; let r = 0, e;
    const k = Math.min(devicePixelRatio || 1, 1600 / Math.max(innerWidth, innerHeight), 1.5); c.width = Math.round(innerWidth * k); c.height = Math.round(innerHeight * k); // más puntos que la ilustración no se ven
    try { e = monta(c, l, sitio, suya || S.luz, dura, espejo, gana, suya); } catch { ponPlana(true); return; }
    n.appendChild(c); const t0 = performance.now(), paso = (a) => { e.pinta(Math.min(dura, Math.max(0, (a - t0) / 1000))); r = requestAnimationFrame(paso); }; paso(t0);
    return () => { cancelAnimationFrame(r); e.suelta(); c.remove(); };
  }, [plana]);
  return <div ref={caja} className={`vj-pelicula es-${tipo}`} style={{ "--x": `${sitio[0] * 100}%`, "--m": espejo ? -1 : 1, "--dura": `${dura}s` }} aria-hidden="true">{plana && <img src={arte(`./juegos/viaje/escenas/${q}-${tipo}.webp`)} alt="" />}</div>;
}
