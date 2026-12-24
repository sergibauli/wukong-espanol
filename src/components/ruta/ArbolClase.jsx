// v34 · Un árbol por clase: ramas con yemas mientras está pendiente y en flor al completarla (scripts/mundos/arboles.py).
import * as React from "react";

const BASE = `${import.meta.env.BASE_URL}theme/ruta/arboles/`;

export const ArbolClase = React.memo(function ArbolClase({ nivel, florido, brota = false, ancho = 150, espejo = false }) {
  return (
    <span className={`rt34-arbol ${florido ? "florido" : ""} ${brota ? "brota" : ""}`} style={{ width: ancho, scale: espejo ? "-1 1" : undefined }}>
      <img src={`${BASE}${nivel}-rama.webp`} alt="" width="420" height="440" decoding="async" draggable="false" />
      {florido && [1, 2, 3].map((k) => <img key={k} className="flor" style={{ "--k": k }} src={`${BASE}${nivel}-flor${k}.webp`} alt="" width="420" height="440" decoding="async" draggable="false" />)}
      {brota && (
        <span className="petalos">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ "--x": `${((i * 37) % 100) - 50}px`, "--d": `${(i % 6) * 110}ms`, left: `${18 + ((i * 29) % 64)}%`, top: `${12 + ((i * 17) % 40)}%` }} />
          ))}
        </span>
      )}
    </span>
  );
});
