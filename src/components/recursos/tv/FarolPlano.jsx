// v34 · El farol sin 3D (sin WebGL, o mientras se prepara): la misma carpintería, retratada desde la escena, y las caras detrás
// con la misma cámara en CSS. Al elegir episodio, las caras giran igual.
import * as React from "react";
import { LockIcon, PlayIcon } from "lucide-react";
import { CAMARA, FOTO, franja } from "./encuadre.js";
import armazon from "./farol-armazon.webp";

const RETRATO = [6.4, 5.6]; // unidades que abarca farol-armazon.webp (1280 × 1120), centradas donde mira la cámara
const APO = 1.732, Y = 0.935;
const mod = (a, n) => ((a % n) + n) % n;
export function FarolPlano({ caja, cartas, u }) {
  if (!caja) return null;
  const M = Math.max(6, cartas.length), sup = franja(caja.w), s = Math.min((caja.h - sup) / CAMARA.alto, caja.w / CAMARA.ancho), foco = s * CAMARA.lejos;
  const vistas = cartas.filter((c) => c.vista).length / Math.max(1, cartas.filter((c) => !c.cerrada).length);
  return (
    <span className="re34-tv__plano" style={{ "--luz": 1 + 0.12 * vistas, top: sup / 2, bottom: -sup / 2 }}>
      <span className="re34-tv__mundo" style={{ perspective: `${foco}px` }}>
        <span style={{ transform: `rotateX(${-CAMARA.alza}rad) translateY(${(CAMARA.y - Y) * s}px) rotateY(${-u * 60}deg)` }}>
          {[-2, -1, 0, 1, 2, 3].map((d) => {
            const k = u + d, c = cartas[mod(k, M)], luz = !c || c.cerrada ? 0.35 : c.vista ? 1.12 : d ? 0.72 : 1;
            return (
              <i key={mod(k, 6)} className={!c || c.cerrada ? "is-cerrada" : ""}
                style={{ width: FOTO[0] * s, height: FOTO[1] * s, marginLeft: (-FOTO[0] * s) / 2, marginTop: (-FOTO[1] * s) / 2, transform: `rotateY(${k * 60}deg) translateZ(${APO * s}px)`, filter: `brightness(${luz}) sepia(.14) saturate(1.25)`, backgroundImage: c?.foto ? `url(${c.foto})` : undefined }}>
                {c?.cerrada ? <LockIcon size={0.42 * s} strokeWidth={1.8} /> : c && <b style={{ width: 0.25 * s, height: 0.25 * s, left: 0.115 * s, bottom: 0.1 * s }}><PlayIcon size={0.13 * s} fill="currentColor" /></b>}
              </i>
            );
          })}
        </span>
      </span>
      <img src={armazon} alt="" style={{ width: RETRATO[0] * s, height: RETRATO[1] * s, marginLeft: (-RETRATO[0] * s) / 2, marginTop: (-RETRATO[1] * s) / 2 }} />
    </span>
  );
}
