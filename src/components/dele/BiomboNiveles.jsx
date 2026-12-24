// Las cuatro puertas (#/oficial): biombo lacado en 3D con una puerta por nivel, y su dibujo plano mientras carga o sin WebGL.
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { PINTURAS } from "./PinturasBiombo.jsx";

const Pieza = React.lazy(() => import("../tres/ObjetoBiombo.jsx"));

function BiomboDibujado({ datos, elegido }) {
  return (
    <span className="de34o-plano" style={{ "--i": elegido }}>
      {datos.map((d, i) => {
        const Pintura = PINTURAS[d.nivel];
        return (
          <span key={d.nivel} className={`de34o-plano__hoja ${i === elegido ? "on" : ""}`} data-nivel={d.nivel}>
            <i lang="zh">{d.mundoZh}</i>
            <span className="de34o-plano__pintura">
              <Pintura />
            </span>
            <span className="de34o-plano__tabla">
              <b>
                {d.nivel} <em lang="zh">{d.zh}</em>
              </b>
              <span className="de34o-plano__clavos">
                {Array.from({ length: d.total }, (_, k) => (
                  <u key={k} className={k < d.hechos ? "si" : ""} />
                ))}
              </span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * <BiomboNiveles datos={[{ nivel, zh, mundoZh, hechos, total }]} elegido={0} onElegir={(i) => …} onEntrar={() => …} />
 * Tocar una hoja la abre; tocar la que ya está abierta (o Intro) entra. ← → o arrastrar cambian de hoja.
 * Los clavos del zócalo son los modelos: de oro, los hechos. `entrar` acerca la cámara a la puerta abierta.
 */
export function BiomboNiveles({ datos, elegido, entrar = false, onElegir, onEntrar }) {
  const mapa = React.useRef(null);
  const d = datos[elegido];
  const pulsar = (e) => {
    if (!e.detail) return onEntrar(); // teclado
    const caja = e.currentTarget, b = caja.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    let i = elegido;
    if (caja.classList.contains("listo") && mapa.current) i = mapa.current(x * 2 - 1, y * 2 - 1);
    else i = [...caja.querySelectorAll(".de34o-plano__hoja")].findIndex((h) => { const r = h.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
    if (i < 0) return undefined;
    return i === elegido ? onEntrar() : onElegir(i);
  };
  return (
    <Objeto
      Pieza={Pieza}
      clase="biombo"
      className="de34o-biombo"
      valores={{ datos, elegido, entrar, mapa }}
      onPulsar={pulsar}
      onPasar={(s) => datos[elegido + s] && onElegir(elegido + s)}
      alternativa={<BiomboDibujado datos={datos} elegido={elegido} />}
      etiqueta={`Biombo de cuatro puertas, abierta la de ${d.nivel}: ${d.hechos} de ${d.total} modelos hechos. Intro para entrar, flechas para cambiar · 四扇门屏风，${d.nivel}已打开，已完成${d.hechos}/${d.total}套，回车进入，方向键切换`}
    />
  );
}
