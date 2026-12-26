// Centro de juegos (#/juegos), piezas comunes al teléfono (JuegosApp) y a PC y tableta (JuegosConsola). Es una pantalla de «elige tu personaje»:
// el mundo del juego elegido llena el fondo, su pieza 3D sube al pedestal y alrededor esperan los demás.
import * as React from "react";
import { Link } from "react-router";
import { ClockIcon, Dice5Icon, PlayIcon, SearchIcon, SparklesIcon, UsersIcon, XIcon } from "lucide-react";
import { AireMundo } from "./AireMundo.jsx";
import { PiezaJuego } from "./PiezaJuego.jsx";
import { MUNDOS } from "./mundos.js";
import { sinMovimiento } from "../herramientas/comun.jsx";
import "../../styles/v41-juegos-centro.css";

export const RECIENTES = "recientes";
// Emblema de cada categoría: la pieza de uno de sus juegos
const EMBLEMAS = { todos: "azar", concurso: "kahoot", letras: "sopa", mesa: "uno", aventura: "turbo-kart", [RECIENTES]: "viaje-mono" };
const tintas = (id) => ({ "--luz": MUNDOS[id].luz, "--hondo": MUNDOS[id].hondo });

/** Categoría y búsqueda sobre el catálogo; «Recientes» solo aparece si ya se ha jugado a algo. */
export function useCatalogo({ juegos, categorias, recientes, buscarEn }) {
  const [categoria, setCategoria] = React.useState("todos");
  const [consulta, setConsulta] = React.useState("");
  const filtrar = (cat, q) => (cat === RECIENTES ? recientes : juegos.filter((j) => cat === "todos" || j.category === cat)).filter((j) => buscarEn(j, q));
  const opciones = [...categorias, ...(recientes.length ? [{ key: RECIENTES, es: "Recientes", zh: "最近" }] : [])].map((c) => ({ ...c, n: filtrar(c.key, "").length }));
  return { categoria, setCategoria, consulta, setConsulta, filtrar, opciones, lista: filtrar(categoria, consulta) };
}

/** El mundo del juego elegido, a toda pantalla. El nuevo se abre en círculo desde su cartel (--ox, --oy); pasar deprisa no descarga nada. */
export function MundoJuego({ juego, origen }) {
  const [capas, setCapas] = React.useState([{ id: juego.id, n: 0 }]);
  const cuenta = React.useRef(0);
  const nodo = React.useRef(null);
  React.useEffect(() => {
    const t = setTimeout(() => {
      const o = origen?.();
      const r = nodo.current?.getBoundingClientRect();
      if (o && r) {
        nodo.current.style.setProperty("--ox", `${o.x - r.left}px`);
        nodo.current.style.setProperty("--oy", `${o.y - r.top}px`);
      }
      setCapas((c) => (c.at(-1).id === juego.id ? c : [...c.slice(-1), { id: juego.id, n: ++cuenta.current }]));
    }, 180);
    return () => clearTimeout(t);
  }, [juego.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // El paisaje se mueve un poco al revés que el ratón: da distancia
  React.useEffect(() => {
    if (sinMovimiento() || !matchMedia("(hover: hover)").matches) return undefined;
    let marco = 0;
    const mover = (e) => {
      cancelAnimationFrame(marco);
      marco = requestAnimationFrame(() => {
        nodo.current?.style.setProperty("--px", `${((0.5 - e.clientX / innerWidth) * 26).toFixed(1)}px`);
        nodo.current?.style.setProperty("--py", `${((0.5 - e.clientY / innerHeight) * 16).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => {
      cancelAnimationFrame(marco);
      window.removeEventListener("pointermove", mover);
    };
  }, []);

  const lista = (e) => e.currentTarget.closest(".jc41-mundo__capa").classList.add("es-lista");
  return (
    <div ref={nodo} className="jc41-mundo" style={tintas(juego.id)} aria-hidden="true" translate="no">
      <div className="jc41-mundo__lejos">
        {capas.map(({ id, n }) => {
          const m = MUNDOS[id];
          return (
            <picture key={n} className={`jc41-mundo__capa${n ? "" : " es-primera"}`} onAnimationEnd={() => setCapas((c) => (c.length > 1 && c.at(-1).n === n ? c.slice(-1) : c))}>
              <source media="(max-aspect-ratio: 1/1)" srcSet={m.alto} />
              <img src={m.ancho} alt="" style={{ objectPosition: m.en }} decoding="async" draggable={false} onLoad={lista} />
            </picture>
          );
        })}
      </div>
      <AireMundo tipo={MUNDOS[capas.at(-1).id].aire} />
    </div>
  );
}

const Nivel = ({ nivel, niveles }) => (
  <li className="jc41-dato">
    <span className="jc41-llamas" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= nivel ? "is-on" : ""} />)}</span>
    {niveles[nivel].es} <span lang="zh-Hans">{niveles[nivel].zh}</span>
  </li>
);

/** El juego elegido en su pedestal: pieza, nombre, datos y «Jugar». */
export function EscenarioJuego({ juego, motivo, niveles, onJugar, onAzar, tirando, seguir, children }) {
  return (
    <section className="jc41-esc" style={tintas(juego.id)} aria-label="Juego elegido · 已选游戏">
      <div className="jc41-podio">
        <span className="jc41-podio__haz" aria-hidden="true" />
        <img className="jc41-podio__peana" src="./juegos/piezas/peana.webp" alt="" width="640" height="333" draggable={false} />
        <span key={juego.id} className="jc41-podio__onda" aria-hidden="true" />
        <PiezaJuego juego={juego} />
      </div>
      <div className="jc41-ficha" key={juego.id} aria-live="polite">
        {motivo && <p className="jc41-ficha__motivo">{motivo.es} <span lang="zh-Hans">{motivo.zh}</span></p>}
        <h2>{juego.name}</h2>
        <p className="jc41-ficha__zh" lang="zh-Hans">{juego.nameCn}</p>
        <p className="jc41-ficha__desc">{juego.desc} <span lang="zh-Hans">{juego.descCn}</span></p>
        <ul className="jc41-ficha__datos">
          <Nivel nivel={juego.nivel} niveles={niveles} />
          <li className="jc41-dato"><ClockIcon size={16} aria-hidden="true" />{juego.minutos} min</li>
          <li className="jc41-dato es-destreza"><SparklesIcon size={16} aria-hidden="true" />{juego.habilidad.es} <span lang="zh-Hans">{juego.habilidad.zh}</span></li>
          {juego.jugadores !== "1" && <li className="jc41-dato es-grupo"><UsersIcon size={16} aria-hidden="true" />{juego.jugadores} <span className="jc41-oculto">jugadores 人</span></li>}
        </ul>
      </div>
      <div className="jc41-acciones">
        <Link to={juego.path} className="jc41-jugar" onClick={() => onJugar(juego)}>
          <PlayIcon size={26} fill="currentColor" aria-hidden="true" />
          <span>{seguir ? "Seguir" : "Jugar"} <i lang="zh-Hans">{seguir ? "继续" : "开始"}</i></span>
        </Link>
        <button type="button" className={`jc41-dados${tirando ? " is-tirando" : ""}`} onClick={onAzar} aria-label="Partida al azar · 随机一局" title="Partida al azar · 随机一局">
          <Dice5Icon size={28} aria-hidden="true" />
        </button>
      </div>
      {children}
    </section>
  );
}

/** Categorías como medallones; la luz dorada se desliza hasta la elegida. Flechas ← → para cambiar. */
export function Medallones({ opciones, valor, onCambiar }) {
  const ref = React.useRef(null);
  const luz = React.useRef(null);
  React.useLayoutEffect(() => {
    const poner = () => {
      const b = ref.current?.querySelector('[aria-checked="true"]');
      if (b && luz.current) Object.assign(luz.current.style, { transform: `translateX(${b.offsetLeft}px)`, width: `${b.offsetWidth}px` });
    };
    poner();
    const talla = new ResizeObserver(poner);
    talla.observe(ref.current);
    return () => talla.disconnect();
  }, [valor, opciones.length]);
  const alPulsar = (e) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    e.stopPropagation();
    const j = (opciones.findIndex((o) => o.key === valor) + paso + opciones.length) % opciones.length;
    onCambiar(opciones[j].key);
    ref.current?.querySelectorAll("button")[j]?.focus();
  };
  return (
    <div ref={ref} className="jc41-medallones" role="radiogroup" aria-label="Categorías · 类别" onKeyDown={alPulsar}>
      <span ref={luz} className="jc41-medallones__luz" aria-hidden="true" />
      {opciones.map((o) => (
        <button key={o.key} type="button" role="radio" aria-checked={valor === o.key} aria-label={`${o.es} · ${o.zh}, ${o.n}`} tabIndex={valor === o.key ? 0 : -1} onClick={(e) => { onCambiar(o.key); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: sinMovimiento() ? "auto" : "smooth" }); }}>
          <img src={`./juegos/piezas/${EMBLEMAS[o.key]}-s.webp`} alt="" width="300" height="300" draggable={false} />
          <b>{o.es}</b>
          <small lang="zh-Hans">{o.zh}</small>
        </button>
      ))}
    </div>
  );
}

export function BuscarJuego({ valor, onCambiar, ...resto }) {
  return (
    <label className="jc41-buscar">
      <SearchIcon size={22} aria-hidden="true" />
      <input value={valor} onChange={(e) => onCambiar(e.target.value)} placeholder="Buscar 搜索" aria-label="Buscar juego · 搜索游戏" enterKeyHint="search" autoComplete="off" {...resto} />
      {valor && (
        <button type="button" onClick={() => onCambiar("")} aria-label="Borrar · 清除">
          <XIcon size={20} aria-hidden="true" />
        </button>
      )}
    </label>
  );
}

const Interior = ({ id, nombre, zh, primeras }) => (
  <>
    <span className="jc41-carta__fondo">
      <img src={`./juegos/piezas/mundo-${id}.webp`} alt="" loading={primeras ? "eager" : "lazy"} decoding="async" draggable={false} />
      <i className="jc41-carta__rayos" />
    </span>
    <span className="jc41-carta__marco" />
    <img className="jc41-carta__pieza" src={`./juegos/piezas/${id}-s.webp`} alt="" width="300" height="300" loading={primeras ? "eager" : "lazy"} decoding="async" draggable={false} />
    <span className="jc41-carta__pie">
      <b>{nombre}</b>
      <small lang="zh-Hans">{zh}</small>
    </span>
  </>
);

/** Cartel de un juego: marco de oro en relieve, su mundo al fondo y la pieza, que se sale del marco. */
export const Carta = ({ juego, elegido, salto, i, ...resto }) => (
  <Link to={juego.path} data-juego={juego.id} className={`jc41-carta${elegido ? " is-on" : ""}${salto ? " is-salto" : ""}`} style={{ ...tintas(juego.id), "--i": i }} aria-label={`${juego.name} · ${juego.nameCn}`} {...resto}>
    <Interior id={juego.id} nombre={juego.name} zh={juego.nameCn} primeras={i < 6} />
  </Link>
);

export const CartaAzar = ({ onAzar, tirando, i }) => (
  <button type="button" className={`jc41-carta es-azar${tirando ? " is-tirando" : ""}`} style={{ "--luz": "#ffcf5a", "--hondo": "#3a0a12", "--i": i }} onClick={onAzar}>
    <Interior id="azar" nombre="Que elijan los dados" zh="随机一局" />
  </button>
);

/** Los carteles se inclinan hacia el ratón: escribe --rx, --ry en el que está debajo. */
export function useInclinaCartas(ref) {
  React.useEffect(() => {
    const caja = ref.current;
    if (!caja || sinMovimiento() || !matchMedia("(hover: hover)").matches) return undefined;
    let marco = 0, ultima = null;
    const soltar = () => {
      ultima?.style.removeProperty("--gx");
      ultima?.style.removeProperty("--gy");
      ultima = null;
    };
    const mover = (e) => {
      const carta = e.target.closest?.(".jc41-carta");
      if (carta !== ultima) soltar();
      if (!carta) return;
      ultima = carta;
      cancelAnimationFrame(marco);
      marco = requestAnimationFrame(() => {
        if (carta !== ultima) return;
        const r = carta.getBoundingClientRect();
        carta.style.setProperty("--gx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2));
        carta.style.setProperty("--gy", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2));
      });
    };
    caja.addEventListener("pointermove", mover, { passive: true });
    caja.addEventListener("pointerleave", soltar);
    return () => {
      cancelAnimationFrame(marco);
      caja.removeEventListener("pointermove", mover);
      caja.removeEventListener("pointerleave", soltar);
    };
  });
}

/** Mientras ruedan los dados, la luz salta de cartel en cartel. */
export function useSaltos(tirando, lista) {
  const [salto, setSalto] = React.useState(null);
  React.useEffect(() => {
    if (!tirando || sinMovimiento()) return setSalto(null);
    const t = setInterval(() => setSalto(lista[Math.floor(Math.random() * lista.length)]?.id), 80);
    return () => clearInterval(t);
  }, [tirando]); // eslint-disable-line react-hooks/exhaustive-deps
  return salto;
}

export const SinJuegos = ({ consulta, onTodos }) => (
  <div className="jc41-sinjuegos" role="status">
    <p>No hay juegos con «{consulta}» <span lang="zh-Hans">没有找到相关游戏</span></p>
    <button type="button" onClick={onTodos}>Ver todos <span lang="zh-Hans">查看全部</span></button>
  </div>
);
