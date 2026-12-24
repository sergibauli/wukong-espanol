// v36 · La isla de la unidad: la misma que se ha elegido en su planeta (public/theme/islas/N.webp), que flota sobre el lago. Tocarla la mece.
import * as React from "react";

export const Isla = React.memo(function Isla({ unidad }) {
  const ref = React.useRef(null);
  const mece = () => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.animate?.([{ transform: "none" }, { transform: "translateY(-7%) rotate(-4deg)", offset: 0.3 }, { transform: "translateY(3%) rotate(3deg)", offset: 0.65 }, { transform: "none" }], { duration: 900, easing: "ease-in-out" });
  };
  return (
    <div className="un34p-isla" aria-hidden="true" translate="no" onClick={mece}>
      <span ref={ref}>
        <img key={unidad} src={`${import.meta.env.BASE_URL}theme/islas/${unidad}.webp`} alt="" width="800" height="800" draggable="false" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
      </span>
    </div>
  );
});
