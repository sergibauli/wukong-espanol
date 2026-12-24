// v34 · Dónde está cada imagen de Unidades (public/theme/unidades/).
const BASE = `${import.meta.env.BASE_URL}theme/unidades/`;
export const rutaMini = (unidad) => `${BASE}mini/${unidad}.webp`;
export const rutaMarco = (n) => `${BASE}${n}.webp`;
