// v34 · Las seis salas de una clase y su estado. Los sellos salen SOLO del progreso que ya se guarda:
//   guia → puntos marcados «Leído» (dele_guia_visto_N) · palabras → las dos lecciones de palabras hechas
//   lecciones → las cinco lecciones · dialogos → historia y diálogos vistos (story-…)
//   practica → una práctica terminada (mN…-practice) · examen → nota de 80 o más en la clase
import { loadExamHistory } from "../../lib/examGenerator.js";
import * as React from "react";
import { idLeccion } from "../../lib/clases.js";

export const SALAS = [
  { id: "guia", sello: "学", es: "Guía", zh: "语法", lugar: "Biblioteca", lugarZh: "藏书阁", muro: "#0f2b33", luz: "#ffc861" },
  { id: "palabras", sello: "词", es: "Palabras", zh: "词汇", lugar: "Taller de tipos", lugarZh: "活字坊", muro: "#3b1e0c", luz: "#ffd78a" },
  { id: "lecciones", sello: "课", es: "Lecciones", zh: "课", lugar: "Academia", lugarZh: "书院", muro: "#4a2342", luz: "#ffdc9a" },
  { id: "dialogos", sello: "话", es: "Diálogos", zh: "对话", lugar: "Teatro", lugarZh: "戏台", muro: "#4a0812", luz: "#ffe9b0" },
  { id: "practica", sello: "练", es: "Práctica", zh: "练习", lugar: "Patio de entrenamiento", lugarZh: "练功房", muro: "#173d30", luz: "#fff3bf" },
  { id: "examen", sello: "考", es: "Examen", zh: "考试", lugar: "Sala imperial", lugarZh: "科举考场", muro: "#4a0a14", luz: "#ffd75e" },
];
export const salaDe = (id) => SALAS.find((s) => s.id === id) || SALAS[0];

/** Puntos de la guía marcados como leídos (misma clave y formato de siempre; antes se guardaban posiciones). */
export function useLeidos(numero, todas) {
  const clave = `dele_guia_visto_${numero}`;
  const leer = React.useCallback(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem(clave) || "[]");
      return new Set(guardado.map((marca) => (typeof marca === "number" ? todas?.[marca]?.id : marca)).filter(Boolean));
    } catch {
      return new Set();
    }
  }, [clave, todas]);
  const [leidos, setLeidos] = React.useState(leer);
  React.useEffect(() => setLeidos(leer()), [leer]);
  const marcar = React.useCallback(
    (id, valor) => {
      const nuevos = leer();
      (valor ?? !nuevos.has(id)) ? nuevos.add(id) : nuevos.delete(id);
      setLeidos(nuevos);
      try {
        localStorage.setItem(clave, JSON.stringify([...nuevos]));
      } catch {}
    },
    [clave, leer],
  );
  return [leidos, marcar];
}

// Nota del examen de la clase o de la unidad. El registro de la clase guarda también la media de las lecciones, así que
// solo vale como nota de examen si la clase se aprobó sin tenerlas todas; si no, manda el historial de exámenes.
function notaExamen(numero, clase, estado) {
  const notas = loadExamHistory()
    .filter((e) => e?.config?.modulos?.length === 1 && e.config.modulos[0] === numero && (!e.config.clase || e.config.clase === clase))
    .map((e) => e.nota);
  if (estado.hechas < 5 && estado.nota != null) notas.push(estado.nota);
  return notas.length ? Math.max(...notas) : null;
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Cuenta y sello de cada sala para la clase abierta: { guia: { hecho, cuenta, vacia }, … } */
export function estadoSalas({ mod, numero, clase, estado, lessons, leidos, historia }) {
  if (!mod) return Object.fromEntries(SALAS.map((s) => [s.id, { hecho: false, cuenta: "…" }]));
  const teoria = mod.teoria || [];
  const yaLeidos = teoria.filter((t) => leidos.has(t.id)).length;
  const dialogos = mod.dialogos || [];
  const escenas = [...(historia ? [`story-${numero}`] : []), ...dialogos.map((d) => `story-${numero}-${d.id}`)];
  const vistas = escenas.filter((id) => lessons?.[id]).length;
  const ejercicios = Object.values(mod.ejercicios || {}).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
  const practica = `m${numero}${clase > 1 ? `-c${clase}` : ""}-practice`;
  const nota = notaExamen(numero, clase, estado);
  return {
    guia: {
      hecho: teoria.length > 0 && yaLeidos === teoria.length,
      cuenta: !teoria.length ? "Sin teoría" : yaLeidos ? `${yaLeidos}/${teoria.length} leídos` : plural(teoria.length, "punto", "puntos"),
    },
    palabras: { hecho: [0, 1].every((i) => lessons?.[idLeccion(numero, i, clase)]), cuenta: plural((mod.vocabulario || []).length, "palabra", "palabras") },
    lecciones: { hecho: estado.hechas === 5, cuenta: `${estado.hechas}/5 hechas` },
    dialogos: { hecho: escenas.length > 0 && vistas === escenas.length, cuenta: !escenas.length ? "Sin diálogos" : vistas ? `${vistas}/${escenas.length} vistos` : plural(escenas.length, "escena", "escenas") },
    practica: { hecho: Boolean(lessons?.[practica]), cuenta: plural(ejercicios, "ejercicio", "ejercicios") },
    examen: { hecho: (nota ?? 0) >= 80, cuenta: nota != null ? `Nota ${nota}` : "80 para aprobar" },
  };
}
