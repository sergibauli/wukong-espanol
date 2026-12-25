// v38 · Imprenta de tipos móviles (活字印刷): las piezas de madera forman la frase en la bandeja y, si el orden es bueno, se imprime.
import * as React from "react";
import { ArrowRightIcon, RotateCcwIcon } from "lucide-react";
import { Img, Recado, Vueltas, barajar, useRondas } from "./piezas.jsx";
import { suena } from "./sonidos.js";
import { useVoz } from "./useVoz.js";

export function ActoTipos({ acto, brotar }) {
  const { frases } = acto;
  const J = useRondas(frases.length, brotar);
  const [puestas, setPuestas] = React.useState([]); // pieza de cada hueco: al quitar una, las demás no se mueven
  const decir = useVoz();
  const f = frases[J.i];
  const n = f.piezas.length;
  // En la caja nunca salen ya ordenadas
  const caja = React.useMemo(() => {
    const ids = f.piezas.map((_, i) => i);
    const b = barajar(ids, f.es);
    return b.every((v, i) => v === i) ? [...b.slice(1), b[0]] : b;
  }, [f]);
  const quitar = (id) => {
    if (J.bien) return;
    suena("tablilla");
    setPuestas(puestas.map((p) => (p === id ? undefined : p)));
  };
  const poner = (id) => {
    if (J.bien || puestas.includes(id)) return;
    const hueco = Array.from({ length: n }, (_, i) => puestas[i]).indexOf(undefined);
    const van = Array.from({ length: n }, (_, i) => (i === hueco ? id : puestas[i]));
    suena("tablilla");
    setPuestas(van);
    if (van.includes(undefined)) return;
    if (van.map((i) => f.piezas[i]).join(" ") === f.piezas.join(" ")) {
      setTimeout(() => suena("prensa"), 160);
      J.acertar();
      decir(f.es, 700);
    } else J.fallar("orden");
  };
  const van = puestas.filter((x) => x !== undefined).length;
  const lleno = van === n;
  const seguir = () => {
    setPuestas([]);
    J.seguir();
  };
  return (
    <div className="un38g-acto" data-acto="tipos" data-impreso={J.bien || undefined}>
      <div className="un38g-escena" ref={J.caja}>
        <div className="un38g-bandeja" key={`${J.i}-${lleno && !J.bien ? J.veces : 0}`} data-mal={(lleno && !J.bien) || undefined}>
          {Array.from({ length: n }, (_, i) => {
            const id = puestas[i];
            return id === undefined ? (
              <i key={`h${i}`} className="un38g-hueco-tipo" aria-hidden="true" />
            ) : (
              <button key={`t${id}`} type="button" className="un38g-tipo" data-mal={(lleno && !J.bien && f.piezas[id] !== f.piezas[i]) || undefined} aria-label={`Quitar «${f.piezas[id]}»`} onClick={() => quitar(id)}>
                {f.piezas[id]}
              </button>
            );
          })}
        </div>
        {J.bien && (
          <>
            <p className="un38g-pliego" data-voz={f.es}>
              {f.es}
              <i lang="zh">{f.zh}</i>
            </p>
            <Img n="rodillo" className="un38g-rodillo" loading="eager" />
          </>
        )}
      </div>
      <div className="un38g-frente">
        {!J.bien && <p className="un38g-pista es-grande" lang="zh">{f.zh}</p>}
        {!J.bien && (
          <div className="un38g-caja" role="group" aria-label="Piezas · 活字">
            {caja.map((id) => (
              <button key={id} type="button" className="un38g-tipo" disabled={puestas.includes(id)} onClick={() => poner(id)}>
                {f.piezas[id]}
              </button>
            ))}
          </div>
        )}
        {J.bien ? <Recado es="¡Frase impresa!" zh="印好了！" tono="bien" /> : lleno ? <Recado es="Casi: toca las que brillan y recolócalas" zh="顺序不对：点亮的字块拿下来重排" tono="mal" /> : <Recado es="Forma la frase" zh="把活字排成句子" />}
        <div className="un38g-mandos">
          <Vueltas n={frases.length} i={J.i} bien={J.bien} />
          {J.bien ? (
            <button type="button" className="un38g-boton es-oro" onClick={seguir}>
              {J.ultima ? "Otra vez" : "Otra frase"} <i lang="zh">{J.ultima ? "再来" : "下一句"}</i> <ArrowRightIcon size={19} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="un38g-boton" disabled={!van} onClick={() => setPuestas([])}>
              <RotateCcwIcon size={18} aria-hidden="true" /> Vaciar <i lang="zh">清空</i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
