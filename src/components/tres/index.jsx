// v30 · Objetos 3D de la app. Este fichero NO importa three: solo decide si se puede pintar en 3D, pone el nodo
// accesible y carga el objeto (trozo aparte) cuando entra en pantalla. API y ejemplos encima de cada componente.
import * as React from "react";
import "../../styles/v30-tres.css";

let hayWebGL;
/** ¿Hay WebGL 2? Se comprueba una vez y se suelta el contexto de prueba. */
export function puede3d() {
  if (hayWebGL === undefined) {
    try {
      const g = document.createElement("canvas").getContext("webgl2");
      hayWebGL = !!g;
      g?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      hayWebGL = false;
    }
  }
  return hayWebGL;
}

const consulta = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function useQuieto() {
  return React.useSyncExternalStore(
    (f) => { const q = consulta(); q.addEventListener("change", f); return () => q.removeEventListener("change", f); },
    () => consulta().matches,
    () => true
  );
}

// Si el trozo no se descarga (sin red) o la escena falla, se queda la alternativa
class Red extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() { return { roto: true }; }
  componentDidCatch() { this.props.alFallar(); }
  render() { return this.state.roto ? null : this.props.children; }
}

/** Pieza base: nodo accesible + carga diferida + alternativa. Para objetos nuevos: <Objeto Pieza={React.lazy(…)} clase="x" valores={…} alternativa={…} etiqueta="…" /> */
export function Objeto({ Pieza, clase, className = "", style, alternativa, etiqueta, valores, onPulsar, onPasar, id }) {
  const raiz = React.useRef(null);
  const mando = React.useRef(null);
  const quieto = useQuieto();
  const [cerca, setCerca] = React.useState(false);
  const [estado, setEstado] = React.useState("espera"); // espera → listo | fallo

  React.useEffect(() => {
    if (!puede3d()) { setEstado("fallo"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCerca(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(raiz.current);
    return () => io.disconnect();
  }, []);

  const alFallar = React.useCallback(() => setEstado("fallo"), []);
  const alListo = React.useCallback(() => setEstado("listo"), []);
  // La alternativa se queda debajo hasta que el lienzo ha terminado de aparecer: sin hueco vacío entre una y otro
  const [relevo, setRelevo] = React.useState(false);
  React.useEffect(() => {
    if (estado !== "listo") { setRelevo(false); return undefined; }
    const lienzo = raiz.current.querySelector(".tres-lienzo");
    const fin = () => setRelevo(true);
    if (quieto || !lienzo) { fin(); return undefined; }
    lienzo.addEventListener("transitionend", fin, { once: true });
    const tope = setTimeout(fin, 3000);
    return () => { lienzo.removeEventListener("transitionend", fin); clearTimeout(tope); };
  }, [estado, quieto]);
  return (
    <button
      type="button"
      ref={raiz}
      id={id}
      className={`tres tres-${clase} ${estado} ${className}`}
      style={style}
      aria-label={etiqueta}
      onClick={(e) => { mando.current?.pulsar(); onPulsar?.(e); }}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d && onPasar) { e.preventDefault(); onPasar(d); return; }
        if (mando.current?.tecla(e.key)) e.preventDefault();
      }}
    >
      {alternativa && !relevo && <span className="tres-alternativa" aria-hidden="true">{alternativa}</span>}
      {cerca && estado !== "fallo" && (
        <Red alFallar={alFallar}>
          <React.Suspense fallback={null}>
            <Pieza valores={valores} raiz={raiz} mando={mando} quieto={quieto} alPasar={onPasar} alListo={alListo} alFallar={alFallar} />
          </React.Suspense>
        </Red>
      )}
    </button>
  );
}

const PiezaMedallon = React.lazy(() => import("./ObjetoMedallon.jsx"));

/**
 * Medallón de la unidad. Se inclina con el puntero, gira al arrastrar o con ← →, y al pulsarlo enseña el reverso.
 * <MedallonUnidad unidad={23} nivel="A2" icono="🍜" progreso={40} alternativa={<img …/>} style={{ width: 240 }} />
 * - unidad 1–99 · nivel A1|A2|B1|B2 (color del esmalte) · icono: emoji de la unidad (va en el reverso)
 * - motivo "numero" (hanzi delante, por defecto) | "icono" (emoji delante)
 * - progreso 0–100: anillo de oro; al pasar a 100 gira y destella · entrada={false}: sin giro de presentación
 */
export function MedallonUnidad({ unidad, nivel = "A1", icono, motivo = "numero", progreso = 0, entrada = true, etiqueta, onClick, ...resto }) {
  const pct = Math.round(Math.max(0, Math.min(100, progreso || 0)));
  const valores = { unidad, nivel, icono, motivo, progreso: pct, entrada };
  return (
    <Objeto key={`${unidad}|${nivel}|${icono}|${motivo}`} Pieza={PiezaMedallon} clase="medallon" valores={valores} onPulsar={onClick}
      etiqueta={etiqueta || `Medallón de la unidad ${unidad}, nivel ${nivel}: ${pct} % completado. Dale la vuelta · 第${unidad}单元奖章，已完成 ${pct}%，点击翻面`} {...resto} />
  );
}

const PiezaSello = React.lazy(() => import("./ObjetoSello.jsx"));

/**
 * Sello de jade con la probabilidad de aprobar tallada; al pulsarlo estampa 合格 (≥ umbral) o 加油 en el papel.
 * <SelloApto probabilidad={72} alternativa={<b>72 %</b>} onClick={…} style={{ width: 320 }} />
 * - probabilidad 0–100, o null/undefined si aún no hay datos (talla «?» y estampa 加油, nunca «apto»)
 * - umbral: desde qué % estampa 合格 (60) · estampado: el papel ya sale sellado
 */
export function SelloApto({ probabilidad, umbral = 60, estampado = false, etiqueta, onClick, ...resto }) {
  const hay = typeof probabilidad === "number" && isFinite(probabilidad);
  const n = hay ? Math.round(Math.max(0, Math.min(100, probabilidad))) : null;
  return (
    <Objeto Pieza={PiezaSello} clase="sello" valores={{ probabilidad: n, umbral, estampado }} onPulsar={onClick}
      etiqueta={etiqueta || (hay ? `Probabilidad de aprobar: ${n} %. Estampar el sello · 通过概率 ${n}%，点击盖章` : "Aún no hay datos para calcular tu probabilidad de aprobar. Estampar el sello · 暂无数据，点击盖章")} {...resto} />
  );
}

const PiezaLibro = React.lazy(() => import("./ObjetoLibro.jsx"));

/**
 * Diccionario encuadernado a la china. Cerrado sin palabra; al recibir una se abre, y al cambiarla pasa hojas
 * (hacia delante o hacia atrás según el alfabeto; varias de golpe si cambia la inicial o el tomo).
 * <LibroDiccionario palabra={{ es: "la casa", zh: "房子", tipo: "sustantivo f. · 名词", ejemplo: "…", ejemploZh: "…" }}
 *   tomo={{ zh: "西汉词典", color: "#16305e" }} onPasar={(d) => ir(i + d)} alternativa={…} style={{ width: 520 }} />
 * - abierto: fuerza abierto/cerrado (si se omite, abierto cuando hay palabra) · onPasar(1|-1): ← →, o arrastrar a los lados
 * - sin `onClick` ni `abierto`, pulsarlo lo abre y lo cierra
 * El texto va pintado en un canvas: pon siempre la misma palabra en HTML al lado (selección, traducción del DOM, lectores).
 */
export function LibroDiccionario({ palabra, tomo, abierto, entrada = true, etiqueta, onClick, onPasar, ...resto }) {
  const p = palabra?.es ? { es: palabra.es, zh: palabra.zh, tipo: palabra.tipo, ejemplo: palabra.ejemplo, ejemploZh: palabra.ejemploZh } : null;
  const valores = { palabra: p, tomo: tomo || {}, abierto, entrada, libre: !onClick && abierto === undefined };
  return (
    <Objeto Pieza={PiezaLibro} clase="libro" valores={valores} onPulsar={onClick} onPasar={onPasar}
      etiqueta={etiqueta || (p ? `Diccionario abierto por «${p.es}» · 词典：${p.zh || p.es}` : "Diccionario cerrado · 词典（合上）")} {...resto} />
  );
}
