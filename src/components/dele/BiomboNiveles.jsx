// Las cuatro puertas (#/oficial): biombo lacado en 3D con una puerta por nivel. Mientras carga, su foto (esperasDele.jsx).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { adelantarEspera } from "../tres/espera.jsx";
import { esperaBiombo, hojaBajo } from "./esperasDele.jsx";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("../tres/ObjetoBiombo.jsx"));

/**
 * <BiomboNiveles datos={[{ nivel, zh, mundoZh, hechos, total }]} elegido={0} onElegir={(i) => …} onEntrar={() => …} />
 * Tocar una hoja la abre; tocar la que ya está abierta (o Intro) entra. ← → o arrastrar cambian de hoja.
 * Los clavos del zócalo son los modelos: de oro, los hechos. `entrar` acerca la cámara a la puerta abierta.
 */
export function BiomboNiveles({ datos, elegido, entrar = false, onElegir, onEntrar }) {
  const mapa = React.useRef(null);
  const d = datos[elegido];
  React.useEffect(() => adelantarEspera(`rollo-${d.nivel}`), [d.nivel]); // el rollo de la pantalla siguiente
  const pulsar = (e) => {
    if (!e.detail) return onEntrar(); // teclado
    const caja = e.currentTarget, b = caja.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    let i = elegido;
    if (caja.classList.contains("listo") && mapa.current) i = mapa.current(x * 2 - 1, y * 2 - 1);
    else if (b.width / b.height > 1.5) i = hojaBajo(e.clientX - b.left, b.width, b.height);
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
      espera={esperaBiombo(datos, elegido)}
      etiqueta={`Biombo de cuatro puertas, abierta la de ${d.nivel}: ${d.hechos} de ${d.total} modelos hechos. Intro para entrar, flechas para cambiar · 四扇门屏风，${d.nivel}已打开，已完成${d.hechos}/${d.total}套，回车进入，方向键切换`}
    />
  );
}
