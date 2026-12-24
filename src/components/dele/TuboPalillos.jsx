// Tubo de palillos del generador: un palillo por pregunta, con el color del nivel en la punta y la destreza escrita.
// Envuelve el objeto 3D (components/tres/palillos.js) y pinta un SVG con los mismos datos cuando no hay WebGL.
import * as React from "react";
import { Objeto } from "../tres/index.jsx";

const Pieza = React.lazy(() => import("../tres/ObjetoPalillos.jsx"));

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

function TuboDibujado({ palillos }) {
  const lista = palillos.flatMap((c) => Array.from({ length: c.n }, () => c));
  const n = lista.length;
  return (
    <svg viewBox="0 0 220 330" className="de34-svg">
      <defs>
        <linearGradient id="de34-bambu"><stop offset="0" stopColor="#6d3a14" /><stop offset=".3" stopColor="#e0a557" /><stop offset=".6" stopColor="#c07a32" /><stop offset="1" stopColor="#4f2409" /></linearGradient>
        <linearGradient id="de34-laca"><stop offset="0" stopColor="#3a0510" /><stop offset=".3" stopColor="#c8203a" /><stop offset="1" stopColor="#4a0714" /></linearGradient>
      </defs>
      <ellipse cx="110" cy="318" rx="84" ry="9" fill="#000" opacity=".35" />
      <ellipse cx="110" cy="120" rx="52" ry="12" fill="#2c1406" />
      {lista.map((c, i) => {
        const t = n > 1 ? (i * 0.618) % 1 : 0.5, x = 66 + t * 88, alto = 26 + ((i * 37) % 24);
        return (
          <g key={i} transform={`translate(${x} ${alto}) rotate(${(t - 0.5) * 16} 0 110)`}>
            <rect x="-5" width="10" height="110" rx="5" fill="#ecc98a" stroke="#8a5320" strokeWidth=".8" />
            <path d="M-5 26V5a5 5 0 0 1 10 0v21z" fill={COLOR_NIVEL[c.nivel]} />
            <path d="M-5 29h10" stroke="#e0ac3c" strokeWidth="1.6" />
            <text y="43" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4a0d10">{LETRA_DESTREZA[c.destreza]}</text>
          </g>
        );
      })}
      <path d="M58 120a52 12 0 0 0 104 0v184a52 12 0 0 1-104 0z" fill="url(#de34-bambu)" />
      <path d="M57 128a53 12 0 0 0 106 0v20a53 12 0 0 1-106 0z" fill="url(#de34-laca)" stroke="#f2c14e" strokeWidth="1.5" />
      <path d="M57 282a53 12 0 0 0 106 0v20a53 12 0 0 1-106 0z" fill="url(#de34-laca)" stroke="#f2c14e" strokeWidth="1.5" />
      <g fill="#ffd977" fontSize="24" fontWeight="700" textAnchor="middle" fontFamily="STKaiti, KaiTi, serif">
        {[..."金榜题名"].map((c, i) => <text key={c} x="110" y={190 + i * 27}>{c}</text>)}
      </g>
    </svg>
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
      alternativa={<TuboDibujado palillos={palillos} />}
      etiqueta={`Tubo con ${total} palillos, uno por pregunta${niveles ? `. Nivel ${niveles}` : ""}. Agitar · 签筒，共${total}支签，每支一题，点击摇一摇`}
    />
  );
}
