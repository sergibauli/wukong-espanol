// Las láminas de ocho instantes del duelo (4 × 2 celdas), cada una pedida y descifrada una sola vez.
import { arte } from "./arte.js";

const LAMINAS = new Map();
export const lamina = (n) => { if (!LAMINAS.has(n)) { const i = new Image(); i.src = arte(`./juegos/viaje/${n}.webp`); LAMINAS.set(n, i.decode().then(() => i).catch((e) => { LAMINAS.delete(n); throw e; })); } return LAMINAS.get(n); };
const TENIDAS = new Map();
/** La onda de choque viene en blanco: se tiñe una vez para cada bando. Devuelve null hasta que está lista. */
export function ondaDe(k, tono) {
  if (!TENIDAS.has(k)) { TENIDAS.set(k, null); lamina("onda").then((i) => { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = i.width; c.height = i.height; x.drawImage(i, 0, 0); x.globalCompositeOperation = "multiply"; x.fillStyle = `rgb(${tono})`; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = "destination-in"; x.drawImage(i, 0, 0); TENIDAS.set(k, c); }).catch(() => TENIDAS.delete(k)); }
  return TENIDAS.get(k);
}
