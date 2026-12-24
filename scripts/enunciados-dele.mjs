// Tareas de relacionar de la prueba auditiva: en los modelos originales faltaba el texto de las opciones que sobran
// (siempre las últimas letras, lo que las delataba), en A2 faltaban todas y en tres modelos la clave no casaba con el audio.
// src/data/oficial/enunciados.json guarda, por modelo y tarea, el texto correcto de cada audio (en orden) y los que sobran:
//   { "A2-01": { "4": { correctos: [7 textos], sobran: [3], justificaciones?: {n: ""}, frases?: {n: ""} } } }
// Aquí se reparten las letras (siempre igual para un mismo modelo y tarea) y se calculan parejas, `correcta` y claves.
// Lo aplica scripts/vite-trozos-datos.mjs al compilar; los ficheros oficiales no se tocan. Comprobar: node scripts/verificar-enunciados-dele.mjs
function azar(texto) {
  let h = 0x811c9dc5;
  for (const c of texto) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function aplicarEnunciados(examen, correcciones) {
  const codigo = examen.codigo || `${examen.nivel}-${String(examen.modelo).padStart(2, "0")}`;
  const cambios = correcciones?.[codigo];
  if (!cambios) return examen;
  const pruebas = examen.pruebas.map((prueba) => {
    if (prueba.prueba !== 2) return prueba;
    return {
      ...prueba,
      tareas: prueba.tareas.map((tarea, i) => {
        const c = cambios[String(tarea.num ?? i + 1)];
        if (!c) return tarea;
        const letras = tarea.items[0].opciones;
        if (c.correctos.length !== tarea.items.length || c.correctos.length + c.sobran.length !== letras.length)
          throw new Error(`enunciados.json: ${codigo} tarea ${tarea.num}: no cuadra el número de opciones`);
        const textos = [...c.correctos.map((texto, n) => ({ texto, n })), ...c.sobran.map((texto) => ({ texto, n: -1 }))];
        const r = azar(`${codigo}|${tarea.num}`);
        for (let k = textos.length - 1; k > 0; k--) {
          const j = Math.floor(r() * (k + 1));
          [textos[k], textos[j]] = [textos[j], textos[k]];
        }
        return {
          ...tarea,
          parejas: textos.map((t, k) => ({ enunciado: t.texto, corresponde: letras[k] })),
          items: tarea.items.map((item, n) => ({
            ...item,
            correcta: textos.findIndex((t) => t.n === n),
            justificacion: c.justificaciones?.[n + 1] || item.justificacion,
            fraseSoporte: c.frases?.[n + 1] || item.fraseSoporte,
          })),
        };
      }),
    };
  });
  // Las claves se recalculan solo para las tareas cambiadas
  const auditiva = (examen.claves?.auditiva || []).map((clave) => {
    if (!cambios[String(clave.tarea)]) return clave;
    const tarea = pruebas.find((p) => p.prueba === 2).tareas.find((t) => t.num === clave.tarea);
    return { ...clave, items: tarea.items.map(({ num, correcta, justificacion, fraseSoporte }) => ({ num, correcta, justificacion, fraseSoporte })) };
  });
  return { ...examen, pruebas, claves: examen.claves ? { ...examen.claves, auditiva } : examen.claves };
}
