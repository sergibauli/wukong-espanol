// Rollo de examen en 3D con su alternativa en SVG. Lo usan la práctica por nivel (/examenes-nivel) y el estante (/examenes).
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import "../../styles/v34-dele-rollos.css";

const PiezaRollo = React.lazy(() => import("../tres/ObjetoRollo.jsx"));

const SEDA = { A1: ["#14603f", "#0c3f29"], A2: ["#b23a0c", "#752404"], B1: ["#1b3a72", "#10244a"], B2: ["#4a1c80", "#2f0f55"] };

/** Mientras carga se ve atado; si no hay WebGL se ve abierto con el mismo texto (lo decide el CSS con .espera / .fallo). */
function RolloSvg({ nivel, numero, titulo, tituloZh, nicho, sellado }) {
  const id = React.useId();
  const [a, b] = SEDA[nivel] || SEDA.A1;
  const n = numero != null ? String(numero).padStart(2, "0") : nivel;
  const barra = (x, w) => (
    <g>
      <rect x={x + w * 0.22} y="6" width={w * 0.56} height="248" rx="5" fill="#d9a441" />
      <rect x={x + w * 0.3} y="0" width={w * 0.4} height="260" rx="6" fill={nivel === "A1" || nivel === "B1" ? "#8fc6a4" : "#c08334"} />
      <rect x={x} y="28" width={w} height="204" rx="4" fill={`url(#${id})`} />
    </g>
  );
  return (
    <svg className="de34-svg" viewBox={nicho ? "160 0 80 260" : "0 0 400 260"} aria-hidden="true">
      <defs>
        <linearGradient id={id}>
          <stop offset="0" stopColor={b} />
          <stop offset=".35" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <g className="de34-svg__atado">
        {barra(174, 52)}
        <path d="M174 122h52M174 128h52M174 134h52" stroke="#c22a2f" strokeWidth="4" />
        <rect x="183" y="142" width="34" height="62" rx="4" fill="#f7e8c4" stroke="#a80f1c" />
        <text x="200" y="172" textAnchor="middle" fontSize="17" fontWeight="700" fill="#2b1a12" fontFamily="Cinzel, Georgia, serif">{n}</text>
      </g>
      {!nicho && (
        <g className="de34-svg__abierto">
          <rect x="24" y="28" width="340" height="204" fill={a} />
          <rect x="52" y="44" width="296" height="172" fill="#fbeed0" stroke="#d9a441" strokeWidth="2" />
          <rect x="18" y="22" width="9" height="216" rx="4" fill="#3a0a12" />
          {barra(348, 36)}
          <text x="70" y="86" fontSize="34" fontWeight="700" fill={a} fontFamily="Cinzel, Georgia, serif">{n}</text>
          <foreignObject x="68" y="94" width="236" height="110">
            <div className="de34-svg__txt">
              <b>{titulo}</b>
              <span lang="zh">{tituloZh}</span>
            </div>
          </foreignObject>
          <rect x="308" y="170" width="32" height="32" rx="4" fill="#b8141f" />
          <text x="324" y="191" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fdf0d4">{sellado?.nota || nivel}</text>
        </g>
      )}
    </svg>
  );
}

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
      alternativa={<RolloSvg {...valores} nicho={pose === "nicho"} />}
      etiqueta={etiqueta || `Simulacro ${numero ?? nivel}: ${titulo || nivel}${abierto ? "" : ", cerrado"} · ${tituloZh || "试卷"}`}
      {...resto}
    />
  );
}
