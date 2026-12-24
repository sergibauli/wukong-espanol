// Transición entre pantallas como en una app: el marco (menú, barras) se queda quieto y solo cambia el contenido.
//   abre     al entrar en algo (unidad, juego, examen) la pantalla nueva crece desde la tarjeta que se ha tocado
//   cierra   al volver, se recoge en esa misma tarjeta
//   der/izq  entre secciones del menú, en el sentido de su orden
//   fundido  el resto
// Usa View Transitions; si el navegador no las tiene (o el móvil es muy justo) queda la entrada en CSS de siempre.
// Estilos: styles/v34-marco-transiciones.css. Lo llama components/layout/RouterApp.jsx.
import { flushSync } from "react-dom";
import { PRINCIPALES } from "../components/layout/destinos.js";

const ORDEN = PRINCIPALES.map((d) => d.to);
const seccion = (ruta) => ORDEN.indexOf(ruta === "/dashboard" ? "/ruta" : ruta);
const PUERTA = /^\/(login|sign-in)?$/; // la portada y el acceso tienen su propio cruce de la puerta

let toque = null; // último sitio tocado
const origenes = new Map(); // location.key de la pantalla abierta → rectángulo desde el que se abrió
let enCurso = 0;

export function iniciarOrigen() {
  const apuntar = (e) => {
    const el = e.target?.closest?.("a[href], button, [role='button'], [role='option'], article");
    if (!el) return;
    const r = el.getBoundingClientRect();
    toque = { t: Date.now(), marco: Boolean(el.closest(".wkm-lateral, .wkm-barra, .m3-nav, .bottom-nav, .light-top, .wkp")), r: [r.top, innerWidth - r.right, innerHeight - r.bottom, r.left].map((n) => Math.max(0, Math.round(n))) };
  };
  document.addEventListener("click", apuntar, { capture: true, passive: true });
}

const puede = () => {
  try {
    return typeof document.startViewTransition === "function" && !document.hidden && !(navigator.deviceMemory <= 2) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

function decidir(antes, ahora, accion, delta) {
  const a = seccion(antes.pathname), b = seccion(ahora.pathname);
  if (a >= 0 && b >= 0) return [b > a ? "der" : "izq"];
  if (accion === "POP") {
    if (!(delta > 0)) return ["cierra", origenes.get(antes.key)];
    return ["abre", origenes.get(ahora.key)];
  }
  if (b >= 0) return ["fundido"];
  const r = toque && Date.now() - toque.t < 1500 && !toque.marco ? toque.r : null;
  if (r) {
    if (origenes.size > 60) origenes.delete(origenes.keys().next().value);
    origenes.set(ahora.key, r);
  }
  return ["abre", r];
}

// Espera (muy poco) a que la pantalla sustituya al esqueleto: si ya estaba descargada, se entra directamente en ella
const contenidoListo = () =>
  new Promise((listo) => {
    const falta = () => document.querySelector("main .carga-seccion");
    if (!falta()) return listo();
    const fin = () => (ojo.disconnect(), clearTimeout(tope), listo());
    const ojo = new MutationObserver(() => !falta() && fin());
    const tope = setTimeout(fin, 160);
    ojo.observe(document.getElementById("root"), { childList: true, subtree: true });
  });

/** Aplica un cambio de ruta. `poner` cambia el estado del router; `aplazar` lo hace sin animar. */
export function cambiarPantalla({ antes, ahora, accion, delta, poner, aplazar }) {
  // La pantalla cambia su propia dirección (?clase=2…): conserva la tarjeta de la que salió
  if (antes.pathname === ahora.pathname && accion === "REPLACE" && origenes.has(antes.key)) origenes.set(ahora.key, origenes.get(antes.key));
  if (antes.pathname === ahora.pathname || accion === "REPLACE" || PUERTA.test(antes.pathname) || PUERTA.test(ahora.pathname) || !puede()) return aplazar();
  const html = document.documentElement;
  const [tipo, r] = decidir(antes, ahora, accion, delta);
  const turno = ++enCurso;
  html.dataset.mk34 = tipo;
  html.style.setProperty("--mk34-origen", r ? `inset(${r.map((n) => `${n}px`).join(" ")} round 18px)` : "inset(8% 6% 8% 6% round 26px)");
  let hecho = false;
  const aplicar = () => {
    if (hecho) return;
    hecho = true;
    flushSync(poner);
    const main = document.querySelector(".light-shell > main");
    if (main) main.dataset.mk34 = ""; // ya la anima la transición: sin la entrada en CSS
  };
  const limpiar = () => {
    if (turno !== enCurso) return;
    delete html.dataset.mk34;
    html.style.removeProperty("--mk34-origen");
  };
  try {
    const t = document.startViewTransition(async () => {
      aplicar();
      await contenidoListo();
    });
    t.ready.catch(() => {});
    t.updateCallbackDone.catch(() => {});
    t.finished.then(limpiar, limpiar);
  } catch {
    aplicar();
    limpiar();
  }
}
