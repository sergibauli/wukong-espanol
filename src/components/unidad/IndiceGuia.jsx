// v34 · El índice de la guía: puntos y apartados, lo ya leído y dónde estás. En pantallas anchas va fijo a la izquierda;
// en las demás se abre desde la barra de arriba, en una hoja que sube.
import * as React from "react";
import { CheckIcon, XIcon } from "lucide-react";
import { useCapaAtras } from "../../lib/capaAtras.js";

export function Indice({ puntos, actual, leidos, onIr }) {
  const nav = React.useRef(null);
  // Si no cabe entero, solo se despliegan los apartados del punto que se está leyendo: nada queda cortado a medias
  React.useLayoutEffect(() => {
    const n = nav.current;
    if (!n.closest(".un34g-lado")) return;
    const medir = () => {
      delete n.dataset.justo;
      if (n.scrollHeight > n.clientHeight + 1) n.dataset.justo = "";
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(n.parentElement);
    return () => ro.disconnect();
  }, [puntos]);
  // Lo que se está leyendo, siempre a la vista en el índice
  React.useEffect(() => {
    const b = nav.current?.querySelector("[aria-current]");
    if (!b) return;
    const n = nav.current;
    const y = b.offsetTop - n.offsetTop;
    if (y < n.scrollTop + 8 || y + b.offsetHeight > n.scrollTop + n.clientHeight - 8) n.scrollTop = y - n.clientHeight / 2;
  }, [actual]);
  const teclas = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const todos = [...nav.current.querySelectorAll("button")];
    const otro = todos[todos.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1)];
    if (!otro) return;
    e.preventDefault();
    otro.focus();
  };
  return (
    <nav ref={nav} className="un34g-indice" aria-label="Índice de la guía · 目录" onKeyDown={teclas}>
      <ol>
        {puntos.map((p) => {
          const leido = leidos.has(p.id);
          const dentro = actual?.punto === p.n;
          const partes = p.secciones.filter((s) => s.titulo);
          const enPunto = dentro && !actual.titulo;
          return (
            <li key={p.id || p.n} data-dentro={dentro || undefined}>
              <button type="button" aria-current={enPunto ? "true" : undefined} onClick={() => onIr(p.secciones[0], true)}>
                <i className={leido ? "on" : ""} aria-label={leido ? "Leído" : undefined}>
                  {leido ? <CheckIcon size={15} strokeWidth={3.6} aria-hidden="true" /> : p.n + 1}
                </i>
                <span>{p.titulo}</span>
              </button>
              {partes.length > 0 && (
                <ol>
                  {partes.map((s) => (
                    <li key={s.id}>
                      <button type="button" aria-current={s === actual ? "true" : undefined} onClick={() => onIr(s)}>
                        {s.titulo}
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** El índice en el teléfono y la tableta: sube desde abajo; se cierra con la cruz, fuera, con Escape o con «atrás». */
export function HojaIndice({ onCerrar, children }) {
  const caja = React.useRef(null);
  useCapaAtras(true, onCerrar);
  React.useEffect(() => {
    const antes = document.activeElement;
    (caja.current.querySelector("[aria-current]") || caja.current.querySelector("button")).focus({ preventScroll: true });
    // Antes que la sala, que con Escape se cierra entera
    const teclas = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCerrar();
      } else if (e.key === "Tab") {
        const todos = [...caja.current.querySelectorAll("button")];
        const i = todos.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        e.preventDefault();
        todos[(i + todos.length) % todos.length].focus();
      }
    };
    window.addEventListener("keydown", teclas, true);
    return () => {
      window.removeEventListener("keydown", teclas, true);
      if (antes?.isConnected) antes.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div className="un34g-velo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} className="un34g-subida" role="dialog" aria-modal="true" aria-label="Índice de la guía · 目录">
        <header>
          <b>
            Índice <i lang="zh">目录</i>
          </b>
          <button type="button" onClick={onCerrar} aria-label="Cerrar · 关闭">
            <XIcon size={22} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
