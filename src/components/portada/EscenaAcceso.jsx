import * as React from "react";
import { Logo } from "../../../packages/imperial/src/index.js";
import { EscenaPuerta } from "./EscenaPuerta.jsx";
import "../../styles/v21-acceso.css";
import "../../styles/v34-marco-acceso.css";

// Marco de #/login: la misma puerta de la portada y, a un lado, la hoja de pergamino con el contenido.
// ref.cruzar() atraviesa la puerta antes de pasar al formulario.
export const EscenaAcceso = React.forwardRef(function EscenaAcceso({ sello, titulo, tituloZh, subtitulo, subtituloZh, children, pie }, ref) {
  return (
    <div className="mk34-acceso">
      <EscenaPuerta ref={ref} />
      <main className="mk34-acceso-hoja">
        <span className="mk34-acceso-sello" aria-hidden="true" translate="no">
          {[...sello].map((letra) => (
            <i key={letra}>{letra}</i>
          ))}
        </span>
        <Logo tono="claro" tamano={44} />
        <h1>
          {titulo}
          <small lang="zh-Hans">{tituloZh}</small>
        </h1>
        <p className="mk34-acceso-sub">
          {subtitulo}
          <span lang="zh-Hans">{subtituloZh}</span>
        </p>
        {children}
        {pie}
      </main>
    </div>
  );
});
