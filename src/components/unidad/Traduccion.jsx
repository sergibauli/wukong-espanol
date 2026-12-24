// v34 · El contenido de las salas sale solo en español. La traducción se descubre pieza a pieza con doble toque (o doble
// clic), o toda a la vez con el botón «Traducción», que se recuerda en este dispositivo.
//   · Pieza que se descubre: data-doble="" y, dentro, su traducción con la clase zhx.
//   · Las tarjetas de la guía (Volteable) ya se giran solas con el mismo gesto.
import * as React from "react";
import { ChevronDownIcon, LanguagesIcon } from "lucide-react";

const CLAVE = "ai-espanol:ver-traduccion";
const oyentes = new Set();
let ver = null;
const leer = () => {
  if (ver === null) {
    try {
      ver = localStorage.getItem(CLAVE) === "1";
    } catch {
      ver = false;
    }
  }
  return ver;
};
const poner = (v) => {
  ver = v;
  try {
    localStorage.setItem(CLAVE, v ? "1" : "0");
  } catch {}
  oyentes.forEach((f) => f());
};
const suscribir = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
export const useVerTraduccion = () => React.useSyncExternalStore(suscribir, leer, () => false);

export function BotonTraduccion() {
  const on = useVerTraduccion();
  return (
    <button type="button" className={`un34u-trad ${on ? "on" : ""}`} aria-pressed={on} onClick={() => poner(!on)} title={on ? "Ocultar la traducción · 隐藏翻译" : "Mostrar la traducción · 显示翻译"}>
      <LanguagesIcon size={20} aria-hidden="true" />
      <span>
        Traducción <i lang="zh">翻译</i>
      </span>
    </button>
  );
}

/** Explicación que solo existe en el idioma de ayuda: se abre con un toque, para que se sepa que está. */
export function Desplegable({ es, children }) {
  const on = useVerTraduccion();
  const [abierto, setAbierto] = React.useState(false);
  if (!children) return null;
  if (on || abierto) return <div className="un-lc-pista un34u-surge">{children}</div>;
  return (
    <button type="button" className="un34u-desplegar" onClick={() => setAbierto(true)}>
      {es} <ChevronDownIcon size={17} strokeWidth={2.6} aria-hidden="true" />
    </button>
  );
}

/** Manejadores para el contenedor: un doble toque dentro de una pieza data-doble descubre u oculta su traducción. */
export function useDobleToque() {
  const antes = React.useRef({ t: 0, el: null });
  const giro = React.useRef(0);
  const alternar = (el) => {
    // El móvil puede mandar dos toques y además «dblclick»: un solo cambio
    if (Date.now() - giro.current < 450) return;
    giro.current = Date.now();
    el.toggleAttribute("data-abierta");
  };
  return {
    onPointerUp: (e) => {
      if (e.button > 0) return;
      const el = e.target.closest?.("[data-doble]");
      const a = antes.current;
      antes.current = { t: Date.now(), el };
      if (el && a.el === el && Date.now() - a.t < 320) alternar(el);
    },
    onDoubleClick: (e) => {
      const el = e.target.closest?.("[data-doble]");
      if (el) alternar(el);
    },
  };
}
