// Lecturas de textos breves con una pregunta por texto (A2, tarea 2). En los modelos 1–23 los textos no están en
// `texto` ni en `material`: cada uno viene entero en `fraseSoporte` de su pregunta, y su título, en la justificación
// («El texto Folleto de la oficina de vivienda lo explica: …»).
const TITULO = /^El texto (.+?) lo explica/;

/** [{ titulo, texto }] en el orden de tarea.items, o null si la tarea ya trae sus textos o los datos no lo dejan claro */
export function textosPorPregunta(tarea) {
  const items = tarea?.items || [];
  const m = tarea?.material || {};
  if (!items.length || tarea.tipo !== "opcion_multiple" || tarea.texto || tarea.guion || tarea.clips?.length || m.textos?.length || m.bloques?.length || m.fragmentos?.length) return null;
  const textos = items.map((item) => ({ titulo: String(item.justificacion || "").match(TITULO)?.[1] || "", texto: String(item.fraseSoporte || "").trim() }));
  return textos.every((t) => t.titulo && t.texto.split(/\s+/).length >= 25) ? textos : null;
}
