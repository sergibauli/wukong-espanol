// ¿Lo que entendió el reconocimiento de voz es lo que había que decir? Se comparan sonidos, no letras: «vaca» y «baca»,
// «hola» y «ola» o «ya» y «lla» valen; cualquier sonido distinto, no. Nada de parecidos aproximados.
import { sonidosDe, sonidosDeSilaba } from "./articulacion.js";
import { normalizar } from "./textos.jsx";

const IGUALES = { β: "b", ð: "d", ɣ: "g" };
// Lo que más se confunde: sonora con sorda, r con rr o l, y z con s
const CONFUNDE = { b: "p", d: "t", g: "k", rr: "l", r: "l", ɾ: "l", θ: "s" };
const letras = { b: "be", c: "ce", d: "de", g: "ge", k: "ca", p: "pe", q: "cu", t: "te", v: "be" }; // «te» → «T»
// El reconocimiento escribe los números en cifras: «veinte» llega como «20»
const HASTA_29 = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(" ");
const DECENAS = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" ");
const enLetras = (n) => (n < 30 ? HASTA_29[n] : n < 100 ? DECENAS[Math.floor(n / 10) - 3] + (n % 10 ? ` y ${HASTA_29[n % 10]}` : "") : n === 100 ? "cien" : String(n));
const palabras = (t) => normalizar(t).split(" ").filter(Boolean).flatMap((p) => (/^\d+$/.test(p) ? normalizar(enLetras(+p)).split(" ") : letras[p] || p));
const llano = (sonidos) => sonidos.map((s) => IGUALES[s] || s).join(" ");
const suena = (t) => palabras(t).map((p) => llano(sonidosDe(p))).join(" ");
const parecido = (s) => s.split(" ").map((x) => CONFUNDE[x] || x).join(" ");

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
    // si antes oyó el sonido con el que se confunde («que» por «gue», «pero» por «perro»), una alternativa menos probable no lo arregla
    if (trozos.every((p) => parecido(suena(p)) === parecido(meta))) break;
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
