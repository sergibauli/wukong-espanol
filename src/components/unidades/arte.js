// v36 · Dónde está cada imagen de Unidades (public/theme/unidades/).
const BASE = `${import.meta.env.BASE_URL}theme/unidades/`;
export const rutaMini = (unidad) => `${BASE}mini/${unidad}.webp`;
// Unidades con objeto propio ya publicado (lo mira vite.config.js al compilar)
const PROPIOS = new Set(__TESOROS__);
export const rutaTesoro = (unidad) => (PROPIOS.has(unidad) ? `${BASE}tesoros/${unidad}.webp` : null);
/** El medallón entero (cuenco y objeto) según cómo va la unidad: pendiente, curso o hecha. */
export const rutaMedallon = (unidad, estado) => (PROPIOS.has(unidad) ? `${BASE}tesoros/med/${unidad}-${estado}.webp` : null);
export const rutaMarco = (n) => `${BASE}${n}.webp`;
