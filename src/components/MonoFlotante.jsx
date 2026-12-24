import * as React from "react";
import { createPortal } from "react-dom";
import { useRanura } from "./layout/marco.js";
import "../styles/v34-unidades-mono.css";

/*
  El Rey Mono (abre el tutor) vive en la barra de arriba, en todos los tamaños: nunca flota sobre lo que se estudia.
  - Un toque, un clic o Intro abren el tutor.
  - PC, Mac y tableta: ranura «mono» de MarcoBarra (o del carril, en partidas y exámenes); al pasar el ratón saluda.
  - Teléfono: ranura «mono» de la barra de la app. La primera vez de cada sesión asoma y guiña dentro de su moneda, sin texto encima.
*/
const CLAVE_SALUDO = "mono-fab-pista";

export function MonoFlotante({ onAbrir }) {
  const ranura = useRanura("mono");
  const [saludo, setSaludo] = React.useState(false);
  const [asoma] = React.useState(() => {
    try {
      const visto = sessionStorage.getItem(CLAVE_SALUDO) === "1";
      sessionStorage.setItem(CLAVE_SALUDO, "1");
      return !visto;
    } catch {
      return false;
    }
  });
  if (!ranura) return null;
  return createPortal(
    <>
      <button type="button" className={`wkm-mono ${asoma ? "un34-asoma" : ""}`} onClick={() => (setSaludo(false), onAbrir())} onPointerEnter={(e) => e.pointerType === "mouse" && setSaludo(true)} onPointerLeave={() => setSaludo(false)} aria-label="Preguntar al Rey Mono · 问美猴王">
        <img src="./mono-face.webp" alt="" width="34" height="34" draggable="false" />
      </button>
      {saludo && (
        <span className="wkm-saludo" aria-hidden="true">
          <b>¡Hola! Soy el Rey Mono</b>
          <span lang="zh">有问题就点我</span>
        </span>
      )}
    </>,
    ranura,
  );
}
