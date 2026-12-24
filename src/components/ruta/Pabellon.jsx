// v34 · Pabellón del examen: la meta de la unidad. La unidad en curso lo tiene en 3D (un farol por clase, que prende al
// completarla); las demás, la misma pieza retratada (public/theme/ruta/pabellones/).
import * as React from "react";
import { puede3d } from "../tres/index.jsx";

const Pieza = React.lazy(() => import("../tres/ObjetoPabellonUnidad.jsx"));
const BASE = `${import.meta.env.BASE_URL}theme/ruta/pabellones/`;
const consulta = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const oir = (f) => { const q = consulta(); q.addEventListener("change", f); return () => q.removeEventListener("change", f); };

class Red extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() { return { roto: true }; }
  componentDidCatch() { this.props.alFallar(); }
  render() { return this.state.roto ? null : this.props.children; }
}

export const Pabellon = React.memo(function Pabellon({ nivel, clases, hechas, estado, vivo = false, calma = false }) {
  const raiz = React.useRef(null);
  const mando = React.useRef(null);
  const quieto = React.useSyncExternalStore(oir, () => consulta().matches, () => true);
  const [cerca, setCerca] = React.useState(false);
  const [listo, setListo] = React.useState(false);
  const [fallo, setFallo] = React.useState(false);
  // Cada vez que sube la cuenta prende un farol
  const antes = React.useRef(hechas);
  const [enciende, setEnciende] = React.useState(0);
  React.useEffect(() => {
    if (hechas > antes.current) setEnciende((v) => v + 1);
    antes.current = hechas;
  }, [hechas]);
  React.useEffect(() => {
    if (!vivo || !puede3d()) return undefined;
    const ojo = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: "200px" });
    ojo.observe(raiz.current);
    return () => {
      ojo.disconnect();
      setCerca(false);
      setListo(false);
    };
  }, [vivo]);
  const alFallar = React.useCallback(() => setFallo(true), []);
  const alListo = React.useCallback(() => requestAnimationFrame(() => setListo(true)), []);
  return (
    <span ref={raiz} className={`rt34-pabellon ${listo && !fallo ? "listo" : ""}`} aria-hidden="true">
      <img src={`${BASE}${nivel}-${estado === "bloqueado" ? "cerrado" : "abierto"}.webp`} alt="" decoding="async" loading="lazy" draggable="false" />
      {cerca && !fallo && (
        <Red alFallar={alFallar}>
          <React.Suspense fallback={null}>
            <Pieza valores={{ nivel, clases, hechas, estado, enciende }} raiz={raiz} mando={mando} quieto={quieto || calma} alListo={alListo} alFallar={alFallar} />
          </React.Suspense>
        </Red>
      )}
    </span>
  );
});
