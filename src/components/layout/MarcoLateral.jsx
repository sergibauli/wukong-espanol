import * as React from "react";
import { Link } from "react-router";
import { IconoMarco } from "./IconosMarco.jsx";
import { NubeKinton } from "./NubeKinton.jsx";
import { AnilloMeta, SelloMarca } from "./Marcador.jsx";
import { GRUPOS, PRINCIPALES } from "./destinos.js";
import { Ranura } from "./marco.js";
import { SelectorIdioma } from "../ui/SelectorIdioma.jsx";
import { useGame } from "../../lib/gamification.js";
import { precargar } from "../../lib/precarga.js";

// El marco se vuelve a montar con cada pantalla: si se navegó con el teclado, el foco vuelve a la sección abierta
let navegoConTeclado = false;

function MetaDelDia() {
  const juego = useGame();
  return (
    <Link to="/mi-dele" className="wkm-meta" onPointerEnter={() => precargar("/mi-dele")}>
      {/* Ventana de la luna: el Rey Mono vuela hacia el sol según avanza la meta de hoy */}
      <span className={`mk34-ventana ${juego.goalPct >= 100 ? "is-cumplida" : ""}`} style={{ "--p": Math.min(1, juego.goalPct / 100) }} aria-hidden="true">
        <img className="mk34-ventana__mundo" src="./theme/puerta/mundo-m.webp" alt="" draggable="false" />
        <i className="mk34-ventana__sol" />
        <img className="mk34-ventana__nube a" src="./theme/puerta/nube.webp" alt="" draggable="false" />
        <span className="mk34-ventana__mono">
          <img src="./theme/puerta/mono.webp" alt="" draggable="false" />
        </span>
        <img className="mk34-ventana__nube b" src="./theme/puerta/nube.webp" alt="" draggable="false" />
      </span>
      <AnilloMeta tamano={42} />
      <span className="wkm-rotulo">
        <span>Meta de hoy</span>
        <small>
          <span translate="no">
            {juego.dailyXp}/{juego.goal} XP
          </span>{" "}
          <span lang="zh">今日目标</span>
        </small>
      </span>
    </Link>
  );
}

export function MarcoLateral({ activo, onClicar, onSalir, concentrado }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!navegoConTeclado) return;
    navegoConTeclado = false;
    ref.current?.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
  }, []);
  // Flechas ↑ ↓, Inicio y Fin recorren las secciones
  const teclas = (e) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const enlaces = [...e.currentTarget.querySelectorAll(".wkm-item")];
    const i = enlaces.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const j = e.key === "Home" ? 0 : e.key === "End" ? enlaces.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + enlaces.length) % enlaces.length;
    enlaces[j].focus();
  };
  return (
    <nav className="wkm-lateral gm-no-adapt" aria-label="Navegación principal · 主导航" ref={ref}>
      <Link to="/ruta" className="wkm-marca" aria-label="Wukong Español · Inicio 首页">
        <SelloMarca />
        <span className="wkm-marca__nombre" translate="no">
          <b>Wukong</b>
          <small>
            Español <i lang="zh-Hans">悟空西语</i>
          </small>
        </span>
      </Link>
      <div className="wkm-lista" onKeyDown={teclas}>
        <NubeKinton clave={PRINCIPALES.find((m) => activo(m.to))?.to || ""} vertical />
        {GRUPOS.map((g) => (
          <div key={g.clave} className="wkm-grupo" role="group" aria-label={`${g.es} · ${g.zh}`}>
            <p className="wkm-grupo__titulo" aria-hidden="true">
              {g.es} <span lang="zh">{g.zh}</span>
            </p>
            {g.items.map((m) => {
              const on = activo(m.to);
              const enlace = onClicar(m.to);
              return (
                <Link
                  key={m.to}
                  to={m.to}
                  className={`wkm-item ${on ? "on" : ""}`}
                  data-mk34-activo={on ? 1 : undefined}
                  aria-current={on ? "page" : undefined}
                  aria-label={`${m.es} · ${m.zh}`}
                  onClick={(e) => {
                    navegoConTeclado = e.detail === 0 && !on;
                    enlace(e);
                  }}
                  onPointerEnter={() => precargar(m.to)}
                  onFocus={() => precargar(m.to)}
                >
                  <span className="wkm-item__pie" data-mk34-pie>
                    <IconoMarco nombre={m.icono} tamano={28} />
                  </span>
                  <span className="wkm-rotulo">
                    <span>{m.es}</span>
                    <small lang="zh">{m.zh}</small>
                  </span>
                  <small className="wkm-item__bajo" lang="zh" translate="no" aria-hidden="true">
                    {m.zh}
                  </small>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
      <div className="wkm-pie">
        {concentrado && <Ranura nombre="mono" />}
        <MetaDelDia />
        <div className="wkm-pie__fila">
          <SelectorIdioma arriba />
          <Link to="/ajustes" className={`wkm-pie__boton ${activo("/ajustes") ? "on" : ""}`} aria-label="Ajustes · 设置">
            <IconoMarco nombre="ajustes" tamano={20} />
            <span className="wkm-rotulo">
              <span>Ajustes</span>
              <small lang="zh">设置</small>
            </span>
          </Link>
          <button type="button" className="wkm-pie__boton" onClick={onSalir} aria-label="Salir · 退出">
            <IconoMarco nombre="salir" tamano={20} />
            <span className="wkm-rotulo">
              <span>Salir</span>
              <small lang="zh">退出</small>
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
