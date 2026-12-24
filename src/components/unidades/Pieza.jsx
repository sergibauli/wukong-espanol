// v34 · Una pieza de la escena: sus imágenes (hechas con scripts/arte-unidades.mjs), su sombra, su reflejo en el suelo y su gesto.
// De fuera adentro: sitio y profundidad (lo mueve Diorama) › entrada (se levanta o baja) › gesto entero › partes sueltas.
import * as React from "react";
import { anchoPieza, CAJA, CAJA_PJ, despiece, PERSONAJES, rutaPersonaje, rutaPieza } from "./arte.js";
import { MANOS, MOVIMIENTOS } from "./gestos.js";

const pc = (v, t) => `${((v / t) * 100).toFixed(2)}%`;
// Un gesto en CSS: fotogramas, duración, retraso y punto fijo
const gesto = (g, caja, retraso) => (g ? { "--n": `un34p-g-${g.anim}`, "--t": `${g.t}s`, "--d": `${(1.7 + (g.d || 0) + retraso).toFixed(2)}s`, ...(g.eje && { transformOrigin: `${pc(caja.w / 2 + g.eje[0], caja.w)} ${pc(caja.y + g.eje[1], caja.h)}` }) } : undefined);

/** `x`, `y`, `k` en píxeles; `aire`: no pisa el suelo. `mov`: el movimiento que le da su composición, si le da alguno */
export const Pieza = React.memo(function Pieza({ clave, x, y, k, i, mov, orden = 0, aire, giro, espejo, prof, capa, reflejo }) {
  const pj = clave.startsWith("pj:") && clave.slice(3);
  const caja = pj ? CAJA_PJ : { ...CAJA, w: anchoPieza(clave) };
  const base = MOVIMIENTOS[mov];
  let imagenes, entero, retraso = orden * (base?.d || 0);
  if (pj) {
    const mano = mov === "saludar" && MANOS[pj], { alto, w } = PERSONAJES[pj], u = alto / 1200;
    imagenes = mano ? [{ src: rutaPersonaje(pj, "queda") }, { src: rutaPersonaje(pj, "mano"), g: { anim: mano.anim, t: 7, eje: [(mano.eje[0] - w / 2) * u, (mano.eje[1] - 1200) * u] } }] : [{ src: rutaPersonaje(pj) }];
    entero = mano ? null : base && { ...base, eje: base.eje || [0, 0] };
  } else {
    const d = despiece(clave, mov);
    const partes = d.partes.map((p, n) => (p.halo ? { halo: p.halo, g: p } : { src: rutaPieza(clave, mov, n), g: p, tras: p.tras, disco: p.disco }));
    imagenes = [...partes.filter((p) => p.tras), { src: rutaPieza(clave, mov) }, ...partes.filter((p) => !p.tras)];
    entero = d.entera || (partes.length ? null : base);
  }
  const an = caja.w * k, al = caja.h * k;
  return (
    <span className={`un34p-pieza ${mov ? "" : "es-quieta"}`} data-z={prof} style={{ "--i": i, "--k": `${k.toFixed(3)}px`, zIndex: capa, left: x - an / 2, top: y - caja.y * k, width: an, height: al }}>
      {!aire && <i className="un34p-sombra" style={{ top: pc(caja.y, caja.h) }} />}
      {!aire && reflejo && <img className="un34p-reflejo" src={pj ? rutaPersonaje(pj) : imagenes.find((p) => p.src && !p.g)?.src} alt="" draggable="false" style={{ "--eje": pc(caja.y, caja.h), scale: espejo ? "-1 1" : undefined }} />}
      <span className={aire ? "un34p-alza aire" : "un34p-alza"} style={{ transformOrigin: `50% ${pc(caja.y, caja.h)}` }}>
        <span style={{ rotate: giro ? `${giro}deg` : undefined, scale: espejo ? "-1 1" : undefined, transformOrigin: `50% ${pc(caja.y, caja.h)}` }}>
          <span className={`un34p-gesto ${entero ? "activo" : ""}`} style={gesto(entero, caja, retraso) || { transformOrigin: `50% ${pc(caja.y, caja.h)}` }}>
            {imagenes.map((p, n) =>
              p.halo ? (
                <i key={n} className="un34p-gesto activo un34p-halo" style={{ ...gesto(p.g, caja, retraso), left: pc(caja.w / 2 + p.halo[0] - p.halo[2], caja.w), top: pc(caja.y + p.halo[1] - p.halo[2], caja.h), width: pc(p.halo[2] * 2, caja.w), height: pc(p.halo[2] * 2, caja.h), transformOrigin: "50% 50%" }} />
              ) : p.disco ? (
                <span key={n} style={{ clipPath: `circle(${p.disco[2] * k}px at ${pc(caja.w / 2 + p.disco[0], caja.w)} ${pc(caja.y + p.disco[1], caja.h)})` }}>
                  <img src={p.src} alt="" draggable="false" className="un34p-gesto activo" style={gesto(p.g, caja, retraso)} />
                </span>
              ) : (
                <img key={n} src={p.src} alt="" draggable="false" decoding="async" className={p.g ? "un34p-gesto activo" : ""} style={gesto(p.g, caja, retraso)} />
              ),
            )}
          </span>
        </span>
      </span>
    </span>
  );
});
