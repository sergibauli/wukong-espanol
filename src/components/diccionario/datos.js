import * as React from "react";
import { reunir } from "../../lib/buscadorDiccionario.js";

// Tomos del diccionario (uno por nivel). Llega primero A1 y luego los demás a la vez: se puede buscar desde el primer
// momento. Lo cargado se queda en memoria: salir y volver no espera.
const TOMOS = [
  ["A1", () => import("../../data/diccionarios/a1Dictionary.js").then((m) => m.a1Dictionary)],
  ["A2", () => import("../../data/diccionarios/a2Dictionary.js").then((m) => m.a2Dictionary)],
  ["B1", () => import("../../data/diccionarios/b1Dictionary.js").then((m) => m.b1Dictionary)],
  ["B2", () => import("../../data/diccionarios/b2Dictionary.js").then((m) => m.b2Dictionary)],
];
export const NIVELES = TOMOS.map(([k]) => k);

const colador = new Intl.Collator("es", { sensitivity: "base" });
const soloLetras = (t) => t.replace(/^[^\p{L}]+/u, "");
const tomos = {};
let estado = { entradas: [], temas: [], porId: new Map(), extras: null, dia: null, falta: true, fallo: false };
let enMarcha = null;
const oyentes = new Set();
const poner = (nuevo) => {
  estado = { ...estado, ...nuevo };
  oyentes.forEach((f) => f());
};

function juntar() {
  const listos = NIVELES.filter((k) => tomos[k]).map((k) => [k, tomos[k]]);
  const entradas = reunir(listos).sort((a, b) => colador.compare(soloLetras(a.es), soloLetras(b.es)));
  const porId = new Map(entradas.map((e) => [e.id, e]));
  // La palabra del día sale de A1, como siempre
  const a1 = tomos.A1, w = a1?.[Math.floor(Date.now() / 86400000) % a1.length];
  // Los temas, en el orden de los tomos (que es el de estudio): [{ tema, niveles }]
  const temas = new Map();
  for (const [k, palabras] of listos) for (const { theme } of palabras) theme && (temas.has(theme) ? temas.get(theme).add(k) : temas.set(theme, new Set([k])));
  poner({ entradas, porId, temas: [...temas].map(([tema, niveles]) => ({ tema, niveles: [...niveles] })), dia: w ? porId.get(w.es.trim().toLowerCase()) : estado.dia, falta: listos.length < NIVELES.length });
}

export function cargarDiccionario() {
  if (enMarcha || (!estado.falta && estado.extras)) return;
  poner({ fallo: false });
  const traer = async ([k, f]) => {
    if (tomos[k]) return;
    tomos[k] = await f();
    juntar();
  };
  enMarcha = (async () => {
    await traer(TOMOS[0]).catch(() => {});
    const r = await Promise.allSettled([...TOMOS.map(traer), estado.extras ? null : import("../../data/diccionarios/extras.json").then((m) => poner({ extras: m.default }))]);
    enMarcha = null;
    if (r.slice(0, TOMOS.length).some((x) => x.status === "rejected")) poner({ fallo: true });
  })();
}

export function useDiccionario() {
  const datos = React.useSyncExternalStore(
    (f) => (oyentes.add(f), () => oyentes.delete(f)),
    () => estado,
  );
  React.useEffect(cargarDiccionario, []);
  return datos;
}
