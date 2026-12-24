import * as React from "react";

// Dibujos a línea de la bienvenida (64×64, currentColor): sirven igual para las fichas, el farol y el pasaporte.
const Trazo = ({ children, ...resto }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...resto}>
    {children}
  </svg>
);

const MOTIVOS = {
  // diploma con lacre
  examen: <><path d="M10 14h44v30H36M26 44H10z" /><path d="M18 23h28M18 31h18" /><circle cx="31" cy="44" r="6" /><path d="M27 49l-2 9 6-3 6 3-2-9" /></>,
  // maletín
  trabajo: <><rect x="8" y="21" width="48" height="32" rx="4" /><path d="M23 21v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5M8 35h19M37 35h19" /><rect x="27" y="31" width="10" height="8" rx="2" /></>,
  // molino de La Mancha
  viaje: <><path d="M22 56l4-28h12l4 28zM25 28l7-9 7 9" /><path d="M32 24L12 10M32 24l20-14M32 24L14 40M32 24l18 16" /><path d="M12 10l5-3 8 9M52 10l-3-5-10 9M14 40l-3-5 10-8M50 40l4-5-11-8" strokeWidth="2.2" /><path d="M29 56v-8a3 3 0 0 1 6 0v8M8 56h48" /></>,
  // fachada de universidad
  estudio: <><path d="M8 24L32 9l24 15zM11 55h42M8 60h48" /><path d="M15 30v19M26 30v19M38 30v19M49 30v19M12 27h40M12 52h40" /><circle cx="32" cy="18" r="2" fill="currentColor" /></>,
  // guitarra española
  cultura: <><path d="M29 31c-4-4-10-2-11 3-1 4-3 4-6 7-5 5-4 12 0 16s11 5 16 0c3-3 3-5 7-6 5-1 7-7 3-11z" /><circle cx="25" cy="44" r="4.5" /><path d="M31 38l18-19M47 12l8 8 3-5-6-6zM15 50l5 5" /></>,
  // tangram 七巧板
  mente: <><path d="M10 10h44v44H10zM10 10l44 44M54 10L10 54M32 54l11-11M43 21v22M43 21l11-11" /></>,
};
export const DibujoMotivo = ({ clave }) => <Trazo>{MOTIVOS[clave]}</Trazo>;

// Bambú que crece con el nivel: 0 (brote) … 4 (caña alta con hojas)
export function DibujoBambu({ alto }) {
  const cima = [40, 34, 25, 16, 8][alto];
  return (
    <Trazo>
      <path d="M10 57h44" />
      {alto === 0 ? (
        <path d="M32 57V42M32 45c-9 0-13-5-13-11 8 0 13 4 13 11zM32 41c0-7 4-12 12-12 0 8-5 12-12 12z" />
      ) : (
        <>
          <path d={`M28 57V${cima}h8v${57 - cima}`} />
          {Array.from({ length: alto }, (_, i) => <path key={i} d={`M26 ${48 - i * 10}h12`} />)}
          <path d={`M36 ${cima + 6}c7 0 12-3 15-9-8-1-13 2-15 9z`} />
          {alto > 1 && <path d={`M28 ${cima + 15}c-7 0-12-3-15-9 8-1 13 2 15 9z`} />}
          {alto > 2 && <path d={`M36 ${cima + 25}c7 0 12-3 15-9-8-1-13 2-15 9z`} />}
        </>
      )}
    </Trazo>
  );
}

// Uno a cuatro faroles, según la meta
const SITIOS = [[[32, 32, 1.5]], [[20, 36, 1.05], [44, 27, 1.05]], [[17, 42, 0.86], [47, 42, 0.86], [32, 20, 0.86]], [[18, 19, 0.78], [46, 19, 0.78], [18, 46, 0.78], [46, 46, 0.78]]];
export const DibujoFaroles = ({ cuantos }) => (
  <Trazo>
    {SITIOS[cuantos - 1].map(([x, y, e]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${e})`}>
        <path d="M-9-11Q0-17 9-11L7 9H-7zM-7 9h14" />
        <path d="M0 6c-4-3-2-6 0-9 2 3 4 6 0 9z" fill="currentColor" stroke="none" />
      </g>
    ))}
  </Trazo>
);
