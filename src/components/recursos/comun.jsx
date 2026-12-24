// v34 · Recursos: comportamiento de app compartido (pantallas apiladas, gesto de volver y hoja inferior).
import * as React from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import "../../styles/v34-recursos-base.css";

export const sinMovimiento = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** ¿Hay sitio? Se actualiza al girar la tableta o cambiar la ventana. */
export function useAncho(consulta = "(min-width: 768px)") {
  return React.useSyncExternalStore(
    (f) => { const q = window.matchMedia(consulta); q.addEventListener("change", f); return () => q.removeEventListener("change", f); },
    () => window.matchMedia(consulta).matches,
    () => true,
  );
}

/**
 * Pila lista → detalle guardada en la dirección (?tema=ser-estar): «atrás» del navegador, del móvil y de la barra vuelve a la lista
 * y a la misma altura. `abrir(id)` apila; con `{ sustituir: true }` cambia de detalle sin apilar (dos paneles, anterior / siguiente).
 */
export function usePila(clave) {
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const lugar = useLocation();
  const altura = React.useRef(0);
  const valor = params.get(clave);
  const abrir = React.useCallback((id, { sustituir = false } = {}) => {
    if (!sustituir) altura.current = window.scrollY;
    setParams((p) => { const n = new URLSearchParams(p); n.set(clave, id); return n; }, {
      replace: sustituir, preventScrollReset: true, state: sustituir ? lugar.state : { apilada: true },
    });
  }, [clave, setParams, lugar.state]);
  const cerrar = React.useCallback(() => {
    if (lugar.state?.apilada) navegar(-1);
    else setParams((p) => { const n = new URLSearchParams(p); n.delete(clave); return n; }, { replace: true });
  }, [clave, lugar.state, navegar, setParams]);
  // En una columna: el detalle empieza arriba y la lista se recupera donde estaba
  const restaurar = React.useCallback(() => window.scrollTo(0, valor ? 0 : altura.current), [valor]);
  return { valor, abrir, cerrar, restaurar };
}

/** Arrastrar hacia la derecha para volver: la pantalla sigue al dedo y, si pasa de un tercio (o va rápido), se va. */
export function useGestoVolver(ref, alVolver, activo = true) {
  const volver = React.useRef(alVolver);
  volver.current = alVolver;
  React.useEffect(() => {
    const n = ref.current;
    if (!n || !activo) return undefined;
    let ini = null, dx = 0, fijo = false;
    const poner = (x, ms) => {
      n.style.transition = ms && !sinMovimiento() ? `transform ${ms}ms cubic-bezier(.2,.8,.2,1)` : "none";
      n.style.transform = x ? `translate3d(${x}px,0,0)` : "";
    };
    const empieza = (e) => {
      // Los carruseles, mandos deslizantes y objetos 3D se quedan su propio gesto
      if (e.touches.length > 1 || e.target.closest?.("[data-sin-volver], .tres, input, textarea, select")) { ini = null; return; }
      ini = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp }; dx = 0; fijo = false;
    };
    const mueve = (e) => {
      if (!ini) return;
      const x = e.touches[0].clientX - ini.x, y = e.touches[0].clientY - ini.y;
      if (!fijo) {
        if (Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { ini = null; return; }
        if (x < 14 || x < Math.abs(y) * 1.6) return;
        fijo = true;
      }
      e.preventDefault();
      dx = Math.max(0, x);
      poner(dx, 0);
    };
    const acaba = (e) => {
      if (!ini || !fijo) { ini = null; return; }
      const v = dx / Math.max(1, e.timeStamp - ini.t);
      ini = null;
      if (dx > innerWidth * 0.33 || (v > 0.55 && dx > 50)) {
        poner(innerWidth, 200);
        setTimeout(() => { poner(0, 0); volver.current(); }, sinMovimiento() ? 0 : 190);
      } else poner(0, 240);
    };
    n.addEventListener("touchstart", empieza, { passive: true });
    n.addEventListener("touchmove", mueve, { passive: false });
    n.addEventListener("touchend", acaba);
    n.addEventListener("touchcancel", acaba);
    return () => {
      n.removeEventListener("touchstart", empieza);
      n.removeEventListener("touchmove", mueve);
      n.removeEventListener("touchend", acaba);
      n.removeEventListener("touchcancel", acaba);
      n.style.transform = n.style.transition = "";
    };
  }, [ref, activo]);
}

/**
 * Hoja que sube desde abajo en el móvil y se centra como diálogo en PC. Se cierra con Esc, tocando fuera, con el botón o tirando hacia abajo.
 * Va en un portal: <main> lleva transform y un position: fixed dentro de él no se ancla a la ventana.
 */
export function Hoja({ abierta, alCerrar, titulo, tituloZh, children, className = "" }) {
  const ref = React.useRef(null);
  const cerrar = React.useRef(alCerrar);
  cerrar.current = alCerrar;
  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);
  const tiro = React.useRef(null);
  if (!abierta) return null;
  const asa = {
    onPointerDown: (e) => { if (e.target.closest("button")) return; tiro.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e) => { if (tiro.current != null) ref.current.style.translate = `0 ${Math.max(0, e.clientY - tiro.current)}px`; },
    onPointerUp: (e) => { if (tiro.current == null) return; const d = e.clientY - tiro.current; tiro.current = null; ref.current.style.translate = ""; if (d > 90) cerrar.current(); },
    onPointerCancel: () => { tiro.current = null; ref.current.style.translate = ""; },
  };
  return createPortal(
    <dialog ref={ref} className={`re34 re34-hoja ${className}`} aria-label={titulo} onCancel={(e) => { e.preventDefault(); cerrar.current(); }} onClick={(e) => e.target === ref.current && cerrar.current()}>
      <div className="re34-hoja__caja">
        <header className="re34-hoja__asa" {...asa}>
          <h2>{titulo} {tituloZh && <span lang="zh">{tituloZh}</span>}</h2>
          <button type="button" onClick={() => cerrar.current()} aria-label="Cerrar · 关闭">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div className="re34-hoja__cuerpo">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}
