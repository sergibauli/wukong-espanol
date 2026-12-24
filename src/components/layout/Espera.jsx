// Única espera de la app mientras baja una pantalla: el Rey Mono en su nube. Dentro del marco ocupa solo el contenido;
// fuera (portada, acceso) llena la pantalla con la misma laca que el cargador de index.html. Tarda un instante en
// asomar: si la pantalla llega enseguida, no se ve.
import * as React from "react";
import { useLocation } from "react-router";
import { EsperaSala, salaDeRuta } from "../examen/EsperaSala.jsx";
import "../../styles/v34-marco-espera.css";

export function Espera() {
  const sala = salaDeRuta(useLocation().pathname); // la sala de examen espera con su propia hoja
  if (sala) return <EsperaSala tipo={sala[0]} nivel={sala[1]} numero={sala[2]} />;
  return (
    <div className="mk34-espera" role="status" aria-live="polite">
      <span className="mk34-espera__vuelo" aria-hidden="true">
        <img className="mk34-espera__nube" src="./theme/espera-nube.webp" alt="" />
        <img className="mk34-espera__mono" src="./theme/espera-mono.webp" alt="" />
      </span>
      <span>
        Cargando · <span lang="zh-CN">加载中</span>
      </span>
    </div>
  );
}
