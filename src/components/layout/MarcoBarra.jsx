import * as React from "react";
import { IconoMarco } from "./IconosMarco.jsx";
import { alternarPlegado, esMac, Ranura } from "./marco.js";
import { EstadoGuardado } from "../ui/EstadoGuardado.jsx";
import { Guirnalda } from "../navidad/Guirnalda.jsx";
import { BotonApiIA } from "../ui/EstadoIA.jsx";

export function MarcoBarra({ titulo, raiz, onVolver, plegado, onBuscar }) {
  const [es, zh] = titulo;
  const mac = React.useMemo(esMac, []);
  return (
    <header className="wkm-barra gm-no-adapt">
      <div className="wkm-barra__izq">
        <button
          type="button"
          className="wkm-boton wkm-plegar"
          onClick={alternarPlegado}
          aria-pressed={plegado}
          aria-keyshortcuts={mac ? "Meta+B" : "Control+B"}
          aria-label={plegado ? "Mostrar el menú · 展开菜单" : "Plegar el menú · 收起菜单"}
          title={`${plegado ? "Mostrar el menú · 展开菜单" : "Plegar el menú · 收起菜单"} (${mac ? "⌘B" : "Ctrl+B"})`}
        >
          <IconoMarco nombre="menu" />
        </button>
        {!raiz && (
          <button type="button" className="wkm-boton" onClick={onVolver} aria-label="Atrás · 返回" title="Atrás · 返回">
            <IconoMarco nombre="atras" />
          </button>
        )}
        <p className="wkm-titulo" aria-live="polite">
          <b>{es}</b>
          {zh && <small lang="zh">{zh}</small>}
        </p>
      </div>
      <button type="button" className="wkm-buscar" onClick={onBuscar} aria-haspopup="dialog" aria-keyshortcuts={mac ? "Meta+K" : "Control+K"} aria-label="Ir a una sección, unidad o nivel · 搜索">
        <span className="wkm-buscar__lupa">
          <IconoMarco nombre="buscar" tamano={18} />
        </span>
        <span className="wkm-buscar__texto">
          <span className="wkm-buscar__largo">Unidad, juego o nivel</span>
          <span className="wkm-buscar__corto">Buscar</span> <span lang="zh">搜索</span>
        </span>
        <kbd translate="no">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <div className="wkm-barra__der">
        <Ranura nombre="temporada" />
        <Ranura nombre="mono" />
        <EstadoGuardado />
        <BotonApiIA />
      </div>
      <Guirnalda />
    </header>
  );
}
