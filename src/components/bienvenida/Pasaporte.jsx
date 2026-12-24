import * as React from "react";
import { Pictograma, paisajeDe } from "../ruta/paisajes.jsx";
import { DibujoMotivo } from "./dibujos.jsx";

// Pasaporte de viaje en CSS 3D: sube cerrado, se abre y recibe tres sellos (motivo, primera ciudad y meta diaria).
export function Pasaporte({ motivo, nivel, parada, meta, hoy }) {
  const paisaje = paisajeDe(parada);
  return (
    <div className="mk34-ps" aria-hidden="true" translate="no">
      <div className="mk34-ps-libro">
        <i className="mk34-ps-canto" />
        <div className="mk34-ps-hoja der">
          <span className="mk34-ps-sello ciudad" style={{ "--tinta": paisaje.tinta }}>
            <svg viewBox="0 0 120 120">
              <defs><path id="mk34-ps-arco" d="M20 60a40 40 0 0 1 80 0" /></defs>
              <g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="56" strokeWidth="3.6" /><circle cx="60" cy="60" r="50" strokeWidth="1.4" /></g>
              <g fill="currentColor">
                <text fontSize="12" fontWeight="800" letterSpacing="2"><textPath href="#mk34-ps-arco" startOffset="50%" textAnchor="middle">{parada.ciudad.toUpperCase()}</textPath></text>
                <svg x="39" y="31" width="42" height="42" viewBox="0 0 64 64"><Pictograma tipo={paisaje.tipo} tamano={64} /></svg>
                <text x="60" y="91" textAnchor="middle" fontSize="19" fontWeight="700" fontFamily="STKaiti, KaiTi, 'Kaiti SC', serif">{parada.ciudadZh}</text>
              </g>
            </svg>
          </span>
          <b className="mk34-ps-visado">{nivel}</b>
          <small className="mk34-ps-fecha">{hoy}</small>
        </div>
        <div className="mk34-ps-tapa">
          <div className="mk34-ps-cara fuera">
            <i className="mk34-ps-emblema">悟</i>
            <b>Pasaporte</b>
            <span>护照</span>
          </div>
          <div className="mk34-ps-cara dentro">
            <span className="mk34-ps-sello motivo"><DibujoMotivo clave={motivo} /></span>
            <span className="mk34-ps-sello meta"><b>{meta} XP</b><i>每天</i></span>
          </div>
        </div>
      </div>
    </div>
  );
}
