// v38 · Un tesoro del «Viaje al Oeste» por tipo de ejercicio: el objeto hace lo que se hace en él.
// Arte: scripts/guia-arte/tesoros.py → public/theme/guia/tesoro-*.webp (foto) y accion-*.webp (30 fotogramas haciendo lo suyo)
import * as React from "react";
import MEDIDAS from "./tesoros-medidas.json";

export const TESOROS = {
  // Lecciones
  words1: { img: "calabaza", es: "La calabaza que atrapa lo que nombras", zh: "紫金葫芦" },
  words2: { img: "melocotones", es: "Los melocotones de la inmortalidad", zh: "蟠桃" },
  idea: { img: "perla", es: "La perla que da luz", zh: "夜明珠" },
  phrases: { img: "abanico", es: "El abanico que levanta el viento", zh: "芭蕉扇" },
  review: { img: "corona", es: "La corona de Wukong", zh: "凤翅紫金冠" },
  // Práctica
  seleccionar: { img: "varillas", es: "Saca la varilla buena", zh: "签筒" },
  verdaderoFalso: { img: "espejo", es: "El espejo que no miente", zh: "照妖镜" },
  completar: { img: "jade", es: "Oro para el hueco del jade", zh: "金镶玉" },
  ordenar: { img: "bambu", es: "Las tiras de bambú, en su orden", zh: "竹简" },
  traducir: { img: "pasaporte", es: "El salvoconducto de dos lenguas", zh: "通关文牒" },
  emparejar: { img: "aros", es: "Los aros que encajan", zh: "乾坤圈" },
};

const VISTAS = 30, COL = 6, FILAS = 5, MS = { perla: 2100, bambu: 2000, pasaporte: 1900 };
const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Hace que el tesoro que hay dentro de `caja` represente su acción en 3D (tira de fotogramas filmada en Blender). Devuelve una promesa: true si llegó a verse. */
export async function actua(caja) {
  const el = caja?.querySelector?.(".un38s-tesoro"), capa = el?.lastElementChild;
  if (!el || quieto() || el.dataset.actua != null) return false;
  el.dataset.actua = "";
  const tira = new Image();
  tira.src = `./theme/guia/accion-${el.dataset.tesoro}.webp`;
  try {
    await tira.decode();
  } catch {
    delete el.dataset.actua;
    return false;
  }
  if (!el.isConnected) return false;
  capa.style.backgroundImage = `url("${tira.src}")`;
  el.dataset.actua = "ya";
  const ms = MS[el.dataset.tesoro] || 1700, t0 = performance.now();
  await new Promise((fin) => {
    const paso = (t) => {
      const k = Math.floor((Math.max(0, t - t0) / ms) * VISTAS);
      if (k >= VISTAS || !el.isConnected) return fin();
      capa.style.backgroundPosition = `${((k % COL) / (COL - 1)) * 100}% ${(Math.floor(k / COL) / (FILAS - 1)) * 100}%`;
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
  delete el.dataset.actua;
  capa.style.backgroundImage = ""; // suelta la tira: en un móvil modesto pesa en memoria
  return true;
}

/** Al entrar, los tesoros actúan uno tras otro (en el teléfono, solo el que toca, y se repite). Devuelve lo que hay que poner como ref. */
export function useDesfile(selector, foco) {
  const caja = React.useRef(null);
  React.useEffect(() => {
    if (quieto()) return undefined;
    let vivo = true;
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await espera(1100);
      const amplio = window.innerWidth >= 900 && !navigator.connection?.saveData;
      if (amplio)
        for (const b of caja.current?.querySelectorAll(selector) || []) {
          if (!vivo) return;
          actua(b);
          await espera(420);
        }
      while (vivo && foco) {
        await espera(amplio ? 6500 : 300);
        if (vivo && !document.hidden) await actua(caja.current?.querySelector(foco));
        if (!amplio) await espera(5500);
      }
    })();
    return () => (vivo = false);
  }, [selector, foco]);
  return caja;
}

export function Tesoro({ de }) {
  const n = TESOROS[de]?.img, m = MEDIDAS[n];
  return (
    <span className="un38s-tesoro" data-tesoro={n}>
      <img src={`./theme/guia/tesoro-${n}.webp`} alt="" width="240" height="240" decoding="async" draggable="false" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
      <i style={m && { width: `${m[0]}%`, height: `${m[0]}%`, left: `${m[1]}%`, top: `${m[2]}%` }} />
    </span>
  );
}
