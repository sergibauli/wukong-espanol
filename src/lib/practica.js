// Exámenes de práctica (#/examenes): dónde se quedó cada alumno, qué ha hecho y qué le conviene ahora.
// Clave propia de este navegador; las claves dele_* y ai-espanol:dele-v1 solo se leen.
//   { [cuenta]: { "A2-1": ficha } }
//   ficha = { t, p, s, lec: { id: opción original }, lecC: { id: 1 }, aud, audC, voc: { palabra: 1 | 0 },
//             eje: { clave: { v, c } }, txt: { tarea: texto }, nota: { tarea: 0–100 },
//             tot: { parte: preguntas; monologo: [tareas que hay]; min: { escA: palabras } }, bien: { parte: aciertos }, foto, tema, gui, corr: { tarea: corrección } }
import { skillStats } from "./progresoDele.js";

const CLAVE = "ai-espanol:practica-v1";
const MAX_FICHAS = 120;
const CON_CORRECCION = 15;

// El progreso es de cada cuenta: en un ordenador compartido, un alumno no ve los textos de otro
function cuenta() {
  try {
    return JSON.parse(localStorage.getItem("ai-espanol:sync-meta") || "{}").owner || "local";
  } catch {
    return "local";
  }
}
function todo() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) || "{}");
    return d && typeof d === "object" ? d : {};
  } catch {
    return {};
  }
}
/** Los propios (generador) van por su id de origen: su número cambia al crear o borrar otros */
export const idFicha = (examen) => (examen.origen === undefined ? examen.id : `g:${examen.origen}`);
export const claveFicha = (nivel, id) => `${String(nivel).toUpperCase()}-${id}`;
const PRIMER_PROPIO = 1000;
/** El número con el que se abre hoy una ficha, o null si ese examen propio ya no existe */
function numeroDe(nivel, id) {
  if (!id.startsWith("g:")) return Number(id);
  try {
    const i = JSON.parse(localStorage.getItem("dele_generated_content_v1") || "[]").filter((r) => r.mode === "examen" && r.data && r.level === nivel).findIndex((r) => String(r.id) === id.slice(2));
    return i < 0 ? null : PRIMER_PROPIO + i;
  } catch {
    return null;
  }
}
/** «Simulacro 7» o «Examen propio 1» */
export const nombreExamen = (id) => (id >= PRIMER_PROPIO ? ["Examen propio", "自编试题", id - PRIMER_PROPIO + 1] : ["Simulacro", "模拟题", id]);
export const fichasPractica = () => {
  const d = todo();
  return d[cuenta()] || d.local || {};
};
export const leerFicha = (nivel, id) => fichasPractica()[claveFicha(nivel, id)] || null;

export function guardarFicha(nivel, id, ficha) {
  const d = todo();
  const yo = cuenta();
  const mias = { ...(d[yo] || d.local || {}), [claveFicha(nivel, id)]: { ...ficha, t: Date.now() } };
  const orden = Object.entries(mias).sort((a, b) => b[1].t - a[1].t);
  if (yo !== "local") delete d.local; // lo hecho antes de entrar pasa a la primera cuenta que entra, como el resto del progreso
  // Las correcciones ocupan: se guardan las de los últimos exámenes (la nota se queda siempre)
  d[yo] = Object.fromEntries(orden.slice(0, MAX_FICHAS).map(([k, f], i) => [k, i < CON_CORRECCION || !f.corr ? f : { ...f, corr: undefined }]));
  try {
    localStorage.setItem(CLAVE, JSON.stringify(d));
  } catch {
    /* sin sitio: el examen funciona igual, solo que no se recuerda */
  }
}

const MIN_PALABRAS = 10; // sin mínimo propio (oral): lo justo para que haya algo dicho
const cuantos = (o) => Object.keys(o || {}).length;

/** Las cinco destrezas de una ficha. estado: "nada" | "medias" | "hecha"; nota 0–100 o null; marca: lo que se enseña (p. ej. 7/10) */
export function resumenFicha(ficha) {
  const f = ficha || {};
  const tot = f.tot || {};
  const cerrada = (id, dadas, corregidas, bien) => {
    const total = tot[id] || 0;
    const hechas = cuantos(corregidas);
    const estado = total && hechas >= total ? "hecha" : cuantos(dadas) || hechas ? "medias" : "nada";
    return { id, total, hechas: Math.max(hechas, cuantos(dadas)), estado, bien: bien || 0, nota: estado === "hecha" ? Math.round(((bien || 0) / total) * 100) : null };
  };
  // Abiertas: cada tarea vale por cualquiera de sus opciones (A o B). Hecha = con su extensión, o ya corregida.
  const abierta = (id, tareas) => {
    const notas = tareas.flat().map((t) => f.nota?.[t]).filter((v) => typeof v === "number");
    const largo = (t) => (f.txt?.[t] || "").trim().split(/\s+/).filter(Boolean).length;
    const hechas = tareas.filter((ops) => ops.some((t) => typeof f.nota?.[t] === "number" || largo(t) >= (tot.min?.[t] || MIN_PALABRAS))).length;
    const algo = tareas.some((ops) => ops.some((t) => largo(t) > 0));
    return { id, total: tareas.length, hechas, estado: hechas >= tareas.length ? "hecha" : algo || hechas ? "medias" : "nada", nota: notas.length ? Math.round(notas.reduce((x, y) => x + y, 0) / notas.length) : null };
  };
  const sabidas = Object.values(f.voc || {}).filter(Boolean).length;
  return [
    { id: "vocabulario", total: tot.vocabulario || 0, hechas: sabidas, bien: sabidas, estado: tot.vocabulario && sabidas >= tot.vocabulario ? "hecha" : cuantos(f.voc) ? "medias" : "nada", nota: null },
    cerrada("lectura", f.lec, f.lecC, f.bien?.lectura),
    cerrada("audicion", f.aud, f.audC, f.bien?.audicion),
    abierta("escritura", [["escA", "escB"]]),
    abierta("monologo", [["foto"], ["mono0", "mono1"], ["inter"]].filter((ops) => !tot.monologo || tot.monologo.includes(ops[0]))),
  ];
}

const empezada = (f) => resumenFicha(f).some((d) => d.estado !== "nada");

/** El último examen con algo hecho y sin terminar, o null. { nivel, id, p, ficha } */
export function paraSeguir(nivel) {
  return (
    Object.entries(fichasPractica())
      .map(([k, ficha]) => ({ nivel: k.slice(0, 2), id: numeroDe(k.slice(0, 2), k.slice(3)), p: ficha.p, ficha }))
      .filter((x) => x.id !== null && (!nivel || x.nivel === nivel) && empezada(x.ficha) && resumenFicha(x.ficha).some((d) => d.estado !== "hecha"))
      .sort((a, b) => b.ficha.t - a.ficha.t)[0] || null
  );
}

const SIMULACROS = 50;
/** El primer simulacro del nivel que tiene esa destreza sin terminar */
export function simulacroPara(nivel, seccion) {
  for (let id = 1; id <= SIMULACROS; id += 1) {
    const ficha = leerFicha(nivel, id);
    if (!ficha || resumenFicha(ficha).find((x) => x.id === seccion)?.estado !== "hecha") return id;
  }
  return null;
}

/** Los 50 de un nivel: empezados y terminados (lectura y audición corregidas) */
export function cuentaNivel(nivel) {
  const suyas = Object.entries(fichasPractica()).filter(([k, f]) => k.startsWith(`${nivel}-`) && !k.startsWith(`${nivel}-g:`) && empezada(f));
  return { empezados: suyas.length, terminados: suyas.filter(([, f]) => estadoExamen(f) === "hecha").length };
}
export function estadoExamen(ficha) {
  if (!ficha || !empezada(ficha)) return "nada";
  const r = resumenFicha(ficha);
  return r.filter((d) => d.id === "lectura" || d.id === "audicion").every((d) => d.estado === "hecha") ? "hecha" : "medias";
}

const MINIMO = 8; // con menos respuestas no se dice nada: sería adivinar
const DESTREZAS = [
  ["lectura", "lectura", "Lectura", "阅读"],
  ["audicion", "audicion", "Audición", "听力"],
  ["escritura", "escritura", "Escritura", "写作"],
  ["oral", "monologo", "Oral", "口语"],
];
/** La destreza con menos acierto entre las que tienen datos bastantes, comparada con otra al menos. null si no se sabe. */
export function destrezaFloja(nivel) {
  const st = skillStats(nivel);
  const con = DESTREZAS.map(([k, p, es, zh]) => ({ p, es, zh, pct: st[k].pct, n: st[k].n })).filter((d) => d.pct !== null && d.n >= (d.p === "escritura" || d.p === "monologo" ? 1 : MINIMO));
  if (con.length < 2) return null;
  const peor = con.sort((a, b) => a.pct - b.pct)[0];
  return peor.pct < 80 && peor.pct < con.at(-1).pct ? peor : null;
}
