import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, PlayIcon, CheckIcon, LockIcon, MapPinIcon } from "lucide-react";
import { ESCENAS } from "../dele/EscenasNivel.jsx";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { Aro } from "../camino/util.jsx";
import { MedallonUnidad } from "../tres/index.jsx";
import { MUNDOS } from "./CabeceraUnidad.jsx";
import "../../styles/dele-niveles.css";

// v30 · La unidad en tableta y ordenador: portada baja (≤ 300 px) y, siempre a mano, la navegación de la clase
// (clases de la unidad, progreso y secciones) en una columna fija; en tableta vertical, en una franja fija.

export function PortadaUnidad({ meta, parada, clase, info, totalClases, progreso, cta, refPortada }) {
  const Escena = ESCENAS[meta.nivel] || ESCENAS.A1;
  const mundo = MUNDOS[meta.nivel] || MUNDOS.A1;
  const [titulo, sub] = meta.titulo.split(" - ");
  const [tituloZh, subZh] = meta.tituloChino.split(" - ");
  const escena = React.useMemo(() => <Escena />, [Escena]);
  // Profundidad: la escena se desplaza un poco en sentido contrario al puntero (el medallón ya se inclina solo)
  const mover = (e) => {
    if (e.pointerType !== "mouse" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const soltar = (e) => ["--px", "--py"].forEach((v) => e.currentTarget.style.removeProperty(v));
  // Fuera de pantalla, sus animaciones se paran
  React.useEffect(() => {
    const el = refPortada.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const ojo = new IntersectionObserver(([e]) => el.classList.toggle("fuera", !e.isIntersecting));
    ojo.observe(el);
    return () => ojo.disconnect();
  }, [refPortada]);
  return (
    <header ref={refPortada} className="un30-portada gm-no-adapt" data-nivel={meta.nivel} onPointerMove={mover} onPointerLeave={soltar}>
      <div className="un30-escena" aria-hidden="true">
        <div>{escena}</div>
      </div>
      <div className="un30-titulo">
        <Link to="/modulos" className="un30-volver">
          <ArrowLeftIcon size={18} aria-hidden="true" /> Unidades {meta.nivel} <span lang="zh">单元</span>
        </Link>
        <h1>{titulo}</h1>
        <p className="un30-zh" lang="zh">
          {tituloZh}
          {subZh && ` · ${subZh}`}
        </p>
        <p className="un30-lugar">
          Unidad {meta.numero}
          {sub && `: ${sub.toLowerCase()}`}
          {parada && (
            <span title={`${mundo.es} · ${mundo.zh}`}>
              <MapPinIcon size={15} aria-hidden="true" /> {parada.ciudad}, {parada.lugar} <i lang="zh">{parada.lugarZh}</i>
            </span>
          )}
        </p>
        <div className="un30-accion">
          <button type="button" className="un30-oro" disabled={!cta.accion} onClick={cta.accion || undefined}>
            <PlayIcon size={19} fill="currentColor" aria-hidden="true" />
            <span>
              {cta.texto}
              {cta.zh && <small lang="zh">{cta.zh}</small>}
            </span>
          </button>
          <span>
            {totalClases > 1 ? (
              <>
                Clase {clase}: {info?.titulo} <i lang="zh">{info?.tituloChino}</i>
              </>
            ) : (
              <>Clase única · 本单元一课</>
            )}
          </span>
        </div>
      </div>
      <div className="un30-objeto">
        {/* El objeto de la pantalla. Sin WebGL (o mientras carga) se ve la medalla dibujada */}
        <div className="un-objeto3d">
          <MedallonUnidad
            unidad={meta.numero}
            nivel={meta.nivel}
            icono={meta.icono}
            progreso={progreso.pct}
            alternativa={
              <Aro pct={progreso.pct} lado={196} grosor={9}>
                <span className="un30-moneda">
                  <Emoji3D emoji={meta.icono} size={86} />
                </span>
              </Aro>
            }
          />
        </div>
        <p>
          {progreso.completadas} de {progreso.total} clases · <span lang="zh">{progreso.pct}%</span>
        </p>
      </div>
    </header>
  );
}

// Clases de la unidad + examen, como selector compacto
function SelectorClases({ progreso, clase, onElegir, onExamen, enExamen }) {
  const abierto = progreso.completadas >= progreso.total;
  return (
    <div className="un30-clases" role="group" aria-label="Clases de la unidad · 单元课程">
      {progreso.clases.map((c) => (
        <button key={c.n} type="button" aria-pressed={c.n === clase} className={`${c.n === clase ? "on" : ""} ${c.completada ? "hecha" : ""}`} onClick={() => c.n !== clase && onElegir(c.n)} title={`${c.titulo || `Clase ${c.n}`} · ${c.tituloChino || `第${c.n}课`}`} aria-label={`Clase ${c.n}: ${c.titulo || ""}${c.completada ? ", hecha" : ""} · 第${c.n}课`}>
          {c.completada ? <CheckIcon size={16} strokeWidth={3.6} aria-hidden="true" /> : null}
          <span>
            Clase {c.n} <small lang="zh">第{c.n}课</small>
          </span>
        </button>
      ))}
      <button type="button" className={`final ${enExamen ? "on" : ""}`} onClick={onExamen} title={abierto ? "Examen de la unidad · 单元考试" : "Mejor después de las clases · 建议先完成课程"} aria-label="Examen de la unidad · 单元考试">
        {abierto ? null : <LockIcon size={14} strokeWidth={2.8} aria-hidden="true" />}
        <span>
          Final <small lang="zh">考试</small>
        </span>
      </button>
    </div>
  );
}

export function NavegacionClase({ progreso, estado, clase, info, pestanas, pestana, onPestana, onElegir, onExamen, enExamenUnidad, cta, portadaVista, cuenta, children }) {
  const lista = React.useRef(null);
  // Pestañas con flechas: arriba/abajo en la columna, izquierda/derecha en la franja
  const alTeclear = (e) => {
    const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const i = pestanas.findIndex((p) => p.id === pestana);
    const j = paso ? (i + paso + pestanas.length) % pestanas.length : e.key === "Home" ? 0 : e.key === "End" ? pestanas.length - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    onPestana(pestanas[j].id);
    lista.current.querySelectorAll('[role="tab"]')[j]?.focus({ preventScroll: true });
  };
  return (
    <aside className="un30-lado gm-no-adapt" id="u-pestanas" aria-label="Navegación de la clase · 课程导航">
      {progreso.total > 1 && <SelectorClases progreso={progreso} clase={clase} onElegir={onElegir} onExamen={onExamen} enExamen={enExamenUnidad} />}
      <div className="un30-progreso">
        <p>
          <b>{info?.titulo || "Tu clase"}</b>
          <span>
            {estado.completada ? "Hecha · 已完成" : `${estado.hechas} de 5 lecciones · 课`}
          </span>
        </p>
        <span className="cam-pasos" role="img" aria-label={`${estado.hechas} de 5 lecciones hechas`}>
          {estado.lecciones.map((h, i) => (
            <i key={i} className={h || estado.completada ? "ok" : i === estado.hechas ? "ahora" : ""} />
          ))}
        </span>
      </div>
      <div ref={lista} className="un30-pestanas" role="tablist" aria-label="Secciones de la clase · 课程板块" onKeyDown={alTeclear}>
        {pestanas.map((x) => (
          <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={pestana === x.id} aria-controls="u-panel" tabIndex={pestana === x.id ? 0 : -1} className={pestana === x.id ? "on" : ""} onClick={() => onPestana(x.id)}>
            <i translate="no" aria-hidden="true">{x.sello}</i>
            <span>
              {x.es} <small lang="zh">{x.zh}</small>
            </span>
            {cuenta[x.id] != null && <em>{cuenta[x.id]}</em>}
          </button>
        ))}
      </div>
      <button type="button" className={`cam-btn un30-seguir ${portadaVista ? "callado" : ""}`} disabled={!cta.accion} onClick={cta.accion || undefined}>
        <PlayIcon size={17} fill="currentColor" aria-hidden="true" /> <span>
          {cta.texto}
          {cta.zh && <small lang="zh">{cta.zh}</small>}
        </span>
      </button>
      {children}
    </aside>
  );
}

export function ObjetivoClase({ info }) {
  if (!info || info.todo || !info.objetivo) return null;
  return (
    <p className="un30-objetivo">
      <b>
        Al terminar la clase {info.n} <span lang="zh">学习目标</span>
      </b>
      {info.objetivo.es} <span lang="zh">{info.objetivo.zh}</span>
    </p>
  );
}
