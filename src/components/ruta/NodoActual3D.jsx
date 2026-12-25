// v34 · Medallón 3D de la clase en curso. Va dentro del botón del nodo: la raíz es un <span> y el lienzo desborda sin
// ocupar sitio ni recibir clics. La alternativa 2D se queda hasta el primer fotograma, y para siempre si no hay WebGL.
import * as React from "react";
import { puede3d } from "../tres/index.jsx";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("../tres/ObjetoPerlaRuta.jsx"));

// Al volver de una lección la Ruta se monta de nuevo: con esto solo se enciende la cuenta recién ganada
let ultima = { clave: "", hechas: 0 };

const consulta = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const oir = (f) => { const q = consulta(); q.addEventListener("change", f); return () => q.removeEventListener("change", f); };

class Red extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() { return { roto: true }; }
  componentDidCatch() { this.props.alFallar(); }
  render() { return this.state.roto ? null : this.props.children; }
}

// Con clave propia: al pasar a otra clase se empieza de cero y la alternativa vuelve mientras se talla la nueva
export function NodoActual3D(p) {
  return <Nodo key={`${p.nivel}-${p.n}`} {...p} />;
}

function Nodo({ n, hechas = 0, total = 5, nivel, tamano, alternativa, calma = false }) {
  const raiz = React.useRef(null);
  const mando = React.useRef(null);
  const quieto = React.useSyncExternalStore(oir, () => consulta().matches, () => true);
  const [cerca, setCerca] = React.useState(false);
  const [estado, setEstado] = React.useState("espera"); // espera → listo | fallo
  const clave = `${nivel}-${n}`;
  const [desde] = React.useState(() => (ultima.clave === clave && ultima.hechas < hechas ? ultima.hechas : 0));
  React.useEffect(() => { ultima = { clave, hechas }; }, [clave, hechas]);

  React.useEffect(() => {
    let id = 0;
    const ocio = window.requestIdleCallback, montar = () => { if (puede3d()) setCerca(true); else setEstado("fallo"); };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      id = ocio ? ocio(montar, { timeout: 2500 }) : setTimeout(montar, 400);
    }, { rootMargin: "120px" });
    io.observe(raiz.current);
    // el clic se oye en el botón entero para que también gire con el teclado
    const boton = raiz.current.closest("button");
    const gira = () => mando.current?.pulsar();
    boton?.addEventListener("click", gira);
    return () => {
      io.disconnect();
      if (ocio) window.cancelIdleCallback(id); else clearTimeout(id);
      boton?.removeEventListener("click", gira);
    };
  }, []);

  const alFallar = React.useCallback(() => setEstado("fallo"), []);
  // «Listo» solo cuando el lienzo tiene píxeles de verdad en el centro; si no llegan, se queda la alternativa
  const alListo = React.useCallback(() => {
    let intentos = 0;
    const mirar = () => {
      const c = raiz.current?.querySelector("canvas");
      if (!c) return;
      if (c.width && c.getContext("2d").getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3] > 200) setEstado("listo");
      else if (++intentos < 40) setTimeout(mirar, 100);
      else setEstado("fallo");
    };
    mirar();
  }, []);
  return (
    <span ref={raiz} className={`rt34-nodo ${estado}`} style={{ width: tamano, height: tamano }} aria-hidden="true">
      {estado !== "listo" && alternativa}
      {cerca && estado !== "fallo" && (
        <Red alFallar={alFallar}>
          <React.Suspense fallback={null}>
            <Pieza valores={{ n, hechas, total, desde }} raiz={raiz} mando={mando} quieto={quieto || calma} alListo={alListo} alFallar={alFallar} />
          </React.Suspense>
        </Red>
      )}
    </span>
  );
}
