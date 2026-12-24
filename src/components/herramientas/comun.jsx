import * as React from "react";
import { esModoApp } from "../../lib/modoApp.js";

// Piezas comunes de las pantallas de escritorio y tableta de Juegos, Diccionario, Pronunciación, TV y Repaso.
// Estilos en styles/v30-herramientas.css (prefijo `hh-`).

const consulta = (desde) => (typeof window !== "undefined" ? window.matchMedia?.(`(min-width: ${desde}px)`) : null);

/** ¿Se pinta la versión de escritorio/tableta? El teléfono (< 768 px) y la app nativa siguen con la suya. */
export function useEscritorio(desde = 768) {
  const [ancho, setAncho] = React.useState(() => !!consulta(desde)?.matches);
  React.useEffect(() => {
    const mq = consulta(desde);
    if (!mq) return undefined;
    const alCambiar = () => setAncho(mq.matches);
    alCambiar();
    mq.addEventListener?.("change", alCambiar);
    return () => mq.removeEventListener?.("change", alCambiar);
  }, [desde]);
  return ancho && !esModoApp();
}

export const sinMovimiento = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** El objeto protagonista se inclina con el puntero: escribe --gx y --gy (−1…1) en el nodo, una vez por fotograma. */
export function useInclina(ref) {
  React.useEffect(() => {
    const nodo = ref.current;
    if (!nodo || sinMovimiento()) return undefined;
    let marco = 0;
    const mover = (e) => {
      if (e.pointerType === "touch" && !e.pressure) return;
      const { clientX, clientY } = e;
      cancelAnimationFrame(marco);
      marco = requestAnimationFrame(() => {
        const r = nodo.getBoundingClientRect();
        nodo.style.setProperty("--gx", (((clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        nodo.style.setProperty("--gy", (((clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    const soltar = () => {
      cancelAnimationFrame(marco);
      nodo.style.setProperty("--gx", "0");
      nodo.style.setProperty("--gy", "0");
    };
    nodo.addEventListener("pointermove", mover);
    nodo.addEventListener("pointerleave", soltar);
    nodo.addEventListener("pointerup", (e) => e.pointerType === "touch" && soltar());
    return () => {
      cancelAnimationFrame(marco);
      nodo.removeEventListener("pointermove", mover);
      nodo.removeEventListener("pointerleave", soltar);
    };
  }, [ref]);
}

/** ¿El foco está en algo que ya usa el teclado (campos de texto, listas desplegables, diálogos)? */
export const escribiendo = (e) => !!e.target.closest?.("input, textarea, select, [contenteditable], [role=dialog]") || e.ctrlKey || e.metaKey || e.altKey;

/** Botones de una sola elección (filtros), con flechas izquierda y derecha. */
export function Segmentos({ opciones, valor, onCambiar, etiqueta, className = "" }) {
  const ref = React.useRef(null);
  const alPulsar = (e) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    e.stopPropagation();
    const i = opciones.findIndex((o) => o.clave === valor);
    const j = (i + paso + opciones.length) % opciones.length;
    onCambiar(opciones[j].clave);
    ref.current?.children[j]?.focus();
  };
  return (
    <div ref={ref} className={`hh-segmentos ${className}`} role="radiogroup" aria-label={etiqueta} onKeyDown={alPulsar}>
      {opciones.map((o) => (
        <button key={o.clave} type="button" role="radio" aria-checked={valor === o.clave} tabIndex={valor === o.clave ? 0 : -1} className={valor === o.clave ? "is-on" : ""} onClick={() => onCambiar(o.clave)} aria-label={o.etiqueta} title={o.etiqueta}>
          {o.icono}
          {o.es && <span>{o.es}</span>}
          {o.zh && <small lang="zh-Hans">{o.zh}</small>}
        </button>
      ))}
    </div>
  );
}
