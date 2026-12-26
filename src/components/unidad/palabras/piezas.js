// v38 · Qué objeto 3D lleva cada palabra de la sala Palabras. Las que no tienen (gramática, conectores…) se componen con tipos de imprenta.
// Reparto: scripts/palabras-arte/reparto.txt → reparto.js. Arte: scripts/palabras-arte → public/theme/palabras/NOMBRE.webp (foto),
// -mini.webp (lista) y -giro.webp (vistas de 6 en 6). pies.json: NOMBRE → cuánto baja hasta su plato; si no está ahí, no está pintado.
import { sinArticulo } from "../emojiPalabra.js";
import REPARTO from "./reparto.js";
import PIES from "./pies.json";
import G24 from "./giros24.json";

const CORTOS = new Set(G24); // la vuelta en 24 vistas; las demás, en 36
export const vistasDe = (nombre) => (CORTOS.has(nombre) ? 24 : 36);

const HUMEA = new Set(["cafe", "sopa", "cena", "desayuno", "tetera"]);
const MAPA = new Map(Object.entries(REPARTO).flatMap(([objeto, palabras]) => palabras.split("|").map((p) => [p, objeto])));

/** El chino decide cuando el español tiene dos sentidos («nota=分数»). */
export function objetoDe(palabra, zh) {
  const w = String(palabra || "").trim().toLowerCase(), s = sinArticulo(w);
  const nombre = MAPA.get(`${w}=${zh}`) || MAPA.get(`${s}=${zh}`) || MAPA.get(w) || MAPA.get(s);
  return nombre && nombre in PIES ? { nombre, pie: PIES[nombre], vistas: vistasDe(nombre), humea: HUMEA.has(nombre) } : null;
}
/** Solo comida y bebida: lo que la guía sirve en sus vaporeras. */
const COMIDA = new Set("hambre sed desayuno cuenco merienda cena campanacocina brote pollo carne pescado pan arroz pasta tomate lechuga zanahoria cebolla manzana platano naranja fresa uva sandia huevos sopa ensalada agua cafe tetera zumo cerveza vino sangria".split(" "));
export function piezaDe(palabra) {
  const o = objetoDe(palabra);
  return o && COMIDA.has(o.nombre) ? o : null;
}
export const letraDe = (palabra) => (sinArticulo(palabra).match(/\p{L}|\d/u)?.[0] || "?").toUpperCase();
export const fotoDe = (n, tipo = "") => `./theme/palabras/${n}${tipo}.webp`;

/** Reparte una palabra o frase en renglones de tipos: cuatro como mucho, sin artículo ni aclaraciones entre paréntesis. */
export function renglonesDe(palabra) {
  const limpia = sinArticulo(palabra).replace(/\s*\([^)]*\)/g, "").replace(/…|\.{2,}/g, " ").replace(/[.,]/g, "").replace(/\s+(?=[?!])/g, "").trim() || String(palabra);
  const trozos = limpia.split(/\s+\/\s+/).map(sinArticulo), palabras = limpia.split(/\s+/).filter((x) => x !== "/");
  const junta = (max) => palabras.reduce((f, p) => (f.length && (f[f.length - 1] + p).length < max ? [...f.slice(0, -1), `${f[f.length - 1]} ${p}`] : [...f, p]), []);
  if (trozos.length > 1 && trozos.length < 4 && trozos.every((x) => x.length < 12)) return trozos;
  // El reparto que deja los tipos más grandes: el lado lo limitan el renglón más largo (0,74 de ancho) y el número de renglones (0,6 de alto)
  const lado = (f) => Math.min(0.74 / Math.max(3, ...f.map((x) => x.length)), 0.6 / f.length);
  let mejor = null;
  for (let max = Math.max(...palabras.map((x) => x.length)); max <= limpia.length; max++) {
    const f = junta(max);
    if (f.length < 5 && (!mejor || lado(f) > lado(mejor) * 1.02)) mejor = f;
  }
  return mejor || [limpia];
}

/** Figura propia de una palabra para juegos y lecciones: { src, mini } o null (nunca un emoji). `otra`: la palabra tal como está en la unidad. */
export function figuraDe(palabra, zh, otra) {
  const o = (otra && objetoDe(otra, zh)) || objetoDe(palabra, zh);
  return o ? { src: fotoDe(o.nombre), mini: fotoDe(o.nombre, "-mini") } : null;
}
