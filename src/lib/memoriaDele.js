// Lo que las herramientas del DELE recuerdan de cada alumno. Solo lee ai-espanol:dele-v1; no guarda nada.
import { getDele, LEVELS } from "./progresoDele.js";

const BASTANTES = 8; // con menos respuestas no se deduce el nivel
const PREGUNTAS = 3; // cada programa de la radio tiene tres y se guardan juntas al corregir

/** El nivel en el que trabaja: el que más sale en sus últimas 60 respuestas (sin la prueba de nivel, que salta de uno a otro); si hay pocas, el de la prueba. null: alumno nuevo */
export function nivelAlumno(d = getDele()) {
  const cuenta = {};
  const suyas = d.answers.filter((a) => LEVELS.includes(a.level) && a.src !== "diagnóstico" && a.t > (d.diag?.t || 0)).slice(-60);
  suyas.forEach((a) => (cuenta[a.level] = (cuenta[a.level] || 0) + 1));
  const [nivel, n] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] || [];
  const prueba = LEVELS.includes(d.diag?.nivel) ? d.diag.nivel : null;
  return n >= BASTANTES ? nivel : prueba || nivel || null;
}

/** La última nota de cada programa de Audición: { "A2 España": { bien, t } } */
export function programasOidos(d = getDele()) {
  const r = {};
  for (const a of d.answers) {
    if (typeof a.src !== "string" || !a.src.startsWith("audición ") || !a.t) continue;
    (r[`${a.level} ${a.src.slice(9)}`] ||= []).push(a);
  }
  return Object.fromEntries(Object.entries(r).map(([k, l]) => [k, { bien: l.slice(-PREGUNTAS).filter((a) => a.ok).length, t: l.at(-1).t }]));
}

/** Lo que se apunta con cada examen oral corregido (CorrectionDisplay lo corta a 80 letras) */
export const asuntoOral = (nivel, tarea, tema) => `Prueba oral DELE ${nivel}: ${tarea}. Tema: ${tema}`;
/** El último examen oral corregido de cada tema: { [tema]: { score, criterios, t } } */
export function oralesHechos(nivel, tarea, temas, d = getDele()) {
  const suyos = d.tasks.filter((x) => x.skill === "oral" && x.level === nivel && x.t && Number.isFinite(x.score));
  const r = {};
  for (const tema of temas) {
    const x = suyos.filter((s) => s.src === asuntoOral(nivel, tarea, tema).slice(0, 80)).at(-1);
    if (x) r[tema] = x;
  }
  return r;
}
