// v38 · La palabra en piezas de laca con canto de oro. Cada clase de pieza tiene siempre su color, también en la hoja de debajo:
// centena oro · decena roja · «y» crema · unidad jade · masculino azul · femenino rosa.
import * as React from "react";

export function Tablilla({ k, children, pega, pegada, nota, zh, className = "", ...resto }) {
  return (
    <span className={`un38g-tablilla ${className}`} data-k={k} data-pega={pega || undefined} data-pegada={pegada || undefined} {...resto}>
      <b>{children}</b>
      {nota && (
        <small>
          {nota} <i lang="zh">{zh}</i>
        </small>
      )}
    </span>
  );
}
const NOTA = { c: ["centena", "百"], d: ["decena", "十"], u: ["unidad", "个"] };

/** Las piezas de un número. La clave es la propia pieza: solo cae la que cambia. */
export function Palabra({ piezas, notas, children }) {
  return (
    <span className="un38g-palabra">
      {piezas.map((p, i) => (
        <Tablilla key={`${p.k}-${p.t}`} k={p.k} pega={p.pega} pegada={piezas[i - 1]?.pega} nota={notas && NOTA[p.k]?.[0]} zh={NOTA[p.k]?.[1]}>
          {p.t}
        </Tablilla>
      ))}
      {children}
    </span>
  );
}

/** Lo mismo, escrito: la palabra de la hoja con cada parte en su color. */
export const Coloreada = ({ piezas }) =>
  piezas.map((p, i) => (
    <React.Fragment key={i}>
      <span className="un38g-parte" data-k={p.k}>{p.t}</span>
      {!p.pega && i < piezas.length - 1 ? " " : ""}
    </React.Fragment>
  ));
