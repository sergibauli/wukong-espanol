// Ejercicios de un examen de práctica, uno a uno. Los que trae el examen o, si no trae, los que salen de su vocabulario
// y su lectura. Con la misma semilla salen siempre los mismos: así se puede seguir donde se dejó.
const COMUNES = new Set("el la los las un una unos unas de del y o que en a con por para es son está están muy no se me te lo le su mi tu al como pero sin hay tengo tiene tienen hace hago hoy años año".split(" "));
const pelada = (t) => t.replace(/[.,;:!?¿¡()"«»]/g, "");
export const igual = (a, b) => limpia(a) === limpia(b);
const limpia = (t) => String(t || "").toLowerCase().trim().replace(/\s+/g, " ").replace(/[.,!?¿¡]/g, "");

function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generar(examen, mezcla) {
  // Sin repetidas: dos palabras iguales, o con el mismo chino, darían dos piezas idénticas
  const voc = (examen.vocabulary ?? []).filter((x, i, l) => l.findIndex((y) => y.word === x.word || y.chinese === x.chinese) === i);
  const out = {};
  if (voc.length >= 4) out.matching = mezcla(voc).slice(0, 4).map((g, j) => ({ id: j + 1, left: g.word, right: g.chinese }));
  const conEjemplo = voc.filter((h) => h.example && h.example.includes(h.word));
  if (conEjemplo.length >= 3) {
    out.fillBlanks = mezcla(conEjemplo).slice(0, 3).map((g, j) => {
      const k = g.example.indexOf(g.word);
      const options = mezcla([g.word, ...mezcla(voc.filter((x) => x.word !== g.word)).slice(0, 2).map((x) => x.word)]);
      return { id: j + 1, before: g.example.slice(0, k), after: g.example.slice(k + g.word.length), options, answer: options.indexOf(g.word), explanation: `${g.word} (${g.chinese})` };
    });
  }
  const cortos = conEjemplo.filter((h) => h.example.split(/\s+/).length <= 9);
  if (cortos.length >= 2) out.order = mezcla(cortos).slice(0, 2).map((g, j) => ({ id: j + 1, words: mezcla(g.example.split(/\s+/).map(pelada).filter(Boolean)), answer: g.example, answerCn: g.chinese }));
  const medios = conEjemplo.filter((h) => h.example.split(/\s+/).length <= 12);
  if (medios.length >= 2) out.dictation = mezcla(medios).slice(0, 2).map((g, j) => ({ id: j + 1, text: g.example, textCn: g.chinese }));
  const frases = (examen.reading?.text ?? "").split(/(?<=[.!?])\s+/).map((h) => h.trim()).filter((h) => h && h.split(/\s+/).length >= 6);
  if (frases.length >= 2 && voc.length >= 2) {
    const texto = [], answers = [], options = [];
    for (const f of frases.slice(0, 2)) {
      const utiles = f.split(/\s+/).map((w, i) => ({ w: pelada(w), i })).filter((x) => x.w.length >= 4 && x.w.length <= 14 && !COMUNES.has(x.w.toLowerCase()));
      if (!utiles.length) continue;
      const { w, i } = utiles[Math.floor(utiles.length / 2)];
      answers.push(w);
      options.push(mezcla([w, ...mezcla(voc.map((g) => g.word).filter((g) => pelada(g) !== w)).slice(0, 2)]));
      const trozos = f.split(/\s+/);
      trozos[i] = `[${answers.length}]`;
      texto.push(trozos.join(" "));
    }
    if (texto.length === 2) out.cloze = [{ id: 1, text: texto.join(" "), answers, options }];
  }
  return out;
}

// Si las piezas del examen no componen la respuesta (sobra o falta una), se sacan de la respuesta
const mismas = (piezas, respuesta) => [...piezas].map(limpia).sort().join(" ") === limpia(respuesta).split(" ").sort().join(" ");
const elige = (clave, titulo, frase, opciones, correcta, extra) => ({ clave, forma: "pieza", titulo, frase, opciones, correcta, ...extra });

/** Lista de pasos. frase: trozos de texto con null donde va la pieza. */
export function pasosDe(examen, semilla) {
  const r = azar(semilla);
  const mezcla = (l) => {
    const c = [...l];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  const e = examen.exercises && Object.keys(examen.exercises).length ? examen.exercises : generar(examen, mezcla);
  const pasos = [];
  const parejas = e.matching || [];
  parejas.forEach((x) => {
    const opciones = mezcla(parejas.map((y) => [y.right, y.rightCn].filter(Boolean).join(" ")));
    const buena = [x.right, x.rightCn].filter(Boolean).join(" ");
    pasos.push(elige(`mt-${x.id}`, ["Busca su pareja", "配对"], [`${x.left}${x.leftCn ? ` ${x.leftCn}` : ""} = `, null], opciones, opciones.indexOf(buena), { decir: x.left }));
  });
  (e.fillBlanks || []).forEach((x) => pasos.push(elige(`fb-${x.id}`, ["Completa la frase", "填空"], [x.before, null, x.after], x.options, x.answer, { explica: x.explanation, decir: `${x.before}${x.options[x.answer]}${x.after}` })));
  (e.trueFalse || []).forEach((x) => pasos.push(elige(`tf-${x.id}`, ["¿Verdadero o falso?", "判断对错"], [x.statement, " ", null], ["Verdadero 正确", "Falso 错误"], x.answer ? 0 : 1, { nota: x.statementCn, explica: x.explanation, explicaZh: x.explanationCn })));
  (e.order || []).forEach((x) => pasos.push({ clave: `or-${x.id}`, forma: "orden", titulo: ["Ordena la frase", "组词成句"], piezas: mismas(x.words, x.answer) ? x.words : mezcla(x.answer.split(/\s+/).map(pelada).filter(Boolean)), respuesta: x.answer, nota: x.answerCn, decir: x.answer }));
  (e.cloze || []).forEach((x) =>
    x.answers.forEach((buena, h) => {
      const frase = x.text.split(/\[(\d+)\]/).map((t, i) => (i % 2 ? (Number(t) === h + 1 ? null : x.answers[Number(t) - 1] === undefined ? "…" : "······") : t));
      pasos.push(elige(`cl-${x.id}-${h}`, ["Completa el texto", "文本填空"], frase, x.options[h], x.options[h].indexOf(buena), { texto: true }));
    }),
  );
  (e.dictation || []).forEach((x) => pasos.push({ clave: `dc-${x.id}`, forma: "dictado", titulo: ["Escucha y escribe", "听写"], respuesta: x.text, nota: x.textCn, decir: x.text }));
  (e.transform || []).forEach((x) => pasos.push({ clave: `tr-${x.id}`, forma: "escribe", titulo: ["Transforma la frase", "改写句子"], consigna: x.instruction, consignaZh: x.instructionCn, frase: [x.sentence], respuesta: x.answer, nota: x.answerCn }));
  return pasos;
}
/** ¿Está bien? v: índice de la pieza, lista de índices (orden) o texto */
export const aciertaPaso = (paso, v) => (paso.forma === "pieza" ? v === paso.correcta || (v !== undefined && v !== null && paso.opciones[v] === paso.opciones[paso.correcta]) : paso.forma === "orden" ? igual((v || []).map((i) => paso.piezas[i]).join(" "), paso.respuesta) : igual(v, paso.respuesta));
export const contestado = (paso, v) => (paso.forma === "pieza" ? v !== undefined && v !== null : paso.forma === "orden" ? (v || []).length === paso.piezas.length : !!String(v || "").trim());
