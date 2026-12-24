// v34 · Piezas del Pabellón de juegos (#/juegos), comunes al teléfono (JuegosApp) y a PC y tableta (JuegosConsola):
// el cartel grande con el juego elegido dentro de su paisaje y la cartelera con todo el catálogo.
import * as React from "react";
import { Link } from "react-router";
import { Dice5Icon, PlayIcon, SearchIcon, XIcon } from "lucide-react";
import { ObjetoJuego } from "./tres/index.jsx";
import "../../styles/v34-juegos-palabras-pabellon.css";

const OBJETO = { "mapa-mental": "mapa", "pinball-dragon": "pinball" }; // los demás se llaman igual que su juego
// Imágenes de cada juego: su objeto 3D sin fondo (scripts/build-portadas-juegos.cjs) y su paisaje (scripts/build-escenarios-juegos.cjs)
const Cubierta = React.memo(({ id }) => <img className="jp34-cubierta" src={`./juegos/portadas/${id}.webp`} alt="" width="400" height="400" loading="lazy" decoding="async" draggable={false} />);
const Paisaje = React.memo(({ id, grande }) => <img className="jp34-paisaje" src={`./juegos/escenarios/${id}${grande ? "" : "-s"}.webp`} alt="" width={grande ? 1280 : 480} height={grande ? 720 : 300} loading={grande ? "eager" : "lazy"} decoding="async" draggable={false} />);
export const RECIENTES = "recientes";

/** Categoría y búsqueda sobre el catálogo; «Recientes» solo aparece si ya se ha jugado a algo. */
export function useCatalogo({ juegos, categorias, recientes, buscarEn }) {
  const [categoria, setCategoria] = React.useState("todos");
  const [consulta, setConsulta] = React.useState("");
  const filtrar = (cat, q) => (cat === RECIENTES ? recientes : juegos.filter((j) => cat === "todos" || j.category === cat)).filter((j) => buscarEn(j, q));
  const opciones = [...categorias, ...(recientes.length ? [{ key: RECIENTES, es: "Recientes", zh: "最近" }] : [])].map((c) => ({ ...c, n: filtrar(c.key, "").length }));
  return { categoria, setCategoria, consulta, setConsulta, filtrar, opciones, lista: filtrar(categoria, consulta) };
}

/** Objeto 3D del juego elegido. Mientras se construye (y sin WebGL) se ve su foto; se monta al asentarse la elección: pasar deprisa no carga nada. */
function Vitrina({ juego }) {
  const [asentado, setAsentado] = React.useState(juego);
  React.useEffect(() => {
    const t = setTimeout(() => setAsentado(juego), 420);
    return () => clearTimeout(t);
  }, [juego]);
  return (
    <div className="jp34-vitrina">
      <Cubierta key={juego.id} id={juego.id} />
      {asentado === juego && <ObjetoJuego juego={OBJETO[juego.id] || juego.id} etiqueta={`${juego.name}: tócalo para verlo moverse · ${juego.nameCn}：点击看看`} />}
    </div>
  );
}

/** El juego elegido, a lo grande: paisaje, objeto, nombre, datos y «Jugar». */
export function EscenarioJuego({ juego, motivo, niveles, onJugar, onAzar, tirando, seguir, children }) {
  const nivel = niveles[juego.nivel];
  return (
    <section className={`jp34-esc es-${juego.tono}`} aria-label="Juego elegido · 已选游戏">
      <Paisaje key={juego.id} id={juego.id} grande />
      <Vitrina juego={juego} />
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

/** Cartel del catálogo: paisaje, objeto y título. */
export const Hueco = ({ juego, elegido, ...resto }) => (
  <Link to={juego.path} data-juego={juego.id} className={`jp34-hueco es-${juego.tono}${elegido ? " is-on" : ""}`} aria-label={`${juego.name} · ${juego.nameCn}`} {...resto}>
    <Paisaje id={juego.id} />
    <Cubierta id={juego.id} />
    <span className="jp34-hueco__pie">
      <b>{juego.name}</b>
      <small lang="zh-Hans">{juego.nameCn}</small>
    </span>
  </Link>
);

export const HuecoAzar = ({ onAzar, tirando }) => (
  <button type="button" className={`jp34-hueco es-azar${tirando ? " is-tirando" : ""}`} onClick={onAzar}>
    <Paisaje id="azar" />
    <Cubierta id="azar" />
    <span className="jp34-hueco__pie">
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
