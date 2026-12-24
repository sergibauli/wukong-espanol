// Piezas comunes de las pantallas de Práctica, Mi progreso y Tutor en ordenador y tableta (≥ 768 px, fuera de la app).
// El teléfono sigue usando el marcado de siempre: cada página decide con useEscritorio().
import * as React from "react";
import { esModoApp } from "../../lib/modoApp.js";
import "../../styles/v30-progreso.css";

export function useMedia(consulta) {
  const suscribir = React.useCallback(
    (avisar) => {
      const mq = window.matchMedia(consulta);
      mq.addEventListener("change", avisar);
      return () => mq.removeEventListener("change", avisar);
    },
    [consulta]
  );
  return React.useSyncExternalStore(suscribir, () => window.matchMedia(consulta).matches, () => false);
}

export function useEscritorio() {
  const ancho = useMedia("(min-width: 768px)");
  return ancho && !esModoApp();
}

export const Zh = ({ children, className = "" }) => (
  <span lang="zh" className={`v3p-zh ${className}`}>
    {children}
  </span>
);

// Inclinación del objeto protagonista: el puntero (o el dedo) escribe --mx/--my entre -1 y 1
export function useInclinacion() {
  const ref = React.useRef(null);
  const mover = React.useCallback((e) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  }, []);
  const soltar = React.useCallback(() => {
    ref.current?.style.setProperty("--mx", "0");
    ref.current?.style.setProperty("--my", "0");
  }, []);
  return { ref, onPointerMove: mover, onPointerLeave: soltar, onPointerCancel: soltar };
}

// Flechas del teclado en una lista o rejilla de elementos enfocables ([data-item]); devuelve el manejador
export function moverConFlechas(e, alMover) {
  const teclas = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2, Home: "ini", End: "fin" };
  const t = teclas[e.key];
  if (!t || e.altKey || e.ctrlKey || e.metaKey) return;
  const items = [...e.currentTarget.querySelectorAll("[data-item]")];
  const i = items.indexOf(document.activeElement);
  if (i < 0) return;
  let j = i;
  if (t === "ini") j = 0;
  else if (t === "fin") j = items.length - 1;
  else {
    const arriba = items[0].offsetTop;
    const columnas = Math.max(1, items.filter((x) => x.offsetTop === arriba).length);
    j = i + (Math.abs(t) === 2 ? Math.sign(t) * columnas : t);
  }
  if (j < 0 || j >= items.length) return;
  e.preventDefault();
  items[j].focus({ preventScroll: true });
  items[j].scrollIntoView({ block: "nearest" });
  alMover?.(items[j], j);
}
