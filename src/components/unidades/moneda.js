// v34 · Taller de medallas en 2D: las pide el gabinete y el carrusel, se acuñan la más urgente primero en uno o dos
// workers y se guardan. Sin OffscreenCanvas, se acuñan en la página entre fotograma y fotograma.
import { acunar, tallarCara } from "./acunar.js";

export const GRANDE = 320, NICHO = 208; // px: carrusel y mueble
const hechas = new Map();
const cola = new Map();
let libres = null; // workers sin trabajo; [] y `enPagina` si no los hay
let enPagina = false, ocupada = false;
const turno = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 60 }) : (f) => setTimeout(f, 8);
const hacer = (m) => (m.cara ? tallarCara(m) : acunar(m));

function contratar() {
  libres = [];
  try {
    if (typeof OffscreenCanvas === "undefined" || !new OffscreenCanvas(1, 1).getContext("2d")) throw 0;
    for (let i = 0; i < ((navigator.hardwareConcurrency || 2) > 3 ? 2 : 1); i++) libres.push(new Worker(new URL("./acunar.worker.js", import.meta.url), { type: "module" }));
  } catch {
    enPagina = true;
  }
}
function siguiente() {
  let mejor = null;
  for (const [k, t] of cola) {
    if (!t.oyentes.size) cola.delete(k);
    else if (!mejor || t.prisa < mejor[1].prisa) mejor = [k, t];
  }
  if (mejor) cola.delete(mejor[0]);
  return mejor;
}
function trabajar() {
  if (!libres) contratar();
  while (cola.size && (libres.length || (enPagina && !ocupada))) {
    const tarea = siguiente();
    if (!tarea) return;
    const [k, t] = tarea, w = libres.pop();
    const lista = (r) => {
      if (w && !enPagina) libres.push(w);
      if (!t.m.cara) {
        if (hechas.size > 190) hechas.delete(hechas.keys().next().value);
        hechas.set(k, r);
      }
      t.oyentes.forEach((f) => f(r));
      trabajar();
    };
    if (!w) {
      ocupada = true;
      turno(() => ((ocupada = false), lista(hacer(t.m))));
      return;
    }
    w.onmessage = (e) => lista(e.data);
    w.onerror = () => {
      w.terminate();
      enPagina = true;
      libres = [];
      lista(hacer(t.m));
    };
    w.postMessage(t.m);
  }
}
const pedir = (k, m, alTener, prisa) => {
  let t = cola.get(k);
  if (!t) cola.set(k, (t = { m, prisa, oyentes: new Set() }));
  t.prisa = Math.min(t.prisa, prisa);
  t.oyentes.add(alTener);
  queueMicrotask(trabajar);
  return () => t.oyentes.delete(alTener);
};
/** Pide la medalla { unidad, nivel, pct, n }; `alTener(imagen)` llega al momento si ya estaba hecha. prisa: menor = antes. Devuelve cómo cancelar. */
export function pedirMoneda(m, alTener, prisa = 10) {
  const k = `${m.unidad}|${m.pct}|${m.n}`, ya = hechas.get(k);
  return ya ? (alTener(ya), () => {}) : pedir(k, m, alTener, prisa);
}
/** Mapas de la cara tallada para la medalla 3D ({ unidad, nivel, n }). */
export const pedirCara = (m) => new Promise((r) => pedir(`cara|${m.unidad}|${m.n}`, { ...m, cara: true }, r, -2));
/** Espera a que estén acuñadas todas las de la lista, con un tope en ms. */
export const acunadas = (lista, tope) =>
  Promise.race([new Promise((r) => setTimeout(r, tope)), Promise.all(lista.map((m) => new Promise((r) => pedirMoneda(m, r, m.prisa))))]);
