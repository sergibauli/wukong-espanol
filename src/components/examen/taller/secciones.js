// Las secciones de un examen de práctica. id = el de siempre en la dirección (?p=…). capa = data-prueba de la sala: decide el reparto.
export const SECCIONES = {
  vocabulario: { es: "Vocabulario", zh: "词汇", glifo: "词", capa: "voc" },
  lectura: { es: "Lectura", zh: "阅读", glifo: "读", capa: 1 },
  audicion: { es: "Audición", zh: "听力", glifo: "听", capa: 2 },
  ejercicios: { es: "Ejercicios", zh: "练习", glifo: "练", capa: "eje" },
  gramatica: { es: "Gramática", zh: "语法", glifo: "法", capa: "gra" },
  escritura: { es: "Escritura", zh: "写作", glifo: "写", capa: 3 },
  monologo: { es: "Oral", zh: "口语", glifo: "说", capa: 4 },
  resultado: { es: "Resultado", zh: "成绩", glifo: "绩", capa: "res" },
};
export const ORDEN = ["vocabulario", "lectura", "audicion", "ejercicios", "gramatica", "escritura", "monologo"];
/** Las tres tareas de la parte oral, cada una con su dirección propia */
export const TAREAS_ORAL = ["descripcion-fotografia", "monologo", "interaccion"];
export const seccionDe = (p) => (TAREAS_ORAL.includes(p) ? "monologo" : SECCIONES[p] ? p : null);
