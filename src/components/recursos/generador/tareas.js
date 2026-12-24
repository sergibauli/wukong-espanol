// v34 · Las seis partes de un examen generado, en el orden de siempre
export const TAREAS = [
  { id: "vocabulario", sello: "词", es: "Vocabulario", zh: "词汇", cuantos: (e) => e.vocabulary?.length || 0 },
  { id: "lectura", sello: "读", es: "Lectura", zh: "阅读", cuantos: (e) => e.reading?.questions?.length || 0 },
  { id: "audicion", sello: "听", es: "Audición", zh: "听力", cuantos: (e) => e.listening?.questions?.length || 0 },
  { id: "escritura", sello: "写", es: "Escritura", zh: "写作", cuantos: (e) => ["optionA", "optionB"].filter((k) => e.writing?.[k]).length },
  { id: "monologo", sello: "说", es: "Monólogo", zh: "独白", cuantos: (e) => ["topic1", "topic2"].filter((k) => e.monologue?.[k]).length },
  { id: "interaccion", sello: "谈", es: "Interacción", zh: "互动", cuantos: (e) => e.interaction?.questions?.length || 0 },
];
