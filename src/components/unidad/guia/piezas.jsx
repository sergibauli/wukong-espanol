// v38 · Lo que comparten las escenas de la guía: la fila de vueltas, el recado con su chino y la fiesta del acierto.
import * as React from "react";
import { sfx } from "../../lesson/fx.js";
import { Zh } from "../GuiaBloques.jsx";
import { suena } from "./sonidos.js";

export const Img = ({ n, ...x }) => <img src={`./theme/guia/${n}.webp`} alt="" loading="lazy" decoding="async" draggable={false} {...x} />;

/** ¿Teléfono en vertical? ¿Y de los bajitos? Allí la escena manda: se ve entera, con sus mandos, sin bajar. */
const consulta = (q) => {
  const m = window.matchMedia(q);
  const oir = (f) => (m.addEventListener("change", f), () => m.removeEventListener("change", f));
  return () => React.useSyncExternalStore(oir, () => m.matches);
};
export const useMovil = consulta("(max-width: 640px) and (orientation: portrait)");
export const useBajito = consulta("(max-width: 640px) and (orientation: portrait) and (max-height: 720px)");
export const useTumbado = consulta("(max-height: 520px) and (max-width: 1023px)");

/** Lo que hay que hacer o lo que acaba de pasar. El chino va siempre a la vista: es una instrucción, no una traducción. */
export const Recado = ({ es, zh, tono, children }) => (
  <p className="un38g-regla" data-tono={tono} aria-live="polite">
    <b>{es}</b> <i lang="zh">{zh}</i>
    {children}
  </p>
);
export const Explica = ({ es, zh }) => (
  <p className="un38g-regla" data-doble="">
    {es}
    <Zh t={zh} />
  </p>
);
export const Vueltas = ({ n, i, bien }) => (
  <span className="un38g-vueltas" role="img" aria-label={`${Math.min(i + (bien ? 1 : 0), n)} de ${n}`}>
    {Array.from({ length: n }, (_, k) => <i key={k} data-on={k < i || (k === i && bien) || undefined} />)}
  </span>
);

/** Rondas de una escena: acertar celebra y deja seguir; fallar dice cuál se tocó y no castiga. */
export function useRondas(n, brotar) {
  const [r, setR] = React.useState({ i: 0, bien: false, mal: null, veces: 0 });
  const caja = React.useRef(null);
  const acertar = () => {
    if (r.bien) return;
    setR((x) => ({ ...x, bien: true, mal: null }));
    sfx("ok");
    const c = caja.current?.getBoundingClientRect();
    if (c) brotar?.("fiesta", c.left + c.width / 2, c.top + c.height / 2);
  };
  const fallar = (cual) => {
    suena("no");
    setR((x) => ({ ...x, mal: cual, veces: x.veces + 1 }));
  };
  const seguir = () => setR((x) => ({ i: (x.i + 1) % n, bien: false, mal: null, veces: 0 }));
  return { ...r, caja, acertar, fallar, seguir, ultima: r.i === n - 1 };
}

/** Baraja fija para cada texto: la escena se ve igual cada vez que se abre, pero no en orden. */
export function barajar(lista, semilla = "") {
  let h = 2166136261;
  for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
