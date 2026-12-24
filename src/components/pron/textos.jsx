// Utilidades de texto de la pantalla de pronunciación
export const normalizar = (t) =>
  String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¡!¿?.,;:"'«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** «que» → ["qu", "e"]: lo que es consonante y lo que es vocal al leer. */
export const partes = (s) => {
  const m = s.match(/^(qu(?=[eiéí])|gu(?=[eiéí])|[^aeiouáéíóú]*)(.*)$/i);
  return [m[1], m[2]];
};

/** El texto con la sílaba que se estudia subrayada. */
export function Resaltar({ texto, silaba }) {
  const i = texto.toLowerCase().indexOf(silaba.toLowerCase());
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <mark>{texto.slice(i, i + silaba.length)}</mark>
      {texto.slice(i + silaba.length)}
    </>
  );
}
