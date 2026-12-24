// Preguntas de un examen de práctica en la forma que usa la sala (nueva/Pregunta.jsx).
// Las opciones salen en un orden propio de cada intento (semilla); lo guardado es siempre el índice original.
const sinLetra = (o) => String(o).replace(/^[a-dA-D][).\]]\s*/, "");
const llano = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const VACIAS = new Set("para como pero porque cuando donde sobre entre desde hasta este esta esto unos unas ellos ella mucho muchos muy".split(" "));
const claves = (t) => llano(t).split(/[^\p{L}\d]+/u).filter((w) => (w.length > 3 || /\d/.test(w)) && !VACIAS.has(w));

function barajado(n, semilla) {
  const orden = Array.from({ length: n }, (_x, i) => i);
  let a = semilla >>> 0;
  for (let i = n - 1; i > 0; i--) {
    a = (Math.imul(a ^ (a >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    const j = (a >>> 8) % (i + 1);
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  return orden;
}

/** La cita de la explicación, si está tal cual en el texto */
function cita(explicacion, texto) {
  const m = String(explicacion || "").match(/[«"“‘]([^»"”’]{8,})[»"”’]/);
  if (!m) return null;
  const frase = m[1].trim().replace(/[.…]+$/, "");
  return texto.toLowerCase().includes(frase.toLowerCase()) ? frase : null;
}
/** Sin explicación: la única frase del audio que lleva todas las palabras de la respuesta buena. Con dudas, ninguna. */
function fraseDe(respuesta, texto) {
  const w = claves(respuesta);
  if (!w.length) return null;
  const con = texto.split(/(?<=[.!?…])\s+|\n+/).filter((f) => {
    const suyas = new Set(claves(f));
    return w.every((x) => suyas.has(x));
  });
  return con.length === 1 ? con[0].trim() : null;
}

export function comoItems(preguntas, texto, semilla) {
  return (preguntas || []).map((p, i) => {
    const orden = barajado(p.options.length, semilla + i * 7919 + 1);
    return {
      id: String(p.id),
      num: i + 1,
      enunciado: p.question,
      opciones: orden.map((k) => sinLetra(p.options[k])),
      correcta: orden.indexOf(p.correctAnswer),
      orden,
      justificacion: p.explanation,
      fraseSoporte: cita(p.explanation, texto) || (p.explanation ? null : fraseDe(sinLetra(p.options[p.correctAnswer]), texto)),
    };
  });
}
