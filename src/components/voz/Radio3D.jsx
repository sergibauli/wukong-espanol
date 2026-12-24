// v34 · Radio de sobremesa que sintoniza el acento y late con la voz (escena en 3d/radio.js).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { esperaRadio } from "../tres/esperasSecciones.jsx";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("./ObjetoRadio.jsx"));
export const CIUDADES = ["Madrid", "México", "Buenos Aires"];
const CIUDADES_ZH = ["马德里", "墨西哥", "布宜诺斯艾利斯"];

/**
 * <Radio3D emisora={0|1|2} banda={0|1|2} sonando onPasar={(±n)} onPulsar />
 * - emisora: columna de la esfera a la que va la aguja · banda: nivel A2/B1/B2 (mando derecho y línea en rojo)
 * - mapa: ref que recibe la función (x, y de 0 a 1) → { emisora } | { banda } | { rejilla } | null: qué pieza se ha tocado
 * - sonando: mira la fuerza real de la voz en cada fotograma · onPasar: arrastrar la aguja o ← →
 */
export function Radio3D({ emisora, banda, sonando = false, mapa, etiqueta, ...resto }) {
  return (
    <Objeto
      Pieza={Pieza}
      clase="vz34-radio"
      valores={{ emisora, banda, sonando, mapa }}
      etiqueta={etiqueta || `Radio sintonizada en ${CIUDADES[emisora]}. Arrastra o usa las flechas para cambiar de emisora · 收音机：${CIUDADES_ZH[emisora]}，左右拖动换台`}
      espera={esperaRadio}
      alternativa={
        <span className="vz34-radio-plana">
          {CIUDADES.map((c, i) => (
            <span key={c} className={i === emisora ? "is-on" : ""}>
              {c}
            </span>
          ))}
        </span>
      }
      {...resto}
    />
  );
}
