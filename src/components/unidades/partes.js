/** «Título - Subtítulo» del catálogo, por partes */
export const partes = (m) => ({ titulo: m.titulo.split(" - ")[0], sub: m.titulo.split(" - ")[1] || "", zh: m.tituloChino.split(/ - |\s*——\s*/)[0] });
