// Utilidades de texto de la pantalla de pronunciación
/** Minúsculas, sin tildes ni puntuación. La ñ se queda: es otra letra. */
export const normalizar = (t) =>
  String(t || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/ñ/g, "\u0001")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0001/g, "ñ")
    .replace(/[¡!¿?.,;:"'«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** «que» → ["qu", "e"]: lo que es consonante y lo que es vocal al leer. */
export const partes = (s) => {
  const m = s.match(/^(qu(?=[eiéí])|gu(?=[eiéí])|[^aeiouáéíóú]*)(.*)$/i);
  return [m[1], m[2]];
};

/** Guiones blandos entre sílabas, para que una palabra larga pueda partirse en dos líneas. */
export const cortable = (p) => p.replace(/([aeiouáéíóú][nlrsz]?)(?=(?:ch|ll|rr|qu|[bcdfgpt][rl]|[bcdfghjklmnñpqrstvxz])[aeiouáéíóú])/gi, "$1\u00AD");

// Ancho aproximado en em de la letra grande (Source Serif 4 negrita): la sílaba nunca pisa la cara
const ANCHOS = { i: 0.32, í: 0.32, j: 0.32, l: 0.33, r: 0.5, t: 0.42, f: 0.42, s: 0.48, c: 0.54, z: 0.54, m: 0.98, e: 0.57, a: 0.59 };
export const anchoDe = (s) => [...s].reduce((n, c) => n + (ANCHOS[c] || 0.66), 0);

// «Perú» lleva «ru»: mismas posiciones, sin tildes
const sinTildes = (t) => [...t.normalize("NFC").toLowerCase()].map((c) => (c === "ñ" ? c : c.normalize("NFD")[0])).join("");

/** El texto con la sílaba que se estudia subrayada. */
export function Resaltar({ texto, silaba }) {
  const i = sinTildes(texto).indexOf(silaba);
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <mark>{texto.slice(i, i + silaba.length)}</mark>
      {texto.slice(i + silaba.length)}
    </>
  );
}
