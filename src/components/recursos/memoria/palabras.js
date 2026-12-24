// Parte por sílabas (reglas del español) las palabras que no caben en un renglón de una ficha pequeña: «desafortuna-» / «damente».
const V = "aeiouáéíóúüAEIOUÁÉÍÓÚÜ", GRUPO = /^(?:[pbcfgkt][rl]|dr|ch|ll|rr|qu|gu)$/i;
function silabas(p) {
  const cortes = [];
  for (let i = 1; i < p.length - 1; i++) {
    // se corta delante de la última consonante (o grupo) que va antes de vocal
    if (V.includes(p[i]) || !V.includes(p[i + 1]) && !GRUPO.test(p.slice(i, i + 2))) continue;
    if (GRUPO.test(p.slice(i - 1, i + 1)) && !V.includes(p[i - 1])) continue;
    if (i >= 2 && p.length - i >= 3) cortes.push(i);
  }
  return cortes;
}
export function partir(texto, max = 10) {
  return String(texto || "").trim().split(/\s+/).flatMap(function corta(p) {
    if (p.length <= max) return [p];
    const c = silabas(p), medio = Math.min(max - 1, Math.ceil(p.length / 2) + 1), i = c.filter((x) => x <= medio).pop() ?? c[0];
    return i ? [`${p.slice(0, i)}-`, ...corta(p.slice(i))] : [p];
  });
}
/** Renglones de hasta `max` letras; las palabras de más de `corte` se parten y tras el guion se salta de renglón. */
export function renglones(texto, max, corte = max) {
  const r = [];
  for (const p of partir(texto, corte)) { const u = r[r.length - 1]; if (u && !u.endsWith("-") && (u + p).length < max) r[r.length - 1] = `${u} ${p}`; else r.push(p); }
  return r;
}
