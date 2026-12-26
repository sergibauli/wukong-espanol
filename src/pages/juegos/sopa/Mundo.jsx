// v37 · Sopa de letras: el paisaje del nivel detrás del tablero. Empieza a oscuras y cada palabra lo ilumina un poco más.
// El tablero 3D enseña bajo sus fichas el mismo trozo que tapa (vistaDelPaisaje), así que al abrirse encaja con el fondo.
import * as React from "react";
import { Vida } from "../../../components/diccionario/Vida.jsx";
import { ObjetoJuego } from "../../../components/juegos/tres/index.jsx";

const SALA = "./theme/sala/";
/** foto ancha y alta, tamaño y qué punto se conserva al recortar (igual que background-position) */
const PAISAJES = {
  A1: { ancha: ["a1/fondo.webp", 2560, 1600, 0.7, 0.6], alta: ["a1/fondo-movil.webp", 1080, 2340, 0.5, 0.62], esmalte: ["#04402a", "#1c8a58"], perla: "#7dffb8", laca: [112, 10, 24] },
  A2: { ancha: ["a2/paisaje.webp", 1440, 670, 0.6, 0.4], alta: ["a2/fondo-movil.webp", 504, 900, 0.5, 0.5], esmalte: ["#2f0d52", "#8240b8"], perla: "#e2a0ff", laca: [74, 14, 96] },
  B1: { ancha: ["b1/fondo.webp", 2560, 1600, 0.6, 0.6], alta: ["b1/fondo-movil.webp", 1080, 2340, 0.5, 0.6], esmalte: ["#08305c", "#2676b8"], perla: "#8fdcff", laca: [14, 52, 104] },
  B2: { ancha: ["b2/fondo.webp", 2560, 1600, 0.5, 0.35], alta: ["b2/fondo-movil.webp", 1080, 2340, 0.5, 0.6], esmalte: ["#6d0718", "#c4283a"], perla: "#ffb060", laca: [134, 8, 22] },
};
export const paisajeDe = (nivel, alto) => {
  const p = PAISAJES[nivel] || PAISAJES.A1, [f, w, h, x, y] = alto ? p.alta : p.ancha;
  return { src: SALA + f, w, h, x, y, esmalte: p.esmalte, perla: p.perla, laca: p.laca };
};
const consulta = () => window.matchMedia("(max-aspect-ratio: 9/10)");
export const useAlto = () => React.useSyncExternalStore((f) => { const q = consulta(); q.addEventListener?.("change", f); return () => q.removeEventListener?.("change", f); }, () => consulta().matches, () => false);

/** Trozo del paisaje que queda detrás de `hueco` cuando cubre `caja` (coordenadas de textura: x, y desde abajo, ancho, alto) */
export function vistaDelPaisaje(p, caja, hueco) {
  const e = Math.max(caja.width / p.w, caja.height / p.h), W = p.w * e, H = p.h * e, x0 = caja.left + (caja.width - W) * p.x, y0 = caja.top + (caja.height - H) * p.y;
  return [(hueco.left - x0) / W, 1 - (hueco.top + hueco.height - y0) / H, hueco.width / W, hueco.height / H];
}

export const MundoSopa = React.memo(React.forwardRef(function MundoSopa({ nivel = "A1", luz = 0, abierto = false }, ref) {
  const p = paisajeDe(nivel, useAlto());
  const foto = { backgroundImage: `url("${p.src}")`, backgroundPosition: `${p.x * 100}% ${p.y * 100}%` };
  return (
    <div ref={ref} className={`sl-mundo${abierto ? " is-abierto" : ""}`} data-mundo={nivel} aria-hidden="true">
      <i className="sl-mundo__noche" style={foto} />
      <i className="sl-mundo__dia" style={{ ...foto, opacity: abierto ? 1 : 0.42 + luz * 0.5 }} />
      <i className="sl-mundo__niebla" />
      <Vida key={abierto} mundo={nivel === "B2" && !abierto ? "A1" : nivel} />
      <span className="sl-grullas">{[0, 1, 2].map((i) => <i key={i} />)}</span>
    </div>
  );
}));

/** Entrada: el tablero de la lupa ante los cuatro paisajes; se ve el del nivel de la unidad elegida (lo decide el CSS) */
export function EntradaSopa() {
  const alto = useAlto();
  return (
    <div className="sl-entrada">
      {Object.keys(PAISAJES).map((n) => { const p = paisajeDe(n, alto); return <i key={n} data-de={n} style={{ "--foto": `url("${new URL(p.src, document.baseURI).href}")`, backgroundPosition: `${p.x * 100}% ${p.y * 100}%` }} />; })}
      <div className="sl-entrada__pieza"><ObjetoJuego juego="sopa" etiqueta="Sopa de letras: tócala para mover la lupa · 字母寻词：点击移动放大镜" alternativa={<span className="jp34-ante__sello" translate="no">寻</span>} /></div>
    </div>
  );
}
