import * as React from "react";
import { CheckIcon, XIcon } from "lucide-react";
import { Zh } from "../nueva/Marco.jsx";

/** Bandeja de fichas de una sección de práctica, con el mismo aspecto que la hoja de respuestas de la sala.
    items: [{ key, num, estado: "r" | "ok" | "ko" | "", leido }]. cuenta: [cifra, es, zh] */
export function Riel({ etiqueta, items, actual, onIr, cuenta, onCuenta, children }) {
  const tira = React.useRef(null);
  React.useLayoutEffect(() => {
    const caja = tira.current;
    const ficha = caja?.querySelector('[aria-current="step"]');
    if (!ficha) return;
    const f = ficha.getBoundingClientRect();
    const c = caja.getBoundingClientRect();
    if (f.left < c.left + 30 || f.right > c.right - 30) caja.scrollLeft += f.left - c.left - (c.width - f.width) / 2;
  }, [actual]);
  const Cuenta = onCuenta ? "button" : "p";
  return (
    <section className="de34n-atril pr36-riel" aria-label={etiqueta}>
      <Cuenta {...(onCuenta ? { type: "button", onClick: onCuenta, "aria-haspopup": "dialog" } : {})} className="de34n-cuenta">
        <b>{cuenta[0]}</b>
        <small>{cuenta[1]} <Zh>{cuenta[2]}</Zh></small>
      </Cuenta>
      <div className="de34n-tira" ref={tira}>
        <div className="de34n-fichas">
          {items.map((p) => (
            <button key={p.key} type="button" className="de34n-ficha" data-estado={p.estado || undefined} aria-current={p.key === actual ? "step" : undefined} onClick={() => onIr(p.key)} aria-label={p.leido}>
              <span>{p.letra ? <><small>{p.num}</small>{p.letra}</> : p.num}</span>
              {p.estado === "ok" && <CheckIcon size={13} strokeWidth={4} aria-hidden="true" />}
              {(p.estado === "ko" || p.estado === "nada") && <XIcon size={13} strokeWidth={4} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      {children}
    </section>
  );
}
