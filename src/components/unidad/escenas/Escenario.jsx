// v34 · La palabra de oro de la cabecera: «hablar → habla» sobre el lago del nivel, en una franja. Es un adorno: la misma forma
// está escrita en la guía. Sin WebGL, con movimiento reducido o en un equipo lento, la palabra sale en papel dorado.
import * as React from "react";
import { RotateCcwIcon } from "lucide-react";
import { puede3d } from "../../tres/index.jsx";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const Palabra3D = perezosaAdorno(() => import("./Palabra3D.jsx"));
const MARCA = "un34e:lento"; // en esta visita ya se ha visto que el equipo no puede

const apto = () => {
  try {
    if (sessionStorage.getItem(MARCA)) return false;
  } catch {}
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && (navigator.deviceMemory || 8) > 2 && (navigator.hardwareConcurrency || 8) > 2 && !navigator.connection?.saveData && puede3d();
};
const LUZ = { alto: "#0b0530", cielo: "#3a1670", tinte: "#9a83d8", agua: "#0c0430", a: "#c05cff", b: "#ff8a4a" };
const LUZ_NO = { alto: "#2b0418", cielo: "#a3213f", tinte: "#f09a86", agua: "#2a0418", a: "#ff4a5c", b: "#ffb04a" };

class Red extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() {
    return { roto: true };
  }
  componentDidCatch() {
    this.props.alFallar();
  }
  render() {
    return this.state.roto ? null : this.props.children;
  }
}

export function Escenario({ ficha }) {
  const caja = React.useRef(null);
  const tres = React.useRef(null);
  const [puede] = React.useState(apto);
  const [falla, setFalla] = React.useState(false);
  const [cerca, setCerca] = React.useState(true);
  const [toma, setToma] = React.useState(1);
  const [listo, setListo] = React.useState(false);
  React.useEffect(() => {
    // Al irse de la vista, la escena se desmonta
    const ver = new IntersectionObserver(([e]) => {
      setCerca(e.isIntersecting);
      if (!e.isIntersecting) setListo(false);
    });
    ver.observe(caja.current);
    return () => ver.disconnect();
  }, []);
  const alFallar = React.useCallback(() => setFalla(true), []);
  const alListo = React.useCallback(() => setListo(true), []);
  const alLento = React.useCallback((grado) => {
    if (grado === 1) return;
    try {
      sessionStorage.setItem(MARCA, "1");
    } catch {}
    setFalla(true);
  }, []);
  const luz = ficha.previa ? LUZ_NO : LUZ;
  const valores = React.useMemo(
    () => ({ ficha, variante: 0, luz, fondo: { palacio: "./theme/mundos/b2-fondo.webp", farol: "./theme/mundos/b2-cerca.webp" }, mono: "./theme/bienvenida/mono.webp", toma, alLento }),
    [ficha, luz, toma, alLento],
  );
  const en3d = puede && !falla && cerca;
  const forma = `${ficha.ini}${ficha.previa ? `${ficha.previa} ` : ""}${ficha.forma}${ficha.fin}`;
  return (
    <div className="un34e" ref={caja} data-tres={en3d && listo ? "" : undefined} aria-hidden="true" translate="no" style={{ "--alto": luz.alto, "--cielo": luz.cielo, "--agua": luz.agua }}>
      <p className="un34e-dorada" style={{ "--n": forma.length }}>
        {forma}
      </p>
      <div className="un34e-tres" ref={tres}>
        {en3d && (
          <Red alFallar={alFallar}>
            <React.Suspense fallback={null}>
              <Palabra3D raiz={tres} valores={valores} quieto={false} alListo={alListo} alFallar={alFallar} />
            </React.Suspense>
          </Red>
        )}
      </div>
      {en3d && (
        <button type="button" tabIndex={-1} className="un34e-otra" onClick={() => setToma((t) => t + 1)} title="Verlo otra vez · 再看一次">
          <RotateCcwIcon size={17} strokeWidth={2.6} />
        </button>
      )}
    </div>
  );
}
