// Hoja inferior de Material 3 (modo app): asa para arrastrar, deslizar hacia abajo para cerrar, velo detrás,
// «atrás» del móvil la cierra (useCapaAtras) y Escape también. Sustituye a los menús y modales de la web.
import * as React from "react";
import { createPortal } from "react-dom";
import { useCapaAtras } from "../../lib/capaAtras.js";

export const esModoApp = () => typeof document !== "undefined" && document.documentElement.classList.contains("app-nativa");

export function HojaInferior({ abierta, onCerrar, titulo, subtitulo, children, className = "", etiqueta }) {
  const hojaRef = React.useRef(null);
  const arrastre = React.useRef(null);
  const [saliendo, setSaliendo] = React.useState(false);
  const [visible, setVisible] = React.useState(abierta);

  // Al cerrarse, deja 200 ms para la animación de salida
  React.useEffect(() => {
    if (abierta) {
      if (hojaRef.current) hojaRef.current.style.transform = "";
      setVisible(true);
      setSaliendo(false);
      return undefined;
    }
    if (!visible) return undefined;
    setSaliendo(true);
    const t = setTimeout(() => (setVisible(false), setSaliendo(false)), 200);
    return () => clearTimeout(t);
  }, [abierta]); // eslint-disable-line react-hooks/exhaustive-deps

  useCapaAtras(abierta, onCerrar);

  React.useEffect(() => {
    if (!abierta) return undefined;
    const teclado = (e) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", teclado);
    document.documentElement.classList.add("hoja-abierta");
    const hoja = hojaRef.current;
    // Si todo cabe, el dedo arrastra la hoja también desde el contenido; si no, desplaza el contenido
    const cuerpo = hoja?.querySelector(".m3-hoja__cuerpo");
    if (cuerpo) cuerpo.style.touchAction = cuerpo.scrollHeight > cuerpo.clientHeight + 2 ? "" : "none";
    return () => {
      document.removeEventListener("keydown", teclado);
      document.documentElement.classList.remove("hoja-abierta");
    };
  }, [abierta, onCerrar]);

  // Con teclado, el foco entra en la hoja en cuanto existe y al cerrarla vuelve a donde estaba
  React.useEffect(() => {
    if (!abierta || !visible || window.matchMedia?.("(pointer: coarse)").matches) return undefined;
    const antes = document.activeElement;
    hojaRef.current?.querySelector("button, a, input")?.focus({ preventScroll: true });
    return () => {
      if (antes?.isConnected && (document.activeElement === document.body || hojaRef.current?.contains(document.activeElement))) antes.focus({ preventScroll: true });
    };
  }, [abierta, visible]);

  // Arrastre: desde el asa o la cabecera siempre; desde el contenido solo si está arriba del todo
  const alEmpezar = (e) => {
    const hoja = hojaRef.current;
    if (!hoja || (e.pointerType === "mouse" && e.button !== 0)) return;
    const enAsa = !!e.target.closest(".m3-hoja__asa, .m3-hoja__cab, .mk34-mas__hoy");
    const cuerpo = hoja.querySelector(".m3-hoja__cuerpo");
    if (!enAsa && cuerpo && cuerpo.scrollTop > 0) return;
    arrastre.current = { y: e.clientY, id: e.pointerId, dy: 0, sobreControl: !!e.target.closest("a, button, input, label"), t: performance.now() };
  };
  const alMover = (e) => {
    const a = arrastre.current;
    if (!a || a.id !== e.pointerId) return;
    a.dy = Math.max(0, e.clientY - a.y);
    if (a.dy < 8) return;
    if (!a.captura) {
      a.captura = true;
      try {
        hojaRef.current.setPointerCapture(e.pointerId);
      } catch {}
    }
    hojaRef.current.style.transition = "none";
    hojaRef.current.style.transform = `translate3d(0, ${a.dy}px, 0)`;
  };
  const alSoltar = () => {
    const a = arrastre.current;
    arrastre.current = null;
    const hoja = hojaRef.current;
    if (!a || !hoja || !a.captura) return;
    hoja.style.transition = "";
    const rapido = a.dy / Math.max(1, performance.now() - a.t) > 0.6;
    if (a.dy > Math.min(120, hoja.offsetHeight * 0.3) || (rapido && a.dy > 40)) onCerrar();
    else hoja.style.transform = "";
    // Si se arrastró sobre un botón, el clic que llega al soltar no debe activarlo
    if (a.sobreControl) {
      const parar = (ev) => (ev.stopPropagation(), ev.preventDefault());
      hoja.addEventListener("click", parar, { capture: true, once: true });
      setTimeout(() => hoja.removeEventListener("click", parar, { capture: true }), 50);
    }
  };

  if (!visible) return null;
  return createPortal(
    <div className={`m3-hoja ${saliendo ? "saliendo" : ""} ${className}`} role="dialog" aria-modal="true" aria-label={etiqueta || (typeof titulo === "string" ? titulo : undefined)}>
      <button type="button" className="m3-hoja__velo" aria-label="Cerrar · 关闭" tabIndex={-1} onClick={onCerrar} />
      <div
        className="m3-hoja__panel"
        ref={hojaRef}
        onPointerDown={alEmpezar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
      >
        <span className="m3-hoja__asa" aria-hidden="true" />
        {titulo && (
          <div className="m3-hoja__cab">
            <b>{titulo}</b>
            {subtitulo && <small lang="zh">{subtitulo}</small>}
          </div>
        )}
        <div className="m3-hoja__cuerpo">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

// Fila de lista de Material 3 (56–72 dp) para usar dentro de hojas y ajustes
export function FilaLista({ icono, titulo, subtitulo, final, onClick, href, peligro = false, activa = false, as, ...resto }) {
  const Comp = as || (href ? "a" : onClick ? "button" : "div");
  const props = Comp === "button" ? { type: "button", onClick } : Comp === "a" ? { href, onClick } : { onClick };
  return (
    <Comp className={`m3-fila ${subtitulo ? "dos-lineas" : ""} ${peligro ? "peligro" : ""} ${activa ? "activa" : ""} ${onClick || href ? "pulsable" : ""}`} {...props} {...resto}>
      {icono && <span className="m3-fila__icono">{icono}</span>}
      <span className="m3-fila__texto">
        <span className="m3-fila__titulo">{titulo}</span>
        {subtitulo && <span className="m3-fila__sub">{subtitulo}</span>}
      </span>
      {final && <span className="m3-fila__final">{final}</span>}
    </Comp>
  );
}

// Interruptor de Material 3 (pista 52×32, mango que crece y lleva ✓ al activarse)
export function Interruptor({ activo, onCambio, etiqueta, deshabilitado = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!activo}
      aria-label={etiqueta}
      disabled={deshabilitado}
      className={`m3-interruptor ${activo ? "on" : ""}`}
      onClick={(e) => (e.stopPropagation(), onCambio(!activo))}
    >
      <span className="m3-interruptor__mango">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
        </svg>
      </span>
    </button>
  );
}
