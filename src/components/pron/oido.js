// ¿Lo que entendió el reconocimiento de voz es lo que había que decir? Se comparan sonidos, no letras: «vaca» y «baca»,
// «hola» y «ola» o «ya» y «lla» valen; cualquier sonido distinto, no. Nada de parecidos aproximados.
import { sonidosDe, sonidosDeSilaba } from "./articulacion.js";
import { normalizar } from "./textos.jsx";

const IGUALES = { β: "b", ð: "d", ɣ: "g" };
const SORDA = { b: "p", d: "t", g: "k" };
const letras = { b: "be", c: "ce", d: "de", g: "ge", k: "ca", p: "pe", q: "cu", t: "te", v: "be" }; // «te» → «T»
const NUMEROS = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince".split(" ");
const palabras = (t) => normalizar(t).split(" ").filter(Boolean).map((p) => letras[p] || (/^\d+$/.test(p) && NUMEROS[+p]) || p);
const llano = (sonidos) => sonidos.map((s) => IGUALES[s] || s).join(" ");
const suena = (t) => palabras(t).map((p) => llano(sonidosDe(p))).join(" ");
const sinVoz = (s) => s.split(" ").map((x) => SORDA[x] || x).join(" ");

/**
 * @param alternativas transcripciones, de más a menos probable
 * @param silaba { familia, s } si se practica una sílaba suelta (la familia decide: «ra» suave no es «rra»)
 * @returns { ok, oido } oido: la transcripción que cuenta
 */
export function coincide(alternativas, objetivo, silaba) {
  const meta = silaba ? llano(sonidosDeSilaba(silaba.familia, silaba.s)) : suena(objetivo), letra = normalizar(objetivo);
  const dichas = alternativas.filter((t) => normalizar(t));
  for (const t of dichas) {
    const trozos = silaba ? palabras(t) : [t]; // una sílaba se puede repetir: «ba ba»
    if (trozos.every((p) => normalizar(p) === letra || suena(p) === meta)) return { ok: true, oido: t };
    // si antes oyó la pareja sorda o sonora («que» por «gue»), una alternativa menos probable no lo arregla
    if (trozos.every((p) => sinVoz(suena(p)) === sinVoz(meta))) break;
  }
  return { ok: false, oido: dichas[0] || "" };
}

/** Palabras del objetivo que se entendieron, para frases y textos: [18, 20]. */
export function entendidas(oido, objetivo) {
  const quedan = palabras(oido).map(suena), meta = palabras(objetivo);
  const bien = meta.filter((p) => {
    const i = quedan.indexOf(suena(p));
    if (i >= 0) quedan.splice(i, 1);
    return i >= 0;
  });
  return [bien.length, meta.length];
}
