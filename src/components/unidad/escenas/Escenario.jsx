// v34 · El escenario de una regla: ocupa la pantalla entera y se queda quieto mientras las hojas de papel pasan por delante.
// Texto (título, regla y palabra) siempre en el DOM; detrás, el lago en 3D. Sin WebGL, con movimiento reducido o en un equipo
// lento, la misma escena con la palabra en papel dorado, completa.
import * as React from "react";
import { RotateCcwIcon, Volume2Icon } from "lucide-react";
import { Volteable } from "../../ui/Volteable.jsx";
import { speak } from "../../lesson/fx.js";
import { puede3d } from "../../tres/index.jsx";
import { limpio } from "../teoria-tipos.js";
import { partirRegla } from "./cambios.js";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const Palabra3D = perezosaAdorno(() => import("./Palabra3D.jsx"));
const MARCA = "un34e:lento"; // en esta visita ya se ha visto que el equipo no puede

const llano = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const apto = () => {
  try {
    if (sessionStorage.getItem(MARCA)) return false;
  } catch {}
  return !llano() && (navigator.deviceMemory || 8) > 2 && (navigator.hardwareConcurrency || 8) > 2 && !navigator.connection?.saveData && puede3d();
};

// La luz de cada variante, dentro de la paleta del nivel
const LUCES = [
  { alto: "#0b0530", cielo: "#3a1670", tinte: "#9a83d8", agua: "#0c0430", a: "#c05cff", b: "#ff8a4a" },
  { alto: "#2a0c52", cielo: "#d2557f", tinte: "#ffb89a", agua: "#30083f", a: "#ff7a5c", b: "#ffc35c" },
  { alto: "#0a0838", cielo: "#7a2a92", tinte: "#b98be0", agua: "#0a0538", a: "#ff5cb8", b: "#7f9bff" },
  { alto: "#1a0636", cielo: "#a02f78", tinte: "#e69ac4", agua: "#20062e", a: "#ff6fa8", b: "#ffa04a" },
  { alto: "#120a44", cielo: "#4e2aa0", tinte: "#a99af0", agua: "#0b0740", a: "#8f7bff", b: "#ffcf6a" },
  { alto: "#2b0418", cielo: "#a3213f", tinte: "#f09a86", agua: "#2a0418", a: "#ff4a5c", b: "#ffb04a" },
];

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

/** La palabra en papel dorado: la terminación se desprende y la forma nueva se queda. */
function PalabraPapel({ f, visible }) {
  const previa = f.previa ? `${f.previa} ` : "";
  const total = [...`${f.ini}${previa}${f.forma}${f.fin}`];
  return (
    <div className="un34e-dorada" data-ver={visible || undefined} style={{ "--n": Math.max(total.length - 0.6, 5) }} aria-hidden="true" translate="no">
      <p className="un34e-dorada__a">
        {total.map((x, i) => (
          <span key={i} style={{ "--i": i }}>
            {x === " " ? "\u00a0" : x}
          </span>
        ))}
      </p>
      <img src="./theme/bienvenida/mono.webp" alt="" />
    </div>
  );
}

export function Escenario({ p, item, ficha, tr, variante, n }) {
  const caja = React.useRef(null);
  const hueco = React.useRef(null);
  const tres = React.useRef(null);
  const [puede, setPuede] = React.useState(null);
  const [cerca, setCerca] = React.useState(false);
  const [toma, setToma] = React.useState(0);
  const [listo, setListo] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  React.useEffect(() => {
    const el = hueco.current;
    const root = el.closest(".un34t-lectura");
    const ver = new IntersectionObserver(([e]) => {
      // Al irse, la escena se desmonta: solo hay una viva
      setCerca(e.isIntersecting);
      if (!e.isIntersecting) {
        setListo(false);
        setToma(0);
      } else setPuede((x) => (x === null ? apto() : x));
    }, { root, rootMargin: "12% 0px 0px 0px" });
    const llega = new IntersectionObserver(([e]) => e.isIntersecting && setToma((t) => t || 1), { root, threshold: 0.55 });
    ver.observe(el);
    llega.observe(el);
    return () => {
      ver.disconnect();
      llega.disconnect();
    };
  }, []);
  // El lienzo de EscenaBase usa hasta 2 puntos por píxel: a pantalla completa sobra. Se pinta más pequeño y se amplía
  React.useLayoutEffect(() => {
    const medir = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = caja.current.clientWidth;
      const h = caja.current.clientHeight;
      const quiero = Math.min(dpr, w < 620 ? 1.8 : 1.5, Math.sqrt(2.4e6 / (w * h || 1)));
      setZoom(dpr / quiero);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);
  const [lento, setLento] = React.useState(1);
  const alLento = React.useCallback((grado) => {
    if (grado === 1) {
      setLento(1.7);
      return;
    }
    try {
      sessionStorage.setItem(MARCA, "1");
    } catch {}
    setPuede(false);
  }, []);
  const alFallar = React.useCallback(() => setPuede(false), []);
  const alListo = React.useCallback(() => setListo(true), []);
  const valores = React.useMemo(
    () => ({
      ficha,
      variante,
      luz: LUCES[ficha.previa ? 5 : variante % 5],
      fondo: { palacio: "./theme/mundos/b2-fondo.webp", farol: "./theme/mundos/b2-cerca.webp" },
      mono: "./theme/bienvenida/mono.webp",
      toma,
      alLento,
    }),
    [ficha, variante, toma, alLento],
  );
  const forma = limpio(item.def);
  const en3d = puede && cerca;
  const z = zoom * lento;
  const luz = valores.luz;
  return (
    <>
      <div className="un34e-escenario" ref={caja} style={{ "--alto": luz.alto, "--cielo": luz.cielo, "--agua": luz.agua, "--luza": luz.a, "--luzb": luz.b }} data-tres={en3d && listo ? "" : undefined}>
        <div className="un34e-lago" aria-hidden="true">
          <i />
          <i />
        </div>
        <PalabraPapel key={`p${toma}`} f={ficha} visible={puede === false} />
        <div className="un34e-tres" ref={tres} aria-hidden="true" onClick={() => speak(forma)} style={{ width: `${100 / z}%`, height: `${100 / z}%`, transform: `scale(${z})` }}>
          {en3d && (
            <Red alFallar={alFallar}>
              <React.Suspense fallback={null}>
                <Palabra3D raiz={tres} valores={valores} quieto={false} alListo={alListo} alFallar={alFallar} />
              </React.Suspense>
            </Red>
          )}
        </div>
        <div className="un34e-velo" aria-hidden="true" />
        <header className="un34e-rotulo" data-doble="">
          <h4>{p.titulo}</h4>
          {p.regla && (
            <p className="un34e-regla">
              {partirRegla(p.regla).map(({ x, tipo }, i) => (tipo ? <b key={i} className={tipo}>{x}</b> : <span key={i}>{x}</span>))}
            </p>
          )}
          {p.zh && (
            <p className="zhx" lang="zh">
              {limpio(p.zh)}
            </p>
          )}
        </header>
        <div className="un34e-dicho">
          <Volteable
            cara="un34e-pastilla"
            onToque={() => speak(forma)}
            aria-label={`${limpio(item.term)} → ${forma}. Toca para escuchar`}
            es={
              <span className="un34e-pastilla__in">
                <span>
                  {ficha.de.slice(0, ficha.corte)}
                  <s>{ficha.de.slice(ficha.corte)}</s>
                </span>
                <i aria-hidden="true">→</i>
                <b>{forma}</b>
                <Volume2Icon size={22} strokeWidth={2.4} aria-hidden="true" />
                {tr && (
                  <small className="zhx" lang="zh">
                    {tr}
                  </small>
                )}
              </span>
            }
            zh={tr ? <span className="un34e-pastilla__in">{tr}</span> : null}
          />
          <button type="button" className="un34e-otra" onClick={() => setToma((t) => t + 1)} aria-label="Verlo otra vez · 再看一次" title="Verlo otra vez · 再看一次">
            <RotateCcwIcon size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="un34e-hueco" ref={hueco} data-parada="" data-hueco="" aria-hidden="true" />
    </>
  );
}
