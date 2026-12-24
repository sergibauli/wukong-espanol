// v34 · Pie fijo de la sala: el único botón lleno de la vista (lo siguiente que toca) y, a su izquierda, lo accesorio
import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

export function PieSala({ atras, centro, accion, extra }) {
  return (
    <footer className="un34u-pie">
      {atras && (
        <button type="button" className="un34u-pie__atras" onClick={atras.ir} disabled={atras.off} aria-label={atras.etiqueta || "Anterior · 上一页"}>
          <ChevronLeftIcon size={24} strokeWidth={2.4} />
        </button>
      )}
      {centro && <span className="un34u-pie__centro">{centro}</span>}
      {extra}
      {accion && (
        <button type="button" className="un34u-btn" onClick={accion.ir} disabled={accion.off}>
          {accion.icono}
          <span>
            <b>{accion.es}</b>
            {accion.zh && <small lang="zh">{accion.zh}</small>}
          </span>
          {!accion.icono && <ChevronRightIcon size={20} strokeWidth={2.6} aria-hidden="true" />}
        </button>
      )}
    </footer>
  );
}

/** Segmentos: las partes de una sala, en una línea que siempre cabe. */
export function Segmentos({ opciones, valor, onCambio, etiqueta }) {
  if (opciones.length < 2) return null;
  const i = Math.max(0, opciones.findIndex((o) => o.id === valor));
  return (
    <div className="un34u-seg" role="group" aria-label={etiqueta} style={{ "--n": opciones.length, "--k": i }}>
      {opciones.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === valor} onClick={() => onCambio(o.id)}>
          <b>{o.es}</b>
          {o.zh && <small lang="zh">{o.zh}</small>}
        </button>
      ))}
    </div>
  );
}
