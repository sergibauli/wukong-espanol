// Rollo de examen en 3D; mientras carga, su foto (esperasDele.jsx). Lo usan la práctica por nivel (/examenes-nivel) y el estante (/examenes).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { esperaRollo } from "./esperasDele.jsx";
import "../../styles/v34-dele-rollos.css";
import { perezosaAdorno } from "../../lib/perezosa.js";

const PiezaRollo = perezosaAdorno(() => import("../tres/ObjetoRollo.jsx"));

/**
 * <RolloExamen nivel="A2" numero={7} titulo="El tiempo" tituloZh="天气" abierto onPasar={(d) => ir(i + d)} />
 * - nivel A1|A2|B1|B2: seda, remates y aguada · numero: va en la etiqueta y en el papel (sin él, la etiqueta lleva el nivel)
 * - abierto: desatado y desenrollado (false: atado) · al cambiar de contenido se enrolla y entra el siguiente
 * - sellado: true, o { nota: "82 %" } — sustituye el sello del nivel por el de examen hecho. Solo con un dato real.
 * - onPasar(1|-1): ← →, o arrastrar a los lados · onPulsar · pose "mesa" | "nicho" (de pie en un estante, siempre cerrado)
 * El tamaño y la proporción los da quien lo coloca. El texto va en un canvas: ponlo siempre también en HTML.
 */
export function RolloExamen({ nivel, numero, titulo, tituloZh, abierto = false, sellado, pose = "mesa", etiqueta, onPasar, onPulsar, className = "", ...resto }) {
  const sello = sellado ? (sellado === true ? {} : sellado) : null;
  const valores = { nivel, numero, titulo, tituloZh, abierto, sellado: sello, pose };
  return (
    <Objeto
      key={`${nivel}|${pose}`}
      Pieza={PiezaRollo}
      clase="rollo"
      className={`de34-rollo ${abierto ? "abierto" : "atado"} ${className}`}
      valores={valores}
      onPasar={onPasar}
      onPulsar={onPulsar}
      espera={esperaRollo(valores)}
      etiqueta={etiqueta || `Simulacro ${numero ?? nivel}: ${titulo || nivel}${abierto ? "" : ", cerrado"} · ${tituloZh || "试卷"}`}
      {...resto}
    />
  );
}
