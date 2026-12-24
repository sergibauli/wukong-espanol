// El compás del montaje: las piezas de la frase y las barras del cerrojo golpean en los mismos instantes (ms).
export const MONTAJE = { abre: 420, barras: [760, 900, 1040, 1180, 1320], llave: 1840, fin: 2700 };
export const CHOQUE = { golpe: 430, fin: 1250 };

/** Instantes de golpe para n piezas de frase: la última entra con la llave y las demás se reparten entre las barras. */
export function golpesDe(n) {
  const { barras, llave } = MONTAJE;
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? llave : barras[Math.round((i * (barras.length - 1)) / Math.max(1, n - 2))]));
}
