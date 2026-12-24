import * as React from "react";
import { esModoApp } from "../../lib/modoApp.js";

// ¿Hay sitio para la composición de tableta y ordenador? (nunca en la app nativa: el teléfono no cambia)
export function useAmplio(minimo = 768) {
  const consulta = `(min-width: ${minimo}px)`;
  const [amplio, setAmplio] = React.useState(() => !esModoApp() && Boolean(window.matchMedia?.(consulta).matches));
  React.useEffect(() => {
    if (esModoApp() || !window.matchMedia) return undefined;
    const lista = window.matchMedia(consulta);
    const alCambiar = () => setAmplio(lista.matches);
    alCambiar();
    lista.addEventListener("change", alCambiar);
    return () => lista.removeEventListener("change", alCambiar);
  }, [consulta]);
  return amplio;
}

// Anillo de progreso dibujado con dos círculos SVG (0–100)
export function Aro({ pct, lado = 48, grosor = 5, children, className = "" }) {
  const r = (lado - grosor) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className={`cam-aro ${className}`} style={{ width: lado, height: lado }}>
      <svg viewBox={`0 0 ${lado} ${lado}`} width={lado} height={lado} aria-hidden="true">
        <circle cx={lado / 2} cy={lado / 2} r={r} fill="none" strokeWidth={grosor} className="cam-aro__fondo" />
        <circle cx={lado / 2} cy={lado / 2} r={r} fill="none" strokeWidth={grosor} strokeLinecap="round" className="cam-aro__valor" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, Math.max(0, pct)) / 100)} transform={`rotate(-90 ${lado / 2} ${lado / 2})`} />
      </svg>
      <span className="cam-aro__centro">{children}</span>
    </span>
  );
}
