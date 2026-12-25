// El estanque de Fichas del palacio, detrás de todo y siempre el mismo: de la entrada a la partida el agua no se corta.
import * as React from "react";
import { createPortal } from "react-dom";
import { puede3d } from "../../../../components/tres/index.jsx";

export const EstanqueFondo = React.forwardRef(function EstanqueFondo({ ambiente, reducido }, ref) {
  const lienzo = React.useRef(null), est = React.useRef(null), pendientes = React.useRef([]), ultimo = React.useRef(ambiente);
  const [plano, setPlano] = React.useState(() => !puede3d());
  const [listo, setListo] = React.useState(false);
  ultimo.current = ambiente;
  // Las órdenes que lleguen antes que el agua se guardan
  React.useImperativeHandle(ref, () => ({ orden: (n, ...a) => { if (est.current) est.current[n](...a); else pendientes.current.push([n, a]); }, get escena() { return est.current; } }), []);
  React.useEffect(() => {
    if (plano) return undefined;
    let vivo = true, e = null;
    import("./estanque.js").then(({ Estanque }) => {
      if (!vivo) return;
      e = est.current = new Estanque(lienzo.current, { quieto: reducido, ambiente: ultimo.current, alFallar: () => vivo && setPlano(true) });
      pendientes.current.splice(0).forEach(([n, a]) => e[n](...a));
      e.lista.then(() => vivo && setListo(true), () => {});
      if (import.meta.env.DEV) window.__estanque = e; // solo pruebas locales
    }).catch((x) => { if (import.meta.env.DEV) console.error(x); if (vivo) setPlano(true); });
    return () => { vivo = false; e?.destruir(); est.current = null; };
  }, [plano, reducido]);
  React.useEffect(() => { est.current?.ambiente(ambiente); }, [ambiente]);
  // El agua responde al dedo y al ratón en cualquier sitio que no sea un botón
  React.useEffect(() => {
    if (plano || reducido) return undefined;
    let ux = 0, uy = 0;
    const toca = (ev) => {
      const b = ev.target.closest?.("button, a, .jt34-hoja, .jt34-mahjong-visor");
      if (!b) est.current?.tocar(ev.clientX, ev.clientY);
    };
    const pasa = (ev) => {
      if (ev.pointerType !== "mouse" || Math.hypot(ev.clientX - ux, ev.clientY - uy) < 64) return;
      ux = ev.clientX; uy = ev.clientY;
      est.current?.onda(ux, uy, 0.13);
    };
    window.addEventListener("pointerdown", toca, { passive: true });
    window.addEventListener("pointermove", pasa, { passive: true });
    return () => { window.removeEventListener("pointerdown", toca); window.removeEventListener("pointermove", pasa); };
  }, [plano, reducido]);
  return createPortal(
    <div className={`fe-agua${plano ? " es-plano" : ""}${listo ? " esta-lista" : ""}`} data-hora={ambiente} aria-hidden="true" style={plano ? { backgroundImage: `url(${import.meta.env.BASE_URL}juegos/fichas/fondo.webp)` } : undefined}>
      {!plano && <canvas ref={lienzo} />}
    </div>,
    document.body,
  );
});
