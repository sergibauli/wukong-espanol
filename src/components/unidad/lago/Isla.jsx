// v36 · El objeto de la unidad, que flota sobre el lago: su tesoro, el mismo de la lista, o su isla (public/theme/islas/N.webp) mientras no lo tenga. Tocarlo lo mece.
import * as React from "react";
import { rutaTesoro } from "../../unidades/arte.js";

export const Isla = React.memo(function Isla({ unidad }) {
  const ref = React.useRef(null);
  const mece = () => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.animate?.([{ transform: "none" }, { transform: "translateY(-7%) rotate(-4deg)", offset: 0.3 }, { transform: "translateY(3%) rotate(3deg)", offset: 0.65 }, { transform: "none" }], { duration: 900, easing: "ease-in-out" });
  };
  return (
    <div className="un34p-isla" aria-hidden="true" translate="no" onClick={mece}>
      <span ref={ref}>
        <img key={unidad} className={rutaTesoro(unidad) ? "es-tesoro" : undefined} src={rutaTesoro(unidad) || `${import.meta.env.BASE_URL}theme/islas/${unidad}.webp`} alt="" width="800" height="800" draggable="false" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
      </span>
    </div>
  );
});
