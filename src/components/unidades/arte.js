// v34 · Dónde está cada imagen de Unidades (public/theme/unidades/, hechas con scripts/arte-unidades.mjs) y en qué caja va.
import { pieza } from "./piezas.js";
import { PARTES } from "./gestos.js";

const BASE = `${import.meta.env.BASE_URL}theme/unidades/`;
/** Una pieza en su caja de 150 × 140 unidades, con el suelo a 122. Las palabras y los globos largos necesitan más ancho */
export const CAJA = { w: 150, h: 140, y: 122 };
export const anchoPieza = (clave) => (/^(palabra|globo):/.test(clave) ? Math.max(CAJA.w, clave.split(":")[1].length * (clave[0] === "p" ? 40 : 18) + 70) : CAJA.w);
/** Los personajes de los diálogos (public/dialogo): `alto` en unidades de pieza, `w` = ancho de la foto si midiera 1200 de alto */
export const PERSONAJES = { chico: { alto: 124, w: 566 }, maestro: { alto: 130, w: 447 }, senora: { alto: 130, w: 403 }, vendedor: { alto: 118, w: 676 } };
export const CAJA_PJ = { w: 100, h: 136, y: 132 };

// Nombre de fichero: letras normales y, por las tildes, signos y mayúsculas que se pierden, un resumen del nombre entero
const slug = (t) => {
  let h = 5381;
  for (const c of t) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return `${t.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 26)}-${h.toString(36)}`;
};
/** Las capas de una pieza con ese movimiento: { base, partes, entera }. Sin partes sueltas, la imagen es la misma para cualquier movimiento */
export function despiece(clave, mov) {
  const r = PARTES[clave.split(":")[0]]?.[mov]?.(pieza(clave));
  return r?.partes.length ? r : { base: null, partes: [], entera: r?.entera };
}
export const nombrePieza = (clave, mov, n) => slug(clave) + (despiece(clave, mov).partes.length ? `.${mov}${n === undefined ? "" : n}` : "");
export const rutaPieza = (clave, mov, n) => `${BASE}piezas/${nombrePieza(clave, mov, n)}.webp`;
export const rutaPersonaje = (n, trozo) => `${BASE}personajes/${n}${trozo ? `.${trozo}` : ""}.webp`;
export const rutaMini = (unidad) => `${BASE}mini/${unidad}.webp`;
export const rutaEdificio = (id, luz) => `${BASE}edificios/${id}${luz ? ".luz" : ""}.webp`;
export const rutaMarco = (n) => `${BASE}${n}.webp`;
