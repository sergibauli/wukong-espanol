import * as React from "react";
import "../../styles/navidad.css";

// Luces en el canto inferior de la barra superior: van dentro de la barra, así no pisan la racha ni los botones.
// Solo se ven con html.wk-navidad (temporada activa y decoración sin quitar).
const COLORES = ["#e0283f", "#f2c14e", "#2f8f52", "#3b82f6", "#f2c14e"];
export function Guirnalda() {
  return (
    <span className="nv-guirnalda" aria-hidden="true" translate="no">
      {Array.from({ length: 24 }, (_, i) => (
        <i key={i} className="nv-bombilla" style={{ "--c": COLORES[i % COLORES.length], "--d": `${(i % 5) * 0.4}s` }} />
      ))}
    </span>
  );
}
