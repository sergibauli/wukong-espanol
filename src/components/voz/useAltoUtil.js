// v34 · Alto que queda entre la cabecera y la barra inferior de la app: la pantalla cabe entera, como en una app.
import * as React from "react";

/** Pone --vz34-alto (px) en el nodo: lo que mide la zona útil de <main> en la ventana. Con barra inferior llega justo hasta ella
    (--vz34-sobra es lo que hay que descontar del relleno de <main> para que la página no se mueva). */
export function useAltoUtil(ref) {
  React.useLayoutEffect(() => {
    const nodo = ref.current;
    if (!nodo) return undefined;
    const main = nodo.closest("main") || nodo.parentElement;
    const medir = () => {
      // offsetTop y no getBoundingClientRect: durante la transición del marco la pantalla está escalada
      let arriba = 0;
      for (let n = nodo; n; n = n.offsetParent) arriba += n.offsetTop;
      const relleno = parseFloat(getComputedStyle(main).paddingBottom) || 0, nav = document.querySelector(".m3-nav"), r = nav?.getBoundingClientRect();
      // en tableta es una columna lateral; al escribir en el móvil se esconde
      const abajo = !nav || (r.height && r.width < r.height) ? relleno : r.height;
      nodo.style.setProperty("--vz34-sobra", `${Math.min(0, abajo - relleno)}px`);
      nodo.style.setProperty("--vz34-alto", `${Math.max(280, Math.floor(window.innerHeight - arriba - abajo))}px`);
    };
    medir();
    const t = setTimeout(medir, 400); // la barra del marco puede llegar un instante después
    window.addEventListener("resize", medir);
    // la barra inferior se esconde al escribir (también en una hoja, fuera de este nodo) y vuelve después: se mide cada vez
    const barra = document.querySelector(".m3-nav, .bottom-nav"), ro = barra && window.ResizeObserver ? new ResizeObserver(medir) : null;
    ro?.observe(barra);
    // al escribir la barra inferior se esconde: la lista aprovecha ese sitio
    let t2 = 0;
    const alEnfocar = () => (clearTimeout(t2), (t2 = setTimeout(medir, 120)));
    nodo.addEventListener("focusin", alEnfocar);
    nodo.addEventListener("focusout", alEnfocar);
    return () => {
      ro?.disconnect();
      clearTimeout(t);
      clearTimeout(t2);
      nodo.removeEventListener("focusin", alEnfocar);
      nodo.removeEventListener("focusout", alEnfocar);
      window.removeEventListener("resize", medir);
    };
  }, [ref]);
}

const medio = (q) => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(q) : null);
const PC = "(min-width: 1024px) and (min-height: 600px)", TABLETA = "(min-width: 768px) and (min-height: 600px)";
const leer = () => (medio(PC)?.matches ? "pc" : medio(TABLETA)?.matches ? "tableta" : "movil");
/** "pc" | "tableta" | "movil", según el sitio que hay (vale también dentro de la app Android). */
export function useModo() {
  const [modo, setModo] = React.useState(leer);
  React.useEffect(() => {
    const qs = [medio(PC), medio(TABLETA)].filter(Boolean), alCambiar = () => setModo(leer());
    qs.forEach((q) => q.addEventListener?.("change", alCambiar));
    return () => qs.forEach((q) => q.removeEventListener?.("change", alCambiar));
  }, []);
  return modo;
}
