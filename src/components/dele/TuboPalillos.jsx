// Tubo de palillos del generador: un palillo por pregunta, con el color del nivel en la punta y la destreza escrita.
// Envuelve el objeto 3D (components/tres/palillos.js); mientras carga o sin WebGL, su foto (esperasDele.jsx).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { esperaPalillos } from "./esperasDele.jsx";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("../tres/ObjetoPalillos.jsx"));

export const COLOR_NIVEL = { A1: "#0b7a4b", A2: "#e2590c", B1: "#174a9c", B2: "#6a2aa6" };
export const LETRA_DESTREZA = { vocabulario: "词", gramatica: "法", uso: "用", comprension: "读" };
const PREGUNTAS_LECTURA = 4; // cada unidad trae una lectura con 4 preguntas

/** Reparte `total` entre partes proporcionales a `pesos` sin perder ninguna. */
function repartir(total, pesos) {
  const suma = pesos.reduce((a, b) => a + b, 0);
  if (!suma) return pesos.map(() => 0);
  const exacto = pesos.map((p) => (p / suma) * total), n = exacto.map(Math.floor);
  const orden = exacto.map((e, i) => [e - n[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0, falta = total - n.reduce((a, b) => a + b, 0); i < falta; i++) n[orden[i % orden.length][1]]++;
  return n;
}

/** [{ nivel, destreza, n }] a partir de las unidades por nivel, las destrezas y el número de preguntas. */
export function palillosDe({ porNivel, destrezas, total }) {
  const niveles = Object.keys(porNivel).filter((n) => porNivel[n] > 0);
  const lectura = destrezas.includes("comprension"), resto = destrezas.filter((d) => d !== "comprension");
  const deLectura = lectura ? Math.min(total, PREGUNTAS_LECTURA) : 0;
  const cuotas = repartir(total - deLectura, resto.map(() => 1));
  const pesos = niveles.map((n) => porNivel[n]);
  return [...resto.map((d, i) => [d, cuotas[i]]), ...(lectura ? [["comprension", deLectura]] : [])].flatMap(([destreza, q]) =>
    // la lectura sale de una sola unidad: sus palillos son de un nivel
    (destreza === "comprension" ? niveles.map((_, i) => (i ? 0 : q)) : repartir(q, pesos)).map((n, i) => ({ nivel: niveles[i], destreza, n })).filter((c) => c.n > 0),
  );
}

/** ¿Está el objeto pintado en 3D y con permiso para moverse? Si no, se entra al examen sin animación. */
export function puedeVolar(raiz) {
  return !!raiz?.querySelector(".tres-palillos.listo") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !document.hidden;
}

/**
 * <TuboPalillos palillos={[{ nivel, destreza, n }]} agitado={0} vuelo={null | { id, niveles, total }} alLlegar={fn} />
 * - agitado: al cambiar, se agita · vuelo: se vuelca y sale un palillo con lo escrito; al llegar llama a alLlegar
 */
export function TuboPalillos({ palillos, agitado, vuelo, alLlegar }) {
  const total = palillos.reduce((a, c) => a + c.n, 0), niveles = [...new Set(palillos.map((c) => c.nivel))].sort().join(", ");
  const ref = React.useRef(alLlegar);
  ref.current = alLlegar;
  const llegar = React.useCallback(() => ref.current?.(), []);
  return (
    <Objeto
      Pieza={Pieza}
      clase="palillos"
      valores={{ palillos, agitado, vuelo, alLlegar: llegar }}
      espera={esperaPalillos(palillos)}
      etiqueta={`Tubo con ${total} palillos, uno por pregunta${niveles ? `. Nivel ${niveles}` : ""}. Agitar · 签筒，共${total}支签，每支一题，点击摇一摇`}
    />
  );
}
