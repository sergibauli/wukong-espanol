// v34 · Diccionario 3D que pasa hojas hasta la letra y escribe la palabra con la voz (escena en 3d/tomo.js).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { esperaTomo } from "../tres/esperasSecciones.jsx";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("./ObjetoTomo.jsx"));

/**
 * <LibroVivo palabra={{ es, zh, nivel, letra, sitio, tipo, ejemplo, ejemploZh }} tomo={{ zh, color }} voz={{ n, que }} onPasar onClick mini />
 * - sitio 0–1: posición alfabética (reparte el grueso de las hojas) · letra: inicial (uñero encendido)
 * - voz: sube `n` cada vez que se pronuncia la "palabra" o el "ejemplo": la tinta sigue al audio que suena de verdad
 * - mapa: ref que recibe la función (x, y de 0 a 1) → { unero } | { ejemplo } | { palabra } | null: qué parte del libro se ha tocado
 */
export function LibroVivo({ palabra, tomo, voz, mini = false, mapa, etiqueta, onClick, ...resto }) {
  return (
    <Objeto
      Pieza={Pieza}
      clase="vz34-tomo"
      valores={{ palabra: palabra || null, tomo, voz: voz || { n: 0 }, mini, mapa }}
      onPulsar={onClick}
      etiqueta={etiqueta || (palabra ? `Diccionario abierto por «${palabra.es}». Escuchar · 词典：${palabra.zh}，点击听发音` : "Diccionario cerrado · 词典（合上）")}
      espera={esperaTomo(tomo, mini)}
      alternativa={
        <span className="vz34-plano">
          <span lang="zh-Hans">{palabra?.zh || "西汉词典"}</span>
          <span>{palabra?.es || ""}</span>
        </span>
      }
      {...resto}
    />
  );
}
