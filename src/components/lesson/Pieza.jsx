import * as React from "react";
import { vibrarNativo } from "../../lib/capacitorNativo.js";
import { TrazoBien, TrazoMal } from "./IconosEjercicio.jsx";

/*
 * «Las 81 transformaciones»: la tablilla que se toca. Es una pieza de marfil sobre jade con canto.
 * Al acertar gira en 3D (cara, cantos y dorso son planos de verdad), enseña el dorso de jade y oro y el trazo ✓ se
 * dibuja con pincel. Al fallar se agrieta y se apaga. El dorso solo existe después de comprobar.
 */

export const sinMovimiento = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
export const esTactil = () => Boolean(window.matchMedia?.("(pointer: coarse)").matches);

/** Vibración corta: el motor del móvil si es la app; si no, la del navegador. */
export function vibrar(tipo) {
  if (sinMovimiento() || vibrarNativo(tipo)) return;
  try {
    navigator.vibrate?.(tipo === "ok" ? [16, 40, 28] : tipo === "error" ? 70 : 10);
  } catch {}
}

/** Guarda en la pieza el punto tocado: de ahí sale la onda. */
export const marcarToque = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--tx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--ty", `${e.clientY - r.top}px`);
};

const VIRUTAS = [[-46, -34, 0], [-28, -58, 40], [-8, -44, 90], [14, -64, 20], [34, -40, 70], [50, -22, 30], [-38, 30, 60], [-12, 46, 10], [20, 40, 80], [44, 28, 50]];

function Grieta() {
  return (
    <svg className="un34-pz__grieta" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M214 0 204 21 219 34 200 52 211 72 198 100" />
      <path d="M219 34 240 43 254 36 274 54 300 48" />
      <path d="M200 52 178 60 166 78 170 100" />
      <path d="M0 30 18 38 27 62 22 100" />
    </svg>
  );
}

/**
 * estado: "" | "elegida" | "bien" (elegida y acertada: gira) | "correcta" (la buena que no se eligió: se enciende) | "mal" | "otra"
 * dorso: lo que se lee en la cara de jade (por defecto, lo mismo que delante)
 */
export function Pieza({ estado = "", className = "", dorso, children, como = "button", ...resto }) {
  const Etiqueta = como;
  const gira = estado === "bien";
  return (
    <Etiqueta
      {...(como === "button" ? { type: "button" } : {})}
      data-sin-onda=""
      onPointerDown={marcarToque}
      className={`un34-pz ${estado ? `is-${estado}` : ""} ${className}`}
      {...resto}
    >
      <span className="un34-pz__cuerpo">
        <span className="un34-pz__cara">
          {children}
          {estado === "correcta" && (
            <span className="un34-pz__marca" aria-hidden="true">
              <TrazoBien size={22} />
            </span>
          )}
          {estado === "mal" && (
            <>
              <Grieta />
              <span className="un34-pz__marca es-mal" aria-hidden="true">
                <TrazoMal size={18} />
              </span>
            </>
          )}
        </span>
        {gira && (
          <>
            <span className="un34-pz__canto es-arriba" aria-hidden="true" />
            <span className="un34-pz__canto es-abajo" aria-hidden="true" />
            <span className="un34-pz__cara un34-pz__dorso" aria-hidden="true">
              {dorso ?? children}
              <span className="un34-pz__pincel">
                <TrazoBien size={64} color="#ffe39a" />
              </span>
              <span className="un34-pz__reflejo" />
            </span>
          </>
        )}
      </span>
      {gira && (
        <span className="un34-pz__fiesta" aria-hidden="true">
          <i className="es-onda" />
          <i className="es-onda es-dos" />
          {VIRUTAS.map(([x, y, d], i) => (
            <b key={i} style={{ "--x": `${x * 2}px`, "--y": `${y * 1.7}px`, "--d": `${d}ms` }} />
          ))}
        </span>
      )}
    </Etiqueta>
  );
}

/** Estado de una opción según lo elegido y si ya se ha comprobado. */
export const estadoDe = (locked, value, i, answer) =>
  !locked ? (value === i ? "elegida" : "") : value === i ? (i === answer ? "bien" : "mal") : i === answer ? "correcta" : "otra";

/* ---------- Cuentas que viajan (acierto → hilo de la barra; final → medallón) ---------- */

/** Una chispa de oro va de un elemento a otro. No bloquea nada: vive en una capa aparte y se quita sola. */
export function viajar(desde, hasta, { retraso = 0 } = {}) {
  if (!desde || !hasta || sinMovimiento()) return;
  const a = desde.getBoundingClientRect();
  const b = hasta.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const x0 = a.left + a.width / 2;
  const y0 = a.top + a.height / 2;
  const x1 = b.left + b.width / 2;
  const y1 = b.top + b.height / 2;
  for (let k = 0; k < 6; k++) {
    const n = document.createElement("span");
    n.className = "un34-chispa";
    n.style.setProperty("--t", `${16 - k * 2}px`);
    document.body.appendChild(n);
    const lado = x0 < innerWidth / 2 ? -1 : 1;
    const an = n.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x0 + lado * 40}px, ${(y0 * 2 + y1) / 3}px) scale(1.2)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${x1}px, ${y1}px) scale(.5)`, opacity: 0.9 },
      ],
      { duration: 620, delay: retraso + k * 26, easing: "cubic-bezier(.5,0,.3,1)", fill: "both" },
    );
    an.onfinish = an.oncancel = () => n.remove();
  }
}
