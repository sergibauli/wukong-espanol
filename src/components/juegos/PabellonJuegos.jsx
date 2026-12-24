// v34 · Piezas del Pabellón de juegos (#/juegos), comunes al teléfono (JuegosApp) y a PC y tableta (JuegosConsola):
// el escenario con el juego elegido tras la puerta de la luna y el mueble de laca (多宝格) con todo el catálogo.
import * as React from "react";
import { Link } from "react-router";
import { Dice5Icon, PlayIcon, SearchIcon, XIcon } from "lucide-react";
import { ESCENAS } from "../dele/EscenasNivel.jsx";
import { ParticulasNivel } from "../ui/ParticulasNivel.jsx";
import { ObjetoJuego } from "./tres/index.jsx";
import "../../styles/v34-juegos-palabras-pabellon.css";

// Juegos con objeto 3D propio; los demás enseñan su portada en la puerta y su ficha lacada delante
const OBJETO = { ruleta: "ruleta", ahorcado: "ahorcado", memory: "memory", sopa: "sopa", scramble: "scramble", kahoot: "kahoot", teatro: "teatro", "mapa-mental": "mapa", uno: "uno", "pinball-dragon": "pinball" };
const MUNDO = { concurso: "A2", letras: "B1", mesa: "A1", aventura: "B2" };
const PortadaViva = React.lazy(() => import("../../pages/juegos/PortadasJuegos.jsx").then((m) => ({ default: m.Portada })));
// La portada es una imagen (scripts/build-portadas-juegos.cjs); la del juego elegido se anima en SVG encima. Con las 17 en SVG la página
// sumaba 3400 nodos más y cada cambio de juego costaba 40 ms de estilos.
const Cubierta = React.memo(({ id, viva }) => (
  <>
    <img className="jp34-cubierta" src={`./juegos/portadas/${id}.webp`} alt="" width="320" height="180" loading="lazy" decoding="async" draggable={false} />
    {viva && (
      <React.Suspense fallback={null}>
        <PortadaViva id={id} />
      </React.Suspense>
    )}
  </>
));
const TALLA = { uno: "UNO" }; // texto de la ficha cuando el sello del catálogo se repite en otro juego
export const RECIENTES = "recientes";

/** Categoría y búsqueda sobre el catálogo; «Recientes» solo aparece si ya se ha jugado a algo. */
export function useCatalogo({ juegos, categorias, recientes, buscarEn }) {
  const [categoria, setCategoria] = React.useState("todos");
  const [consulta, setConsulta] = React.useState("");
  const filtrar = (cat, q) => (cat === RECIENTES ? recientes : juegos.filter((j) => cat === "todos" || j.category === cat)).filter((j) => buscarEn(j, q));
  const opciones = [...categorias, ...(recientes.length ? [{ key: RECIENTES, es: "Recientes", zh: "最近" }] : [])].map((c) => ({ ...c, n: filtrar(c.key, "").length }));
  return { categoria, setCategoria, consulta, setConsulta, filtrar, opciones, lista: filtrar(categoria, consulta) };
}

const Clavos = () => Array.from({ length: 15 }, (_, i) => <circle key={i} cx={(i % 3) * 15 + 12} cy={Math.floor(i / 3) * 17 + 16} r="2.7" />);

/**
 * La puerta de la luna: dos hojas de laca con el carácter del juego partido por la mitad. Se cierran al cambiar de juego y se
 * abren cuando el objeto 3D está listo (así tapan la carga). El objeto se monta al asentarse la elección: pasar deprisa no carga nada.
 */
function PuertaJuego({ juego }) {
  const [asentado, setAsentado] = React.useState(juego);
  React.useEffect(() => {
    const t = setTimeout(() => setAsentado(juego), 420);
    return () => clearTimeout(t);
  }, [juego]);
  const propio = OBJETO[asentado.id];
  const nivel = MUNDO[asentado.category];
  const Escena = ESCENAS[nivel];
  const texto = TALLA[juego.id] || juego.sello;
  const id = React.useId().replace(/\W/g, "");
  return (
    <div className={`jp34-puerta${propio ? " es-propio" : " es-ficha"}`}>
      <div className="jp34-puerta__aro" aria-hidden="true">
        <div className="jp34-puerta__vista">
          {propio && <Escena />}
          {propio && <ParticulasNivel nivel={nivel} />}
          <span className="jp34-puerta__portada"><Cubierta id={asentado.id} viva={!propio} /></span>
        </div>
        {[0, 1].map((lado) => (
          <svg key={lado} className={`jp34-hoja-puerta ${lado ? "es-der" : "es-izq"}`} viewBox={lado ? "50 0 50 100" : "0 0 50 100"}>
            <defs>
              <linearGradient id={`${id}l${lado}`} x1="0" x2="1"><stop offset="0" stopColor={lado ? "#8f0c21" : "#b3142e"} /><stop offset=".5" stopColor="#c8203a" /><stop offset="1" stopColor={lado ? "#7a0a1c" : "#8f0c21"} /></linearGradient>
              <radialGradient id={`${id}b${lado}`} cx={lado ? 0.72 : 0.24} cy=".16" r=".62"><stop offset="0" stopColor="#ffb3a0" stopOpacity=".5" /><stop offset=".45" stopColor="#ff8a7a" stopOpacity=".12" /><stop offset="1" stopColor="#1a0006" stopOpacity=".42" /></radialGradient>
              <linearGradient id={`${id}o${lado}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffeeb4" /><stop offset=".5" stopColor="#e9b53f" /><stop offset="1" stopColor="#96660f" /></linearGradient>
            </defs>
            <circle cx="50" cy="50" r="50" fill={`url(#${id}l${lado})`} />
            <circle cx="50" cy="50" r="50" fill={`url(#${id}b${lado})`} />
            <circle cx="50" cy="50" r="47.2" fill="none" stroke={`url(#${id}o${lado})`} strokeWidth=".8" />
            <g fill={`url(#${id}o${lado})`} stroke="#4a0410" strokeWidth=".6" strokeOpacity=".6" transform={lado ? "translate(100 0) scale(-1 1)" : undefined}><Clavos /></g>
            <circle cx="50" cy="50" r="25" fill="#6d0a18" stroke={`url(#${id}o${lado})`} strokeWidth="2.2" />
            <circle cx="50" cy="50" r="22" fill="none" stroke="#e9b53f" strokeWidth=".5" />
            <text x="50" y="50" dy=".36em" textAnchor="middle" fontSize={texto.length > 1 ? 14 : 30} fontWeight="700" fill={`url(#${id}o${lado})`} className="jp34-kai">{texto}</text>
            <path d="M50 0V100" stroke="#3a0410" strokeWidth="1.2" />
          </svg>
        ))}
        <span className="jp34-puerta__luz" />
      </div>
      <div className="jp34-puerta__objeto">
        {asentado === juego && (
          <ObjetoJuego juego={propio || "sello"} valores={{ modo: "demo", texto }} etiqueta={`${juego.name}: tócalo para verlo moverse · ${juego.nameCn}：点击看看`} />
        )}
      </div>
    </div>
  );
}

/** El juego elegido, a lo grande: puerta, nombre, datos y «Jugar». */
export function EscenarioJuego({ juego, motivo, niveles, onJugar, onAzar, tirando, seguir, children }) {
  const nivel = niveles[juego.nivel];
  return (
    <section className={`jp34-esc es-${juego.tono}`} aria-label="Juego elegido · 已选游戏">
      <PuertaJuego juego={juego} />
      <div className="jp34-esc__datos">
        <div className="jp34-esc__texto" key={juego.id} aria-live="polite">
          <p className="jp34-esc__motivo">{motivo && <>{motivo.es} <span lang="zh-Hans">{motivo.zh}</span></>}</p>
          <h2 className="jp34-h1">{juego.name}</h2>
          <p className="jp34-esc__zh" lang="zh-Hans">{juego.nameCn}</p>
          <p className="jp34-esc__desc">{juego.desc} <span lang="zh-Hans">{juego.descCn}</span></p>
          <ul className="jp34-esc__meta">
            <li>{juego.habilidad.es} <span lang="zh-Hans">{juego.habilidad.zh}</span></li>
            <li>{nivel.es} <span lang="zh-Hans">{nivel.zh}</span></li>
            <li>{juego.minutos} min</li>
            {juego.jugadores !== "1" && <li>{juego.jugadores} jugadores <span lang="zh-Hans">人</span></li>}
          </ul>
        </div>
        <div className="jp34-esc__acciones">
          <Link to={juego.path} className="jp34-esc__jugar" onClick={() => onJugar(juego)}>
            <PlayIcon size={24} fill="currentColor" aria-hidden="true" />
            <span>{seguir ? "Seguir" : "Jugar"} <i lang="zh-Hans">{seguir ? "继续" : "开始"}</i></span>
          </Link>
          <button type="button" className={`jp34-esc__azar${tirando ? " is-tirando" : ""}`} onClick={onAzar} aria-label="Partida al azar · 随机一局" title="Partida al azar · 随机一局">
            <Dice5Icon size={28} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Categorías como tablillas; flechas ← → para cambiar. */
export function Tablillas({ opciones, valor, onCambiar }) {
  const ref = React.useRef(null);
  const alPulsar = (e) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    e.stopPropagation();
    const j = (opciones.findIndex((o) => o.key === valor) + paso + opciones.length) % opciones.length;
    onCambiar(opciones[j].key);
    ref.current?.children[j]?.focus();
  };
  return (
    <div ref={ref} className="jp34-tablillas" role="radiogroup" aria-label="Categorías · 类别" onKeyDown={alPulsar}>
      {opciones.map((o) => (
        <button key={o.key} type="button" role="radio" aria-checked={valor === o.key} tabIndex={valor === o.key ? 0 : -1} onClick={() => onCambiar(o.key)}>
          <b>{o.es}</b>
          <small><span lang="zh-Hans">{o.zh}</span> {o.n}</small>
        </button>
      ))}
    </div>
  );
}

export function BuscarJuego({ valor, onCambiar, ...resto }) {
  return (
    <label className="jp34-buscar">
      <SearchIcon size={20} aria-hidden="true" />
      <input value={valor} onChange={(e) => onCambiar(e.target.value)} placeholder="Buscar 搜索" aria-label="Buscar juego · 搜索游戏" enterKeyHint="search" autoComplete="off" {...resto} />
      {valor && (
        <button type="button" onClick={() => onCambiar("")} aria-label="Borrar · 清除">
          <XIcon size={20} aria-hidden="true" />
        </button>
      )}
    </label>
  );
}

/** Un hueco del mueble: la portada en su hornacina y el nombre en el canto de la balda. */
export const Hueco = ({ juego, elegido, ...resto }) => (
  <Link to={juego.path} data-juego={juego.id} className={`jp34-hueco${elegido ? " is-on" : ""}`} aria-label={`${juego.name} · ${juego.nameCn}`} {...resto}>
    <span className="jp34-hueco__nicho">
      <Cubierta id={juego.id} viva={elegido} />
    </span>
    <span className="jp34-hueco__balda">
      <b>{juego.name}</b>
      <small lang="zh-Hans">{juego.nameCn}</small>
    </span>
  </Link>
);

const PUNTOS = { 5: [1, 3, 5, 7, 9], 3: [1, 5, 9] };
const Dado = ({ n, className = "" }) => (
  <span className={`jp34-dado ${className}`} aria-hidden="true">
    {PUNTOS[n].map((c) => <i key={c} style={{ gridArea: `${Math.ceil(c / 3)} / ${((c - 1) % 3) + 1}` }} />)}
  </span>
);
export const HuecoAzar = ({ onAzar, tirando }) => (
  <button type="button" className={`jp34-hueco es-azar${tirando ? " is-tirando" : ""}`} onClick={onAzar}>
    <span className="jp34-hueco__nicho">
      <Dado n={5} />
      <Dado n={3} className="es-b" />
    </span>
    <span className="jp34-hueco__balda">
      <b>Que elijan los dados</b>
      <small lang="zh-Hans">随机一局</small>
    </span>
  </button>
);

export const SinJuegos = ({ consulta, onTodos }) => (
  <div className="jp34-sinjuegos" role="status">
    <p>No hay juegos con «{consulta}» <span lang="zh-Hans">没有找到相关游戏</span></p>
    <button type="button" onClick={onTodos}>Ver todos <span lang="zh-Hans">查看全部</span></button>
  </div>
);
