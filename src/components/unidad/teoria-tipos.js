// v34 · Qué clase de contenido es cada lista de la teoría: de ello depende cómo se pinta y cuánto ocupa
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu;
export const EJEMPLOS = /EJEMPLO|FRASES? (DE|MODELO)|^Ejemplo/i;
export const limpio = (s) => String(s || "").replace(/\*\*/g, "").replace(EMOJI, "").trim();

const esFrase = (t) => /[.!?…»"]$/.test(t) || /^[¿¡«"]/.test(t) || t.split(/\s+/).length >= 6;
export const esConj = (t) => {
  const p = limpio(t).split(/\s*,\s*/);
  return p.length >= 4 && p.length <= 8 && p.every((x) => x && x.length <= 18 && !/\s.*\s/.test(x));
};
// «comer → ¡Come!»: dos formas cortas de la misma palabra
const esCambio = (x, t) => x.def && !x.sub && !x.cita && /→/.test(t) && limpio(x.term).length <= 26 && limpio(x.def).length <= 34;

export function tipoLista(b, enEjemplos) {
  const items = b.items;
  const txt = items.map((x) => limpio(x.raw ?? x.term));
  if (items.every((x, i) => esConj(txt[i]) && !x.sub)) return "conj";
  if (enEjemplos && items.every((x) => !x.sub)) return "frases";
  if (b.ordenada) return "pasos";
  if (items.every((x, i) => esCambio(x, txt[i]))) return "cambio";
  const conDef = items.filter((x) => x.def).length;
  // Palabras sueltas: se mira la palabra, no lo que lleve aclarado entre paréntesis o detrás
  const sola = items.map((x) => limpio(x.term).replace(/\s*[（(][^）)]*[）)]/g, "").trim());
  if (items.length >= 2 && conDef <= items.length * 0.34 && items.every((x, i) => !x.sub && !x.cita && limpio(x.def).length <= 46 && sola[i].length <= 40 && sola[i].split(/[\s/]+/).length <= 5 && !esFrase(sola[i]))) return "vocab";
  if (conDef >= items.length * 0.5) return "defs";
  // Una explicación larga no es una frase para decir en voz alta
  if (txt.reduce((n, t) => n + t.length, 0) / txt.length > 72) return "regla";
  if (items.filter((_, i) => esFrase(txt[i])).length >= items.length * 0.7 && items.every((x) => !x.sub)) return "frases";
  return "regla";
}

// En pantallas anchas las tarjetas van lado a lado: de dos en dos o de tres en tres, según cuántas son y lo que dicen
export function columnas(items, corto) {
  const n = items.length;
  if (n < 2) return 1;
  // Una palabra larga («Muchísimas») necesita una tarjeta más ancha
  const palabra = Math.max(...items.map((x) => Math.max(...limpio(x.term).split(/[\s/]+/).map((w) => w.length))));
  const largo = corto ? Math.max(...items.map((x) => limpio(x.raw ?? x.term).length + (x.sub || []).join("").length)) : 0;
  return largo > corto * 1.9 ? 1 : n === 2 || n === 4 || largo > corto || (corto && palabra > 9) || palabra > 13 ? 2 : 3;
}
