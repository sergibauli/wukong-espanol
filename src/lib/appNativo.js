// v21 · Sensación de app nativa: vibración al tocar, dirección de las transiciones,
// aviso de nueva versión (service worker) e instalación en la pantalla de inicio.
import * as React from "react";
import { vibrarNativo } from "./capacitorNativo.js";

const html = () => document.documentElement;
const esTactil = () => window.matchMedia?.("(pointer: coarse)").matches;
export const esInstalada = () => window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

// Patrones cortos: un toque suave, acierto y fallo
const PATRONES = { toque: 8, ok: [12, 40, 18], error: [40, 60, 40] };
// Ajustes · Vibración (#/ajustes): "0" la apaga en toda la app
export const CLAVE_VIBRACION = "ajuste_vibracion";
export function vibrar(tipo = "toque") {
  try {
    if (localStorage.getItem(CLAVE_VIBRACION) === "0") return;
    // En la app Android, el motor háptico del móvil (más fino que navigator.vibrate)
    if (vibrarNativo(tipo)) return;
    if (esTactil() && navigator.vibrate) navigator.vibrate(PATRONES[tipo] ?? PATRONES.toque);
  } catch {}
}

// --- Aviso de actualización y botón de instalar: pequeño almacén con suscriptores ---
const estado = { actualizada: false, instalar: null };
const oyentes = new Set();
const avisar = () => oyentes.forEach((fn) => fn({ ...estado }));
export function useEstadoApp() {
  const [valor, setValor] = React.useState(() => ({ ...estado }));
  React.useEffect(() => {
    oyentes.add(setValor);
    return () => oyentes.delete(setValor);
  }, []);
  return valor;
}
export async function instalarApp() {
  const aviso = estado.instalar;
  if (!aviso) return false;
  aviso.prompt();
  const { outcome } = await aviso.userChoice.catch(() => ({ outcome: "dismissed" }));
  estado.instalar = null;
  avisar();
  return outcome === "accepted";
}
export const cerrarAvisoActualizacion = () => {
  estado.actualizada = false;
  avisar();
};

function registrarServiceWorker() {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
  // Si ya había una versión controlando la página, el cambio de controlador significa «hay versión nueva»
  const habiaControlador = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!habiaControlador) return;
    estado.actualizada = true;
    avisar();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .then((reg) => {
        // Al volver a la app tras un rato, mira si hay versión nueva
        document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && reg.update().catch(() => {}));
      })
      .catch(() => {});
  });
}

export function iniciarAppNativo() {
  const raiz = html();
  if (esInstalada()) raiz.classList.add("es-app");
  if (esTactil()) raiz.classList.add("es-tactil");
  // Los juegos que llaman a navigator.vibrate directamente también respetan Ajustes · Vibración
  try {
    const original = navigator.vibrate?.bind(navigator);
    if (original) navigator.vibrate = (patron) => (localStorage.getItem(CLAVE_VIBRACION) === "0" ? false : original(patron));
  } catch {}

  // Vibración suave al pulsar la barra inferior, botones y enlaces con aspecto de botón
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType !== "touch") return;
      const objetivo = e.target.closest?.(".bottom-nav a, .bottom-nav button, .mk34-nav a, .mk34-cajon, button:not(:disabled), [role='button'], .app-vibra");
      if (objetivo) vibrar("toque");
    },
    { passive: true, capture: true },
  );

  // Escribiendo con el teclado del móvil (html.escribiendo): la barra inferior y el Rey Mono flotante se apartan
  // para que el campo y su botón («Comprobar», «Enviar») queden a la vista sobre el teclado (usabilidad.css).
  const esCampo = (el) => el?.matches?.("textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]), [contenteditable=true]");
  document.addEventListener("focusin", (e) => {
    if (!esTactil() || !esCampo(e.target)) return;
    raiz.classList.add("escribiendo");
    // Tras abrirse el teclado (la página se encoge), el campo se centra si quedó tapado
    setTimeout(() => {
      if (document.activeElement !== e.target) return;
      const r = e.target.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8 || r.top < 56) e.target.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 350);
  });
  document.addEventListener("focusout", (e) => {
    if (esCampo(e.target)) setTimeout(() => !esCampo(document.activeElement) && raiz.classList.remove("escribiendo"), 120);
  });

  // Dirección de la transición: «atrás» (gesto o botón del sistema) entra desde la izquierda
  let temporizador;
  window.addEventListener("popstate", () => {
    raiz.dataset.nav = "atras";
    clearTimeout(temporizador);
    temporizador = setTimeout(() => delete raiz.dataset.nav, 600);
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    estado.instalar = e;
    avisar();
  });
  window.addEventListener("appinstalled", () => {
    estado.instalar = null;
    raiz.classList.add("es-app");
    avisar();
  });

  registrarServiceWorker();
}
