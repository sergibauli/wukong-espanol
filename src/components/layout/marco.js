// Marco de aplicación para PC, Mac y tableta (≥ 768 px): estado compartido entre LightShell, la mascota y la Navidad.
// El teléfono y la web instalada (html.app-nativa) siguen con su propio marco y aquí no se activa nada.
import * as React from "react";
import { flushSync } from "react-dom";

const ANCHO_APP = "(min-width: 768px)";
const CLAVE_PLEGADO = "wk_marco_plegado"; // preferencia del dispositivo: no se sincroniza con la cuenta

const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f());
const suscribir = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

function usarMedia(consulta) {
  const [suscribirMedia, leer] = React.useMemo(() => {
    const mq = typeof window !== "undefined" ? window.matchMedia?.(consulta) : null;
    return [
      (f) => {
        mq?.addEventListener?.("change", f);
        return () => mq?.removeEventListener?.("change", f);
      },
      () => !!mq?.matches,
    ];
  }, [consulta]);
  return React.useSyncExternalStore(suscribirMedia, leer, () => false);
}

// ¿Se usa el marco de aplicación? (app-nativa se decide antes del primer render y no cambia)
export function useMarcoApp() {
  const ancho = usarMedia(ANCHO_APP);
  return ancho && !document.documentElement.classList.contains("app-nativa");
}

// Tableta vertical: el menú es siempre un carril de iconos
export const useSoloCarril = () => usarMedia("(max-width: 1023px)");

// Hasta 1000 px, el marco del teléfono no enseña el menú lateral (modern.css) ni la mitad de las nubes (v18-laca.css)
export const useEstrecha = () => usarMedia("(max-width: 1000px)");

// ---- Menú plegado ----
let plegado = (() => {
  try {
    return localStorage.getItem(CLAVE_PLEGADO) === "1";
  } catch {
    return false;
  }
})();
export const usePlegado = () => React.useSyncExternalStore(suscribir, () => plegado);
export function alternarPlegado() {
  const html = document.documentElement;
  // El menú se recoge y la pantalla ocupa su sitio en un solo movimiento (v34-marco-app.css); sin View Transitions, cambia de golpe
  if (typeof document.startViewTransition !== "function" || html.dataset.mk34 || matchMedia("(prefers-reduced-motion: reduce)").matches) return plegar();
  html.dataset.mk34Pliega = "";
  const fin = () => delete html.dataset.mk34Pliega;
  document.startViewTransition(() => flushSync(plegar)).finished.then(fin, fin);
}
function plegar() {
  plegado = !plegado;
  try {
    localStorage.setItem(CLAVE_PLEGADO, plegado ? "1" : "0");
  } catch {}
  avisar();
  // Las escenas y tableros que se miden con la ventana se recolocan con el nuevo ancho
  requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
}

// ---- Ranuras: huecos de la barra donde otros componentes (mascota, Navidad) ponen su botón con un portal ----
const ranuras = { mono: null, temporada: null };
export function ponerRanura(nombre, nodo) {
  if (ranuras[nombre] === nodo) return;
  ranuras[nombre] = nodo;
  avisar();
}
export const useRanura = (nombre) => React.useSyncExternalStore(suscribir, () => ranuras[nombre]);
export function Ranura({ nombre }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const nodo = ref.current;
    ponerRanura(nombre, nodo);
    return () => {
      if (ranuras[nombre] === nodo) ponerRanura(nombre, null);
    };
  }, [nombre]);
  return React.createElement("span", { ref, className: `wkm-ranura wkm-ranura--${nombre}` });
}

export const esMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
