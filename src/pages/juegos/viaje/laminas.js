// Las láminas de ocho instantes del duelo (4 × 2 celdas), cada una pedida y descifrada una sola vez.
import { arte } from "./arte.js";

const LAMINAS = new Map();
export const lamina = (n) => { if (!LAMINAS.has(n)) { const i = new Image(); i.src = arte(`./juegos/viaje/${n}.webp`); LAMINAS.set(n, i.decode().then(() => i).catch((e) => { LAMINAS.delete(n); throw e; })); } return LAMINAS.get(n); };
const TENIDAS = new Map();
/** La onda de choque viene en blanco: se tiñe una sola vez para cada bando (0, fuego; 1, hielo). */
export const ondaDe = (k) => { if (!TENIDAS.has(k)) TENIDAS.set(k, lamina("onda").then((i) => { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = i.width; c.height = i.height; x.drawImage(i, 0, 0); x.globalCompositeOperation = "multiply"; x.fillStyle = k ? "#d2eeff" : "#ffbe5c"; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = "destination-in"; x.drawImage(i, 0, 0); return c; }).catch((e) => { TENIDAS.delete(k); throw e; })); return TENIDAS.get(k); };
