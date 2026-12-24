// v34 · El reloj sin 3D (sin WebGL, o mientras se prepara): dos retratos de la misma escena, apagado y encendido, recortados pieza a pieza,
// con la esfera, el cielo y el rollo dibujados encima en el mismo sitio. Al cambiar un ajuste cambia igual.
import * as React from "react";
import { CIELO, ESFERA, HUECO, LATERAL, Y0, minutos, proyectar } from "./encuadre.js";
import encendido from "./reloj-encendido.webp";
import apagado from "./reloj-apagado.webp";

const { ancho: A, alto: H } = HUECO;
const pct = (x, y) => `${((x / A) * 100 + 50).toFixed(2)}% ${((y / H) * 100 + 50).toFixed(2)}%`;
const zona = (x0, x1, y0, y1, z) => { const p = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(([x, y]) => { const q = proyectar(x, y, z); return pct(q[0], q[1]); }); return `polygon(${p.join(",")})`; };
const ZONAS = {
  sonido: zona(-LATERAL - 0.6, -LATERAL + 0.6, Y0 + 0.14, Y0 + 1.6, 0.5),
  musica: zona(LATERAL - 0.62, LATERAL + 0.6, Y0 + 0.14, Y0 + 1.6, 0.5),
  vibra: zona(-0.62, 0.62, Y0 + 0.1, Y0 + 1.05, 0.76),
  aviso: zona(-0.3, 0.3, Y0 + 4.95, Y0 + 5.5, 0),
};
// Matriz que lleva un dibujo plano (x a la derecha, y abajo) a su sitio en la imagen, con la inclinación de la cámara
const sitio = (y, z) => { const o = proyectar(0, y, z), u = proyectar(1, y, z), v = proyectar(0, y - 1, z); return `matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0] + A / 2, o[1] + H / 2].map((n) => n.toFixed(4)).join(" ")})`; };
const E = sitio(ESFERA.y, 0.78), C = sitio(CIELO.y, 0.72), R = sitio(0.47, 1.19);

export function RelojPlano({ valores: v }) {
  const min = minutos(v.hora);
  return (
    <span className="re34-aj__plano">
      <span className="re34-aj__retrato" style={{ aspectRatio: `${A} / ${H}` }}>
        <img src={apagado} alt="" />
        {Object.entries(ZONAS).map(([n, corte]) => <img key={n} src={encendido} alt="" style={{ clipPath: corte, opacity: v[n] ? 1 : 0 }} />)}
        <svg viewBox={`0 0 ${A} ${H}`}>
          <clipPath id="re34-aj-cielo"><path d="M-.48 0A.48 .48 0 0 1 .48 0L.38 -.03L.2 -.07L0 -.05L-.2 -.07L-.38 -.03Z" /></clipPath>
          <g transform={C} clipPath="url(#re34-aj-cielo)" opacity={v.aviso ? 1 : 0.55}>
            <g style={{ transform: `rotate(${(min / 60 - 12) * 15}deg)` }}>
              <rect x="-.5" y="-.5" width="1" height=".5" fill="#6bb6e3" /><rect x="-.5" y="0" width="1" height=".5" fill="#12296b" />
              <circle cy="-.295" r=".13" fill="#ffc94a" /><circle cy=".295" r=".12" fill="#fff1c6" />
              {[[-0.26, 0.14], [-0.2, 0.32], [0.24, 0.16], [0.3, 0.28]].map(([x, y]) => <circle key={x} cx={x} cy={y} r=".014" fill="#ffe9a8" />)}
            </g>
          </g>
          <g transform={E}>
            <circle r=".78" fill={v.aviso ? "#ffeecb" : "#8f7f6a"} />
            <circle r=".7" fill="none" stroke="#16357c" strokeWidth=".008" /><circle r=".31" fill="#1a4ba3" stroke="#d9a441" strokeWidth=".018" />
            {Array.from({ length: 12 }, (_, i) => <text key={i} transform={`translate(${Math.sin(((i + 1) / 6) * Math.PI) * 0.53} ${-Math.cos(((i + 1) / 6) * Math.PI) * 0.53 + 0.07}) scale(.01)`} textAnchor="middle" fontSize="21" fontWeight="700" fontFamily="'Source Serif 4', Georgia, serif" fill="#122c68">{i + 1}</text>)}
            <path className="re34-aj__aguja" d="M-.025 .1L-.02 -.23Q-.11 -.3 -.02 -.37L0 -.46L.02 -.37Q.11 -.3 .02 -.23L.025 .1Z" fill="#b30f28" style={{ transform: `rotate(${min / 2}deg)` }} />
            <path className="re34-aj__aguja" d="M-.018 .14L-.015 -.32Q-.075 -.42 -.012 -.51L0 -.64L.012 -.51Q.075 -.42 .015 -.32L.018 .14Z" fill="#101d47" style={{ transform: `rotate(${min * 6}deg)` }} />
            <circle r=".055" fill="#eab64c" />
          </g>
          <g transform={R}>
            <rect x="-2.03" y="-.367" width="4.06" height=".734" fill="#f9ebcb" /><path d="M-2.03 -.34H2.03M-2.03 .34H2.03" stroke="#9c1530" strokeWidth=".052" />
            <text transform="translate(0 .14) scale(.01)" textAnchor="middle" fontWeight="800" fontSize="41" fill="#33170d" fontFamily="'Plus Jakarta Sans','PingFang SC','Noto Sans SC',sans-serif">{v.idioma.nombre}<tspan dx="14" fontSize="25" fontWeight="700" fill="#9c1530">{v.idioma.es.toLowerCase()}</tspan></text>
          </g>
        </svg>
      </span>
    </span>
  );
}
