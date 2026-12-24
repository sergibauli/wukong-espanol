// v34 · Qué le pasa a cada palabra de la regla, sacado de los datos: «vivir → ¡Vive!» con «quita la -IR, añade -E».
import { limpio } from "../teoria-tipos.js";
import fuente from "./glifos.js";

const llana = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * de = infinitivo · corte = letras que se quedan · forma = la palabra nueva sin signos · previa = «No» de los negativos.
 * En «hablar → habla» basta con que caiga la «r»; con `entera`, se va la terminación completa, tal como dice la regla.
 */
export function fichaDe(item, entera) {
  const de = limpio(item?.term);
  const m = limpio(item?.def).match(/^([¡¿]?)(?:(No)\s)?(\p{L}+)([!?.]?)$/u);
  if (!m || !/^\p{L}{3,11}$/u.test(de)) return null;
  const [, ini, previa = "", forma, fin] = m;
  let corte = 0;
  while (corte < de.length && corte < forma.length && llana(de[corte]) === llana(forma[corte])) corte++;
  // Si cambia la raíz («hacer → haga»), no hay terminación que señalar: la forma se enseña entera
  if (corte < Math.max(2, de.length - 2)) return null;
  if (entera && corte === de.length - 1 && /[aeií]r$/.test(de)) corte--;
  if (![...de, ...forma, ...ini, ...previa, ...fin].every((c) => fuente.includes(c))) return null;
  return { de, corte, forma, previa, ini, fin };
}

/** «Verbos -AR» + «Quita la -AR, añade -A» → lo que se quita y lo que se pone, a trozos, sin tocar el texto. */
export function partirRegla(regla) {
  return String(regla || "")
    .split(/(-\p{Lu}+(?:\/-\p{Lu}+)*)/u)
    .filter(Boolean)
    .map((x, i, todos) => ({ x, tipo: x[0] === "-" && x.length > 1 ? (todos.slice(0, i).some((y) => /^-\p{Lu}/u.test(y)) ? "pone" : "quita") : "" }));
}
