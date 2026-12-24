// Qué dice el pabellón de Mi progreso con las notas del alumno. Sin three ni DOM: lo usan el objeto 3D y la alternativa SVG.
export const ORDEN = ["lectura", "escritura", "audicion", "oral"]; // grupo 1 a la izquierda, grupo 2 a la derecha
export const EJES = [-3, -1, 1, 3]; // x de cada columna
export const PIE = 0.3, PUNTO = 0.1; // alto del basamento y de cada punto de nota
export const altura = (nota) => PIE + Math.max(0, Math.min(25, nota)) * PUNTO;
export const MARCA = altura(15);
const TOPE = 0.17; // inclinación máxima, para que se lea y no se caiga

/**
 * notas: cuatro números o null, en ORDEN · apto: los dos grupos llegan a 30/50
 * → { modo: "obra" | "ladeado" | "recto", a, b }: el dintel es la recta y = a + b·x
 */
export function tejado(notas, apto) {
  const h = notas.map((n) => (n == null ? null : altura(n)));
  const max = Math.max(0, ...h.filter((v) => v != null));
  if (h.some((v) => v == null)) return { modo: "obra", a: Math.max(2.05, max + 0.12), b: 0 };
  if (apto) return { modo: "recto", a: max, b: 0 };
  // Un tejado rígido descansa en las dos columnas entre las que cae su centro (arista de la envolvente sobre x = 0)
  let mejor = null;
  for (let i = 0; i < 2; i++)
    for (let j = 2; j < 4; j++) {
      const b = (h[j] - h[i]) / (EJES[j] - EJES[i]), a = h[i] - b * EJES[i];
      if (!mejor || a > mejor.a) mejor = { a, b };
    }
  const b = Math.max(-TOPE, Math.min(TOPE, mejor.b));
  return { modo: "ladeado", a: Math.max(...h.map((v, i) => v - b * EJES[i])), b };
}
