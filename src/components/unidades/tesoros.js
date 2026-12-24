// v36 · El tesoro de cada unidad: el objeto 3D que flota en su nube dentro de la puerta de luna. Es el suyo propio (tesoros/N.webp) en cuanto está
// publicado; mientras tanto, una figurita del Diccionario que va con el tema.
// `agua`: hasta dónde (de 0 a 1, desde arriba) asoman los barcos y lo que flota; `pie`: cuánto se hunde en la nube lo demás. `lado`: tamaño.
import { rutaTesoro } from "./arte.js";

const BOTICA = `${import.meta.env.BASE_URL}theme/botica/piezas/`;
const PIEZAS = {
  campana: { pie: 0.12, lado: 1.02 }, junco: { agua: 0.77, lado: 1.26 }, globo: { lado: 1 }, abaco: { lado: 0.98 }, casa: { agua: 0.9, lado: 1.1 }, pagoda: { agua: 0.95, lado: 1.1 }, colores: {}, corazon: {}, sello: {}, monedas: {},
  sol: {}, carpa: { agua: 0.68, lado: 1.1 }, loto: { agua: 0.7, lado: 1.15 }, tetera: {}, calabaza: {}, abanico: {}, balon: {}, balanza: {}, esfera: {}, espejo: {}, molinillo: {}, libro: {},
};
const DE = {
  campana: [1, 3, 36, 50, 64, 79, 84, 87], loto: [2, 51, 69, 89], abaco: [4, 5, 12, 90], globo: [6, 22, 40, 82], casa: [7, 15, 35, 57, 68], sello: [8, 37, 61, 62, 80], esfera: [9, 11, 28, 34, 43, 54, 58, 72], sol: [10, 21, 46, 47, 85],
  colores: [13, 31, 70, 73], corazon: [14, 81], tetera: [16, 29, 65], abanico: [17, 24, 26, 32, 66], calabaza: [18, 59], balon: [19], junco: [20, 27, 71], carpa: [23, 45, 49], molinillo: [30, 38, 44, 52], balanza: [33, 63, 75, 76, 88],
  libro: [39, 41, 60, 74, 78, 86], pagoda: [42, 48], espejo: [25, 53, 77], monedas: [55, 56, 67, 83],
};
const POR_UNIDAD = new Map(Object.entries(DE).flatMap(([p, us]) => us.map((u) => [u, p])));

export function tesoro(unidad) {
  const propio = rutaTesoro(unidad);
  if (propio) return { foto: propio, agua: 0, pie: 0.05, lado: 1.05 };
  const n = POR_UNIDAD.get(unidad) || "campana", p = PIEZAS[n];
  return { foto: `${BOTICA}${n}-g.webp`, agua: p.agua || 0, pie: p.agua ? 1 - p.agua : p.pie || 0.05, lado: p.lado || 1 };
}
