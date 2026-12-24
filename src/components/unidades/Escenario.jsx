import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { ParticulasNivel } from "../ui/ParticulasNivel.jsx";
import { puede3d } from "../tres/index.jsx";
import { MUNDOS } from "./Mundos.jsx";
import { Moneda } from "./Moneda.jsx";
import { Puertas, Peana, Celosia } from "./Mueble.jsx";
import "../../styles/v30-tres.css";
import "../../styles/dele-niveles.css";

const Pieza = React.lazy(() => import("./ObjetoAcunacion.jsx"));
export const quieto = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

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

// La medalla 3D del centro. Ratón: se inclina y gira al arrastrar. Dedo: el gesto es del carrusel y el toque le da la vuelta.
function Medalla3D({ m, nivel, pct, desde, acunar, entrada, tapada, mando, onEstado, onGolpe, onTecla }) {
  const raiz = React.useRef(null);
  const [listo, setListo] = React.useState(false);
  const alListo = React.useCallback(() => (setListo(true), onEstado("listo")), [onEstado]);
  const alFallar = React.useCallback(() => onEstado("fallo"), [onEstado]);
  const valores = { unidad: m.numero, nivel, progreso: pct, desde, acunar, entrada, alGolpe: onGolpe };
  return (
    <button type="button" className={`tres un34-tres ${listo ? "listo" : ""} ${listo && !tapada ? "se-ve" : ""}`} ref={raiz} tabIndex={listo ? 0 : -1} onClick={() => mando.current?.pulsar()} onKeyDown={onTecla} aria-label="Dar la vuelta a la medalla · 翻转奖章">
      <Red alFallar={alFallar}>
        <React.Suspense fallback={null}>
          <Pieza valores={valores} raiz={raiz} mando={mando} quieto={quieto()} alListo={alListo} alFallar={alFallar} />
        </React.Suspense>
      </Red>
    </button>
  );
}

/** El mundo del nivel con el carrusel de medallas. `lista`: unidades del nivel; `indice`: la elegida; `pctDe(n)`: progreso a la vista. */
export function Escenario({ nivel, lista, indice, pctDe, onElegir, puertas, entrada, momento, onListo3d, onGolpe, titular }) {
  const pista = React.useRef(null);
  const planos = React.useRef([]);
  const piezas = React.useRef([]);
  const pos = React.useRef(indice);
  const marco = React.useRef(0);
  const reloj = React.useRef(0);
  const reposo = React.useRef(0);
  const mando = React.useRef(null);
  const meta = React.useRef(null); // adónde lleva el carrusel el programa; null = lo mueve el dedo
  const [central, setCentral] = React.useState(indice);
  const [parada, setParada] = React.useState(false);
  const [estado3d, setEstado3d] = React.useState(() => (puede3d() ? "espera" : "fallo"));
  const [viva, setViva] = React.useState(true);
  const particulas = React.useMemo(() => <ParticulasNivel nivel={nivel} />, [nivel]);
  const refs = React.useRef({});
  refs.current = { indice, onElegir, lista };

  // El aire del mundo se mueve un momento y descansa: en reposo no hay trabajo continuo
  const animar = React.useCallback(() => {
    clearTimeout(reposo.current);
    setViva(true);
    reposo.current = setTimeout(() => setViva(false), 5000);
  }, []);

  const pintar = React.useCallback(() => {
    marco.current = 0;
    const p = pista.current;
    if (!p) return;
    const paso = pista.current.firstElementChild?.offsetWidth || 1;
    const x = (pos.current = p.scrollLeft / paso);
    piezas.current.forEach((el, i) => {
      if (!el) return;
      const d = i - x, a = Math.min(1, Math.abs(d)), s = Math.sign(d), lejos = Math.max(0, Math.abs(d) - 1);
      if (Math.abs(d) > 3.4) return void (el.style.visibility = "hidden");
      el.style.visibility = "";
      el.style.transform = `perspective(900px) translate3d(${(d * paso - s * lejos * paso * 0.4).toFixed(2)}px, ${(a * paso * 0.1).toFixed(2)}px, 0) rotateY(${(-s * a * 38).toFixed(1)}deg) scale(${(1 - 0.4 * a - 0.12 * Math.min(1, lejos)).toFixed(3)})`;
      el.style.setProperty("--op", String(1 - 0.42 * Math.min(1, lejos)));
      el.style.zIndex = String(20 - Math.round(Math.abs(d) * 2));
    });
    // los planos del mundo se separan al pasar de una medalla a otra
    const v = x / Math.max(1, refs.current.lista.length - 1) - 0.5;
    planos.current.forEach((el, i) => el && (el.style.transform = `translate3d(${(-v * [4, 8, 13][i]).toFixed(2)}%, 0, 0)`));
    const c = Math.max(0, Math.min(refs.current.lista.length - 1, Math.round(x)));
    setCentral(c);
  }, []);

  const dedo = React.useRef(false);
  const alTocar = (e) => {
    dedo.current = e.touches.length > 0;
    if (!dedo.current) alDeslizar();
  };
  const alDeslizar = () => {
    if (!marco.current) marco.current = requestAnimationFrame(pintar);
    setParada(false);
    clearTimeout(reloj.current);
    if (dedo.current) return; // con el dedo puesto manda el dedo: se decide al soltar
    reloj.current = setTimeout(() => {
      const c = Math.round(pos.current);
      const { indice: i, onElegir: f, lista: l } = refs.current;
      if (meta.current != null && Math.abs(pos.current - meta.current) > 0.03) {
        // un desplazamiento suave cortado a medias: se coloca en su sitio
        const p = pista.current;
        p.scrollTo({ left: meta.current * p.firstElementChild.offsetWidth, behavior: "instant" });
        return void alDeslizar();
      }
      if (meta.current == null && c !== i && l[c]) f(l[c].numero);
      meta.current = null;
      if (Math.abs(pos.current - c) < 0.03) setParada(true);
      else if (c === i) irA(c, true); // el encaje del navegador se quedó corto
    }, 150);
  };

  const irA = (i, suave) => {
    const p = pista.current, paso = pista.current.firstElementChild?.offsetWidth || 1;
    if (Math.abs(p.scrollLeft - i * paso) < 2) return void (pintar(), setParada(true));
    meta.current = i;
    if (!suave || quieto()) p.scrollTo({ left: i * paso, behavior: "instant" });
    else {
      // de lejos, se acerca de un salto y solo recorre las tres últimas
      const d = i - pos.current;
      if (Math.abs(d) > 4) p.scrollTo({ left: (i - Math.sign(d) * 3) * paso, behavior: "instant" });
      requestAnimationFrame(() => meta.current === i && p.scrollTo({ left: i * paso, behavior: "smooth" }));
    }
    alDeslizar();
  };
  const previo = React.useRef(nivel);
  React.useLayoutEffect(() => {
    const cambiaNivel = previo.current !== nivel;
    previo.current = nivel;
    if (Math.round(pos.current) !== indice || cambiaNivel || !parada) irA(indice, !cambiaNivel && pista.current.dataset.puesta === "1");
    pista.current.dataset.puesta = "1";
  }, [nivel, indice]);
  React.useEffect(() => {
    animar();
    return () => clearTimeout(reposo.current);
  }, [nivel, animar]);
  React.useEffect(() => {
    const ro = new ResizeObserver(() => irA(refs.current.indice, false));
    ro.observe(pista.current);
    return () => (ro.disconnect(), clearTimeout(reloj.current), cancelAnimationFrame(marco.current));
  }, []);

  const m = lista[indice];
  const actual = parada && central === indice && puertas !== "cerrando";
  // la 3D se construye cuando el carrusel lleva un instante parado; mientras tanto se ve la moneda
  const [montada, setMontada] = React.useState(null);
  React.useEffect(() => {
    if (!actual || montada === m.numero || estado3d === "fallo") return undefined;
    const t = setTimeout(() => (setEstado3d("espera"), setMontada(m.numero)), 160);
    return () => clearTimeout(t);
  }, [actual, m.numero, montada, estado3d]);
  const alEstado = React.useCallback((e) => {
    setEstado3d(e);
    refs.current.onListo3d?.(e);
  }, []);
  refs.current.onListo3d = onListo3d;
  const alTeclear = (e) => {
    const j = { ArrowRight: indice + 1, ArrowLeft: indice - 1, Home: 0, End: lista.length - 1 }[e.key];
    if (j == null) return;
    e.preventDefault();
    if (lista[j] && j !== indice) onElegir(lista[j].numero);
  };
  const con3d = estado3d === "listo" && actual && montada === m.numero;
  const espera0 = entrada && estado3d !== "fallo" && !con3d; // nace en bruto y el oro se vierte ya en 3D

  return (
    <div className={`un34-escenario ${viva ? "viva" : ""} ${momento?.fase === "vuelo" ? "vacia" : ""}`} data-nivel={nivel}>
      <div className="un34-mundo" aria-hidden="true">
        {MUNDOS[nivel].map((plano, i) => (
          <span key={i} className="un34-mundo__plano" ref={(el) => (planos.current[i] = el)}>
            {plano}
          </span>
        ))}
        {particulas}
        <span className="un34-mundo__luz" />
      </div>
      <Celosia />
      <div className="un34-halo" aria-hidden="true" />
      <Peana nivel={nivel} />
      {/* Las medallas van en su propia capa: si vivieran dentro de la pista, cada cambio la haría encajar donde no toca */}
      <div className="un34-ronda" aria-hidden="true">
        {lista.map((u, i) => (
          <span key={u.numero} className={`un34-pieza ${i === indice ? "es-centro" : ""} ${i === indice && con3d ? "tapada" : ""}`} ref={(el) => (piezas.current[i] = el)}>
            {Math.abs(i - central) <= 3 && <Moneda unidad={u.numero} nivel={nivel} pct={i === indice && espera0 ? 0 : pctDe(u.numero)} lado={210} prisa={Math.abs(i - central)} />}
          </span>
        ))}
      </div>
      <div className="un34-pista" ref={pista} onScroll={alDeslizar} onPointerDown={() => ((meta.current = null), animar())} onWheel={() => (meta.current = null)} onTouchStart={alTocar} onTouchEnd={alTocar} onTouchCancel={alTocar} tabIndex={-1}>
        {lista.map((u, i) => (
          <span key={u.numero} className="un34-paso" onClick={() => (i === indice ? mando.current?.pulsar() : onElegir(u.numero))} />
        ))}
      </div>
      {montada === m.numero && (
        <Medalla3D key={`${montada}`} m={m} nivel={nivel} pct={momento ? momento.pct : pctDe(m.numero)} desde={momento?.desde} acunar={momento?.orden} entrada={entrada && !momento} tapada={!actual} mando={mando} onEstado={alEstado} onGolpe={onGolpe} onTecla={alTeclear} />
      )}
      <button type="button" className="un34-flecha es-antes" disabled={indice === 0} onClick={() => onElegir(lista[indice - 1].numero)} aria-label="Unidad anterior · 上一单元">
        <ChevronLeftIcon size={26} strokeWidth={2.6} aria-hidden="true" />
      </button>
      <button type="button" className="un34-flecha es-luego" disabled={indice === lista.length - 1} onClick={() => onElegir(lista[indice + 1].numero)} aria-label="Unidad siguiente · 下一单元">
        <ChevronRightIcon size={26} strokeWidth={2.6} aria-hidden="true" />
      </button>
      {titular}
      <Puertas estado={puertas} />
    </div>
  );
}
