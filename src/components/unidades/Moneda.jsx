import * as React from "react";
import { GRANDE, NICHO, pedirMoneda } from "./moneda.js";

/** Medalla en 2D. Se estampa en su propio lienzo al tamaño en que se ve; mientras llega, un disco de su piedra. */
export const Moneda = React.memo(function Moneda({ unidad, nivel, pct = 0, lado = 72, prisa = 10, className = "" }) {
  const ref = React.useRef(null);
  React.useEffect(
    () =>
      pedirMoneda(
        { unidad, nivel, pct, n: lado > 110 ? GRANDE : NICHO },
        (cv) => {
          const c = ref.current;
          if (!c) return;
          const px = Math.min(cv.width, Math.round(lado * Math.min(3, window.devicePixelRatio || 1)));
          c.width = c.height = px;
          const x = c.getContext("2d");
          x.imageSmoothingQuality = "high";
          x.drawImage(cv, 0, 0, px, px);
          c.dataset.lista = "";
        },
        prisa
      ),
    [unidad, nivel, pct, lado] // la prisa solo ordena la cola
  );
  return <canvas ref={ref} className={`un34-moneda ${className}`} data-n={nivel} width="1" height="1" aria-hidden="true" />;
});
